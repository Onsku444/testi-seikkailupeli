// HUD: sydämet, kristallit ja avain ruudun yläreunassa, sekä lyhyet ilmoitukset.
import { addSystem, world, on } from './world.js';
import { THEMES, rgba } from './themes.js';
import { STYLE } from '../style.js';

const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
let note = '', noteT = 0;
export function notify(text, seconds = 2) { note = text; noteT = seconds; }
on('note', d => notify(d.text, d.seconds));

function heart(ctx, x, y, full) {
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) if (HEART[r][c] === '#') { ctx.fillStyle = full ? '#ff4d6d' : '#3a2c44'; ctx.fillRect(x + c * 2, y + r * 2, 2, 2); }
  if (full) { ctx.fillStyle = '#ffc2cf'; ctx.fillRect(x + 2, y + 2, 2, 2); }
}
function text(ctx, s, x, y, col = '#fff', align = 'left') {
  ctx.font = '700 14px Silkscreen, "Courier New", monospace'; ctx.textBaseline = 'top'; ctx.textAlign = align;
  ctx.fillStyle = '#000'; ctx.fillText(s, x + 1, y + 1); ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.textAlign = 'left';
}
addSystem({
  order: 90,
  update(dt) { noteT = Math.max(0, noteT - dt); },
  overlay(ctx, player) {
    const th = THEMES[STYLE], h = world.hud, max = player.maxHp ?? 5;
    for (let i = 0; i < max; i++) heart(ctx, 14 + i * 18, 14, i < (player.hp ?? max));
    if (h.total) { ctx.fillStyle = '#0b0d18'; ctx.fillRect(13, 35, 12, 16); ctx.fillStyle = rgba(th.crystal, 1); ctx.fillRect(15, 37, 8, 12); ctx.fillStyle = '#fff'; ctx.fillRect(15, 37, 3, 5);
      text(ctx, h.crystals + ' / ' + h.total, 32, 37); }
    if (h.key) { ctx.fillStyle = '#0b0d18'; ctx.fillRect(13, 57, 20, 12); ctx.fillStyle = '#ffd23f'; ctx.fillRect(15, 59, 8, 8); ctx.fillRect(23, 62, 8, 2); ctx.fillRect(28, 64, 2, 3); ctx.fillStyle = '#0b0d18'; ctx.fillRect(18, 62, 2, 2); }
    if (noteT > 0) { ctx.globalAlpha = Math.min(1, noteT * 2); text(ctx, note, ctx.canvas.width / 2, ctx.canvas.height - 60, '#fff', 'center'); ctx.globalAlpha = 1; }
  },
});
