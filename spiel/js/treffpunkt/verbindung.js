/* Verbindung zum Raum: kommen, gehen und was der Server meldet */
import { SAETZE } from './saetze.js';
import { Z, andere, eigen } from './zustand.js';
import { meinAussehen, ausziehen } from './aussehen.js';
import { schild, reden } from './schilder.js';
import { knopf, liste } from './liste.js';
import { drin, nameNein } from './begruessung.js';
import { zeichenName } from './handzeichen.js';
import { nachricht, abgelehnt, schreibt, gefragt, rechte, leeren } from './chat.js';

const GRUND = {
  link: 'Links gehen hier nicht.',
  kontakt: 'Bitte keine Kontaktdaten oder persönlichen Fragen.',
  ton: 'Das ging nicht durch. Bitte freundlich bleiben.',
  langsam: 'Etwas langsamer, bitte.',
  pause: 'Der Chat macht gerade Pause. Die fertigen Sätze gehen immer.',
  leer: 'Es ist niemand nah genug. Geh etwas näher hin.',
  unten: 'Unter Wasser geht es nur mit Handzeichen.',
  oben: 'Wer in deiner Nähe ist, taucht gerade und hört dich nicht.',
  kind: 'Hier spielt ein Kind mit. Es sieht nur fertige Sätze.',
};
let puls = 0;
export const sag = (...m) => Z.ws?.readyState === 1 && Z.ws.send(JSON.stringify(m));
export const verbinden = () => {
  const a = new URL('raum', location.href);
  a.protocol = a.protocol.replace('http', 'ws');
  a.search = a.hash = '';
  const s = (Z.ws = new WebSocket(a));
  let offen = false;
  s.onopen = () => {
    offen = true;
    Z.kleid = JSON.stringify(meinAussehen());
    sag('hallo', { name: Z.name, ...meinAussehen() });
    clearInterval(puls);
    puls = setInterval(() => s.readyState === 1 && s.send('ping'), 25000);
  };
  s.onmessage = (e) => {
    if (e.data === 'pong') return;
    const m = JSON.parse(e.data);
    try {
      ANTWORT[m[0]]?.(...m.slice(1));
    } catch (f) {
      SCHONEN.fehler('Treffpunkt ' + m[0], f);
    }
  };
  s.onclose = () => {
    if (Z.ws !== s) return;
    clearInterval(puls);
    aufraeumen();
    if (!Z.gewollt) return;
    Z.versuch++;
    knopf();
    if (Z.versuch > 6) {
      Z.gewollt = false;
      drin();
      knopf();
      return say('Der Treffpunkt ist gerade nicht erreichbar oder voll. Du spielst alleine weiter.', 5000);
    }
    setTimeout(() => Z.gewollt && verbinden(), Math.min(20000, 800 * 2 ** Z.versuch) * (0.7 + Math.random() * 0.6));
    if (offen && Z.versuch === 1) say('Verbindung unterbrochen. Ich versuche es nochmals.', 3000);
  };
};
export const aufraeumen = () => {
  for (const id of [...andere.keys()]) entfernen(id);
  Z.ich = null;
  leeren();
  Z.gesendet = '';
};
export const verlassen = () => {
  Z.gewollt = false;
  const s = Z.ws;
  Z.ws = null;
  s?.close();
  clearInterval(puls);
  aufraeumen();
  $('mpp').hidden = true;
  if (eigen.el) eigen.el.hidden = true;
  knopf();
};
const dazu = (id, n, c, p) => {
  andere.set(id, {
    id,
    n,
    c,
    p,
    x: null,
    f: null,
    el: schild(n),
    bis: 0,
    stumm: false,
    gemeldet: false,
    wink: 9,
    art: '',
    v: 0,
    alt: true,
    luft: 0,
  });
};
const entfernen = (id) => {
  const p = andere.get(id);
  if (!p) return;
  ausziehen(p);
  p.el.remove();
  andere.delete(id);
};
const ANTWORT = {
  name: nameNein,
  da(id, n, chat, leute) {
    drin();
    Z.versuch = 0;
    Z.ich = { id, n, chat };
    eigen.el ??= schild('');
    eigen.el.lastChild.textContent = '';
    for (const l of leute) dazu(...l);
    /* noch am Startplatz: nebeneinander hinstellen, nicht ineinander */
    if (Math.hypot(pos.x - 6.6, pos.z - 16.6) < 0.3) {
      pos.x += ((id - 1) % 4) * 0.8;
      pos.z += (((id - 1) >> 2) % 3) * 0.8;
    }
    knopf();
    say(
      leute.length
        ? `Du bist ${n}. ${leute.length === 1 ? 'Jemand ist' : leute.length + ' Leute sind'} schon da.`
        : `Du bist ${n}. Noch ist niemand da, bleib doch ein wenig.`,
      4500,
    );
  },
  neu(id, n, c, p) {
    dazu(id, n, c, p);
    knopf();
    if (!FILM.an) say(`${n} ist gekommen.`, 2600);
  },
  weg(id) {
    entfernen(id);
    knopf();
  },
  p(l) {
    for (const [id, ...p] of l) {
      const a = andere.get(id);
      if (a) a.p = p;
    }
  },
  kleid(id, c) {
    const a = andere.get(id);
    if (a) {
      a.c = c;
      a.alt = true;
    }
  },
  satz(id, nr) {
    ANTWORT.chat(id, SAETZE[nr]);
  },
  frage: gefragt,
  tippt: schreibt,
  chat(id, text) {
    if (!text) return;
    nachricht(id, text);
    if (id === Z.ich?.id) return reden(eigen, text);
    const a = andere.get(id);
    if (a && !a.stumm) reden(a, text);
  },
  geste(id, art) {
    const a = andere.get(id);
    if (!a) return;
    [a.wink, a.art] = [0, art];
    if (zeichenName(art) && !a.stumm) reden(a, zeichenName(art));
  },
  darf(chat) {
    if (Z.ich && Z.ich.chat !== chat) {
      Z.ich.chat = chat;
      rechte();
      liste();
    }
  },
  nein(grund, rest) {
    const s = (GRUND[grund] || 'Das ging nicht durch.') + (rest === 1 ? ' Beim nächsten Mal musst du eine Pause machen.' : '');
    if (!abgelehnt(s)) say(s, 4500);
  },
  raus() {
    verlassen();
    drin();
    say('Du machst 15 Minuten Pause vom Treffpunkt. Alleine spielen geht weiter.', 6000);
  },
};
