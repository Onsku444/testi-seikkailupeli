// Pikseligrafiikan apurit.
export function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
// Lisää tumman ääriviivan kuvan ympärille.
export function outline(cv, col = [10, 9, 22]) {
  const g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height), o = new Uint8ClampedArray(d.data);
  const a = (x, y) => (x < 0 || y < 0 || x >= cv.width || y >= cv.height) ? 0 : d.data[(y * cv.width + x) * 4 + 3];
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
    if (a(x, y) === 0 && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) { const i = (y * cv.width + x) * 4; o[i] = col[0]; o[i + 1] = col[1]; o[i + 2] = col[2]; o[i + 3] = 255; }
  }
  g.putImageData(new ImageData(o, cv.width, cv.height), 0, 0); return cv;
}
export function shadow(ctx, x, y, w) { ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.4, 0, 0, Math.PI * 2); ctx.fill(); }
