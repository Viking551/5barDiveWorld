/* Versteckte Zapfsäule «5bar Dekobier» mit Münzeinwurf, hinten an der Seitenwand vom Restaurant. Vorne ist +z */
{
  const ORT = [-48.6, 25.78],
    g = new THREE.Group(),
    petrol = std('#0f5558', { roughness: 0.32, metalness: 0.25 }),
    creme = std('#ece2c8', { roughness: 0.4 }),
    chrom = std('#cfd4d6', { metalness: 0.95, roughness: 0.16 }),
    messing = std('#c2a05a', { metalness: 0.9, roughness: 0.28 }),
    dunkel = std('#15181a', { roughness: 0.6 }),
    holz = std('#a9743f', { map: HOLZT, roughness: 0.65 }),
    dazu = (geo, mat, x, y, z, rx = 0) => {
      const m = mesh(geo, mat, x, y, z);
      m.rotation.x = rx;
      g.add(m);
      return m;
    },
    bild = (b, h, x, y, z, px, f, o = {}) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(b, h),
        std('#fff', { roughness: 0.5, map: canvasTex(px, Math.round((px * h) / b), f), ...o }),
      );
      m.position.set(x, y, z);
      m.receiveShadow = true;
      g.add(m);
      return m;
    },
    text = (c, t, x, y, px, f, b, art = '700') => {
      c.fillStyle = f;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `${art} ${px}px "Barlow Condensed","Arial Narrow",Arial`;
      c.fillText(t, x, y, b);
    };
  /* Gehäuse mit runden Kanten */
  const form = (b, t, r) => {
      const s = new THREE.Shape(),
        x = b / 2,
        y = t / 2;
      s.moveTo(-x + r, -y);
      s.lineTo(x - r, -y);
      s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
      s.lineTo(x, y - r);
      s.absarc(x - r, y - r, r, 0, Math.PI / 2);
      s.lineTo(-x + r, y);
      s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
      s.lineTo(-x, -y + r);
      s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
      return s;
    },
    block_ = (b, h, t, r, mat, y, z = 0) => {
      const q = new THREE.ExtrudeGeometry(form(b, t, r), {
        depth: h,
        bevelEnabled: true,
        bevelSize: 0.008,
        bevelThickness: 0.008,
        bevelSegments: 2,
        curveSegments: 8,
      });
      q.rotateX(-Math.PI / 2);
      return dazu(q, mat, 0, y, z);
    };
  block_(0.74, 0.07, 0.48, 0.05, dunkel, 0);
  block_(0.66, 1.62, 0.4, 0.07, petrol, 0.08);
  block_(0.7, 0.05, 0.44, 0.08, messing, 1.7);
  block_(0.62, 0.34, 0.26, 0.09, petrol, 1.76, -0.04);
  /* Leuchtschild oben */
  bild(0.56, 0.27, 0, 1.935, 0.1, 900, (c, w, h) => {
    c.fillStyle = '#f3ead2';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#c2902c';
    c.lineWidth = 18;
    c.strokeRect(16, 16, w - 32, h - 32);
    text(c, '5bar', w / 2, h * 0.3, 128, '#0f5558', w - 80);
    text(c, 'DEKOBIER', w / 2, h * 0.67, 196, '#7c3a12', w - 90, '800');
  });
  /* Front: cremefarbene Fläche mit gemaltem Krug */
  bild(0.54, 0.46, 0, 1.42, 0.211, 900, (c, w, h) => {
    c.fillStyle = '#ece2c8';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#0f5558';
    c.lineWidth = 12;
    c.strokeRect(18, 18, w - 36, h - 36);
    /* Krug */
    const x = 190,
      y = 250;
    c.strokeStyle = '#8a6a2a';
    c.lineWidth = 34;
    c.beginPath();
    c.arc(x + 178, y + 175, 78, -1.35, 1.35);
    c.stroke();
    const v = c.createLinearGradient(x, 0, x + 180, 0);
    v.addColorStop(0, '#f2b632');
    v.addColorStop(0.5, '#ffd362');
    v.addColorStop(1, '#d98f16');
    c.fillStyle = v;
    c.fillRect(x, y, 180, 330);
    c.strokeStyle = '#8a6a2a';
    c.lineWidth = 9;
    c.strokeRect(x, y, 180, 330);
    c.fillStyle = 'rgba(255,255,255,.65)';
    for (let i = 0; i < 26; i++) {
      c.beginPath();
      c.arc(x + 20 + hash(i, 81) * 140, y + 60 + hash(i, 82) * 250, 4 + hash(i, 83) * 6, 0, 7);
      c.fill();
    }
    c.fillStyle = '#fffdf4';
    for (const [a, b, r] of [
      [0, 0, 44],
      [46, -26, 54],
      [100, -30, 58],
      [152, -12, 50],
      [190, 8, 36],
      [70, 14, 46],
      [130, 16, 44],
    ]) {
      c.beginPath();
      c.arc(x + a - 4, y + b, r, 0, 7);
      c.fill();
    }
    text(c, 'Nach dem', 650, 210, 82, '#0f5558', 380, '600');
    text(c, 'Tauchen', 650, 312, 108, '#7c3a12', 390);
    text(c, 'gut gekühlt', 650, 412, 72, '#0f5558', 380, '600');
    text(c, 'bei 6 Grad', 650, 492, 72, '#0f5558', 380, '600');
  });
  /* Druckanzeige: steht auf 5 bar */
  {
    const m = dazu(cylG(0.075, 0.075, 0.03, 32), messing, -0.2, 1.06, 0.215, Math.PI / 2);
    m.castShadow = false;
    const u = new THREE.Mesh(
      new THREE.CircleGeometry(0.064, 40),
      std('#fff', {
        roughness: 0.3,
        map: canvasTex(256, 256, (c) => {
          c.fillStyle = '#fbfaf4';
          c.fillRect(0, 0, 256, 256);
          c.translate(128, 128);
          for (let i = 0; i <= 10; i++) {
            const a = Math.PI * (0.75 + (i / 10) * 1.5);
            c.save();
            c.rotate(a);
            c.fillStyle = i > 8 ? '#b3121c' : '#111';
            c.fillRect(88, -3, i % 5 ? 16 : 26, 6);
            c.restore();
          }
          text(c, '5', 0, -58, 50, '#0f5558', 80, '800');
          text(c, 'bar', 0, 70, 40, '#111', 90, '600');
          c.fillStyle = '#b3121c';
          c.fillRect(-4, -46, 8, 60);
          c.beginPath();
          c.arc(0, 0, 13, 0, 7);
          c.fill();
        }),
      }),
    );
    u.position.set(-0.2, 1.06, 0.232);
    g.add(u);
  }
  /* Zapfhahn mit Holzgriff */
  dazu(cylG(0.03, 0.036, 0.05, 20), chrom, 0.0, 1.07, 0.23, Math.PI / 2);
  dazu(cylG(0.017, 0.017, 0.13, 16), chrom, 0, 1.07, 0.3, Math.PI / 2);
  dazu(cylG(0.02, 0.013, 0.1, 16), chrom, 0, 1.02, 0.355);
  dazu(ball(0.026, 16, 12), chrom, 0, 1.075, 0.35);
  dazu(cylG(0.008, 0.008, 0.06, 10), chrom, 0, 1.12, 0.35);
  dazu(cylG(0.026, 0.016, 0.15, 18), holz, 0, 1.22, 0.352);
  dazu(ball(0.027, 16, 10), messing, 0, 1.3, 0.352);
  /* Münzeinwurf mit Schlitz, Knopf und Rückgabe */
  dazu(box(0.15, 0.25, 0.018), chrom, 0.2, 1.03, 0.216);
  dazu(box(0.008, 0.045, 0.006), dunkel, 0.2, 1.09, 0.226);
  dazu(cylG(0.017, 0.017, 0.014, 20), std('#a8231d', { roughness: 0.35 }), 0.2, 1.03, 0.23, Math.PI / 2);
  dazu(box(0.075, 0.05, 0.01), dunkel, 0.2, 0.955, 0.224);
  bild(0.13, 0.034, 0.2, 1.137, 0.2265, 400, (c, w, h) => {
    c.fillStyle = '#0f5558';
    c.fillRect(0, 0, w, h);
    text(c, 'MÜNZEINWURF', w / 2, h * 0.56, 66, '#ffffff', w - 24);
  });
  /* Nische mit Abtropfgitter und leerem Glas */
  dazu(box(0.5, 0.05, 0.24), chrom, 0, 0.72, 0.31);
  dazu(box(0.46, 0.008, 0.2), dunkel, 0, 0.749, 0.31);
  for (let i = 0; i < 12; i++) dazu(box(0.012, 0.008, 0.2), chrom, -0.21 + i * 0.038, 0.755, 0.31);
  for (const s of [-1, 1]) dazu(box(0.03, 0.18, 0.03), chrom, s * 0.2, 0.62, 0.24, -0.5);
  {
    const glasM = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.28,
      roughness: 0.05,
      side: THREE.DoubleSide,
    });
    dazu(cylG(0.042, 0.033, 0.16, 26, true), glasM, 0, 0.842, 0.355);
    dazu(cylG(0.033, 0.033, 0.014, 26), glasM, 0, 0.766, 0.355);
  }
  /* unten Lüftungsschlitze */
  for (let i = 0; i < 4; i++) dazu(box(0.36, 0.014, 0.006), dunkel, 0, 0.13 + i * 0.03, 0.21);
  /* Schild, hängt an zwei Ketten unter dem Abtropfgitter */
  {
    const s = new THREE.Group();
    s.position.set(0, 0.42, 0.29);
    s.rotation.z = -0.035;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.336),
      std('#fff', {
        roughness: 0.7,
        map: canvasTex(1000, 600, (c, w, h) => {
          c.fillStyle = '#f6efdc';
          c.fillRect(0, 0, w, h);
          c.strokeStyle = '#a8231d';
          c.lineWidth = 20;
          c.strokeRect(26, 26, w - 52, h - 52);
          text(c, 'Nur für besondere', w / 2, 128, 112, '#1b1b1b', w - 110);
          text(c, 'Anlässe', w / 2, 238, 112, '#1b1b1b', w - 110);
          c.fillStyle = '#a8231d';
          c.fillRect(60, 312, w - 120, 222);
          text(c, 'Momentan', w / 2, 372, 96, '#ffffff', w - 160, '600');
          text(c, 'ausser Betrieb', w / 2, 470, 120, '#ffffff', w - 160, '800');
        }),
      }),
    );
    m.position.z = 0.009;
    s.add(mesh(box(0.56, 0.336, 0.014), std('#e9e0c8')), m);
    g.add(s);
    for (const e of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const k = dazu(new THREE.TorusGeometry(0.011, 0.0032, 6, 12), chrom, e * 0.22, 0.705 - i * 0.0185, 0.3);
        k.scale.y = 1.35;
        k.rotation.y = i % 2 ? Math.PI / 2 : 0;
      }
  }
  /* Harasse und Fässchen daneben */
  {
    const f = dazu(cylG(0.19, 0.19, 0.52, 28), chrom, 0.72, 0.27, 0.02);
    f.receiveShadow = true;
    for (const y of [0.04, 0.27, 0.5]) dazu(new THREE.TorusGeometry(0.192, 0.012, 8, 30), chrom, 0.72, y, 0.02, Math.PI / 2);
    dazu(cylG(0.03, 0.03, 0.03, 16), messing, 0.72, 0.54, 0.02);
  }
  const [x, z] = ORT;
  W(g, x, Y0 - 0.04, z);
  block.push([x - 0.45, x + 0.95, z - 0.3, z + 0.42]);
}
