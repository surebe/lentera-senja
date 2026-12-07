# AUDIT VISUAL — LENTERA SENJA versi HD (pengganti v1)
Tanggal: 7 Des 2026. Pemicu: ronde 1 v1 peringkat 1.278/8.041 (skor 609.592);
cacat temuan Udin — karakter + ikon datar seperti stiker di atas latar lukisan.
Perintah pengganti (14:58 WIB): ganti SEMUA aset visual jadi HD, satu gaya menyatu.

## Yang diganti (lapisan visual saja — cerita/logika/quest/dialog/HUD/komposisi utuh)
1. **Karakter + prop = sprite lukisan HD.** 8 gambar generate (gaya storybook oil
   painting yang sama dengan latar, dirujuk dari lukisan latar sendiri):
   Nara, Pak Darma, kucing oren, camar, teleskop kuningan, papan pengumuman,
   pintu papan, + 1 sheet berisi 5 ikon benda (kotak korek + batang menyala,
   ikan kering, kunci kuningan, gulungan sumbu, kaleng minyak). Semua di atas
   magenta pekat → chroma-key (skor min(R,B)−G, feather, despill, trim) →
   PNG transparan di `game/assets/sprites/` (12 berkas, total 1,6 MB).
   Sheet ikon dipisah dengan connected-components (proyeksi kolom gagal:
   ikan + kunci diagonal tumpang-tindih di sumbu x).
2. **Integrasi sprite di character.js**: sprite digambar pada posisi/skala/
   komposisi yang sama persis dengan versi kode; bayangan kontak lembut di
   bawah tiap tokoh; Nara berayun halus mengikuti fase langkah + bob yang
   sama; arah hadap tetap dibalik dengan scale. Gambar kode (yang sudah
   diperbarui jadi bergaya lukis lewat paint.js — tekstur sapuan kuas,
   gradasi cahaya, tepi lukis) tetap hidup sebagai CADANGAN bila sprite
   belum termuat. Ikon inventaris: gambar HD bila termuat, ikon kanvas
   lukis sebagai cadangan; strip dirender ulang saat gambar tiba.
3. **Latar ditajamkan tanpa mengubah komposisi** (hotspot tetap sejajar):
   supersample 2x → unsharp mask → turun ke 1280×720 + grade warna ringan.
   Asli tersimpan di `hd-src/paintings-orig/` (di luar repo).
4. Screenshot diregenerasi dari photo mode game sendiri; render DETERMINISTIK
   (md5 PNG dua kali render identik untuk keempat frame).

## Hasil audit (zoom per frame, dibandingkan dengan v1)
- **1-cover**: Pak Darma kini nelayan lukisan sungguhan (janggut, rompi,
  lengan bersedekap terbaca di zoom 2x); Nara gadis berjubah amber bertekstur
  dengan bayangan kontak membumi; teleskop kuningan bervolume; camar putih
  berbulu di atas sarang ranting; papan pengumuman papan kayu + 2 kertas.
  TIDAK ada sisa elemen datar/stiker. Tepi sprite bersih — tanpa halo magenta.
- **2-lantern-room**: Nara menyatu di samping meja; ikon Kunci + Sumbu lukisan.
- **3-boathouse**: kucing oren berbulu detail di sisi tong; pintu sprite
  (dilebarkan ke 50px) terbaca sebagai pintu papan melengkung berpaku di
  lorong gelap; ikon Korek/Kunci/Sumbu lukisan.
- **4-finale**: Nara + kucing duduk di tebing sebagai figur lukisan;
  sorot lentera + panel TAMAT tidak berubah.
- Ukuran screenshot: 138.713 / 211.666 / 194.075 / 108.734 byte — semua
  ≤ 256 KiB, 1280×720. game/ total 2,5 MB (cap 48 MiB).
- Uji main Playwright: **25/25 langkah lolos, 0 page error, 0 console error**
  (alur penuh sampai TAMAT dengan lapisan sprite aktif).
- Dossier main.ts: dua kali jalan byte-identik.

## Sisa catatan jujur
- Sprite diam: animasi ayunan kaki prosedural v1 digantikan goyangan badan
  halus saat berjalan (screenshot beku tidak terpengaruh; rasa gerak tetap ada).
- Keadaan "kucing dibelai" (mata terpejam di versi kode) tidak punya varian
  sprite — dialog tetap menyampaikan keadaan itu.
