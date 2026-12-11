// Starfall Heights' far view (index.js drawStarBack; layout.js BACK lists it for the checks): the high night sky and
// four painted layers at their own depths, each with life, all drawn new for the Heights:
//   sky   deep blue (a soft lavender dusk by day), stars all over it twinkling each on its own beat, now and then one
//         falling in a soft streak; the Moon Terrace a little bright terrace floating high in the east, its light
//         breathing
//   far   the sea of clouds far below, rolling slowly; the Sky Garden's islands floating in the west, bobbing, their
//         little waterfalls glinting
//   mid   cloud banks; Cloudcatch Pier's posts and its lighthouse in the east, the lamp turning and sweeping, pier
//         lamps winking
//   near  cloud drifts right behind the workshop floor, spare parts stacked on them (crates of stars, a coil of moon
//         rope); a star in an open crate blinks awake and settles; wisps blow off the crests
// As you climb, the far country sinks a little below you (each layer by its depth).
import { TAU, poly, ell, lin, rgba, mixHex, piece, drawPiece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { curve } from '../windycanyon/pieces.js';
import { soft } from '../glade/pieces.js';
import { BACK } from './layout.js';
import { CLOUD, WOOD, GARDEN, PETAL, BRASS, LAMP, PAINT } from './pieces.js';

const [, FAR_F, MID_F, NEAR_F] = BACK.map((b) => b.f);
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const pmod = (a, b) => ((a % b) + b) % b;
export function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005 || r <= 0.5) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}
// A twinkle: a soft four-point glint (round-tipped, never a spike), its glow behind it.
export function twinkle(ctx, x, y, r, a, c = '#ffffff') {
  if (a <= 0.01 || r <= 0.2) return;
  glow(ctx, x, y, r * 2.4, c, a * 0.5);
  ctx.fillStyle = rgba(c, a);
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.fill();
}
// A soft puff (cloud, steam, sawdust), from a picture painted once per colour.
const PUFFS = new Map();
function puffOf(c) {
  let cv = PUFFS.get(c);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const g = cv.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 31);
    gr.addColorStop(0, rgba(c, 0.95));
    gr.addColorStop(0.5, rgba(c, 0.55));
    gr.addColorStop(1, rgba(c, 0));
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    PUFFS.set(c, cv);
  }
  return cv;
}
export function puff(ctx, x, y, r, a, c = '#ffffff') {
  if (a <= 0.01 || r <= 0.5 || typeof document === 'undefined') return;
  const pa = ctx.globalAlpha;
  ctx.globalAlpha = pa * Math.min(1, a);
  ctx.drawImage(puffOf(c), x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = pa;
}

// A little twinkle from a picture painted once per colour (for many at once: the stardust).
const SPARKS = new Map();
function sparkOf(c) {
  let cv = SPARKS.get(c);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = cv.height = 48;
    const g = cv.getContext('2d');
    glow(g, 24, 24, 22, c, 0.45);
    twinkle(g, 24, 24, 10, 1, c);
    SPARKS.set(c, cv);
  }
  return cv;
}
export function spark(ctx, x, y, r, a, c = '#ffffff') {
  if (a <= 0.01 || r <= 0.2 || typeof document === 'undefined') return;
  const pa = ctx.globalAlpha;
  ctx.globalAlpha = pa * Math.min(1, a);
  const s = r * 2.4;
  ctx.drawImage(sparkOf(c), x - s, y - s, s * 2, s * 2);
  ctx.globalAlpha = pa;
}

const HORIZON = 700;
// the sky by day (a soft high lavender dusk: this high up it never gets bright) and by night, low to high
const DAY = [['#5a54a8', '#8e82cc', '#cbb8ec'], ['#3e3888', '#6c60b2', '#a894da']];
const NIGHT = ['#100e30', '#221e5a', '#4a3c8a'];
function skyAt(c, k, night) {
  return mixHex(mixHex(DAY[0][k], DAY[1][k], c), NIGHT[k], night * 0.9);
}
const STARS = [];
{
  const r = rng(173);
  for (let i = 0; i < 70; i++) STARS.push({ x: r(), y: r() * 0.8, s: 0.8 + r() * 1.8, per: 2.6 + r() * 4, off: r() * 9, warm: r() < 0.25 });
}
// a falling star: a soft streak with a round head (never a spike)
function shooting(ctx, x, y, len, a) {
  if (a <= 0.01) return;
  const g = ctx.createLinearGradient(x - len, y - len * 0.4, x, y);
  g.addColorStop(0, rgba('#fff6d8', 0));
  g.addColorStop(1, rgba('#fff6d8', a));
  ctx.strokeStyle = g;
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x - len, y - len * 0.4);
  ctx.quadraticCurveTo(x - len * 0.4, y - len * 0.12, x, y);
  ctx.stroke();
  glow(ctx, x, y, 7, '#fff6d8', a * 0.9);
}

// ---------- the Moon Terrace, floating high and far ----------
function terracePiece() {
  return piece('sf:back:terrace', [-70, -60, 70, 50], (P) => {
    const rock = curve([[-60, 0], [-40, 18], [-14, 42], [6, 36], [26, 18], [58, 2], [30, -4], [-30, -4]]);
    P.add(rock, lin(-60, 0, 60, 0, [[0, '#c4b8ec'], [1, '#7e70b8']]), true, { lw: 1, lc: '#5e5294' });
    const deck = soft([[-62, -6], [62, -6], [58, 2], [-58, 2]], 3);
    P.add(deck, lin(0, -6, 0, 2, [[0, '#f6f2ff'], [1, '#c8bcec']]), true, { lw: 0.8, lc: '#8a7cc0' });
    for (const x of [-46, -16, 16, 46]) P.add(soft([[x - 4, -6], [x - 4, -40], [x + 4, -40], [x + 4, -6]], 2), lin(x - 4, 0, x + 4, 0, [[0, '#ffffff'], [1, '#c8bcec']]), true, { lw: 0.8, lc: '#8a7cc0' });
    P.add(soft([[-54, -40], [54, -40], [50, -48], [-50, -48]], 3), lin(0, -48, 0, -40, [[0, '#ffffff'], [1, '#d8d0f4']]), true, { lw: 0.8, lc: '#8a7cc0' });
  }, { out: '#5e5294', lw: 1 });
}

// ---------- the far cloud sea and the Sky Garden's islands ----------
const SEA_SPAN = 1800;
// Rows of round cloud lumps along a band that repeats every `span`: laid out once over [0, span) and drawn with their
// wrapped copies, so whichever window of the band a piece shows, the lumps either side of a join are the same ones
// (no seam where the tiles meet). rows: [dy below the band's top line, size, tone].
const LUMPS = new Map();
function lumpsOf(key, span, rows, seed) {
  if (!LUMPS.has(key)) {
    const r = rng(seed);
    LUMPS.set(key, rows.map(([dy, s0, tone]) => {
      const n = Math.max(2, Math.round(span / (s0 * 1.55)));
      return Array.from({ length: n }, (_, i) => ({ x: ((i + (r() - 0.5) * 0.4) * span) / n, dy: dy + Math.sin((i / n) * TAU * 3 + dy) * 5, rx: s0 * (0.8 + r() * 0.4), tone }));
    }));
  }
  return LUMPS.get(key);
}
// (`off`: where this piece's local 0 sits along the band; `yOf(local x)`: the band's top line there)
function drawLumps(P, rows, span, off, x0, x1, yOf, clip, look) {
  for (const row of rows) for (const l of row) for (const w of [-span, 0, span]) {
    const x = l.x + w - off;
    if (x + l.rx < x0 || x - l.rx > x1) continue;
    const y = yOf(x) + l.dy;
    const ry = l.rx * look.flat;
    const lump = ell(x, y, l.rx, ry);
    P.add(lump, lin(0, y - ry, 0, y + ry, look.fill(l.tone)), true, { lw: 0.8, lc: look.line, clip, lineClip: clip });
    P.band(lump, [[x - l.rx * 0.6, y - ry * 0.6], [x, y - ry * 0.88], [x + l.rx * 0.6, y - ry * 0.6]], look.hi, rgba('#ffffff', 0.6), { clip: lump });
  }
}
const seaY = (x) => 640 - Math.sin((x / SEA_SPAN) * TAU * 3 + 0.4) * 14 - Math.sin((x / SEA_SPAN) * TAU * 8) * 6;
function seaPiece() {
  return piece(`sf:back:far:${SEA_SPAN}`, [-20, 560, SEA_SPAN + 20, 900], (P) => {
    const line = [];
    for (let x = -20; x <= SEA_SPAN + 20; x += 12) line.push([x, seaY(x)]);
    const sea = poly([...line, [SEA_SPAN + 20, 900], [-20, 900]]);
    P.add(sea, lin(0, 600, 0, 860, [[0, '#d8ccf6'], [1, '#9a8ad0']]), false);
    P.band(sea, line.map(([x, y]) => [x, y + 3]), 6, rgba('#ffffff', 0.6), { blur: 2 });
    const r = rng(23);
    for (let x = 30; x < SEA_SPAN - 100; x += 70 + r() * 80) P.band(sea, [[x, seaY(x) + 20 + r() * 20], [x + 40, seaY(x) + 26 + r() * 20], [x + 90, seaY(x) + 20 + r() * 20]], 6, rgba('#ffffff', 0.18), { blur: 3 });
    // the sea's swell: rows of soft lumps, smaller further off, each lit on top
    drawLumps(P, lumpsOf('sea', SEA_SPAN, [[10, 16, 0], [30, 22, 0], [58, 30, 0], [96, 38, 0]], 141), SEA_SPAN, 0, -10, SEA_SPAN + 10, seaY, sea, { flat: 0.42, hi: 1.6, line: rgba('#9a8acc', 0.6), fill: () => [[0, '#ece6fc'], [1, '#b4a6e0']] });
  }, { out: '#a898d8', lw: 1 });
}
// one of the Sky Garden's islands, far off: a lump of earth, a green top, a little round tree and a flower bed
function gardenIslandPiece(k) {
  return piece(`sf:back:island:${k}`, [-80, -60, 80, 90], (P) => {
    const w = 64 - k * 10;
    const rock = curve([[-w, 0], [-w * 0.7, 18], [-w * 0.3, 60 - k * 10], [w * 0.1, 72 - k * 12], [w * 0.4, 40], [w * 0.8, 14], [w, 2]]);
    P.add(rock, lin(-w, 0, w, 0, [[0, '#d8c4e4'], [1, '#9a84b8']]), true, { lw: 1, lc: '#7a6698' });
    const top = curve([[-w - 4, 2], [-w * 0.8, -10], [0, -14], [w * 0.8, -10], [w + 4, 2], [0, 8]]);
    P.add(top, lin(0, -14, 0, 8, [[0, GARDEN[1]], [1, GARDEN[3]]]), true, { lw: 1, lc: GARDEN[4] });
    const tx = -w * 0.3;
    P.add(ell(tx, -30, 16 - k * 3, 14 - k * 2), lin(0, -44, 0, -16, [[0, GARDEN[1]], [1, GARDEN[3]]]), true, { lw: 0.8, lc: GARDEN[4] });
    for (let i = 0; i < 4; i++) P.detail(ell(w * 0.2 + i * 7, -12, 2.4, 2), PETAL[2 - (i % 2)]);
  }, { out: '#7a6698', lw: 1 });
}
const ISLANDS = [[0.1, 0.42, 0], [0.22, 0.36, 1], [0.04, 0.3, 2]];
// The star yard out on the cloud sea: spare stars hung out on lines between poles like washing (each line [x along the
// sea, its size]), swinging on their strings; a far crane holding up a spare crescent moon.
const YARD = [[150, 0.62], [560, 0.5], [1180, 0.7], [1560, 0.54]];
const CRANE_AT = 860;
// a five-pointed star with round tips (never spiky)
function starPath(ctx, r) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * TAU) / 5;
    const b = a + TAU / 10;
    const [ox, oy] = [Math.cos(a) * r, Math.sin(a) * r];
    if (i === 0) ctx.moveTo(Math.cos(a - TAU / 10) * r * 0.5, Math.sin(a - TAU / 10) * r * 0.5);
    ctx.quadraticCurveTo(ox * 1.15, oy * 1.15, Math.cos(b) * r * 0.5, Math.sin(b) * r * 0.5);
  }
  ctx.closePath();
}
function drawYard(ctx, time, night) {
  ctx.lineCap = 'round';
  for (const [x, k] of YARD) {
    const w = 150 * k;
    const h = 96 * k;
    const [a, b] = [x, x + w];
    const ya = seaY(a) + 4;
    const yb = seaY(b) + 4;
    // the poles, each in its own little cloud tuft
    for (const [px, py] of [[a, ya], [b, yb]]) {
      ctx.fillStyle = '#8f7ec0';
      ctx.fillRect(px - 2.2 * k, py - h, 4.4 * k, h);
      ctx.fillStyle = '#e4dcfa';
      ctx.beginPath();
      ctx.ellipse(px, py, 16 * k, 6 * k, 0, 0, TAU);
      ctx.fill();
    }
    // the line, sagging, and the stars on it
    const sag = (u) => [a + (b - a) * u, ya - h + 6 + (yb - ya) * u + Math.sin(u * Math.PI) * 18 * k];
    ctx.strokeStyle = rgba('#c8bcea', 0.9);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const [sx, sy] = sag(i / 12);
      if (i) ctx.lineTo(sx, sy);
      else ctx.moveTo(sx, sy);
    }
    ctx.stroke();
    for (let i = 1; i <= 4; i++) {
      const [sx, sy] = sag(i / 5);
      const sw = Math.sin(time * (1.1 + i * 0.17) + x * 0.01 + i) * 0.22;
      const len = (10 + (i % 2) * 6) * k;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(sw);
      ctx.strokeStyle = rgba('#c8bcea', 0.9);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, len);
      ctx.stroke();
      ctx.translate(0, len + 7 * k);
      ctx.rotate(-sw * 0.5);
      starPath(ctx, 7.5 * k);
      ctx.fillStyle = i % 3 ? '#fff1b8' : '#fff8e4';
      ctx.fill();
      ctx.strokeStyle = '#d8b860';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
      const tw = 0.5 + 0.5 * Math.sin(time * 1.7 + i * 2.1 + x);
      if (night > 0.02 || tw > 0.85) glow(ctx, sx, sy + len + 7 * k, 14 * k, '#fff0b0', (0.15 + night * 0.35) * tw);
    }
  }
  // the crane: a lattice mast in the cloud, its jib out east, the spare crescent turning slowly on its hook
  {
    const x = CRANE_AT;
    const y = seaY(x) + 4;
    const h = 112;
    ctx.fillStyle = '#e4dcfa';
    ctx.beginPath();
    ctx.ellipse(x, y, 24, 8, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#8f7ec0';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 6, y);
    ctx.lineTo(x - 6, y - h);
    ctx.moveTo(x + 6, y);
    ctx.lineTo(x + 6, y - h);
    ctx.moveTo(x - 10, y - h);
    ctx.lineTo(x + 96, y - h + 4);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let v = 0; v < h - 10; v += 18) {
      ctx.moveTo(x - 6, y - v);
      ctx.lineTo(x + 6, y - v - 18);
    }
    ctx.stroke();
    const hx = x + 84;
    const hy = y - h + 4;
    const sw = Math.sin(time * 0.55) * 0.08;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(sw);
    ctx.strokeStyle = '#a898d8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 30);
    ctx.stroke();
    ctx.translate(0, 58);
    ctx.rotate(-0.3 + Math.sin(time * 0.3) * 0.1);
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, TAU);
    ctx.arc(10, -6, 24, 0, TAU, true);
    ctx.fillStyle = '#fff4d0';
    ctx.fill('evenodd');
    ctx.strokeStyle = '#d8c090';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
    glow(ctx, hx, hy + 58, 60, '#fff0c8', 0.1 + night * 0.2);
  }
}
export const ISLAND_FALL = [8, 40];

// ---------- the middle banks and Cloudcatch Pier ----------
const MID_TILE = 760;
// (it repeats every three tiles, as the tiles do: 0, 1, 2, 0...)
const midY = (x) => 720 - Math.sin((x * TAU * 2) / (MID_TILE * 3) + 0.8) * 22 - Math.sin((x * TAU * 4) / (MID_TILE * 3)) * 8;
function midPiece(k) {
  return piece(`sf:back:mid:${k}`, [-10, 620, MID_TILE + 10, 900], (P) => {
    const line = [];
    for (let x = -10; x <= MID_TILE + 10; x += 10) line.push([x, midY(k * MID_TILE + x)]);
    const banks = poly([...line, [MID_TILE + 10, 900], [-10, 900]]);
    const crest = poly([[-8, 620], [MID_TILE + 8, 620], [MID_TILE + 8, 890], [-8, 890]]);
    P.add(banks, lin(0, 690, 0, 860, [[0, '#ece6ff'], [1, '#b4a6e0']]), true, { lw: 1, lc: '#9a8acc', lineClip: crest });
    const r = rng(53 + k);
    for (let x = 50 + r() * 40; x < MID_TILE - 50; x += 50 + r() * 70) {
      const y = midY(k * MID_TILE + x) + 4;
      P.detail(ell(x, y + 10, 24 + r() * 20, 12), rgba('#ffffff', 0.5), { clip: banks });
    }
    // the banks' body: rows of round cloud lumps going down, each lit on top and shaded under (never a plain band)
    // (laid out along all three tiles' length, so tile 2 meets tile 0 as cleanly as 0 meets 1)
    drawLumps(P, lumpsOf('mid', MID_TILE * 3, [[14, 24, 0], [34, 34, 0], [78, 42, 1], [128, 50, 2]], 53), MID_TILE * 3, k * MID_TILE, -10, MID_TILE + 10, (x) => midY(k * MID_TILE + x), banks, { flat: 0.5, hi: 2, line: rgba('#9a8acc', 0.7), fill: (tone) => [[0, mixHex('#f4f0ff', '#cfc4f0', tone * 0.3)], [1, mixHex('#c8bcec', '#a496d4', tone * 0.4)]] });
    // the workshop's marker lamps out on the banks, on their posts, so nothing flies into it in the dark
    for (const u of [0.18, 0.62]) {
      const x = u * MID_TILE + k * 40;
      const y = midY(k * MID_TILE + x) + 6;
      P.add(box(x - 1.6, y - 46, 3.2, 48, 1.4), WOOD[3], true, { lw: 0.6, lc: WOOD[5] });
      P.add(ell(x, y - 50, 5, 6), lin(0, y - 56, 0, y - 44, [[0, LAMP[0]], [1, LAMP[2]]]), true, { lw: 0.7, lc: BRASS[4] });
    }
  }, { out: '#9a8acc', lw: 1 });
}
const midTops = (k) => [0.25, 0.7].map((u) => [u * MID_TILE, midY(k * MID_TILE + u * MID_TILE)]);
// Cloudcatch Pier, far off in the east: a row of posts with a long deck, a lighthouse at its end (its lamp turns)
function pierPiece() {
  return piece('sf:back:pier', [-160, -150, 120, 30], (P) => {
    const deck = box(-150, -6, 220, 6, 2);
    P.add(deck, lin(0, -6, 0, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.8, lc: WOOD[5] });
    for (let x = -140; x < 70; x += 26) P.add(box(x, -2, 4, 26, 1.6), WOOD[3], true, { lw: 0.6, lc: WOOD[5] });
    const tower = soft([[70, 0], [76, -96], [96, -96], [102, 0]], 4);
    P.add(tower, lin(70, 0, 102, 0, [[0, '#ffffff'], [1, '#d8d0f0']]), true, { lw: 0.9, lc: '#8a7cc0' });
    for (const y of [-24, -56]) P.band(tower, [[70, y], [102, y]], 8, rgba('#e8786a', 0.7), { clip: tower });
    P.add(soft([[72, -96], [100, -96], [96, -118], [76, -118]], 3), lin(0, -118, 0, -96, [[0, LAMP[0]], [1, LAMP[2]]]), true, { lw: 0.8, lc: BRASS[4] });
    P.add(soft([[70, -118], [102, -118], [86, -134]], 3), '#e8786a', true, { lw: 0.8, lc: '#a84a48' });
  }, { out: WOOD[5], lw: 0.9 });
}
export const LIGHT_AT = [86, -107];
const box = (x, y, w, h, r = 3) => soft([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);

// ---------- the near drifts and the spare parts on them ----------
const NEAR_TILE = 820;
const NEAR_BASE = 830;
const nearY = (x) => NEAR_BASE - 40 - Math.sin((x * TAU) / NEAR_TILE + 1.4) * 26 - Math.sin((x * TAU * 3) / NEAR_TILE) * 10;
export const CRATE_AT = [[180, 0.9], [610, 1.1]];
function nearPiece() {
  return piece('sf:back:near', [-10, 640, NEAR_TILE + 10, 1000], (P) => {
    const line = [];
    for (let x = -10; x <= NEAR_TILE + 10; x += 10) line.push([x, nearY(x)]);
    const d = poly([...line, [NEAR_TILE + 10, 1000], [-10, 1000]]);
    const crest = poly([[-8, 640], [NEAR_TILE + 8, 640], [NEAR_TILE + 8, 990], [-8, 990]]);
    P.add(d, lin(0, 760, 0, 900, [[0, CLOUD[1]], [1, CLOUD[3]]]), true, { lw: 1, lc: CLOUD[4], lineClip: crest });
    P.band(d, line.map(([x, y]) => [x, y + 4]), 4, rgba('#ffffff', 0.9), { blur: 1.4 });
    // the near bank's body: big soft lumps, lit on top, a shade under each (the far banks' rows, nearer and larger)
    drawLumps(P, lumpsOf('near', NEAR_TILE, [[40, 46, 0], [96, 58, 0], [160, 70, 0]], 611), NEAR_TILE, 0, -10, NEAR_TILE + 10, nearY, d, { flat: 0.46, hi: 2.4, line: rgba(CLOUD[4], 0.6), fill: () => [[0, mixHex(CLOUD[0], CLOUD[1], 0.4)], [1, CLOUD[3]]] });
    // crates of spare stars, lids off, a coil of moon rope
    for (const [x, s] of CRATE_AT) {
      const y = nearY(x) + 8;
      const c = box(x - 34 * s, y - 40 * s, 68 * s, 40 * s, 4);
      P.add(c, lin(0, y - 40 * s, 0, y, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.9, lc: WOOD[5] });
      for (const u of [0.3, 0.7]) P.band(c, [[x - 34 * s, y - 40 * s * u], [x + 34 * s, y - 40 * s * u]], 1.4, rgba(WOOD[5], 0.4), { clip: c });
      P.detail(box(x - 22 * s, y - 30 * s, 44 * s, 12 * s, 2), rgba('#fffaf0', 0.9));
      for (let k = 0; k < 3; k++) P.detail(ell(x - 14 * s + k * 14 * s, y - 42 * s, 5 * s, 4 * s), rgba('#fff2b0', 0.95));
    }
    const rx = 420;
    const ry = nearY(rx) + 6;
    for (let k = 0; k < 4; k++) P.add(ell(rx, ry - 8 - k * 5, 26 - k * 2, 6), 'rgba(0,0,0,0)', true, { lw: 3, lc: '#c8aa7a' });
  }, { out: CLOUD[4], lw: 1 });
}
const nearCrests = [0.12, 0.38, 0.62, 0.88].map((u) => [u * NEAR_TILE, nearY(u * NEAR_TILE)]);

export function drawStarFar(ctx, cam, width, height, time, map, L) {
  const night = Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));
  const camBottom = Math.max(1, (map.height ?? L.GY + 40) - height);
  const c = Math.max(0, Math.min(1, 1 - cam.y / camBottom));
  const dyOf = (f) => height * (0.5 + c * (0.12 + 0.6 * f)) - HORIZON;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, skyAt(c, 0, night));
  sky.addColorStop(0.55, skyAt(c, 1, night));
  sky.addColorStop(1, skyAt(c, 2, night));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  // the stars (some even by day, this high up); now and then one falls
  const sa = 0.35 + night * 0.65;
  for (const s of STARS) {
    const u = pmod(time + s.off, s.per) / s.per;
    const x = pmod(s.x * width - cam.x * 0.01, width);
    twinkle(ctx, x, s.y * height, s.s * (1.2 + 0.8 * Math.sin(u * Math.PI)), sa * (0.45 + 0.55 * Math.sin(u * Math.PI)), s.warm ? '#fff0c8' : '#f4f2ff');
  }
  for (let k = 0; k < 2; k++) {
    const per = 7 + k * 5;
    const u = pmod(time + k * 3.3, per) / per;
    if (u < 0.12) {
      const v = u / 0.12;
      const x0 = width * (0.2 + 0.5 * pmod(Math.floor((time + k * 3.3) / per) * 0.37 + k * 0.3, 1));
      shooting(ctx, x0 + v * 140, height * (0.08 + k * 0.1) + v * 56, 70, Math.sin(v * Math.PI) * (0.5 + night * 0.5));
    }
  }
  // the Moon Terrace, floating high in the east, its light breathing
  {
    const x = width * 0.82 - cam.x * 0.03;
    const y = height * 0.14 + dyOf(0) * 0.2 + Math.sin(time * 0.35) * 3;
    glow(ctx, x, y - 20, 90, '#e8e0ff', 0.25 + 0.08 * Math.sin(time * 0.9) + night * 0.15);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.55, 0.55);
    both(ctx, terracePiece());
    ctx.restore();
  }
  // the far cloud sea rolling; the Sky Garden's islands in the west, bobbing, their little falls glinting
  {
    const dy = dyOf(FAR_F);
    const ox = -cam.x * FAR_F - time * 3;
    for (const k of [-1, 0, 1]) {
      const bx = pmod(ox, SEA_SPAN) + k * SEA_SPAN;
      if (bx > width || bx + SEA_SPAN < 0) continue;
      ctx.save();
      ctx.translate(bx, dy);
      both(ctx, seaPiece());
      drawYard(ctx, time, night);
      ctx.restore();
    }
    ISLANDS.forEach(([u, v, k]) => {
      const x = width * u - cam.x * FAR_F * 0.6;
      const y = height * v + dy * 0.4 + Math.sin(time * (0.45 + k * 0.08) + k * 2) * 3;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(0.7 - k * 0.12, 0.7 - k * 0.12);
      both(ctx, gardenIslandPiece(k));
      const [fx, fy] = ISLAND_FALL;
      ctx.fillStyle = rgba('#eef4ff', 0.7);
      ctx.fillRect(fx, fy - 20, 3, 50);
      const g = pmod(time * 0.8 + k, 1);
      ctx.fillStyle = rgba('#ffffff', 0.9 * Math.sin(g * Math.PI));
      ctx.fillRect(fx, fy - 20 + g * 46, 3, 5);
      ctx.restore();
    });
  }
  // the middle banks; Cloudcatch Pier in the east, its lighthouse turning, pier lamps winking
  {
    const f = MID_F;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const first = Math.floor(-ox / MID_TILE) - 1;
    for (let i = first; i < first + width / MID_TILE + 3; i++) {
      const k = pmod(i, 3);
      ctx.save();
      ctx.translate(i * MID_TILE + ox, dy);
      both(ctx, midPiece(k));
      midTops(k).forEach(([x, y], j) => {
        const u = pmod(time / 5 + j * 0.41 + k * 0.23, 1);
        puff(ctx, x + u * 50, y - 2 - u * 8, 8 + u * 12, 0.4 * Math.sin(u * Math.PI), '#ffffff');
      });
      ctx.restore();
    }
    const px = width * 0.86 + (L.WIDTH - cam.x - width) * f * 0.5;
    const py = dy + 700;
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(0.8, 0.8);
    both(ctx, pierPiece());
    const [lx, ly] = LIGHT_AT;
    const a = time * 0.9;
    const k = Math.cos(a);
    glow(ctx, lx, ly, 26 + night * 16, '#fff0b0', 0.55 + night * 0.35);
    if (k > 0) {
      ctx.fillStyle = rgba('#fff4c8', 0.18 * k * (0.5 + night));
      ctx.beginPath();
      ctx.moveTo(lx, ly - 3);
      ctx.lineTo(lx - 260 * k, ly - 30);
      ctx.quadraticCurveTo(lx - 270 * k, ly, lx - 260 * k, ly + 30);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 4; i++) glow(ctx, -130 + i * 56, -12, 8, '#ffd890', (0.4 + night * 0.5) * (0.6 + 0.4 * Math.sin(time * 1.3 + i * 1.7)));
    ctx.restore();
  }
  // the near drifts and the spare parts on them; a star in a crate blinks awake and settles; wisps off the crests
  {
    const f = NEAR_F;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const first = Math.floor(-ox / NEAR_TILE) - 1;
    for (let i = first; i < first + width / NEAR_TILE + 3; i++) {
      ctx.save();
      ctx.translate(i * NEAR_TILE + ox, dy);
      both(ctx, nearPiece());
      CRATE_AT.forEach(([x, s], j) => {
        const u = pmod(time / (6 + j * 1.7) + i * 0.29 + j * 0.4, 1);
        if (u < 0.25) twinkle(ctx, x - 14 * s + (j % 3) * 14 * s, nearY(x) + 8 - 44 * s - Math.sin((u / 0.25) * Math.PI) * 6, 4 * Math.sin((u / 0.25) * Math.PI), 0.95, '#fff2b0');
      });
      nearCrests.forEach(([x, y], j) => {
        const u = pmod(time / 3.2 + j * 0.27 + i * 0.13, 1);
        for (let q = 0; q < 3; q++) puff(ctx, x + u * 70 + q * 10, y - 3 - q * 2 - Math.sin(u * Math.PI) * 8, 5 + u * 9, 0.5 * Math.sin(u * Math.PI) * (1 - q * 0.25), '#ffffff');
      });
      ctx.restore();
    }
  }
  // (a deep wash over it all at night, so the play layer stands out)
  if (night > 0.01) {
    ctx.fillStyle = rgba(PAINT[5], 0.18 * night);
    ctx.fillRect(0, 0, width, height);
  }
}
