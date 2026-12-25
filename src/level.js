// Kentän vaihto: itse suunniteltu aloitusalue ja siemenluvusta syntyvä luola.
// Kartan ja koristeiden taulukot korvataan paikallaan, joten kaikki tiedostot, jotka ovat tuoneet ne, näkevät uuden kentän.
import { map, START, TILE_SIZE, mapChanged } from './map.js';
import { torches, glows } from './props.js';
import { generateCave } from './cave.js';
import { emit, world } from './gfx/world.js';
import { PORTAAT } from './style.js';

export const level = { name: 'alku', seed: 0, data: null };
const listeners = [];
export function onLevelChange(fn) { listeners.push(fn); }

let home = null;
function load(rows, t, g) {
  map.length = 0; for (const r of rows) map.push(r.slice());
  torches.length = 0; torches.push(...t.map(p => p.slice())); glows.length = 0; glows.push(...g.map(p => p.slice()));
  mapChanged();
}
export function place(player, col, row) { player.x = col * TILE_SIZE + (TILE_SIZE - player.size) / 2; player.y = row * TILE_SIZE + (TILE_SIZE - player.size) / 2; }
function changed(silent) { if (!silent) emit('gate', {}); for (const fn of listeners) fn(level); }

export function enterCave(player, seed, opts = {}, silent = false) {
  if (!home) home = { rows: map.map(r => r.slice()), torches: torches.map(p => p.slice()), glows: glows.map(p => p.slice()) };
  const d = generateCave(seed, { ...opts, cols: home.rows[0].length, rows: home.rows.length });
  load(d.map, d.torches, d.glows);
  level.name = 'luola'; level.seed = seed; level.data = d;
  place(player, d.start.col, d.start.row); changed(silent);
}
export function enterHome(player, silent = false) {
  if (!home) return;
  load(home.rows, home.torches, home.glows);
  level.name = 'alku'; level.data = null;
  let spot = START;                                   // viereen, ei suuaukon päälle: muuten portti laukeaisi heti uudestaan
  for (let r = 0; r < map.length; r++) for (let c = 0; c < map[r].length; c++) if (map[r][c] === 3)
    for (const [dc, dr] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) if (map[r + dr] && map[r + dr][c + dc] === 0) { spot = { col: c + dc, row: r + dr }; break; }
  place(player, spot.col, spot.row); changed(silent);
}
// Suuaukko vie alueelta luolaan ja luolasta takaisin. Käytön jälkeen se on hetken pois päältä (PORTAAT.tauko, style.js).
let lastGate = -Infinity;
export function useGate(player, seed, opts) {
  if (world.time - lastGate < PORTAAT.tauko) return;
  lastGate = world.time;
  if (level.name === 'alku') enterCave(player, seed, opts); else enterHome(player);
}
// Kuoleman jälkeen pelaaja palaa portaiden viereen, joten tauko alkaa silloinkin.
export function respawn(player) { lastGate = world.time; if (level.data) place(player, level.data.start.col, level.data.start.row); else place(player, START.col, START.row); }
