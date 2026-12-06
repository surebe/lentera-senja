# Lentera Senja — The Dusk Lantern

[![Bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/surebe/lentera-senja/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/surebe/lentera-senja/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

Game point-and-click orisinal untuk kompetisi
[Make the best point and click game](https://make.fun/c/best-point-and-click-game-20261206-2000)
di make.fun.

## Cerita

Nara, 17 tahun, magang penjaga mercusuar di Pulau Senja. Sebelum gelap, ia
harus menyalakan lentera besar supaya perahu-perahu nelayan bisa pulang.
Pintu mercusuar terkunci, kuncinya dibawa camar, minyak cadangan tersembunyi
di bawah jaring gudang perahu — dan seekor kucing oren mengawasi semuanya.

## Cara main

Buka `game/index.html` di browser desktop (atau sajikan folder `game/`
lewat server statis apa pun). Tidak butuh jaringan, tidak ada build step.

- **Klik hotspot** — Nara berjalan ke sana, lalu beraksi. Pikiran singkat
  muncul saat klik; jalan dan pakai menjawab sekaligus.
- **Klik benda di inventaris, lalu klik hotspot** untuk memakainya.
  Kombinasi yang salah pun selalu dijawab dengan satu baris cerita.
- **Dialog** — klik bar dialog untuk lanjut (efek ketik bisa dilewati).
- **Keyboard** — Tab pindah hotspot, Enter aktifkan, Esc tutup dialog /
  batal pilih benda, 1–5 pilih cepat inventaris.
- **Mode foto** — `?shot=cover|lantern|boathouse|finale` membingkai adegan.

Quest lengkap: ikan → camar → kunci → pintu → buku catatan → sumbu →
gudang → jaring → minyak → lentera menyala → TAMAT. Pak Darma mengingat
percakapanmu (4 keadaan dialog); kucing mengingat belaianmu.

## Struktur source

Satu berkas satu pekerjaan, nama jelas:

| Berkas | Pekerjaan |
|---|---|
| `game/index.html` | Panggung + HUD (dialog, inventaris, objektif) |
| `game/css/game.css` | Gaya HUD senja (kontras WCAG AA) |
| `game/js/main.js` | Boot, game loop, state, routing klik |
| `game/js/scenes.js` | Definisi 3 adegan + adegan akhir |
| `game/js/dialogue.js` | Bar dialog, ketik, memori NPC, jawaban salah-pakai |
| `game/js/inventory.js` | Strip inventaris + ikon yang digambar kode |
| `game/js/character.js` | Nara, Pak Darma, kucing, camar (vektor kanvas) |
| `game/js/hotspots.js` | Tombol hotspot, kursor berlabel, keyboard |
| `game/js/photomode.js` | Mode foto `?shot=` |
| `game/js/audio.js` | Bunyi sintetis WebAudio (tanpa file audio) |
| `game/js/endings.js` | Adegan akhir + statistik |
| `game/assets/paintings/` | 4 lukisan latar cat minyak 1280×720 |

## Uji

`tests/playthrough.mjs` — main dari awal sampai TAMAT hanya dengan klik
(25 langkah, 0 page error). Gerbang akurasi: axe-core (WCAG), pixelmatch +
SSIM + ImageHash (regresi screenshot), RapidOCR + RapidFuzz (keterbacaan).
Lihat `notes/AUDIT-PENULIS.md`.

## Lisensi

MIT — lihat `LICENSE`.
