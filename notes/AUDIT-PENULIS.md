# AUDIT VISUAL PENULIS — LENTERA SENJA

Audit tertulis sendiri oleh agen penulis, sesudah uji main 25/25 lolos dan
sebelum penyerahan ke agen induk. Screenshot diaudit: `screenshots/1-cover.jpg`
s.d. `4-finale.jpg` (render photo mode, 1280×720). Skala contact-sheet juri
diperiksa dengan mengecilkan mental ke 768×480 (cover) — semua label hotspot,
dialog, dan inventaris tetap terbaca (dibuktikan gerbang OCR: 36/36 string
terbaca, skor 78,6–100).

## Temuan & perbaikan (3 ronde)

### Ronde 1 — cacat ditemukan di screenshot pertama
1. **Bar dialog menutupi hotspot bawah.** Bar dialog (lebar 880px, tengah)
   menutupi titik + chip "Laci Meja" dan "Pintu ke Gudang" (ruang lentera)
   serta "Pintu ke Mercusuar" dan kucing (gudang). Nara juga setengah
   tertutup bar dialog di shot 2–3.
   → Perbaikan: bar dialog dipersempit ke 640px kiri-bawah; hotspot bawah
   dipindah (pintu gudang ke tangga, pintu mercusuar ke dinding kiri dengan
   chip di atas titik); kucing dipindah ke (880,600); posisi Nara tiap shot
   digeser ke kanan bar dialog (cover 900, lantern 950, boathouse 1020,
   finale 300). Diverifikasi di render ulang: semua titik + chip terlihat.
2. **Hotspot tanpa wujud.** "Teleskop Tua" dan "Papan Pengumuman" hanya titik
   di atas rumput; "Pintu ke Mercusuar" (gudang) tanpa pintu.
   → Perbaikan: digambar properti vektor di kanvas — teleskop tripod,
   papan pengumuman kayu, pintu kayu gudang. "Pintu ke Gudang" memakai
   tangga spiral sebagai jalurnya (naratif: turun tangga ke pintu belakang).
3. **Ikon inventaris "Ikan Kering" terpotong.** Label 2 kata di slot 56px
   terpotong di tepi ("Ikan Kering" rapat ke batas slot).
   → Diterima setelah cek ulang: label terbaca penuh di render terbaru
   (OCR 90,0). Bukan cacat.
4. **Sorot lentera finale terlalu padat.** Segitiga krem solid menutupi
   mercusuar.
   → Perbaikan: sorot dibuat dua lapis (lembut 0,34 + inti 0,5) + halo di
   pangkal. Sekarang menyapu laut tanpa menutupi menara.
5. **Objective salah di finale.** Masih "Nyalakan lentera sebelum gelap."
   → Perbaikan: `updateObjective()` dipanggil di frame finale:
   "Lentera menyala — perahu-perahu pulang."
6. **Cincin fokus di tombol "Main lagi" pada screenshot finale.**
   → Perbaikan: tombol di-blur khusus di mode foto (fokus keyboard tetap
   aktif saat main sungguhan).
7. **Chip "Tangga Spiral" vs "Pintu ke Gudang" bertumpuk** (ronde 2).
   → Perbaikan: titik tangga dipindah ke (250,380); tidak ada lagi
   tumpang tindih chip di semua shot.

### Ronde 2 — sesudah perbaikan
- Cover: adegan + Nara + Pak Darma + 5 hotspot berlabel + dialog + 2 benda.
  Komposisi: fokus pintu mercusuar kanan, laut kiri, Nara di jalur tengah.
  Bersih, tidak ada elemen tertutup.
- Lantern: 6 hotspot terlihat, Nara di depan meja, dialog buku terbaca.
- Boathouse: 6 hotspot terlihat, kucing + Nara terlihat penuh, minyak
  terlihat sesudah jaring digeser.
- Finale: TAMAT + statistik + sorot lembut + Nara & kucing di bawah panel.

### Ronde 3 — cek akhir (render final)
- Tidak ada elemen tertutup/menimpa di keempat shot.
- Arah/logika adegan: pintu di kanan tebing sesuai lukisan; tangga naik
  sesuai lukisan; jaring di atas drum sesuai lukisan; sorot dari menara
  kiri-atas menyapu ke laut kanan — konsisten dengan lukisan finale.
- Keterbacaan contact-sheet: label chip 14px + dialog 19px tetap terbaca
  di 768×480 (OCR membuktikan).

## Checklist Pre-Delivery ui-ux-pro-max (disesuaikan ke desktop web)
- [x] Tanpa emoji sebagai ikon (ikon benda digambar kanvas; kursor label teks)
- [x] Kontras teks ≥4.5:1 — gerbang axe-core: 0 pelanggaran di 5 halaman
      (mode normal + 4 shot), termasuk aturan color-contrast WCAG 2 AA
- [x] Target klik ≥44px — tombol hotspot 48×48, slot inventaris 56×56,
      tombol dialog/replay ≥44px
- [x] Fokus keyboard terlihat — outline amber 3px di hotspot, slot, tombol
- [x] Reduced-motion dihormati — media query + JS: jalan jadi teleport,
      denyut + ayunan dimatikan, transisi 300ms dihapus
- [x] Urutan fokus mengikuti urutan visual (hotspot → dialog → inventaris)
- [x] Status tidak hanya mengandalkan warna — benda terpilih punya latar
      amber + label "dipilih" (aria-pressed), hotspot punya chip teks
- [x] Tidak ada konten tersembunyi di balik bar tetap (dialog 640px,
      inventaris kanan-bawah, objektif atas-tengah — tidak saling menutup)

## Gerbang akurasi (sebelum serah)
- axe-core (WCAG 2.1 AA): LOLOS — 0 pelanggaran di 5 halaman
  (`tests/axe-gate.mjs`)
- Regresi screenshot antar-build (SSIM + ImageHash): LOLOS — SSIM 1,0000,
  Hamming 0, 0,000% piksel berbeda di 4 frame (`tests/regression.py`).
  Render mode foto deterministik (animasi + denyut dibekukan).
- pixelmatch: LOLOS — 0 piksel berbeda di 4 frame
  (`tests/pixelmatch-gate.mjs`)
- RapidOCR + RapidFuzz: LOLOS — 36/36 string kunci terbaca (skor 78,6–100)
  (`tests/ocr-gate.py`)
- Uji main: 25/25 langkah lolos, 0 page error, 0 console error,
  0 failed request (`tests/playthrough.mjs`)

## Catatan jujur
- Lukisan ruang lentera sudah menampilkan lensa yang bersinar sebelum
  quest selesai (pilihan pelukis). Narasi dialog menjelaskan lentera
  "kosong dan dingin" — ketegangan kecil antara gambar dan teks ini
  diterima karena lensa yang menyala adalah ciri visual ruangan; cahaya
  penuh + dengung hanya muncul sesudah lentera dinyalakan.
- Statistik di frame finale photo mode adalah nilai panggung (6 mnt 42 dtk,
  24 klik, 14 baris) karena mode foto tidak memainkan quest; saat main
  sungguhan statistik dihitung nyata dari permainan.
