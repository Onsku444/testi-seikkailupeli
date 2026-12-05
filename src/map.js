// Pelin kartta. Jokainen luku on yksi 32 × 32 pikselin ruutu.
// 0 = lattia (niitty), 1 = seinä, 2 = suo
// Kartta on 20 saraketta × 15 riviä. Haku: map[rivi][sarake].

export const TILE_SIZE = 32;

export const map = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

// Ruututyyppien värit.
const COLORS = {
  0: '#9be07a', // lattia: vaaleanvihreä niitty
  1: '#808080', // seinä: harmaa
  2: '#2e5e2a', // suo: tummanvihreä
};
const SWAMP_WAVE_COLOR = '#1b3b18'; // suon aallot: vielä tummempi vihreä

// Piirtää suon aaltokuvion yhteen ruutuun, jonka vasen yläkulma on (x, y).
function drawWaves(ctx, x, y) {
  ctx.strokeStyle = SWAMP_WAVE_COLOR;
  ctx.lineWidth = 2;
  // Kaksi aaltoviivaa, kumpikin kahdesta kaaresta.
  for (const waveY of [y + 11, y + 22]) {
    ctx.beginPath();
    ctx.moveTo(x + 4, waveY);
    ctx.quadraticCurveTo(x + 10, waveY - 4, x + 16, waveY);
    ctx.quadraticCurveTo(x + 22, waveY + 4, x + 28, waveY);
    ctx.stroke();
  }
}

// Piirtää koko kartan: käy läpi jokaisen rivin ja sen jokaisen sarakkeen.
export function drawMap(ctx) {
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      const tile = map[row][col];
      const x = col * TILE_SIZE;
      const y = row * TILE_SIZE;

      ctx.fillStyle = COLORS[tile];
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

      if (tile === 2) drawWaves(ctx, x, y);
    }
  }
}
