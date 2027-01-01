/* Posen für den Foto-Knopf. An Land [vor, seitlich, Ellbogen, Drehung] je Arm wie in treffpunkt/gesten.js, unter Wasser die Handzeichen */
const FOTO_POSEN = (() => {
  let G = null,
    H = null;
  /* Handgelenk seitlich an der Taille, Finger nach vorne, Ellbogen nach aussen */
  const huefte = () => {
    const r = me.root,
      f = me.hoehe / 1.75,
      q = r.getWorldQuaternion(new THREE.Quaternion()),
      w = (x, y, z) => V3(x, y, z).applyQuaternion(q);
    r.updateMatrixWorld(true);
    for (const [a, e] of [
      ['L', 1],
      ['R', -1],
    ]) {
      if (a === 'L' && me.cfg.fit.hand) continue;
      me.greifArm(a, {
        ziel: r.localToWorld(V3(e * 0.232 * f, 1.045 * f, -0.035 * f)),
        hd: w(-e * 0.3, -0.5, 0.8),
        hp: w(-e, -0.25, -0.15),
        w: 1,
        pol: w(e, 0, -0.55),
      });
    }
    return null;
  };
  const land = [
      ['Locker', () => null],
      ['Winken', () => G?.geste('winken', 1.1 + 0.5 * Math.sin(t * 2.4))],
      ['Jubeln', () => G?.geste('jubeln', 1.1 + 0.4 * Math.sin(t * 2.4))],
      ['Hände in die Hüfte', huefte],
    ],
    wasser = [
      ['Locker', ''],
      ['OK', 'ok'],
      ['Schau', 'schau'],
      ['Stopp', 'stopp'],
    ];
  return {
    laden: () =>
      Promise.all([import('../treffpunkt/gesten.js'), import('../treffpunkt/handzeichen.js')]).then(([g, h]) => {
        G = g;
        H = h;
      }),
    namen: () => (swim ? wasser : land).map((p) => p[0]),
    /* nach der Bewegung der Figur, vor dem Zeichnen aufrufen */
    halten: (i) => {
      if (swim) {
        me.cfg.geste = null;
        if (wasser[i][1]) H?.zeichen(me, wasser[i][1], 1.25);
        else me.cfg.handform = null;
      } else me.cfg.geste = land[i][1]() || null;
    },
    fertig: () => (me.cfg.geste = me.cfg.handform = null),
  };
})();
