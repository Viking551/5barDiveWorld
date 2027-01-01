/* Logbuch gross ansehen: Knopf beim Terminal oder Bildschirm direkt antippen, dann durch alle Tauchgänge scrollen */
const LOGBUCH = (() => {
  const { x, z, schirm, zeige, zeile } = world.logbuch,
    { profil, zahl } = LOGBUCH_ZEICHNEN,
    D = LOGBUCH_DATEN,
    knopf = $('lgauf'),
    fenster = $('logbuch'),
    liste = $('lgliste'),
    wahl = $('lgwahl'),
    neu = D.map((d, i) => i).reverse(),
    nah = (r) => mode === 'walk' && !swim && Math.hypot(pos.x - x, pos.z - z) < r;
  const wert = (a, b, c = '') => `<div><dt>${a}</dt><dd>${b}${c && `<small>${c}</small>`}</dd></div>`;
  const karte = (i) => {
    const d = D[i];
    return `<article id="lg${i}"><header><h3>Tauchgang ${d.nr}</h3><p>${d.datum}, ${d.zeit} Uhr</p></header>
<canvas data-i="${i}" role="img" aria-label="Tauchprofil: ${zahl(d.tiefe, 1)} Meter tief, ${d.dauer} Minuten"></canvas>
<dl class="haupt">${wert('Tiefe', zahl(d.tiefe, 1) + ' m', `Ø ${zahl(d.mittel, 2)} m`)}${wert('Dauer', d.dauer + ' min')}${wert('Wasser', zahl(d.temp, 1) + ' °C')}${wert('Luftverbrauch', zahl(d.verbrauch, 2) + ' l/min')}</dl>
<dl class="mehr">${wert('Flaschen', '2 x 12 Liter, Stahl')}${wert('Gas', 'Luft')}${wert('Druck', `${d.von} auf ${d.bis} bar`, `${d.von - d.bis} bar gebraucht`)}${wert('Dekompression', 'Ja')}${wert('Modell', 'Bühlmann 16', 'GF ' + d.gf)}${wert('CNS', `0.0 bis ${d.cns} %`, 'OTU ' + zahl(d.otu, 1))}${wert('Tauchcomputer', 'Suunto EON Steel')}${wert('Höhe über NN', '0 bis 300 m', d.mbar + ' mbar')}${d.pause ? wert('Oberflächenpause', d.pause + ' h') : ''}</dl></article>`;
  };
  const malen = () => {
    const k = Math.min(3, devicePixelRatio || 1);
    for (const c of liste.querySelectorAll('canvas')) {
      const b = c.clientWidth,
        h = c.clientHeight;
      c.width = b * k;
      c.height = h * k;
      const g = c.getContext('2d');
      g.scale(k, k);
      profil(g, 0, 0, b, h, D[c.dataset.i], b < 500 ? 13 : 16);
    }
  };
  const markiere = (i) => {
    for (const b of wahl.children) {
      const an = +b.dataset.i === i;
      if (an === b.classList.contains('on')) continue;
      b.classList.toggle('on', an);
      if (!an) continue;
      const r = b.getBoundingClientRect(),
        w = wahl.getBoundingClientRect();
      wahl.scrollBy(r.left - w.left - (w.width - r.width) / 2, r.top - w.top - (w.height - r.height) / 2);
    }
  };
  const hin = (i, sanft) => {
    const a = $('lg' + i);
    liste.scrollTo({ top: a.offsetTop - liste.offsetTop, behavior: sanft ? 'smooth' : 'auto' });
    markiere(i);
  };
  const auf = (i) => {
    if (mode !== 'walk') return;
    mode = 'list';
    joy.id = null;
    joy.x = joy.y = 0;
    vel = 0;
    if (!liste.firstChild) {
      wahl.innerHTML = neu
        .map((n) => `<button data-i="${n}"><b>${D[n].datum}</b><span>${zahl(D[n].tiefe, 1)} m</span></button>`)
        .join('');
      liste.innerHTML = neu.map(karte).join('');
    }
    fenster.hidden = false;
    malen();
    hin(i);
    $('lgzu').focus({ preventScroll: true });
  };
  const zu = () => {
    if (fenster.hidden) return;
    fenster.hidden = true;
    mode = 'walk';
  };
  knopf.onclick = () => auf(world.logbuch.nr);
  $('lgzu').onclick = zu;
  fenster.onclick = (e) => {
    if (e.target === fenster) zu();
  };
  wahl.onclick = (e) => {
    const b = e.target.closest('button');
    if (b) hin(+b.dataset.i, true);
  };
  liste.addEventListener(
    'scroll',
    () => {
      const o = liste.scrollTop + liste.offsetTop + liste.clientHeight * 0.35;
      let n = neu[0];
      for (const i of neu) if ($('lg' + i).offsetTop <= o) n = i;
      markiere(n);
    },
    { passive: true },
  );
  addEventListener('resize', () => {
    if (!fenster.hidden) malen();
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') zu();
  });
  /* Bildschirm direkt antippen: Liste wählt den Tauchgang, das Profil öffnet sich gross */
  const strahl = new THREE.Raycaster(),
    maus = new THREE.Vector2();
  let ab = null,
    zeit = 0;
  cv.addEventListener('pointerdown', (e) => (ab = { x: e.clientX, y: e.clientY, t: performance.now() }));
  cv.addEventListener('pointerup', (e) => {
    if (!ab || performance.now() - ab.t > 350 || Math.hypot(e.clientX - ab.x, e.clientY - ab.y) > 12 || !nah(9)) return;
    maus.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    strahl.setFromCamera(maus, cam);
    const o = strahl.intersectObject(schirm)[0];
    if (!o) return;
    const n = zeile(o.uv.x, 1 - o.uv.y);
    if (n < 0) return auf(world.logbuch.nr);
    zeit = -8;
    zeige(n);
  });
  return {
    tick: (dt) => {
      const da = nah(2.6);
      knopf.hidden = !da;
      if (da) $('tafel').hidden = true;
      /* in der Nähe blättert der Bildschirm von selbst weiter */
      if (nah(12) && (zeit += dt) > 7) {
        zeit = 0;
        zeige(world.logbuch.nr - 1);
      }
    },
  };
})();
