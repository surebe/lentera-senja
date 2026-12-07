// paint.js — helper lukis bergaya cat minyak untuk aktor + ikon: isian
// bertekstur sapuan kuas (deterministik, seed tetap), bayangan arah cahaya
// senja yang konsisten, tepi lukis yang lembut, dan bayangan kontak yang
// menyatu dengan tanah. Dipakai character.js dan inventory.js supaya tokoh
// dan benda terasa dilukis INTO adegan, bukan ditempel sebagai stiker.

/** PRNG deterministik (mulberry32) — tekstur sama di setiap frame. */
export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Isi satu path dengan perlakuan lukisan:
 *  - fill warna dasar
 *  - gradasi cahaya arah kiri-atas (hangat) → bayangan bawah (teal gelap)
 *  - sapuan kuas pendek semi-transparan di dalam klip path (seed tetap)
 *  - tepi dilukis: goresan gradasi terang-di-atas → gelap-di-bawah
 * trace(g) hanya membangun path (tanpa fill/stroke).
 * pal = { base, light(rgba), dark(rgba), deep } ; o = { bbox, seed, strokes, angle, shade }
 */
export function paintShape(g, trace, pal, o = {}) {
  const bb = o.bbox;
  trace(g);
  g.fillStyle = pal.base;
  g.fill();
  if (!bb) return;
  g.save();
  trace(g);
  g.clip();
  // Arah cahaya: hangat dari kiri-atas, bayangan jatuh ke kanan-bawah.
  const lg = g.createLinearGradient(bb.x, bb.y, bb.x + bb.w * 0.4, bb.y + bb.h);
  lg.addColorStop(0, pal.light);
  lg.addColorStop(0.45, 'rgba(0,0,0,0)');
  lg.addColorStop(1, pal.dark);
  g.globalAlpha = o.shade ?? 0.55;
  g.fillStyle = lg;
  g.fillRect(bb.x - 3, bb.y - 3, bb.w + 6, bb.h + 6);
  g.globalAlpha = 1;
  // Sapuan kuas.
  const rand = rng(o.seed ?? 7);
  const n = o.strokes ?? 22;
  const tones = [pal.light, pal.dark, pal.deep || pal.dark, pal.base];
  const maxLen = Math.min(bb.w, o.maxLen ?? 26);
  for (let i = 0; i < n; i++) {
    const sx = bb.x + rand() * bb.w;
    const sy = bb.y + rand() * bb.h;
    const len = (0.3 + rand() * 0.6) * maxLen;
    const ang = (o.angle ?? -0.3) + (rand() - 0.5) * 0.55;
    g.strokeStyle = tones[(rand() * tones.length) | 0];
    g.globalAlpha = 0.05 + rand() * 0.09;
    g.lineWidth = 1.3 + rand() * 2.6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(sx, sy);
    g.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
    g.stroke();
  }
  g.globalAlpha = 1;
  // Bayangan membumi di tepi bawah bentuk.
  const bg = g.createLinearGradient(0, bb.y + bb.h * 0.6, 0, bb.y + bb.h);
  bg.addColorStop(0, 'rgba(10,16,38,0)');
  bg.addColorStop(1, 'rgba(10,16,38,0.22)');
  g.fillStyle = bg;
  g.fillRect(bb.x - 3, bb.y - 3, bb.w + 6, bb.h + 6);
  g.restore();
  // Tepi lukis (tidak keras seperti potongan kertas).
  trace(g);
  const eg = g.createLinearGradient(0, bb.y, 0, bb.y + bb.h);
  eg.addColorStop(0, 'rgba(255,216,150,0.5)');
  eg.addColorStop(0.55, 'rgba(30,24,40,0.28)');
  eg.addColorStop(1, 'rgba(12,12,28,0.55)');
  g.strokeStyle = eg;
  g.lineWidth = o.edge ?? 1.6;
  g.stroke();
}

/** Lingkaran dilukis (kepala, kenop, lensa). */
export function paintCircle(g, cx, cy, r, pal, seed, o = {}) {
  paintShape(g, (c) => { c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); }, pal, {
    bbox: { x: cx - r, y: cy - r, w: r * 2, h: r * 2 },
    seed, strokes: o.strokes ?? 12, angle: -0.5, shade: o.shade ?? 0.5, edge: o.edge ?? 1.3,
  });
}

/** Elips dilukis (badan hewan, badan ikan). */
export function paintEllipse(g, cx, cy, rx, ry, pal, seed, o = {}) {
  paintShape(g, (c) => { c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); }, pal, {
    bbox: { x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2 },
    seed, strokes: o.strokes ?? 16, angle: o.angle ?? -0.3, shade: o.shade ?? 0.5, edge: o.edge ?? 1.4,
  });
}

/**
 * Anggota tubuh / pipa sebagai tabung bergaya lukis: tiga lintasan goresan
 * (gelap bergeser ke bawah-kanan, dasar, terang bergeser ke atas-kiri)
 * sehingga terbaca bervolume, bukan garis datar.
 * traceStroke(g) membangun path goresan (tanpa stroke).
 */
export function tube(g, traceStroke, w, pal, o = {}) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.save();
  g.translate(1.1, 1.4);
  traceStroke(g);
  g.strokeStyle = pal.deep || pal.dark;
  g.globalAlpha = 0.55;
  g.lineWidth = w;
  g.stroke();
  g.restore();
  traceStroke(g);
  g.strokeStyle = pal.base;
  g.globalAlpha = 1;
  g.lineWidth = w;
  g.stroke();
  g.save();
  g.translate(-0.9, -1.1);
  traceStroke(g);
  g.strokeStyle = pal.hi || pal.light;
  g.globalAlpha = o.hiAlpha ?? 0.75;
  g.lineWidth = Math.max(1.2, w * 0.42);
  g.stroke();
  g.restore();
  g.globalAlpha = 1;
}

/** Bayangan kontak lembut di tanah (gradasi radial, tepi menghilang). */
export function contactShadow(g, x, y, rx, ry, strength = 0.42) {
  g.save();
  g.translate(x, y);
  g.scale(1, ry / rx);
  const grad = g.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx);
  grad.addColorStop(0, `rgba(8,10,26,${strength})`);
  grad.addColorStop(0.65, `rgba(8,10,26,${strength * 0.45})`);
  grad.addColorStop(1, 'rgba(8,10,26,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(0, 0, rx, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

// Palet bersama (selaras lukisan latar senja).
export const PAL = {
  cloak:  { base: '#dd8427', light: 'rgba(255,198,98,0.85)', dark: 'rgba(122,58,10,0.85)', deep: '#8a4a0e', hi: '#ffc766' },
  skin:   { base: '#eec096', light: 'rgba(255,228,182,0.9)', dark: 'rgba(178,118,68,0.75)', deep: '#b07644', hi: '#ffe2b6' },
  hair:   { base: '#2e2013', light: 'rgba(140,98,56,0.85)', dark: 'rgba(6,4,2,0.9)', deep: '#120b06', hi: '#8c6238' },
  pantsD: { base: '#38291a', light: 'rgba(120,90,58,0.8)', dark: 'rgba(10,7,4,0.88)', deep: '#17100a', hi: '#78603e' },
  shirt:  { base: '#51748f', light: 'rgba(150,184,208,0.85)', dark: 'rgba(22,40,64,0.85)', deep: '#223c55', hi: '#9ec0d8' },
  pantsB: { base: '#41465c', light: 'rgba(120,128,156,0.8)', dark: 'rgba(14,16,30,0.88)', deep: '#23263a', hi: '#78809c' },
  beard:  { base: '#c9c9bf', light: 'rgba(255,255,248,0.9)', dark: 'rgba(104,106,118,0.85)', deep: '#7c7e88', hi: '#ffffff' },
  hat:    { base: '#33523f', light: 'rgba(110,158,120,0.8)', dark: 'rgba(12,26,16,0.88)', deep: '#1a3023', hi: '#6e9e78' },
  leather:{ base: '#6e4520', light: 'rgba(178,128,70,0.85)', dark: 'rgba(34,19,7,0.88)', deep: '#3c2410', hi: '#b28046' },
  cat:    { base: '#e59a3c', light: 'rgba(255,204,110,0.85)', dark: 'rgba(150,80,16,0.85)', deep: '#a85a12', hi: '#ffcc6e' },
  gull:   { base: '#f0ede3', light: 'rgba(255,255,255,0.95)', dark: 'rgba(140,156,186,0.8)', deep: '#8b9bb8', hi: '#ffffff' },
  brass:  { base: '#c1923f', light: 'rgba(255,224,132,0.9)', dark: 'rgba(106,72,18,0.88)', deep: '#6e4c12', hi: '#ffe084' },
  wood:   { base: '#6e4c28', light: 'rgba(172,124,64,0.8)', dark: 'rgba(36,21,8,0.88)', deep: '#402a12', hi: '#ac7c40' },
  woodDk: { base: '#59391d', light: 'rgba(146,102,52,0.8)', dark: 'rgba(24,13,5,0.9)', deep: '#2e1c0c', hi: '#926634' },
  paper:  { base: '#eee4cb', light: 'rgba(255,252,240,0.9)', dark: 'rgba(172,150,108,0.8)', deep: '#ac926c', hi: '#fffcf0' },
};
