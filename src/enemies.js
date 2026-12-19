// Viholliset. Tämä tiedosto hoitaa piirron, osumat ja vahingon.
// Se, MITEN vihollinen liikkuu, päätetään tiedostossa rules.js funktiossa enemyStep.
import { map, TILE_SIZE } from './map.js';
import { collides } from './collision.js';
import { enemyStep } from './rules.js';
import { addSystem, emit, world } from './gfx/world.js';
import { level, onLevelChange, respawn } from './level.js';
import { spriteDir } from './sprite.js';
import { mk, outline, shadow } from './gfx/pix.js';

export const enemies = [];
export function spawnEnemy(x, y, hp = 2) { enemies.push({ x, y, w: 20, h: 16, hp, flash: 0, kx: 0, ky: 0, ph: Math.random() * 9 }); }
function reset() { enemies.length = 0; if (level.data) for (const [c, r] of level.data.spawns) spawnEnemy(c * TILE_SIZE + 6, r * TILE_SIZE + 8); }
onLevelChange(reset);

const attackListeners = [];
// Muut lisäosat (pomo) saavat tiedon pelaajan iskusta: fn({ x, y, dx, dy }) kutsutaan jokaisella iskulla.
export function onPlayerAttack(fn) { attackListeners.push(fn); }
// Pelaaja ottaa vahinkoa. Palauttaa true, jos osui (vahingon jälkeen pelaaja on hetken suojassa).
export function hurtPlayer(player, amount = 1) {
  if (player.inv > 0) return false;
  player.hp -= amount; player.inv = 1.1; emit('hurt', { x: player.x + player.size / 2, y: player.y + player.size / 2 });
  if (player.hp <= 0) { emit('death', {}); player.hp = player.maxHp; respawn(player); reset(); }
  return true;
}
function move(e, dx, dy) {
  e.x += dx; if (collides(map, e.x, e.y, e.w, e.h, TILE_SIZE)) e.x -= dx;
  e.y += dy; if (collides(map, e.x, e.y, e.w, e.h, TILE_SIZE)) e.y -= dy;
}
const DV = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
let prevAttack = 0, frames = null;
function build() {
  frames = [0, 1].map(q => { const cv = mk(18, 16), g = cv.getContext('2d'), P = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    P(3 - q, 5 + q, 12 + q * 2, 8 - q, '#3b2a5c'); P(4, 4 + q, 10, 1, '#3b2a5c'); P(5 - q, 4 + q, 3, 1, '#5a4290'); P(4 - q, 6 + q, 2, 3, '#5a4290');
    P(3 - q, 12, 12 + q * 2, 1, '#241a3a'); P(2 - q, 13, 2, 1, '#241a3a'); P(8, 13, 2, 1, '#241a3a'); P(14 + q, 13, 2, 1, '#241a3a');
    P(7, 7 + q, 4, 3, '#16101f'); P(8, 8 + q, 2, 1, '#ff5c5c'); P(8, 7 + q, 1, 1, '#ffd0d0'); return outline(cv); });
}

addSystem({
  order: 20,
  update(dt, player) {
    player.maxHp ??= 5; player.hp ??= player.maxHp; player.inv = Math.max(0, (player.inv ?? 0) - dt); player.attack ??= 0;
    const pcx = player.x + player.size / 2, pcy = player.y + player.size / 2;
    if (player.attack > prevAttack) {                                   // ajastin hyppäsi ylös: isku alkoi juuri
      const [dx, dy] = DV[spriteDir()];
      emit('attack', { x: pcx, y: pcy - 5, angle: Math.atan2(dy, dx) });
      for (const e of enemies) { const ex = e.x + e.w / 2 - pcx, ey = e.y + e.h / 2 - pcy, d = Math.hypot(ex, ey) || 1;
        if (d < 24 || (d < 54 && (ex * dx + ey * dy) / d > 0.2)) { e.hp--; e.flash = 0.15; e.kx = ex / d * 260; e.ky = ey / d * 260; emit('hit', { x: e.x + 10, y: e.y + 8 }); } }
      for (const fn of attackListeners) fn({ x: pcx, y: pcy, dx, dy });
    }
    prevAttack = player.attack;
    for (const e of enemies) {
      e.flash = Math.max(0, e.flash - dt);
      let v = enemyStep(e, player, dt) || { x: 0, y: 0 };
      let vx = Number(v.x) || 0, vy = Number(v.y) || 0; const sp = Math.hypot(vx, vy);
      if (sp > 140) { vx *= 140 / sp; vy *= 140 / sp; }               // vihollisen huippunopeus
      move(e, (vx + e.kx) * dt, (vy + e.ky) * dt); const k = Math.pow(0.002, dt); e.kx *= k; e.ky *= k;
      if (Math.hypot(e.x + e.w / 2 - pcx, e.y + e.h / 2 - pcy) < 20) hurtPlayer(player);
    }
    for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].hp <= 0) { emit('kill', { x: enemies[i].x + 10, y: enemies[i].y + 8 }); enemies.splice(i, 1); }
  },
  draw(ctx) {
    if (!frames) build();
    for (const e of enemies) { shadow(ctx, e.x + 10, e.y + 18, 10);
      if (e.flash > 0) ctx.filter = 'brightness(4)';
      ctx.drawImage(frames[Math.floor(world.time * 3 + e.ph) % 2], Math.round(e.x - 8), Math.round(e.y - 12 + Math.sin(world.time * 4 + e.ph) * 2), 36, 32); ctx.filter = 'none'; }
  },
  lights() { return enemies.map(e => ({ x: e.x + 10, y: e.y + 2, r: 34, a: 0.55, color: [255, 70, 70], tint: 0.3 })); },
});
