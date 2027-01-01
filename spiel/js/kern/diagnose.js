/* Diagnose: schreibt auf diesem Gerät mit, was gerade passiert und wie viel Speicher die Grafik etwa braucht.
   Nach einem Abbruch gibt es daraus einen Bericht zum Kopieren oder Teilen. Von selbst wird nichts verschickt.
   Live-Anzeige: ?debug=1 an die Adresse hängen, ausschalten mit ?debug=0 */
const DIAGNOSE = (() => {
  const VERSION = '2.6.1',
    lies = (k) => {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    schreib = (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch (e) {}
    },
    vorher = lies('diag') || '',
    zeilen = [],
    beginn = performance.now();
  const frage = new URLSearchParams(location.search).get('debug');
  if (frage) schreib('debug', frage);
  const live = lies('debug') === '1';
  let bilder = 0,
    fps = 0,
    uhr = 0,
    anzeige = null,
    hoch = 0;
  /* Schätzung in MB: Bilder in der Grafikkarte, Bilder im Arbeitsspeicher, Formen, Ton */
  const messen = () => {
    const quellen = new Set(),
      formen = new Set();
    let gpu = 0,
      ram = 0,
      geo = 0,
      ton = 0;
    for (const szene of [world, inn, stu, typeof bad === 'undefined' ? null : bad])
      szene?.traverse((o) => {
        const g = o.geometry;
        if (g && !formen.has(g)) {
          formen.add(g);
          for (const k in g.attributes) geo += g.attributes[k].array?.byteLength || 0;
          geo += g.index?.array.byteLength || 0;
        }
        for (const m of o.material ? [].concat(o.material) : [])
          for (const k in m) {
            const x = m[k];
            if (!x?.isTexture || quellen.has(x.source)) continue;
            quellen.add(x.source);
            const i = x.image,
              b = i && i.width ? i.width * i.height * 4 : 0;
            if (i instanceof HTMLCanvasElement) ram += b;
            if (R.properties.get(x).__webglTexture) gpu += (x.userData.bytes || b) * 1.33;
          }
      });
    for (const k in TON.orte) ton += (TON.orte[k].puffer?.length || 0) * (TON.orte[k].puffer?.numberOfChannels || 0) * 4;
    const mb = (v) => Math.round(v / 1e6);
    return { gpu: mb(gpu), ram: mb(ram), geo: mb(geo * 2), ton: mb(ton), summe: mb(gpu + ram + geo * 2 + ton) };
  };
  const notiz = (wo) => {
    let s = '';
    try {
      const m = messen();
      hoch = Math.max(hoch, m.summe);
      s = `${m.summe} MB (Grafik ${m.gpu}, Bilder ${m.ram}, Formen ${m.geo}, Ton ${m.ton}), ${R.info.memory.textures} Bilder, ${R.info.memory.geometries} Formen, ${fps} B/s`;
    } catch (e) {}
    const z = Math.round((performance.now() - beginn) / 1000);
    zeilen.push(`${Math.floor(z / 60)}:${String(z % 60).padStart(2, '0')} ${wo}: ${s}`);
    if (zeilen.length > 16) zeilen.shift();
    schreib('diag', zeilen.join('\n'));
    if (live) {
      if (!anzeige) {
        anzeige = document.createElement('div');
        anzeige.id = 'diaglive';
        document.body.append(anzeige);
      }
      anzeige.textContent = `${VERSION} ${zeilen[zeilen.length - 1]} (höchstens ${hoch} MB)`;
    }
  };
  const geraet = () =>
    [
      `5bar Dive World ${VERSION}`,
      navigator.userAgent.replace(/^Mozilla\/5\.0 /, ''),
      `Bildschirm ${screen.width}x${screen.height} x${devicePixelRatio}, Grafik ${SCHONEN.an ? 'sparsam' : SCHONEN.klein ? 'Handy' : 'voll'}`,
    ].join('\n');
  const bericht = () => `${geraet()}\n\nVor dem Abbruch:\n${vorher || 'nichts aufgezeichnet'}`;
  /* Fenster mit dem Bericht */
  const zeigen = () => {
    document.getElementById('diagfenster')?.remove();
    const e = document.createElement('div'),
      k = document.createElement('div'),
      t = document.createElement('textarea'),
      l = document.createElement('div');
    e.id = 'diagfenster';
    e.setAttribute('role', 'dialog');
    e.setAttribute('aria-label', 'Bericht');
    t.readOnly = true;
    t.value = bericht();
    const b = (text, f) => {
      const q = document.createElement('button');
      q.textContent = text;
      q.onclick = () => f(q);
      l.append(q);
    };
    b('Kopieren', (q) => {
      const ok = () => (q.textContent = 'Kopiert');
      const hand = () => {
        t.select();
        document.execCommand('copy') && ok();
      };
      navigator.clipboard ? navigator.clipboard.writeText(t.value).then(ok, hand) : hand();
    });
    if (navigator.share) b('Teilen', () => navigator.share({ text: t.value }).catch(() => {}));
    b('Schliessen', () => e.remove());
    k.append(t, l);
    e.append(k);
    document.body.append(e);
  };
  return {
    version: VERSION,
    vorher,
    messen,
    notiz,
    zeigen,
    tick: () => {
      bilder++;
      const jetzt = performance.now();
      if (jetzt - uhr < 5000) return;
      fps = Math.round((bilder * 1000) / (jetzt - uhr));
      bilder = 0;
      uhr = jetzt;
      notiz(SCHONEN.wo);
    },
  };
})();
