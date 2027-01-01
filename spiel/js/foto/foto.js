/* Foto-Knopf: Kamera geht vor die eigene Figur, Bild im Hochformat 9:16 zum Teilen.
   Das Foto entsteht auf dem Gerät und wird nirgends hochgeladen */
const FOTO = (() => {
  const B = SCHONEN.an ? 720 : 1080,
    H = (B * 16) / 9,
    SICHT = 38, // Blickwinkel des Fotos von unten nach oben
    UNTEN = 158, // Platz für Posen und Auslöser
    TAN = Math.tan((SICHT * Math.PI) / 360),
    knopf = $('fotoauf'),
    fenster = $('foto'),
    rahmen = $('forahmen'),
    posen = $('foposen'),
    bild = $('fobild');
  let an = false,
    vorher = '',
    pose = 0,
    dreh = 0,
    hoch = 0.06,
    weit = 4,
    k = 1,
    rect = null,
    blob = null,
    url = '';
  const ort = () => me?.root.parent;
  const masse = () => {
    const w = innerWidth,
      h = innerHeight,
      fh = Math.min(h - 24 - UNTEN, ((w - 24) * 16) / 9),
      fw = (fh * 9) / 16;
    rect = { w: fw, h: fh, x: (w - fw) / 2, y: 12 + (h - 24 - UNTEN - fh) / 2 };
    Object.assign(rahmen.style, { left: rect.x + 'px', top: rect.y + 'px', width: fw + 'px', height: fh + 'px' });
    const c = rahmen.querySelector('canvas'),
      d = Math.min(2, devicePixelRatio || 1);
    c.width = fw * d;
    c.height = fh * d;
    FOTO_RAHMEN.malen(c.getContext('2d'), c.width, c.height);
  };
  const waehle = (i) => {
    pose = i;
    [...posen.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  };
  /* Kamera vor die Figur, rückt bei Wänden und Büschen näher */
  const ziel = V3(0, 0, 0),
    kopf = V3(0, 0, 0),
    frei = (x, y, z, draussen) => {
      if (draussen) return ground(x, z) + 0.25 < y && !verdecktDraussen(x, y, z);
      return raum === 'shop'
        ? Math.abs(x) < RX - 0.35 && z > Z0 + 0.35 && z < Z1 - 0.25
        : Math.abs(x) < SX - 0.25 && z > SZ0 + 0.25 && z < SZ1 - 0.2;
    };
  const stellen = (dt) => {
    const draussen = ort() === world,
      w = me.root.rotation.y + dreh,
      c = Math.cos(hoch);
    me.root.updateMatrixWorld(true);
    me.ortMund(kopf);
    const nah = 1 - ss(1.1, 3, weit * k);
    if (swim) ziel.copy(pos).lerp(kopf, 0.35 + 0.65 * nah);
    else ziel.set(pos.x + (kopf.x - pos.x) * nah, pos.y + me.hoehe * (0.44 + 0.4 * nah), pos.z + (kopf.z - pos.z) * nah);
    const rx = Math.sin(w) * c,
      ry = Math.sin(hoch),
      rz = Math.cos(w) * c;
    let n = 1;
    for (let i = 2; i <= 16; i++) {
      const d = (weit * i) / 16;
      if (!frei(ziel.x + rx * d, ziel.y + ry * d, ziel.z + rz * d, draussen)) {
        n = Math.max(0.2, (i - 1) / 16);
        break;
      }
    }
    k = dt ? k + (n - k) * (1 - Math.exp(-dt * 10)) : n;
    const d = weit * k;
    let y = ziel.y + ry * d;
    if (draussen) {
      y = Math.max(y, ground(ziel.x + rx * d, ziel.z + rz * d) + 0.25);
      /* nie genau auf der Wasserlinie */
      if (swim) y = pos.y < -0.95 ? Math.min(y, -0.3) : Math.max(y, 0.3);
    }
    cam.position.set(ziel.x + rx * d, y, ziel.z + rz * d);
    cam.lookAt(ziel);
    if (draussen) licht();
    else if (raum === 'shop') mia.root.visible = Math.hypot(cam.position.x - mia.x, cam.position.z - mia.z) > 0.9;
  };
  const weg = () => {
    if (url) URL.revokeObjectURL(url);
    url = '';
    blob = null;
    bild.removeAttribute('src');
    fenster.classList.remove('fertig');
  };
  const auf = () => {
    if (an || (mode !== 'walk' && mode !== 'laden') || ort() === bad) return;
    an = true;
    vorher = mode;
    mode = 'list';
    joy.id = null;
    joy.x = joy.y = 0;
    vel = 0;
    hoch = 0.06;
    k = 1;
    /* schwimmend von schräg vorne, damit man die ganze Figur sieht */
    dreh = swim ? 0.75 : 0.18;
    weit = swim ? 5 : me.hoehe * 2.15;
    posen.innerHTML = '';
    FOTO_POSEN.namen().forEach((n, i) => {
      const b = document.createElement('button');
      b.textContent = n;
      b.onclick = () => waehle(i);
      posen.append(b);
    });
    waehle(0);
    weg();
    fenster.hidden = false;
    document.body.classList.add('foto');
    masse();
    FOTO_RAHMEN.bereit().then(() => an && masse());
    FOTO_POSEN.laden().catch(() => {});
    $('foklick').focus({ preventScroll: true });
  };
  const zu = () => {
    if (!an) return;
    an = false;
    weg();
    fenster.hidden = true;
    document.body.classList.remove('foto');
    FOTO_POSEN.fertig();
    camY = null;
    mode = vorher;
    size();
  };
  const klick = () => {
    if (!an || blob) return;
    const c = document.createElement('canvas'),
      g = c.getContext('2d');
    c.width = B;
    c.height = H;
    stellen(0);
    R.setPixelRatio(1);
    R.setSize(B, H, false);
    cam.clearViewOffset();
    cam.aspect = B / H;
    cam.fov = SICHT;
    cam.updateProjectionMatrix();
    R.render(ort(), cam);
    g.drawImage(R.domElement, 0, 0, B, H);
    size();
    einstellen();
    R.render(ort(), cam);
    FOTO_RAHMEN.malen(g, B, H);
    fenster.classList.add('blitz');
    setTimeout(() => fenster.classList.remove('blitz'), 260);
    c.toBlob(
      (b) => {
        c.width = c.height = 0;
        if (!b || !an) return;
        blob = b;
        url = URL.createObjectURL(b);
        bild.src = url;
        const f = datei();
        $('foteilen').hidden = !navigator.canShare?.({ files: [f] });
        fenster.classList.add('fertig');
      },
      'image/jpeg',
      0.92,
    );
  };
  /* Bildschirm zeigt im Rahmen genau den Ausschnitt des Fotos */
  const einstellen = () => {
    const w = innerWidth,
      h = innerHeight;
    cam.aspect = w / h;
    cam.fov = (Math.atan((TAN * h) / rect.h) * 360) / Math.PI;
    cam.setViewOffset(w, h, 0, h / 2 - (rect.y + rect.h / 2), w, h);
    cam.updateProjectionMatrix();
  };
  const datei = () => new File([blob], '5bar-dive-world.jpg', { type: 'image/jpeg' });
  knopf.onclick = auf;
  $('fozu').onclick = zu;
  $('foklick').onclick = klick;
  $('foneu').onclick = weg;
  $('foteilen').onclick = () =>
    navigator.share({ files: [datei()], text: 'Ich war in der 5bar Dive World: https://diveworld.5bar.ch' }).catch(() => {});
  $('fospeichern').onclick = () => {
    const a = document.createElement('a');
    a.href = url;
    a.download = '5bar-dive-world.jpg';
    document.body.append(a);
    a.click();
    a.remove();
  };
  addEventListener('resize', () => an && masse());
  addEventListener('keydown', (e) => {
    if (!an) return;
    if (e.key === 'Escape') blob ? weg() : zu();
  });
  /* mit einem Finger drehen, mit zwei Fingern oder Mausrad näher und weiter */
  const finger = new Map(),
    flaeche = $('foflaeche'),
    zoom = (f) => (weit = Math.max(1, Math.min(swim ? 7 : 5.5, weit * f)));
  flaeche.onpointerdown = (e) => {
    flaeche.setPointerCapture(e.pointerId);
    finger.set(e.pointerId, [e.clientX, e.clientY]);
  };
  flaeche.onpointermove = (e) => {
    const a = finger.get(e.pointerId);
    if (!a) return;
    const b = [e.clientX, e.clientY];
    if (finger.size === 1) {
      dreh -= (b[0] - a[0]) * 0.008;
      hoch = Math.max(-0.45, Math.min(1.1, hoch + (b[1] - a[1]) * 0.006));
    } else {
      const c = [...finger].find(([i]) => i !== e.pointerId)[1],
        d = (p) => Math.hypot(p[0] - c[0], p[1] - c[1]) || 1;
      zoom(d(a) / d(b));
    }
    finger.set(e.pointerId, b);
  };
  flaeche.onpointerup = flaeche.onpointercancel = (e) => finger.delete(e.pointerId);
  flaeche.addEventListener('wheel', (e) => zoom(Math.exp(e.deltaY * 0.001)), { passive: true });
  return {
    /* in jedem Bild direkt vor dem Zeichnen */
    tick: (dt) => {
      const da = !an && (mode === 'walk' || mode === 'laden') && ort() !== bad;
      if (knopf.hidden === da) knopf.hidden = !da;
      if (!an) return;
      FOTO_POSEN.halten(pose);
      stellen(dt);
      einstellen();
    },
  };
})();
