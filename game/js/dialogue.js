// dialogue.js — bar dialog bawah, efek ketik, memori NPC, dan jawaban salah-pakai.
// Setiap klik yang salah pun SELALU menjawab dengan satu baris cerita.

const bar = () => document.getElementById('dialogue');
const speakerEl = () => document.getElementById('dialogue-speaker');
const textEl = () => document.getElementById('dialogue-text');

let queue = [];
let typingTimer = null;
let typingFull = '';
let onQueueEmpty = null;
let dialoguesRead = 0;

/** Kecepatan ketik (ms per huruf); 0 = langsung penuh (mode foto / reduced motion). */
export let typeSpeed = 16;

export function setTypeSpeed(ms) { typeSpeed = ms; }

/** Tampilkan satu baris dialog (speaker + teks). */
export function say(speaker, text) {
  queue.push({ speaker, text });
  if (queue.length === 1) showNext();
}

/** Tampilkan beberapa baris berurutan. */
export function sayLines(lines) {
  for (const [speaker, text] of lines) queue.push({ speaker, text });
  if (queue.length === lines.length) showNext();
}

export function dialogueOpen() { return !bar().classList.contains('hidden'); }
export function dialogueBusy() { return queue.length > 0; }

/** Klik pada bar dialog: selesaikan ketikan, atau lanjut ke baris berikut. */
export function advanceDialogue() {
  if (typingTimer !== null) {
    clearInterval(typingTimer);
    typingTimer = null;
    textEl().textContent = typingFull;
    return;
  }
  queue.shift();
  dialoguesRead++;
  if (queue.length === 0) {
    bar().classList.add('hidden');
    const cb = onQueueEmpty;
    onQueueEmpty = null;
    if (cb) cb();
  } else {
    showNext();
  }
}

/** Dipanggil sesudah antrean dialog habis. */
export function whenDialogueDone(cb) { onQueueEmpty = cb; }

export function getDialoguesRead() { return dialoguesRead; }
export function setDialoguesRead(n) { dialoguesRead = n; }

function showNext() {
  const line = queue[0];
  bar().classList.remove('hidden');
  speakerEl().textContent = line.speaker;
  typingFull = line.text;
  textEl().textContent = '';
  if (typeSpeed <= 0) {
    textEl().textContent = typingFull;
    typingTimer = null;
    return;
  }
  let i = 0;
  typingTimer = setInterval(() => {
    i++;
    textEl().textContent = typingFull.slice(0, i);
    if (i >= typingFull.length) {
      clearInterval(typingTimer);
      typingTimer = null;
    }
  }, typeSpeed);
}

// ---------------------------------------------------------------------------
// Memori Pak Darma — 4 keadaan dialog yang mengingat progres Nara.
// ---------------------------------------------------------------------------

/** Baris Pak Darma sesuai keadaan game. state: 0 perkenalan, 1 tahu soal kunci,
 *  2 pintu terbuka, 3 lentera menyala. */
export function darmaLines(state) {
  if (state >= 3) {
    return [
      ['Pak Darma', 'Lihat... perahu-perahu pulang. Kau yang menyalakan senja ini, Nak.'],
      ['Nara', 'Terima kasih, Pak. Besok saya jaga lagi — dari magang jadi penjaga sungguhan.'],
    ];
  }
  if (state === 2) {
    return [
      ['Pak Darma', 'Pintu terbuka juga! Cepat, Nak — minyak cadangan ada di gudang perahu, di bawah jaring.'],
      ['Nara', 'Baik, Pak. Saya ambil minyaknya sekarang.'],
    ];
  }
  if (state === 1) {
    return [
      ['Pak Darma', 'Kunci itu di sarang camar, di ujung tebing. Camar itu rakus — kasih ikan, dia pergi.'],
      ['Nara', 'Ikan kering saya masih ada. Saya coba, Pak.'],
    ];
  }
  return [
    ['Pak Darma', 'Kau lagi, Nak? Magang hari pertama dan langit sudah segelap ini...'],
    ['Pak Darma', 'Lentera besar itu harus menyala sebelum gelap, kalau tidak perahu-perahu tak bisa pulang.'],
    ['Nara', 'Pintu mercusuarnya terkunci, Pak. Di mana kuncinya?'],
    ['Pak Darma', 'Kunci kuningan itu... terakhir kulihat di sarang camar. Camar itu rakus — kasih ikan, dia pergi.'],
  ];
}

/** Baris kucing oren: berubah sesudah dibelai (ia mengingatmu). */
export function catLines(petted) {
  if (petted) {
    return [
      ['Kucing Oren', 'Meong... (ia menggosokkan kepalanya ke kakimu — ia sudah mengenalmu.)'],
      ['Nara', 'Nanti kalau lentera menyala, kau ikut lihat perahunya pulang, ya.'],
    ];
  }
  return [
    ['Kucing Oren', 'Meong! (ia menatapmu curiga, lalu mengendus sepatumu.)'],
    ['Nara', 'Tenang... aku cuma cari minyak lentera. Kau boleh ikut mengawasi.'],
  ];
}

// ---------------------------------------------------------------------------
// Jawaban salah-pakai: item x hotspot yang tidak cocok.
// ---------------------------------------------------------------------------

const WRONG_USE = {
  matches: {
    door: 'Besi berkarat ini takkan menyala.',
    nest: 'Camar itu tidak tertarik pada api — dia mau ikan.',
    lens: 'Lentera ini belum siap dinyalakan. Isi dulu minyaknya, pasang sumbunya.',
    default: 'Korek api ini hanya berguna untuk menyalakan sesuatu yang sudah siap.',
  },
  fish: {
    door: 'Pintu ini tidak makan ikan.',
    lens: 'Lentera tidak makan ikan kering. Camar yang makan.',
    drum: 'Drum minyak tidak butuh ikan.',
    default: 'Ikan kering ini cuma menarik perhatian camar.',
  },
  key: {
    nest: 'Kunci ini tidak muat di sarang camar.',
    lens: 'Lentera ini tidak pakai kunci — pakai minyak dan sumbu.',
    drawer: 'Laci ini tidak terkunci.',
    default: 'Kunci kuningan ini cuma pas di pintu mercusuar.',
  },
  wick: {
    door: 'Sumbu tidak bisa membuka pintu.',
    nest: 'Camar tidak butuh sumbu baru.',
    default: 'Sumbu baru ini cuma pas di dalam lentera besar.',
  },
  oil: {
    door: 'Minyak tidak membuka pintu — kunci yang membuka.',
    nest: 'Jangan buang minyak ke sarang camar.',
    default: 'Minyak lentera ini cuma berguna untuk lentera besar.',
  },
};

/** Baris cerita untuk kombinasi item x hotspot yang salah. */
export function wrongUseLine(itemId, hotspotId) {
  const table = WRONG_USE[itemId] || {};
  return table[hotspotId] || table.default || 'Itu tidak berhasil. Coba cara lain.';
}

/** Baris pikiran Nara saat berjalan ke sebuah hotspot. */
export function thoughtFor(label) {
  const map = {
    'Pintu Mercusuar': 'Ke pintu dulu.',
    'Pak Darma': 'Tanya Pak Darma dulu.',
    'Sarang Camar': 'Ada apa di sarang itu?',
    'Teleskop Tua': 'Lihat laut dari teleskop.',
    'Papan Pengumuman': 'Ada pengumuman apa?',
    'Lentera Besar': 'Ke lenteranya.',
    'Buku Catatan': 'Baca catatannya.',
    'Laci Meja': 'Cek laci itu.',
    'Tangga Spiral': 'Tangga ini naik ke mana?',
    'Jendela': 'Lihat ke luar jendela.',
    'Pintu ke Gudang': 'Ke gudang perahu.',
    'Perahu Tua': 'Perahu ini sudah lama diam.',
    'Jaring': 'Geser jaringnya.',
    'Drum Minyak': 'Drum minyak cadangan?',
    'Kucing Oren': 'Hai, kucing...',
    'Jendela Laut': 'Lautnya sudah gelap.',
    'Pintu ke Mercusuar': 'Kembali ke mercusuar.',
    'Minyak Lentera': 'Itu dia minyaknya!',
  };
  return map[label] || `Ke ${label}.`;
}
