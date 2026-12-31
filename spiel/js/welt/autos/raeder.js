/* Räder: Reifen mit Profil und Felge. art: turbine, stern, gelaende, einfach */
const RAD = {};
RAD.reifen = std('#17181a', { roughness: 0.92 });
RAD.baue = (r, b, art, farbe) => {
  const G = new THREE.Group(),
    f = r * (art === 'gelaende' ? 0.56 : 0.72),
    h = b / 2,
    alu = std(farbe, { metalness: 0.75, roughness: 0.32 }),
    dunkel = std('#0c0d0f', { roughness: 0.7 }),
    /* Querschnitt: Flanke rund, Lauffläche fast gerade */
    P = [
      [f * 0.98, -h * 0.72],
      [f * 1.05, -h * 0.9],
      [r * 0.9, -h],
      [r * 0.975, -h * 0.86],
      [r, -h * 0.6],
      [r, h * 0.6],
      [r * 0.975, h * 0.86],
      [r * 0.9, h],
      [f * 1.05, h * 0.9],
      [f * 0.98, h * 0.72],
    ].map((a) => new THREE.Vector2(...a));
  G.add(mesh(new THREE.LatheGeometry(P, 40), RAD.reifen));
  /* Rillen oder grobe Stollen */
  if (art === 'gelaende') {
    const g = box(0.05, b * 0.42, 0.075),
      I = new THREE.InstancedMesh(g, RAD.reifen, 44),
      o = new THREE.Object3D();
    for (let i = 0; i < 44; i++) {
      const w = (i / 44) * Math.PI * 2;
      o.position.set(Math.cos(w) * (r + 0.004), (i % 2 ? 1 : -1) * b * 0.26, Math.sin(w) * (r + 0.004));
      o.rotation.set(0, -w, 0);
      o.updateMatrix();
      I.setMatrixAt(i, o.matrix);
    }
    I.castShadow = true;
    G.add(I);
  }
  const topf = mesh(cylG(f * 0.97, f * 0.97, b * 0.5, 32), dunkel, 0, -h * 0.25, 0),
    ring = mesh(new THREE.TorusGeometry(f * 0.97, 0.013, 8, 40), alu, 0, h * 0.78, 0),
    scheibe = mesh(cylG(f * 0.68, f * 0.68, 0.02, 28), std('#6d7175', { metalness: 0.9, roughness: 0.35 }), 0, h * 0.12, 0);
  ring.rotation.x = Math.PI / 2;
  G.add(topf, ring, scheibe);
  const n = { turbine: 5, stern: 10, gelaende: 8, einfach: 5 }[art] || 5,
    s = new THREE.Shape(),
    w0 = art === 'turbine' ? 0.075 : art === 'stern' ? 0.022 : 0.036,
    w1 = art === 'turbine' ? 0.045 : art === 'stern' ? 0.018 : 0.05,
    dreh = art === 'turbine' ? 0.05 : 0;
  s.moveTo(-w0, 0.03);
  s.lineTo(-w1 + dreh, f * 0.97);
  s.lineTo(w1 + dreh, f * 0.97);
  s.lineTo(w0, 0.03);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  for (let i = 0; i < n; i++) {
    const q = mesh(g, alu, 0, h * 0.62, 0);
    q.rotation.set(-Math.PI / 2, 0, (i / n) * Math.PI * 2 + (art === 'stern' ? (i % 2) * 0.14 : 0));
    G.add(q);
  }
  G.add(mesh(cylG(0.045, 0.055, 0.05, 20), alu, 0, h * 0.72, 0));
  return G;
};
