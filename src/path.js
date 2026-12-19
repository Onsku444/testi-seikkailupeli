// Reitinhaku. Ajatus: pelaajan ruudusta lähtee "aalto", joka leviää ruutu kerrallaan joka suuntaan.
// Jokainen ruutu saa numeron: montako askelta siitä on pelaajan luo. Vihollinen kulkee aina pienempään numeroon.
import { map, TILE_SIZE } from './map.js';
import { addSystem } from './gfx/world.js';

// Palauttaa taulukon, jossa field[rivi][sarake] = askelten määrä kohteeseen, tai -1 jos sinne ei pääse.
export function distanceField(grid, col, row, blocks = t => t === 1 || t === 4) {
  const H = grid.length, W = grid[0].length, field = grid.map(r => r.map(() => -1));
  if (row < 0 || row >= H || col < 0 || col >= W || blocks(grid[row][col])) return field;
  const queue = [[col, row]]; field[row][col] = 0;
  for (let i = 0; i < queue.length; i++) {
    const [c, r] = queue[i];
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = c + dc, nr = r + dr;
      if (nr < 0 || nr >= H || nc < 0 || nc >= W || field[nr][nc] >= 0 || blocks(grid[nr][nc])) continue;
      field[nr][nc] = field[r][c] + 1; queue.push([nc, nr]);
    }
  }
  return field;
}

// Naapuriruutu, jonka numero on pienempi kuin oman ruudun. null, jos ollaan perillä tai reittiä ei ole.
export function stepToward(field, col, row) {
  const here = field[row] ? field[row][col] : -1; if (here === undefined || here <= 0) return null;
  let best = null;
  for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const v = field[row + dr] ? field[row + dr][col + dc] : -1;
    if (v !== undefined && v >= 0 && v < here && (!best || v < best.v)) best = { col: col + dc, row: row + dr, v };
  }
  return best && { col: best.col, row: best.row };
}

let field = null, timer = 0;
addSystem({ order: 5, update(dt, player) {
  timer -= dt; if (timer > 0 && field && field.length === map.length) return;
  timer = 0.25;                                                       // kenttä lasketaan uudestaan neljä kertaa sekunnissa
  field = distanceField(map, Math.floor((player.x + player.size / 2) / TILE_SIZE), Math.floor((player.y + player.size / 2) / TILE_SIZE));
} });

// Suunta (pituus 1), johon olion kannattaa lähteä päästäkseen pelaajan luo seiniä kiertäen.
// null, jos reittiä ei ole, pelaaja on yli maxSteps askeleen päässä tai ollaan jo samassa ruudussa.
export function pathDir(obj, maxSteps = 16) {
  if (!field) return null;
  const w = obj.w ?? obj.size ?? 0, h = obj.h ?? obj.size ?? 0, cx = obj.x + w / 2, cy = obj.y + h / 2;
  const col = Math.floor(cx / TILE_SIZE), row = Math.floor(cy / TILE_SIZE), here = field[row] ? field[row][col] : -1;
  if (here === undefined || here <= 0 || here > maxSteps) return null;
  const next = stepToward(field, col, row); if (!next) return null;
  const dx = (next.col + 0.5) * TILE_SIZE - cx, dy = (next.row + 0.5) * TILE_SIZE - cy, d = Math.hypot(dx, dy) || 1;
  return { x: dx / d, y: dy / d };
}
