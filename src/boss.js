// Pomo luolan salissa. Asetukset tulevat tiedostosta style.js (BOSS) ja vaiheen sääntö tiedostosta rules.js (bossPhase).
import { map, TILE_SIZE } from './map.js';
import { collides } from './collision.js';
import { bossPhase } from './rules.js';
import { BOSS, STYLE } from './style.js';
import { addSystem, emit, on, world } from './gfx/world.js';
import { level, onLevelChange } from './level.js';
import { progress } from './items.js';
import { enemies, spawnEnemy, onPlayerAttack, hurtPlayer } from './enemies.js';
import { THEMES, rgba } from './gfx/themes.js';
import { mk, outline, shadow } from './gfx/pix.js';

let boss = null, shots = [], img = null;
const S = 3, BW = 22, BH = 20;                       // pomon kuva: 22 x 20 pikseliä kolminkertaisena
function reset() {
  shots = []; boss = null; const d = level.data;
  if (!d || progress.bossDead) return;
  const hp = Math.max(1, Math.round(Number(BOSS.hp) || 12));
  boss = { x: d.boss.col * TILE_SIZE - 20, y: d.boss.row * TILE_SIZE - 14, w: 44, h: 36, hp, maxHp: hp, awake: false, flash: 0, t: 1.5, ix: 0, mode: 'walk', mt: 0, dx: 0, dy: 0 };
}
onLevelChange(reset);
on('death', reset);                                 // pelaaja kuoli: pomo palaa alkuun täysin voimin
function build() {
  const cv = mk(BW, BH), g = cv.getContext('2d'), P = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  P(3, 6, 16, 11, '#2a1f4a'); P(5, 4, 12, 2, '#2a1f4a'); P(2, 9, 18, 6, '#2a1f4a'); P(4, 5, 5, 2, '#4a3a86'); P(3, 8, 2, 5, '#4a3a86');
  P(4, 1, 2, 4, '#c9c2e8'); P(16, 1, 2, 4, '#c9c2e8'); P(5, 0, 1, 1, '#ffffff'); P(16, 0, 1, 1, '#ffffff');                 // sarvet
  P(5, 8, 12, 5, '#120d20'); P(6, 9, 3, 2, '#ff5c5c'); P(13, 9, 3, 2, '#ff5c5c'); P(10, 10, 2, 2, '#ffd23f'); P(6, 9, 1, 1, '#ffd0d0'); P(13, 9, 1, 1, '#ffd0d0');
  P(6, 14, 10, 1, '#120d20'); for (let x = 7; x < 16; x += 2) P(x, 14, 1, 2, '#e8e6f0');                                 // hampaat
  P(3, 17, 4, 2, '#1a1330'); P(9, 17, 4, 2, '#1a1330'); P(15, 17, 4, 2, '#1a1330');
  img = outline(cv);
}
function move(dx, dy) {
  boss.x += dx; if (collides(map, boss.x, boss.y, boss.w, boss.h, TILE_SIZE)) { boss.x -= dx; boss.dx = -boss.dx; }
  boss.y += dy; if (collides(map, boss.x, boss.y, boss.w, boss.h, TILE_SIZE)) { boss.y -= dy; boss.dy = -boss.dy; }
}
onPlayerAttack(a => {
  if (!boss || !boss.awake) return;
  const ex = boss.x + boss.w / 2 - a.x, ey = boss.y + boss.h / 2 - a.y, d = Math.hypot(ex, ey) || 1;
  if (d < 40 || (d < 72 && (ex * a.dx + ey * a.dy) / d > 0)) {         // osuma: pomo horjahtaa hetken taaksepäin
    boss.hp--; boss.flash = 0.15; boss.stun = 0.3; boss.kx = ex / d * 200; boss.ky = ey / d * 200; if (boss.mode === 'aim') boss.mode = 'walk'; boss.tx = undefined;   // osuma: pomo arpoo uuden kohteen
    emit('hit', { x: boss.x + boss.w / 2, y: boss.y + boss.h / 2 });
  }
});

addSystem({
  order: 25,
  update(dt, player) {
    if (!boss) return;
    const d = level.data, A = d.arena, pcx = player.x + player.size / 2, pcy = player.y + player.size / 2;
    const inArena = pcx > A.c0 * TILE_SIZE && pcx < (A.c1 + 1) * TILE_SIZE && pcy > A.r0 * TILE_SIZE && pcy < (A.r1 + 1) * TILE_SIZE;
    if (!boss.awake) { if (inArena) { boss.awake = true; emit('note', { text: String(BOSS.nimi || 'Pomo'), seconds: Number(BOSS.nimiAika) || 2.5 }); emit('bosswake', {}); } return; }
    boss.flash = Math.max(0, boss.flash - dt);
    const phase = Math.max(1, Math.min(3, Math.round(Number(bossPhase(boss.hp, boss.maxHp)) || 1))), haste = 1 + 0.35 * (phase - 1);
    const bx = boss.x + boss.w / 2, by = boss.y + boss.h / 2, ex = pcx - bx, ey = pcy - by, dist = Math.hypot(ex, ey) || 1;
    boss.stun = Math.max(0, (boss.stun || 0) - dt);
    if (boss.stun > 0) { move((boss.kx || 0) * dt, (boss.ky || 0) * dt); boss.kx *= 0.9; boss.ky *= 0.9; }
    else if (boss.mode === 'walk') {
      const sp = (Number(BOSS.nopeus) || 55) * haste;
      if (inArena) {                                  // pomo kävelee suoraan arvottuun paikkaan salissa ja arpoo sitten uuden
        boss.wt = (boss.wt || 0) - dt;
        if (boss.tx === undefined || boss.wt <= 0 || Math.hypot(boss.tx - bx, boss.ty - by) < 6) {
          boss.tx = A.c0 * TILE_SIZE + 24 + Math.random() * ((A.c1 - A.c0 + 1) * TILE_SIZE - 48);
          boss.ty = A.r0 * TILE_SIZE + 20 + Math.random() * ((A.r1 - A.r0 + 1) * TILE_SIZE - 40); boss.wt = 3;
        }
        const wx = boss.tx - bx, wy = boss.ty - by, wd = Math.hypot(wx, wy) || 1;
        move(wx / wd * sp * dt, wy / wd * sp * dt);
      }
      else {                                          // pelaaja ei ole salissa: pomo vetäytyy salin keskelle
        const hx = d.boss.col * TILE_SIZE + 2 - bx, hy = d.boss.row * TILE_SIZE + 4 - by, hd = Math.hypot(hx, hy);
        if (hd > 4) move(hx / hd * sp * dt, hy / hd * sp * dt);
      }
      boss.t -= dt;
      if (boss.t <= 0) {
        const list = Array.isArray(BOSS.hyokkaykset) && BOSS.hyokkaykset.length ? BOSS.hyokkaykset : ['ryntays'], kind = BOSS.arvo ? list[Math.floor(Math.random() * list.length)] : list[boss.ix++ % list.length];   // arvo: true = arvotaan listasta
        boss.t = (Number(BOSS.tauko) || 1.8) / haste;
        if (kind === 'ryntays') { boss.mode = 'aim'; boss.mt = 0.6; boss.dx = ex / dist; boss.dy = ey / dist; }
        else if (kind === 'keha') { const n = 8 + phase * 2; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + world.time; shots.push({ x: bx, y: by, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, t: 3 }); } emit('bossshot', {}); }
        else if (kind === 'apurit') { if (enemies.filter(e => e.apuri).length < 4) for (let i = 0; i < 2; i++) { spawnEnemy(bx - 10 + (i ? 46 : -46), by - 8, 1); enemies[enemies.length - 1].apuri = true; } }   // enintään 4 apuria kerrallaan; luolan muut viholliset eivät estä
      }
    } else if (boss.mode === 'aim') { boss.mt -= dt; if (boss.mt <= 0) { boss.mode = 'dash'; boss.mt = 0.45; emit('bossdash', {}); } }
    else { move(boss.dx * 380 * dt, boss.dy * 380 * dt); boss.mt -= dt; if (boss.mt <= 0) boss.mode = 'walk'; }
    if (Math.abs(pcx - bx) < boss.w / 2 + 6 && Math.abs(pcy - by) < boss.h / 2 + 6) hurtPlayer(player);
    for (const s of shots) { s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt;
      if (collides(map, s.x - 3, s.y - 3, 6, 6, TILE_SIZE)) s.t = 0;
      else if (Math.hypot(s.x - pcx, s.y - pcy) < 12) { hurtPlayer(player); s.t = 0; } }
    shots = shots.filter(s => s.t > 0);
    if (!boss) return;                                                 // pelaaja kuoli ja pomo palasi alkuun
    if (boss.hp <= 0) { progress.bossDead = true; world.won = true; emit('bossdead', { x: bx, y: by }); boss = null; shots = []; }
  },
  draw(ctx) {
    if (!boss) return; if (!img) build();
    const cx = boss.x + boss.w / 2, bob = boss.awake ? Math.sin(world.time * 5) * 2 : 0;
    shadow(ctx, cx, boss.y + boss.h + 4, 24);
    if (boss.flash > 0) ctx.filter = 'brightness(4)'; else if (boss.mode === 'aim' && Math.floor(world.time * 16) % 2) ctx.filter = 'brightness(1.8)';
    ctx.drawImage(img, Math.round(cx - BW * S / 2), Math.round(boss.y + boss.h - BH * S + 6 + bob), BW * S, BH * S); ctx.filter = 'none';
    const c = THEMES[STYLE].glow;
    for (const s of shots) { ctx.fillStyle = '#0b0d18'; ctx.fillRect(Math.round(s.x) - 4, Math.round(s.y) - 4, 8, 8); ctx.fillStyle = rgba(c, 1); ctx.fillRect(Math.round(s.x) - 3, Math.round(s.y) - 3, 6, 6); ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(s.x) - 1, Math.round(s.y) - 1, 2, 2); }
  },
  lights() {
    if (!boss) return []; const c = THEMES[STYLE].glow;
    return [{ x: boss.x + boss.w / 2, y: boss.y + boss.h / 2, r: boss.awake ? 120 : 60, a: 0.8, color: [255, 70, 70], tint: 0.28 }, ...shots.map(s => ({ x: s.x, y: s.y, r: 36, a: 0.7, color: c, tint: 0.35 }))];
  },
  overlay(ctx) {
    if (!boss || !boss.awake) return;
    const W = ctx.canvas.width, w = 260, x = (W - w) / 2, y = ctx.canvas.height - 30;
    ctx.fillStyle = '#0b0d18'; ctx.fillRect(x - 3, y - 3, w + 6, 14); ctx.fillStyle = '#3a2c44'; ctx.fillRect(x, y, w, 8);
    ctx.fillStyle = '#ff4d6d'; ctx.fillRect(x, y, Math.round(w * boss.hp / boss.maxHp), 8); ctx.fillStyle = '#ffc2cf'; ctx.fillRect(x, y, Math.round(w * boss.hp / boss.maxHp), 2);
  },
});
