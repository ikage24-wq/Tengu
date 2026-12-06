// Moonleaf Grove's pieces (index.js places them where layout.js says), every one drawn new for the Grove (the player,
// 2026-12-06: "never reuse props and drawings for now, always create new hd ones"): the ground of Lantern Lane, the
// Moon Tree's lap and the Rune Garden, the two great roots you walk up, the Moon Tree (its trunk, its boughs, its crown
// and the crown's lookout), the tree home and the glowcap home on its boughs, Nim's Spells, Yuzu's house, Celeste's
// house, the Mage Tower, the Starchime Tower, the moon dial, Posy's board, the CANDLE CROSSING sign, Nim's
// lost-and-found board, the stove, the craft bench, the capsule machine's body, the ropes and ladders, the lanterns,
// the loose candles, the three doors and the gathering spots' places. Each is painted once (bossart/kit.js pieces), at
// the softer standard: thin soft outlines in each thing's own tone (never near-black), no blob rows, small detail
// without outlines. Local y 0 is the floor line; whatever stands on a floor runs on below it so the painter can plant
// it (cut at the floor, no bottom outline).
import { TAU, lerp, poly, ell, lin, rad, rgba, mixHex, ribbon, piece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterSign, letterWords } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { curve } from '../windycanyon/pieces.js';
import { SIZE } from './layout.js';

// the Grove's own colours, light to deep
export const MOSS = ['#effff6', '#c6f0da', '#94d6b8', '#64ae92', '#3f806e'];
export const EARTH = ['#ece6fb', '#c8bcec', '#9e90d2', '#7666ac', '#524682'];
export const STONE = ['#ffffff', '#efecfb', '#d4cef0', '#aea4d4', '#7c72a8'];
export const BARK = ['#ece4f8', '#c0b0e0', '#9682c2', '#6c5a9e', '#4a3e74'];
export const LEAF = ['#e8eeff', '#b0bef6', '#7e8ee2', '#5a64c2', '#3e4692'];
export const WOOD = ['#fff2e0', '#ecca9e', '#cc9e74', '#a07258', '#725242'];
export const CAP = ['#f8eeff', '#e0caff', '#bc9cf2', '#9070d2', '#664aa0'];
export const WAX = ['#fffef6', '#fff4dc', '#f6e0bc', '#dcbe98', '#b29a7c'];
export const FOX = ['#fff2ea', '#ffc6aa', '#f2906e', '#ca6650', '#92463c'];
export const NIGHT = ['#f0f2ff', '#bcc4f2', '#7e88d2', '#545aaa', '#383c7a'];
export const WATER = ['#f2fcff', '#c8eeff', '#90d4f4', '#5ea8d8', '#3e78a8'];
export const BRASS = ['#fff8d4', '#ffe08c', '#ecba56', '#c08a40', '#80602e'];
export const IRON = ['#f2f0fa', '#cdc8e0', '#a09ab8', '#746c90', '#504a68'];
export const ROSE = ['#fff2f6', '#ffd2e2', '#f6a4c2', '#d6789c', '#a05676'];
export const CRYSTAL = ['#ffffff', '#e4f6ff', '#b4e2ff', '#7cbcec', '#5a8cc8'];
// (the Grove's ink: a soft violet, never near-black)
export const INK = '#6a5a98';
const box = (x, y, w, h, r = 6) => soft([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const rectP = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const vgrad = (y0, y1, c) => lin(0, y0, 0, y1, [[0, c[1]], [0.55, c[2]], [1, c[3]]]);
const sideLit = (x0, x1, c) => lin(x0, 0, x1, 0, [[0, c[1]], [0.5, c[2]], [1, c[3]]]);
const arch = (x0, x1, y, top, n = 10) => {
  const pts = [[x0, y]];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI;
    pts.push([(x0 + x1) / 2 + Math.cos(a) * (x1 - x0) / 2, top + (x1 - x0) / 2 + Math.sin(a) * (x1 - x0) / 2]);
  }
  pts.push([x1, y]);
  return pts;
};
// A round-topped door (its foot at y 0): planks, a round knob, a lit rim.
function door(P, x, w, h, c = WOOD) {
  const d = poly(arch(x - w / 2, x + w / 2, 0, -h));
  P.add(d, vgrad(-h, 0, c), true, { lw: 1, lc: c[4] });
  for (const dx of [-w / 6, w / 6]) P.stroke([[x + dx, -h + w / 2 + 2], [x + dx, -2]], rgba(c[4], 0.28), 0.9, { clip: d });
  P.detail(ell(x + w * 0.28, -h * 0.45, 2.2, 2.2), BRASS[2]);
  P.band(d, arch(x - w / 2 + 2, x + w / 2 - 2, 0, -h + 2).slice(1, -1), 1.6, rgba(c[0], 0.6));
}
// A lit window (its middle at x, y): a soft warm pane in a frame, a cross of glazing bars.
function window(P, x, y, w, h, frame = WOOD, round = false) {
  const f = round ? ell(x, y, w / 2 + 3, h / 2 + 3) : box(x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6, 4);
  P.add(f, vgrad(y - h / 2, y + h / 2, frame), true, { lw: 0.9, lc: frame[4] });
  const g = round ? ell(x, y, w / 2, h / 2) : box(x - w / 2, y - h / 2, w, h, 3);
  P.detail(g, rad(x, y + h * 0.2, Math.max(w, h), [[0, '#fff6d4'], [0.6, '#ffd890'], [1, '#e8a868']]));
  P.stroke([[x, y - h / 2], [x, y + h / 2]], rgba(frame[3], 0.8), 1.2, { clip: g });
  P.stroke([[x - w / 2, y], [x + w / 2, y]], rgba(frame[3], 0.8), 1.2, { clip: g });
}

// ---------- the ground ----------
// The ground under the whole town, its top following the terrain (`top(x)`): violet earth under a moss turf, painted by
// district: Lantern Lane's moonstone path, the Moon Tree's lap (the tree's own root wood showing through the moss), the
// Rune Garden's soft moss with pale stepping slabs. No outline of its own: the strips meet seamlessly.
export function groundPiece(x0, x1, bottom, top, lap, gy) {
  return piece(`mg:ground:${x0}:${x1}:${bottom}`, [x0 - 8, (lap?.y ?? gy) - 40, x1 + 8, bottom + 2], (P) => {
    const r = rng(x0 + 17);
    const pts = [];
    for (let x = x0 - 6; x <= x1 + 6; x += 6) pts.push([x, top(x)]);
    const land = poly([...pts, [x1 + 6, bottom], [x0 - 6, bottom]]);
    P.add(land, lin(0, gy - 60, 0, bottom, [[0, EARTH[1]], [0.3, EARTH[2]], [1, EARTH[3]]]), false);
    // soft strata in the earth, wandering
    for (let y = gy + 34; y < bottom; y += 28 + r() * 12) P.band(land, [[x0 - 6, y], [lerp(x0, x1, 0.3), y + 4 * r()], [lerp(x0, x1, 0.7), y - 3 * r()], [x1 + 6, y + 1]], 5, rgba(EARTH[0], 0.16));
    // the top surface, by district
    const band = poly([...pts, ...pts.slice().reverse().map(([x, y]) => [x, y + 16])]);
    P.detail(band, lin(0, gy - 4, 0, gy + 16, [[0, MOSS[1]], [1, MOSS[2]]]));
    for (const [kx0, kx1, kind] of districts(lap)) {
      const a = Math.max(x0 - 6, kx0);
      const b = Math.min(x1 + 6, kx1);
      if (b <= a) continue;
      const strip = { clip: [band, rectP(a, (lap?.y ?? gy) - 80, b - a, gy - (lap?.y ?? gy) + 140)] };
      if (kind === 'lane') {
        // the moonstone path: long pale slabs set in the moss, each its own length, soft joints and a lit edge
        let x = a + 4;
        while (x < b) {
          const w = 46 + r() * 38;
          const y = top(x);
          const s = soft([[x, y + 3], [x + w, y + 3], [x + w - 2, y + 11], [x + 2, y + 11]], 3);
          P.detail(s, lin(0, y + 3, 0, y + 11, [[0, STONE[1]], [1, STONE[3]]]), strip);
          P.stroke([[x + 3, y + 4], [x + w - 4, y + 4]], rgba(STONE[0], 0.9), 1, strip);
          x += w + 6 + r() * 8;
        }
      } else if (kind === 'lap') {
        // the tree's lap: thin roots lying along the surface under the moss, long and low, lit on top
        for (let x = a + 40; x < b; x += 170 + r() * 110) {
          const w = 90 + r() * 70;
          const y = top(x);
          P.band(strip.clip, [[x, y + 7], [x + w * 0.5, y + 5.5], [x + w, y + 7.5]], (u) => 2.4 * Math.sin(Math.PI * u), rgba(BARK[2], 0.55));
          P.band(strip.clip, [[x + 6, y + 5.6], [x + w * 0.5, y + 4.2], [x + w - 6, y + 6]], (u) => 0.9 * Math.sin(Math.PI * u), rgba(BARK[0], 0.6));
        }
      } else {
        // the Rune Garden: soft moss, a few pale stepping slabs at their own spacing
        for (let x = a + 30; x < b; x += 150 + r() * 140) {
          const w = 28 + r() * 16;
          const y = top(x);
          P.detail(curve([[x, y + 5], [x + w * 0.5, y + 3], [x + w, y + 5], [x + w * 0.5, y + 10]]), lin(0, y + 3, 0, y + 10, [[0, STONE[1]], [1, STONE[3]]]), strip);
        }
      }
    }
    // the moss's soft hanging edge over the earth: one wavy line, never a row of lumps
    const lip = pts.map(([x, y]) => [x, y + 15 + Math.sin(x * 0.045) * 2.2 + Math.sin(x * 0.013) * 1.6]);
    P.detail(poly([...pts.map(([x, y]) => [x, y + 10]), ...lip.slice().reverse()]), MOSS[2]);
    P.stroke(lip, rgba(MOSS[4], 0.35), 1.1);
    P.band(land, pts.map(([x, y]) => [x, y + 1.5]), 3, rgba('#ffffff', 0.55));
    P.stroke(pts.map(([x, y]) => [x, y + 0.5]), rgba(MOSS[4], 0.5), 1.1);
  }, { out: MOSS[4], lw: 1 });
}
function districts(lap) {
  if (!lap) return [[-1e5, 1e5, 'lane']];
  return [[-1e5, lap.x0 - 120, 'lane'], [lap.x0 - 120, lap.x1 + 120, 'lap'], [lap.x1 + 120, 1e5, 'garden']];
}
// The Moon Tree's roots in the face of its lap (the raised plaza, x0..x1 at y, the lane below at gy): great roots
// running out from under the trunk and diving down into the earth, each its own bend and thickness, emerging just under
// the moss's lip and fading into the earth as they go down.
export function lapPiece(x0, x1, y, gy) {
  const mid = (x0 + x1) / 2;
  return piece(`mg:lap:${x0}:${x1}:${y}:${gy}`, [x0 - 40, y - 60, x1 + 40, gy + 140], (P) => {
    // the roots coming out from under the trunk's foot (their starts tucked up behind its moss, which is planted over
    // them): two big ones spreading out and diving, two small ones going straight down
    const roots = [];
    for (const s of [-1, 1]) {
      roots.push([[[mid + s * 40, y - 24], [mid + s * 110, y + 26], [mid + s * 230, y + 54], [mid + s * 350, y + 94], [mid + s * 420, y + 150]], (u) => 11 + 29 * (1 - u) ** 1.5]);
    }
    roots.push([[[mid - 26, y - 12], [mid - 40, y + 60], [mid - 60, y + 150]], (u) => 18 - u * 10]);
    roots.push([[[mid + 36, y - 12], [mid + 56, y + 60], [mid + 84, y + 150]], (u) => 16 - u * 9]);
    // (one paint for all of them: one piece of wood)
    const wood = lin(0, y + 10, 0, y + 150, [[0, BARK[1]], [0.5, BARK[2]], [1, BARK[3]]]);
    const shapes = roots.map(([line, w]) => poly(ribbon(line, w, { n: 24 })));
    roots.forEach(([line, w], i) => {
      const sh = shapes[i];
      P.add(sh, wood, true, { lw: 1.2, lc: BARK[4] });
      P.band(sh, line.map(([x, yy]) => [x, yy - 3]), (u) => w(u) * 0.35, rgba(BARK[0], 0.4), { blur: 1.5 });
      P.band(sh, line.map(([x, yy]) => [x, yy + 5]), (u) => w(u) * 0.4, rgba(BARK[4], 0.25), { blur: 2 });
    });
  }, { out: BARK[4], lw: 1.2, fade: [gy - 10, gy + 110, 1] });
}
// One of the two great roots you walk up into the tree's lap (its foot at x0,y0 on the lane or the garden, its head at
// x1,y1 on the lap; world units): a long bark root, its back the walking slope, moss along the top, its far end diving
// into the earth past the foot. Drawn whole: it is the floor.
export function rootPiece(x0, x1, y0, y1) {
  const lo = y0 > y1 ? x0 : x1;
  const hi = y0 > y1 ? x1 : x0;
  const yl = Math.max(y0, y1);
  const yh = Math.min(y0, y1);
  const s = Math.sign(hi - lo);
  return piece(`mg:root:${x0}:${x1}:${y0}:${y1}`, [Math.min(lo, hi) - 140, yh - 30, Math.max(lo, hi) + 140, yl + 80], (P) => {
    const span = Math.abs(hi - lo);
    // the root's back: the slope itself, running on into the lap and diving past the foot into the earth
    const back = [[hi + s * 134, yh + 44], [hi + s * 96, yh + 12], [hi + s * 40, yh + 1], [hi, yh], [lo, yl], [lo - s * 60, yl + 26], [lo - s * 110, yl + 64]];
    const belly = [[lo - s * 90, yl + 72], [lo - s * 30, yl + 52], [lo + s * span * 0.5, (yh + yl) / 2 + 58], [hi + s * 10, yh + 64], [hi + s * 84, yh + 64], [hi + s * 118, yh + 62]];
    const body = curve([...back, ...belly]);
    P.add(body, lin(0, yh, 0, yl + 70, [[0, BARK[1]], [0.5, BARK[2]], [1, BARK[3]]]), true, { lw: 1.2, lc: BARK[4] });
    // its grain: long strokes running the root's length
    for (const d of [16, 30, 44]) P.stroke([[hi + s * 110, yh + d + 14], [hi + s * 50, yh + d], [hi, yh + d - 2], [lo, yl + d - 4], [lo - s * 70, yl + d + 24]], rgba(BARK[4], 0.2), 1.1, { clip: body });
    P.stroke([[hi + s * 80, yh + 14], [hi + s * 30, yh + 8], [hi, yh + 7], [lo, yl + 6]], rgba(BARK[0], 0.5), 1.4, { clip: body });
    // moss along its back, thick near the lap, thinning down the slope
    const moss = poly([...[[hi + s * 120, yh - 1], [hi, yh - 1], [lo, yl - 1], [lo - s * 40, yl + 10]], ...[[lo - s * 30, yl + 14], [lo + s * span * 0.3, lerp(yl, yh, 0.3) + 10], [hi, yh + 14], [hi + s * 120, yh + 13]]]);
    P.detail(moss, lin(0, yh, 0, yl + 14, [[0, MOSS[1]], [1, MOSS[2]]]), { clip: body });
    P.stroke([[hi + s * 70, yh + 6], [hi + s * 30, yh + 1.5], [hi, yh + 0.5], [lo, yl + 0.5]], rgba('#ffffff', 0.6), 1.6, { clip: body });
    // a little knot on its flank
    const kx = lerp(lo, hi, 0.45);
    const ky = lerp(yl, yh, 0.45) + 36;
    P.detail(ell(kx, ky, 9, 6, -0.3 * s), BARK[3], { clip: body });
    P.stroke([[kx - 6, ky - 4], [kx + 5, ky - 6]], rgba(BARK[0], 0.6), 1, { clip: body });
  }, { out: BARK[4], lw: 1.2 });
}

// ---------- the Moon Tree ----------
// (its trunk, boughs and crown are one tree to the tips check: grown out of each other, never stuck on)
const tree = (pc) => ((pc.family = 'mg:moontree'), pc);
// Its trunk (its foot at 0,0 on the lap, `h` up to the saddle in its fork, the lookout's floor): root flares spreading out
// onto the lap and planted in it, a waist, then the trunk opening into two great limbs that climb into the crown, the
// mossy saddle between them; long fluted bark that twists a little as it climbs, a bark collar where each bough leaves
// (`boughs`: [side, y] each, its top the bough's floor), one knot hollow (a candle naps in it: its glow is live).
export const TRUNK = { hollows: [[-10, -200, 15, 23]] };
// the trunk's half width and its middle at a height (`t` 0 at its foot, 1 at the saddle), eased between keyframes
const TRUNK_K = [[0, 1.9, 0], [0.06, 1.3, 0], [0.16, 1.06, -3], [0.3, 1, -5], [0.5, 1.04, -1], [0.66, 1.1, 4], [0.82, 1.26, 3], [0.94, 1.5, 0], [1, 1.66, 0]];
function trunkAt(t) {
  let i = 0;
  while (i < TRUNK_K.length - 2 && t > TRUNK_K[i + 1][0]) i++;
  const [t0, w0, c0] = TRUNK_K[i];
  const [t1, w1, c1] = TRUNK_K[i + 1];
  const u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
  const e = u * u * (3 - 2 * u);
  return [lerp(w0, w1, e), lerp(c0, c1, e)];
}
export function trunkPiece(h, half, boughs = []) {
  return tree(piece(`mg:trunk:${h}:${half}:${boughs.join(';')}`, [-275, -h - 200, 275, 44], (P) => {
    // one side's edge at a height: the trunk's own width, its root flare at the foot, its collar where a bough leaves
    const edge = (y, s) => {
      const [m, c] = trunkAt(-y / h);
      let x = m * half + (-y < 60 ? 96 * Math.exp(Math.min(0, y) / 16) : 0);
      for (const [bs, by] of boughs) if (bs === s && y > by && y < by + 110) x += 24 * Math.sin((Math.PI * (y - by)) / 110) ** 1.3;
      return c + s * x;
    };
    // the two great limbs climbing out of the fork into the crown, each bending its own way and thinning as it goes
    // (painted first: the trunk's own fill runs over their roots, so the three read as one piece of wood)
    const fill = lin(-half * 1.6, 0, half * 1.6, 0, [[0, BARK[1]], [0.38, BARK[2]], [0.78, BARK[3]], [1, mixHex(BARK[3], BARK[4], 0.5)]]);
    const limbs = [
      [[[-50, -h + 50], [-104, -h - 16], [-160, -h - 72], [-204, -h - 125], [-226, -h - 178]], (u) => 40 - u * 24],
      [[[54, -h + 50], [112, -h - 13], [170, -h - 66], [214, -h - 117], [238, -h - 167]], (u) => 38 - u * 22],
    ];
    const limbShapes = limbs.map(([line, w]) => P.add(poly(ribbon(line, w, { n: 8 })), fill, true, { lw: 1.4, lc: BARK[4] }));
    const right = [];
    for (let y = 26; y > -h; y -= 10) right.push([edge(y, 1), y]);
    const left = right.map(([, y]) => [edge(y, -1), y]).reverse();
    const shape = curve([...right, [edge(-h, 1), -h + 6], [edge(-h, -1), -h + 6], ...left, [0, 40]]);
    P.add(shape, fill, true, { lw: 1.4, lc: BARK[4] });
    // the limbs' grain and their shaded undersides
    for (const [i, [line, w]] of limbs.entries()) {
      const s = i ? 1 : -1;
      for (const d of [-0.45, 0.1, 0.55]) P.band(limbShapes[i], line.map(([x, y], k) => [x + d * w(k / 4) * 1.6, y + d * 6]), (q) => 0.5 + 1.2 * Math.sin(Math.PI * q), rgba(BARK[4], 0.24));
      P.band(limbShapes[i], line.map(([x, y], k) => [x + s * w(k / 4) * 0.7, y + 6]), (q) => 6 + 6 * Math.sin(Math.PI * q), rgba(BARK[4], 0.26), { blur: 2 });
      P.band(limbShapes[i], line.map(([x, y], k) => [x - s * w(k / 4) * 0.7, y - 4]), (q) => 2 + 3 * Math.sin(Math.PI * q), rgba(BARK[0], 0.35), { blur: 1.5 });
    }
    // moonlight down its left side, shade down its right, deeper under each collar
    const side = (s, k) => right.filter(([, y]) => y < -20 && y > -h + 30).map(([, y]) => [edge(y, s) - s * k, y]);
    P.band(shape, side(-1, 14), 16, rgba(BARK[0], 0.32), { blur: 3 });
    P.band(shape, side(1, 16), 22, rgba(BARK[4], 0.26), { blur: 3 });
    for (const [bs, by] of boughs) P.band(shape, [[bs * half * 0.2, by + 8], [bs * half * 0.9, by + 30], [bs * (half + 20), by + 90]], 18, rgba(BARK[4], 0.22), { blur: 4 });
    // the bark: long flutes, each its own length, twisting a little as they climb; a lit lip beside each on the moon side
    const r = rng(h + 5);
    for (let i = 0; i < 13; i++) {
      const u = -0.92 + (i / 12) * 1.84 + (r() - 0.5) * 0.06;
      const y0 = -6 - r() * 50;
      const y1 = -h + 30 + r() * 120;
      const pts = [];
      for (let y = y0; y > y1; y -= 14) {
        const [m, c] = trunkAt(-y / h);
        pts.push([c + u * m * half * 0.94 + Math.sin(y * 0.011 + i) * 5, y]);
      }
      if (pts.length < 3) continue;
      P.band(shape, pts, (q) => 0.6 + 1.7 * Math.sin(Math.PI * q), rgba(BARK[4], 0.26));
      if (u < 0.3) P.band(shape, pts.map(([x, y]) => [x - 3, y]), (q) => 0.4 + 1.1 * Math.sin(Math.PI * q), rgba(BARK[0], 0.3));
    }
    // the hollow: a worn knot, its rolled lip lit on top, warm inside where a candle naps
    for (const [hx, hy, rx, ry] of TRUNK.hollows) {
      const lip = curve([[hx, hy - ry - 9], [hx + rx + 6, hy - ry * 0.2], [hx + rx + 3, hy + ry * 0.7], [hx, hy + ry + 7], [hx - rx - 4, hy + ry * 0.6], [hx - rx - 7, hy - ry * 0.3]]);
      P.add(lip, lin(0, hy - ry, 0, hy + ry, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 1.1, lc: BARK[4] });
      const hole = curve([[hx, hy - ry], [hx + rx, hy - ry * 0.2], [hx + rx * 0.8, hy + ry * 0.7], [hx, hy + ry], [hx - rx * 0.8, hy + ry * 0.6], [hx - rx, hy - ry * 0.3]]);
      P.detail(hole, lin(0, hy - ry, 0, hy + ry, [[0, '#3a3068'], [0.6, '#5a4278'], [1, '#9a6a78']]));
      P.band(lip, [[hx - rx - 3, hy], [hx - rx * 0.6, hy - ry - 3], [hx + rx * 0.5, hy - ry - 4], [hx + rx + 2, hy - ry * 0.3]], 2.2, rgba(BARK[0], 0.75));
      // the napping candle at its bottom
      const cb = hy + ry - 3;
      P.add(soft([[hx - 4, cb], [hx - 4, cb - 11], [hx + 4, cb - 11], [hx + 4, cb]], 2.5), sideLit(hx - 4, hx + 4, WAX), true, { lw: 0.8, lc: WAX[4], clip: hole });
      P.add(curve([[hx, cb - 19], [hx + 2.6, cb - 14], [hx, cb - 11.5], [hx - 2.6, cb - 14]]), '#ffc860', false, { clip: hole });
    }
    // moss round its foot and over the root flares, its top edge wandering
    const mossTop = [];
    for (let x = -230; x <= 230; x += 20) mossTop.push([x, -10 - 22 * Math.exp(-((x / 120) ** 2)) + Math.sin(x * 0.05) * 3]);
    P.detail(curve([...mossTop, [236, 30], [-236, 30]]), lin(0, -34, 0, 10, [[0, MOSS[1]], [1, MOSS[2]]]), { clip: shape });
    P.stroke(mossTop, rgba(MOSS[0], 0.7), 1.2, { clip: shape });
    // the lookout: a little plank deck laid across the fork (its top the lookout's floor), two struts under its ends
    // braced on the trunk, moss creeping over its boards in two places
    const dw = edge(-h, 1) + 46;
    for (const s of [-1, 1]) P.add(poly(ribbon([[s * (dw - 16), -h + 14], [s * (edge(-h + 70, 1) - 6), -h + 70]], () => 3.6)), sideLit(-4, 4, WOOD), true, { lw: 1, lc: WOOD[4] });
    const deck = soft([[-dw, -h], [dw, -h], [dw - 4, -h + 21], [-dw + 4, -h + 21]], 6);
    P.add(deck, lin(0, -h, 0, -h + 21, [[0, WOOD[1]], [0.3, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.2, lc: WOOD[4] });
    const rd = rng(h + 11);
    for (let x = -dw + 30 + rd() * 20; x < dw - 20; x += 34 + rd() * 22) P.stroke([[x, -h + 5], [x + 1, -h + 20]], rgba(WOOD[4], 0.35), 1, { clip: deck });
    P.stroke([[-dw + 4, -h + 4.5], [dw - 4, -h + 4.5]], rgba(WOOD[4], 0.3), 1, { clip: deck });
    P.stroke([[-dw + 5, -h + 1], [dw - 5, -h + 1]], rgba('#ffffff', 0.6), 1.3, { clip: deck });
    for (const [mx, mw] of [[-dw + 34, 44], [dw * 0.35, 56]]) {
      P.detail(curve([[mx - mw / 2, -h - 1.5], [mx + mw / 2, -h - 1.5], [mx + mw / 2 - 4, -h + 6], [mx + mw * 0.15, -h + 13], [mx - mw * 0.1, -h + 8], [mx - mw * 0.3, -h + 11], [mx - mw / 2 + 3, -h + 5]]), lin(0, -h, 0, -h + 12, [[0, MOSS[1]], [1, MOSS[2]]]), { clip: deck });
    }
  }, { out: BARK[4], lw: 1.4 }));
}
// A bough (`len` out from inside the trunk, `dir` -1 out west, 1 east; its top the walking floor at y 0): a great limb,
// deep where it leaves the trunk (its root hidden under the trunk's collar), sweeping thinner to a rounded nose; fluted
// bark running its length, moss along its back with soft tongues hanging, a twig of moonleaves rising off its end and a
// spray drooping under it.
export function boughPiece(len, dir) {
  return tree(piece(`mg:bough:${len}:${dir}`, [dir < 0 ? -len - 50 : -70, -60, dir < 0 ? 70 : len + 50, 150], (P) => {
    const X = (x) => x * dir;
    const under = (x) => 24 + 100 * Math.max(0, 1 - x / len) ** 2.6;
    const pts = [[X(-60), 0], [X(len * 0.5), 0], [X(len - 16), 0], [X(len + 2), 3], [X(len + 9), 12], [X(len + 4), 23]];
    for (let x = len - 10; x > 0; x -= len / 12) pts.push([X(x), under(x)]);
    pts.push([X(0), under(0)], [X(-60), 130]);
    const shape = curve(pts);
    P.add(shape, lin(0, -4, 0, 120, [[0, BARK[1]], [0.3, BARK[2]], [1, BARK[3]]]), true, { lw: 1.3, lc: BARK[4] });
    // its belly's shade, its grain
    const belly = [];
    for (let x = len; x > -40; x -= len / 14) belly.push([X(x), under(Math.max(0, x)) - 4]);
    P.band(shape, belly, (q) => 5 + q * 10, rgba(BARK[4], 0.3), { blur: 2 });
    for (const v of [0.28, 0.52, 0.76]) {
      const g = [];
      for (let x = len - 14; x > -30; x -= 24) g.push([X(x), under(Math.max(0, x)) * v + Math.sin(x * 0.04 + v * 7) * 1.6]);
      P.band(shape, g, (q) => 0.5 + 1.1 * Math.sin(Math.PI * q), rgba(BARK[4], 0.24));
      P.band(shape, g.map(([x, y]) => [x, y - 2.5]), (q) => 0.3 + 0.8 * Math.sin(Math.PI * q), rgba(BARK[0], 0.28));
    }
    // moss along its back, soft tongues hanging off it here and there
    const r = rng(len * 3 + dir);
    const lip = [];
    for (let x = len + 6; x >= -60; x -= 10) {
      let y = 7 + Math.sin(x * 0.06) * 1.8;
      for (const t of [0.18, 0.47, 0.71]) y += (7 + 5 * ((t * 13) % 1)) * Math.exp(-(((x - len * t) / 9) ** 2));
      lip.push([X(x), y]);
    }
    const moss = curve([[X(-60), -2], [X(len - 10), -2], [X(len + 6), 2], ...lip]);
    P.detail(moss, lin(0, -2, 0, 12, [[0, MOSS[1]], [1, MOSS[2]]]), { clip: shape });
    P.stroke(lip.slice(1, -1), rgba(MOSS[4], 0.3), 1);
    P.stroke([[X(-10), 0.8], [X(len - 12), 0.8]], rgba('#ffffff', 0.55), 1.4);
    // the twig rising off its end, moonleaves on it
    const leaf = (x, y, ang, l, c) => {
      const tip = [x + Math.cos(ang) * l, y + Math.sin(ang) * l];
      const nx = -Math.sin(ang) * l * 0.3;
      const ny = Math.cos(ang) * l * 0.3;
      P.add(curve([[x, y], [(x + tip[0]) / 2 + nx, (y + tip[1]) / 2 + ny], tip, [(x + tip[0]) / 2 - nx, (y + tip[1]) / 2 - ny]]), c, true, { lw: 0.8, lc: LEAF[3] });
      P.stroke([[x, y], [lerp(x, tip[0], 0.8), lerp(y, tip[1], 0.8)]], rgba(LEAF[3], 0.45), 0.7);
    };
    const tw = [[X(len - 28), -1], [X(len - 18), -20], [X(len - 4), -38]];
    P.add(poly(ribbon(tw, (u) => 3.4 - u * 1.8)), BARK[2], true, { lw: 0.9, lc: BARK[4] });
    for (const [u, a, l] of [[0.5, -1.0, 15], [0.75, 0.7, 13], [1, -0.15, 16]]) leaf(lerp(tw[0][0], tw[2][0], u), lerp(tw[0][1], tw[2][1], u), a * dir - Math.PI / 2, l, LEAF[1]);
    // the spray drooping under its nose
    const sp = [[X(len - 4), 20], [X(len + 8), 34], [X(len + 12), 52]];
    P.add(poly(ribbon(sp, (u) => 2.4 - u * 1.2)), BARK[2], true, { lw: 0.8, lc: BARK[4] });
    for (const [u, a, l] of [[0.45, 0.4, 12], [0.75, -0.5, 11], [1, 0.1, 13]]) leaf(lerp(sp[0][0], sp[2][0], u), lerp(sp[0][1], sp[2][1], u), Math.PI / 2 + a * dir, l, LEAF[2]);
  }, { out: BARK[4], lw: 1.3 }));
}
// A clump of moonleaves (its middle at cx,cy): a soft scalloped mass, rounder on top, flatter underneath.
export function clump(cx, cy, rx, ry, seed) {
  const r = rng(seed);
  const n = Math.max(7, Math.round((rx + ry) / 17));
  const a0 = r() * TAU;
  const ease = (v) => {
    const u = Math.max(0, Math.min(1, v));
    return u * u * (3 - 2 * u);
  };
  // (its belly flattens and its scallops soften smoothly toward the underside: no corner where they change)
  const under = (a) => ease((Math.sin(a) - 0.05) / 0.6);
  const at = (a, k) => [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k * (1 - 0.16 * under(a))];
  const angs = Array.from({ length: n }, (_, i) => a0 + ((i + (r() - 0.5) * 0.3) / n) * TAU);
  const p = new Path2D();
  p.moveTo(...at(angs[0], 1));
  for (let i = 0; i < n; i++) {
    const a = angs[i];
    const b = i + 1 < n ? angs[i + 1] : angs[0] + TAU;
    const m = (a + b) / 2;
    const bulge = lerp(1.17 + r() * 0.07, 1.05, under(m));
    p.quadraticCurveTo(...at(m, bulge), ...at(b, 1));
  }
  p.closePath();
  return p;
}
// The crown: moonleaves in clumps of their own sizes, three layers deep (`tone` 0 the back, deepest, to 2 the front,
// lightest), over the trunk's fork (its middle at 0,0, the lookout's floor); each clump lit silver on its top edge,
// shaded under, its leaves drawn in little sprays; the clumps in front cast a soft shade on those behind; a few leafy
// tassels hanging under it.
// (its height pressed down over the lookout, and its lower clumps lifted clear of the homes on the boughs)
const lower = (list) => list.map(([x, y, ...rest]) => [x, y < 0 ? y * 0.78 : y * 0.45, ...rest]);
export const CROWN = {
  clumps: lower([
    [-350, -10, 118, 88, 0], [-190, -128, 128, 96, 0], [0, -176, 150, 100, 0], [200, -124, 128, 92, 0], [360, 0, 118, 88, 0], [-450, 88, 86, 64, 0], [456, 92, 86, 64, 0], [-110, -30, 120, 84, 0], [116, -30, 120, 84, 0],
    [-300, 30, 100, 72, 1], [-120, -116, 96, 72, 1], [44, -150, 104, 74, 1], [196, -64, 96, 70, 1], [312, 30, 100, 72, 1], [-404, 140, 70, 50, 1], [412, 148, 68, 50, 1], [-236, -44, 86, 62, 1],
    [-246, 122, 78, 54, 2], [254, 126, 78, 54, 2], [-70, -180, 80, 56, 2], [126, -176, 70, 50, 2], [-336, 36, 70, 50, 2], [346, 40, 66, 48, 2],
  ]),
  // over the limbs' tips, drawn after the trunk
  front: lower([[-262, -200, 64, 46], [-200, -132, 68, 48], [236, -172, 60, 44], [194, -128, 64, 46], [-140, -172, 52, 38]]),
};
const TONES = [[LEAF[2], LEAF[3], LEAF[4]], [LEAF[1], LEAF[2], LEAF[3]], [mixHex(LEAF[0], LEAF[1], 0.4), LEAF[1], LEAF[2]]];
// a scalloped line across a clump (its leaves' rows): small round arcs, bulging down
function leafRow(x0, x1, y, size, r) {
  const pts = [[x0, y]];
  let x = x0;
  while (x < x1) {
    const w = size * (0.75 + r() * 0.5);
    pts.push([x + w / 2, y + size * (0.34 + r() * 0.12), x + w, y + (r() - 0.5) * size * 0.2]);
    x += w;
  }
  return pts;
}
function rowPath(pts, below) {
  const p = new Path2D();
  p.moveTo(pts[0][0], pts[0][1]);
  for (const q of pts.slice(1)) p.quadraticCurveTo(q[0], q[1], q[2], q[3]);
  if (below != null) {
    p.lineTo(pts[pts.length - 1][2], below);
    p.lineTo(pts[0][0], below);
    p.closePath();
  }
  return p;
}
// (the whole crown is one paint, deeper toward its underside: one mass of leaves, never slivers where clumps cross;
// each depth is told by a tint over it, the back ones deeper, the front ones lit, and by the shade the front ones cast)
const CROWN_PAINT = lin(0, -260, 0, 150, [[0, LEAF[1]], [0.5, mixHex(LEAF[1], LEAF[2], 0.6)], [1, LEAF[3]]]);
const TONE_TINT = [rgba(LEAF[4], 0.26), null, rgba(LEAF[0], 0.3)];
function leafClumps(P, list, seed0) {
  const behind = new Path2D();
  let any = false;
  for (const [i, [cx, cy, rx, ry, tone = 2]] of list.entries()) {
    const c = clump(cx, cy, rx, ry, seed0 + i * 7);
    const deep = TONES[tone][2];
    // its soft shade on the clumps behind it
    if (any) P.detail(clump(cx + 8, cy + 14, rx, ry, seed0 + i * 7), rgba(LEAF[4], 0.28), { clip: behind, blur: 4 });
    const r = rng(seed0 + i * 13);
    P.add(c, CROWN_PAINT, true, { lw: 1.3, lc: LEAF[4] });
    if (TONE_TINT[tone]) P.detail(c, TONE_TINT[tone]);
    // its leaves: a lit cap of leaf tips on top, a deeper mass under the middle, each edge a scallop of leaf tips
    const size = 26 + rx * 0.08;
    const cap = leafRow(cx - rx * 1.1, cx + rx * 1.1, cy - ry * (0.36 + r() * 0.14), size, r);
    P.detail(rowPath(cap, cy - ry * 1.3), rgba(LEAF[0], 0.26), { clip: c });
    const midRow = leafRow(cx - rx * 1.1, cx + rx * 1.1, cy + ry * (0.06 + r() * 0.16), size, r);
    P.detail(rowPath(midRow, cy + ry * 1.3), rgba(deep, 0.4), { clip: c });
    P.items.push({ path: rowPath(midRow), line: false, strokeOnly: rgba(LEAF[4], 0.28), slw: 1, clip: c });
    // the moon's rim light, close along its upper left edge
    P.band(c, [[cx - rx * 0.96, cy - ry * 0.05], [cx - rx * 0.7, cy - ry * 0.72], [cx - rx * 0.1, cy - ry * 1.0], [cx + rx * 0.4, cy - ry * 0.9]], ry * 0.08, rgba('#ffffff', 0.2), { blur: 2 });
    behind.addPath(c);
    any = true;
  }
}
export function crownPiece() {
  return tree(piece('mg:crown', [-570, -275, 570, 250], (P) => {
    leafClumps(P, CROWN.clumps, 101);
    // leafy tassels hanging under it, each its own length, swinging out a little
    for (const [x, y, l, s] of [[-430, 98, 40, -1], [-170, 96, 30, 1], [-60, 72, 26, -1], [180, 100, 34, 1], [436, 104, 32, -1]]) {
      const line = [[x, y], [x + s * 5, y + l * 0.5], [x + s * 2, y + l]];
      P.add(poly(ribbon(line, (u) => 1.8 - u * 0.8)), BARK[2], true, { lw: 0.7, lc: BARK[4] });
      for (const [u, a] of [[0.35, 0.6], [0.65, -0.6], [1, 0]]) {
        const lx = lerp(line[0][0], line[2][0], u);
        const ly = lerp(line[0][1], line[2][1], u);
        const ang = Math.PI / 2 + a;
        const tx = lx + Math.cos(ang) * 11;
        const ty = ly + Math.sin(ang) * 11;
        P.add(curve([[lx, ly], [(lx + tx) / 2 - Math.sin(ang) * 3.4, (ly + ty) / 2 + Math.cos(ang) * 3.4], [tx, ty], [(lx + tx) / 2 + Math.sin(ang) * 3.4, (ly + ty) / 2 - Math.cos(ang) * 3.4]]), LEAF[1], true, { lw: 0.7, lc: LEAF[3] });
      }
    }
  }, { out: LEAF[4], lw: 1.3 }));
}
// The crown's clumps in front of the limbs' tips (drawn after the trunk).
export function crownFrontPiece() {
  return tree(piece('mg:crownfront', [-360, -230, 340, -40], (P) => leafClumps(P, CROWN.front, 301), { out: LEAF[4], lw: 1.3 }));
}
// A paper lantern hanging by its string (its ring at 0,0, the lantern `len` below): its light is live.
export function treeLanternPiece(len, size = 1) {
  return piece(`mg:treelantern:${len}:${size}`, [-14, -4, 14, len + 32], (P) => {
    P.stroke([[0, 0], [0, len]], rgba(WOOD[4], 0.8), 1);
    const y = len;
    P.add(soft([[-6, y], [6, y], [6, y + 4], [-6, y + 4]], 2), WOOD[3], true, { lw: 0.8, lc: WOOD[4] });
    const body = curve([[-11, y + 8], [0, y + 3], [11, y + 8], [12, y + 17], [11, y + 26], [0, y + 30], [-11, y + 26], [-12, y + 17]]);
    P.add(body, rad(0, y + 18, 16, [[0, '#fff8e0'], [0.6, '#ffe0a8'], [1, '#f4b878']]), true, { lw: 0.9, lc: '#c88a5a' });
    for (const dx of [-6, 0, 6]) P.stroke([[dx * 0.8, y + 5], [dx * 1.2, y + 17], [dx * 0.8, y + 29]], rgba('#c88a5a', 0.35), 0.8, { clip: body });
    P.add(soft([[-5, y + 28], [5, y + 28], [5, y + 32], [-5, y + 32]], 2), WOOD[3], true, { lw: 0.8, lc: WOOD[4] });
  }, { scale: size, out: '#c88a5a', lw: 0.9 });
}
// A loose candle (its foot at 0,0): a stubby wax candle, a drip down one side, a face of sorts (two dots of wick-smoke
// soot? no: plain and cute, the flame is live). `s` its size.
export function candlePiece(s) {
  const h = 18 * s;
  const w = 7 * s;
  return piece(`mg:candle:${s}`, [-w - 4, -h - 6, w + 4, 4], (P) => {
    const body = soft([[-w, 0], [-w, -h], [w, -h], [w, 0]], w * 0.5);
    P.add(body, sideLit(-w, w, WAX), true, { lw: 0.9, lc: WAX[4] });
    P.detail(ell(0, -h + 1, w - 0.6, 2.2 * s), WAX[1]);
    // a drip, and a little cup of wax round its foot
    P.detail(curve([[w * 0.3, -h + 1], [w * 0.7, -h + 2], [w * 0.62, -h + 9 * s], [w * 0.45, -h + 11 * s], [w * 0.3, -h + 6 * s]]), WAX[0]);
    P.stroke([[-w * 0.55, -h + 3], [-w * 0.55, -3]], rgba('#ffffff', 0.6), 1.2 * s);
    P.stroke([[0, -h], [0, -h - 4 * s]], '#6a5a6a', 1.1 * s);
  }, { out: WAX[4], lw: 0.9 });
}

// ---------- the homes up in the tree ----------
// The tree home on the west bough (its foot at 0,0 on the bough): a round honey-wood cottage, a leaf-shingle roof that
// curls at the eaves, a round door and window, a stubby chimney (the candles roost on its roof: live).
export const TREEHOME = { chimney: [40, -150], roof: [[-60, -116], [-30, -150], [0, -160], [32, -148], [60, -118]] };
export function treeHomePiece() {
  return piece('mg:treehome', [-86, -180, 86, 20], (P) => {
    // (its top runs up under the roof, so the roof sits on it: no sky between them)
    const wall = curve([[-58, 16], [-62, -40], [-58, -84], [-44, -110], [0, -118], [44, -110], [58, -84], [62, -40], [58, 16]]);
    P.add(wall, sideLit(-60, 60, WOOD), true, { lw: 1.1, lc: WOOD[4] });
    for (const y of [-26, -52, -78]) P.stroke([[-60, y], [60, y + 2]], rgba(WOOD[4], 0.18), 1, { clip: wall });
    door(P, -18, 32, 62);
    window(P, 30, -58, 22, 22, WOOD, true);
    // the chimney behind the roof
    const [cx, cy] = TREEHOME.chimney;
    P.add(box(cx - 9, cy - 4, 18, 40, 4), sideLit(cx - 9, cx + 9, STONE), true, { lw: 0.9, lc: STONE[4] });
    // the roof: overlapping rows of big soft leaf shingles, its eaves curling up at the ends
    const roof = curve([[-80, -86], [-66, -122], [-36, -152], [0, -166], [38, -152], [68, -122], [82, -86], [56, -96], [0, -100], [-56, -96]]);
    P.add(roof, lin(0, -166, 0, -86, [[0, LEAF[1]], [0.6, LEAF[2]], [1, LEAF[3]]]), true, { lw: 1.1, lc: LEAF[4] });
    for (const [y, n] of [[-104, 5], [-126, 4], [-148, 3]]) for (let k = 0; k < n; k++) {
      const x = -((n - 1) * 28) / 2 + k * 28;
      P.stroke([[x - 14, y], [x, y + 7], [x + 14, y]], rgba(LEAF[4], 0.3), 1.2, { clip: roof });
      P.stroke([[x - 10, y - 4], [x, y + 1]], rgba(LEAF[0], 0.45), 1, { clip: roof });
    }
    P.stroke([[-76, -88], [-60, -94], [0, -98], [60, -94], [76, -88]], rgba(LEAF[0], 0.6), 1.2, { clip: roof });
  }, { scale: SIZE.treehome, out: WOOD[4], lw: 1.1 });
}
// The glowcap home on the east bough (its foot at 0,0): a pale stalk house under a big violet cap with soft light
// patches, a little cap growing off its side, a round door and two windows.
export function capHomePiece() {
  return piece('mg:caphome', [-84, -186, 84, 20], (P) => {
    // (its top runs up under the cap, so the cap sits on it: no sky between them; the cap's shade falls on it)
    const stalk = curve([[-44, 16], [-48, -30], [-47, -80], [-40, -104], [0, -112], [40, -104], [47, -80], [48, -30], [44, 16]]);
    P.add(stalk, sideLit(-46, 46, STONE), true, { lw: 1.1, lc: STONE[4] });
    P.band(stalk, [[-50, -86], [0, -92], [50, -86]], 12, rgba(STONE[4], 0.28), { blur: 3 });
    door(P, 0, 30, 58, CAP);
    window(P, -26, -60, 14, 18, CAP);
    window(P, 26, -60, 14, 18, CAP);
    const cap = curve([[-82, -82], [-70, -136], [-30, -172], [0, -178], [30, -172], [70, -136], [82, -82], [40, -92], [0, -94], [-40, -92]]);
    P.add(cap, lin(0, -178, 0, -82, [[0, CAP[1]], [0.55, CAP[2]], [1, CAP[3]]]), true, { lw: 1.1, lc: CAP[4] });
    // its light patches: three soft spots of their own sizes, unoutlined
    for (const [x, y, rx, ry] of [[-38, -138, 14, 9], [16, -156, 11, 7], [50, -118, 9, 6]]) P.detail(ell(x, y, rx, ry, -0.2), rgba(CAP[0], 0.75), { clip: cap });
    P.band(cap, [[-76, -88], [0, -98], [76, -88]], 6, rgba(CAP[4], 0.25));
    // the small cap on its side, its stem growing out of the wall
    P.stroke([[44, -28], [52, -32], [61, -41]], STONE[3], 3);
    P.add(curve([[50, -40], [58, -54], [74, -58], [86, -50], [80, -42], [64, -40]]), lin(0, -58, 0, -40, [[0, CAP[1]], [1, CAP[3]]]), true, { lw: 0.9, lc: CAP[4] });
  }, { scale: SIZE.caphome, out: STONE[4], lw: 1.1 });
}

// ---------- Lantern Lane ----------
// Nim's Spells (its foot at 0,0): a crooked little apothecary under a tall bent witch's-hat roof, a bay window full of
// potion bottles, her name on a ribbon board, a porch post with her big candle net hanging on its hook, and a note on
// the door: "SORRY, WE'RE OPEN".
export const NIM = { net: [74, -112], chimney: [-42, -232] };
export function nimShopPiece() {
  return piece('mg:nim', [-110, -300, 112, 20], (P) => {
    const wall = soft([[-72, 16], [-74, -128], [70, -134], [74, 16]], 8);
    P.add(wall, sideLit(-74, 74, ROSE), true, { lw: 1.1, lc: ROSE[4] });
    for (let x = -60; x < 70; x += 26) P.stroke([[x, -128], [x + 1, 10]], rgba(ROSE[4], 0.14), 1, { clip: wall });
    // the bay window, bottles on its sill catching the light
    const bay = soft([[-62, -40], [-66, -96], [-14, -100], [-12, -40]], 8);
    P.add(bay, vgrad(-100, -40, WOOD), true, { lw: 1, lc: WOOD[4] });
    const glass = soft([[-58, -46], [-60, -92], [-18, -94], [-16, -46]], 6);
    P.detail(glass, rad(-38, -60, 50, [[0, '#fff4d8'], [1, '#e8c0e8']]));
    for (const [bx, h, c] of [[-50, 16, '#9ce0c8'], [-38, 22, '#c8a8ff'], [-26, 14, '#ffb0c8']]) {
      P.add(curve([[bx - 5, -48], [bx - 5, -48 - h * 0.5], [bx - 2, -48 - h * 0.7], [bx - 2, -48 - h], [bx + 2, -48 - h], [bx + 2, -48 - h * 0.7], [bx + 5, -48 - h * 0.5], [bx + 5, -48]]), c, true, { lw: 0.8, lc: mixHex(c, '#4a3a6a', 0.5) });
      P.stroke([[bx - 3, -50], [bx - 3, -48 - h * 0.45]], rgba('#ffffff', 0.7), 1);
    }
    P.add(box(-70, -44, 62, 7, 3), vgrad(-44, -37, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    // the door and its note
    door(P, 30, 34, 70, NIGHT);
    P.add(poly([[20, -52], [40, -53], [40, -40], [21, -40]]), '#fffaf0', true, { lw: 0.7, lc: ROSE[3] });
    letterWords(P, 30, -49.5, 'SORRY,', 'mgNote', 18);
    letterWords(P, 30, -43.5, "WE'RE OPEN", 'mgNote', 18);
    // the roof: a tall crooked witch's hat, its tip bent over, a band round its brim
    const roof = curve([[-96, -118], [-60, -150], [-30, -200], [-6, -252], [20, -282], [44, -286], [52, -272], [30, -262], [14, -236], [40, -180], [70, -148], [100, -120], [0, -126]]);
    P.add(roof, lin(-90, -280, 90, -120, [[0, CAP[1]], [0.5, CAP[2]], [1, CAP[3]]]), true, { lw: 1.2, lc: CAP[4] });
    P.band(roof, [[-90, -128], [0, -138], [94, -130]], 8, rgba(BRASS[2], 0.75));
    P.band(roof, [[-40, -160], [-14, -220], [10, -262]], 7, rgba(CAP[0], 0.4));
    // her name, on a ribbon board under the eaves
    letterSign(P, 0, -153, "Nim's Spells", 'mgNim', 96);
    // the porch post and its hook, the net on it (the net's sway is live: index.js)
    P.add(box(80, -116, 8, 132, 3), sideLit(80, 88, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    P.stroke([[80, -110], [70, -112], [68, -106]], IRON[3], 1.6);
  }, { scale: SIZE.nim, out: ROSE[4], lw: 1.1 });
}
// Nim's candle net (hung by its hook at 0,0): a long pole and a big soft butterfly net, for catching candles (she never
// has).
export function netPiece() {
  return piece('mg:net', [-30, -6, 30, 120], (P) => {
    P.add(poly(ribbon([[0, 2], [-2, 50], [-4, 98]], () => 3)), sideLit(-3, 3, WOOD), true, { lw: 0.8, lc: WOOD[4] });
    for (const by of [0, 94]) P.add(soft([[-4 + by * -0.04, by - 3], [4 + by * -0.04, by - 3], [4 + by * -0.04, by + 5], [-4 + by * -0.04, by + 5]], 2.5), BRASS[2], true, { lw: 0.8, lc: BRASS[4] });
    const hoop = ell(-4, 104, 16, 10);
    P.add(hoop, rgba('#ffffff', 0.25), true, { lw: 1.6, lc: BRASS[3] });
    const bag = curve([[-18, 104], [-14, 112], [-6, 120], [4, 116], [10, 108], [10, 104]]);
    P.detail(bag, rgba('#f4f0ff', 0.55));
    for (const dx of [-10, -3, 4]) P.stroke([[dx - 4, 102], [dx, 116]], rgba(IRON[3], 0.4), 0.7);
  }, { scale: SIZE.nim, out: WOOD[4], lw: 0.8 });
}
// Yuzu's house (its foot at 0,0): a little fox-shrine house, a curved red roof whose ends curl up like ears, a round
// moon window, a paper-screen wall, her name on a plaque (the lanterns at its eaves sway: live).
export const YUZU_HOUSE = { lanterns: [[-78, -118], [78, -118]], chime: [0, -112] };
export function yuzuPiece() {
  return piece('mg:yuzu', [-108, -210, 108, 20], (P) => {
    const wall = soft([[-74, 16], [-74, -108], [74, -108], [74, 16]], 6);
    P.add(wall, sideLit(-74, 74, ['#fffaf2', '#fff4e6', '#f6e6d2', '#e2ccb4', '#b8a08a']), true, { lw: 1, lc: FOX[4] });
    // the screen's lattice, faint
    for (let x = -60; x <= 60; x += 20) P.stroke([[x, -104], [x, 12]], rgba(FOX[3], 0.2), 1, { clip: wall });
    for (let y = -90; y < 10; y += 26) P.stroke([[-74, y], [74, y]], rgba(FOX[3], 0.2), 1, { clip: wall });
    // posts at its corners
    for (const x of [-74, 70]) P.add(box(x - 2, -108, 8, 126, 3), sideLit(x - 2, x + 6, FOX), true, { lw: 0.9, lc: FOX[4] });
    // the round moon window, a fox-tail shadow in it
    P.add(ell(-38, -62, 22, 22), lin(-38, -84, -38, -40, [[0, FOX[2]], [1, FOX[3]]]), true, { lw: 1, lc: FOX[4] });
    P.detail(ell(-38, -62, 18, 18), rad(-38, -56, 22, [[0, '#fff6d8'], [1, '#ffd49a']]));
    P.detail(curve([[-48, -50], [-40, -62], [-30, -72], [-26, -64], [-34, -56], [-42, -50]]), rgba(FOX[3], 0.4));
    door(P, 28, 36, 74, FOX);
    // the roof: a deep curved red roof, its two ends curling up into fox ears
    const roof = curve([[-108, -100], [-96, -112], [-86, -150], [-60, -150], [-30, -168], [0, -172], [30, -168], [60, -150], [86, -150], [96, -112], [108, -100], [60, -112], [0, -118], [-60, -112]]);
    P.add(roof, lin(0, -172, 0, -100, [[0, FOX[2]], [0.6, FOX[3]], [1, FOX[4]]]), true, { lw: 1.2, lc: FOX[4] });
    for (const s of [-1, 1]) P.detail(curve([[s * 86, -146], [s * 94, -166], [s * 100, -150]]), FOX[1], { clip: roof });
    P.band(roof, [[-86, -144], [-30, -162], [30, -162], [86, -144]], 5, rgba(FOX[1], 0.55));
    P.band(roof, [[-100, -104], [0, -114], [100, -104]], 5, rgba(FOX[4], 0.35));
    // the ridge cap and her plaque
    P.add(box(-30, -180, 60, 9, 4), vgrad(-180, -171, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    letterSign(P, 0, -133, 'Yuzu', 'mgYuzu', 70);
  }, { scale: SIZE.yuzu, out: FOX[4], lw: 1.1 });
}

// ---------- the Moon Tree Plaza ----------
// The moon dial (its foot at 0,0): a rounded rune stone, a crescent carved on it, runes round its edge in soft strokes;
// its crystal floats over it (live).
export const DIAL = { crystal: -126 };
export function moonDialPiece() {
  return piece('mg:dial', [-46, -100, 46, 20], (P) => {
    const stone = curve([[-38, 16], [-36, -40], [-28, -78], [0, -90], [28, -78], [36, -40], [38, 16]]);
    P.add(stone, sideLit(-38, 38, STONE), true, { lw: 1.1, lc: STONE[4] });
    P.band(stone, [[-28, -70], [-32, -30], [-30, 0]], 6, rgba('#ffffff', 0.5));
    // the crescent, carved
    const moon = poly([...Array.from({ length: 13 }, (_, i) => { const a = -Math.PI / 2 + (i / 12) * Math.PI; return [Math.cos(a) * 18, -44 + Math.sin(a) * 18]; }), ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI / 2 - (i / 12) * Math.PI; return [6 + Math.cos(a) * 13, -44 + Math.sin(a) * 15]; })]);
    P.detail(moon, lin(0, -62, 0, -26, [[0, CRYSTAL[2]], [1, CRYSTAL[3]]]));
    // runes round its shoulders: short soft marks
    for (const [x, y, a] of [[-24, -66, 0.6], [-14, -78, 0.2], [14, -78, -0.2], [24, -66, -0.6]]) P.stroke([[x - Math.cos(a) * 4, y - Math.sin(a) * 4], [x + Math.cos(a) * 4, y + Math.sin(a) * 4]], rgba(STONE[4], 0.5), 1.4);
    // its plinth, sunk in the moss
    P.add(soft([[-46, 18], [-44, -2], [44, -2], [46, 18]], 6), vgrad(-2, 18, STONE), true, { lw: 1, lc: STONE[4] });
  }, { scale: SIZE.dial, out: STONE[4], lw: 1.1 });
}
// The floating moon crystal over the dial (its middle at 0,0).
export function crystalPiece() {
  return piece('mg:crystal', [-20, -32, 20, 32], (P) => {
    const c = poly([[0, -28], [14, -6], [8, 26], [-8, 26], [-14, -6]]);
    P.add(c, lin(-14, 0, 14, 0, [[0, CRYSTAL[1]], [0.5, CRYSTAL[2]], [1, CRYSTAL[3]]]), true, { lw: 1, lc: CRYSTAL[4] });
    P.stroke([[0, -26], [-4, -4], [0, 24]], rgba('#ffffff', 0.8), 1.2, { clip: c });
    P.stroke([[-12, -6], [12, -6]], rgba(CRYSTAL[4], 0.3), 1, { clip: c });
  }, { scale: SIZE.dial, out: CRYSTAL[4], lw: 1 });
}
// Posy's party board (its foot at 0,0): a board in a frame of curling moonleaf, two posts, its name scalloped on top,
// notes pinned to it.
export const BOARD = { notes: [[-22, -94, -0.08], [6, -100, 0.06], [-8, -70, 0.04], [20, -74, -0.1]] };
export function boardPiece() {
  return piece('mg:board', [-56, -166, 56, 20], (P) => {
    for (const x of [-34, 30]) P.add(box(x, -116, 8, 134, 3), sideLit(x, x + 8, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    const b = soft([[-44, -122], [44, -122], [44, -50], [-44, -50]], 8);
    P.add(b, vgrad(-122, -50, WOOD), true, { lw: 1.1, lc: WOOD[4] });
    P.detail(soft([[-38, -116], [38, -116], [38, -56], [-38, -56]], 6), vgrad(-116, -56, ['#fffaf0', '#fdf2e0', '#f2e2c8', '#dcc8a8']));
    letterSign(P, 0, -136, 'PARTY BOARD', 'mgParty', 74);
    for (const [x, y, a] of BOARD.notes) {
      const c = Math.cos(a);
      const sn = Math.sin(a);
      const q = [[-9, -9], [9, -9], [9, 9], [-9, 9]].map(([u, v]) => [x + u * c - v * sn, y + u * sn + v * c]);
      P.add(poly(q), '#ffffff', true, { lw: 0.6, lc: '#c8b8d8' });
      P.stroke([[x - 5, y - 3], [x + 5, y - 3]], rgba('#8a7aa8', 0.5), 0.8);
      P.stroke([[x - 5, y + 1], [x + 3, y + 1]], rgba('#8a7aa8', 0.5), 0.8);
      P.detail(ell(x, y - 8, 1.8, 1.8), ROSE[3]);
    }
  }, { scale: SIZE.board, out: WOOD[4], lw: 1 });
}
// The stove (its foot at 0,0): a round pot-bellied iron stove on stubby legs, a door with a warm grate, a pipe up the
// back; its kettle (and the kettle's rattle, its fire) are live.
export const STOVE = { kettle: -64, fire: [-4, -26] };
export function stovePiece() {
  return piece('mg:stove', [-36, -120, 36, 20], (P) => {
    P.add(box(-6, -116, 10, 60, 3), sideLit(-6, 4, IRON), true, { lw: 0.9, lc: IRON[4] });
    for (const x of [-20, 16]) P.add(box(x, -8, 6, 26, 2), IRON[3], true, { lw: 0.8, lc: IRON[4] });
    const belly = curve([[-26, -6], [-30, -32], [-22, -56], [0, -62], [22, -56], [30, -32], [26, -6], [0, -2]]);
    P.add(belly, sideLit(-30, 30, IRON), true, { lw: 1.1, lc: IRON[4] });
    P.band(belly, [[-22, -50], [-26, -30], [-20, -10]], 5, rgba('#ffffff', 0.4));
    P.add(soft([[-14, -14], [-14, -36], [8, -36], [8, -14]], 6), IRON[4], true, { lw: 0.8, lc: IRON[4] });
    P.detail(soft([[-11, -17], [-11, -33], [5, -33], [5, -17]], 5), rad(-3, -20, 16, [[0, '#ffe8a0'], [1, '#e87848']]));
    for (const x of [-7, -3, 1]) P.stroke([[x, -33], [x, -17]], IRON[3], 1.2);
    P.add(box(-28, -66, 56, 7, 3), vgrad(-66, -59, BRASS), true, { lw: 0.9, lc: BRASS[4] });
  }, { scale: SIZE.stove, out: IRON[4], lw: 1 });
}
// The kettle on the stove (its foot at 0,0): a round copper kettle with a curled spout.
export function kettlePiece() {
  return piece('mg:kettle', [-22, -30, 22, 2], (P) => {
    const k = curve([[-14, 0], [-16, -12], [-8, -22], [8, -22], [16, -12], [14, 0]]);
    P.add(k, sideLit(-16, 16, BRASS), true, { lw: 0.9, lc: BRASS[4] });
    P.add(poly(ribbon([[12, -10], [18, -16], [20, -22]], (u) => 2.6 - u)), BRASS[2], true, { lw: 0.8, lc: BRASS[4] });
    P.stroke([[-8, -22], [-6, -28], [6, -28], [8, -22]], BRASS[3], 1.6);
    P.stroke([[-10, -16], [-12, -6]], rgba('#ffffff', 0.6), 1.2, { clip: k });
  }, { scale: SIZE.stove, out: BRASS[4], lw: 0.9 });
}
// The craft bench (its foot at 0,0): a wooden spell-maker's table, a mortar and pestle, an open book, two jars.
export function benchPiece() {
  return piece('mg:bench', [-60, -84, 60, 20], (P) => {
    for (const x of [-46, 40]) P.add(box(x, -44, 7, 62, 3), sideLit(x, x + 7, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    P.add(box(-54, -50, 108, 10, 4), vgrad(-50, -40, WOOD), true, { lw: 1, lc: WOOD[4] });
    P.add(box(-48, -22, 96, 5, 2), WOOD[3], true, { lw: 0.8, lc: WOOD[4] });
    // the open book
    P.add(poly([[-40, -52], [-14, -56], [-14, -50], [-40, -50]]), '#fffaf0', true, { lw: 0.7, lc: WOOD[4] });
    P.add(poly([[-14, -56], [12, -52], [12, -50], [-14, -50]]), '#fdf4e4', true, { lw: 0.7, lc: WOOD[4] });
    for (const y of [-53, -51.5]) P.stroke([[-36, y], [-18, y - 1.5]], rgba('#8a7aa8', 0.5), 0.6);
    // the mortar and its pestle
    P.add(curve([[16, -50], [18, -62], [34, -62], [36, -50]]), sideLit(16, 36, STONE), true, { lw: 0.9, lc: STONE[4] });
    P.add(poly(ribbon([[28, -60], [34, -74]], () => 2)), STONE[2], true, { lw: 0.8, lc: STONE[4] });
    // two jars
    for (const [x, c] of [[44, MOSS], [-48, CAP]]) {
      P.add(soft([[x - 5, -50], [x - 5, -64], [x + 5, -64], [x + 5, -50]], 3), sideLit(x - 5, x + 5, c), true, { lw: 0.8, lc: c[4] });
      P.add(box(x - 4, -68, 8, 4, 2), WOOD[3], true, { lw: 0.7, lc: WOOD[4] });
    }
  }, { scale: SIZE.bench, out: WOOD[4], lw: 1 });
}

// ---------- the Rune Garden ----------
// The Mage Tower (its foot at 0,0): Elowen's round stone tower, a pointed blue roof with a crescent finial, a rune
// window, her plaque over the door, and a stone spout low on its side pouring water into a little moat basin at its
// foot (the stream is live: "the water under the roots is always moving").
export const MAGE = { h: 300, spout: [74, -84], basin: [52, -6], window: [0, -196] };
export function magePiece() {
  return piece('mg:mage', [-110, -460, 110, 20], (P) => {
    const H = MAGE.h;
    const body = soft([[-66, 16], [-62, -H], [62, -H], [66, 16]], 10);
    P.add(body, sideLit(-66, 66, STONE), true, { lw: 1.1, lc: STONE[4] });
    // its courses of stone: long soft lines with a lit edge, their joints staggered and few
    const r = rng(41);
    for (let y = -30, row = 0; y > -H; y -= 34, row++) {
      P.stroke([[-66, y], [66, y]], rgba(STONE[4], 0.22), 1, { clip: body });
      P.stroke([[-66, y - 2], [66, y - 2]], rgba('#ffffff', 0.3), 1, { clip: body });
      for (let k = 0; k < 2; k++) {
        const x = -40 + (row % 2) * 30 + k * 52 + (r() - 0.5) * 10;
        P.stroke([[x, y], [x, y - 32]], rgba(STONE[4], 0.18), 1, { clip: body });
      }
    }
    P.band(body, [[-52, -10], [-50, -H + 10]], 14, rgba('#ffffff', 0.25));
    P.band(body, [[56, -10], [54, -H + 10]], 16, rgba(STONE[4], 0.22));
    // the rune window, glowing blue
    const [wx, wy] = MAGE.window;
    P.add(poly(arch(wx - 18, wx + 18, wy + 30, wy - 30)), vgrad(wy - 30, wy + 30, NIGHT), true, { lw: 1, lc: NIGHT[4] });
    P.detail(poly(arch(wx - 13, wx + 13, wy + 26, wy - 25)), rad(wx, wy, 34, [[0, CRYSTAL[1]], [1, CRYSTAL[3]]]));
    P.stroke([[wx - 6, wy - 8], [wx, wy - 14], [wx + 6, wy - 8], [wx, wy + 2], [wx - 6, wy - 8]], rgba('#ffffff', 0.85), 1.4);
    P.stroke([[wx, wy + 2], [wx, wy + 16]], rgba('#ffffff', 0.85), 1.4);
    // the door, her plaque over it
    door(P, 0, 40, 84, NIGHT);
    letterSign(P, 0, -122, 'MAGE TOWER', 'mgMage', 108);
    // the spout: a stone lip growing out of its side, curling up at the end, water sheening in its groove (the stream
    // pouring from it is live)
    const [sx, sy] = MAGE.spout;
    const spout = curve([[56, sy - 10], [sx - 6, sy - 8], [sx + 4, sy - 7], [sx + 6, sy - 1], [sx - 2, sy + 4], [56, sy + 8]]);
    P.add(spout, vgrad(sy - 10, sy + 8, STONE), true, { lw: 0.9, lc: STONE[4] });
    P.band(spout, [[60, sy - 5], [sx - 4, sy - 4], [sx + 3, sy - 3]], 3, lin(60, 0, sx + 3, 0, [[0, rgba(WATER[2], 0.5)], [1, WATER[1]]]));
    P.band(spout, [[60, sy + 4], [sx - 2, sy + 2]], 3, rgba(STONE[4], 0.25), { blur: 1 });
    // the little moat basin at its foot
    const [bx] = MAGE.basin;
    P.add(soft([[bx - 30, 18], [bx - 32, -14], [bx + 34, -14], [bx + 36, 18]], 6), vgrad(-14, 18, STONE), true, { lw: 1, lc: STONE[4] });
    P.detail(soft([[bx - 26, -4], [bx - 26, -10], [bx + 30, -10], [bx + 30, -4]], 3), lin(0, -10, 0, -4, [[0, WATER[1]], [1, WATER[3]]]));
    // the roof: a tall pointed cone, a little flare at the eaves, a crescent on its tip
    const roof = curve([[-90, -H + 10], [-74, -H - 8], [-40, -H - 70], [-10, -H - 128], [0, -H - 140], [10, -H - 128], [40, -H - 70], [74, -H - 8], [90, -H + 10], [0, -H - 2]]);
    P.add(roof, lin(-80, 0, 80, 0, [[0, NIGHT[1]], [0.5, NIGHT[2]], [1, NIGHT[3]]]), true, { lw: 1.2, lc: NIGHT[4] });
    P.band(roof, [[-50, -H - 40], [-18, -H - 100], [-4, -H - 130]], 8, rgba(NIGHT[0], 0.4));
    P.band(roof, [[-86, -H + 4], [0, -H - 4], [86, -H + 4]], 6, rgba(BRASS[2], 0.7));
    P.add(poly([...Array.from({ length: 9 }, (_, i) => { const a = -Math.PI * 0.8 + (i / 8) * Math.PI * 1.6; return [Math.cos(a) * 10, -H - 154 + Math.sin(a) * 10]; }), ...Array.from({ length: 9 }, (_, i) => { const a = Math.PI * 0.8 - (i / 8) * Math.PI * 1.6; return [4 + Math.cos(a) * 7, -H - 156 + Math.sin(a) * 8]; })]), BRASS[1], true, { lw: 0.9, lc: BRASS[4] });
    P.stroke([[0, -H - 142], [0, -H - 146]], BRASS[3], 2);
  }, { scale: SIZE.mage, out: STONE[4], lw: 1.1 });
}
// Celeste's house (its foot at 0,0): an indigo cottage painted with stars, a little dome on its roof with a slit and a
// tiny telescope (it turns: live), a nightcap flag on a pole, her name on a plaque.
export const CELESTE_HOUSE = { scope: [26, -168] };
export function celestePiece() {
  return piece('mg:celeste', [-104, -230, 104, 20], (P) => {
    const wall = soft([[-74, 16], [-72, -114], [72, -114], [74, 16]], 8);
    P.add(wall, sideLit(-74, 74, NIGHT), true, { lw: 1.1, lc: NIGHT[4] });
    // painted stars, a few at their own sizes, and a crescent
    for (const [x, y, s] of [[-52, -86, 6], [-30, -22, 4], [50, -86, 5], [54, -30, 7], [-58, -40, 3.5]]) {
      const pts = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU - Math.PI / 2;
        const rr = i % 2 ? s * 0.42 : s;
        pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
      }
      P.detail(curve(pts), rgba(BRASS[1], 0.85));
    }
    window(P, -30, -62, 22, 24, NIGHT, true);
    door(P, 22, 36, 74, CAP);
    // the roof: a low round roof, a dome on it with its slit
    const roof = curve([[-92, -100], [-80, -122], [-40, -140], [0, -144], [40, -140], [80, -122], [92, -100], [0, -103]]);
    P.add(roof, lin(0, -144, 0, -100, [[0, CAP[1]], [1, CAP[3]]]), true, { lw: 1.1, lc: CAP[4] });
    const dome = curve([[-6, -134], [-2, -170], [26, -190], [54, -170], [58, -134]]);
    P.add(dome, sideLit(-6, 58, STONE), true, { lw: 1, lc: STONE[4] });
    P.add(poly([[22, -186], [30, -186], [32, -136], [20, -136]]), NIGHT[4], false);
    // the nightcap flag, drooping
    P.add(box(-66, -176, 4, 60, 2), WOOD[3], true, { lw: 0.8, lc: WOOD[4] });
    P.add(ell(-64, -177, 4.2, 4.2), sideLit(-68, -60, BRASS), true, { lw: 0.8, lc: BRASS[4] });
    P.add(curve([[-62, -174], [-44, -172], [-30, -162], [-22, -150], [-34, -154], [-46, -160], [-62, -158]]), lin(-62, 0, -22, 0, [[0, NIGHT[2]], [1, NIGHT[3]]]), true, { lw: 0.9, lc: NIGHT[4] });
    P.add(ell(-22, -148, 4, 4), '#ffffff', true, { lw: 0.8, lc: NIGHT[3] });
    letterSign(P, -14, -120, 'Celeste', 'mgCeleste', 64);
  }, { scale: SIZE.celeste, out: NIGHT[4], lw: 1.1 });
}
// Celeste's little telescope (its pivot at 0,0): a brass tube on a stub (it swings slowly: live).
export function scopePiece() {
  return piece('mg:scope', [-30, -12, 30, 12], (P) => {
    P.add(poly(ribbon([[-14, 3], [22, -3]], (u) => 3.6 - u * 1.2)), sideLit(-14, 22, BRASS), true, { lw: 0.9, lc: BRASS[4] });
    P.add(ell(-15, 3, 3, 4), BRASS[3], true, { lw: 0.8, lc: BRASS[4] });
    P.detail(ell(22, -3, 2, 3), CRYSTAL[2]);
  }, { scale: SIZE.celeste, out: BRASS[4], lw: 0.9 });
}
// The Starchime Tower (its foot at 0,0): a slender stone tower up to its top deck (`deck` over the floor), a wrapping
// wooden balcony at `bal`, windows glowing, the crystal chimes hung under the balcony (they twinkle: live) and its
// crown of crystal over the deck, the arch the Observatory road leaves by.
export const CHIME = { half: 50, chimes: [-70, -46, 46, 70] };
export function starchimePiece(deck, bal, bw, dw) {
  return piece(`mg:starchime:${deck}:${bal}:${bw}:${dw}`, [-bw / 2 - 20, -deck - 40, bw / 2 + 20, 20], (P) => {
    const w = CHIME.half;
    const body = soft([[-w - 6, 16], [-w, -deck + 10], [w, -deck + 10], [w + 6, 16]], 8);
    P.add(body, sideLit(-w - 6, w + 6, STONE), true, { lw: 1.1, lc: STONE[4] });
    for (let y = -26; y > -deck + 10; y -= 30) P.stroke([[-w - 6, y], [w + 6, y]], rgba(STONE[4], 0.18), 1, { clip: body });
    P.band(body, [[-w + 8, -10], [-w + 8, -deck + 20]], 10, rgba('#ffffff', 0.3));
    P.band(body, [[w - 8, -10], [w - 8, -deck + 20]], 12, rgba(STONE[4], 0.2));
    // windows up its length
    for (const y of [-bal * 0.45, -bal - (deck - bal) * 0.45]) window(P, 0, y, 18, 30, NIGHT);
    door(P, 0, 36, 70, NIGHT);
    // the balcony: a wooden walkway round the tower, its rail, brackets under it
    const by = -bal;
    for (const s of [-1, 1]) P.add(poly(ribbon([[s * (w - 2), by + 38], [s * (bw / 2 - 44), by + 8]], () => 4)), WOOD[3], true, { lw: 0.8, lc: WOOD[4] });
    P.add(box(-bw / 2, by, bw, 12, 4), vgrad(by, by + 12, WOOD), true, { lw: 1, lc: WOOD[4] });
    P.stroke([[-bw / 2 + 4, by + 1.5], [bw / 2 - 4, by + 1.5]], rgba('#ffffff', 0.6), 1.2);
    // the top deck: a stone floor on corbels, wider than the tower
    const dy = -deck;
    P.add(soft([[-dw / 2, dy], [dw / 2, dy], [dw / 2 - 6, dy + 16], [w + 4, dy + 30], [-w - 4, dy + 30], [-dw / 2 + 6, dy + 16]], 6), vgrad(dy, dy + 30, STONE), true, { lw: 1, lc: STONE[4] });
    P.stroke([[-dw / 2 + 4, dy + 1.5], [dw / 2 - 4, dy + 1.5]], rgba('#ffffff', 0.7), 1.2);
  }, { out: STONE[4], lw: 1.1 });
}
// A crystal chime (hung by its thread at 0,0, `len` long).
export function chimePiece(len) {
  return piece(`mg:chime:${len}`, [-6, -2, 6, len + 22], (P) => {
    P.stroke([[0, 0], [0, len]], rgba(IRON[3], 0.8), 0.8);
    P.add(poly([[0, len], [4, len + 6], [2.5, len + 20], [-2.5, len + 20], [-4, len + 6]]), lin(-4, 0, 4, 0, [[0, CRYSTAL[1]], [1, CRYSTAL[3]]]), true, { lw: 0.8, lc: CRYSTAL[4] });
  }, { out: CRYSTAL[4], lw: 0.8 });
}

// ---------- signs ----------
// The CANDLE CROSSING sign (its foot at 0,0): a rounded yellow diamond with a candle on it, a plank under it.
export function crossingPiece() {
  return piece('mg:crossing', [-62, -140, 62, 20], (P) => {
    P.add(box(-3, -100, 7, 118, 3), sideLit(-3, 4, IRON), true, { lw: 0.8, lc: IRON[4] });
    const d = soft([[0, -136], [30, -106], [0, -76], [-30, -106]], 7);
    P.add(d, lin(0, -136, 0, -76, [[0, '#fff2a8'], [1, '#ffd466']]), true, { lw: 1.2, lc: '#b88a3a' });
    P.detail(soft([[0, -130], [24, -106], [0, -82], [-24, -106]], 5), rgba('#ffffff', 0));
    P.stroke([[0, -131], [25, -106], [0, -81], [-25, -106], [0, -131]], rgba('#b88a3a', 0.5), 1);
    // the candle on it, with a wobbly little flame and two motion lines (it's on the move)
    P.add(soft([[-5, -92], [-5, -112], [5, -112], [5, -92]], 2), '#6a5a7a', false);
    P.add(curve([[0, -124], [4, -118], [0, -113], [-4, -118]]), '#e8784a', false);
    for (const y of [-108, -100]) P.stroke([[10, y], [17, y]], '#6a5a7a', 1.6);
    letterSign(P, 0, -64, 'CANDLE CROSSING', 'mgWarn', 64);
  }, { scale: SIZE.crossing, out: IRON[4], lw: 0.9 });
}
// Nim's lost-and-found board (its foot at 0,0): LOST: 1 CANDLE, answers to WICKY, a little drawing of him.
export function lostPiece() {
  return piece('mg:lost', [-46, -132, 46, 20], (P) => {
    for (const x of [-30, 24]) P.add(box(x, -80, 6, 98, 3), sideLit(x, x + 6, WOOD), true, { lw: 0.8, lc: WOOD[4] });
    P.add(soft([[-40, -126], [40, -128], [40, -68], [-40, -66]], 5), vgrad(-128, -66, WOOD), true, { lw: 1, lc: WOOD[4] });
    P.add(poly([[-34, -120], [34, -121], [33, -72], [-33, -71]]), '#fffaf2', true, { lw: 0.7, lc: ROSE[3] });
    letterWords(P, 0, -111, 'LOST: 1 CANDLE', 'mgLost', 62);
    letterWords(P, -6, -99, 'answers to WICKY', 'mgLostSmall', 54);
    letterWords(P, -6, -90, 'very shy. please be gentle', 'mgLostSmall', 54);
    // the drawing of Wicky: a little candle with dot eyes, in the corner
    P.add(soft([[18, -76], [18, -90], [27, -90], [27, -76]], 2), '#fff4dc', true, { lw: 0.7, lc: '#b8a0a0' });
    P.add(curve([[22.5, -98], [25.5, -94], [22.5, -91], [19.5, -94]]), '#f8a060', false);
    P.detail(ell(21, -84, 0.9, 1.2), '#5a4a6a');
    P.detail(ell(24.5, -84, 0.9, 1.2), '#5a4a6a');
  }, { scale: SIZE.lost, out: WOOD[4], lw: 0.9 });
}

// ---------- the working pieces ----------
// The capsule machine's body (its foot at 0,0; its globe is drawn live by gacha.js): a violet cabinet with a moth on
// its front, a brass trim, a crank.
export const GACHA = { globe: -80, r: 26 };
export function gachaPiece() {
  return piece('mg:gacha', [-38, -110, 38, 20], (P) => {
    const b = soft([[-28, 16], [-30, -52], [30, -52], [28, 16]], 8);
    P.add(b, sideLit(-30, 30, CAP), true, { lw: 1.1, lc: CAP[4] });
    P.add(soft([[-32, -50], [-32, -60], [32, -60], [32, -50]], 4), vgrad(-60, -50, BRASS), true, { lw: 1, lc: BRASS[4] });
    P.add(soft([[-12, -8], [-12, -22], [12, -22], [12, -8]], 4), '#3a2e5a', true, { lw: 0.9, lc: CAP[4] });
    // a little moon moth on its front
    for (const s of [-1, 1]) P.add(curve([[0, -36], [s * 9, -44], [s * 14, -38], [s * 8, -30]]), CAP[0], true, { lw: 0.8, lc: CAP[3] });
    P.add(ell(0, -36, 2, 6), CAP[3], false);
    P.add(ell(22, -22, 6, 6), BRASS[2], true, { lw: 0.9, lc: BRASS[4] });
    P.stroke([[22, -22], [30, -28]], IRON[3], 2.4);
  }, { scale: SIZE.gacha, out: CAP[4], lw: 1.1 });
}

// ---------- climbs ----------
// A rope hanging off a bough (`len` from its top to the floor): a silver-grey braided rope, its knots swellings of the
// rope itself, a leafy wrap where it's tied on, running on past the floor line.
export function ropePiece(len) {
  const knots = [];
  for (let y = 30; y < len - 14; y += 38) knots.push(y);
  const end = len + 12;
  return piece(`mg:rope:${len}`, [-12, -12, 12, end + 4], (P) => {
    const sway = (y) => Math.sin(y * 0.018) * 1.2;
    const pts = [];
    for (let y = -4; y <= end; y += 2) pts.push([sway(y), y]);
    const rope = poly(ribbon(pts, (u) => {
      const y = u * end;
      return 3.8 + knots.reduce((m, k) => Math.max(m, 1.8 * Math.exp(-(((y - k) / 3.6) ** 2))), 0);
    }, { caps: true }));
    P.add(rope, lin(-4, 0, 4, 0, [[0, '#f2eefa'], [1, '#b0a8c8']]), true, { lw: 0.9, lc: '#6e6690' });
    for (let y = 6; y < end - 4; y += 9) P.stroke([[sway(y) - 3, y], [sway(y) + 3, y + 4]], rgba('#6e6690', 0.35), 0.8, { clip: rope });
    // the leafy wrap at its top
    P.add(curve([[-7, -8], [7, -8], [9, 2], [0, 6], [-9, 2]]), lin(0, -8, 0, 6, [[0, MOSS[1]], [1, MOSS[3]]]), true, { lw: 0.9, lc: MOSS[4] });
  }, { out: '#6e6690', lw: 0.9 });
}
// A ladder (from its top at 0,0 down `len`, running on past the floor).
export function ladderPiece(len) {
  return piece(`mg:ladder:${len}`, [-14, -10, 14, len + 10], (P) => {
    for (const x of [-9, 9]) P.add(box(x - 2.5, -6, 5, len + 14, 2), sideLit(x - 2.5, x + 2.5, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    for (let y = 10; y < len; y += 20) P.add(box(-10, y - 2, 20, 5, 2), vgrad(y - 2, y + 3, WOOD), true, { lw: 0.8, lc: WOOD[4] });
  }, { out: WOOD[4], lw: 0.9 });
}

// ---------- doors ----------
// The road back to Mossy Woods (its foot at 0,0): a mossy signpost, an arrow board pointing west.
export function woodsRoadPiece() {
  return piece('mg:woodsroad', [-16, -120, 110, 20], (P) => {
    P.add(box(-5, -104, 10, 122, 4), sideLit(-5, 5, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    P.detail(curve([[-6, -104], [0, -110], [6, -104], [5, -90], [-5, -86]]), MOSS[2]);
    letterSign(P, 44, -84, '← Mossy Woods', 'mgRoad', 86);
  }, { scale: SIZE.woodsroad, out: WOOD[4], lw: 0.9 });
}
// The root gate to the Twilight Ruins (its foot at 0,0): two great roots arching over the road, glowcaps sprouting on
// them, the ruins' name on a plank hung on the left root.
export function rootGatePiece() {
  return piece('mg:rootgate', [-120, -200, 100, 20], (P) => {
    const left = curve([[-74, 18], [-66, -60], [-52, -130], [-20, -170], [20, -176], [52, -150], [44, -140], [16, -152], [-20, -144], [-38, -110], [-46, -50], [-48, 18]]);
    P.add(left, lin(-74, 0, 50, 0, [[0, BARK[1]], [0.6, BARK[2]], [1, BARK[3]]]), true, { lw: 1.2, lc: BARK[4] });
    const right = curve([[70, 18], [64, -50], [58, -110], [36, -144], [50, -152], [76, -120], [88, -50], [92, 18]]);
    P.add(right, lin(50, 0, 92, 0, [[0, BARK[2]], [1, BARK[3]]]), true, { lw: 1.2, lc: BARK[4] });
    for (const sh of [left, right]) P.band(sh, [[-60, 0], [-50, -110], [0, -164]], 5, rgba(BARK[0], 0.4));
    // glowcaps on the roots
    for (const [x, y, s] of [[-58, -90, 1], [-30, -150, 0.8], [62, -80, 0.9]]) {
      P.stroke([[x, y], [x + 2 * s, y - 8 * s]], STONE[2], 3 * s);
      P.add(curve([[x - 9 * s, y - 6 * s], [x - 6 * s, y - 15 * s], [x + 4 * s, y - 17 * s], [x + 11 * s, y - 9 * s], [x + 2 * s, y - 6 * s]]), lin(0, y - 17 * s, 0, y - 6 * s, [[0, CAP[1]], [1, CAP[3]]]), true, { lw: 0.8, lc: CAP[4] });
    }
    letterSign(P, -66, -128, 'Twilight Ruins →', 'mgRoad', 84);
  }, { scale: SIZE.rootgate, out: BARK[4], lw: 1.2 });
}
// The star arch on the Starchime Tower's top deck (its foot at 0,0): two crystal posts and a crystal arc over them, the
// Observatory road leaving through it (its swirl of starlight is live).
export function starArchPiece() {
  return piece('mg:stararch', [-56, -150, 56, 10], (P) => {
    for (const s of [-1, 1]) {
      // a crystal prism standing in a brass socket set into the deck (its foot square on the deck, never a point)
      const post = poly([[s * 29, 4], [s * 41, 4], [s * 42, -90], [s * 36, -104], [s * 30, -90]]);
      P.add(post, lin(s * 28, 0, s * 42, 0, [[0, CRYSTAL[1]], [1, CRYSTAL[3]]]), true, { lw: 1, lc: CRYSTAL[4] });
      P.stroke([[s * 33, -14], [s * 34, -96]], rgba('#ffffff', 0.7), 1.2, { clip: post });
      const socket = box(s > 0 ? 24 : -46, -12, 22, 16, 3);
      P.add(socket, vgrad(-12, 4, BRASS), true, { lw: 0.9, lc: BRASS[4] });
      P.stroke([[s > 0 ? 26 : -44, -10], [s > 0 ? 44 : -26, -10]], rgba('#ffffff', 0.5), 1, { clip: socket });
    }
    const arc = poly(ribbon(Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i / 12) * Math.PI; return [Math.cos(a) * 36, -100 + Math.sin(a) * 34]; }), () => 4.5));
    P.add(arc, lin(0, -140, 0, -96, [[0, CRYSTAL[1]], [1, CRYSTAL[2]]]), true, { lw: 1, lc: CRYSTAL[4] });
    // its keystone: a little star
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU - Math.PI / 2;
      const rr = i % 2 ? 4.5 : 11;
      pts.push([Math.cos(a) * rr, -136 + Math.sin(a) * rr]);
    }
    P.add(curve(pts), BRASS[1], true, { lw: 0.9, lc: BRASS[4] });
  }, { scale: SIZE.stararch, out: CRYSTAL[4], lw: 1 });
}

// ---------- the gathering spots' places ----------
// Chanterelles in the moss at a root's foot (their middle at 0,0): a soft moss mound, four golden chanterelles of
// their own sizes, frilled.
export function chanterellePiece() {
  return piece('mg:chanterelles', [-40, -30, 40, 16], (P) => {
    P.add(curve([[-36, 12], [-28, -6], [-6, -12], [18, -10], [34, -2], [38, 12]]), lin(0, -12, 0, 12, [[0, MOSS[1]], [1, MOSS[3]]]), true, { lw: 0.9, lc: MOSS[4] });
    for (const [x, y, s] of [[-18, -6, 1], [-4, -10, 1.25], [12, -8, 0.9], [24, -2, 0.7]]) {
      P.add(poly(ribbon([[x, y + 2], [x + 1 * s, y - 8 * s]], (u) => (2.2 - u * 0.6) * s)), lin(0, y - 8 * s, 0, y, [[0, '#ffe2a0'], [1, '#e8b060']]), true, { lw: 0.8, lc: '#b07a3a' });
      P.add(curve([[x - 8 * s, y - 9 * s], [x - 4 * s, y - 15 * s], [x + 5 * s, y - 16 * s], [x + 9 * s, y - 10 * s], [x + 1 * s, y - 7 * s]]), lin(0, y - 16 * s, 0, y - 7 * s, [[0, '#ffd27a'], [1, '#f0a040']]), true, { lw: 0.8, lc: '#b07a3a' });
      P.stroke([[x - 4 * s, y - 10 * s], [x + 4 * s, y - 11 * s]], rgba('#fff2c0', 0.8), 0.8);
    }
  }, { out: MOSS[4], lw: 0.9 });
}
// The rune ring (its middle at 0,0 on the floor): a pale ring of rune stones flat in the moss, the duskcaps that open in
// it at night (their glow is live).
export function runeRingPiece(night) {
  return piece(`mg:runering:${night ? 1 : 0}`, [-60, -30, 60, 16], (P) => {
    // the ring, flat on the floor: one soft band, runes cut into it at their own spacing
    const ring = poly([...Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return [Math.cos(a) * 52, 6 + Math.sin(a) * 7]; }), ...Array.from({ length: 25 }, (_, i) => { const a = TAU - (i / 24) * TAU; return [Math.cos(a) * 42, 6 + Math.sin(a) * 4.5]; })]);
    P.detail(ring, lin(0, -1, 0, 13, [[0, STONE[1]], [1, STONE[3]]]), { rule: 'evenodd' });
    for (const a of [0.3, 1.4, 2.6, 3.5, 4.6, 5.7]) P.stroke([[Math.cos(a) * 47 - 2, 6 + Math.sin(a) * 5.6], [Math.cos(a) * 47 + 2, 6 + Math.sin(a) * 5.6 - 1]], rgba(NIGHT[3], 0.7), 1.2);
    // the duskcaps: small dark-capped mushrooms that open at night
    for (const [x, s] of [[-14, 1], [0, 1.3], [14, 0.9]]) {
      P.add(poly(ribbon([[x, 6], [x, 6 - 12 * s]], (u) => (2 - u * 0.5) * s)), STONE[1], true, { lw: 0.8, lc: STONE[4] });
      const capH = night ? 7 : 9;
      P.add(curve([[x - (night ? 9 : 6) * s, 6 - 11 * s], [x - 4 * s, 6 - (11 + capH) * s], [x + 4 * s, 6 - (11 + capH) * s], [x + (night ? 9 : 6) * s, 6 - 11 * s]]), lin(0, -20, 0, 0, [[0, night ? NIGHT[1] : NIGHT[2]], [1, NIGHT[3]]]), true, { lw: 0.8, lc: NIGHT[4] });
    }
  }, { out: STONE[4], lw: 0.9 });
}
export { lerp, mixHex };
