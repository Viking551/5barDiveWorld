/* Garderobe: Licht, Boden, Wände, Felsdecke, Ausgang */
GAR.bau.push(() => {
  const { q, teil, m, schein, einzeln } = GAR;
  bad.add(new THREE.HemisphereLight('#ffeedd', '#5a4a3c', 0.72));
  const l = new THREE.DirectionalLight('#ffe8cc', 0.75);
  l.position.set(-1.4, 8, 2);
  l.castShadow = true;
  l.shadow.mapSize.setScalar(1024);
  Object.assign(l.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 16 });
  l.shadow.normalBias = 0.04;
  bad.add(l);
  for (const [x, y, z, s, d] of [
    [-0.9, 2.5, -5.2, 0.9, 5],
    [0.6, 2.7, 0, 0.75, 7],
    [3.5, 2.2, -1.2, 0.7, 5],
    [3.5, 2.2, 2.8, 0.7, 5],
  ]) {
    const p = new THREE.PointLight('#ffcf9f', s, d, 1.2);
    p.position.set(x, y, z);
    bad.add(p);
  }
  const fl = (mat, w, h, x, y, z, rx = 0, ry = 0) => teil(mat, new THREE.PlaneGeometry(w, h), x, y, z, rx, ry);
  const L = GZ1 - GZ0,
    zm = (GZ0 + GZ1) / 2;
  fl(m.boden, GX * 2, L, 0, 0, zm, -Math.PI / 2);
  fl(m.wand, GX * 2, 3.7, 0, 1.85, GZ0);
  fl(m.wand, GX * 2, 3.7, 0, 1.85, GZ1, 0, Math.PI);
  fl(m.wand, L, 3.7, -GX, 1.85, zm, 0, Math.PI / 2);
  fl(m.wand, L, 3.7, GX, 1.85, zm, 0, -Math.PI / 2);
  /* Decke: ruhiger Rand, in der Mitte offen bis auf den Fels */
  const [a, b, c, d] = [-2.5, 2.2, -5.3, 4.8];
  q(m.decke, -GX, a, GH, GH + 0.12, GZ0, GZ1);
  q(m.decke, b, GX, GH, GH + 0.12, GZ0, GZ1);
  q(m.decke, a, b, GH, GH + 0.12, GZ0, c);
  q(m.decke, a, b, GH, GH + 0.12, d, GZ1);
  {
    const g = new THREE.PlaneGeometry(b - a + 1.6, d - c + 1.6, 52, 96);
    g.rotateX(Math.PI / 2);
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        z = P.getZ(i);
      P.setY(i, -0.62 * fbm(x * 0.9 + 20, z * 0.9 + 20, 4) - 0.16 * Math.abs(noise(x * 3 + 9, z * 3 + 9) * 2 - 1));
    }
    const h = wuv(g, 0.4);
    einzeln(
      h,
      felsM({ color: '#dcc3a2', emissive: '#7c5530', emissiveMap: FELS, emissiveIntensity: 0.5 }),
      (a + b) / 2,
      3.95,
      (c + d) / 2,
    );
  }
  /* Leibung der Öffnung */
  for (const x of [a - 0.03, b]) q(m.decke, x, x + 0.03, GH + 0.12, 4.2, c, d);
  for (const z of [c - 0.03, d]) q(m.decke, a, b, GH + 0.12, 4.2, z, z + 0.03);
  /* Lichtband am Rand der Öffnung */
  for (const x of [a, b]) q(m.led, x - 0.012, x + 0.012, GH + 0.1, GH + 0.125, c, d);
  for (const z of [c, d]) q(m.led, a, b, GH + 0.1, GH + 0.125, z - 0.012, z + 0.012);
  schein(L, 0.9, -GX + 0.01, GH - 0.45, zm, 0, Math.PI / 2, 0, 0.3);
  schein(GX * 2, 1, 0, GH - 0.5, GZ0 + 0.01, 0, 0, 0, 0.42);
  q(m.led, -GX, GX, GH - 0.03, GH - 0.012, GZ0 + 0.01, GZ0 + 0.03);
  /* kleine Strahler */
  for (const z of [-4, -1.5, 1, 3.5])
    for (const x of [-3.3]) teil(m.led, new THREE.CircleGeometry(0.035, 14), x, GH - 0.002, z, Math.PI / 2);
  /* Läufer */
  q(m.matte, -2.35, -1.55, 0, 0.012, -4.6, 4.2);
  /* Ausgang: Rahmen und Milchglas mit Tageslicht */
  q(m.fuge, -0.85, 0.85, 0, 2.45, GZ1 - 0.06, GZ1);
  einzeln(
    new THREE.PlaneGeometry(1.5, 2.3),
    new THREE.MeshBasicMaterial({
      map: canvasTex(128, 256, (g, w, h) => {
        const q = g.createLinearGradient(0, 0, 0, h);
        q.addColorStop(0, '#dfeaf0');
        q.addColorStop(0.55, '#b4c6bd');
        q.addColorStop(1, '#7f7a5e');
        g.fillStyle = q;
        g.fillRect(0, 0, w, h);
      }),
    }),
    0,
    1.17,
    GZ1 - 0.07,
    0,
    Math.PI,
  );
  q(m.metall, -0.02, 0.02, 0.02, 2.32, GZ1 - 0.11, GZ1 - 0.07);
  for (const e of [-1, 1]) q(m.messing, e * 0.09 - 0.012, e * 0.09 + 0.012, 0.85, 1.35, GZ1 - 0.15, GZ1 - 0.12);
  einzeln(
    new THREE.PlaneGeometry(1.1, 0.22),
    new THREE.MeshBasicMaterial({
      transparent: true,
      map: canvasTex(512, 102, (g, w, h) => {
        g.fillStyle = '#f3dfc4';
        g.font = '600 66px "Barlow Condensed","Arial Narrow",Arial';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('Zum See', w / 2, h * 0.54);
      }),
    }),
    0,
    2.66,
    GZ1 - 0.02,
    0,
    Math.PI,
  );
});
