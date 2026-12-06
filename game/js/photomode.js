// photomode.js — mode foto (?shot=cover|lantern|boathouse|finale, opsional &seed=1):
// menempatkan game pada keadaan persis frame itu. Tombol mode foto dan elemen
// debug disembunyikan; dialog + inventaris + label hotspot tetap tampil.
// Screenshot diambil dari mode ini: render asli kode game di browser.

/**
 * Keadaan frame tiap shot: adegan, flags, isi inventaris, baris dialog yang
 * terbuka, dan (untuk finale) apakah layar TAMAT tampil.
 */
export const SHOTS = {
  cover: {
    scene: 'cliff',
    flags: {},
    inventory: ['matches', 'fish'],
    dialogue: [
      ['Pak Darma', 'Kau lagi, Nak? Magang hari pertama dan langit sudah segelap ini...'],
      ['Pak Darma', 'Lentera besar itu harus menyala sebelum gelap, kalau tidak perahu-perahu tak bisa pulang.'],
    ],
    naraX: 900,
  },
  lantern: {
    scene: 'lantern',
    flags: { fishGiven: true, keyTaken: true, doorOpen: true, bookRead: true, wickTaken: true },
    inventory: ['matches', 'key', 'wick'],
    dialogue: [
      ['Buku Catatan', '"Kaleng minyak kosong. Minyak cadangan ada di gudang perahu — di bawah jaring. Sumbu baru di laci meja."'],
    ],
    naraX: 950,
  },
  boathouse: {
    scene: 'boathouse',
    flags: { fishGiven: true, keyTaken: true, doorOpen: true, bookRead: true, wickTaken: true, netMoved: true },
    inventory: ['matches', 'key', 'wick'],
    dialogue: [
      ['Nara', 'Jaringnya sudah kugeser... itu dia — kaleng minyak lentera, masih penuh!'],
    ],
    naraX: 1020,
  },
  finale: {
    scene: 'finale',
    flags: { fishGiven: true, keyTaken: true, doorOpen: true, bookRead: true, wickTaken: true, netMoved: true, oilTaken: true, oilFilled: true, wickInstalled: true, lanternLit: true, catPetted: true },
    inventory: ['matches', 'key'],
    dialogue: [],
    naraX: 300,
    finale: true,
  },
};

/** Nama shot dari URL saat ini, atau null bila bukan mode foto. */
export function currentShot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  return shot && SHOTS[shot] ? shot : null;
}

export function isPhotoMode() { return currentShot() !== null; }

/** Sembunyikan tombol mode foto + elemen debug saat mode foto aktif. */
export function applyPhotoModeChrome() {
  if (!isPhotoMode()) return;
  const btn = document.getElementById('photo-btn');
  if (btn) btn.classList.add('hidden');
  // Bekukan denyut hotspot juga, supaya frame mode foto deterministik.
  document.getElementById('stage').classList.add('photo-mode');
}
