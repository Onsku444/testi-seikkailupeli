// Pieni testiajuri. Toimii sekä selaimessa (tests/index.html) että Nodessa (node tests/run.mjs).

export const TEST_FILES = ['04-vector.test.js', '06-collision.test.js', '10-camera.test.js', '13-map.test.js', '15-cave.test.js', '17-path.test.js', '19-rules.test.js', '20-save.test.js'];

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'ehto ei toteutunut');
}

function assertClose(actual, expected, msg, eps = 1e-6) {
  if (typeof actual !== 'number' || Number.isNaN(actual) || Math.abs(actual - expected) > eps) {
    throw new Error((msg || 'arvo') + ': odotettiin ' + expected + ', saatiin ' + actual);
  }
}

// Palauttaa listan: { file, title, status: 'ok' | 'fail' | 'pending', cases: [{ name, ok, error }] }
export async function runAll(baseUrl) {
  const report = [];
  for (const file of TEST_FILES) {
    const entry = { file, title: file, status: 'ok', cases: [] };
    let spec;
    try {
      spec = await import(new URL(file, baseUrl).href);
    } catch (e) {
      entry.status = 'fail';
      entry.cases.push({ name: 'testitiedoston lataus', ok: false, error: e.message });
      report.push(entry);
      continue;
    }
    entry.title = spec.title;
    let mod;
    try {
      mod = await import(new URL(spec.target, baseUrl).href);
    } catch (e) {
      entry.status = 'pending';
      entry.cases.push({ name: 'odottaa tiedostoa ' + spec.target.replace('../', ''), ok: false, error: e.message });
      report.push(entry);
      continue;
    }
    const test = (name, fn) => {
      try {
        fn();
        entry.cases.push({ name, ok: true });
      } catch (e) {
        entry.status = 'fail';
        entry.cases.push({ name, ok: false, error: e.message });
      }
    };
    spec.run(mod, { test, assert, assertClose });
    report.push(entry);
  }
  return report;
}
