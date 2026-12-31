/* Handformen für die Handzeichen unter Wasser: OK-Ring, Daumen, Faust, zwei Finger, flache Hand.
   Die Handschuhe aller Taucher derselben Körperform teilen sich ein Netz, das spart Speicher */
const HANDFORM = ['ok', 'daumen', 'faust', 'zwei', 'flach'],
  ZM = {},
  zeichenMorph = (s) => {
    if (ZM[s]) return ZM[s];
    const d = teil('koerper', s),
      H = ZEICHENHAND[s],
      n = new Uint16Array(raw(H.n)),
      flach = handMorph(s)[1];
    return (ZM[s] = HANDFORM.map((k) => {
      if (k === 'flach') return flach;
      const q = new Int16Array(raw(H[k])),
        P = new Float32Array(d.pos.length),
        Z = new Float32Array(d.pos);
      n.forEach((v, i) => {
        for (let c = 0; c < 3; c++) Z[v * 3 + c] += P[v * 3 + c] = q[i * 3 + c] / 10000;
      });
      const N = normals(Z, d.idx, d.g);
      for (let i = 0; i < N.length; i++) {
        const v = Math.floor(i / 3) * 3;
        N[i] = P[v] || P[v + 1] || P[v + 2] ? N[i] - d.nor[i] : 0;
      }
      return [P, N];
    }));
  },
  formbar = (g, s) => {
    const A = zeichenMorph(s);
    g.morphTargetsRelative = true;
    g.morphAttributes.position = A.map((a) => new THREE.BufferAttribute(a[0], 3));
    g.morphAttributes.normal = A.map((a) => new THREE.BufferAttribute(a[1], 3));
    return g;
  };
