// axe-gate.mjs — gerbang aksesibilitas: axe-core di atas game yang sedang berjalan
// (mode normal + keempat frame photo mode). Lolos bila nol pelanggaran
// critical/serious. Ditulis sendiri untuk entri ini; axe-core dipakai sebagai
// library uji dari ~/workspace/tools/imgqa.
// Jalankan: node tests/axe-gate.mjs  (server statis hidup di dalam script)

import http from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('/home/hatch/workspace/makefun/token-radar/shots-tool/node_modules/puppeteer');
const AXE_SRC = readFileSync('/home/hatch/workspace/tools/imgqa/node_modules/axe-core/axe.min.js', 'utf8');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GAME_DIR = join(ROOT, 'game');
const PORT = 8472;
const BASE = `http://127.0.0.1:${PORT}`;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg' };

const server = http.createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, BASE).pathname);
  const file = join(GAME_DIR, path === '/' ? 'index.html' : path);
  if (!file.startsWith(GAME_DIR) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404);
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
  createReadStream(file).pipe(res);
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
    defaultViewport: { width: 1280, height: 720 },
  });
  const page = await browser.newPage();
  const pages = ['', '?shot=cover', '?shot=lantern', '?shot=boathouse', '?shot=finale'];
  let totalBad = 0;
  for (const q of pages) {
    await page.goto(BASE + '/' + q, { waitUntil: 'networkidle0', timeout: 20000 });
    await sleep(900);
    await page.evaluate(AXE_SRC);
    const res = await page.evaluate(async () => {
      const out = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
      });
      return out.violations.map((v) => ({
        id: v.id, impact: v.impact, help: v.help,
        nodes: v.nodes.map((n) => n.target.join(' ')).slice(0, 5),
      }));
    });
    const bad = res.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    const moderate = res.filter((v) => v.impact === 'moderate' || v.impact === 'minor');
    totalBad += bad.length;
    console.log(`\n== ${q || '(mode normal)'}: ${res.length} pelanggaran (${bad.length} critical/serious, ${moderate.length} moderate/minor)`);
    for (const v of res) {
      console.log(`  [${v.impact}] ${v.id}: ${v.help} — ${v.nodes.join(' | ')}`);
    }
  }
  await browser.close();
  server.close();
  console.log(`\nGERBANG AXE: ${totalBad === 0 ? 'LOLOS' : 'GAGAL'} (${totalBad} pelanggaran critical/serious)`);
  process.exit(totalBad === 0 ? 0 : 1);
}

main().catch((e) => { console.error('AXE GAGAL:', e); server.close(); process.exit(1); });
