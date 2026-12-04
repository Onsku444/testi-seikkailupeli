// Aja: node tests/run.mjs
import { runAll } from './runner.js';

const report = await runAll(import.meta.url);
let failed = 0;
for (const entry of report) {
  const mark = entry.status === 'ok' ? 'OK     ' : entry.status === 'pending' ? 'ODOTTAA' : 'VIRHE  ';
  console.log(mark + ' ' + entry.title);
  for (const c of entry.cases) {
    if (c.ok) continue;
    console.log('          - ' + c.name + (entry.status === 'fail' ? ': ' + c.error : ''));
  }
  if (entry.status === 'fail') failed++;
}
process.exit(failed ? 1 : 0);
