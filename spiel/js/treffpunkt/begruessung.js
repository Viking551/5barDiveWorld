/* Frage beim Start: zusammen oder alleine */
import { FISCHE } from './saetze.js';
import { Z } from './zustand.js';
import { verbinden } from './verbindung.js';
import { knopf } from './liste.js';

const wuerfeln = () => {
  Z.name = [Math.floor(Math.random() * FISCHE.length), 1 + Math.floor(Math.random() * 99)];
  $('mpn').textContent = `${FISCHE[Z.name[0]]} ${Z.name[1]}`;
};
let vorher = 'walk';
export const fragen = () => {
  if (mode !== 'walk' && mode !== 'laden') return;
  vorher = mode;
  mode = 'list';
  joy.x = joy.y = 0;
  wuerfeln();
  $('mpd').hidden = false;
  $('mpj').focus();
};
const zu = () => {
  $('mpd').hidden = true;
  mode = vorher;
  knopf();
};
$('mpw').onclick = wuerfeln;
$('mpa').onclick = zu;
$('mpj').onclick = () => {
  Z.gewollt = true;
  Z.versuch = 0;
  zu();
  verbinden();
};
/* gibt es einen Server? */
const bereit = fetch('raum/da', { signal: AbortSignal.timeout(4000) })
  .then((r) => (r.ok ? r.json() : null))
  .then((r) => (Z.kannMit = !!r?.ok))
  .catch(() => false);
document.querySelector('.pick').addEventListener('click', async (e) => {
  if (!e.target.dataset.s || !(await bereit)) return;
  knopf();
  fragen();
});
