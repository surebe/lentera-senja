// inventory.js — strip inventaris: benda, ikon yang digambar dengan kode (canvas),
// pilih benda, lalu pakai pada hotspot. Tanpa emoji sebagai ikon.
// Ikon dilukis dengan helper cat minyak (paint.js) — bertekstur, berbayang,
// dan berbayangan jatuh — selaras dengan tokoh dan latar lukisan.

import { paintShape, paintCircle, paintEllipse, tube, PAL } from './paint.js';

/** Definisi benda: id, nama pendek, dan penggambar ikon kanvas. */
export const ITEMS = {
  matches: { id: 'matches', name: 'Korek Api', draw: drawMatchesIcon },
  fish: { id: 'fish', name: 'Ikan Kering', draw: drawFishIcon },
  key: { id: 'key', name: 'Kunci', draw: drawKeyIcon },
  wick: { id: 'wick', name: 'Sumbu', draw: drawWickIcon },
  oil: { id: 'oil', name: 'Minyak', draw: drawOilIcon },
};

// Ikon lukisan HD (generate + chroma-key). Bila belum termuat, ikon kanvas
// lukis di bawah dipakai sebagai cadangan; strip dirender ulang saat tiap
// gambar selesai dimuat.
const ICON_IMGS = {};
for (const id of Object.keys(ITEMS)) {
  const img = new Image();
  img.src = `assets/sprites/icon-${id}.png`;
  img.onload = () => renderInventory();
  ICON_IMGS[id] = img;
}
function iconReady(id) {
  const img = ICON_IMGS[id];
  return !!(img && img.complete && img.naturalWidth > 0);
}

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
    const ictx = cv.getContext('2d');
    if (iconReady(id)) ictx.drawImage(ICON_IMGS[id], 2, 2, 56, 56);
    else def.draw(ictx);
    const name = document.createElement('span');
    name.className = 'inv-name';
    name.textContent = def.name;
    btn.appendChild(cv);
    btn.appendChild(name);
    btn.addEventListener('click', () => selectItem(selectedId === id ? null : id));
    slots.appendChild(btn);
  }
}

// --- Ikon benda, dilukis dengan kode di kanvas 60x60 ---
// Setiap ikon: bayangan jatuh lembut di bawahnya, isian bertekstur kuas,
// gradasi cahaya kiri-atas, dan tepi lukis — bukan clip-art datar.

/** Path-only rounded rect (untuk paintShape). */
function rrPath(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** Bayangan jatuh lembut di bawah ikon. */
function iconShadow(g, cx, rx) {
  g.fillStyle = 'rgba(22,16,8,0.30)';
  g.beginPath();
  g.ellipse(cx, 53, rx, 3.6, 0, 0, Math.PI * 2);
  g.fill();
}

const redPal = { base: '#b3402e', light: 'rgba(255,142,102,0.85)', dark: 'rgba(88,15,7,0.88)', deep: '#701c10', hi: '#ff8c64' };
const fishPal = { base: '#cf9a52', light: 'rgba(255,214,140,0.85)', dark: 'rgba(128,82,27,0.88)', deep: '#8a5a22', hi: '#ffd88c' };
const creamPal = { base: '#e8dcc3', light: 'rgba(255,250,235,0.9)', dark: 'rgba(158,138,98,0.85)', deep: '#a08c64', hi: '#fffaf0' };
const flamePal = { base: '#f59b23', light: 'rgba(255,206,110,0.9)', dark: 'rgba(176,84,10,0.88)', deep: '#b0540a', hi: '#ffce6e' };
const greenPal = { base: '#2e5d4b', light: 'rgba(112,182,142,0.8)', dark: 'rgba(9,29,19,0.88)', deep: '#173d2f', hi: '#6eb48c' };

function drawMatchesIcon(g) {
  // Kotak korek bertekstur + pita kuningan + batang korek menyala.
  iconShadow(g, 26, 17);
  paintShape(g, (c) => rrPath(c, 8, 26, 34, 22, 3), redPal, {
    bbox: { x: 8, y: 26, w: 34, h: 22 }, seed: 81, strokes: 9, maxLen: 12,
  });
  paintShape(g, (c) => { c.beginPath(); c.rect(8, 26, 34, 5); }, PAL.brass, {
    bbox: { x: 8, y: 26, w: 34, h: 5 }, seed: 82, strokes: 3, edge: 0.8,
  });
  // Sisi gesek gelap di kiri kotak.
  g.fillStyle = 'rgba(70,20,12,0.5)';
  g.fillRect(8, 33, 5, 13);
  // Batang korek kayu + api berlapis dengan cahaya.
  tube(g, (c) => { c.beginPath(); c.moveTo(45, 44); c.lineTo(46, 21); }, 4, creamPal);
  const glow = g.createRadialGradient(46, 13, 1, 46, 13, 11);
  glow.addColorStop(0, 'rgba(255,190,80,0.5)');
  glow.addColorStop(1, 'rgba(255,190,80,0)');
  g.fillStyle = glow;
  g.fillRect(34, 1, 24, 24);
  paintShape(g, (c) => {
    c.beginPath();
    c.moveTo(46, 3.5);
    c.quadraticCurveTo(52.5, 11.5, 46, 19.5);
    c.quadraticCurveTo(39.5, 11.5, 46, 3.5);
    c.closePath();
  }, flamePal, { bbox: { x: 40, y: 3.5, w: 12, h: 16 }, seed: 83, strokes: 4, edge: 1 });
  g.fillStyle = 'rgba(255,224,140,0.95)';
  g.beginPath();
  g.moveTo(46, 9);
  g.quadraticCurveTo(49.5, 13.5, 46, 17.5);
  g.quadraticCurveTo(42.5, 13.5, 46, 9);
  g.closePath();
  g.fill();
}

function drawFishIcon(g) {
  // Ikan kering: badan bergradasi + ekor + sirip + sisik samar + mata.
  iconShadow(g, 31, 20);
  paintEllipse(g, 28, 32, 20, 10, fishPal, 84, { strokes: 12 });
  paintShape(g, (c) => {
    c.beginPath();
    c.moveTo(45, 32);
    c.lineTo(57, 21);
    c.quadraticCurveTo(54, 32, 57, 43);
    c.closePath();
  }, fishPal, { bbox: { x: 45, y: 21, w: 12, h: 22 }, seed: 85, strokes: 5, edge: 1.1 });
  // Garis insang + tulang kering.
  g.strokeStyle = 'rgba(122,78,26,0.65)';
  g.lineWidth = 1.8;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(20, 24); g.lineTo(27, 40);
  g.moveTo(29, 24.5); g.lineTo(35, 39.5);
  g.stroke();
  // Busur sisik samar.
  g.strokeStyle = 'rgba(122,78,26,0.28)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(33, 32, 5, -1.1, 1.1);
  g.arc(39, 32, 5, -1.1, 1.1);
  g.stroke();
  g.fillStyle = '#241708';
  g.beginPath();
  g.arc(15.5, 30, 2.1, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,246,220,0.9)';
  g.beginPath();
  g.arc(14.8, 29.2, 0.7, 0, Math.PI * 2);
  g.fill();
}

function drawKeyIcon(g) {
  // Kunci kuningan bervolume: cincin berlubang + batang bergaris cahaya + gigi.
  iconShadow(g, 31, 19);
  paintCircle(g, 18, 22, 10, PAL.brass, 86, { strokes: 8 });
  // Lubang cincin (punch) + tepi dalam.
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  g.arc(18, 22, 5, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.strokeStyle = 'rgba(110,76,20,0.75)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(18, 22, 5.4, 0, Math.PI * 2);
  g.stroke();
  paintShape(g, (c) => { c.beginPath(); c.rect(24, 29, 28, 6); }, PAL.brass, {
    bbox: { x: 24, y: 29, w: 28, h: 6 }, seed: 87, strokes: 5, edge: 1,
  });
  paintShape(g, (c) => { c.beginPath(); c.rect(42, 35, 5, 9); }, PAL.brass, {
    bbox: { x: 42, y: 35, w: 5, h: 9 }, seed: 88, strokes: 2, edge: 0.9,
  });
  paintShape(g, (c) => { c.beginPath(); c.rect(49, 35, 5, 7); }, PAL.brass, {
    bbox: { x: 49, y: 35, w: 5, h: 7 }, seed: 89, strokes: 2, edge: 0.9,
  });
  // Garis cahaya di sepanjang batang.
  g.strokeStyle = 'rgba(255,240,190,0.75)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(26, 30.6); g.lineTo(50, 30.6);
  g.stroke();
}

function drawWickIcon(g) {
  // Sumbu baru: gulungan tali krem berbayang + ujung lepas.
  iconShadow(g, 30, 17);
  tube(g, (c) => { c.beginPath(); c.arc(30, 31, 16, 0, Math.PI * 2); }, 6.5, creamPal);
  tube(g, (c) => { c.beginPath(); c.arc(30, 31, 8.5, 0, Math.PI * 2); }, 5.5, creamPal);
  // Bayangan inti gulungan.
  g.fillStyle = 'rgba(120,100,64,0.4)';
  g.beginPath();
  g.arc(30, 31, 3.4, 0, Math.PI * 2);
  g.fill();
  // Ujung tali lepas.
  tube(g, (c) => {
    c.beginPath();
    c.moveTo(33, 16);
    c.quadraticCurveTo(45, 6, 51, 12);
  }, 3, fishPal);
}

function drawOilIcon(g) {
  // Kaleng minyak hijau bervolume: leher + tutup kuningan, gagang, tetes minyak.
  iconShadow(g, 30, 18);
  paintShape(g, (c) => { c.beginPath(); c.rect(24, 15, 12, 8); }, PAL.brass, {
    bbox: { x: 24, y: 15, w: 12, h: 8 }, seed: 91, strokes: 3, edge: 1,
  });
  paintShape(g, (c) => { c.beginPath(); c.rect(22, 11.5, 16, 4); }, { ...PAL.brass, base: '#8a6420' }, {
    bbox: { x: 22, y: 11.5, w: 16, h: 4 }, seed: 92, strokes: 2, edge: 0.9,
  });
  paintShape(g, (c) => rrPath(c, 14, 22, 32, 30, 4), greenPal, {
    bbox: { x: 14, y: 22, w: 32, h: 30 }, seed: 93, strokes: 11, angle: 1.25, maxLen: 11,
  });
  // Pita cahaya vertikal di sisi kiri kaleng.
  g.fillStyle = 'rgba(215,255,228,0.20)';
  g.fillRect(18.5, 26, 4.5, 22);
  // Gagang kecil di kanan.
  paintShape(g, (c) => { c.beginPath(); c.rect(39, 26, 8, 4.5); }, PAL.brass, {
    bbox: { x: 39, y: 26, w: 8, h: 4.5 }, seed: 94, strokes: 2, edge: 0.9,
  });
  // Garis pita gelap + tetes minyak amber.
  g.strokeStyle = 'rgba(6,20,14,0.55)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(14, 35); g.lineTo(46, 35);
  g.stroke();
  g.fillStyle = 'rgba(255,205,105,0.9)';
  g.beginPath();
  g.moveTo(30, 40);
  g.quadraticCurveTo(34, 46, 30, 48.5);
  g.quadraticCurveTo(26, 46, 30, 40);
  g.closePath();
  g.fill();
}
