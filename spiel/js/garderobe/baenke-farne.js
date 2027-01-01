/* Garderobe: Holzbänke mit Tüchern, Farne in schwarzen Töpfen */
GAR.bau.push(() => {
  const { q, teil, m, block } = GAR;
  const flasche = (x, y, z, h = 0.15) => {
    teil(m.flasche, cylG(0.03, 0.03, h, 14), x, y + h / 2, z);
    teil(m.etikett, cylG(0.0308, 0.0308, h * 0.4, 14), x, y + h * 0.48, z);
    teil(m.fuge, cylG(0.01, 0.01, 0.05, 8), x, y + h + 0.025, z);
  };
  /* gefaltetes Tuch: Kissen mit runden Kanten */
  const tuch = (x, y, z, b = 0.62, t = 0.42, h = 0.075) => {
    const g = new THREE.BoxGeometry(b, h, t, 14, 4, 10),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const u = Math.abs(P.getX(i)) / (b / 2),
        v = Math.abs(P.getZ(i)) / (t / 2),
        k = 1 - 0.35 * Math.pow(Math.max(u, v), 10);
      P.setY(i, P.getY(i) * k + 0.004 * Math.sin(P.getX(i) * 30 + y * 90));
    }
    g.computeVertexNormals();
    teil(m.tuch, g, x, y + h / 2, z);
  };
  const farne = [];
  const bank = (x, z) => {
    const w = 0.8,
      l = 2.6;
    for (let i = 0; i < 9; i++)
      q(m.teak, x - w / 2 + i * (w / 9) + 0.005, x - w / 2 + (i + 1) * (w / 9) - 0.008, 0.42, 0.47, z - l / 2, z + l / 2);
    for (const e of [-1, 1]) {
      q(m.teak, x - w / 2, x + w / 2, 0.06, 0.42, z + e * (l / 2 - 0.02) - 0.02, z + e * (l / 2 - 0.02) + 0.02);
      q(m.teak, x + e * (w / 2 - 0.02) - 0.02, x + e * (w / 2 - 0.02) + 0.02, 0.06, 0.42, z - l / 2, z + l / 2);
    }
    q(m.fuge, x - w / 2 + 0.05, x + w / 2 - 0.05, 0, 0.4, z - l / 2 + 0.05, z + l / 2 - 0.05);
    for (let i = 0; i < 3; i++) tuch(x + 0.04, 0.47 + i * 0.075, z + 0.55);
    q(m.fuge, x - 0.27, x + 0.2, 0.47, 0.49, z - 0.42, z - 0.1);
    flasche(x - 0.18, 0.49, z - 0.32);
    flasche(x - 0.08, 0.49, z - 0.22, 0.11);
    farne.push([x + 0.09, 0.49, z - 0.26, 0.28]);
    block.push([x - w / 2, x + w / 2, z - l / 2, z + l / 2]);
  };
  bank(0.15, -2.1);
  bank(0.15, 1.9);

  /* Farnwedel: gebogener Streifen mit ausgeschnittenen Blättchen */
  const bild = canvasTex(128, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      const u = i / 45,
        y = h - 14 - u * (h - 30),
        l = (w / 2 - 3) * Math.pow(Math.sin(Math.PI * (0.1 + 0.88 * (1 - u))), 0.7) * (0.9 + 0.1 * hash(i, 2));
      for (const e of [-1, 1]) {
        g.fillStyle = `hsl(${88 + hash(i, e + 3) * 18},${46 + hash(i, 5) * 16}%,${24 + hash(i, e + 7) * 16}%)`;
        g.beginPath();
        g.moveTo(w / 2, y + 5);
        g.quadraticCurveTo(w / 2 + e * l * 0.6, y - 1, w / 2 + e * l, y - 13);
        g.quadraticCurveTo(w / 2 + e * l * 0.5, y - 12, w / 2, y - 4);
        g.fill();
      }
    }
    g.strokeStyle = '#4c6a2a';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(w / 2, h);
    g.lineTo(w / 2, 20);
    g.stroke();
  });
  const wedel = new THREE.PlaneGeometry(0.3, 1, 2, 12),
    P = wedel.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const u = P.getY(i) + 0.5,
      a = 1.75 * u,
      x = P.getX(i);
    /* steigt auf und neigt sich nach aussen */
    P.setXYZ(i, x, Math.sin(a) * 0.62, (1 - Math.cos(a)) * 0.62 + u * 0.12 - Math.abs(x) * 0.25);
  }
  wedel.computeVertexNormals();
  const topf = (x, y, z, r) => {
    const g = new THREE.LatheGeometry(
      [
        [0, 0],
        [0.62, 0],
        [0.86, 0.22],
        [1, 0.62],
        [0.98, 1],
        [0.86, 1.28],
        [0.8, 1.3],
        [0.78, 1.22],
        [0.84, 1],
      ].map(([a, b]) => new THREE.Vector2(a * r, b * r)),
      28,
    );
    teil(m.topf, g, x, y, z);
    teil(m.erde, new THREE.CircleGeometry(r * 0.84, 20), x, y + r * 1.16, z, -Math.PI / 2);
  };
  const gross = (x, z, r, s) => {
    topf(x, 0, z, r);
    farne.push([x, r * 1.15, z, s]);
    block.push([x - r, x + r, z - r, z + r]);
  };
  gross(2.42, -4.3, 0.27, 1.05);
  gross(2.42, -0.2, 0.25, 0.95);
  gross(2.42, 3.9, 0.28, 1.05);
  gross(-3.35, -5.9, 0.24, 1.0);
  gross(2.25, -6.05, 0.3, 1.35);
  gross(-3.9, 4.6, 0.3, 1.3);
  /* kleine Töpfe oben auf den Schränken */
  for (const z of [-4.4, -1.2, 1.3, 2.6]) {
    topf(-GX + 0.3, 2.4, z, 0.1);
    farne.push([-GX + 0.3, 2.51, z, 0.55]);
  }
  for (const [x, y, z, s] of farne) if (s < 0.4) topf(x, y, z, 0.05);
  const je = SCHONEN.klein ? 15 : 22,
    I = new THREE.InstancedMesh(
      wedel,
      std('#fff', { map: bild, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.7, envMapIntensity: 0.4 }),
      farne.length * je,
    ),
    o = new THREE.Object3D(),
    f = new THREE.Color();
  o.rotation.order = 'YXZ';
  farne.forEach(([x, y, z, s], k) => {
    for (let i = 0; i < je; i++) {
      const u = i / je;
      o.position.set(x, y, z);
      o.rotation.set(-0.35 * (1 - u) + 0.3 * u, i * 2.4 + k, 0);
      o.scale.setScalar(s * (0.68 + 0.4 * hash(i, k)));
      o.updateMatrix();
      I.setMatrixAt(k * je + i, o.matrix);
      I.setColorAt(k * je + i, f.setHSL(0.25 + hash(i, k + 5) * 0.05, 0.3, 0.62 + hash(k, i) * 0.3));
    }
  });
  I.castShadow = true;
  I.frustumCulled = false;
  bad.add(I);
});
