/* Kasse im Laden: Übersicht über alles Angezogene, dann weiter zum echten Checkout auf 5bar.ch */
const KASSE = (() => {
  const SHOP = 'https://5bar.ch/cart/',
    /* Bereich vor und neben der Kasse: x von/bis, z von/bis */
    ORT = [1.2, 6.2, 3.7, 7];
  /* Auswahl je Artikel: f = Farbe, g = Grösse, weg = nicht mitbestellen */
  const wahl = {};
  const nah = () => raum !== 'studio' && pos.x > ORT[0] && pos.x < ORT[1] && pos.z > ORT[2] && pos.z < ORT[3];
  const knopf = '<div><button data-kasse="1">Zur Kasse</button></div>';
  const teile = () => KATALOG.filter((p) => p.u && fitNow()[p.slot] === p.id && VARIANTEN[p.id]);
  const chf = (n) => 'CHF ' + n.toFixed(2);

  /* Stand eines Artikels: gewählte Variante, Preis und ob er mitkommt */
  function stand(p) {
    const V = VARIANTEN[p.id],
      w = (wahl[p.id] ??= { f: V.d || 0, g: V.g?.length > 1 ? -1 : 0, weg: false });
    const da = V.v.some((v) => v[4]),
      frei = (f, g) => V.v.some((v) => v[1] === f && v[2] === g && v[4]);
    if (w.g >= 0 && V.g && !frei(w.f, w.g)) w.g = V.g.length > 1 ? -1 : 0;
    const v = V.v.find((v) => v[1] === w.f && v[2] === w.g && v[4]),
      preise = V.v.filter((v) => v[1] === w.f).map((v) => v[3]);
    return { p, V, w, da, frei, v, preis: v ? v[3] : Math.min(...preise), ab: !v && Math.min(...preise) < Math.max(...preise) };
  }
  const auswahl = (s, art, name, liste, wert, geht) =>
    `<select data-id="${s.p.id}" data-art="${art}" aria-label="${name}: ${s.p.name}">${wert < 0 ? `<option value="-1" selected>${name} wählen</option>` : ''}${liste.map((x, i) => `<option value="${i}"${i === wert ? ' selected' : ''}${geht(i) ? '' : ' disabled'}>${x}${geht(i) ? '' : ' (ausverkauft)'}</option>`).join('')}</select>`;
  function zeile(s) {
    const { p, V, w, da, frei } = s;
    const wahlen = !da
      ? '<em>Zurzeit ausverkauft</em>'
      : w.weg
        ? ''
        : (V.f?.length > 1 ? auswahl(s, 'f', 'Farbe', V.f, w.f, (i) => V.v.some((v) => v[1] === i && v[4])) : '') +
          (V.g?.length > 1 ? auswahl(s, 'g', 'Grösse', V.g, w.g, (i) => frei(w.f, i)) : '');
    return `<li class="${w.weg || !da ? 'weg' : ''}"><img src="${BILD[p.id]}" alt=""><div><b>${p.name}</b><span>${s.ab ? 'ab ' : ''}${chf(s.preis)}</span>${wahlen ? `<p>${wahlen}</p>` : ''}</div>${da ? `<button data-weg="${p.id}" aria-label="${p.name} ${w.weg ? 'doch mitnehmen' : 'nicht mitnehmen'}">${w.weg ? 'Doch' : '×'}</button>` : ''}</li>`;
  }
  function zeichne() {
    const S = teile().map(stand),
      mit = S.filter((s) => s.da && !s.w.weg),
      offen = mit.filter((s) => !s.v);
    $('kaliste').innerHTML = S.length
      ? `<ul>${S.map(zeile).join('')}</ul>`
      : '<p>Du trägst noch nichts von 5bar. Zieh etwas an und komm wieder.</p>';
    $('kasum').hidden = !mit.length;
    $('kasum').innerHTML =
      `<span>Zusammen</span><span>${offen.some((s) => s.ab) ? 'ab ' : ''}${chf(mit.reduce((a, s) => a + s.preis, 0))}</span>`;
    const a = $('kaweiter'),
      ok = mit.length && !offen.length;
    a.hidden = !mit.length;
    a.classList.toggle('zu', !ok);
    a.setAttribute('aria-disabled', String(!ok));
    if (ok) a.href = SHOP + mit.map((s) => s.v[0] + ':1').join(',');
    else a.removeAttribute('href');
    a.textContent = ok ? 'Checkout' : 'Zuerst Grösse wählen';
    $('kainfo').hidden = !mit.length;
  }
  function auf() {
    if (mode !== 'laden') return;
    mode = 'list';
    joy.x = joy.y = 0;
    zeichne();
    $('kasse').hidden = false;
    $('kazu').focus();
  }
  function zu() {
    if ($('kasse').hidden) return;
    $('kasse').hidden = true;
    mode = 'laden';
  }
  $('kasse').onchange = (e) => {
    const d = e.target.dataset;
    if (!d.art) return;
    wahl[d.id][d.art] = +e.target.value;
    zeichne();
    $('kasse').querySelector(`[data-id="${d.id}"][data-art="${d.art}"]`)?.focus();
  };
  $('kasse').onclick = (e) => {
    const id = e.target.dataset.weg;
    if (id) {
      wahl[id].weg = !wahl[id].weg;
      zeichne();
      $('kasse').querySelector(`[data-weg="${id}"]`)?.focus();
    } else if (e.target === $('kasse') || e.target.id === 'kazu') zu();
    else if (e.target.id === 'kaweiter' && !e.target.hasAttribute('href'))
      $('kasse').querySelector('select:has(option[value="-1"])')?.focus();
  };
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') zu();
  });
  return { nah, knopf, auf, zu };
})();
