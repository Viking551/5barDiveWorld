/* Knopf oben rechts und das Fenster mit Sätzen und Leuten */
import { SAETZE } from './saetze.js';
import { Z, andere, eigen } from './zustand.js';
import { sag, verlassen } from './verbindung.js';
import { fragen } from './begruessung.js';

const WO = { see: 'am See', shop: 'im Shop', studio: 'im Design Studio', '': 'auf geführtem Tauchgang' };

export const knopf = () => {
  const b = $('mpb');
  b.hidden = !Z.gewollt && !Z.kannMit;
  b.toggleAttribute('data-weg', !Z.ich);
  b.textContent = Z.ich ? (andere.size ? `${andere.size + 1} da` : 'Allein da') : Z.gewollt ? 'Verbinde …' : 'Mitspielen';
  if (!$('mpp').hidden) liste();
};
export function liste() {
  const e = $('mpp');
  if (!Z.ich) return (e.hidden = true);
  const text = e.querySelector('input')?.value || '',
    war = document.activeElement?.closest?.('#mpp form');
  e.replaceChildren();
  const neu = (art, eltern, inhalt, klasse) => {
    const q = document.createElement(art);
    if (inhalt !== undefined) q.textContent = inhalt;
    if (klasse) q.className = klasse;
    eltern.append(q);
    return q;
  };
  neu('h3', e, 'Sag etwas');
  const s = neu('div', e, undefined, 's');
  for (const [k, n] of [
    ['winken', 'Winken'],
    ['jubeln', 'Jubeln'],
  ])
    neu('button', s, n, 'g').dataset.geste = k;
  SAETZE.forEach((x, i) => (neu('button', s, x).dataset.satz = i));
  if (Z.ich.chat) {
    const f = neu('form', e),
      i = neu('input', f);
    i.maxLength = 120;
    i.placeholder = 'Eigene Nachricht';
    i.setAttribute('aria-label', 'Eigene Nachricht');
    i.autocomplete = 'off';
    i.value = text;
    /* beim Tippen nicht loslaufen */
    i.onkeydown = i.onkeyup = (q) => q.stopPropagation();
    neu('button', f, 'Senden', 'g');
    f.onsubmit = (q) => {
      q.preventDefault();
      if (i.value.trim()) sag('chat', i.value.trim());
      i.value = '';
      i.blur();
    };
    if (war) i.focus();
  }
  neu('h3', e, `${Z.ich.n} (du)${andere.size ? ' und' : ''}`);
  const u = neu('ul', e);
  for (const p of andere.values()) {
    const l = neu('li', u),
      n = neu('span', l, p.n);
    neu('small', n, WO[p.p?.[8] ?? 'see']);
    const m = neu('button', l, p.stumm ? 'Stumm' : 'Stummschalten');
    m.setAttribute('aria-pressed', p.stumm);
    m.dataset.stumm = p.id;
    const g = neu('button', l, p.gemeldet ? 'Gemeldet' : 'Melden');
    g.disabled = p.gemeldet;
    g.dataset.melden = p.id;
  }
  if (!andere.size) neu('p', e, 'Sonst ist gerade niemand da. Schick Freunden den Link.', 'klein');
  const a = neu('div', e, undefined, 's');
  a.style.marginTop = '14px';
  neu('button', a, 'Treffpunkt verlassen').dataset.raus = 1;
  const kl = neu('p', e, undefined, 'klein'),
    li = neu('a', kl, 'Regeln und Datenschutz');
  li.href = 'regeln.html';
  li.target = '_blank';
  li.rel = 'noopener';
}
$('mpb').onclick = () => {
  if (!Z.ich) return Z.gewollt ? verlassen() : fragen();
  const e = $('mpp');
  e.hidden = !e.hidden;
  $('mpb').setAttribute('aria-expanded', !e.hidden);
  liste();
};
$('mpp').onclick = (e) => {
  const d = e.target.dataset;
  if (d.satz !== undefined) sag('satz', +d.satz);
  else if (d.geste) {
    sag('geste', d.geste);
    if (!swim && !FL && !G) [eigen.wink, eigen.art] = [0, d.geste];
  } else if (d.stumm) {
    const p = andere.get(+d.stumm);
    if (p) {
      p.stumm = !p.stumm;
      p.bis = 0;
      p.el.firstChild.hidden = true;
    }
    return liste();
  } else if (d.melden) {
    const p = andere.get(+d.melden);
    if (p) {
      sag('melden', p.id);
      p.gemeldet = p.stumm = true;
      say(`${p.n} ist gemeldet und für dich stumm. Melden mehrere, muss die Person gehen.`, 4500);
    }
    return liste();
  } else if (d.raus) return verlassen();
  else return;
  $('mpp').hidden = true;
  $('mpb').setAttribute('aria-expanded', false);
};
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') $('mpp').hidden = true;
});
