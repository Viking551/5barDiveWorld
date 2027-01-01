/* Plakatwand: Link zur Seite des Partners, Plakat gross ansehen.
   Direkt auf der Wand antippen: unten beim Link öffnet die Seite, sonst wird das Plakat gross */
const PLAKAT = (() => {
  const { x, z } = world.plakatwand,
    p = PLAKATE[0],
    fenster = $('plakat'),
    nah = (r) => mode === 'walk' && !swim && pos.z < z + 0.3 && Math.hypot(pos.x - x, pos.z - z) < r;
  for (const a of [$('pllink'), ...fenster.querySelectorAll('a')]) a.href = p.url;
  for (const a of [$('pllink'), fenster.querySelector('.seite')]) a.textContent = new URL(p.url).host;
  const auf = () => {
      if (mode !== 'walk') return;
      const b = fenster.querySelector('img');
      b.src = p.bild;
      b.alt = `Plakat ${p.name}, öffnet ${new URL(p.url).host}`;
      mode = 'list';
      joy.id = null;
      joy.x = joy.y = 0;
      vel = 0;
      fenster.hidden = false;
      $('plzu').focus({ preventScroll: true });
    },
    zu = () => {
      if (fenster.hidden) return;
      fenster.hidden = true;
      mode = 'walk';
    };
  $('plauf').onclick = auf;
  $('plzu').onclick = zu;
  fenster.onclick = (e) => {
    if (e.target === fenster) zu();
  };
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') zu();
  });
  /* Ort auf dem Plakat unter dem Finger: [0 bis 1 von links, 0 bis 1 von oben] */
  const strahl = new THREE.Raycaster(),
    maus = new THREE.Vector2(),
    flaeche = new THREE.Plane(V3(0, 0, -1), z - 0.022);
  let ab = null;
  cv.addEventListener('pointerdown', (e) => (ab = { x: e.clientX, y: e.clientY, t: performance.now() }));
  cv.addEventListener('pointerup', (e) => {
    if (!ab || performance.now() - ab.t > 350 || Math.hypot(e.clientX - ab.x, e.clientY - ab.y) > 12 || !nah(14)) return;
    maus.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    strahl.setFromCamera(maus, cam);
    const o = strahl.ray.intersectPlane(flaeche, V3(0, 0, 0));
    if (!o) return;
    /* die Wand ist um 180 Grad gedreht */
    const u = (x - o.x - p.x) / p.b + 0.5,
      v = 0.5 - (o.y - (Y0 - 0.03) - p.y) / p.h;
    if (u < 0 || u > 1 || v < 0 || v > 1.02) return;
    if (v > 0.78) {
      STATISTIK.sag('dw_partner', { partner: new URL(p.url).hostname });
      window.open(p.url, '_blank', 'noopener');
    } else auf();
  });
  return { tick: () => ($('plauf').hidden = $('pllink').hidden = !nah(4)) };
})();
