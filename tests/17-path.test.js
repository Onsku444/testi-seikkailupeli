export const title = 'Luukku 17: reitinhaku';
export const target = '../src/path.js';

// 0 = lattia, 1 = seinä. Keskellä on seinä, jonka voi kiertää vain alakautta.
const G = [
  [1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 1, 0, 0, 1],
  [1, 0, 0, 1, 0, 0, 1],
  [1, 0, 0, 1, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1],
];

export function run(mod, { test, assert }) {
  test('kohderuudun numero on 0 ja naapurin 1', () => {
    assert(typeof mod.distanceField === 'function', 'funktiota distanceField ei ole exportattu');
    const f = mod.distanceField(G, 1, 1);
    assert(f[1][1] === 0, 'kohteen numero on ' + f[1][1]); assert(f[1][2] === 1 && f[2][1] === 1, 'naapurin numero ei ole 1');
  });
  test('seinän numero on -1', () => { const f = mod.distanceField(G, 1, 1); assert(f[0][0] === -1 && f[2][3] === -1, 'seinä sai numeron'); });
  test('aalto kiertää seinän: ruutuun (4, 1) on 9 askelta, ei 3', () => {
    const f = mod.distanceField(G, 1, 1); assert(f[1][4] === 9, 'saatiin ' + f[1][4]);
  });
  test('umpeen muurattuun ruutuun ei pääse', () => {
    const g = G.map(r => r.slice()); g[4][3] = 1; const f = mod.distanceField(g, 1, 1); assert(f[1][4] === -1, 'saatiin ' + f[1][4]);
  });
  test('stepToward vie aina yhden askeleen lähemmäs ja päätyy perille', () => {
    assert(typeof mod.stepToward === 'function', 'funktiota stepToward ei ole exportattu');
    const f = mod.distanceField(G, 1, 1); let p = { col: 5, row: 1 }, n = 0;
    while (f[p.row][p.col] > 0) { const q = mod.stepToward(f, p.col, p.row); assert(q, 'askelta ei löytynyt kohdasta ' + p.col + ', ' + p.row);
      assert(f[q.row][q.col] === f[p.row][p.col] - 1, 'askel ei vienyt lähemmäs'); p = q; assert(++n < 50, 'reitti ei pääty'); }
    assert(n === 10, 'askelia oli ' + n + ', piti olla 10');
  });
  test('stepToward palauttaa null perillä ja umpikujassa', () => {
    const f = mod.distanceField(G, 1, 1); assert(mod.stepToward(f, 1, 1) === null, 'perillä pitää tulla null'); assert(mod.stepToward(f, 3, 1) === null, 'seinästä pitää tulla null');
  });
}
