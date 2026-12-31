/* Handzeichen unter Wasser. Neues Zeichen: hier eintragen und in saetze.js bei ZEICHEN.
   form = Handform, ort = [vor, rechts, hoch] vom Mund aus, finger und innen = Richtung der Finger und der Handfläche (gleiche Achsen) */
const ART = {
  ok: { n: 'OK', form: 'ok', ort: [0.34, 0.22, 0.06], finger: [0.05, 0.1, 1], innen: [0, -1, 0] },
  problem: { n: 'Etwas stimmt nicht', form: 'flach', ort: [0.36, 0.2, 0], finger: [1, -0.25, 0.1], innen: [0, 0, -1], kipp: 1 },
  auf: { n: 'Auftauchen', form: 'daumen', ort: [0.34, 0.2, 0], finger: [1, -0.35, 0], innen: [-0.35, -1, 0], hub: 0.05 },
  ab: { n: 'Abtauchen', form: 'daumen', ort: [0.34, 0.24, 0.04], finger: [1, -0.35, 0], innen: [0.35, 1, 0], hub: -0.05 },
  stopp: { n: 'Stopp', form: 'faust', ort: [0.36, 0.2, 0.08], finger: [0.1, 0, 1], innen: [1, 0, 0] },
  schau: { n: 'Schau', form: 'zwei', ort: [0.27, 0.16, 0.02], finger: [-0.75, -0.62, 0.35], innen: [-0.6, 0.5, -0.3], zeigt: 1 },
  luft: { n: 'Wenig Luft', form: 'faust', ort: [0.2, 0.06, -0.14], finger: [0.1, -1, 0.1], innen: [-1, -0.1, 0], hub: 0.03 },
};
export const zeichenName = (art) => ART[art]?.n;
export const DAUER = 3.2;
const m = V3(0, 0, 0),
  /* [vor, rechts, hoch] in die Welt drehen */
  welt = ([a, b, c], h) => V3(Math.sin(h) * a - Math.cos(h) * b, c, Math.cos(h) * a + Math.sin(h) * b);
/* nach f.animate aufrufen. z = Sekunden seit Beginn */
export const zeichen = (f, art, z) => {
  const A = ART[art];
  if (!A || z > DAUER) return void (f.cfg.handform = null);
  const w = ss(0, 0.45, z) * (1 - ss(DAUER - 0.5, DAUER, z)),
    h = f.root.rotation.y,
    s = f.hoehe / 1.75,
    r = Math.sin(z * 6.5),
    /* «Schau»: zuerst zu den eigenen Augen, dann nach vorne zeigen */
    v = A.zeigt ? ss(1.4, 1.9, z) : 0;
  f.root.updateMatrixWorld(true);
  f.ortMund(m);
  const mix = (a, b) => a.map((x, i) => x + (b[i] - x) * v),
    ort = mix(A.ort, [0.42, 0.2, 0]).map((x) => x * s);
  if (A.hub) ort[2] += A.hub * r;
  const finger = mix(A.finger, [1, 0, 0.05]),
    innen = A.kipp ? [0, 0.55 * r, -1] : mix(A.innen, [0, 0, -1]);
  f.greifArm('R', {
    ziel: m.clone().add(welt(ort, h)),
    hd: welt(finger, h),
    hp: welt(innen, h),
    w,
    pol: V3(0, -1, 0).add(welt([0, 0.6, 0], h)),
  });
  f.cfg.handform = { k: A.form, w };
};
