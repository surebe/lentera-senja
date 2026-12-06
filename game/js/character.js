// character.js — Nara + Pak Darma + kucing + camar, digambar dengan kode (canvas
// vector, gaya lukis datar selaras palet senja). Nara berjalan dengan tween +
// ayunan langkah; camar bisa terbang pergi; kucing duduk di adegan akhir.

const canvas = () => document.getElementById('actors');
const ctx = () => canvas().getContext('2d');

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
  if (anim.lanternLit && sceneId === 'lantern') drawLensGlow(g, reducedMotion);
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
  g.scale(anim.facing, 1);

  // Bayangan.
  g.fillStyle = 'rgba(10, 14, 34, 0.35)';
  g.beginPath();
  g.ellipse(0, bob + 2, 26, 6, 0, 0, Math.PI * 2);
  g.fill();

  // Kaki (ayunan langkah).
  g.strokeStyle = '#2b2118';
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-4, -34);
  g.lineTo(-4 + legSwing, 0);
  g.moveTo(4, -34);
  g.lineTo(4 - legSwing, 0);
  g.stroke();

  // Jubah amber.
  g.fillStyle = '#e08a2e';
  g.beginPath();
  g.moveTo(-16, -78);
  g.quadraticCurveTo(0, -86, 16, -78);
  g.lineTo(22, -30);
  g.quadraticCurveTo(0, -22, -22, -30);
  g.closePath();
  g.fill();
  // Ikat pinggang + kerah.
  g.fillStyle = '#7a3f16';
  g.fillRect(-17, -52, 34, 5);
  g.fillStyle = '#f2b544';
  g.beginPath();
  g.moveTo(-12, -80);
  g.quadraticCurveTo(0, -72, 12, -80);
  g.lineTo(12, -74);
  g.quadraticCurveTo(0, -67, -12, -74);
  g.closePath();
  g.fill();

  // Lengan.
  g.strokeStyle = '#e08a2e';
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(-13, -72);
  g.lineTo(-20 + sway, -46);
  g.moveTo(13, -72);
  g.lineTo(20 - sway, -46);
  g.stroke();

  // Kepala + rambut disanggul.
  g.fillStyle = '#f0c39a';
  g.beginPath();
  g.arc(0, -94, 13, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#241a12';
  g.beginPath();
  g.arc(0, -97, 13.5, Math.PI, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(0, -110, 6, 0, Math.PI * 2); // sanggul
  g.fill();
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

  g.fillStyle = 'rgba(10, 14, 34, 0.35)';
  g.beginPath();
  g.ellipse(0, 2, 24, 6, 0, 0, Math.PI * 2);
  g.fill();

  // Kaki + celana.
  g.fillStyle = '#3a3f52';
  g.fillRect(-12, -34, 10, 34);
  g.fillRect(3, -34, 10, 34);
  // Kemeja biru + rompi.
  g.fillStyle = '#4a6b8a';
  g.beginPath();
  g.moveTo(-15, -76);
  g.quadraticCurveTo(0, -82, 15, -76);
  g.lineTo(18, -32);
  g.lineTo(-18, -32);
  g.closePath();
  g.fill();
  g.fillStyle = '#6b4f2a';
  g.fillRect(-15, -76, 30, 8);
  // Lengan bersedekap.
  g.strokeStyle = '#4a6b8a';
  g.lineWidth = 8;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-13, -70);
  g.quadraticCurveTo(0, -52, 12, -66);
  g.stroke();
  // Kepala + janggut + topi.
  g.fillStyle = '#e8b98d';
  g.beginPath();
  g.arc(0, -90, 12, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#d8d8d0';
  g.beginPath();
  g.moveTo(-11, -86);
  g.quadraticCurveTo(0, -72, 11, -86);
  g.quadraticCurveTo(0, -80, -11, -86);
  g.fill();
  g.fillStyle = '#2e4a3a';
  g.beginPath();
  g.arc(0, -98, 12.5, Math.PI, Math.PI * 2);
  g.fill();
  g.fillRect(-14, -100, 28, 4);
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

  g.fillStyle = 'rgba(10, 14, 34, 0.35)';
  g.beginPath();
  g.ellipse(0, 2, 20, 5, 0, 0, Math.PI * 2);
  g.fill();

  // Ekor.
  g.strokeStyle = '#d97b2e';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(14, -6);
  g.quadraticCurveTo(28, -10 + tailWave, 24, -26 + tailWave);
  g.stroke();
  // Badan duduk.
  g.fillStyle = '#e08a2e';
  g.beginPath();
  g.ellipse(0, -14, 16, 16, 0, 0, Math.PI * 2);
  g.fill();
  // Kepala + telinga.
  g.beginPath();
  g.arc(-2, -34, 11, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(-11, -42);
  g.lineTo(-8, -52);
  g.lineTo(-3, -43);
  g.moveTo(5, -43);
  g.lineTo(8, -52);
  g.lineTo(11, -42);
  g.closePath();
  g.fill();
  // Belang.
  g.strokeStyle = '#b35c14';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-8, -44);
  g.lineTo(-6, -38);
  g.moveTo(2, -44);
  g.lineTo(4, -38);
  g.stroke();
  // Mata.
  g.fillStyle = '#241708';
  if (petted) {
    g.beginPath();
    g.moveTo(-7, -34);
    g.lineTo(-4, -32);
    g.lineTo(-7, -30);
    g.moveTo(1, -34);
    g.lineTo(4, -32);
    g.lineTo(1, -30);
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
  // Sarang (hanya saat camar belum terbang).
  if (!anim.gullFlying) {
    g.strokeStyle = '#6b4f2a';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(0, 8, 22, 7, 0, 0, Math.PI);
    g.stroke();
  }
  // Badan + sayap + kepala camar putih.
  g.fillStyle = '#f4f1e8';
  g.beginPath();
  g.ellipse(0, 0, 13, 7, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(-4, -4);
  g.quadraticCurveTo(-16, -14 - flap, -24, -8 - flap);
  g.quadraticCurveTo(-12, -2, -4, -2);
  g.closePath();
  g.fill();
  g.beginPath();
  g.arc(11, -5, 5, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#f2b544';
  g.beginPath();
  g.moveTo(15, -6);
  g.lineTo(21, -4);
  g.lineTo(15, -2);
  g.closePath();
  g.fill();
  g.fillStyle = '#241708';
  g.beginPath();
  g.arc(12, -6, 1.4, 0, Math.PI * 2);
  g.fill();
  g.restore();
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
  // Kaki tripod.
  g.strokeStyle = '#4a3620';
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, 2);
  g.lineTo(-16, 36);
  g.moveTo(0, 2);
  g.lineTo(16, 36);
  g.moveTo(0, 2);
  g.lineTo(0, 38);
  g.stroke();
  // Tabung kuningan mengarah ke laut.
  g.save();
  g.rotate(-0.35);
  g.fillStyle = '#b98a3e';
  roundRectPath(g, -26, -8, 52, 14, 6);
  g.fill();
  g.fillStyle = '#7a5a22';
  g.fillRect(22, -9, 6, 16);
  g.fillStyle = '#2b4a5a';
  g.beginPath();
  g.arc(-27, -1, 6, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.restore();
}

/** Papan pengumuman kayu — tebing senja. */
function drawNoticeBoardProp(g, x, y) {
  g.save();
  g.translate(x, y);
  g.fillStyle = '#4a3620';
  g.fillRect(-3, 0, 6, 46);
  g.fillStyle = '#7a5a30';
  roundRectPath(g, -34, -34, 68, 40, 4);
  g.fill();
  g.strokeStyle = '#4a3620';
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = '#f4ecd8';
  g.fillRect(-27, -27, 54, 12);
  g.fillRect(-27, -11, 54, 12);
  g.strokeStyle = '#8a7a5a';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(-22, -21);
  g.lineTo(22, -21);
  g.moveTo(-22, -5);
  g.lineTo(14, -5);
  g.stroke();
  g.restore();
}

/** Pintu kayu kecil (pintu belakang / pintu keluar) — ruang lentera & gudang. */
function drawDoorProp(g, x, y) {
  g.save();
  g.translate(x, y);
  g.fillStyle = '#4a3020';
  roundRectPath(g, -30, -58, 60, 116, 18);
  g.fill();
  g.strokeStyle = '#2e1d12';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-10, -56);
  g.lineTo(-10, 56);
  g.moveTo(10, -56);
  g.lineTo(10, 56);
  g.stroke();
  g.fillStyle = '#f2b544';
  g.beginPath();
  g.arc(16, 4, 4, 0, Math.PI * 2);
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
