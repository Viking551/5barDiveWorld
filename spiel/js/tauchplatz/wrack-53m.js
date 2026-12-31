/* Wrack, 53 m: Kajütboot nach dem Tauchvideo «1st Tec Dive». Es liegt rund 25 m hinter dem Ende der Steilwand.
   Bug = +z. s läuft vom Heck (0) zum Bug (1), v quer von -1 bis 1 */
{
  const LANG = 8.6,
    ORT = WRACKPLATZ,
    g = new THREE.Group(),
    Z = (s) => (s - 0.5) * LANG,
    /* halbe Breite und Bordhöhe über dem Kiel */
    halb = (s) => {
      const bug = s > 0.42 ? 1 - ((s - 0.42) / 0.58) ** 2.5 : 1 - 0.2 * ((0.42 - s) / 0.42) ** 2;
      return 1.36 * Math.max(0, bug) * Math.sqrt(Math.min(1, s / 0.045 + 0.35));
    },
    bord = (s) => 1.18 + 0.42 * s * s,
    kiel = (s) => 0.5 * Math.max(0, (s - 0.72) / 0.28) ** 2.2,
    /* Punkt auf der Bordwand: q = 0 Kiel, 1 Bordkante */
    wand = (s, q, e, innen = 0) => {
      const b = Math.max(0, halb(s) - innen),
        k = kiel(s),
        voll = 1 - 0.55 * ss(0.6, 1, s);
      return [
        e * b * Math.sin(Math.min(1, q * (1 + 0.35 * voll)) * 1.571) * (0.88 + 0.12 * q),
        k + (bord(s) - k) * q ** 1.7,
        Z(s),
      ];
    },
    /* halbe Innenbreite auf der Höhe y */
    breitBei = (s, y) => wand(s, Math.max(0, Math.min(1, (y - kiel(s)) / (bord(s) - kiel(s)))) ** (1 / 1.7), 1, 0.1)[0],
    flaeche = (nu, nv, f, mat, uvx = 1) => {
      const P = [],
        U = [],
        I = [];
      for (let i = 0; i <= nu; i++)
        for (let j = 0; j <= nv; j++) {
          P.push(...f(i / nu, j / nv));
          U.push((i / nu) * uvx, j / nv);
          if (i < nu && j < nv) {
            const a = i * (nv + 1) + j;
            I.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1);
          }
        }
      const b = new THREE.BufferGeometry();
      b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      b.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      b.setIndex(I);
      b.computeVertexNormals();
      const m = mesh(b, mat);
      g.add(m);
      return m;
    },
    linie = (pts, r, mat, n = 40) => {
      const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))), n, r, 6), mat);
      g.add(m);
      return m;
    },
    /* gerader Balken zwischen zwei Punkten */
    balken = (a, b, d, h, mat) => {
      const A = V3(...a),
        B = V3(...b),
        m = mesh(box(d, h, A.distanceTo(B)), mat);
      m.position.copy(A).add(B).multiplyScalar(0.5);
      m.lookAt(B);
      g.add(m);
      return m;
    };
  /* heller Rumpf unter einem Schleier aus Schlick und Algen */
  const schlick = (grund, dichte) =>
      canvasTex(1024, 512, (c, w, h) => {
        c.fillStyle = grund;
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 2600 * dichte; i++) {
          const x = hash(i, 1) * w,
            y = hash(i, 2) * h,
            r = 2 + hash(i, 3) ** 3 * 46;
          c.fillStyle =
            hash(i, 4) < 0.62 ? `rgba(92,98,74,${0.05 + hash(i, 5) * 0.12})` : `rgba(226,226,208,${0.05 + hash(i, 6) * 0.1})`;
          c.beginPath();
          c.ellipse(x, y, r, r * (0.35 + hash(i, 7) * 0.5), hash(i, 8) * 3, 0, 7);
          c.fill();
        }
        /* Laufspuren */
        for (let i = 0; i < 150; i++) {
          c.fillStyle = `rgba(70,66,48,${0.06 + hash(i, 9) * 0.14})`;
          c.fillRect(hash(i, 10) * w, hash(i, 11) * h * 0.5, 1 + hash(i, 12) * 5, 40 + hash(i, 13) * 240);
        }
      }),
    rumpf = std('#c9ccc0', { map: schlick('#c4c6ba', 1), roughness: 0.75, side: THREE.DoubleSide }),
    deck = std('#d6d8cc', { map: schlick('#d2d3c7', 0.7), roughness: 0.7, side: THREE.DoubleSide }),
    dunkel = std('#25261f', { roughness: 0.95 }),
    holz = std('#a19a80', { map: HOLZT, roughness: 1 }),
    hell = std('#d8dacd', { roughness: 0.8 }),
    grund = std('#8c8568', { roughness: 1, side: THREE.DoubleSide });
  for (const e of [-1, 1]) {
    flaeche(56, 14, (u, v) => wand(e > 0 ? u : 1 - u, v, e), rumpf, 3);
    /* innen etwas kleiner, damit die Bordwand eine Dicke hat */
    flaeche(46, 8, (u, v) => wand((e > 0 ? 1 - u : u) * 0.6, 0.3 + 0.7 * v, e, 0.07), deck, 2);
  }
  /* Heckspiegel */
  flaeche(
    12,
    8,
    (u, v) => wand(0, v, 1).map((x, i) => (i ? x - (i === 2 ? 0.05 * Math.cos((u - 0.5) * 3) : 0) : x * (1 - 2 * u))),
    rumpf,
  );
  /* dunkle Scheuerleiste rundum und helle Bordkante */
  const rund = (dy, aus, bis = 1) => {
    const p = [];
    for (let i = 0; i <= 40; i++) {
      const s = 1 - (i / 40) * bis;
      p.push([-(halb(s) + aus), bord(s) + dy, Z(s)]);
    }
    return [...p.map(([x, y, z]) => [-x, y, z]).reverse(), ...p.slice(1)];
  };
  linie(rund(-0.13, 0.015), 0.04, dunkel, 160);
  linie(rund(0.0, -0.02), 0.038, hell, 160);
  for (const e of [-1, 1])
    linie(
      rund(-0.05, -0.13).filter((p) => p[2] < Z(0.36) && p[0] * e > 0),
      0.025,
      hell,
      40,
    );
  /* Vordeck: glatt und leicht gewölbt, hinten ein V, in dem die Kajüte beginnt */
  const SPITZE = 0.8,
    KAJ = 0.33, // hinteres Ende der Kajüte
    seitDeck = 0.8, // ab hier (Anteil der Breite) läuft das Deck seitlich weiter
    vKante = (v) => SPITZE - Math.min(1, Math.abs(v) / seitDeck) * 0.26,
    oben = (s, v) => bord(s) + 0.13 * (1 - v * v) * Math.min(1, halb(s) / 1.2),
    aufDeck = (s, v) => [halb(s) * v, oben(s, v), Z(s)];
  flaeche(
    26,
    24,
    (u, w) => {
      const v = w * 2 - 1,
        a = Math.abs(v) < seitDeck ? vKante(v) : 0.54;
      return aufDeck(a + (1 - a) * u, v);
    },
    deck,
  );
  for (const e of [-1, 1]) flaeche(20, 3, (u, w) => aufDeck(KAJ + (0.55 - KAJ) * u, e * (seitDeck + (1 - seitDeck) * w)), deck);
  /* niedriges Süll um die Kajüte, nach vorne spitz zulaufend */
  const RAND = [];
  for (let i = 0; i <= 10; i++) RAND.push([seitDeck, KAJ + (0.54 - KAJ) * (i / 10)]);
  for (let i = 1; i <= 8; i++) RAND.push([seitDeck * (1 - i / 8), vKante(seitDeck * (1 - i / 8))]);
  const auf = (i, e, h) => {
    const [x, y, z] = aufDeck(RAND[i][1], RAND[i][0]);
    return [e * x * (1 - h * 0.1), y + h, z];
  };
  for (const e of [-1, 1]) {
    flaeche(RAND.length - 1, 2, (u, v) => auf(Math.round(u * (RAND.length - 1)), e, v * 0.28 - 0.18), deck);
    /* Gerippe: die Scheiben und das Dach fehlen */
    const n = RAND.length - 1,
      H = (i) => 0.86 - 0.5 * ss(9, n, i);
    for (const i of [0, 3, 6, 10, 13, 16]) balken(auf(i, e, 0.06), auf(i, e, H(i)), 0.05, 0.05, holz);
    linie(
      RAND.map((_, i) => auf(i, e, H(i))),
      0.032,
      holz,
    );
    linie(
      RAND.map((_, i) => auf(i, e, 0.1)),
      0.026,
      hell,
    );
  }
  /* Querbalken des fehlenden Dachs, einer ist abgebrochen */
  for (const [i, h] of [
    [0, 0.88],
    [6, 0.88],
    [10, 0.84],
    [13, 0.68],
  ])
    balken(auf(i, -1, h), auf(i, 1, h), 0.06, 0.05, holz);
  balken(auf(3, -1, 0.86), [0.1, bord(0.4) - 0.25, Z(0.42)], 0.06, 0.05, holz);
  balken([0, bord(0.55) + 0.9, Z(0.54)], [0.04, bord(KAJ) + 0.94, Z(KAJ)], 0.05, 0.05, holz);
  /* Schott hinten an der Kajüte: helle Wand mit offenem Durchgang */
  const yS = bord(KAJ);
  for (const [x, b] of [
    [-0.73, 0.66],
    [0.73, 0.66],
  ])
    g.add(mesh(box(b, 0.95, 0.05), deck, x, yS - 0.2, Z(KAJ)));
  g.add(mesh(box(2.3, 0.2, 0.07), hell, 0, yS + 0.86, Z(KAJ)), mesh(box(0.8, 0.44, 0.04), deck, -0.7, yS + 0.56, Z(KAJ)));
  /* Steuerstand und zwei Bänke */
  g.add(mesh(box(0.62, 0.5, 0.4), deck, 0.62, yS - 0.42, Z(KAJ) - 0.32));
  const rad = mesh(new THREE.TorusGeometry(0.19, 0.016, 8, 30), dunkel, 0.62, yS - 0.04, Z(KAJ) - 0.56);
  rad.rotation.x = -0.5;
  g.add(rad);
  for (const e of [-1, 1]) g.add(mesh(box(0.42, 0.34, 1.7), deck, e * 0.72, 0.62, Z(0.55)));
  /* Schlick im Boot: in der Kajüte wenig, hinten zu einem Hügel angeweht */
  flaeche(
    40,
    16,
    (u, w) => {
      const s = 0.03 + u * 0.7,
        v = w * 2 - 1,
        b = (halb(s) - 0.09) * 0.97;
      return [
        b * v,
        0.42 +
          0.34 * Math.exp(-(((s - 0.13) / 0.1) ** 2)) * (0.7 + 0.3 * v) +
          0.12 * v * v +
          (fbm(s * 9, v * 2.4 + 5, 3) - 0.5) * 0.24,
        Z(s),
      ];
    },
    grund,
    2,
  );
  /* Gewirr aus Ästen, Leitungen und Muscheln in der Kajüte */
  for (let i = 0; i < 46; i++) {
    const s = 0.4 + hash(i, 31) * 0.28,
      x = (hash(i, 32) - 0.5) * 1.0 * halb(s),
      y = 0.6 + hash(i, 33) ** 2 * 0.75,
      a = hash(i, 34) * 6.3,
      l = 0.18 + hash(i, 35) * 0.5;
    linie(
      [
        [x, y, Z(s)],
        [x + Math.cos(a) * l * 0.5, y + 0.1 + hash(i, 36) * 0.14, Z(s) + Math.sin(a) * l * 0.5],
        [x + Math.cos(a + 0.7) * l, y - 0.05 + hash(i, 37) * 0.2, Z(s) + Math.sin(a + 0.7) * l],
      ],
      0.008 + hash(i, 38) * 0.018,
      i % 3 ? dunkel : holz,
      6,
    );
  }
  const mu = new THREE.InstancedMesh(ball(0.035, 7, 5), std('#5d5744', { roughness: 0.9 }), 260),
    D = new THREE.Object3D();
  for (let i = 0; i < 260; i++) {
    const s = 0.3 + hash(i, 41) * 0.66,
      e = i % 2 ? 1 : -1,
      p = i % 5 ? wand(s, 0.93 + hash(i, 42) * 0.05, e) : aufDeck(Math.max(0.56, s), e * (0.82 + hash(i, 43) * 0.16));
    D.position.set(...p);
    D.rotation.set(hash(i, 44) * 6, hash(i, 45) * 6, 0);
    D.scale.set(1.4, 0.6, 0.8).multiplyScalar(0.5 + hash(i, 46) * 0.9);
    D.updateMatrix();
    mu.setMatrixAt(i, D.matrix);
  }
  g.add(mu);
  /* Bugbeschlag und Klampe */
  g.add(mesh(box(0.07, 0.05, 0.3), dunkel, 0, oben(0.94, 0) + 0.03, Z(0.93)));
  for (const e of [-1, 1]) {
    const [x, y, z] = aufDeck(0.72, e * 0.86),
      k = mesh(new THREE.TorusGeometry(0.05, 0.014, 6, 16), dunkel, x, y + 0.02, z);
    g.add(k);
  }
  /* auf dem Hang ausrichten: Boden unter Bug, Heck und beiden Seiten */
  const [x, z] = ORT,
    h = -Math.PI / 2 + 0.28,
    f = [Math.sin(h), Math.cos(h)],
    b = (l, q) => ground(x + f[0] * l + f[1] * q, z + f[1] * l - f[0] * q),
    y = (b(3, 0) + b(-3, 0) + b(0, 1.4) + b(0, -1.4) + 2 * b(0, 0)) / 6;
  g.rotation.set(-Math.atan2(b(3, 0) - b(-3, 0), 6), h, Math.atan2(b(0, 1.4) - b(0, -1.4), 2.8) * 0.7 + 0.09, 'YXZ');
  W(g, x, y - 0.42, z);
  world.wrack = g;
  KUGELN.push([x, y + 0.3, z, 1.25]);
  for (const l of [-2.4, 2.2]) KUGELN.push([x + f[0] * l, y + 0.2 + (b(l, 0) - b(0, 0)) * 0.8, z + f[1] * l, 1.0]);
  spot('wrack', 'Das Bootswrack auf 53 m, hinter der Steilwand. Tiefer geht es heute nicht.', x, y + 1.2, z, 8);
}
