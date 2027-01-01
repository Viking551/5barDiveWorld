/* Erstes Fenster bei jedem Start: KI-Filter, Regeln und Cookies. Annehmen startet das Spiel, Ablehnen führt hinaus auf 5bar.ch.
   Der Text steht in index.html bei «mpv» */
export const hinweis = () =>
  new Promise((ok) => {
    const vorher = mode;
    mode = 'list';
    joy.x = joy.y = 0;
    $('mpvst').hidden = !STATISTIK.fragt();
    $('mpv').hidden = false;
    $('mpvok').focus({ preventScroll: true });
    $('mpvok').onclick = () => {
      $('mpv').hidden = true;
      mode = vorher;
      STATISTIK.ja();
      ok();
    };
    $('mpvnein').onclick = () => {
      STATISTIK.nein();
      location.replace('https://5bar.ch/');
    };
  });
