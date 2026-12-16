export const title = 'Luukku 13: oma kenttä';
export const target = '../src/map.js';

export function run(mod, { test, assert }) {
  const map = mod.map, S = mod.START;
  test('kartta on suorakulmio, vähintään 40 x 30', () => {
    assert(Array.isArray(map) && map.length >= 30, 'rivejä pitää olla vähintään 30, nyt ' + (map && map.length));
    for (let r = 0; r < map.length; r++) assert(map[r].length === map[0].length, 'rivillä ' + r + ' on ' + map[r].length + ' lukua, rivillä 0 on ' + map[0].length);
    assert(map[0].length >= 40, 'sarakkeita pitää olla vähintään 40, nyt ' + map[0].length);
  });
  test('kartan reunat ovat kokonaan seinää', () => {
    const H = map.length, W = map[0].length;
    for (let c = 0; c < W; c++) { assert(map[0][c] === 1, 'ylin rivi, sarake ' + c + ' ei ole seinä'); assert(map[H - 1][c] === 1, 'alin rivi, sarake ' + c + ' ei ole seinä'); }
    for (let r = 0; r < H; r++) { assert(map[r][0] === 1, 'vasen reuna, rivi ' + r + ' ei ole seinä'); assert(map[r][W - 1] === 1, 'oikea reuna, rivi ' + r + ' ei ole seinä'); }
  });
  test('kartassa on tasan yksi luolan suuaukko (luku 3)', () => {
    let n = 0; for (const row of map) for (const t of row) if (t === 3) n++;
    assert(n === 1, 'suuaukkoja on ' + n);
  });
  test('START on exportattu ja osoittaa lattiaruutuun', () => {
    assert(S && Number.isInteger(S.col) && Number.isInteger(S.row), 'map.js:stä puuttuu export const START = { col: ..., row: ... }');
    assert(map[S.row] && map[S.row][S.col] === 0, 'START-ruutu [' + S.col + ', ' + S.row + '] ei ole lattiaa');
  });
  test('aloituspaikasta pääsee kävellen suuaukolle', () => {
    assert(S, 'START puuttuu');
    const seen = map.map(row => row.map(() => false)), todo = [[S.col, S.row]];
    seen[S.row][S.col] = true; let found = false;
    while (todo.length) {
      const [c, r] = todo.pop();
      if (map[r][c] === 3) found = true;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dc, nr = r + dr;
        if (nr < 0 || nr >= map.length || nc < 0 || nc >= map[0].length || seen[nr][nc] || map[nr][nc] === 1) continue;
        seen[nr][nc] = true; todo.push([nc, nr]);
      }
    }
    assert(found, 'suuaukko on seinien takana, sinne ei pääse');
  });
}
