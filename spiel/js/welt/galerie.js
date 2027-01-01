/* Galerie «5bar Underwater Photographie» am Weg nach Immensee, noch im Bau.
   Links ein Kubus aus Glas mit Ausstellung, rechts ein Betonblock, davor Gerüst, Bauzaun und Bautafel.
   x nach rechts der Strasse entlang, z = 4.3 ist die Front zur Strasse */
{
  const MX = 67,
    MZ = 6.6,
    g = new THREE.Group(),
    B = GALERIE_BILDER;
  const betonT = canvasTex(1024, 1024, (c, w, h) => {
    const d = c.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4,
          u = x / w,
          v = y / h,
          k = 168 + (fbm(u * 4, v * 4, 4, 4) - 0.5) * 46 + (noise(u * 128, v * 128, 128) - 0.5) * 12;
        d.data[i] = k;
        d.data[i + 1] = k * 0.995;
        d.data[i + 2] = k * 0.975;
        d.data[i + 3] = 255;
      }
    c.putImageData(d, 0, 0);
    /* Schalungsfugen und Ankerlöcher, das Bild deckt 5 x 5 m */
    c.fillStyle = 'rgba(70,70,66,.5)';
    for (const p of [0, 512]) {
      c.fillRect(p, 0, 3, h);
      c.fillRect(0, p, w, 3);
    }
    c.fillStyle = 'rgba(60,60,56,.75)';
    for (const x of [90, 422, 602, 934])
      for (const y of [128, 384, 640, 896]) {
        c.beginPath();
        c.arc(x, y, 6, 0, 7);
        c.fill();
      }
  });
  betonT.wrapS = betonT.wrapT = THREE.RepeatWrapping;
  betonT.anisotropy = 8;
  const beton = std('#f2efe8', { map: betonT, roughness: 0.9, emissive: '#3a3935', emissiveIntensity: 0.35 }),
    boden = std('#c4c2bb', { map: betonT, roughness: 0.8 }),
    schwarz = std('#15181a', { metalness: 0.5, roughness: 0.45 }),
    wandM = std('#e0c9a2', { emissive: '#e8b878', emissiveIntensity: 0.3, roughness: 0.9 }),
    sockel = std('#8d8a84', { roughness: 0.8 }),
    spot = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe2b5').multiplyScalar(1.8) }),
    scheibe = std('#a9c4c4', {
      transparent: true,
      opacity: 0.16,
      roughness: 0.04,
      metalness: 0.3,
      envMapIntensity: 1.5,
      depthWrite: false,
    }),
    K = (m, x0, x1, y0, y1, z0, z1) => {
      const q = mesh(wuv(box(x1 - x0, y1 - y0, z1 - z0), 0.2), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      if (m === scheibe) q.castShadow = false;
      g.add(q);
      return q;
    },
    tafel = (t, x, y, z, b, h, a = 0, hell = 0.3, mehr = {}) => {
      const q = new THREE.Mesh(
        new THREE.PlaneGeometry(b, h),
        std('#fff', { map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: hell, roughness: 0.6, ...mehr }),
      );
      q.position.set(x, y, z);
      q.rotation.y = a;
      g.add(q);
      return q;
    };
  /* Platz und Decken */
  K(boden, -13.2, 10.6, -0.06, 0.06, -4.6, 7.1);
  K(beton, -10.5, 0.6, 3.35, 3.85, -4.3, 4.3);
  K(beton, -10.5, 0.6, 7.15, 7.75, -4.3, 4.3);
  K(beton, -10.6, 0.6, 7.75, 8.05, 4.05, 4.4);
  K(beton, -10.6, -10.3, 7.75, 8.05, -4.4, 4.4);
  /* Betonblock mit Schriftzug */
  K(beton, 0.5, 10.5, 0, 8.9, -4.5, 4.75);
  K(beton, 0.4, 0.75, 8.9, 9.15, -4.5, 4.75);
  K(beton, 0.4, 10.6, 8.9, 9.15, 4.45, 4.8);
  tafel(B.wand(), 7.1, 4.9, 4.765, 5.6, 5.6, 0, 0, { transparent: true, emissive: '#000', emissiveMap: null });
  /* Rückwand, Innenwände und Stützen */
  K(beton, -10.5, 0.6, 0, 7.2, -4.45, -4.2);
  for (const [y0, y1] of [
    [0.06, 3.35],
    [3.85, 7.15],
  ]) {
    K(wandM, -10.3, 0.5, y0, y1, -4.2, -4.1);
    K(wandM, 0.4, 0.5, y0, y1, -4.1, 3.4);
    K(wandM, -10.3, 0.5, y1 - 0.06, y1, -4.1, 3.6);
  }
  K(wandM, -5.1, -4.9, 3.85, 7.1, -4.1, 1.2);
  K(wandM, -4.2, -4, 0.06, 3.3, -4.1, 0.6);
  for (const x of [-9.9, -5.2, -0.2]) K(beton, x - 0.2, x + 0.2, 0, 3.4, 3.7, 4.1);
  /* Fensterband zum See */
  for (const [x0, x1] of [
    [-9.6, -5.4],
    [-4.8, -0.6],
  ]) {
    K(glas, x0, x1, 4.3, 6.7, -4.48, -4.44);
    for (const x of [x0, (x0 + x1) / 2, x1]) K(schwarz, x - 0.05, x + 0.05, 4.3, 6.7, -4.52, -4.44);
    for (const y of [4.3, 6.7]) K(schwarz, x0, x1, y - 0.05, y + 0.05, -4.52, -4.44);
  }
  /* Ausstellung */
  const A = B.bild(3, 'hecht'),
    S = B.bild(8, 'schwarm'),
    W1 = B.bild(14, ''),
    W2 = B.bild(21, 'schwarm');
  tafel(S, -7.6, 5.4, -4.08, 3.3, 2.2);
  tafel(W1, -2.2, 5.4, -4.08, 3.3, 2.2);
  tafel(A, -5.11, 5.4, -1.4, 3.9, 2.6, -Math.PI / 2);
  tafel(W2, 0.39, 5.4, -0.4, 3, 2, -Math.PI / 2);
  tafel(W2, -7.4, 1.8, -4.08, 2.4, 1.6);
  tafel(A, -1.9, 1.8, -4.08, 2.7, 1.8);
  tafel(S, -4.21, 1.8, -1.6, 2.7, 1.8, -Math.PI / 2);
  tafel(W1, 0.39, 1.8, 0.4, 2.4, 1.6, -Math.PI / 2);
  for (const [x, y, z] of [
    [-2.6, 0.06, 1],
    [-7.4, 0.06, 0.4],
    [-2.4, 3.85, 1.2],
  ])
    K(sockel, x - 0.35, x + 0.35, y, y + 1, z - 0.35, z + 0.35);
  for (const y of [3.27, 7.06])
    for (const z of [-2.4, 1.6])
      for (let x = -9.4; x < 0; x += 1.55) {
        const q = new THREE.Mesh(cylG(0.05, 0.05, 0.05, 10), spot);
        q.position.set(x, y, z);
        g.add(q);
      }
  /* Glas: oben bündig, unten zurückgesetzt, mit Türe */
  const glasfront = (x0, x1, z, y0, y1, teile) => {
      K(scheibe, x0, x1, y0, y1, z - 0.02, z + 0.02);
      for (let i = 0; i <= teile; i++) {
        const x = x0 + ((x1 - x0) * i) / teile;
        K(schwarz, x - 0.045, x + 0.045, y0, y1, z - 0.07, z + 0.07);
      }
      for (const y of [y0 + 0.05, y1 - 0.05]) K(schwarz, x0, x1, y - 0.05, y + 0.05, z - 0.06, z + 0.06);
    },
    glasseite = (x, z0, z1, y0, y1, teile) => {
      K(scheibe, x - 0.02, x + 0.02, y0, y1, z0, z1);
      for (let i = 0; i <= teile; i++) {
        const z = z0 + ((z1 - z0) * i) / teile;
        K(schwarz, x - 0.07, x + 0.07, y0, y1, z - 0.045, z + 0.045);
      }
      for (const y of [y0 + 0.05, y1 - 0.05]) K(schwarz, x - 0.06, x + 0.06, y - 0.05, y + 0.05, z0, z1);
    };
  glasfront(-10.35, 0.45, 4.15, 3.85, 7.15, 5);
  glasseite(-10.35, -4.15, 4.15, 3.85, 7.15, 4);
  glasfront(-9.3, 0.45, 2.9, 0.06, 3.35, 5);
  glasseite(-9.3, -4.15, 2.9, 0.06, 3.35, 3);
  for (const x of [-4.4, -3.4, -2.4]) K(schwarz, x - 0.06, x + 0.06, 0.06, 2.4, 2.8, 3);
  K(schwarz, -4.46, -2.34, 2.34, 2.46, 2.8, 3);
  for (const x of [-3.55, -3.25]) K(schwarz, x - 0.02, x + 0.02, 0.8, 1.6, 3, 3.08);
  /* Plakat am Glas */
  tafel(B.plakat(), -9.05, 5.5, 4.23, 2.34, 3.12, 0, 0.3);
  /* Mauer mit Lichtband */
  K(beton, 4.9, 10.5, 0, 0.78, 6.2, 6.75);
  tafel(B.mauer(), 7.7, 0.5, 6.757, 3.6, 0.45, 0, 0, { transparent: true, emissive: '#000', emissiveMap: null });
  K(spot, 5, 10.4, 0.1, 0.14, 6.75, 6.77);

  /* Gerüst, Treppenturm */
  const G = BAUSTELLE.bau(),
    L = [1.9, 3.7, 5.6, 7.6];
  G.reihe(-11.5, 4.65, 0.9, 4.65, 0, 1, L, 8.9);
  G.reihe(-10.75, 4.65, -10.75, -4.4, -1, 0, L, 8.9);
  G.treppe(0.95, 3.7, 5, L);
  g.add(G.fertig());
  /* Bauzaun mit Banner und Warnlampen */
  g.add(
    BAUSTELLE.zaun([
      [-13.2, -4.4],
      [-13.2, 7],
      [4.4, 7],
      [4.4, 4.9],
    ]),
  );
  const ban = tafel(B.banner(), -7.6, 1.15, 7.05, 2.5, 1.3, 0, 0.12);
  ban.material.side = THREE.DoubleSide;
  for (const [x, z] of [
    [-13.2, 7],
    [-3, 7],
    [4.4, 7],
  ]) {
    K(schwarz, x - 0.06, x + 0.06, 2.05, 2.17, z - 0.06, z + 0.06);
    const q = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshBasicMaterial({ color: '#ff9a1e' }));
    q.position.set(x, 2.25, z);
    g.add(q);
  }
  /* Stapel mit Planken und Säcke neben dem Gerüst */
  for (let i = 0; i < 5; i++) K(std('#a8805a', { roughness: 0.85 }), -2.2, 0.6, 0.12 + i * 0.07, 0.17 + i * 0.07, 6.1, 6.7);
  W(g, MX, Y0 - 0.04, MZ);

  /* Bautafel vorne, schräg zum Weg gedreht */
  const T = new THREE.Group(),
    pf = std('#8a6645', { map: HOLZT, roughness: 0.85 }),
    bt = B.bautafel();
  for (const x of [-1.35, 1.35]) {
    T.add(mesh(box(0.13, 3.5, 0.13), pf, x, 1.75, -0.1));
    T.add(mesh(box(0.1, 0.1, 1.1), pf, x, 0.06, -0.45));
    const s = mesh(box(0.08, 2.2, 0.08), pf, x, 1, -0.5);
    s.rotation.x = 0.42;
    T.add(s);
  }
  T.add(mesh(box(3.3, 2.32, 0.05), std('#c9ccc9', { roughness: 0.6 }), 0, 2.3, 0));
  const bf = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 2.222),
    std('#fff', { map: bt, emissive: '#fff', emissiveMap: bt, emissiveIntensity: 0.22, roughness: 0.55 }),
  );
  bf.position.set(0, 2.3, 0.027);
  T.add(bf);
  T.rotation.y = -0.95;
  W(T, 52.2, Y0 - 0.04, 12.4);
  for (const [x, z] of [
    [50.9, 13.9],
    [53.6, 14.1],
    [57, 14.2],
  ])
    W(BAUSTELLE.kegel(), x, Y0 - 0.04, z);

  block.push([53.6, 71.6, 1.6, 13.75], [71.4, 77.7, 1.6, 13.5], [52.2, 12.4, 1.5]);
}
