// main.ts — program entri LENTERA SENJA (Node 22, stdlib saja).
// Menyalin game/ dan screenshots/ dari repo ini ke direktori output
// ($MAKEFUN_OUTPUT_DIR, atau /output di grader) lalu menulis dossier.json
// dengan buildDossier dari vendor/makefun-game.ts.
//
// Jalankan di luar grader:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Gagal cepat dengan pesan jelas bila game/ belum lengkap.
if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html tidak ditemukan — repo belum lengkap.');
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Batas yang dipakai scorer (lihat RULES.txt kit): teks dossier 160 KiB,
// maksimal 4 screenshot @ 256 KiB, game/ maksimal 993 berkas & 48 MiB.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier.json ditulis ke ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier ditolak: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
