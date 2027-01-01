/* Was unten auf dem Foto steht: Logo, Adresse und was die Figur trägt */
const FOTO_RAHMEN = (() => {
  const logo = new Image();
  logo.src = BILD['d-logo'];
  const kuerzen = (g, s, b) => {
    if (g.measureText(s).width <= b) return s;
    while (s.length > 4 && g.measureText(s + ' …').width > b) s = s.slice(0, -1).trimEnd();
    return s + ' …';
  };
  const outfit = () => {
    const F = fitNow();
    return ['anzug', 'oben', 'beine', 'kopf', 'fuss', 'hand', 'extra']
      .map((k) => byId[F[k]]?.name)
      .filter(Boolean)
      .slice(0, 2)
      .join(', ');
  };
  return {
    bereit: () => logo.decode().catch(() => {}),
    malen: (g, w, h) => {
      const s = w / 1080,
        q = g.createLinearGradient(0, h - 430 * s, 0, h);
      q.addColorStop(0, 'rgba(6,18,24,0)');
      q.addColorStop(0.55, 'rgba(6,18,24,.62)');
      q.addColorStop(1, 'rgba(6,18,24,.88)');
      g.fillStyle = q;
      g.fillRect(0, h - 430 * s, w, 430 * s);
      if (logo.naturalWidth) g.drawImage(logo, 56 * s, h - 232 * s, 176 * s, 176 * s);
      const x = 268 * s,
        b = w - x - 50 * s,
        o = outfit(),
        text = (t, y, f, farbe) => {
          g.font = f.replace(/(\d+)px/, (_, n) => n * s + 'px') + ' Barlow,Arial,sans-serif';
          g.fillStyle = farbe;
          g.fillText(kuerzen(g, t, b), x, h - y * s);
        };
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      text('diveworld.5bar.ch', o ? 158 : 138, '700 74px', '#fff');
      if (o) text(o, 100, '600 40px', '#ffd84a');
      const tief = swim && pos.y < -1 ? `${Math.round(-pos.y)} m unter Wasser` : '';
      text(tief ? `Baumgärtli, ${tief}` : 'Tauchplatz Baumgärtli, Zugersee', o ? 52 : 82, '500 36px', '#dfeaec');
    },
  };
})();
