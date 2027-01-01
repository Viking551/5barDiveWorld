/* Tauchprofil auf eine Zeichenfläche malen: für das Terminal am See und das grosse Logbuch */
const LOGBUCH_ZEICHNEN = (() => {
  const zahl = (v, n) => v.toLocaleString('de-CH', { minimumFractionDigits: n, maximumFractionDigits: n }),
    paare = (l) => Array.from({ length: l.length / 2 }, (_, i) => [l[i * 2], l[i * 2 + 1]]);
  /* s = Schriftgrösse */
  const profil = (g, x, y, w, h, d, s) => {
    const li = s * 2.9,
      un = s * 2,
      X0 = x + li,
      B = w - li,
      H = h - un,
      tMax = Math.ceil((d.dauer + 1) / 5) * 5,
      zMax = Math.ceil((d.tiefe + 2) / 5) * 5,
      X = (t) => X0 + (t / tMax) * B,
      Y = (z) => y + (z / zMax) * H,
      K = paare(d.kurve),
      D = paare(d.deko),
      schrift = (f, t = s) => (g.font = `${f} ${t}px Barlow,Arial,sans-serif`);
    g.save();
    g.fillStyle = '#071a20';
    g.fillRect(x, y, w, h);
    let q = g.createLinearGradient(0, y, 0, y + H);
    q.addColorStop(0, '#5fb6c4');
    q.addColorStop(0.45, '#1f6f86');
    q.addColorStop(1, '#0b3348');
    g.fillStyle = q;
    g.fillRect(X0, y, B, H);
    /* Gitter und Achsen */
    g.lineWidth = Math.max(1, s * 0.06);
    g.strokeStyle = 'rgba(255,255,255,.16)';
    g.fillStyle = '#dfeaec';
    schrift(500);
    g.textBaseline = 'middle';
    g.textAlign = 'right';
    for (let z = 10; z < zMax; z += 10) {
      g.beginPath();
      g.moveTo(X0, Y(z));
      g.lineTo(X0 + B, Y(z));
      g.stroke();
      g.fillText(z + ' m', X0 - s * 0.45, Y(z));
    }
    g.textAlign = 'center';
    for (let t = 10; t < tMax - 2; t += 10) {
      g.beginPath();
      g.moveTo(X(t), y);
      g.lineTo(X(t), y + H);
      g.stroke();
      g.fillText(t + "'", X(t), y + H + un * 0.55);
    }
    /* Dekozone */
    g.beginPath();
    g.moveTo(X(D[0][0]), y);
    D.forEach(([t, z], i) => {
      if (i) g.lineTo(X(t), Y(D[i - 1][1]));
      g.lineTo(X(t), Y(z));
    });
    g.closePath();
    g.fillStyle = 'rgba(226,74,74,.42)';
    g.fill();
    g.strokeStyle = '#ff7d72';
    g.stroke();
    /* Wasser über dem Profil bleibt hell, darunter dunkler */
    g.beginPath();
    g.moveTo(X(K[0][0]), y + H);
    for (const [t, z] of K) g.lineTo(X(t), Y(z));
    g.lineTo(X0 + B, Y(K[K.length - 1][1]));
    g.lineTo(X0 + B, y + H);
    g.closePath();
    g.fillStyle = 'rgba(4,20,30,.34)';
    g.fill();
    /* Durchschnitt */
    g.setLineDash([s * 0.5, s * 0.35]);
    g.strokeStyle = '#9df08a';
    g.lineWidth = Math.max(1, s * 0.09);
    g.beginPath();
    g.moveTo(X0, Y(d.mittel));
    g.lineTo(X0 + B, Y(d.mittel));
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#b9f7aa';
    g.textAlign = 'right';
    g.fillText(`Ø ${zahl(d.mittel, 1)} m`, X0 + B - s * 0.5, Y(d.mittel) + s * 0.85);
    /* Kurve */
    g.beginPath();
    K.forEach(([t, z], i) => g[i ? 'lineTo' : 'moveTo'](X(t), Y(z)));
    g.strokeStyle = '#fff';
    g.lineWidth = Math.max(1.6, s * 0.17);
    g.lineJoin = 'round';
    g.stroke();
    /* tiefster Punkt */
    const [tt, tz] = K.reduce((a, b) => (b[1] > a[1] ? b : a));
    g.fillStyle = '#ffd84a';
    g.beginPath();
    g.arc(X(tt), Y(tz), s * 0.32, 0, 7);
    g.fill();
    schrift(700, s * 1.15);
    g.textAlign = 'left';
    g.fillText(`${zahl(d.tiefe, 1)} m`, X(tt) + s * 0.8, Y(tz) - s * 0.1);
    g.restore();
  };
  return { profil, zahl };
})();
