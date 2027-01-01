/* Dusche und Garderobe betreten, darin gehen, Spiegelschrank, verlassen */
const garFrei = (x, z) => {
  if (x < -GX + 0.4 || x > GX - 0.45 || z < GZ0 + 0.4 || z > GZ1 - 0.35) return false;
  for (const b of GAR.block) if (x > b[0] - 0.26 && x < b[1] + 0.26 && z > b[2] - 0.26 && z < b[3] + 0.26) return false;
  return true;
};
GAR.tt = GAR.gesicht = 0;
GAR.sag = (s, z) => {
  $('talk').textContent = s;
  $('talk').dataset.wer = 'Du';
  GAR.tt = z;
};
function garderobeRein() {
  mode = 'wait';
  stop();
  BUDDY.ablegen();
  raumwechsel('Dusche und Garderobe', bad, () => {
    GAR.bauen();
    mode = 'laden';
    raum = 'bad';
    me.cfg.geste = null;
    ICH.wz = -99;
    ICH.dreh = 0;
    bad.add(me.root);
    pos.set(-1, 0, 3);
    heading = yaw = Math.PI;
    pitch = 0.16;
    camY = null;
    used = 0;
    GAR.offen = false;
    GAR.tt = 0;
    ladenUI(false);
    $('radar').hidden = $('disc').hidden = true;
    $('say').className = 'off';
    found('garderobe', 'Dusche und Garderobe im Felsen entdeckt!');
  });
}
function garderobeRaus() {
  mode = 'wait';
  stop();
  raumwechsel('Baumgärtli', world, () => {
    GAR.umziehen(false);
    GAR.rauschen(0);
    ICH.wz = -99;
    ICH.tt = 0;
    me.cfg.geste = null;
    mode = 'walk';
    raum = 'shop';
    world.add(me.root);
    pos.set(FELSTUER.x, ground(FELSTUER.x, FELSTUER.z - 4.2), FELSTUER.z - 4.2);
    heading = yaw = Math.PI;
    pitch = 0.2;
    camY = null;
    $('talk').className = 'off';
    ladenUI(false);
    size();
  });
}
/* Karten: Spiegel öffnen, Parfüm benutzen oder kaufen */
GAR.karten = () => {
  const S = GAR.schrank,
    nah = Math.abs(pos.x - S.x) < 1.9 && pos.z < GZ0 + 3.4,
    k = GAR.duft || GAR.gesicht > 0 ? null : GAR.offen ? 'duefte' : nah ? 'spiegel' : null;
  if (k === karte) return;
  karte = k;
  /* beim ersten Mal ein Hinweis */
  if (k === 'spiegel' && !GAR.gemerkt) {
    GAR.gemerkt = true;
    GAR.sag('Da leuchtet etwas hinter dem Spiegel. Was ist da wohl drin?', 5);
  }
  const e = $('card');
  e.style.opacity = 1;
  e.style.pointerEvents = '';
  e.hidden = !k;
  if (k === 'spiegel') e.innerHTML = '<div><button data-spiegel="1">Spiegelschrank öffnen</button></div>';
  if (k === 'duefte')
    e.innerHTML =
      DUEFTE.map(
        (d) =>
          `<div class="duft"><img src="${d.bild}" alt=""><span><b>${d.name}</b>${d.art}<br>${d.preis}</span><button data-duft="${d.id}">Benutzen</button><a href="${d.url}" target="_blank" rel="noopener">Kaufen auf waswaenzi.ch</a></div>`,
      ).join('') + '<div><button data-spiegel="0" class="zu">Spiegel schliessen</button></div>';
};
GAR.klick = (d) => {
  if (d.spiegel) {
    GAR.offen = d.spiegel === '1';
    GAR.gesicht = 0;
    if (GAR.offen) GAR.tt = 0;
    karte = null;
    stop();
    return true;
  }
  if (d.duft) {
    GAR.benutzen(d.duft);
    return true;
  }
};
/* Spiegel direkt antippen */
GAR.antippen = (x, y) => {
  const S = GAR.schrank;
  if (GAR.offen || Math.hypot(pos.x - S.x, pos.z - GZ0) > 7) return;
  const a = V3(S.x - 0.64, 2.38, GZ0 + 0.18).project(cam),
    b = V3(S.x + 0.64, 1.06, GZ0 + 0.18).project(cam);
  if (a.z > 1 || b.z > 1) return;
  const px = (v) => ((v.x + 1) / 2) * innerWidth,
    py = (v) => ((1 - v.y) / 2) * innerHeight;
  if (x > px(a) && x < px(b) && y > py(a) && y < py(b)) GAR.klick({ spiegel: '1' });
};
const GKAM = { w: 0, p: V3(0, 0, 0), b: V3(0, 0, 0) };
function garderobe(dt) {
  const S = GAR.schrank;
  if (GAR.offen) {
    /* vor den Schrank treten. Wer losläuft, schliesst ihn */
    const will =
      Math.hypot(joy.x, joy.y) > 0.35 ||
      ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].some((k) => keys[k]);
    if (will && !GAR.duft) GAR.klick({ spiegel: '0' });
    vel += (0 - vel) * (1 - Math.exp(-dt * 8));
    const k = 1 - Math.exp(-dt * 4);
    pos.x += (S.x - 0.62 - pos.x) * k;
    pos.z += (GZ0 + 1.12 - pos.z) * k;
    heading += wrap(Math.PI - 0.42 - heading) * k;
  } else {
    drive(dt, 1.8, (x, z) => {
      if (!garFrei(x, z) && garFrei(pos.x, pos.z)) return false;
      if (save.sex === 'k' && x > 2.45 && x > pos.x) {
        if (pos.z > -4.3 && pos.z < 3.9) GAR.kindWillNicht();
        return false;
      }
      return true;
    });
    if (pos.x > 2.7) {
      /* unter der Dusche: Kamera immer vom Raum her, wer stillsteht, dreht sich um */
      yaw += wrap(Math.PI / 2 - yaw) * (1 - Math.exp(-dt * 5));
      pitch += (0.12 - pitch) * (1 - Math.exp(-dt * 3));
      const d = GAR.duschen.find((q) => Math.abs(q.z - pos.z) < 0.9);
      if (d && vel < 0.08 && pos.x > 3.1) {
        /* genau unter die Brause */
        pos.x += (d.x - pos.x) * (1 - Math.exp(-dt * 3));
        pos.z += (d.z - pos.z) * (1 - Math.exp(-dt * 3));
      }
      if (vel < 0.08) heading += wrap(-Math.PI / 2 - heading) * (1 - Math.exp(-dt * 2.2));
    }
    if (save.sex !== 'k') {
      const inne = pos.z > -4.3 && pos.z < 3.9;
      if (!GAR.kleid && inne && pos.x > 2.9) GAR.umziehen(true);
      else if (GAR.kleid && pos.x < 2.5) GAR.umziehen(false);
    }
    if (Math.abs(pos.x) < 0.9 && pos.z > GZ1 - 0.85 && Math.cos(heading) > 0) return garderobeRaus();
  }
  pos.y = 0;
  S.auf += ((GAR.offen ? 1 : 0.05) - S.auf) * (1 - Math.exp(-dt * (GAR.offen ? 3.2 : 6)));
  S.tuer.rotation.y = S.auf * 1.95;
  GAR.karten();
}
/* nach der normalen Kamera: bei offenem Spiegel nahe heran, beim Sprühen zum Gesicht */
function garderobeKamera(dt) {
  const S = GAR.schrank,
    ziel = GAR.offen ? 1 : 0;
  GKAM.w += (ziel - GKAM.w) * (1 - Math.exp(-dt * 3.5));
  if (GKAM.w < 0.004) return;
  const kopf = me.ort('mund').y,
    schmal = !wide();
  const nahe = GAR.duft || GAR.gesicht > 0;
  const p = nahe ? V3(S.x + 0.35, kopf + 0.1, GZ0 + 0.62) : V3(S.x + 0.02, 1.72, GZ0 + (schmal ? 1.75 : 1.5)),
    b = nahe ? V3(S.x - 0.66, kopf - 0.06, GZ0 + 1.15) : V3(S.x + (schmal ? 0.16 : 0.12), schmal ? 1.24 : 1.58, GZ0);
  const k = GKAM.w < 0.1 ? 1 : 1 - Math.exp(-dt * 4);
  GKAM.p.lerp(p, k);
  GKAM.b.lerp(b, k);
  const w = ss(0, 1, GKAM.w),
    v = new THREE.Vector3();
  cam.getWorldDirection(v).multiplyScalar(3).add(cam.position).lerp(GKAM.b, w);
  cam.position.lerp(GKAM.p, w);
  cam.lookAt(v);
}
/* alles für ein Bild in der Garderobe, aus der Hauptschleife gerufen */
function garderobeBild(dt) {
  if (mode === 'laden') garderobe(dt);
  if (me.root.parent !== bad) return;
  const weigert = t - ICH.wz < 4.6;
  me.root.position.copy(pos);
  me.root.rotation.y = heading + (weigert && !GAR.offen ? ICH.dreh : 0);
  me.animate(dt, t, vel, false);
  GAR.sprueh(dt);
  GAR.tick.forEach((f) => f(dt));
  innenKamera(dt);
  garderobeKamera(dt);
  $('where').textContent = 'Dusche und Garderobe';
  $('where').hidden = false;
  $('deep').hidden = true;
  GAR.tt -= dt;
  GAR.gesicht -= dt;
  if (weigert) ichTick(dt);
  else if (GAR.tt > 0 && mode !== 'list') blase(me.root, me.hoehe * 1.07, 62, true, 14);
  else $('talk').className = 'off';
}
