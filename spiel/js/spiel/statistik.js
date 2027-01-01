/* Besucherstatistik mit Google Analytics. Geladen wird erst nach «Annehmen» im ersten Fenster, und nie, wenn als Kind gestartet wurde.
   Solange die Figur ein Kind ist, wird nichts gesendet. Spielname, Chat und Position gehen nie an Google.
   In Google Analytics: Ereignisse mit «dw_» am Anfang, Hostname diveworld.5bar.ch */
const STATISTIK = (() => {
  const ID = 'G-LZLRTFK1QF',
    ORTE = ['diveworld.5bar.ch', 'test.diveworld.pages.dev'],
    RAEUME = {
      '5bar-Shop': 'dw_laden',
      'Design Studio': 'dw_studio',
      'Dusche und Garderobe': 'dw_garderobe',
      Tauchgang: 'dw_tauchguide',
    };
  let wahl = null,
    geladen = false,
    alsKind = false,
    getaucht = false;
  const hier = ORTE.includes(location.hostname),
    darf = () => hier && wahl === 'ja' && !alsKind && save.sex !== 'k',
    gtag = function () {
      dataLayer.push(arguments);
    };
  /* Googles eigener Ausschalter, stoppt auch die automatischen Ereignisse */
  const schalter = () => (window['ga-disable-' + ID] = !darf());
  const sag = (name, werte = {}) => {
    if (geladen && darf()) gtag('event', name, werte);
  };
  const laden = () => {
    schalter();
    if (geladen || !darf()) return;
    geladen = true;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'granted',
    });
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.append(s);
    sag('dw_start', { figur: save.sex === 'f' ? 'Frau' : 'Mann' });
  };
  const knopf = $('stat');
  const zeig = () => {
    knopf.hidden = !hier || alsKind || save.sex === 'k';
    knopf.textContent = wahl === 'ja' ? 'Statistik: an' : 'Statistik: aus';
    knopf.setAttribute('aria-pressed', wahl === 'ja');
  };
  const waehle = (w) => {
    wahl = w;
    if (w === 'ja') laden();
    else {
      schalter();
      /* Cookies von Google wieder löschen */
      for (const c of document.cookie.split(';')) {
        const n = c.split('=')[0].trim();
        if (/^_ga/.test(n))
          for (const d of ['', '; domain=' + location.hostname, '; domain=.5bar.ch'])
            document.cookie = `${n}=; max-age=0; path=/${d}`;
      }
    }
    zeig();
  };
  knopf.onclick = () => waehle(wahl === 'ja' ? 'nein' : 'ja');
  /* Zustimmung aus dem ersten Fenster (treffpunkt/hinweis.js). Kinder werden nicht gefragt und nicht gezählt */
  const fragt = () => hier && !alsKind && save.sex !== 'k';
  document.querySelector('.pick').addEventListener('click', (e) => {
    if (!e.target.dataset.s) return;
    alsKind = e.target.dataset.s === 'k';
    zeig();
  });
  /* Links nach aussen */
  document.addEventListener(
    'click',
    (e) => {
      const a = e.target.closest?.('a[href]');
      if (!a || !/^https?:/.test(a.href) || a.hostname === location.hostname) return;
      if (a.id === 'kaweiter') sag('dw_checkout', { anzahl: a.pathname.split(',').length });
      else if (/(^|\.)5bar\.ch$/.test(a.hostname)) sag('dw_produkt', { seite: a.pathname });
      else sag('dw_partner', { partner: a.hostname });
    },
    true,
  );
  setInterval(() => {
    if (!geladen) return;
    schalter();
    if (!getaucht && swim && pos.y < -1.5) {
      getaucht = true;
      sag('dw_tauchen');
    }
  }, 1000);
  zeig();
  return {
    fragt,
    ja: () => fragt() && waehle('ja'),
    nein: () => fragt() && waehle('nein'),
    sag,
    zeig,
    raum: (name) => RAEUME[name] && sag(RAEUME[name]),
  };
})();
