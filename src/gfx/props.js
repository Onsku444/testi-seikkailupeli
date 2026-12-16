// Koristeet: soihdut seinillä ja hehkuvat kohdat lattialla.
// Paikat annetaan muodossa [sarake, rivi], samoin kuin kartan ruudut.
import { rgba } from './themes.js';

const pos = (p, T, dy) => ({ x: p[0] * T + T / 2, y: p[1] * T + dy * T / 32, ph: (p[0] * 7 + p[1] * 13) % 9 });

function drawTorch(ctx, x, y, th, time, ph) {
  const fl = Math.floor(time * 10 + ph) % 3, c = rgba(th.torch, 1);
  ctx.fillStyle = '#1a1622'; ctx.fillRect(x - 3, y - 2, 6, 8); ctx.fillStyle = '#6b5a4a'; ctx.fillRect(x - 2, y - 2, 4, 6);
  ctx.fillStyle = '#2a2330'; ctx.fillRect(x - 4, y - 4, 8, 3);
  if (th.laji === 'station') { ctx.fillStyle = c; ctx.fillRect(x - 3, y - 12, 6, 8); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y - 10, 2, 4); return; }
  ctx.fillStyle = c; ctx.fillRect(x - 4, y - 10 - fl, 8, 7 + fl); ctx.fillRect(x - 2, y - 14 - fl * 2, 4, 5);
  ctx.fillStyle = '#fff2b0'; ctx.fillRect(x - 2, y - 8, 4, 4); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y - 7, 2, 2);
}

function drawGlow(ctx, x, y, th) {
  const c = rgba(th.glow, 1);
  if (th.laji === 'station') { ctx.fillStyle = '#10151f'; ctx.fillRect(x - 8, y - 4, 16, 8); ctx.fillStyle = c; ctx.fillRect(x - 6, y - 2, 12, 4); ctx.fillStyle = '#fff'; ctx.fillRect(x - 4, y - 1, 8, 2); return; }
  for (const [dx, dy, h] of [[-7, 2, 6], [0, -2, 9], [7, 3, 5]]) {            // kolme sientä
    ctx.fillStyle = '#d8d2c0'; ctx.fillRect(x + dx - 1, y + dy - h + 4, 2, h - 2);
    ctx.fillStyle = c; ctx.fillRect(x + dx - 4, y + dy - h, 8, 4); ctx.fillRect(x + dx - 2, y + dy - h - 2, 4, 2);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x + dx - 2, y + dy - h, 2, 2);
  }
}

// props = { torches: [[sarake, rivi], ...], glows: [[sarake, rivi], ...] }
export function drawProps(ctx, props, th, T, time) {
  for (const p of props.glows || []) { const q = pos(p, T, 18); drawGlow(ctx, Math.round(q.x), Math.round(q.y), th); }
  for (const p of props.torches || []) {
    const q = pos(p, T, 20);
    ctx.save(); ctx.translate(q.x, q.y + 4); ctx.scale(1.5, 1.5); ctx.translate(-q.x, -q.y);
    drawTorch(ctx, Math.round(q.x), Math.round(q.y), th, time, q.ph); ctx.restore();
  }
}

// Valot, jotka koristeet tuottavat (maailman koordinaateissa). sade = { soihtu, hehku } pikseleinä.
export function propLights(props, th, T, time, sade) {
  const out = [];
  for (const p of props.torches || []) { const q = pos(p, T, 20);
    out.push({ x: q.x, y: q.y, r: sade.soihtu + Math.sin(time * 9 + q.ph) * 7 + Math.sin(time * 23 + q.ph) * 4, a: 1, color: th.torch, tint: 0.32 }); }
  for (const p of props.glows || []) { const q = pos(p, T, 14);
    out.push({ x: q.x, y: q.y, r: sade.hehku + Math.sin(time * 2 + q.ph) * 6, a: 0.85, color: th.glow, tint: 0.24 }); }
  return out;
}

// Tarkistaa paikat. Palauttaa listan ongelmista suomeksi; tyhjä lista tarkoittaa, että kaikki on kunnossa.
export function checkProps(props, map) {
  const at = (c, r) => (r < 0 || r >= map.length || c < 0 || c >= map[0].length) ? 1 : map[r][c], bad = [];
  for (const [c, r] of props.torches || []) {
    if (at(c, r) !== 1) bad.push(`Soihtu [${c}, ${r}] ei ole seinäruudussa.`);
    else if (at(c, r + 1) === 1) bad.push(`Soihtu [${c}, ${r}]: seinän alapuolella on toinen seinä, joten etupintaa ei näy.`);
  }
  for (const [c, r] of props.glows || []) if (at(c, r) !== 0) bad.push(`Hehku [${c}, ${r}] ei ole lattiaruudussa.`);
  return bad;
}
