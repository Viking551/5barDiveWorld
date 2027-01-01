/* Frage beim Start: zusammen oder alleine */
import { FISCHE } from './saetze.js';
import { Z } from './zustand.js';
import { verbinden, verlassen } from './verbindung.js';
import { knopf } from './liste.js';
import { hinweis } from './hinweis.js';

const HINWEIS = 'Frei wählbar, am besten nicht dein echter Name.',
  GRUND = {
    form: 'Bitte 2 bis 16 Zeichen, nur Buchstaben und Zahlen.',
    vergeben: 'Diesen Namen gibt es hier schon. Nimm bitte einen anderen.',
    ton: 'Dieser Name geht hier nicht. Nimm bitte einen anderen.',
    pause: 'Eigene Namen gehen gerade nicht. Würfle bitte einen.',
  },
  feld = $('mpn'),
  ort = 'spielname';
const meldung = (text, schlecht) => {
  $('mpf').textContent = text;
  $('mpf').toggleAttribute('data-nein', !!schlecht);
};
const wuerfeln = () => {
  feld.value = `${FISCHE[Math.floor(Math.random() * FISCHE.length)]} ${1 + Math.floor(Math.random() * 99)}`;
  meldung(HINWEIS);
};
let vorher = 'walk';
export const fragen = () => {
  if (mode !== 'walk' && mode !== 'laden') return;
  vorher = mode;
  mode = 'list';
  joy.x = joy.y = 0;
  wuerfeln();
  try {
    feld.value = localStorage.getItem(ort) || feld.value;
  } catch (e) {}
  $('mpj').disabled = false;
  $('mpd').hidden = false;
};
const zu = () => {
  if ($('mpd').hidden) return;
  $('mpd').hidden = true;
  feld.blur();
  mode = vorher;
  knopf();
};
/* der Server hat den Namen angenommen, oder es klappt gerade nicht */
export const drin = () => {
  if (!$('mpd').hidden) STATISTIK.sag('dw_mitspielen');
  zu();
};
export const nameNein = (grund) => {
  verlassen();
  /* nach einem Unterbruch kann das Fenster schon zu sein */
  if ($('mpd').hidden) fragen();
  $('mpj').disabled = false;
  meldung(GRUND[grund] || GRUND.ton, true);
  if (grund !== 'pause') feld.select();
};
const los = () => {
  const n = feld.value.replace(/\s+/g, ' ').trim();
  if (n.length < 2) return meldung(GRUND.form, true);
  Z.name = n;
  try {
    localStorage.setItem(ort, n);
  } catch (e) {}
  $('mpj').disabled = true;
  meldung('Einen Moment …');
  Z.gewollt = true;
  Z.versuch = 0;
  verbinden();
};
$('mpw').onclick = wuerfeln;
$('mpj').onclick = los;
$('mpa').onclick = () => {
  if (Z.gewollt) verlassen();
  zu();
};
/* beim Tippen nicht loslaufen */
feld.onkeyup = (e) => e.stopPropagation();
feld.onkeydown = (e) => {
  e.stopPropagation();
  if (e.key === 'Enter') los();
};
/* gibt es einen Server? */
const bereit = fetch('raum/da', { signal: AbortSignal.timeout(4000) })
  .then((r) => (r.ok ? r.json() : null))
  .then((r) => (Z.kannMit = !!r?.ok))
  .catch(() => false);
document.querySelector('.pick').addEventListener('click', async (e) => {
  if (!e.target.dataset.s || !(await bereit)) return;
  knopf();
  await hinweis();
  fragen();
});
