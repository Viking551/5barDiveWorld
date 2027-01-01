/* Bemalung der Karosserie: jede Ansicht wird einmal als Farbe und einmal als Glanz gezeichnet.
   Masse in Metern: Seite (z, y), Front und Heck (x, y), Dach (x, z) */
const LACK = {
  glas: ['#0d1317', 0.06, 0.4],
  schwarz: ['#0b0c0e', 0.3, 0.1],
  matt: ['#1d1f22', 0.82, 0],
  fuge: ['#08090a', 0.8, 0],
  chrom: ['#c9ced2', 0.22, 0.9],
  licht: ['#f4f9fc', 0.12, 0.1],
  lampe: ['#59636b', 0.1, 0.5],
  rot: ['#a80f19', 0.15, 0.1],
  dunkelrot: ['#4d0a10', 0.15, 0.1],
  blinker: ['#e08a20', 0.2, 0.1],
  weiss: ['#ecece8', 0.5, 0],
};
LACK.bild = (w, h, masse, zeichne) => {
  const [x0, x1, y0, y1] = masse,
    mache = (glanz) =>
      SCHONEN.halb(
        canvasTex(w, h, (g) => {
          const f = (n) => {
              const q = LACK[n] || n;
              if (!glanz) return q[0];
              return `rgb(0,${Math.round(q[1] * 255)},${Math.round(q[2] * 255)})`;
            },
            X = (x) => ((x - x0) / (x1 - x0)) * w,
            Y = (y) => ((y1 - y) / (y1 - y0)) * h,
            weg = (pts, r = 0) => {
              /* Vieleck mit runden Ecken (r in Metern) */
              const n = pts.length,
                rp = (r / (x1 - x0)) * w;
              g.beginPath();
              const P = pts.map(([a, b]) => [X(a), Y(b)]);
              const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
              g.moveTo(...m(P[n - 1], P[0]));
              for (let i = 0; i < n; i++) g.arcTo(...P[i], ...m(P[i], P[(i + 1) % n]), rp);
              g.closePath();
            };
          zeichne({
            g,
            X,
            Y,
            flaeche: (art, pts, r) => (weg(pts, r), (g.fillStyle = f(art)), g.fill()),
            rand: (art, pts, r, d) => (weg(pts, r), (g.strokeStyle = f(art)), (g.lineWidth = (d / (x1 - x0)) * w), g.stroke()),
            linie(art, pts, d = 0.008) {
              g.beginPath();
              pts.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](X(a), Y(b)));
              g.strokeStyle = f(art);
              g.lineWidth = Math.max(1, (d / (x1 - x0)) * w);
              g.lineCap = g.lineJoin = 'round';
              g.stroke();
            },
            kreis(art, x, y, r) {
              g.beginPath();
              g.ellipse(X(x), Y(y), (r / (x1 - x0)) * w, (r / (y1 - y0)) * h, 0, 0, 7);
              g.fillStyle = f(art);
              g.fill();
            },
            schrift(text, x, y, hoch) {
              g.fillStyle = f('schwarz');
              g.font = `700 ${(hoch / (y1 - y0)) * h}px "Barlow Condensed","Arial Narrow",Arial`;
              g.textAlign = 'center';
              g.textBaseline = 'middle';
              g.fillText(text, X(x), Y(y));
            },
          });
        }),
      );
  const farbe = mache(false),
    glanz = mache(true);
  glanz.encoding = THREE.LinearEncoding;
  for (const q of [farbe, glanz]) q.anisotropy = 8;
  return std('#ffffff', {
    map: farbe,
    roughnessMap: glanz,
    metalnessMap: glanz,
    roughness: 1,
    metalness: 1,
    envMapIntensity: 1.25,
  });
};
/* Kontrollschild */
LACK.schild = (z, text, y) => {
  z.flaeche(
    'schwarz',
    [
      [-0.265, y - 0.065],
      [0.265, y - 0.065],
      [0.265, y + 0.065],
      [-0.265, y + 0.065],
    ],
    0.01,
  );
  z.flaeche(
    'weiss',
    [
      [-0.255, y - 0.055],
      [0.255, y - 0.055],
      [0.255, y + 0.055],
      [-0.255, y + 0.055],
    ],
    0.01,
  );
  z.schrift(text, 0, y - 0.003, 0.095);
};
const spiegeln = (pts) => pts.map(([x, y]) => [-x, y]).reverse();
