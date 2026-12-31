/* Spielplatz auf der Wiese neben dem Restaurant: Rutschbahn, Schaukel, Wippe, Federhecht, Sandkasten.
   Rutschen selbst steht in spiel/rutschbahn.js. ORT = Mitte des Platzes */
const SPIELPLATZ = { ort: [-60, 14.5] };
{
  const [X, Z] = SPIELPLATZ.ort,
    g = new THREE.Group(),
    holz = std('#b98d5c', { map: HOLZT, roughness: 0.8 }),
    dunkel = std('#4b3423', { map: HOLZT, roughness: 0.85 }),
    stahl = std('#a9b0b3', { metalness: 0.85, roughness: 0.32 }),
    petrol = std('#12777a', { roughness: 0.35 }),
    gelb = std('#e8b81e', { roughness: 0.45 }),
    rot = std('#b23a2e', { roughness: 0.5 }),
    dazu = (geo, mat, x, y, z, wo = g) => {
      const m = mesh(geo, mat, x, y, z);
      wo.add(m);
      return m;
    },
    /* Stange von a nach b */
    stange = (a, b, r, mat, wo = g) => {
      const A = V3(...a),
        B = V3(...b),
        m = dazu(cylG(r, r, A.distanceTo(B), 14), mat, 0, 0, 0, wo);
      m.position.copy(A).add(B).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(V3(0, 1, 0), B.sub(A).normalize());
      return m;
    },
    sperre = (x0, x1, z0, z1) => block.push([X + x0, X + x1, Z + z0, Z + z1]);
  /* Boden aus Holzschnitzeln mit Balken rundum */
  {
    const t = canvasTex(1024, 1024, (c, w, h) => {
      c.fillStyle = '#8f6c47';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) {
        const l = 0.35 + hash(i, 61) * 0.5;
        c.save();
        c.translate(hash(i, 62) * w, hash(i, 63) * h);
        c.rotate(hash(i, 64) * 6.3);
        c.fillStyle = `rgb(${120 + l * 110},${88 + l * 88},${52 + l * 62})`;
        c.fillRect(-9, -2.5, 8 + hash(i, 65) * 18, 3 + hash(i, 66) * 5);
        c.fillStyle = 'rgba(40,24,12,.28)';
        c.fillRect(-9, 2, 14, 2);
        c.restore();
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 4);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 10), std('#ffffff', { map: t, roughness: 1 }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.035;
    m.receiveShadow = true;
    g.add(m);
    for (const s of [-1, 1]) {
      dazu(box(12.8, 0.16, 0.18), dunkel, 0, 0.07, s * 5);
      dazu(box(0.18, 0.16, 10), dunkel, s * 6.3, 0.07, 0);
    }
  }
  /* ---- Rutschbahn: Turm links, Rutsche nach +x ---- */
  const TX = -3.2,
    TZ = -1.2,
    HO = 1.72;
  for (const x of [-0.62, 0.62]) for (const z of [-0.6, 0.6]) dazu(box(0.12, 3.1, 0.12), holz, TX + x, 1.55, TZ + z);
  for (let i = 0; i < 9; i++) dazu(box(0.135, 0.05, 1.2), holz, TX - 0.56 + i * 0.14, HO - 0.03, TZ);
  for (const z of [-0.6, 0.6]) {
    for (const y of [0.32, 0.62]) dazu(box(1.24, 0.09, 0.05), holz, TX, HO + y, TZ + z);
    for (const x of [-0.3, 0, 0.3]) dazu(box(0.07, 0.6, 0.04), petrol, TX + x, HO + 0.34, TZ + z);
    dazu(box(1.24, 0.09, 0.06), holz, TX, 0.7, TZ + z);
  }
  /* Dach wie ein kleines Segel */
  for (const s of [-1, 1]) {
    const d = dazu(box(1.62, 0.05, 0.98), petrol, TX, 3.33, TZ + s * 0.4);
    d.rotation.x = s * 0.62;
  }
  dazu(box(1.64, 0.09, 0.1), gelb, TX, 3.62, TZ);
  /* Leiter mit Handläufen */
  const LX = TX - 0.62;
  for (const s of [-1, 1]) {
    stange([LX - 0.95, 0.02, TZ + s * 0.34], [LX, HO, TZ + s * 0.34], 0.035, stahl);
    stange([LX - 0.95, 0.85, TZ + s * 0.38], [LX, HO + 0.8, TZ + s * 0.38], 0.022, gelb);
    stange([LX - 0.95, 0.02, TZ + s * 0.38], [LX - 0.95, 0.85, TZ + s * 0.38], 0.022, gelb);
  }
  for (let i = 1; i < 7; i++) dazu(box(0.17, 0.035, 0.68), holz, LX - 0.95 + (i / 7) * 0.95, (i / 7) * HO, TZ);
  /* Rutsche: Wanne entlang einer Kurve */
  const bahn = new THREE.CatmullRomCurve3(
    [
      [0.5, HO + 0.02],
      [0.95, HO - 0.02],
      [1.5, HO - 0.34],
      [2.9, 0.78],
      [3.7, 0.38],
      [4.3, 0.29],
      [4.75, 0.28],
    ].map(([x, y]) => V3(TX + x, y, TZ)),
  );
  {
    const N = 60,
      Q = [
        [-0.3, 0.2],
        [-0.265, 0.2],
        [-0.25, 0.03],
        [-0.2, 0],
        [0.2, 0],
        [0.25, 0.03],
        [0.265, 0.2],
        [0.3, 0.2],
        [0.285, -0.03],
        [-0.285, -0.03],
        [-0.3, 0.2],
      ],
      P = [],
      I = [];
    for (let i = 0; i <= N; i++) {
      const p = bahn.getPointAt(i / N),
        t = bahn.getTangentAt(i / N);
      for (const [q, h] of Q) P.push(p.x - t.y * h, p.y + t.x * h, p.z + q);
      if (i)
        for (let j = 0; j < Q.length - 1; j++) {
          const a = (i - 1) * Q.length + j,
            b = i * Q.length + j;
          I.push(a, a + 1, b, b, a + 1, b + 1);
        }
    }
    const q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    q.setIndex(I);
    const flach = q.toNonIndexed();
    flach.computeVertexNormals();
    const m = mesh(flach, std('#1c9a9c', { roughness: 0.22, metalness: 0.1, side: THREE.DoubleSide }));
    g.add(m);
    for (const s of [-1, 1]) stange([TX + 3.6, 0, TZ + s * 0.27], [TX + 3.6, 0.42, TZ + s * 0.27], 0.03, stahl);
    stange([TX + 2.2, 0, TZ], [TX + 2.2, 1.12, TZ], 0.04, stahl);
    const y = 0.72;
    for (const s of [-1, 1]) stange([TX + 0.62, HO + y, TZ + s * 0.52], [TX + 0.62, HO + y, TZ + s * 0.3], 0.02, gelb);
  }
  sperre(-3.9, -2.5, -1.9, -0.5);
  sperre(-4.8, -3.9, -1.65, -0.75);
  sperre(-2.5, 1.5, -1.5, -0.9);
  /* Orte für den Ablauf in Weltkoordinaten */
  Object.assign(SPIELPLATZ, {
    bahn,
    mitte: V3(X, Y0, Z),
    turm: [X + TX, Z + TZ],
    leiter: [X + LX - 1.15, Z + TZ],
    oben: [X + TX + 0.25, Y0 + HO, Z + TZ],
    rand: X + LX,
    aus: [X + TX + 5.35, Z + TZ],
  });
  /* ---- Schaukel ---- */
  const sitze = [];
  {
    const SX = -0.6,
      SZ = 3.1,
      H = 2.35;
    for (const s of [-1, 1])
      for (const e of [-1, 1]) stange([SX + s * 1.75, 0, SZ + e * 0.85], [SX + s * 1.55, H, SZ], 0.055, holz);
    stange([SX - 1.75, H, SZ], [SX + 1.75, H, SZ], 0.06, holz);
    for (const s of [-1, 1]) {
      const h = new THREE.Group();
      h.position.set(SX + s * 0.75, H, SZ);
      for (const e of [-1, 1]) stange([e * 0.2, 0, 0], [e * 0.2, -1.88, 0], 0.009, stahl, h);
      dazu(box(0.46, 0.04, 0.2), s > 0 ? gelb : petrol, 0, -1.89, 0, h);
      g.add(h);
      sitze.push([h, s]);
      sperre(SX + s * 0.75 - 0.3, SX + s * 0.75 + 0.3, SZ - 0.25, SZ + 0.25);
    }
    for (const s of [-1, 1]) sperre(SX + s * 1.7 - 0.1, SX + s * 1.7 + 0.1, SZ - 0.9, SZ + 0.9);
  }
  /* ---- Wippe ---- */
  const wippe = new THREE.Group();
  {
    wippe.position.set(3.7, 0.52, 2.9);
    dazu(box(0.16, 0.09, 3.1), holz, 0, 0, 0, wippe);
    for (const s of [-1, 1]) {
      dazu(box(0.34, 0.05, 0.4), s > 0 ? rot : petrol, 0, 0.07, s * 1.35, wippe);
      stange([-0.2, 0.36, s * 1.02], [0.2, 0.36, s * 1.02], 0.018, stahl, wippe);
      stange([0, 0.04, s * 1.02], [0, 0.36, s * 1.02], 0.022, stahl, wippe);
    }
    g.add(wippe);
    for (const s of [-1, 1]) stange([3.7 + s * 0.24, 0, 2.9], [3.7, 0.52, 2.9], 0.045, stahl);
    sperre(3.5, 3.9, 1.3, 4.5);
  }
  /* ---- Federhecht zum Schaukeln ---- */
  const hecht = new THREE.Group();
  {
    const F = [];
    for (let i = 0; i <= 80; i++) F.push(V3(Math.cos(i * 0.47) * 0.1, (i / 80) * 0.34, Math.sin(i * 0.47) * 0.1));
    hecht.position.set(3.4, 0.05, -2.9);
    hecht.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(F), 200, 0.013, 6), stahl));
    /* Umriss aus dicker Platte, vorne +x */
    const u = new THREE.Shape();
    u.moveTo(0.86, 0.0);
    u.bezierCurveTo(0.7, 0.13, 0.5, 0.2, 0.2, 0.24);
    u.bezierCurveTo(-0.1, 0.27, -0.3, 0.22, -0.38, 0.2);
    u.lineTo(-0.5, 0.36);
    u.lineTo(-0.62, 0.15);
    u.lineTo(-0.9, 0.34);
    u.lineTo(-0.82, 0.05);
    u.lineTo(-0.9, -0.22);
    u.lineTo(-0.62, -0.04);
    u.lineTo(-0.48, -0.2);
    u.lineTo(-0.36, -0.08);
    u.bezierCurveTo(0, -0.15, 0.4, -0.14, 0.62, -0.08);
    u.lineTo(0.86, -0.03);
    const platte = new THREE.ExtrudeGeometry(u, {
      depth: 0.07,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2,
    });
    for (const s of [-1, 1]) {
      dazu(platte, std('#5f7a3a', { roughness: 0.5 }), 0, 0.62, s * 0.14 - 0.035, hecht);
      dazu(cylG(0.035, 0.035, 0.012, 18), std('#f5f2e4', { roughness: 0.4 }), 0.55, 0.7, s * 0.19, hecht).rotation.x =
        Math.PI / 2;
      dazu(cylG(0.018, 0.018, 0.016, 14), std('#111111'), 0.56, 0.7, s * 0.193, hecht).rotation.x = Math.PI / 2;
      for (let i = 0; i < 7; i++) {
        const f = dazu(
          ball(0.035, 10, 8),
          std('#c9cf7a', { roughness: 0.5 }),
          0.34 - i * 0.13,
          0.66 + (i % 2) * 0.08,
          s * 0.19,
          hecht,
        );
        f.scale.set(1.5, 0.7, 0.2);
      }
    }
    dazu(box(0.42, 0.05, 0.34), gelb, -0.08, 0.86, 0, hecht);
    stange([0.27, 0.95, -0.24], [0.27, 0.95, 0.24], 0.018, stahl, hecht);
    dazu(box(0.3, 0.06, 0.24), dunkel, 0, 0.42, 0, hecht);
    g.add(hecht);
    sperre(2.5, 4.3, -3.2, -2.6);
  }
  /* ---- Sandkasten ---- */
  {
    const SX = -4.3,
      SZ = 2.9,
      m = dazu(cylG(1.25, 1.25, 0.04, 40), std('#d9c48d', { roughness: 1, map: SANDBILD() }), SX, 0.15, SZ);
    m.castShadow = false;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8,
        b = dazu(box(1.12, 0.26, 0.2), holz, SX + Math.sin(a) * 1.3, 0.15, SZ + Math.cos(a) * 1.3);
      b.rotation.y = a;
    }
    const kegel = dazu(new THREE.ConeGeometry(0.34, 0.26, 24), std('#cdb67c', { roughness: 1 }), SX - 0.3, 0.29, SZ + 0.2);
    kegel.receiveShadow = true;
    for (const [x, z] of [
      [0.35, 0.1],
      [0.5, -0.25],
      [0.2, -0.4],
    ])
      dazu(cylG(0.075, 0.1, 0.13, 18), std('#cdb67c', { roughness: 1 }), SX + x, 0.235, SZ + z);
    dazu(cylG(0.11, 0.08, 0.17, 20, true), std('#b23a2e', { roughness: 0.4, side: THREE.DoubleSide }), SX - 0.5, 0.25, SZ - 0.5);
    const sch = dazu(box(0.09, 0.015, 0.14), petrol, SX + 0.75, 0.2, SZ + 0.35);
    sch.rotation.y = 0.7;
    stange([SX + 0.7, 0.21, SZ + 0.29], [SX + 0.52, 0.22, SZ + 0.08], 0.012, gelb);
    block.push([X + SX, Z + SZ, 1.35]);
  }
  /* ---- Bank für die Eltern ---- */
  for (const o of [-0.12, 0, 0.12]) dazu(box(1.7, 0.045, 0.105), holz, 0.4, 0.46, -4.5 + o);
  for (const y of [0.68, 0.84]) dazu(box(1.7, 0.11, 0.04), holz, 0.4, y, -4.72);
  for (const s of [-1, 1]) {
    dazu(box(0.07, 0.46, 0.36), dunkel, 0.4 + s * 0.65, 0.23, -4.5);
    dazu(box(0.06, 0.5, 0.05), dunkel, 0.4 + s * 0.65, 0.68, -4.75);
  }
  sperre(-0.45, 1.25, -4.78, -4.3);
  /* ---- Zaun, offen zum Restaurant und zum See hin ---- */
  const zaun = (x0, z0, x1, z1) => {
    const l = Math.hypot(x1 - x0, z1 - z0),
      n = Math.round(l / 0.24),
      a = Math.atan2(x1 - x0, z1 - z0);
    for (const y of [0.32, 0.72]) {
      const m = dazu(box(0.04, 0.07, l), holz, (x0 + x1) / 2, y, (z0 + z1) / 2);
      m.rotation.y = a;
    }
    const L = new THREE.InstancedMesh(box(0.025, 0.86, 0.11), holz, n + 1),
      D = new THREE.Object3D();
    for (let i = 0; i <= n; i++) {
      D.position.set(x0 + ((x1 - x0) * i) / n, 0.5, z0 + ((z1 - z0) * i) / n);
      D.rotation.y = a;
      D.updateMatrix();
      L.setMatrixAt(i, D.matrix);
    }
    L.castShadow = L.receiveShadow = true;
    g.add(L);
    sperre(Math.min(x0, x1) - 0.05, Math.max(x0, x1) + 0.05, Math.min(z0, z1) - 0.05, Math.max(z0, z1) + 0.05);
  };
  zaun(-6.7, -5.4, -6.7, 5.4);
  zaun(-6.7, 5.4, 6.7, 5.4);
  zaun(6.7, 5.4, 6.7, 0.6);
  zaun(-6.7, -5.4, -2.2, -5.4);
  /* ---- Schild am Eingang ---- */
  const schild = new THREE.Group();
  for (const s of [-1, 1]) dazu(box(0.09, 1.75, 0.09), holz, s * 0.62, 0.87, 0, schild);
  dazu(box(1.36, 0.72, 0.04), petrol, 0, 1.36, 0, schild);
  const bild = std('#fff', {
    roughness: 0.6,
    map: canvasTex(1000, 520, (c, w, h) => {
      c.fillStyle = '#0f6467';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#f2c21c';
      c.lineWidth = 14;
      c.strokeRect(20, 20, w - 40, h - 40);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff';
      c.font = '700 178px "Barlow Condensed","Arial Narrow",Arial';
      c.fillText('Spielplatz', w / 2, 190, w - 100);
      c.fillStyle = '#ffd95e';
      c.font = '600 106px "Barlow Condensed","Arial Narrow",Arial';
      c.fillText('Nur für Kinder', w / 2, 366, w - 100);
    }),
  });
  for (const s of [0, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.665), bild);
    m.position.set(0, 1.36, s ? -0.023 : 0.023);
    m.rotation.y = s * Math.PI;
    schild.add(m);
  }
  schild.position.set(6.6, 0, -4.4);
  schild.rotation.y = Math.PI / 2 + 0.5;
  g.add(schild);
  block.push([X + 6.6, Z - 4.4, 0.7]);
  W(g, X, Y0, Z);
  /* Schaukeln im Wind, Wippe und Hecht wackeln leicht */
  world.spielplatz = (t) => {
    if (Math.hypot(cam.position.x - X, cam.position.z - Z) > 60 || cam.position.y < 0) return;
    for (const [h, s] of sitze) h.rotation.x = Math.sin(t * 1.9 + s) * (0.1 + 0.05 * Math.sin(t * 0.3 + s * 2));
    wippe.rotation.x = 0.2 + Math.sin(t * 0.8) * 0.012;
    hecht.rotation.z = Math.sin(t * 2.3) * 0.02;
  };
  function SANDBILD() {
    return canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 5000; i++) {
        c.fillStyle = `rgba(${hash(i, 71) < 0.5 ? '120,95,50' : '255,250,230'},.25)`;
        c.fillRect(hash(i, 72) * w, hash(i, 73) * h, 2, 2);
      }
    });
  }
}
