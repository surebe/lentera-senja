// playthrough.mjs — uji main LENTERA SENJA dari awal sampai TAMAT hanya dengan
// klik, lalu render 4 screenshot final dari photo mode.
// Menulis sendiri untuk entri ini; memakai puppeteer-core (library) + Chrome sistem.
// Jalankan: node tests/playthrough.mjs  (dari root repo lentera-senja)

import http from 'node:http';
import { createReadStream, existsSync, statSync, writeFileSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const puppeteer = require('/home/hatch/workspace/makefun/token-radar/shots-tool/node_modules/puppeteer');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GAME_DIR = join(ROOT, 'game');
const SHOTS_DIR = join(ROOT, 'screenshots');
const PORT = 8471;
const BASE = `http://127.0.0.1:${PORT}`;

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.json': 'application/json',
};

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
const results = { steps: [], pageErrors: [], consoleErrors: [], failedRequests: [] };
function step(name, ok, detail = '') {
  results.steps.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
}

async function main() {
  await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb'],
    defaultViewport: { width: 1280, height: 720 },
  });
  const page = await browser.newPage();
  page.on('pageerror', (e) => results.pageErrors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') results.consoleErrors.push(m.text()); });
  page.on('requestfailed', (r) => results.failedRequests.push(r.url() + ' ' + (r.failure()?.errorText || '')));

  const dlgVisible = () => page.evaluate(() => !document.getElementById('dialogue').classList.contains('hidden'));
  /** Tunggu ketikan dialog selesai (teks stabil 300 ms) sebelum membaca isinya. */
  async function dialogueTextSettled() {
    let prev = '';
    for (let i = 0; i < 30; i++) {
      const cur = await page.evaluate(() => document.getElementById('dialogue-text').textContent);
      if (cur === prev && cur.length > 0) return cur;
      prev = cur;
      await sleep(300);
    }
    return prev;
  }
  async function advanceDialogue() {
    for (let i = 0; i < 40; i++) {
      if (!(await dlgVisible())) return true;
      await page.click('#dialogue').catch(() => {});
      await sleep(220);
    }
    return !(await dlgVisible());
  }
  async function clickHotspot(id) {
    await page.click(`[data-hotspot-id="${id}"]`);
    // Tunggu aksi berjalan (dialog muncul sesudah Nara sampai).
    try {
      await page.waitForFunction(
        () => !document.getElementById('dialogue').classList.contains('hidden'),
        { timeout: 9000 },
      );
    } catch {
      step(`hotspot ${id} membuka dialog`, false, 'tidak ada dialog sesudah 9 dtk');
      return false;
    }
    return true;
  }
  async function clickInventoryByName(name) {
    const ok = await page.evaluate((n) => {
      const btn = [...document.querySelectorAll('.inv-slot')].find((b) => b.getAttribute('aria-label')?.startsWith(n));
      if (!btn) return false;
      btn.click();
      return true;
    }, name);
    await sleep(200);
    return ok;
  }
  const state = () => page.evaluate(() => ({
    scene: window.__lentera.scene,
    flags: window.__lentera.flags,
    inventory: window.__lentera.inventory,
  }));

  // ---- 1. Muat game ----
  await page.goto(BASE + '/', { waitUntil: 'networkidle0', timeout: 20000 });
  await sleep(800);
  step('game termuat tanpa page error', results.pageErrors.length === 0, `${results.pageErrors.length} page error`);
  const s0 = await state();
  step('adegan awal tebing + inventaris 2 benda', s0.scene === 'cliff' && s0.inventory.join() === 'matches,fish', JSON.stringify(s0.inventory));

  // ---- 2. Adegan 1: klik semua hotspot ----
  await clickHotspot('telescope'); await advanceDialogue();
  await clickHotspot('notice'); await advanceDialogue();
  await clickHotspot('darma'); await advanceDialogue();
  let s = await state();
  step('Pak Darma mengingat (talkedDarma)', s.flags.talkedDarma === true);
  await clickHotspot('nest'); await advanceDialogue();
  await clickHotspot('door'); await advanceDialogue(); // terkunci

  // Salah-pakai: ikan pada pintu.
  await clickInventoryByName('Ikan Kering');
  await clickHotspot('door');
  const wrongLine = await dialogueTextSettled();
  await advanceDialogue();
  step('salah-pakai ikan x pintu menjawab satu baris cerita', /tidak makan ikan/.test(wrongLine), wrongLine);
  await page.keyboard.press('Escape');

  // Ikan -> camar -> kunci.
  await clickInventoryByName('Ikan Kering');
  await clickHotspot('nest'); await advanceDialogue();
  s = await state();
  step('camar pergi sesudah diberi ikan', s.flags.fishGiven === true);
  await clickHotspot('nest'); await advanceDialogue();
  s = await state();
  step('kunci kuningan masuk inventaris', s.flags.keyTaken && s.inventory.includes('key'), JSON.stringify(s.inventory));

  // Pintu terbuka -> adegan 2.
  await clickHotspot('door'); await advanceDialogue();
  await sleep(700);
  s = await state();
  step('pintu terbuka, masuk ruang lentera', s.scene === 'lantern' && s.flags.doorOpen);

  // ---- 3. Adegan 2 ----
  await clickHotspot('book'); await advanceDialogue();
  s = await state();
  step('buku catatan dibaca', s.flags.bookRead === true);
  await clickHotspot('drawer'); await advanceDialogue();
  s = await state();
  step('sumbu baru diambil', s.flags.wickTaken && s.inventory.includes('wick'));
  await clickHotspot('stairs'); await advanceDialogue();
  await clickHotspot('window'); await advanceDialogue();
  // Salah-pakai: korek pada lentera sebelum siap.
  await clickInventoryByName('Korek Api');
  await clickHotspot('lens');
  const lensLine = await dialogueTextSettled();
  await advanceDialogue();
  step('salah-pakai korek x lentera (belum siap) menjawab cerita', /belum siap/.test(lensLine), lensLine);
  await page.keyboard.press('Escape');
  await clickHotspot('backdoor'); await advanceDialogue();
  await sleep(700);
  s = await state();
  step('pintu belakang -> gudang perahu', s.scene === 'boathouse');

  // ---- 4. Adegan 3 ----
  await clickHotspot('boat'); await advanceDialogue();
  await clickHotspot('drum'); await advanceDialogue();
  await clickHotspot('seawindow'); await advanceDialogue();
  await clickHotspot('cat'); await advanceDialogue();
  s = await state();
  step('kucing dibelai dan mengingat', s.flags.catPetted === true);
  await clickHotspot('net'); await advanceDialogue();
  s = await state();
  step('jaring digeser, minyak terlihat', s.flags.netMoved === true);
  const oilVisible = await page.evaluate(() => !!document.querySelector('[data-hotspot-id="oilcan"]'));
  step('hotspot minyak muncul sesudah jaring digeser', oilVisible);
  await clickHotspot('oilcan'); await advanceDialogue();
  s = await state();
  step('minyak lentera diambil', s.flags.oilTaken && s.inventory.includes('oil'));
  await clickHotspot('exit'); await advanceDialogue();
  await sleep(700);
  s = await state();
  step('kembali ke ruang lentera', s.scene === 'lantern');

  // ---- 5. Final: isi minyak, pasang sumbu, nyalakan ----
  await clickInventoryByName('Minyak');
  await clickHotspot('lens'); await advanceDialogue();
  s = await state();
  step('minyak dituang ke lentera', s.flags.oilFilled === true);
  await clickInventoryByName('Sumbu');
  await clickHotspot('lens'); await advanceDialogue();
  s = await state();
  step('sumbu terpasang', s.flags.wickInstalled === true);
  await clickInventoryByName('Korek Api');
  await clickHotspot('lens'); await advanceDialogue();
  await sleep(900);
  s = await state();
  const finaleVisible = await page.evaluate(() => !document.getElementById('finale').classList.contains('hidden'));
  step('lentera MENYALA -> layar TAMAT', s.flags.lanternLit === true && finaleVisible, `scene=${s.scene}`);
  const statsText = await page.evaluate(() => document.getElementById('finale-stats').textContent);
  step('statistik tamat tampil', /Waktu main/.test(statsText) && /Jumlah klik/.test(statsText), statsText.replace(/\s+/g, ' ').slice(0, 120));

  // Dialog Pak Darma keadaan akhir (kembali ke tebing via main lagi? cukup cek fungsi).
  const darmaFinal = await page.evaluate(() => {
    // Main lagi, lalu cek state Darma sesudah lentera menyala tidak berlaku di sesi baru;
    // verifikasi lewat restart + cek ulang tidak diperlukan di sini.
    return document.getElementById('finale-title').textContent;
  });
  step('judul layar tamat', darmaFinal === 'TAMAT', darmaFinal);

  // ---- 6. Screenshot dari photo mode ----
  const shots = [
    ['cover', '1-cover.jpg'],
    ['lantern', '2-lantern-room.jpg'],
    ['boathouse', '3-boathouse.jpg'],
    ['finale', '4-finale.jpg'],
  ];
  const shotsJson = {};
  for (const [shot, file] of shots) {
    await page.goto(`${BASE}/?shot=${shot}`, { waitUntil: 'networkidle0', timeout: 20000 });
    await sleep(1200);
    const path = join(SHOTS_DIR, file);
    await page.screenshot({ path, type: 'jpeg', quality: 82 });
    const bytes = statSync(path).size;
    shotsJson[file] = { shot, query: `?shot=${shot}`, bytes };
    step(`screenshot ${file} <= 256 KiB`, bytes <= 262144, `${(bytes / 1024).toFixed(1)} KiB`);
  }
  writeFileSync(join(ROOT, 'shots.json'), JSON.stringify(shotsJson, null, 2) + '\n');

  await browser.close();
  server.close();

  const fails = results.steps.filter((x) => !x.ok).length;
  console.log(`\nRINGKASAN: ${results.steps.length - fails}/${results.steps.length} langkah lolos`);
  console.log(`page errors: ${results.pageErrors.length}, console errors: ${results.consoleErrors.length}, failed requests: ${results.failedRequests.length}`);
  if (results.pageErrors.length) console.log('pageErrors:', results.pageErrors);
  if (results.consoleErrors.length) console.log('consoleErrors:', results.consoleErrors);
  if (results.failedRequests.length) console.log('failedRequests:', results.failedRequests);
  process.exit(fails > 0 || results.pageErrors.length > 0 || results.consoleErrors.length > 0 ? 1 : 0);
}

main().catch((e) => { console.error('UJI GAGAL:', e); server.close(); process.exit(1); });
