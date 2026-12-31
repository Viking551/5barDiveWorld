/* Treffpunkt: was sich alle Teile teilen */
export const Z = {
  ws: null, // Verbindung
  ich: null, // { id, n, chat }, sobald man im Raum ist
  name: '', // Spielname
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
/* mit dem Kopf unter Wasser: kein Chat, nur Handzeichen */
export const unten = () => !!swim && (me.cfg.ob || 0) < 0.5;
/* eigene Sprechblase und Geste */
export const eigen = { bis: 0, el: null, wink: 0, art: '' };
