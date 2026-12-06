// pixelmatch-gate.mjs — gerbang regresi piksel-demi-piksel (pixelmatch) antara
// screenshot yang di-commit (JPEG -> PNG) dan render ulang (PNG).
// Lolos bila piksel berbeda < 0.5% per frame. Ditulis sendiri untuk entri ini;
// pixelmatch dipakai sebagai library uji dari ~/workspace/tools/imgqa.
// Jalankan: node tests/pixelmatch-gate.mjs  (sesudah regression.py menulis
// /tmp/shots-committed-png/ dan rerender-shots.mjs menulis /tmp/shots-rerun/)

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pixelmatch = require('/home/hatch/workspace/tools/imgqa/node_modules/pixelmatch').default;
const { PNG } = require('/home/hatch/workspace/tools/imgqa/node_modules/pngjs');

const FILES = ['1-cover.png', '2-lantern-room.png', '3-boathouse.png', '4-finale.png'];
let fails = 0;
for (const f of FILES) {
  const a = PNG.sync.read(readFileSync(join('/tmp/shots-committed-png', f)));
  const b = PNG.sync.read(readFileSync(join('/tmp/shots-rerun-png', f)));
  const diff = new PNG({ width: a.width, height: a.height });
  const n = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
  const pct = (100 * n) / (a.width * a.height);
  const ok = pct < 0.5;
  fails += ok ? 0 : 1;
  console.log(`${f}: ${n} piksel berbeda (${pct.toFixed(3)}%) -> ${ok ? 'LOLOS' : 'GAGAL'}`);
}
console.log(`\nGERBANG PIXELMATCH: ${fails === 0 ? 'LOLOS' : 'GAGAL'} (${fails} frame gagal)`);
process.exit(fails === 0 ? 0 : 1);
