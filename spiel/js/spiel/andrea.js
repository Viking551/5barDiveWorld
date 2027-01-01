/* Andrea am Parkplatz: Knopf «Mit Andrea reden» oder Figur antippen, jedes Mal ein anderer Spruch */
const ANDREA = (() => {
  const wo = npc.root.position,
    weit = () => (mode === 'walk' && !swim && !BUDDY.an ? Math.hypot(pos.x - wo.x, pos.z - wo.z) : 99);
  let da = false,
    n = 0,
    text = ['Hoi! Ich bin Andrea.'];
  const nah = () => weit() < 4.2;
  const knopf = '<div><button data-andrea="1">Mit Andrea reden</button></div>';
  const schreib = () => {
    const e = $('talk');
    e.textContent = text[0];
    e.dataset.wer = 'Andrea';
    e.dataset.gross = '';
    if (text[1]) {
      const s = document.createElement('small');
      s.textContent = `(${text[1]})`;
      e.append(s);
    }
  };
  const red = () => {
    text = ANDREA_SPRUECHE[n++ % ANDREA_SPRUECHE.length];
    schreib();
  };
  /* jedes Bild, solange sonst niemand redet */
  const tick = () => {
    const d = weit(),
      n = d < 4.2,
      e = $('talk');
    if (n && (!da || e.dataset.wer !== 'Andrea')) schreib();
    da = n;
    if (n) blase(npc.root, 2.0);
    else e.className = 'off';
    if (d < 8) npc.root.rotation.y += wrap(Math.atan2(pos.x - wo.x, pos.z - wo.z) - npc.root.rotation.y) * 0.06;
  };
  /* Figur direkt antippen */
  let ab = null;
  cv.addEventListener('pointerdown', (e) => (ab = { x: e.clientX, y: e.clientY, t: performance.now() }));
  cv.addEventListener('pointerup', (e) => {
    if (!ab || performance.now() - ab.t > 350 || Math.hypot(e.clientX - ab.x, e.clientY - ab.y) > 12 || !nah()) return;
    const P = (y) => V3(wo.x, wo.y + y, wo.z).project(cam),
      oben = P(1.75),
      unten = P(0);
    if (oben.z > 1) return;
    const yo = ((1 - oben.y) / 2) * innerHeight,
      yu = ((1 - unten.y) / 2) * innerHeight,
      x = ((oben.x + 1) / 2) * innerWidth;
    if (e.clientY > yo - 10 && e.clientY < yu + 10 && Math.abs(e.clientX - x) < (yu - yo) * 0.2 + 12) red();
  });
  return { nah, knopf, red, tick };
})();
