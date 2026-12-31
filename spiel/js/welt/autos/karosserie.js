/* Autos: rundum geschlossene Karosserie aus Querschnitten. Vorne ist -z.
   Fenster, Fugen, Griffe und Lampen sind auf die Haut gemalt (autos/bemalung.js) */
const KAROSSE = {};
/* Linie aus Punkten [z, y], an den Knicken weich gerundet */
KAROSSE.linie = (pts, weich = 0.07) => {
  const roh = (z) => {
    if (z <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++)
      if (z <= pts[i][0]) {
        const [a, b] = [pts[i - 1], pts[i]];
        return a[1] + ((b[1] - a[1]) * (z - a[0])) / (b[0] - a[0] || 1);
      }
    return pts[pts.length - 1][1];
  };
  return (z) => {
    let s = 0;
    for (let k = -3; k <= 3; k++) s += roh(z + (k / 3) * weich);
    return s / 7;
  };
};
KAROSSE.baue = (m) => {
  const L = m.lang / 2,
    B = m.breit / 2,
    oben = KAROSSE.linie(m.dach),
    R = m.kasten,
    schulter = m.schulter,
    ecke = m.ecke || 0.28;
  /* Breite im Grundriss: vorne und hinten gerundet, in der Mitte leicht bauchig */
  const breite = (z) => {
    const v = clamp((-L + ecke - z) / ecke),
      h = clamp((z - (L - ecke * 0.7)) / (ecke * 0.7));
    return (
      B * (1 - 0.018 * (z / L) ** 2) -
      ecke * 0.9 * (1 - Math.sqrt(1 - Math.min(1, v * v))) -
      ecke * 0.6 * (1 - Math.sqrt(1 - Math.min(1, h * h)))
    );
  };
  const unten = (z) => {
    for (const zr of m.achsen) {
      const d = Math.abs(z - zr);
      if (d < R) return Math.max(m.schweller, m.rad + Math.sqrt(R * R - d * d));
    }
    return m.schweller + 0.1 * clamp((-L + 0.45 - z) / 0.45) + 0.14 * clamp((z - L + 0.5) / 0.5);
  };
  const seite = (y, z) => {
    const w = breite(z);
    if (y > schulter) return w - 0.022 - m.einzug * (y - schulter);
    const q = (schulter - y) / (schulter - m.schweller);
    return w * (1 - 0.055 * Math.max(0, q - 0.45) ** 1.5 * 2) - 0.012 * Math.sin(q * Math.PI * 2) * (m.sicke ?? 1);
  };
  /* Front und Heck stehen schräg */
  const schraeg = (y, z) =>
    (y - 0.55) * (m.frontNeigung ?? 0.12) * clamp(1 - (z + L) / 0.7) -
    (y - 0.7) * (m.heckNeigung ?? 0.08) * clamp(1 - (L - z) / 0.5);
  /* Schnitte: dicht an den Rundungen und Radkästen */
  const Z = new Set();
  for (let i = 0; i <= 58; i++) Z.add(-L + (i / 58) * 2 * L);
  for (const f of [0.004, 0.02, 0.045, 0.08, 0.13, 0.19]) (Z.add(-L + f), Z.add(L - f));
  for (const zr of m.achsen) {
    for (let i = 1; i < 16; i++) Z.add(zr - R * Math.cos((i / 16) * Math.PI));
    for (const e of [-1, 1]) (Z.add(zr + e * R * 0.9995), Z.add(zr + e * R * 1.0005));
  }
  for (const [z] of m.dach) for (const d of [-0.07, -0.035, 0, 0.035, 0.07]) if (Math.abs(z + d) < L) Z.add(z + d);
  const S = [...Z].sort((a, b) => a - b).filter((z, i, a) => !i || z - a[i - 1] > 1e-5);
  const NS = 14,
    NK = 5,
    NO = 5,
    J = NS + NK + NO;
  /* Bogenlänge der Dachlinie, damit steile Scheiben genug Bild bekommen */
  const bogen = [0];
  for (let i = 1; i < S.length; i++) bogen.push(bogen[i - 1] + Math.hypot(S[i] - S[i - 1], oben(S[i]) - oben(S[i - 1])));
  const gl = bogen[bogen.length - 1];
  const schnitt = (z) => {
    const yo = oben(z),
      rc = Math.min(m.kante ?? 0.09, 0.03 + (z + L) * 0.25, 0.03 + (L - z) * 0.4),
      yu = unten(z),
      ys = Math.max(yu + 0.04, yo - rc),
      P = [];
    for (let j = 0; j < NS; j++) {
      const y =
        ys > schulter + 0.03 && yu < schulter - 0.02
          ? j < 9
            ? yu + ((schulter - yu) * j) / 8
            : schulter + ((ys - schulter) * (j - 8)) / 5
          : yu + ((ys - yu) * j) / (NS - 1);
      P.push([seite(y, z), y]);
    }
    const xs = P[NS - 1][0];
    for (let j = 1; j <= NK; j++) {
      const w = (j / NK) * (Math.PI / 2);
      P.push([xs - rc + rc * Math.cos(w), ys + (yo - ys) * Math.sin(w)]);
    }
    const x0 = xs - rc;
    for (let j = 1; j <= NO; j++) {
      const x = x0 * (1 - j / NO);
      P.push([x, yo + (m.woelbung ?? 0.035) * (1 - (x / x0) ** 2)]);
    }
    return P;
  };
  const teile = [];
  for (const e of [1, -1]) {
    const pos = [],
      idx = [],
      n = J;
    S.forEach((z) => {
      for (const [x, y] of schnitt(z)) pos.push(e * x, y, z + schraeg(y, z));
    });
    for (let i = 0; i < S.length - 1; i++)
      for (let j = 0; j < n - 1; j++) {
        const a = i * n + j,
          b = a + n;
        e > 0 ? idx.push(a, a + 1, b, a + 1, b + 1, b) : idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    /* an der Mittelnaht zeigt alles gerade nach oben */
    const N = g.attributes.normal;
    for (let i = 0; i < S.length; i++) {
      const k = i * n + n - 1,
        l = Math.hypot(N.getY(k), N.getZ(k)) || 1;
      N.setXYZ(k, 0, N.getY(k) / l, N.getZ(k) / l);
    }
    /* Seite und Dach bekommen eigene Bilder */
    for (const [art, von, bis] of [
      ['seite', 0, NS - 1],
      ['dach', NS - 1, n - 1],
    ]) {
      const q = g.clone(),
        uv = new Float32Array(S.length * n * 2);
      for (let i = 0; i < S.length; i++)
        for (let j = 0; j < n; j++) {
          const k = i * n + j;
          if (art === 'seite') {
            uv[k * 2] = (S[i] + L) / (2 * L);
            uv[k * 2 + 1] = pos[k * 3 + 1] / m.hoch;
          } else {
            uv[k * 2] = 0.5 + pos[k * 3] / m.breit;
            uv[k * 2 + 1] = 1 - bogen[i] / gl;
          }
        }
      q.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      const I = [];
      for (let i = 0; i < S.length - 1; i++)
        for (let j = von; j < bis; j++) for (let r = 0; r < 6; r++) I.push(idx[(i * (n - 1) + j) * 6 + r]);
      q.setIndex(I);
      teile.push([art, q]);
    }
  }
  /* Front und Heck: gewölbte Flächen mit derselben Kante wie der Körper */
  for (const [art, z, e] of [
    ['front', -L, -1],
    ['heck', L, 1],
  ]) {
    const P = schnitt(z),
      pos = [],
      uv = [],
      idx = [],
      K = 12,
      yo = P[P.length - 1][1],
      yu = P[0][1];
    P.forEach(([x, y]) => {
      for (let k = 0; k <= K; k++) {
        const u = (k / K) * 2 - 1,
          r = (1 - u * u) * 0.05 * Math.sin(Math.PI * clamp((y - yu) / (yo - yu)) * 0.9 + 0.15);
        pos.push(u * x, y, z + schraeg(y, z) + e * r);
        /* von vorne gesehen liegt +x links */ uv.push(0.5 + (e * u * x) / m.breit, y / m.hoch);
      }
    });
    for (let j = 0; j < P.length - 1; j++)
      for (let k = 0; k < K; k++) {
        const a = j * (K + 1) + k,
          b = a + K + 1;
        e > 0 ? idx.push(a, a + 1, b, a + 1, b + 1, b) : idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    teile.push([art, g]);
  }
  /* Bogenlänge an einer Stelle z, für die Bemalung */
  const s = (z) => {
    let i = S.findIndex((q) => q >= z);
    if (i < 1) i = 1;
    return (bogen[i - 1] + ((bogen[i] - bogen[i - 1]) * (z - S[i - 1])) / (S[i] - S[i - 1])) / gl;
  };
  return { teile, s, gl, vorneBreit: breite(-L), hintenBreit: breite(L), seite, oben, unten, schraeg };
};
