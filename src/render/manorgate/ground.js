// Manor Hill's ground (2026-11-28, the manor's rework; render/manorgate/index.js draws it): the hill in
// three tiers, everything you walk on painted once with the bosses' fine painting kit in world units.
// The Lane's soft earth and grass lip, cut by the stream's little ravine under the old humped stone
// bridge; the first stone stair up to the Carriage Court; the court's retaining wall of pale dressed
// stone with its pilasters, the heart crest plaque, ivy and climbing roses; the grand stair; the Gate
// Terrace's taller wall. Each piece's top edge lies exactly on the map's terrain (data/maps.js
// manor_gate), so feet land on the painted stone.
import { TAU, lerp, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, star4 } from '../bossart/kit.js';

// The map's ground line (keep with data/maps.js manor_gate's terrain).
export const LANE = 1000;
export const COURT = 830;
export const TERR = 640;
// (the view can sit a status bar's height below the map, so the stone runs on down past its foot)
export const BOTTOM = 1134;
export const S1 = [620, 820];
export const S2 = [1220, 1440];
export const BRIDGE = [240, 500];
export const WIDTH = 1960;
export const GROUND = [[0, 1000], [240, 1000], [290, 994], [370, 990], [450, 994], [500, 1000], [620, 1000], [820, 830], [1220, 830], [1440, 640], [1960, 640]];
export function groundY(x) {
  for (let i = 1; i < GROUND.length; i++) {
    if (x <= GROUND[i][0]) {
      const [a, b] = GROUND[i - 1];
      const [c, d] = GROUND[i];
      return b + ((d - b) * (x - a)) / (c - a);
    }
  }
  return TERR;
}

export const STONE = { hi: '#fbf7ff', lt: '#e6dcf6', base: '#cdbfe8', sh: '#a796cc', deep: '#7c6aa6', mortar: '#efe8fa', dark: '#5e4e86' };
// (the stone's faces, turned away from the moon: a deeper lilac than the lit tops you walk on)
export const FACE = { hi: '#ddd2f0', lt: '#bcaedc', base: '#a294cc', sh: '#8274b0', deep: '#5c4e88', mortar: '#cfc4ea', dark: '#463a70' };
export const IVY = ['#c4ecb4', '#8fd09a', '#62ac7c', '#3f8062', '#2a5a4a'];
export const ROSE = ['#fff0f6', '#ffc4da', '#ff96bc', '#e2689a', '#b04a7a'];
export const EARTH = ['#7a62a2', '#62508c', '#4c3e74', '#382c5c', '#2a2048'];
export const GRASS = ['#d6f6c8', '#a6e2a6', '#78c48c', '#539e74', '#3a7a60'];
export const GOLD = ['#fff6d2', '#f6da8e', '#dcae52', '#a8782e', '#6e4a1c'];
export const OUT = '#4a3a6a';

// A small seeded random, so every piece paints the same every time.
function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const lineAlong = (x0, x1, n = 24, dy = 0) => Array.from({ length: n + 1 }, (_, i) => {
  const x = lerp(x0, x1, i / n);
  return [x, groundY(x) + dy];
});

// ---------- Shared bits ----------
// Dressed stone blocks over a face (`clip`), courses `ch` tall, each block its own tone, lit from the
// moon up to the right: a pale top edge, a soft shade under, a little wear on the corners.
export function blocks(P, clip, x0, x1, y0, y1, seed, { ch = 26, bw = 58, tone = 0, pal = FACE } = {}) {
  const STONE = pal;
  const r = rng(seed);
  // the mortar between: the gaps, a shade deeper than the blocks
  P.detail(clip, lin(0, y0, 0, y1, [[0, mixHex(STONE.sh, STONE.deep, 0.3 + tone)], [1, mixHex(STONE.deep, STONE.dark, 0.6)]]));
  for (let y = y0, row = 0; y < y1; y += ch, row++) {
    for (let x = x0 - (row % 2) * bw * 0.5; x < x1; x += bw) {
      const w = bw * (0.8 + r() * 0.35);
      const t = (r() - 0.5) * 0.14;
      const bx = x + 1.2;
      const by = y + 1.2;
      const bwid = Math.min(w, bw) - 2.4;
      const bh = ch - 2.4;
      const shape = poly(cr([[bx + 3, by], [bx + bwid - 3, by + 0.4], [bx + bwid, by + 3], [bx + bwid - 0.4, by + bh - 3], [bx + bwid - 3, by + bh], [bx + 3, by + bh - 0.3], [bx, by + bh - 3], [bx + 0.3, by + 3]], true, 3));
      const c = t > 0 ? mixHex(STONE.base, STONE.lt, t * 4) : mixHex(STONE.base, STONE.sh, -t * 4);
      const depth = Math.min(1, (y - y0) / 260);
      const cc = mixHex(c, STONE.deep, Math.min(1, depth * 0.45 + Math.max(0, tone)));
      P.detail(shape, lin(0, by, 0, by + bh, [[0, mixHex(cc, STONE.lt, 0.35 * (1 - depth))], [1, mixHex(cc, STONE.deep, 0.25)]]), { clip });
      P.band([clip, shape], [[bx + 2, by + 1.2], [bx + bwid - 2, by + 1.2]], 1.6, rgba(STONE.hi, 0.7 * (1 - depth * 0.6)));
      P.band([clip, shape], [[bx + 2, by + bh - 1], [bx + bwid - 2, by + bh - 1]], 2.2, rgba(STONE.deep, 0.35));
      // a chip or a hairline crack now and then
      if (r() < 0.12) P.stroke([[bx + bwid * 0.3, by + 2], [bx + bwid * 0.38, by + bh * 0.5], [bx + bwid * 0.33, by + bh - 3]], rgba(STONE.deep, 0.45), 0.8, { clip });
    }
  }
}
// Ivy trailing down a face from (x, y): a stem that wanders, heart-shaped leaves in pairs, lit edges.
export function ivy(P, x, y, len, seed, { clip = null, lean = 0 } = {}) {
  const r = rng(seed);
  const pts = [];
  for (let k = 0; k <= 10; k++) pts.push([x + Math.sin(k * 0.9 + seed) * 5 + lean * k * 1.4, y + (len * k) / 10]);
  P.stroke(cr(pts, false, 4), IVY[4], 1.8, { clip });
  const line = cr(pts, false, 4);
  for (let i = 1; i < line.length; i += 2) {
    const [lx, ly] = line[i];
    const s = Math.floor(i / 2) % 2 ? 1 : -1;
    const fade = i / line.length;
    const sz = 5.2 + r() * 2 - fade * 2.4;
    leaf(P, lx + s * (3 + r() * 2), ly + r() * 2, sz, s * (0.4 + r() * 0.6), r() < 0.3 ? IVY[1] : r() < 0.5 ? IVY[3] : IVY[2], clip);
  }
}
// A mass of ivy spilling over a ledge from x0 to x1 (hanging from y): overlapping leaves in a scalloped
// clump, darker in its depths, then a trail or two falling from it.
export function ivyMass(P, x0, x1, y, seed, { clip = null, trails = 2, len = 70 } = {}) {
  const r = rng(seed);
  const n = Math.round((x1 - x0) / 6);
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i <= n; i++) {
      const x = lerp(x0, x1, i / n) + (r() - 0.5) * 4;
      const drop = Math.sin((i / n) * Math.PI) * (16 - layer * 4) * (0.6 + r() * 0.6);
      leaf(P, x, y + 4 + drop * (layer === 0 ? 0.4 : 1) - layer * 3, 5.4 + r() * 1.6, (r() - 0.5) * 1.6, [IVY[3], IVY[2], IVY[1]][layer], clip);
    }
  }
  for (let k = 0; k < trails; k++) ivy(P, lerp(x0 + 8, x1 - 8, trails === 1 ? 0.5 : k / (trails - 1)), y + 14, len * (0.6 + r() * 0.7), seed + k * 5, { clip, lean: (r() - 0.5) * 0.5 });
}
export function leaf(P, x, y, sz, ang, c, clip = null) {
  const pts = [[0, -sz * 0.95], [sz * 0.75, -sz * 0.55], [sz * 0.8, sz * 0.15], [0, sz * 0.95], [-sz * 0.8, sz * 0.15], [-sz * 0.75, -sz * 0.55]].map(([px, py]) => [x + px * Math.cos(ang) - py * Math.sin(ang), y + px * Math.sin(ang) + py * Math.cos(ang)]);
  const p = poly(cr(pts, true, 3));
  P.add(p, c, true, { lw: 1, lc: IVY[4], clip });
  P.band(p, [[x - Math.sin(ang) * sz * 0.6, y + Math.cos(ang) * -sz * 0.6], [x + Math.sin(ang) * sz * 0.5, y + Math.cos(ang) * sz * 0.5]], 0.8, rgba(IVY[0], 0.6));
}
// A rose: a soft cup of petals, a curl in the middle, one light.
export function rose(P, x, y, r, c = 0, clip = null) {
  const R = c ? [ROSE[0], ROSE[1], ROSE[2], ROSE[3]] : ['#fff6fa', '#ffe0ec', '#ffbcd4', '#e88aae'];
  const cup = ell(x, y, r, r * 0.92);
  P.add(cup, rad(x - r * 0.3, y - r * 0.35, r * 1.2, [[0, R[1]], [0.6, R[2]], [1, R[3]]]), true, { lw: 0.9, lc: ROSE[4], clip });
  P.stroke(cr([[x - r * 0.5, y + r * 0.05], [x - r * 0.1, y - r * 0.45], [x + r * 0.45, y - r * 0.1], [x + r * 0.1, y + r * 0.4], [x - r * 0.2, y + r * 0.05], [x + r * 0.05, y - r * 0.15]], false, 3), rgba(ROSE[4], 0.55), 0.7, { clip });
  P.detail(ell(x - r * 0.35, y - r * 0.4, r * 0.28, r * 0.18, -0.5), rgba('#ffffff', 0.6), { clip });
}
// A rose bush climbing up a face: ivy-like canes, leaves, a scatter of roses near the top.
export function climbingRose(P, x, yTop, yBot, seed, clip = null) {
  const r = rng(seed);
  for (let k = 0; k < 3; k++) {
    const pts = [];
    for (let i = 0; i <= 6; i++) pts.push([x + (k - 1) * 8 + Math.sin(i * 1.2 + k * 2 + seed) * 9, lerp(yBot, yTop + k * 10, i / 6)]);
    P.stroke(cr(pts, false, 4), '#4a7a5a', 2, { clip });
    const line = cr(pts, false, 4);
    for (let i = 3; i < line.length; i += 3) leaf(P, line[i][0] + (i % 2 ? 4 : -4), line[i][1], 3.4, (i % 2 ? 1 : -1) * 0.8, IVY[2], clip);
  }
  for (let i = 0; i < 7; i++) rose(P, x + (r() - 0.5) * 34, yTop + 6 + r() * (yBot - yTop) * 0.45, 3.6 + r() * 1.8, i % 3, clip);
}
// An urn on a post: a footed stone urn spilling a little rose bush.
export function urn(P, x, y) {
  const body = poly(cr([[x - 4, y], [x + 4, y], [x + 5, y - 4], [x + 11, y - 10], [x + 13, y - 17], [x + 9, y - 22], [x - 9, y - 22], [x - 13, y - 17], [x - 11, y - 10], [x - 5, y - 4]], true, 3));
  P.add(body, lin(x - 13, 0, x + 13, 0, [[0, STONE.lt], [0.55, STONE.base], [1, STONE.sh]]));
  P.band(body, [[x - 12, y - 16], [x + 12, y - 16]], 1.4, rgba(STONE.hi, 0.8));
  P.add(rect(x - 14, y - 25, 28, 4), STONE.lt);
  const bush = poly(cr([[x - 15, y - 24], [x - 16, y - 32], [x - 10, y - 40], [x, y - 43], [x + 10, y - 40], [x + 16, y - 32], [x + 15, y - 24]], true, 4));
  P.add(bush, rad(x - 4, y - 38, 20, [[0, IVY[1]], [0.6, IVY[2]], [1, IVY[3]]]));
  rose(P, x - 7, y - 33, 3.6, 1);
  rose(P, x + 5, y - 37, 3.4, 0);
  rose(P, x + 9, y - 28, 3, 2);
}
// A balustrade along a line (a stair's slope or a level edge): handrail, plinth rail, turned balusters.
export function balustrade(P, x0, y0, x1, y1, { h = 40, step = 15, post = true } = {}) {
  const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
  for (let i = 1; i < n; i++) {
    const x = lerp(x0, x1, i / n);
    const yb = lerp(y0, y1, i / n) - 3;
    const yt = yb - h + 6;
    const bal = poly(cr([[x - 2.2, yb], [x - 3.6, yb - (yb - yt) * 0.25], [x - 1.8, yb - (yb - yt) * 0.5], [x - 2.6, yb - (yb - yt) * 0.8], [x - 1.6, yt], [x + 1.6, yt], [x + 2.6, yb - (yb - yt) * 0.8], [x + 1.8, yb - (yb - yt) * 0.5], [x + 3.6, yb - (yb - yt) * 0.25], [x + 2.2, yb]], true, 3));
    P.add(bal, lin(x - 4, 0, x + 4, 0, [[0, STONE.hi], [0.6, STONE.lt], [1, STONE.sh]]), true, { lw: 1.4 });
  }
  const rail = (dy, w, c) => {
    const ln = [[x0, y0 + dy], [x1, y1 + dy]];
    const p = poly(ribbon(ln, () => w, { caps: false }));
    P.add(p, c, true, { lw: 1.6 });
    P.band(p, [[x0, y0 + dy - w * 0.3], [x1, y1 + dy - w * 0.3]], w * 0.35, rgba(STONE.hi, 0.85));
  };
  rail(-h, 6, STONE.lt);
  rail(-4, 5, STONE.base);
  if (post) for (const [px, py] of [[x0, y0], [x1, y1]]) newel(P, px, py, h);
}
export function newel(P, x, y, h, { withUrn = true } = {}) {
  const top = y - h - 12;
  const shaft = rect(x - 8, top + 6, 16, y - top - 6);
  P.add(shaft, lin(x - 8, 0, x + 8, 0, [[0, STONE.hi], [0.5, STONE.lt], [1, STONE.sh]]));
  P.add(rect(x - 11, top, 22, 7), STONE.lt);
  P.band(rect(x - 11, top, 22, 7), [[x - 10, top + 1.5], [x + 10, top + 1.5]], 1.8, rgba(STONE.hi, 0.9));
  P.add(rect(x - 10, y - 8, 20, 8), STONE.base);
  P.detail(rect(x - 4, top + 14, 8, y - top - 30), rgba(STONE.sh, 0.35), { clip: shaft });
  if (withUrn) urn(P, x, top);
}

// ---------- The Lane: soft earth, the grass lip, the stream's ravine ----------
// (the ravine under the bridge: its banks, from the lane down to the water)
export const RAVINE = [[250, 1000], [270, 1022], [290, 1052], [318, 1076], [370, 1084], [422, 1076], [450, 1052], [470, 1022], [490, 1000]];
export const WATER_Y = 1040;
export function lanePiece() {
  return piece('mg:lane', [-10, 960, 660, BOTTOM + 10], (P) => {
    const top = lineAlong(-10, 640, 60);
    const land = poly([...top, [640, BOTTOM + 10], [-10, BOTTOM + 10]]);
    P.add(land, lin(0, LANE, 0, BOTTOM, [[0, EARTH[1]], [0.3, EARTH[2]], [1, EARTH[4]]]), false);
    // soft strata and buried pebbles
    const r = rng(11);
    for (let i = 0; i < 4; i++) P.band(land, lineAlong(-10, 640, 20, 22 + i * 18).map(([x, y]) => [x, y + Math.sin(x / 70 + i) * 4]), 3, rgba(EARTH[0], 0.18));
    for (let i = 0; i < 26; i++) {
      const x = r() * 640;
      if (x > 236 && x < 504) continue;
      const y = groundY(x) + 20 + r() * 60;
      const rr = 2.4 + r() * 3.4;
      const p = ell(x, y, rr * 1.3, rr, r() - 0.5);
      P.detail(p, lin(0, y - rr, 0, y + rr, [[0, mixHex(EARTH[1], EARTH[0], 0.5)], [1, EARTH[3]]]), { alpha: 0.8 });
      P.detail(ell(x - rr * 0.3, y - rr * 0.45, rr * 0.5, rr * 0.18), rgba(EARTH[0], 0.6));
    }
    // the ravine: banks of mossy earth falling to the stream
    const cut = poly(cr(RAVINE, false, 4));
    P.detail(cut, lin(0, LANE, 0, 1084, [[0, '#2a2250'], [1, '#1e1838']]), { clip: land });
    for (const s of [-1, 1]) {
      const bank = s < 0 ? RAVINE.slice(0, 4) : RAVINE.slice(5);
      P.band(land, cr(bank, false, 4), 7, rgba(IVY[3], 0.7));
      P.band(land, cr(bank, false, 4).map(([x, y]) => [x - s * 2, y - 2]), 2.5, rgba(IVY[1], 0.8));
    }
    // pebbles on the stream bed
    // the grass lip: a soft rolled edge, tufts, clover and little flowers
    const lip = poly(ribbon(top, () => 7, { caps: false }));
    P.add(lip, lin(0, LANE - 6, 0, LANE + 6, [[0, GRASS[1]], [0.6, GRASS[2]], [1, GRASS[3]]]), true, { lw: 1.6, lc: '#3e6a5a' });
    P.band(lip, top.map(([x, y]) => [x, y - 2.5]), 2, rgba(GRASS[0], 0.9));
    for (let x = 0; x < 640; x += 9 + r() * 10) {
      if (x > 244 && x < 496) continue;
      const y = groundY(x) + 1;
      const h = 5 + r() * 6;
      const tuft = poly(cr([[x - 4, y], [x - 3, y - h * 0.6], [x - 1.5, y - h], [x, y - h * 0.45], [x + 1.8, y - h * 0.85], [x + 3, y - h * 0.35], [x + 4.5, y]], true, 3));
      P.add(tuft, lin(0, y - h, 0, y, [[0, GRASS[0]], [1, GRASS[2]]]), true, { lw: 1, lc: '#3e6a5a' });
    }
    for (let i = 0; i < 9; i++) {
      const x = 20 + r() * 600;
      if (x > 236 && x < 504) continue;
      const y = groundY(x) - 4 - r() * 4;
      P.stroke([[x, groundY(x)], [x + 1, y]], GRASS[3], 1);
      const c = ['#ffe0ee', '#fff4c4', '#e8dcff', '#ffffff'][i % 4];
      for (let k = 0; k < 5; k++) P.add(ell(x + 1 + Math.cos((k * TAU) / 5) * 2.2, y + Math.sin((k * TAU) / 5) * 2.2, 1.8, 1.8), c, true, { lw: 0.7, lc: '#8a6a9a' });
      P.detail(ell(x + 1, y, 1.2, 1.2), GOLD[1]);
    }
  }, { out: OUT, lw: 2 });
}

// ---------- The old stone bridge ----------
export function bridgePiece() {
  return piece('mg:bridge', [226, 930, 514, BOTTOM + 10], (P) => {
    const [x0, x1] = BRIDGE;
    const deck = lineAlong(x0, x1, 30);
    // the arch's opening (the stream passes under) and the spandrel walls
    const ax = 370;
    const ar = 84;
    const ay = 1050;
    const archTop = (a) => [ax + Math.cos(a) * ar, ay + Math.sin(a) * ar * 0.62];
    const opening = [];
    for (let i = 0; i <= 20; i++) opening.push(archTop(Math.PI + (i / 20) * Math.PI));
    const body = poly([...deck, [x1 + 6, 1012], [x1 + 4, BOTTOM + 10], [ax + ar, BOTTOM + 10], [ax + ar, ay], ...opening.slice().reverse(), [ax - ar, ay], [ax - ar, BOTTOM + 10], [x0 - 4, BOTTOM + 10], [x0 - 6, 1012]]);
    const bodyClip = new Path2D();
    bodyClip.addPath(body);
    blocks(P, body, x0 - 8, x1 + 8, 992, BOTTOM + 10, 23, { ch: 13, bw: 30, tone: -0.05 });
    P.add(body, 'rgba(0,0,0,0)', true, { lw: 2 });
    // the voussoirs: wedge stones round the arch, each lit on its upper face
    for (let i = 0; i < 13; i++) {
      const a0 = Math.PI + (i / 13) * Math.PI;
      const a1 = Math.PI + ((i + 1) / 13) * Math.PI;
      const pIn0 = archTop(a0);
      const pIn1 = archTop(a1);
      const out = (a) => [ax + Math.cos(a) * (ar + 13), ay + Math.sin(a) * (ar * 0.62 + 13)];
      const v = poly([pIn0, pIn1, out(a1), out(a0)]);
      P.add(v, lin(0, ay - 60, 0, ay, [[0, i === 6 ? STONE.hi : STONE.lt], [1, STONE.sh]]), true, { lw: 1.2 });
    }
    // the keystone's little carved heart
    const [kx, ky] = archTop(Math.PI * 1.5);
    P.add(poly(cr([[kx, ky - 3], [kx - 4, ky - 8], [kx - 2, ky - 11], [kx, ky - 9.5], [kx + 2, ky - 11], [kx + 4, ky - 8]], true, 3)), ROSE[2], true, { lw: 0.8, lc: ROSE[4] });
    // the shadow inside the arch
    P.detail(poly([...opening, [ax + ar, ay + 2], [ax - ar, ay + 2]]), lin(0, ay - 52, 0, ay + 2, [[0, 'rgba(24,18,52,0.75)'], [1, 'rgba(24,18,52,0.35)']]));
    // moss along the deck's edge and ivy spilling down
    P.band(body, deck.map(([x, y]) => [x, y + 4]), 4, rgba(IVY[2], 0.55));
    ivyMass(P, 252, 290, 1004, 3, { clip: body, trails: 1, len: 40 });
    ivyMass(P, 452, 496, 1004, 5, { clip: body, trails: 1, len: 50 });
    // the parapet: a low wall each side of the hump, behind the walker, with round copings
    const par = lineAlong(x0 + 6, x1 - 6, 30, -22);
    const parTop = lineAlong(x0 + 6, x1 - 6, 30, -26);
    const parapet = poly([...parTop, ...lineAlong(x0 + 6, x1 - 6, 30, -2).reverse()]);
    blocks(P, parapet, x0, x1, 960, 1004, 41, { ch: 11, bw: 24, tone: -0.1 });
    P.add(parapet, 'rgba(0,0,0,0)', true, { lw: 1.8 });
    const cope = poly(ribbon(parTop, () => 6, { caps: true }));
    P.add(cope, STONE.lt, true, { lw: 1.6 });
    P.band(cope, par.map(([x, y]) => [x, y - 5.5]), 2, rgba(STONE.hi, 0.9));
    for (const px of [x0 + 6, x1 - 6]) newel(P, px, groundY(px), 30);
  }, { out: OUT, lw: 2 });
}

// ---------- The stairs ----------
// Wide stone steps up a rise, their nosings on the walking line; the side wall under them dressed
// stone; a balustrade along the far side.
export function stairPiece(key, [x0, x1], yLow, yHigh, n, seed) {
  return piece(key, [x0 - 30, yHigh - 90, x1 + 30, BOTTOM + 10], (P) => {
    const side = poly([[x0, yLow], [x1, yHigh], [x1, BOTTOM + 10], [x0, BOTTOM + 10]]);
    blocks(P, side, x0, x1, yHigh, BOTTOM + 10, seed, { tone: 0.06 });
    P.add(side, 'rgba(0,0,0,0)', true, { lw: 2 });
    // the steps, each a tread (lit) and a riser (shaded), nosing on the line
    for (let i = 0; i < n; i++) {
      const ux = (i + 1) / n;
      const ax = lerp(x0, x1, i / n);
      const bx = lerp(x0, x1, ux);
      // (each tread sits where the walking line crosses its middle, so feet stand on it)
      const yTop = lerp(yLow, yHigh, (i + 0.5) / n);
      const yPrev = i ? lerp(yLow, yHigh, (i - 0.5) / n) : yLow + 2;
      const riser = rect(ax, yTop, bx - ax, yPrev - yTop + 1);
      P.add(riser, lin(0, yTop, 0, yPrev, [[0, FACE.lt], [1, FACE.sh]]), true, { lw: 1.2 });
      const tread = poly(cr([[ax - 1, yTop - 7], [bx + 1, yTop - 7], [bx + 1, yTop + 3], [ax - 2, yTop + 3], [ax - 3, yTop]], true, 2));
      P.add(tread, lin(0, yTop - 7, 0, yTop + 3, [[0, STONE.lt], [0.6, STONE.hi], [1, STONE.lt]]), true, { lw: 1.4 });
      P.stroke([[ax - 2, yTop + 1.5], [bx, yTop + 1.5]], rgba('#ffffff', 0.8), 1.2);
      P.detail(rect(ax, yTop + 3, bx - ax, 5), rgba(FACE.deep, 0.55));
      if (i % 3 === 1) P.band(riser, [[ax + 4, yPrev - 2], [bx - 4, yPrev - 2]], 3, rgba(IVY[2], 0.45));
    }
    // ivy down the side wall, a climbing rose near the foot
    const mx = x0 + (x1 - x0) * 0.62;
    ivyMass(P, mx - 26, mx + 26, lerp(yLow, yHigh, 0.62) + 10, seed + 1, { clip: side, trails: 2, len: 80 });
    climbingRose(P, x0 + 18, yLow - 4, yLow + 60, seed + 3, side);
    balustrade(P, x0 + 6, yLow - 6, x1 - 6, yHigh - 6, { h: 42, step: 16 });
  }, { out: OUT, lw: 2 });
}

// ---------- The retaining walls under the court and the terrace ----------
// Dressed stone with a rolled coping you stand on, pilasters with lit caps, the heart crest on a
// plaque in the middle, a little lion-less spout with moss under it, ivy and climbing roses.
export function wallPiece(key, x0, x1, top, seed, { crest = true, pil = 4 } = {}) {
  return piece(key, [x0 - 12, top - 14, x1 + 12, BOTTOM + 10], (P) => {
    const face = rect(x0, top, x1 - x0, BOTTOM + 10 - top);
    blocks(P, face, x0, x1, top + 12, BOTTOM + 10, seed);
    P.add(face, 'rgba(0,0,0,0)', true, { lw: 2 });
    // moonlight from up right, a soft shade toward the foot
    P.detail(face, lin(x0, top, x1, BOTTOM, [[0, 'rgba(40,28,80,0.18)'], [0.6, 'rgba(40,28,80,0)'], [1, 'rgba(255,240,255,0.08)']]));
    P.detail(face, lin(0, top + 60, 0, BOTTOM, [[0, 'rgba(30,22,60,0)'], [1, 'rgba(30,22,60,0.45)']]));
    // pilasters
    const pw = 22;
    const xs = [];
    for (let i = 0; i < pil; i++) xs.push(lerp(x0 + 30, x1 - 30, pil === 1 ? 0.5 : i / (pil - 1)));
    for (const px of xs) {
      const pl = rect(px - pw / 2, top + 12, pw, BOTTOM - top);
      P.add(pl, lin(0, top + 12, 0, BOTTOM, [[0, FACE.lt], [0.5, FACE.base], [1, FACE.sh]]), true, { lw: 1.6 });
      P.band(pl, [[px + pw / 2 - 3, top + 14], [px + pw / 2 - 3, BOTTOM]], 3, rgba(FACE.hi, 0.7));
      P.band(pl, [[px - pw / 2 + 3, top + 14], [px - pw / 2 + 3, BOTTOM]], 4, rgba(FACE.deep, 0.35));
      for (let y = top + 40; y < BOTTOM; y += 34) P.stroke([[px - pw / 2 + 2, y], [px + pw / 2 - 2, y]], rgba(FACE.deep, 0.5), 1);
      const cap = rect(px - pw / 2 - 4, top + 12, pw + 8, 9);
      P.add(cap, lin(0, top + 12, 0, top + 21, [[0, STONE.hi], [1, STONE.base]]), true, { lw: 1.4 });
    }
    // the coping you walk on
    const cope = poly(cr([[x0 - 8, top - 1], [x1 + 8, top - 1], [x1 + 9, top + 6], [x1 + 6, top + 13], [x0 - 6, top + 13], [x0 - 9, top + 6]], true, 2));
    P.add(cope, lin(0, top - 1, 0, top + 13, [[0, STONE.hi], [0.4, STONE.lt], [1, STONE.sh]]), true, { lw: 1.8 });
    for (let x = x0 + 40; x < x1; x += 80) P.stroke([[x, top + 1], [x, top + 12]], rgba(STONE.sh, 0.5), 1);
    P.detail(rect(x0 - 6, top + 13, x1 - x0 + 12, 5), rgba(STONE.deep, 0.35));
    // the heart crest on its plaque
    if (crest) {
      const cx = (x0 + x1) / 2;
      const cy = top + 74;
      const plq = poly(cr([[cx - 30, cy - 26], [cx + 30, cy - 26], [cx + 34, cy], [cx + 30, cy + 26], [cx - 30, cy + 26], [cx - 34, cy]], true, 3));
      P.add(plq, lin(0, cy - 26, 0, cy + 26, [[0, STONE.hi], [1, STONE.base]]), true, { lw: 1.6 });
      P.detail(plq, 'rgba(0,0,0,0)', { stroke: rgba(STONE.sh, 0.8), slw: 1 });
      heart(P, cx, cy + 2, 14);
      for (const s of [-1, 1]) P.stroke(cr([[cx + s * 14, cy + 8], [cx + s * 24, cy + 12], [cx + s * 26, cy + 2], [cx + s * 21, cy - 2]], false, 4), GOLD[3], 1.6);
    }
    // ivy hanging from the coping and roses climbing the pilasters
    // ivy spilling over the coping in two or three places between the pilasters, roses up one or two
    const bays = xs.slice(1).map((px, i) => [xs[i], px]);
    const r = rng(seed + 7);
    bays.forEach(([a, b], i) => {
      const mid = (a + b) / 2;
      if (crest && Math.abs(mid - (x0 + x1) / 2) < 40) return;
      if (i % 2 === 0) ivyMass(P, mid - 30 - r() * 14, mid + 18 + r() * 14, top + 13, seed + i * 9, { clip: face, trails: 2, len: 90 + r() * 60 });
      else climbingRose(P, mid + (r() - 0.5) * 30, top + 40, top + 170, seed + i * 13, face);
    });
  }, { out: OUT, lw: 2 });
}
// The manor's heart: gilded, a lit curve on its upper left, a rose-pink jewel.
export function heart(P, x, y, s, { jewel = true } = {}) {
  const pts = [[x, y + s * 0.95], [x - s * 0.95, y - s * 0.05], [x - s * 0.95, y - s * 0.6], [x - s * 0.5, y - s * 0.95], [x, y - s * 0.6], [x + s * 0.5, y - s * 0.95], [x + s * 0.95, y - s * 0.6], [x + s * 0.95, y - s * 0.05]];
  const h = poly(cr(pts, true, 4));
  P.add(h, lin(x - s, y - s, x + s, y + s, [[0, GOLD[0]], [0.4, GOLD[1]], [0.8, GOLD[2]], [1, GOLD[3]]]), true, { lw: 1.4, lc: GOLD[4] });
  P.band(h, cr([[x - s * 0.7, y - s * 0.1], [x - s * 0.72, y - s * 0.55], [x - s * 0.45, y - s * 0.75]], false, 4), s * 0.16, rgba('#ffffff', 0.7));
  if (jewel) {
    P.add(ell(x, y - s * 0.1, s * 0.26, s * 0.3), rad(x - s * 0.08, y - s * 0.2, s * 0.32, [[0, '#ffd6e6'], [0.5, ROSE[2]], [1, ROSE[4]]]), true, { lw: 0.9, lc: ROSE[4] });
    star4(P, x - s * 0.08, y - s * 0.22, s * 0.12, '#ffffff');
  }
}

// ---------- The court's floor and the terrace's: flagstones seen from just above ----------
export function floorPiece(key, x0, x1, top, seed) {
  return piece(key, [x0, top - 6, x1, top + 2], (P) => {
    P.detail(rect(x0, top - 4, x1 - x0, 4), lin(0, top - 4, 0, top, [[0, 'rgba(255,250,255,0.35)'], [1, 'rgba(255,250,255,0)']]));
    const r = rng(seed);
    for (let x = x0 + 10; x < x1 - 10; x += 26 + r() * 20) P.detail(ell(x, top - 2, 4 + r() * 6, 1), rgba(STONE.sh, 0.35));
  }, { out: OUT, lw: 1 });
}
