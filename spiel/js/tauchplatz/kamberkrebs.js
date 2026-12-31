/* Kamberkrebs nach Foto vom Zugersee: graubrauner Panzer mit heller Nackenfurche, rote Flecken auf dem Hinterleib,
   ockergelbe Beine und Scherenarme, olivbrauner Schwanzfächer. Vorne = +z */
{
  const g = new THREE.Group(),
    /* Panzer und Hinterleib sind je ein Bild: x rundum (0.5 = Rücken), y von hinten nach vorne */
    fleckig = (c, w, h, n, f) => {
      for (let i = 0; i < n; i++) {
        c.fillStyle = f(hash(i, 51), 0.06 + hash(i, 52) * 0.2);
        c.beginPath();
        c.ellipse(hash(i, 53) * w, hash(i, 54) * h, 1 + hash(i, 55) * 7, 1 + hash(i, 56) * 4, hash(i, 57) * 3, 0, 7);
        c.fill();
      }
    },
    panzerBild = canvasTex(512, 512, (c, w, h) => {
      const q = c.createLinearGradient(0, 0, w, 0);
      for (const [a, f] of [
        [0, '#5f5844'],
        [0.25, '#4d483c'],
        [0.5, '#443f37'],
        [0.75, '#4d483c'],
        [1, '#5f5844'],
      ])
        q.addColorStop(a, f);
      c.fillStyle = q;
      c.fillRect(0, 0, w, h);
      fleckig(c, w, h, 900, (z, a) => (z < 0.5 ? `rgba(40,36,30,${a})` : `rgba(190,176,150,${a})`));
      /* heller Fleck hinten auf dem Rücken, dunkler Kopf vor der Furche */
      const r = c.createRadialGradient(w / 2, h * 0.72, 4, w / 2, h * 0.72, 90);
      r.addColorStop(0, 'rgba(132,108,62,.7)');
      r.addColorStop(1, 'rgba(176,150,98,0)');
      c.fillStyle = r;
      c.fillRect(0, h * 0.5, w, h * 0.45);
      c.fillStyle = 'rgba(24,28,24,.55)';
      c.beginPath();
      c.ellipse(w / 2, h * 0.36, 74, 66, 0, 0, 7);
      c.fill();
      for (const [s, d] of [
        ['rgba(20,18,16,.8)', 9],
        ['rgba(176,168,150,.9)', 0],
      ]) {
        c.strokeStyle = s;
        c.lineWidth = 7;
        c.beginPath();
        c.moveTo(w * 0.24, h * 0.34 + d);
        c.quadraticCurveTo(w * 0.36, h * 0.52 + d, w * 0.5, h * 0.54 + d);
        c.quadraticCurveTo(w * 0.64, h * 0.52 + d, w * 0.76, h * 0.34 + d);
        c.stroke();
      }
    }),
    leibBild = canvasTex(512, 768, (c, w, h) => {
      c.fillStyle = '#423d34';
      c.fillRect(0, 0, w, h);
      fleckig(c, w, h, 900, (z, a) => (z < 0.55 ? `rgba(34,31,27,${a})` : `rgba(172,164,140,${a})`));
      for (let i = 0; i < 6; i++) {
        const y = ((i + 0.5) / 6) * h;
        /* zwei rostrote Flecken je Segment, dazu ein heller Hinterrand */
        for (const e of [-1, 1]) {
          c.fillStyle = 'rgba(112,26,20,.85)';
          c.beginPath();
          c.ellipse(w / 2 + e * 52, y + 6, 27, 8, e * 0.16, 0, 7);
          c.fill();
          c.fillStyle = 'rgba(206,176,160,.45)';
          c.beginPath();
          c.ellipse(w / 2 + e * 84, y - 8, 20, 7, e * 0.4, 0, 7);
          c.fill();
        }
        c.fillStyle = 'rgba(16,14,12,.75)';
        c.fillRect(0, (i / 6) * h - 5, w, 10);
        c.fillStyle = 'rgba(196,186,160,.4)';
        c.fillRect(0, (i / 6) * h + 6, w, 6);
      }
    }),
    M = (f, o = {}) => std(f, { roughness: 0.45, ...o }),
    panzer = M('#ffffff', { map: panzerBild }),
    leib = M('#ffffff', { map: leibBild }),
    gelb = M('#7d6428'),
    gelbDunkel = M('#4a3d20'),
    faecher = M('#5f4d28', { side: THREE.DoubleSide }),
    schere = M('#33332b'),
    spitze = M('#a0522c'),
    schwarz = std('#0b0b0c', { roughness: 0.15 });
  /* Körper aus Querschnitten: [z, halbe Breite, Höhe], Bauch flach */
  const koerper = (S, mat, y0) => {
    const n = 26,
      P = [],
      U = [],
      I = [];
    S.forEach(([z, b, h, dy = 0], i) => {
      for (let j = 0; j <= n; j++) {
        const a = (j / n) * Math.PI * 2 - Math.PI / 2,
          s = Math.sin(a);
        P.push(Math.cos(a) * b * (s < 0 ? 0.85 : 1), y0 + dy + s * (s < 0 ? h * 0.45 : h), z);
        U.push(j / n, 1 - i / (S.length - 1));
        if (i && j < n) {
          const q = i * (n + 1) + j;
          I.push(q - n - 1, q, q - n, q, q + 1, q - n);
        }
      }
    });
    const q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    q.setIndex(I);
    q.computeVertexNormals();
    g.add(mesh(q, mat));
  };
  panzer.side = leib.side = THREE.DoubleSide;
  /* Rückenschild mit spitzem Schnabel */
  const S = [];
  for (let i = 0; i <= 26; i++) {
    const u = i / 26,
      f = u < 0.72 ? 0.86 + 0.14 * Math.sin((u / 0.72) * Math.PI) : 0.86 * (1 - ((u - 0.72) / 0.28) ** 0.85) + 0.012;
    S.push([
      u * 1.0,
      0.235 * f,
      0.2 * (u < 0.7 ? 0.92 + 0.08 * Math.sin(u * 4.5) : 0.99 - 1.0 * (u - 0.7) ** 1.05 * 2.3),
      u > 0.7 ? (u - 0.7) * 0.32 : 0,
    ]);
  }
  koerper(S.reverse(), panzer, 0.2);
  /* sechs Segmente, jedes hinten etwas dicker als das nächste vorne */
  const L = [];
  for (let i = 0; i < 6; i++)
    for (const [d, k] of [
      [0.0, 0.93],
      [0.05, 1],
      [0.115, 1.0],
      [0.13, 0.9],
    ]) {
      const z = -(i * 0.135 + d),
        b = (0.212 - i * 0.013) * k;
      L.push([z, b, b * 0.78, -0.0025 * i * i]);
    }
  /* uv: oben im Bild ist vorne */
  koerper(L, leib, 0.19);
  /* Schwanzfächer */
  for (const [a, l, b] of [
    [0, 0.25, 0.085],
    [0.5, 0.27, 0.09],
    [-0.5, 0.27, 0.09],
    [0.98, 0.27, 0.095],
    [-0.98, 0.27, 0.095],
  ]) {
    const q = mesh(ball(1, 18, 10), faecher);
    q.scale.set(b, 0.013, l / 2);
    const h = new THREE.Group();
    q.position.z = -l / 2;
    h.add(q);
    const n = mesh(box(0.006, 0.012, l * 0.8), gelbDunkel, 0, 0.012, -l / 2);
    h.add(n);
    h.position.set(Math.sin(a) * -0.05, 0.075 + (a ? 0 : 0.02), -0.79);
    h.rotation.set(-0.1, a, 0, 'YXZ');
    g.add(h);
  }
  const rohr = (pts, r0, r1, mat) => {
    const k = new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))),
      q = new THREE.TubeGeometry(k, 16, 1, 8),
      p = q.attributes.position,
      c = V3();
    for (let i = 0; i <= 16; i++) {
      k.getPointAt(i / 16, c);
      for (let j = 0; j <= 8; j++) {
        const n = i * 9 + j,
          r = r0 + (r1 - r0) * (i / 16);
        p.setXYZ(n, c.x + (p.getX(n) - c.x) * r, c.y + (p.getY(n) - c.y) * r, c.z + (p.getZ(n) - c.z) * r);
      }
    }
    q.computeVertexNormals();
    return mesh(q, mat);
  };
  const beine = [],
    arme = [];
  for (const e of [-1, 1]) {
    /* vier Laufbeine je Seite */
    for (let i = 0; i < 4; i++) {
      const h = new THREE.Group(),
        r = 0.42 - i * 0.3;
      h.position.set(e * 0.16, 0.13, 0.52 - i * 0.13);
      h.add(
        rohr(
          [
            [0, 0, 0],
            [e * 0.16, 0.1, r * 0.16],
            [e * 0.3, 0.06, r * 0.32],
          ],
          0.03,
          0.022,
          gelb,
        ),
        rohr(
          [
            [e * 0.3, 0.06, r * 0.32],
            [e * 0.38, -0.04, r * 0.42],
            [e * 0.43, -0.12, r * 0.5],
          ],
          0.02,
          0.007,
          gelbDunkel,
        ),
      );
      g.add(h);
      beine.push([h, e, i]);
    }
    /* Scherenarm: ockergelb, die Schere dunkel mit rostroter Spitze */
    const a = new THREE.Group();
    a.position.set(e * 0.17, 0.15, 0.66);
    a.add(
      rohr(
        [
          [0, 0, 0],
          [e * 0.14, 0.05, 0.06],
          [e * 0.24, 0.05, 0.2],
        ],
        0.045,
        0.055,
        gelb,
      ),
      rohr(
        [
          [e * 0.24, 0.05, 0.19],
          [e * 0.25, 0.05, 0.27],
          [e * 0.22, 0.04, 0.35],
        ],
        0.058,
        0.05,
        gelb,
      ),
    );
    const s = new THREE.Group();
    s.position.set(e * 0.215, 0.035, 0.36);
    s.rotation.set(0.04, -e * 0.3, 0);
    const hand = mesh(ball(1, 18, 12), schere, 0, 0, 0.13);
    hand.scale.set(0.085, 0.055, 0.16);
    s.add(
      hand,
      rohr(
        [
          [e * 0.035, 0, 0.22],
          [e * 0.07, 0, 0.34],
          [e * 0.03, 0, 0.47],
        ],
        0.042,
        0.009,
        schere,
      ),
      rohr(
        [
          [-e * 0.035, 0, 0.2],
          [-e * 0.06, 0, 0.31],
          [-e * 0.005, 0, 0.44],
        ],
        0.034,
        0.008,
        schere,
      ),
      mesh(ball(0.014, 8, 6), spitze, e * 0.03, 0, 0.465),
      mesh(ball(0.013, 8, 6), spitze, -e * 0.005, 0, 0.435),
      mesh(ball(0.03, 10, 8), gelb, 0, 0, 0),
    );
    a.add(s);
    g.add(a);
    arme.push([a, e]);
    /* Augen auf Stielen, lange und kurze Fühler */
    const au = mesh(ball(0.026, 12, 10), schwarz, e * 0.085, 0.31, 0.87);
    g.add(au, mesh(ball(0.022, 10, 8), gelbDunkel, e * 0.075, 0.295, 0.85));
    const f = new THREE.Group();
    f.position.set(e * 0.07, 0.22, 0.92);
    f.add(
      rohr(
        [
          [0, 0, 0],
          [e * 0.2, 0.14, 0.3],
          [e * 0.52, 0.12, 0.5],
          [e * 0.86, 0.02, 0.5],
        ],
        0.012,
        0.002,
        gelbDunkel,
      ),
      rohr(
        [
          [-e * 0.03, 0.03, 0],
          [0, 0.07, 0.12],
          [e * 0.04, 0.07, 0.24],
        ],
        0.007,
        0.002,
        gelbDunkel,
      ),
      mesh(ball(0.02, 8, 6), gelb),
    );
    g.add(f);
    arme.push([f, e * 2]);
  }
  g.scale.setScalar(0.34);
  const x0 = 2,
    z0 = zAt(2, 1.3);
  W(g, x0, ground(x0, z0) + 0.02, z0);
  /* krabbelt langsam hin und her, hält an, winkt mit Scheren und Fühlern */
  g.tick = (t) => {
    const X = (q) => x0 + Math.sin(q * 0.22) * 0.75,
      Z = (q) => z0 + Math.sin(q * 0.31 + 1) * 0.35,
      x = X(t),
      z = Z(t),
      dx = X(t + 0.1) - x,
      dz = Z(t + 0.1) - z,
      v = Math.min(1, Math.hypot(dx, dz) * 90),
      h = Math.atan2(dx, dz);
    g.rotation.y += wrap(h - g.rotation.y) * 0.03;
    const c = Math.sin(g.rotation.y) * 0.2,
      d = Math.cos(g.rotation.y) * 0.2;
    g.position.set(x, (ground(x + c, z + d) + ground(x - c, z - d)) / 2 + 0.012, z);
    g.rotation.order = 'YXZ';
    g.rotation.x = -Math.atan2(ground(x + c, z + d) - ground(x - c, z - d), 0.4);
    for (const [b, e, i] of beine) {
      const p = t * 7 + i * 1.9 + (e > 0 ? 0 : Math.PI);
      b.rotation.set(0, Math.sin(p) * 0.22 * v, e * Math.max(0, Math.cos(p)) * 0.16 * v);
    }
    for (const [a, e] of arme) a.rotation.set(Math.sin(t * 0.9 + e) * 0.05, Math.sin(t * 0.7 + e * 2) * 0.09, 0);
  };
  world.krebs = g;
  spot('krebs', 'Ein Kamberkrebs im Flachen', x0, ground(x0, z0), z0, 2.6);
}
