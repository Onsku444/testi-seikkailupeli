// Ruutujen piirto. Kartan luvut: 0 = lattia, 1 = seinä, 2 = vesi tai suo, 3 = luolan suuaukko, 4 = lukittu ovi.
// Koko kartta piirretään kerran muistissa olevalle kankaalle (createTileLayer),
// ja peli kopioi siitä valmiin kuvan joka ruudunpäivityksellä. Vain veden liike piirretään joka kerta.
import { hash } from './themes.js';

const tileAt = (map, c, r) => (r < 0 || r >= map.length || c < 0 || c >= map[0].length) ? 1 : map[r][c];
const wall = (map, c, r) => tileAt(map, c, r) === 1;

// Piirtää suorakulmion "isoina pikseleinä": yksi yksikkö on u näytön pikseliä, ruutu on 16 x 16 yksikköä.
function px(g, u, x, y, w, h, col) { g.fillStyle = col; g.fillRect(x * u, y * u, w * u, h * u); }

function paintFloor(g, u, c, r, th) {
  const R = (x, y, w, h, col) => px(g, u, x, y, w, h, col);
  R(0, 0, 16, 16, th.floor);
  for (let i = 0; i < 7; i++) {
    const x = Math.floor(hash(c, r, 10 + i) * 16), y = Math.floor(hash(c, r, 30 + i) * 16);
    R(x, y, hash(c, r, 50 + i) < 0.3 ? 2 : 1, 1, th.specks[i % th.specks.length]);
  }
  if (th.seam) { R(0, 15, 16, 1, th.seam); R(15, 0, 1, 16, th.seam); }
  const k = hash(c, r, 2);
  if (th.laji === 'cave') {
    if (k < 0.16) {                                   // halkeama
      let x = 3 + Math.floor(hash(c, r, 3) * 8), y = 3 + Math.floor(hash(c, r, 4) * 6);
      for (let i = 0; i < 5; i++) { R(x, y, 1, 1, th.decoCol); x += hash(c, r, 60 + i) < 0.5 ? 1 : 0; y += 1; if (hash(c, r, 70 + i) < 0.3) x -= 1; }
    } else if (k < 0.26) {                            // kivi
      const x = 2 + Math.floor(hash(c, r, 5) * 10), y = 3 + Math.floor(hash(c, r, 6) * 9);
      R(x, y, 3, 2, th.specks[1]); R(x, y + 2, 3, 1, th.decoCol); R(x, y, 2, 1, th.accent);
    }
  } else if (th.laji === 'forest') {
    const n = k < 0.5 ? 2 : 3;                        // ruohotupsut
    for (let i = 0; i < n; i++) {
      const x = 1 + Math.floor(hash(c, r, 80 + i) * 12), y = 3 + Math.floor(hash(c, r, 90 + i) * 11);
      R(x, y, 1, 2, th.decoCol); R(x + 1, y - 1, 1, 2, '#6fbf5f'); R(x + 2, y, 1, 2, th.decoCol);
    }
    if (k > 0.9) {                                    // kukka
      const x = 3 + Math.floor(hash(c, r, 7) * 9), y = 4 + Math.floor(hash(c, r, 8) * 8);
      R(x, y, 1, 1, ['#fff3b0', '#ff9fd0', '#ffffff'][Math.floor(hash(c, r, 9) * 3)]); R(x, y + 1, 1, 1, '#3f7a44');
    }
  } else {                                            // metallilevyt ja niitit
    R(0, 0, 16, 1, '#323c50'); R(0, 0, 1, 16, '#323c50');
    R(2, 2, 1, 1, th.decoCol); R(13, 2, 1, 1, th.decoCol); R(2, 13, 1, 1, th.decoCol); R(13, 13, 1, 1, th.decoCol);
    if (k < 0.1) { for (let i = 0; i < 4; i++) R(3 + i * 3, 7, 2, 2, i % 2 ? '#1a202d' : '#c9a227'); }
    else if (k < 0.18) { R(6, 6, 4, 4, '#1a202d'); R(7, 7, 2, 2, th.accent); }
  }
}

function paintWall(g, u, c, r, th, map) {
  const R = (x, y, w, h, col) => px(g, u, x, y, w, h, col);
  // Jos seinän alapuolella on lattiaa, seinästä näkyy etupinta (tiilet). Muuten näkyy vain katto.
  const south = !wall(map, c, r + 1), north = !wall(map, c, r - 1), west = !wall(map, c - 1, r), east = !wall(map, c + 1, r);
  R(0, 0, 16, 16, th.wallTop);
  for (let i = 0; i < 5; i++) R(Math.floor(hash(c, r, 100 + i) * 16), Math.floor(hash(c, r, 110 + i) * (south ? 7 : 16)), 1, 1, i % 2 ? th.wallHi : th.wallLo);
  if (north) R(0, 0, 16, 1, th.wallHi);
  if (west) R(0, 0, 1, south ? 7 : 16, th.wallHi);
  if (east) R(15, 0, 1, south ? 7 : 16, th.wallLo);
  if (!south) return;
  R(0, 6, 16, 1, th.wallHi);
  R(0, 7, 16, 9, th.wallFace);
  for (let row = 0; row < 3; row++) {
    const y = 7 + row * 3, off = (row % 2 ? 4 : 0) + (c % 2 ? 2 : 0);
    R(0, y + 2, 16, 1, th.mortar);
    for (let x = -8 + off % 8; x < 16; x += 8) {
      R(x + 7, y, 1, 2, th.mortar);
      const s = hash(c * 3 + Math.floor((x + 8) / 8), r * 3 + row, 5), x0 = Math.max(0, x), w = Math.min(7, 16 - x0);
      if (s < 0.22) R(x0, y, w, 2, th.wallLo); else if (s > 0.8) R(x0, y, w, 1, th.wallTop);
    }
  }
  R(0, 7, 16, 1, th.wallLo);
  if (th.laji === 'forest') for (let i = 0; i < 5; i++) R(Math.floor(hash(c, r, 120 + i) * 15), 6, 2, 1 + Math.floor(hash(c, r, 130 + i) * 3), th.accent);
  if (th.laji === 'station') { R(0, 11, 16, 1, '#0e1420'); for (let x = 1; x < 16; x += 4) R(x, 11, 2, 1, th.accent); }
}

function paintWater(g, u, c, r, th, map) {
  const R = (x, y, w, h, col) => px(g, u, x, y, w, h, col);
  R(0, 0, 16, 16, th.water);
  if (tileAt(map, c, r - 1) !== 2) R(0, 0, 16, 2, th.shore);
  if (tileAt(map, c - 1, r) !== 2) R(0, 0, 1, 16, th.shore);
  if (tileAt(map, c + 1, r) !== 2) R(15, 0, 1, 16, th.shore);
  if (tileAt(map, c, r + 1) !== 2) R(0, 15, 16, 1, th.waterHi);
}

function paintGate(g, u, c, r, th) {
  const R = (x, y, w, h, col) => px(g, u, x, y, w, h, col);
  paintFloor(g, u, c, r, th);
  R(1, 1, 14, 14, th.mortar); R(2, 2, 12, 12, '#05060c');
  for (let i = 0; i < 4; i++) R(2 + i, 3 + i * 3, 12 - i * 2, 1, th.wallLo);      // portaat alas
  R(1, 1, 14, 1, th.wallHi); R(1, 1, 1, 14, th.wallHi);
  R(6, 12, 4, 2, `rgb(${th.glow[0]},${th.glow[1]},${th.glow[2]})`);              // hehku pohjalla
}

function paintDoor(g, u, c, r, th) {
  const R = (x, y, w, h, col) => px(g, u, x, y, w, h, col);
  paintFloor(g, u, c, r, th);
  R(1, 0, 14, 16, th.mortar); R(2, 1, 12, 14, '#6b4a2e'); R(2, 1, 12, 1, '#8a6238');
  for (let x = 5; x < 14; x += 4) R(x, 1, 1, 14, '#4a3220');                      // lankut
  R(2, 4, 12, 1, th.wallLo); R(2, 11, 12, 1, th.wallLo);                         // raudat
  R(7, 7, 2, 3, '#ffd23f'); R(7, 8, 2, 1, '#11131f');                            // lukko
}

export function createTileLayer(map, tileSize, th) {
  const u = tileSize / 16, rows = map.length, cols = map[0].length;
  const layer = document.createElement('canvas');
  layer.width = cols * tileSize; layer.height = rows * tileSize;
  const g = layer.getContext('2d');
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    g.save(); g.translate(c * tileSize, r * tileSize);
    const t = map[r][c];
    if (t === 1) paintWall(g, u, c, r, th, map);
    else if (t === 2) paintWater(g, u, c, r, th, map);
    else if (t === 3) paintGate(g, u, c, r, th);
    else if (t === 4) paintDoor(g, u, c, r, th);
    else paintFloor(g, u, c, r, th);
    g.restore();
  }
  // Seinät heittävät varjon viereiselle lattialle. Tämä tekee kuvasta syvän.
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (map[r][c] === 1) continue;
    const x = c * tileSize, y = r * tileSize;
    if (r > 0 && wall(map, c, r - 1)) {
      const gr = g.createLinearGradient(0, y, 0, y + 7 * u);
      gr.addColorStop(0, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y, tileSize, 7 * u);
    }
    if (c > 0 && wall(map, c - 1, r)) {
      const gr = g.createLinearGradient(x, 0, x + 4 * u, 0);
      gr.addColorStop(0, 'rgba(0,0,0,0.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y, 4 * u, tileSize);
    }
  }
  return layer;
}

// Veden väreet. time on sekunteja.
export function drawWaterAnim(ctx, map, tileSize, th, time) {
  const u = tileSize / 16;
  for (let r = 0; r < map.length; r++) for (let c = 0; c < map[r].length; c++) {
    if (map[r][c] !== 2) continue;
    const ox = c * tileSize, oy = r * tileSize;
    for (let i = 0; i < 3; i++) {
      const ph = hash(c, r, i);
      const x = Math.floor((((ph + time * 0.12 * (i % 2 ? 1 : -1)) % 1) + 1) % 1 * 13), y = 3 + i * 5 + Math.round(Math.sin(time * 1.6 + ph * 6));
      ctx.globalAlpha = 0.55; ctx.fillStyle = th.waterHi; ctx.fillRect(ox + x * u, oy + y * u, (3 + (i % 2)) * u, u); ctx.globalAlpha = 1;
      if (Math.sin(time * 2.4 + ph * 40) > 0.96) { ctx.fillStyle = '#ffffff'; ctx.fillRect(ox + ((x + 7) % 15) * u, oy + (y + 1) * u, u, u); }
    }
  }
}
