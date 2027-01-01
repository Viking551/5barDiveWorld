/* Beleuchtete Plakatwand an der Strasse: dunkles Metall, Holz und warmes Licht wie Laden und Garderobe.
   Neues Plakat: Bild nach bilder/partner legen und hier eintragen. x, y = Mitte auf der Wand, b = Breite, h = Höhe in Metern */
const PLAKATE = [
  {
    bild: 'bilder/partner/diwa-lodges.webp',
    name: 'DIWA Lodges',
    url: 'https://diwalodge.com',
    x: -0.5,
    y: 1.62,
    b: 1.3,
    h: 1.95,
  },
];
{
  const x = 23.6,
    z = 20.75,
    g = new THREE.Group(),
    metall = std('#1b1e20', { metalness: 0.65, roughness: 0.38 }),
    holz = std('#fff', { map: HOLZ([96, 62, 38], [156, 108, 70], 5), roughness: 0.6 }),
    flaeche = std('#3d3833', { map: FELS, normalMap: FELSN, normalScale: new THREE.Vector2(0.25, 0.25), roughness: 0.8 }),
    led = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc88f').multiplyScalar(2.1) }),
    B = 2.9,
    U = 0.5,
    O = 2.78,
    Q = (m, a, b, c, d, e, f, s = 0.6) => g.add(mesh(wuv(box(b - a, d - c, f - e), s), m, (a + b) / 2, (c + d) / 2, (e + f) / 2));
  /* vorne ist -z, das Lokale wird um 180 Grad gedreht: hier schaut die Wand nach +z */
  Q(flaeche, -B / 2, B / 2, U, O, -0.05, 0);
  for (const e of [-1, 1]) {
    Q(metall, e * (B / 2 + 0.04) - 0.05, e * (B / 2 + 0.04) + 0.05, 0, O + 0.1, -0.09, 0.09);
    Q(metall, e * (B / 2 + 0.04) - 0.16, e * (B / 2 + 0.04) + 0.16, 0, 0.03, -0.24, 0.24);
  }
  Q(metall, -B / 2, B / 2, U - 0.07, U, -0.08, 0.08);
  /* Holzsockel aus Latten, Dach mit Lichtband */
  for (let i = 0; i < 3; i++) Q(holz, -B / 2, B / 2, 0.1 + i * 0.11, 0.19 + i * 0.11, -0.03, 0.02, 0.9);
  Q(holz, -B / 2 - 0.16, B / 2 + 0.16, O + 0.1, O + 0.15, -0.16, 0.34, 0.9);
  Q(metall, -B / 2 - 0.17, B / 2 + 0.17, O + 0.15, O + 0.17, -0.17, 0.35);
  Q(led, -B / 2 + 0.03, B / 2 - 0.03, O + 0.08, O + 0.098, 0.2, 0.225);
  /* Lichtschein auf der Wand */
  const schein = new THREE.Mesh(
    new THREE.PlaneGeometry(B, 1.5),
    new THREE.MeshBasicMaterial({
      map: canvasTex(8, 128, (c, w, h) => {
        const q = c.createLinearGradient(0, 0, 0, h);
        q.addColorStop(0, '#fff');
        q.addColorStop(0.35, '#555');
        q.addColorStop(1, '#000');
        c.fillStyle = q;
        c.fillRect(0, 0, w, h);
      }),
      color: new THREE.Color('#ffb877').multiplyScalar(0.55),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  schein.position.set(0, O - 0.75, 0.003);
  g.add(schein);
  for (const p of PLAKATE) {
    /* schmaler Lichtrand hinter dem Plakat, vier Haltepunkte */
    Q(led, p.x - p.b / 2 - 0.012, p.x + p.b / 2 + 0.012, p.y - p.h / 2 - 0.012, p.y + p.h / 2 + 0.012, 0.004, 0.012);
    const bild = new THREE.Mesh(
      new THREE.PlaneGeometry(p.b, p.h),
      new THREE.MeshBasicMaterial({ map: sr(loader.load(p.bild)), color: '#f4f1ec' }),
    );
    bild.position.set(p.x, p.y, 0.022);
    g.add(bild);
    for (const e of [-1, 1])
      for (const f of [-1, 1]) {
        const k = mesh(
          cylG(0.014, 0.014, 0.014, 14),
          std('#c9a063', { metalness: 0.9, roughness: 0.25 }),
          p.x + e * (p.b / 2 - 0.045),
          p.y + f * (p.h / 2 - 0.045),
          0.028,
        );
        k.rotation.x = Math.PI / 2;
        g.add(k);
      }
  }
  /* runder 5bar-Sticker, leicht schräg aufgeklebt */
  {
    const s = new THREE.Group(),
      rand = new THREE.Mesh(new THREE.CircleGeometry(0.4, 48), std('#f5f3ee', { roughness: 0.35 })),
      kern = new THREE.Mesh(new THREE.CircleGeometry(0.375, 48), std('#111517', { roughness: 0.3 })),
      logo = new THREE.Mesh(
        new THREE.PlaneGeometry(0.72, 0.72),
        new THREE.MeshBasicMaterial({ map: T('logo'), transparent: true }),
      );
    kern.position.z = 0.002;
    logo.position.z = 0.004;
    s.add(rand, kern, logo);
    s.position.set(0.83, 1.75, 0.01);
    s.rotation.z = 0.12;
    g.add(s);
  }
  g.rotation.y = Math.PI;
  W(g, x, Y0 - 0.03, z);
  block.push([x - 1.65, x + 1.65, z - 0.1, z + 0.1]);
  world.plakatwand = { x, z };
}
