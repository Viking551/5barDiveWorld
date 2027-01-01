/* Aussehen: eigene Figur beschreiben, fremde Figuren prüfen und anziehen */

const frei = []; // Figuren zum Wiederverwenden
export const meinAussehen = () => ({ sex: save.sex, skin: save.skin, bart: save.bart, ...lookNow(), fit: { ...(GAR.kleid || fitNow()) } });
/* nur zeichnen, was es im Spiel wirklich gibt */
const geprueft = (c) => ({
  sex: ['m', 'f', 'k'].includes(c.sex) ? c.sex : 'm',
  skin: SKINT[c.skin] ? c.skin : 0,
  hair: HAIR[c.hair] ? c.hair : 1,
  style: STYLES.some((s) => s[0] === c.style) ? c.style : 'kurz',
  bart: c.sex === 'm' && c.bart,
  fit: Object.fromEntries(Object.entries(c.fit || {}).filter(([k, id]) => byId[id]?.slot === k || (k === 'bad' && id === 'ja'))),
});
export const kleiden = (p) => {
  const c = geprueft(p.c);
  const alt = p.f || frei.pop();
  /* eine neue Figur ist schon fertig angezogen */
  p.f = alt || makeFigure({ greift: false, ...c });
  if (!p.f.root.parent) p.f.root.visible = false;
  Object.assign(p.f.cfg, c, { geste: null });
  if (alt) alt.build();
  p.alt = false;
};
export const ausziehen = (p) => {
  if (!p.f) return;
  p.f.root.parent?.remove(p.f.root);
  frei.push(p.f);
  p.f = null;
};
