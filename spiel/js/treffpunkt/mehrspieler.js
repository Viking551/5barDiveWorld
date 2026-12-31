/* Treffpunkt: andere Leute im selben Raum sehen, winken und reden. Hier startet alles.
   Ohne Server (zum Beispiel als einfache Webseite) bleibt alles wie beim Alleinspielen.
     saetze.js       Spielnamen, fertige Sätze, Gesten (auch der Server liest diese Liste)
     hinweis.js      Hinweis zum Chat vor dem Start
     begruessung.js  Frage beim Start
     verbindung.js   Verbindung zum Raum
     mitspieler.js   Figuren bewegen
     aussehen.js     Kleider der anderen
     gesten.js       Winken, Jubeln
     handzeichen.js  Handzeichen unter Wasser, handzeichen-leiste.js die Knöpfe dazu
     schilder.js     Namen und Sprechblasen
     liste.js        Knopf und Fenster
     chat.js         Kärtchen «Chatten» und Live-Chat */
import { Z, andere, eigen } from './zustand.js';
import { tick } from './mitspieler.js';
import { sag, verbinden, aufraeumen } from './verbindung.js';
import './begruessung.js';

let versteckt = 0;
/* wer das Fenster lange weglegt, macht den Platz frei */
document.addEventListener('visibilitychange', () => {
  clearTimeout(versteckt);
  if (document.hidden) {
    if (Z.ich)
      versteckt = setTimeout(() => {
        const s = Z.ws;
        Z.ws = null;
        s?.close();
        aufraeumen();
      }, 120000);
  } else if (Z.gewollt && !Z.ws) {
    Z.versuch = 0;
    verbinden();
  }
});
window.MP = {
  tick,
  andere,
  eigen,
  sag,
  get ich() {
    return Z.ich;
  },
};
