// endings.js — adegan akhir: sorot lentera menyapu laut, perahu pulang,
// layar TAMAT + statistik permainan + tombol main lagi.

/** Format durasi main menjadi "1 mnt 23 dtk". */
export function formatPlayTime(ms) {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  if (m === 0) return `${s} dtk`;
  return `${m} mnt ${s} dtk`;
}

/** Isi statistik akhir dan tampilkan layar TAMAT. */
export function showFinale(stats) {
  const el = document.getElementById('finale');
  const statsEl = document.getElementById('finale-stats');
  const lines = [
    `Waktu main: ${formatPlayTime(stats.playTimeMs)}`,
    `Jumlah klik: ${stats.clicks}`,
    `Dialog dibaca: ${stats.dialoguesRead} baris`,
    stats.catPetted
      ? 'Kucing oren duduk di sampingmu, ikut melihat perahu pulang.'
      : 'Kucing oren mengawasimu dari gudang perahu.',
  ];
  statsEl.innerHTML = lines.map((l) => `<div>${escapeHtml(l)}</div>`).join('');
  el.classList.remove('hidden');
  document.getElementById('replay-btn').focus();
}

export function hideFinale() {
  document.getElementById('finale').classList.add('hidden');
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
