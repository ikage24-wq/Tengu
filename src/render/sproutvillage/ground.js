// Sprout Village's shared paints (its colours, a flower, a tuft, the grass lip) and the mill stream with its footbridge
// (2026-12-02, the redraw to the Manor's quality; the hill under the lane is hill.js since 2026-12-16).
// Sprout's own look: a warm spring morning, cream and honey and blossom pink, soft greens; ink is a soft plum,
// never near-black (CLAUDE.md, outlines).
import { lerp, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece } from '../bossart/kit.js';

// The ground line, the stream, the bridge and the square, read from the map (layout.js).
import { groundY, RIVER, WATER_Y, BRIDGE, WIDTH, GROUND, SQUARE } from './layout.js';
export { groundY, RIVER, WATER_Y, BRIDGE, WIDTH, GROUND, SQUARE };
// Market Lane's height (the stream and its bridge lie along it), and the square's.
export const LANE = groundY(RIVER[0]);
export const SQ = groundY(SQUARE[0]);

export const OUT = '#52304e';
export const COB = { hi: '#fff8ee', lt: '#fbe8d2', base: '#f2d4b4', sh: '#dcb48e', deep: '#b98d68', gap: '#c99d78' };
export const SOIL = ['#e8ac74', '#c07c50', '#a4604c', '#80485a', '#5e3656'];
export const STONE = { hi: '#fffaff', lt: '#f2e8f6', base: '#e2d4ea', sh: '#c4b0d2', deep: '#9c86b0', gap: '#b8a4c8' };
export const GRASS = ['#eafcac', '#a8e070', '#62be68', '#34906a', '#1e5e58'];
export const WOOD = ['#ffe8bc', '#f0bc7c', '#cc8850', '#965440', '#5c3238'];
export const PETAL = ['#fff6f8', '#ffd0e2', '#ff9ec4', '#ec6ca2', '#a83c78'];
export const SKYW = ['#d8f6ff', '#a8e4f2', '#78c8e0', '#4ea6c8', '#2e7ea6'];

// A small seeded random, so every piece paints the same every time.
export function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
export const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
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

// ---------- The river and its banks ----------
// The cut between the lanes: earthy banks with moss and pebbles sloping down to the riverbed (the water is drawn
// live, in front of the bed and behind the bridge).
// (the ground you'd stand on in it, and a little under: just where the game's own water ends, render/water.js)
export const RIVER_BED = (() => {
  const out = [];
  for (let x = RIVER[0] - 8; x <= RIVER[1] + 8; x += 6) out.push([x, groundY(x) + 9.6 * Math.min(1, Math.max(0, groundY(x) - LANE) / 14)]);
  return out;
})();
export function riverBedPiece() {
  const [x0, x1] = RIVER;
  const pc = piece('sv:riverbed', [x0 - 30, LANE - 30, x1 + 30, LANE + 70], (P) => {
    const hole = poly(RIVER_BED);
    // the bank's edge, then the bed
    P.detail(poly(ribbon(RIVER_BED, (u) => 15 * Math.sin(u * Math.PI) ** 0.5, { n: 40, caps: false })), SOIL[4]);
    P.detail(hole, lin(0, LANE, 0, LANE + 44, [[0, SOIL[2]], [1, SOIL[4]]]));
    // smooth pebbles all along the bottom, some half under
    const r = rng(41);
    for (let i = 0; i < 40; i++) {
      const [bx, by] = RIVER_BED[Math.floor(5 + r() * (RIVER_BED.length - 10))];
      const x = bx + (r() - 0.5) * 8;
      const y = by + 1 - r() * 5;
      const w = 3.4 + r() * 4.6;
      P.add(ell(x, y, w, w * 0.64), lin(0, y - w * 0.6, 0, y + w * 0.6, [[0, STONE.hi], [0.5, STONE.base], [1, STONE.deep]]), true, { lw: 1.1, lc: SOIL[4] });
    }
    for (const s of [-1, 1]) {
      const bx = s < 0 ? x0 : x1;
      const bank = RIVER_BED.filter(([x, y]) => (x - bx) * -s < 34 && (x - bx) * -s > -8 && y < LANE + 34);
      P.detail(poly(ribbon(bank, () => 7, { n: 14 })), GRASS[2]);
      P.stroke(bank.map(([x, y]) => [x - s * 1.6, y - 1.6]), GRASS[1], 2);
      for (let k = 0; k < 3; k++) {
        const [fx, fy] = bank[Math.min(bank.length - 1, 2 + k * 3)];
        for (const a of [-0.9, -0.3, 0.3, 0.9]) {
          const tip = [fx + Math.sin(a) * 9, fy - Math.cos(a) * 10];
          P.add(poly(ribbon([[fx, fy + 1], [lerp(fx, tip[0], 0.5), lerp(fy, tip[1], 0.5) - 1], tip], (u) => 2.4 * (1 - u) + 0.3, {})), GRASS[1], true, { lw: 0.8, lc: GRASS[4] });
        }
      }
    }
  }, { out: OUT, lw: 0 });
  pc.plant = false;
  return pc;
}

// ---------- The footbridge ----------
// A gentle arch of honey planks on two trestles, rope rails between turned posts, a little lantern at its middle.
// Its deck lies on the map's bridge (flat the whole way, so it arches only in its rails).
export function bridgePiece() {
  const [x0, x1] = BRIDGE;
  return piece('sv:bridge', [x0 - 12, LANE - 60, x1 + 12, LANE + 50], (P) => {
    // the trestles under it, into the water
    for (const tx of [x0 + 56, x1 - 56]) {
      for (const dx of [-7, 7]) {
        const leg = rect(tx + dx - 3, LANE + 6, 6, 25);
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
