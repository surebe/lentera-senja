// inventory.js — strip inventaris: benda, ikon yang digambar dengan kode (canvas),
// pilih benda, lalu pakai pada hotspot. Tanpa emoji sebagai ikon.

/** Definisi benda: id, nama pendek, dan penggambar ikon kanvas. */
export const ITEMS = {
  matches: { id: 'matches', name: 'Korek Api', draw: drawMatchesIcon },
  fish: { id: 'fish', name: 'Ikan Kering', draw: drawFishIcon },
  key: { id: 'key', name: 'Kunci', draw: drawKeyIcon },
  wick: { id: 'wick', name: 'Sumbu', draw: drawWickIcon },
  oil: { id: 'oil', name: 'Minyak', draw: drawOilIcon },
};

let items = [];
let selectedId = null;
let onSelect = null;

export function getItems() { return [...items]; }
export function hasItem(id) { return items.includes(id); }
export function getSelected() { return selectedId; }

/** Pasang callback saat pilihan benda berubah (untuk kursor "Pakai ..."). */
export function onSelectionChange(cb) { onSelect = cb; }

export function addItem(id) {
  if (!ITEMS[id] || items.includes(id)) return;
  items.push(id);
  renderInventory();
}

export function removeItem(id) {
  items = items.filter((x) => x !== id);
  if (selectedId === id) selectItem(null);
  renderInventory();
}

export function selectItem(id) {
  selectedId = id && items.includes(id) ? id : null;
  renderInventory();
  if (onSelect) onSelect(selectedId);
}

/** Pilih benda berdasarkan nomor cepat 1..5 (urutan strip). */
export function selectByIndex(n) {
  const id = items[n - 1];
  if (id) selectItem(selectedId === id ? null : id);
}

function renderInventory() {
  const slots = document.getElementById('inventory-slots');
  slots.innerHTML = '';
  const shown = items.length === 0 ? [''] : items;
  for (const id of shown) {
    const btn = document.createElement('button');
    btn.type = 'button';
    if (!id) {
      btn.className = 'inv-slot empty';
      btn.disabled = true;
      btn.setAttribute('aria-label', 'Slot inventaris kosong');
      slots.appendChild(btn);
      continue;
    }
    const def = ITEMS[id];
    btn.className = 'inv-slot' + (selectedId === id ? ' selected' : '');
    btn.setAttribute('aria-label', def.name + (selectedId === id ? ' (dipilih)' : ''));
    btn.setAttribute('aria-pressed', selectedId === id ? 'true' : 'false');
    btn.title = def.name + ' — klik untuk memilih, lalu klik hotspot untuk memakai';
    const cv = document.createElement('canvas');
    cv.width = 60;
    cv.height = 60;
    cv.setAttribute('aria-hidden', 'true');
    def.draw(cv.getContext('2d'));
    const name = document.createElement('span');
    name.className = 'inv-name';
    name.textContent = def.name;
    btn.appendChild(cv);
    btn.appendChild(name);
    btn.addEventListener('click', () => selectItem(selectedId === id ? null : id));
    slots.appendChild(btn);
  }
}

// --- Ikon benda, digambar dengan kode di kanvas 60x60 ---

function drawMatchesIcon(g) {
  // Kotak korek + batang korek menyala kecil.
  g.fillStyle = '#b3402e';
  roundRect(g, 8, 26, 34, 22, 3);
  g.fill();
  g.fillStyle = '#f2b544';
  g.fillRect(8, 26, 34, 5);
  g.fillStyle = '#e8dcc3';
  g.fillRect(44, 18, 4, 26);
  g.fillStyle = '#f2b544';
  g.beginPath();
  g.arc(46, 14, 6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#ffd97a';
  g.beginPath();
  g.arc(46, 14, 3, 0, Math.PI * 2);
  g.fill();
}

function drawFishIcon(g) {
  // Ikan kering: badan lonjong + ekor + mata.
  g.fillStyle = '#c98f4e';
  g.beginPath();
  g.ellipse(28, 32, 20, 10, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(46, 32);
  g.lineTo(56, 22);
  g.lineTo(56, 42);
  g.closePath();
  g.fill();
  g.strokeStyle = '#8a5a22';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(20, 24);
  g.lineTo(28, 40);
  g.moveTo(28, 24);
  g.lineTo(36, 40);
  g.stroke();
  g.fillStyle = '#241708';
  g.beginPath();
  g.arc(16, 30, 2, 0, Math.PI * 2);
  g.fill();
}

function drawKeyIcon(g) {
  // Kunci kuningan: cincin + batang + gigi.
  g.strokeStyle = '#f2b544';
  g.fillStyle = '#f2b544';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(18, 22, 9, 0, Math.PI * 2);
  g.stroke();
  g.fillRect(24, 30, 26, 5);
  g.fillRect(42, 35, 4, 9);
  g.fillRect(50, 35, 4, 7);
}

function drawWickIcon(g) {
  // Sumbu baru: gulungan tali putih kekuningan.
  g.strokeStyle = '#e8dcc3';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(30, 30, 16, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(30, 30, 8, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = '#c98f4e';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(30, 14);
  g.quadraticCurveTo(44, 6, 50, 12);
  g.stroke();
}

function drawOilIcon(g) {
  // Kaleng minyak: badan hijau tua + gagang + leher.
  g.fillStyle = '#2e5d4b';
  roundRect(g, 14, 22, 32, 30, 4);
  g.fill();
  g.fillStyle = '#f2b544';
  g.fillRect(24, 14, 12, 9);
  g.fillStyle = '#e8dcc3';
  g.fillRect(40, 26, 8, 4);
  g.strokeStyle = '#1d2440';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(14, 34);
  g.lineTo(46, 34);
  g.stroke();
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
  g.fill();
}
