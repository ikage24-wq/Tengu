// Sprout Village's ground (2026-12-02, the redraw to the Manor's quality, from the player's OK'd concept:
// studio/concept/sprout-village-concept.png; render/sprout/index.js draws it). Everything you walk on painted once
// with the bosses' fine painting kit in world units: the lanes' soft cobbles with a grass lip and a flowery verge
// below, the little river sunk between earthy banks, the footbridge over it, the square's step of big soft stones.
// Each piece's top edge lies on the map's terrain (data/maps.js sprout), so feet land on the painted stone.
// Sprout's own look: a warm spring morning, cream and honey and blossom pink, soft greens; ink is a soft plum,
// never near-black (CLAUDE.md, outlines).
import { lerp, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece } from '../bossart/kit.js';

// The map's ground line (keep with data/maps.js sprout's terrain).
export const LANE = 480;
export const SQ = 456;
export const WIDTH = 4900;
// (the view can sit a status bar's height below the map, so the ground runs on down past its foot)
export const BOTTOM = 600;
export const RIVER = [2480, 2680];
export const WATER_Y = 490;
export const BRIDGE = [2472, 2688];
export const SQUARE = [2710, 2750, 3650, 3690];
// (the square's wall stands on this line, the foot of the lane's cobbles)
export const WALL_FOOT = LANE + 37;
export const GROUND = [[0, 480], [2480, 480], [2502, 508], [2658, 508], [2680, 480], [2710, 480], [2750, 456], [3650, 456], [3690, 480], [4900, 480]];
export function groundY(x) {
  for (let i = 1; i < GROUND.length; i++) {
    if (x <= GROUND[i][0]) {
      const [a, b] = GROUND[i - 1];
      const [c, d] = GROUND[i];
      return c === a ? d : b + ((d - b) * (x - a)) / (c - a);
    }
  }
  return LANE;
}

export const OUT = '#6a4a5e';
export const COB = { hi: '#fff8ee', lt: '#fbe8d2', base: '#f2d4b4', sh: '#dcb48e', deep: '#b98d68', gap: '#c99d78' };
export const SOIL = ['#f4d6b2', '#e6bf96', '#cf9f78', '#ad7e5e', '#7e5a48'];
export const STONE = { hi: '#fffaff', lt: '#f2e8f6', base: '#e2d4ea', sh: '#c4b0d2', deep: '#9c86b0', gap: '#b8a4c8' };
export const GRASS = ['#e2fad0', '#b6eaa6', '#8cd48e', '#62b27a', '#46906a'];
export const WOOD = ['#fbe2c0', '#e8bf8e', '#cf9a68', '#a8744a', '#7a5236'];
export const PETAL = ['#fff4f8', '#ffd6e6', '#ffb0cc', '#f08cb0', '#c8648e'];
export const SKYW = ['#d8f6ff', '#a8e4f2', '#78c8e0', '#4ea6c8', '#2e7ea6'];

// A small seeded random, so every piece paints the same every time.
export function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
export const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
export const lineAlong = (x0, x1, n = 24, dy = 0) => Array.from({ length: n + 1 }, (_, i) => {
  const x = lerp(x0, x1, i / n);
  return [x, groundY(x) + dy];
});

// ---------- Shared bits ----------
// A little flower: five round petals and a gold eye.
export function flower(P, x, y, r, c, clip = null) {
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 - 0.3;
    P.add(ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.85, r * 0.85), c, true, { lw: 0.7, lc: mixHex(c, OUT, 0.55), clip });
  }
  P.detail(ell(x, y, r * 0.6, r * 0.6), '#ffd86a', { clip });
}
// A soft grass tuft standing on (x, y).
export function tuft(P, x, y, h, clip = null) {
  const t = poly(cr([[x - 4, y], [x - 3.4, y - h * 0.6], [x - 2, y - h], [x - 0.4, y - h * 0.45], [x + 1.6, y - h * 0.9], [x + 2.8, y - h * 0.35], [x + 4.4, y]], true, 3));
  P.add(t, lin(0, y - h, 0, y, [[0, GRASS[0]], [1, GRASS[2]]]), true, { lw: 1, lc: GRASS[4], clip });
}
// The grass lip along the top of a stretch of ground: a soft rolled edge with tufts, clover and flowers.
export function grassLip(P, x0, x1, seed, { gaps = [], flowers = 0.5, at = groundY } = {}) {
  const r = rng(seed);
  const n = Math.max(4, Math.round((x1 - x0) / 12));
  const top = Array.from({ length: n + 1 }, (_, i) => {
    const x = lerp(x0, x1, i / n);
    return [x, at(x)];
  });
  const lip = poly(ribbon(top.map(([x, y]) => [x, y + 1]), () => 6, { caps: false }));
  P.add(lip, lin(0, top[0][1] - 5, 0, top[0][1] + 7, [[0, GRASS[1]], [0.55, GRASS[2]], [1, GRASS[3]]]), true, { lw: 1.4, lc: GRASS[4] });
  P.band(lip, top.map(([x, y]) => [x, y - 1.5]), 1.8, rgba(GRASS[0], 0.9));
  const out = (x) => gaps.some(([a, b]) => x > a && x < b);
  for (let x = x0 + 4; x < x1 - 4; x += 10 + r() * 16) {
    if (out(x)) continue;
    const y = at(x) + 1;
    if (r() < 0.55) tuft(P, x, y, 4 + r() * 5);
    if (r() < 0.32 * flowers) flower(P, x + 4, y - 3 - r() * 3, 1.5 + r() * 0.6, ['#ffffff', PETAL[1], '#fff2a8', '#e6dcff'][Math.floor(r() * 4)]);
  }
}

// ---------- The lanes: soft cobbles over warm earth ----------
// (the lanes run on under the square's ramps at the lane's own level: the ramps are laid on top of them)
const laneY = (x) => Math.max(groundY(x), LANE);
const laneAlong = (x0, x1, n = 24, dy = 0) => Array.from({ length: n + 1 }, (_, i) => {
  const x = lerp(x0, x1, i / n);
  return [x, laneY(x) + dy];
});
// A stretch of lane from x0 to x1 (the lanes are painted in stretches, so no piece grows huge): the earth, the
// cobbles laid in soft rows that follow the ground, lit from the morning sun up to the right, the grass lip on top.
// `face`: the stone kind (COB on the lanes, STONE on the square's top).
export function lanePiece(x0, x1, seed, { pal = COB, gaps = [] } = {}) {
  return piece(`sv:lane:${x0}:${x1}`, [x0 - 6, 430, x1 + 6, BOTTOM + 8], (P) => {
    const top = laneAlong(x0, x1, Math.max(4, Math.round((x1 - x0) / 10)));
    const land = poly([...top, [x1, BOTTOM + 8], [x0, BOTTOM + 8]]);
    // the earth under it all
    P.add(land, lin(0, LANE, 0, BOTTOM, [[0, SOIL[0]], [0.25, SOIL[1]], [1, SOIL[3]]]), false);
    // the cobbles: three soft rows under the walking line, each stone its own tone
    const r = rng(seed);
    const band = poly([...top, ...laneAlong(x1, x0, Math.max(4, Math.round((x1 - x0) / 10)), 44)]);
    P.detail(band, lin(0, LANE, 0, LANE + 44, [[0, pal.gap], [1, mixHex(pal.gap, SOIL[3], 0.4)]]), { clip: land });
    for (let row = 0; row < 3; row++) {
      for (let x = x0 - 18 + (row % 2) * 12 + r() * 6; x < x1 + 18; x += 22 + r() * 5) {
        const y = laneY(x) + 6 + row * 13.5 + (r() - 0.5) * 1.4;
        const w = 9.5 + r() * 2.2 - row * 0.4;
        const h = 5.4 + r() * 0.8;
        const stone = ell(x, y, w, h, (r() - 0.5) * 0.08);
        const t = (r() - 0.5) * 0.5;
        const c = t > 0 ? mixHex(pal.base, pal.lt, t * 2) : mixHex(pal.base, pal.sh, -t * 2);
        const cc = mixHex(c, pal.sh, row * 0.12);
        P.detail(stone, lin(0, y - h, 0, y + h, [[0, mixHex(cc, pal.hi, 0.5 - row * 0.12)], [0.55, cc], [1, mixHex(cc, pal.deep, 0.4)]]), { clip: band });
        P.band([band, stone], [[x - w * 0.6, y - h * 0.5], [x + w * 0.5, y - h * 0.55]], 1.4, rgba(pal.hi, 0.85), { n: 3 });
        P.band([band, stone], [[x - w * 0.5, y + h * 0.75], [x + w * 0.6, y + h * 0.7]], 1.6, rgba(pal.deep, 0.35), { n: 3 });
      }
    }
    // soft strata and pebbles in the earth below the cobbles
    for (let i = 0; i < 3; i++) P.band(land, laneAlong(x0, x1, 12, 58 + i * 22).map(([x, y]) => [x, y + Math.sin(x / 80 + i + seed) * 3]), 3, rgba(SOIL[0], 0.3));
    for (let i = 0; i < (x1 - x0) / 40; i++) {
      const x = x0 + r() * (x1 - x0);
      const y = laneY(x) + 56 + r() * 60;
      const rr = 2 + r() * 3;
      P.detail(ell(x, y, rr * 1.3, rr, r() - 0.5), lin(0, y - rr, 0, y + rr, [[0, SOIL[1]], [1, SOIL[3]]]), { alpha: 0.8 });
      P.detail(ell(x - rr * 0.3, y - rr * 0.45, rr * 0.5, rr * 0.18), rgba(SOIL[0], 0.7));
    }
    // a soft shade where the cobbles meet the earth
    P.band(land, laneAlong(x0, x1, 12, 46), 4, rgba(SOIL[3], 0.25));
    grassLip(P, x0, x1, seed + 7, { gaps, at: laneY });
  }, { out: OUT, lw: 2 });
}

// ---------- The verge: the grassy bank below the lanes, framing the bottom of the view ----------
// Flowers, smooth stones and tall soft grass along the very front (drawn over the earth, below the walkers).
export function vergePiece(x0, x1, seed) {
  return piece(`sv:verge:${x0}:${x1}`, [x0 - 6, LANE + 40, x1 + 6, BOTTOM + 8], (P) => {
    const r = rng(seed);
    const edge = [];
    for (let x = x0; x <= x1; x += 14) {
      const g = groundY(x);
      const dip = x > RIVER[0] - 10 && x < RIVER[1] + 10;
      edge.push([x, (dip ? 520 : g + 52) + Math.sin(x / 47 + seed) * 2.5]);
    }
    const bank = poly([...edge, [x1, BOTTOM + 8], [x0, BOTTOM + 8]]);
    // (only its top edge inked: the stretches meet side by side without a seam)
    P.add(bank, lin(0, 520, 0, BOTTOM, [[0, GRASS[1]], [0.5, GRASS[2]], [1, GRASS[3]]]), false);
    P.stroke(edge, GRASS[4], 1.6);
    P.band(bank, edge.map(([x, y]) => [x, y + 2]), 2.2, rgba(GRASS[0], 0.85));
    // soft light patches and the shade of the lane's edge
    for (let i = 0; i < (x1 - x0) / 160; i++) {
      const x = x0 + r() * (x1 - x0);
      P.detail(ell(x, 560 + r() * 20, 40 + r() * 40, 8 + r() * 4), rgba(GRASS[0], 0.25), { clip: bank });
    }
    // little flowers, smooth stones, tall grass
    for (let i = 0; i < (x1 - x0) / 26; i++) {
      const x = x0 + r() * (x1 - x0);
      const y = 538 + r() * 52;
      flower(P, x, y, 1.6 + r() * 0.8, ['#ffffff', PETAL[1], '#fff2a8', '#e6dcff', '#ffd4b0'][Math.floor(r() * 5)], bank);
    }
    for (let i = 0; i < (x1 - x0) / 120; i++) {
      const x = x0 + r() * (x1 - x0);
      const y = 566 + r() * 26;
      const w = 8 + r() * 10;
      const st = ell(x, y, w, w * 0.45);
      P.add(st, lin(0, y - w * 0.45, 0, y + w * 0.45, [[0, STONE.hi], [0.6, STONE.base], [1, STONE.sh]]), true, { lw: 1.2, clip: bank, lineClip: bank });
      P.band(st, [[x - w * 0.6, y - w * 0.15], [x + w * 0.3, y - w * 0.28]], 1.6, rgba('#ffffff', 0.8));
    }
    for (let i = 0; i < (x1 - x0) / 70; i++) {
      const x = x0 + r() * (x1 - x0);
      const y = BOTTOM + 4;
      const h = 14 + r() * 18;
      for (let k = -1; k <= 1; k++) {
        const blade = poly(cr([[x + k * 3 - 1.4, y], [x + k * 3 + k * 4, y - h * 0.6], [x + k * 3 + k * 7, y - h], [x + k * 3 + k * 4 + 1.4, y - h * 0.55], [x + k * 3 + 1.4, y]], true, 3));
        P.add(blade, lin(0, y - h, 0, y, [[0, GRASS[1]], [1, GRASS[3]]]), true, { lw: 1, lc: GRASS[4] });
      }
    }
  }, { out: OUT, lw: 1.6 });
}

// ---------- The river and its banks ----------
// The cut between the lanes: earthy banks with moss and pebbles sloping down to the riverbed (the water is drawn
// live, in front of the bed and behind the bridge).
export function riverBedPiece() {
  const [x0, x1] = RIVER;
  return piece('sv:riverbed', [x0 - 30, 430, x1 + 30, BOTTOM + 8], (P) => {
    const cut = poly(cr([[x0 - 22, LANE], [x0 + 4, LANE + 8], [x0 + 22, LANE + 28], [x0 + 60, LANE + 40], [x1 - 60, LANE + 40], [x1 - 22, LANE + 28], [x1 - 4, LANE + 8], [x1 + 22, LANE], [x1 + 22, BOTTOM + 8], [x0 - 22, BOTTOM + 8]], true, 4));
    P.add(cut, lin(0, LANE, 0, BOTTOM, [[0, SOIL[2]], [0.5, SOIL[3]], [1, SOIL[4]]]), false);
    // the riverbed: smooth pebbles under the water's line
    const r = rng(41);
    for (let i = 0; i < 30; i++) {
      const x = x0 + 24 + r() * (x1 - x0 - 48);
      const y = LANE + 34 + r() * 10;
      const w = 3 + r() * 4;
      P.detail(ell(x, y, w, w * 0.6), lin(0, y - w, 0, y + w, [[0, STONE.base], [1, STONE.deep]]), { clip: cut, alpha: 0.9 });
    }
    // the banks: moss on the slopes, a few ferns, the roots of the lane's grass
    for (const s of [-1, 1]) {
      const bx = s < 0 ? x0 : x1;
      const bank = [[bx - s * 22, LANE + 2], [bx + s * 2, LANE + 10], [bx + s * 20, LANE + 28], [bx + s * 52, LANE + 40]];
      P.band(cut, cr(bank, false, 4), 6, rgba(GRASS[3], 0.75));
      P.band(cut, cr(bank, false, 4).map(([x, y]) => [x - s * 2, y - 2]), 2.2, rgba(GRASS[1], 0.85));
      for (let k = 0; k < 3; k++) {
        const fx = bx + s * (6 + k * 12);
        const fy = LANE + 12 + k * 8;
        for (const a of [-0.9, -0.4, 0.2]) {
          const tip = [fx + Math.sin(a) * 10 * s, fy - Math.cos(a) * 9];
          P.add(poly(ribbon([[fx, fy], [lerp(fx, tip[0], 0.5) + s * 2, lerp(fy, tip[1], 0.5)], tip], (u) => 2.2 * (1 - u) + 0.3, {})), GRASS[2], true, { lw: 0.8, lc: GRASS[4] });
        }
      }
    }
    // the dark of the water's depth, where it meets the bed
    P.detail(rect(x0 + 10, WATER_Y + 22, x1 - x0 - 20, 30), rgba(SKYW[4], 0.25), { clip: cut });
  }, { out: OUT, lw: 2 });
}

// ---------- The footbridge ----------
// A gentle arch of honey planks on two trestles, rope rails between turned posts, a little lantern at its middle.
// Its deck lies on the map's bridge (data/maps.js sprout: y 480 the whole way, so it arches only in its rails).
export function bridgePiece() {
  const [x0, x1] = BRIDGE;
  return piece('sv:bridge', [x0 - 12, 420, x1 + 12, 530], (P) => {
    // the trestles under it, into the water
    for (const tx of [x0 + 56, x1 - 56]) {
      for (const dx of [-7, 7]) {
        const leg = rect(tx + dx - 3, LANE + 6, 6, 40);
        P.add(leg, lin(tx + dx - 3, 0, tx + dx + 3, 0, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.4 });
      }
      P.add(rect(tx - 12, LANE + 16, 24, 4), WOOD[2], true, { lw: 1.2 });
    }
    // the planks: each its own tone, a pale lit top edge, nail dots
    const r = rng(61);
    const deck = rect(x0, LANE - 1, x1 - x0, 8);
    P.add(deck, WOOD[2], true, { lw: 1.8 });
    for (let x = x0; x < x1; x += 12) {
      const t = (r() - 0.5) * 0.5;
      const c = t > 0 ? mixHex(WOOD[1], WOOD[0], t) : mixHex(WOOD[1], WOOD[2], -t);
      const pl = rect(x + 0.6, LANE - 1, 10.8, 8);
      P.detail(pl, lin(0, LANE - 1, 0, LANE + 7, [[0, mixHex(c, WOOD[0], 0.4)], [1, mixHex(c, WOOD[3], 0.3)]]), { clip: deck });
      P.detail(ell(x + 3, LANE + 2, 0.7, 0.7), WOOD[4], { clip: deck });
      P.detail(ell(x + 9, LANE + 2, 0.7, 0.7), WOOD[4], { clip: deck });
    }
    P.band(deck, [[x0, LANE], [x1, LANE]], 1.4, rgba(WOOD[0], 0.9));
    P.add(rect(x0 - 2, LANE + 6, x1 - x0 + 4, 4), WOOD[3], true, { lw: 1.4 });
    // the posts and the rope rails, sagging softly between them
    const posts = [x0 + 4, x0 + 56, (x0 + x1) / 2, x1 - 56, x1 - 4];
    const ph = (x) => 30 + 8 * Math.sin(((x - x0) / (x1 - x0)) * Math.PI);
    for (const px of posts) {
      const h = ph(px);
      const post = poly(cr([[px - 3, LANE], [px - 3, LANE - h + 4], [px - 4, LANE - h], [px + 4, LANE - h], [px + 3, LANE - h + 4], [px + 3, LANE]], true, 3));
      P.add(post, lin(px - 4, 0, px + 4, 0, [[0, WOOD[1]], [0.5, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.4 });
      P.add(ell(px, LANE - h - 1, 4.6, 3), WOOD[1], true, { lw: 1.2 });
    }
    for (const dy of [0, 12]) {
      for (let i = 1; i < posts.length; i++) {
        const a = posts[i - 1];
        const b = posts[i];
        const ln = [];
        for (let k = 0; k <= 8; k++) {
          const x = lerp(a, b, k / 8);
          ln.push([x, LANE - ph(x) + 4 + dy + Math.sin((k / 8) * Math.PI) * 4]);
        }
        P.stroke(ln, '#b88a5e', 2.6);
        P.stroke(ln.map(([x, y]) => [x, y - 0.8]), '#e8c89a', 1);
      }
    }
    // a little lantern hanging off the middle post
    const lx = (x0 + x1) / 2 + 8;
    const ly = LANE - ph((x0 + x1) / 2) + 2;
    P.stroke([[lx - 8, ly - 4], [lx, ly - 4], [lx, ly]], WOOD[4], 1.4);
    const lan = poly(cr([[lx - 4, ly], [lx + 4, ly], [lx + 5, ly + 6], [lx + 3, ly + 11], [lx - 3, ly + 11], [lx - 5, ly + 6]], true, 3));
    P.add(lan, rad(lx, ly + 6, 8, [[0, '#fff6d0'], [1, '#ffcf86']]), true, { lw: 1.2 });
    P.add(rect(lx - 4.5, ly - 1, 9, 2), WOOD[3], true, { lw: 1 });
  }, { out: OUT, lw: 1.8 });
}

// ---------- The square ----------
// Windmill Square sits a gentle step up on the east bank: its floor of pale flagstones, under them a retaining wall of
// big soft lilac-cream stones in two courses (ramps at each end), the earth below; sweet peas climbing the wall here
// and there. Painted in two stretches (west and east halves).
export function squarePiece(x0, x1, seed) {
  return piece(`sv:square:${x0}:${x1}`, [x0 - 6, SQ - 10, x1 + 6, BOTTOM + 8], (P) => {
    const top = lineAlong(x0, x1, Math.max(4, Math.round((x1 - x0) / 10)));
    const land = poly([...top, [x1, BOTTOM + 8], [x0, BOTTOM + 8]]);
    P.add(land, lin(0, SQ, 0, BOTTOM, [[0, SOIL[0]], [0.3, SOIL[1]], [1, SOIL[3]]]), false);
    const r = rng(seed);
    // the flagstones you walk on: a pale band, each flag a soft slab with a lit front edge
    const flags = poly([...top, ...lineAlong(x1, x0, Math.max(4, Math.round((x1 - x0) / 10)), 9)]);
    P.detail(flags, STONE.gap, { clip: land });
    for (let x = x0 - 20 + r() * 10; x < x1 + 20; x += 26 + r() * 8) {
      const y = groundY(x);
      const w = 24 + r() * 6;
      const fl = poly(cr([[x + 2, y + 0.6], [x + w - 2, y + 0.6], [x + w, y + 3], [x + w - 1, y + 8], [x + 1, y + 8], [x, y + 3]], true, 3));
      const t = (r() - 0.5) * 0.4;
      const c = t > 0 ? mixHex(STONE.lt, STONE.hi, t * 2) : mixHex(STONE.lt, STONE.base, -t * 2);
      P.detail(fl, lin(0, y, 0, y + 8, [[0, mixHex(c, STONE.hi, 0.5)], [1, mixHex(c, STONE.sh, 0.35)]]), { clip: flags });
      P.band([flags, fl], [[x + 2, y + 1.6], [x + w - 2, y + 1.6]], 1.2, rgba('#ffffff', 0.9), { n: 3 });
    }
    P.stroke(lineAlong(x0, x1, 20, 0.5), rgba(STONE.deep, 0.5), 1.2);
    // the retaining wall: big soft stones in four courses, standing on the lane's line (the square is a terrace
    // raised over the lane, so its wall reaches down as far as the lane's cobbles do)
    const wall = poly([...lineAlong(x0, x1, 20, 9), [x1, WALL_FOOT], [x0, WALL_FOOT]]);
    P.detail(wall, STONE.gap, { clip: land });
    for (let row = 0; row < 4; row++) {
      for (let x = x0 - 30 + (row % 2) * 18 + r() * 6; x < x1 + 30; x += 34 + r() * 6) {
        const y = SQ + 10 + row * 13;
        const w = 30 + r() * 4;
        const st = poly(cr([[x + 3, y], [x + w - 3, y + 0.3], [x + w, y + 3], [x + w, y + 9], [x + w - 3, y + 12], [x + 3, y + 12], [x, y + 9], [x, y + 3]], true, 3));
        const t = (r() - 0.5) * 0.5;
        const c = t > 0 ? mixHex(STONE.base, STONE.lt, t * 2) : mixHex(STONE.base, STONE.sh, -t * 2);
        P.detail(st, lin(0, y, 0, y + 12, [[0, mixHex(c, STONE.lt, 0.4)], [1, mixHex(c, STONE.deep, 0.3)]]), { clip: wall });
        P.band([wall, st], [[x + 3, y + 1.4], [x + w - 3, y + 1.4]], 1.4, rgba(STONE.hi, 0.85), { n: 3 });
        P.band([wall, st], [[x + 3, y + 11], [x + w - 3, y + 11]], 1.6, rgba(STONE.deep, 0.3), { n: 3 });
      }
    }
    P.band(land, [[x0, WALL_FOOT + 2], [x1, WALL_FOOT + 2]], 5, rgba(SOIL[3], 0.3));
    // sweet peas climbing the wall here and there
    for (let fx = x0 + 60 + r() * 60; fx < x1 - 30; fx += 150 + r() * 120) {
      const y0 = groundY(fx);
      for (let k = 0; k < 4; k++) {
        const x = fx + k * 7;
        P.stroke(cr([[x, WALL_FOOT], [x + 3, y0 + 30], [x - 1, y0 + 14]], false, 3), GRASS[3], 1.3);
        P.add(ell(x - 1, y0 + 14 + (k % 2) * 6, 2.6, 2.2), [PETAL[2], '#e6dcff', '#fff2a8', PETAL[1]][k], true, { lw: 0.7 });
      }
    }
  }, { out: OUT, lw: 1.8 });
}

// The square's two ramps: a slope of stone slabs laid on the lane, thick where it meets the square and thinning to
// nothing at its foot, so it rests on the cobbles (its first cut kept the wall's full depth down the slope, and the
// stones hung out over the river bank). `x0..x1` the slope, `dir` 1 rising east, -1 rising west.
export function rampPiece(x0, x1, dir) {
  return piece(`sv:ramp:${x0}`, [x0 - 6, SQ - 6, x1 + 6, LANE + 6], (P) => {
    // (its foot a slab's lip, 5 deep, never thinning to a sliver lying on the lane: the player 2026-12-06)
    const top = lineAlong(x0, x1, 12).map(([x, y]) => [x, Math.min(y, LANE - 4)]);
    const wedge = poly([...top, [x1, LANE + 1], [x0, LANE + 1]]);
    P.add(wedge, lin(0, SQ, 0, LANE, [[0, STONE.lt], [1, STONE.sh]]), true, { lw: 1.6 });
    // slabs: each a soft step of the slope, lit along its top edge
    const n = 4;
    for (let i = 0; i < n; i++) {
      const a = lerp(x0, x1, i / n);
      const b = lerp(x0, x1, (i + 1) / n);
      const slab = poly([[a + 1, groundY(a) + 0.5], [b - 1, groundY(b) + 0.5], [b - 1, LANE + 1], [a + 1, LANE + 1]]);
      P.detail(slab, lin(0, SQ, 0, LANE, [[0, mixHex(STONE.lt, STONE.hi, i % 2 ? 0.2 : 0.5)], [1, STONE.base]]), { clip: wedge });
      P.band([wedge, slab], [[a + 2, groundY(a) + 1.5], [b - 2, groundY(b) + 1.5]], 1.4, rgba('#ffffff', 0.85), { n: 3 });
    }
    P.stroke(top, rgba(STONE.deep, 0.5), 1.1);
  }, { out: OUT, lw: 1.6 });
}
// A rounded end stone closing the square's wall at the top of each ramp: flush with the square's floor (nothing
// stands up above where you walk), down to the wall's foot.
export function endStonePiece(x) {
  return piece(`sv:endstone:${x}`, [x - 14, SQ - 4, x + 14, WALL_FOOT + 4], (P) => {
    const st = poly([[x - 11, WALL_FOOT], ...cr([[x - 11, SQ + 6], [x - 7, SQ + 0.5], [x + 7, SQ + 0.5], [x + 11, SQ + 6]], false, 3), [x + 11, WALL_FOOT]]);
    P.add(st, lin(x - 11, 0, x + 11, 0, [[0, STONE.hi], [0.5, STONE.lt], [1, STONE.sh]]), true, { lw: 1.6 });
    P.band(st, [[x - 7, SQ + 2], [x + 6, SQ + 2]], 1.8, rgba('#ffffff', 0.85));
    for (const y of [SQ + 20, SQ + 36]) P.stroke([[x - 10, y], [x + 10, y]], rgba(STONE.deep, 0.4), 1, { clip: st });
  }, { out: OUT, lw: 1.6 });
}

// ---------- The lane's own marks ----------
// So the long lane never reads as one stamped strip (2026-12-02, polish): doormats at the doors (Malvina's says GO
// AWAY), cart ruts worn down the road from Coinbridge to the farm, a rain puddle with the sky in it, a chalk
// hopscotch and doodles by the welcome arch where the kids play, stones worn smooth in front of the stalls, and
// little flowers pushing up between the cobbles. All of it lies flat on the lane (nothing stands up or floats).
// Painted in the same stretches as the lanes, from LANE_BITS (layout.js).
export function laneBitsPiece(x0, x1, seed, bits) {
  return piece(`sv:lanebits:${x0}:${x1}`, [x0 - 40, SQ - 8, x1 + 40, LANE + 50], (P) => {
    const r = rng(seed);
    const y0 = (x) => groundY(x);
    for (const b of bits) {
      if (b.x != null && (b.x < x0 - 40 || b.x > x1 + 40)) continue;
      if (b.kind === 'mat') {
        const y = y0(b.x) + 3;
        const mat = poly(cr([[b.x - 15, y], [b.x + 15, y], [b.x + 17, y + 6], [b.x - 17, y + 6]], true, 2));
        P.add(mat, b.dark ? '#5a4a6e' : lin(0, y, 0, y + 6, [[0, '#e8c070'], [1, '#c8984a']]), true, { lw: 1.2 });
        for (let k = -12; k <= 12; k += 3) P.stroke([[b.x + k, y + 1], [b.x + k * 1.08, y + 5]], b.dark ? 'rgba(255,255,255,0.15)' : 'rgba(140,90,40,0.35)', 0.8);
        if (b.text) P.items.push({ line: false, draw: (ctx) => {
          ctx.font = '900 4px Nunito, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#ff9ec0';
          ctx.fillText(b.text, b.x, y + 3.2);
        } });
      } else if (b.kind === 'ruts') {
        for (const dy of [12, 26]) {
          const pts = [];
          for (let x = Math.max(b.x0, x0); x <= Math.min(b.x1, x1); x += 12) pts.push([x, y0(x) + dy + Math.sin(x / 60) * 1.2]);
          if (pts.length > 1) {
            P.stroke(pts, 'rgba(150,100,70,0.22)', 4);
            P.stroke(pts.map(([x, y]) => [x, y - 1.6]), 'rgba(255,240,220,0.3)', 1);
          }
        }
      } else if (b.kind === 'puddle') {
        const y = y0(b.x) + 18;
        const pd = poly(cr([[b.x - 24, y], [b.x - 14, y - 4], [b.x + 6, y - 5], [b.x + 22, y - 2], [b.x + 20, y + 4], [b.x - 4, y + 5], [b.x - 20, y + 4]], true, 3));
        P.add(pd, lin(0, y - 5, 0, y + 5, [[0, '#d8f0ff'], [1, '#9ccbe8']]), true, { lw: 1, lc: '#8aa8c0' });
        P.detail(ell(b.x - 6, y - 1, 8, 1.2), rgba('#ffffff', 0.8), { clip: pd });
        P.detail(ell(b.x + 10, y + 1.5, 4, 0.8), rgba('#ffffff', 0.6), { clip: pd });
      } else if (b.kind === 'chalk') {
        // a hopscotch, a sun and a little Mochi doodle, in pastel chalk
        const y = y0(b.x) + 22;
        const chalk = (pts, c) => P.stroke(pts, c, 1.1);
        for (let k = 0; k < 6; k++) {
          const cx = b.x + k * 9;
          const w = k === 2 || k === 4 ? 2 : 1;
          for (let j = 0; j < w; j++) {
            const cy = y + (w === 2 ? (j ? 5 : -5) : 0);
            chalk([[cx - 4, cy - 4], [cx + 4, cy - 4], [cx + 4, cy + 4], [cx - 4, cy + 4], [cx - 4, cy - 4]], 'rgba(255,255,255,0.75)');
          }
        }
        const sx = b.x - 22;
        P.stroke(cr([[sx - 5, y], [sx, y - 5], [sx + 5, y], [sx, y + 5], [sx - 5, y]], true, 4), 'rgba(255,220,120,0.85)', 1.1);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          chalk([[sx + Math.cos(a) * 7, y + Math.sin(a) * 6], [sx + Math.cos(a) * 10, y + Math.sin(a) * 8.5]], 'rgba(255,220,120,0.85)');
        }
        const mx = b.x + 66;
        P.stroke(cr([[mx - 7, y + 4], [mx - 7, y - 1], [mx - 3, y - 5], [mx + 3, y - 5], [mx + 7, y - 1], [mx + 7, y + 4], [mx - 7, y + 4]], true, 3), 'rgba(255,170,200,0.85)', 1.1);
        chalk([[mx - 3, y], [mx - 2, y + 0.6]], 'rgba(255,170,200,0.85)');
        chalk([[mx + 2, y], [mx + 3, y + 0.6]], 'rgba(255,170,200,0.85)');
      } else if (b.kind === 'worn') {
        for (let k = 0; k < 8; k++) {
          const x = b.x + (r() - 0.5) * 60;
          const y = y0(x) + 8 + r() * 26;
          P.detail(ell(x, y, 8 + r() * 3, 3.6), rgba('#fffaf0', 0.45));
        }
      }
    }
    // little flowers pushing up between the cobbles, here and there
    for (let x = x0 + 30 + r() * 80; x < x1 - 10; x += 90 + r() * 180) {
      const y = y0(x) + 12 + Math.floor(r() * 3) * 13.5;
      P.add(ell(x - 2, y + 1, 2.4, 1.2, -0.5), GRASS[2], true, { lw: 0.6, lc: GRASS[4] });
      P.add(ell(x + 2, y + 1, 2.4, 1.2, 0.5), GRASS[3], true, { lw: 0.6, lc: GRASS[4] });
      flower(P, x, y - 1.5, 1.4, ['#ffffff', PETAL[1], '#fff2a8', '#e6dcff'][Math.floor(r() * 4)]);
    }
  }, { out: OUT, lw: 1.2 });
}
