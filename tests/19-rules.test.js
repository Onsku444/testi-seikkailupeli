export const title = 'Luukku 19: säännöt';
export const target = '../src/rules.js';

export function run(mod, { test, assert }) {
  test('isNear: sama piste on lähellä', () => {
    assert(typeof mod.isNear === 'function', 'funktiota isNear ei ole exportattu');
    assert(mod.isNear(100, 100, 100, 100, 20) === true, 'sama piste ei ollut lähellä');
  });
  test('isNear: etäisyys lasketaan molemmista suunnista (3, 4, 5 -kolmio)', () => {
    assert(mod.isNear(0, 0, 3, 4, 5.1) === true, '(0,0) ja (3,4) ovat 5 päässä, raja 5.1');
    assert(mod.isNear(0, 0, 3, 4, 4.9) === false, '(0,0) ja (3,4) ovat 5 päässä, raja 4.9');
  });
  test('isNear: pelkkä x tai pelkkä y ei riitä', () => {
    assert(mod.isNear(0, 0, 0, 100, 20) === false, 'sama x, mutta y 100 päässä'); assert(mod.isNear(0, 0, 100, 0, 20) === false, 'sama y, mutta x 100 päässä');
  });
  test('isNear toimii myös negatiiviseen suuntaan', () => { assert(mod.isNear(50, 50, 40, 44, 20) === true, 'vasemmalla ylhäällä oleva piste'); });
  test('canOpenDoor: ilman avainta ovi ei aukea', () => {
    assert(typeof mod.canOpenDoor === 'function', 'funktiota canOpenDoor ei ole exportattu');
    assert(mod.canOpenDoor({ crystals: 12, total: 12, key: false }) === false, 'ovi aukesi ilman avainta');
  });
  test('canOpenDoor: avaimella ja kaikilla kristalleilla ovi aukeaa', () => {
    assert(mod.canOpenDoor({ crystals: 12, total: 12, key: true }) === true, 'ovi ei auennut, vaikka kaikki oli kerätty');
  });
}
