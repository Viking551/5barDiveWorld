/* Gesten: [vor, seitlich, Ellbogen, Drehung]. Neue Geste: hier zeichnen, in saetze.js bei GESTEN und in liste.js eintragen */

export const geste = (art, z) => {
  /* nur sitzen, siehe mitspieler.js */
  if (art === 'rutschen') return null;
  const w = ss(0, 0.3, z) * (1 - ss(2.1, 2.5, z));
  if (art === 'jubeln') {
    const h = 0.14 * Math.sin(z * 11);
    return { w, L: [0.2, 2.6 + h, 1, 1.5], R: [0.2, 2.6 + h, 1, 1.5], head: [-0.12, 0, 0] };
  }
  const h = Math.sin(z * 9);
  return { w, R: [0.6, 2.2 + 0.1 * h, 1.45 + 0.35 * h, 1.5], head: [0, -0.06, 0.05] };
};
