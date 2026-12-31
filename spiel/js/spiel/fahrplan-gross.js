/* Fahrplan des 5bar Zugersee Shuttles gross ansehen: Knopf in der Nähe oder Schild antippen */
const FAHRPLAN = (() => {
  const { x, z, halte } = world.fahrplan,
    knopf = $('fpauf'),
    fenster = $('fahrplan');
  const nah = (r) => mode === 'walk' && !swim && Math.hypot(pos.x - x, pos.z - z) < r;
  $('fpliste').innerHTML = halte.map((h) => `<li><span>${h}</span><i>– –</i></li>`).join('');
  const auf = () => {
    if (mode !== 'walk') return;
    von = mode;
    mode = 'list';
    joy.id = null;
    joy.x = joy.y = 0;
    vel = 0;
    fenster.hidden = false;
    $('fpliste').scrollTop = 0;
    $('fpzu').focus({ preventScroll: true });
  };
  const zu = () => {
    if (fenster.hidden) return;
    fenster.hidden = true;
    mode = von;
  };
  knopf.onclick = auf;
  $('fpzu').onclick = zu;
  fenster.onclick = (e) => {
    if (e.target === fenster) zu();
  };
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') zu();
  });
  /* Schild direkt antippen */
  let ab = null;
  cv.addEventListener('pointerdown', (e) => (ab = { x: e.clientX, y: e.clientY, t: performance.now() }));
  cv.addEventListener('pointerup', (e) => {
    if (!ab || performance.now() - ab.t > 350 || Math.hypot(e.clientX - ab.x, e.clientY - ab.y) > 12 || !nah(9)) return;
    const ecke = (dx, y) => {
        const p = V3(x + dx, Y0 + y, z + 0.06).project(cam);
        return p.z < 1 ? [((p.x + 1) / 2) * innerWidth, ((1 - p.y) / 2) * innerHeight] : null;
      },
      a = ecke(-0.34, 2.95),
      b = ecke(0.34, 1.05);
    if (!a || !b) return;
    const drin = (v, m, n) => v > Math.min(m, n) - 10 && v < Math.max(m, n) + 10;
    if (drin(e.clientX, a[0], b[0]) && drin(e.clientY, a[1], b[1])) auf();
  });
  return { tick: () => (knopf.hidden = !nah(4)) };
})();
