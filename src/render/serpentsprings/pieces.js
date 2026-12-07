// Serpent Springs' structure (index.js places it where layout.js says), every piece drawn new for the springs (the
// player, 2026-12-06: "never reuse props and drawings for now, always create new hd ones"). No Rent (2026-12-07):
// Grandma's bathhouse is the whole map, a tower of bath floors beside the waterfall. The pieces here: the yard's warm
// mineral earth and the quiet hot pool sunk in it, the east cliff and its dripstone ledges, the snowy top and its
// brook, the cave mountain's bluff with the Crystal Cave's tunnel in it, the tower (each room's back wall, the floors'
// slabs and their tiled eaves, the roof deck with the valve balcony and the Grand Bath), the jade serpent standpipe and
// its head over the bath, the bamboo ladders, the plank bridge, the jetty, the falls' still sheet, and the doors (the
// snowy cut to Frozen Peak, the sugar-rock arch to the Candy Volcano road, the rose arch behind the falls). What stands
// in the rooms is props.js. Each is painted once (bossart/kit.js pieces) at the softer standard: thin soft outlines in
// each thing's own tone (never near-black), small detail without outlines, every end a blunt round nose. Local y 0 is
// the floor line; whatever stands on a floor runs on below it so the painter can plant it. The light: warm daylight
// from the upper west, warm lamplight inside, cool teal light off the water.
import { TAU, poly, ell, lin, rgba, mixHex, piece, ribbon } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterWords, lettersReady } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { curve } from '../windycanyon/pieces.js';
import { DECK, PLANK, BATH, PIPE, groundY, ledgeDeep, pipeAt, pipeNeck } from './layout.js';

// the springs' own colours, light to deep
export const EARTH = ['#fff4ec', '#f4decf', '#e0bca8', '#be9484', '#946e68', '#705258'];
export const CRUST = ['#ffffff', '#fdf5ea', '#f0e0cc', '#d6bfa8'];
export const WOOD = ['#fff2d8', '#f4d8a4', '#dcb078', '#b48856', '#8a6440', '#684a34'];
export const DARK = ['#d49a78', '#a86c52', '#84503e', '#623a34'];
export const TILE_C = ['#b4c8ea', '#86a0d2', '#627cb4', '#4a6092', '#384a72'];
export const PAPER = ['#fffbf2', '#fcf0de', '#f2dec4', '#dcc4a6'];
export const JADE = ['#ecfff2', '#bcf0cc', '#84d6a6', '#56b286', '#3a8a68', '#2c6a54'];
export const WATER = ['#ecfffb', '#b6f0e6', '#74d4ce', '#44aeb4', '#2e8494'];
export const NOREN = ['#96aee6', '#647cc6', '#465a9e', '#323e78'];
export const RED = ['#ffbcaa', '#f28068', '#d45642', '#a43e34'];
export const ROSE = ['#ffe8f0', '#ffb8d0', '#f284a8', '#cc5c84', '#923e64'];
export const LEAF = ['#d0f0b8', '#94d088', '#60a868', '#408256'];
export const SNOW = ['#ffffff', '#f2f7ff', '#d8e6fa', '#acc0e2'];
export const LAV = ['#ece6fa', '#c8bce6', '#9a8cc8', '#7266a2', '#52487c', '#3c3660'];
export const CANDY = ['#fff2f8', '#ffd4e4', '#ffa2c6', '#ea74a2', '#ba4e7e'];
export const BAMBOO = ['#ecf6b8', '#bedc80', '#8ab85e', '#5e904c', '#427040'];
export const BRASS = ['#fff6cc', '#f2d480', '#d0a44c', '#9c7434'];
export const F = () => (lettersReady() ? 'f' : 'n');
export const box = (x, y, w, h, r = 3) => soft([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
export const sideLit = (x0, x1, R, a = 1, b = 3) => lin(x0, 0, x1, 0, [[0, R[a]], [0.55, R[a + 1]], [1, R[b]]]);
export const topLit = (y0, y1, R, a = 1, b = 3) => lin(0, y0, 0, y1, [[0, R[a]], [1, R[b]]]);
// a short stable hash of a long key (the layout's)
export const hashOf = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};
const H = (L) => (L.HASH ??= hashOf(L.key));
// a hanging profile: deepest in its middle, a rounded nose (never a point)
const hang = (dx, w, l) => {
  const u = Math.abs(dx) / (w / 2);
  return u >= 1 ? 0 : l * Math.pow(1 - u * u, 0.62);
};
// A little heart (drawn, never a font's glyph), its middle at (x, y), `s` its half width.
export const heart = (x, y, s) => {
  const p = new Path2D();
  p.moveTo(x, y + s * 0.9);
  p.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.2, x, y - s * 0.4);
  p.bezierCurveTo(x + s * 0.8, y - s * 1.2, x + s * 1.5, y - s * 0.1, x, y + s * 0.9);
  p.closePath();
  return p;
};
// A signpost: its post (planted, from the floor up to the board) and its board with an arrow nose, the words on it.
export function signpost(P, x, board, text, arrowSide, C = WOOD, style = 'ssRoad') {
  const [b0, y0, b1, y1] = board;
  if (x != null) P.add(box(x - 3.5, y1 - 2, 7, -y1 + 12, 3), sideLit(x - 3.5, x + 3.5, C, 2, 4), true, { lw: 0.9, lc: C[5] ?? C[4] });
  const tip = arrowSide < 0 ? [[b0 - 9, (y0 + y1) / 2]] : [];
  const tipE = arrowSide > 0 ? [[b1 + 9, (y0 + y1) / 2]] : [];
  const b = soft([[b0, y0], [b1, y0], ...tipE, [b1, y1], [b0, y1], ...tip], 5);
  P.add(b, lin(0, y0, 0, y1, [[0, C[2]], [1, C[3]]]), true, { lw: 1, lc: C[5] ?? C[4] });
  P.band(b, [[b0 + 3, y0 + 2.5], [b1 - 3, y0 + 2.5]], 1.4, rgba(C[0], 0.6));
  letterWords(P, (b0 + b1) / 2, (y0 + y1) / 2 + 0.5, text, style, b1 - b0 - 8);
}

// ---------- the yard and the quiet hot pool ----------
// Long things are painted in strips this long (index.js); nothing small may straddle where two strips meet.
export const STRIP = 660;
// One stretch of the ground [x0, x1] (absolute) down to `bottom`: warm mineral earth under a white crust, the pool's
// basin seen through its water (pale pebbles on its bed), the bathhouse's hall floor laid in it (honey planks between
// two sill stones), strata, pale mineral streaks.
export function groundPiece(L, x0, x1, bottom) {
  const key = `ss:ground:${H(L)}:${x0}:${x1}:${bottom}`;
  return piece(key, [x0 - 8, L.GY - 40, x1 + 8, bottom + 2], (P) => {
    const at = (x) => groundY(L, x);
    // (drawn 40 past both ends, so where two stretches overlap they paint the very same pixels: no seam)
    const E0 = x0 - 40;
    const E1 = x1 + 40;
    const xs = [E0];
    for (const [px] of L.TERRAIN) if (px > E0 && px < E1) xs.push(px);
    xs.push(E1);
    const line = xs.map((x) => [x, at(x)]);
    const land = poly([...line, [E1, bottom], [E0, bottom]]);
    const strip = poly([[E0, L.GY - 40], [E1, L.GY - 40], [E1, bottom], [E0, bottom]]);
    const K = L.POOL;
    const wet = K && K.x1 > x0 - 40 && K.x0 < x1 + 40;
    if (wet) {
      // the far bank under the water: teal-dark earth from the water's surface down (never sticking up out of it)
      const wall = poly([[K.x0 - 4, K.y], [K.x1 + 4, K.y], [K.x1 + 4, K.bed + 6], [K.x0 - 4, K.bed + 6]]);
      P.add(wall, lin(0, K.y, 0, K.bed, [[0, mixHex(EARTH[3], WATER[3], 0.55)], [1, mixHex(EARTH[5], WATER[4], 0.5)]]), false, { clip: strip });
    }
    P.add(land, lin(0, L.GY, 0, bottom, [[0, EARTH[2]], [0.4, EARTH[3]], [1, EARTH[5]]]), false);
    for (const d of [20, 44, 72]) {
      const band = [];
      for (let x = Math.floor(E0 / 20) * 20 - 20; x <= E1 + 20; x += 20) band.push([x, at(x) + d + Math.sin(x * 0.011 + d) * 5]);
      P.band(land, band, 7, rgba(d === 44 ? EARTH[1] : EARTH[4], 0.26), { blur: 3 });
    }
    // pale mineral streaks run down the earth's face from the crust
    const r = rng(x0 * 3 + 11);
    for (let x = x0 + 20 + r() * 60; x < x1 - 10; x += 70 + r() * 110) {
      if (K && x > K.x0 - 16 && x < K.x1 + 16) continue;
      const l = 16 + r() * 30;
      P.band(land, [[x, at(x) + 4], [x + (r() - 0.5) * 3, at(x) + 4 + l * 0.6], [x + (r() - 0.5) * 4, at(x) + 4 + l]], (u) => 3.4 * (1 - u) + 0.8, rgba(CRUST[1], 0.55), { blur: 0.8 });
    }
    // the pool's banks and bed: pale pebbles in little loose heaps of one to three, gaps between
    if (wet) {
      const pr = rng(Math.round(K.x0) * 11 + 5);
      for (let x = K.x0 - 14 + pr() * 20; x < K.x1 + 14; x += 28 + pr() * 40) {
        const n = 1 + Math.floor(pr() * 3);
        for (let j = 0; j < n; j++) {
          const s = 2.6 + pr() * 4.2;
          const y = at(x) + 2 + pr() * 2.4;
          P.add(ell(x, y, s, s * (0.5 + pr() * 0.15)), lin(0, y - s, 0, y + s, [[0, CRUST[1]], [1, EARTH[2]]]), true, { clip: land, lineClip: land, lw: 0.7, lc: EARTH[4] });
          x += s * 1.5 + pr() * 3;
        }
      }
    }
    // the white crust along the dry ground: a soft lit band, a bright rim, rounded drips down the face here and there
    const T = L.TOWER;
    const inHall = (x) => T && x > T.x0 - 2 && x < T.x1 + 2;
    const dry = (x) => !(K && x > K.x0 - 6 && x < K.x1 + 6) && !inHall(x);
    const lip = [];
    for (let x = Math.floor(E0 / 6) * 6; x <= E1; x += 6) lip.push([x, at(x) + 3]);
    let run = [];
    const flush = () => {
      if (run.length > 1) {
        P.band(land, run.map(([x, y]) => [x, y + 1]), 9, rgba(CRUST[1], 0.85), { blur: 1 });
        P.band(land, run.map(([x, y]) => [x, y - 1.8]), 2.4, rgba(CRUST[0], 0.95));
      }
      run = [];
    };
    for (const p of lip) (dry(p[0]) ? run.push(p) : flush());
    flush();
    const dr = rng(x0 * 5 + 3);
    for (let x = x0 + 10 + dr() * 40; x < x1 - 6; x += 34 + dr() * 60) {
      if (!dry(x) || !dry(x - 8) || !dry(x + 8)) continue;
      const w = 5 + dr() * 6;
      const l = 5 + dr() * 9;
      P.detail(curve([[x - w, at(x) + 4], [x - w * 0.8, at(x) + 4 + l * 0.7], [x, at(x) + 4 + l], [x + w * 0.8, at(x) + 4 + l * 0.7], [x + w, at(x) + 4]]), rgba(CRUST[1], 0.9), { clip: land });
    }
    // the bathhouse's hall floor: honey planks laid flush in the yard, a sill stone at each end
    if (T && T.x1 > E0 && T.x0 < E1) {
      const fl = poly([[T.x0, L.GY], [T.x1, L.GY], [T.x1, L.GY + 9], [T.x0, L.GY + 9]]);
      P.add(fl, lin(0, L.GY, 0, L.GY + 9, [[0, WOOD[1]], [1, WOOD[3]]]), false, { clip: land });
      P.band(fl, [[T.x0, L.GY + 1.4], [T.x1, L.GY + 1.4]], 2, rgba(WOOD[0], 0.9));
      for (let x = T.x0 + 38; x < T.x1 - 10; x += 46) if (x > E0 && x < E1) P.stroke([[x, L.GY + 1], [x, L.GY + 8]], rgba(WOOD[4], 0.5), 0.8, { clip: fl });
      P.stroke([[Math.max(E0, T.x0), L.GY + 9.4], [Math.min(E1, T.x1), L.GY + 9.4]], rgba(WOOD[5], 0.5), 0.9);
      for (const sx of [T.x0, T.x1]) {
        if (sx < E0 + 20 || sx > E1 - 20) continue;
        const sill = soft([[sx - 15, L.GY - 1.5], [sx + 15, L.GY - 1.5], [sx + 17, L.GY + 12], [sx - 17, L.GY + 12]], 4);
        P.add(sill, lin(0, L.GY - 2, 0, L.GY + 12, [[0, CRUST[1]], [1, EARTH[3]]]), true, { lw: 0.9, lc: EARTH[4], clip: strip, lineClip: land });
        P.band(sill, [[sx - 12, L.GY + 0.6], [sx + 12, L.GY + 0.6]], 1.6, rgba('#ffffff', 0.9));
      }
    }
    P.stroke(line, EARTH[5], 1.2);
  }, { out: EARTH[5], lw: 1.2 });
}
// The pool's water (absolute, drawn in front of the walkers, see-through): its surface lit, deepening to teal at the
// bed.
export function poolPiece(L) {
  const K = L.POOL;
  return piece(`ss:pool:${H(L)}`, [K.x0 - 4, K.y - 6, K.x1 + 4, K.bed + 6], (P) => {
    const bed = [];
    for (let x = K.x1; x >= K.x0; x -= 4) bed.push([x, Math.max(K.y + 2, groundY(L, x) + 2)]);
    const body = poly([[K.x0, K.y], [K.x1, K.y], ...bed]);
    P.add(body, lin(0, K.y, 0, K.bed, [[0, rgba(WATER[1], 0.6)], [0.4, rgba(WATER[2], 0.68)], [1, rgba(WATER[3], 0.82)]]), false);
    P.band(body, [[K.x0, K.y + 1.4], [K.x1, K.y + 1.4]], 3, rgba(WATER[0], 0.9));
    P.band(body, [[K.x0, K.y + 6], [K.x1, K.y + 6]], 6, rgba(WATER[0], 0.25), { blur: 2 });
  }, { out: WATER[4], lw: 1 });
}

// ---------- the east cliff ----------
export const TILE = 520;
// The cliff's face at height y (the east wall's edge, a slow wave), absolute.
export const cliffAt = (L, y) => L.WIDTH - (26 + 9 * Math.sin(y * 0.011 + 2.1) + 5 * Math.sin(y * 0.034 + 1));
// One stretch of the east cliff (rows ty*TILE..): warm mineral rock, its edge outlined, soft strata, pale streaks; snow
// lies on it above the snowy top.
export function cliffPiece(L, ty) {
  const y0 = ty * TILE;
  const y1 = y0 + TILE;
  const xa = L.WIDTH - 60;
  const xb = L.WIDTH + 90;
  const snowLine = L.TOPL ? L.TOPL.y : -1e5;
  return piece(`ss:cliff:${H(L)}:${ty}`, [xa, y0 - 4, xb, y1 + 4], (P) => {
    const edge = [];
    for (let y = y0 - 6; y <= y1 + 6; y += 6) edge.push([cliffAt(L, y), y]);
    const out = L.WIDTH + 100;
    const shape = poly([[out, y0 - 6], ...edge, [out, y1 + 6]]);
    const cold = (y) => Math.max(0, Math.min(1, (snowLine - y) / 160));
    P.add(shape, lin(L.WIDTH - 40, 0, L.WIDTH + 40, 0, [[0, mixHex(EARTH[3], SNOW[2], cold((y0 + y1) / 2) * 0.7)], [1, mixHex(EARTH[5], SNOW[3], cold((y0 + y1) / 2) * 0.6)]]), false);
    P.band(shape, edge.map(([x, y]) => [x + 5, y]), 7, rgba(EARTH[1], 0.5), { blur: 2 });
    P.band(shape, edge.map(([x, y]) => [x + 1.6, y]), 1.8, rgba(CRUST[0], 0.6), { blur: 0.5 });
    const r = rng(ty * 31 + 2);
    for (let y = y0 + r() * 60; y < y1; y += 70 + r() * 90) {
      const x = cliffAt(L, y);
      P.band(shape, [[x + 2, y], [x + 30, y + 6 + r() * 8], [x + 70, y + 2]], 3 + r() * 3, rgba(r() < 0.5 ? EARTH[1] : EARTH[5], 0.22), { blur: 2 });
    }
    P.stroke(edge, EARTH[5], 1.3);
  }, { out: EARTH[5], lw: 1.2 });
}

// ---------- the cliff's ledges and the snowy top ----------
const offSeam = (x, half) => {
  const k = ((x % STRIP) + STRIP) % STRIP;
  return k > half + 40 && k < STRIP - half - 40;
};
// A ledge's dripstone nubs (local x from its x0, under its floor line): { x, w, l }, clear of the ladders leaning on it.
export function nubsOf(f) {
  const len = f.x1 - f.x0;
  const r = rng(Math.round(f.x0 * 7 + f.y));
  const out = [];
  for (let x = 36 + r() * 50; x < len - 30; x += 90 + r() * 110) {
    const w = 22 + r() * 18;
    const l = Math.min(10 + r() * 20, w * 0.6);
    if (!(f.clear ?? []).some((c) => Math.abs(c - x) < w / 2 + 18) && offSeam(x, w / 2)) out.push({ x, w, l });
  }
  return out;
}
function under(f, step = 4) {
  const len = f.x1 - f.x0;
  const nubs = nubsOf(f);
  const pts = [];
  // (from its tip to its wall, then on into the wall off the map)
  for (let x = 0; x <= len + 110; x += step) {
    const xx = Math.min(len, x);
    let y = ledgeDeep(f, f.x0 + xx) + 3 * Math.sin(x * 0.05 + f.y);
    for (const s of nubs) y += hang(x - s.x, s.w, s.l);
    pts.push([x, y]);
  }
  return pts;
}
// A cliff ledge (local x from its x0, y 0 its floor; it grows out of the east wall), the stretch [a, b] of it: warm
// mineral rock with a blunt round tip, the white crust along its top running over its lip in rounded drips, strata
// following its underside, dripstone nubs, pale streaks down its face. `snow`: the snowy top (a soft cap of snow on
// it, blunt icicle nubs, the brook's channel from `brook` (local x) to its tip). `rose`: Lilith's ledge, rose vines
// along its lip.
export function ledgePiece(f, a, b, o = {}) {
  const len = f.x1 - f.x0;
  const deepest = ledgeDeep(f, f.x1) + 50;
  const key = `ss:ledge:${f.x0}:${f.y}:${len}:${a}:${b}:${o.snow ? 's' + Math.round(o.brook ?? 0) : ''}:${f.rose ? 'r' : ''}:${(f.clear ?? []).map(Math.round).join(',')}`;
  return piece(key, [a - 8, -22, b + 8, deepest + 10], (P) => {
    const R = 15;
    const un = under(f).filter(([x]) => x >= R);
    const wallEnd = len + 110;
    const D = un[0][1];
    const arc = (rr, cy, a0, a1) => Array.from({ length: 7 }, (_, k) => {
      const an = a0 + ((a1 - a0) * k) / 6;
      return [rr + rr * Math.cos(an), cy + rr * Math.sin(an)];
    });
    const pts = [[wallEnd, 0], ...arc(R, R, -Math.PI / 2, -Math.PI), ...arc(R, D - R, Math.PI, Math.PI / 2), ...un, [wallEnd, un[un.length - 1][1]]];
    const shape = poly(pts);
    const C = o.snow ? [mixHex(EARTH[2], SNOW[2], 0.35), mixHex(EARTH[3], SNOW[3], 0.3), mixHex(EARTH[5], SNOW[3], 0.2)] : [EARTH[2], EARTH[3], EARTH[5]];
    P.add(shape, lin(0, 0, 0, deepest, [[0, C[0]], [0.35, C[1]], [1, C[2]]]), true, { lw: 1.3, lc: EARTH[5] });
    const r = rng(Math.round(f.x0 * 3 + f.y));
    // strata following its underside
    for (const k of [0.34, 0.6, 0.84]) {
      const st = un.filter((_, i) => i % 4 === 0).map(([x, y]) => [x, Math.max(14, y * k) + Math.sin(x * 0.03 + k * 9) * 2]);
      P.band(shape, st, 5, rgba(k < 0.5 ? EARTH[1] : EARTH[4], 0.26), { blur: 2 });
    }
    // warm light bounced up under it, a pale rim along its underside
    P.band(shape, un.map(([x, y]) => [x, y - 3]), 6, rgba(EARTH[1], 0.3), { blur: 2 });
    // pale mineral streaks down its face
    for (let x = 24 + r() * 40; x < len - 16; x += 50 + r() * 70) {
      const l = 10 + r() * (ledgeDeep(f, f.x0 + x) - 24);
      P.band(shape, [[x, 5], [x + (r() - 0.5) * 3, 5 + l * 0.6], [x + (r() - 0.5) * 4, 5 + l]], (u) => 3 * (1 - u) + 0.8, rgba(CRUST[1], 0.5), { blur: 0.8 });
    }
    if (o.snow) {
      // the snow cap: soft, rounded over the lip; blue shade under its edge
      const cap = [];
      for (let x = -3; x <= wallEnd; x += 8) cap.push([x, -5.5 - 1.6 * Math.sin(x * 0.045 + 1) - 1.2 * Math.sin(x * 0.11)]);
      const snow = poly([[-4, 3], ...cap, [wallEnd, 6], [10, 6], [2, 9]]);
      P.add(snow, lin(0, -8, 0, 8, [[0, SNOW[0]], [0.6, SNOW[1]], [1, SNOW[2]]]), true, { lw: 1, lc: SNOW[3] });
      P.band(snow, [[0, 5.5], [wallEnd, 5.5]], 2.4, rgba(SNOW[3], 0.45), { blur: 0.8 });
      // the brook: a shallow channel of meltwater along the top, running to the lip
      if (o.brook != null) {
        const ch = soft([[-4, 0.4], [o.brook, 0.4], [o.brook + 3, 2.2], [o.brook, 4], [-4, 4]], 1.7);
        P.add(ch, lin(0, 0.4, 0, 4, [[0, WATER[0]], [1, WATER[2]]]), false, { clip: snow });
        P.band(ch, [[0, 1.1], [o.brook - 2, 1.1]], 0.8, rgba('#ffffff', 0.9), { clip: snow });
        // (it rises from a little round melt pool)
        P.detail(ell(o.brook + 4, 2.2, 7, 2.4), WATER[1], { clip: snow });
        P.detail(ell(o.brook + 2.6, 1.6, 3, 0.8), rgba('#ffffff', 0.9), { clip: snow });
      }
    } else {
      // the crust: lit along the floor, running over the lip in rounded drips
      P.band(shape, [[wallEnd, 4], [8, 4]], 9, rgba(CRUST[1], 0.85), { blur: 1 });
      P.band(shape, [[wallEnd, 1.4], [10, 1.4]], 2.4, rgba(CRUST[0], 0.95));
      const dr = rng(Math.round(f.x0 + f.y * 3));
      for (let x = 14 + dr() * 30; x < len - 6; x += 30 + dr() * 56) {
        const w = 5 + dr() * 6;
        const l = 5 + dr() * 10;
        P.detail(curve([[x - w, 4], [x - w * 0.8, 4 + l * 0.7], [x, 4 + l], [x + w * 0.8, 4 + l * 0.7], [x + w, 4]]), rgba(CRUST[1], 0.92), { clip: shape });
      }
    }
    if (f.rose) {
      // Lilith's roses: a vine along the lip, leaves and little roses hanging over it
      const vr = rng(Math.round(f.x0) + 77);
      const vine = [];
      for (let x = 6; x <= len - 4; x += 10) vine.push([x, 7 + 2.4 * Math.sin(x * 0.07) + 1.4 * Math.sin(x * 0.19)]);
      P.stroke(vine, LEAF[3], 1.5);
      for (let x = 12 + vr() * 14; x < len - 10; x += 16 + vr() * 20) {
        const y = 7 + 2.4 * Math.sin(x * 0.07) + 1.4 * Math.sin(x * 0.19);
        const dn = 3 + vr() * 6;
        P.detail(ell(x, y + dn * 0.5, 3.4, 2, 0.5 + vr()), LEAF[2]);
        P.detail(ell(x + 3, y + dn * 0.3, 2.6, 1.6, -0.6), LEAF[1]);
        if (vr() < 0.5) rose(P, x + 1, y + dn, 3 + vr() * 1.4);
      }
    }
  }, { out: EARTH[5], lw: 1.3 });
}
// A little rose (its middle at x, y; `s` its radius): a round bloom, its swirl a darker comma, a pale petal's edge.
export function rose(P, x, y, s, C = ROSE) {
  P.add(ell(x, y, s, s * 0.92), lin(0, y - s, 0, y + s, [[0, C[1]], [1, C[3]]]), true, { lw: 0.6, lc: C[4] });
  P.detail(ell(x - s * 0.25, y - s * 0.3, s * 0.5, s * 0.36, -0.5), rgba(C[0], 0.8));
  P.stroke([[x + s * 0.4, y - s * 0.1], [x, y + s * 0.3], [x - s * 0.3, y]], rgba(C[4], 0.7), 0.6);
}

// ---------- the cave mountain's bluff and the Crystal Cave's tunnel ----------
// (the tunnel's floor's middle at 0,0; planted) The foot of the cave mountain at the map's west edge: a lavender bluff
// `h` tall, its top a round shoulder with a cap of crust, the tunnel's round mouth in it (cool and lilac inside, a
// crystal or two at its rim), a signpost pointing west. `west`: how far the map's edge is to its west.
export const TUNNEL = { w: 46, h: 84 };
export function caveDoorPiece(h, west) {
  const { w, h: th } = TUNNEL;
  return piece(`ss:cavedoor:${h}:${west}:${F()}`, [-west - 30, -h - 14, 176, 14], (P) => {
    const xw = -west - 40;
    const rock = curve([[xw, 14], [xw, -h - 4], [-west + 20, -h], [w * 0.6, -h * 0.9], [w + 30, -h * 0.62], [w + 46, -h * 0.3], [w + 64, -th * 0.5], [w + 84, 14], [w * 0.5, 13], [-west * 0.5, 13]]);
    P.add(rock, lin(-west, 0, w + 80, 0, [[0, LAV[4]], [0.5, LAV[3]], [1, LAV[2]]]), true, { lw: 1.3, lc: LAV[4] });
    // its strata, lit on their upper west faces; a pale crust on its shoulder
    const r = rng(41);
    for (let y = -h + 40; y < -th - 30; y += 46 + r() * 30) P.band(rock, [[xw, y + r() * 8], [-west + 40, y - 6], [w + 30, y + 10 + r() * 10], [w + 90, y + 34]], 6, rgba(r() < 0.5 ? LAV[1] : LAV[4], 0.3), { blur: 2.4 });
    P.band(rock, [[xw, -h + 6], [-west + 20, -h + 8], [w * 0.6, -h * 0.9 + 9], [w + 30, -h * 0.62 + 10]], 8, rgba(LAV[1], 0.55), { blur: 2 });
    P.band(rock, [[w + 34, -h * 0.5], [w + 52, -h * 0.26], [w + 70, -th * 0.4], [w + 80, 0]], 5, rgba(LAV[1], 0.35), { blur: 2 });
    const hole = curve([[-w, 8], [-w - 2, -th * 0.5], [-w * 0.55, -th + 2], [0, -th - 6], [w * 0.55, -th + 2], [w + 2, -th * 0.5], [w, 8]]);
    P.add(hole, lin(0, -th, 0, 8, [[0, '#2a2450'], [0.6, '#3c3470'], [1, '#4a3e86']]), true, { lw: 1.2, lc: LAV[5] });
    // the cave's cool crystal light far in
    P.detail(ell(-w * 0.2, -th * 0.4, w * 0.55, th * 0.4), rgba('#a890f0', 0.5), { clip: hole, blur: 9 });
    P.detail(ell(-w * 0.2, -th * 0.42, w * 0.26, th * 0.2), rgba('#d8ccff', 0.6), { clip: hole, blur: 6 });
    P.band(rock, [[-w - 4, 22], [-w - 6, -th * 0.5], [-w * 0.55, -th - 2], [0, -th - 10], [w * 0.55, -th - 2], [w + 6, -th * 0.5], [w + 4, 22]], 4, rgba(LAV[0], 0.4), { blur: 1.5 });
    // crystals at its rim (blunt)
    for (const [cx, cy, ch, lean, C] of [[w + 8, -th * 0.6, 15, 0.5, ['#ffffff', '#e2f8ff', '#a6e4f6', '#72c0e6', '#5490c8']], [w - 2, -th - 4, 11, 0.3, ['#f8eeff', '#e0c8ff', '#bc9af0', '#8e6cd2', '#6a4ca8']], [-w - 6, -th * 0.74, 10, -0.5, ['#f8eeff', '#e0c8ff', '#bc9af0', '#8e6cd2', '#6a4ca8']]]) {
      const tx = cx + lean * ch;
      const body = soft([[cx - 4, cy + 3], [cx + lean * ch * 0.7 - 3.6, cy - ch * 0.74], [tx - 1.8, cy - ch * 0.96], [tx + 1.8, cy - ch * 0.96], [cx + lean * ch * 0.7 + 3.6, cy - ch * 0.74], [cx + 4, cy + 3]], 2.2);
      P.add(body, lin(cx - 4, 0, cx + 4, 0, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), true, { lw: 0.8, lc: C[4], clip: rock, lineClip: rock });
      P.band([body, rock], [[cx - 2.2, cy - 1], [cx + lean * ch * 0.7 - 2.2, cy - ch * 0.7]], 0.9, rgba('#ffffff', 0.75));
    }
    signpost(P, 122, [84, -94, 166, -70], 'Crystal Cave', -1, LAV, 'ssRoad');
  }, { out: LAV[5], lw: 1.2 });
}

// ---------- the tower ----------
// The round windows of a room `w` wide (local x of their middles, their height over the floor), by the room: bays 200
// apart, a window in some of them.
const BAY = 200;
export const WINDOWS = { hall: [1.5], tubs: [0.5, 2.5], games: [1.5, 3.5], sauna: [0.5, 3.5] };
export const windowsOf = (room, w) => (WINDOWS[room] ?? []).map((k) => ({ x: k * BAY, y: -168, r: 30 })).filter((q) => q.x < w - 40);
// One half of a room's back wall ([a, b] of its width `w`; local x from the tower's west wall, y 0 the room's floor,
// `h` up to its ceiling): paper panels between dark timber posts, a wainscot along the bottom (boards; sea-green tiles
// in the bath rooms), a rail, round windows with pale glass, and the room's own wall things: the hall's wave frieze,
// the tub room's tiles, the games room's scoreboard (LAMIAS 99, GUESTS 0), the sauna floor's wall clock.
export function roomWallPiece(room, w, h, a, b) {
  return piece(`ss:wall:${room}:${w}:${h}:${a}:${b}:${F()}`, [a - 2, -h - 2, b + 2, 3], (P) => {
    const wall = poly([[-2, -h], [w + 2, -h], [w + 2, 2], [-2, 2]]);
    P.add(wall, lin(0, -h, 0, 0, [[0, PAPER[2]], [0.25, PAPER[1]], [0.8, PAPER[1]], [1, PAPER[2]]]), false);
    // the lamplight: warmer toward the middle of the room, a shade under the ceiling
    P.detail(wall, lin(0, -h, 0, -h + 60, [[0, rgba(DARK[3], 0.32)], [1, rgba(DARK[3], 0)]]));
    P.detail(wall, lin(0, -70, 0, 0, [[0, rgba(DARK[2], 0)], [1, rgba(DARK[2], 0.16)]]));
    // the wainscot
    const WH = 62;
    const wains = poly([[-2, -WH], [w + 2, -WH], [w + 2, 2], [-2, 2]]);
    const bath = room === 'tubs' || room === 'sauna';
    if (bath) {
      P.add(wains, lin(0, -WH, 0, 0, [[0, mixHex(WATER[1], PAPER[1], 0.3)], [1, mixHex(WATER[3], PAPER[2], 0.25)]]), false);
      // sea-green tiles: a soft grid, some paler, a glint on a few
      const tr = rng(w + h + (room === 'tubs' ? 3 : 9));
      for (let y = -WH + 15; y < 0; y += 15) P.stroke([[-2, y], [w + 2, y]], rgba(WATER[4], 0.22), 0.7, { clip: wains });
      for (let x = 15; x < w; x += 15) {
        P.stroke([[x, -WH], [x, 0]], rgba(WATER[4], 0.2), 0.7, { clip: wains });
        const row = Math.floor(tr() * 4);
        if (tr() < 0.3) P.detail(box(x + 1, -WH + row * 15 + 1, 13, 13, 2), rgba(tr() < 0.5 ? WATER[0] : WATER[3], 0.3), { clip: wains });
      }
    } else {
      P.add(wains, lin(0, -WH, 0, 0, [[0, WOOD[2]], [1, WOOD[3]]]), false);
      for (let x = 20; x < w; x += 25) P.stroke([[x, -WH + 2], [x, 0]], rgba(WOOD[4], 0.32), 0.8, { clip: wains });
      const gr = rng(w + h + 21);
      for (let x = 8; x < w; x += 25) if (gr() < 0.4) {
        const gy = -WH + 10 + gr() * 22;
        P.band(wains, [[x + 8, gy], [x + 8.6, gy + 16]], 1, rgba(WOOD[4], 0.16));
      }
    }
    P.band(wall, [[-2, -WH - 2], [w + 2, -WH - 2]], 5, DARK[1]);
    P.band(wall, [[-2, -WH - 3.6], [w + 2, -WH - 3.6]], 1.2, rgba(DARK[0], 0.8));
    // a rail high on the wall, thin
    P.band(wall, [[-2, -h + 74], [w + 2, -h + 74]], 3, rgba(DARK[1], 0.85));
    // the paper panels' frames: thin battens between the posts
    for (let x = BAY / 2; x < w; x += BAY) P.stroke([[x, -h + 76], [x, -WH - 4]], rgba(DARK[0], 0.5), 1.2);
    // the room's own wall things (behind the posts)
    if (room === 'hall') {
      // a frieze of round waves under the rail, indigo on paper
      for (let x = 14; x < w - 8; x += 28) {
        const off = Math.round((x - 14) / 28) % 2 ? 0 : 0;
        P.stroke(Array.from({ length: 9 }, (_, k) => [x + off + Math.cos(Math.PI + (k / 8) * Math.PI) * 12, -h + 100 - Math.sin((k / 8) * Math.PI) * 9]), rgba(NOREN[1], 0.42), 1.4);
        P.stroke(Array.from({ length: 7 }, (_, k) => [x + off + Math.cos(Math.PI + (k / 6) * Math.PI) * 6.5, -h + 100 - Math.sin((k / 6) * Math.PI) * 5]), rgba(NOREN[1], 0.3), 1.1);
      }
    }
    if (room === 'games') {
      // the scoreboard: a chalk board in a dark frame, hung from the rail
      const bx = BAY * 2.5;
      if (bx > a - 60 && bx < b + 60) {
        const fr = box(bx - 50, -h + 96, 100, 54, 4);
        P.stroke([[bx - 30, -h + 74], [bx - 30, -h + 97]], DARK[2], 1);
        P.stroke([[bx + 30, -h + 74], [bx + 30, -h + 97]], DARK[2], 1);
        P.add(fr, topLit(-h + 96, -h + 150, DARK, 1, 3), true, { lw: 1, lc: DARK[3] });
        const bd = box(bx - 45, -h + 101, 90, 44, 2.5);
        P.add(bd, lin(0, -h + 101, 0, -h + 145, [[0, '#5a7a6c'], [1, '#48665c']]), false);
        P.detail(ell(bx - 16, -h + 112, 30, 8, -0.2), rgba('#ffffff', 0.07), { clip: bd, blur: 3 });
        letterWords(P, bx - 18, -h + 113, 'LAMIAS', 'ssChalk', 46);
        letterWords(P, bx + 30, -h + 113, '99', 'ssChalkBig', 24);
        letterWords(P, bx - 18, -h + 133, 'GUESTS', 'ssChalk', 46);
        letterWords(P, bx + 30, -h + 133, '0', 'ssChalkBig', 24);
        P.stroke([[bx - 40, -h + 123], [bx + 40, -h + 123]], rgba('#f4fff8', 0.4), 0.7);
      }
    }
    if (room === 'sauna') {
      // towel hooks along the rail with striped towels hung on some
      const hr = rng(w * 3 + 5);
      for (let x = BAY * 1.2; x < BAY * 2.9; x += 34) {
        if (x < a - 20 || x > b + 20) continue;
        P.detail(ell(x, -h + 77, 2.2, 2.2), BRASS[2]);
        if (hr() < 0.7) {
          const C = hr() < 0.5 ? [ROSE[0], ROSE[1], ROSE[2]] : [WATER[0], WATER[1], WATER[2]];
          const tw = box(x - 8, -h + 78, 16, 40 + hr() * 14, 3);
          P.add(tw, lin(0, -h + 78, 0, -h + 130, [[0, C[0]], [1, C[1]]]), true, { lw: 0.7, lc: C[2] });
          for (let y = -h + 88; y < -h + 114; y += 9) P.band(tw, [[x - 8, y], [x + 8, y]], 2.4, rgba(C[2], 0.5));
        }
      }
    }
    // the round windows: a dark timber ring, pale sky glass, a cross of thin bars, a soft glint
    for (const q of windowsOf(room, w)) {
      if (q.x < a - 40 || q.x > b + 40) continue;
      P.add(ell(q.x, q.y, q.r + 4, q.r + 4), topLit(q.y - q.r, q.y + q.r, DARK, 0, 2), true, { lw: 1, lc: DARK[3] });
      const glass = ell(q.x, q.y, q.r, q.r);
      P.add(glass, lin(0, q.y - q.r, 0, q.y + q.r, [[0, '#c8ecf4'], [0.6, '#e6f8f4'], [1, '#fdf6e6']]), false);
      P.detail(ell(q.x - q.r * 0.3, q.y - q.r * 0.35, q.r * 0.6, q.r * 0.3, -0.6), rgba('#ffffff', 0.55), { clip: glass, blur: 1.4 });
      P.stroke([[q.x, q.y - q.r], [q.x, q.y + q.r]], DARK[1], 1.6, { clip: glass });
      P.stroke([[q.x - q.r, q.y], [q.x + q.r, q.y]], DARK[1], 1.6, { clip: glass });
    }
    // the posts (dark timber), the corner posts stouter; the ceiling beam along the top
    for (let x = 0; x <= w + 1; x += BAY) {
      const pw = x === 0 || x >= w - 1 ? DECK.post : 9;
      const px = x === 0 ? 0 : x >= w - 1 ? w - pw : x - pw / 2;
      if (px + pw < a - 4 || px > b + 4) continue;
      const post = poly([[px, -h], [px + pw, -h], [px + pw, 2], [px, 2]]);
      P.add(post, sideLit(px, px + pw, DARK, 0, 3), false);
      P.stroke([[px, -h], [px, 2]], rgba(DARK[3], 0.8), 0.9);
      P.stroke([[px + pw, -h], [px + pw, 2]], rgba(DARK[3], 0.8), 0.9);
      P.band(post, [[px + pw * 0.3, -h], [px + pw * 0.3, 2]], 1.4, rgba(DARK[0], 0.5));
    }
    const beam = poly([[-2, -h], [w + 2, -h], [w + 2, -h + 13], [-2, -h + 13]]);
    P.add(beam, topLit(-h, -h + 13, DARK, 2, 3), false);
    P.stroke([[-2, -h + 13], [w + 2, -h + 13]], rgba(DARK[3], 0.85), 1);
    P.band(beam, [[-2, -h + 10.5], [w + 2, -h + 10.5]], 1.4, rgba(DARK[0], 0.55));
  }, { out: DARK[3], lw: 1 });
}
// A bath floor's slab with its tiled eaves (local x from the tower's west wall, y 0 the floor line; `w` wide): honey
// planks' ends along its face, a dark beam under it, and outside each wall a little skirt roof of blue tiles: a wedge
// swooping out from the wall, thick there and thin at its upturned blunt tip, round tile ends along its lower edge, two
// dark rafters under it. (`eaveW` / `eaveE` false: no eave on that side: the roof's balcony, or a bridge, is there.)
const eaveTop = (d) => {
  const u = Math.max(0, Math.min(1, d / DECK.eave));
  const k = Math.max(0, Math.min(1, (u - 0.72) / 0.28));
  return -3 + 17 * (1 - (1 - u) * (1 - u)) - 4 * k * k * (3 - 2 * k);
};
export function deckPiece(w, eaveW = true, eaveE = true) {
  const E = DECK.eave;
  return piece(`ss:deck:${w}:${eaveW ? 1 : 0}${eaveE ? 1 : 0}`, [-E - 12, -8, w + E + 12, DECK.drop + 16], (P) => {
    for (const s of [-1, 1]) {
      if ((s < 0 && !eaveW) || (s > 0 && !eaveE)) continue;
      const x0 = s < 0 ? 0 : w;
      const X = (d) => x0 + s * d;
      // the rafters under it
      const raft = soft([[X(-2), 19], [X(E * 0.72), 21.5], [X(E * 0.72), 25.5], [X(-2), 28]], 2);
      P.add(raft, lin(0, 19, 0, 28, [[0, DARK[1]], [1, DARK[3]]]), true, { lw: 0.8, lc: DARK[3] });
      const top = [];
      for (let d = -2; d <= E; d += 6) top.push([X(d), d < 3 ? Math.max(eaveTop(d), 3) : eaveTop(d)]);
      top.push([X(E), eaveTop(E)]);
      const eave = soft([...top, [X(E + 3.5), eaveTop(E) + 2.4], [X(E + 1), eaveTop(E) + 5.6], [X(E * 0.86), 19.4], [X(E * 0.7), 21], [X(-2), 21]], 2.2);
      P.add(eave, lin(0, -3, 0, 21, [[0, TILE_C[1]], [0.5, TILE_C[2]], [1, TILE_C[3]]]), true, { lw: 1.1, lc: TILE_C[4] });
      P.band(eave, top.map(([x, y]) => [x, y + 2.2]), 2.6, rgba(TILE_C[0], 0.8), { blur: 0.5 });
      // its tile rolls: soft ribs down its slope, round tile ends along its lower edge
      for (let d = 7; d < E - 3; d += 8) P.stroke([[X(d), eaveTop(d) + 1.4], [X(d - 1.2), 20]], rgba(TILE_C[4], 0.42), 0.9, { clip: eave });
      for (let d = 5; d < E * 0.68; d += 8) P.add(ell(X(d), 21, 3.1, 2.5), lin(0, 18.5, 0, 23.5, [[0, TILE_C[1]], [1, TILE_C[3]]]), true, { lw: 0.7, lc: TILE_C[4] });
    }
    // the slab: its lit top edge, the planks' ends, the beam's shade under it
    const slab = box(-3, 0, w + 6, DECK.deep, 2.5);
    P.add(slab, lin(0, 0, 0, DECK.deep, [[0, WOOD[1]], [0.3, WOOD[2]], [1, WOOD[4]]]), true, { lw: 1.1, lc: WOOD[5] });
    P.band(slab, [[-3, 1.5], [w + 3, 1.5]], 2.2, rgba(WOOD[0], 0.95));
    for (let x = 22; x < w; x += 44) P.stroke([[x, 1], [x, 6.5]], rgba(WOOD[4], 0.5), 0.8, { clip: slab });
    P.band(slab, [[-3, 8], [w + 3, 8]], 0.9, rgba(WOOD[5], 0.45));
    for (let x = 30; x < w; x += 60) P.detail(ell(x, 12, 2, 1.6), rgba(WOOD[5], 0.5), { clip: slab });
  }, { out: WOOD[5], lw: 1.1 });
}
// The roof's valve balcony (local x from its west end, y 0 the floor; `w` out from the tower's wall): a short plank
// deck on two long brackets back to the wall, a low rail post at its west end with a brass cap.
export function balconyPiece(w) {
  return piece(`ss:balcony:${w}`, [-10, -40, w + 6, 78], (P) => {
    for (const bx of [w * 0.28, w * 0.74]) {
      const e = 6 + (w + 2 - bx) * 0.65;
      const br = soft([[bx - 3, 6], [bx + 4, 6], [w + 2, e], [w + 2, e + 10], [w - 6, e + 10]], 3);
      P.add(br, lin(0, 6, 0, 72, [[0, DARK[1]], [1, DARK[3]]]), true, { lw: 0.9, lc: DARK[3] });
      P.add(box(w - 12, e - 9, 16, 24, 4), lin(0, e - 9, 0, e + 15, [[0, DARK[1]], [1, DARK[3]]]), true, { lw: 0.9, lc: DARK[3] });
    }
    for (const bx of [w * 0.28, w * 0.74]) P.add(box(bx - 9, 8, 24, 11, 3.5), lin(0, 8, 0, 19, [[0, DARK[1]], [1, DARK[3]]]), true, { lw: 0.9, lc: DARK[3] });
    const slab = box(-4, 0, w + 6, 12, 2.5);
    P.add(slab, lin(0, 0, 0, 12, [[0, WOOD[1]], [0.3, WOOD[2]], [1, WOOD[4]]]), true, { lw: 1.1, lc: WOOD[5] });
    P.band(slab, [[-4, 1.5], [w + 2, 1.5]], 2.2, rgba(WOOD[0], 0.95));
    for (let x = 18; x < w; x += 22) P.stroke([[x, 1], [x, 6]], rgba(WOOD[4], 0.5), 0.8, { clip: slab });
    const post = box(-2, -34, 7, 38, 2.5);
    P.add(post, sideLit(-2, 5, DARK, 0, 3), true, { lw: 0.9, lc: DARK[3] });
    P.add(ell(1.5, -35, 5, 3), sideLit(-3.5, 6.5, BRASS, 0, 3), true, { lw: 0.7, lc: BRASS[3] });
  }, { out: WOOD[5], lw: 1 });
}
// The Grand Bath's basin behind the walkers (local x from the roof's x0; y 0 the floor): its back wall of upright
// cypress boards from `b0` to `b1`, a rounded post at each end, the water behind whoever wades (its surface at
// BATH.surf), and a low bamboo fence along the roof's back from `f0` to `f1`.
export function bathBackPiece(b0, b1, f0, f1) {
  return piece(`ss:bathback:${b0}:${b1}:${f0}:${f1}`, [f0 - 6, -60, f1 + 6, 4], (P) => {
    // the bamboo fence: canes standing between a kick board on the floor and a stout cap rail (no cane ends free), a
    // thin tie rail across their middle
    const fy = -44;
    for (const [x0, x1] of [[f0, b0 - 10], [b1 + 10, f1]]) {
      for (let x = x0 + 7; x < x1 - 4; x += 11) {
        P.add(box(x - 2.2, fy, 4.4, -fy - 4, 1), sideLit(x - 2.2, x + 2.2, BAMBOO, 1, 3), true, { lw: 0.6, lc: BAMBOO[4] });
        P.stroke([[x - 2, fy * 0.5], [x + 2, fy * 0.5]], rgba(BAMBOO[4], 0.5), 0.6);
      }
      const tie = box(x0 + 2, fy + 15, x1 - x0 - 4, 3.2, 1.6);
      P.add(tie, topLit(fy + 15, fy + 18.2, BAMBOO, 1, 3), true, { lw: 0.6, lc: BAMBOO[4] });
      const cap = box(x0, fy - 4, x1 - x0, 7, 3.5);
      P.add(cap, topLit(fy - 4, fy + 3, BAMBOO, 0, 3), true, { lw: 0.8, lc: BAMBOO[4] });
      P.band(cap, [[x0 + 3, fy - 2.2], [x1 - 3, fy - 2.2]], 1.2, rgba('#ffffff', 0.6));
      const kick = box(x0, -8, x1 - x0, 12, 2.5);
      P.add(kick, lin(0, -8, 0, 2, [[0, WOOD[2]], [1, WOOD[4]]]), true, { lw: 0.8, lc: WOOD[5] });
      P.band(kick, [[x0 + 2, -6.4], [x1 - 2, -6.4]], 1.1, rgba(WOOD[0], 0.8));
    }
    // the bath's back wall: upright boards, a cap rail, a post at each end
    const top = BATH.back;
    const wallB = box(b0 - 6, top, b1 - b0 + 12, -top + 3, 3);
    P.add(wallB, lin(0, top, 0, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[5] });
    for (let x = b0 + 8; x < b1; x += 17) P.stroke([[x, top + 3], [x, 0]], rgba(WOOD[4], 0.4), 0.8, { clip: wallB });
    const cap = box(b0 - 9, top - 4, b1 - b0 + 18, 6, 3);
    P.add(cap, topLit(top - 4, top + 2, WOOD, 0, 2), true, { lw: 0.9, lc: WOOD[5] });
    P.band(cap, [[b0 - 6, top - 2.6], [b1 + 6, top - 2.6]], 1.2, rgba('#ffffff', 0.7));
    // the water behind the waders
    const wtr = poly([[b0, BATH.surf], [b1, BATH.surf], [b1, 2], [b0, 2]]);
    P.add(wtr, lin(0, BATH.surf, 0, 2, [[0, WATER[1]], [1, WATER[3]]]), false);
    P.band(wtr, [[b0, BATH.surf + 1.2], [b1, BATH.surf + 1.2]], 2, rgba(WATER[0], 0.95));
    for (const x of [b0 - 6, b1 + 6]) {
      const post = box(x - 5, top - 10, 10, -top + 13, 4);
      P.add(post, sideLit(x - 5, x + 5, WOOD, 1, 4), true, { lw: 0.9, lc: WOOD[5] });
      P.add(ell(x, top - 10, 6.5, 3.4), sideLit(x - 6.5, x + 6.5, BRASS, 0, 3), true, { lw: 0.7, lc: BRASS[3] });
    }
  }, { out: WOOD[5], lw: 1 });
}

// ---------- the serpent standpipe ----------
// One stretch of the pipe up the wall (rows ty*PIPE_TILE.., absolute): a jade pipe winding like a serpent, a pale belly
// stripe down its wall side, soft scale arcs, a brass collar where it passes each floor's eave, a wall bracket by each
// collar, and on the lowest collar the leaky valve's red wheel.
export const PIPE_TILE = 400;
export const collarsOf = (L) => [L.PIPE.foot - 46, ...L.DECKS.map((d) => d.y + 11)];
export function pipePiece(L, ty) {
  const y0 = ty * PIPE_TILE;
  const y1 = y0 + PIPE_TILE;
  const P0 = L.PIPE;
  const xa = P0.x - PIPE.wind - PIPE.r - 22;
  const xb = P0.x + PIPE.wind + PIPE.r + 26;
  return piece(`ss:pipe:${H(L)}:${ty}`, [xa, y0 - 4, xb, y1 + 4], (P) => {
    const a = Math.max(L.ROOF.y - 6, y0 - 30);
    const z = Math.min(P0.foot + 12, y1 + 30);
    if (z <= a) return;
    const mid = [];
    for (let y = a; y <= z; y += 5) mid.push([pipeAt(L, Math.min(y, P0.foot)), y]);
    const body = poly(ribbon(mid, () => PIPE.r, { n: 2, caps: false }));
    P.add(body, sideLit(P0.x - PIPE.wind - PIPE.r, P0.x + PIPE.wind + PIPE.r, JADE, 1, 4), true, { lw: 1.1, lc: JADE[5] });
    // lit down its west side, its pale belly down the wall side
    P.band(body, mid.map(([x, y]) => [x - PIPE.r * 0.45, y]), 2.4, rgba(JADE[0], 0.7), { blur: 0.5 });
    P.band(body, mid.map(([x, y]) => [x + PIPE.r * 0.62, y]), 4.2, rgba('#fff6d0', 0.55));
    // scales: soft arcs across its back, every so often
    for (let y = Math.ceil(a / 13) * 13; y < z; y += 13) {
      const x = pipeAt(L, Math.min(y, P0.foot));
      P.stroke([[x - PIPE.r * 0.9, y - 2], [x - PIPE.r * 0.3, y + 2.4], [x + PIPE.r * 0.2, y - 1]], rgba(JADE[4], 0.4), 0.8, { clip: body });
    }
    collarsOf(L).forEach((cy, i) => {
      if (cy < y0 - 20 || cy > y1 + 20) return;
      const cx = pipeAt(L, cy);
      // the bracket back to the wall
      const br = box(cx, cy - 2.5, L.TOWER.x0 - cx + 2, 5, 2);
      P.add(br, topLit(cy - 2.5, cy + 2.5, BRASS, 2, 3), true, { lw: 0.7, lc: BRASS[3] });
      const col = box(cx - PIPE.r - 2.5, cy - 6, PIPE.r * 2 + 5, 12, 3);
      P.add(col, sideLit(cx - PIPE.r - 2.5, cx + PIPE.r + 2.5, BRASS, 0, 3), true, { lw: 0.9, lc: BRASS[3] });
      P.band(col, [[cx - PIPE.r, cy - 3.4], [cx + PIPE.r, cy - 3.4]], 1.2, rgba('#ffffff', 0.7));
      for (const s of [-1, 1]) P.detail(ell(cx + s * (PIPE.r - 1), cy + 1.5, 1.3, 1.3), rgba(BRASS[3], 0.8));
      if (i === 0) {
        // the leaky valve: a red wheel on a short stem, on the pipe's west side
        const wx = cx - PIPE.r - 12;
        P.add(box(wx, cy - 2, 12, 4, 2), sideLit(wx, wx + 12, BRASS, 1, 3), true, { lw: 0.7, lc: BRASS[3] });
        P.add(ell(wx - 1, cy, 4, 9.5), lin(0, cy - 9.5, 0, cy + 9.5, [[0, RED[1]], [1, RED[3]]]), true, { lw: 0.9, lc: RED[3] });
        P.detail(ell(wx - 1, cy, 1.8, 5.4), rgba(RED[3], 0.55));
        P.detail(ell(wx - 2, cy - 5, 1.2, 2.2), rgba('#ffffff', 0.6));
      }
    });
    // its foot: a stone boot it comes up out of (planted)
    if (z > P0.foot - 4) {
      const fx = pipeAt(L, P0.foot);
      const boot = soft([[fx - 17, P0.foot + 12], [fx - 15, P0.foot - 10], [fx - 9, P0.foot - 16], [fx + 9, P0.foot - 16], [fx + 15, P0.foot - 10], [fx + 17, P0.foot + 12]], 5);
      P.add(boot, lin(0, P0.foot - 16, 0, P0.foot + 6, [[0, CRUST[1]], [1, EARTH[3]]]), true, { lw: 1, lc: EARTH[4] });
      P.band(boot, [[fx - 10, P0.foot - 13], [fx + 10, P0.foot - 13]], 2, rgba('#ffffff', 0.8));
    }
  }, { out: JADE[5], lw: 1.1 });
}
// The pipe's neck over the roof and its head (absolute): the jade pipe arching up off the wall and over to the bath,
// ending in a carved serpent's head, its mouth the tap (the water pours from it: index.js), a brass collar behind the
// head, a calm carved face: a closed eye's curve, a round cheek.
export function pipeHeadPiece(L) {
  const neck = pipeNeck(L);
  const xs = neck.map((p) => p[0]);
  const ys = neck.map((p) => p[1]);
  return piece(`ss:pipehead:${H(L)}`, [Math.min(...xs) - 16, Math.min(...ys) - 16, Math.max(...xs) + 26, L.ROOF.y + 4], (P) => {
    const mid = [];
    for (let i = 0; i < neck.length - 1; i++) for (let k = 0; k < 8; k++) {
      const [p0, p1, p2, p3] = [neck[Math.max(0, i - 1)], neck[i], neck[i + 1], neck[Math.min(neck.length - 1, i + 2)]];
      const t = k / 8;
      mid.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t)));
    }
    mid.push(neck[neck.length - 1]);
    const body = poly(ribbon(mid, () => PIPE.r, { n: 2, caps: false }));
    P.add(body, lin(0, Math.min(...ys) - 10, 0, L.ROOF.y, [[0, JADE[1]], [0.5, JADE[2]], [1, JADE[4]]]), true, { lw: 1.1, lc: JADE[5] });
    P.band(body, mid.map(([x, y]) => [x - 2, y - PIPE.r * 0.4]), 2.4, rgba(JADE[0], 0.7), { blur: 0.5 });
    // where it comes up through the balcony floor: a brass flange round it, standing on the planks (planted)
    {
      const [fx, fy] = neck[0];
      const fl = box(fx - PIPE.r - 5, fy - 7, PIPE.r * 2 + 10, 11, 3);
      P.add(fl, sideLit(fx - PIPE.r - 5, fx + PIPE.r + 5, BRASS, 0, 3), true, { lw: 0.9, lc: BRASS[3] });
      P.band(fl, [[fx - PIPE.r - 2, fy - 4.8], [fx + PIPE.r + 2, fy - 4.8]], 1.2, rgba('#ffffff', 0.7));
    }
    for (let i = 6; i < mid.length - 8; i += 5) {
      const [x, y] = mid[i];
      P.stroke([[x - 5, y - 4], [x, y + 1], [x + 5, y - 4]], rgba(JADE[4], 0.35), 0.8, { clip: body });
    }
    // the head: a rounded serpent's head looking down at the bath, its snout the spout
    const [hx, hy] = neck[neck.length - 1];
    const head = curve([[hx - 15, hy - 22], [hx + 2, hy - 28], [hx + 17, hy - 16], [hx + 19, hy + 2], [hx + 12, hy + 15], [hx, hy + 19], [hx - 11, hy + 14], [hx - 16, hy]]);
    P.add(head, lin(hx - 16, 0, hx + 19, 0, [[0, JADE[1]], [0.5, JADE[2]], [1, JADE[3]]]), true, { lw: 1.1, lc: JADE[5] });
    P.detail(ell(hx - 4, hy - 16, 9, 4.4, -0.3), rgba(JADE[0], 0.7), { clip: head, blur: 0.8 });
    P.detail(ell(hx + 1, hy + 12, 9, 5), rgba('#fff6d0', 0.6), { clip: head });
    // its mouth: a dark round spout under its snout
    P.add(ell(hx + 1, hy + 17.5, 5.6, 2.6), '#2c5a52', true, { lw: 0.7, lc: JADE[5], clip: head, lineClip: head });
    // the calm face: a closed eye's curve, a brass rivet brow, a round pink cheek
    P.stroke([[hx + 3, hy - 5], [hx + 7, hy - 2.4], [hx + 11.5, hy - 5]], JADE[5], 1.3);
    P.detail(ell(hx + 9, hy + 3, 3.4, 2.2), rgba(ROSE[1], 0.55));
    // the collar behind the head
    const [cx, cy] = mid[mid.length - 9];
    const col = box(cx - PIPE.r - 3, cy - 5, PIPE.r * 2 + 6, 10, 3);
    P.add(col, sideLit(cx - PIPE.r - 3, cx + PIPE.r + 3, BRASS, 0, 3), true, { lw: 0.9, lc: BRASS[3] });
    P.band(col, [[cx - PIPE.r, cy - 2.8], [cx + PIPE.r, cy - 2.8]], 1.1, rgba('#ffffff', 0.7));
  }, { out: JADE[5], lw: 1.1 });
}

// ---------- the bamboo ladders ----------
// (its top's middle at 0,0, `h` down to its foot; planted on the floor below) Two green bamboo canes, their joints
// ringed, round rungs lashed on with pale twine, the canes' tops standing a hand over the floor above.
export function ladderPiece(h) {
  return piece(`ss:ladder:${h}`, [-17, -16, 17, h + 8], (P) => {
    for (const s of [-1, 1]) {
      const x = s * 11;
      const cane = box(x - 2.4, -12, 4.8, h + 18, 2.4);
      P.add(cane, sideLit(x - 2.4, x + 2.4, BAMBOO, 1, 3), true, { lw: 0.8, lc: BAMBOO[4] });
      P.band(cane, [[x - 1, -10], [x - 1, h + 4]], 1, rgba(BAMBOO[0], 0.7));
      for (let y = 6; y < h + 2; y += 34) P.stroke([[x - 2.4, y], [x + 2.4, y]], rgba(BAMBOO[4], 0.7), 1);
    }
    for (let y = 16; y < h - 6; y += 22) {
      const rung = box(-12.5, y - 2.2, 25, 4.4, 2.2);
      P.add(rung, topLit(y - 2.2, y + 2.2, BAMBOO, 1, 3), true, { lw: 0.7, lc: BAMBOO[4] });
      for (const s of [-1, 1]) P.detail(box(s * 11 - 3, y - 3, 6, 6, 2), rgba(WOOD[0], 0.92));
    }
  }, { out: BAMBOO[4], lw: 0.8 });
}

// ---------- the plank bridge ----------
// The stretch [a, b] of the bridge (local x from its west end, y 0 its floor; `len` long): planks on two hawsers, a
// rope rail behind on short posts, the planks dark and mossy where the falls' spray keeps them wet (`wet`: [x0, x1]).
export function plankPiece(len, a, b, wet = null) {
  return piece(`ss:plank:${len}:${a}:${b}:${wet ? wet.map(Math.round).join('-') : ''}`, [a - 6, -PLANK.rail - 10, b + 6, 30], (P) => {
    // the rope rail behind, sagging between its posts
    const posts = [];
    const n = Math.max(2, Math.round(len / 104));
    for (let i = 0; i <= n; i++) posts.push(4 + ((len - 8) * i) / n);
    for (let i = 0; i < n; i++) {
      const [x0, x1] = [posts[i], posts[i + 1]];
      const sag = Array.from({ length: 9 }, (_, k) => [x0 + ((x1 - x0) * k) / 8, -PLANK.rail + 4 + 7 * Math.sin((k / 8) * Math.PI)]);
      P.stroke(sag, WOOD[4], 2.2);
      P.stroke(sag.map(([x, y]) => [x, y - 0.6]), rgba(WOOD[1], 0.8), 0.8);
    }
    for (const x of posts) {
      const post = box(x - 2.6, -PLANK.rail, 5.2, PLANK.rail + 3, 2.4);
      P.add(post, sideLit(x - 2.6, x + 2.6, WOOD, 2, 4), true, { lw: 0.8, lc: WOOD[5] });
      P.add(ell(x, -PLANK.rail, 3.6, 2.2), WOOD[1], true, { lw: 0.6, lc: WOOD[5] });
    }
    // the hawsers under the planks, a soft sag
    for (const dy of [PLANK.deep + 1, PLANK.deep + 5]) {
      const line = Array.from({ length: 25 }, (_, k) => [(len * k) / 24, dy + 10 * Math.sin((k / 24) * Math.PI)]);
      P.stroke(line, WOOD[5], 2);
    }
    // the planks: each its own tone, a gap between, wet ones darker with a moss edge
    const r = rng(len * 7 + 1);
    for (let x = 0; x < len; x += 13) {
      const w = Math.min(12, len - x);
      const isWet = wet && x + w > wet[0] && x < wet[1];
      const t = r();
      const C = isWet ? [mixHex(WOOD[3], '#5a8a78', 0.3), mixHex(WOOD[5], '#3a6a5e', 0.35)] : [mixHex(WOOD[1], WOOD[2], t), mixHex(WOOD[3], WOOD[4], t)];
      const pl = box(x, 0, w, PLANK.deep, 2);
      P.add(pl, lin(0, 0, 0, PLANK.deep, [[0, C[0]], [1, C[1]]]), true, { lw: 0.7, lc: WOOD[5] });
      P.band(pl, [[x + 1, 1.2], [x + w - 1, 1.2]], 1.2, rgba(isWet ? '#c8f0e0' : WOOD[0], 0.8));
    }
  }, { out: WOOD[5], lw: 0.8 });
}

// ---------- the jetty ----------
// (its deck's west end at 0,0, `w` long, `deep` down to the bed; planted on the bed) Honey planks on two posts, a
// mooring post at its land end with a wooden bath bucket hung on it.
export function jettyPiece(w, deep, bank = 30) {
  return piece(`ss:jetty:${w}:${deep}:${bank}`, [-14, -24, w + 8, deep + 6], (P) => {
    for (const x of [bank + 8, w - 12]) P.add(box(x - 3.5, 4, 7, deep, 2.5), sideLit(x - 3.5, x + 3.5, WOOD, 2, 4), true, { lw: 0.8, lc: WOOD[5] });
    const deck = soft([[-2, 0], [w + 2, 0], [w + 2, 7], [-2, 7]], 2.5);
    P.add(deck, lin(0, 0, 0, 7, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.9, lc: WOOD[5] });
    P.band(deck, [[0, 1.2], [w, 1.2]], 1.6, rgba(WOOD[0], 0.9));
    for (let x = 14; x < w; x += 14) P.stroke([[x, 1], [x, 6]], rgba(WOOD[4], 0.5), 0.8);
    P.add(box(-2, -18, 8, 22, 3), sideLit(-2, 6, WOOD, 2, 4), true, { lw: 0.8, lc: WOOD[5] });
    P.add(ell(2, -18, 4.4, 1.8), WOOD[0], true, { lw: 0.6, lc: WOOD[5] });
    // the bucket on its hook
    const bk = soft([[-12, -12], [-3, -12], [-4.4, -2], [-10.6, -2]], 2);
    P.stroke([[-11, -12], [-7.5, -17], [-4, -12]], WOOD[5], 0.9);
    P.add(bk, sideLit(-12, -3, WOOD, 1, 3), true, { lw: 0.7, lc: WOOD[5] });
    P.band(bk, [[-11.5, -8.6], [-3.6, -8.6]], 1.2, rgba(BRASS[2], 0.9));
  }, { out: WOOD[5], lw: 0.9 });
}

// ---------- the falls' still sheet ----------
// The falls' middle and half width `y` down from their top (local x from their own middle; `w` their full width): they
// slide off the snowy top's tip (`lip`, its local x) as a narrow tongue and fan out to their full width a little way
// down. (index.js runs its streaks and its veil down the same lines.)
const FAN = 240;
const fan = (y) => {
  const u = Math.max(0, Math.min(1, y / FAN));
  return u * u * (3 - 2 * u);
};
export const fallsMid = (lip, y) => (lip - 18) * (1 - fan(y));
export const fallsHalf = (w, y) => 20 + (w / 2 - 20) * fan(y);
// One stretch of the falling water behind the walkers (rows ty*FALLS_TILE.. from its top; `h` its whole drop): a soft
// pale column, bluer at its edges, long streaks in it (the moving streaks, the mist and the foam are index.js).
export const FALLS_TILE = 420;
export function fallsPiece(w, h, ty, lip) {
  const y0 = ty * FALLS_TILE;
  const y1 = Math.min(h, y0 + FALLS_TILE);
  return piece(`ss:falls:${w}:${h}:${ty}:${lip}`, [-w / 2 - 8, y0 - 2, Math.max(w / 2, lip + 4) + 8, y1 + 2], (P) => {
    const pts = [];
    for (let y = y0 - 4; y <= y1 + 4; y += 8) pts.push([fallsMid(lip, y) - fallsHalf(w, y), y]);
    for (let y = y1 + 4; y >= y0 - 4; y -= 8) pts.push([fallsMid(lip, y) + fallsHalf(w, y), y]);
    const body = poly(pts);
    // (shaded across its own width at every height: soft upright bands laid along its fan, so its edges are mist,
    // never a ruled line)
    const mid = [];
    for (let y = y0 - 14; y <= y1 + 14; y += 8) mid.push([fallsMid(lip, y), y]);
    const span = y1 - y0 + 28;
    for (const [wd, c, a, bl] of [[1.62, WATER[2], 0.5, 5], [1.3, WATER[1], 0.6, 4], [0.96, WATER[0], 0.75, 3.4], [0.5, '#ffffff', 0.85, 3]]) {
      P.band(body, mid, (u) => fallsHalf(w, y0 - 14 + span * u) * wd, rgba(c, a), { blur: bl, n: 3 });
    }
    const r = rng(ty * 13 + w);
    for (let q = -0.86; q < 0.9; q += 0.1 + r() * 0.12) {
      const line = [];
      for (let y = y0 - 4; y <= y1 + 4; y += 28) line.push([fallsMid(lip, y) + q * fallsHalf(w, y) + (r() - 0.5) * 2, y]);
      P.band(body, line, 0.6 + r() * 1.2, rgba(r() < 0.5 ? WATER[1] : '#ffffff', 0.5), { blur: 0.6, n: 2 });
    }
  }, { out: WATER[3], lw: 1 });
}
// The falls' landing (absolute): a shallow wet pan worn in the ground under them, ringed with pale crust, and the rill
// that carries their water west along the yard into the fishing pool.
export function rillPiece(L) {
  const A = L.FALLS;
  const K = L.POOL;
  const G = L.GY;
  const x0 = K ? K.x1 - 3 : A.x0 - 60;
  return piece(`ss:rill:${H(L)}`, [x0 - 6, G - 4, A.x1 + 34, G + 14], (P) => {
    const rill = soft([[x0, G + 0.6], [A.x0 - 8, G + 0.6], [A.x0 - 8, G + 5.4], [x0, G + 5.4]], 2.2);
    P.add(rill, lin(0, G, 0, G + 6, [[0, WATER[1]], [1, WATER[3]]]), true, { lw: 0.8, lc: EARTH[4] });
    P.band(rill, [[x0, G + 1.6], [A.x0 - 8, G + 1.6]], 1, rgba('#ffffff', 0.9));
    const pan = soft([[A.x0 - 22, G + 0.6], [A.x1 + 22, G + 0.6], [A.x1 + 22, G + 4.4], [A.x1 + 8, G + 8.4], [A.x0 - 8, G + 8.4], [A.x0 - 22, G + 4.4]], 3.4);
    P.add(pan, lin(0, G, 0, G + 9, [[0, WATER[0]], [0.4, WATER[1]], [1, WATER[3]]]), true, { lw: 0.9, lc: EARTH[4] });
    P.band(pan, [[A.x0 - 20, G + 1.8], [A.x1 + 20, G + 1.8]], 1.4, rgba('#ffffff', 0.95));
    for (const [x, rr] of [[A.x0 - 30, 5], [A.x1 + 30, 5.6]]) P.add(ell(x, G + 3, rr, rr * 0.7), lin(0, G, 0, G + 6, [[0, CRUST[0]], [1, CRUST[3]]]), true, { lw: 0.7, lc: EARTH[4] });
  }, { out: EARTH[4], lw: 0.9 });
}

// ---------- the doors ----------
// The snowy cut up to Frozen Peak (its floor's middle at 0,0; planted): a round-topped cleft in the cliff's snowy rock,
// pale blue inside with the Peak's cold daylight, snow banked at its sides, a signpost pointing east hung with blunt
// icicles, a small round pine under a pat of snow.
export function peakDoorPiece() {
  const w = 40;
  const h = 86;
  return piece(`ss:ledge:peakdoor:${F()}`, [-166, -h - 70, 110, 14], (P) => {
    const rock = curve([[110, 14], [110, -h - 60], [30, -h - 54], [-w - 26, -h - 24], [-w - 36, -h * 0.4], [-w - 30, 14], [-10, 13], [60, 13]]);
    P.add(rock, lin(-w - 30, 0, 80, 0, [[0, mixHex(EARTH[2], SNOW[2], 0.5)], [1, mixHex(EARTH[4], SNOW[3], 0.4)]]), true, { lw: 1.3, lc: EARTH[5] });
    // snow on its shoulders
    const cap = curve([[110, -h - 62], [30, -h - 58], [-w - 24, -h - 28], [-w - 36, -h * 0.5], [-w - 22, -h * 0.62], [-w * 0.4, -h - 30], [40, -h - 38], [110, -h - 36]]);
    P.add(cap, lin(0, -h - 60, 0, -h - 20, [[0, SNOW[0]], [1, SNOW[2]]]), true, { lw: 1, lc: SNOW[3], clip: rock, lineClip: rock });
    const hole = curve([[-w, 8], [-w - 2, -h * 0.5], [-w * 0.55, -h + 2], [0, -h - 6], [w * 0.55, -h + 2], [w + 2, -h * 0.5], [w, 8]]);
    P.add(hole, lin(0, -h, 0, 8, [[0, '#a8c4ec'], [0.6, '#d4e6fa'], [1, '#f4faff']]), true, { lw: 1.2, lc: SNOW[3] });
    P.detail(ell(w * 0.2, -h * 0.45, w * 0.6, h * 0.42), rgba('#ffffff', 0.7), { clip: hole, blur: 8 });
    // far snowy steps going up inside
    for (let k = 0; k < 4; k++) P.detail(box(-w + 8 + k * 9, -6 - k * 12, w * 2 - 16 - k * 14, 5, 2.4), rgba(SNOW[2], 0.7 - k * 0.12), { clip: hole });
    // snow banked at its foot either side
    for (const s of [-1, 1]) {
      // (the west one shorter: it stays on the bluff's own foot)
      const o = s < 0 ? 0.62 : 1;
      const bank = soft([[s * (w - 9), 8], [s * (w - 9), -5], [s * (w + 1), -12], [s * (w + 16 * o), -13], [s * (w + 30 * o), -7], [s * (w + 37 * o), 8]], 6);
      P.add(bank, lin(0, -12, 0, 8, [[0, SNOW[0]], [1, SNOW[2]]]), true, { lw: 0.9, lc: SNOW[3] });
    }
    // the little pine under its pat of snow
    const px = -132;
    P.add(box(px - 3, -14, 6, 26, 2.5), sideLit(px - 3, px + 3, DARK, 1, 3), true, { lw: 0.8, lc: DARK[3] });
    for (const [y, rr] of [[-22, 19], [-38, 15], [-52, 10.5]]) {
      const tier = curve([[px - rr, y + 8], [px - rr * 0.5, y - 10], [px, y - 16], [px + rr * 0.5, y - 10], [px + rr, y + 8], [px, y + 12]]);
      P.add(tier, lin(0, y - 16, 0, y + 12, [[0, '#8cc8a4'], [1, '#4c8a74']]), true, { lw: 0.9, lc: '#3a6c5e' });
      P.detail(curve([[px - rr * 0.7, y - 2], [px - rr * 0.36, y - 11], [px, y - 16.5], [px + rr * 0.36, y - 11], [px + rr * 0.7, y - 2], [px, y - 7]]), rgba(SNOW[0], 0.95), { clip: tier });
    }
    signpost(P, -84, [-128, -98, -44, -74], 'Frozen Peak', 1, [SNOW[0], SNOW[1], '#a8c0e6', '#7c98cc', '#5a74ae', '#445a8c'], 'ssRoad');
    // blunt icicles under its board
    for (const [x, l] of [[-118, 8], [-104, 5], [-70, 9], [-56, 6]]) P.detail(curve([[x - 2.4, -74], [x - 1.8, -74 + l * 0.7], [x, -74 + l], [x + 1.8, -74 + l * 0.7], [x + 2.4, -74]]), rgba('#e4f2ff', 0.95));
  }, { out: EARTH[5], lw: 1.2 });
}
// The sugar-rock arch to the Candy Volcano road (its floor's middle at 0,0; planted): pink sugar rock grown out of the
// cliff, icing dripping over its top, a warm caramel glow inside, a striped signpost with a lollipop on it.
export function candyDoorPiece() {
  const w = 42;
  const h = 84;
  return piece(`ss:candydoor:${F()}`, [-172, -h - 62, 104, 14], (P) => {
    const rock = curve([[104, 14], [104, -h - 52], [26, -h - 48], [-w - 22, -h - 22], [-w - 34, -h * 0.4], [-w - 28, 14]]);
    P.add(rock, lin(-w - 30, 0, 80, 0, [[0, CANDY[1]], [0.6, CANDY[2]], [1, CANDY[3]]]), true, { lw: 1.3, lc: CANDY[4] });
    // sugar crystals' soft facets
    const r = rng(57);
    for (let k = 0; k < 9; k++) {
      const x = -w - 20 + r() * (w + 110);
      const y = -h - 40 + r() * (h + 30);
      P.detail(soft([[x, y - 5], [x + 5, y], [x, y + 5], [x - 5, y]], 2), rgba(r() < 0.5 ? CANDY[0] : CANDY[3], 0.3), { clip: rock });
    }
    // icing over its top, dripping in rounded drops
    const ice = curve([[104, -h - 54], [26, -h - 50], [-w - 22, -h - 24], [-w - 34, -h * 0.55], [-w - 24, -h * 0.5], [-w - 20, -h * 0.7], [-w - 6, -h - 4], [-w + 8, -h - 22], [6, -h - 18], [18, -h - 34], [40, -h - 26], [60, -h - 38], [104, -h - 30]]);
    P.add(ice, lin(0, -h - 54, 0, -h - 10, [[0, '#ffffff'], [1, '#fff0e0']]), true, { lw: 1, lc: '#e8c8b4', clip: rock, lineClip: rock });
    const hole = curve([[-w, 8], [-w - 2, -h * 0.5], [-w * 0.55, -h + 2], [0, -h - 6], [w * 0.55, -h + 2], [w + 2, -h * 0.5], [w, 8]]);
    P.add(hole, lin(0, -h, 0, 8, [[0, '#8a4a5c'], [0.6, '#b46a64'], [1, '#d88a6a']]), true, { lw: 1.2, lc: CANDY[4] });
    P.detail(ell(w * 0.2, -h * 0.4, w * 0.55, h * 0.4), rgba('#ffc890', 0.6), { clip: hole, blur: 9 });
    P.detail(ell(w * 0.2, -h * 0.42, w * 0.26, h * 0.2), rgba('#fff0c8', 0.7), { clip: hole, blur: 6 });
    P.detail(poly([[-w, 2], [w, 2], [w, 10], [-w, 10]]), rgba('#8a4a5c', 0.4), { clip: hole });
    // sprinkles tumbled out along the floor
    for (const [x, c, an] of [[-30, '#7cd0f0', 0.4], [-18, '#ffe070', -0.5], [-6, '#b4ecc8', 1.1], [14, '#ffa2c6', 0.2]]) P.detail(ell(x, 4.6, 3, 1.2, an), c);
    // the candy-striped signpost and its lollipop
    const sx = -92;
    const post = box(sx - 3.5, -72, 7, 84, 3);
    P.add(post, '#fff6ee', true, { lw: 0.9, lc: CANDY[4] });
    for (let y = -68; y < 8; y += 12) P.detail(poly([[sx - 3.5, y], [sx + 3.5, y - 5], [sx + 3.5, y + 1], [sx - 3.5, y + 6]]), rgba(CANDY[3], 0.9), { clip: post });
    signpost(P, null, [-138, -98, -50, -74], 'Candy Volcano', 1, ['#fff6fa', '#ffe0ec', '#ffb4d0', '#f284a8', '#cc5c84', '#a04468'], 'ssRoad');
    P.stroke([[-146, -74], [-146, -112]], '#fff6ee', 2.4);
    const lol = ell(-146, -122, 10, 10);
    P.add(lol, CANDY[1], true, { lw: 1, lc: CANDY[4] });
    P.stroke(Array.from({ length: 26 }, (_, k) => [-146 + Math.cos(k * 0.5) * (k * 0.36), -122 + Math.sin(k * 0.5) * (k * 0.36)]), CANDY[3], 1.6, { clip: lol });
    P.detail(ell(-149, -126, 3, 1.8, -0.6), rgba('#ffffff', 0.7));
  }, { out: CANDY[4], lw: 1.2 });
}
// The rose arch behind the falls (its floor's middle at 0,0; planted): a mound of dark wet rock under the falling
// water, a round arch in it wreathed in roses. `open` false: thick thorny roses grown right across it ("roses grow
// thick behind the waterfall"); true: the way in, rose-lit, a rose for its keystone.
export const GROTTO = { w: 34, h: 72 };
export function grottoPiece(open) {
  const { w, h } = GROTTO;
  return piece(`ss:grotto:${open ? 'o' : 's'}`, [-92, -h - 60, 92, 14], (P) => {
    const rock = curve([[-88, 14], [-84, -h * 0.5], [-58, -h - 22], [-18, -h - 48], [26, -h - 44], [62, -h - 16], [82, -h * 0.45], [88, 14]]);
    P.add(rock, lin(-88, 0, 88, 0, [[0, mixHex(EARTH[2], '#9ab0c4', 0.35)], [0.5, mixHex(EARTH[3], '#8a9cb8', 0.4)], [1, mixHex(EARTH[4], '#7486a8', 0.4)]]), true, { lw: 1.3, lc: EARTH[5] });
    // wet: pale sheen streaks down it, moss at its foot
    const r = rng(29);
    for (let k = 0; k < 7; k++) {
      const x = -70 + k * 22 + r() * 8;
      P.band(rock, [[x, -h - 40], [x + 2, -h * 0.4], [x - 1, 6]], 3 + r() * 3, rgba(WATER[0], 0.22), { blur: 1.6 });
    }
    for (const s of [-1, 1]) P.detail(curve([[s * 88, 12], [s * 80, -8], [s * 62, -3], [s * 52, 12]]), rgba('#7cb48c', 0.6), { clip: rock, blur: 0.6 });
    const hole = curve([[-w, 8], [-w - 2, -h * 0.5], [-w * 0.55, -h + 2], [0, -h - 6], [w * 0.55, -h + 2], [w + 2, -h * 0.5], [w, 8]]);
    P.add(hole, lin(0, -h, 0, 8, [[0, '#4a2440'], [0.6, '#7a3458'], [1, '#a84870']]), true, { lw: 1.2, lc: ROSE[4] });
    if (open) {
      P.detail(ell(0, -h * 0.4, w * 0.6, h * 0.42), rgba(ROSE[1], 0.6), { clip: hole, blur: 9 });
      P.detail(ell(0, -h * 0.42, w * 0.3, h * 0.2), rgba('#fff0f4', 0.7), { clip: hole, blur: 6 });
      P.detail(poly([[-w, 2], [w, 2], [w, 10], [-w, 10]]), rgba('#4a2440', 0.4), { clip: hole });
    } else {
      // the briars grown across it: crossing stems in soft S curves, leaves, roses
      const br = rng(61);
      P.detail(hole, rgba('#3a1c34', 0.5));
      for (let k = 0; k < 6; k++) {
        const x0 = -w + 6 + br() * (w * 2 - 12);
        const x1 = -w + 6 + br() * (w * 2 - 12);
        const stem = Array.from({ length: 9 }, (_, i) => [x0 + ((x1 - x0) * i) / 8 + Math.sin(i * 0.9 + k) * 6, 6 - ((h + 2) * i) / 8]);
        P.stroke(stem, LEAF[3], 2.2, { clip: hole });
        P.stroke(stem.map(([x, y]) => [x - 0.6, y]), rgba(LEAF[1], 0.6), 0.7, { clip: hole });
        for (let i = 1; i < 8; i += 2) P.detail(ell(stem[i][0] + 3, stem[i][1], 3.6, 2, k + i), LEAF[2], { clip: hole });
      }
      for (let k = 0; k < 9; k++) {
        const x = -w + 8 + br() * (w * 2 - 16);
        const y = -4 - br() * (h - 10);
        rose(P, x, y, 3.6 + br() * 2);
      }
    }
    // the wreath round the arch: leaves and roses, a big rose for its keystone
    const wr = rng(83);
    const ring = [[-w - 5, 2], [-w - 7, -h * 0.5], [-w * 0.6, -h - 3], [0, -h - 11], [w * 0.6, -h - 3], [w + 7, -h * 0.5], [w + 5, 2]];
    P.stroke(Array.from({ length: 31 }, (_, i) => {
      const t = (i / 30) * (ring.length - 1);
      const k = Math.min(ring.length - 2, Math.floor(t));
      const u = t - k;
      return [ring[k][0] + (ring[k + 1][0] - ring[k][0]) * u, ring[k][1] + (ring[k + 1][1] - ring[k][1]) * u];
    }), LEAF[3], 3);
    for (let i = 0; i < 22; i++) {
      const t = ((i + 0.5) / 22) * (ring.length - 1);
      const k = Math.min(ring.length - 2, Math.floor(t));
      const u = t - k;
      const x = ring[k][0] + (ring[k + 1][0] - ring[k][0]) * u;
      const y = ring[k][1] + (ring[k + 1][1] - ring[k][1]) * u;
      P.detail(ell(x + (wr() - 0.5) * 5, y + (wr() - 0.5) * 5, 4.4, 2.4, wr() * 3), wr() < 0.5 ? LEAF[2] : LEAF[1]);
      if (i % 3 === 1) rose(P, x + (wr() - 0.5) * 3, y + (wr() - 0.5) * 3, 3.4 + wr() * 1.4);
    }
    rose(P, 0, -h - 12, 7);
  }, { out: EARTH[5], lw: 1.2 });
}
export { TAU };
