/* Prüft den Raum mit echten Verbindungen. Vorher in einem zweiten Fenster: npm start */
const ADR = process.env.ADR || 'ws://127.0.0.1:8787/raum';
let gut = 0,
  schlecht = 0;
const pruefe = (n, ok, x = '') => (ok ? gut++ : schlecht++, console.log(ok ? 'gut     ' : 'FEHLER  ', n, ok ? '' : x));
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const wer = async (sex = 'm', nr = 7, name = 'Hecht ' + nr) => {
  const ws = new WebSocket(ADR),
    p = { ws, post: [], zu: null };
  ws.onmessage = (e) => p.post.push(e.data === 'pong' ? 'pong' : JSON.parse(e.data));
  ws.onclose = (e) => (p.zu = e.code);
  await new Promise((r) => ((ws.onopen = r), (ws.onerror = () => ((p.fehler = 1), r()))));
  p.sag = (...m) => ws.readyState === 1 && ws.send(JSON.stringify(m));
  p.hat = (a) => p.post.filter((m) => m[0] === a);
  p.sag('hallo', { name, sex, skin: 1, hair: 2, style: 'kurz', fit: { oben: 'd12bio', boes: '<b>' } });
  await warte(120);
  return p;
};
const a = await wer('m', 1),
  b = await wer('f', 2);
pruefe('Begrüssung mit Name', a.hat('da')[0]?.[2] === 'Hecht 1', JSON.stringify(a.post));
pruefe('B sieht A', b.hat('da')[0]?.[4]?.length === 1);
pruefe('A sieht B kommen', a.hat('neu')[0]?.[2] === 'Hecht 2');
pruefe('Kleider geprüft', JSON.stringify(a.hat('neu')[0]?.[3]?.fit) === '{"oben":"d12bio"}', JSON.stringify(a.hat('neu')));
a.sag('p', 5, 1, 9, 0.5, 2, 0, 0, 0, 'see');
a.sag('p', 9999, 'x', 9, 0.5, 2, 0, 0, 0, 'mond');
await warte(300);
const letzte = b.hat('p').at(-1)?.[1]?.[0];
pruefe(
  'Position kommt an und ist begrenzt',
  letzte?.[1] === 300 && letzte?.[2] === 0 && letzte?.[9] === '',
  JSON.stringify(letzte),
);
a.sag('satz', 1);
a.sag('satz', 99);
a.sag('geste', 'winken');
a.sag('geste', 'boxen');
await warte(150);
pruefe('nur echte Sätze und Gesten', b.hat('satz').length === 1 && b.hat('geste').length === 1);
b.sag('chat', 'zu weit weg');
await warte(150);
pruefe('niemand in der Nähe', b.hat('nein')[0]?.[1] === 'leer' && a.hat('chat').length === 0);
a.sag('p', 5, 1, 9, 0, 0, 0, 0, 0, 'see');
b.sag('p', 7, 1, 9, 0, 0, 0, 0, 0, 'see');
b.sag('frage', a.hat('da')[0][1]);
b.sag('tippt');
await warte(150);
pruefe('Einladung und «schreibt»', a.hat('frage').length === 1 && a.hat('tippt').length === 1);
b.sag('chat', 'Wie tief geht ihr?');
await warte(200);
pruefe('Chat kommt an', a.hat('chat')[0]?.[2] === 'Wie tief geht ihr?', JSON.stringify(a.post.slice(-3)));
b.sag('chat', 'kaputt');
await warte(150);
pruefe('KI weg: nichts geht durch', a.hat('chat').length === 1 && b.hat('nein')[1]?.[1] === 'pause');
const k = await wer('k', 3);
k.sag('p', 6, 1, 9, 0, 0, 0, 0, 0, 'see');
k.sag('chat', 'hallo');
k.sag('satz', 0);
await warte(200);
pruefe('Kind: kein freier Text, aber Sätze', a.hat('chat').length === 1 && a.hat('satz').some((m) => m[1] === k.hat('da')[0][1]));
a.sag('chat', 'Sieht das ein Kind?');
await warte(150);
pruefe('Kind liest keinen freien Text', k.hat('chat').length === 0 && b.hat('chat').some((m) => m[2].startsWith('Sieht')));
/* unter Wasser nur Handzeichen */
{
  const [n1, n2, n3] = [a.hat('chat').length, b.hat('chat').length, a.hat('geste').length];
  b.sag('p', 5, -8, -20, 0, 0, 1, 0, 1, 'see');
  await warte(200);
  b.sag('chat', 'hoert mich wer');
  b.sag('satz', 0);
  b.sag('geste', 'ok');
  await warte(200);
  pruefe(
    'Unter Wasser: kein Chat, aber Handzeichen',
    a.hat('chat').length === n1 &&
      b
        .hat('nein')
        .slice(-2)
        .every((m) => m[1] === 'unten') &&
      a.hat('geste').length === n3 + 1 &&
      b.hat('chat').length === n2,
    JSON.stringify(b.post.slice(-4)),
  );
  b.sag('p', 6, 1, 9, 0, 0, 0, 0, 0, 'see');
  await warte(200);
}
pruefe('Kind: Chat nicht angeboten', k.hat('da')[0][3] === false && b.hat('da')[0][3] === true);
for (const [n, soll] of [
  ['Tauchfee Zoé', 'da'],
  ['tauchfee zoé', 'da'],
  ['<b>x', 'form'],
  ['x', 'form'],
  ['5bar Team', 'vergeben'],
  ['Mia', 'vergeben'],
  ['Arschloch', 'ton'],
  ['Sexy Hexy', 'ton'],
  ['0791234567', 'ton'],
  ['boese', 'ton'],
  ['kaputt', 'pause'],
]) {
  const p = await wer('f', 0, n),
    ist = p.hat('da').length ? 'da' : p.hat('name')[0]?.[1];
  pruefe(
    'Name ' + n,
    ist === soll && (n !== 'tauchfee zoé' || p.hat('da')[0][2] === 'tauchfee zoé 2'),
    JSON.stringify(p.post[0]),
  );
  if (n !== 'Tauchfee Zoé') p.ws.close();
  else a.fee = p;
}
a.fee.ws.close();
await warte(100);
a.post = a.post.filter((m) => m[0] !== 'weg');
a.ws.send('ping');
a.ws.send('{kaputt');
await warte(100);
pruefe('Ping und Unsinn', a.post.includes('pong') && a.zu === null);
k.ws.close();
await warte(200);
pruefe('Gehen wird gemeldet', a.hat('weg').length === 1);
const rest = [];
for (let i = 0; i < 20; i++) rest.push(await wer('m', 10 + i));
b.sag('p', 7, 1, 9, 0, 0, 0, 0, 0, 'see');
pruefe(
  'Raum 1 fasst 20, Rest in Raum 2',
  rest.at(-1).hat('da')[0]?.[4].length === 1 && rest[17].hat('da')[0]?.[4].length === 19,
  rest.map((r) => r.hat('da')[0]?.[4].length).join(),
);
for (let i = 0; i < 90; i++) for (let j = 0; j < 3; j++) rest[0].sag('p', i, 0, 0, 0, 0, 0, 0, 0, 'see');
await warte(400);
pruefe('Fluten wird getrennt', rest[0].zu === 4000);
b.sag('chat', 'schau https://boese.ch');
await warte(150);
b.sag('chat', 'du Arschloch');
await warte(150);
pruefe(
  'feste Regeln',
  b
    .hat('nein')
    .map((m) => m[1])
    .filter((g) => g !== 'unten')
    .join() === 'leer,pause,link,ton',
  JSON.stringify(b.hat('nein')),
);
await warte(5000);
b.sag('chat', 'boese Sache');
await warte(300);
pruefe('dritter Verstoss: raus', b.zu === 4000 && b.hat('raus').length === 1 && a.hat('chat').length === 2, b.zu);
for (const r of [a, ...rest]) r.ws.close();
await warte(300);
/* Sperre: gleiche Kennung kommt nicht mehr hinein */
const c = await wer();
pruefe('Sperre wirkt', !c.hat('da').length || c.fehler === 1);
console.log(`${gut} gut, ${schlecht} Fehler`);
process.exit(schlecht ? 1 : 0);
