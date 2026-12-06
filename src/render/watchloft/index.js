// Warden Nightquill's Watch Loft (Rootwood Hollow's fourth room, her boss room; built 2026-11-30 from the
// player's OK'd concept in place of Tuskar's Boar Den; data/maps.js hollow4, `painted: 'watchloft'`): a watch
// post high inside the old tree's trunk where the owl warden keeps the night watch over his sleep, logging
// visitors who never come. Flat and open, her whole fight played on its floor.
//   drawLoftBack    the loft itself (scenery.js, in place of a sky): the heartwood walls and their growth
//                   rings, the great knothole with the night sky, the moon and the canopy through it, the
//                   trunk closing over above
//   drawLoftGround  behind the walkers (BEHIND_GROUND; the floor is painted): the moonbeam through the
//                   knothole, the curfew bell over the round door in, the book shelf and her star chart, the
//                   QUIET HOURS sign, the lantern posts where Curfew sets its pools (lit while it's dark), the
//                   moon-phase clock, feather charms hung from the ceiling, her roost high in the east (moss
//                   nest, patchwork quilt, nightcap on its peg), the sealed root door east, the plank floor;
//                   and over it all the light of her night: moonlight, lights out, first light, turning as her
//                   fight's phases do (map.nqNight, 0..2, eased by world/nightquill.js)
//   drawLoftLedge   her tall watch desk ('nqDesk') and the low branch under her roost ('nqPerch') (terrain.js)
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece, drawPiece } from '../bossart/kit.js';
// (painted sign lettering, drawn as strokes: render/roompieces/paint.js)
import { letters } from '../roompieces/paint.js';

const ID = 'hollow4';
const G = 540;
const OUT = '#2e1c20';
const WOOD = ['#d8a46a', '#b07e4a', '#8a5a34', '#5e3a22', '#3a2214'];
const HEART = ['#8a5e4a', '#6e4a3c', '#563a32', '#3e2a28', '#2a1c1e'];
const BARK = ['#9a7a5a', '#7a5a42', '#5a4030', '#3e2c22', '#261a14'];
const MOSS = ['#c4e89a', '#8ac86a', '#5a9a48', '#36602e'];
const BRASS = ['#fff2c0', '#ffd68a', '#e8a848', '#b07a28', '#7a4e14'];
const NIGHTC = ['#e8e4ff', '#a8a0e0', '#5a5498', '#2e2a5a', '#16142e'];
const CREAM = ['#fffdf4', '#f6ecd8', '#e0cca8', '#a8906a'];
// where things stand
export const NQ_POSTS = [380, 700, 1020];
// (low enough that the game's camera, about 290 high above the floor, shows it whole)
const KNOT = { x: 700, y: 300, r: 92 };
// (round the west portal, so the way in stands in its doorway)
const DOORW = 66;
const DOORE = 1352;
const BELL = { x: 112, y: 318 };
const SIGN = 488;
const CHART = { x: 520, y: 380 };
const CLOCK = { x: 880, y: 360 };
const ROOST = { x: 1214, y: 372 };
const CHARMS = [[250, 60, 0], [450, 90, 1], [960, 80, 2], [1150, 40, 1]];

const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const at = (ctx, x, y, pc, k = 1) => {
  ctx.save();
  ctx.translate(x, y);
  if (k !== 1) ctx.scale(k, k);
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
const P2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixC = (a, b, k) => {
  const [r1, g1, b1] = P2(a);
  const [r2, g2, b2] = P2(b);
  const f = (u, v) => Math.round(u + (v - u) * k);
  return `#${[f(r1, r2), f(g1, g2), f(b1, b2)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

// ---------- Little painters (in a piece's Painter) ----------
// a crescent moon, its hollow to the right
function moonP(P, x, y, r, col = BRASS[1], lc = BRASS[4]) {
  P.add(poly(cr([[x + r * 0.2, y - r], [x - r * 0.7, y - r * 0.75], [x - r, y], [x - r * 0.7, y + r * 0.75], [x + r * 0.2, y + r], [x - r * 0.3, y + r * 0.5], [x - r * 0.45, y], [x - r * 0.3, y - r * 0.5]], true, 4)), col, true, { lw: Math.max(0.5, r * 0.18), lc });
}
// a small owl feather on a thread, s its length
function featherP(P, x, y, s, ang = 0) {
  const c = Math.cos(ang);
  const sn = Math.sin(ang);
  const T = ([px, py]) => [x + px * c - py * sn, y + px * sn + py * c];
  const vane = poly(cr([[0, 0], [s * 0.2, s * 0.15], [s * 0.22, s * 0.6], [s * 0.06, s], [-s * 0.08, s * 0.95], [-s * 0.16, s * 0.55], [-s * 0.14, s * 0.15]].map(T), true, 4));
  P.add(vane, lin(...T([0, 0]), ...T([0, s]), [[0, CREAM[1]], [0.5, '#c8a07a'], [1, '#8a6a4a']]), true, { lw: Math.max(0.5, s * 0.06), lc: '#6a4a30' });
  P.stroke([T([0, s * 0.05]), T([0.02 * s, s * 1.02])], rgba(CREAM[0], 0.8), Math.max(0.4, s * 0.04));
  for (const k of [0.4, 0.68]) P.stroke([T([-s * 0.14, s * k]), T([s * 0.2, s * (k - 0.06)])], rgba('#6a4a30', 0.35), Math.max(0.4, s * 0.05), { clip: vane });
}

// ---------- Pieces ----------
const TILE = { w: 350, h: 340 };
function wallPiece(v) {
  // heartwood: long grain running up the trunk, a knot or two, a few worm holes
  return piece(`wl:wall${v}`, [0, 0, TILE.w, TILE.h], (P) => {
    for (let i = 0; i < 16; i++) {
      const x = 8 + i * 22 + hash(v * 7 + i) * 10;
      const pts = [];
      for (let y = -10; y <= TILE.h + 10; y += 24) pts.push([x + Math.sin(y / 70 + i * 0.9 + v) * 6, y]);
      P.stroke(cr(pts, false, 4), rgba(hash(v + i * 3) < 0.6 ? '#120a0c' : '#b0805e', 0.16 + hash(i) * 0.1), 1.2 + hash(i * 3 + v) * 2.2);
    }
    // (a knot: long and narrow, running with the grain, the grain parting round it; round ringed knots read
    // as eye spots)
    const kx = 60 + hash(v * 13) * 230;
    const ky = 60 + hash(v * 5) * 220;
    P.add(poly(cr([[kx, ky - 22], [kx + 4, ky - 6], [kx + 3, ky + 10], [kx, ky + 22], [kx - 3, ky + 10], [kx - 4, ky - 6]], true, 4)), lin(kx - 4, 0, kx + 4, 0, [[0, rgba('#120a0e', 0.5)], [1, rgba('#5a3a32', 0.4)]]), false);
    for (const sd of [-1, 1]) P.stroke(cr([[kx + sd * 2, ky - 40], [kx + sd * 9, ky - 6], [kx + sd * 9, ky + 8], [kx + sd * 2, ky + 42]], false, 4), rgba('#120a0e', 0.25), 1.6);
    for (let i = 0; i < 8; i++) P.detail(ell(hash(v * 31 + i) * TILE.w, hash(v * 17 + i * 7) * TILE.h, 1.4, 1.2), rgba('#140c10', 0.5));
  }, { out: OUT, lw: 0 });
}
function knotRimPiece() {
  // the knothole's rim: thick bark lips curling round it, a little moss, cracks
  const { r } = KNOT;
  return piece('wl:knotrim', [-r - 30, -r - 30, r + 30, r + 30], (P) => {
    const outer = [];
    const inner = [];
    for (let i = 0; i < 40; i++) {
      const an = (i / 40) * TAU;
      const wob = 1 + 0.05 * Math.sin(an * 5 + 1) + 0.03 * Math.sin(an * 9);
      outer.push([Math.cos(an) * (r + 24) * wob, Math.sin(an) * (r + 22) * wob]);
      inner.push([Math.cos(an) * r, Math.sin(an) * r * 0.96]);
    }
    const ring = new Path2D();
    const add = (pts) => pts.forEach(([x, y], i) => (i ? ring.lineTo(x, y) : ring.moveTo(x, y)));
    add(outer);
    ring.closePath();
    add(inner.slice().reverse());
    ring.closePath();
    P.add(ring, rad(0, 0, r + 26, [[0.8, HEART[1]], [0.92, HEART[2]], [1, HEART[4]]]), true, { lw: 2.4, rule: 'evenodd' });
    // the bark lips: rolled ridges round it
    for (let k = 0; k < 3; k++) {
      const rr = r + 5 + k * 7;
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const an = (i / 40) * TAU;
        pts.push([Math.cos(an) * rr * (1 + 0.04 * Math.sin(an * 5 + k)), Math.sin(an) * rr * 0.97]);
      }
      P.stroke(pts, rgba(k === 1 ? '#a8806a' : '#1e1218', 0.35), 2.4 - k * 0.5, { clip: ring, rule: 'evenodd' });
    }
    P.stroke(inner.concat([inner[0]]), rgba('#c8a088', 0.5), 1.6);
    for (const [an, len] of [[0.6, 18], [2.4, 14], [3.9, 20], [5.3, 12]]) {
      const c = Math.cos(an);
      const s = Math.sin(an);
      P.stroke(cr([[c * (r + 4), s * (r + 4)], [c * (r + 4 + len * 0.5) + s * 3, s * (r + 4 + len * 0.5) - c * 3], [c * (r + 4 + len), s * (r + 4 + len)]], false, 3), rgba('#140c10', 0.6), 1.2);
    }
    for (const an of [3.6, 3.9, 4.2]) P.add(ell(Math.cos(an) * (r + 14), Math.sin(an) * (r + 12), 10, 4, an + Math.PI / 2), MOSS[2], true, { lw: 0.8, lc: MOSS[3] });
  }, { out: OUT, lw: 2.2 });
}
function sillPiece() {
  // the sill under the knothole: a thick shelf of bark, the spyglass on its little tripod, a moth-free
  // jar of night sparkles, her old teacup
  return piece('wl:sill', [-170, -60, 170, 26], (P) => {
    const sill = poly(cr([[-160, 0], [-150, -8], [150, -8], [162, 0], [150, 14], [-150, 14]], true, 3));
    P.add(sill, lin(0, -8, 0, 14, [[0, WOOD[1]], [0.4, WOOD[2]], [1, WOOD[4]]]), true, { lw: 1.8 });
    P.stroke([[-148, -6], [148, -6]], rgba('#ffe0c0', 0.5), 1.2, { clip: sill });
    for (const x of [-120, -40, 60, 130]) P.detail(ell(x, 4, 4, 1.6), rgba(OUT, 0.5), { clip: sill });
    // the spyglass on its tripod
    for (const [a, b] of [[[-104, -8], [-90, -40]], [[-76, -8], [-90, -40]], [[-90, -8], [-90, -40]]]) P.stroke([a, b], WOOD[3], 2.4);
    const tube = poly(cr([[-112, -38], [-62, -60], [-58, -52], [-108, -30]], true, 2));
    P.add(tube, lin(-110, -40, -60, -56, [[0, WOOD[1]], [0.5, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.4 });
    P.add(poly(cr([[-66, -60], [-54, -66], [-48, -52], [-60, -46]], true, 2)), lin(-66, -60, -48, -52, [[0, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1.2, lc: BRASS[4] });
    P.add(poly(cr([[-118, -40], [-110, -44], [-104, -30], [-112, -27]], true, 2)), BRASS[2], true, { lw: 1, lc: BRASS[4] });
    P.stroke([[-100, -42], [-70, -55]], rgba('#ffffff', 0.4), 1.2, { clip: tube });
    // a jar of night sparkles (cute: little stars, not bugs)
    const jar = poly(cr([[40, -2], [38, -24], [42, -30], [58, -30], [62, -24], [60, -2]], true, 3));
    P.add(jar, rad(50, -14, 18, [[0, 'rgba(232,228,255,0.85)'], [1, 'rgba(120,112,200,0.6)']]), true, { lw: 1.2, lc: NIGHTC[3] });
    P.add(poly([[39, -30], [61, -30], [61, -35], [39, -35]]), NIGHTC[2], true, { lw: 1, lc: NIGHTC[3] });
    for (const [sx, sy] of [[46, -18], [54, -10], [52, -22]]) P.detail(ell(sx, sy, 1.6, 1.6), '#ffffff', { clip: jar });
    P.detail(ell(44, -16, 1.4, 6), rgba('#ffffff', 0.6), { clip: jar });
    // her teacup, saucer and all
    P.add(ell(110, -8, 10, 2.4), CREAM[0], true, { lw: 0.8, lc: CREAM[3] });
    P.add(poly(cr([[103, -10], [104, -20], [116, -20], [117, -10]], true, 2)), CREAM[0], true, { lw: 1, lc: CREAM[3] });
    P.add(ell(110, -20, 6, 1.4), '#8a5a3a', true, { lw: 0.6, lc: CREAM[3] });
    P.stroke(cr([[117, -18], [121, -16], [117, -12]], false, 3), CREAM[3], 1);
  }, { out: OUT, lw: 1.8 });
}
function doorWPiece() {
  // the round door in, west: a heavy plank door in an arch of bark, iron studs, a little owl knocker
  return piece('wl:doorw', [-64, -186, 64, 4], (P) => {
    P.add(poly(cr([[-62, 0], [-62, -110], [-44, -160], [0, -180], [44, -160], [62, -110], [62, 0]], true, 6)), lin(0, -180, 0, 0, [[0, BARK[2]], [1, BARK[3]]]), true, { lw: 2.4 });
    const door = poly(cr([[-48, 0], [-48, -104], [-34, -144], [0, -160], [34, -144], [48, -104], [48, 0]], true, 6));
    P.add(door, lin(-48, 0, 48, 0, [[0, WOOD[3]], [0.45, WOOD[2]], [1, WOOD[3]]]), true, { lw: 2 });
    for (const x of [-24, 0, 24]) P.stroke([[x, -158], [x, 0]], rgba(OUT, 0.45), 1.6, { clip: door });
    for (const y of [-120, -40]) {
      P.add(poly([[-46, y - 5], [46, y - 5], [46, y + 5], [-46, y + 5]]), '#4a3a3e', true, { lw: 1, lc: '#201418', clip: door, lineClip: door });
      for (const x of [-38, -12, 12, 38]) P.detail(ell(x, y, 2, 2), '#a8a0b0', { clip: door });
    }
    // the knocker: a little brass owl's face ring
    P.add(ell(26, -76, 6, 6), lin(20, -82, 32, -70, [[0, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1, lc: BRASS[4] });
    P.stroke(cr([[20, -70], [26, -62], [32, -70]], false, 3), BRASS[3], 1.6);
    for (const sd of [-1, 1]) P.detail(ell(26 + sd * 2.2, -77, 1.3, 1.3), BRASS[4]);
    P.add(poly(cr([[-56, 0], [-52, -8], [52, -8], [56, 0]], true, 2)), '#8a7a6a', true, { lw: 1.2, lc: '#4a3a30' });
  }, { out: OUT, lw: 2.2 });
}
function bellPiece() {
  // the curfew bell, brass, its clapper and a crescent cast in it; hung from its yoke
  return piece('wl:bell', [-40, -24, 40, 76], (P) => {
    P.add(poly(cr([[-18, -4], [-14, -20], [14, -20], [18, -4]], true, 2)), lin(0, -20, 0, -4, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    const bell = poly(cr([[-30, 58], [-26, 38], [-22, 10], [-12, -2], [0, -4], [12, -2], [22, 10], [26, 38], [30, 58], [0, 62]], true, 5));
    P.add(bell, lin(-30, 0, 30, 0, [[0, BRASS[3]], [0.3, BRASS[1]], [0.55, BRASS[2]], [1, BRASS[4]]]), true, { lw: 1.8, lc: BRASS[4] });
    P.stroke(cr([[-28, 50], [0, 54], [28, 50]], false, 4), rgba(BRASS[4], 0.6), 2, { clip: bell });
    P.stroke(cr([[-24, 26], [0, 29], [24, 26]], false, 4), rgba(BRASS[4], 0.4), 1.4, { clip: bell });
    P.band(bell, cr([[-14, 2], [-18, 30], [-20, 52]], false, 4), 4, rgba('#ffffff', 0.45));
    moonP(P, 6, 38, 6, BRASS[0], BRASS[4]);
    P.add(ell(0, 64, 5, 5), BRASS[4], true, { lw: 1, lc: '#3a2410' });
  }, { out: BRASS[4], lw: 1.8 });
}
function shelfPiece() {
  // the book shelf over her desk: books leaning, a candle stub, a stack of logbooks, a feather in a pot
  return piece('wl:shelf', [-8, -60, 168, 30], (P) => {
    for (const bx of [24, 136]) P.add(poly(cr([[bx - 6, 8], [bx + 6, 8], [bx + 4, 20], [bx - 2, 28]], true, 3)), WOOD[2], true, { lw: 1.2 });
    const plank = poly(cr([[0, 0], [160, 0], [160, 9], [0, 9]], true, 2));
    P.add(plank, lin(0, 0, 0, 9, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.6 });
    const cols = ['#5a5498', '#a8584a', '#4a6a8a', '#c8955a', '#5a8a6a', '#7a5a8a', '#a8784a'];
    let x = 8;
    for (let i = 0; i < 7; i++) {
      const h = 30 + hash(i * 3) * 14;
      const w = 9 + hash(i * 5) * 4;
      const lean = i === 6 ? 0.25 : 0;
      const pts = [[x, 0], [x + w, 0], [x + w + h * lean, -h], [x + h * lean, -h]];
      P.add(poly(pts), cols[i], true, { lw: 1.1 });
      P.stroke([[x + 2, -h * 0.25], [x + w - 2, -h * 0.25]], rgba(BRASS[1], 0.7), 1.2);
      P.stroke([[x + 2, -h * 0.75], [x + w - 2, -h * 0.75]], rgba(BRASS[1], 0.7), 1);
      x += w + 1;
    }
    // logbooks stacked flat
    for (let k = 0; k < 3; k++) P.add(poly(cr([[100, -k * 7], [134, -k * 7], [134, -k * 7 - 6], [100, -k * 7 - 6]], true, 1)), ['#6a4a30', '#5a5498', '#8a5a3a'][k], true, { lw: 1 });
    // a candle stub in a brass dish (its flame drawn live)
    P.add(ell(148, -2, 8, 2.4), BRASS[2], true, { lw: 1, lc: BRASS[4] });
    P.add(poly(cr([[144, -2], [144, -16], [152, -16], [152, -2]], true, 1)), CREAM[1], true, { lw: 1, lc: CREAM[3] });
    P.stroke(cr([[150, -16], [151, -10], [150, -6]], false, 3), rgba(CREAM[0], 0.9), 1.4);
  }, { out: OUT, lw: 1.6 });
}
function chartPiece() {
  // her star chart pinned to the wall: a parchment with constellations joined up and a moon in the corner
  return piece('wl:chart', [-56, -44, 56, 44], (P) => {
    const sheet = poly(cr([[-50, -38], [48, -40], [50, 36], [-48, 38]], true, 2));
    P.add(sheet, lin(0, -40, 0, 38, [[0, '#f6ecd0'], [1, '#d8c49a']]), true, { lw: 1.4, lc: '#8a6a4a' });
    P.detail(poly([[-50, -38], [-36, -38], [-50, -24]]), rgba('#a8906a', 0.6), { clip: sheet });
    for (const [pts, col] of [[[[-36, -20], [-22, -26], [-8, -16], [4, -24]], '#5a5498'], [[[10, 10], [22, 2], [34, 12], [26, 24], [10, 10]], '#5a5498'], [[[-30, 14], [-18, 22], [-6, 12]], '#5a5498']]) {
      P.stroke(pts, rgba(col, 0.6), 0.9, { clip: sheet, dash: [2, 2] });
      for (const [sx, sy] of pts) P.detail(ell(sx, sy, 1.8, 1.8), col, { clip: sheet });
    }
    moonP(P, 34, -24, 7, BRASS[2], BRASS[4]);
    for (const [px, py] of [[-46, -36], [46, -36], [-44, 34], [46, 32]]) P.add(ell(px, py, 2, 2), '#c84a3a', true, { lw: 0.6, lc: '#6a2a20' });
  }, { out: OUT, lw: 1.2 });
}
function clockPiece() {
  // a moon-phase clock: a round wooden case, a dial of the moon's faces round a single brass hand
  return piece('wl:clock', [-40, -40, 40, 62], (P) => {
    P.add(ell(0, 0, 34, 34), lin(-34, -34, 34, 34, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.8 });
    P.add(ell(0, 0, 27, 27), rad(-6, -8, 30, [[0, '#fbf4e2'], [1, '#d8c8a8']]), true, { lw: 1.2, lc: WOOD[4] });
    for (let i = 0; i < 8; i++) {
      const an = (i / 8) * TAU - Math.PI / 2;
      const cx = Math.cos(an) * 19;
      const cy = Math.sin(an) * 19;
      P.add(ell(cx, cy, 3.6, 3.6), NIGHTC[3], true, { lw: 0.6, lc: NIGHTC[4] });
      const lit = Math.cos(an + Math.PI / 2);
      P.detail(ell(cx + lit * 1.6, cy, 3.6 * (1 - Math.abs(lit) * 0.55), 3.6), '#f6f0ff', { clip: ell(cx, cy, 3.6, 3.6) });
    }
    P.add(ell(0, 0, 3, 3), BRASS[2], true, { lw: 0.8, lc: BRASS[4] });
    // its little pendulum case below
    P.add(poly(cr([[-12, 32], [12, 32], [10, 60], [-10, 60]], true, 2)), lin(0, 32, 0, 60, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.4 });
  }, { out: OUT, lw: 1.6 });
}
function signPiece() {
  // her sign on its post: QUIET HOURS, dusk to dawn, a little shushing owl painted on it
  return piece('wl:sign2', [-46, -110, 46, 2], (P) => {
    P.add(poly([[-3, 0], [3, 0], [3, -76], [-3, -76]]), lin(-3, 0, 3, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.2 });
    const board = poly(cr([[-42, -106], [42, -106], [42, -70], [-42, -70]], true, 2));
    P.add(board, lin(0, -106, 0, -70, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.6, lc: WOOD[4] });
    const face = poly(cr([[-38, -102], [38, -102], [38, -74], [-38, -74]], true, 2));
    P.add(face, lin(0, -102, 0, -74, [[0, '#f0e6ff'], [1, '#cfc4ec']]), true, { lw: 0.8, lc: WOOD[3] });
    // the little owl, a finger to its beak (two ear tufts, round eyes shut, a dot of a beak)
    P.add(ell(-26, -86, 8, 9), '#a8784a', true, { lw: 0.8, lc: '#5a3a24' });
    for (const sd of [-1, 1]) P.add(poly([[-26 + sd * 3, -94], [-26 + sd * 7, -100], [-26 + sd * 7, -92]]), '#a8784a', true, { lw: 0.7, lc: '#5a3a24' });
    for (const sd of [-1, 1]) P.stroke(cr([[-26 + sd * 5.4, -88], [-26 + sd * 3.4, -86.6], [-26 + sd * 1.4, -88]], false, 3), '#3a2418', 0.9);
    P.add(ell(-26, -83.4, 1.3, 1.6), '#e8a848', false);
    // two lines of her neat lettering, painted (2026-11-30: they were squiggles): QUIET HOURS, dusk to dawn
    letters(P, 'QUIET HOURS', 11.6, -97.6, 6.2, rgba(NIGHTC[4], 0.35), { align: 'center', seed: 5, clip: face });
    letters(P, 'QUIET HOURS', 11, -98.2, 6.2, NIGHTC[3], { align: 'center', seed: 5, clip: face });
    letters(P, 'DUSK TO DAWN', 11, -86.4, 4, NIGHTC[2], { align: 'center', seed: 9, clip: face });
  }, { out: OUT, lw: 1.4 });
}
function postPiece() {
  // a lantern post: a crook-topped post of dark wood on a little root foot, an iron hook; its lantern (lit
  // or not) drawn live
  return piece('wl:post', [-20, -152, 40, 4], (P) => {
    P.add(poly(cr([[-16, 0], [-8, -10], [-6, -24], [6, -24], [8, -10], [16, 0]], true, 3)), lin(-16, 0, 16, 0, [[0, BARK[2]], [1, BARK[3]]]), true, { lw: 1.4 });
    const pts = cr([[0, -10], [0, -122], [4, -142], [20, -146], [30, -138], [28, -126]], false, 6);
    P.add(poly(ribbon(pts, (u) => 4.6 - u * 1.6, { n: 24 })), lin(-5, 0, 5, 0, [[0, WOOD[2]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.6 });
    P.stroke(pts.slice(1, -6), rgba('#ffe0c0', 0.3), 1);
    for (const y of [-40, -90]) P.add(poly([[-5, y - 3], [5, y - 3], [5, y + 3], [-5, y + 3]]), BRASS[3], true, { lw: 0.9, lc: BRASS[4] });
    moonP(P, 0, -60, 4, BRASS[1], BRASS[4]);
  }, { out: OUT, lw: 1.6 });
}
function lanternPiece(lit) {
  // the post's lantern, small: a brass cap and ring, four panes, a candle (its glow drawn live)
  return piece(`wl:lantern${lit ? 1 : 0}`, [-11, -26, 11, 16], (P) => {
    P.stroke(cr([[-4, -18], [0, -26], [4, -18]], false, 3), BRASS[3], 1.4);
    const glass = poly(cr([[-8, -14], [8, -14], [7, 10], [-7, 10]], true, 1));
    P.add(glass, lit ? rad(0, -2, 12, [[0, 'rgba(255,250,224,0.98)'], [0.6, 'rgba(255,214,120,0.9)'], [1, 'rgba(220,140,50,0.85)']]) : lin(0, -14, 0, 10, [[0, 'rgba(120,112,150,0.85)'], [1, 'rgba(70,64,100,0.9)']]), true, { lw: 1.2, lc: BRASS[4] });
    P.stroke([[0, -14], [0, 10]], BRASS[3], 1, { clip: glass });
    P.add(poly(cr([[-3, 8], [-3, 0], [3, 0], [3, 8]], true, 1)), lit ? CREAM[0] : CREAM[2], true, { lw: 0.6, lc: CREAM[3] });
    if (lit) P.add(poly(cr([[0, -8], [2, -3], [0, 0], [-2, -3]], true, 3)), '#fff6c0', false);
    P.detail(poly([[-6.4, -12], [-4.4, -12], [-5, 8], [-6.2, 8]]), rgba('#ffffff', 0.45), { clip: glass });
    P.add(poly(cr([[-10, -14], [10, -14], [7, -20], [-7, -20]], true, 2)), lin(-10, 0, 10, 0, [[0, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1, lc: BRASS[4] });
    P.add(poly(cr([[-9, 10], [9, 10], [9, 14], [-9, 14]], true, 1)), BRASS[3], true, { lw: 1, lc: BRASS[4] });
  }, { out: BRASS[4], lw: 1.2 });
}
function roostPiece() {
  // her roost: a great branch grown in through the east wall, a nest of moss and twigs on it, a patchwork
  // quilt tucked in, a pillow; origin at the nest's middle
  return piece('wl:roost', [-150, -60, 200, 70], (P) => {
    const br = cr([[200, 4], [140, 2], [60, 14], [-40, 26], [-140, 40]], false, 6);
    P.add(poly(ribbon(br, (u) => 26 - u * 16, { n: 24 })), lin(0, -10, 0, 50, [[0, BARK[1]], [0.5, BARK[2]], [1, BARK[4]]]), true, { lw: 2 });
    for (let k = 0; k < 4; k++) P.stroke(cr([[190, -6 + k * 6], [100, -2 + k * 7], [0, 14 + k * 6], [-110, 30 + k * 4]], false, 4), rgba(k % 2 ? '#1a1210' : '#b89a7a', 0.25), 1.4);
    // the nest: twigs woven round, moss lining
    const nest = poly(cr([[-78, 8], [-70, -12], [-30, -22], [30, -22], [72, -12], [80, 8], [40, 22], [-40, 22]], true, 5));
    P.add(nest, lin(0, -22, 0, 22, [[0, '#8a6a4a'], [1, '#4a3424']]), true, { lw: 1.8 });
    for (let i = 0; i < 18; i++) {
      const y = -16 + (i % 6) * 6;
      const x = -70 + (i * 37) % 140;
      P.stroke(cr([[x, y], [x + 24, y + 3 - (i % 3) * 2], [x + 46, y]], false, 3), rgba(i % 2 ? '#c8a078' : '#3a2418', 0.6), 1.2, { clip: nest });
    }
    P.add(poly(cr([[-64, -10], [-40, -22], [0, -26], [40, -22], [66, -10], [0, -6]], true, 5)), lin(0, -26, 0, -6, [[0, MOSS[1]], [1, MOSS[2]]]), true, { lw: 1, lc: MOSS[3] });
    // the patchwork quilt tucked in, its squares stitched
    const quilt = poly(cr([[-56, -12], [-50, -30], [-10, -36], [40, -32], [58, -14], [20, -6], [-30, -6]], true, 4));
    P.add(quilt, '#7a6ab8', true, { lw: 1.4, lc: '#3a2e60' });
    const cols = ['#e0c49a', '#5a5498', '#a8784a', '#d8c0f4', '#8aa8d8', '#f0b8a8'];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 8; c++) {
        const x = -56 + c * 15 + r * 3;
        const y = -36 + r * 10;
        P.detail(poly([[x, y], [x + 15, y], [x + 15, y + 10], [x, y + 10]]), cols[(c + r * 3) % 6], { clip: quilt });
        P.stroke([[x, y], [x + 15, y], [x + 15, y + 10]], rgba('#ffffff', 0.5), 0.6, { clip: quilt, dash: [1.4, 1.4] });
      }
    }
    // the pillow, a little crescent stitched on it
    P.add(poly(cr([[44, -18], [46, -34], [70, -36], [78, -20], [62, -12]], true, 4)), lin(44, -36, 78, -12, [[0, '#f6f0ff'], [1, '#cfc4ec']]), true, { lw: 1.2, lc: '#5a5498' });
    moonP(P, 62, -25, 4.4, '#ffd68a', '#8a6a30');
    // a feather or two caught in the twigs
    featherP(P, -72, 0, 14, 1.2);
    featherP(P, 74, 4, 12, -1.1);
  }, { out: OUT, lw: 2 });
}
function capPiece() {
  // her nightcap hung on its peg by its pompom: a soft striped cone widening down to its cuff, a crescent
  // stitched on it (hung by the tip, it reads as a hat, not a stocking)
  return piece('wl:cap', [-30, -12, 30, 62], (P) => {
    P.add(poly([[-12, -6], [12, -6], [12, 0], [-12, 0]]), WOOD[2], true, { lw: 1.2 });
    const cap = poly(cr([[0, 2], [6, 12], [12, 28], [18, 44], [20, 52], [-20, 52], [-16, 40], [-8, 24], [-4, 12]], true, 5));
    P.add(cap, lin(-20, 0, 20, 52, [[0, '#9a8ae0'], [1, '#4a3e8a']]), true, { lw: 1.4, lc: '#2e2660' });
    for (const y of [20, 34]) P.stroke(cr([[-24, y + 2], [0, y - 2], [24, y + 2]], false, 3), rgba('#d8c0f4', 0.55), 3, { clip: cap });
    moonP(P, 4, 42, 4, '#ffd68a', '#8a6a30');
    // the soft cuff
    P.add(poly(cr([[-23, 48], [23, 48], [24, 58], [-24, 58]], true, 3)), lin(0, 48, 0, 58, [[0, '#ffffff'], [1, '#d8d0f0']]), true, { lw: 1.2, lc: '#8a80c0' });
    for (let x = -18; x <= 18; x += 6) P.detail(ell(x, 53, 2, 2.6), rgba('#c8c0e8', 0.7));
    // the pompom on the peg
    P.add(ell(0, 2, 6, 6), rad(-2, 0, 7, [[0, '#ffffff'], [1, '#d8d0f0']]), true, { lw: 1, lc: '#8a80c0' });
  }, { out: OUT, lw: 1.4 });
}
function doorEPiece() {
  // the root door east: an arch of his roots, sealed until she's beaten (the portal draws the seal)
  return piece('wl:doore', [-62, -156, 62, 4], (P) => {
    P.add(poly(cr([[-46, 0], [-44, -84], [-26, -122], [0, -132], [26, -122], [44, -84], [46, 0]], true, 5)), lin(0, -132, 0, 0, [[0, '#120c14'], [1, '#22161c']]), true, { lw: 2 });
    for (const sd of [-1, 1]) {
      const pts = cr([[sd * 54, 0], [sd * 52, -72], [sd * 36, -124], [sd * 6, -146], [-sd * 20, -140]], false, 6);
      P.add(poly(ribbon(pts, (u) => 12 - u * 6, { n: 20 })), lin(-50, 0, 50, 0, [[0, BARK[1]], [0.5, BARK[2]], [1, BARK[3]]]), true, { lw: 2 });
      P.stroke(pts.slice(2, -3), rgba('#d8b89a', 0.3), 1.4);
    }
    P.add(ell(-32, -62, 8, 3.4, 1.2), MOSS[2], true, { lw: 0.8, lc: MOSS[3] });
    featherP(P, 30, -108, 13, 0.4);
  }, { out: BARK[4], lw: 2.2 });
}
function charmPiece(len, v) {
  // a feather charm hung from the ceiling: a thread, a little brass moon or star, feathers below
  return piece(`wl:charm${len}_${v}`, [-16, 0, 16, len + 40], (P) => {
    P.stroke([[0, 0], [0, len]], rgba('#c8b8a0', 0.8), 0.9);
    if (v === 1) {
      P.add(poly(cr([[0, len - 8], [3, len - 2], [9, len - 2], [4, len + 2], [6, len + 8], [0, len + 4], [-6, len + 8], [-4, len + 2], [-9, len - 2], [-3, len - 2]], true, 1)), BRASS[1], true, { lw: 0.9, lc: BRASS[4] });
    } else moonP(P, 2, len, 7, BRASS[1], BRASS[4]);
    P.stroke([[0, len + 6], [0, len + 14]], rgba('#c8b8a0', 0.8), 0.8);
    featherP(P, -2, len + 12, 18 + v * 3, 0.15);
    if (v !== 2) featherP(P, 3, len + 14, 13, -0.35);
  }, { out: OUT, lw: 1 });
}
const FLOOR_W = 350;
function floorPiece(v) {
  // worn planks of heartwood laid across the trunk: board seams, pegs, a worn path down the middle
  return piece(`wl:floor${v}`, [0, -6, FLOOR_W, 44], (P) => {
    P.add(poly([[0, 0], [FLOOR_W, 0], [FLOOR_W, 44], [0, 44]]), lin(0, 0, 0, 44, [[0, '#8a6448'], [0.3, '#6a4a36'], [1, '#2e1e1a']]), false);
    for (let r = 0; r < 3; r++) {
      const y = 4 + r * 13;
      P.stroke([[0, y], [FLOOR_W, y]], rgba('#1e1214', 0.55), 1.4);
      P.stroke([[0, y + 1.6], [FLOOR_W, y + 1.6]], rgba('#c8a080', 0.18), 1);
      let x = hash(v * 9 + r) * 60;
      while (x < FLOOR_W) {
        P.stroke([[x, y], [x, y + 13]], rgba('#1e1214', 0.55), 1.4);
        P.detail(ell(x + 8, y + 6.5, 1.3, 1.3), rgba('#140c0e', 0.7));
        x += 90 + hash(x + r * 7 + v) * 70;
      }
      for (let k = 0; k < 4; k++) {
        const gx = hash(v * 13 + r * 5 + k) * FLOOR_W;
        P.stroke([[gx, y + 4 + (k % 2) * 4], [gx + 30 + hash(k) * 30, y + 4.6 + (k % 2) * 4]], rgba('#2a1a18', 0.3), 0.9);
      }
    }
    // the worn top edge, lit
    P.add(poly([[0, -2], [FLOOR_W, -2], [FLOOR_W, 4], [0, 4]]), lin(0, -2, 0, 4, [[0, '#b89070'], [1, '#6a4a36']]), false);
    P.stroke([[0, -1], [FLOOR_W, -1]], rgba('#f0d8c0', 0.4), 1);
  }, { out: OUT, lw: 0 });
}
function deskPiece(w) {
  // her tall watch desk (a standing desk for a warden on her feet all night): a slanted top with the logbook
  // open on it, an inkwell and quill, an hourglass, two mugs; tall legs to the floor, a crossbar, a stool
  return piece(`wl:desk${w}`, [-12, -56, w + 12, 82], (P) => {
    for (const lx of [10, w - 18]) P.add(poly([[lx, 8], [lx + 8, 8], [lx + 9, 78], [lx - 1, 78]]), lin(lx, 0, lx + 8, 0, [[0, WOOD[1]], [0.5, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.6 });
    P.add(poly([[14, 52], [w - 14, 52], [w - 14, 58], [14, 58]]), WOOD[3], true, { lw: 1.2 });
    const top = poly(cr([[-6, -2], [w + 6, -2], [w + 6, 10], [-6, 10]], true, 2));
    P.add(top, lin(0, -2, 0, 10, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.8 });
    P.stroke([[-4, 0], [w + 4, 0]], rgba('#ffe8c0', 0.55), 1, { clip: top });
    // a drawer front
    P.add(poly([[w * 0.3, 10], [w * 0.7, 10], [w * 0.7, 22], [w * 0.3, 22]]), WOOD[2], true, { lw: 1.2 });
    P.add(ell(w * 0.5, 16, 2.4, 2.4), BRASS[2], true, { lw: 0.6, lc: BRASS[4] });
    // the logbook, open, its lines (one entry: none)
    const lb = w * 0.38;
    for (const sd of [-1, 1]) {
      const pg = poly(cr([[lb, -2], [lb + sd * 30, -4], [lb + sd * 30, -14], [lb, -12]], true, 2));
      P.add(pg, lin(0, -14, 0, -2, [[0, '#fbf4e2'], [1, '#e0d0b0']]), true, { lw: 1, lc: '#8a6a4a' });
      for (let k = 0; k < 3; k++) P.stroke([[lb + sd * 4, -10 + k * 2.6], [lb + sd * (k === 2 ? 14 : 26), -10.6 + k * 2.6]], rgba('#5a5498', 0.6), 0.7, { clip: pg });
    }
    P.add(poly([[lb - 32, -2], [lb + 32, -2], [lb + 32, 0], [lb - 32, 0]]), '#6a4a30', true, { lw: 0.8 });
    // the inkwell and quill
    P.add(poly(cr([[lb + 40, -2], [lb + 40, -9], [lb + 48, -9], [lb + 48, -2]], true, 2)), '#3a3458', true, { lw: 0.9, lc: '#1a1630' });
    featherP(P, lb + 46, -30, 22, 0.32);
    // the hourglass
    const hx = w - 26;
    P.add(poly([[hx - 7, -2], [hx + 7, -2], [hx + 7, -5], [hx - 7, -5]]), WOOD[2], true, { lw: 0.9 });
    P.add(poly([[hx - 7, -27], [hx + 7, -27], [hx + 7, -30], [hx - 7, -30]]), WOOD[2], true, { lw: 0.9 });
    const gl = poly([[hx - 5, -27], [hx + 5, -27], [hx + 0.8, -16], [hx + 5, -5], [hx - 5, -5], [hx - 0.8, -16]]);
    P.add(gl, rgba('#e0e8ff', 0.55), true, { lw: 0.9, lc: '#6a6a8a' });
    P.detail(poly([[hx - 4, -5], [hx + 4, -5], [hx + 1.4, -11], [hx - 1.4, -11]]), '#f0d080', { clip: gl });
    P.detail(poly([[hx - 2, -24], [hx + 2, -24], [hx + 0.5, -19], [hx - 0.5, -19]]), '#f0d080', { clip: gl });
    for (const sd of [-1, 1]) P.stroke([[hx + sd * 6, -26], [hx + sd * 6, -6]], WOOD[2], 1.2);
    // two mugs (one hers, one for a visitor who never came)
    for (const [mx, col] of [[8, '#e8e4ff'], [22, '#a8a0e0']]) {
      P.add(poly([[mx - 5, -2], [mx - 5, -14], [mx + 5, -14], [mx + 5, -2]]), col, true, { lw: 1, lc: NIGHTC[3] });
      P.add(ell(mx, -14, 5, 1.4), '#6a4a3a', true, { lw: 0.6, lc: NIGHTC[3] });
      P.stroke(cr([[mx + 5, -12], [mx + 9, -9], [mx + 5, -5]], false, 3), NIGHTC[3], 1.2);
    }
  }, { out: OUT, lw: 1.6 });
}
function perchPiece(w) {
  // the low branch under her roost, grown out of the east wall: bark, moss on top, a feather caught in it;
  // it runs on into the wall past its end
  return piece(`wl:perch3:${w}`, [-10, -18, w + 150, 30], (P) => {
    const pts = cr([[-4, 4], [w * 0.4, 2], [w, 4], [w + 140, 10]], false, 6);
    P.add(poly(ribbon(pts, (u) => 11 + u * 6, { n: 24 })), lin(0, -8, 0, 22, [[0, BARK[0]], [0.4, BARK[1]], [1, BARK[3]]]), true, { lw: 1.8 });
    for (let k = 0; k < 3; k++) P.stroke(cr([[4, 2 + k * 5], [w * 0.5, 1 + k * 5], [w + 130, 6 + k * 6]], false, 4), rgba(k % 2 ? '#1a1210' : '#c8aa88', 0.25), 1.2);
    P.add(ell(-2, 4, 5, 10), rad(-2, 4, 10, [[0, '#c8a888'], [0.5, '#8a6a52'], [1, '#5a4030']]), true, { lw: 1.4 });
    for (const r of [3, 6]) P.stroke(Array.from({ length: 17 }, (_, i) => [-2 + Math.cos((i / 16) * TAU) * r * 0.5, 4 + Math.sin((i / 16) * TAU) * r]), rgba('#3a2418', 0.5), 0.8);
    // its moss: one continuous lumpy band along the top, lit on its bumps, shaded at its foot, two strands
    // trailing (2026-11-30: it was a row of pills, which the player rejected on 2026-11-18)
    const mossTop = [];
    const mossBot = [];
    for (let k = 0; k <= 16; k++) {
      const x = 10 + ((w - 24) * k) / 16;
      const bump = k === 0 || k === 16 ? 1 : 2.4 + 2.6 * Math.abs(Math.sin(k * 1.7));
      mossTop.push([x, -8 - bump]);
      mossBot.unshift([x, -4.6 + Math.sin(k * 2.3) * 0.8]);
    }
    const moss = poly(cr([...mossTop, ...mossBot], true, 4));
    // (deep, soft moss in the loft's night light, a few lit tufts: a bright smooth green read as a tube)
    P.add(moss, lin(0, -15, 0, -4, [[0, '#7aa05a'], [0.5, '#5a8048'], [1, '#3e5c34']]), true, { lw: 0.8, lc: '#2e4428' });
    for (let k = 1; k < 16; k += 2) P.detail(ell(mossTop[k][0], mossTop[k][1] + 2.2, 4.5, 1.8), rgba('#b8d890', 0.35), { clip: moss });
    P.band(moss, mossTop.map(([x, y]) => [x, y + 1.5]), 1.2, rgba('#e8f8c8', 0.22));
    P.band(moss, mossBot.map(([x, y]) => [x, y - 1]), 2, rgba(MOSS[3], 0.4), { blur: 0.6 });
    for (const fx of [0.22, 0.79]) P.stroke(cr([[w * fx, -5], [w * fx + 2, 4], [w * fx + 1, 12]], false, 3), MOSS[2], 1.2);
    P.add(poly(cr([[w * 0.6, 0], [w * 0.62, -14], [w * 0.66, -22], [w * 0.68, -12], [w * 0.66, 0]], true, 3)), BARK[1], true, { lw: 1 });
    P.add(ell(w * 0.67, -22, 5, 2.4, -0.6), MOSS[1], true, { lw: 0.6, lc: MOSS[3] });
    featherP(P, w * 0.3, 8, 12, -1.3);
  }, { out: OUT, lw: 1.8 });
}

// ---------- The light of her night ----------
// 0 the night watch (moonlight), 1 lights out (the moon behind cloud), 2 first light (dawn through the knothole)
const NIGHT = [
  { skyT: '#10163c', skyB: '#34366e', moon: 1, beam: '#c8c8ff', beamA: 0.13, tint: '#8a88d0', tintA: 0.06, shade: 0.24, star: 1, cloud: 0, dawn: 0 },
  { skyT: '#080a1c', skyB: '#181a3c', moon: 0.25, beam: '#9a96d8', beamA: 0.04, tint: '#2e2a5a', tintA: 0.16, shade: 0.4, star: 0.6, cloud: 1, dawn: 0 },
  { skyT: '#2e3a78', skyB: '#ffb07a', moon: 0.35, beam: '#ffd8a8', beamA: 0.14, tint: '#ffb890', tintA: 0.08, shade: 0.2, star: 0.15, cloud: 0.3, dawn: 1 },
];
function nightAt(k) {
  const i = Math.min(1, Math.floor(k));
  const f = Math.max(0, Math.min(1, k - i));
  const a = NIGHT[i];
  const b = NIGHT[i + 1];
  const o = {};
  for (const key of Object.keys(a)) o[key] = typeof a[key] === 'string' ? mixC(a[key], b[key], f) : a[key] + (b[key] - a[key]) * f;
  return o;
}

// ---------- The loft itself ----------
export function drawLoftBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  const N = nightAt(Math.max(0, Math.min(2, map.nqNight ?? 0)));
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const g = ctx.createLinearGradient(0, 0, 0, G);
  g.addColorStop(0, '#120a12');
  g.addColorStop(0.5, '#24161a');
  g.addColorStop(1, '#3a2620');
  ctx.fillStyle = g;
  ctx.fillRect(cam.x, cam.y, width, height);
  const x0 = Math.floor(cam.x / TILE.w) * TILE.w;
  for (let y = 60; y < G; y += TILE.h) for (let x = x0; x < cam.x + width; x += TILE.w) at(ctx, x, y, wallPiece(((x / TILE.w) * 3 + y / TILE.h) % 4));
  // the trunk's growth rings sweeping round the walls
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    ctx.strokeStyle = i % 3 === 1 ? 'rgba(184,132,96,0.16)' : 'rgba(14,8,10,0.34)';
    ctx.lineWidth = 3 + (i % 3) * 2.4;
    ctx.beginPath();
    ctx.ellipse(700, 340, 520 + i * 30, 400 + i * 24, 0, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();
  }
  // the knothole: the night sky through it, its stars, the moon (behind cloud while the lights are out),
  // the canopy's treetops silhouetted, first light coming up behind them
  const { x: kx, y: ky, r: kr } = KNOT;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(kx, ky, kr, kr * 0.96, 0, 0, TAU);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, ky - kr, 0, ky + kr);
  sky.addColorStop(0, N.skyT);
  sky.addColorStop(1, N.skyB);
  ctx.fillStyle = sky;
  ctx.fillRect(kx - kr, ky - kr, kr * 2, kr * 2);
  for (let i = 0; i < 34; i++) {
    const sx = kx - kr + hash(i * 3.3) * kr * 2;
    const sy = ky - kr + hash(i * 7.1) * kr * 1.5;
    const tw = 0.55 + 0.45 * Math.sin(time * (1 + hash(i) * 2) + i);
    const a = N.star * tw * (0.5 + hash(i * 2) * 0.5);
    if (a < 0.03) continue;
    ctx.fillStyle = `rgba(255,252,236,${a})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 0.8 + hash(i) * 1.1, 0, TAU);
    ctx.fill();
    if (hash(i * 5) > 0.8) glow(ctx, sx, sy, 5, '#fffbe8', a * 0.5);
  }
  const mx = kx + kr * 0.3 - N.dawn * kr * 0.6;
  const my = ky - kr * 0.28 + N.dawn * kr * 0.5;
  glow(ctx, mx, my, 120, '#e6e2ff', 0.45 * N.moon);
  ctx.globalAlpha = Math.max(0.15, N.moon);
  ctx.fillStyle = '#f6f2ff';
  ctx.beginPath();
  const mr = kr * 0.32;
  ctx.arc(mx, my, mr, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(196,190,232,0.55)';
  for (const [dx, dy, r] of [[-12, -8, 9], [14, 10, 6], [4, -20, 5], [-6, 16, 7], [18, -6, 3.4]]) {
    ctx.beginPath();
    ctx.arc(mx + (dx * mr) / 40, my + (dy * mr) / 40, (r * mr) / 40, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // clouds drifting over (lights out), lit from below at dawn
  if (N.cloud > 0.02) {
    for (let i = 0; i < 4; i++) {
      const cx = kx - kr - 40 + ((time * 6 + i * 90) % (kr * 2 + 80));
      const cy = ky - 30 + i * 18 - (i % 2) * 30;
      ctx.fillStyle = N.dawn > 0.5 ? `rgba(255,190,160,${0.5 * N.cloud})` : `rgba(40,40,80,${0.8 * N.cloud})`;
      for (const [dx, dy, r] of [[-26, 4, 16], [0, -6, 22], [26, 4, 16], [10, 8, 14]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, r, 0, TAU);
        ctx.fill();
      }
    }
  }
  if (N.dawn > 0.02) glow(ctx, kx - 30, ky + kr, kr * 1.2, '#ffd0a0', 0.6 * N.dawn);
  ctx.fillStyle = mixC('#0c0e24', '#3a2a4a', N.dawn);
  ctx.beginPath();
  ctx.moveTo(kx - kr, ky + kr);
  for (let i = 0; i <= 16; i++) {
    const tx = kx - kr + (i / 16) * kr * 2;
    ctx.lineTo(tx, ky + kr * 0.55 - (Math.abs(Math.sin(i * 1.3)) * 30 + (i % 3) * 8 + (i % 2 ? 10 : 0)) * (kr / 118));
  }
  ctx.lineTo(kx + kr, ky + kr);
  ctx.fill();
  ctx.restore();
  at(ctx, kx, ky, knotRimPiece());
  // the trunk closing over above: its roof, roots hanging from it
  ctx.fillStyle = '#0e0a12';
  ctx.beginPath();
  ctx.moveTo(-20, -200);
  ctx.lineTo(1420, -200);
  ctx.lineTo(1420, 46);
  for (let i = 28; i >= 0; i--) ctx.lineTo((i / 28) * 1440 - 20, 46 + Math.sin(i * 1.9) * 12 + Math.sin(i * 0.7) * 8);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 14; i++) {
    const rx = -20 + (i / 13) * 1440;
    if (Math.abs(rx - kx) < kr + 40) continue;
    ctx.strokeStyle = i % 2 ? '#20141a' : '#2e1e22';
    ctx.lineWidth = 8 + hash(i) * 10;
    ctx.beginPath();
    ctx.moveTo(rx, 40);
    ctx.bezierCurveTo(rx + (hash(i * 3) - 0.5) * 80, 90, rx + (hash(i * 5) - 0.5) * 100, 120, rx + (hash(i * 9) - 0.5) * 50, 100 + hash(i * 2) * 60);
    ctx.stroke();
  }
  // the side walls, curving in
  for (const [x, sd] of [[0, 1], [1400, -1]]) {
    const wg = ctx.createLinearGradient(x, 0, x + sd * 110, 0);
    wg.addColorStop(0, 'rgba(14,8,14,0.92)');
    wg.addColorStop(1, 'rgba(14,8,14,0)');
    ctx.fillStyle = wg;
    ctx.fillRect(Math.min(x, x + sd * 110), 0, 110, G);
  }
  ctx.restore();
}

// ---------- Behind the walkers ----------
export function drawLoftGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  const N = nightAt(Math.max(0, Math.min(2, map.nqNight ?? 0)));
  const lit = Math.max(0, Math.min(1, map.nqLit ?? 0));
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const near = (x, r = 240) => x + r > cam.x && x - r < cam.x + width;
  // the moonbeam through the knothole onto the floor, motes turning in it
  for (const [k, f] of [[1, 0.5], [0.7, 0.75], [0.42, 1]]) {
    const sg = ctx.createLinearGradient(0, KNOT.y + 40, 0, G);
    sg.addColorStop(0, rgba(N.beam, N.beamA * f));
    sg.addColorStop(0.8, rgba(N.beam, N.beamA * f * 0.35));
    sg.addColorStop(1, rgba(N.beam, 0));
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(KNOT.x - 96 * k - 10, KNOT.y + 40);
    ctx.lineTo(KNOT.x + 96 * k + 20, KNOT.y + 40);
    ctx.lineTo(KNOT.x + 250 * k + 60, G);
    ctx.lineTo(KNOT.x - 200 * k + 20, G);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 14; i++) {
    const v = (time * 0.04 + hash(i * 3.1)) % 1;
    const y = KNOT.y + 60 + v * (G - KNOT.y - 70);
    const half = 70 + (y - KNOT.y) * 0.45;
    const x = KNOT.x + 30 + (hash(i * 7.3) - 0.5) * half * 1.4 + Math.sin(time * 0.5 + i) * 6;
    ctx.fillStyle = rgba(N.beam, 0.55 * Math.sin(Math.PI * v));
    ctx.beginPath();
    ctx.arc(x, y, 1 + hash(i) * 0.8, 0, TAU);
    ctx.fill();
  }
  // the sill under the knothole
  if (near(KNOT.x, 200)) at(ctx, KNOT.x, KNOT.y + KNOT.r + 18, sillPiece());
  // feather charms hung from the ceiling, turning slowly
  for (const [x, len, v] of CHARMS) {
    if (!near(x, 40)) continue;
    ctx.save();
    ctx.translate(x, 210);
    ctx.rotate(Math.sin(time * 0.6 + x * 0.013) * 0.04);
    both(ctx, charmPiece(len, v));
    ctx.restore();
  }
  // the curfew bell over the west door, its beam and its rope
  if (near(BELL.x, 200)) {
    ctx.fillStyle = '#2a1a16';
    ctx.fillRect(10, BELL.y - 46, 270, 14);
    ctx.fillStyle = 'rgba(200,160,120,0.25)';
    ctx.fillRect(10, BELL.y - 46, 270, 2);
    // (rung in a scene: swung out to each stroke, map.bellSwing, world/director.js `ring`)
    const sw = Math.sin(time * 0.7) * 0.02 + (lit > 0.01 ? Math.sin(time * 9) * 0.06 * lit : 0) + (map.bellSwing ?? 0);
    ctx.save();
    ctx.translate(BELL.x, BELL.y - 32);
    ctx.rotate(sw);
    both(ctx, bellPiece());
    ctx.restore();
    glow(ctx, BELL.x, BELL.y + 10, 50, '#ffd890', 0.12 + 0.2 * lit);
    ctx.strokeStyle = '#c8a878';
    ctx.lineWidth = 2.2;
    // (the rope tied on at the bell's rim, so it goes with the bell's swing; its tassel swings after it)
    const rx = 26 * Math.cos(sw) - 52 * Math.sin(sw);
    const ry = 26 * Math.sin(sw) + 52 * Math.cos(sw);
    ctx.beginPath();
    ctx.moveTo(BELL.x + rx, BELL.y - 32 + ry);
    ctx.quadraticCurveTo(BELL.x + 44 + Math.sin(time * 0.8) * 3 + rx - 26, BELL.y + 100, BELL.x + 40 + (rx - 26) * 0.5, BELL.y + 150);
    ctx.stroke();
    ctx.fillStyle = '#7a4a9a';
    ctx.beginPath();
    ctx.ellipse(BELL.x + 40 + (rx - 26) * 0.5, BELL.y + 156, 4.4, 7, 0, 0, TAU);
    ctx.fill();
    at(ctx, DOORW, G, doorWPiece());
  }
  // the book shelf over her desk, its candle lit; her star chart; the sign; the moon clock
  if (near(250, 200)) {
    at(ctx, 166, G - 172, shelfPiece());
    const fl = 0.85 + 0.15 * Math.sin(time * 11) + 0.05 * Math.sin(time * 23);
    glow(ctx, 316, G - 192, 46, '#ffd890', 0.4 * fl);
    ctx.fillStyle = '#fff2b0';
    ctx.beginPath();
    ctx.ellipse(316 + Math.sin(time * 7) * 0.6, G - 192, 1.8 * fl, 3.6 * fl, 0, 0, TAU);
    ctx.fill();
  }
  if (near(CHART.x, 80)) at(ctx, CHART.x, CHART.y, chartPiece(), 0.78);
  if (near(SIGN, 60)) at(ctx, SIGN, G, signPiece(), 0.86);
  if (near(CLOCK.x, 60)) {
    at(ctx, CLOCK.x, CLOCK.y, clockPiece());
    const an = time * 0.08;
    ctx.strokeStyle = BRASS[3];
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(CLOCK.x, CLOCK.y);
    ctx.lineTo(CLOCK.x + Math.cos(an) * 14, CLOCK.y + Math.sin(an) * 14);
    ctx.stroke();
    const pa = Math.sin(time * 2.4) * 0.3;
    ctx.strokeStyle = BRASS[2];
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(CLOCK.x, CLOCK.y + 36);
    ctx.lineTo(CLOCK.x + Math.sin(pa) * 16, CLOCK.y + 36 + Math.cos(pa) * 16);
    ctx.stroke();
    ctx.fillStyle = BRASS[1];
    ctx.beginPath();
    ctx.arc(CLOCK.x + Math.sin(pa) * 16, CLOCK.y + 36 + Math.cos(pa) * 16, 3, 0, TAU);
    ctx.fill();
  }
  // her roost high in the east: the branch in through the wall, the nest, her nightcap on its peg
  if (near(ROOST.x, 260)) {
    at(ctx, ROOST.x, ROOST.y, roostPiece());
    ctx.save();
    ctx.translate(1336, 296);
    ctx.rotate(Math.sin(time * 0.5) * 0.03);
    both(ctx, capPiece());
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const v = (time * 0.05 + i / 3) % 1;
      ctx.save();
      ctx.globalAlpha = Math.sin(Math.PI * v) * 0.8;
      ctx.translate(ROOST.x - 60 + i * 50 + Math.sin(time * 0.8 + i) * 14, ROOST.y + 20 + v * (G - ROOST.y - 30));
      ctx.rotate(Math.sin(time * 1.3 + i * 2) * 0.8);
      ctx.fillStyle = '#e0c49a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.4, 7, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  if (near(DOORE, 100)) at(ctx, DOORE, G, doorEPiece());
  // the lantern posts: dark until Curfew lights them (map.nqLit), then each pours its pool
  (map.nqPosts ?? NQ_POSTS).forEach((lx, i) => {
    if (!near(lx, 100)) return;
    // (under the knothole the lantern hangs from the sill on a short chain, no post)
    const onSill = Math.abs(lx - KNOT.x) < KNOT.r;
    const hy = onSill ? KNOT.y + KNOT.r + 36 : G - 126;
    if (onSill) {
      ctx.strokeStyle = BRASS[3];
      ctx.lineWidth = 1.4;
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.ellipse(lx, hy - 12 + k * 3.4, 1.4, 2.2, 0, 0, TAU);
        ctx.stroke();
      }
    } else at(ctx, lx - 28, G, postPiece());
    const sw = Math.sin(time * 0.9 + i * 1.7) * 0.06 * (1 - lit * 0.5);
    const hx = lx;
    if (lit > 0.01) {
      glow(ctx, hx, hy + 22, 80, '#ffd890', 0.45 * lit * (0.9 + 0.1 * Math.sin(time * 6 + i)));
    }
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(sw);
    ctx.translate(0, 22);
    both(ctx, lanternPiece(lit > 0.5));
    ctx.restore();
  });
  // the floor
  const fx = Math.max(0, Math.floor(cam.x / FLOOR_W) * FLOOR_W);
  for (let x = fx; x < Math.min(map.width, cam.x + width + 10); x += FLOOR_W) at(ctx, x, G, floorPiece((x / FLOOR_W) % 3));
  // a soft pool of moonlight on the floor under the beam
  ctx.save();
  ctx.translate(KNOT.x + 30, G + 4);
  ctx.scale(1, 0.14);
  glow(ctx, 0, 0, 220, N.beam, N.beamA * 2.2);
  ctx.restore();
  // the light of her night over the whole room: a wash from above, a soft shade gathering high up
  const tg = ctx.createLinearGradient(0, 60, 0, G + 40);
  tg.addColorStop(0, rgba(N.tint, N.tintA));
  tg.addColorStop(1, rgba(N.tint, N.tintA * 0.4));
  ctx.fillStyle = tg;
  ctx.fillRect(cam.x, 0, width, G + 60);
  const vg = ctx.createLinearGradient(0, 60, 0, 330);
  vg.addColorStop(0, `rgba(16,10,30,${N.shade})`);
  vg.addColorStop(1, 'rgba(16,10,30,0)');
  ctx.fillStyle = vg;
  ctx.fillRect(cam.x, 0, width, 330);
  ctx.restore();
}

// ---------- Her desk and perch ----------
export function drawLoftLedge(ctx, x, y, w, style) {
  ctx.save();
  ctx.translate(x, y);
  // (y here is on screen: the desk's legs are its height, 78, down to the floor)
  both(ctx, style === 'nqPerch' ? perchPiece(Math.round(w)) : deskPiece(Math.round(w)));
  ctx.restore();
}
