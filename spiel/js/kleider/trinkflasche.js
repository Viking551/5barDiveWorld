/* Edelstahl-Trinkflaschen von 5bar: Form, Aufdruck und wie sie in der Hand liegen.
   Masse in Metern nach dem Original (27 x 7 cm), Ursprung unten in der Mitte, Motiv nach vorne (+z) */
const FLASCHEN = {
  /* Motiv, Grundfarbe, Breite und Mitte des Aufdrucks in cm, Drehung */
  flasche: { bild: 'bubble', farbe: '#f5f5f3', breit: 9.6, mitte: 9.1 },
  flenergy: { bild: 'dive', farbe: '#f5f5f3', breit: 12.2, mitte: 9.4, quer: 1 },
  flmaske: { bild: 'maske', farbe: '#17181b', breit: 6.1, mitte: 8.9 },
  flant: { bild: 'ant', farbe: '#17181b', breit: 8.6, mitte: 9.4 },
};
const flascheBauen = (() => {
  const M = {},
    U = 21.68, // Umfang in cm
    Y0_ = 0.029,
    Y1_ = 0.237,
    punkte = (l) => l.map(([a, b]) => new THREE.Vector2(a, b));
  const stahl = () => (M.stahl ??= std('#aeb2b4', { metalness: 0.95, roughness: 0.3, envMapIntensity: 1.1 }));
  const aufdruck = (id) =>
    (M[id] ??= (() => {
      const F = FLASCHEN[id],
        n = SCHONEN.klein ? 512 : 1024,
        t = canvasTex(n, n, (g) => {
          g.fillStyle = F.farbe;
          g.fillRect(0, 0, n, n);
        }),
        H = (Y1_ - Y0_) * 100;
      t.wrapS = THREE.RepeatWrapping;
      loader.load(BILD['d-' + F.bild], ({ image: b }) => {
        const g = t.image.getContext('2d');
        g.save();
        /* rechnen in Zentimetern auf der abgewickelten Flasche */
        g.translate(n / 2, n * (1 - (F.mitte - Y0_ * 100) / H));
        g.scale(n / U, n / H);
        if (F.quer) g.rotate(-Math.PI / 2);
        const h = (F.breit * b.height) / b.width;
        g.drawImage(b, -F.breit / 2, -h / 2, F.breit, h);
        g.restore();
        t.needsUpdate = true;
      });
      return std('#fff', { map: t, roughness: 0.36, envMapIntensity: 0.8 });
    })());
  /* Umriss des Körpers, gleichmässig in der Höhe unterteilt, damit der Aufdruck nicht verzerrt */
  const radius = (y) => 0.0345 - 0.0152 * Math.pow(ss(0.135, 0.246, y), 0.92),
    KOERPER = Array.from({ length: 25 }, (_, i) => {
      const y = Y0_ + ((Y1_ - Y0_) * i) / 24;
      return [radius(y), y];
    });
  const drehen = (l, mat) => mesh(new THREE.LatheGeometry(punkte(l), 32, Math.PI), mat);
  return (id) => {
    const g = new THREE.Group();
    g.add(
      drehen(KOERPER, aufdruck(FLASCHEN[id] ? id : 'flasche')),
      drehen(
        [
          [0, 0.003],
          [0.024, 0.003],
          [0.028, 0],
          [0.0325, 0.005],
          [0.0345, 0.016],
          [0.0345, 0.029],
        ],
        stahl(),
      ),
      drehen(
        [
          [0.0193, 0.236],
          [0.0207, 0.237],
          [0.0207, 0.257],
          [0.0195, 0.263],
          [0.016, 0.266],
          [0, 0.266],
        ],
        stahl(),
      ),
    );
    return g;
  };
})();
/* Trinkflasche in der Hand */
function gibInDieHand(teile) {
  const { an, s, m, f } = teile;
  if (!f.hand) return;
  const w = m.J('wrist.L'),
    b = new THREE.Group(),
    q = flascheBauen(f.hand);
  /* die Hand greift knapp unter der Mitte */
  q.position.y = -0.118;
  /* Motiv schaut neben den Fingern nach vorne */
  q.rotation.y = 0.85;
  b.add(q);
  /* steht aufrecht in der geschlossenen Hand, Verschluss auf der Daumenseite */
  const H = HAND[s],
    [hd, hi] = H.vL.map((x) => V3(...x)),
    up = V3().crossVectors(hd, hi).negate().normalize(),
    sk = s === 'k' ? 0.8 : 1,
    p = w
      .clone()
      .addScaledVector(hd, H.l - 0.016 * m.f)
      .addScaledVector(hi, 0.034 * sk + 0.011 * m.f)
      .addScaledVector(up, 0.012);
  an('wrist.L', b, p.x, p.y, p.z);
  b.scale.setScalar(sk);
  b.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3().crossVectors(up, hi).normalize(), up, hi));
  b.userData.fl = 1;
}
