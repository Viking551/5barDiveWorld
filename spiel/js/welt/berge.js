/* Panorama nach Foto vom Baumgarten aus: links Rossberg mit Walchwil, in der Mitte die Schneeberge hinter Arth,
   rechts die Rigi. Gemalt mit werkzeug/panorama-malen.py, das Bild liegt in bilder/panorama.webp */
const far = new THREE.Group();
world.add(far);
{
  const R_ = 425,
    GRAD = Math.PI / 180,
    /* Ausschnitt des Bildes: Blickrichtung (0 = über den See, + = Süden) und Höhe in Grad */
    [A0, A1, H0, H1] = [-140, 140, -0.8, 19],
    N = 112,
    P = [],
    U = [],
    I = [];
  for (let i = 0; i <= N; i++) {
    const a = (A0 + ((A1 - A0) * i) / N) * GRAD;
    for (let j = 0; j <= 8; j++) {
      P.push(Math.sin(a) * R_, Math.tan((H0 + ((H1 - H0) * j) / 8) * GRAD) * R_, -Math.cos(a) * R_);
      U.push(i / N, j / 8);
      if (i < N && j < 8) {
        const q = i * 9 + j;
        I.push(q, q + 9, q + 1, q + 9, q + 10, q + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  const t = sr(loader.load('bilder/panorama.webp'));
  t.anisotropy = 8;
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false, depthWrite: false, side: THREE.DoubleSide }),
  );
  m.renderOrder = -5;
  m.frustumCulled = false;
  far.add(m);
  /* Wiese im Norden hinter dem Spielplatz, damit die Welt dort nicht aufhört */
  W(mesh(box(420, 5, 300), std('#4c5a2c', { roughness: 1 })), -289, 3.3 - 2.56, 152.5).castShadow = false;
}
