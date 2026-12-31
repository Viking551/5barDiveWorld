/* Fische aus dem Zugersee als Spielnamen, fertige Sätze und Gesten. Server und Spiel benutzen dieselbe Liste */
export const FISCHE = [
  'Hecht',
  'Egli',
  'Trüsche',
  'Rötel',
  'Felchen',
  'Schleie',
  'Karpfen',
  'Rotauge',
  'Rotfeder',
  'Hasel',
  'Alet',
  'Brachse',
  'Groppe',
  'Forelle',
  'Elritze',
  'Krebs',
];
export const SAETZE = [
  'Hoi zäme!',
  'Kommst du mit abtauchen?',
  'Ja, gerne!',
  'Nein, danke.',
  'Folge mir!',
  'Warte kurz.',
  'Treffen wir uns im Shop?',
  'Cooles Outfit!',
  'Schau mal, ein Hecht!',
  'Alles OK?',
  'Alles OK!',
  'Tschüss, bis bald!',
];
/* unter Wasser gibt es nur Handzeichen, siehe handzeichen.js */
export const ZEICHEN = ['ok', 'problem', 'auf', 'ab', 'stopp', 'schau', 'luft'];
export const GESTEN = ['winken', 'jubeln', 'rutschen', ...ZEICHEN];
