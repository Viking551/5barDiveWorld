/* Treffpunkt: was sich alle Teile teilen */
export const Z = {
  ws: null, // Verbindung
  ich: null, // { id, n, chat }, sobald man im Raum ist
  name: null, // [Fisch, Nummer]
  gewollt: false, // will zusammen spielen
  kannMit: false, // es gibt einen Server
  versuch: 0,
  bauUhr: 0,
  sendeUhr: 0,
  gesendet: '',
  kleid: '',
  kleidUhr: 0,
};
/* die anderen: Nummer -> Person */
export const andere = new Map();
/* eigene Sprechblase und Geste */
export const eigen = { bis: 0, el: null, wink: 0, art: '' };
