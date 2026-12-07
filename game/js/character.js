// character.js — Nara + Pak Darma + kucing + camar + properti adegan,
// dilukis INTO adegan dengan helper cat minyak (paint.js): isian bertekstur
// sapuan kuas, cahaya senja konsisten dari kiri-atas, tepi lukis lembut,
// bayangan kontak membumi. Geometri, posisi, dan animasi sama seperti
// versi datar sebelumnya — yang berubah hanya cara menggambarnya, supaya
// tokoh menyatu dengan latar lukisan (bukan stiker kertas di atasnya).

import { paintShape, paintCircle, paintEllipse, tube, contactShadow, PAL } from './paint.js';

const canvas = () => document.getElementById('actors');
const ctx = () => canvas().getContext('2d');

// --- Sprite lukisan HD (aset generate, di-chroma-key ke PNG transparan) ---
// Jalur utama menggambar sekarang adalah sprite lukisan ini; gambar kode
// di bawah tetap hidup sebagai cadangan bila sprite belum termuat.
const SPRITES = {};
for (const name of ['nara', 'darma', 'cat', 'gull', 'telescope', 'board', 'door']) {
  const img = new Image();
  img.src = `assets/sprites/${name}.png`;
  SPRITES[name] = img;
}
function spriteReady(name) {
  const img = SPRITES[name];
  return !!(img && img.complete && img.naturalWidth > 0);
}
/** Gambar sprite dengan tinggi h, terpusat di cx, alas di bottom. */
function drawSprite(g, name, cx, bottom, h) {
  const img = SPRITES[name];
  const w = (h * img.naturalWidth) / img.naturalHeight;
  g.drawImage(img, cx - w / 2, bottom - h, w, h);
}

let frozen = false;
/** Bekukan waktu animasi (mode foto) supaya screenshot deterministik. */
export function setAnimationFrozen(v) { frozen = v; }

/** Keadaan animasi yang dimiliki main.js. */
export const anim = {
  naraX: 300,
  naraY: 622,
  facing: 1,          // 1 kanan, -1 kiri
  walking: false,
  walkPhase: 0,
  gullFlying: false,  // camar sedang terbang pergi
  gullX: 168,
  gullY: 470,
  gullT: 0,
  lanternLit: false,
  beamAngle: -0.35,   // sudut sorot lentera di adegan akhir
  time: 0,
};

export function resetAnim(scene) {
  anim.naraX = scene.enterX;
  anim.naraY = scene.groundY;
  anim.facing = 1;
  anim.walking = false;
  anim.walkPhase = 0;
}

/** Gambar seluruh lapisan aktor untuk satu frame. */
export function drawFrame(sceneId, flags, reducedMotion) {
  const g = ctx();
  g.clearRect(0, 0, 1280, 720);
  if (!frozen) anim.time += 1 / 60;

  if (sceneId === 'cliff') {
    if (!flags.fishGiven) drawGull(g, reducedMotion);
    drawTelescopeProp(g, 470, 432);
    drawNoticeBoardProp(g, 1152, 452);
    drawDarma(g, 772, 468, reducedMotion);
  }
  if (sceneId === 'boathouse') {
    drawDoorProp(g, 110, 520);
    drawCat(g, 880, 600, flags.catPetted, reducedMotion);
  }
  if (sceneId === 'finale') {
    drawBeam(g, reducedMotion);
    drawCat(g, 430, 655, true, reducedMotion);
  }
  drawNara(g, reducedMotion);
  gradeActors(g);
  if (anim.lanternLit && sceneId === 'lantern') drawLensGlow(g, reducedMotion);
}

/**
 * Sentuhan penyatu: sapuan warna senja sangat tipis HANYA di atas piksel
 * aktor (source-atop) — hangat di atas, indigo di bawah — supaya tokoh
 * terasa disinari cahaya yang sama dengan lukisan latarnya.
 */
function gradeActors(g) {
  g.save();
  g.globalCompositeOperation = 'source-atop';
  const grade = g.createLinearGradient(0, 0, 0, 720);
  grade.addColorStop(0, 'rgba(255,176,102,0.055)');
  grade.addColorStop(0.55, 'rgba(120,90,120,0.02)');
  grade.addColorStop(1, 'rgba(18,26,66,0.06)');
  g.fillStyle = grade;
  g.fillRect(0, 0, 1280, 720);
  g.restore();
}

// --- Nara: jubah amber, rambut gelap disanggul, siluet jelas ---

function drawNara(g, reducedMotion) {
  const x = anim.naraX;
  const y = anim.naraY;
  const bob = anim.walking && !reducedMotion ? Math.abs(Math.sin(anim.walkPhase)) * 4 : 0;
  const legSwing = anim.walking && !reducedMotion ? Math.sin(anim.walkPhase) * 7 : 0;
  const sway = !reducedMotion ? Math.sin(anim.time * 1.4) * 1.5 : 0;

  g.save();
  g.translate(x, y - bob);

  // Bayangan kontak lembut di tanah.
  contactShadow(g, 0, bob + 2, 30, 7, 0.45);

  // Jalur utama: sprite lukisan HD. Berjalan = goyangan halus + bob
  // (sprite diam, badan berayun mengikuti fase langkah).
  if (spriteReady('nara')) {
    g.save();
    g.scale(anim.facing, 1);
    if (anim.walking && !reducedMotion) g.rotate(Math.sin(anim.walkPhase) * 0.03);
    else if (!reducedMotion) g.rotate(Math.sin(anim.time * 1.4) * 0.006);
    drawSprite(g, 'nara', 0, bob + 3, 120);
    g.restore();
    g.restore();
    return;
  }
  g.scale(anim.facing, 1);

  // Kaki celana gelap (tabung lukis, ayunan langkah sama seperti sebelumnya).
  tube(g, (c) => { c.beginPath(); c.moveTo(-4, -34); c.lineTo(-4 + legSwing, -2); }, 7, PAL.pantsD);
  tube(g, (c) => { c.beginPath(); c.moveTo(4, -34); c.lineTo(4 - legSwing, -2); }, 7, PAL.pantsD);
  // Sepatu kulit kecil.
  paintEllipse(g, -4 + legSwing, 0, 6.5, 3.2, PAL.leather, 17, { strokes: 3 });
  paintEllipse(g, 4 - legSwing, 0, 6.5, 3.2, PAL.leather, 18, { strokes: 3 });

  // Jubah amber bertekstur kuas + lipatan kain.
  const cloakPath = (c) => {
    c.beginPath();
    c.moveTo(-16, -78);
    c.quadraticCurveTo(0, -86, 16, -78);
    c.lineTo(22, -30);
    c.quadraticCurveTo(0, -22, -22, -30);
    c.closePath();
  };
  paintShape(g, cloakPath, PAL.cloak, {
    bbox: { x: -22, y: -86, w: 44, h: 64 }, seed: 11, strokes: 30, angle: 1.15, maxLen: 15,
  });
  // Lipatan kain: goresan gelap melengkung + satu lipatan terang.
  g.strokeStyle = 'rgba(122,58,10,0.42)';
  g.lineWidth = 2;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-8, -50); g.quadraticCurveTo(-7, -38, -6, -28);
  g.moveTo(3, -52); g.quadraticCurveTo(3.5, -40, 3, -27);
  g.moveTo(11, -50); g.quadraticCurveTo(10, -40, 9, -29);
  g.stroke();
  g.strokeStyle = 'rgba(255,199,102,0.35)';
  g.beginPath();
  g.moveTo(-2, -80); g.quadraticCurveTo(-1.5, -66, -1, -54);
  g.stroke();

  // Ikat pinggang kulit + gesper kuningan.
  paintShape(g, (c) => { c.beginPath(); c.rect(-17, -52, 34, 5); }, PAL.leather, {
    bbox: { x: -17, y: -52, w: 34, h: 5 }, seed: 12, strokes: 5, edge: 1,
  });
  paintShape(g, (c) => { c.beginPath(); c.rect(-3, -52.5, 6, 6); }, PAL.brass, {
    bbox: { x: -3, y: -52.5, w: 6, h: 6 }, seed: 19, strokes: 2, edge: 0.8,
  });
  // Kerah terang.
  const collarPal = { ...PAL.cloak, base: '#eda93c' };
  paintShape(g, (c) => {
    c.beginPath();
    c.moveTo(-12, -80);
    c.quadraticCurveTo(0, -72, 12, -80);
    c.lineTo(12, -74);
    c.quadraticCurveTo(0, -67, -12, -74);
    c.closePath();
  }, collarPal, { bbox: { x: -12, y: -80, w: 24, h: 13 }, seed: 13, strokes: 7, angle: 0.4 });

  // Lengan jubah + tangan kulit.
  tube(g, (c) => { c.beginPath(); c.moveTo(-13, -72); c.lineTo(-20 + sway, -47); }, 9, PAL.cloak);
  tube(g, (c) => { c.beginPath(); c.moveTo(13, -72); c.lineTo(20 - sway, -47); }, 9, PAL.cloak);
  paintCircle(g, -20 + sway, -45, 3.6, PAL.skin, 14, { strokes: 3 });
  paintCircle(g, 20 - sway, -45, 3.6, PAL.skin, 15, { strokes: 3 });

  // Kepala kulit + rambut disanggul.
  paintCircle(g, 0, -94, 13, PAL.skin, 16, { strokes: 13 });
  // Pipi hangat.
  g.fillStyle = 'rgba(214,130,80,0.30)';
  g.beginPath();
  g.ellipse(6.5, -89, 3.2, 2.1, 0, 0, Math.PI * 2);
  g.fill();
  paintShape(g, (c) => {
    c.beginPath();
    c.arc(0, -97, 13.5, Math.PI, Math.PI * 2);
    c.closePath();
  }, PAL.hair, { bbox: { x: -13.5, y: -110.5, w: 27, h: 13.5 }, seed: 20, strokes: 11, angle: 0.25 });
  paintCircle(g, 0, -110, 6, PAL.hair, 21, { strokes: 6 });
  // Kilau rambut mengikuti arah cahaya.
  g.strokeStyle = 'rgba(190,140,84,0.55)';
  g.lineWidth = 1.8;
  g.beginPath();
  g.arc(0, -97, 10, Math.PI * 1.18, Math.PI * 1.62);
  g.stroke();
  // Mata (satu sisi, sesuai arah hadap).
  g.fillStyle = '#241708';
  g.beginPath();
  g.arc(5, -94, 1.8, 0, Math.PI * 2);
  g.fill();

  g.restore();
}

// --- Pak Darma: nelayan tua, topi, janggut abu-abu, kemeja biru ---

function drawDarma(g, x, y, reducedMotion) {
  const sway = !reducedMotion ? Math.sin(anim.time * 1.1 + 2) * 1.2 : 0;
  g.save();
  g.translate(x, y);

  contactShadow(g, 0, 2, 28, 7, 0.45);

  // Jalur utama: sprite lukisan HD (napas halus lewat goyangan sangat kecil).
  if (spriteReady('darma')) {
    g.save();
    if (!reducedMotion) g.rotate(Math.sin(anim.time * 1.1 + 2) * 0.005);
    drawSprite(g, 'darma', 0, 3, 118);
    g.restore();
    g.restore();
    return;
  }

  // Kaki + celana + sepatu.
  paintShape(g, (c) => { c.beginPath(); c.rect(-12, -34, 10, 34); }, PAL.pantsB, {
    bbox: { x: -12, y: -34, w: 10, h: 34 }, seed: 21, strokes: 8, angle: 1.4, edge: 1.1,
  });
  paintShape(g, (c) => { c.beginPath(); c.rect(3, -34, 10, 34); }, PAL.pantsB, {
    bbox: { x: 3, y: -34, w: 10, h: 34 }, seed: 22, strokes: 8, angle: 1.4, edge: 1.1,
  });
  paintEllipse(g, -7, 0, 6.5, 3.2, PAL.leather, 23, { strokes: 3 });
  paintEllipse(g, 8, 0, 6.5, 3.2, PAL.leather, 24, { strokes: 3 });

  // Kemeja biru bertekstur + pita rompi kulit.
  paintShape(g, (c) => {
    c.beginPath();
    c.moveTo(-15, -76);
    c.quadraticCurveTo(0, -82, 15, -76);
    c.lineTo(18, -32);
    c.lineTo(-18, -32);
    c.closePath();
  }, PAL.shirt, { bbox: { x: -18, y: -82, w: 36, h: 50 }, seed: 25, strokes: 26, angle: 1.1, maxLen: 13 });
  paintShape(g, (c) => { c.beginPath(); c.rect(-15, -76, 30, 8); }, PAL.leather, {
    bbox: { x: -15, y: -76, w: 30, h: 8 }, seed: 26, strokes: 6, edge: 1,
  });
  // Kancing kecil.
  g.fillStyle = 'rgba(16,20,34,0.65)';
  g.beginPath();
  g.arc(0 + sway * 0.2, -62, 1.5, 0, Math.PI * 2);
  g.arc(0 + sway * 0.2, -50, 1.5, 0, Math.PI * 2);
  g.fill();

  // Lengan bersedekap (dua tabung menyilang) + tangan.
  tube(g, (c) => { c.beginPath(); c.moveTo(13, -68); c.quadraticCurveTo(2, -50, -11, -63); }, 7.5, PAL.shirt);
  tube(g, (c) => { c.beginPath(); c.moveTo(-13, -70); c.quadraticCurveTo(0, -52, 12, -66); }, 8, PAL.shirt);
  paintCircle(g, 12, -66, 3.3, PAL.skin, 27, { strokes: 3 });
  paintCircle(g, -11, -63, 3.1, PAL.skin, 28, { strokes: 3 });

  // Kepala + janggut berhelai + topi.
  paintCircle(g, 0, -90, 12, PAL.skin, 29, { strokes: 12 });
  paintShape(g, (c) => {
    c.beginPath();
    c.moveTo(-11, -86);
    c.quadraticCurveTo(0, -72, 11, -86);
    c.quadraticCurveTo(0, -80, -11, -86);
    c.closePath();
  }, PAL.beard, { bbox: { x: -11, y: -87, w: 22, h: 15 }, seed: 30, strokes: 30, angle: 1.35, maxLen: 9 });
  // Helai janggut yang lebih gelap.
  g.strokeStyle = 'rgba(104,106,118,0.5)';
  g.lineWidth = 1.3;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-6, -85); g.lineTo(-5, -77);
  g.moveTo(0, -84); g.lineTo(0, -75);
  g.moveTo(6, -85); g.lineTo(5, -77);
  g.stroke();
  // Topi: kubah + tepian.
  paintShape(g, (c) => {
    c.beginPath();
    c.arc(0, -98, 12.5, Math.PI, Math.PI * 2);
    c.closePath();
  }, PAL.hat, { bbox: { x: -12.5, y: -110.5, w: 25, h: 12.5 }, seed: 31, strokes: 10, angle: 0.25 });
  paintShape(g, (c) => { c.beginPath(); c.rect(-14, -100, 28, 4); }, PAL.hat, {
    bbox: { x: -14, y: -100, w: 28, h: 4 }, seed: 32, strokes: 5, edge: 1,
  });
  // Mata.
  g.fillStyle = '#241708';
  g.beginPath();
  g.arc(-4, -90, 1.6, 0, Math.PI * 2);
  g.arc(5, -90, 1.6, 0, Math.PI * 2);
  g.fill();

  g.restore();
}

// --- Kucing oren: duduk, ekor melingkar, mengeong saat dibelai ---

function drawCat(g, x, y, petted, reducedMotion) {
  const tailWave = !reducedMotion ? Math.sin(anim.time * 2) * 4 : 0;
  g.save();
  g.translate(x, y);

  contactShadow(g, 0, 2, 24, 6, 0.4);

  // Jalur utama: sprite lukisan HD.
  if (spriteReady('cat')) {
    drawSprite(g, 'cat', 0, 3, 56);
    g.restore();
    return;
  }

  // Ekor berbelang.
  tube(g, (c) => {
    c.beginPath();
    c.moveTo(14, -6);
    c.quadraticCurveTo(28, -10 + tailWave, 24, -26 + tailWave);
  }, 6, PAL.cat);
  g.strokeStyle = 'rgba(168,90,18,0.6)';
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(19, -8 + tailWave * 0.4); g.lineTo(23, -11 + tailWave * 0.4);
  g.moveTo(24, -17 + tailWave * 0.8); g.lineTo(28, -18 + tailWave * 0.8);
  g.stroke();
  // Badan duduk bertekstur + perut terang.
  paintEllipse(g, 0, -14, 16, 16, PAL.cat, 33, { strokes: 22 });
  g.fillStyle = 'rgba(255,220,160,0.32)';
  g.beginPath();
  g.ellipse(0, -8, 8.5, 8, 0, 0, Math.PI * 2);
  g.fill();
  // Belang di sisi badan.
  g.strokeStyle = 'rgba(168,90,18,0.45)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-13, -20); g.quadraticCurveTo(-9, -16, -12, -10);
  g.moveTo(13, -20); g.quadraticCurveTo(9, -16, 12, -10);
  g.stroke();
  // Kepala + telinga.
  paintCircle(g, -2, -34, 11, PAL.cat, 34, { strokes: 14 });
  paintShape(g, (c) => {
    c.beginPath();
    c.moveTo(-11, -42); c.lineTo(-8, -52); c.lineTo(-3, -43);
    c.closePath();
  }, PAL.cat, { bbox: { x: -11, y: -52, w: 8, h: 10 }, seed: 35, strokes: 3, edge: 1 });
  paintShape(g, (c) => {
    c.beginPath();
    c.moveTo(5, -43); c.lineTo(8, -52); c.lineTo(11, -42);
    c.closePath();
  }, PAL.cat, { bbox: { x: 5, y: -52, w: 6, h: 10 }, seed: 36, strokes: 3, edge: 1 });
  g.fillStyle = 'rgba(255,178,138,0.75)';
  g.beginPath();
  g.moveTo(-8.5, -43); g.lineTo(-7.5, -48); g.lineTo(-5, -43.5);
  g.closePath();
  g.fill();
  // Belang dahi.
  g.strokeStyle = 'rgba(168,90,18,0.55)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-8, -44); g.lineTo(-6, -38);
  g.moveTo(2, -44); g.lineTo(4, -38);
  g.stroke();
  // Hidung kecil + mata.
  g.fillStyle = 'rgba(150,60,40,0.85)';
  g.beginPath();
  g.moveTo(-3.6, -30.5); g.lineTo(-0.4, -30.5); g.lineTo(-2, -28.8);
  g.closePath();
  g.fill();
  g.fillStyle = '#241708';
  if (petted) {
    g.strokeStyle = '#241708';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-7, -34); g.lineTo(-4, -32); g.lineTo(-7, -30);
    g.moveTo(1, -34); g.lineTo(4, -32); g.lineTo(1, -30);
    g.stroke();
  } else {
    g.beginPath();
    g.arc(-5, -33, 1.8, 0, Math.PI * 2);
    g.arc(3, -33, 1.8, 0, Math.PI * 2);
    g.fill();
  }

  g.restore();
}

// --- Camar di sarang: terbang pergi saat diberi ikan ---

function drawGull(g, reducedMotion) {
  let x = 168;
  let y = 470;
  let scale = 1;
  if (anim.gullFlying) {
    const t = Math.min(anim.gullT, 1);
    x = 168 + t * 700;
    y = 470 - t * 330 - Math.sin(t * Math.PI) * 40;
    scale = 1 + t * 0.4;
  }
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  const flap = anim.gullFlying && !reducedMotion ? Math.sin(anim.time * 14) * 10 : 0;
  // Jalur utama: sprite lukisan HD di atas sarang ranting yang sama.
  if (spriteReady('gull')) {
    if (!anim.gullFlying) drawNest(g);
    g.save();
    if (anim.gullFlying) g.rotate(-0.1);
    drawSprite(g, 'gull', 0, 10, 42);
    g.restore();
    g.restore();
    return;
  }
  // Sarang ranting berlapis (hanya saat camar belum terbang).
  if (!anim.gullFlying) drawNest(g);
  // Badan putih berbayangan biru-abu + sayap berbulu + kepala.
  paintEllipse(g, 0, 0, 13, 7, PAL.gull, 41, { strokes: 12 });
  const wingPal = { ...PAL.gull, base: '#e2e5ee' };
  paintShape(g, (c) => {
    c.beginPath();
    c.moveTo(-4, -4);
    c.quadraticCurveTo(-16, -14 - flap, -24, -8 - flap);
    c.quadraticCurveTo(-12, -2, -4, -2);
    c.closePath();
  }, wingPal, { bbox: { x: -24, y: -14 - Math.max(flap, 0), w: 20, h: 12 + Math.max(flap, 0) }, seed: 42, strokes: 8, angle: -0.5 });
  // Garis bulu sayap.
  g.strokeStyle = 'rgba(120,134,164,0.4)';
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(-8, -5); g.quadraticCurveTo(-14, -9 - flap * 0.7, -19, -8 - flap * 0.7);
  g.moveTo(-6, -3); g.quadraticCurveTo(-11, -6 - flap * 0.5, -15, -5 - flap * 0.5);
  g.stroke();
  paintCircle(g, 11, -5, 5, PAL.gull, 43, { strokes: 5 });
  // Paruh kuningan.
  paintShape(g, (c) => {
    c.beginPath();
    c.moveTo(15, -6); c.lineTo(21, -4); c.lineTo(15, -2);
    c.closePath();
  }, PAL.brass, { bbox: { x: 15, y: -6, w: 6, h: 4 }, seed: 44, strokes: 2, edge: 0.8 });
  g.fillStyle = '#241708';
  g.beginPath();
  g.arc(12, -6, 1.4, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Sarang ranting camar (tetap digambar kode — alas tempat sprite bertengger). */
function drawNest(g) {
  contactShadow(g, 0, 12, 24, 5, 0.3);
  const twigTones = ['#6b4f2a', '#86643a', '#4e3820', '#77572f'];
  for (let i = 0; i < 4; i++) {
    g.strokeStyle = twigTones[i];
    g.globalAlpha = 0.85;
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.beginPath();
    g.ellipse(0, 8, 22 - i * 2.5, 7 - i * 0.8, 0, 0.15 + i * 0.12, Math.PI - 0.15 - i * 0.12);
    g.stroke();
  }
  g.globalAlpha = 1;
  g.strokeStyle = '#54401f';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(-18, 10); g.lineTo(-8, 5);
  g.moveTo(6, 11); g.lineTo(14, 6);
  g.moveTo(-4, 12); g.lineTo(2, 6);
  g.stroke();
}

/** Cahaya hangat saat lentera menyala di ruang lentera. */
function drawLensGlow(g, reducedMotion) {
  const flicker = reducedMotion ? 0.9 : 0.82 + Math.sin(anim.time * 3) * 0.06;
  const grad = g.createRadialGradient(640, 300, 40, 640, 300, 340);
  grad.addColorStop(0, `rgba(255, 214, 120, ${0.55 * flicker})`);
  grad.addColorStop(1, 'rgba(255, 214, 120, 0)');
  g.fillStyle = grad;
  g.fillRect(280, -40, 720, 680);
}

// --- Properti adegan (digambar dengan kode agar tiap hotspot punya wujud) ---

/** Teleskop tua di atas tripod — tebing senja. */
function drawTelescopeProp(g, x, y) {
  g.save();
  g.translate(x, y);
  contactShadow(g, 0, 38, 22, 5, 0.32);
  // Jalur utama: sprite lukisan HD.
  if (spriteReady('telescope')) {
    drawSprite(g, 'telescope', 2, 40, 80);
    g.restore();
    return;
  }
  // Kaki tripod kayu.
  tube(g, (c) => { c.beginPath(); c.moveTo(0, 2); c.lineTo(-16, 36); }, 4, PAL.wood);
  tube(g, (c) => { c.beginPath(); c.moveTo(0, 2); c.lineTo(16, 36); }, 4, PAL.wood);
  tube(g, (c) => { c.beginPath(); c.moveTo(0, 2); c.lineTo(0, 38); }, 4, PAL.wood);
  paintCircle(g, 0, 2, 3.6, PAL.brass, 50, { strokes: 3 });
  // Tabung kuningan mengarah ke laut, bergardasi + cincin ujung + lensa kaca.
  g.save();
  g.rotate(-0.35);
  paintShape(g, (c) => roundRectPath(c, -26, -8, 52, 14, 6), PAL.brass, {
    bbox: { x: -26, y: -8, w: 52, h: 14 }, seed: 51, strokes: 13, angle: 0.05, maxLen: 14,
  });
  paintShape(g, (c) => { c.beginPath(); c.rect(21, -9, 7, 16); }, { ...PAL.brass, base: '#8a6420' }, {
    bbox: { x: 21, y: -9, w: 7, h: 16 }, seed: 52, strokes: 3, edge: 1,
  });
  const glassPal = { base: '#2b4a5a', light: 'rgba(140,200,220,0.9)', dark: 'rgba(8,20,30,0.9)', deep: '#0e2430', hi: '#a8dcea' };
  paintCircle(g, -27, -1, 6, glassPal, 53, { strokes: 4 });
  g.fillStyle = 'rgba(220,245,255,0.8)';
  g.beginPath();
  g.arc(-29, -3, 1.8, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.restore();
}

/** Papan pengumuman kayu — tebing senja. */
function drawNoticeBoardProp(g, x, y) {
  g.save();
  g.translate(x, y);
  contactShadow(g, 0, 46, 18, 4.5, 0.3);
  // Jalur utama: sprite lukisan HD.
  if (spriteReady('board')) {
    drawSprite(g, 'board', 0, 47, 88);
    g.restore();
    return;
  }
  // Tiang + papan kayu berbutir.
  paintShape(g, (c) => { c.beginPath(); c.rect(-3, 0, 6, 46); }, PAL.woodDk, {
    bbox: { x: -3, y: 0, w: 6, h: 46 }, seed: 61, strokes: 6, angle: 1.5, edge: 1,
  });
  paintShape(g, (c) => roundRectPath(c, -34, -34, 68, 40, 4), PAL.wood, {
    bbox: { x: -34, y: -34, w: 68, h: 40 }, seed: 62, strokes: 20, angle: 0.08, maxLen: 20,
  });
  // Sambungan papan.
  g.strokeStyle = 'rgba(36,21,8,0.4)';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(-33, -21); g.lineTo(33, -21);
  g.moveTo(-33, -8); g.lineTo(33, -8);
  g.stroke();
  // Dua lembar kertas pengumuman.
  paintShape(g, (c) => { c.beginPath(); c.rect(-27, -27, 54, 12); }, PAL.paper, {
    bbox: { x: -27, y: -27, w: 54, h: 12 }, seed: 63, strokes: 5, edge: 1,
  });
  paintShape(g, (c) => { c.beginPath(); c.rect(-27, -11, 54, 12); }, PAL.paper, {
    bbox: { x: -27, y: -11, w: 54, h: 12 }, seed: 64, strokes: 5, edge: 1,
  });
  g.strokeStyle = 'rgba(110,95,70,0.6)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(-22, -21); g.lineTo(22, -21);
  g.moveTo(-22, -5); g.lineTo(14, -5);
  g.stroke();
  // Paku di sudut papan.
  g.fillStyle = 'rgba(30,20,10,0.8)';
  g.beginPath();
  g.arc(-30, -30, 1.6, 0, Math.PI * 2);
  g.arc(30, -30, 1.6, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Pintu kayu kecil (pintu belakang / pintu keluar) — ruang lentera & gudang. */
function drawDoorProp(g, x, y) {
  g.save();
  g.translate(x, y);
  contactShadow(g, 0, 58, 32, 6, 0.35);
  // Jalur utama: sprite lukisan HD (sedikit dilebarkan dari aspek aslinya
  // supaya kehadiran pintunya setara kusen di lukisan latar).
  if (spriteReady('door')) {
    g.drawImage(SPRITES.door, -25, 59 - 122, 50, 122);
    g.restore();
    return;
  }
  // Badan pintu: papan vertikal berbutir kayu.
  paintShape(g, (c) => roundRectPath(c, -30, -58, 60, 116, 18), PAL.woodDk, {
    bbox: { x: -30, y: -58, w: 60, h: 116 }, seed: 71, strokes: 36, angle: 1.5, maxLen: 22,
  });
  // Alur antar-papan: garis gelap + sisi terang tipis di sebelahnya.
  g.lineCap = 'round';
  for (const px of [-10, 10]) {
    g.strokeStyle = 'rgba(18,9,3,0.55)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(px, -54); g.lineTo(px, 54);
    g.stroke();
    g.strokeStyle = 'rgba(205,155,95,0.28)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(px + 2.2, -54); g.lineTo(px + 2.2, 54);
    g.stroke();
  }
  // Kenop kuningan.
  paintCircle(g, 16, 4, 4.2, PAL.brass, 72, { strokes: 3 });
  g.fillStyle = 'rgba(255,244,200,0.85)';
  g.beginPath();
  g.arc(14.8, 2.8, 1.2, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function roundRectPath(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** Sorot lentera menyapu laut di adegan akhir (lembut, dua lapis). */
function drawBeam(g, reducedMotion) {
  const sweep = reducedMotion ? -0.35 : -0.55 + Math.sin(anim.time * 0.35) * 0.25;
  g.save();
  g.translate(150, 110);
  // Halo di pangkal sorot.
  const halo = g.createRadialGradient(0, 0, 4, 0, 0, 120);
  halo.addColorStop(0, 'rgba(255, 224, 140, 0.55)');
  halo.addColorStop(1, 'rgba(255, 224, 140, 0)');
  g.fillStyle = halo;
  g.fillRect(-120, -120, 240, 240);
  g.rotate(sweep);
  // Lapis lebar yang lembut + inti yang lebih terang.
  const soft = g.createLinearGradient(0, 0, 1150, 0);
  soft.addColorStop(0, 'rgba(255, 220, 130, 0.34)');
  soft.addColorStop(1, 'rgba(255, 220, 130, 0)');
  g.fillStyle = soft;
  g.beginPath();
  g.moveTo(0, -40);
  g.lineTo(1150, -230);
  g.lineTo(1150, 230);
  g.lineTo(0, 40);
  g.closePath();
  g.fill();
  const core = g.createLinearGradient(0, 0, 1150, 0);
  core.addColorStop(0, 'rgba(255, 230, 150, 0.5)');
  core.addColorStop(1, 'rgba(255, 230, 150, 0)');
  g.fillStyle = core;
  g.beginPath();
  g.moveTo(0, -18);
  g.lineTo(1150, -110);
  g.lineTo(1150, 110);
  g.lineTo(0, 18);
  g.closePath();
  g.fill();
  g.restore();
}
