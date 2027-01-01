/* Dusche und Garderobe im Felsen: Szene, Masse, Bauhelfer.
   Gebaut wird erst beim ersten Betreten, damit Handys vorher keinen Speicher dafür brauchen */
const bad = new THREE.Scene();
bad.background = new THREE.Color('#14100d');
const GX = 4.6, // halbe Breite
  GZ0 = -6.6, // Wand mit den Spiegeln
  GZ1 = 6, // Eingang
  GH = 3.05;
const GAR = { bau: [], fertig: false, tick: [], block: [] };
GAR.bauen = () => {
  if (GAR.fertig) return;
  GAR.fertig = true;
  bad.environment = inn.environment;
  GAR.bau.forEach((f) => f());
  /* alles mit demselben Material zu einem Netz zusammenfassen */
  for (const [mat, b] of GAR.topf) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2));
    const m = new THREE.Mesh(g, mat);
    m.castShadow = m.receiveShadow = !mat.isMeshBasicMaterial;
    bad.add(m);
  }
  GAR.topf.clear();
};
{
  const M = new THREE.Matrix4(),
    NM = new THREE.Matrix3(),
    v = V3(0, 0, 0),
    n = V3(0, 0, 0);
  GAR.topf = new Map();
  /* Teil aufs Sammelnetz legen. mat.userData.s = Texturmass je Meter */
  GAR.teil = (mat, geo, x, y, z, rx = 0, ry = 0, rz = 0) => {
    let b = GAR.topf.get(mat);
    if (!b) GAR.topf.set(mat, (b = { p: [], n: [], u: [] }));
    M.makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z);
    NM.getNormalMatrix(M);
    const g = geo.index ? geo.toNonIndexed() : geo,
      P = g.attributes.position,
      N = g.attributes.normal,
      s = mat.userData.s || 0.5;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M);
      n.fromBufferAttribute(N, i).applyMatrix3(NM).normalize();
      b.p.push(v.x, v.y, v.z);
      b.n.push(n.x, n.y, n.z);
      const a = Math.abs(n.x),
        c = Math.abs(n.y),
        d = Math.abs(n.z);
      if (c >= a && c >= d) b.u.push((mat.userData.quer ? v.z : v.x) * s, (mat.userData.quer ? v.x : v.z) * s);
      else b.u.push((a > d ? v.z : v.x) * s, v.y * s);
    }
  };
  /* Quader von – bis */
  GAR.q = (mat, x0, x1, y0, y1, z0, z1) =>
    GAR.teil(mat, box(x1 - x0, y1 - y0, z1 - z0), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  GAR.einzeln = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    bad.add(m);
    return m;
  };
}
