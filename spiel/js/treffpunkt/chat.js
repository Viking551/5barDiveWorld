/* Live-Chat: Kärtchen, wenn jemand in der Nähe ist, und das Chatfenster. Alle in Hörweite lesen mit */
import { SAETZE } from './saetze.js';
import { Z, andere, unten } from './zustand.js';
import { sag } from './verbindung.js';

const NAHE = 3.4, // Meter: ab hier kommt das Kärtchen
  KURZ = [0, 1, 2, 7, 10], // fertige Sätze im Chatfenster
  verlauf = []; // { von, text, ich, art }
let karte = null, // { id, art }: nah, frage oder post
  weggewischt = new Set(),
  tippUhr = 0,
  tippt = new Map(), // Nummer -> bis wann
  wartend = [];

/* der andere ist mit dem Kopf unter Wasser */
const taucht = (p) => p.p?.[5] && p.p[6] < 0.5;
const offen = () => !$('mpt').hidden;
const el = (art, eltern, inhalt, klasse) => {
  const q = document.createElement(art);
  if (inhalt !== undefined) q.textContent = inhalt;
  if (klasse) q.className = klasse;
  eltern?.append(q);
  return q;
};

/* ---- Fenster ---- */
/* Auf dem Handy liegt der Chat unten. Geht die Tastatur auf, rückt er darüber */
const sicht = window.visualViewport;
const tastatur = () => {
  if (!sicht || !offen()) return;
  const hoch = Math.max(0, innerHeight - sicht.height - sicht.offsetTop);
  $('mpt').style.setProperty('--tastatur', Math.round(hoch) + 'px');
  $('mpt').toggleAttribute('data-tippt', hoch > 120);
  if ($('mptv')) $('mptv').scrollTop = $('mptv').scrollHeight;
};
sicht?.addEventListener('resize', tastatur);
sicht?.addEventListener('scroll', tastatur);
const bauen = () => {
  const e = $('mpt');
  e.replaceChildren();
  const k = el('header', e);
  el('b', k, 'Chat', 'num').id = 'mptk';
  const z = el('button', k, 'Schliessen');
  z.onclick = schliessen;
  const v = el('div', e, undefined, 'v');
  v.id = 'mptv';
  v.setAttribute('role', 'log');
  v.setAttribute('aria-live', 'polite');
  const s = el('div', e, undefined, 's');
  for (const i of KURZ) el('button', s, SAETZE[i]).onclick = () => sag('satz', i);
  if (Z.ich?.chat) {
    const f = el('form', e),
      i = el('input', f);
    i.id = 'mpti';
    i.maxLength = 120;
    i.placeholder = 'Nachricht schreiben';
    i.setAttribute('aria-label', 'Nachricht schreiben');
    i.autocomplete = 'off';
    i.enterKeyHint = 'send';
    /* beim Tippen nicht loslaufen */
    i.onkeyup = (q) => q.stopPropagation();
    i.onkeydown = (q) => {
      q.stopPropagation();
      if (q.key === 'Escape') schliessen();
    };
    i.oninput = () => {
      if (i.value && t > tippUhr) {
        tippUhr = t + 2;
        sag('tippt');
      }
    };
    el('button', f, 'Senden', 'g');
    f.onsubmit = (q) => {
      q.preventDefault();
      const text = i.value.trim();
      if (!text) return;
      wartend.push(text);
      sag('chat', text);
      i.value = '';
      zeichnen();
    };
  } else el('p', e, 'Als Kind redest du hier mit fertigen Sätzen.', 'klein');
  zeichnen();
};
const zeichnen = () => {
  const v = $('mptv');
  if (!v) return;
  v.replaceChildren();
  el('p', v, 'Alle in deiner Nähe lesen mit. Bitte keine Telefonnummern oder Adressen.', 'h');
  for (const m of verlauf) {
    const p = el('p', v, undefined, m.art || (m.ich ? 'ich' : ''));
    if (!m.art && !m.ich) el('small', p, m.von);
    p.append(m.text);
  }
  for (const w of wartend) el('p', v, w, 'ich wartet');
  const wer = [...tippt].filter(([id, bis]) => bis > t && andere.has(id)).map(([id]) => andere.get(id).n);
  if (wer.length) el('p', v, `${wer.join(', ')} schreibt …`, 'h');
  v.scrollTop = v.scrollHeight;
};
const kopf = () => {
  const e = $('mptk');
  if (!e) return;
  const da = [...andere.values()].filter((p) => p.nah < 20 && !taucht(p)).map((p) => p.n),
    s = da.length ? 'Chat mit ' + (da.length > 2 ? `${da.length} Leuten` : da.join(' und ')) : 'Niemand in der Nähe';
  if (e.textContent !== s) e.textContent = s;
};
export const oeffnen = (id) => {
  if (!Z.ich) return;
  if (unten()) return say('Unter Wasser geht es nur mit Handzeichen.', 2600);
  const p = andere.get(id);
  $('mpp').hidden = true;
  $('mpt').hidden = false;
  document.body.classList.add('chat');
  tastatur();
  if (p?.c.sex === 'k' && Z.ich.chat) notiz(`${p.n} spielt als Kind und sieht nur fertige Sätze.`);
  bauen();
  kopf();
  karteWeg();
  if (matchMedia('(pointer:fine)').matches) $('mpti')?.focus();
};
export const schliessen = () => {
  $('mpt').hidden = true;
  document.body.classList.remove('chat');
  document.activeElement?.blur?.();
};
/* neue Figur, neue Rechte: Fenster neu aufbauen */
export const rechte = () => offen() && bauen();
export const leeren = () => {
  verlauf.length = 0;
  wartend = [];
  tippt.clear();
  weggewischt.clear();
  karteWeg();
  schliessen();
};

/* ---- Nachrichten ---- */
const dazu = (m) => {
  verlauf.push(m);
  if (verlauf.length > 80) verlauf.shift();
  if (offen()) zeichnen();
};
const notiz = (text) => dazu({ text, art: 'h' });
export const nachricht = (id, text) => {
  const ich = id === Z.ich?.id,
    p = andere.get(id);
  if (ich) {
    const i = wartend.indexOf(text);
    if (i >= 0) wartend.splice(i, 1);
  } else if (!p || p.stumm || p.nah > 20) return;
  tippt.delete(id);
  dazu({ von: p?.n, text, ich });
  if (!ich && !offen()) karteZeigen(id, 'post', text);
};
/* Server hat abgelehnt. true, wenn die Meldung im Chatfenster steht */
export const abgelehnt = (text) => {
  wartend.shift();
  if (!offen()) return false;
  dazu({ text, art: 'nein' });
  return true;
};
export const schreibt = (id) => {
  if (andere.get(id)?.stumm) return;
  tippt.set(id, t + 3.5);
  if (offen()) zeichnen();
};
export const gefragt = (id) => {
  const p = andere.get(id);
  if (p && !p.stumm && !offen()) karteZeigen(id, 'frage');
};

/* ---- Kärtchen ---- */
const karteWeg = () => {
  karte = null;
  $('mpc').hidden = true;
};
const karteZeigen = (id, art, text) => {
  const p = andere.get(id),
    e = $('mpc');
  karte = { id, art, bis: art === 'nah' ? Infinity : t + 14 };
  e.replaceChildren();
  el('p', e, art === 'frage' ? `${p.n} möchte mit dir chatten.` : art === 'post' ? `${p.n}: ${text}` : `${p.n} steht bei dir.`);
  const b = el('div', e);
  el('button', b, art === 'frage' ? 'Annehmen' : art === 'post' ? 'Antworten' : 'Chatten', 'g').onclick = () => {
    if (art === 'nah') sag('frage', id);
    oeffnen(id);
    if (art === 'nah') notiz(`${p.n} ist eingeladen.`);
  };
  el('button', b, art === 'frage' ? 'Jetzt nicht' : 'Schliessen').onclick = () => {
    weggewischt.add(id);
    karteWeg();
  };
  e.hidden = false;
};
/* jedes Bild: wer steht am nächsten? */
let letzte = 0;
export const chatTick = () => {
  if (t - letzte < 0.25) return;
  letzte = t;
  /* abgetaucht: Fenster und Kärtchen gehen zu */
  if (unten()) {
    if (offen()) schliessen();
    if (karte) karteWeg();
    return;
  }
  for (const id of weggewischt) if (!(andere.get(id)?.nah < 7)) weggewischt.delete(id);
  if (offen()) {
    kopf();
    for (const [id, bis] of tippt)
      if (bis < t) {
        tippt.delete(id);
        zeichnen();
      }
    return;
  }
  const geht = mode === 'walk' || mode === 'laden';
  if (
    karte &&
    (!geht || !andere.has(karte.id) || t > karte.bis || (karte.art === 'nah' && !(andere.get(karte.id).nah < NAHE + 0.8)))
  )
    karteWeg();
  if (karte || !geht || !$('mpp').hidden) return;
  let wer = null;
  for (const p of andere.values())
    if (p.nah < NAHE && !taucht(p) && !p.stumm && !weggewischt.has(p.id) && (!wer || p.nah < wer.nah)) wer = p;
  if (wer) karteZeigen(wer.id, 'nah');
};
/* Taste C öffnet den Chat, Antippen der Welt schliesst die Tastatur */
addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== 'c' || e.ctrlKey || e.metaKey || !Z.ich || offen() || (mode !== 'walk' && mode !== 'laden')) return;
  e.preventDefault();
  if (karte) $('mpc').querySelector('.g').click();
  else oeffnen();
});
$('c').addEventListener('pointerdown', () => document.activeElement?.closest?.('#mpt') && document.activeElement.blur());
