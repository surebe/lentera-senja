// audio.js — bunyi sintetis WebAudio (tanpa file audio): klik lembut, denting
// saat mengambil benda, dan dengung hangat saat lentera menyala.

let audioCtx = null;
let humNodes = null;

function ctx() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

/** Buka konteks audio pada gestur pertama pengguna (aturan autoplay browser). */
export function unlockAudio() { ctx(); }

function blip(freq, dur, type, gainValue, when = 0) {
  const ac = ctx();
  if (!ac) return;
  try {
    const t = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(gainValue, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  } catch {
    // Audio tidak tersedia: game tetap jalan tanpa bunyi.
  }
}

/** Klik lembut saat hotspot ditekan. */
export function playClick() { blip(520, 0.09, 'sine', 0.12); }

/** Denting dua nada saat benda masuk inventaris. */
export function playPickup() {
  blip(880, 0.12, 'triangle', 0.14);
  blip(1318, 0.18, 'triangle', 0.12, 0.09);
}

/** Desir halaman / dengung pendek saat membaca catatan. */
export function playPaper() { blip(300, 0.08, 'sine', 0.05); }

/** Dengung hangat berlapis saat lentera menyala (berhenti saat main lagi). */
export function playLanternHum() {
  const ac = ctx();
  if (!ac || humNodes) return;
  try {
    const gain = ac.createGain();
    gain.gain.value = 0.05;
    gain.connect(ac.destination);
    const o1 = ac.createOscillator();
    o1.type = 'sine';
    o1.frequency.value = 110;
    const o2 = ac.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = 165;
    o1.connect(gain);
    o2.connect(gain);
    o1.start();
    o2.start();
    humNodes = { gain, o1, o2 };
  } catch {
    // Diam saja bila audio gagal.
  }
}

export function stopLanternHum() {
  if (!humNodes) return;
  try {
    humNodes.o1.stop();
    humNodes.o2.stop();
    humNodes.gain.disconnect();
  } catch {
    // Sudah berhenti.
  }
  humNodes = null;
}
