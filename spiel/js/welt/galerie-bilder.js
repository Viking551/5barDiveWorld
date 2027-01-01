/* Bilder und Schriften für die Galerie «5bar Underwater Photographie»: Ausstellungsbilder, Plakat, Bautafel, Banner */
const GALERIE_BILDER = (() => {
  const P = SCHONEN.klein ? 0.5 : 1,
    hecht = new Image(),
    warten = [];
  hecht.onload = () => warten.splice(0).forEach((f) => f());
  hecht.src = BILD['hecht-fisch'];
  const schrift = (g, f, farbe, al = 'left') => {
    g.font = f + ' Barlow,Arial,sans-serif';
    g.fillStyle = farbe;
    g.textAlign = al;
  };
  /* Hecht in natürlichen Farben: dunkler Rücken, etwas Wasser davor */
  let fisch = null;
  const FISCH = () => {
    if (fisch) return fisch;
    fisch = document.createElement('canvas');
    const w = (fisch.width = hecht.naturalWidth),
      h = (fisch.height = hecht.naturalHeight),
      g = fisch.getContext('2d');
    g.drawImage(hecht, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(40,74,58,.38)';
    g.fillRect(0, 0, w, h);
    const q = g.createLinearGradient(0, h * 0.1, 0, h * 0.8);
    q.addColorStop(0, 'rgba(12,34,30,.6)');
    q.addColorStop(0.45, 'rgba(12,50,44,.1)');
    q.addColorStop(1, 'rgba(150,190,170,.22)');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    return fisch;
  };
  /* Text, der höchstens so breit wird wie angegeben */
  const zeile = (g, text, x, y, b) => {
    const m = g.measureText(text).width;
    g.fillText(text, x, y, Math.min(m, b));
  };
  /* Unterwasserbild: Licht von oben, Algenwiese, dazu ein Hecht oder ein Schwarm */
  const unterwasser = (g, x, y, w, h, n, art) => {
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    let q = g.createLinearGradient(0, y, 0, y + h);
    q.addColorStop(0, '#2fb3a4');
    q.addColorStop(0.4, '#11837f');
    q.addColorStop(1, '#0a4a48');
    g.fillStyle = q;
    g.fillRect(x, y, w, h);
    /* Sonnenstrahlen */
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) {
      const a = x + w * (0.25 + hash(i, n) * 0.5),
        b = (hash(i, n + 1) - 0.5) * w * 0.9,
        d = w * (0.02 + hash(i, n + 2) * 0.05);
      q = g.createLinearGradient(0, y, 0, y + h * 0.8);
      q.addColorStop(0, 'rgba(190,255,235,.13)');
      q.addColorStop(1, 'rgba(190,255,235,0)');
      g.fillStyle = q;
      g.beginPath();
      g.moveTo(a - d * 0.3, y);
      g.lineTo(a + d * 0.3, y);
      g.lineTo(a + b + d, y + h * 0.8);
      g.lineTo(a + b - d, y + h * 0.8);
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    /* Algenwiese: viele dünne Halme, hinten dunkel und trüb, vorne hell */
    g.lineCap = 'round';
    for (let r = 0; r < 5; r++) {
      const f = r / 4,
        boden = (u) => y + h * (0.66 + f * 0.26 - 0.07 * Math.sin(u * 5 + n + r * 0.7) - 0.03 * Math.sin(u * 13 + n * 2 + r));
      g.fillStyle = `rgb(${10 + f * 26},${70 + f * 14},${62 - f * 34})`;
      g.beginPath();
      g.moveTo(x, y + h);
      for (let u = 0; u <= 1.001; u += 0.02) g.lineTo(x + u * w, boden(u));
      g.lineTo(x + w, y + h);
      g.fill();
      for (let i = 0; i < 520; i++) {
        const u = hash(i, n + 10 + r),
          X = x + u * w,
          Y = boden(u) + h * 0.05 * hash(i, n + 15 + r),
          l = h * (0.025 + 0.06 * hash(i, n + 20 + r)) * (0.6 + f * 0.7),
          k = hash(i, n + 30 + r),
          b = (hash(i, n + 40 + r) - 0.5) * l * 0.9;
        g.strokeStyle = `rgba(${24 + f * 70 + k * 46},${92 + f * 46 + k * 52},${58 - f * 24 + k * 14},.85)`;
        g.lineWidth = w * (0.0025 + 0.003 * f);
        g.beginPath();
        g.moveTo(X, Y);
        g.quadraticCurveTo(X + b * 0.2, Y - l * 0.6, X + b, Y - l);
        g.stroke();
      }
    }
    if (art === 'schwarm')
      for (let i = 0; i < 90; i++) {
        const a = hash(i, n + 50) * 6.3,
          d = Math.sqrt(hash(i, n + 51)),
          X = x + w * (0.52 + Math.cos(a) * d * 0.26),
          Y = y + h * (0.34 + Math.sin(a) * d * 0.2),
          s = w * (0.008 + hash(i, n + 52) * 0.007);
        g.fillStyle = `rgba(${200 + hash(i, 5) * 50},255,240,${0.45 + hash(i, 6) * 0.4})`;
        g.beginPath();
        g.ellipse(X, Y, s * 1.7, s * 0.6, 0.15, 0, 7);
        g.fill();
        g.beginPath();
        g.moveTo(X + s * 1.4, Y);
        g.lineTo(X + s * 2.5, Y - s * 0.7);
        g.lineTo(X + s * 2.5, Y + s * 0.9);
        g.fill();
      }
    if (art === 'hecht' && hecht.naturalWidth) {
      const b = w * 0.86,
        H = (b * hecht.naturalHeight) / hecht.naturalWidth;
      g.translate(x + w * 0.5, y + h * 0.42);
      g.scale(-1, 1);
      g.rotate(-0.05);
      g.drawImage(FISCH(), -b / 2, -H / 2, b, H);
    }
    g.restore();
  };
  /* Textur, die nochmals gemalt wird, sobald Hecht und Schriften geladen sind */
  const textur = (w, h, f) => {
    const t = canvasTex(Math.round(w * P), Math.round(h * P), () => {}),
      g = t.image.getContext('2d'),
      los = () => {
        g.setTransform(P, 0, 0, P, 0, 0);
        g.clearRect(0, 0, w, h);
        f(g, w, h);
        t.needsUpdate = true;
      };
    los();
    if (!hecht.complete) warten.push(los);
    document.fonts?.ready.then(los);
    t.anisotropy = 8;
    return t;
  };
  return {
    bild: (n, art) => textur(768, 512, (g, w, h) => unterwasser(g, 0, 0, w, h, n, art)),
    plakat: () =>
      textur(768, 1024, (g, w, h) => {
        g.fillStyle = '#f3f1ec';
        g.fillRect(0, 0, w, h);
        schrift(g, '600 74px', '#1a1d1e');
        g.fillText('Der Hecht', 70, 120);
        zeile(g, 'und der Zugersee', 70, 204, w - 140);
        schrift(g, '500 36px', '#3b4143');
        g.fillText('Eine fotografische Reise', 70, 272);
        unterwasser(g, 70, 320, w - 140, 470, 3, 'hecht');
        schrift(g, '500 36px', '#1a1d1e');
        zeile(g, '5bar Underwater Photographie', 70, 866, w - 140);
        schrift(g, '700 42px', '#1a1d1e');
        g.fillText('Eröffnung Herbst 2027', 70, 930);
      }),
    wand: () =>
      textur(1024, 1024, (g) => {
        schrift(g, '600 148px', '#33383a');
        ['5bar', 'Underwater', 'Photographie'].forEach((s, i) => zeile(g, s, 20, 150 + i * 156, 960));
        schrift(g, '500 58px', '#3b4143');
        ['ART', 'PEOPLE', 'IDEAS', 'A BRIGHTER', 'TOMORROW'].forEach((s, i) => g.fillText(s, 26, 632 + i * 86));
      }),
    banner: () =>
      textur(768, 400, (g, w, h) => {
        g.fillStyle = '#dfe2e4';
        g.fillRect(0, 0, w, h);
        schrift(g, '700 118px', '#23282b', 'center');
        zeile(g, 'GERÜSTBAU', w / 2, 205, w - 110);
        schrift(g, '500 46px', '#3b4143', 'center');
        g.fillText('Sicher. Stabil. Für morgen.', w / 2, 290);
      }),
    mauer: () =>
      textur(1024, 128, (g, w, h) => {
        schrift(g, '500 84px', '#2c3133', 'center');
        g.fillText('ART CHANGES LIVES', w / 2, 94);
      }),
    bautafel: () =>
      textur(1440, 1000, (g, w, h) => {
        g.fillStyle = '#f4f2ea';
        g.fillRect(0, 0, w, h);
        unterwasser(g, 0, 0, w, 430, 3, 'hecht');
        schrift(g, '600 58px', '#12333b');
        g.fillText('Hier entsteht', 64, 520);
        schrift(g, '700 104px', '#12333b');
        zeile(g, '5bar Underwater Photographie', 60, 628, w - 120);
        schrift(g, '500 52px', '#2d4a50');
        g.fillText('Galerie für Unterwasserfotografie am Zugersee', 64, 706);
        g.fillStyle = '#ffd84a';
        g.fillRect(0, 768, w, 158);
        schrift(g, '700 100px', '#16191a');
        g.fillText('Fertigstellung Herbst 2027', 60, 880);
        /* Absperrstreifen */
        g.save();
        g.beginPath();
        g.rect(0, 926, w, 74);
        g.clip();
        g.fillStyle = '#16191a';
        g.fillRect(0, 926, w, 74);
        g.fillStyle = '#ffd84a';
        for (let x = -80; x < w; x += 120) {
          g.beginPath();
          g.moveTo(x, 1000);
          g.lineTo(x + 60, 1000);
          g.lineTo(x + 134, 926);
          g.lineTo(x + 74, 926);
          g.fill();
        }
        g.restore();
      }),
  };
})();
