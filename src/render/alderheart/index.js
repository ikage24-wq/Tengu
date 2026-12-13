// The Heart of the Hollow (Rootwood Hollow's sixth room, Mother Alder's room; rebuilt 2026-11-30 from the
// player's OK'd concept in place of Gnarlroot's root room; data/maps.js hollow6, `painted: 'alderheart'`): the
// hollow heart of the oldest tree on the island, where its dryad sleeps singing her lullaby a line a day. The
// little ones who used to sing her to sleep have gone: their little beds in the wall niches are empty, the
// festival lanterns over the room dark but two. One moonbeam falls on her through a knothole.
//   drawHeartBack    the heartwood itself (scenery.js, in place of a sky): honey growth rings round her, sap
//                    glowing along them, her lullaby carved round one, the trunk closing over above with its
//                    roots, the knothole with the night sky and the moon in it, the walls darkening at each end
//   drawHeartGround  behind the walkers (BEHIND_GROUND; the floor is painted): the moonbeam and its motes, the
//                    festival lanterns on their strings (a lantern lit again for each line of her lullaby sung
//                    back to her, every one once she sleeps: map.alGlow, world/hollow.js), the little ones'
//                    niches, her woven cradle-hood, the four singing seats (her note stones light on them:
//                    world/alder.js), the doorways in and out, the cut-heartwood floor and the woven root rug
//   drawHeartLedge   her root balconies (terrain.js): 'alStem' grown up out of the floor, 'alBrace' on a root
//                    corbel out of the back wall, 'alHang' hung from the ceiling on twisted root ropes
// (Cute, not gross: knots long and narrow with the grain, never round and ringed; the rings are the trunk's,
// round her, never round a spot.)
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece, drawPiece } from '../bossart/kit.js';
import { phase } from '../phase.js';

const ID = 'hollow6';
const G = 380;
const W = 1500;
const ME = 860;
const OUT = '#4a2c1e';
const HONEY = ['#ffefc8', '#f6cc88', '#dea05c', '#b87a42', '#86532e', '#58351e', '#352014'];
const BARK = ['#b08a64', '#8a6446', '#684832', '#4a3224', '#30201a'];
const MOSS = ['#d6eea4', '#a2d074', '#6ea854', '#487c3c', '#30542a'];
const SAPC = '#7fe6d6';
const PAPER = [['#ffd2dc', '#f0a8b8'], ['#ffe6a8', '#f0c870'], ['#cdeed6', '#98d0aa'], ['#ddd4fa', '#b4a8e6']];
// where things are
const KNOT = { x: ME, y: 128, r: 33 };
const RING = { x: ME, y: 334 };
const BOWER = { x: ME, w: 236, h: 194 };
const STRINGS = [
  { a: [58, 104], b: [584, 98], sag: 40 },
  { a: [1136, 98], b: [1444, 104], sag: 34 },
];
const PER_STRING = 6;
// (lit again in this order: the two nearest her first, then out along each string, one side then the other)
const LIGHT_ORDER = [5, 6, 4, 7, 3, 8, 2, 9, 1, 10, 0, 11];
const NICHES = [
  [96, 172, 'acorn'], [150, 244, ''], [236, 196, 'scarf'], [272, 298, 'top'],
  [1336, 254, 'drum'], [1454, 190, 'light'], [1406, 132, ''],
];
const DOOR_W = 40;
const DOOR_E = 1450;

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

// ---------- Little painters ----------
// a lumpy band of moss along the top of something from x0 to x1 at y (one continuous band, lit on its bumps,
// shaded at its foot; never a row of pills), `strands` trailing over the front
function mossP(P, x0, x1, y, { lumps = 14, high = 1, strands = [] } = {}) {
  const top = [];
  const bot = [];
  for (let k = 0; k <= lumps; k++) {
    const x = x0 + ((x1 - x0) * k) / lumps;
    const bump = k === 0 || k === lumps ? 0.6 : (2.2 + 2.4 * Math.abs(Math.sin(k * 1.7 + x0))) * high;
    top.push([x, y - 1 - bump]);
    bot.unshift([x, y + 3.6 + Math.sin(k * 2.3 + x0) * 0.8]);
  }
  const moss = poly(cr([...top, ...bot], true, 4));
  P.add(moss, lin(0, y - 8, 0, y + 4, [[0, MOSS[1]], [0.5, MOSS[2]], [1, MOSS[3]]]), true, { lw: 0.9, lc: MOSS[4] });
  for (let k = 1; k < lumps; k += 2) P.detail(ell(top[k][0], top[k][1] + 2.2, 4.4, 1.7), rgba(MOSS[0], 0.45), { clip: moss });
  P.band(moss, bot.map(([x, yy]) => [x, yy - 1]), 1.8, rgba(MOSS[4], 0.45), { blur: 0.6 });
  for (const f of strands) P.stroke(cr([[x0 + (x1 - x0) * f, y + 2], [x0 + (x1 - x0) * f + 2, y + 9], [x0 + (x1 - x0) * f + 1, y + 15]], false, 3), MOSS[2], 1.3);
}
// a few soft rootlets hanging under a ledge from x0 to x1 (round tips, never sharp)
function rootletsP(P, x0, x1, y, seed) {
  const n = Math.max(2, Math.round((x1 - x0) / 26));
  for (let i = 0; i < n; i++) {
    const x = x0 + 10 + ((x1 - x0 - 20) * (i + hash(seed + i) * 0.6)) / n;
    const len = 7 + hash(seed * 3 + i) * 12;
    const line = cr([[x, y - 2], [x + 2 - hash(i) * 4, y + len * 0.5], [x + 1 - hash(i * 7) * 3, y + len]], false, 4);
    P.add(poly(ribbon(line, (u) => 2.4 * (1 - u * 0.55), { n: 8 })), lin(0, y, 0, y + len, [[0, BARK[2]], [1, BARK[1]]]), true, { lw: 0.8 });
  }
}

// ---------- Pieces ----------
// The heartwood's grain: long soft lines running up the trunk, a narrow knot or two going with them.
const TILE = { w: 300, h: 300 };
function grainPiece(v) {
  return piece(`ah:grain${v}`, [0, 0, TILE.w, TILE.h], (P) => {
    for (let i = 0; i < 14; i++) {
      const x = 6 + i * 22 + hash(v * 7 + i) * 10;
      const pts = [];
      for (let y = -10; y <= TILE.h + 10; y += 24) pts.push([x + Math.sin(y / 80 + i * 0.9 + v) * 5, y]);
      P.stroke(cr(pts, false, 4), rgba(hash(v + i * 3) < 0.55 ? '#5a3420' : '#ffe0a8', 0.1 + hash(i) * 0.08), 1 + hash(i * 3 + v) * 2);
    }
    const kx = 50 + hash(v * 13) * 200;
    const ky = 50 + hash(v * 5) * 200;
    P.add(poly(cr([[kx, ky - 18], [kx + 3, ky - 5], [kx + 2.6, ky + 8], [kx, ky + 18], [kx - 2.6, ky + 8], [kx - 3, ky - 5]], true, 4)), lin(kx - 3, 0, kx + 3, 0, [[0, rgba('#4a2a18', 0.35)], [1, rgba('#9a6a40', 0.3)]]), false);
    for (const sd of [-1, 1]) P.stroke(cr([[kx + sd * 2, ky - 34], [kx + sd * 8, ky - 5], [kx + sd * 8, ky + 6], [kx + sd * 2, ky + 34]], false, 4), rgba('#5a3420', 0.18), 1.4);
  }, { out: OUT, lw: 0 });
}
// The knothole's rim: rolled bark lips round it, a little moss on the lower lip, two soft cracks.
function knotRimPiece() {
  const { r } = KNOT;
  return piece('ah:knotrim', [-r - 26, -r - 24, r + 26, r + 26], (P) => {
    const outer = [];
    const inner = [];
    for (let i = 0; i < 40; i++) {
      const an = (i / 40) * TAU;
      const wob = 1 + 0.05 * Math.sin(an * 5 + 1) + 0.03 * Math.sin(an * 9);
      outer.push([Math.cos(an) * (r + 19) * wob, Math.sin(an) * (r + 17) * wob]);
      inner.push([Math.cos(an) * r, Math.sin(an) * r * 0.92]);
    }
    const ring = new Path2D();
    const add = (pts) => pts.forEach(([x, y], i) => (i ? ring.lineTo(x, y) : ring.moveTo(x, y)));
    add(outer);
    ring.closePath();
    add(inner.slice().reverse());
    ring.closePath();
    P.add(ring, rad(0, 0, r + 20, [[0.78, HONEY[3]], [0.9, HONEY[4]], [1, HONEY[5]]]), true, { lw: 2.2, rule: 'evenodd' });
    for (let k = 0; k < 3; k++) {
      const rr = r + 4 + k * 5.5;
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const an = (i / 40) * TAU;
        pts.push([Math.cos(an) * rr * (1 + 0.04 * Math.sin(an * 5 + k)), Math.sin(an) * rr * 0.93]);
      }
      P.stroke(pts, rgba(k === 1 ? HONEY[1] : HONEY[6], 0.35), 2 - k * 0.4, { clip: ring, rule: 'evenodd' });
    }
    P.stroke(inner.concat([inner[0]]), rgba(HONEY[0], 0.55), 1.4);
    for (const an of [0.9, 2.3]) {
      const c = Math.cos(an);
      const s = Math.sin(an);
      P.stroke(cr([[c * (r + 3), s * (r + 3)], [c * (r + 9) + s * 2, s * (r + 9) - c * 2], [c * (r + 15), s * (r + 15)]], false, 3), rgba(HONEY[6], 0.5), 1.1);
    }
    mossP(P, -r * 0.7, r * 0.7, r * 0.96 + 2, { lumps: 8, high: 0.8, strands: [0.3, 0.74] });
  }, { out: OUT, lw: 2 });
}
// A little one's bed: a round-topped niche cut into the heartwood, a moss bed in it, and what was left behind.
function nichePiece(what) {
  return piece(`ah:niche:${what}`, [-22, -40, 22, 14], (P) => {
    const shape = poly(cr([[-17, 11], [-18, -12], [-12, -28], [0, -33], [12, -28], [18, -12], [17, 11]], true, 4));
    // its lip, worn round
    P.add(poly(cr([[-21, 13], [-22, -13], [-15, -32], [0, -38], [15, -32], [22, -13], [21, 13]], true, 4)), lin(0, -38, 0, 13, [[0, HONEY[2]], [1, HONEY[4]]]), true, { lw: 1.6 });
    P.add(shape, lin(0, -33, 0, 11, [[0, HONEY[6]], [0.6, HONEY[5]], [1, HONEY[4]]]), true, { lw: 1.2 });
    P.band(shape, [[-16, -10], [-10, -26], [0, -31], [10, -26], [16, -10]], 4, rgba(HONEY[6], 0.5), { blur: 1.2 });
    // the moss bed, a dent where someone slept
    const bed = poly(cr([[-14, 9], [-14, 3], [-8, 0], [0, 2.6], [8, 0], [14, 3], [14, 9]], true, 4));
    P.add(bed, lin(0, 0, 0, 9, [[0, MOSS[1]], [1, MOSS[3]]]), true, { lw: 0.9, lc: MOSS[4] });
    P.detail(ell(-6, 3, 4.6, 1.4), rgba(MOSS[0], 0.6), { clip: bed });
    P.detail(ell(6, 3.4, 3.4, 1.2), rgba(MOSS[0], 0.45), { clip: bed });
    if (what === 'acorn') {
      P.add(ell(6, -1.4, 3.6, 4.4), lin(3, -6, 9, 3, [[0, '#e0a860'], [1, '#a86e34']]), true, { lw: 0.8, lc: '#6a4220' });
      P.add(poly(cr([[2, -3.4], [6, -7.6], [10, -3.4]], true, 3)), '#7a4e2a', true, { lw: 0.7, lc: '#4a2c16' });
      P.stroke([[6, -7.4], [7, -10]], '#5a3a1e', 0.9);
    } else if (what === 'scarf') {
      P.add(poly(ribbon(cr([[-10, 1], [-3, -2.6], [5, -1.4], [11, 1.6]], false, 4), () => 2.4, { n: 8 })), '#f28fa8', true, { lw: 0.7, lc: '#a8506a' });
      for (const x of [-6, 0, 6]) P.stroke([[x, -2.6], [x + 0.6, 1.2]], rgba('#ffffff', 0.55), 0.7);
      P.add(poly([[9, 1], [12, 1.6], [13, 6], [10, 5.6]]), '#f28fa8', true, { lw: 0.6, lc: '#a8506a' });
    } else if (what === 'drum') {
      P.add(poly(cr([[-6, 1], [-6, -6], [6, -6], [6, 1]], true, 2)), lin(0, -6, 0, 1, [[0, '#f08a6a'], [1, '#c45a42']]), true, { lw: 0.8, lc: '#7a3424' });
      P.add(ell(0, -6, 6, 1.8), '#fbe8c8', true, { lw: 0.7, lc: '#7a3424' });
      for (const x of [-4, 0, 4]) P.stroke([[x, -5], [x + 2, 0.4]], rgba('#fbe8c8', 0.8), 0.6);
      P.stroke([[7, -8], [12, -12]], '#8a5a34', 1);
      P.add(ell(12.4, -12.4, 1.4, 1.4), '#e0b880', true, { lw: 0.5 });
    } else if (what === 'top') {
      P.add(poly(cr([[-6, -3], [0, -9], [6, -3], [0, 3]], true, 3)), lin(-6, 0, 6, 0, [[0, '#8ec8f0'], [0.5, '#f6f0a0'], [1, '#f0a0b8']]), true, { lw: 0.8, lc: '#4a5a7a' });
      P.stroke([[0, -9], [0, -12]], '#6a4a30', 1.1);
    } else if (what === 'light') {
      // a little night-light left on: a tiny paper lantern on the bed's edge (its flame flickers live)
      P.add(poly(cr([[-4, 1], [-5, -6], [0, -9.5], [5, -6], [4, 1]], true, 3)), lin(0, -9, 0, 1, [[0, '#fff6d0'], [1, '#ffd890']]), true, { lw: 0.8, lc: '#a8743a' });
      P.add(poly([[-3, 1], [3, 1], [3, 3], [-3, 3]]), '#8a5a2a', true, { lw: 0.6 });
      P.add(poly([[-2, -9], [2, -9], [2, -11], [-2, -11]]), '#8a5a2a', true, { lw: 0.6 });
    }
  }, { out: OUT, lw: 1.4 });
}
// A paper festival lantern: ribbed, wooden caps, a tassel; lit or dark.
function lanternPiece(c, lit) {
  const [hi, lo] = PAPER[c];
  return piece(`ah:lantern${c}${lit ? 'L' : ''}`, [-12, -4, 12, 34], (P) => {
    const body = poly(cr([[-9.5, 6], [-11, 14], [-9.5, 22], [-4, 25.5], [4, 25.5], [9.5, 22], [11, 14], [9.5, 6], [4, 2.6], [-4, 2.6]], true, 4));
    P.add(body, lit ? rad(0, 14, 13, [[0, '#fffbe8'], [0.55, hi], [1, lo]]) : lin(-10, 0, 10, 0, [[0, lo], [0.45, hi], [1, lo]]), true, { lw: 1, lc: lit ? '#b0744a' : '#7a5040' });
    if (!lit) P.detail(body, rgba('#3a2430', 0.32), {});
    for (const x of [-6, -2, 2, 6]) P.stroke(cr([[x * 0.8, 3], [x * 1.05, 14], [x * 0.8, 25]], false, 3), rgba(lit ? '#c08050' : '#5a3a3a', lit ? 0.4 : 0.5), 0.8, { clip: body });
    for (const y of [3, 25]) P.add(poly(cr([[-5, y - 1.6], [5, y - 1.6], [5, y + 1.6], [-5, y + 1.6]], true, 2)), lin(0, y - 2, 0, y + 2, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 0.8 });
    P.stroke([[0, 27], [0, 31]], lit ? '#f0a060' : '#8a5a50', 1.2);
    P.add(poly(cr([[-1.6, 30], [1.6, 30], [2, 35], [-2, 35]], true, 2)), lit ? '#f6b070' : '#9a6a5a', true, { lw: 0.6 });
  }, { out: OUT, lw: 1 });
}
// Her cradle-hood: an arch of woven roots behind where she stands, a quilt of big soft leaves over its crown, a
// few leaf tassels; the shade inside it.
function bowerPiece() {
  const { w, h } = BOWER;
  const hw = w / 2;
  return piece('ah:bower', [-hw - 22, -h - 30, hw + 22, 8], (P) => {
    const arch = (k) => cr([[-hw * k, 2], [-hw * k * 1.04, -h * 0.55], [-hw * k * 0.72, -h * 0.9 * k], [0, -h * (0.86 + 0.14 * k)], [hw * k * 0.72, -h * 0.9 * k], [hw * k * 1.04, -h * 0.55], [hw * k, 2]], false, 8);
    // the shade inside it
    const inside = poly([...arch(0.9)]);
    P.detail(inside, lin(0, -h, 0, 0, [[0, rgba(HONEY[6], 0.55)], [0.7, rgba(HONEY[5], 0.28)], [1, rgba(HONEY[5], 0.05)]]), {});
    // the weave: roots crossing over and under, in a diamond lattice, clipped to the hood
    const hood = poly([...arch(1.02)]);
    for (let i = -10; i <= 10; i++) {
      for (const d of [-1, 1]) {
        const x0 = i * 26;
        P.stroke(cr([[x0, -h - 12], [x0 + d * 50, -h * 0.5], [x0 + d * 100, 6]], false, 4), rgba(BARK[3], 0.55), 3, { clip: hood });
        P.stroke(cr([[x0, -h - 12], [x0 + d * 50, -h * 0.5], [x0 + d * 100, 6]], false, 4), rgba(HONEY[1], 0.22), 1, { clip: hood });
      }
    }
    // the rim: a thick root bent into the arch, bark-lit
    const rimLine = arch(1);
    P.add(poly(ribbon(rimLine, (u) => 8 + 3 * Math.sin(Math.PI * u), { n: 24 })), lin(-hw, 0, hw, 0, [[0, BARK[2]], [0.45, BARK[0]], [1, BARK[3]]]), true, { lw: 1.8 });
    P.stroke(rimLine.map(([x, y]) => [x * 0.98, y + 1]), rgba(HONEY[0], 0.4), 1.2);
    // the quilt of leaves over its crown
    for (let i = 0; i < 13; i++) {
      const u = 0.12 + (i / 12) * 0.76;
      const an = Math.PI * (1 + u);
      const lx = Math.cos(an) * hw * 0.98;
      const ly = -h * 0.55 + Math.sin(an) * h * 0.48 - (1 - Math.abs(0.5 - u) * 2) * 4;
      const rot = an + Math.PI / 2 + (hash(i) - 0.5) * 0.5;
      const len = 20 + hash(i * 3) * 8;
      const c = Math.cos(rot);
      const s = Math.sin(rot);
      const T = ([px, py]) => [lx + px * c - py * s, ly + px * s + py * c];
      const leaf = poly(cr([[-len * 0.5, 0], [-len * 0.15, -len * 0.3], [len * 0.35, -len * 0.24], [len * 0.55, 0], [len * 0.3, len * 0.22], [-len * 0.2, len * 0.24]].map(T), true, 4));
      const col = [MOSS[1], MOSS[2], '#8ec070'][i % 3];
      P.add(leaf, col, true, { lw: 1, lc: MOSS[4] });
      P.stroke([T([-len * 0.42, 0]), T([len * 0.45, 0])], rgba(MOSS[0], 0.6), 0.8, { clip: leaf });
    }
    // leaf tassels hanging from each side
    for (const sd of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const x = sd * (hw * 0.86 - k * 14);
        const y0 = -h * (0.6 - k * 0.08);
        P.stroke(cr([[x, y0], [x + sd * 2, y0 + 16], [x, y0 + 30 + k * 6]], false, 3), BARK[2], 1.2);
        const ly = y0 + 34 + k * 6;
        P.add(poly(cr([[x, ly - 6], [x + 4, ly], [x, ly + 7], [x - 4, ly]], true, 3)), MOSS[2], true, { lw: 0.8, lc: MOSS[4] });
      }
    }
  }, { out: OUT, lw: 2 });
}
// A singing seat: a little stump worn smooth on top by years of little ones sitting, a ring of moss round its
// foot, a music note carved on its front.
function seatPiece() {
  return piece('ah:seat', [-20, -24, 20, 4], (P) => {
    const side = poly(cr([[-15, 1], [-14, -14], [14, -14], [15, 1]], true, 3));
    P.add(side, lin(-15, 0, 15, 0, [[0, BARK[2]], [0.4, BARK[0]], [1, BARK[3]]]), true, { lw: 1.4 });
    for (const x of [-9, -3, 4, 10]) P.stroke(cr([[x, -13], [x + 0.6, -6], [x, 0]], false, 3), rgba(BARK[4], 0.35), 0.8, { clip: side });
    const top = ell(0, -14, 14, 4.4);
    P.add(top, rad(0, -14, 14, [[0, HONEY[0]], [0.5, HONEY[1]], [1, HONEY[2]]]), true, { lw: 1.2 });
    for (const r of [4, 8, 11.5]) P.add(ell(0, -14, r, r * 0.31), 'rgba(0,0,0,0)', false, { stroke: rgba(HONEY[4], 0.5), slw: 0.7 });
    // the carved note
    P.add(ell(-1.4, -4.4, 2.4, 1.8, -0.3), rgba(HONEY[0], 0.9), true, { lw: 0.6, lc: BARK[4] });
    P.stroke([[0.8, -5], [0.8, -11.4], [4, -9.6]], rgba(HONEY[0], 0.9), 1);
    // moss round its foot
    mossP(P, -17, 17, 1, { lumps: 7, high: 0.7, strands: [] });
  }, { out: OUT, lw: 1.4 });
}
// The woven root rug under her: rings of plaited root, a moss trim.
function rugPiece() {
  return piece('ah:rug', [-212, -18, 212, 20], (P) => {
    P.add(ell(0, 2, 206, 15), rad(0, 2, 206, [[0, '#a8743e'], [0.7, '#8a5a30'], [1, '#6e4424']]), true, { lw: 1.6 });
    for (let k = 0; k < 6; k++) {
      const rx = 196 - k * 30;
      const ry = 13.4 - k * 2;
      const pts = [];
      for (let i = 0; i <= 64; i++) pts.push([Math.cos((i / 64) * TAU) * rx, 2 + Math.sin((i / 64) * TAU) * ry]);
      P.stroke(pts, rgba(k % 2 ? '#d8a868' : '#5a3820', 0.6), k % 2 ? 1.4 : 2.2);
      // the plait: little crossing ticks round each ring
      for (let i = 0; i < 40; i++) {
        const an = (i / 40) * TAU;
        const px = Math.cos(an) * rx;
        const py = 2 + Math.sin(an) * ry;
        P.stroke([[px - 2.4, py - 0.6], [px + 2.4, py + 0.6]], rgba('#f0c890', 0.25), 0.8);
      }
    }
    P.stroke(Array.from({ length: 65 }, (_, i) => [Math.cos((i / 64) * TAU) * 204, 2 + Math.sin((i / 64) * TAU) * 14.6]), rgba(MOSS[2], 0.8), 2);
  }, { out: OUT, lw: 1.6 });
}
// The floor: the trunk's heartwood cut flat, its rings showing as long soft bands, the top edge worn and lit.
const FLOOR_W = 300;
function floorPiece(v) {
  return piece(`ah:floor${v}`, [0, -6, FLOOR_W, 92], (P) => {
    P.add(poly([[0, 0], [FLOOR_W, 0], [FLOOR_W, 92], [0, 92]]), lin(0, 0, 0, 92, [[0, '#c8935a'], [0.25, '#a8743e'], [0.7, '#7a4e2c'], [1, '#4e3020']]), false);
    for (let r = 0; r < 7; r++) {
      const y = 6 + r * 11 + hash(v + r) * 3;
      const pts = [];
      for (let x = 0; x <= FLOOR_W; x += 30) pts.push([x, y + Math.sin(x / 90 + r * 1.3 + v) * 2.4]);
      P.stroke(cr(pts, false, 4), rgba(r % 2 ? '#e8b878' : '#5a3420', 0.28 - r * 0.02), r % 2 ? 1 : 1.6);
    }
    for (let i = 0; i < 5; i++) {
      const kx = hash(v * 9 + i) * FLOOR_W;
      const ky = 18 + hash(v * 5 + i) * 50;
      P.stroke(cr([[kx - 10, ky], [kx, ky - 1.2], [kx + 10, ky]], false, 3), rgba('#5a3420', 0.3), 1.2);
    }
    P.add(poly([[0, -3], [FLOOR_W, -3], [FLOOR_W, 4], [0, 4]]), lin(0, -3, 0, 4, [[0, '#f0c888'], [1, '#a8743e']]), false);
    P.stroke([[0, -2], [FLOOR_W, -2]], rgba('#fff0d0', 0.5), 1);
  }, { out: OUT, lw: 0 });
}
// A doorway out of her heart: a round-topped opening cut through the heartwood, a root bent round it; the way
// in glows warm (the Root Gate's sap light beyond), the way out is dark (the Hollow's thorns seal it).
function doorPiece(warm) {
  return piece(`ah:door${warm ? 'W' : 'E'}`, [-56, -112, 56, 6], (P) => {
    const open = poly(cr([[-34, 2], [-35, -60], [-24, -88], [0, -98], [24, -88], [35, -60], [34, 2]], true, 6));
    P.add(open, warm ? lin(0, -98, 0, 2, [[0, '#ffd890'], [0.6, '#f0a858'], [1, '#c87838']]) : lin(0, -98, 0, 2, [[0, '#3a2418'], [1, '#5a3a24']]), false);
    if (warm) P.glow(open, 0, -30, 50, '#fff0c0', 0.6);
    const rimLine = cr([[-38, 4], [-40, -62], [-27, -92], [0, -103], [27, -92], [40, -62], [38, 4]], false, 8);
    P.add(poly(ribbon(rimLine, (u) => 7 + 2.4 * Math.sin(Math.PI * u), { n: 24 })), lin(-40, 0, 40, 0, [[0, BARK[2]], [0.45, BARK[0]], [1, BARK[3]]]), true, { lw: 1.8 });
    P.stroke(rimLine.map(([x, y]) => [x * 0.97, y + 1]), rgba(HONEY[0], 0.4), 1.2);
    mossP(P, -30, 2, -96, { lumps: 6, high: 0.7, strands: [0.4] });
    for (const sd of [-1, 1]) P.add(poly(cr([[sd * 40, 4], [sd * 48, -6], [sd * 54, 2], [sd * 50, 6]], true, 3)), BARK[2], true, { lw: 1.2 });
  }, { out: OUT, lw: 1.8 });
}

// ---------- Her root balconies ----------
// The ledge itself: a thick living root grown flat, honey-lit on top, bark on its sides, a lumpy moss band
// over it, rootlets under it. (Its top is the walking line, y 0.)
function slabP(P, w, seed) {
  const top = poly(cr([[-4, 2], [w * 0.2, -1], [w * 0.5, -1.6], [w * 0.8, -1], [w + 4, 2], [w + 6, 9], [w, 15], [w * 0.5, 17], [0, 15], [-6, 9]], true, 5));
  P.add(top, lin(0, -2, 0, 17, [[0, HONEY[1]], [0.25, BARK[0]], [0.65, BARK[1]], [1, BARK[3]]]), true, { lw: 1.8 });
  for (let k = 0; k < 3; k++) P.stroke(cr([[2, 5 + k * 3.6], [w * 0.5, 4.4 + k * 3.6 + Math.sin(seed + k)], [w - 2, 5 + k * 3.6]], false, 4), rgba(k % 2 ? HONEY[0] : BARK[4], 0.22), 1, { clip: top });
  for (const sd of [-1, 1]) {
    const ex = sd < 0 ? -2 : w + 2;
    P.add(ell(ex, 8, 4.4, 7), rad(ex, 8, 7, [[0, HONEY[1]], [0.6, HONEY[3]], [1, BARK[2]]]), true, { lw: 1.2 });
    for (const r of [2.4, 4.6]) P.stroke(Array.from({ length: 17 }, (_, i) => [ex + Math.cos((i / 16) * TAU) * r * 0.6, 8 + Math.sin((i / 16) * TAU) * r]), rgba(BARK[3], 0.5), 0.7);
  }
  mossP(P, 4, w - 4, -1, { lumps: Math.max(6, Math.round(w / 11)), high: 1, strands: [0.18, 0.62, 0.86] });
  rootletsP(P, 4, w - 4, 15, seed);
}
// grown up out of the floor: a root rising 80 from the floor, splaying under the ledge
function stemPiece(w) {
  return piece(`ah:stem${w}`, [-14, -16, w + 14, 84], (P) => {
    const cx = w / 2;
    const stem = poly(cr([[cx - 30, 82], [cx - 18, 60], [cx - 13, 34], [cx - w * 0.36, 12], [cx + w * 0.36, 12], [cx + 13, 34], [cx + 18, 60], [cx + 30, 82]], true, 6));
    P.add(stem, lin(cx - 30, 0, cx + 30, 0, [[0, BARK[3]], [0.35, BARK[1]], [0.6, BARK[0]], [1, BARK[3]]]), true, { lw: 1.8 });
    for (let k = -2; k <= 2; k++) P.stroke(cr([[cx + k * 6 + k * 3, 80], [cx + k * 4, 50], [cx + k * 7, 26], [cx + k * w * 0.07, 14]], false, 4), rgba(k % 2 ? HONEY[0] : BARK[4], 0.25), 1.1, { clip: stem });
    // its feet spreading into the floor
    // (round-toed and sunk a little in the floor: they lay on it as long thin points)
    for (const sd of [-1, 1]) P.add(poly(cr([[cx + sd * 20, 68], [cx + sd * 36, 72], [cx + sd * 47, 76], [cx + sd * 52, 81], [cx + sd * 48, 86], [cx + sd * 26, 86]], true, 3)), BARK[2], true, { lw: 1.2 });
    slabP(P, w, w * 0.37);
  }, { out: OUT, lw: 1.8 });
}
// grown out of the back wall: a great burl of bark on the wall behind the ledge, the ledge coming out of it (two
// legs hanging under it read as tentacles), its growth rolled round it, a soft shade on the wall below it
function bracePiece(w) {
  return piece(`ah:brace2:${w}`, [-14, -16, w + 14, 64], (P) => {
    const cx = w / 2;
    const bw = w * 0.36;
    P.detail(ell(cx, 46, bw * 1.15, 13), rad(cx, 46, bw * 1.15, [[0, rgba(HONEY[6], 0.32)], [1, rgba(HONEY[6], 0)]]), {});
    const burl = poly(cr([[cx - bw * 1.1, 10], [cx - bw * 0.96, 30], [cx - bw * 0.5, 47], [cx, 52], [cx + bw * 0.5, 47], [cx + bw * 0.96, 30], [cx + bw * 1.1, 10]], true, 6));
    P.add(burl, rad(cx - bw * 0.2, 18, bw * 1.3, [[0, BARK[0]], [0.55, BARK[1]], [1, BARK[3]]]), true, { lw: 1.6 });
    for (let k = 0; k < 4; k++) {
      const s = 0.86 - k * 0.2;
      P.stroke(cr([[cx - bw * s, 12], [cx - bw * s * 0.86, 14 + 22 * s], [cx, 16 + 30 * s], [cx + bw * s * 0.86, 14 + 22 * s], [cx + bw * s, 12]], false, 5), rgba(k % 2 ? HONEY[0] : BARK[4], k % 2 ? 0.24 : 0.32), 1.2, { clip: burl });
    }
    P.band(burl, [[cx - bw * 0.9, 34], [cx, 47], [cx + bw * 0.9, 34]], 5, rgba(BARK[4], 0.35), { blur: 1 });
    P.add(poly(cr([[cx + bw * 0.5, 40], [cx + bw * 0.78, 48], [cx + bw * 0.62, 54], [cx + bw * 0.4, 48]], true, 3)), MOSS[3], true, { lw: 0.8, lc: MOSS[4] });
    slabP(P, w, w * 0.51);
  }, { out: OUT, lw: 1.8 });
}
// hung from the ceiling: the ledge on two twisted root ropes, `len` up to the roof
function hangPiece(w, len) {
  return piece(`ah:hang${w}:${len}`, [-14, -len - 6, w + 14, 44], (P) => {
    for (const f of [0.16, 0.84]) {
      const x = w * f;
      for (const k of [0, 1]) {
        const pts = [];
        for (let y = -len; y <= 6; y += 6) pts.push([x + Math.sin((y / 18) + k * Math.PI) * 2.6, y]);
        P.add(poly(ribbon(cr(pts, false, 3), () => 2.2, { n: 4, caps: false })), k ? BARK[2] : BARK[1], true, { lw: 1 });
      }
      // bound round the ledge's end
      P.add(poly(cr([[x - 6, -2], [x + 6, -2], [x + 6, 4], [x - 6, 4]], true, 2)), BARK[3], true, { lw: 1 });
      P.add(ell(x + 3, -len * 0.4, 5, 2.4, -0.4), MOSS[2], true, { lw: 0.7, lc: MOSS[4] });
    }
    slabP(P, w, w * 0.73);
  }, { out: OUT, lw: 1.6 });
}
export function drawHeartLedge(ctx, x, y, w, style, p) {
  ctx.save();
  ctx.translate(x, y);
  const W2 = Math.round(w);
  if (style === 'alStem') both(ctx, stemPiece(W2));
  else if (style === 'alBrace') both(ctx, bracePiece(W2));
  else both(ctx, hangPiece(W2, Math.round(Math.max(40, (p?.y ?? 200) + 10))));
  ctx.restore();
}

// ---------- The heartwood itself ----------
export function drawHeartBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  const calm = map.alCalm ? 1 : 0;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // honey at her, deepening toward the walls
  const g = ctx.createRadialGradient(RING.x, RING.y - 60, 30, RING.x, RING.y - 60, 1000);
  g.addColorStop(0, '#f2c07a');
  g.addColorStop(0.3, '#c88a4a');
  g.addColorStop(0.62, '#7e4e2c');
  g.addColorStop(1, '#3a2216');
  ctx.fillStyle = g;
  ctx.fillRect(cam.x, cam.y, width, height);
  // the grain
  const x0 = Math.floor(cam.x / TILE.w) * TILE.w;
  for (let y = 0; y < G; y += TILE.h) for (let x = x0; x < cam.x + width; x += TILE.w) at(ctx, x, y, grainPiece(((x / TILE.w) * 3 + y / TILE.h) % 4));
  // the growth rings round her, a lit one and a shaded one in turn, fading out toward the walls
  ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const rx = 96 + i * 42 + (i % 3) * 6;
    const lit = i % 3 === 1;
    ctx.strokeStyle = lit ? `rgba(255,228,170,${Math.max(0.05, 0.26 - i * 0.009)})` : `rgba(70,38,20,${Math.max(0.08, 0.3 - i * 0.008)})`;
    ctx.lineWidth = lit ? 1.6 : 2.6 + (i % 2);
    ctx.beginPath();
    ctx.ellipse(RING.x, RING.y, rx, rx * 0.66, 0, Math.PI * 0.98, Math.PI * 2.02);
    ctx.stroke();
  }
  // sap glowing along a few rings: her heart, breathing slowly (calmer once she sleeps)
  const breath = 0.6 + 0.4 * Math.sin(phase(null, 'alderheart:breath', time, calm ? 0.6 : 1.1));
  for (const [rx, a0, a1] of [[264, 1.06, 1.3], [264, 1.7, 1.93], [390, 1.12, 1.4], [390, 1.6, 1.86], [558, 1.17, 1.33], [558, 1.68, 1.82], [726, 1.1, 1.24], [726, 1.76, 1.9]]) {
    ctx.beginPath();
    ctx.ellipse(RING.x, RING.y, rx, rx * 0.66, 0, Math.PI * a0, Math.PI * a1);
    ctx.strokeStyle = rgba(SAPC, 0.16 * breath);
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = rgba('#d8fff4', 0.5 * breath);
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // her lullaby carved round a ring, a line a day: little cut strokes, a gap between each line
  const CR = 474;
  for (let i = 0; i < 168; i++) {
    if (i % 12 === 11) continue;
    const an = Math.PI * 1.04 + (i / 168) * Math.PI * 0.92;
    const px = RING.x + Math.cos(an) * CR;
    const py = RING.y + Math.sin(an) * CR * 0.66;
    if (px < cam.x - 10 || px > cam.x + width + 10 || py > G - 10) continue;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(an + Math.PI / 2);
    ctx.strokeStyle = 'rgba(78,42,22,0.55)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-2.6, 0);
    ctx.quadraticCurveTo(0, -3 - (i % 3) * 1.2, 2.6, i % 4 === 0 ? -1.6 : 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,226,170,0.3)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-2.2, 1);
    ctx.quadraticCurveTo(0, -1.8 - (i % 3) * 1.2, 2.2, i % 4 === 0 ? -0.6 : 1);
    ctx.stroke();
    ctx.restore();
  }
  // the knothole: the night sky through it, its stars, the moon
  const { x: kx, y: ky, r: kr } = KNOT;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(kx, ky, kr, kr * 0.92, 0, 0, TAU);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, ky - kr, 0, ky + kr);
  sky.addColorStop(0, '#141c4a');
  sky.addColorStop(1, '#3a4c8e');
  ctx.fillStyle = sky;
  ctx.fillRect(kx - kr, ky - kr, kr * 2, kr * 2);
  for (let i = 0; i < 16; i++) {
    const sx = kx - kr + hash(i * 3.3) * kr * 2;
    const sy = ky - kr + hash(i * 7.1) * kr * 1.6;
    const a = (0.55 + 0.45 * Math.sin(time * (1 + hash(i) * 2) + i)) * (0.5 + hash(i * 2) * 0.5);
    ctx.fillStyle = `rgba(255,252,236,${a})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 0.7 + hash(i) * 0.9, 0, TAU);
    ctx.fill();
  }
  const mx = kx + kr * 0.32;
  const my = ky - kr * 0.22;
  glow(ctx, mx, my, 60, '#eef0ff', 0.4);
  ctx.fillStyle = '#fbf8ec';
  ctx.beginPath();
  ctx.arc(mx, my, kr * 0.36, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(206,204,232,0.55)';
  for (const [dx, dy, r] of [[-3, -2, 2.6], [3.4, 2.6, 1.8], [1, -5, 1.4]]) {
    ctx.beginPath();
    ctx.arc(mx + dx, my + dy, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  at(ctx, kx, ky, knotRimPiece());
  // the trunk closing over above: its roof, roots arching under it
  ctx.fillStyle = '#2a170e';
  ctx.beginPath();
  ctx.moveTo(-20, -200);
  ctx.lineTo(W + 20, -200);
  ctx.lineTo(W + 20, 44);
  for (let i = 30; i >= 0; i--) {
    const rx = (i / 30) * (W + 40) - 20;
    const dip = Math.abs(rx - kx) < kr + 30 ? -14 : 0;
    ctx.lineTo(rx, 40 + dip + Math.sin(i * 1.9) * 9 + Math.sin(i * 0.7) * 6);
  }
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 9; i++) {
    const a = -40 + i * 190;
    const b = a + 220 + hash(i) * 80;
    if (Math.abs((a + b) / 2 - kx) < kr + 60) continue;
    ctx.strokeStyle = i % 2 ? '#3e2416' : '#4e2e1a';
    ctx.lineWidth = 12 + hash(i * 3) * 8;
    ctx.beginPath();
    ctx.moveTo(a, 30);
    ctx.bezierCurveTo(a + 40, 78 + hash(i * 5) * 20, b - 40, 78 + hash(i * 7) * 20, b, 30);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(232,180,110,0.28)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  // the side walls, curving in
  for (const [x, sd] of [[0, 1], [W, -1]]) {
    const wg = ctx.createLinearGradient(x, 0, x + sd * 150, 0);
    wg.addColorStop(0, 'rgba(34,18,10,0.9)');
    wg.addColorStop(1, 'rgba(34,18,10,0)');
    ctx.fillStyle = wg;
    ctx.fillRect(Math.min(x, x + sd * 150), -200, 150, G + 300);
  }
  ctx.restore();
}

// ---------- Behind the walkers ----------
export function drawHeartGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  const calm = map.alCalm ? 1 : 0;
  const lit = map.alGlow ?? [];
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const near = (x, r = 200) => x + r > cam.x && x - r < cam.x + width;
  // the doorways
  if (near(DOOR_W, 80)) {
    glow(ctx, DOOR_W, G - 40, 90, '#ffc878', 0.3);
    at(ctx, DOOR_W, G, doorPiece(true));
  }
  if (near(DOOR_E, 80)) at(ctx, DOOR_E, G, doorPiece(false));
  // the little ones' beds
  for (const [x, y, what] of NICHES) {
    if (!near(x, 30)) continue;
    at(ctx, x, y, nichePiece(what));
    if (what === 'light') {
      const fl = 0.85 + 0.1 * Math.sin(time * 9) + 0.05 * Math.sin(time * 23);
      glow(ctx, x, y - 4, 26, '#ffd890', 0.5 * fl);
      ctx.fillStyle = `rgba(255,246,200,${0.9 * fl})`;
      ctx.beginPath();
      ctx.ellipse(x + Math.sin(time * 7) * 0.4, y - 4, 1.4 * fl, 2.4 * fl, 0, 0, TAU);
      ctx.fill();
    }
  }
  // her cradle-hood, behind where she stands
  if (near(BOWER.x, 160)) at(ctx, BOWER.x, G, bowerPiece());
  // the festival lanterns: two strings over the room, swaying a little; each lit one glows (a lantern lit again
  // for each line of her lullaby sung back to her, every one once she sleeps)
  let n = 0;
  for (const s of STRINGS) {
    const [ax, ay] = s.a;
    const [bx, by] = s.b;
    const pos = (u) => [ax + (bx - ax) * u, ay + (by - ay) * u + s.sag * 4 * u * (1 - u)];
    ctx.strokeStyle = '#4a2c1c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let k = 0; k <= 24; k++) {
      const [x, y] = pos(k / 24);
      if (k) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
    for (let i = 0; i < PER_STRING; i++) {
      const idx = n++;
      const [x, y] = pos((i + 0.5) / PER_STRING);
      if (!near(x, 40)) continue;
      const order = LIGHT_ORDER.indexOf(idx);
      const k = Math.max(calm, lit[order] ?? (order < 2 ? 1 : 0));
      const sw = Math.sin(time * 0.8 + idx * 1.3) * 0.05;
      if (k > 0.02) glow(ctx, x, y + 18, 54, '#ffd690', 0.42 * k * (0.92 + 0.08 * Math.sin(time * 5 + idx)));
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sw);
      both(ctx, lanternPiece(idx % 4, false));
      if (k > 0.02) {
        ctx.globalAlpha *= Math.min(1, k);
        both(ctx, lanternPiece(idx % 4, true));
      }
      ctx.restore();
    }
  }
  // the moonbeam through the knothole onto her, motes turning in it (softer once she sleeps)
  const beamA = calm ? 0.1 : 0.16;
  for (const [k, f] of [[1, 0.45], [0.62, 0.8], [0.32, 1]]) {
    const sg = ctx.createLinearGradient(0, KNOT.y + 20, 0, G);
    sg.addColorStop(0, rgba('#e6eeff', beamA * f));
    sg.addColorStop(0.85, rgba('#e6eeff', beamA * f * 0.35));
    sg.addColorStop(1, rgba('#e6eeff', 0));
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(KNOT.x - 30 * k - 4, KNOT.y + 20);
    ctx.lineTo(KNOT.x + 30 * k + 4, KNOT.y + 20);
    ctx.lineTo(KNOT.x + 130 * k + 10, G);
    ctx.lineTo(KNOT.x - 130 * k - 10, G);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 16; i++) {
    const v = (time * 0.035 + hash(i * 3.1)) % 1;
    const y = KNOT.y + 30 + v * (G - KNOT.y - 40);
    const half = 26 + (y - KNOT.y) * 0.4;
    const x = KNOT.x + (hash(i * 7.3) - 0.5) * half * 1.6 + Math.sin(time * 0.5 + i) * 5;
    ctx.fillStyle = rgba('#fffbe8', 0.6 * Math.sin(Math.PI * v));
    ctx.beginPath();
    ctx.arc(x, y, 0.9 + hash(i) * 0.8, 0, TAU);
    ctx.fill();
  }
  // the floor, and the woven rug under her, a pool of moonlight on it
  const fx = Math.max(0, Math.floor(cam.x / FLOOR_W) * FLOOR_W);
  for (let x = fx; x < Math.min(W, cam.x + width + 10); x += FLOOR_W) at(ctx, x, G, floorPiece((x / FLOOR_W) % 3));
  if (near(ME, 230)) {
    at(ctx, ME, G + 4, rugPiece());
    ctx.save();
    ctx.translate(ME, G + 4);
    ctx.scale(1, 0.12);
    glow(ctx, 0, 0, 170, '#eef2ff', beamA * 1.6);
    ctx.restore();
  }
  // the four singing seats, each with its own soft glow (her note stones light on them)
  for (const [x, y] of map.alSeats ?? []) {
    if (!near(x, 30)) continue;
    glow(ctx, x, y - 12, 30, '#d8ffe8', 0.16 + 0.06 * Math.sin(time * 1.4 + x));
    at(ctx, x, y, seatPiece());
  }
  // once she sleeps: warm light all round the room
  if (calm) {
    const wg = ctx.createLinearGradient(0, 60, 0, G + 40);
    wg.addColorStop(0, 'rgba(255,214,150,0.08)');
    wg.addColorStop(1, 'rgba(255,214,150,0.03)');
    ctx.fillStyle = wg;
    ctx.fillRect(cam.x, 0, width, G + 60);
  }
  ctx.restore();
}
