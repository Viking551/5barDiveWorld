/* Logbuch-Terminal am Parkplatz: schräger Bildschirm zum Antippen, zeigt die Tauchgänge vom Baumgärtli */
{
  const x = 5.35,
    z = 10.75,
    DREH = -0.12,
    g = new THREE.Group(),
    weiss = std('#e9ecec', { roughness: 0.38, envMapIntensity: 0.7 }),
    grau = std('#2a3033', { metalness: 0.5, roughness: 0.45 }),
    holz = std('#fff', { map: HOLZ([120, 82, 50], [184, 138, 92], 5), roughness: 0.6 }),
    B = 1.56;
  /* Umriss von der Seite (Tiefe, Höhe), über die Breite gezogen */
  const seite = (p, breit, mat) => {
    const s = new THREE.Shape(p.map(([a, b]) => new THREE.Vector2(a, b))),
      e = new THREE.ExtrudeGeometry(s, {
        depth: breit,
        bevelEnabled: true,
        bevelSize: 0.012,
        bevelThickness: 0.012,
        bevelSegments: 3,
      });
    e.translate(0, 0, -breit / 2);
    e.rotateY(-Math.PI / 2);
    g.add(mesh(e, mat));
  };
  seite(
    [
      [0.1, 0.07],
      [-0.32, 0.07],
      [-0.32, 1.21],
      [0.27, 0.79],
    ],
    1.02,
    holz,
  );
  seite(
    [
      [0.16, 0],
      [-0.38, 0],
      [-0.38, 0.07],
      [0.16, 0.07],
    ],
    1.12,
    grau,
  );
  /* weisse Platte mit Bildschirm, 36 Grad geneigt */
  const platte = new THREE.Group(),
    RUND = (b, h, r) => {
      const s = new THREE.Shape();
      s.moveTo(-b / 2 + r, -h / 2);
      s.absarc(b / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0);
      s.absarc(b / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
      s.absarc(-b / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI);
      s.absarc(-b / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
      return s;
    };
  const brett = new THREE.ExtrudeGeometry(RUND(B, 1, 0.05), {
    depth: 0.06,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 4,
    curveSegments: 10,
  });
  platte.add(mesh(brett, weiss, 0, 0, -0.072));
  platte.add(mesh(box(1.4, 0.8, 0.004), '#0a0d0e', 0, 0.02, 0.013));
  const PX = SCHONEN.klein ? 900 : 1500,
    bild = canvasTex(PX, PX * 0.5625, () => {});
  bild.anisotropy = 16;
  const schirm = new THREE.Mesh(
    new THREE.PlaneGeometry(1.36, 0.765),
    std('#555', {
      map: bild,
      emissive: '#fff',
      emissiveMap: bild,
      emissiveIntensity: 0.72,
      roughness: 0.28,
      envMapIntensity: 0.35,
    }),
  );
  schirm.position.set(0, 0.02, 0.0165);
  platte.add(schirm);
  platte.rotation.x = -0.94;
  platte.position.set(0, 1.07, 0);
  g.add(platte);
  g.rotation.y = DREH;
  W(g, x, Y0, z);
  block.push([x - 0.8, x + 0.8, z - 0.5, z + 0.5]);

  /* Anzeige: links die Liste, rechts der gewählte Tauchgang */
  const SEITE = 0.29;
  const malen = (i) => {
    const c = bild.image.getContext('2d'),
      w = PX,
      h = PX * 0.5625,
      s = w / 1500,
      D = LOGBUCH_DATEN,
      d = D[i],
      { zahl, profil } = LOGBUCH_ZEICHNEN,
      text = (t, a, b, f, farbe, al = 'left') => {
        c.font = f.replace(/([\d.]+)px/, (_, n) => n * s + 'px') + ' Barlow,Arial,sans-serif';
        c.fillStyle = farbe;
        c.textAlign = al;
        c.fillText(t, a * s, b * s);
      };
    c.textBaseline = 'alphabetic';
    c.fillStyle = '#12333b';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#0a2128';
    c.fillRect(0, 0, w * SEITE, h);
    text('Logbuch', 32, 82, '700 66px', '#ffd84a');
    text('Tauchplatz Baumgärtli', 34, 120, '500 28px', '#dfeaec');
    D.forEach((e, k) => {
      const Y = 148 + (D.length - 1 - k) * 61;
      if (k === i) {
        c.fillStyle = '#1f6f86';
        c.fillRect(0, Y * s, w * SEITE, 59 * s);
      }
      text(e.datum, 34, Y + 41, (k === i ? '700' : '500') + ' 33px', '#fff');
      text(`${zahl(e.tiefe, 1)} m`, 1500 * SEITE - 26, Y + 41, '500 33px', k === i ? '#ffd84a' : '#a9c3c9', 'right');
    });
    const l = 1500 * SEITE + 36;
    text(`Tauchgang ${d.nr}`, l, 78, '700 56px', '#fff');
    text(`${d.datum}, ${d.zeit} Uhr`, 1464, 76, '500 38px', '#dfeaec', 'right');
    profil(c, l * s, 108 * s, (1464 - l) * s, 490 * s, d, 27 * s);
    [
      ['Tiefe', `${zahl(d.tiefe, 1)} m`],
      ['Dauer', `${d.dauer} min`],
      ['Wasser', `${zahl(d.temp, 1)} °C`],
      ['Verbrauch', `${zahl(d.verbrauch, 1)} l/min`],
    ].forEach(([a, b], k) => {
      const X = l + k * 252;
      text(a, X, 660, '500 30px', '#a9c3c9');
      text(b, X, 712, '700 48px', '#fff');
    });
    text('Antippen zum Vergrössern', 1464, 800, '600 32px', '#ffd84a', 'right');
    bild.needsUpdate = true;
  };
  let i = LOGBUCH_DATEN.length - 1;
  malen(i);
  if (document.fonts) document.fonts.ready.then(() => malen(i));
  world.logbuch = {
    x,
    z,
    schirm,
    get nr() {
      return i;
    },
    zeige: (n) => malen((i = (n + LOGBUCH_DATEN.length) % LOGBUCH_DATEN.length)),
    /* Ort auf dem Bildschirm (0 bis 1, von links oben) zu einem Tauchgang in der Liste */
    zeile: (u, v) => {
      const k = Math.floor((v * 843.75 - 148) / 61);
      return u < SEITE && k >= 0 && k < LOGBUCH_DATEN.length ? LOGBUCH_DATEN.length - 1 - k : -1;
    },
  };
}
