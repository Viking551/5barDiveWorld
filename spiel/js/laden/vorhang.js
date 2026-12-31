/* Laden: Vorhang an der Rückwand, dahinter die verschlossene Tür zu TecDiving */
const VORHANG = (() => {
  const { rod } = LADEN,
    Z = Z0 + 0.35,
    g = new THREE.Group();
  inn.add(g);
  rod(2.3, 'x', 0, 2.36, Z, 0.02);

  /* Acht Falten, je vier gehen nach links und rechts */
  const falten = [...Array(8)].map((_, i) => {
    const m = mesh(cylG(0.12, 0.13, 2.3, 14), std(i % 2 ? '#6d2f2a' : '#7c3a33', { roughness: 0.85 }), 0, 1.16, Z);
    m.castShadow = m.receiveShadow = true;
    m.userData = { zu: -0.84 + i * 0.24, auf: i < 4 ? -1.07 + i * 0.1 : 0.77 + (i - 4) * 0.1 };
    m.position.x = m.userData.zu;
    g.add(m);
    return m;
  });

  /* Tür aus Eisen */
  const tuer = new THREE.Group();
  tuer.position.z = Z0;
  g.add(tuer);
  const eisen = std('#43484b', { roughness: 0.42, metalness: 0.75 }),
    dunkel = std('#24282a', { roughness: 0.5, metalness: 0.7 }),
    rost = std('#5b4a3e', { roughness: 0.7, metalness: 0.5 });
  const T = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    tuer.add(m);
    return m;
  };
  T(box(1.46, 2.3, 0.05), dunkel, 0, 1.15, 0.02);
  const blatt = canvasTex(1024, 1746, (c, w, h) => {
    const q = c.createLinearGradient(0, 0, w, h);
    q.addColorStop(0, '#6a7276');
    q.addColorStop(0.5, '#50575b');
    q.addColorStop(1, '#3e4447');
    c.fillStyle = q;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = `rgba(${hash(i, 9) > 0.6 ? '120,84,56' : '20,24,26'},${0.03 + hash(i, 4) * 0.1})`;
      c.fillRect(hash(i, 1) * w, hash(i, 2) * h, 2 + hash(i, 3) * 60, 1 + hash(i, 5) * 5);
    }
    c.strokeStyle = 'rgba(0,0,0,.45)';
    c.lineWidth = 8;
    c.strokeRect(46, 46, w - 92, h - 92);
    for (let y = 80; y < h - 60; y += 132)
      for (const x of [23, w - 23]) {
        c.fillStyle = '#23282a';
        c.beginPath();
        c.arc(x, y, 12, 0, 7);
        c.fill();
        c.fillStyle = '#8d979b';
        c.beginPath();
        c.arc(x - 3, y - 3, 6, 0, 7);
        c.fill();
      }
    c.fillStyle = '#f2c230';
    c.textAlign = 'center';
    c.font = '700 218px "Barlow Condensed","Arial Narrow",Arial';
    c.fillText('TecDiving', w / 2, 262, w * 0.84);
  });
  T(new THREE.PlaneGeometry(1.3, 2.2), std('#fff', { map: blatt, roughness: 0.55, metalness: 0.25 }), 0, 1.12, 0.05);
  for (const y of [0.35, 1.12, 1.9]) T(cylG(0.028, 0.028, 0.2, 12), dunkel, -0.66, y, 0.07);

  /* Vorhängeschloss: Körper, Bügel, Schlüsselloch */
  const buegel = new THREE.TorusGeometry(0.036, 0.0095, 8, 18, Math.PI),
    schaft = cylG(0.0095, 0.0095, 0.05, 8);
  const schloss = (x, y, k = 1, mat = eisen, dreh = 0, z = 0.105) => {
    const s = new THREE.Group();
    const t = (geo, m, X, Y, Zz) => {
      const o = new THREE.Mesh(geo, m);
      o.position.set(X, Y, Zz);
      o.castShadow = true;
      s.add(o);
      return o;
    };
    t(box(0.115, 0.095, 0.042), mat, 0, -0.1, 0);
    t(box(0.121, 0.014, 0.047), dunkel, 0, -0.06, 0);
    t(box(0.121, 0.014, 0.047), dunkel, 0, -0.14, 0);
    t(buegel, eisen, 0, -0.012, 0);
    for (const e of [-1, 1]) t(schaft, eisen, e * 0.036, -0.036, 0);
    t(cylG(0.011, 0.011, 0.004, 12), dunkel, 0, -0.094, 0.022).rotation.x = Math.PI / 2;
    t(box(0.007, 0.024, 0.004), dunkel, 0, -0.108, 0.022);
    s.position.set(x, y, z);
    s.rotation.z = dreh;
    s.scale.setScalar(k);
    tuer.add(s);
  };
  /* Eiserne Riegel quer über die Tür, an beiden Enden ein Schloss */
  for (const [y, k] of [
    [1.68, 1.15],
    [0.86, 1.25],
    [0.3, 1.15],
  ]) {
    T(box(1.4, 0.075, 0.022), rost, 0, y, 0.075);
    for (const e of [-1, 1]) {
      T(box(0.1, 0.13, 0.03), dunkel, e * 0.56, y, 0.08);
      schloss(e * 0.56, y - 0.015, k, e > 0 ? eisen : rost, e * 0.05, 0.115);
    }
  }
  /* Überwürfe an der Schlossseite */
  for (const [y, m] of [
    [1.34, eisen],
    [1.13, rost],
    [0.58, eisen],
  ]) {
    T(box(0.24, 0.05, 0.016), dunkel, 0.54, y, 0.065);
    schloss(0.5, y - 0.005, 1, m, -0.04, 0.095);
  }

  /* Zwei Ketten über Kreuz, in der Mitte das grösste Schloss */
  {
    const glied = new THREE.TorusGeometry(0.023, 0.007, 6, 12),
      N = 34,
      I = new THREE.InstancedMesh(glied, eisen, N * 2),
      o = new THREE.Object3D();
    for (const s of [0, 1])
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1),
          e = s ? -1 : 1;
        o.position.set(e * (-0.62 + 1.24 * u), 0.42 + 1.12 * u - Math.sin(u * Math.PI) * 0.05, 0.1 + s * 0.012);
        o.rotation.set(0, 0, 0);
        o.rotation.z = e * Math.atan2(1.12, 1.24);
        o.rotateX(i % 2 ? 1.1 : -0.35);
        o.scale.set(1.35, 0.85, 1);
        o.updateMatrix();
        I.setMatrixAt(s * N + i, o.matrix);
      }
    I.castShadow = true;
    tuer.add(I);
    schloss(0, 0.8, 1.7, eisen, 0, 0.14);
  }

  /* Schild am Draht */
  {
    const m = canvasTex(1024, 460, (c, w, h) => {
      c.fillStyle = '#f4efe2';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#1b1f21';
      c.lineWidth = 16;
      c.strokeRect(22, 22, w - 44, h - 44);
      c.fillStyle = '#1b1f21';
      c.textAlign = 'center';
      c.font = '700 158px "Barlow Condensed","Arial Narrow",Arial';
      c.fillText('Bald kommt', w / 2, 200);
      c.fillText('ein Add-on', w / 2, 366);
    });
    const s = new THREE.Group();
    s.position.set(0, 1.66, 0.17);
    s.rotation.z = -0.035;
    const b = new THREE.Mesh(box(0.72, 0.323, 0.014), [
      eisen,
      eisen,
      eisen,
      eisen,
      std('#fff', { map: m, roughness: 0.7 }),
      eisen,
    ]);
    b.position.y = -0.33;
    b.castShadow = true;
    s.add(b);
    for (const e of [-1, 1]) {
      const d = new THREE.Mesh(cylG(0.004, 0.004, 0.345, 6), dunkel);
      d.position.set(e * 0.15, -0.085, 0);
      d.rotation.z = e * 1.05;
      s.add(d);
    }
    tuer.add(s);
  }

  /* Knopf und Bewegung */
  let offen = false,
    k = 0;
  tuer.visible = false;
  const nah = () => raum !== 'studio' && Math.abs(pos.x) < 1.25 && pos.z < -5;
  const knopf = () => `<div><button data-vorhang="1">${offen ? 'Vorhang zuziehen' : 'Vorhang wegziehen'}</button></div>`;
  function ziehen() {
    offen = !offen;
    karte = null;
  }
  function tick(dt) {
    const ziel = offen ? 1 : 0;
    if (k === ziel) return;
    k = offen ? Math.min(1, k + dt / 1.3) : Math.max(0, k - dt / 1.3);
    const q = ss(0, 1, k);
    falten.forEach((m, i) => {
      const { zu, auf } = m.userData;
      m.position.x = zu + (auf - zu) * q;
      m.scale.x = 1 - 0.45 * q;
      m.rotation.z = Math.sin(k * Math.PI) * (i < 4 ? 0.05 : -0.05);
    });
    tuer.visible = k > 0;
  }
  return { nah, knopf, ziehen, tick, offen: () => offen };
})();
