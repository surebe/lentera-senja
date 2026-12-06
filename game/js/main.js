// main.js — boot + game loop + state + routing klik + transisi adegan.
// LENTERA SENJA: Nara menyalakan lentera mercusuar sebelum gelap.

import { SCENES, OIL_HOTSPOT } from './scenes.js';
import {
  say, sayLines, advanceDialogue, dialogueBusy, whenDialogueDone,
  darmaLines, catLines, wrongUseLine, thoughtFor, setTypeSpeed,
  getDialoguesRead, setDialoguesRead,
} from './dialogue.js';
import {
  addItem, removeItem, hasItem, getSelected, selectItem, selectByIndex,
  onSelectionChange, getItems,
} from './inventory.js';
import { anim, resetAnim, drawFrame, setAnimationFrozen } from './character.js';
import { renderHotspots, onHotspotActivate, initCursor, focusNextHotspot, updateCursorLabel, setSelectedItem } from './hotspots.js';
import { currentShot, SHOTS, isPhotoMode, applyPhotoModeChrome } from './photomode.js';
import { playClick, playPickup, playPaper, playLanternHum, stopLanternHum, unlockAudio } from './audio.js';
import { showFinale, hideFinale } from './endings.js';

const stage = document.getElementById('stage');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- State permainan (satu gameState; semua perubahan keadaan tersimpan di sini) ---
const state = {
  scene: 'cliff',
  flags: {
    talkedDarma: false,
    fishGiven: false,
    keyTaken: false,
    doorOpen: false,
    bookRead: false,
    wickTaken: false,
    netMoved: false,
    oilTaken: false,
    catPetted: false,
    oilFilled: false,
    wickInstalled: false,
    lanternLit: false,
  },
  clicks: 0,
  startTime: Date.now(),
  finished: false,
  walkTarget: null,   // {x, then} — tujuan jalan Nara
  walkDone: null,
};

const WALK_SPEED = 300; // px per detik

// --- Boot ---

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

initCursor(stage);
onHotspotActivate(handleHotspot);
onSelectionChange((id) => { setSelectedItem(id); updateCursorLabel(id); });
document.getElementById('dialogue').addEventListener('click', advanceDialogue);
document.getElementById('photo-btn').addEventListener('click', () => {
  unlockAudio();
  say('Nara', 'Mode foto: tambahkan ?shot=cover di alamat untuk membingkai adegan ini.');
});
document.getElementById('replay-btn').addEventListener('click', restartGame);
document.addEventListener('pointerdown', unlockAudio, { once: true });
document.addEventListener('keydown', handleKey);

function handleKey(e) {
  if (e.key === 'Escape') {
    if (dialogueBusy()) { advanceDialogue(); return; }
    if (getSelected()) { selectItem(null); return; }
  }
  if (e.key >= '1' && e.key <= '5') selectByIndex(Number(e.key));
  if (e.key === 'Tab' && document.activeElement === document.body) {
    e.preventDefault();
    focusNextHotspot();
  }
}

// Muat inventaris awal + adegan pertama, lalu terapkan mode foto bila ada.
addItem('matches');
addItem('fish');
enterScene('cliff', { instant: true });
if (isPhotoMode()) applyShot(currentShot());

requestAnimationFrame(gameLoop);

// --- Game loop: jalan + gambar aktor tiap frame ---

let lastT = performance.now();
function gameLoop(now) {
  const dt = Math.min((now - lastT) / 1000, 0.05);
  lastT = now;
  updateWalk(dt);
  updateGull(dt);
  drawFrame(state.scene, state.flags, reducedMotion);
  requestAnimationFrame(gameLoop);
}

function updateWalk(dt) {
  if (!state.walkTarget) return;
  const target = state.walkTarget;
  const dx = target - anim.naraX;
  if (Math.abs(dx) < 3) {
    anim.naraX = target;
    anim.walking = false;
    state.walkTarget = null;
    const done = state.walkDone;
    state.walkDone = null;
    if (done) done();
    return;
  }
  anim.facing = dx > 0 ? 1 : -1;
  anim.walking = true;
  anim.walkPhase += dt * 11;
  anim.naraX += Math.sign(dx) * WALK_SPEED * dt;
}

/** Nara berjalan ke x, lalu menjalankan aksi. Pikiran langsung muncul saat klik. */
function walkTo(x, then) {
  if (reducedMotion || Math.abs(x - anim.naraX) < 4) {
    anim.naraX = x;
    anim.walking = false;
    then();
    return;
  }
  state.walkTarget = x;
  state.walkDone = then;
}

function updateGull(dt) {
  if (anim.gullFlying && anim.gullT < 1) anim.gullT = Math.min(1, anim.gullT + dt * 0.55);
}

// --- Adegan ---

function enterScene(sceneId, opts = {}) {
  const scene = SCENES[sceneId];
  if (!scene) return;
  state.scene = sceneId;
  const img = document.getElementById('scene-img');
  const apply = () => {
    img.src = scene.painting;
    resetAnim(scene);
    renderSceneHotspots();
    updateObjective();
  };
  if (opts.instant || reducedMotion) {
    apply();
  } else {
    const bg = document.getElementById('scene-bg');
    bg.classList.add('fading');
    setTimeout(() => { apply(); bg.classList.remove('fading'); }, 300);
  }
}

/** Hotspot adegan saat ini (ditambah kaleng minyak bila jaring sudah digeser). */
function sceneHotspots() {
  const list = [...SCENES[state.scene].hotspots];
  if (state.scene === 'boathouse' && state.flags.netMoved && !state.flags.oilTaken) {
    list.push(OIL_HOTSPOT);
  }
  return list;
}

function renderSceneHotspots() {
  renderHotspots(sceneHotspots());
}

function updateObjective() {
  const f = state.flags;
  const el = document.getElementById('objective-text');
  if (f.lanternLit) el.textContent = 'Lentera menyala — perahu-perahu pulang.';
  else if (f.oilTaken) el.textContent = 'Isi lentera dengan minyak, pasang sumbu, lalu nyalakan.';
  else if (f.bookRead) el.textContent = 'Cari minyak cadangan di gudang perahu, di bawah jaring.';
  else if (f.doorOpen) el.textContent = 'Baca buku catatan di ruang lentera.';
  else if (f.keyTaken) el.textContent = 'Buka pintu mercusuar dengan kunci kuningan.';
  else el.textContent = 'Nyalakan lentera sebelum gelap.';
}

// --- Pikiran singkat di atas kepala Nara ---

let thoughtTimer = null;
function showThought(text) {
  const el = document.getElementById('thought');
  el.textContent = text;
  el.style.left = anim.naraX + 'px';
  el.style.top = (anim.naraY - 128) + 'px';
  el.classList.remove('hidden');
  clearTimeout(thoughtTimer);
  thoughtTimer = setTimeout(() => el.classList.add('hidden'), 1400);
}

// --- Routing klik hotspot ---

function handleHotspot(h) {
  state.clicks++;
  playClick();
  // Dialog yang terbuka didahulukan: klik apa pun melanjutkan dialog.
  if (dialogueBusy()) { advanceDialogue(); return; }
  showThought(thoughtFor(h.label));
  walkTo(h.walkX, () => runAction(h));
}

/** Aksi hotspot: benda terpilih dipakai dulu, kalau tidak, aksi bawaan hotspot. */
function runAction(h) {
  const selected = getSelected();
  if (selected) {
    selectItem(null);
    useItemOn(selected, h);
    return;
  }
  // Tanpa benda: kunci otomatis dipakai bila ada (kenyamanan, tetap satu klik).
  if (h.action === 'door' && hasItem('key') && !state.flags.doorOpen) {
    useItemOn('key', h);
    return;
  }
  ACTIONS[h.action](h);
}

// --- Tabel aksi tiap hotspot ---

const ACTIONS = {
  door() {
    if (state.flags.doorOpen) { enterScene('lantern'); return; }
    say('Nara', 'Terkunci. Gembok kuningan ini sudah berkarat — kuncinya pasti di sekitar sini.');
  },
  darma() {
    const f = state.flags;
    const memState = f.lanternLit ? 3 : f.doorOpen ? 2 : f.talkedDarma ? 1 : 0;
    sayLines(darmaLines(memState));
    f.talkedDarma = true;
  },
  nest() {
    const f = state.flags;
    if (!f.fishGiven) {
      say('Nara', 'Sarang camar — ada kilau kuningan di dalamnya. Camar itu menjaga sarangnya, dan dia rakus.');
      return;
    }
    if (!f.keyTaken) {
      f.keyTaken = true;
      addItem('key');
      playPickup();
      sayLines([
        ['Nara', 'Camarnya sudah terbang... dan ini dia — Kunci Kuningan!'],
        ['Nara', 'Sekarang pintu mercusuar bisa dibuka.'],
      ]);
      updateObjective();
      return;
    }
    say('Nara', 'Sarangnya sudah kosong. Hanya ranting dan sehelai bulu putih.');
  },
  telescope() {
    sayLines([
      ['Nara', 'Dari teleskop ini laut terlihat luas... perahu-perahu nelayan masih di tengah, menunggu cahaya.'],
      ['Nara', 'Aku harus cepat. Senja tidak menunggu.'],
    ]);
  },
  notice() {
    sayLines([
      ['Papan Pengumuman', '"PERHATIAN: Lentera mercusuar wajib menyala sebelum gelap. — Penjaga Pulau Senja"'],
      ['Nara', 'Itu tugasku hari ini. Tidak boleh gagal.'],
    ]);
  },
  lens() {
    const f = state.flags;
    if (f.lanternLit) { say('Nara', 'Lentera menyala terang. Cahayanya menyapu laut — perahu-perahu pasti melihatnya.'); return; }
    if (!f.oilFilled && !f.wickInstalled) say('Nara', 'Lentera besar ini kosong dan dingin. Minyaknya habis, sumbunya pun sudah hangus.');
    else if (!f.oilFilled) say('Nara', 'Sumbunya sudah terpasang. Tinggal minyaknya.');
    else if (!f.wickInstalled) say('Nara', 'Minyak sudah terisi. Tinggal sumbu barunya.');
    else say('Nara', 'Minyak terisi, sumbu terpasang. Tinggal korek api...');
  },
  book() {
    const f = state.flags;
    playPaper();
    if (!f.bookRead) {
      f.bookRead = true;
      updateObjective();
    }
    sayLines([
      ['Buku Catatan', '"Kaleng minyak kosong. Minyak cadangan ada di gudang perahu — di bawah jaring. Sumbu baru di laci meja."'],
      ['Nara', 'Jadi minyaknya di gudang perahu. Pintu belakang menuju ke sana.'],
    ]);
  },
  drawer() {
    const f = state.flags;
    if (!f.wickTaken) {
      f.wickTaken = true;
      addItem('wick');
      playPickup();
      say('Nara', 'Sumbu Baru! Masih bersih dan kering — pas untuk lentera besar.');
      return;
    }
    say('Nara', 'Laci ini sudah kosong. Hanya debu dan satu paku bengkok.');
  },
  stairs() {
    say('Nara', 'Tangga spiral ini naik ke puncak menara. Nanti, kalau lentera sudah menyala, aku naik ke sana.');
  },
  window() {
    say('Nara', 'Dari jendela ini laut terlihat biru gelap. Perahu-perahu masih jauh di sana...');
  },
  backdoor() {
    say('Nara', 'Lewat pintu belakang ke gudang perahu.');
    whenDialogueDone(() => enterScene('boathouse'));
  },
  boat() {
    say('Nara', 'Perahu tua ini sudah lama tidak berlayar. Dayungnya bersandar rapi — Pak Darma yang merawatnya.');
  },
  net() {
    const f = state.flags;
    if (!f.netMoved) {
      f.netMoved = true;
      playPaper();
      say('Nara', 'Jaringnya berat... tapi di bawahnya ada sesuatu yang berkilau. Kaleng minyak!');
      renderSceneHotspots();
      return;
    }
    say('Nara', 'Jaring sudah kugeser ke samping. Minyaknya kelihatan jelas sekarang.');
  },
  drum() {
    say('Nara', 'Drum minyak ini kosong — sudah lama tidak diisi. Untung ada kaleng cadangan di bawah jaring.');
  },
  cat() {
    const f = state.flags;
    const first = !f.catPetted;
    f.catPetted = true;
    sayLines(catLines(!first));
    if (first) playPickup();
  },
  seawindow() {
    say('Nara', 'Laut dari jendela ini tenang tapi gelap. Tanpa lentera, perahu-perahu bisa tersesat.');
  },
  exit() {
    say('Nara', 'Kembali ke ruang lentera.');
    whenDialogueDone(() => enterScene('lantern'));
  },
  oilcan() {
    const f = state.flags;
    if (f.oilTaken) return;
    f.oilTaken = true;
    addItem('oil');
    playPickup();
    say('Nara', 'Minyak Lentera — kalengnya masih penuh! Sekarang kembali ke ruang lentera.');
    updateObjective();
    renderSceneHotspots();
  },
};

// --- Pakai benda pada hotspot ---

function useItemOn(itemId, h) {
  const f = state.flags;
  // Kombinasi yang memajukan quest:
  if (itemId === 'fish' && h.action === 'nest' && !f.fishGiven) {
    f.fishGiven = true;
    removeItem('fish');
    anim.gullFlying = true;
    anim.gullT = 0;
    playPickup();
    sayLines([
      ['Nara', 'Nih, camar... ikan kering untukmu.'],
      ['Camar', '(Camar itu menyambar ikan dan terbang pergi — sarangnya kini kosong!)'],
    ]);
    return;
  }
  if (itemId === 'key' && h.action === 'door' && !f.doorOpen) {
    f.doorOpen = true;
    playPickup();
    sayLines([
      ['Nara', 'Kunci kuningan... pas! Gemboknya terbuka.'],
      ['Nara', 'Ayo masuk — ruang lenteranya di atas.'],
    ]);
    updateObjective();
    whenDialogueDone(() => enterScene('lantern'));
    return;
  }
  if (itemId === 'oil' && h.action === 'lens' && !f.oilFilled) {
    f.oilFilled = true;
    removeItem('oil');
    playPickup();
    say('Nara', 'Minyak dituang pelan-pelan... lentera terisi penuh. Sekarang sumbunya.');
    updateObjective();
    return;
  }
  if (itemId === 'wick' && h.action === 'lens' && !f.wickInstalled) {
    f.wickInstalled = true;
    removeItem('wick');
    playPickup();
    say('Nara', 'Sumbu baru terpasang rapi di tengah lentera. Tinggal api.');
    return;
  }
  if (itemId === 'matches' && h.action === 'lens' && f.oilFilled && f.wickInstalled && !f.lanternLit) {
    lightLantern();
    return;
  }
  // Kombinasi lain: selalu jawab dengan satu baris cerita.
  say('Nara', wrongUseLine(itemId, h.action === 'lens' ? 'lens' : h.id));
}

// --- Lentera menyala: adegan akhir ---

function lightLantern() {
  const f = state.flags;
  f.lanternLit = true;
  anim.lanternLit = true;
  playLanternHum();
  state.finished = true;
  sayLines([
    ['Nara', 'Korek api... menyala...'],
    ['Nara', 'LENTERANYA MENYALA! Cahayanya hangat — seluruh ruangan jadi emas.'],
  ]);
  updateObjective();
  whenDialogueDone(() => {
    const img = document.getElementById('scene-img');
    img.src = 'assets/paintings/finale-sea.jpg';
    state.scene = 'finale';
    resetAnim({ enterX: 640, groundY: 648 });
    anim.naraX = 640;
    renderHotspots([]);
    showFinale({
      playTimeMs: Date.now() - state.startTime,
      clicks: state.clicks,
      dialoguesRead: getDialoguesRead(),
      catPetted: f.catPetted,
    });
  });
}

function restartGame() {
  stopLanternHum();
  hideFinale();
  state.flags = {
    talkedDarma: false, fishGiven: false, keyTaken: false, doorOpen: false,
    bookRead: false, wickTaken: false, netMoved: false, oilTaken: false,
    catPetted: false, oilFilled: false, wickInstalled: false, lanternLit: false,
  };
  state.clicks = 0;
  state.startTime = Date.now();
  state.finished = false;
  anim.lanternLit = false;
  anim.gullFlying = false;
  anim.gullT = 0;
  selectItem(null);
  // Inventaris kembali ke awal.
  for (const id of getItems()) removeItem(id);
  addItem('matches');
  addItem('fish');
  enterScene('cliff', { instant: true });
}

// --- Mode foto: terapkan keadaan frame persis ---

function applyShot(shotName) {
  const shot = SHOTS[shotName];
  if (!shot) return;
  applyPhotoModeChrome();
  setTypeSpeed(0);
  setAnimationFrozen(true);
  // Flags + inventaris sesuai frame.
  Object.assign(state.flags, {
    talkedDarma: false, fishGiven: false, keyTaken: false, doorOpen: false,
    bookRead: false, wickTaken: false, netMoved: false, oilTaken: false,
    catPetted: false, oilFilled: false, wickInstalled: false, lanternLit: false,
  }, shot.flags);
  for (const id of getItems()) removeItem(id);
  for (const id of shot.inventory) addItem(id);
  if (shot.scene === 'finale') {
    const img = document.getElementById('scene-img');
    img.src = 'assets/paintings/finale-sea.jpg';
    state.scene = 'finale';
    anim.lanternLit = true;
    anim.naraX = shot.naraX;
    anim.naraY = 648;
    renderHotspots([]);
    updateObjective();
    showFinale({
      playTimeMs: 6 * 60 * 1000 + 42 * 1000,
      clicks: 24,
      dialoguesRead: 14,
      catPetted: true,
    });
    // Di mode foto, tombol tidak perlu cincin fokus keyboard.
    document.getElementById('replay-btn').blur();
    return;
  }
  enterScene(shot.scene, { instant: true });
  anim.naraX = shot.naraX;
  anim.naraY = SCENES[shot.scene].groundY;
  if (shot.dialogue.length > 0) sayLines(shot.dialogue);
  updateObjective();
}

// Kait uji (dipakai script Playwright/puppeteer sendiri, bukan bagian permainan).
window.__lentera = {
  state,
  get scene() { return state.scene; },
  get flags() { return { ...state.flags }; },
  get inventory() { return getItems(); },
  get dialoguesRead() { return getDialoguesRead(); },
  setDialoguesRead,
};
