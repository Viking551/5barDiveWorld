/* Die Automodelle. Neues Auto: hier einen Eintrag ergänzen, in autos.js hinstellen.
   dach = Umriss von der Seite [z, y], vorne ist -z. fenster = Seitenscheiben, saeulen = z der Holme, tueren = z der Fugen */
const MODELLE = {
  /* grosser, kantiger Elektro-SUV mit drei Reihen */
  familie: {
    lang: 5,
    breit: 1.98,
    hoch: 1.8,
    achsen: [-1.62, 1.52],
    rad: 0.385,
    reifen: 0.27,
    kasten: 0.45,
    felge: 'turbine',
    felgenFarbe: '#24272a',
    schweller: 0.3,
    schulter: 1.1,
    einzug: 0.2,
    ecke: 0.24,
    kante: 0.08,
    frontNeigung: 0.05,
    dach: [
      [-2.5, 1.0],
      [-2.4, 1.1],
      [-1.32, 1.2],
      [-0.58, 1.7],
      [0.1, 1.77],
      [2.05, 1.74],
      [2.4, 1.62],
      [2.5, 1.12],
    ],
    fenster: [
      [-1.02, 1.17],
      [-0.5, 1.55],
      [0, 1.63],
      [2.0, 1.61],
      [2.3, 1.5],
      [2.12, 1.2],
    ],
    saeulen: [0.12, 1.12],
    tueren: [-0.98, 0.12, 1.12],
    scheibe: [-1.28, -0.62],
    heck: [2.12, 2.44],
    verkleidung: 0.44,
    front: 'geschlossen',
    reling: [-0.2, 1.95],
    mitte: 'chrom',
  },
  /* niedriger Crossover mit schwarzem Dach */
  crossover: {
    lang: 4.65,
    breit: 1.92,
    hoch: 1.65,
    achsen: [-1.45, 1.42],
    rad: 0.375,
    reifen: 0.255,
    kasten: 0.43,
    felge: 'turbine',
    felgenFarbe: '#3b3f43',
    schweller: 0.29,
    schulter: 1.0,
    einzug: 0.3,
    ecke: 0.34,
    kante: 0.1,
    frontNeigung: 0.16,
    matt: 0.45,
    dach: [
      [-2.325, 0.86],
      [-2.18, 0.98],
      [-1.28, 1.1],
      [-0.42, 1.55],
      [0.2, 1.62],
      [1.2, 1.56],
      [2.05, 1.27],
      [2.325, 1.0],
    ],
    fenster: [
      [-0.98, 1.06],
      [-0.35, 1.45],
      [0.2, 1.5],
      [1.15, 1.44],
      [1.72, 1.24],
      [1.6, 1.12],
    ],
    saeulen: [0.16],
    tueren: [-0.92, 0.16, 1.02],
    scheibe: [-1.22, -0.45],
    heck: [1.45, 2.05],
    verkleidung: 0.47,
    front: 'schmal',
    dachSchwarz: [-0.4, 1.4],
  },
  /* kantiger Geländewagen */
  gelaende: {
    lang: 4.3,
    breit: 1.66,
    hoch: 1.86,
    achsen: [-1.42, 1.28],
    rad: 0.43,
    reifen: 0.3,
    kasten: 0.52,
    felge: 'gelaende',
    felgenFarbe: '#c5c9cc',
    schweller: 0.46,
    schulter: 1.18,
    einzug: 0.13,
    ecke: 0.07,
    kante: 0.05,
    frontNeigung: 0.02,
    heckNeigung: 0.02,
    sicke: 0,
    woelbung: 0.02,
    dach: [
      [-2.15, 1.16],
      [-2.1, 1.2],
      [-0.82, 1.24],
      [-0.78, 1.25],
      [-0.5, 1.76],
      [-0.42, 1.8],
      [2.0, 1.8],
      [2.12, 1.78],
      [2.15, 1.3],
    ],
    fenster: [
      [-0.62, 1.24],
      [-0.42, 1.68],
      [1.98, 1.68],
      [1.98, 1.24],
    ],
    eckig: 0.05,
    saeulen: [0.28, 1.08],
    tueren: [-0.66, 0.28, 1.0],
    scheibe: [-0.76, -0.5],
    heck: null,
    front: 'gelaende',
    koti: true,
    reserverad: true,
    traeger: [-0.1, 1.7],
  },
  /* sportlicher SUV */
  sport: {
    lang: 4.92,
    breit: 2,
    hoch: 1.75,
    achsen: [-1.52, 1.45],
    rad: 0.4,
    reifen: 0.3,
    kasten: 0.45,
    felge: 'stern',
    felgenFarbe: '#1b1d1f',
    schweller: 0.27,
    schulter: 1.06,
    einzug: 0.3,
    ecke: 0.36,
    kante: 0.1,
    frontNeigung: 0.14,
    dach: [
      [-2.46, 0.88],
      [-2.28, 1.02],
      [-1.2, 1.16],
      [-0.38, 1.62],
      [0.25, 1.71],
      [1.35, 1.67],
      [2.15, 1.46],
      [2.46, 1.08],
    ],
    fenster: [
      [-0.98, 1.12],
      [-0.32, 1.5],
      [0.25, 1.58],
      [1.3, 1.54],
      [1.95, 1.36],
      [1.8, 1.19],
    ],
    saeulen: [0.22],
    tueren: [-0.92, 0.22, 1.12],
    scheibe: [-1.14, -0.42],
    heck: [1.72, 2.2],
    verkleidung: 0.33,
    front: 'sport',
    chromRand: true,
  },
  /* kleiner Wagen */
  kompakt: {
    lang: 4.1,
    breit: 1.78,
    hoch: 1.5,
    achsen: [-1.27, 1.25],
    rad: 0.325,
    reifen: 0.21,
    kasten: 0.38,
    felge: 'einfach',
    felgenFarbe: '#b9bdc0',
    schweller: 0.24,
    schulter: 0.9,
    einzug: 0.33,
    ecke: 0.32,
    kante: 0.1,
    frontNeigung: 0.16,
    dach: [
      [-2.05, 0.72],
      [-1.9, 0.84],
      [-1.12, 0.97],
      [-0.3, 1.38],
      [0.25, 1.46],
      [1.15, 1.42],
      [1.8, 1.18],
      [2.05, 0.9],
    ],
    fenster: [
      [-0.86, 0.95],
      [-0.2, 1.28],
      [0.25, 1.34],
      [1.1, 1.3],
      [1.5, 1.12],
      [1.4, 1.0],
    ],
    saeulen: [0.24],
    tueren: [-0.8, 0.24, 1.0],
    scheibe: [-1.06, -0.34],
    heck: [1.25, 1.82],
    verkleidung: 0.3,
    front: 'schmal',
  },
  /* 5bar-Bus */
  bus: {
    lang: 4.95,
    breit: 1.95,
    hoch: 2.05,
    achsen: [-1.62, 1.42],
    rad: 0.35,
    reifen: 0.23,
    kasten: 0.41,
    felge: 'einfach',
    felgenFarbe: '#aeb2b5',
    schweller: 0.28,
    schulter: 1.12,
    einzug: 0.12,
    ecke: 0.26,
    kante: 0.1,
    frontNeigung: 0.1,
    sicke: 0.6,
    dach: [
      [-2.475, 0.96],
      [-2.36, 1.08],
      [-1.82, 1.24],
      [-1.05, 1.88],
      [-0.75, 1.98],
      [2.3, 1.98],
      [2.42, 1.92],
      [2.475, 1.3],
    ],
    fenster: [
      [-1.5, 1.18],
      [-1.0, 1.72],
      [-0.7, 1.8],
      [-0.25, 1.8],
      [-0.25, 1.18],
    ],
    fenster2: [
      [-0.12, 1.2],
      [-0.12, 1.8],
      [0.72, 1.8],
      [0.72, 1.2],
    ],
    saeulen: [],
    tueren: [-1.4, -0.18, 0.82],
    schiene: true,
    scheibe: [-1.76, -1.02],
    heck: null,
    verkleidung: 0.36,
    front: 'schmal',
    logo: true,
    traeger: [-0.6, 2.0],
  },
};
/* Front und Heck malen */
const FRONT = {
  geschlossen(z, w) {
    z.flaeche(
      'matt',
      [
        [-w * 0.94, 0.3],
        [w * 0.94, 0.3],
        [w * 0.9, 0.5],
        [w * 0.55, 0.6],
        [-w * 0.55, 0.6],
        [-w * 0.9, 0.5],
      ],
      0.05,
    );
    z.flaeche(
      'schwarz',
      [
        [-w * 0.5, 0.36],
        [w * 0.5, 0.36],
        [w * 0.5, 0.54],
        [-w * 0.5, 0.54],
      ],
      0.04,
    );
    z.linie(
      'chrom',
      [
        [-w * 0.8, 0.33],
        [w * 0.8, 0.33],
      ],
      0.03,
    );
    z.linie(
      'fuge',
      [
        [-w * 0.74, 0.93],
        [w * 0.74, 0.93],
      ],
      0.01,
    );
    for (const s of [(p) => p, spiegeln]) {
      z.flaeche(
        'schwarz',
        s([
          [w * 0.7, 0.7],
          [w * 0.97, 0.66],
          [w * 0.99, 0.98],
          [w * 0.78, 1.0],
        ]),
        0.04,
      );
      for (let i = 0; i < 3; i++)
        z.flaeche(
          'licht',
          s([
            [w * 0.74, 0.74 + i * 0.08],
            [w * 0.85, 0.735 + i * 0.08],
            [w * 0.85, 0.785 + i * 0.08],
            [w * 0.755, 0.79 + i * 0.08],
          ]),
          0.01,
        );
      z.linie(
        'licht',
        s([
          [w * 0.9, 0.69],
          [w * 0.92, 0.97],
        ]),
        0.028,
      );
    }
  },
  schmal(z, w, m) {
    const y = m.dach[0][1];
    z.flaeche(
      'matt',
      [
        [-w * 0.95, m.schweller],
        [w * 0.95, m.schweller],
        [w * 0.86, y - 0.38],
        [-w * 0.86, y - 0.38],
      ],
      0.06,
    );
    z.flaeche(
      'schwarz',
      [
        [-w * 0.55, y - 0.52],
        [w * 0.55, y - 0.52],
        [w * 0.5, y - 0.42],
        [-w * 0.5, y - 0.42],
      ],
      0.03,
    );
    z.flaeche(
      'schwarz',
      [
        [-w * 0.66, y - 0.17],
        [w * 0.66, y - 0.17],
        [w * 0.62, y - 0.09],
        [-w * 0.62, y - 0.09],
      ],
      0.03,
    );
    for (const s of [(p) => p, spiegeln]) {
      z.flaeche(
        'schwarz',
        s([
          [w * 0.62, y - 0.2],
          [w * 0.98, y - 0.17],
          [w * 0.98, y - 0.05],
          [w * 0.66, y - 0.07],
        ]),
        0.03,
      );
      z.flaeche(
        'lampe',
        s([
          [w * 0.68, y - 0.17],
          [w * 0.94, y - 0.15],
          [w * 0.94, y - 0.09],
          [w * 0.7, y - 0.1],
        ]),
        0.02,
      );
      z.linie(
        'licht',
        s([
          [w * 0.68, y - 0.085],
          [w * 0.95, y - 0.065],
        ]),
        0.02,
      );
      z.flaeche(
        'licht',
        s([
          [w * 0.76, y - 0.155],
          [w * 0.86, y - 0.15],
          [w * 0.86, y - 0.105],
          [w * 0.76, y - 0.11],
        ]),
        0.015,
      );
    }
  },
  sport(z, w) {
    z.flaeche(
      'schwarz',
      [
        [-w * 0.92, 0.28],
        [w * 0.92, 0.28],
        [w * 0.97, 0.52],
        [w * 0.62, 0.42],
        [-w * 0.62, 0.42],
        [-w * 0.97, 0.52],
      ],
      0.04,
    );
    /* ein durchgehender Grill mit Wabengitter */
    const K = [
      [-w * 0.5, 0.5],
      [w * 0.5, 0.5],
      [w * 0.58, 0.8],
      [w * 0.46, 0.86],
      [-w * 0.46, 0.86],
      [-w * 0.58, 0.8],
    ];
    z.flaeche('fuge', K, 0.06);
    for (let i = 0; i < 6; i++)
      z.linie(
        'matt',
        [
          [-w * 0.52, 0.54 + i * 0.05],
          [w * 0.52, 0.54 + i * 0.05],
        ],
        0.012,
      );
    for (let i = -9; i < 10; i++)
      z.linie(
        'matt',
        [
          [i * w * 0.055, 0.51],
          [i * w * 0.055, 0.84],
        ],
        0.008,
      );
    z.rand('schwarz', K, 0.06, 0.02);
    for (const s of [(p) => p, spiegeln]) {
      z.flaeche(
        'schwarz',
        s([
          [w * 0.62, 0.7],
          [w * 0.98, 0.74],
          [w * 0.99, 0.86],
          [w * 0.6, 0.82],
        ]),
        0.02,
      );
      z.linie(
        'licht',
        s([
          [w * 0.66, 0.79],
          [w * 0.7, 0.73],
          [w * 0.79, 0.745],
        ]),
        0.018,
      );
      z.linie(
        'licht',
        s([
          [w * 0.82, 0.815],
          [w * 0.86, 0.755],
          [w * 0.95, 0.77],
        ]),
        0.018,
      );
      z.flaeche(
        'fuge',
        s([
          [w * 0.7, 0.4],
          [w * 0.94, 0.46],
          [w * 0.92, 0.6],
          [w * 0.74, 0.54],
        ]),
        0.04,
      );
    }
  },
  gelaende(z, w) {
    /* breites Feld mit waagrechten Lamellen, runde Lampen aussen */
    z.flaeche(
      'schwarz',
      [
        [-w * 0.94, 0.74],
        [w * 0.94, 0.74],
        [w * 0.94, 1.08],
        [-w * 0.94, 1.08],
      ],
      0.05,
    );
    for (let i = 0; i < 4; i++)
      z.linie(
        'LACK',
        [
          [-w * 0.44, 0.8 + i * 0.075],
          [w * 0.44, 0.8 + i * 0.075],
        ],
        0.026,
      );
    for (const s of [-1, 1]) {
      z.kreis('chrom', s * w * 0.71, 0.92, 0.135);
      z.kreis('lampe', s * w * 0.71, 0.92, 0.115);
      z.kreis('licht', s * w * 0.71, 0.92, 0.07);
      z.flaeche(
        'blinker',
        [
          [s * w * 0.86, 0.77],
          [s * w * 0.93, 0.77],
          [s * w * 0.93, 0.81],
          [s * w * 0.86, 0.81],
        ],
        0.01,
      );
    }
  },
};
const baueAuto = (name, farbe, schild) => {
  const m = MODELLE[name],
    G = new THREE.Group(),
    K = KAROSSE.baue(m),
    L = m.lang / 2,
    w = m.breit / 2,
    lack = [farbe, m.matt || 0.22, m.matt ? 0.15 : 0.35];
  LACK.LACK = lack;
  const seite = LACK.bild(1600, 560, [-L, L, 0, m.hoch], (z) => {
    z.flaeche('LACK', [
      [-L - 1, -1],
      [L + 1, -1],
      [L + 1, 4],
      [-L - 1, 4],
    ]);
    if (m.verkleidung)
      z.flaeche('matt', [
        [-L - 1, 0],
        [L + 1, 0],
        [L + 1, m.verkleidung],
        [-L - 1, m.verkleidung],
      ]);
    if (m.mitte)
      z.linie(
        m.mitte,
        [
          [m.achsen[0] + 0.62, m.verkleidung + 0.02],
          [m.achsen[1] - 0.6, m.verkleidung + 0.02],
        ],
        0.03,
      );
    if (m.verkleidung && !m.koti)
      for (const a of m.achsen) z.kreis('matt', a, m.rad, m.kasten + (name === 'kompakt' || name === 'bus' ? 0.03 : 0.075));
    for (const f of [m.fenster, m.fenster2]) {
      if (!f) continue;
      z.flaeche('glas', f, m.eckig || 0.05);
      z.rand(m.chromRand ? 'chrom' : 'schwarz', f, m.eckig || 0.05, 0.022);
    }
    const [y0, y1] = [m.fenster[0][1], m.hoch];
    for (const s of m.saeulen)
      z.linie(
        m.koti ? 'LACK' : 'schwarz',
        [
          [s, y0 + 0.012],
          [s + 0.02, Math.max(...m.fenster.map((q) => q[1])) - 0.01],
        ],
        m.koti ? 0.09 : 0.075,
      );
    /* Türen: Fugen, Griffe, Falz */
    const yu = m.schweller + (m.verkleidung ? 0.1 : 0.06);
    m.tueren.forEach((t, i) => {
      const letzte = i === m.tueren.length - 1 && !m.koti;
      z.linie(
        'fuge',
        letzte
          ? [
              [t, y0],
              [t, m.rad + m.kasten * 0.98],
              [t - 0.2, m.rad + m.kasten * 0.55],
              [t - 0.26, yu],
            ]
          : [
              [t, y0 - 0.01],
              [t, yu],
            ],
        0.008,
      );
      if (i < m.tueren.length - 1) {
        const g = m.tueren[i + 1] - 0.27;
        z.flaeche(
          'fuge',
          [
            [g - 0.02, m.schulter - 0.12],
            [g + 0.2, m.schulter - 0.12],
            [g + 0.2, m.schulter - 0.07],
            [g - 0.02, m.schulter - 0.07],
          ],
          0.02,
        );
        z.linie(
          m.koti ? 'schwarz' : 'LACK',
          [
            [g, m.schulter - 0.092],
            [g + 0.18, m.schulter - 0.092],
          ],
          0.022,
        );
      }
    });
    z.linie(
      'fuge',
      [
        [m.tueren[0], yu],
        [m.tueren[m.tueren.length - 1] - (m.koti ? 0 : 0.26), yu],
      ],
      0.007,
    );
    if (m.schiene)
      z.linie(
        'fuge',
        [
          [0.85, 1.08],
          [2.05, 1.08],
        ],
        0.02,
      );
    /* Motorhaube und Tankdeckel */
    z.linie(
      'fuge',
      [
        [-L + 0.2, m.dach[1][1] - 0.1],
        [m.fenster[0][0] - 0.15, y0 - 0.05],
      ],
      0.006,
    );
    if (m.front !== 'gelaende') {
      z.rand(
        'fuge',
        [
          [L - 0.62, 0.86],
          [L - 0.46, 0.86],
          [L - 0.46, 1.0],
          [L - 0.62, 1.0],
        ].map(([a, b]) => [a, b - (name === 'kompakt' ? 0.14 : 0)]),
        0.03,
        0.006,
      );
      /* Lampen laufen um die Ecke */
      const y = m.dach[0][1],
        v = -L;
      if (m.front === 'geschlossen') {
        z.flaeche(
          'schwarz',
          [
            [v - 0.1, 0.66],
            [v + 0.17, 0.7],
            [v + 0.2, 0.99],
            [v - 0.1, 0.99],
          ],
          0.03,
        );
        for (let i = 0; i < 3; i++)
          z.flaeche(
            'licht',
            [
              [v, 0.74 + i * 0.08],
              [v + 0.07, 0.74 + i * 0.08],
              [v + 0.07, 0.79 + i * 0.08],
              [v, 0.79 + i * 0.08],
            ],
            0.008,
          );
        z.linie(
          'licht',
          [
            [v + 0.12, 0.73],
            [v + 0.14, 0.96],
          ],
          0.022,
        );
      } else if (m.front === 'sport') {
        z.flaeche(
          'schwarz',
          [
            [v - 0.1, 0.72],
            [v + 0.22, 0.78],
            [v + 0.42, 0.9],
            [v + 0.2, 0.89],
            [v - 0.1, 0.85],
          ],
          0.02,
        );
        z.linie(
          'licht',
          [
            [v, 0.81],
            [v + 0.03, 0.755],
            [v + 0.16, 0.79],
          ],
          0.016,
        );
      } else {
        z.flaeche(
          'schwarz',
          [
            [v - 0.1, y - 0.19],
            [v + 0.24, y - 0.11],
            [v + 0.34, y - 0.03],
            [v - 0.1, y - 0.05],
          ],
          0.02,
        );
        z.linie(
          'licht',
          [
            [v - 0.05, y - 0.07],
            [v + 0.24, y - 0.045],
          ],
          0.016,
        );
      }
      const h = m.dach[m.dach.length - 1][1];
      z.flaeche(
        'rot',
        name === 'bus'
          ? [
              [L - 0.1, 0.87],
              [L, 0.85],
              [L, 1.35],
              [L - 0.07, 1.34],
            ]
          : [
              [L - 0.3, h - 0.09],
              [L, h - 0.2],
              [L, h - 0.06],
              [L - 0.26, h - 0.04],
            ],
        0.03,
      );
    }
  });
  const dach = LACK.bild(512, 1400, [-w, w, 1, 0], (z) => {
    const s = K.s,
      b = (y) => K.seite(y, 0) - 0.1,
      r = 0.07;
    z.flaeche('LACK', [
      [-w - 1, -1],
      [w + 1, -1],
      [w + 1, 2],
      [-w - 1, 2],
    ]);
    const [a, e] = m.scheibe,
      yo = K.oben(e);
    if (m.dachSchwarz)
      z.flaeche('schwarz', [
        [-w, s(m.dachSchwarz[0] - 0.1)],
        [w, s(m.dachSchwarz[0] - 0.1)],
        [w, s(m.dachSchwarz[1])],
        [-w, s(m.dachSchwarz[1])],
      ]);
    z.flaeche(
      'schwarz',
      [
        [-w * 0.9, s(a) - 0.008],
        [w * 0.9, s(a) - 0.008],
        [b(yo) + 0.02, s(e) + 0.004],
        [-b(yo) - 0.02, s(e) + 0.004],
      ],
      r,
    );
    z.flaeche(
      'glas',
      [
        [-w * 0.86, s(a) + 0.006],
        [w * 0.86, s(a) + 0.006],
        [b(yo) - 0.03, s(e) - 0.004],
        [-b(yo) + 0.03, s(e) - 0.004],
      ],
      r,
    );
    /* Wischer */
    for (const q of [-0.62, 0.05])
      z.linie(
        'matt',
        [
          [q, s(a) + 0.004],
          [q + 0.52, s(a) + 0.018],
        ],
        0.014,
      );
    if (m.heck) {
      const [c, d] = m.heck,
        yc = K.oben(c);
      z.flaeche(
        'schwarz',
        [
          [-b(yc), s(c)],
          [b(yc), s(c)],
          [w * 0.8, s(d)],
          [-w * 0.8, s(d)],
        ],
        r,
      );
      z.flaeche(
        'glas',
        [
          [-b(yc) + 0.04, s(c) + 0.008],
          [b(yc) - 0.04, s(c) + 0.008],
          [w * 0.76, s(d) - 0.006],
          [-w * 0.76, s(d) - 0.006],
        ],
        r,
      );
    }
    /* Panoramadach */
    if (!m.traeger && !m.dachSchwarz)
      z.flaeche(
        'schwarz',
        [
          [-0.5, s(e + 0.18)],
          [0.5, s(e + 0.18)],
          [0.5, s(e + 1.2)],
          [-0.5, s(e + 1.2)],
        ],
        0.06,
      );
    /* Haube */
    for (const q of [-1, 1]) {
      z.linie(
        'fuge',
        [
          [q * w * 0.8, s(-L + 0.12)],
          [q * w * 0.86, s(a) - 0.012],
        ],
        0.007,
      );
      z.linie(
        'fuge',
        [
          [q * w * 0.42, s(-L + 0.25)],
          [q * w * 0.55, s(a) - 0.02],
        ],
        0.004,
      );
    }
    if (m.front === 'gelaende')
      for (const q of [-1, 1])
        z.linie(
          'schwarz',
          [
            [q * w * 0.78, s(-1.75)],
            [q * w * 0.78, s(-1.6)],
          ],
          0.05,
        );
  });
  const front = LACK.bild(900, Math.round((900 * m.hoch) / m.breit), [-w, w, 0, m.hoch], (z) => {
    z.flaeche('LACK', [
      [-w, -1],
      [w, -1],
      [w, 4],
      [-w, 4],
    ]);
    FRONT[m.front](z, K.vorneBreit, m);
    if (m.front !== 'gelaende')
      LACK.schild(z, schild, m.front === 'schmal' ? m.dach[0][1] - 0.29 : m.front === 'sport' ? 0.42 : 0.62);
  });
  const heck = LACK.bild(900, Math.round((900 * m.hoch) / m.breit), [-w, w, 0, m.hoch], (z) => {
    const h = m.dach[m.dach.length - 1][1],
      w = K.hintenBreit;
    z.flaeche('LACK', [
      [-2, -1],
      [2, -1],
      [2, 4],
      [-2, 4],
    ]);
    z.flaeche(
      'matt',
      [
        [-w, 0],
        [w, 0],
        [w * 0.96, m.schweller + 0.32],
        [-w * 0.96, m.schweller + 0.32],
      ],
      0.04,
    );
    if (name === 'bus') {
      z.flaeche(
        'glas',
        [
          [-w * 0.72, 1.15],
          [w * 0.72, 1.15],
          [w * 0.66, 1.75],
          [-w * 0.66, 1.75],
        ],
        0.07,
      );
      z.linie(
        'fuge',
        [
          [0, 0.62],
          [0, 1.95],
        ],
        0.01,
      );
      for (const q of [(p) => p, spiegeln])
        z.flaeche(
          'rot',
          q([
            [w * 0.84, 0.85],
            [w, 0.85],
            [w, 1.35],
            [w * 0.84, 1.35],
          ]),
          0.03,
        );
    } else if (m.koti) {
      z.flaeche(
        'glas',
        [
          [-w * 0.76, 1.25],
          [w * 0.76, 1.25],
          [w * 0.74, 1.66],
          [-w * 0.74, 1.66],
        ],
        0.06,
      );
      for (const q of [(p) => p, spiegeln]) {
        z.flaeche(
          'schwarz',
          q([
            [w * 0.78, 0.82],
            [w * 0.97, 0.82],
            [w * 0.97, 1.12],
            [w * 0.78, 1.12],
          ]),
          0.03,
        );
        z.flaeche(
          'rot',
          q([
            [w * 0.81, 0.85],
            [w * 0.94, 0.85],
            [w * 0.94, 1.08],
            [w * 0.81, 1.08],
          ]),
          0.02,
        );
      }
    } else {
      z.flaeche(
        'dunkelrot',
        [
          [-w * 0.98, h - 0.19],
          [w * 0.98, h - 0.19],
          [w * 0.98, h - 0.1],
          [-w * 0.98, h - 0.1],
        ],
        0.02,
      );
      z.linie(
        'rot',
        [
          [-w * 0.96, h - 0.145],
          [w * 0.96, h - 0.145],
        ],
        0.024,
      );
      z.linie(
        'fuge',
        [
          [-w * 0.8, m.schweller + 0.38],
          [w * 0.8, m.schweller + 0.38],
        ],
        0.008,
      );
    }
    if (!m.koti) LACK.schild(z, schild, h - (name === 'bus' ? 0.6 : 0.34));
  });
  const MAT = { seite, dach, front, heck };
  for (const [art, g] of K.teile) G.add(mesh(g, MAT[art]));
  /* Unterboden, damit man nicht hindurchsieht */
  const innen = std('#08090a', { roughness: 0.95 });
  G.add(
    mesh(box(m.breit - 2 * m.reifen - 0.16, 0.5, m.lang - 0.5), innen, 0, m.schweller + 0.27, 0),
    mesh(
      box(m.breit - 0.2, 0.06, m.achsen[1] - m.achsen[0] - m.kasten * 2 + 0.05),
      innen,
      0,
      m.schweller + 0.03,
      (m.achsen[0] + m.achsen[1]) / 2,
    ),
  );
  /* Räder und Radläufe */
  const dunkel = std('#1b1d20', { roughness: 0.8 }),
    muldenM = std('#060708', { roughness: 1, side: THREE.DoubleSide }),
    aussen = m.koti ? w + 0.1 : w;
  for (const zr of m.achsen)
    for (const s of [-1, 1]) {
      const r = RAD.baue(m.rad, m.reifen, m.felge, m.felgenFarbe);
      r.rotation.z = (-s * Math.PI) / 2;
      r.rotateY(0.4 * zr);
      r.position.set(s * (aussen - m.reifen / 2 - 0.035), m.rad, zr);
      G.add(r);
      /* Radkasten innen: man sieht nicht durch das Auto */
      const mulde = new THREE.CylinderGeometry(m.kasten - 0.006, m.kasten - 0.006, m.reifen + 0.12, 26, 1, true, 0, Math.PI),
        rueck = new THREE.CircleGeometry(m.kasten, 26, 0, Math.PI);
      mulde.rotateZ(Math.PI / 2);
      const mu = mesh(mulde, muldenM, s * (w - (m.reifen + 0.12) / 2 - 0.05), m.rad, zr),
        ru = mesh(rueck, muldenM, s * (w - m.reifen - 0.16), m.rad, zr);
      ru.rotation.y = Math.PI / 2;
      G.add(mu, ru);
      /* Kante des Radkastens */
      const q = [];
      for (let i = 0; i <= 18; i++) {
        const a = (i / 18) * Math.PI,
          y = m.rad + m.kasten * Math.sin(a),
          z = zr - m.kasten * Math.cos(a);
        if (y > m.schweller) q.push(V3(s * (K.seite(y, z) - 0.004), y, z));
      }
      if (!m.koti) G.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 30, 0.018, 6), dunkel));
      else {
        /* flache, abstehende Kotflügel */
        const f = new THREE.Shape(),
          R = m.kasten,
          P = [
            [-R - 0.06, 0.62],
            [-R + 0.02, 0.92],
            [-R * 0.55, 1.0],
            [R * 0.6, 1.0],
            [R + 0.06, 0.6],
          ],
          D = 0.045;
        P.forEach(([a, b], i) => f[i ? 'lineTo' : 'moveTo'](a, b));
        [...P]
          .reverse()
          .forEach(([a, b], i) => f.lineTo(a * (i === 0 || i === 4 ? 0.93 : 0.95), b - (i === 0 || i === 4 ? 0 : D)));
        const g = new THREE.ExtrudeGeometry(f, {
          depth: 0.24,
          bevelEnabled: true,
          bevelSize: 0.012,
          bevelThickness: 0.012,
          bevelSegments: 2,
        });
        g.rotateY(-Math.PI / 2);
        const k = mesh(g, dunkel, s > 0 ? w + 0.14 : -w + 0.1, 0, zr);
        G.add(k);
      }
    }
  /* Spiegel */
  const lackM = std(farbe, { roughness: lack[1], metalness: lack[2], envMapIntensity: 1.25 }),
    zs = m.fenster[0][0] + 0.2,
    ys = m.fenster[0][1] + 0.06;
  for (const s of [-1, 1]) {
    const x = K.seite(ys, zs),
      sp = mesh(cap(0.062, 0.12, 6, 14), m.dachSchwarz || m.koti ? dunkel : lackM, s * (x + 0.13), ys + 0.03, zs),
      gl = mesh(new THREE.CircleGeometry(0.06, 20), glas, s * (x + 0.13), ys + 0.03, zs + 0.05),
      arm = mesh(box(0.12, 0.028, 0.05), dunkel, s * (x + 0.04), ys - 0.02, zs);
    sp.rotation.z = Math.PI / 2;
    sp.scale.set(1.15, 1, 0.75);
    gl.scale.set(1.7, 1, 1);
    G.add(sp, gl, arm);
  }
  const silber = std('#9da2a6', { metalness: 0.85, roughness: 0.35 });
  if (m.reling)
    for (const s of [-1, 1]) {
      const [a, b] = m.reling,
        x = K.seite(1.7, 0) - 0.07,
        y = (z) => K.oben(z) + 0.05;
      G.add(
        mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              V3(s * x, y(a) - 0.05, a),
              V3(s * x, y(a + 0.15), a + 0.15),
              V3(s * x, y((a + b) / 2) + 0.005, (a + b) / 2),
              V3(s * x, y(b - 0.15), b - 0.15),
              V3(s * x, y(b) - 0.05, b),
            ]),
            30,
            0.017,
            8,
          ),
          dunkel,
        ),
      );
    }
  if (m.traeger) {
    const [a, b] = m.traeger,
      x = K.seite(m.hoch - 0.12, 0) - 0.06,
      y = K.oben((a + b) / 2) + 0.1;
    for (const s of [-1, 1]) G.add(mesh(box(0.035, 0.04, b - a), dunkel, s * x, y, (a + b) / 2));
    for (let i = 0; i <= 5; i++) G.add(mesh(box(x * 2, 0.022, 0.05), dunkel, 0, y, a + ((b - a) * i) / 5));
    for (const s of [-1, 1]) for (const z of [a + 0.15, b - 0.15]) G.add(mesh(box(0.04, 0.12, 0.06), dunkel, s * x, y - 0.06, z));
  }
  if (m.koti) {
    /* Stossstangen, Trittbretter, Reserverad, Scharniere */
    for (const e of [-1, 1]) {
      const st = mesh(new THREE.CapsuleGeometry(0.085, e < 0 ? 1.62 : 1.5, 6, 14), dunkel, 0, 0.6, e * (L + (e < 0 ? 0.2 : 0.1)));
      st.rotation.z = Math.PI / 2;
      st.scale.set(1.1, 1, 0.9);
      G.add(st);
      for (const s of [-1, 1]) G.add(mesh(box(0.09, 0.12, 0.3), dunkel, s * 0.4, 0.6, e * (L + 0.02)));
    }
    for (const s of [-1, 1]) {
      const tr = mesh(cylG(0.035, 0.035, 1.55, 12), dunkel, s * (w + 0.03), 0.42, -0.08);
      tr.rotation.x = Math.PI / 2;
      G.add(tr);
      const hk = mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 18), std('#b3121c', { roughness: 0.4 }), s * 0.42, 0.6, -L - 0.31);
      G.add(hk);
    }
    const er = RAD.baue(m.rad * 0.96, m.reifen * 0.9, m.felge, m.felgenFarbe);
    er.rotation.x = Math.PI / 2;
    er.position.set(0.08, 1.0, L + 0.2);
    G.add(er);
    const sc = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.11),
      LACK.bild(256, 56, [-0.265, 0.265, -0.065, 0.065], (z) => LACK.schild(z, schild, 0)),
    );
    sc.position.set(-0.05, 0.6, -L - 0.3);
    sc.rotation.y = Math.PI;
    G.add(sc);
  } else {
    /* Endrohre oder nichts, dafür ein kleiner Dachspoiler */
    if (m.heck && m.lang > 4.2) {
      const z = m.heck[0],
        sp = mesh(
          box((K.seite(K.oben(z) - 0.1, z) - 0.08) * 2, 0.03, 0.22),
          m.dachSchwarz ? dunkel : lackM,
          0,
          K.oben(z) + 0.026,
          z + 0.02,
        );
      sp.rotation.x = Math.atan2(K.oben(z - 0.1) - K.oben(z + 0.1), 0.2);
      G.add(sp);
    }
  }
  if (m.logo)
    for (const s of [-1, 1]) {
      const lg = new THREE.Mesh(
        new THREE.PlaneGeometry(0.72, 0.72),
        std('#fff', { map: T('logob'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }),
      );
      lg.position.set(s * (K.seite(1.4, 1.45) + 0.012), 1.44, 1.5);
      lg.rotation.set(0, (s * Math.PI) / 2, 0);
      lg.rotateX(-Math.atan(m.einzug) * 1);
      G.add(lg);
    }
  return G;
};
