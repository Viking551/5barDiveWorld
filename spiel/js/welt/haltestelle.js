/* Haltestelle für den 5bar Zugersee Shuttle, noch im Bau: Wartehaus, Tafel, Absperrung und gelb-schwarze Bänder.
   Vorne zur Strasse ist +z. Ist der Shuttle einmal fertig: BAUSTELLE auf false stellen */
{
  const BAUSTELLE = true,
    ORT = [32.4, 12.1],
    g = new THREE.Group(),
    stahl = std('#1f2426', { metalness: 0.6, roughness: 0.42 }),
    beton = std('#b3b1aa', { roughness: 0.95, map: ASPH }),
    holz = std('#c9a777', { map: HOLZT, roughness: 0.75 }),
    dunkel = std('#15282b', { roughness: 0.6 }),
    dazu = (geo, mat, x, y, z) => {
      const m = mesh(geo, mat, x, y, z);
      g.add(m);
      return m;
    },
    tafel = (b, h, x, y, z, px, zeichne, ry = 0) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(b, h),
        std('#fff', { roughness: 0.55, map: canvasTex(px, Math.round((px * h) / b), zeichne) }),
      );
      m.position.set(x, y, z);
      m.rotation.y = ry;
      m.receiveShadow = true;
      g.add(m);
      return m;
    },
    schrift = (c, t, x, y, px, farbe, breit, art = '700') => {
      c.fillStyle = farbe;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `${art} ${px}px "Barlow Condensed","Arial Narrow",Arial`;
      c.fillText(t, x, y, breit);
    },
    streifen = (c, w, h, b) => {
      c.fillStyle = '#f2c21c';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#121212';
      for (let x = -h - b * 2; x < w + h; x += b * 2) {
        c.beginPath();
        c.moveTo(x, h);
        c.lineTo(x + b, h);
        c.lineTo(x + b + h, 0);
        c.lineTo(x + h, 0);
        c.fill();
      }
    };
  /* Sockel und Wartehaus */
  dazu(box(4.9, 0.12, 2.3), beton, 0, 0.05, -0.1);
  for (const x of [-2.1, 0, 2.1]) dazu(box(0.09, 2.5, 0.09), stahl, x, 1.35, -1.05);
  for (const x of [-2.1, 2.1]) {
    dazu(box(0.09, 2.36, 0.09), stahl, x, 1.28, 0.55);
    const q = dazu(box(0.08, 0.1, 1.74), stahl, x, 2.52, -0.25);
    q.rotation.x = 0.08;
  }
  dazu(box(4.3, 0.12, 0.09), stahl, 0, 2.45, 0.55);
  dazu(box(4.3, 0.12, 0.09), stahl, 0, 2.59, -1.05);
  /* Rückwand aus Brettern, rechts fehlen noch welche */
  for (let i = 0; i < 15; i++) {
    const y = 0.26 + i * 0.15,
      b = i > 9 && BAUSTELLE ? 2.1 : i > 6 && i % 2 && BAUSTELLE ? 3.1 : 4.14;
    dazu(box(b, 0.135, 0.028), holz, -2.07 + b / 2, y, -0.99);
  }
  /* Dach: die linke Hälfte liegt schon, rechts sieht man die Sparren */
  const dach = dazu(box(BAUSTELLE ? 2.5 : 4.7, 0.05, 2.0), dunkel, BAUSTELLE ? -1.1 : 0, 2.63, -0.22);
  dach.rotation.x = 0.08;
  for (let i = 0; i < 4; i++) {
    const s = dazu(box(0.06, 0.09, 1.9), holz, 0.45 + i * 0.55, 2.62, -0.22);
    s.rotation.x = 0.08;
  }
  /* Bank */
  for (const o of [-0.13, 0, 0.13]) dazu(box(2.5, 0.045, 0.115), holz, -0.6, 0.55, -0.66 + o);
  for (const x of [-1.6, 0.4]) dazu(box(0.06, 0.44, 0.34), stahl, x, 0.32, -0.66);
  /* Name über dem Wartehaus */
  dazu(box(3.5, 0.44, 0.05), stahl, 0, 2.78, 0.62);
  tafel(3.44, 0.38, 0, 2.78, 0.648, 1400, (c, w, h) => {
    c.fillStyle = '#12363a';
    c.fillRect(0, 0, w, h);
    schrift(c, '5bar Zugersee Shuttle', w / 2, h * 0.54, 112, '#ffffff', w - 90);
  });
  /* Haltestellentafel auf dem Mast */
  const mx = 2.95,
    mz = 1.05;
  dazu(cylG(0.035, 0.035, 2.9, 16), stahl, mx, 1.45, mz);
  dazu(cylG(0.16, 0.18, 0.06, 24), beton, mx, 0.06, mz);
  dazu(box(0.64, 0.78, 0.035), stahl, mx, 2.52, mz + 0.045);
  const zeigSchild = (c, w, h) => {
    c.fillStyle = '#12363a';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#f2c21c';
    c.fillRect(0, h - 34, w, 34);
    /* kleiner Bus */
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.roundRect(w * 0.23, h * 0.13, w * 0.54, h * 0.27, 26);
    c.fill();
    c.fillStyle = '#12363a';
    for (let i = 0; i < 4; i++) c.fillRect(w * (0.265 + i * 0.12), h * 0.175, w * 0.1, h * 0.095);
    for (const x of [0.35, 0.65]) {
      c.fillStyle = '#12363a';
      c.beginPath();
      c.arc(w * x, h * 0.4, 37, 0, 7);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(w * x, h * 0.4, 25, 0, 7);
      c.fill();
    }
    schrift(c, '5bar', w / 2, h * 0.57, 118, '#ffffff', w - 50);
    schrift(c, 'Zugersee Shuttle', w / 2, h * 0.71, 74, '#ffffff', w - 50, '600');
    schrift(c, 'Haltestelle Baumgärtli', w / 2, h * 0.83, 50, '#ffd95e', w - 50, '600');
  };
  tafel(0.6, 0.74, mx, 2.52, mz + 0.064, 600, zeigSchild);
  tafel(0.6, 0.74, mx, 2.52, mz + 0.026, 600, zeigSchild, Math.PI);
  /* Fahrplan am Mast: alle anderen Tauchplätze am Zugersee, wie auf der Karte, im Uhrzeigersinn */
  const HALTE = [
    'Rigiblick',
    'Seilbähnli',
    'Zigeunerpläzli',
    'Grafenmättli',
    'Grafstatt',
    'Rossblatten',
    'Känzeli',
    'Egg',
    'Strick',
    'Fischchratte',
  ];
  dazu(box(0.54, 0.92, 0.03), stahl, mx, 1.56, mz + 0.045);
  tafel(0.5, 0.88, mx, 1.56, mz + 0.062, 600, (c, w, h) => {
    c.fillStyle = '#f4f2ea';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#12363a';
    c.fillRect(0, 0, w, 178);
    schrift(c, 'Fahrplan', w / 2, 68, 92, '#ffffff', w - 40);
    schrift(c, 'ab Baumgärtli', w / 2, 138, 54, '#ffd95e', w - 40, '600');
    /* Linie mit Haltepunkten */
    const y = (i) => 226 + i * 70;
    c.fillStyle = '#e0a800';
    c.fillRect(48, y(0), 10, y(HALTE.length - 1) - y(0));
    HALTE.forEach((s, i) => {
      c.beginPath();
      c.arc(53, y(i), 17, 0, 7);
      c.fillStyle = '#12363a';
      c.fill();
      c.beginPath();
      c.arc(53, y(i), 9, 0, 7);
      c.fillStyle = '#ffffff';
      c.fill();
      c.fillStyle = '#12363a';
      c.textBaseline = 'middle';
      c.textAlign = 'left';
      c.font = '600 58px "Barlow Condensed","Arial Narrow",Arial';
      c.fillText(s, 92, y(i) + 2, 380);
      c.textAlign = 'right';
      c.fillStyle = '#8a8a80';
      c.fillText('– –', w - 32, y(i) + 2);
    });
    c.fillStyle = '#7c2029';
    c.fillRect(0, h - 100, w, 100);
    schrift(c, 'Fahrzeiten folgen bald', w / 2, h - 48, 58, '#ffffff', w - 40);
  });
  const x0 = ORT[0],
    z0 = ORT[1];
  W(g, x0, Y0, z0);
  /* für die grosse Ansicht in spiel/fahrplan-gross.js */
  world.fahrplan = { x: x0 + mx, z: z0 + mz, halte: HALTE };
  block.push([x0 - 2.25, x0 + 2.25, z0 - 1.15, z0 - 0.4], [x0 + mx, z0 + mz, 0.12]);
  if (BAUSTELLE) {
    /* Absperrung mit grosser Tafel vor dem Wartehaus */
    const latte = std('#fff', { roughness: 0.6, map: canvasTex(1024, 72, (c, w, h) => streifen(c, w, h, 50)) });
    for (const x of [-1.25, 1.25]) {
      dazu(box(0.07, 1.42, 0.07), holz, x, 0.71, 1.62);
      dazu(box(0.09, 0.07, 0.8), holz, x, 0.05, 1.62);
    }
    for (const y of [0.42, 1.36]) dazu(box(3.0, 0.2, 0.03), latte, 0, y, 1.675);
    dazu(box(2.3, 0.62, 0.03), stahl, 0, 0.89, 1.672);
    tafel(2.26, 0.58, 0, 0.89, 1.69, 1300, (c, w, h) => {
      c.fillStyle = '#f2c21c';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#121212';
      c.lineWidth = 12;
      c.strokeRect(16, 16, w - 32, h - 32);
      schrift(c, 'UNDER CONSTRUCTION', w / 2, h * 0.42, 150, '#121212', w - 90);
      schrift(c, '5bar Zugersee Shuttle', w / 2, h * 0.75, 74, '#121212', w - 90, '600');
    });
    block.push([x0 - 1.5, x0 + 1.5, z0 + 1.5, z0 + 1.75]);
    /* gelb-schwarze Bänder, hängen leicht durch und flattern */
    const bandT = canvasTex(256, 32, (c, w, h) => streifen(c, w, h, 32));
    bandT.wrapS = THREE.RepeatWrapping;
    const pfosten = [
      [-2.75, 1.45],
      [-2.75, -1.5],
      [3.35, -1.5],
    ];
    for (const [x, z] of pfosten) {
      dazu(cylG(0.025, 0.03, 1.15, 10), stahl, x, 0.57, z);
      dazu(cylG(0.13, 0.15, 0.05, 18), dunkel, x, 0.03, z);
      block.push([x0 + x, z0 + z, 0.06]);
    }
    const A = [-1.25, 1.36, 1.62],
      B = [1.25, 1.36, 1.62],
      M = [mx, 1.02, mz],
      P = pfosten.map(([x, z]) => [x, 1.06, z]),
      baender = [];
    for (const [a, b, tief] of [
      [A, P[0], 0.14],
      [P[0], P[1], 0.24],
      [P[1], P[2], 0.36],
      [P[2], M, 0.22],
      [M, B, 0.16],
      [[-2.1, 1.95, 0.6], [2.1, 1.15, 0.6], 0.2],
      [[-2.1, 1.0, 0.6], [2.1, 1.9, 0.6], 0.24],
      [[2.1, 2.45, 0.6], [2.32, 1.3, 0.85], 0.02],
    ]) {
      const l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
        n = Math.max(6, Math.round(l * 7)),
        q = new THREE.PlaneGeometry(1, 1, n, 1),
        uv = q.attributes.uv,
        tex = bandT.clone();
      tex.needsUpdate = true;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * l * 2.6);
      const m = mesh(q, std('#fff', { map: tex, side: THREE.DoubleSide, roughness: 0.5 }));
      m.frustumCulled = false;
      g.add(m);
      baender.push({ q, a, b, tief, n, l, lose: tief < 0.05 });
    }
    const wehen = (t) => {
      for (const [k, { q, a, b, tief, n, l, lose }] of baender.entries()) {
        const p = q.attributes.position,
          quer = V3(b[2] - a[2], 0, a[0] - b[0]).normalize();
        for (let i = 0; i <= n; i++) {
          const u = i / n,
            /* am losen Ende flattert es am meisten */
            f =
              (lose ? u * u * 0.22 : 4 * u * (1 - u) * 0.05) *
              (Math.sin(t * 3.1 + u * l * 3 + k) + 0.5 * Math.sin(t * 5.3 + u * l * 5)),
            dreh = lose ? 1.2 : 0.35 * Math.sin(u * l * 1.7 + k + t * 0.8) * Math.min(1, 6 * u * (1 - u)),
            x = a[0] + (b[0] - a[0]) * u + quer.x * f,
            y = a[1] + (b[1] - a[1]) * u - tief * 4 * u * (1 - u) + f * 0.25,
            z = a[2] + (b[2] - a[2]) * u + quer.z * f,
            h = 0.045;
          for (const s of [0, 1]) {
            const e = s ? -h : h,
              c = lose ? 0 : Math.cos(dreh) * e,
              w = lose ? e : Math.sin(dreh) * e;
            p.setXYZ(i + s * (n + 1), x + quer.x * w, y + c, z + quer.z * w);
          }
        }
        p.needsUpdate = true;
        q.computeVertexNormals();
      }
    };
    wehen(0);
    /* nur bewegen, wenn jemand in der Nähe ist */
    let zuletzt = 0;
    world.haltestelle = (t) => {
      if (t - zuletzt < 0.04 || Math.hypot(cam.position.x - x0, cam.position.z - z0) > 45 || cam.position.y < 0) return;
      zuletzt = t;
      wehen(t);
    };
    /* Baumaterial: Bretterstapel, Leitkegel, Kessel */
    for (let i = 0; i < 7; i++) {
      const s = dazu(
        box(1.9 - hash(i, 3) * 0.2, 0.04, 0.15),
        holz,
        1.35 + (hash(i, 1) - 0.5) * 0.12,
        0.14 + Math.floor(i / 3) * 0.045,
        -0.45 + (i % 3) * 0.17,
      );
      s.rotation.y = (hash(i, 2) - 0.5) * 0.1;
    }
    for (const [x, z, r] of [
      [-2.0, 2.0, 0],
      [2.05, 2.0, 0],
      [-3.2, 0.2, 0.3],
    ]) {
      const k = new THREE.Group();
      k.add(mesh(box(0.34, 0.03, 0.34), dunkel, 0, 0.015, 0));
      for (const [y, h, f] of [
        [0.03, 0.17, '#f2c21c'],
        [0.2, 0.12, '#151515'],
        [0.32, 0.12, '#f2c21c'],
        [0.44, 0.08, '#151515'],
      ]) {
        const R = (v) => 0.125 - v * 0.19;
        k.add(mesh(cylG(R(y + h), R(y), h, 24), std(f, { roughness: 0.55 }), 0, y + h / 2, 0));
      }
      k.position.set(x, 0, z);
      k.rotation.y = r;
      g.add(k);
    }
  }
}
