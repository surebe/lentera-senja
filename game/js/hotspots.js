// hotspots.js — tombol hotspot DOM (selalu terlihat: titik berdenyut + chip nama),
// kursor kustom berlabel, dan navigasi keyboard (Tab / Enter).

import { ITEMS } from './inventory.js';

let currentHotspots = [];
let onActivate = null;
let cursorEl = null;
let stageEl = null;
let hoveredHotspot = null;
let selectedItemId = null;

/** Simpan benda terpilih agar label kursor bisa menulis "Pakai <benda>". */
export function setSelectedItem(id) {
  selectedItemId = id;
  updateCursorLabel(id);
}

/** Pasang callback saat sebuah hotspot diaktifkan (klik / Enter). */
export function onHotspotActivate(cb) { onActivate = cb; }

/** Bangun ulang tombol hotspot untuk adegan saat ini. */
export function renderHotspots(hotspots) {
  currentHotspots = hotspots;
  const layer = document.getElementById('hotspot-layer');
  layer.innerHTML = '';
  for (const h of hotspots) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot';
    btn.style.left = h.x + 'px';
    btn.style.top = h.y + 'px';
    btn.dataset.hotspotId = h.id;
    btn.setAttribute('aria-label', `${h.label} — ${h.verb}`);
    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.setAttribute('aria-hidden', 'true');
    const chip = document.createElement('span');
    chip.className = 'chip' + (h.chipAbove ? ' chip-above' : '');
    chip.textContent = h.label;
    btn.appendChild(dot);
    btn.appendChild(chip);
    btn.addEventListener('click', () => { if (onActivate) onActivate(h); });
    btn.addEventListener('mouseenter', () => setHovered(h));
    btn.addEventListener('mouseleave', () => setHovered(null));
    btn.addEventListener('focus', () => setHovered(h));
    btn.addEventListener('blur', () => setHovered(null));
    layer.appendChild(btn);
  }
}

export function getHotspots() { return currentHotspots; }

/** Pindah fokus keyboard ke hotspot berikutnya (Tab kustom di dalam panggung). */
export function focusNextHotspot() {
  const btns = [...document.querySelectorAll('#hotspot-layer .hotspot')];
  if (btns.length === 0) return;
  const idx = btns.indexOf(document.activeElement);
  const next = btns[(idx + 1) % btns.length];
  next.focus();
}

/** Pasang pelacak kursor kustom berlabel di atas panggung. */
export function initCursor(stage) {
  stageEl = stage;
  cursorEl = document.getElementById('cursor-label');
  stage.addEventListener('mousemove', (e) => {
    const r = stage.getBoundingClientRect();
    const scale = 1280 / r.width;
    const x = (e.clientX - r.left) * scale;
    const y = (e.clientY - r.top) * scale;
    cursorEl.style.left = x + 'px';
    cursorEl.style.top = y + 'px';
    updateCursorLabel();
  });
  stage.addEventListener('mouseleave', () => cursorEl.classList.add('hidden'));
  stage.addEventListener('mouseenter', () => cursorEl.classList.remove('hidden'));
}

/** Perbarui label kursor: kata kerja hotspot, atau "Pakai <benda>" bila benda dipilih. */
export function updateCursorLabel(selectedItemId) {
  if (!cursorEl) return;
  if (selectedItemId) {
    cursorEl.textContent = 'Pakai ' + ITEMS[selectedItemId].name;
    cursorEl.classList.remove('hidden');
    return;
  }
  if (hoveredHotspot) {
    cursorEl.textContent = hoveredHotspot.verb;
    cursorEl.classList.remove('hidden');
    return;
  }
  cursorEl.textContent = 'Jalan';
}

function setHovered(h) {
  hoveredHotspot = h;
  document.querySelectorAll('#hotspot-layer .hotspot').forEach((b) => {
    b.classList.toggle('hot', b.dataset.hotspotId === (h && h.id));
  });
  updateCursorLabel(selectedItemId);
}
