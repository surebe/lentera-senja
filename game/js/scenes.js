// scenes.js — definisi 3 adegan + adegan akhir: latar, titik jalan, hotspot.
// Koordinat dalam ruang panggung 1280x720, dipetakan dari lukisan latarnya.

export const SCENE_ORDER = ['cliff', 'lantern', 'boathouse'];

/** @type {Record<string, {id:string, name:string, painting:string, groundY:number, enterX:number, hotspots: Array<HotspotDef>}>} */
export const SCENES = {
  cliff: {
    id: 'cliff',
    name: 'Tebing Senja',
    painting: 'assets/paintings/cliff.jpg',
    groundY: 622,
    enterX: 300,
    hotspots: [
      { id: 'door', label: 'Pintu Mercusuar', x: 1035, y: 252, walkX: 960, verb: 'Buka', action: 'door' },
      { id: 'darma', label: 'Pak Darma', x: 772, y: 468, walkX: 700, verb: 'Bicara', action: 'darma', npc: true },
      { id: 'nest', label: 'Sarang Camar', x: 168, y: 486, walkX: 240, verb: 'Lihat', action: 'nest' },
      { id: 'telescope', label: 'Teleskop Tua', x: 470, y: 442, walkX: 470, verb: 'Lihat', action: 'telescope' },
      { id: 'notice', label: 'Papan Pengumuman', x: 1152, y: 468, walkX: 1080, verb: 'Baca', action: 'notice' },
    ],
  },
  lantern: {
    id: 'lantern',
    name: 'Ruang Lentera',
    painting: 'assets/paintings/lantern-room.jpg',
    groundY: 648,
    enterX: 210,
    hotspots: [
      { id: 'lens', label: 'Lentera Besar', x: 640, y: 300, walkX: 640, verb: 'Lihat', action: 'lens' },
      { id: 'book', label: 'Buku Catatan', x: 905, y: 566, walkX: 830, verb: 'Baca', action: 'book' },
      { id: 'drawer', label: 'Laci Meja', x: 742, y: 632, walkX: 742, verb: 'Buka', action: 'drawer' },
      { id: 'stairs', label: 'Tangga Spiral', x: 250, y: 380, walkX: 300, verb: 'Lihat', action: 'stairs' },
      { id: 'window', label: 'Jendela', x: 1092, y: 348, walkX: 1000, verb: 'Lihat', action: 'window' },
      { id: 'backdoor', label: 'Pintu ke Gudang', x: 180, y: 520, walkX: 260, verb: 'Pergi', action: 'backdoor', chipAbove: true },
    ],
  },
  boathouse: {
    id: 'boathouse',
    name: 'Gudang Perahu',
    painting: 'assets/paintings/boathouse.jpg',
    groundY: 648,
    enterX: 180,
    hotspots: [
      { id: 'boat', label: 'Perahu Tua', x: 470, y: 470, walkX: 470, verb: 'Lihat', action: 'boat' },
      { id: 'net', label: 'Jaring', x: 940, y: 470, walkX: 860, verb: 'Geser', action: 'net' },
      { id: 'drum', label: 'Drum Minyak', x: 1108, y: 540, walkX: 1020, verb: 'Lihat', action: 'drum' },
      { id: 'cat', label: 'Kucing Oren', x: 880, y: 600, walkX: 800, verb: 'Belai', action: 'cat', npc: true },
      { id: 'seawindow', label: 'Jendela Laut', x: 290, y: 290, walkX: 380, verb: 'Lihat', action: 'seawindow' },
      { id: 'exit', label: 'Pintu ke Mercusuar', x: 110, y: 520, walkX: 200, verb: 'Pergi', action: 'exit', chipAbove: true },
    ],
  },
};

/** Hotspot minyak yang muncul sesudah jaring digeser (bukan bagian definisi statis). */
export const OIL_HOTSPOT = {
  id: 'oilcan',
  label: 'Minyak Lentera',
  x: 958,
  y: 566,
  walkX: 880,
  verb: 'Ambil',
  action: 'oilcan',
};

/**
 * @typedef {Object} HotspotDef
 * @property {string} id
 * @property {string} label
 * @property {number} x - posisi titik hotspot di panggung
 * @property {number} y
 * @property {number} walkX - posisi x Nara berhenti saat berjalan ke hotspot
 * @property {string} verb - kata kerja kursor (Lihat / Bicara / Ambil / Pakai / Jalan / Pergi)
 * @property {string} action - kunci aksi yang ditangani main.js
 * @property {boolean} [npc] - hotspot ini sosok hidup (digambar di kanvas)
 * @property {boolean} [chipAbove] - chip nama di atas titik, bukan di bawah
 */
