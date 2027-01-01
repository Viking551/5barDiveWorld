/* Garderobe: vier Regenduschen rechts. Das Wasser läuft, wenn jemand darunter steht, hinten läuft es immer */
GAR.bau.push(() => {
  const { q, teil, m, schein, einzeln, block } = GAR,
    X = 2.75,
    N = 4,
    P = 2.05,
    Z = -4.3;
  GAR.duschen = [];
  /* Wasserfäden: helle Striche auf durchsichtigem Grund */
  const faden = canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) {
      const x = hash(i, 1) * w,
        y = hash(i, 2) * h,
        l = 24 + hash(i, 3) * 90;
      for (const o of [0, -h]) {
        const v = g.createLinearGradient(0, y + o, 0, y + o + l);
        v.addColorStop(0, 'rgba(255,240,220,0)');
        v.addColorStop(0.7, `rgba(255,243,226,${0.35 + hash(i, 4) * 0.5})`);
        v.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = v;
        g.fillRect(x, y + o, 1 + hash(i, 5) * 1.4, l);
      }
    }
  });
  const ring = canvasTex(128, 128, (g, w) => {
    const v = g.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2);
    v.addColorStop(0, 'rgba(255,244,230,.5)');
    v.addColorStop(0.5, 'rgba(255,240,220,.22)');
    v.addColorStop(1, 'rgba(255,240,220,0)');
    g.fillStyle = v;
    g.fillRect(0, 0, w, w);
  });
  const wand = (z) => {
    q(m.wand, X, GX, 0, GH, z - 0.14, z + 0.14);
    /* Handtuch am Haken */
    const g = new THREE.BoxGeometry(0.03, 0.92, 0.24, 1, 12, 10),
      K = g.attributes.position;
    for (let i = 0; i < K.count; i++) {
      const u = 0.5 - K.getY(i) / 0.92;
      K.setX(i, K.getX(i) + 0.016 * Math.sin(K.getZ(i) * 62) * (0.3 + u));
      K.setZ(i, K.getZ(i) * (0.5 + 0.55 * ss(0, 0.45, u)));
    }
    g.computeVertexNormals();
    teil(m.tuch, g, X - 0.035, 1.22, z);
    teil(m.messing, cylG(0.014, 0.014, 0.06, 10), X - 0.03, 1.7, z, 0, 0, Math.PI / 2);
  };
  for (let i = 0; i <= N; i++) wand(Z + i * P);
  for (let i = 0; i < N; i++) {
    const a = Z + i * P + 0.14,
      b = Z + (i + 1) * P - 0.14,
      zc = (a + b) / 2,
      kx = 3.72;
    q(m.wand, X, X + 0.2, 2.56, GH, a, b);
    q(m.led, X + 0.2, X + 0.215, 2.6, 2.62, a, b);
    q(m.led, GX - 0.03, GX - 0.012, GH - 0.03, GH - 0.012, a, b);
    schein(b - a, 1.7, GX - 0.01, GH - 0.85, zc, 0, -Math.PI / 2, 0, 0.75);
    /* Holzrost */
    for (let k = 0; k < 14; k++) q(m.teak, X + 0.16 + k * 0.118, X + 0.16 + k * 0.118 + 0.1, 0.004, 0.035, a + 0.02, b - 0.02);
    q(m.led, X + 0.06, X + 0.075, 0.002, 0.012, a, b);
    /* Glas, rechts davon der Durchgang */
    const gl = einzeln(new THREE.PlaneGeometry(0.62, 2.46), m.glas, X + 0.1, 1.26, a + 0.31, 0, -Math.PI / 2);
    gl.renderOrder = 3;
    q(m.metall, X + 0.09, X + 0.11, 0.02, 2.5, a + 0.615, a + 0.627);
    /* Nische mit Licht und Fläschchen */
    q(m.nische, GX - 0.012, GX - 0.006, 1.2, 1.55, zc - 0.36, zc + 0.36);
    for (const [y0, y1] of [
      [1.17, 1.2],
      [1.55, 1.58],
    ])
      q(m.wand, GX - 0.13, GX, y0, y1, zc - 0.4, zc + 0.4);
    for (const e of [-0.4, 0.37]) q(m.wand, GX - 0.13, GX, 1.17, 1.58, zc + e, zc + e + 0.03);
    for (const e of [-0.1, 0, 0.1]) {
      teil(m.flasche, cylG(0.032, 0.032, 0.17, 14), GX - 0.07, 1.285, zc + e);
      teil(m.etikett, cylG(0.0328, 0.0328, 0.06, 14), GX - 0.07, 1.28, zc + e);
      teil(m.fuge, cylG(0.011, 0.011, 0.05, 8), GX - 0.07, 1.39, zc + e);
    }
    /* Regenbrause und Regler */
    teil(m.metall, cylG(0.25, 0.26, 0.018, 36), kx, 2.34, zc);
    teil(m.metall, cylG(0.012, 0.012, GH - 2.34, 10), kx, (GH + 2.34) / 2, zc);
    q(m.metall, 3.5, 3.66, 1.02, 1.24, b - 0.012, b);
    teil(m.metall, cylG(0.03, 0.03, 0.05, 18), 3.58, 1.13, b - 0.035, Math.PI / 2);
    q(m.metall, 3.57, 3.59, 1.08, 1.18, b - 0.07, b - 0.055);
    /* Wasser */
    const w = new THREE.Group();
    w.position.set(kx, 0, zc);
    const mats = [0.22, 0.15, 0.07].map((r, k) => {
      const t = faden.clone();
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set([3, 2, 1][k], 1.1);
      t.needsUpdate = true;
      const M = new THREE.MeshBasicMaterial({
        map: t,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        opacity: 0.8,
      });
      const o = new THREE.Mesh(cylG(r, r * 1.12, 2.3, 20, true), M);
      o.position.y = 1.18;
      o.renderOrder = 2;
      w.add(o);
      return M;
    });
    const sp = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 0.9),
      new THREE.MeshBasicMaterial({ map: ring, transparent: true, depthWrite: false, opacity: 0.8 }),
    );
    sp.rotation.x = -Math.PI / 2;
    sp.position.y = 0.045;
    w.add(sp);
    bad.add(w);
    GAR.duschen.push({ x: kx, z: zc, w, mats, sp, an: 0, a, b, immer: i === 0 });
    /* gesperrt: Glasscheibe */
    block.push([X + 0.06, X + 0.14, a - 0.2, a + 0.4]);
  }
  for (let i = 0; i <= N; i++) block.push([X + 0.12, GX, Z + i * P - 0.12, Z + i * P + 0.12]);
  block.push([X + 0.1, GX, GZ0, Z], [X + 0.1, GX, Z + N * P, GZ1]);
  /* hinter und vor den Duschen ist Wand */
  q(m.wand, X, GX, 0, GH, Z + N * P + 0.14, GZ1);
  GAR.tick.push((dt) => {
    let laut = 0;
    for (const d of GAR.duschen) {
      const drunter = Math.hypot(pos.x - d.x, pos.z - d.z) < 0.75;
      d.an += ((d.immer || drunter ? 1 : 0) - d.an) * (1 - Math.exp(-dt * 5));
      d.w.visible = d.an > 0.02;
      d.mats.forEach((M, k) => {
        M.map.offset.y = (M.map.offset.y + dt * (2.1 + k * 0.35)) % 1;
        M.opacity = d.echt ? 0 : 0.8 * d.an;
      });
      d.sp.material.opacity = d.an * (0.6 + 0.2 * Math.sin(t * 23 + d.z));
      d.sp.scale.setScalar(0.94 + 0.08 * Math.sin(t * 17 + d.z));
      laut = Math.max(laut, d.an * (1 - ss(0.5, 6, Math.hypot(pos.x - d.x, pos.z - d.z))));
    }
    GAR.rauschen(laut * 0.05);
  });
});
