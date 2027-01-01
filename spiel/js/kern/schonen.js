/* Schutz vor Abstürzen: merkt sich auf diesem Gerät, wenn das Spiel mitten im Lauf abgebrochen ist, und schaltet dann
   auf sparsame Grafik (kleinere Bilder und Schatten, weniger Bildpunkte). Fehler stehen zum Abfotografieren unten im Bild.
   Nichts davon verlässt das Gerät. Ausprobieren: ?spar=1 oder ?spar=0 an die Adresse hängen */
const SCHONEN = {
  an: false,
  /* Handy und Tablet: Safari schliesst die Seite bei zu viel Speicher, darum dort immer kleinere Bilder */
  klein: matchMedia('(pointer:coarse)').matches,
  handy: matchMedia('(pointer:coarse)').matches,
  war: '',
  wo: 'Start',
};
{
  const TAG = 864e5,
    lies = (k) => {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    schreib = (k, v) => {
      try {
        v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
      } catch (e) {}
    };
  const frage = new URLSearchParams(location.search).get('spar');
  if (frage === '1') schreib('spar', Date.now());
  if (frage === '0') schreib('spar', null);
  /* steht die Marke noch da, wurde das Spiel letztes Mal nicht normal verlassen */
  const [zeit, wo] = (lies('lauf') || '').split('|');
  if (zeit && Date.now() - zeit < TAG / 4) {
    SCHONEN.war = wo || 'Spiel';
    schreib('spar', Date.now());
  }
  schreib('lauf', null);
  SCHONEN.an = Date.now() - (+lies('spar') || 0) < 14 * TAG;
  if (SCHONEN.an) SCHONEN.klein = true;

  let laeuft = false;
  const marke = () => schreib('lauf', laeuft && !document.hidden ? Date.now() + '|' + SCHONEN.wo : null);
  /* ab jetzt wird gespielt; wo = was gerade passiert, steht nach einem Absturz in der Meldung */
  SCHONEN.start = () => {
    if (!laeuft) setInterval(marke, 10000);
    laeuft = true;
    marke();
  };
  SCHONEN.merk = (wo) => {
    SCHONEN.wo = wo;
    if (laeuft) DIAGNOSE.notiz(wo);
    marke();
  };
  document.addEventListener('visibilitychange', marke);
  addEventListener('pagehide', () => {
    laeuft = false;
    marke();
  });

  /* Meldung unten im Bild */
  const gemeldet = new Set();
  SCHONEN.zeig = (text, knopf, bericht) => {
    let e = document.getElementById('panne');
    if (!e) {
      e = document.createElement('div');
      e.id = 'panne';
      e.setAttribute('role', 'alert');
      document.body.append(e);
    }
    const p = document.createElement('p'),
      b = document.createElement('button');
    p.textContent = text;
    b.textContent = knopf ? 'Neu laden' : 'Schliessen';
    b.onclick = () => (knopf ? location.reload() : e.remove());
    e.replaceChildren(p, b);
    if (bericht) {
      const d = document.createElement('button');
      d.className = 'q';
      d.textContent = 'Bericht ansehen';
      d.onclick = () => DIAGNOSE.zeigen();
      e.append(d);
    }
  };
  SCHONEN.fehler = (wo, e) => {
    const s = `${wo}: ${e?.message || e}`.slice(0, 160);
    if (gemeldet.has(s) || gemeldet.size > 5) return;
    gemeldet.add(s);
    console.error(wo, e);
    const ort = /([\w-]+\.js):(\d+)/.exec(e?.stack || '');
    SCHONEN.zeig(`Hier stimmt etwas nicht. Mach bitte ein Foto davon. ${s}${ort ? ` (${ort[1]} ${ort[2]})` : ''}`);
  };
  addEventListener('error', (e) => e.error && /\/js\//.test(e.filename || '') && SCHONEN.fehler('Fehler', e.error));

  if (SCHONEN.war)
    SCHONEN.zeig(`Das Spiel ist letztes Mal abgebrochen (${SCHONEN.war}). Jetzt läuft es mit sparsamer Grafik.`, false, true);

  /* die Grafikkarte hat aufgegeben: sparsam neu starten */
  document.getElementById('c').addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (document.hidden) return;
    schreib('spar', Date.now());
    SCHONEN.zeig('Die Grafik ist ausgestiegen. Beim Neuladen läuft das Spiel mit sparsamer Grafik weiter.', true);
  });

  /* frisch gemaltes Bild auf dem Handy gleich halb so gross machen, das grosse wird sofort frei */
  SCHONEN.halb = (tx) => {
    const b = tx.image;
    if (!SCHONEN.klein || b.width < 400) return tx;
    const c = document.createElement('canvas');
    c.width = b.width >> 1;
    c.height = b.height >> 1;
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    b.width = b.height = 0;
    tx.image = c;
    return tx;
  };
  /* Handy: Bilder, die in der Grafikkarte sind und sich nicht mehr ändern, aus dem Arbeitsspeicher nehmen */
  SCHONEN.leeren = (szene) => {
    if (!SCHONEN.klein) return;
    const quellen = new Map();
    szene.traverse((o) => {
      for (const m of o.material ? [].concat(o.material) : [])
        for (const k in m) {
          const x = m[k];
          if (!x?.isTexture || !(x.image instanceof HTMLCanvasElement)) continue;
          const da = x.userData.fest && R.properties.get(x).__webglTexture;
          const q = quellen.get(x.source) || { ok: true, L: new Set() };
          q.ok &&= !!da;
          q.L.add(x);
          quellen.set(x.source, q);
        }
    });
    for (const { ok, L } of quellen.values()) {
      if (!ok) continue;
      const c = [...L][0].image;
      for (const x of L) x.userData.bytes = c.width * c.height * 4;
      if (c.width) c.width = c.height = 0;
    }
  };
  /* grosse Bilder halbieren, bevor sie in die Grafikkarte kommen */
  const klein = new WeakSet();
  SCHONEN.bild = (tx) => {
    const b = tx.image;
    if (!SCHONEN.klein || !b || klein.has(b) || !(b.width >= 1024 && b.height >= 256)) return;
    if (!(b instanceof HTMLImageElement || (b instanceof HTMLCanvasElement && !BILDER.offen()))) return;
    const c = document.createElement('canvas');
    c.width = b.width >> 1;
    c.height = b.height >> 1;
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    klein.add(c);
    /* Platz in der Grafikkarte neu anlegen, sonst landet das kleine Bild in einer Ecke des grossen */
    tx.dispose();
    tx.image = c;
    tx.needsUpdate = true;
  };
}
