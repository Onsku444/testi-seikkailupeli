export const title = 'Luukku 15: satunnaisluola';
export const target = '../src/cave.js';

function reach(map, c0, r0, blocks) {
  const seen = map.map(row => row.map(() => false)), todo = [[c0, r0]]; seen[r0][c0] = true;
  while (todo.length) { const [c, r] = todo.pop();
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + dc, nr = r + dr;
      if (nr < 0 || nr >= map.length || nc < 0 || nc >= map[0].length || seen[nr][nc] || blocks(map[nr][nc])) continue;
      seen[nr][nc] = true; todo.push([nc, nr]); } }
  return seen;
}

export function run(mod, { test, assert }) {
  const gen = mod.generateCave;
  test('sama siemen tuottaa täsmälleen saman luolan', () => {
    assert(typeof gen === 'function', 'funktiota generateCave ei ole exportattu');
    assert(JSON.stringify(gen(42)) === JSON.stringify(gen(42)), 'kaksi kutsua siemenellä 42 erosivat toisistaan');
  });
  test('eri siemen tuottaa eri luolan', () => {
    assert(JSON.stringify(gen(1).map) !== JSON.stringify(gen(2).map), 'siemenet 1 ja 2 tuottivat saman kartan');
  });
  test('luola on 40 x 30 ja reunat ovat seinää', () => {
    const m = gen(7).map; assert(m.length === 30 && m.every(r => r.length === 40), 'koko on väärä');
    for (let c = 0; c < 40; c++) assert(m[0][c] === 1 && m[29][c] === 1, 'ylä- tai alareunassa aukko, sarake ' + c);
    for (let r = 0; r < 30; r++) assert(m[r][0] === 1 && m[r][39] === 1, 'sivureunassa aukko, rivi ' + r);
  });
  test('kolmekymmentä siementä: jokaisessa luolassa on yksi suuaukko ja yksi ovi, ja kaikki on saavutettavissa', () => {
    for (let seed = 0; seed < 30; seed++) {
      const d = gen(seed, { tiheys: 0.36 + (seed % 5) * 0.045, kierrokset: 2 + (seed % 5), vesi: (seed % 4) * 0.05 }), m = d.map, flat = m.flat();
      assert(flat.filter(t => t === 3).length === 1, 'siemen ' + seed + ': suuaukkoja ei ole tasan yksi');
      assert(flat.filter(t => t === 4).length === 1, 'siemen ' + seed + ': ovia ei ole tasan yksi');
      assert(m[d.start.row][d.start.col] === 0, 'siemen ' + seed + ': aloitusruutu ei ole lattiaa');
      const shut = reach(m, d.start.col, d.start.row, t => t === 1 || t === 4);
      assert(shut[d.front.row][d.front.col], 'siemen ' + seed + ': oven eteen ei pääse');
      assert(shut[d.key.row][d.key.col], 'siemen ' + seed + ': avaimelle ei pääse');
      for (const [c, r] of d.crystals) assert(shut[r][c], 'siemen ' + seed + ': kristalli [' + c + ', ' + r + '] on seinien takana');
      for (const [c, r] of d.spawns) assert(shut[r][c], 'siemen ' + seed + ': vihollinen on seinien takana');
      assert(d.crystals.length >= 8, 'siemen ' + seed + ': kristalleja vain ' + d.crystals.length);
      assert(!shut[d.boss.row][d.boss.col], 'siemen ' + seed + ': pomon saliin pääsee oven ollessa kiinni');
      const open = reach(m, d.start.col, d.start.row, t => t === 1);
      assert(open[d.boss.row][d.boss.col], 'siemen ' + seed + ': pomon saliin ei pääse, vaikka ovi olisi auki');
    }
  });
}
