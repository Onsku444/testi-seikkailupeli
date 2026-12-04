export const title = 'Luukku 6: törmäykset';
export const target = '../src/collision.js';

// 0 = lattia, 1 = seinä. map[row][col]
const MAP = [
  [1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1],
  [1, 0, 1, 0, 1],
  [1, 0, 0, 0, 1],
  [1, 1, 1, 1, 1],
];
const T = 32;

export function run(mod, { test, assert }) {
  test('isWall tunnistaa seinän ja lattian', () => {
    assert(typeof mod.isWall === 'function', 'funktiota isWall ei ole exportattu');
    assert(mod.isWall(MAP, 0, 0) === true, 'kulma (0, 0) on seinä');
    assert(mod.isWall(MAP, 1, 1) === false, '(1, 1) on lattiaa');
    assert(mod.isWall(MAP, 2, 2) === true, 'keskipilari (2, 2) on seinä');
  });
  test('isWall käyttää järjestystä map[row][col]', () => {
    const wide = [[0, 0, 1]];
    assert(mod.isWall(wide, 2, 0) === true, 'sarake 2, rivi 0 on seinä');
    assert(mod.isWall(wide, 0, 0) === false, 'sarake 0, rivi 0 on lattiaa');
  });
  test('kartan ulkopuoli on seinää', () => {
    assert(mod.isWall(MAP, -1, 2) === true, 'vasen ulkopuoli');
    assert(mod.isWall(MAP, 5, 2) === true, 'oikea ulkopuoli');
    assert(mod.isWall(MAP, 2, -1) === true, 'yläpuoli');
    assert(mod.isWall(MAP, 2, 5) === true, 'alapuoli');
  });
  test('collides: tyhjällä lattialla ei törmää', () => {
    assert(typeof mod.collides === 'function', 'funktiota collides ei ole exportattu');
    assert(mod.collides(MAP, 36, 36, 24, 24, T) === false, '24 px hahmo ruudun (1, 1) sisällä');
  });
  test('collides: reunat saavat koskettaa seinää', () => {
    assert(mod.collides(MAP, 32, 32, 32, 32, T) === false, 'koskettaa ylä- ja vasenta seinää');
    assert(mod.collides(MAP, 96, 96, 32, 32, T) === false, 'koskettaa ala- ja oikeaa seinää');
  });
  test('collides: pikselinkin päällekkäisyys on törmäys', () => {
    assert(mod.collides(MAP, 31, 32, 32, 32, T) === true, 'vasen reuna seinän sisällä');
    assert(mod.collides(MAP, 32, 31, 32, 32, T) === true, 'yläreuna seinän sisällä');
    assert(mod.collides(MAP, 97, 96, 32, 32, T) === true, 'oikea reuna seinän sisällä');
    assert(mod.collides(MAP, 96, 97, 32, 32, T) === true, 'alareuna seinän sisällä');
  });
  test('collides: jokainen kulma tarkistetaan, ei vain vasenta yläkulmaa', () => {
    assert(mod.collides(MAP, 40, 40, 32, 32, T) === true, 'oikea alakulma osuu pilariin');
    assert(mod.collides(MAP, 80, 40, 32, 32, T) === true, 'vasen alakulma osuu pilariin');
  });
  test('collides: ruutua isompi hahmo osuu myös keskeltä', () => {
    assert(mod.collides(MAP, 34, 34, 90, 90, T) === true, 'pilari jää ison hahmon sisään');
  });
}
