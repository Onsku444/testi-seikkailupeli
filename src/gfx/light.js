// Valaistus. Idea: koko ruudun päälle piirretään pimeys, ja jokainen valo leikkaa siihen pehmeän reiän.
// Sen jälkeen valojen kohdalle lisätään vähän väriä (soihtu lämmin, kristalli kylmä).
import { rgba } from './themes.js';

const Q = 4;   // pimeyskerros lasketaan neljäsosan tarkkuudella ja venytetään: nopeampi, ja reunat pehmenevät

export function createLighting(width, height) {
  const lm = document.createElement('canvas');
  lm.width = Math.ceil(width / Q); lm.height = Math.ceil(height / Q);
  const lg = lm.getContext('2d');

  // lights: [{ x, y, r, a, color, tint }] ruudun koordinaateissa. ambient: [punainen, vihreä, sininen, pimeys 0–1].
  function render(ctx, lights, ambient) {
    lg.globalCompositeOperation = 'source-over';
    lg.clearRect(0, 0, lm.width, lm.height);
    lg.fillStyle = `rgba(${ambient[0]},${ambient[1]},${ambient[2]},${ambient[3]})`;
    lg.fillRect(0, 0, lm.width, lm.height);
    lg.globalCompositeOperation = 'destination-out';          // piirto poistaa pimeyttä
    for (const l of lights) {
      const a = l.a ?? 1, g = lg.createRadialGradient(l.x / Q, l.y / Q, 0, l.x / Q, l.y / Q, l.r / Q);
      g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.45, `rgba(0,0,0,${a * 0.72})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      lg.fillStyle = g; lg.fillRect((l.x - l.r) / Q, (l.y - l.r) / Q, l.r * 2 / Q, l.r * 2 / Q);
    }
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(lm, 0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';                 // värit lasketaan yhteen: valo kirkastaa
    for (const l of lights) {
      if (!l.color || !l.tint) continue;
      const r = l.r * 0.92, g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, r);
      g.addColorStop(0, rgba(l.color, l.tint)); g.addColorStop(1, rgba(l.color, 0));
      ctx.fillStyle = g; ctx.fillRect(l.x - r, l.y - r, r * 2, r * 2);
    }
    ctx.restore();
    ctx.imageSmoothingEnabled = false;
  }
  return { render };
}
