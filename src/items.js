// Esineet luolassa: kristallit, avain ja lukittu ovi.
// Säännöt tulevat tiedostosta rules.js: isNear päättää, milloin esine on tarpeeksi lähellä, ja canOpenDoor, milloin ovi aukeaa.
import { map, TILE_SIZE, mapChanged } from './map.js';
import { isNear, canOpenDoor } from './rules.js';
import { addSystem, emit, world } from './gfx/world.js';
import { level, onLevelChange } from './level.js';
import { THEMES, rgba } from './gfx/themes.js';
import { STYLE } from './style.js';
import { shadow } from './gfx/pix.js';

// Pelin eteneminen. Tämä tallennetaan luukussa 20.
export const progress = { crystals: [], key: false, doorOpen: false, bossDead: false };
let items = [], hintT = 0;
const center = (c, r) => ({ x: c * TILE_SIZE + TILE_SIZE / 2, y: r * TILE_SIZE + TILE_SIZE / 2 });

export function syncItems() {
  items = []; const d = level.data;
  world.hud.total = d ? d.crystals.length : 0; world.hud.crystals = progress.crystals.length; world.hud.key = progress.key && !progress.doorOpen;
  if (!d) return;
  d.crystals.forEach(([c, r], i) => { if (!progress.crystals.includes(i)) items.push({ type: 'crystal', i, ...center(c, r), ph: i * 1.7 }); });
  if (!progress.key) items.push({ type: 'key', ...center(d.key.col, d.key.row), ph: 0 });
  if (progress.doorOpen && map[d.door.row][d.door.col] === 4) { map[d.door.row][d.door.col] = 0; mapChanged(); }
}
onLevelChange(syncItems);

addSystem({
  order: 10,
  update(dt, player) {
    const d = level.data; if (!d) return;
    const px = player.x + player.size / 2, py = player.y + player.size / 2;
    for (const it of items) {
      if (!isNear(px, py, it.x, it.y, 20)) continue;
      it.got = true;
      if (it.type === 'crystal') { progress.crystals.push(it.i); emit('pickup', { x: it.x, y: it.y }); }
      else { progress.key = true; emit('key', { x: it.x, y: it.y }); emit('pickup', { x: it.x, y: it.y, col: [255, 210, 63] }); }
    }
    if (items.some(i => i.got)) { items = items.filter(i => !i.got); world.hud.crystals = progress.crystals.length; world.hud.key = progress.key && !progress.doorOpen; }
    hintT = Math.max(0, hintT - dt);
    if (!progress.doorOpen) {
      const dc = center(d.door.col, d.door.row);
      if (isNear(px, py, dc.x, dc.y, 40)) {
        if (canOpenDoor({ crystals: progress.crystals.length, total: d.crystals.length, key: progress.key })) {
          progress.doorOpen = true; map[d.door.row][d.door.col] = 0; mapChanged(); world.hud.key = false; emit('door', dc);
        } else if (hintT <= 0) { hintT = 2.5; emit('note', { text: progress.key ? 'Ovi on lukossa, etsi kaikki kristallit' : 'Ovi on lukossa, etsi avain', seconds: 2 }); }
      }
    }
  },
  draw(ctx) {
    const th = THEMES[STYLE];
    for (const it of items) {
      const x = Math.round(it.x), y = Math.round(it.y - 2 + Math.sin(world.time * 2.5 + it.ph) * 3);
      shadow(ctx, it.x, it.y + 11, 6);
      if (it.type === 'crystal') {
        ctx.fillStyle = '#0b0d18'; ctx.fillRect(x - 5, y - 6, 10, 12); ctx.fillRect(x - 3, y - 8, 6, 16);
        ctx.fillStyle = rgba(th.crystal, 1); ctx.fillRect(x - 3, y - 4, 6, 8); ctx.fillRect(x - 1, y - 6, 2, 12);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 3, y - 4, 2, 4); ctx.fillRect(x - 1, y - 6, 2, 2);
      } else {
        ctx.fillStyle = '#0b0d18'; ctx.fillRect(x - 9, y - 7, 12, 12); ctx.fillRect(x + 1, y - 3, 10, 6); ctx.fillRect(x + 5, y + 1, 4, 5);
        ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 7, y - 5, 8, 8); ctx.fillRect(x + 1, y - 1, 8, 2); ctx.fillRect(x + 6, y + 1, 2, 3);
        ctx.fillStyle = '#0b0d18'; ctx.fillRect(x - 4, y - 2, 2, 2); ctx.fillStyle = '#fff2a8'; ctx.fillRect(x - 7, y - 5, 2, 2);
      }
    }
  },
  lights() { const th = THEMES[STYLE]; return items.map(it => it.type === 'crystal' ? { x: it.x, y: it.y, r: 52, a: 0.8, color: th.crystal, tint: 0.34 } : { x: it.x, y: it.y, r: 70, a: 0.9, color: [255, 210, 63], tint: 0.3 }); },
});
