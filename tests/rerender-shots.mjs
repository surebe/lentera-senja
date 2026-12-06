// rerender-shots.mjs — render ulang keempat frame photo mode sebagai PNG ke
// /tmp/shots-rerun/ (untuk gerbang regresi: bandingkan dengan screenshots/
// yang di-commit). Ditulis sendiri untuk entri ini.
// Jalankan: node tests/rerender-shots.mjs

import http from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('/home/hatch/workspace/makefun/token-radar/shots-tool/node_modules/puppeteer');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GAME_DIR = join(ROOT, 'game');
const OUT = '/tmp/shots-rerun';
const PORT = 8473;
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
  mkdirSync(OUT, { recursive: true });
  await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
    defaultViewport: { width: 1280, height: 720 },
  });
  const page = await browser.newPage();
  for (const [shot, file] of [['cover', '1-cover'], ['lantern', '2-lantern-room'], ['boathouse', '3-boathouse'], ['finale', '4-finale']]) {
    await page.goto(`${BASE}/?shot=${shot}`, { waitUntil: 'networkidle0', timeout: 20000 });
    await sleep(1200);
    await page.screenshot({ path: join(OUT, file + '.png'), type: 'png' });
    await page.screenshot({ path: join(OUT, file + '.jpg'), type: 'jpeg', quality: 82 });
    console.log('rendered', file);
  }
  await browser.close();
  server.close();
}

main().catch((e) => { console.error('RERENDER GAGAL:', e); server.close(); process.exit(1); });
