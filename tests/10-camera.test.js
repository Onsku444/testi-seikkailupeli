export const title = 'Luukku 10: kamera';
export const target = '../src/camera.js';

// Näkymä 640×480, maailma 1280×960.
const VW = 640, VH = 480, WW = 1280, WH = 960;

export function run(mod, { test, assert, assertClose }) {
  test('kamera keskittää kohteen', () => {
    assert(typeof mod.cameraPosition === 'function', 'funktiota cameraPosition ei ole exportattu');
    const c = mod.cameraPosition(640, 480, VW, VH, WW, WH);
    assertClose(c.x, 320, 'x');
    assertClose(c.y, 240, 'y');
  });
  test('kamera pysähtyy vasempaan yläkulmaan', () => {
    const c = mod.cameraPosition(10, 10, VW, VH, WW, WH);
    assertClose(c.x, 0, 'x');
    assertClose(c.y, 0, 'y');
  });
  test('kamera pysähtyy oikeaan alakulmaan', () => {
    const c = mod.cameraPosition(1270, 950, VW, VH, WW, WH);
    assertClose(c.x, 640, 'x');
    assertClose(c.y, 480, 'y');
  });
  test('akselit toimivat erikseen', () => {
    const c = mod.cameraPosition(640, 10, VW, VH, WW, WH);
    assertClose(c.x, 320, 'x');
    assertClose(c.y, 0, 'y');
  });
  test('näkymää pienempi maailma pysyy paikallaan', () => {
    const c = mod.cameraPosition(100, 100, VW, VH, 320, 240);
    assertClose(c.x, 0, 'x');
    assertClose(c.y, 0, 'y');
  });
}
