/* Knöpfe für die Handzeichen. Sie erscheinen unter Wasser, sobald ein Mitspieler in Sichtweite taucht. Tasten 1 bis 7 */
import { ZEICHEN } from './saetze.js';
import { Z, eigen, unten } from './zustand.js';
import { zeichenName } from './handzeichen.js';
import { reden } from './schilder.js';
import { sag } from './verbindung.js';

const SICHT = 16; // Meter
export const geben = (art) => {
  if (!Z.ich || !unten() || (eigen.art && eigen.wink < 1.2)) return;
  sag('geste', art);
  [eigen.wink, eigen.art] = [0, art];
  reden(eigen, zeichenName(art));
};
const e = $('mpz');
for (const k of ZEICHEN) {
  const b = document.createElement('button');
  b.textContent = zeichenName(k);
  b.onclick = () => {
    geben(k);
    b.blur();
  };
  e.append(b);
}
export const leisteTick = (hier) => {
  const da = unten() && mode === 'walk' && $('mpp').hidden && hier.some((p) => p.nah < SICHT);
  if (e.hidden === da) e.hidden = !da;
};
addEventListener('keydown', (q) => {
  const k = ZEICHEN[+q.key - 1];
  if (k && mode === 'walk' && !q.ctrlKey && !q.metaKey && !q.altKey) geben(k);
});
