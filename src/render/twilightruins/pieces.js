// Twilight Ruins' pieces (index.js places them where layout.js says), every one drawn new for the ruins (the player,
// 2026-12-06: "never reuse props and drawings for now, always create new hd ones"): the Moon Guard's walls (the
// gatehouse, the rampart, the guard post, the east wall, the last tower) in lilac moonstone at dusk, the watchtower, the
// crypt under it all (the old barracks, the crypt hall and its shield wall, the east passage), the courtyard's
// slab, the Moon Temple (its steps, its cella and door, its columns, the fallen lintel, its entablature and pediment,
// the ridge walk), the Acolytes' great censer, the ladders and ropes, the HALT! sign, the moss sandbags, the Caped
// Candle, the bunks, the sentry board, the gargoyle nest with the surrender letter, the three doors (the gatehouse gate,
// the fox torii, the crypt tunnel), the lamps and the gathering spots' places. Each is painted once (bossart/kit.js
// pieces), at the softer standard: thin soft outlines in each thing's own tone (never near-black), no blob rows, small
// detail without outlines. Local y 0 is the floor line; whatever stands on a floor runs on below it so the painter can
// plant it (cut at the floor, no bottom outline). The light: the sun just down in the west, so every west face and top
// edge holds a warm rim and the east faces sink into lilac shade.
import { TAU, lerp, poly, ell, lin, rad, rgba, mixHex, ribbon, piece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterSign, letterWords, lettersReady } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { curve } from '../windycanyon/pieces.js';
import { HALF, TEMPLE } from './layout.js';

// the ruins' own colours, light to deep: lilac moonstone, the crypt's shadowed stone, moss, wood, the Moon Guard's
// bronze, its indigo cloth, the fox shrine's red, wax, the dusk's warm rim light
export const STONE = ['#f6f0fc', '#dcd0ee', '#bcaed8', '#9a8abe', '#76679e'];
export const DEEP = ['#9a8cc2', '#7a6caa', '#5e5290', '#463c76', '#322a5a'];
export const MOSS = ['#eefae0', '#c4eab0', '#94d0a4', '#68ac8c', '#4a8a74'];
export const WOOD = ['#f8e8dc', '#dcbca4', '#b48e74', '#8a6a58', '#644c46'];
export const BRONZE = ['#fff2cc', '#f4d088', '#d8a45a', '#a87842', '#765434'];
export const CLOTH = ['#d8d4fa', '#9c94e0', '#7068c0', '#524a9c', '#3a3474'];
export const RED = ['#ffe2d8', '#f8a08a', '#e06a5e', '#b44a4e', '#86343e'];
export const WAX = ['#fffef8', '#fff6e2', '#f8e4c4', '#e0c4a0', '#b8a080'];
export const RIM = '#ffdcc4';
// (the ruins' ink: a soft dusk violet, never near-black)
export const INK = '#5e5090';
const DINK = '#3e3468';
const F = () => (lettersReady() ? 'f' : 'n');
const rectP = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const box = (x, y, w, h, r = 3) => soft([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const sideLit = (x0, x1, R, a = 1, b = 3) => lin(x0, 0, x1, 0, [[0, R[a]], [0.55, R[a + 1]], [1, R[b]]]);
const vgrad = (y0, y1, R, a = 1, b = 3) => lin(0, y0, 0, y1, [[0, R[a]], [1, R[b]]]);
// a small heart-shaped ivy leaf at (x, y), pointing along `a`, no outline (small detail)
function leaf(P, x, y, s, a, col, clip) {
  const c = Math.cos(a);
  const n = Math.sin(a);
  const pt = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s];
  P.detail(curve([pt(0, 0), pt(0.5, -0.7), pt(1.05, -0.45), pt(1.5, 0), pt(1.05, 0.45), pt(0.5, 0.7)]), col, clip ? { clip } : {});
}
// Ivy falling from (x, y) down `len`: a wandering stem, leaves along it in two tones, alternating sides, sizes varying.
function ivy(P, x, y, len, r, clip, { sway = 1 } = {}) {
  const pts = [];
  for (let k = 0; k <= len; k += 8) pts.push([x + Math.sin(k * 0.035 + r() * 6) * 7 * sway + Math.sin(k * 0.011) * 10 * sway, y + k]);
  P.stroke(pts, rgba(MOSS[4], 0.8), 1.6, clip ? { clip } : {});
  for (let i = 2; i < pts.length - 1; i++) {
    if (r() < 0.25) continue;
    const [px, py] = pts[i];
    const side = i % 2 ? 1 : -1;
    const s = 4.2 + r() * 3.2 * (1 - (i / pts.length) * 0.5);
    leaf(P, px + side * 1.5, py, s, Math.PI / 2 + side * (0.9 + r() * 0.5), r() < 0.55 ? MOSS[2] : MOSS[3], clip);
    if (r() < 0.4) leaf(P, px + side * 2, py - 1, s * 0.55, Math.PI / 2 + side * 0.5, rgba(MOSS[0], 0.75), clip);
  }
}
// Soft moss along an edge from x0 to x1 at y: a scalloped drape, a few longer curling drips, lit on top.
function mossDrape(P, clip, x0, x1, y, depth, r, a = 1) {
  const pts = [[x0, y - 3]];
  for (let x = x0; x <= x1; x += 22) pts.push([x, y - 3]);
  pts.push([x1, y + depth * 0.5]);
  for (let x = x1; x >= x0; x -= 10 + r() * 14) pts.push([x, y + depth * (0.35 + r() * 0.65) + (r() < 0.12 ? depth * 1.2 : 0)]);
  const m = curve(pts);
  P.detail(m, lin(0, y - 3, 0, y + depth * 2, [[0, rgba(MOSS[1], a)], [0.5, rgba(MOSS[2], a)], [1, rgba(MOSS[3], a)]]), clip ? { clip } : {});
  P.band(m, [[x0, y - 1], [x1, y - 1]], 2.2, rgba(MOSS[0], 0.85 * a), clip ? { clip } : {});
}
// A crack: a smooth wandering line with a lit lower lip (never spiky).
function crack(P, clip, x, y, len, r, dir = 1) {
  const pts = [[x, y]];
  let cx = x;
  let cy = y;
  for (let k = 0; k < len; k += 12) {
    cx += (r() - 0.5) * 10 + dir * 2;
    cy += 11;
    pts.push([cx, cy]);
  }
  P.band(clip, pts, (u) => 2.4 * (1 - u) + 0.6, rgba(DEEP[3], 0.55));
  P.band(clip, pts.map(([px, py]) => [px + 1.6, py + 1.2]), (u) => 1.2 * (1 - u) + 0.3, rgba(STONE[0], 0.4));
}

// ---------- the walls ----------
// A wall from its walk (0 .. w at y 0) down `h` (past the crypt's ceiling, which is drawn over its foot): big lilac
// ashlar in courses, a string course standing proud now and then, arrow slits, the coping along its walk, merlons
// along its back edge (some broken), moss along its edges, ivy falling down it, a crack or two; its west edge holds the
// dusk's warm rim, its east side sinks into shade; the long walls stand on buttresses with a blind arch in each bay
// between them (the tall ones the Moon Guard's crescent medallion over the widest one). `kind` gives each wall its own features; `gaps` ([[x0, x1]] along its walk) are
// left without merlons (where a ladder comes up, where the watchtower stands).
const COURSE = 54;
export function wallPiece(kind, w, h, seed, gaps = []) {
  const crenel = kind !== 'post';
  return piece(`tr:wall:${kind}:${w}:${h}:${seed}:${gaps.map((g) => g.join('-')).join(',')}`, [-6, -34, w + 6, h + 6], (P) => {
    const r = rng(seed * 31 + 7);
    const nB = kind === 'post' ? 0 : w > 480 ? 2 : 1;
    const BUT = [];
    for (let k = 1; k <= nB; k++) BUT.push({ bx: Math.round((w * k) / (nB + 1) + (r() - 0.5) * 40), bt: 150 + r() * 30 });
    const body = rectP(0, 0, w, h + 4);
    P.add(body, lin(0, 0, 0, 190, [[0, STONE[1]], [1, STONE[2]]]), true, { lw: 1.3, lc: STONE[4] });
    // the courtyard's shade rising up every wall from the crypt's ceiling (measured from the foot, so walls side by side
    // match at the same height)
    P.detail(rectP(-4, 0, w + 8, h + 4), lin(0, h - 560, 0, h, [[0, rgba(DEEP[1], 0)], [0.5, rgba(DEEP[1], 0.3)], [1, rgba(DEEP[2], 0.62)]]), { clip: body });
    // the coping's shadow on the face under it
    P.band(body, [[-4, 16], [w + 4, 16]], 16, rgba(DEEP[3], 0.18), { blur: 5 });
    // the courses: a soft joint under each, a lit edge over it, blocks staggered, a few blocks set a shade apart
    let row = 0;
    for (let y = 16 + COURSE; y < h; y += COURSE + Math.round(r() * 6 - 3), row++) {
      P.band(body, [[-4, y], [w + 4, y]], 1.8, rgba(DEEP[2], 0.4));
      P.band(body, [[-4, y + 2], [w + 4, y + 2]], 1.2, rgba(STONE[0], 0.32));
      const off = row % 2 ? 46 : 0;
      for (let x = off + 30 + r() * 30; x < w - 10; x += 84 + r() * 46) {
        P.band(body, [[x, y - COURSE + 4], [x, y - 2]], 1.6, rgba(DEEP[2], 0.32));
        P.band(body, [[x + 2, y - COURSE + 5], [x + 2, y - 3]], 1, rgba(STONE[0], 0.22));
        if (r() < 0.32) P.detail(box(x + 3, y - COURSE + 4, 70 + r() * 20, COURSE - 6, 4), rgba(r() < 0.45 ? STONE[0] : DEEP[1], 0.16 + r() * 0.06), { clip: body });
      }
    }
    // string courses standing proud: a lit top, a soft shadow under
    for (let y = 150 + r() * 40; y < h - 80; y += 260 + r() * 60) {
      P.detail(rectP(-4, y, w + 8, 12), lin(0, y, 0, y + 12, [[0, STONE[0]], [0.4, STONE[1]], [1, STONE[3]]]), { clip: body });
      P.band(body, [[-4, y + 15], [w + 4, y + 15]], 6, rgba(DEEP[3], 0.22), { blur: 2 });
      mossDrape(P, body, 0, w, y + 1, 7, r, 0.9);
    }
    // arrow slits in a loose row under the walk (each a tall round-topped slot, deep inside, a lit sill)
    const slitY = 70 + r() * 20;
    for (let x = 50 + r() * 40; x < w - 40; x += 120 + r() * 70) {
      if (kind === 'post') break;
      const sy = slitY + (r() - 0.5) * 16;
      P.detail(box(x - 9, sy - 4, 18, 52, 9), rgba(STONE[0], 0.35), { clip: body });
      P.detail(box(x - 6, sy, 12, 44, 6), lin(0, sy, 0, sy + 44, [[0, DEEP[4]], [1, DEEP[3]]]), { clip: body, stroke: rgba(DEEP[3], 0.6), slw: 0.8 });
      P.band(body, [[x - 8, sy + 46], [x + 8, sy + 46]], 3, rgba(RIM, 0.55));
    }
    // a blind arch in each bay between the buttresses on the tall walls: a recess with its own courses, its ring of
    // voussoirs lit on top, its east jamb catching the dusk; over the widest one, on the tallest walls, the Moon Guard's
    // crescent carved in a round medallion
    if (h > 400 && kind !== 'post') {
      const edges = [0, ...BUT.map((b) => b.bx), w];
      let wide = null;
      for (let i = 0; i < edges.length - 1; i++) {
        const x0a = edges[i] + (i ? 23 : 0) + 30;
        const x1a = edges[i + 1] - (i < edges.length - 2 ? 23 : 0) - 30;
        const aw = x1a - x0a;
        if (aw < 90) continue;
        const yA = Math.round(Math.max(h * 0.42, h - 400));
        const yS = yA + aw / 2;
        const ring = [];
        for (let k = 0; k <= 20; k++) {
          const a = Math.PI + Math.PI * (k / 20);
          ring.push([x0a + aw / 2 + Math.cos(a) * (aw / 2), yS + Math.sin(a) * (aw / 2)]);
        }
        const recess = poly([[x0a, h + 4], ...ring, [x1a, h + 4]]);
        P.detail(recess, lin(0, yA, 0, h, [[0, mixHex(STONE[3], DEEP[1], 0.45)], [0.5, mixHex(STONE[3], DEEP[1], 0.7)], [1, DEEP[1]]]), { clip: body });
        for (let y = yA + 40, j = 0; y < h; y += COURSE, j++) {
          P.band(recess, [[x0a, y], [x1a, y]], 1.4, rgba(DEEP[3], 0.35));
          for (let x = x0a + (j % 2 ? 24 : 52); x < x1a - 8; x += 76) P.band(recess, [[x, y - COURSE + 3], [x, y - 2]], 1.2, rgba(DEEP[3], 0.28));
        }
        // a deep slit window high in it (lit sill), rain stains running down from under its ring
        const wx = x0a + aw / 2;
        P.detail(box(wx - 11, yS - 26, 22, 92, 11), rgba(STONE[2], 0.55), { clip: recess });
        P.detail(box(wx - 7, yS - 21, 14, 82, 7), lin(0, yS - 21, 0, yS + 61, [[0, DEEP[4]], [1, DEEP[3]]]), { clip: recess, stroke: rgba(DEEP[4], 0.5), slw: 0.8 });
        P.band(recess, [[wx - 10, yS + 64], [wx + 10, yS + 64]], 3.4, rgba(RIM, 0.45));
        for (const f of [0.18, 0.74, 0.86]) {
          const sx = x0a + aw * f + (r() - 0.5) * 10;
          const sy = yS - Math.sqrt(Math.max(0, (aw / 2) ** 2 - (sx - wx) ** 2)) + 6;
          P.band(recess, [[sx, sy], [sx + 1, sy + 50 + r() * 90]], (u) => 9 * (1 - u * 0.6), rgba(DEEP[3], 0.14), { blur: 4 });
        }
        // its inner shadow under the ring, its lit east jamb
        P.band(recess, ring.map(([x, y]) => [x, y + 7]), 12, rgba(DEEP[4], 0.28), { blur: 4 });
        P.band(recess, [[x1a - 3, yS], [x1a - 3, h]], 4, rgba(RIM, 0.3));
        // the ring of voussoirs round it
        const outer = ring.map(([x, y]) => [x0a + aw / 2 + (x - x0a - aw / 2) * ((aw / 2 + 14) / (aw / 2)), yS + (y - yS) * ((aw / 2 + 14) / (aw / 2))]);
        P.band(body, outer, 3, rgba(STONE[0], 0.45));
        P.band(body, ring.map(([x, y]) => [x, y - 1]), 2, rgba(STONE[4], 0.55));
        for (let k = 1; k < 20; k += 2) P.band(body, [ring[k], outer[k]], 1.2, rgba(DEEP[2], 0.3));
        for (const x of [x0a, x1a]) P.band(body, [[x, yS], [x, h]], 1.6, rgba(STONE[4], 0.45));
        if (!wide || aw > wide.aw) wide = { x: x0a + aw / 2, aw, yA };
      }
      if (wide && (kind === 'gatehouse' || kind === 'tower') && wide.yA - 100 > 120) {
        const cx = wide.x;
        const cy = wide.yA - 66;
        const disc = curve(Array.from({ length: 16 }, (_, k) => [cx + Math.cos((k / 16) * TAU) * 32, cy + Math.sin((k / 16) * TAU) * 32]));
        P.detail(disc, lin(cx - 32, cy - 32, cx + 32, cy + 32, [[0, STONE[0]], [0.5, STONE[1]], [1, STONE[3]]]), { clip: body, stroke: rgba(STONE[4], 0.8), slw: 1.3 });
        P.band(disc, Array.from({ length: 17 }, (_, k) => [cx + Math.cos((k / 16) * TAU) * 25, cy + Math.sin((k / 16) * TAU) * 25]), 1.4, rgba(DEEP[2], 0.35));
        const moon = curve([[cx - 6, cy - 17], [cx + 7, cy - 15], [cx + 14, cy - 2], [cx + 9, cy + 13], [cx - 4, cy + 17], [cx + 3, cy + 7], [cx + 5, cy - 3], [cx + 1, cy - 12]]);
        P.detail(moon, rgba(DEEP[3], 0.45), { clip: disc });
        P.detail(curve([[cx - 7, cy - 18], [cx + 6, cy - 16], [cx + 13, cy - 3], [cx + 8, cy + 12], [cx - 5, cy + 16], [cx + 2, cy + 6], [cx + 4, cy - 4], [cx, cy - 13]]), rgba(STONE[0], 0.85), { clip: disc });
        P.band(body, [[cx - 30, cy + 36], [cx + 30, cy + 36]], 6, rgba(DEEP[3], 0.18), { blur: 3 });
        mossDrape(P, disc, cx - 30, cx + 10, cy - 30, 6, r, 0.9);
      }
    }
    // buttresses on the long walls: a pier standing out of the face from under the slits down to the foot, its sloped
    // weathering at the top, its west face lit, its east face in shade, its own courses
    if (kind !== 'post') {
      for (const { bx, bt } of BUT) {
        const bw = 46;
        const bu = poly([[bx - bw / 2, h + 4], [bx - bw / 2, bt + 22], [bx - bw / 2 + 6, bt + 4], [bx + bw / 2 - 8, bt], [bx + bw / 2, bt + 18], [bx + bw / 2, h + 4]]);
        P.band(body, [[bx + bw / 2 + 8, bt + 20], [bx + bw / 2 + 8, h]], 16, rgba(DEEP[3], 0.2), { blur: 5 });
        P.detail(bu, lin(bx - bw / 2, 0, bx + bw / 2, 0, [[0, STONE[1]], [0.3, STONE[2]], [1, mixHex(STONE[3], DEEP[1], 0.4)]]), { clip: body, stroke: rgba(STONE[4], 0.7), slw: 1.1 });
        P.detail(bu, lin(0, h - 520, 0, h, [[0, rgba(DEEP[1], 0)], [0.55, rgba(DEEP[1], 0.2)], [1, rgba(DEEP[2], 0.45)]]), { clip: bu });
        P.detail(poly([[bx - bw / 2, bt + 22], [bx - bw / 2 + 6, bt + 4], [bx + bw / 2 - 8, bt], [bx + bw / 2, bt + 18], [bx + bw / 2, bt + 26], [bx - bw / 2, bt + 30]]), lin(0, bt, 0, bt + 30, [[0, STONE[0]], [1, STONE[2]]]), { clip: bu });
        P.band(bu, [[bx - bw / 2 + 2, bt + 20], [bx - bw / 2 + 2, h]], 3.4, rgba(RIM, 0.55));
        for (let y = bt + 30 + COURSE, j = 0; y < h; y += COURSE, j++) {
          P.band(bu, [[bx - bw / 2, y], [bx + bw / 2, y]], 1.4, rgba(DEEP[2], 0.3));
          P.band(bu, [[bx + (j % 2 ? -6 : 8), y - COURSE + 3], [bx + (j % 2 ? -6 : 8), y - 2]], 1.2, rgba(DEEP[2], 0.22));
        }
        if (r() < 0.6) mossDrape(P, bu, bx - bw / 2, bx + bw / 2, bt + 8, 6, r, 0.9);
      }
    }
    // a couple of cracks, ivy falling from the walk
    for (let k = 0; k < 1 + Math.floor(w / 300); k++) crack(P, body, 40 + r() * (w - 80), 30 + r() * (h * 0.5), 80 + r() * 120, r, r() < 0.5 ? -1 : 1);
    for (let k = 0; k < Math.max(1, Math.round(w / 260)); k++) ivy(P, 30 + r() * (w - 60), 6, 90 + r() * Math.min(260, h * 0.4), r, body);
    // the dusk's warm rim down the west edge, the east in shade, the foot in the crypt's shade
    P.band(body, [[2, 0], [2, h]], 5, rgba(RIM, 0.55));
    P.band(body, [[w - 10, 0], [w - 10, h]], 22, rgba(DEEP[3], 0.2), { blur: 6 });
    P.band(body, [[0, h - 30], [w, h - 30]], 60, rgba(DEEP[3], 0.22), { blur: 10 });
    // the merlons along the back edge (a few broken off), moss on some
    if (crenel) {
      for (let x = 6 + r() * 10, i = 0; x < w - 30; x += 64, i++) {
        const mw = 38;
        const broken = r() < 0.25;
        const top = broken ? -14 - r() * 6 : -28;
        if (gaps.some(([a, b]) => x + mw > a && x < b)) continue;
        const m = broken
          ? soft([[x, 2], [x, top], [x + mw * 0.55, top + 3], [x + mw, top + 12], [x + mw, 2]], 4)
          : soft([[x, 2], [x, top], [x + mw, top], [x + mw, 2]], 4);
        P.add(m, lin(x, top, x + mw, 0, [[0, STONE[1]], [0.6, STONE[2]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
        P.band(m, [[x + 1, top + 1], [x + 1, 2]], 3, rgba(RIM, 0.6));
        P.band(m, [[x, top + 1], [x + mw, top + 1]], 2.2, rgba(STONE[0], 0.8));
        if (r() < 0.4) mossDrape(P, m, x, x + mw, top + 2, 6, r);
      }
    }
    // the coping the walk is laid on: big lit cap stones, moss spilling over its edge
    const cap = rectP(-4, -2, w + 8, 12);
    P.add(cap, lin(0, -2, 0, 10, [[0, STONE[0]], [0.5, STONE[1]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
    for (let x = 40 + r() * 30; x < w; x += 70 + r() * 40) P.band(cap, [[x, -2], [x, 10]], 1.2, rgba(DEEP[2], 0.3));
    P.band(cap, [[-4, -1], [w + 4, -1]], 2, rgba(RIM, 0.8));
    for (let x = 10 + r() * 50; x < w - 40; x += 120 + r() * 160) mossDrape(P, null, x, Math.min(w, x + 40 + r() * 60), 10, 8, r);
  }, { out: STONE[4], lw: 1.3 });
}

// The watchtower standing on the rampart (its lookout 0 .. w at y 0, its foot at h on the rampart, planted): a slim
// square tower with a round-arched door at its foot, a slit, its lookout's crenellated parapet, and the teacup on the
// west merlon (left by a sentry long gone; steam still curls off it live).
export function watchtowerPiece(w, h) {
  return piece(`tr:watch:${w}:${h}`, [-12, -48, w + 12, h + 8], (P) => {
    const r = rng(w + h);
    const body = rectP(4, 0, w - 8, h + 6);
    P.add(body, lin(0, 0, 0, h, [[0, STONE[1]], [0.5, STONE[2]], [1, STONE[3]]]), true, { lw: 1.2, lc: STONE[4] });
    for (let y = 40; y < h; y += 46) {
      P.band(body, [[0, y], [w, y]], 1.4, rgba(DEEP[2], 0.26));
      P.band(body, [[0, y + 2], [w, y + 2]], 1, rgba(STONE[0], 0.28));
      const off = (y / 46) % 2 ? w * 0.3 : w * 0.62;
      P.band(body, [[off, y - 44], [off, y - 2]], 1.2, rgba(DEEP[2], 0.22));
    }
    // the door at its foot (round-arched, the old timber door ajar), a slit over it
    const dx = w * 0.5;
    const door = curve([[dx - 22, h + 4], [dx - 22, h - 46], [dx - 16, h - 62], [dx, h - 68], [dx + 16, h - 62], [dx + 22, h - 46], [dx + 22, h + 4]]);
    P.detail(curve([[dx - 28, h + 4], [dx - 28, h - 48], [dx - 20, h - 68], [dx, h - 76], [dx + 20, h - 68], [dx + 28, h - 48], [dx + 28, h + 4]]), rgba(STONE[0], 0.5), { clip: body });
    P.add(door, lin(0, h - 68, 0, h, [[0, DEEP[4]], [1, DEEP[3]]]), true, { lw: 1, lc: STONE[4] });
    const leafD = curve([[dx - 2, h + 4], [dx - 2, h - 64], [dx + 14, h - 60], [dx + 20, h - 46], [dx + 20, h + 4]]);
    P.add(leafD, sideLit(dx, dx + 20, WOOD, 1, 3), true, { lw: 0.9, lc: WOOD[4] });
    for (const y of [h - 40, h - 14]) P.band(leafD, [[dx, y], [dx + 20, y]], 3, rgba(BRONZE[3], 0.8));
    P.detail(box(-4 + dx - 6, 48, 12, 34, 6), lin(0, 48, 0, 82, [[0, DEEP[4]], [1, DEEP[3]]]), { clip: body });
    P.band(body, [[6, 0], [6, h]], 4, rgba(RIM, 0.55));
    P.band(body, [[w - 12, 0], [w - 12, h]], 14, rgba(DEEP[3], 0.2), { blur: 4 });
    ivy(P, w * 0.2, 8, h * 0.55, r, body);
    // the lookout's parapet: a corbelled ledge, merlons at its corners and middle
    const ledge = rectP(-6, -2, w + 12, 14);
    P.add(ledge, lin(0, -2, 0, 12, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1.1, lc: STONE[4] });
    P.band(ledge, [[-6, -1], [w + 6, -1]], 2, rgba(RIM, 0.8));
    for (let x = 4; x < w; x += 22) P.detail(curve([[x, 12], [x + 10, 12], [x + 6, 20], [x + 4, 20]]), rgba(STONE[3], 0.7));
    for (const [x0, mw] of [[-6, 34], [w / 2 - 14, 28], [w - 28, 34]]) {
      const m = soft([[x0, 2], [x0, -30], [x0 + mw, -30], [x0 + mw, 2]], 4);
      P.add(m, lin(x0, -30, x0 + mw, 0, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
      P.band(m, [[x0, -29], [x0 + mw, -29]], 2.2, rgba(STONE[0], 0.85));
      P.band(m, [[x0 + 1, -30], [x0 + 1, 2]], 3, rgba(RIM, 0.6));
    }
    mossDrape(P, null, w / 2 - 14, w / 2 + 14, -28, 6, r);
    // the teacup on the west merlon: white china, a pink band, its saucer
    const tx = 11;
    P.add(soft([[tx - 11, -30], [tx + 11, -30], [tx + 10, -27], [tx - 10, -27]], 2), lin(0, -30, 0, -27, [[0, '#ffffff'], [1, '#e4dcf0']]), true, { lw: 0.8, lc: '#9a8ab8' });
    const cup = curve([[tx - 7, -31], [tx - 8, -40], [tx + 8, -40], [tx + 7, -31], [tx + 3, -29], [tx - 3, -29]]);
    P.add(cup, lin(tx - 8, 0, tx + 8, 0, [[0, '#ffffff'], [1, '#e8e0f4']]), true, { lw: 0.8, lc: '#9a8ab8' });
    P.band(cup, [[tx - 9, -36.5], [tx + 9, -36.5]], 1.8, '#f2a6be');
    P.stroke([[tx + 8, -38], [tx + 12, -37], [tx + 11, -33], [tx + 7, -33]], '#c4b8dc', 1.4);
    P.detail(ell(tx, -40, 7.6, 1.6), lin(0, -41, 0, -39, [[0, '#c8946a'], [1, '#a8745a']]));
  }, { out: STONE[4], lw: 1.2 });
}

// ---------- the crypt ----------
// The crypt under everything, from x0 to x1 (world x; its ceiling at `top`, its floor at `gy`, down to `bottom`):
// seen into through its cut-away front, its back wall vaulted in bays (lit ribs springing from piers), the thick cut of
// the stonework over it, its flagged floor, and, by `zones` ([[x0, x1, kind]]), the barracks' warm plaster and rug, the
// crypt hall's shield wall (one shield missing: Brann's, a clean shape in the dust), the east passage's roots.
export const BAY = 240;
export function cryptPiece(x0, x1, top, gy, bottom, zones) {
  const zk = zones.map((z) => z.join(',')).join(';');
  return piece(`tr:crypt:${x0}:${x1}:${top}:${gy}:${bottom}:${zk}`, [x0 - 4, top - 30, x1 + 4, bottom + 2], (P) => {
    const r = rng(x0 + 77);
    const zoneAt = (x) => (zones.find(([a, b]) => x >= a && x < b) ?? [0, 0, 'hall'])[2];
    const room = rectP(x0 - 4, top, x1 - x0 + 8, gy - top);
    P.add(room, lin(0, top, 0, gy, [[0, DEEP[3]], [0.35, DEEP[2]], [1, DEEP[1]]]), false);
    // each zone's own back wall tone (the barracks plastered warm, the passage rough)
    for (const [a, b, kind] of zones) {
      if (b < x0 || a > x1) continue;
      if (kind === 'barracks') P.detail(rectP(Math.max(a, x0 - 4), top, Math.min(b, x1 + 4) - Math.max(a, x0 - 4), gy - top), lin(0, top, 0, gy, [[0, rgba('#8a6a8e', 0.5)], [1, rgba('#b48a9a', 0.45)]]), { clip: room });
      if (kind === 'passage') P.detail(rectP(Math.max(a, x0 - 4), top, Math.min(b, x1 + 4) - Math.max(a, x0 - 4), gy - top), rgba(DEEP[4], 0.18), { clip: room });
    }
    // the bays: piers on the bay lines, a rib arching between, the back wall's courses faint
    for (let y = top + 70; y < gy - 10; y += 46) P.band(room, [[x0 - 4, y], [x1 + 4, y]], 1.2, rgba(DEEP[4], 0.22));
    const b0 = Math.floor(x0 / BAY) * BAY;
    for (let bx = b0; bx <= x1 + BAY; bx += BAY) {
      const spring = gy - 116;
      // the rib: a lit stone arch from this pier to the next
      const rib = [];
      for (let k = 0; k <= 24; k++) {
        const a = Math.PI * (k / 24);
        rib.push([bx + BAY / 2 - Math.cos(a) * (BAY / 2 - 14), spring - Math.sin(a) * Math.min(BAY / 2 - 14, spring - top - 10)]);
      }
      P.band(room, rib, 12, rgba(DEEP[1], 0.8));
      P.band(room, rib.map(([x, y]) => [x, y - 4]), 3, rgba(STONE[2], 0.5));
      // the pier: a squat column against the back wall, its capital and base
      const pier = box(bx - 16, spring - 10, 32, gy - spring + 16, 3);
      P.detail(pier, lin(bx - 16, 0, bx + 16, 0, [[0, DEEP[0]], [0.5, DEEP[1]], [1, DEEP[2]]]), { clip: room, stroke: rgba(DEEP[4], 0.5), slw: 1 });
      P.detail(box(bx - 22, spring - 16, 44, 12, 3), lin(0, spring - 16, 0, spring - 4, [[0, STONE[3]], [1, DEEP[1]]]), { clip: room, stroke: rgba(DEEP[4], 0.5), slw: 0.9 });
      P.detail(box(bx - 22, gy - 14, 44, 16, 3), DEEP[1], { clip: room, stroke: rgba(DEEP[4], 0.5), slw: 0.9 });
      const mid = bx + BAY / 2;
      const kind = zoneAt(mid);
      if (mid < x0 - 60 || mid > x1 + 60) continue;
      if (kind === 'hall') {
        // the Moon Guard's shields hung in the bay, a crescent on each; one bay holds the gap where Brann's was
        const gap = Math.floor(mid / BAY) % 3 === 1;
        for (const [k, dx] of [[0, -54], [1, 0], [2, 54]]) {
          const sx = mid + dx;
          const sy = gy - 150 + (k === 1 ? -8 : 0);
          const tilt = (r() - 0.5) * 0.14;
          const sh = (dx0, dy0) => [sx + (dx0 * Math.cos(tilt) - dy0 * Math.sin(tilt)), sy + (dx0 * Math.sin(tilt) + dy0 * Math.cos(tilt))];
          const shape = curve([sh(-17, -20), sh(17, -20), sh(18, 2), sh(10, 18), sh(0, 26), sh(-10, 18), sh(-18, 2)]);
          if (gap && k === 1) {
            P.detail(shape, rgba(DEEP[1], 0.6), { clip: room });
            P.detail(shape, rgba(DEEP[0], 0.0), { clip: room, stroke: rgba(DEEP[0], 0.5), slw: 1.2 });
            P.stroke([[sx, sy - 30], [sx, sy - 22]], rgba(DEEP[4], 0.7), 1.4, { clip: room });
            continue;
          }
          P.detail(shape, lin(sx - 18, sy - 20, sx + 18, sy + 26, [[0, CLOTH[1]], [0.6, CLOTH[2]], [1, CLOTH[3]]]), { clip: room, stroke: BRONZE[3], slw: 1.6 });
          P.detail(curve([sh(-6, -10), sh(4, -13), sh(9, -4), sh(6, 6), sh(-2, 10), sh(3, 3), sh(4, -4), sh(0, -8)]), BRONZE[1], { clip: room });
          P.stroke([sh(-14, -17), sh(14, -17)], rgba(STONE[0], 0.4), 1.2, { clip: room });
          P.stroke([[sx, sy - 30], [sx, sy - 20]], rgba(DEEP[4], 0.7), 1.4, { clip: room });
        }
      } else if (kind === 'barracks') {
        // a little barred lunette high in the bay, the courtyard's moonlight falling in through it in a soft shaft
        const lx = mid;
        const ly = top + 62;
        const lun = curve([[lx - 24, ly], [lx - 22, ly - 14], [lx - 12, ly - 23], [lx, ly - 26], [lx + 12, ly - 23], [lx + 22, ly - 14], [lx + 24, ly]]);
        P.band(room, [[lx, ly - 8], [lx + 60, gy]], (u) => 30 + u * 50, rgba('#e6e2ff', 0.07), { blur: 8 });
        P.detail(curve([[lx - 30, ly + 4], [lx - 28, ly - 17], [lx - 15, ly - 29], [lx, ly - 32], [lx + 15, ly - 29], [lx + 28, ly - 17], [lx + 30, ly + 4]]), rgba(DEEP[1], 0.85), { clip: room, stroke: rgba(DEEP[4], 0.5), slw: 1 });
        P.detail(lun, lin(0, ly - 26, 0, ly, [[0, '#6a64b0'], [1, '#8c88d0']]), { clip: room, stroke: rgba(DEEP[4], 0.6), slw: 1 });
        P.glow([room, lun], lx - 6, ly - 12, 26, '#f0ecff', 0.35);
        for (const dx of [-10, 0, 10]) P.band([room, lun], [[lx + dx, ly - 28], [lx + dx, ly + 2]], 2.4, rgba(DEEP[3], 0.85));
        P.band(room, [[lx - 26, ly + 2], [lx + 26, ly + 2]], 3, rgba(STONE[2], 0.6));
        // a peg rail in the bay, every bay hung its own way: spare helmets (each tilted on its peg), an empty peg, a
        // striped towel drying, a sock
        P.detail(rectP(mid - 80, gy - 128, 160, 6), WOOD[3], { clip: room });
        const helm = (hx, t) => {
          const c = Math.cos(t);
          const s = Math.sin(t);
          const pt = ([u, v]) => [hx + u * c - v * s, gy - 126 + u * s + v * c];
          P.detail(curve([[-13, 14], [-12, 0], [0, -6], [12, 0], [13, 14]].map(pt)), lin(hx - 13, 0, hx + 13, 0, [[0, BRONZE[1]], [1, BRONZE[3]]]), { clip: room, stroke: BRONZE[4], slw: 0.9 });
          P.detail(curve([[-3, -6], [-1, -16], [7, -20], [4, -10], [2, -5]].map(pt)), '#e888ac', { clip: room });
        };
        const peg = (hx) => P.detail(box(hx - 2.5, gy - 131, 5, 8, 2), WOOD[2], { clip: room });
        const look = Math.floor(mid / BAY) % 4;
        if (look === 0) { helm(mid - 50, -0.06); helm(mid + 30, 0.1); }
        if (look === 1) {
          helm(mid - 50, 0.04);
          // a towel over the rail, two pink stripes near its hem
          const tw = soft([[mid + 14, gy - 126], [mid + 48, gy - 126], [mid + 50, gy - 88], [mid + 31, gy - 85], [mid + 12, gy - 90]], 4);
          P.detail(tw, lin(mid + 12, 0, mid + 50, 0, [[0, '#fffaf4'], [1, '#e2d8ec']]), { clip: room, stroke: rgba('#9a8eb8', 0.8), slw: 0.8 });
          for (const y of [gy - 98, gy - 94]) P.band(tw, [[mid + 10, y], [mid + 52, y + 1]], 1.6, '#f2a6be');
        }
        if (look === 2) { helm(mid - 20, 0.12); peg(mid + 40); peg(mid - 60); }
        if (look === 3) {
          helm(mid + 30, -0.1);
          // a striped sock hung up to dry, its toe turned out
          const sk = soft([[mid - 62, gy - 129], [mid - 47, gy - 129], [mid - 47, gy - 104], [mid - 38, gy - 101], [mid - 35, gy - 94], [mid - 41, gy - 89], [mid - 56, gy - 91], [mid - 62, gy - 100]], 4);
          P.detail(sk, lin(mid - 62, 0, mid - 35, 0, [[0, RED[1]], [1, RED[2]]]), { clip: room, stroke: rgba(RED[4], 0.7), slw: 0.8 });
          for (const y of [gy - 121, gy - 113]) P.band(sk, [[mid - 64, y], [mid - 44, y]], 2.4, rgba('#fffaf4', 0.9));
          P.band(sk, [[mid - 44, gy - 93], [mid - 36, gy - 93]], 6, rgba('#fffaf4', 0.85));
        }
      } else if (kind === 'passage') {
        // roots coming down through the ceiling
        for (let k = 0; k < 2; k++) {
          const rx = mid + (r() - 0.5) * 160;
          const rl = 40 + r() * 70;
          const pts = [];
          for (let y = 0; y <= rl; y += 6) pts.push([rx + Math.sin(y * 0.06 + k) * 6, top + y]);
          P.band(room, pts, (u) => 6 * (1 - u) + 1, rgba(WOOD[3], 0.9));
          P.band(room, pts.map(([x, y]) => [x - 1.5, y]), (u) => 2 * (1 - u) + 0.3, rgba(WOOD[1], 0.6));
        }
      }
    }
    // a soft lamp-warmth over the barracks
    for (const [a, b, kind] of zones) if (kind === 'barracks' && b > x0 && a < x1) P.glow(room, (Math.max(a, x0) + Math.min(b, x1)) / 2, gy - 80, 260, '#ffd8a8', 0.12);
    // the cut of the stonework over the crypt: a thick band, its front rim lit, shadow under it
    const cut = rectP(x0 - 4, top - 26, x1 - x0 + 8, 32);
    P.add(cut, lin(0, top - 26, 0, top + 6, [[0, DEEP[2]], [0.5, DEEP[3]], [1, DEEP[4]]]), false);
    for (let x = x0 + r() * 60; x < x1; x += 90 + r() * 50) P.band(cut, [[x, top - 26], [x, top + 6]], 1.4, rgba(DEEP[4], 0.4));
    P.band(cut, [[x0 - 4, top + 5], [x1 + 4, top + 5]], 2.4, rgba(STONE[2], 0.7));
    P.band(room, [[x0 - 4, top + 14], [x1 + 4, top + 14]], 20, rgba(DEEP[4], 0.35), { blur: 6 });
    // the floor: flagstones, their lit front edge, the foundation below
    const fl = rectP(x0 - 4, gy, x1 - x0 + 8, bottom - gy);
    P.add(fl, lin(0, gy, 0, bottom, [[0, DEEP[1]], [0.3, DEEP[2]], [1, DEEP[3]]]), false);
    P.band(fl, [[x0 - 4, gy + 1], [x1 + 4, gy + 1]], 2.6, rgba(STONE[1], 0.85));
    for (let x = x0 + r() * 40; x < x1; x += 60 + r() * 50) P.band(fl, [[x, gy + 3], [x - 3, gy + 16]], 1.2, rgba(DEEP[4], 0.35));
    P.band(fl, [[x0 - 4, gy + 18], [x1 + 4, gy + 18]], 1.2, rgba(DEEP[4], 0.3));
    // dust and rubble at the back wall's foot, in small heaps
    for (let x = x0 + 30 + r() * 120; x < x1 - 30; x += 180 + r() * 220) {
      const n = 2 + Math.floor(r() * 2);
      for (let j = 0; j < n; j++) {
        const sx = x + j * (10 + r() * 8);
        const s = j ? 3 + r() * 3 : 5 + r() * 3;
        P.detail(soft([[sx - s * 1.5, gy], [sx - s, gy - s * 1.2], [sx + s * 0.6, gy - s * 1.4], [sx + s * 1.5, gy]], s * 0.8), lin(0, gy - s * 1.4, 0, gy, [[0, DEEP[0]], [1, DEEP[2]]]), { clip: room });
      }
    }
  }, { out: DEEP[4], lw: 1 });
}

// The courtyard's slab over the crypt (its top 0 .. w at y 0, down `h` to the crypt's ceiling): a strip of paving seen
// on its top, the slab's cut face in big blocks, grass and moss tufting along its lip, the rope rings on its edge (at
// `rings`, local x).
export function yardPiece(w, h, rings) {
  return piece(`tr:yard:${w}:${h}:${rings.join(',')}`, [-6, -8, w + 6, h + 8], (P) => {
    const r = rng(w * 3 + h);
    const face = rectP(0, 0, w, h + 6);
    P.add(face, lin(0, 0, 0, h, [[0, STONE[2]], [0.5, STONE[3]], [1, DEEP[1]]]), true, { lw: 1.2, lc: STONE[4] });
    for (let y = 30; y < h; y += 34) P.band(face, [[0, y], [w, y]], 1.4, rgba(DEEP[2], 0.3));
    for (let x = 30 + r() * 30, k = 0; x < w; x += 70 + r() * 40, k++) {
      const y0 = k % 2 ? 30 : 64;
      P.band(face, [[x, y0], [x, y0 + 34]], 1.2, rgba(DEEP[2], 0.28));
    }
    // the paving's top strip: worn flags, lit edge, the warm rim
    const top = rectP(-4, -2, w + 8, 10);
    P.add(top, lin(0, -2, 0, 8, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1.1, lc: STONE[4] });
    for (let x = 30 + r() * 30; x < w; x += 54 + r() * 30) P.band(top, [[x, -2], [x - 4, 8]], 1, rgba(DEEP[2], 0.3));
    P.band(top, [[-4, -1], [w + 4, -1]], 2, rgba(RIM, 0.7));
    for (let x = 0; x < w - 30; x += 140 + r() * 160) mossDrape(P, null, x, Math.min(w, x + 50 + r() * 80), 8, 9, r);
    P.band(face, [[0, h - 20], [w, h - 20]], 40, rgba(DEEP[3], 0.25), { blur: 8 });
    // the rope rings: iron, set in the lip
    for (const x of rings) {
      P.detail(box(x - 7, 6, 14, 8, 2), DEEP[2], { stroke: rgba(DEEP[4], 0.6), slw: 0.8 });
      P.stroke([[x - 6, 14], [x - 7, 20], [x, 24], [x + 7, 20], [x + 6, 14]], '#8a84a8', 2);
    }
  }, { out: STONE[4], lw: 1.2 });
}

// ---------- climbing ----------
// A sentry's ladder (from its top at 0,0 down `len`, running on past its floor): two stout rails, rungs lashed on with
// cord, iron hooks over the top, a little crescent badge on the top rung.
export function ladderPiece(len) {
  return piece(`tr:ladder:${len}`, [-16, -12, 16, len + 10], (P) => {
    for (const x of [-10, 10]) {
      const rail = box(x - 3, -4, 6, len + 12, 2.5);
      P.add(rail, sideLit(x - 3, x + 3, WOOD), true, { lw: 0.9, lc: WOOD[4] });
      P.band(rail, [[x - 1.6, -2], [x - 1.6, len + 8]], 1.2, rgba(WOOD[0], 0.6));
      P.stroke([[x, -4], [x + (x < 0 ? -2 : 2), -10], [x + (x < 0 ? -6 : 6), -8]], '#8a84a8', 2.2);
    }
    for (let y = 12; y < len; y += 22) {
      const rung = box(-11, y - 2.5, 22, 5, 2);
      P.add(rung, vgrad(y - 2.5, y + 2.5, WOOD), true, { lw: 0.8, lc: WOOD[4] });
      for (const x of [-10, 10]) P.stroke([[x - 3, y - 3], [x + 3, y + 3]], rgba('#e8dcc4', 0.9), 1.3);
    }
    P.detail(curve([[-3, 8], [2, 5], [5, 10], [2, 15], [-3, 12], [1, 10]]), BRONZE[1]);
  }, { out: WOOD[4], lw: 0.9 });
}
// A rope (from its top at 0,0 down `len`, running on past its floor): an old hemp rope, its twist shown, a knot every
// stride, tied off at its top round a stub of iron with a moss tuft.
export function ropePiece(len) {
  const knots = [];
  for (let y = 34; y < len - 14; y += 40) knots.push(y);
  const end = len + 12;
  return piece(`tr:rope:${len}`, [-12, -12, 12, end + 4], (P) => {
    const sway = (y) => Math.sin(y * 0.016) * 1.4;
    const pts = [];
    for (let y = -4; y <= end; y += 2) pts.push([sway(y), y]);
    const rope = poly(ribbon(pts, (u) => {
      const y = u * end;
      return 3.6 + knots.reduce((m, k) => Math.max(m, 2 * Math.exp(-(((y - k) / 3.8) ** 2))), 0);
    }, { caps: true }));
    P.add(rope, lin(-4, 0, 4, 0, [[0, '#f4e6d4'], [1, '#b8a088']]), true, { lw: 0.9, lc: '#7a6458' });
    for (let y = 6; y < end - 4; y += 8) P.stroke([[sway(y) - 3, y], [sway(y) + 3, y + 4]], rgba('#7a6458', 0.38), 0.8, { clip: rope });
    P.add(soft([[-7, -9], [7, -9], [8, -1], [-8, -1]], 3), lin(0, -9, 0, -1, [[0, '#a8a2c4'], [1, '#76709a']]), true, { lw: 0.8, lc: DINK });
    P.detail(curve([[-6, -9], [0, -14], [7, -10], [4, -6], [-4, -6]]), MOSS[2]);
  }, { out: '#7a6458', lw: 0.9 });
}

// ---------- the Moon Temple ----------
// (all round its middle at x 0, its steps' foot on the courtyard at y 0; `H` is how high its ridge walk stands over the
// courtyard, `ridge` the ridge walk's half width)
// Where the temple's parts stand for a ridge walk H over the courtyard: the eaves line (the entablature's top), the
// columns' tops (the entablature's foot), the steps' top.
export const templeLines = (H) => ({ eaves: -H + TEMPLE_RISE, colTop: -H + TEMPLE_RISE + TEMPLE.entab, step: -TEMPLE.steps });
const TEMPLE_RISE = 150;
// The steps (planted): three broad stone steps, worn hollow in the middle, moss in their joints.
export function stepsPiece() {
  const hw = TEMPLE.half;
  const sh = TEMPLE.steps;
  return piece(`tr:steps:${hw}:${sh}`, [-hw - 8, -sh - 6, hw + 8, 14], (P) => {
    const r = rng(hw);
    for (let k = 0; k < 3; k++) {
      const inset = k * 16;
      const y0 = -sh + (k * sh) / 3;
      const st = rectP(-hw + inset, y0, (hw - inset) * 2, sh / 3 + (k === 2 ? 14 : 2));
      P.add(st, lin(0, y0, 0, y0 + sh / 3, [[0, STONE[0]], [0.3, STONE[1]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
      P.band(st, [[-hw + inset, y0 + 1], [hw - inset, y0 + 1]], 2, rgba(RIM, 0.6));
      for (let x = -hw + inset + 40 + r() * 40; x < hw - inset; x += 90 + r() * 60) P.band(st, [[x, y0], [x, y0 + sh / 3]], 1.2, rgba(DEEP[2], 0.3));
      // worn hollow where feet went up the middle
      P.band(st, [[-60, y0 + 2], [60, y0 + 2]], 3, rgba(DEEP[2], 0.22), { blur: 2 });
    }
    for (let x = -hw + 30; x < hw; x += 130 + r() * 120) mossDrape(P, null, x, x + 30 + r() * 40, -sh + 1, 5, r);
  }, { out: STONE[4], lw: 1.1 });
}
// The cella: the temple's inner wall behind the columns, from the steps up to the entablature: big quiet blocks, its
// tall round-arched door in the middle (the Acolytes' moonlit sanctum dimly seen inside), a tall window either side.
export function cellaPiece(H) {
  const { colTop, step } = templeLines(H);
  const hw = TEMPLE.cols[2] - 30;
  return piece(`tr:cella:${H}`, [-hw - 4, colTop - 4, hw + 4, step + 6], (P) => {
    const r = rng(H + 5);
    const wall = rectP(-hw, colTop, hw * 2, step - colTop + 4);
    P.add(wall, lin(0, colTop, 0, step, [[0, DEEP[0]], [0.4, mixHex(STONE[3], DEEP[0], 0.5)], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
    for (let y = colTop + 46; y < step; y += 46) P.band(wall, [[-hw, y], [hw, y]], 1.4, rgba(DEEP[3], 0.25));
    for (let y = colTop + 46, k = 0; y < step; y += 46, k++) for (let x = -hw + (k % 2 ? 40 : 80); x < hw; x += 96) P.band(wall, [[x, y - 44], [x, y - 2]], 1.2, rgba(DEEP[3], 0.2));
    // the shade the roof throws down it
    P.band(wall, [[-hw, colTop + 30], [hw, colTop + 30]], 70, rgba(DEEP[4], 0.3), { blur: 14 });
    // the door: a tall arch, deep inside, a soft moon-blue glow at its heart, a carved crescent over it
    const dh = Math.min(190, (step - colTop) * 0.7);
    const arch = (k) => curve([[-50 - k, step + 4], [-50 - k, step - dh + 50], [-40 - k, step - dh + 14], [0, step - dh - k], [40 + k, step - dh + 14], [50 + k, step - dh + 50], [50 + k, step + 4]]);
    P.detail(arch(10), lin(0, step - dh, 0, step, [[0, STONE[1]], [1, STONE[2]]]), { clip: wall, stroke: rgba(STONE[4], 0.6), slw: 1 });
    const door = arch(0);
    P.add(door, lin(0, step - dh, 0, step, [[0, DEEP[4]], [1, DEEP[3]]]), true, { lw: 1, lc: STONE[4] });
    P.glow(door, 0, step - dh * 0.45, 70, '#b8c8ff', 0.3);
    P.detail(curve([[-14, step - dh - 22], [0, step - dh - 30], [14, step - dh - 22], [4, step - dh - 24], [0, step - dh - 22], [-4, step - dh - 24]]), BRONZE[1], { clip: wall });
    // the tall windows either side, shuttered by ivy
    for (const sx of [-1, 1]) {
      const wx = sx * hw * 0.62;
      const wy0 = step - dh - 10;
      const win = curve([[wx - 16, wy0 + 120], [wx - 16, wy0 + 20], [wx, wy0], [wx + 16, wy0 + 20], [wx + 16, wy0 + 120]]);
      P.detail(win, lin(0, wy0, 0, wy0 + 120, [[0, DEEP[4]], [1, DEEP[3]]]), { clip: wall, stroke: rgba(STONE[4], 0.6), slw: 1 });
      P.band(wall, [[wx - 18, wy0 + 122], [wx + 18, wy0 + 122]], 4, rgba(STONE[1], 0.8));
      ivy(P, wx + sx * 6, colTop + 6, 120 + r() * 50, r, wall, { sway: 0.6 });
    }
  }, { out: STONE[4], lw: 1.1 });
}
// A column from the steps (y 0, planted) up `h`: a moulded base, a fluted shaft (the flutes as soft lit and shaded
// bands), its capital curling into two little crescents; a broken one ends in a rough round break `h` up, a chunk of its
// drum knocked askew.
export function columnPiece(h, broken = false, seed = 1) {
  return piece(`tr:col:${h}:${broken ? 1 : 0}:${seed}`, [-34, -h - 22, 34, 10], (P) => {
    const r = rng(seed * 13 + h);
    const R = 21;
    const topY = broken ? -h + 8 : -h + 16;
    const shaftPts = broken
      ? [[-R, 2], [-R + 1, topY + 10], [-R + 4, topY], [-8, topY - 6], [2, topY + 4], [10, topY - 4], [R - 2, topY + 6], [R - 1, 2]]
      : [[-R, 2], [-R + 1.5, topY], [R - 1.5, topY], [R, 2]];
    const shaft = poly(shaftPts);
    P.add(shaft, lin(-R, 0, R, 0, [[0, STONE[1]], [0.3, STONE[0]], [0.6, STONE[2]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
    for (let k = -3; k <= 3; k++) {
      const x = k * 5.6;
      P.band(shaft, [[x - 1.4, 0], [x - 1.4, topY - 10]], 1.6, rgba(DEEP[2], 0.2));
      P.band(shaft, [[x + 1, 0], [x + 1, topY - 10]], 1.2, rgba(STONE[0], 0.3));
    }
    P.band(shaft, [[-R + 2, 0], [-R + 2, topY]], 3, rgba(RIM, 0.55));
    // drum joints
    for (let y = -60 - r() * 20; y > topY + 20; y -= 70 + r() * 30) P.band(shaft, [[-R, y], [R, y]], 1.2, rgba(DEEP[2], 0.3));
    // the base: a torus and a plinth
    P.add(box(-29, -10, 58, 14, 3), lin(0, -10, 0, 4, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1, lc: STONE[4] });
    P.add(soft([[-26, -10], [-24, -18], [24, -18], [26, -10]], 4), lin(0, -18, 0, -10, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1, lc: STONE[4] });
    if (!broken) {
      // the capital: an echinus, an abacus, two little crescents curling out under it
      const cy = -h + 16;
      P.add(soft([[-R - 2, cy + 2], [-R - 8, cy - 8], [R + 8, cy - 8], [R + 2, cy + 2]], 4), lin(0, cy - 8, 0, cy + 2, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1, lc: STONE[4] });
      P.add(box(-31, -h, 62, 9, 2), lin(0, -h, 0, -h + 9, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1, lc: STONE[4] });
      for (const s of [-1, 1]) P.detail(curve([[s * 22, cy - 6], [s * 30, cy - 4], [s * 31, cy + 4], [s * 25, cy + 6], [s * 28, cy + 1], [s * 26, cy - 3]]), BRONZE[1]);
    } else {
      // the knocked drum, its broken face lit
      P.band(shaft, [[-R + 4, topY + 2], [-8, topY - 4], [2, topY + 5], [10, topY - 2], [R - 2, topY + 7]], 3, rgba(STONE[0], 0.7));
      mossDrape(P, shaft, -R, R, topY + 8, 6, r);
    }
    if (r() < 0.5) ivy(P, (r() - 0.5) * 20, broken ? topY + 10 : -h + 20, h * (0.3 + r() * 0.3), r, shaft, { sway: 0.4 });
  }, { out: STONE[4], lw: 1.1 });
}
// The fallen lintel (its top 0 .. w at y 0, the floor line): a long carved beam of the entablature that came down and
// lodged across two broken columns, its fascias, a crescent-and-star frieze along its face, moss over its top, its
// broken ends rough, a crack through it.
export const LINTEL_H = 34;
export function lintelPiece(w) {
  return piece(`tr:lintel:${w}`, [-10, -6, w + 10, LINTEL_H + 8], (P) => {
    const r = rng(w + 9);
    const shape = curve([[2, -1], [w - 2, -1], [w + 6, 8], [w - 2, 16], [w + 4, 26], [w - 4, LINTEL_H], [6, LINTEL_H], [-4, 24], [2, 14], [-6, 6]]);
    P.add(shape, lin(0, 0, 0, LINTEL_H, [[0, STONE[0]], [0.3, STONE[1]], [1, STONE[3]]]), true, { lw: 1.2, lc: STONE[4] });
    P.band(shape, [[0, 11], [w, 11]], 1.6, rgba(DEEP[2], 0.32));
    P.band(shape, [[0, 13], [w, 13]], 1.2, rgba(STONE[0], 0.4));
    P.band(shape, [[0, 24], [w, 24]], 1.4, rgba(DEEP[2], 0.3));
    // the frieze: little crescents and four-point stars, alternating, carved shallow
    for (let x = 30, k = 0; x < w - 20; x += 46, k++) {
      if (k % 2) P.detail(curve([[x - 4, 17], [x, 13.5], [x + 4, 17], [x, 20.5]]), rgba(STONE[0], 0.7), { clip: shape });
      else P.detail(curve([[x - 3, 14], [x + 3, 13.5], [x + 5, 18], [x + 1, 21.5], [x - 3, 20], [x + 1, 19], [x + 2, 16]]), rgba(STONE[0], 0.7), { clip: shape });
    }
    crack(P, shape, w * (0.3 + r() * 0.3), 0, LINTEL_H, r);
    P.band(shape, [[0, LINTEL_H - 4], [w, LINTEL_H - 4]], 8, rgba(DEEP[3], 0.25), { blur: 2 });
    for (let x = 0; x < w - 30; x += 90 + r() * 120) mossDrape(P, null, x, Math.min(w, x + 50 + r() * 70), 0, 8, r);
    P.band(shape, [[0, 0], [w, 0]], 2, rgba(RIM, 0.65));
  }, { out: STONE[4], lw: 1.2 });
}
// The roof: the entablature (architrave, a frieze of crescents and stars, a projecting cornice) across the eaves, the
// pediment rising from it to the ridge walk (a flat coping, `ridge` either side, its top the floor line at -H), its
// raking cornices with gutters, a great crescent moon carved in the tympanum, little acroteria at the eaves' corners.
export function roofPiece(H, ridge) {
  const { eaves, colTop } = templeLines(H);
  const ew = TEMPLE.eaves;
  const top = -H;
  return piece(`tr:roof:${H}:${ridge}`, [-ew - 20, top - 12, ew + 20, colTop + 10], (P) => {
    const r = rng(H + ridge);
    // the pediment's triangle (cut flat by the ridge walk)
    const ped = poly([[-ew + 10, eaves], [-ridge, top + 10], [ridge, top + 10], [ew - 10, eaves]]);
    P.add(ped, lin(0, top, 0, eaves, [[0, STONE[1]], [1, STONE[2]]]), true, { lw: 1.2, lc: STONE[4] });
    // the tympanum's recess and its crescent moon
    const tym = poly([[-ew + 60, eaves - 8], [-ridge + 20, top + 28], [ridge - 20, top + 28], [ew - 60, eaves - 8]]);
    P.detail(tym, lin(0, top + 28, 0, eaves, [[0, DEEP[0]], [1, mixHex(STONE[3], DEEP[0], 0.4)]]), { clip: ped, stroke: rgba(STONE[4], 0.5), slw: 1 });
    const my = (top + eaves) / 2 + 12;
    const moon = curve([[-26, my - 36], [8, my - 44], [36, my - 18], [34, my + 16], [8, my + 38], [-24, my + 36], [-2, my + 24], [10, my + 4], [8, my - 16], [-6, my - 30]]);
    P.add(moon, lin(-30, my - 40, 36, my + 38, [[0, STONE[0]], [0.6, STONE[1]], [1, STONE[2]]]), true, { lw: 1, lc: STONE[4] });
    P.band(moon, [[-20, my - 38], [10, my - 42], [34, my - 18]], 3, rgba('#ffffff', 0.5));
    // little stars carved round it
    for (const [sx, sy, s] of [[-90, my - 6, 7], [70, my - 24, 6], [84, my + 20, 5], [-60, my + 26, 5]]) P.detail(curve([[sx, sy - s], [sx + s * 0.25, sy - s * 0.25], [sx + s, sy], [sx + s * 0.25, sy + s * 0.25], [sx, sy + s], [sx - s * 0.25, sy + s * 0.25], [sx - s, sy], [sx - s * 0.25, sy - s * 0.25]]), rgba(STONE[0], 0.75), { clip: ped });
    // the raking cornices, their gutters
    for (const s of [-1, 1]) {
      const rk = poly([[s * (ew + 14), eaves + 2], [s * (ew + 6), eaves - 12], [s * ridge, top - 2], [s * ridge, top + 12], [s * (ew - 14), eaves + 2]]);
      P.add(rk, lin(0, top, 0, eaves, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1.1, lc: STONE[4] });
      P.band(rk, [[s * (ew + 6), eaves - 10], [s * ridge, top]], 2.2, rgba(s < 0 ? RIM : STONE[0], 0.8));
      P.band(rk, [[s * (ew - 8), eaves - 1], [s * ridge, top + 11]], 2, rgba(DEEP[3], 0.3));
    }
    mossDrape(P, ped, -ridge - 60, -ridge + 10, top + 16, 10, r);
    // the entablature: architrave, frieze, cornice
    const arch = rectP(-ew + 22, eaves + 18, (ew - 22) * 2, colTop - eaves - 18);
    P.add(arch, lin(0, eaves + 18, 0, colTop, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
    P.band(arch, [[-ew, colTop - 9], [ew, colTop - 9]], 1.4, rgba(DEEP[2], 0.3));
    for (let x = -ew + 60, k = 0; x < ew - 40; x += 58, k++) {
      const fy = eaves + 26;
      if (k % 2) P.detail(curve([[x - 5, fy + 4], [x, fy], [x + 5, fy + 4], [x, fy + 8]]), rgba(STONE[0], 0.7), { clip: arch });
      else P.detail(curve([[x - 3, fy - 1], [x + 3, fy - 1.5], [x + 6, fy + 3], [x + 2, fy + 8], [x - 3, fy + 7], [x + 1, fy + 5], [x + 2, fy + 2]]), rgba(STONE[0], 0.7), { clip: arch });
    }
    const cor = soft([[-ew - 14, eaves], [ew + 14, eaves], [ew + 10, eaves + 18], [-ew - 10, eaves + 18]], 3);
    P.add(cor, lin(0, eaves, 0, eaves + 18, [[0, STONE[0]], [0.4, STONE[1]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
    P.band(cor, [[-ew - 14, eaves + 1], [ew + 14, eaves + 1]], 2, rgba(RIM, 0.7));
    for (let x = -ew; x < ew; x += 24) P.detail(curve([[x, eaves + 18], [x + 10, eaves + 18], [x + 7, eaves + 24], [x + 3, eaves + 24]]), rgba(STONE[3], 0.7));
    P.band(arch, [[-ew, eaves + 26], [ew, eaves + 26]], 14, rgba(DEEP[3], 0.25), { blur: 4 });
    // the acroteria: a little crescent on each eaves corner
    for (const s of [-1, 1]) {
      const ax = s * (ew + 4);
      P.add(curve([[ax - 10, eaves - 4], [ax - 12, eaves - 24], [ax, eaves - 34], [ax + 12, eaves - 24], [ax + 10, eaves - 4]]), lin(0, eaves - 34, 0, eaves, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1, lc: STONE[4] });
    }
    // the ridge walk's coping: the floor line at its top
    const walk = rectP(-ridge - 8, top - 2, (ridge + 8) * 2, 14);
    P.add(walk, lin(0, top - 2, 0, top + 12, [[0, STONE[0]], [0.4, STONE[1]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
    for (let x = -ridge + 30; x < ridge; x += 52) P.band(walk, [[x, top - 2], [x, top + 12]], 1.2, rgba(DEEP[2], 0.3));
    P.band(walk, [[-ridge - 8, top - 1], [ridge + 8, top - 1]], 2, rgba(RIM, 0.85));
    mossDrape(P, null, ridge - 70, ridge + 6, top + 12, 7, r);
  }, { out: STONE[4], lw: 1.2 });
}
// The Gargoyle Kids' nest on the east eaves' corner (its foot at 0,0 on the cornice): a bowl of twigs lined with lilac
// Gutter Feathers, and stuck in it the Moon Guard's mailbag (its shiny buckle the reason) and the surrender letter, a
// great rolled scroll with a red seal, never delivered.
export function nestPiece() {
  return piece('tr:nest', [-62, -68, 68, 6], (P) => {
    // the mailbag, slumped at the back, its buckle shining
    const bag = soft([[-34, -4], [-38, -30], [-24, -40], [-4, -38], [2, -16], [-6, -4]], 8);
    P.add(bag, lin(-38, -40, 2, -4, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    P.stroke([[-30, -36], [-24, -22], [-8, -26]], rgba(WOOD[4], 0.6), 1.2);
    P.add(box(-22, -30, 11, 9, 2), lin(0, -30, 0, -21, [[0, BRONZE[0]], [1, BRONZE[2]]]), true, { lw: 0.9, lc: BRONZE[4] });
    P.detail(box(-19.5, -27.5, 6, 4, 1), rgba(WOOD[3], 0.9));
    // the scroll, standing up out of the nest at a tilt, its red seal and ribbon
    const sc = poly([[6, -10], [-2, -58], [12, -61], [20, -12]]);
    P.add(sc, lin(-2, 0, 20, 0, [[0, WAX[0]], [0.6, WAX[1]], [1, WAX[3]]]), true, { lw: 1, lc: '#a8906c' });
    for (const [x0, y0, x1, y1] of [[-3, -56, 12, -59], [5, -12, 20, -14]]) P.add(soft([[x0 - 2, y0 - 3], [x1 + 2, y1 - 3], [x1 + 2, y1 + 4], [x0 - 2, y0 + 4]], 3), lin(0, y0 - 3, 0, y0 + 4, [[0, WAX[0]], [1, WAX[2]]]), true, { lw: 0.9, lc: '#a8906c' });
    P.stroke([[3, -34], [16, -36]], '#d8564e', 2);
    P.add(curve([[4, -40], [12, -42], [15, -35], [9, -30], [3, -33]]), lin(0, -42, 0, -30, [[0, RED[1]], [1, RED[3]]]), true, { lw: 0.9, lc: RED[4] });
    P.detail(curve([[7, -38], [11, -39], [12, -35], [8, -34]]), rgba(RED[0], 0.6));
    // the nest: a rounded bowl of woven twigs, feathers poking out of it
    const nest = curve([[-46, -12], [-36, -2], [-10, 4], [24, 4], [46, -4], [50, -16], [30, -10], [0, -8], [-28, -10]]);
    P.add(nest, lin(0, -16, 0, 4, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.1, lc: WOOD[4] });
    for (let k = 0; k < 9; k++) {
      const x = -40 + k * 10.5;
      P.stroke([[x, -8 + (k % 2) * 3], [x + 16, -2 - (k % 3) * 2]], rgba(WOOD[k % 2 ? 1 : 4], 0.7), 1.4, { clip: nest });
    }
    for (const [x, y, a, c] of [[-42, -14, -2.4, CLOTH[0]], [-30, -12, -2, CLOTH[1]], [34, -14, -0.8, CLOTH[0]], [46, -12, -0.4, CLOTH[1]], [22, -10, -1.2, '#f2d8f4']]) {
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const pt = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
      P.add(curve([pt(0, 0), pt(6, -3.5), pt(16, -2), pt(20, 0), pt(16, 2), pt(6, 3.5)]), c, true, { lw: 0.8, lc: CLOTH[3] });
      P.stroke([pt(1, 0), pt(18, 0)], rgba(CLOTH[3], 0.6), 0.7);
    }
  }, { out: WOOD[4], lw: 1 });
}
// The Acolytes' great censer (planted on the courtyard at the temple's door): a bronze bowl on three curled legs, a
// pierced lid with crescents, chains looping from its rim; the wisp-light pours up out of it (drawn live).
export function censerPiece() {
  return piece('tr:censer', [-40, -86, 40, 8], (P) => {
    for (const [x0, x1] of [[-14, -30], [14, 30], [0, 0]]) {
      const leg = poly(ribbon([[x0, -40], [lerp(x0, x1, 0.5), -20], [x1, 0], [x1 + Math.sign(x1 || 1) * 5, 4]], () => 3.4));
      P.add(leg, lin(-30, 0, 30, 0, [[0, BRONZE[1]], [1, BRONZE[3]]]), true, { lw: 0.9, lc: BRONZE[4] });
    }
    const lid = curve([[-28, -56], [-28, -64], [-22, -74], [0, -80], [22, -74], [28, -64], [28, -56]]);
    P.add(lid, lin(0, -80, 0, -60, [[0, BRONZE[0]], [1, BRONZE[2]]]), true, { lw: 1, lc: BRONZE[4] });
    for (const x of [-14, 0, 14]) P.detail(curve([[x - 3, -70], [x + 1, -73], [x + 3, -67], [x, -66], [x + 0.6, -69]]), rgba(BRONZE[4], 0.8), { clip: lid });
    P.band(lid, [[-26, -63], [-10, -77], [8, -79]], 2, rgba(RIM, 0.7));
    const bowl = curve([[-34, -62], [34, -62], [30, -46], [16, -36], [-16, -36], [-30, -46]]);
    P.add(bowl, lin(-34, 0, 34, 0, [[0, BRONZE[0]], [0.35, BRONZE[1]], [1, BRONZE[3]]]), true, { lw: 1.1, lc: BRONZE[4] });
    P.band(bowl, [[-34, -56], [34, -56]], 2.4, rgba(BRONZE[4], 0.4));
    for (const x of [-18, 0, 18]) P.detail(curve([[x - 4, -50], [x, -53], [x + 4, -50], [x, -44]]), rgba(BRONZE[4], 0.55), { clip: bowl });
    P.stroke([[-30, -62], [-40, -48], [-34, -40]], rgba(BRONZE[3], 0.9), 1.4);
    P.stroke([[30, -62], [40, -48], [34, -40]], rgba(BRONZE[3], 0.9), 1.4);
  }, { out: BRONZE[4], lw: 1 });
}

// ---------- the jokes and the props ----------
// The HALT! sign by the gate (its foot at 0,0; planted): a cream board on two posts topped with bronze crescents, a
// checkpoint's red-and-cream stripes along its head, the Moon Guard's stern order stencilled under them and, under that,
// a sentry's polite afterthought in a rounder hand.
export function haltPiece() {
  return piece(`tr:halt:${F()}`, [-52, -114, 52, 8], (P) => {
    for (const x of [-36, 36]) {
      P.add(box(x - 4, -70, 8, 78, 3), sideLit(x - 4, x + 4, WOOD), true, { lw: 0.9, lc: WOOD[4] });
      P.add(curve([[x - 5.5, -104], [x, -111], [x + 5.5, -104], [x + 2, -106], [x, -103], [x - 2, -106]]), BRONZE[1], true, { lw: 0.8, lc: BRONZE[4] });
      P.stroke([[x, -103], [x, -98]], BRONZE[3], 1.8);
    }
    const b = soft([[-47, -99], [47, -100], [48, -42], [-46, -41]], 6);
    P.add(b, lin(0, -100, 0, -41, [[0, '#fffaf2'], [1, '#efe2e6']]), true, { lw: 1.1, lc: RED[4] });
    // the checkpoint stripes along its head, slanting, clipped to the board
    for (let x = -60; x < 56; x += 14) P.detail(poly([[x, -89], [x + 7, -89], [x + 18, -102], [x + 11, -102]]), RED[2], { clip: b });
    P.band(b, [[-48, -89], [48, -89]], 1.4, rgba(RED[4], 0.55));
    P.band(b, [[-47, -98.5], [47, -99.5]], 2, rgba(RIM, 0.7));
    letterWords(P, 0, -78, 'HALT!', 'trOrder', 78);
    letterWords(P, 0, -64, 'WHO GOES THERE?', 'trOrderSmall', 80);
    letterWords(P, 2, -51, '(password: please)', 'trPlease', 76);
  }, { out: RED[4], lw: 1.1 });
}
// The moss sandbags at the guard post (their foot at 0,0; planted): three plump sacks in a little heap, two under and
// one over, moss grown over them; a pennant's stick stuck in the top (its flag flutters live).
export function sandbagsPiece() {
  return piece('tr:sandbags', [-40, -62, 40, 6], (P) => {
    const sack = (x, y, w, h, tilt) => {
      const c = Math.cos(tilt);
      const s = Math.sin(tilt);
      const pt = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      const sh = curve([pt(-w / 2, h * 0.1), pt(-w * 0.46, -h * 0.4), pt(-w * 0.2, -h * 0.55), pt(w * 0.3, -h * 0.52), pt(w * 0.52, -h * 0.2), pt(w * 0.48, h * 0.35), pt(0, h * 0.5), pt(-w * 0.42, h * 0.4)]);
      P.add(sh, lin(x - w / 2, y - h / 2, x + w / 2, y + h / 2, [[0, '#ece0cc'], [0.5, '#d2c0a4'], [1, '#a89078']]), true, { lw: 1, lc: '#7a6858' });
      P.band(sh, [pt(-w * 0.3, -h * 0.42), pt(w * 0.2, -h * 0.45)], 3, rgba('#fffaf0', 0.6));
      P.stroke([pt(w * 0.4, -h * 0.25), pt(w * 0.5, 0), pt(w * 0.42, h * 0.22)], rgba('#7a6858', 0.5), 1);
      return sh;
    };
    const bags = [sack(-15, -7, 34, 22, 0.04), sack(13, -7, 34, 23, -0.03), sack(-1, -26, 34, 21, 0.05)];
    const r = rng(41);
    for (const sh of bags) mossDrape(P, sh, -40, 40, -40 + r() * 26, 9, r, 0.8);
    P.stroke([[12, -32], [14, -60]], WOOD[3], 2);
  }, { out: '#7a6858', lw: 1 });
}
// The Caped Candle on the Temple Roof (its foot at 0,0; planted): Nim's biggest runaway, a tall cream candle with
// drips, a little round face looking up at the sky with great determination. Its cape and its flame are drawn live.
export function capeCandlePiece() {
  return piece('tr:cape', [-18, -64, 18, 6], (P) => {
    const body = soft([[-12, 4], [-12, -48], [-9, -52], [9, -52], [12, -48], [12, 4]], 5);
    P.add(body, lin(-12, 0, 12, 0, [[0, WAX[0]], [0.5, WAX[1]], [1, WAX[3]]]), true, { lw: 1, lc: WAX[4] });
    P.detail(curve([[-12, -48], [-6, -46], [-5, -36], [-3, -45], [2, -47], [3, -40], [5, -46], [12, -48], [12, -52], [-12, -52]]), WAX[0], { clip: body });
    P.band(body, [[-9, -48], [-9, 0]], 2.6, rgba('#ffffff', 0.7));
    // its face: eyes looking up, a small set smile, a blush
    for (const x of [-4.6, 4.6]) {
      P.detail(ell(x, -31, 2.2, 2.8), '#4a3a5a');
      P.detail(ell(x + 0.6, -32.4, 0.9, 1), '#ffffff');
    }
    P.stroke([[-2.4, -24.5], [0, -23.4], [2.4, -24.5]], '#a06a72', 1.1);
    for (const x of [-7.5, 7.5]) P.detail(ell(x, -26.5, 2.4, 1.2), rgba('#ff9cb4', 0.5));
    // the wick
    P.stroke([[0, -52], [0.6, -58]], '#5a4a5a', 1.4);
  }, { out: WAX[4], lw: 1 });
}
// A barracks bunk (its foot at 0,0; planted): two tiers on stout posts, an indigo blanket rumpled on each, plump
// pillows, a little ladder up the end. (The lower blanket's sleeper-bump breathes, drawn live; the helmet on its post
// swings, its own piece.)
export function bunkPiece() {
  return piece('tr:bunk', [-66, -92, 80, 8], (P) => {
    for (const x of [-58, 58]) P.add(box(x - 4, -88, 8, 96, 2.5), sideLit(x - 4, x + 4, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    for (const y of [-18, -64]) {
      P.add(box(-58, y - 4, 116, 12, 3), vgrad(y - 4, y + 8, WOOD), true, { lw: 0.9, lc: WOOD[4] });
      P.add(soft([[-54, y - 4], [-54, y - 14], [54, y - 14], [54, y - 4]], 6), lin(0, y - 14, 0, y - 4, [[0, '#fbf6ff'], [1, '#e0d8ec']]), true, { lw: 0.8, lc: '#9a8eb8' });
      P.add(soft([[-52, y - 12], [-50, y - 22], [-32, y - 24], [-28, y - 13]], 6), lin(0, y - 24, 0, y - 12, [[0, '#ffffff'], [1, '#e8e0f2']]), true, { lw: 0.8, lc: '#9a8eb8' });
    }
    // the top blanket, folded square (a sentry's bed is made)
    const tb = soft([[-24, -68], [-24, -80], [52, -80], [52, -68]], 4);
    P.add(tb, lin(0, -80, 0, -68, [[0, CLOTH[1]], [1, CLOTH[3]]]), true, { lw: 0.8, lc: CLOTH[4] });
    P.band(tb, [[-24, -75], [52, -75]], 1.6, rgba(BRONZE[1], 0.8));
    // the little ladder up the end
    for (const x of [60, 70]) P.stroke([[x, 6], [x + 4, -64]], WOOD[3], 2.4);
    for (let y = -10; y > -60; y -= 16) P.stroke([[60 + (-y / 70) * 4, y], [70 + (-y / 70) * 4, y]], WOOD[2], 2);
  }, { out: WOOD[4], lw: 0.9 });
}
// The lower bunk's blanket over its sleeper (its middle foot at 0,0): a rumpled indigo heap.
export function blanketPiece() {
  return piece('tr:blanket', [-50, -22, 50, 2], (P) => {
    const b = curve([[-28, 0], [-33, -5], [-31, -13], [-20, -18], [6, -20], [26, -14], [48, -10], [50, 0]]);
    P.add(b, lin(0, -20, 0, 0, [[0, CLOTH[1]], [0.6, CLOTH[2]], [1, CLOTH[3]]]), true, { lw: 0.9, lc: CLOTH[4] });
    P.band(b, [[-20, -14], [8, -18], [30, -12]], 2.4, rgba(CLOTH[0], 0.55));
    P.band(b, [[-26, -6], [48, -6]], 1.6, rgba(BRONZE[1], 0.75));
  }, { out: CLOTH[4], lw: 0.9 });
}
// A Moon Guard helmet hung by its strap (its peg at 0,0): dented bronze, the crescent on its front, a pink plume.
export function helmetPiece() {
  return piece('tr:helmet', [-16, -6, 16, 30], (P) => {
    P.stroke([[0, 0], [-4, 8], [4, 8], [0, 0]], WOOD[3], 1.2);
    const h = curve([[-14, 24], [-13, 12], [-6, 6], [6, 6], [13, 12], [14, 24]]);
    P.add(h, lin(-14, 0, 14, 0, [[0, BRONZE[0]], [0.4, BRONZE[1]], [1, BRONZE[3]]]), true, { lw: 0.9, lc: BRONZE[4] });
    P.detail(curve([[-3, 13], [2, 11], [4, 16], [1, 20], [-3, 19], [0, 17], [1, 15]]), BRONZE[3]);
    P.band(h, [[-14, 23], [14, 23]], 2.4, rgba(BRONZE[4], 0.5));
    P.detail(curve([[6, 10], [9, 9], [10, 13]]), rgba(BRONZE[4], 0.5));
    P.add(curve([[-2, 6], [-4, -2], [2, -6], [8, -4], [5, 1], [3, 6]]), lin(0, -6, 0, 6, [[0, '#ffd0e0'], [1, '#e888ac']]), true, { lw: 0.8, lc: '#9a4068' });
  }, { out: BRONZE[4], lw: 0.9 });
}
// The sentry board in the barracks (its foot at 0,0; planted): a slate on two legs, the Moon Guard's stencilled header
// and the count (`count`, the days since the war) chalked big under it, a chalk stub on its ledge.
export function boardPiece(count = '7300') {
  return piece(`tr:board:${F()}:${count}`, [-70, -126, 70, 8], (P) => {
    for (const x of [-50, 50]) P.add(box(x - 4, -60, 8, 68, 2), sideLit(x - 4, x + 4, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    const fr = soft([[-64, -122], [64, -122], [64, -52], [-64, -52]], 5);
    P.add(fr, sideLit(-64, 64, WOOD), true, { lw: 1, lc: WOOD[4] });
    const sl = rectP(-58, -116, 116, 58);
    P.add(sl, lin(0, -116, 0, -58, [[0, '#5e6a8a'], [1, '#46506e']]), true, { lw: 0.9, lc: '#323a56' });
    P.detail(rectP(-58, -116, 116, 15), lin(0, -116, 0, -101, [[0, CLOTH[2]], [1, CLOTH[3]]]));
    letterWords(P, 0, -108, 'DAYS WITHOUT INCIDENT', 'trBoard', 108);
    letterWords(P, 0, -82, count, 'trChalk', 90);
    // chalk dust smudges, the stub on the ledge
    P.band(sl, [[-40, -66], [-10, -64]], 4, rgba('#ffffff', 0.08), { blur: 2 });
    P.add(box(-60, -55, 120, 5, 2), vgrad(-55, -50, WOOD), true, { lw: 0.8, lc: WOOD[4] });
    P.add(box(20, -59, 10, 4, 2), '#fffaf0', true, { lw: 0.6, lc: '#b8b0c8' });
  }, { out: WOOD[4], lw: 1 });
}

// The sentries' letterbox in the east passage (its foot at 0,0; planted), still waiting for the letter that never came
// (it's in the gargoyles' nest on the temple roof): a round-topped indigo box on a post, bronze bands and the Moon
// Guard's crescent, its slot, a little cream plank under it. Its flag is its own piece (perks up when someone passes).
export const MAILBOX = { flag: [17, -66] };
export function mailboxPiece() {
  return piece(`tr:mailbox:${F()}`, [-24, -88, 24, 8], (P) => {
    P.add(box(-3.5, -50, 7, 58, 2.5), sideLit(-3.5, 3.5, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    // the plank
    const pl = soft([[-19, -44], [19, -45], [19, -33], [-19, -32]], 3);
    P.add(pl, lin(0, -45, 0, -32, [[0, '#fffaf2'], [1, '#ece0e4']]), true, { lw: 0.9, lc: WOOD[4] });
    letterWords(P, 0, -38.5, 'LETTERS', 'trOrderSmall', 34);
    // the box: round-topped, indigo, bronze bands
    const bx = soft([[-17, -50], [-17, -70], [-12, -80], [0, -83], [12, -80], [17, -70], [17, -50]], 4);
    P.add(bx, lin(-17, 0, 17, 0, [[0, CLOTH[1]], [0.45, CLOTH[2]], [1, CLOTH[3]]]), true, { lw: 1, lc: CLOTH[4] });
    for (const y of [-54, -71]) P.band(bx, [[-18, y], [18, y]], 2.4, rgba(BRONZE[2], 0.95));
    P.band(bx, [[-15, -71], [-11, -78], [0, -81]], 2, rgba(CLOTH[0], 0.6));
    // the crescent on its side, the slot (a dark smile of a slit, lit on its lip)
    P.detail(curve([[-4, -67], [3, -69], [6, -63], [4, -58], [-2, -56], [2, -60], [2, -65]]), BRONZE[1], { clip: bx });
    P.detail(box(-9, -77.5, 18, 3.4, 1.7), CLOTH[4], { clip: bx });
    P.band(bx, [[-9, -73.6], [9, -73.6]], 1, rgba(CLOTH[0], 0.7));
    // the flag's pivot pin
    P.detail(box(15, -68, 4, 4, 2), BRONZE[3]);
  }, { out: CLOTH[4], lw: 1 });
}
// The letterbox's little flag (its pivot at 0,0; drawn turned: 0 up, about a quarter turn lying down): a bronze arm,
// a red flag.
export function mailFlagPiece() {
  return piece('tr:mailflag', [-3, -22, 14, 3], (P) => {
    P.add(box(-1.2, -19, 2.4, 20, 1.2), sideLit(-1.2, 1.2, BRONZE), true, { lw: 0.7, lc: BRONZE[4] });
    const f = soft([[0, -20], [11, -19], [11, -11], [0, -12]], 2);
    P.add(f, lin(0, -20, 0, -11, [[0, RED[1]], [1, RED[2]]]), true, { lw: 0.8, lc: RED[4] });
    P.band(f, [[1, -19], [10, -18.4]], 1.4, rgba(RED[0], 0.7));
  }, { out: RED[4], lw: 0.8 });
}

// ---------- the doors ----------
// The gatehouse gate (its foot at 0,0 on the wall walk; planted), where you come in from the Grove: the gatehouse's
// square tower, crenellated, the Moon Guard's crescent crest over a round-arched gateway, the old studded gate in it
// (one leaf open a crack, its own piece), Brann's nine tally marks scratched by the east jamb, the way's plank on the
// west side.
export const GATE = { half: 124, h: 196, arch: 42, archH: 118, torch: [92, -100] };
export function gatePiece() {
  const { half, h, arch, archH } = GATE;
  return piece(`tr:gate:${F()}`, [-half - 10, -h - 40, half + 10, 10], (P) => {
    const r = rng(5);
    const body = rectP(-half, -h, half * 2, h + 8);
    P.add(body, lin(0, -h, 0, 0, [[0, STONE[1]], [0.6, STONE[2]], [1, STONE[3]]]), true, { lw: 1.3, lc: STONE[4] });
    for (let y = -h + 46, k = 0; y < 0; y += 46, k++) {
      P.band(body, [[-half, y], [half, y]], 1.5, rgba(DEEP[2], 0.28));
      P.band(body, [[-half, y + 2], [half, y + 2]], 1.1, rgba(STONE[0], 0.28));
      for (let x = -half + (k % 2 ? 30 : 70); x < half; x += 86) P.band(body, [[x, y - 44], [x, y - 2]], 1.3, rgba(DEEP[2], 0.22));
    }
    // quoins down its corners
    for (const s of [-1, 1]) for (let y = -h + 4, k = 0; y < 0; y += 46, k++) P.detail(box(s < 0 ? -half : half - (k % 2 ? 26 : 40), y, k % 2 ? 26 : 40, 42, 3), rgba(STONE[0], 0.16), { clip: body });
    P.band(body, [[-half + 3, -h], [-half + 3, 0]], 5, rgba(RIM, 0.55));
    P.band(body, [[half - 12, -h], [half - 12, 0]], 18, rgba(DEEP[3], 0.2), { blur: 5 });
    // the gateway: its voussoirs, the dark passage, the gate leaves
    const arc = (k) => curve([[-arch - k, 6], [-arch - k, -archH + arch], [-arch * 0.7 - k, -archH + 10 - k * 0.4], [0, -archH - k], [arch * 0.7 + k, -archH + 10 - k * 0.4], [arch + k, -archH + arch], [arch + k, 6]]);
    P.detail(arc(16), lin(0, -archH - 16, 0, 0, [[0, STONE[0]], [1, STONE[2]]]), { clip: body, stroke: rgba(STONE[4], 0.7), slw: 1.1 });
    for (let k = 0; k <= 8; k++) {
      const a = Math.PI * (k / 8);
      const cx = -Math.cos(a) * (arch + 8);
      const cy = -archH + arch - Math.sin(a) * (arch + 8) * 0.95;
      P.band(body, [[cx * 0.84, cy + (cy + archH) * 0.0 + 6], [cx * 1.18, cy - 6]], 1.2, rgba(DEEP[2], 0.35));
    }
    const way = arc(0);
    P.add(way, lin(0, -archH, 0, 0, [[0, DEEP[4]], [1, DEEP[3]]]), true, { lw: 1.1, lc: STONE[4] });
    P.glow(way, 0, -30, 60, '#c8f0d8', 0.18);
    // the crest over the arch: a bronze crescent on a shield
    const cy = -archH - 34;
    const shield = curve([[-16, cy - 16], [16, cy - 16], [17, cy + 2], [9, cy + 14], [0, cy + 20], [-9, cy + 14], [-17, cy + 2]]);
    P.add(shield, lin(-16, 0, 16, 0, [[0, CLOTH[1]], [1, CLOTH[3]]]), true, { lw: 1, lc: BRONZE[3] });
    P.detail(curve([[-5, cy - 9], [4, cy - 11], [8, cy - 3], [5, cy + 6], [-2, cy + 9], [3, cy + 3], [3, cy - 4], [0, cy - 7]]), BRONZE[1], { clip: shield });
    // Brann's nine tally marks by the east jamb: a gate of five, then four, small light scratches cut into the stone
    // (a pale fresh line with a thin shadow along its west lip), each a little crooked
    const tx = arch + 30;
    const ty = -78;
    const tr = rng(9);
    const marks = [];
    for (let k = 0; k < 4; k++) marks.push([[tx + k * 5 + (tr() - 0.5), ty + tr() * 2], [tx + 1 + k * 5 + (tr() - 0.5) * 1.6, ty + 18 + tr() * 2]]);
    marks.push([[tx - 3, ty + 15], [tx + 19, ty + 4]]);
    for (let k = 0; k < 4; k++) marks.push([[tx + 30 + k * 5 + (tr() - 0.5), ty + 1 + tr() * 2], [tx + 31 + k * 5 + (tr() - 0.5) * 1.6, ty + 19 + tr() * 2]]);
    for (const m of marks) {
      P.stroke(m.map(([x, y]) => [x - 0.9, y]), rgba(DEEP[2], 0.4), 1);
      P.stroke(m, rgba(STONE[0], 0.9), 1.4);
    }
    // the torch's iron bracket (its flame is live)
    const [bx, by] = GATE.torch;
    P.stroke([[bx - 8, by + 26], [bx - 2, by + 16], [bx, by + 6]], '#7a7498', 2.4);
    P.add(soft([[bx - 6, by + 8], [bx + 6, by + 8], [bx + 4, by + 16], [bx - 4, by + 16]], 2), lin(0, by + 8, 0, by + 16, [[0, '#a8a2c4'], [1, '#6e6890']]), true, { lw: 0.8, lc: DINK });
    // the merlons along its top
    for (let x = -half - 4, k = 0; x + 34 <= half + 4; x += 50, k++) {
      const m = soft([[x, -h + 2], [x, -h - 30], [x + 34, -h - 30], [x + 34, -h + 2]], 4);
      P.add(m, lin(x, -h - 30, x + 34, -h, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
      P.band(m, [[x, -h - 29], [x + 34, -h - 29]], 2.2, rgba(STONE[0], 0.85));
      P.band(m, [[x + 1, -h - 30], [x + 1, -h + 2]], 3, rgba(RIM, 0.6));
      if (k % 2) mossDrape(P, m, x, x + 34, -h - 28, 6, r);
    }
    const cap = rectP(-half - 4, -h - 2, half * 2 + 8, 10);
    P.add(cap, lin(0, -h - 2, 0, -h + 8, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1.1, lc: STONE[4] });
    P.band(cap, [[-half - 4, -h - 1], [half + 4, -h - 1]], 2, rgba(RIM, 0.8));
    ivy(P, -half + 30, -h + 8, 120, r, body);
    ivy(P, half - 26, -h + 8, 160, r, body);
    letterSign(P, -half + 56, -138, '← Moonleaf Grove', 'trRoad', 84);
  }, { out: STONE[4], lw: 1.3 });
}
// The gate's leaf (its hinge at 0,0, hanging down from the arch's spring): studded old timber with bronze straps.
export function gateLeafPiece(side) {
  const { arch, archH } = GATE;
  return piece(`tr:gateleaf:${side}`, [-arch - 4, -archH - 2, arch + 4, 8], (P) => {
    const x0 = side < 0 ? -arch + 2 : 0;
    const x1 = side < 0 ? 0 : arch - 2;
    const top = (x) => -archH + 4 + (Math.abs(x) / arch) ** 2 * (arch - 4) * 0.9;
    const pts = [[x0, 4]];
    for (let x = x0; x <= x1; x += 4) pts.push([x, top(x)]);
    pts.push([x1, 4]);
    const lf = poly(pts);
    P.add(lf, lin(x0, 0, x1, 0, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    for (let x = x0 + 10; x < x1; x += 10) P.band(lf, [[x, -archH], [x, 4]], 1.2, rgba(WOOD[4], 0.35));
    for (const y of [-80, -30]) {
      P.band(lf, [[x0, y], [x1, y]], 5, rgba(BRONZE[3], 0.95));
      for (const x of [x0 + 6, x1 - 6]) P.detail(ell(x, y, 2.2, 2.2), BRONZE[0], { clip: lf });
    }
  }, { out: WOOD[4], lw: 1 });
}
// The way to the Fox Shrine Path (its foot at 0,0 on the last tower; planted): a small vermilion torii, its top beam
// sweeping up at the ends, its tie beam, its posts in black stone shoes, and a road plank on a post beside it.
export const TORII = { post: 38, h: 104, lamp: [58, -96] };
export function toriiPiece() {
  const { post, h } = TORII;
  return piece(`tr:torii:${F()}`, [-154, -h - 20, 74, 10], (P) => {
    for (const s of [-1, 1]) {
      const x = s * post;
      const p = poly([[x - 6, 8], [x - 5, -h + 10], [x + 5, -h + 10], [x + 6, 8]]);
      P.add(p, sideLit(x - 6, x + 6, RED), true, { lw: 1, lc: RED[4] });
      P.band(p, [[x - 4, -h + 10], [x - 4, 8]], 1.6, rgba(RED[0], 0.5));
      P.add(box(x - 9, -14, 18, 22, 3), lin(0, -14, 0, 8, [[0, '#6a6480'], [1, '#4a4460']]), true, { lw: 0.9, lc: DINK });
    }
    const nuki = box(-post - 14, -h + 30, (post + 14) * 2, 9, 2);
    P.add(nuki, vgrad(-h + 30, -h + 39, RED), true, { lw: 1, lc: RED[4] });
    const kasagi = curve([[-post - 32, -h - 12], [-post - 10, -h - 3], [post + 10, -h - 3], [post + 32, -h - 12], [post + 30, -h - 4], [post + 14, -h + 6], [-post - 14, -h + 6], [-post - 30, -h - 4]]);
    P.add(kasagi, lin(0, -h - 12, 0, -h + 6, [[0, '#5e5470'], [0.3, RED[2]], [1, RED[3]]]), true, { lw: 1.1, lc: RED[4] });
    P.band(kasagi, [[-post - 30, -h - 10], [post + 30, -h - 10]], 2, rgba(RIM, 0.6));
    P.add(box(-10, -h + 4, 20, 26, 2), lin(0, -h + 4, 0, -h + 30, [[0, '#4e4864'], [1, '#3a3452']]), true, { lw: 0.9, lc: DINK });
    P.detail(curve([[-4, -h + 12], [4, -h + 12], [3, -h + 22], [-3, -h + 22]]), rgba(BRONZE[1], 0.7));
    // the road plank on its post
    P.add(box(-98, -86, 8, 94, 3), sideLit(-98, -90, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    letterSign(P, -94, -96, 'Fox Shrine Path →', 'trRoad', 84);
  }, { out: RED[4], lw: 1.1 });
}
// The crypt tunnel to the Tea Terraces (its foot at 0,0 on the crypt floor; planted): a round-arched tunnel mouth in
// the crypt's east end, its far end warm with teahouse light, a road plank beside it.
export const TUNNEL = { w: 54, h: 128 };
export function tunnelPiece() {
  const { w, h } = TUNNEL;
  return piece(`tr:tunnel:${F()}`, [-162, -h - 30, 84, 10], (P) => {
    const ring = curve([[-w - 22, 6], [-w - 22, -h + w], [-w * 0.6 - 18, -h - 12], [0, -h - 24], [w * 0.6 + 18, -h - 12], [w + 22, -h + w], [w + 22, 6]]);
    P.add(ring, lin(0, -h - 24, 0, 0, [[0, STONE[2]], [1, DEEP[1]]]), true, { lw: 1.2, lc: DEEP[4] });
    for (let k = 0; k <= 10; k++) {
      const a = Math.PI * (k / 10);
      P.band(ring, [[-Math.cos(a) * (w + 2), -h + w - Math.sin(a) * (w + 2)], [-Math.cos(a) * (w + 22), -h + w - Math.sin(a) * (w + 24)]], 1.2, rgba(DEEP[4], 0.4));
    }
    const mouth = curve([[-w, 6], [-w, -h + w], [-w * 0.6, -h + 4], [0, -h], [w * 0.6, -h + 4], [w, -h + w], [w, 6]]);
    P.add(mouth, lin(0, -h, 0, 0, [[0, DEEP[4]], [1, DEEP[3]]]), true, { lw: 1, lc: DEEP[4] });
    // the far end's warm light, the tunnel's walls narrowing to it
    const far = curve([[-16, 2], [-16, -46], [0, -60], [16, -46], [16, 2]]);
    P.detail(far, rad(0, -24, 50, [[0, '#fff2d0'], [0.5, '#ffd8a0'], [1, '#d8a078']]), { clip: mouth });
    P.glow(mouth, 0, -30, 90, '#ffd8a0', 0.35);
    for (const s of [-1, 1]) P.band(mouth, [[s * w * 0.95, 4], [s * 18, -6]], 3, rgba(DEEP[2], 0.5));
    P.band(ring, [[-w - 20, -h + w], [-w * 0.6 - 16, -h - 10], [0, -h - 22]], 3, rgba(STONE[0], 0.4));
    P.add(box(-112, -86, 8, 94, 3), sideLit(-112, -104, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    letterSign(P, -104, -96, 'Tea Terraces →', 'trRoad', 80);
  }, { out: DEEP[4], lw: 1.2 });
}

// ---------- the lamps ----------
// A lantern on an iron crook (its foot at 0,0; planted), the lantern hung from it its own piece (it sways).
export const CROOK = 66;
export function crookPiece() {
  return piece('tr:crook', [-8, -CROOK - 8, 24, 8], (P) => {
    P.stroke([[0, 8], [0, -CROOK], [4, -CROOK - 5], [12, -CROOK - 5], [16, -CROOK]], '#7a7498', 2.6);
    P.stroke([[-1, 8], [-1, -CROOK]], rgba('#c8c2e0', 0.5), 0.8);
    P.add(box(-6, -4, 12, 10, 2), '#6e6890', true, { lw: 0.8, lc: DINK });
  }, { out: DINK, lw: 0.8 });
}
// A lantern (its ring at 0,0): a bronze cage, warm glass, a little crescent on its cap.
export function lanternPiece() {
  return piece('tr:lantern', [-10, -2, 10, 28], (P) => {
    P.stroke([[0, 0], [0, 4]], '#7a7498', 1.4);
    P.add(curve([[-8, 6], [0, 2], [8, 6], [6, 9], [-6, 9]]), lin(0, 2, 0, 9, [[0, BRONZE[1]], [1, BRONZE[3]]]), true, { lw: 0.8, lc: BRONZE[4] });
    const glass = soft([[-6, 9], [6, 9], [6.5, 21], [-6.5, 21]], 2);
    P.add(glass, lin(0, 9, 0, 21, [[0, '#fff6dc'], [1, '#ffd49a']]), true, { lw: 0.8, lc: BRONZE[4] });
    for (const x of [-3, 3]) P.stroke([[x, 9], [x, 21]], rgba(BRONZE[3], 0.8), 1);
    P.add(box(-7.5, 21, 15, 4, 1.5), BRONZE[2], true, { lw: 0.8, lc: BRONZE[4] });
  }, { out: BRONZE[4], lw: 0.8 });
}
// The barracks' hanging lamp (its chain's top at 0,0 on the crypt ceiling, the lamp `drop` below): a round bronze lamp
// on a chain.
export function hangLampPiece(drop) {
  return piece(`tr:hanglamp:${drop}`, [-14, -2, 14, drop + 18], (P) => {
    for (let y = 0; y < drop; y += 6) P.add(soft([[-2, y], [2, y], [2, y + 5], [-2, y + 5]], 1.6), '#8a84a8', true, { lw: 0.6, lc: DINK });
    const bowl = curve([[-12, drop + 2], [12, drop + 2], [9, drop + 12], [0, drop + 16], [-9, drop + 12]]);
    P.add(bowl, lin(-12, 0, 12, 0, [[0, BRONZE[0]], [1, BRONZE[3]]]), true, { lw: 0.9, lc: BRONZE[4] });
    P.add(curve([[-8, drop + 2], [0, drop - 6], [8, drop + 2]]), lin(0, drop - 6, 0, drop + 2, [[0, '#fff6dc'], [1, '#ffd49a']]), true, { lw: 0.8, lc: BRONZE[4] });
  }, { out: BRONZE[4], lw: 0.9 });
}
// A paper lantern (its cord's top at 0,0): a round white-and-red lantern with a fox's mark.
export function paperLanternPiece() {
  return piece('tr:paperlantern', [-11, -2, 11, 36], (P) => {
    P.stroke([[0, 0], [0, 6]], '#5a4a5a', 1);
    P.add(box(-6, 5, 12, 3, 1), '#4a4460', true, { lw: 0.6, lc: DINK });
    const body = curve([[-10, 10], [-11, 20], [-9, 29], [0, 31], [9, 29], [11, 20], [10, 10], [0, 8]]);
    P.add(body, rad(0, 20, 14, [[0, '#fffaf0'], [0.7, '#ffe8d8'], [1, '#f4b8a8']]), true, { lw: 0.8, lc: RED[4] });
    for (const y of [14, 20, 26]) P.band(body, [[-11, y], [11, y]], 0.8, rgba(RED[3], 0.4));
    P.band(body, [[-11, 11], [11, 11]], 2.4, RED[2]);
    P.band(body, [[-11, 29], [11, 29]], 2.4, RED[2]);
    P.add(box(-6, 30, 12, 3, 1), '#4a4460', true, { lw: 0.6, lc: DINK });
  }, { out: RED[4], lw: 0.8 });
}

// ---------- the gathering spots' places ----------
// A patch of temple mint (its foot at 0,0; planted): paired round leaves up soft stems, two greens.
export function mintPiece(seed) {
  return piece(`tr:mint:${seed % 5}`, [-30, -30, 30, 6], (P) => {
    const r = rng(seed % 5 + 3);
    for (let k = 0; k < 6; k++) {
      const x = -20 + k * 8 + (r() - 0.5) * 4;
      const hgt = 14 + r() * 12;
      const lean = (r() - 0.5) * 0.3;
      P.stroke([[x, 4], [x + lean * hgt, -hgt]], MOSS[4], 1.4);
      for (let y = -6; y > -hgt; y -= 7) {
        const px = x + lean * -y;
        for (const s of [-1, 1]) leaf(P, px, y, 3.6 + r(), s < 0 ? Math.PI + 0.4 : -0.4, r() < 0.5 ? '#7cc48e' : '#5aa874');
      }
      leaf(P, x + lean * hgt, -hgt, 3.2, -Math.PI / 2, '#a4dca8');
    }
  }, { out: MOSS[4], lw: 0.8 });
}
// Moon lilies (their foot at 0,0; planted): white trumpets on arching stems, closed buds by day, open at night.
export function lilyPiece(open) {
  return piece(`tr:lily:${open ? 1 : 0}`, [-30, -48, 30, 6], (P) => {
    for (const [x, h, a] of [[-14, 30, -0.3], [0, 36, 0.05], [14, 28, 0.35]]) {
      const tip = [x + Math.sin(a) * h, -h];
      P.stroke([[x, 4], [x + Math.sin(a) * h * 0.5, -h * 0.6], tip], MOSS[3], 1.6);
      leaf(P, x, -4, 7, a < 0 ? Math.PI + 0.7 : -0.7, MOSS[2]);
      if (open) {
        const f = curve([[tip[0] - 2, tip[1] + 2], [tip[0] - 9, tip[1] - 6], [tip[0] - 3, tip[1] - 4], [tip[0], tip[1] - 11], [tip[0] + 3, tip[1] - 4], [tip[0] + 9, tip[1] - 6], [tip[0] + 2, tip[1] + 2]]);
        P.add(f, lin(0, tip[1] - 11, 0, tip[1] + 2, [[0, '#ffffff'], [1, '#dce4ff']]), true, { lw: 0.8, lc: '#8a94c8' });
      } else P.add(curve([[tip[0] - 3, tip[1] + 2], [tip[0], tip[1] - 9], [tip[0] + 3, tip[1] + 2]]), lin(0, tip[1] - 9, 0, tip[1] + 2, [[0, '#f4f6ff'], [1, '#c8d0ee']]), true, { lw: 0.8, lc: '#8a94c8' });
    }
  }, { out: MOSS[4], lw: 0.8 });
}
