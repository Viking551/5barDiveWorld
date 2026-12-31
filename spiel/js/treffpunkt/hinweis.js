/* Hinweis zum Chat, einmal bei jedem Start vor der Frage nach dem Spielnamen. Der Text steht in index.html bei «mpv» */
export const hinweis = () =>
  new Promise((ok) => {
    const vorher = mode;
    mode = 'list';
    joy.x = joy.y = 0;
    $('mpv').hidden = false;
    $('mpvok').focus({ preventScroll: true });
    $('mpvok').onclick = () => {
      $('mpv').hidden = true;
      mode = vorher;
      ok();
    };
  });
