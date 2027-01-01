/* Durchgang neben dem Laden: Steinplatten, Lichter und der Eingang im Felsen zu Dusche und Garderobe */
const FELSTUER = { x: 15.18, z: 29.9 };
{
  const { x, z } = FELSTUER,
    g = new THREE.Group(),
    dunkel = std('#5b524b', { map: FELS, normalMap: FELSN, roughness: 0.75 }),
    platte = std('#a39a90', { map: FELS, normalMap: FELSN, normalScale: new THREE.Vector2(0.4, 0.4), roughness: 0.8 }),
    schwarz = std('#17191b', { metalness: 0.5, roughness: 0.4 }),
    led = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb469').multiplyScalar(2) }),
    Q = (m, x0, x1, y0, y1, z0, z1, s = 0.6) =>
      g.add(mesh(wuv(box(x1 - x0, y1 - y0, z1 - z0), s), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  /* Portal aus Stein, hinten im Fels */
  const a = -0.72,
    b = 0.72,
    h = 2.45;
  Q(dunkel, -1.3, a, 0, 3.1, 0, 2.6);
  Q(dunkel, b, 1.75, 0, 3.1, 0, 2.6);
  Q(dunkel, -1.3, 1.75, h, 3.1, 0, 2.6);
  Q(platte, a, b, -0.1, 0.07, -0.25, 2.2);
  /* Lichtband rundum, warm ausgeleuchteter Gang */
  for (const e of [a, b - 0.025]) Q(led, e, e + 0.025, 0.07, h, 0.1, 0.13);
  Q(led, a, b, h - 0.025, h, 0.1, 0.13);
  const gang = new THREE.Mesh(
    new THREE.PlaneGeometry(b - a, h - 0.07),
    new THREE.MeshBasicMaterial({
      map: canvasTex(384, 640, (c, W_, H_) => {
        /* Blick hinein: Steingang mit Duschen rechts, in Perspektive gemalt */
        const q = c.createLinearGradient(0, 0, 0, H_);
        q.addColorStop(0, '#3a2a1e');
        q.addColorStop(0.45, '#7a5232');
        q.addColorStop(1, '#2b211a');
        c.fillStyle = q;
        c.fillRect(0, 0, W_, H_);
        const fx = W_ * 0.5,
          fy = H_ * 0.46,
          P = (x, y, t) => [fx + (x - fx) * t, fy + (y - fy) * t],
          V = (f, ...p) => {
            c.fillStyle = f;
            c.beginPath();
            p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
            c.fill();
          };
        V('#4a4038', P(0, 0, 1), P(0, 0, 0.3), P(0, H_, 0.3), P(0, H_, 1));
        V('#453b33', P(W_, 0, 1), P(W_, 0, 0.3), P(W_, H_, 0.3), P(W_, H_, 1));
        V('#5a4c40', P(0, H_, 1), P(0, H_, 0.3), P(W_, H_, 0.3), P(W_, H_, 1));
        V('#8a643f', P(0, 0, 1), P(0, 0, 0.3), P(W_, 0, 0.3), P(W_, 0, 1));
        V('#b9824c', P(0, 0, 0.3), P(W_, 0, 0.3), P(W_, H_, 0.3), P(0, H_, 0.3));
        for (const t of [0.95, 0.7, 0.52, 0.4]) {
          V('#ffcf93', P(W_, H_ * 0.1, t), P(W_, H_ * 0.1, t * 0.86), P(W_, H_ * 0.92, t * 0.86), P(W_, H_ * 0.92, t));
          V('#2c2520', P(0, H_ * 0.12, t), P(0, H_ * 0.12, t * 0.985), P(0, H_ * 0.96, t * 0.985), P(0, H_ * 0.96, t));
        }
        for (const [x, y] of [
          [0, 0],
          [W_, 0],
        ]) {
          c.strokeStyle = '#ffd9a6';
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(...P(x, y, 1));
          c.lineTo(...P(x, y, 0.3));
          c.stroke();
        }
        for (let i = 0; i < 2600; i++) {
          c.fillStyle = `rgba(${hash(i, 1) > 0.5 ? '255,220,170' : '0,0,0'},.05)`;
          c.fillRect(hash(i, 2) * W_, hash(i, 3) * H_, 3 + hash(i, 4) * 16, 2);
        }
      }),
    }),
  );
  gang.position.set((a + b) / 2, 0.07 + (h - 0.07) / 2, 1.5);
  gang.rotation.y = Math.PI;
  g.add(gang);
  /* Schild über dem Eingang */
  const schild = (w, hh, s, k) =>
    new THREE.Mesh(
      new THREE.PlaneGeometry(w, hh),
      new THREE.MeshBasicMaterial({
        map: canvasTex(768, Math.round((768 * hh) / w), (c, W_, H_) => {
          c.fillStyle = '#12363a';
          c.fillRect(0, 0, W_, H_);
          c.fillStyle = '#fff';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          s.forEach((z_, i) => {
            c.font = `700 ${H_ * k}px "Barlow Condensed","Arial Narrow",Arial`;
            c.fillText(z_, W_ / 2, (H_ * (i + 0.54)) / s.length, W_ * 0.9);
          });
        }),
      }),
    );
  const s1 = schild(1.9, 0.34, ['Dusche & Garderobe'], 0.7);
  s1.position.set(0.1, 2.78, -0.012);
  s1.rotation.y = Math.PI;
  g.add(s1);
  /* Platten im Durchgang, niedrige Leuchten am Rand */
  for (let i = 0; i < 9; i++) {
    const p = mesh(wuv(box(0.98 + hash(i, 3) * 0.12, 0.06, 0.58), 0.7), platte, hash(i, 1) * 0.1 - 0.05, 0.015, -0.75 - i * 0.74);
    p.rotation.y = (hash(i, 2) - 0.5) * 0.07;
    g.add(p);
  }
  for (const d of [-1.2, -3.6, -6]) {
    g.add(mesh(cylG(0.035, 0.035, 0.42, 12), schwarz, 0.78, 0.2, d), mesh(cylG(0.036, 0.036, 0.06, 12), led, 0.78, 0.36, d));
    g.add(mesh(cylG(0.06, 0.04, 0.025, 14), schwarz, 0.78, 0.415, d));
  }
  /* Wegweiser vorne an der Ecke des Ladens */
  const st = mesh(box(0.05, 1.9, 0.05), schwarz, 0.95, 0.9, -7.35),
    s2 = schild(0.92, 0.42, ['Dusche &', 'Garderobe  ↑'], 0.42);
  s2.position.set(0.95, 1.62, -7.385);
  s2.rotation.y = Math.PI;
  g.add(st, mesh(box(0.96, 0.46, 0.03), schwarz, 0.95, 1.62, -7.36), s2);
  W(g, x, Y0 - 0.03, z);
  block.push([x + 0.95, z - 7.35, 0.08]);
  /* Wände des Gangs: rechts und links vom Eingang geht es nicht weiter */
  block.push([x - 1.3, x + a, z, z + 3], [x + b, x + 2.2, z, z + 3]);
}
