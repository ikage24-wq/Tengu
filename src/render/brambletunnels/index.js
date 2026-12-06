// The Bramble Tunnels (Rootwood Hollow's third room, rebuilt 2026-11-29 from the player's OK'd concept;
// data/maps.js hollow3, `painted: 'brambletunnels'`): down under the oldest tree's roots, four levels.
//   drawBrambleBack     the earth in cross-section (scenery.js, in place of a sky): soil and strata,
//                       warmer up top and cooler down deep, the four tunnels dug through it, his great
//                       sleeping roots running across it all
//   drawBrambleGround   behind the walkers (BEHIND_GROUND; the floor is painted): the Sprouts' stump
//                       house (a window lit for each Sprout home), the mole burrows and the mole's
//                       things, glow-worm lanterns, the bramble clumps, the spore pools, Yomogi's
//                       trail of mugwort leaves, the bottom floor
//   drawBrambleLedge    the floors: root logs ('btRoot') and earth shelves ('btEarth') (terrain.js)
//   drawBrambleObject   a Sprout in its bramble cocoon (the room's cages): the bramble loosening as
//                       it's untangled; freed, the Sprout hops off home (render/scene.js)
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece, drawPiece, star4 } from '../bossart/kit.js';

const ID = 'hollow3';
const GROUND = 1080;
const OUT = '#3a2214';
const BARK = ['#a8744a', '#8a5a34', '#6a4226', '#4a2a16', '#2e1a0e'];
const MOSS = ['#9ad884', '#6ab85a', '#4a8a44', '#2e5a2e'];
// the tunnels: [x0, x1, top, floor, warm]
const TUNNELS = [[20, 1780, 60, 300, 1], [40, 1760, 360, 560, 1], [20, 1780, 610, 820, 0], [0, 1800, 880, 1080, 0]];
const ROOTS = [[0, 40, 900, 120, 26], [900, 110, 1800, 30, 30], [300, 330, 1500, 340, 18], [0, 600, 700, 590, 20], [1100, 590, 1800, 610, 22], [200, 860, 1600, 870, 16]];
const HOUSE = { x: 1350, y: 300 };
const BURROWS = [[300, 560], [900, 560], [1460, 560]];
const LANTERNS = [[1460, 500], [420, 480], [1060, 470], [1640, 760], [260, 1010]];
const BRAMBLES = [[0, 700, 0], [600, 700, 1], [1640, 720, 2], [200, 820, 1], [1100, 1060, 0]];
const POOLS = [[860, 120], [1380, 100]];
const LEAVES = [[200, 300], [600, 300], [700, 560], [1150, 560], [1700, 820], [1240, 820], [300, 1080]];

const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const at = (ctx, x, y, pc) => {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, pc);
  ctx.restore();
};
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005 || r <= 0.5) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function mossTop(x0, x1, y, lift = 4, seed = 0) {
  const pts = [[x0, y + 2]];
  for (let x = x0; x <= x1; x += 4) pts.push([x, y - 1 - lift * Math.abs(Math.sin(((x - x0) / 11 + hash(seed + Math.floor((x - x0) / 22)) * 0.6) * Math.PI)) * 0.8]);
  pts.push([x1, y + 2], [x1, y + 5], [x0, y + 5]);
  return poly(pts);
}

// ---------- Pieces ----------
const TILE = { w: 360, h: 300 };
function soilPiece(v) {
  return piece(`bt:soil${v}`, [0, 0, TILE.w, TILE.h], (P) => {
    for (let i = 0; i < 5; i++) {
      const y = 20 + i * 60 + hash(v * 9 + i) * 20;
      const pts = [];
      for (let x = -10; x <= TILE.w + 10; x += 30) pts.push([x, y + Math.sin(x / 90 + i + v) * 7]);
      P.stroke(cr(pts, false, 4), rgba(hash(v + i) < 0.5 ? '#1e100a' : '#a8784e', 0.16), 2 + hash(i * 3 + v) * 2.4);
    }
    for (let i = 0; i < 14; i++) {
      const x = hash(v * 31 + i) * TILE.w;
      const y = hash(v * 17 + i * 7) * TILE.h;
      P.detail(ell(x, y, 2.5 + hash(i + v) * 4, 1.8 + hash(i * 5) * 3, hash(i) * 3), rgba(hash(i * 11) < 0.5 ? '#c8a080' : '#8a6a5a', 0.35));
    }
  }, { out: OUT, lw: 0 });
}
function housePiece() {
  return piece('bt:house', [-100, -222, 100, 4], (P) => {
    const stump = poly(cr([[-90, 0], [-84, -80], [-80, -150], [-40, -160], [40, -160], [80, -150], [84, -80], [90, 0]], true, 4));
    P.add(stump, lin(-90, 0, 90, 0, [[0, BARK[2]], [0.45, BARK[1]], [1, BARK[3]]]), true, { lw: 2.4 });
    for (let x = -70; x < 80; x += 22) P.stroke(cr([[x, -150], [x + 3, -80], [x - 2, 0]], false, 4), rgba('#2e1a0e', 0.3), 1.4, { clip: stump });
    // the cut top with its rings, a mossy cap, a sprout
    P.add(ell(0, -156, 82, 12), rad(0, -156, 82, [[0, '#f0c890'], [1, '#b07a46']]), true, { lw: 1.6 });
    for (let r = 1; r < 5; r++) P.stroke(cr([[-r * 17, -156], [0, -156 - r * 2.6], [r * 17, -156], [0, -156 + r * 2.6]], true, 6), rgba('#8a5428', 0.4), 1);
    P.add(poly(cr([[-96, -156], [-70, -178], [0, -186], [70, -178], [96, -156], [60, -150], [0, -158], [-60, -150]], true, 6)), lin(0, -186, 0, -150, [[0, MOSS[0]], [1, MOSS[2]]]), true, { lw: 1.4, lc: MOSS[3] });
    P.add(poly(ribbon(cr([[0, -180], [-4, -196], [4, -210]], false, 4), () => 2, {})), MOSS[2], true, { lw: 0.8 });
    P.add(ell(-11, -208, 12, 5.5, -0.6), MOSS[0], true, { lw: 1, lc: MOSS[3] });
    P.add(ell(15, -212, 12, 5.5, 0.6), MOSS[0], true, { lw: 1, lc: MOSS[3] });
    // its round door
    P.add(poly(cr([[-18, 0], [-18, -26], [0, -46], [18, -26], [18, 0]], true, 4)), lin(0, -46, 0, 0, [[0, '#7a4a2a'], [1, '#4a2a16']]), true, { lw: 1.6 });
    P.add(ell(10, -20, 2.5, 2.5), '#f2cc6a', true, { lw: 0.6 });
    // the four window frames (their light is drawn over, by how many Sprouts are home)
    for (const [x, y] of WINDOWS) P.add(ell(x, y, 15, 15), 'rgba(0,0,0,0)', true, { lw: 3, lc: '#d8a46a' });
  }, { out: BARK[4], lw: 2.4 });
}
const WINDOWS = [[-50, -100], [50, -100], [-50, -50], [50, -50]];
function sproutInWindowPiece() {
  return piece('bt:sproutwin', [-14, -14, 14, 14], (P) => {
    P.add(ell(0, 7, 9, 8), '#9ade7a', true, { lw: 1 });
    P.add(ell(-4, -2, 5, 2.4, -0.6), MOSS[1], true, { lw: 0.6 });
    P.add(ell(4, -2, 5, 2.4, 0.6), MOSS[1], true, { lw: 0.6 });
  }, { out: '#3a7a3a', lw: 1 });
}
function burrowPiece() {
  return piece('bt:burrow', [-96, -146, 96, 2], (P) => {
    const room = poly(cr([[-92, 0], [-90, -50], [-60, -120], [0, -142], [60, -120], [90, -50], [92, 0]], true, 6));
    P.add(room, rad(0, -40, 110, [[0, '#9a6c48'], [1, '#5a3a24']]), true, { lw: 2 });
    for (let k = 0; k < 4; k++) P.stroke(cr([[-80 + k * 10, -10], [-60, -96 + k * 8], [0, -120 + k * 8], [60, -96 + k * 8], [80 - k * 10, -10]], false, 6), rgba('#3a2416', 0.22), 1.2, { clip: room });
  }, { out: '#3a2416', lw: 2 });
}
function moleThingsPiece(i) {
  return piece(`bt:mole${i}`, [-30, -34, 30, 2], (P) => {
    if (i === 0) {
      // a stone with a tiny teacup on it, and a folded hanky
      P.add(ell(0, -6, 18, 8), '#8a7a6a', true, { lw: 1.2 });
      P.add(poly(cr([[-6, -14], [6, -14], [5, -22], [-5, -22]], true, 2)), '#ffffff', true, { lw: 0.9 });
      P.add(ell(0, -22, 5, 1.6), '#c8b090', true, { lw: 0.6 });
      P.add(poly([[14, -2], [26, -2], [24, -8], [16, -8]]), '#ffd6e0', true, { lw: 0.8 });
    } else if (i === 1) {
      // a little stack of acorns
      for (const [x, y] of [[-8, -6], [8, -6], [0, -18]]) {
        P.add(ell(x, y, 6, 7), lin(0, y - 7, 0, y + 7, [[0, '#c8904e'], [1, '#8a5a2a']]), true, { lw: 0.9 });
        P.add(ell(x, y - 6, 6.6, 3), '#6a4220', true, { lw: 0.8 });
      }
    } else {
      // a tiny spade and a ball of string
      P.add(poly(ribbon(cr([[-16, 0], [-10, -26]], false, 2), () => 1.4, {})), BARK[1], true, { lw: 0.6 });
      P.add(ell(-10, -28, 4, 6), '#a8a8b8', true, { lw: 0.8 });
      P.add(ell(12, -6, 7, 7), '#e8a8b8', true, { lw: 0.9 });
    }
  }, { out: '#3a2416', lw: 1 });
}
function lanternPiece() {
  // a glow-worm in a little glass bulb hung on a root thread (soft and round, no face)
  return piece('bt:lantern', [-10, -40, 10, 12], (P) => {
    P.stroke([[0, -40], [0, -10]], '#4a3020', 1.6);
    P.add(ell(0, 0, 7, 10), rad(-2, -3, 10, [[0, '#f8fff0'], [0.6, '#c8ffb0'], [1, '#7ad86a']]), true, { lw: 1 });
    P.detail(ell(-2.5, -4, 2, 3), rgba('#ffffff', 0.8));
  }, { out: '#3a6a2a', lw: 1 });
}
function bramblePiece(v) {
  // soft bramble: round looping stems, berries, pink blossom; never a thorn
  return piece(`bt:bramble${v}`, [-20, -110, 220, 10], (P) => {
    for (let k = 0; k < 12; k++) {
      const cx = hash(v * 13 + k) * 200;
      const cy = -hash(v * 7 + k * 3) * 80;
      const r = 14 + hash(k * 5 + v) * 18;
      const a0 = hash(k + v * 3) * 6;
      const pts = [];
      for (let u = 0; u <= 1; u += 0.08) pts.push([cx + Math.cos(a0 + u * 4.2) * r, cy + Math.sin(a0 + u * 4.2) * r]);
      P.add(poly(ribbon(pts, (u) => 3.2 - u * 1.4, { n: 14 })), lin(0, cy - r, 0, cy + r, [[0, '#7aa44a'], [1, '#4a6a2a']]), true, { lw: 0.9 });
    }
    for (let k = 0; k < 9; k++) {
      const x = hash(v * 29 + k) * 200;
      const y = -hash(v * 11 + k * 7) * 80;
      P.add(ell(x, y, 4, 4), k % 3 ? '#8a3a6a' : '#c84a7a', true, { lw: 0.7 });
      P.detail(ell(x - 1.2, y - 1.2, 1.2, 1.2), rgba('#ffffff', 0.6));
    }
    for (let k = 0; k < 6; k++) {
      const x = hash(v * 41 + k) * 200;
      const y = -hash(v * 19 + k * 5) * 80;
      for (let p = 0; p < 5; p++) P.add(ell(x + Math.cos((p * TAU) / 5) * 4, y + Math.sin((p * TAU) / 5) * 4, 3.4, 2.1, p), '#ffc8dc', true, { lw: 0.5 });
      P.add(ell(x, y, 1.8, 1.8), '#ffd86a', false);
    }
  }, { out: '#2e4a1e', lw: 1 });
}
function poolPiece(w) {
  return piece(`bt:pool${w}`, [-w / 2 - 14, -14, w / 2 + 14, 14], (P) => {
    const pool = ell(0, 0, w / 2, 10);
    P.add(pool, lin(0, -10, 0, 10, [[0, '#c8fff0'], [0.5, '#7ae0d0'], [1, '#3a8a8a']]), true, { lw: 1.6, lc: '#2a5a5a' });
    P.detail(ell(-w * 0.15, -3, w * 0.18, 2.4), rgba('#ffffff', 0.6), { clip: pool, blur: 0.6 });
    for (let k = 0; k < 6; k++) {
      const a = Math.PI + (k / 5) * Math.PI;
      P.add(ell(Math.cos(a) * (w / 2), Math.sin(a) * 10 - 1, 7, 4), k % 2 ? '#6a6a7a' : '#5a5a6a', true, { lw: 0.8 });
    }
  }, { out: '#2a3a3a', lw: 1.4 });
}
function leafPiece() {
  // a mugwort leaf (Yomogi's), lobed, soft
  return piece('bt:leaf', [-12, -24, 12, 2], (P) => {
    const l = poly(cr([[0, 0], [-6, -6], [-9, -12], [-4, -14], [-6, -19], [0, -23], [6, -19], [4, -14], [9, -12], [6, -6]], true, 3));
    P.add(l, lin(0, -23, 0, 0, [[0, '#8ad88a'], [1, '#3a8a4a']]), true, { lw: 1 });
    P.stroke([[0, 0], [0, -20]], rgba('#2e6a3a', 0.8), 1);
  }, { out: '#2e5a2e', lw: 1 });
}
// A ledge's body, `w` long and `d` deep, its top flat, its ends rounded: the curve through a few points spaced a
// whole ledge apart overshot at the ends (a thin lip sticking out past them, lumps under it), so the ends are their own
// closely spaced curves.
function ledgeBody(w, d) {
  const capR = cr([[w - 8, -1], [w - 2, 3], [w, 10], [w, d - 8], [w - 3, d - 3], [w - 10, d]], false, 4);
  const capL = cr([[10, d], [3, d - 3], [0, d - 8], [0, 10], [2, 3], [8, -1]], false, 4);
  return poly([[8, -1], [w / 2, -1.5], ...capR, [w / 2, d + 1.5], ...capL]);
}
function rootLedgePiece(w) {
  return piece(`bt:root${w}`, [-6, -14, w + 6, 34], (P) => {
    const body = ledgeBody(w, 28);
    P.add(body, lin(0, 0, 0, 30, [[0, BARK[1]], [0.55, BARK[2]], [1, BARK[3]]]), true, { lw: 2 });
    for (let x = 16; x < w - 10; x += 52) P.stroke([[x, 8], [x + 26, 20]], rgba('#d8a46a', 0.26), 1.5, { clip: body });
    P.add(mossTop(3, w - 3, 3, 3.5, w), lin(0, -5, 0, 7, [[0, MOSS[0]], [1, MOSS[2]]]), true, { lw: 1, lc: MOSS[3] });
    for (let x = 30; x < w - 20; x += 90 + Math.round(hash(x) * 30)) P.add(ell(x, 30, 3, 6), MOSS[2], true, { lw: 0.6 });
  }, { out: BARK[4], lw: 2 });
}
function earthLedgePiece(w) {
  return piece(`bt:earth${w}`, [-6, -10, w + 6, 30], (P) => {
    const body = poly(cr([[0, 0], [w, 0], [w - 8, 20], [w - 30, 26], [30, 26], [8, 20]], true, 4));
    P.add(body, lin(0, 0, 0, 26, [[0, '#b8885a'], [0.5, '#8a6040'], [1, '#5a3a24']]), true, { lw: 2 });
    for (let x = 20; x < w - 16; x += 34 + Math.round(hash(x + w) * 20)) P.add(ell(x, 12 + hash(x) * 8, 3 + hash(x * 3) * 3, 2 + hash(x * 7) * 2), rgba('#d8b890', 0.45), false);
    P.detail(poly([[4, 0], [w - 4, 0], [w - 5, 3], [5, 3]]), rgba('#e8c8a0', 0.5));
  }, { out: '#3a2416', lw: 2 });
}
function floorPiece(w) {
  return piece(`bt:floor${w}`, [0, -6, w, 40], (P) => {
    P.add(poly([[0, 0], [w, 0], [w, 40], [0, 40]]), lin(0, 0, 0, 40, [[0, '#6a5a6a'], [0.4, '#4a3a4a'], [1, '#22182e']]), false);
    for (let x = 12; x < w; x += 40 + Math.round(hash(x) * 24)) P.detail(ell(x, 12 + hash(x * 3) * 14, 4 + hash(x) * 4, 2.4), rgba('#8a7a8a', 0.4));
    P.add(mossTop(0, w, 1, 3, 5), lin(0, -4, 0, 5, [[0, '#8ab88a'], [1, '#5a7a5a']]), false);
  }, { out: OUT, lw: 0 });
}
// a Sprout and the bramble cocoon round it
function sproutPiece() {
  return piece('bt:sprout', [-16, -40, 16, 2], (P) => {
    P.add(ell(0, -13, 13, 13.5), rad(-4, -18, 18, [[0, '#c8f8a8'], [1, '#7ac85a']]), true, { lw: 1.4 });
    P.detail(ell(-4, -20, 4, 2.4), rgba('#ffffff', 0.55));
    // little dot eyes and a smile, a leaf pair on top
    P.add(ell(-4.5, -14, 1.8, 2.2), '#2a3a2a', false);
    P.add(ell(4.5, -14, 1.8, 2.2), '#2a3a2a', false);
    P.stroke(cr([[-2.5, -9], [0, -7.5], [2.5, -9]], false, 4), '#2a3a2a', 1);
    P.add(ell(-6, -27, 7, 3.4, -0.6), MOSS[1], true, { lw: 0.8, lc: MOSS[3] });
    P.add(ell(6, -27, 7, 3.4, 0.6), MOSS[1], true, { lw: 0.8, lc: MOSS[3] });
  }, { out: '#3a7a3a', lw: 1.4 });
}
function cocoonPiece(k) {
  // k: how wound it still is, 4 loops down to 0 (each a soft bramble loop round the Sprout)
  return piece(`bt:cocoon${k}`, [-34, -72, 34, 4], (P) => {
    for (let i = 0; i < k; i++) {
      const a0 = 0.5 + i * 0.7;
      const pts = [];
      for (let u = 0; u <= 1; u += 0.06) pts.push([Math.cos(a0 + u * 4.4) * (24 - i * 2), -30 + Math.sin(a0 + u * 4.4) * (30 - i * 3)]);
      P.add(poly(ribbon(pts, () => 2.4, { n: 18 })), lin(0, -60, 0, 0, [[0, '#7aa44a'], [1, '#4a6a2a']]), true, { lw: 0.8 });
    }
    if (k > 1) {
      P.add(ell(18, -48, 4, 4), '#c84a7a', true, { lw: 0.6 });
      P.add(ell(-20, -12, 3.5, 3.5), '#8a3a6a', true, { lw: 0.6 });
    }
    if (k > 2) for (let p = 0; p < 5; p++) P.add(ell(-14 + Math.cos((p * TAU) / 5) * 3.6, -54 + Math.sin((p * TAU) / 5) * 3.6, 3, 1.9, p), '#ffc8dc', true, { lw: 0.5 });
  }, { out: '#2e4a1e', lw: 1 });
}

// ---------- The earth in cross-section ----------
export function drawBrambleBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const g = ctx.createLinearGradient(0, 0, 0, map.height);
  g.addColorStop(0, '#5a3a28');
  g.addColorStop(0.35, '#4a2e22');
  g.addColorStop(0.7, '#3a2430');
  g.addColorStop(1, '#22182e');
  ctx.fillStyle = g;
  ctx.fillRect(cam.x, cam.y, width, height);
  const x0 = Math.floor(cam.x / TILE.w) * TILE.w;
  const y0 = Math.floor(cam.y / TILE.h) * TILE.h;
  for (let y = y0; y < cam.y + height; y += TILE.h) for (let x = x0; x < cam.x + width; x += TILE.w) at(ctx, x, y, soilPiece(((x / TILE.w) * 3 + (y / TILE.h) * 5) % 4));
  // the tunnels dug through it, each a softer, lighter hollow (the floors run in them)
  for (const [a, b, top, floor, warm] of TUNNELS) {
    if (floor < cam.y - 10 || top > cam.y + height + 10) continue;
    const tg = ctx.createLinearGradient(0, top, 0, floor);
    tg.addColorStop(0, warm ? 'rgba(122,82,54,0)' : 'rgba(74,54,84,0)');
    tg.addColorStop(0.3, warm ? '#7a5236' : '#4a3654');
    tg.addColorStop(1, warm ? '#8a6040' : '#3a2a46');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(a, floor);
    ctx.bezierCurveTo(a - 30, top + 40, a + 60, top, a + 160, top);
    ctx.lineTo(b - 160, top);
    ctx.bezierCurveTo(b - 60, top, b + 30, top + 40, b, floor);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,16,10,0.45)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // his great sleeping roots, running across it all
  ctx.lineCap = 'round';
  for (const [a, ay, b, by, w] of ROOTS) {
    if (Math.max(ay, by) + 60 < cam.y || Math.min(ay, by) - 60 > cam.y + height) continue;
    ctx.beginPath();
    ctx.moveTo(a, ay);
    ctx.bezierCurveTo(a + (b - a) * 0.3, ay + 40, a + (b - a) * 0.7, by - 40, b, by);
    ctx.strokeStyle = '#3a2214';
    ctx.lineWidth = w;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(160,110,70,0.45)';
    ctx.lineWidth = w * 0.25;
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- Behind the walkers ----------
export function drawBrambleGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const near = (x, y, r = 220) => x + r > cam.x && x - r < cam.x + width && y + r > cam.y && y - r < cam.y + 400;
  // the old mole burrows and the mole's things
  BURROWS.forEach(([x, y], i) => {
    if (!near(x, y)) return;
    at(ctx, x, y, burrowPiece());
    glow(ctx, x, y - 70, 70, '#ffc882', 0.18);
    at(ctx, x + (i - 1) * 40, y, moleThingsPiece(i));
  });
  // the Sprouts' stump house, a window lit for each Sprout home
  if (near(HOUSE.x, HOUSE.y - 100)) {
    at(ctx, HOUSE.x, HOUSE.y, housePiece());
    const home = map.sproutsHome ?? 0;
    WINDOWS.forEach(([x, y], i) => {
      const wx = HOUSE.x + x;
      const wy = HOUSE.y + y;
      if (i < home) {
        glow(ctx, wx, wy, 32, '#ffdc8c', 0.55 + 0.05 * Math.sin(time * 2 + i));
        ctx.fillStyle = '#ffe6a0';
      } else ctx.fillStyle = '#3a2414';
      ctx.beginPath();
      ctx.arc(wx, wy, 13, 0, TAU);
      ctx.fill();
      if (i < home) at(ctx, wx, wy + 2, sproutInWindowPiece());
    });
  }
  // the bramble clumps
  for (const [x, y, v] of BRAMBLES) if (near(x + 100, y - 40)) at(ctx, x, y, bramblePiece(v));
  // glow-worm lanterns, swaying a little
  LANTERNS.forEach(([x, y], i) => {
    if (!near(x, y, 60)) return;
    glow(ctx, x, y, 26, '#c8ffaa', 0.45 + 0.08 * Math.sin(time * 1.8 + i));
    ctx.save();
    ctx.translate(x, y - 30);
    ctx.rotate(Math.sin(time * 0.9 + i * 1.7) * 0.06);
    ctx.translate(0, 30);
    both(ctx, lanternPiece());
    ctx.restore();
  });
  // Yomogi's trail of mugwort leaves
  for (const [x, y] of LEAVES) {
    if (!near(x, y, 40)) continue;
    glow(ctx, x, y - 12, 16, '#aaffaa', 0.3 + 0.08 * Math.sin(time * 1.4 + x));
    at(ctx, x, y, leafPiece());
  }
  // the bottom floor, and the spore pools on it
  if (GROUND + 40 > cam.y && GROUND - 8 < cam.y + 400) {
    const fx = Math.max(0, Math.floor(cam.x / 400) * 400);
    for (let x = fx; x < Math.min(map.width, cam.x + width + 10); x += 400) at(ctx, x, GROUND, floorPiece(400));
  }
  for (const [x, w] of POOLS) {
    if (!near(x, GROUND, 200)) continue;
    glow(ctx, x, GROUND, w, '#8ce6d2', 0.36 + 0.06 * Math.sin(time * 1.2 + x));
    at(ctx, x, GROUND + 2, poolPiece(w));
  }
  ctx.restore();
}

// ---------- The floors ----------
export function drawBrambleLedge(ctx, x, y, w, style) {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, style === 'btEarth' ? earthLedgePiece(Math.round(w)) : rootLedgePiece(Math.round(w)));
  ctx.restore();
}

// ---------- A Sprout in its bramble cocoon ----------
// (x, y on screen at its foot.) The bramble loosens loop by loop as it's untangled; freed, the Sprout
// gives a hop and a cheer and bounds off home (to the stump house up top), and the loose loops lie on
// the floor where it was.
export function drawBrambleObject(ctx, o, x, y, time, now) {
  const p = o.done ? 1 : o.progress ?? 0;
  const k = o.done ? 0 : Math.max(1, 4 - Math.floor(p * 4));
  // the loose bramble left behind
  if (o.done) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.4);
    both(ctx, cocoonPiece(2));
    ctx.restore();
  }
  // the Sprout: wriggling while it's caught, hopping off once free
  const since = o.done ? now - (o.doneAt ?? now - 9) : -1;
  if (!o.done || since < 2.2) {
    let sx = x;
    let sy = y - 14;
    let a = 1;
    if (o.done) {
      const hop = Math.abs(Math.sin(since * 7)) * 18 * Math.max(0, 1 - since / 2.2);
      sx += since * 60;
      sy -= hop + Math.min(1, since * 2) * 6;
      a = Math.min(1, (2.2 - since) / 0.5);
      if (since < 0.6) star4Burst(ctx, x, y - 50, since);
    } else sx += Math.sin(time * 6 + o.x) * (p > 0 ? 1.6 : 0.6);
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate(sx, sy);
    both(ctx, sproutPiece());
    ctx.restore();
  }
  if (!o.done) {
    ctx.save();
    ctx.translate(x, y);
    // (the loops loosening: a little give as each comes away)
    const give = 1 + (p * 4 - Math.floor(p * 4)) * 0.06;
    ctx.scale(give, give);
    both(ctx, cocoonPiece(k));
    ctx.restore();
  }
  return true;
}
function star4Burst(ctx, x, y, t) {
  const u = t / 0.6;
  ctx.fillStyle = `rgba(255,250,210,${1 - u})`;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.6;
    const r = 10 + u * 26;
    const cx = x + Math.cos(a) * r;
    const cy = y + Math.sin(a) * r;
    const s = 3 * (1 - u) + 1;
    ctx.beginPath();
    for (let j = 0; j < 8; j++) {
      const b = (j * TAU) / 8;
      const rr = j % 2 ? s * 0.3 : s;
      ctx.lineTo(cx + Math.cos(b) * rr, cy + Math.sin(b) * rr);
    }
    ctx.fill();
  }
}
