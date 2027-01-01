/* Jedes Bild: eigene Lage senden, die anderen Figuren bewegen */
import { Z, andere, eigen } from './zustand.js';
import { meinAussehen, kleiden, ausziehen } from './aussehen.js';
import { belegt, zeigSchild } from './schilder.js';
import { geste } from './gesten.js';
import { zeichen, zeichenName, DAUER } from './handzeichen.js';
import { leisteTick } from './handzeichen-leiste.js';
import { sag } from './verbindung.js';
import { chatTick } from './chat.js';

const ORT = { see: () => world, shop: () => inn, studio: () => stu, bad: () => bad },
  /* so viele Figuren werden höchstens gezeichnet */
  FIGUREN = SCHONEN.an ? 5 : matchMedia('(pointer:coarse)').matches ? 7 : 19;

function senden(dt) {
  Z.sendeUhr -= dt;
  Z.kleidUhr -= dt;
  if (!Z.ich) return;
  /* beim Anrödeln sehen dich die anderen weiter an der Rüstbank stehen */
  if (FILM.ruestet) return;
  if (Z.sendeUhr <= 0) {
    Z.sendeUhr = 0.2;
    const w = me.root.parent,
      o = FILM.an ? '' : w === inn ? 'shop' : w === stu ? 'studio' : w === bad ? 'bad' : 'see',
      q = me.root.position,
      r = (x) => Math.round(x * 100) / 100,
      p = [
        r(q.x),
        r(q.y),
        r(q.z),
        r(wrap(me.root.rotation.y)),
        r(vel < 0.05 || mode === 'shop' ? 0 : vel),
        swim ? 1 : 0,
        r(me.cfg.ob || 0),
        BUDDY.an ? 1 : 0,
        o,
      ],
      s = p.join();
    if (s !== Z.gesendet) {
      Z.gesendet = s;
      sag('p', ...p);
    }
  }
  if (Z.kleidUhr <= 0) {
    Z.kleidUhr = 2.2;
    const s = JSON.stringify(meinAussehen());
    if (s !== Z.kleid) {
      Z.kleid = s;
      sag('kleid', meinAussehen());
    }
  }
}
export function tick(dt) {
  if (!me) return;
  /* eigene Geste */
  if (eigen.art) {
    eigen.wink += dt;
    if (zeichenName(eigen.art)) {
      if (!swim) eigen.wink = DAUER + 1;
      zeichen(me, eigen.art, eigen.wink);
      if (eigen.wink > DAUER) eigen.art = '';
    } else {
      me.cfg.geste = geste(eigen.art, eigen.wink);
      if (eigen.wink > 2.6) me.cfg.geste = eigen.art = null;
    }
  }
  senden(dt);
  if (!Z.ich) return;
  belegt.length = 0;
  if (eigen.bis) zeigSchild(eigen, me.root, me.hoehe + (swim ? 0.35 : 0.14), 30);
  else eigen.el.hidden = true;
  const w = me.root.parent;
  /* wer steht wo: die Nächsten zuerst bauen, eine Figur aufs Mal */
  Z.bauUhr -= dt;
  const hier = [];
  for (const p of andere.values()) {
    const szene = p.p && ORT[p.p[8]]?.();
    p.nah = szene === w && !FILM.an ? Math.hypot(p.p[0] - me.root.position.x, p.p[2] - me.root.position.z) : Infinity;
    if (p.nah < 90) hier.push(p);
    else {
      if (p.f) p.f.root.visible = false;
      p.el.hidden = true;
      p.x = null;
    }
  }
  chatTick();
  leisteTick(hier);
  /* wer schon eine Figur hat, behält sie, bis jemand deutlich näher steht. Sonst wechseln sie im Gedränge dauernd */
  const rang = (p) => p.nah - (p.f ? 3 : 0);
  hier.sort((a, b) => rang(a) - rang(b));
  hier.forEach((p, i) => {
    if (i >= FIGUREN) {
      ausziehen(p);
      p.alt = true;
      p.el.hidden = true;
      return;
    }
    if (p.alt && Z.bauUhr <= 0) {
      Z.bauUhr = 0.3;
      p.alt = false;
      SCHONEN.merk('Figur ' + p.n + ' anziehen');
      try {
        kleiden(p);
      } catch (e) {
        SCHONEN.fehler('Figur', e);
      }
      setTimeout(() => SCHONEN.merk('mit ' + andere.size + ' Mitspielern'), 4000);
    }
    if (!p.f || p.kaputt) return;
    try {
      bewegen(p, dt, w);
    } catch (e) {
      /* nur diese eine Figur weglassen */
      p.kaputt = true;
      p.f.root.visible = false;
      SCHONEN.fehler('Mitspieler', e);
    }
  });
}
function bewegen(p, dt, szene) {
  const [x, y, z, h, tempo, nass, ob, an] = p.p,
    f = p.f,
    r = f.root;
  if (r.parent !== szene) szene.add(r);
  /* sanft nachziehen, bei grossen Sprüngen direkt hin */
  if (!p.x || Math.hypot(x - p.x.x, z - p.x.z) > 7 || !!nass !== p.nass) p.x = { x, y, z, h, v: tempo };
  p.nass = !!nass;
  const q = p.x,
    k = 1 - Math.exp(-dt * 7),
    d = Math.hypot(x - q.x, z - q.z);
  q.x += (x - q.x) * k;
  q.y += (y - q.y) * k;
  q.z += (z - q.z) * k;
  q.h += wrap(h - q.h) * k;
  q.v += (Math.max(tempo, Math.min(2.5, d * 3)) * (tempo || d > 0.08 ? 1 : 0) - q.v) * k;
  r.visible = true;
  r.position.set(q.x, q.y, q.z);
  r.rotation.set(0, q.h, 0);
  const c = f.cfg;
  /* rutscht gerade auf dem Spielplatz */
  c.sitz =
    p.art === 'rutschen' &&
    p.wink < 6 &&
    y > Y0 - 0.55 &&
    Math.hypot(x - SPIELPLATZ.turm[0], z - SPIELPLATZ.turm[1]) < 4.7 &&
    tempo === 0;
  c.ob = nass ? ob : 0;
  c.nass = !!nass || (szene === world && q.y < -0.12);
  c.zeig = an ? (c.nass ? GERAET.voll : GERAET.land) : [];
  p.wink += dt;
  const gibt = zeichenName(p.art);
  c.geste = !gibt && p.wink < 2.6 ? geste(p.art, p.wink) : null;
  if (p.nah < 45) f.animate(dt, t + p.id * 1.7, nass ? Math.min(1, q.v / 5) : q.v, !!nass);
  if (gibt) zeichen(f, nass ? p.art : '', p.wink);
  else c.handform = null;
  /* Luftblasen unter Wasser */
  p.luft -= dt;
  if (nass && ob < 0.3 && p.luft <= 0 && p.nah < 25) {
    p.luft = Math.random() < 0.6 ? 0.12 : 1.3;
    const b = bubs.find((o) => !o.visible);
    if (b) {
      b.visible = true;
      f.ortMund(b.position);
    }
  }
  zeigSchild(p, r, f.hoehe + (nass ? 0.35 : 0.14), nass ? 13 : szene === world ? 26 : 14);
}
