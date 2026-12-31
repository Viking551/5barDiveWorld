/* Rutschen auf dem Spielplatz: nur mit der Kinderfigur. Erwachsene bekommen «Nur für Kinder» zu hören */
const RUTSCHE = { an: false };
{
  const S = SPIELPLATZ,
    B = S.bahn,
    LAENGE = B.getLength();
  let weg = [],
    phase = '',
    z = 0,
    s = 0,
    v = 0,
    da = false;
  /* Karte in der Nähe der Rutschbahn. true, wenn man dort steht */
  RUTSCHE.karte = () => {
    const nah = !swim && pos.x > S.turm[0] - 2.8 && pos.x < S.aus[0] + 1 && Math.abs(pos.z - S.turm[1]) < 2.1;
    if (!nah) {
      if (da) {
        da = false;
        karte = null;
        $('card').hidden = true;
      }
      return false;
    }
    da = true;
    if (karte !== 'rutsch') {
      karte = 'rutsch';
      const e = $('card');
      e.style.opacity = 1;
      e.style.pointerEvents = '';
      e.hidden = false;
      e.innerHTML = '<div><button data-rutsch="1">Rutschen</button></div>';
    }
    return true;
  };
  RUTSCHE.start = () => {
    if (save.sex !== 'k') {
      /* Kopfschütteln und Sprechblase wie beim Weigern am Wasser */
      ICH.wz = t;
      $('talk').textContent = 'Nur für Kinder! Dafür bin ich zu gross.';
      $('talk').dataset.wer = 'Du';
      nik.tt = kumpel.tt = 0;
      ICH.tt = 4.2;
      return;
    }
    mode = 'rutsch';
    RUTSCHE.an = true;
    karte = null;
    $('card').hidden = true;
    joy.x = joy.y = 0;
    /* aussen um den Turm herum zur Leiter */
    const [lx, lz] = S.leiter,
      seite = pos.z < lz ? -1 : 1;
    weg =
      pos.x > S.rand - 0.3
        ? [
            [Math.min(pos.x, S.aus[0]), lz + seite * 1.7],
            [lx - 0.3, lz + seite * 1.5],
          ]
        : [];
    weg.push([lx, lz]);
    phase = 'gehen';
    z = 0;
  };
  const drehe = (h, dt) => (heading += wrap(h - heading) * (1 - Math.exp(-dt * 9))),
    halt = (x, y, k) => {
      /* sitzend: Hüfte liegt auf der Bahn, der Körper neigt sich mit */
      const h = MENSCH.joints[save.sex][0][1] - 0.1 * k;
      return [x + Math.sin(me.root.rotation.x) * -h, y - Math.cos(me.root.rotation.x) * h];
    };
  /* vor dem Zeichnen der eigenen Figur aufrufen */
  RUTSCHE.tick = (dt) => {
    if (!RUTSCHE.an) return;
    const R = Math.PI / 2;
    z += dt;
    if (phase === 'gehen') {
      const [x, y] = weg[0],
        dx = x - pos.x,
        dz = y - pos.z,
        d = Math.hypot(dx, dz);
      vel += (2.2 - vel) * (1 - Math.exp(-dt * 6));
      drehe(Math.atan2(dx, dz), dt);
      const q = Math.min(d, vel * dt);
      if (d > 0.01) {
        pos.x += (dx / d) * q;
        pos.z += (dz / d) * q;
      }
      if (d < 0.08) weg.shift();
      if (!weg.length) [phase, z] = ['klettern', 0];
    } else if (phase === 'klettern') {
      /* Leiter hoch, dann zwei Schritte über die Plattform */
      const u = Math.min(1, z / 2.4),
        w = clamp((z - 2.4) / 0.6);
      vel = u < 1 ? 0.75 : 0.8;
      drehe(R, dt);
      pos.x = S.leiter[0] + (S.rand - 0.02 - S.leiter[0]) * u + (S.oben[0] - S.rand + 0.02) * w;
      pos.y = Y0 + 0.02 + (S.oben[1] - Y0 - 0.02) * clamp((u - 0.12) / 0.88);
      pos.z = S.leiter[1];
      if (w >= 1) {
        [phase, z, s, v] = ['sitzen', 0, 0, 0];
        vel = 0;
        me.cfg.sitz = 'lang'; // Beine nach vorne gestreckt
        window.MP?.sag('geste', 'rutschen');
      }
    } else if (phase === 'sitzen' || phase === 'rutschen') {
      if (phase === 'sitzen' && z > 0.7) phase = 'rutschen';
      const p = B.getPointAt(Math.min(1, s / LAENGE)),
        r = B.getTangentAt(Math.min(1, s / LAENGE)),
        stei = Math.atan2(-r.y, r.x);
      if (phase === 'rutschen') {
        v = Math.max(0.5, v + (9.81 * Math.sin(stei) * 0.62 - 0.55 * v - (stei < 0.12 ? 2.6 : 0)) * dt);
        s += v * dt;
      }
      vel = 0;
      heading = R;
      me.root.rotation.order = 'YXZ';
      me.root.rotation.x += (stei - me.root.rotation.x) * (1 - Math.exp(-dt * 10));
      [pos.x, pos.y] = halt(S.mitte.x + p.x, S.mitte.y + p.y, 1);
      pos.z = S.leiter[1];
      const w = phase === 'rutschen' ? ss(0, 0.5, z - 0.7) : 0,
        q = 0.12 * Math.sin(t * 12);
      me.cfg.geste = { w, L: [0.3, 2.5 + q, 0.7, 1.4], R: [0.3, 2.5 - q, 0.7, 1.4], spine05: [-0.16, 0, 0], spine03: [-0.14, 0, 0], head: [-0.06, 0, 0] };
      if (s >= LAENGE) {
        [phase, z] = ['aufstehen', 0];
        me.cfg.sitz = false;
        me.cfg.geste = null;
        weg = [pos.x, pos.y];
      }
    } else if (phase === 'aufstehen') {
      const u = ss(0, 0.5, z);
      me.root.rotation.x *= 1 - u;
      pos.x = weg[0] + (S.aus[0] - weg[0]) * u;
      pos.y = weg[1] + (Y0 + 0.03 - weg[1]) * u;
      vel = 0.6 * (1 - u);
      if (z > 0.6) {
        me.root.rotation.x = 0;
        RUTSCHE.an = false;
        mode = 'walk';
        say('Juhui! Gleich nochmal?', 2600);
      }
    }
    /* Kamera schaut von schräg vorne zu, ausser man dreht selbst */
    used -= dt;
    if (used <= 0) {
      yaw += wrap(R + 1.9 - yaw) * (1 - Math.exp(-dt * 1.5));
      pitch += (0.22 - pitch) * (1 - Math.exp(-dt * 1.5));
    }
  };
}
