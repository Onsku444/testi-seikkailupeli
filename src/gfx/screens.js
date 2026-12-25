// Alkuruutu, voittoruutu ja häivytykset. Pelin tila: 'title' (alkuruutu), 'play' (peli käynnissä), 'won' (voitettu).
import { NAME } from '../style.js';
import { on, addSystem, world } from './world.js';
import { THEMES, rgba } from './themes.js';
import { STYLE } from '../style.js';
import { drawSprite } from '../sprite.js';

export const screen = { state: 'title', hasSave: false, onStart: null, fade: 1, playTime: 0, wonT: -1 };
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (screen.state === 'title') {
    if (e.key === 'Enter') begin('new'); else if (k === 'j' && screen.hasSave) begin('continue');
  } else if (screen.state === 'won' && e.key === 'Enter' && screen.wonT > 1) location.reload();
});
function begin(mode) { screen.state = 'play'; screen.fade = 1; screen.playTime = 0; if (screen.onStart) screen.onStart(mode); }
on('gate', () => { screen.fade = 1; });
on('death', () => { screen.fade = 1; });
on('bossdead', () => { screen.wonT = 0; });

function text(ctx, s, x, y, size, col, align = 'center') {
  ctx.font = `700 ${size}px Silkscreen, "Courier New", monospace`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#000'; ctx.fillText(s, x + Math.ceil(size / 12), y + Math.ceil(size / 12)); ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.textAlign = 'left';
}
let stars = null;
// Piirrä ruudut pelin päälle. Kutsutaan draw-funktion lopussa joka ruudunpäivityksellä.
export function drawScreen(ctx, dt = 1 / 60) {
  const W = ctx.canvas.width, H = ctx.canvas.height, th = THEMES[STYLE], t = performance.now() / 1000;
  if (screen.state === 'play') screen.playTime += dt;
  if (screen.wonT >= 0) { screen.wonT += dt; if (screen.wonT > 2.2 && screen.state === 'play') screen.state = 'won'; }
  if (screen.state === 'title') {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05060f'); g.addColorStop(1, rgba(th.ambient.map(v => v * 3 + 10), 1)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (!stars) stars = Array.from({ length: 70 }, () => [Math.random() * W, Math.random() * H, Math.random() * 9]);
    for (const [x, y, ph] of stars) { ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 1.5 + ph); ctx.fillStyle = rgba(th.mote, 1); ctx.fillRect(Math.round(x), Math.round((y + t * 6 * (1 + ph / 9)) % H), 2, 2); }
    ctx.globalAlpha = 1;
    const glow = ctx.createRadialGradient(W / 2, H * 0.6, 0, W / 2, H * 0.6, 170); glow.addColorStop(0, rgba(th.torch, 0.35)); glow.addColorStop(1, rgba(th.torch, 0)); ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2 - 33, H * 0.6 - 44 + Math.sin(t * 2) * 3); ctx.scale(3, 3); drawSprite(ctx, { x: 0, y: 0, size: 22 }); ctx.restore();
    const name = String(NAME || 'Nimetön peli').toUpperCase(), size = Math.max(22, Math.min(54, Math.floor(W * 1.15 / Math.max(8, name.length))));
    text(ctx, name, W / 2, H * 0.24, size, rgba(th.torch, 1));
    text(ctx, 'MOVE WITH WASD OR ARROWS', W / 2, H * 0.70, 14, '#ffffff');
    text(ctx, 'ATTACK WITH SPACE', W / 2, H * 0.745, 14, '#ffffff');
    if (Math.floor(t * 2) % 2) text(ctx, 'ENTER: UUSI PELI', W / 2, H * 0.82, 16, '#ffffff');
    if (screen.hasSave) text(ctx, 'J: JATKA TALLENNUKSESTA', W / 2, H * 0.89, 14, rgba(th.crystal, 1));
  } else if (screen.state === 'won') {
    ctx.fillStyle = 'rgba(3,4,12,0.72)'; ctx.fillRect(0, 0, W, H);
    text(ctx, 'VOITTO', W / 2, H * 0.3, 54, rgba(th.torch, 1));
    const m = Math.floor(screen.playTime / 60), s = Math.floor(screen.playTime % 60);
    text(ctx, `AIKA ${m}:${String(s).padStart(2, '0')}`, W / 2, H * 0.5, 18, '#ffffff');
    if (world.hud.total) text(ctx, `KRISTALLIT ${world.hud.crystals} / ${world.hud.total}`, W / 2, H * 0.58, 18, rgba(th.crystal, 1));
    text(ctx, String(NAME || '').toUpperCase(), W / 2, H * 0.72, 14, '#9a98b0');
    if (screen.wonT > 3 && Math.floor(t * 2) % 2) text(ctx, 'ENTER: ALKURUUTUUN', W / 2, H * 0.86, 14, '#ffffff');
  }
  if (screen.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, screen.fade)})`; ctx.fillRect(0, 0, W, H); screen.fade = Math.max(0, screen.fade - dt * 1.6); }
}
