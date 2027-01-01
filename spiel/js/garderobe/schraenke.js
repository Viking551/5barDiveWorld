/* Garderobe: Schränke links mit Nischen für die Bademäntel */
GAR.bau.push(() => {
  const { q, teil, m, schein, block } = GAR,
    X0 = -GX,
    X1 = -GX + 0.58,
    B = 0.62;
  let z = -5.1;
  const schrank = () => {
    q(m.fuge, X0, X1, 0.12, 2.36, z, z + B);
    for (const [y0, y1, g] of [
      [0.13, 1.2, 1.02],
      [1.215, 2.35, 1.42],
    ]) {
      q(m.tuer, X1, X1 + 0.022, y0, y1, z + 0.006, z + B - 0.006);
      q(m.fuge, X1 + 0.022, X1 + 0.038, g - 0.09, g + 0.09, z + B - 0.1, z + B - 0.055);
      teil(m.messing, cylG(0.011, 0.011, 0.008, 12), X1 + 0.041, g + 0.05, z + B - 0.078, 0, 0, Math.PI / 2);
    }
    z += B;
  };
  /* Bademantel: flach gedrückter Kegel mit Falten, zwei Ärmel, Kragen */
  const mantel = (x, y, zz, h = 1.05) => {
    const g = new THREE.CylinderGeometry(0.1, 0.2, h, 30, 10, true),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const a = Math.atan2(P.getZ(i), P.getX(i)),
        u = 0.5 - P.getY(i) / h,
        k = 1 + 0.1 * Math.sin(a * 9) * u;
      P.setX(i, P.getX(i) * k * 0.55);
      P.setZ(i, P.getZ(i) * k * (u < 0.12 ? 1.15 : 1));
    }
    g.computeVertexNormals();
    teil(m.polster, g, x, y - h / 2, zz);
    for (const e of [-1, 1]) teil(m.polster, cylG(0.05, 0.066, 0.62, 12), x, y - 0.38, zz + e * 0.16, e * -0.16);
    teil(m.polster, new THREE.TorusGeometry(0.075, 0.03, 8, 16), x + 0.03, y - 0.03, zz, 0, Math.PI / 2);
    teil(m.metall, cylG(0.004, 0.004, 0.12, 6), x, y + 0.07, zz);
  };
  /* Sitzpolster mit runden Kanten */
  const polster = (b, l) => {
    const g = new THREE.BoxGeometry(b, 0.11, l, 10, 3, 16),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const u = Math.max(Math.abs(P.getX(i)) / (b / 2), Math.abs(P.getZ(i)) / (l / 2));
      if (P.getY(i) > 0) P.setY(i, P.getY(i) * (1 - 0.6 * Math.pow(u, 9)));
    }
    g.computeVertexNormals();
    return g;
  };
  const nische = (w = 1.15) => {
    const a = z,
      b = z + w,
      mi = (a + b) / 2;
    q(m.teak, X0, X0 + 0.03, 0.12, 2.36, a, b);
    for (const e of [a, b - 0.025]) q(m.tuer, X0, X1 + 0.022, 0.12, 2.36, e, e + 0.025);
    q(m.tuer, X0, X1 + 0.022, 2.33, 2.36, a, b);
    q(m.teak, X0, X1, 1.98, 2.01, a, b);
    q(m.led, X0 + 0.05, X0 + 0.065, 1.965, 1.98, a + 0.04, b - 0.04);
    schein(w, 1.1, X0 + 0.035, 1.42, mi, 0, Math.PI / 2, 0, 0.6);
    /* Stange, zwei Mäntel, Sitzbank mit Polster */
    teil(m.metall, cylG(0.012, 0.012, w - 0.05, 10), X0 + 0.3, 1.86, mi, Math.PI / 2);
    mantel(X0 + 0.3, 1.76, mi - 0.24);
    mantel(X0 + 0.3, 1.76, mi + 0.22, 0.98);
    q(m.teak, X0, X1 + 0.02, 0.36, 0.42, a, b);
    teil(m.polster, polster(0.5, w - 0.1), X0 + 0.31, 0.475, mi);
    for (let i = 0; i < 3; i++) teil(m.flasche, cylG(0.03, 0.03, 0.15, 14), X0 + 0.2 + i * 0.09, 2.085, a + 0.2 + i * 0.07);
    q(m.tuch, X0 + 0.14, X0 + 0.44, 2.01, 2.07, mi + 0.05, mi + 0.42);
    q(m.tuch, X0 + 0.15, X0 + 0.43, 2.07, 2.13, mi + 0.06, mi + 0.41);
    z = b;
  };
  const von = z;
  (schrank(), schrank(), schrank(), nische(), schrank(), schrank(), schrank(), schrank(), nische(), schrank(), schrank());
  q(m.fuge, X0, X1 - 0.06, 0, 0.12, von, z);
  q(m.led, X1 - 0.055, X1 - 0.04, 0.1, 0.115, von, z);
  schein(z - von, 0.7, X1 + 0.3, 0.006, (von + z) / 2, -Math.PI / 2, Math.PI / 2, 0, 0.55).rotation.set(
    -Math.PI / 2,
    0,
    Math.PI / 2,
  );
  q(m.tuer, X0, X1 + 0.03, 2.36, 2.4, von, z);
  GAR.schrankZ = [von, z];
  block.push([X0, X1 + 0.05, von, z]);
});
