// Efektit: hiukkaset, ruudun tärähdys, iskun kaari, leijuva pöly ja reunojen tummennus.
// Efektit kuuntelevat tapahtumia ('attack', 'hit', 'pickup' ...), joten muiden tiedostojen ei tarvitse tuntea niitä.
import { addSystem, on, world } from './world.js';
import { THEMES, rgba } from './themes.js';
import { STYLE } from '../style.js';
import { map, TILE_SIZE } from '../map.js';
import { torches, glows } from '../props.js';

const th = () => THEMES[STYLE];
let parts = [], motes = [], slashes = [], shakeAmt = 0, flash = 0, stepT = 0, last = null;

// Luo n hiukkasta kohtaan (x, y). o: { speed, life, col: [r, g, b], size, glow, a (suunta), spread, vy, drag, grav }
export function spawn(x, y, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = (o.a ?? 0) + (Math.random() - 0.5) * (o.spread ?? Math.PI * 2), s = (o.speed ?? 40) * (0.4 + Math.random() * 0.8);
    parts.push({ x: x + (Math.random() - 0.5) * (o.jx ?? 4), y: y + (Math.random() - 0.5) * (o.jy ?? 4), vx: Math.cos(a) * s, vy: Math.sin(a) * s + (o.vy ?? 0),
      life: 0, max: (o.life ?? 0.5) * (0.6 + Math.random() * 0.8), col: o.col ?? [255, 255, 255], size: o.size ?? 2, grav: o.grav ?? 0, glow: !!o.glow, drag: o.drag ?? 1 });
  }
}
export function shake(n) { shakeAmt = Math.max(shakeAmt, n); }

on('attack', d => { slashes.push({ x: d.x, y: d.y, a: d.angle, t: 0 }); shake(3); spawn(d.x + Math.cos(d.angle) * 22, d.y + Math.sin(d.angle) * 22, 6, { a: d.angle, spread: 1.6, speed: 120, life: 0.25, col: [190, 245, 255], glow: true, drag: 0.9 }); });
on('hit', d => { shake(7); spawn(d.x, d.y, 10, { speed: 150, life: 0.35, col: [255, 120, 120], glow: true, drag: 0.9 }); });
on('kill', d => { shake(9); spawn(d.x, d.y, 26, { speed: 170, life: 0.7, col: [190, 130, 255], glow: true, size: 3, drag: 0.92 }); });
on('hurt', d => { shake(8); flash = 0.25; spawn(d.x, d.y, 12, { speed: 140, life: 0.4, col: [255, 90, 110], glow: true, drag: 0.9 }); });
on('pickup', d => spawn(d.x, d.y, 18, { speed: 110, life: 0.6, col: d.col ?? th().crystal, glow: true, drag: 0.92 }));
on('door', d => { shake(6); spawn(d.x, d.y, 30, { speed: 120, life: 0.8, col: [255, 210, 63], glow: true, drag: 0.93 }); });
on('bossdead', d => { shake(16); spawn(d.x, d.y, 90, { speed: 260, life: 1.4, col: th().glow, glow: true, size: 3, drag: 0.95 }); });

addSystem({
  order: 50,
  update(dt, player) {
    // askelten pöly ja veden roiskeet
    if (last && (last.x !== player.x || last.y !== player.y)) {
      stepT -= dt;
      if (stepT <= 0) {
        const cx = player.x + player.size / 2, by = player.y + player.size, r = Math.floor((by - 3) / TILE_SIZE), c = Math.floor(cx / TILE_SIZE);
        const wet = map[r] && map[r][c] === 2; stepT = wet ? 0.22 : 0.17;
        if (wet) spawn(cx, by - 2, 4, { speed: 30, life: 0.5, col: hex(th().waterHi), vy: -10 }); else spawn(cx, by - 1, 2, { speed: 14, life: 0.45, col: [150, 145, 165], vy: -8 });
      }
    }
    last = { x: player.x, y: player.y };
    for (const t of torches) if (Math.random() < dt * 7) spawn(t[0] * TILE_SIZE + 16, t[1] * TILE_SIZE + 10, 1, { a: -Math.PI / 2, spread: 0.9, speed: 26, life: 0.9, col: th().torch, glow: true, vy: -14 });
    for (const s of glows) if (Math.random() < dt * 1.4) spawn(s[0] * TILE_SIZE + 16, s[1] * TILE_SIZE + 12, 1, { a: -Math.PI / 2, spread: 1.2, speed: 10, life: 1.6, col: th().glow, glow: true, jx: 14 });
    for (const p of parts) { p.life += dt; p.vy += p.grav * dt; const k = Math.pow(p.drag, dt * 60); p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt; }
    parts = parts.filter(p => p.life < p.max);
    for (const s of slashes) s.t += dt; slashes = slashes.filter(s => s.t < 0.24);
    shakeAmt = Math.max(0, shakeAmt - dt * 26); flash = Math.max(0, flash - dt);
  },
  draw(ctx) {
    for (const p of parts) if (!p.glow) { ctx.globalAlpha = 1 - p.life / p.max; ctx.fillStyle = rgba(p.col, 1); ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size); }
    ctx.globalAlpha = 1;
  },
  overlay(ctx, player, camX, camY) {
    const W = ctx.canvas.width, H = ctx.canvas.height, time = world.time;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const p of parts) if (p.glow) { ctx.globalAlpha = Math.max(0, 1 - p.life / p.max); ctx.fillStyle = rgba(p.col, 1); ctx.fillRect(Math.round(p.x - camX), Math.round(p.y - camY), p.size, p.size); }
    while (motes.length < 46) motes.push({ x: Math.random() * W, y: Math.random() * H, ph: Math.random() * 9, s: 4 + Math.random() * 8 });
    for (const m of motes) {
      const x = (((m.x + Math.cos(time * 0.4 + m.ph) * m.s * 3 - camX * 0.6) % W) + W) % W, y = (((m.y + Math.sin(time * 0.3 + m.ph * 2) * m.s * 3 - time * 3 - camY * 0.6) % H) + H) % H;
      const forest = th().laji === 'forest'; if (forest && Math.sin(time * 2 + m.ph * 9) < 0.2) continue;
      ctx.globalAlpha = forest ? 0.8 : 0.14 + 0.12 * Math.sin(time * 1.5 + m.ph * 5); ctx.fillStyle = rgba(th().mote, 1); ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    ctx.globalAlpha = 1; ctx.lineCap = 'round';
    for (const s of slashes) { const t = s.t / 0.24;
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = ['rgba(94,230,255,0.5)', 'rgba(190,245,255,0.8)', 'rgba(255,255,255,0.95)'][i]; ctx.lineWidth = [12, 7, 3][i] * (1 - t * 0.6);
        ctx.beginPath(); ctx.arc(s.x - camX, s.y - camY, 30, s.a - 1.25 + t * 1.2, s.a - 1.25 + t * 1.2 + 1.3); ctx.stroke(); } }
    ctx.restore();
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.85);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    if (flash > 0) { ctx.fillStyle = `rgba(255,40,60,${flash * 0.9})`; ctx.fillRect(0, 0, W, H); }
    // Tärähdys: koko kangasta siirretään sivulla muutaman pikselin verran.
    ctx.canvas.style.transform = shakeAmt > 0.2 ? `translate(${((Math.random() - 0.5) * shakeAmt).toFixed(1)}px, ${((Math.random() - 0.5) * shakeAmt).toFixed(1)}px)` : '';
  },
});
function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
