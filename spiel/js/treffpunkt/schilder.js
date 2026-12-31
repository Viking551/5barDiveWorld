/* Namen und Sprechblasen über den Köpfen */

const v = V3(0, 0, 0);
/* schon vergebene Plätze in diesem Bild */
export const belegt = [];
export const schild = (n) => {
  const e = document.createElement('div'),
    b = document.createElement('p'),
    s = document.createElement('span');
  b.hidden = true;
  s.textContent = n;
  e.append(b, s);
  e.hidden = true;
  $('mpl').append(e);
  return e;
};
export const reden = (p, text) => {
  p.el.firstChild.textContent = text;
  p.el.firstChild.hidden = false;
  p.bis = t + 3.2 + text.length * 0.06;
};
export const zeigSchild = (p, wurzel, hoch, weit) => {
  if (p.bis && t > p.bis) {
    p.bis = 0;
    p.el.firstChild.hidden = true;
  }
  v.copy(wurzel.position);
  v.y += hoch;
  const d = v.distanceTo(cam.position);
  v.project(cam);
  const da = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.2 && d < (p.bis ? weit * 1.6 : weit) && d > 0.4;
  p.el.hidden = !da;
  if (!da) return;
  /* Sprechblasen rücken nach oben, bis sie niemanden verdecken. Die Nächsten kommen zuerst dran */
  const b = p.el.offsetWidth,
    h = p.el.offsetHeight,
    x = Math.max(b / 2 + 6, Math.min(innerWidth - b / 2 - 6, ((v.x + 1) / 2) * innerWidth));
  let y = ((1 - v.y) / 2) * innerHeight;
  for (let i = 0; i < 6; i++) {
    const s = belegt.find((q) => Math.abs(q.x - x) < (q.b + b) / 2 + 4 && y > q.y - q.h - 4 && y - h < q.y + 4);
    if (!s) break;
    y = s.y - s.h - 5;
  }
  y = Math.max(h + 6, y);
  belegt.push({ x, y, b, h });
  p.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
};
