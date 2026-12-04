export const title = 'Luukku 4: vektorit';
export const target = '../src/vector.js';

export function run(mod, { test, assert, assertClose }) {
  test('length(3, 4) on 5', () => {
    assert(typeof mod.length === 'function', 'funktiota length ei ole exportattu');
    assertClose(mod.length(3, 4), 5, 'pituus');
  });
  test('length(0, 0) on 0', () => {
    assertClose(mod.length(0, 0), 0, 'pituus');
  });
  test('normalize(3, 4) palauttaa { x: 0.6, y: 0.8 }', () => {
    assert(typeof mod.normalize === 'function', 'funktiota normalize ei ole exportattu');
    const v = mod.normalize(3, 4);
    assertClose(v.x, 0.6, 'x');
    assertClose(v.y, 0.8, 'y');
  });
  test('vinottaisen suunnan pituus on 1 eikä 1.41', () => {
    const v = mod.normalize(1, 1);
    assertClose(Math.hypot(v.x, v.y), 1, 'pituus');
  });
  test('negatiiviset suunnat säilyvät', () => {
    const v = mod.normalize(-5, 0);
    assertClose(v.x, -1, 'x');
    assertClose(v.y, 0, 'y');
  });
  test('nollavektori palauttaa { x: 0, y: 0 } eikä NaN', () => {
    const v = mod.normalize(0, 0);
    assertClose(v.x, 0, 'x');
    assertClose(v.y, 0, 'y');
  });
}
