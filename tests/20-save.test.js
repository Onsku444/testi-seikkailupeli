export const title = 'Luukku 20: tallennus';
export const target = '../src/save.js';

const STATE = { versio: 1, taso: 'luola', x: 120, y: 340, hp: 3, kristallit: [0, 4, 7], avain: true, ovi: false, pomo: false };

export function run(mod, { test, assert }) {
  test('toSave palauttaa tekstin', () => {
    assert(typeof mod.toSave === 'function', 'funktiota toSave ei ole exportattu');
    assert(typeof mod.toSave(STATE) === 'string', 'toSave ei palauttanut tekstiä');
  });
  test('tallennus ja lataus palauttavat saman tilan', () => {
    assert(typeof mod.fromSave === 'function', 'funktiota fromSave ei ole exportattu');
    const back = mod.fromSave(mod.toSave(STATE));
    assert(back && JSON.stringify(back) === JSON.stringify(STATE), 'tila muuttui matkalla: ' + JSON.stringify(back));
  });
  test('fromSave(null) palauttaa null: tallennusta ei ole', () => { assert(mod.fromSave(null) === null, 'piti tulla null'); });
  test('rikkinäinen teksti palauttaa null eikä kaada peliä', () => {
    let out; try { out = mod.fromSave('{tämä ei ole json'); } catch (e) { assert(false, 'fromSave heitti virheen: ' + e.message); }
    assert(out === null, 'piti tulla null, tuli ' + JSON.stringify(out));
  });
  test('väärän version tallennus hylätään', () => {
    assert(mod.fromSave(JSON.stringify({ ...STATE, versio: 2 })) === null, 'versio 2 hyväksyttiin'); assert(mod.fromSave('"moi"') === null, 'pelkkä teksti hyväksyttiin');
    assert(mod.fromSave('null') === null, 'null-tallennus hyväksyttiin');
  });
}
