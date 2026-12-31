/* Prüft den Raum mit echten Verbindungen. Vorher in einem zweiten Fenster: npm start */
const ADR = process.env.ADR || 'ws://127.0.0.1:8787/raum';
let gut = 0,
  schlecht = 0;
const pruefe = (n, ok, x = '') => (ok ? gut++ : schlecht++, console.log(ok ? 'gut     ' : 'FEHLER  ', n, ok ? '' : x));
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const wer = async (sex = 'm', nr = 7) => {
  const ws = new WebSocket(ADR),
    p = { ws, post: [], zu: null };
  ws.onmessage = (e) => p.post.push(e.data === 'pong' ? 'pong' : JSON.parse(e.data));
  ws.onclose = (e) => (p.zu = e.code);
  await new Promise((r) => ((ws.onopen = r), (ws.onerror = () => ((p.fehler = 1), r()))));
  p.sag = (...m) => ws.readyState === 1 && ws.send(JSON.stringify(m));
  p.hat = (a) => p.post.filter((m) => m[0] === a);
  p.sag('hallo', { name: [0, nr], sex, skin: 1, hair: 2, style: 'kurz', fit: { oben: 'd12bio', boes: '<b>' } });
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
  letzte?.[1] === 200 && letzte?.[2] === 0 && letzte?.[9] === '',
  JSON.stringify(letzte),
);
a.sag('satz', 1);
a.sag('satz', 99);
a.sag('geste', 'winken');
a.sag('geste', 'boxen');
await warte(150);
pruefe('nur echte Sätze und Gesten', b.hat('satz').length === 1 && b.hat('geste').length === 1);
b.sag('chat', 'Wie tief geht ihr?');
await warte(200);
pruefe('Chat kommt an', a.hat('chat')[0]?.[2] === 'Wie tief geht ihr?', JSON.stringify(a.post.slice(-3)));
b.sag('chat', 'kaputt');
await warte(150);
pruefe('KI weg: nichts geht durch', a.hat('chat').length === 1 && b.hat('nein')[0]?.[1] === 'pause');
const k = await wer('k', 3);
k.sag('chat', 'hallo');
k.sag('satz', 0);
await warte(200);
pruefe('Kind: kein freier Text, aber Sätze', a.hat('chat').length === 1 && a.hat('satz').some((m) => m[1] === k.hat('da')[0][1]));
pruefe('Kind: Chat nicht angeboten', k.hat('da')[0][3] === false && b.hat('da')[0][3] === true);
a.ws.send('ping');
a.ws.send('{kaputt');
await warte(100);
pruefe('Ping und Unsinn', a.post.includes('pong') && a.zu === null);
k.ws.close();
await warte(200);
pruefe('Gehen wird gemeldet', a.hat('weg').length === 1);
const rest = [];
for (let i = 0; i < 20; i++) rest.push(await wer('m', 10 + i));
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
    .join() === 'pause,link,ton',
  JSON.stringify(b.hat('nein')),
);
await warte(5000);
b.sag('chat', 'boese Sache');
await warte(300);
pruefe('dritter Verstoss: raus', b.zu === 4000 && b.hat('raus').length === 1 && a.hat('chat').length === 1, b.zu);
for (const r of [a, ...rest]) r.ws.close();
await warte(300);
/* Sperre: gleiche Kennung kommt nicht mehr hinein */
const c = await wer();
pruefe('Sperre wirkt', !c.hat('da').length || c.fehler === 1);
console.log(`${gut} gut, ${schlecht} Fehler`);
process.exit(schlecht ? 1 : 0);
