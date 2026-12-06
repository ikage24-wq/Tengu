// The Fox Shrine Path's pieces (index.js places them where layout.js says), every one drawn new for the hill (the
// player, 2026-12-06: "never reuse props and drawings for now, always create new hd ones"): the hill's earth banks
// between its rows, the stone kerbs along each row, the dry-stone ends of the rows and the summit's great stone wall,
// the hill's foot, the steep shrine stairs, the tunnels of red gates, the great gate, the pilgrim's three camps (his
// bedroll, his campfire and sock line, his hut with its pumpkin patch and scarecrow), the forgotten Fox Shrine (its
// stone lanterns, its fox guardians, its charm seal, its bells), the maples, the chalk arrow, the doors and the lamps.
// Each is painted once (bossart/kit.js pieces), at the softer standard: thin soft outlines in each thing's own tone
// (never near-black), no blob rows, small detail without outlines. Local y 0 is the floor line; whatever stands on a
// floor runs on below it so the painter can plant it (cut at the floor, no bottom outline). The light: the sun low in
// the west at dusk, so west faces and top edges hold a warm rim and east faces sink into rosy-violet shade.
import { TAU, lerp, poly, ell, lin, rad, rgba, mixHex, piece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterSign, letterWords, lettersReady } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { curve } from '../windycanyon/pieces.js';
import { SHRINE, TUNNEL, GREAT } from './layout.js';

// the hill's own colours, light to deep: warm autumn earth, honey granite, moss, the gates' vermilion, black lacquer,
// maple red, cedar wood, paper, straw, pampas gold (gold dusk light, so nothing here goes the Ruins' lilac)
export const EARTH = ['#fff0d8', '#f6d6aa', '#e2b27e', '#bc845c', '#8a5a48'];
export const STONE = ['#fdf7ec', '#ece0cc', '#d0bea4', '#a8947c', '#7c6858'];
export const MOSS = ['#f2f8d0', '#d4e49a', '#a4c47a', '#74985e', '#52704e'];
export const VERM = ['#ffe6d8', '#ffa07c', '#f06a4a', '#c8463c', '#8c303a'];
export const LACQ = ['#8e7c80', '#62525a', '#463a44'];
export const MAPLE = ['#ffe6b8', '#ffbc74', '#f88a50', '#e05c44', '#a83c44'];
export const WOOD = ['#fbe8d6', '#e2c09c', '#bc9270', '#8e6852', '#664a48'];
export const PAPER = ['#fffdf6', '#fff4e4', '#f2dcc8', '#cdb4a8'];
export const STRAW = ['#fff4d0', '#f4d890', '#d8b468', '#a8844e', '#7a6040'];
const PAMPAS = ['#fffaf0', '#f8ead0', '#e8cfa0', '#c4a874'];
export const RIM = '#ffe2b0';
// (the hill's ink: a soft warm plum, never near-black)
export const INK = '#7a5058';
const DINK = '#5e4450';
const F = () => (lettersReady() ? 'f' : 'n');
const rectP = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const box = (x, y, w, h, r = 3) => soft([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const sideLit = (x0, x1, R, a = 1, b = 3) => lin(x0, 0, x1, 0, [[0, R[a]], [0.55, R[a + 1]], [1, R[b]]]);
const vgrad = (y0, y1, R, a = 1, b = 3) => lin(0, y0, 0, y1, [[0, R[a]], [1, R[b]]]);

// A maple leaf at (x, y), `s` across, turned `a`: five full, rounded lobes (the top one longest, the lowest two small)
// on a deep heart at its stem, no outline: a leaf, never a star.
const LOBES = [[-90, 1], [-38, 0.86], [-142, 0.86], [12, 0.56], [168, 0.56]].sort((p, q) => ((p[0] + 360) % 360) - ((q[0] + 360) % 360));
function mapleLeaf(P, x, y, s, a, col, clip) {
  const pts = [];
  const at = (deg, rr) => {
    const u = (deg * Math.PI) / 180 + a;
    return [x + Math.cos(u) * rr * s, y + Math.sin(u) * rr * s];
  };
  for (let i = 0; i < LOBES.length; i++) {
    const [d, l] = LOBES[i];
    const [nd] = LOBES[(i + 1) % LOBES.length];
    const gap = ((nd - d + 360) % 360) || 360;
    pts.push(at(d - 13, l * 0.78), at(d, l), at(d + 13, l * 0.78));
    pts.push(at(d + gap / 2, gap > 100 ? 0.2 : 0.42));
  }
  P.detail(curve(pts), col, clip ? { clip } : {});
}
// A small leaf (fern leaflet, vine leaf) at (x, y) pointing along `a`, no outline.
function leaf(P, x, y, s, a, col, clip) {
  const c = Math.cos(a);
  const n = Math.sin(a);
  const pt = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s];
  P.detail(curve([pt(0, 0), pt(0.5, -0.6), pt(1.1, -0.35), pt(1.5, 0), pt(1.1, 0.35), pt(0.5, 0.6)]), col, clip ? { clip } : {});
}
// A fern growing up from (x, y): a few arching fronds, leaflets along each, two greens.
function fern(P, x, y, s, r, clip) {
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.42 + (r() - 0.5) * 0.2;
    const len = (18 + r() * 12) * s;
    const bend = (i - (n - 1) / 2) * 0.5;
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const u = k / 6;
      const aa = a + bend * u * u;
      pts.push([x + Math.cos(aa) * len * u + bend * 3 * u * u * s, y + Math.sin(aa) * len * u + u * u * 6 * s]);
    }
    P.stroke(pts, rgba(MOSS[4], 0.85), 1.1 * s, clip ? { clip } : {});
    for (let k = 1; k < 6; k++) {
      const [px, py] = pts[k];
      const [qx, qy] = pts[k + 1];
      const d = Math.atan2(qy - py, qx - px);
      const ls = (4.4 - k * 0.5) * s;
      for (const sd of [-1, 1]) leaf(P, px, py, ls, d + sd * 1.05, k % 2 ? MOSS[2] : MOSS[3], clip);
    }
  }
}
// A grass tuft of soft blades from (x, y).
function tuft(P, x, y, h, r, col, clip) {
  for (let k = 0; k < 4; k++) {
    const dx = (k - 1.5) * 2.4;
    const lean = (k - 1.5) * 0.35 + (r() - 0.5) * 0.3;
    P.stroke([[x + dx, y + 1], [x + dx + lean * h * 0.4, y - h * 0.6], [x + dx + lean * h, y - h * (0.85 + r() * 0.3)]], col, 1.3, clip ? { clip } : {});
  }
}

// ---------- the hill ----------
// The earth bank under a row (its stretch from x 0 to w, y 0 its row's path line, down `band` to the floor below and
// a little past it, under the lower kerb): the row's stone kerb along its top, grass leaning over it, the bank's
// rosy earth in soft strata with a few stones bedded in it and roots wandering down, moss, ferns and red-leaved shrubs
// along its foot. `west`: this stretch starts at the row's end (a dry-stone end, battered back, its face holding the
// sunset); `east`: it ends at the row's end (a dry-stone end in shade, its shadow falling on the wall behind it).
// `wall`: the summit's great dry-stone wall instead of a bank (its east reach, where no rows stand in front of it).
const KERB = 15;
// `ox`: where this stretch starts on the map (so its strata run on unbroken into the next stretch); `low`: the local
// spans where only low ferns and grass may grow at its foot (gate tunnels, stairs, camps and doors stand there).
export function facePiece(w, band, seed, { west = false, east = false, wall = false, ox = 0, low = [] } = {}) {
  const h = band + 24;
  const lowKey = low.map(([a, b]) => `${Math.round(a)}-${Math.round(b)}`).join('.');
  return piece(`sp:face:${w}:${band}:${seed}:${west ? 1 : 0}${east ? 1 : 0}${wall ? 1 : 0}:${lowKey}`, [-30, -24, w + 40, h + 4], (P) => {
    const r = rng(seed * 17 + 3);
    const bw = west ? 14 : 0;
    const body = poly([[west ? 0 : -2, 0], [w + 2, 0], [w + 2, h], [west ? -bw : -2, h]]);
    if (wall) greatWall(P, body, w, h, r);
    else {
      P.add(body, lin(0, 0, 0, band, [[0, EARTH[2]], [0.3, EARTH[1]], [0.75, EARTH[2]], [1, EARTH[3]]]), false);
      // the light the hill holds: warm drifts where the sun reaches, deeper earth where it doesn't (soft, painterly,
      // laid by the map's own x so they run on across the stretches)
      for (let k = Math.floor(ox / 260) - 1; k * 260 < ox + w + 260; k++) {
        const q = rng(k * 31 + band);
        const cx = k * 260 + q() * 120 - ox;
        const cy = band * (0.3 + q() * 0.4);
        const rw = 90 + q() * 80;
        const rh = band * (0.22 + q() * 0.14);
        const warm = q() < 0.55;
        P.detail(curve([[cx - rw, cy], [cx - rw * 0.4, cy - rh], [cx + rw * 0.5, cy - rh * 0.8], [cx + rw, cy + rh * 0.1], [cx + rw * 0.3, cy + rh], [cx - rw * 0.6, cy + rh * 0.8]]), rgba(warm ? EARTH[0] : EARTH[3], warm ? 0.32 : 0.2), { clip: body, blur: 18 });
      }
      // soft strata, a little wavy, lighter above darker (the same lines across every stretch of a row)
      for (let i = 0, y = 36; y < band - 14; i++, y += 30 + Math.sin(i * 2.3 + band) * 8) {
        const pts = [];
        for (let x = -bw - 40; x <= w + 40; x += 30) pts.push([x, y + Math.sin((x + ox) * 0.011 + i * 1.7) * 5]);
        P.band(body, pts, 4 + (i % 3) * 2, rgba(i % 2 ? EARTH[0] : EARTH[3], i % 2 ? 0.3 : 0.18), { blur: 2 });
      }
      // stones bedded in the bank, alone or two or three together, each lit on top, a shadow tucked under it
      for (let x = 30 + r() * 60; x < w - 30; x += 110 + r() * 130) {
        const y0 = 46 + r() * (band - 100);
        const n = r() < 0.4 ? 1 : 2 + Math.floor(r() * 2);
        for (let k = 0; k < n; k++) {
          const sx = x + k * (16 + r() * 8) - (k === 2 ? 26 : 0);
          const y = y0 + (k === 2 ? 14 : k * 3);
          const sw = (k ? 14 : 20) + r() * 18;
          const sh = (k ? 9 : 12) + r() * 9;
          const p = soft([[sx, y + sh], [sx + sw * 0.1, y + 2], [sx + sw * 0.6, y], [sx + sw, y + 3], [sx + sw * 0.95, y + sh]], 4);
          P.band(body, [[sx, y + sh + 2], [sx + sw, y + sh + 2]], 4, rgba(EARTH[4], 0.25), { blur: 2 });
          P.detail(p, lin(0, y, 0, y + sh, [[0, STONE[1]], [0.6, STONE[2]], [1, STONE[3]]]), { clip: body, stroke: rgba(STONE[4], 0.7), slw: 0.9 });
          P.band(p, [[sx + 3, y + 2.5], [sx + sw - 3, y + 3]], 2, rgba(RIM, 0.7));
          if (r() < 0.5) P.detail(curve([[sx + 2, y + 3], [sx + sw * 0.4, y - 1], [sx + sw * 0.7, y + 2], [sx + sw * 0.4, y + 5]]), MOSS[2], { clip: p });
        }
      }
      // roots reaching down from the trees above, forking, a fine side root or two
      for (let x = 60 + r() * 80; x < w - 40; x += 150 + r() * 160) {
        const pts = [[x, KERB]];
        let cx = x;
        for (let y = KERB + 10; y < KERB + 50 + r() * 60; y += 10) pts.push([(cx += (r() - 0.5) * 9), y]);
        P.band(body, pts, (u) => 3.4 * (1 - u) + 0.6, rgba(WOOD[4], 0.6));
        P.band(body, pts.map(([px, py]) => [px - 1, py]), (u) => 1.2 * (1 - u) + 0.3, rgba(WOOD[1], 0.5));
        const [mx, my] = pts[Math.floor(pts.length / 2)];
        const sd = r() < 0.5 ? -1 : 1;
        P.band(body, [[mx, my], [mx + sd * 9, my + 8], [mx + sd * 13, my + 20]], (u) => 1.6 * (1 - u) + 0.3, rgba(WOOD[4], 0.5));
      }
      // moss in soft patches
      for (let x = r() * 80; x < w; x += 110 + r() * 140) {
        const y = 30 + r() * (band - 60);
        const mw = 30 + r() * 40;
        P.detail(curve([[x, y + 6], [x + mw * 0.2, y], [x + mw * 0.55, y + 2], [x + mw, y + 5], [x + mw * 0.7, y + 10], [x + mw * 0.3, y + 9]]), rgba(MOSS[2], 0.6), { clip: body });
      }
      // the shade under the kerb, the warm light low on the bank (both run on past the stretch, so no seams)
      P.band(body, [[-bw - 60, KERB + 6], [w + 60, KERB + 6]], 16, rgba(EARTH[4], 0.32), { blur: 5 });
      P.band(body, [[-bw - 60, band - 12], [w + 60, band - 12]], 26, rgba(EARTH[4], 0.16), { blur: 8 });
      // ivy hanging from the kerb, its leaves turning red
      for (let x = 40 + r() * 120; x < w - 30; x += 170 + r() * 190) drape(P, x, 24 + r() * 30, r, body);
      // along its foot (standing on the row below, behind whoever walks there): ferns, grass, red shrubs, pampas;
      // where it's free, an offering of little gates and a stone fox now and then
      const isLow = (x) => low.some(([a, b]) => x > a - 24 && x < b + 24);
      let gift = 0;
      for (let x = 20 + r() * 40; x < w - 20; x += 50 + r() * 70) {
        const k = r();
        if (isLow(x)) {
          if (k < 0.55) fern(P, x, band + 2, 0.8 + r() * 0.3, r, body);
          else tuft(P, x, band + 2, 9 + r() * 6, r, MOSS[3], body);
        } else if (k < 0.12 && gift <= 0) {
          toriiStack(P, x, band + 2, r);
          gift = 2;
        } else if (k < 0.2 && gift <= 0) {
          foxling(P, x, band + 2, r() < 0.5 ? 1 : -1, r);
          gift = 2;
        } else if (k < 0.48) fern(P, x, band + 2, 1 + r() * 0.5, r, body);
        else if (k < 0.7) shrub(P, x, band + 2, 20 + r() * 14, r, body);
        else if (k < 0.86) susuki(P, x, band + 2, 0.9 + r() * 0.4, r);
        else tuft(P, x, band + 2, 10 + r() * 8, r, MOSS[3], body);
        gift--;
      }
    }
    // the dry-stone end where the row begins: big stones stacked, battered back, lit by the sunset
    if (west) rowEnd(P, 0, h, band, r, 1);
    if (east) {
      // its shadow on the wall behind it, then its end stones in shade
      P.detail(poly([[w, 0], [w + 34, 18], [w + 34, h], [w, h]]), lin(w, 0, w + 34, 0, [[0, rgba(DINK, 0.28)], [1, rgba(DINK, 0)]]), { blur: 3 });
      rowEnd(P, w, h, band, r, -1);
    }
    // the row's kerb: rounded stones set along its front, lit tops, moss on them, joints between, grass leaning over
    kerb(P, w, r, west, east);
  }, { out: STONE[4], lw: 1.1 });
}
// The kerb along a row's front edge (y 0 .. KERB under its path line).
function kerb(P, w, r, west, east) {
  const strip = rectP(west ? -6 : -2, 0, w + (east ? 6 : 4) + (west ? 6 : 0), KERB);
  P.add(strip, lin(0, 0, 0, KERB, [[0, STONE[1]], [0.5, STONE[2]], [1, STONE[3]]]), true, { lw: 1, lc: STONE[4] });
  for (let x = (west ? -6 : 0) + 20 + r() * 30; x < w - 6; x += 34 + r() * 30) {
    P.band(strip, [[x, 2], [x + 1, KERB - 1]], 1.4, rgba(STONE[4], 0.55));
    P.band(strip, [[x + 1.6, 2], [x + 2.4, KERB - 2]], 1, rgba(STONE[0], 0.35));
  }
  P.band(strip, [[-6, 1.6], [w + 6, 1.6]], 2.4, rgba(RIM, 0.75));
  P.band(strip, [[-6, KERB - 1], [w + 6, KERB - 1]], 3, rgba(STONE[4], 0.35));
  // moss creeping over the kerb in soft drapes
  for (let x = r() * 60; x < w - 20; x += 70 + r() * 90) {
    const mw = 20 + r() * 34;
    P.detail(curve([[x, -1], [x + mw, -1], [x + mw * 0.85, 4 + r() * 4], [x + mw * 0.5, 8 + r() * 5], [x + mw * 0.2, 5]]), lin(0, -1, 0, 12, [[0, MOSS[1]], [1, MOSS[3]]]), { clip: strip });
  }
  // grass at the path's front edge, leaning out over the kerb
  for (let x = 6 + r() * 20; x < w - 6; x += 18 + r() * 26) tuft(P, x, 1, 5 + r() * 6, r, r() < 0.5 ? MOSS[3] : MOSS[2]);
  // fallen maple leaves resting on it
  for (let x = 30 + r() * 60; x < w - 20; x += 80 + r() * 120) mapleLeaf(P, x, 2 + r() * 3, 3 + r() * 1.5, r() * TAU, r() < 0.5 ? MAPLE[2] : MAPLE[3]);
}
// A row's dry-stone end at x0 (dir 1: its west end, lit; -1: its east end, in shade), from its top down `h`.
function rowEnd(P, x0, h, band, r, dir) {
  const pts = [];
  let y = KERB;
  while (y < h - 6) {
    const sh = 22 + r() * 12;
    const out = dir > 0 ? -((y / band) * 14) : 0;
    const sw = 28 + r() * 10;
    const x = dir > 0 ? x0 + out - 4 : x0 - sw + 4;
    pts.push([x, y, sw, Math.min(sh, h - y)]);
    y += sh;
  }
  for (const [x, yy, sw, sh] of pts) {
    const p = soft([[x, yy + 1], [x + sw, yy], [x + sw + (r() - 0.5) * 3, yy + sh], [x + (r() - 0.5) * 3, yy + sh]], 5);
    P.add(p, lin(x, 0, x + sw, 0, dir > 0 ? [[0, STONE[0]], [0.4, STONE[1]], [1, STONE[3]]] : [[0, STONE[2]], [1, mixHex(STONE[3], DINK, 0.25)]]), true, { lw: 1, lc: STONE[4] });
    P.band(p, [[x + 3, yy + 2.5], [x + sw - 3, yy + 2.5]], 2, rgba(dir > 0 ? RIM : STONE[1], dir > 0 ? 0.65 : 0.35));
    if (r() < 0.45) P.detail(curve([[x + 2, yy + 1], [x + sw * 0.5, yy - 1], [x + sw - 3, yy + 2], [x + sw * 0.6, yy + 7], [x + 4, yy + 5]]), MOSS[2], { clip: p });
  }
  // the top corner stone: the kerb's end, big and round-shouldered
  const cx = dir > 0 ? x0 - 8 : x0 - 30;
  const top = soft([[cx, KERB + 2], [cx + 2, -1], [cx + 36, -2], [cx + 38, KERB + 2]], 6);
  P.add(top, lin(cx, -2, cx + 38, KERB, [[0, STONE[0]], [0.5, STONE[1]], [1, STONE[3]]]), true, { lw: 1, lc: STONE[4] });
  P.band(top, [[cx + 4, 1], [cx + 34, 0.5]], 2.2, rgba(RIM, 0.8));
  P.detail(curve([[cx + 6, -1], [cx + 22, -4], [cx + 33, 0], [cx + 24, 4], [cx + 10, 3]]), MOSS[2], { clip: top });
}
// A red-leaved shrub at (x, y) (its foot), `s` tall: two or three soft scalloped masses, lit from the west, no blobs.
function shrub(P, x, y, s, r, clip) {
  const masses = [[-s * 0.45, -s * 0.5, s * 0.55], [s * 0.2, -s * 0.7, s * 0.6], [s * 0.6, -s * 0.38, s * 0.45]];
  for (const [dx, dy, rr] of masses) {
    const pts = [];
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * TAU;
      const q = rr * (k % 2 ? 0.82 : 1);
      pts.push([x + dx + Math.cos(a) * q, Math.min(y + 2, y + dy + Math.sin(a) * q * 0.9)]);
    }
    const p = curve(pts);
    P.detail(p, lin(x + dx - rr, y + dy - rr, x + dx + rr, y + dy + rr, [[0, MAPLE[2]], [0.6, MAPLE[3]], [1, MAPLE[4]]]), { clip, stroke: rgba(MAPLE[4], 0.7), slw: 0.9 });
    P.band(p, [[x + dx - rr * 0.6, y + dy - rr * 0.5], [x + dx, y + dy - rr * 0.85]], 3, rgba(MAPLE[1], 0.6));
  }
}
// Ivy hanging from a kerb at x: a few vines of different lengths swaying out a little, their leaves green near the
// top and turning red toward the tips (autumn).
function drape(P, x, len, r, clip) {
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const vx = x + i * (5 + r() * 4);
    const l = len * (0.55 + r() * 0.7);
    const pts = [];
    for (let k = 0; k <= l; k += 6) pts.push([vx + Math.sin(k * 0.09 + i * 2) * 3 * (k / l), KERB - 2 + k]);
    P.stroke(pts, rgba(MOSS[4], 0.85), 1.1, { clip });
    for (let j = 1; j < pts.length; j++) {
      const u = j / pts.length;
      const col = u < 0.35 ? (j % 2 ? MOSS[2] : MOSS[3]) : u < 0.7 ? (j % 2 ? MAPLE[1] : MOSS[2]) : j % 2 ? MAPLE[2] : MAPLE[3];
      leaf(P, pts[j][0] + (j % 2 ? 1.5 : -1.5), pts[j][1], 3 + r() * 1.6, Math.PI / 2 + (j % 2 ? -1 : 1) * (0.8 + r() * 0.5), col, clip);
    }
  }
}
// A rotation about a foot (x, y) by `a`, for the little offerings that lean on each other.
const turner = (x, y, a) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return (px, py) => [x + px * c - py * s, y + px * s + py * c];
};
// An offering of little red gates left at a bank's foot (their middle at x, foot on y): three to five of them, some
// faded, the back ones taller, leaning on each other the way people prop them, each a whole gate in small.
function toriiStack(P, x, y, r) {
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const s = 17 - i * 1.6 + r() * 3;
    const T = turner(x + (i - (n - 1) / 2) * 8 + (r() - 0.5) * 4, y, (r() - 0.5) * 0.36);
    const fade = r() < 0.35 ? 0.35 : 0;
    const V = VERM.map((c) => mixHex(c, '#f8d8c8', fade));
    for (const sd of [-1, 1]) {
      const post = poly([T(sd * 0.36 * s - 0.06 * s, 1), T(sd * 0.32 * s - 0.05 * s, -0.84 * s), T(sd * 0.32 * s + 0.05 * s, -0.84 * s), T(sd * 0.36 * s + 0.06 * s, 1)]);
      P.detail(post, V[2], { stroke: V[4], slw: 0.7 });
      P.detail(poly([T(sd * 0.36 * s - 0.07 * s, 1), T(sd * 0.35 * s - 0.07 * s, -0.12 * s), T(sd * 0.35 * s + 0.07 * s, -0.12 * s), T(sd * 0.36 * s + 0.07 * s, 1)]), LACQ[2]);
    }
    P.detail(poly([T(-0.5 * s, -0.7 * s), T(0.5 * s, -0.7 * s), T(0.5 * s, -0.62 * s), T(-0.5 * s, -0.62 * s)]), V[3], { stroke: V[4], slw: 0.6 });
    const kas = curve([T(-0.66 * s, -1.04 * s), T(-0.4 * s, -0.93 * s), T(0.4 * s, -0.93 * s), T(0.66 * s, -1.04 * s), T(0.6 * s, -0.87 * s), T(0.4 * s, -0.8 * s), T(-0.4 * s, -0.8 * s), T(-0.6 * s, -0.87 * s)]);
    P.detail(kas, V[2], { stroke: V[4], slw: 0.7 });
    P.band(kas, [T(-0.62 * s, -1), T(-0.4 * s, -0.95 * s), T(0.4 * s, -0.95 * s), T(0.62 * s, -1.02 * s)], 0.14 * s, LACQ[2]);
  }
}
// A little stone fox keeping watch at a bank's foot (its foot at x, y), facing `f`: sitting up on a small plinth, its
// tail curled up behind it, a red bib, eyes shut in a sly smile.
function foxling(P, x, y, f, r) {
  const S = (px, py) => [x + px * f, y + py];
  const tone = r() < 0.5 ? 0 : 1;
  const st = (y0, y1) => lin(0, y0, 0, y1, [[0, STONE[tone]], [1, STONE[2 + tone]]]);
  P.add(soft([S(-9, 3), S(-9, -3), S(9, -3), S(9, 3)], 2), st(-3, 3), true, { lw: 0.8, lc: STONE[4] });
  P.band(soft([S(-9, 3), S(-9, -3), S(9, -3), S(9, 3)], 2), [S(-8, -2), S(8, -2)], 1.2, rgba(RIM, 0.7));
  P.add(curve([S(-4, -3), S(-10, -7), S(-12, -14), S(-9, -21), S(-6, -19), S(-7, -13), S(-3, -7)]), st(-21, -3), true, { lw: 0.8, lc: STONE[4] });
  P.add(curve([S(-6, -3), S(-6, -10), S(-3, -15), S(2, -15), S(5, -9), S(6, -3)]), st(-15, -3), true, { lw: 0.8, lc: STONE[4] });
  const head = curve([S(-3, -14), S(-3.5, -19), S(-2.5, -25), S(0.5, -20.5), S(3, -20.5), S(5.5, -25), S(6, -18.5), S(10, -16), S(6, -13.5), S(0, -12.5)]);
  P.add(head, st(-25, -12), true, { lw: 0.8, lc: STONE[4] });
  P.stroke([S(1.5, -17.5), S(3, -18.4), S(4.5, -17.6)], rgba(STONE[4], 0.9), 0.8);
  P.detail(curve([S(-1, -13.5), S(6, -13.5), S(4.5, -8.5), S(1, -9)]), VERM[2], { stroke: VERM[4], slw: 0.6 });
  P.detail(curve([S(-5, -20), S(-3, -26), S(1, -21), S(-2, -18)]), rgba(MOSS[2], r() < 0.5 ? 0.8 : 0));
}
// Pampas grass (its foot at x, y), `s` its size: long arching blades going gold, and three or four soft plumes
// nodding on their stalks.
function susuki(P, x, y, s, r) {
  for (let k = 0; k < 6; k++) {
    const a = (k - 2.5) * 0.3 + (r() - 0.5) * 0.2;
    const l = (16 + r() * 10) * s;
    const pts = [];
    for (let u = 0; u <= 1.001; u += 0.2) pts.push([x + Math.sin(a) * l * u + a * 8 * u * u * s, y + 1 - Math.cos(a) * l * u + 9 * u * u * s * Math.abs(a)]);
    P.stroke(pts, k % 2 ? mixHex(MOSS[3], STRAW[3], 0.5) : MOSS[3], 1.3);
  }
  const n = 3 + Math.floor(r() * 2);
  for (let k = 0; k < n; k++) {
    const a = (k - (n - 1) / 2) * 0.22 + (r() - 0.5) * 0.1;
    const l = (30 + r() * 10) * s;
    const pts = [];
    for (let u = 0; u <= 1.001; u += 0.1) pts.push([x + Math.sin(a) * l * u + 10 * s * u * u * Math.sign(a || 1), y + 1 - Math.cos(a) * l * u + 4 * s * u * u * u]);
    P.stroke(pts.slice(0, 8), rgba(STRAW[3], 0.9), 0.9);
    const tip = pts.slice(6);
    const plume = poly(ribbonOf(tip, (u) => 5.5 * s * Math.sin(Math.min(1, u * 1.15 + 0.1) * Math.PI) + 0.6));
    P.detail(plume, lin(tip[0][0], tip[0][1], tip[tip.length - 1][0], tip[tip.length - 1][1], [[0, PAMPAS[2]], [0.5, PAMPAS[1]], [1, PAMPAS[0]]]), { stroke: rgba(PAMPAS[3], 0.8), slw: 0.6 });
    P.stroke(tip, rgba(PAMPAS[3], 0.6), 0.6, { clip: plume });
  }
}
// The summit's great wall (its east reach): big fitted stones in rough courses, larger toward the foot, each lit on
// top, moss in the joints, ferns and ivy, a soft dusk shade rising up it from the foot.
function greatWall(P, body, w, h, r) {
  P.add(body, lin(0, 0, 0, h, [[0, STONE[1]], [0.5, STONE[2]], [1, STONE[3]]]), false);
  let y = KERB;
  let row = 0;
  while (y < h) {
    const ch = Math.min(h - y, 30 + row * 2.4 + r() * 10);
    let x = -2 - (row % 2 ? 20 : 0) - r() * 20;
    while (x < w + 2) {
      const sw = 44 + r() * 46 + row * 2;
      const j = () => (r() - 0.5) * 4;
      const p = soft([[x + j(), y + j()], [x + sw + j(), y + j()], [x + sw + j(), y + ch + j()], [x + j(), y + ch + j()]], 7);
      const tone = r();
      P.detail(p, lin(0, y, 0, y + ch, [[0, tone < 0.3 ? STONE[0] : STONE[1]], [1, tone < 0.7 ? STONE[2] : STONE[3]]]), { clip: body, stroke: rgba(STONE[4], 0.75), slw: 1.1 });
      P.band(p, [[x + 4, y + 3], [x + sw - 4, y + 3]], 2.2, rgba(RIM, 0.45));
      if (r() < 0.18) P.detail(curve([[x + 4, y + 2], [x + sw * 0.5, y - 2], [x + sw - 6, y + 3], [x + sw * 0.6, y + 9], [x + 8, y + 7]]), MOSS[2], { clip: p });
      x += sw;
    }
    y += ch;
    row++;
  }
  P.detail(rectP(-30, 0, w + 60, h), lin(0, h - 420, 0, h, [[0, rgba(DINK, 0)], [1, rgba(DINK, 0.3)]]), { clip: body });
  // ivy falling from the summit's edge, ferns in the joints
  for (let x = 40 + r() * 60; x < w - 30; x += 140 + r() * 120) {
    const len = 60 + r() * 140;
    const pts = [];
    for (let k = 0; k <= len; k += 8) pts.push([x + Math.sin(k * 0.04 + x) * 6, KERB + k]);
    P.stroke(pts, rgba(MOSS[4], 0.8), 1.4, { clip: body });
    for (let i = 1; i < pts.length; i++) if (r() < 0.7) leaf(P, pts[i][0] + (i % 2 ? 2 : -2), pts[i][1], 4 + r() * 2.4, Math.PI / 2 + (i % 2 ? -1 : 1) * (0.9 + r() * 0.4), r() < 0.5 ? MOSS[2] : MOSS[3], body);
  }
  for (let k = 0; k < w / 120; k++) fern(P, 20 + r() * (w - 40), 80 + r() * (h - 140), 0.7 + r() * 0.3, r, body);
}

// The hill's foot (the ground floor, x0 .. x1 at gy, down to `bottom`): a packed-earth path with gravel along its
// lit lip, the hill's rosy soil under it in soft layers, stones and roots bedded in it. No outline: the strips meet.
export function earthPiece(x0, x1, bottom, gy) {
  return piece(`sp:earth:${x0}:${x1}:${bottom}`, [x0 - 6, gy - 8, x1 + 6, bottom + 2], (P) => {
    const r = rng(x0 + 29);
    const land = rectP(x0 - 5, gy, x1 - x0 + 10, bottom - gy);
    P.add(land, lin(0, gy, 0, bottom, [[0, EARTH[1]], [0.25, EARTH[2]], [1, EARTH[3]]]), false);
    P.band(land, [[x0 - 5, gy + 3], [x1 + 5, gy + 3]], 6, rgba(EARTH[0], 0.85));
    P.stroke([[x0 - 5, gy + 0.5], [x1 + 5, gy + 0.5]], rgba(EARTH[4], 0.5), 1.2);
    for (let i = 0; i < 3; i++) P.band(land, [[x0 - 5, gy + 34 + i * 30], [lerp(x0, x1, 0.5), gy + 30 + i * 30 + (i % 2 ? 4 : -3)], [x1 + 5, gy + 34 + i * 30]], 6 - i, rgba(i % 2 ? EARTH[4] : EARTH[0], 0.14));
    // gravel along the path's lip: small rounded stones in loose clusters (never a row)
    for (let x = x0 + r() * 40; x < x1 - 10; x += 50 + r() * 90) {
      const n = 2 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) {
        const px = x + k * (6 + r() * 5);
        const py = gy + 8 + r() * 10;
        const s = 2.4 + r() * 2.6;
        const p = soft([[px - s * 1.3, py + s * 0.6], [px - s * 0.8, py - s * 0.7], [px + s * 0.7, py - s * 0.8], [px + s * 1.4, py + s * 0.4]], s * 0.8);
        P.detail(p, [STONE[1], STONE[2], STONE[0]][k % 3], { stroke: rgba(STONE[4], 0.45), slw: 0.7 });
      }
    }
    // a few bigger stones and roots deeper down
    for (let x = x0 + r() * 120; x < x1 - 30; x += 160 + r() * 200) {
      const y = gy + 36 + r() * 40;
      const sw = 18 + r() * 16;
      P.detail(soft([[x, y + 9], [x + 3, y], [x + sw, y - 1], [x + sw + 2, y + 9]], 4), rgba(STONE[2], 0.6), { clip: land });
    }
    for (let x = x0 + 60 + r() * 100; x < x1 - 40; x += 260 + r() * 200) {
      const pts = [[x, gy + 14]];
      for (let k = 1; k < 6; k++) pts.push([x + k * 14, gy + 14 + k * 6 + Math.sin(k + x) * 4]);
      P.band(land, pts, (u) => 2.6 * (1 - u) + 0.5, rgba(WOOD[4], 0.35));
    }
  }, { out: INK, lw: 1 });
}

// ---------- the climbs ----------
// A steep shrine stair (from its top at 0,0 down `len`, running on past its floor), seen from its foot as it climbs
// into the hill: solid stone steps stacked one above the next (each a lit tread over its shaded riser, the nearer
// ones a little taller), a little narrower toward the top, stone cheeks either side holding back the bank, moss in
// their joints, fallen maple leaves on a few treads, a squat stone post either side at the top and at the foot.
export const STAIR = { half: 24 };
export function stairPiece(len) {
  const end = len + 10;
  return piece(`sp:stair:${len}`, [-40, -30, 40, end + 4], (P) => {
    const r = rng(len + 7);
    const hw = (y) => STAIR.half * (0.86 + 0.14 * Math.min(1, Math.max(0, y / len)));
    const flight = poly([[-hw(0), -2], [hw(0), -2], [hw(end), end], [-hw(end), end]]);
    P.add(flight, lin(0, 0, 0, end, [[0, STONE[3]], [1, STONE[2]]]), true, { lw: 1, lc: STONE[4] });
    // the steps, from the top down: each riser in shade, its tread lit along the nose
    let y = 0;
    let i = 0;
    while (y < end) {
      const u = y / len;
      const sh = 7 + 3 * u;
      const a = hw(y);
      const b = hw(y + sh);
      const tread = poly([[-a, y], [a, y], [a + 0.3, y + sh * 0.34], [-a - 0.3, y + sh * 0.34]]);
      const riser = poly([[-a - 0.3, y + sh * 0.34], [a + 0.3, y + sh * 0.34], [b, y + sh], [-b, y + sh]]);
      P.detail(riser, lin(-a, 0, a, 0, [[0, STONE[2]], [0.6, STONE[3]], [1, mixHex(STONE[3], DINK, 0.3)]]), { clip: flight });
      P.detail(tread, lin(0, y, 0, y + sh * 0.34, [[0, STONE[0]], [1, STONE[1]]]), { clip: flight });
      P.band(flight, [[-a + 1, y + 0.6], [a - 1, y + 0.6]], 1, rgba(RIM, 0.8));
      P.band(flight, [[-a, y + sh - 0.6], [a, y + sh - 0.6]], 1.2, rgba(DINK, 0.3));
      // worn hollow in the middle of the old treads, a joint or two in the riser
      P.band(flight, [[-a * 0.35, y + sh * 0.2], [a * 0.35, y + sh * 0.22]], 1.2, rgba(STONE[2], 0.55));
      if (i % 2) P.band(flight, [[(r() - 0.5) * a, y + sh * 0.4], [(r() - 0.5) * a * 0.2 + (r() - 0.5) * a, y + sh]], 0.9, rgba(STONE[4], 0.45));
      if (r() < 0.22) mapleLeaf(P, (r() - 0.5) * a * 1.4, y + sh * 0.2, 2.6 + r(), r() * TAU, r() < 0.5 ? MAPLE[2] : MAPLE[3], flight);
      y += sh;
      i++;
    }
    // the stone cheeks either side, their stones stacked, the west lit, the east in shade, moss in the joints
    for (const s of [-1, 1]) {
      let cy = -2;
      while (cy < end) {
        const ch = 12 + r() * 8;
        const x0 = s * hw(cy);
        const p = soft([[x0, cy], [x0 + s * 7, cy + 0.5], [x0 + s * 7.5, cy + ch], [x0, cy + ch]], 2.5);
        P.add(p, lin(x0, 0, x0 + s * 7, 0, s < 0 ? [[0, STONE[1]], [1, STONE[0]]] : [[0, STONE[2]], [1, STONE[3]]]), true, { lw: 0.8, lc: STONE[4] });
        if (r() < 0.35) P.detail(curve([[x0, cy + 1], [x0 + s * 4, cy - 1], [x0 + s * 7, cy + 1.5], [x0 + s * 3, cy + 4]]), MOSS[2], { clip: p });
        cy += ch;
      }
    }
    // squat stone posts at the top and the foot, each with a little moss cap
    for (const [py, ph] of [[2, 20], [len + 2, 16]]) {
      for (const s of [-1, 1]) {
        const x = s * (hw(py) + 9);
        const p = soft([[x - 5.5, py], [x - 4.5, py - ph], [x + 4.5, py - ph], [x + 5.5, py]], 2.5);
        P.add(p, lin(x - 5, 0, x + 5, 0, [[0, STONE[0]], [0.5, STONE[1]], [1, STONE[3]]]), true, { lw: 0.9, lc: STONE[4] });
        P.add(soft([[x - 6.5, py - ph + 1], [x - 5.5, py - ph - 4], [x + 5.5, py - ph - 4], [x + 6.5, py - ph + 1]], 2), lin(0, py - ph - 4, 0, py - ph + 1, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 0.8, lc: STONE[4] });
        P.detail(curve([[x - 5, py - ph - 3], [x, py - ph - 6], [x + 4, py - ph - 3], [x - 1, py - ph - 1]]), MOSS[2]);
      }
    }
  }, { out: STONE[4], lw: 1 });
}

// ---------- the gate tunnels ----------
// One gate of a tunnel, seen side-on and a little from the front (its near post's foot at 0,0 on the path's front
// edge, its far post up and to the east at the path's back): two vermilion posts with black-lacquered feet, the tie
// beam and the great top beam slanting between them, its ends swept up. `seed` gives each its own age and tone.
export function tunnelGatePiece(seed) {
  const H = TUNNEL.h;
  const k = seed % 6;
  return piece(`sp:tgate:${k}`, [-16, -H - 12, 30, 8], (P) => {
    // some new and bright, some old and sun-faded
    const fade = k === 2 || k === 5 ? 0.3 : k === 4 ? 0.15 : 0;
    const V = VERM.map((c) => mixHex(c, '#f8d0c0', fade));
    // seen from a little in front: the far post up and east at the path's back, its beams slanting to it
    const FX = 11;
    const FY = -6;
    const slant = (x, y) => [x, y + (x / FX) * FY];
    // the far post, in its own shade, its black foot
    const far = poly([[FX - 2.2, 3 + FY], [FX - 1.9, -H + FY + 8], [FX + 1.9, -H + FY + 8], [FX + 2.2, 3 + FY]]);
    P.add(far, lin(FX - 2, 0, FX + 2, 0, [[0, V[3]], [1, V[4]]]), true, { lw: 0.7, lc: V[4] });
    P.detail(rectP(FX - 3, FY - 10, 6, 14), LACQ[2], { clip: far });
    // the tie beam through both posts, its ends poking out past them
    const ny = -H + 21;
    const nuki = poly([slant(-6, ny), slant(FX + 6, ny), slant(FX + 6, ny + 4), slant(-6, ny + 4)]);
    P.add(nuki, vgrad(ny, ny + 4, V, 2, 3), true, { lw: 0.7, lc: V[4] });
    // the near post: lit on its west face, its black foot, the dark ring under its top
    const near = poly([[-2.9, 4], [-2.4, -H + 9], [2.4, -H + 9], [2.9, 4]]);
    P.add(near, sideLit(-2.9, 2.9, V), true, { lw: 0.8, lc: V[4] });
    P.band(near, [[-1.4, -H + 10], [-1.6, 2]], 1.1, rgba(V[0], 0.6));
    P.detail(rectP(-4, -12, 8, 18), lin(0, -12, 0, 6, [[0, LACQ[1]], [1, LACQ[2]]]), { clip: near });
    P.band(near, [[-4, -12], [4, -12]], 0.9, rgba(LACQ[0], 0.8));
    P.band(near, [[-4, -H + 12], [4, -H + 12]], 1.6, rgba(LACQ[2], 0.55));
    // the great top beam: black-capped, its ends swept up into horns, the vermilion beam under it
    const kt = -H;
    const kas = curve([[-10, kt - 4.5], [-6, kt], ...[0.25, 0.5, 0.75].map((u) => slant(FX * u, kt + 1)), [FX + 5, kt + FY], [FX + 10, kt + FY - 5], [FX + 9, kt + FY + 2.5], [FX + 5, kt + FY + 8], ...[0.75, 0.5, 0.25].map((u) => slant(FX * u, kt + 9)), [-6, kt + 8.5], [-9.5, kt + 2]]);
    P.add(kas, lin(0, kt - 6, 0, kt + 9, [[0, LACQ[1]], [0.38, LACQ[2]], [0.46, V[2]], [1, V[3]]]), true, { lw: 0.8, lc: V[4] });
    P.band(kas, [[-9, kt - 3.6], [-5, kt + 0.5], slant(FX * 0.5, kt + 1.2), [FX + 5, kt + FY + 0.5], [FX + 9, kt + FY - 4]], 1.2, rgba(LACQ[0], 0.7));
    P.band(kas, [[-5, kt + 4.6], slant(FX + 4, kt + 4.6)], 1, rgba(RIM, 0.5));
  }, { out: VERM[4], lw: 0.8 });
}
// The tunnel's inside (x 0 .. len on its row, y 0 its path line): a soft shade behind the gates, deeper in its middle,
// and the path inside a shade darker, so it reads as a passage you walk into.
export function tunnelShadePiece(len) {
  const H = TUNNEL.h;
  return piece(`sp:tshade:${len}`, [-30, -H - 20, len + 40, 4], (P) => {
    const p = soft([[-4, 2], [-2, -H + 6], [len + 14, -H - 2], [len + 16, 2]], 14);
    P.detail(p, lin(0, 0, len, 0, [[0, rgba(DINK, 0.1)], [0.15, rgba(DINK, 0.26)], [0.85, rgba(DINK, 0.26)], [1, rgba(DINK, 0.1)]]), { blur: 6 });
    P.detail(p, lin(0, -H, 0, 0, [[0, rgba(VERM[3], 0.12)], [1, rgba(VERM[3], 0)]]), { blur: 6 });
  }, { out: INK, lw: 1 });
}

// ---------- the great gate ----------
// The great gate at the hill's foot (its foot at 0,0; planted): two great vermilion posts on stone bases with black-
// lacquered feet, the tie beam through them with wedges, the plaque on its strut carrying a gold fox mask, the top
// beam swept up at its ends under a black-lacquered cap. (Its lanterns, its sacred rope and paper zigzags are drawn
// each frame; the Nekomata in the pilgrim's hat on its top beam is a live puppet.)
export function greatGatePiece() {
  const { post, h } = GREAT;
  return piece('sp:greatgate', [-120, -h - 24, 120, 8], (P) => {
    for (const s of [-1, 1]) {
      const x = s * post;
      const p = poly([[x - 8, 6], [x - 6.5, -h + 26], [x + 6.5, -h + 26], [x + 8, 6]]);
      P.add(p, sideLit(x - 8, x + 8, VERM), true, { lw: 1.2, lc: VERM[4] });
      P.band(p, [[x - 4.5, -h + 28], [x - 5.5, 4]], 2.4, rgba(VERM[0], 0.5));
      P.band(p, [[x + 5, -h + 28], [x + 6, 4]], 2.4, rgba(VERM[4], 0.3));
      P.detail(rectP(x - 9, -26, 18, 32), lin(0, -26, 0, 6, [[0, LACQ[1]], [1, LACQ[2]]]), { clip: p });
      P.band(p, [[x - 9, -26], [x + 9, -26]], 1.4, rgba(LACQ[0], 0.8));
      const base = soft([[x - 14, 8], [x - 13, -8], [x + 13, -8], [x + 14, 8]], 4);
      P.add(base, lin(x - 14, 0, x + 14, 0, [[0, STONE[0]], [0.5, STONE[1]], [1, STONE[3]]]), true, { lw: 1, lc: STONE[4] });
      P.band(base, [[x - 11, -6], [x + 11, -6]], 2, rgba(RIM, 0.7));
      P.detail(curve([[x - 13, -7], [x - 4, -10], [x + 4, -7], [x - 3, -3], [x - 12, -3]]), MOSS[2], { clip: base });
    }
    // the tie beam through the posts, a wedge where it passes each
    const ny = -h + 44;
    const nuki = box(-post - 26, ny, (post + 26) * 2, 12, 3);
    P.add(nuki, vgrad(ny, ny + 12, VERM, 1, 3), true, { lw: 1.1, lc: VERM[4] });
    P.band(nuki, [[-post - 24, ny + 2], [post + 24, ny + 2]], 1.6, rgba(RIM, 0.6));
    for (const s of [-1, 1]) P.add(box(s * post + s * 9 - 3, ny - 2, 6, 16, 1.5), WOOD[2], true, { lw: 0.8, lc: WOOD[4] });
    // the plaque's strut, the plaque: black lacquer, a gold rim, a gold fox mask
    P.add(box(-5, -h + 16, 10, 30, 2), sideLit(-5, 5, VERM), true, { lw: 0.9, lc: VERM[4] });
    const pl = soft([[-17, -h + 18], [17, -h + 18], [17, -h + 48], [-17, -h + 48]], 3);
    P.add(pl, lin(0, -h + 18, 0, -h + 48, [[0, LACQ[1]], [1, LACQ[2]]]), true, { lw: 1, lc: '#c89450' });
    P.band(pl, [[-14, -h + 21], [14, -h + 21], [14, -h + 45], [-14, -h + 45], [-14, -h + 21]], 1.2, rgba('#f4d088', 0.8));
    foxMask(P, 0, -h + 34, 0.9, '#f4d088', '#c89450');
    // the top beam: its black cap swept up at both ends, the vermilion beam under it
    const top = curve([[-post - 50, -h - 14], [-post - 30, -h - 2], [post + 30, -h - 2], [post + 50, -h - 14], [post + 48, -h - 4], [post + 30, -h + 8], [-post - 30, -h + 8], [-post - 48, -h - 4]]);
    P.add(top, lin(0, -h - 14, 0, -h + 8, [[0, LACQ[0]], [0.3, LACQ[1]], [0.42, VERM[2]], [1, VERM[3]]]), true, { lw: 1.2, lc: VERM[4] });
    P.band(top, [[-post - 46, -h - 11], [-post - 28, -h - 1], [post + 28, -h - 1], [post + 46, -h - 11]], 2, rgba(RIM, 0.55));
    const sub = box(-post - 34, -h + 9, (post + 34) * 2, 10, 2);
    P.add(sub, vgrad(-h + 9, -h + 19, VERM, 2, 3), true, { lw: 1, lc: VERM[4] });
  }, { out: VERM[4], lw: 1.2 });
}
// A fox mask (the Inari fox's face: pointed ears, a long muzzle, sly eyes), centred at (x, y), `s` its size; `c` its
// fill, `d` its lines.
function foxMask(P, x, y, s, c, d) {
  const S = (px, py) => [x + px * s, y + py * s];
  const face = curve([S(-11, -9), S(-9, -16), S(-4, -8), S(4, -8), S(9, -16), S(11, -9), S(8, 2), S(0, 10), S(-8, 2)]);
  P.detail(face, c, { stroke: d, slw: 0.9 });
  for (const sd of [-1, 1]) P.stroke([S(sd * 2.5, -2), S(sd * 6.5, -4)], d, 1.3);
  P.stroke([S(-1.5, 7), S(0, 8.5), S(1.5, 7)], d, 1);
}
// The gate's paper lantern (its cord's top at 0,0): a round white lantern with red bands and a fox mark.
export function gateLanternPiece() {
  return piece('sp:gatelantern', [-12, -2, 12, 38], (P) => {
    P.stroke([[0, 0], [0, 7]], '#7a5a6a', 1.1);
    P.add(box(-6, 6, 12, 3, 1), LACQ[2], true, { lw: 0.6, lc: DINK });
    const body = curve([[-10, 11], [-12, 22], [-10, 31], [0, 33], [10, 31], [12, 22], [10, 11], [0, 9]]);
    P.add(body, rad(-2, 20, 16, [[0, '#fffdf4'], [0.7, '#ffeadc'], [1, '#f6bcae']]), true, { lw: 0.8, lc: VERM[4] });
    for (const y of [16, 22, 28]) P.band(body, [[-12, y], [12, y]], 0.8, rgba(VERM[3], 0.35));
    P.band(body, [[-12, 12], [12, 12]], 2.6, VERM[2]);
    P.band(body, [[-12, 31], [12, 31]], 2.6, VERM[2]);
    foxMask(P, 0, 22, 0.42, rgba(VERM[2], 0.85), rgba(VERM[3], 0.9));
    P.add(box(-6, 32, 12, 3, 1), LACQ[2], true, { lw: 0.6, lc: DINK });
  }, { out: VERM[4], lw: 0.8 });
}
// A paper zigzag (shide) hanging from a sacred rope (its top at 0,0), `n` folds.
export function shidePiece(n = 4) {
  return piece(`sp:shide:${n}`, [-8, -2, 8, n * 7 + 6], (P) => {
    const pts = [[-1.5, 0], [1.5, 0]];
    for (let i = 0; i < n; i++) {
      const y = 3 + i * 7;
      const s = i % 2 ? -1 : 1;
      pts.push([1.5 + s * 3, y], [1.5 + s * 3, y + 6]);
    }
    const left = pts.map(([x, y]) => [x - 3.2, y]);
    const path = poly([...pts.filter((_, i) => i % 2 === 0 || i === 1).map(([x, y]) => [x + 1.6, y]), ...left.filter((_, i) => i % 2 === 0).reverse()]);
    P.add(path, lin(-4, 0, 4, 0, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 0.7, lc: PAPER[3] });
  }, { out: PAPER[3], lw: 0.7 });
}
// A sacred rope (shimenawa) from (0,0) to (w, 0), sagging `sag`: twisted straw, thicker in its middle.
export function ropePiece(w, sag) {
  return piece(`sp:rope:${w}:${sag}`, [-6, -8, w + 6, sag + 10], (P) => {
    const pts = [];
    for (let u = 0; u <= 1.0001; u += 0.05) pts.push([u * w, Math.sin(u * Math.PI) * sag]);
    const thick = (u) => 3 + Math.sin(u * Math.PI) * 3.4;
    const rope = poly(ribbonOf(pts, thick));
    P.add(rope, lin(0, -4, 0, sag + 6, [[0, STRAW[0]], [0.5, STRAW[1]], [1, STRAW[3]]]), true, { lw: 0.9, lc: STRAW[4] });
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i];
      const t = thick(i / (pts.length - 1));
      P.stroke([[x - 2, y - t], [x + 2.4, y + t]], rgba(STRAW[4], 0.45), 1, { clip: rope });
    }
  }, { out: STRAW[4], lw: 0.9 });
}
function ribbonOf(pts, w) {
  const L = [];
  const R = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    const [ax, ay] = pts[Math.max(0, i - 1)];
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)];
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / d;
    const ny = (bx - ax) / d;
    const t = w(i / (pts.length - 1)) / 2;
    L.push([x + nx * t, y + ny * t]);
    R.push([x - nx * t, y - ny * t]);
  }
  return [...L, ...R.reverse()];
}

// ---------- the pilgrim's camps ----------
// A little wooden stake with his day chalked on it (its foot at 0,0; planted).
function dayStake(P, x, text) {
  P.add(box(x - 2, -30, 4, 36, 1.5), sideLit(x - 2, x + 2, WOOD), true, { lw: 0.8, lc: WOOD[4] });
  const b = soft([[x - 17, -44], [x + 17, -45], [x + 16, -29], [x - 16, -28]], 3);
  P.add(b, lin(0, -45, 0, -28, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 0.9, lc: WOOD[4] });
  letterWords(P, x, -36.5, text, 'spTag');
}
// Day 1 (its middle at 0,0 on his row; planted): a neatly rolled bedroll tied with two straps, its pillow on top, his
// shoes side by side, his teacup on a saucer (its steam drawn each frame), the stake.
export const CAMP1 = { cup: [30, -9] };
export function camp1Piece() {
  return piece(`sp:camp1:${F()}`, [-74, -50, 74, 8], (P) => {
    const roll = curve([[-52, 6], [-56, -6], [-50, -19], [6, -20], [14, -8], [8, 6]]);
    P.add(roll, lin(0, -20, 0, 6, [[0, '#cfe0f4'], [0.5, '#9ab8de'], [1, '#6e8cbc']]), true, { lw: 1, lc: '#5a6a9a' });
    for (const x of [-38, -22, -6]) P.band(roll, [[x, -20], [x, 6]], 3, rgba('#fffaf0', 0.65));
    // its spiral end
    const end = curve([[0, -18], [12, -16], [14, -6], [10, 4], [1, 5], [-3, -6]]);
    P.add(end, lin(0, -18, 0, 5, [[0, '#e8f0fc'], [1, '#b0c4e4']]), true, { lw: 1, lc: '#5a6a9a' });
    P.stroke([[6, -12], [9, -8], [7, -3], [3, -6], [5, -9]], rgba('#5a6a9a', 0.7), 1);
    for (const x of [-42, -12]) P.add(box(x - 2.5, -21, 5, 28, 2), '#a8744e', true, { lw: 0.8, lc: WOOD[4] });
    const pillow = soft([[-46, -20], [-44, -30], [-14, -31], [-12, -20]], 7);
    P.add(pillow, lin(0, -31, 0, -20, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 0.9, lc: PAPER[3] });
    P.stroke([[-29, -30], [-29, -21]], rgba(PAPER[3], 0.6), 0.9);
    // his shoes, side by side, toes out
    for (const [x, c] of [[-64, '#8a6a58'], [-60, '#a07a64']]) P.add(soft([[x - 6, 6], [x - 7, -4], [x + 3, -5], [x + 9, 0], [x + 9, 6]], 3), c, true, { lw: 0.8, lc: WOOD[4] });
    // the teacup on its saucer
    P.add(soft([[18, 6], [20, 2], [42, 2], [44, 6]], 2), PAPER[1], true, { lw: 0.8, lc: PAPER[3] });
    const cup = curve([[23, 3], [22, -8], [38, -8], [37, 3]]);
    P.add(cup, lin(22, 0, 38, 0, [[0, '#ffffff'], [1, '#e4d4e4']]), true, { lw: 0.8, lc: PAPER[3] });
    P.band(cup, [[22, -4], [38, -4]], 2, rgba(VERM[2], 0.8));
    P.stroke([[38, -6], [42, -5], [42, -1], [37, 0]], PAPER[3], 1.1);
    dayStake(P, 60, 'DAY 1');
  }, { out: INK, lw: 1 });
}
// Day 3 (its middle at 0,0; planted): a ring of stones with logs in it (the fire itself drawn each frame), a tripod of
// sticks with a pot hung over it, a log stool, a stack of firewood, two bamboo poles with a line between them (his
// socks and a towel hang on it, each frame), the stake.
export const CAMP3 = { fire: 40, poles: [-78, 2], line: -84 };
export function camp3Piece() {
  return piece(`sp:camp3:${F()}`, [-92, -100, 92, 8], (P) => {
    const fx = CAMP3.fire;
    // the poles and the line
    for (const x of CAMP3.poles) {
      const p = box(x - 2.5, CAMP3.line - 6, 5, -CAMP3.line + 12, 2.5);
      P.add(p, sideLit(x - 2.5, x + 2.5, ['#f4f8d8', '#d8e4a4', '#a8c078', '#7a9458', '#5a7048']), true, { lw: 0.8, lc: '#5a7048' });
      for (let y = CAMP3.line + 10; y < 0; y += 22) P.band(p, [[x - 3, y], [x + 3, y]], 1.2, rgba('#5a7048', 0.6));
    }
    const [a, b] = CAMP3.poles;
    const line = [];
    for (let u = 0; u <= 1.0001; u += 0.1) line.push([lerp(a, b, u), CAMP3.line + Math.sin(u * Math.PI) * 7]);
    P.stroke(line, '#8a7a7a', 1.1);
    // the tripod and the pot
    for (const dx of [-16, 16, 4]) P.stroke([[fx + dx, 6], [fx + dx * 0.15, -50]], dx === 4 ? WOOD[4] : WOOD[3], 2.4);
    P.stroke([[fx, -48], [fx, -34]], '#6a6070', 1);
    const pot = curve([[fx - 11, -32], [fx + 11, -32], [fx + 12, -22], [fx + 7, -15], [fx - 7, -15], [fx - 12, -22]]);
    P.add(pot, lin(fx - 12, 0, fx + 12, 0, [[0, '#9a90a8'], [0.4, '#6e6484'], [1, '#4c4462']]), true, { lw: 1, lc: DINK });
    P.band(pot, [[fx - 10, -30], [fx + 10, -30]], 2, rgba('#d8d0e8', 0.7));
    P.stroke([[fx - 11, -32], [fx, -38], [fx + 11, -32]], '#6a6070', 1);
    // the fire ring: stones round the logs (its front low, so the flames show over it)
    for (const [dx, w] of [[-20, 12], [-8, 13], [5, 12], [17, 11]]) {
      const p = soft([[fx + dx - w / 2, 6], [fx + dx - w / 2 + 1, -4], [fx + dx + w / 2 - 1, -5], [fx + dx + w / 2, 6]], 4);
      P.add(p, lin(0, -5, 0, 6, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 0.9, lc: STONE[4] });
      P.band(p, [[fx + dx - w / 2 + 2, -3], [fx + dx + w / 2 - 2, -3.5]], 1.4, rgba(RIM, 0.6));
    }
    for (const [x0, x1, y] of [[-16, 14, -6], [-10, 18, -9]]) P.add(box(fx + x0, y - 3, x1 - x0, 6, 3), lin(0, y - 3, 0, y + 3, [[0, WOOD[2]], [1, WOOD[4]]]), true, { lw: 0.8, lc: WOOD[4] });
    // the log stool and the woodpile
    const stool = box(-40, -16, 22, 22, 4);
    P.add(stool, sideLit(-40, -18, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    P.add(curve([[-40, -16], [-29, -20], [-18, -16], [-29, -12]]), lin(0, -20, 0, -12, [[0, WOOD[0]], [1, WOOD[1]]]), true, { lw: 0.8, lc: WOOD[4] });
    for (const [x, y] of [[-70, -6], [-58, -6], [-64, -16]]) {
      P.add(curve([[x - 6, y], [x, y - 6], [x + 6, y], [x, y + 6]]), lin(x - 6, 0, x + 6, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.8, lc: WOOD[4] });
      P.stroke([[x - 2, y - 1], [x + 1, y - 2.5], [x + 2.5, y + 0.5], [x - 0.5, y + 2]], rgba(WOOD[4], 0.6), 0.8);
    }
    dayStake(P, 76, 'DAY 3');
  }, { out: INK, lw: 1 });
}
// A sock (its peg at 0,0 on the line): striped, its toe kicked out; `c` its colour.
export function sockPiece(c, k) {
  return piece(`sp:sock:${c}:${k}`, [-8, -4, 16, 30], (P) => {
    const s = curve([[-4, 0], [4, 0], [4, 16], [11, 20], [12, 26], [4, 26], [-4, 18]]);
    P.add(s, lin(-4, 0, 12, 0, [[0, mixHex(c, '#ffffff', 0.4)], [1, c]]), true, { lw: 0.8, lc: mixHex(c, DINK, 0.5) });
    for (const y of [4, 9]) P.band(s, [[-5, y], [5, y]], 2, rgba('#fffaf0', 0.75));
    if (k) P.detail(curve([[6, 22], [9, 21], [10, 24], [7, 25]]), rgba(mixHex(c, DINK, 0.4), 0.9));
    P.add(box(-1.5, -3, 3, 6, 1), WOOD[1], true, { lw: 0.6, lc: WOOD[4] });
  }, { out: DINK, lw: 0.8 });
}
// His towel on the line (its pegs' middle at 0,0).
export function towelPiece() {
  return piece('sp:towel', [-14, -4, 14, 32], (P) => {
    const t = soft([[-11, 0], [11, 0], [12, 28], [-10, 27]], 2);
    P.add(t, lin(-11, 0, 11, 0, [[0, '#fff4f0'], [1, '#f4c8c8']]), true, { lw: 0.8, lc: '#c08890' });
    for (const y of [20, 23]) P.band(t, [[-12, y], [13, y]], 1.4, rgba(VERM[2], 0.7));
    for (const x of [-7, 7]) P.add(box(x - 1.5, -3, 3, 6, 1), WOOD[1], true, { lw: 0.6, lc: WOOD[4] });
  }, { out: '#c08890', lw: 0.8 });
}
// Day 7 (its middle at 0,0; planted): a little thatched hut (its round window glowing at dusk, drawn each frame; its
// door with a doormat; a stovepipe whose smoke curls each frame), his pumpkin patch west of it, a scarecrow east of
// it (its sleeves flap each frame), the stake.
export const HUT = { x: 20, w: 120, wall: 64, roof: 120, window: [-30, -50], pipe: [62, -104], scare: 104, door: 46 };
export function hutPiece() {
  const { x, w, wall, roof } = HUT;
  return piece(`sp:hut:${F()}`, [-140, -roof - 30, 140, 8], (P) => {
    const r = rng(77);
    const x0 = x - w / 2;
    const x1 = x + w / 2;
    // the stovepipe behind the roof
    const [px] = HUT.pipe;
    P.add(box(px - 5, -roof - 6, 10, 60, 2), lin(px - 5, 0, px + 5, 0, [[0, '#a8a0b8'], [1, '#6e6484']]), true, { lw: 0.9, lc: DINK });
    P.add(box(px - 7, -roof - 10, 14, 6, 2), '#8a8098', true, { lw: 0.9, lc: DINK });
    // the walls: plaster over a wooden frame, a stone footing
    const walls = rectP(x0 + 6, -wall, w - 12, wall + 6);
    P.add(walls, lin(x0, 0, x1, 0, [[0, '#fff6ec'], [0.6, '#f0dcd0'], [1, '#d8bcb8']]), true, { lw: 1, lc: WOOD[4] });
    for (const fx of [x0 + 6, x - 4, x1 - 6]) P.add(box(fx - 3, -wall, 6, wall + 6, 1), sideLit(fx - 3, fx + 3, WOOD), true, { lw: 0.8, lc: WOOD[4] });
    P.add(box(x0 + 4, -wall - 4, w - 8, 7, 2), vgrad(-wall - 4, -wall + 3, WOOD), true, { lw: 0.8, lc: WOOD[4] });
    P.detail(rectP(x0 + 6, -14, w - 12, 20), lin(0, -14, 0, 6, [[0, STONE[1]], [1, STONE[3]]]), { clip: walls });
    for (let sx = x0 + 10; sx < x1 - 10; sx += 18 + r() * 8) P.band(walls, [[sx, -14], [sx + 1, 6]], 1, rgba(STONE[4], 0.5));
    // the round window (glass drawn dark here; its glow comes at dusk)
    const [wx, wy] = HUT.window;
    P.add(ell(wx, wy, 13, 13), '#7a6a8a', true, { lw: 1.4, lc: WOOD[4] });
    P.stroke([[wx - 13, wy], [wx + 13, wy]], WOOD[3], 1.6);
    P.stroke([[wx, wy - 13], [wx, wy + 13]], WOOD[3], 1.6);
    // the door, a little lamp-less porch beam, the doormat
    const dx = HUT.door;
    const door = soft([[dx - 13, 6], [dx - 13, -46], [dx + 13, -46], [dx + 13, 6]], 3);
    P.add(door, sideLit(dx - 13, dx + 13, WOOD, 2, 4), true, { lw: 1, lc: WOOD[4] });
    for (const y of [-34, -18]) P.band(door, [[dx - 12, y], [dx + 12, y]], 1.2, rgba(WOOD[4], 0.5));
    P.add(ell(dx + 8, -20, 2, 2), '#f4d088', true, { lw: 0.6, lc: WOOD[4] });
    const mat = soft([[dx - 18, 7], [dx - 16, 1], [dx + 16, 1], [dx + 18, 7]], 2);
    P.add(mat, lin(0, 1, 0, 7, [[0, '#f8c070'], [1, '#c88a48']]), true, { lw: 0.8, lc: WOOD[4] });
    // the thatch: a deep rounded roof, its eaves trimmed straight, its ridge bound
    const thatch = curve([[x0 - 14, -wall + 4], [x0 - 6, -wall - 30], [x - 30, -roof + 4], [x, -roof - 2], [x + 30, -roof + 4], [x1 + 6, -wall - 30], [x1 + 14, -wall + 4], [x, -wall - 2]]);
    P.add(thatch, lin(x0, -roof, x1, -wall, [[0, STRAW[0]], [0.4, STRAW[1]], [1, STRAW[3]]]), true, { lw: 1.1, lc: STRAW[4] });
    for (let k = 0; k < 14; k++) {
      const u = (k + 0.5) / 14;
      const bx = lerp(x0 - 10, x1 + 10, u);
      P.band(thatch, [[x + (bx - x) * 0.3, -roof + 6], [bx, -wall + 2]], 1.4, rgba(STRAW[4], 0.35));
    }
    P.band(thatch, [[x0 - 12, -wall], [x1 + 12, -wall]], 5, rgba(STRAW[4], 0.4));
    P.band(thatch, [[x - 26, -roof + 8], [x + 26, -roof + 8]], 5, rgba('#8a6a4a', 0.6));
    P.band(thatch, [[x0 - 4, -wall - 30], [x - 30, -roof + 6]], 3, rgba(RIM, 0.6));
    P.detail(curve([[x + 10, -roof + 18], [x + 36, -roof + 14], [x + 44, -roof + 26], [x + 22, -roof + 30]]), rgba(MOSS[2], 0.7), { clip: thatch });
    // the pumpkin patch: vines and leaves, three pumpkins, one big
    for (const [cx, s] of [[-118, 0.8], [-96, 1.2], [-70, 0.9]]) {
      for (const sd of [-1, 1]) leaf(P, cx + sd * 12 * s, -4, 7 * s, sd < 0 ? Math.PI + 0.5 : -0.5, MOSS[3]);
      const pk = curve([[cx - 12 * s, 5], [cx - 13 * s, -8 * s], [cx - 4 * s, -15 * s], [cx + 4 * s, -15 * s], [cx + 13 * s, -8 * s], [cx + 12 * s, 5]]);
      P.add(pk, lin(cx - 13 * s, 0, cx + 13 * s, 0, [[0, '#ffc070'], [0.5, '#f8963e'], [1, '#d06a34']]), true, { lw: 1, lc: '#a8502e' });
      for (const sx of [-5, 0, 5]) P.band(pk, [[cx + sx * s, -14 * s], [cx + sx * 1.2 * s, 4]], 1.2, rgba('#a8502e', 0.45));
      P.add(box(cx - 1.5, -19 * s, 3, 6 * s, 1), MOSS[4], true, { lw: 0.7, lc: MOSS[4] });
    }
    P.stroke([[-130, 4], [-118, -2], [-104, 2], [-90, -3], [-76, 1], [-62, -2]], MOSS[4], 1.3);
    // the scarecrow's post and its pole arms (its coat and sleeves flap each frame)
    const sx = HUT.scare;
    P.add(box(sx - 2.5, -86, 5, 92, 2), sideLit(sx - 2.5, sx + 2.5, WOOD), true, { lw: 0.8, lc: WOOD[4] });
    P.add(box(sx - 26, -68, 52, 4, 2), vgrad(-68, -64, WOOD), true, { lw: 0.8, lc: WOOD[4] });
    dayStake(P, -42, 'DAY 7');
  }, { out: INK, lw: 1 });
}
// The scarecrow's body (its post's top at 0,0): a sack head with a straw hat of his own, a patched coat; `flap` which
// of two frames its sleeves are in.
export function scarecrowPiece() {
  return piece('sp:scarecrow', [-30, -24, 30, 46], (P) => {
    const coat = curve([[-12, 10], [12, 10], [16, 40], [5, 44], [-5, 44], [-16, 40]]);
    P.add(coat, lin(-16, 0, 16, 0, [[0, '#a8c4e4'], [1, '#6e88b8']]), true, { lw: 0.9, lc: '#4e6090' });
    P.detail(box(-8, 24, 9, 9, 1), '#f4c890', { clip: coat });
    P.stroke([[-8, 24], [1, 33]], rgba('#a8844e', 0.8), 0.8, { clip: coat });
    const head = curve([[-9, 10], [-10, -2], [-4, -10], [4, -10], [10, -2], [9, 10]]);
    P.add(head, lin(0, -10, 0, 10, [[0, '#f8e8c8'], [1, '#d8bc90']]), true, { lw: 0.9, lc: STRAW[4] });
    P.stroke([[-4, 2], [-1, 3.5], [2, 2], [5, 3.5]], rgba('#7a6040', 0.8), 1);
    for (const ex of [-4, 4]) P.stroke([[ex - 1.5, -3], [ex + 1.5, -3]], rgba('#7a6040', 0.9), 1.4);
    const brim = curve([[-18, -8], [0, -12], [18, -8], [0, -4]]);
    P.add(brim, vgrad(-12, -4, STRAW), true, { lw: 0.9, lc: STRAW[4] });
    P.add(curve([[-8, -9], [-6, -18], [6, -18], [8, -9]]), vgrad(-18, -9, STRAW, 0, 2), true, { lw: 0.9, lc: STRAW[4] });
  }, { out: STRAW[4], lw: 0.9 });
}
// One of its sleeves (its shoulder at 0,0, hanging off the pole arm, `s` the side): a floppy cuff with straw poking
// out.
export function sleevePiece(s) {
  return piece(`sp:sleeve:${s}`, [-24, -6, 24, 20], (P) => {
    const sl = curve([[0, -4], [s * 18, -3], [s * 22, 6], [s * 16, 12], [0, 8]]);
    P.add(sl, lin(0, -4, 0, 12, [[0, '#a8c4e4'], [1, '#6e88b8']]), true, { lw: 0.9, lc: '#4e6090' });
    for (const k of [0, 1, 2]) P.stroke([[s * (18 + k), 4 + k * 2], [s * (24 + k * 2), 6 + k * 3]], STRAW[2], 1.2);
  }, { out: '#4e6090', lw: 0.9 });
}

// ---------- the Fox Shrine ----------
// The forgotten shrine (round its doorway at 0,0 on the summit; planted): a stone plinth with steps up its middle, a
// small hall of vermilion posts and white walls, its sliding lattice doors, a deep copper roof gone green with moss on
// it, crossed finials at its ridge ends, the offering box at the steps' foot and the bell rope down from its eaves.
// `lit`: its lanterns relit (story 4.2 done; until then cobwebs in its eaves); the bells, the charm seal, the sacred
// rope and the paper zigzags are drawn each frame.
export const HALL = { half: 100, plinth: 18, wall: 72, eave: 94, roof: 158, door: 28, bell: [0, -80] };
export function shrinePiece(lit) {
  const { half, plinth, wall, eave, roof, door } = HALL;
  const P0 = SHRINE.half;
  return piece(`sp:shrine:${lit ? 1 : 0}`, [-P0 - 30, -roof - 30, P0 + 30, 8], (P) => {
    const r = rng(41);
    // the plinth: big dressed stones, lit along their tops, moss in the joints, steps up its middle
    const pl = soft([[-P0, 6], [-P0 + 4, -plinth], [P0 - 4, -plinth], [P0, 6]], 4);
    P.add(pl, lin(0, -plinth, 0, 6, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
    for (let x = -P0 + 40 + r() * 20; x < P0 - 20; x += 56 + r() * 24) P.band(pl, [[x, -plinth + 2], [x + 1, 5]], 1.4, rgba(STONE[4], 0.5));
    P.band(pl, [[-P0 + 6, -plinth + 2], [P0 - 6, -plinth + 2]], 2.4, rgba(RIM, 0.7));
    for (let k = 0; k < 3; k++) {
      const y = -k * 7;
      const sw = 34 - k * 5;
      const st = soft([[-sw, y + 6], [-sw, y - 1], [sw, y - 1], [sw, y + 6]], 2);
      P.add(st, lin(0, y - 1, 0, y + 6, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 0.9, lc: STONE[4] });
    }
    // the hall's walls and posts
    const hy = -plinth;
    const walls = rectP(-half, hy - wall, half * 2, wall);
    P.add(walls, lin(-half, 0, half, 0, [[0, '#fffaf2'], [0.6, '#f2e2dc'], [1, '#dcc4c8']]), true, { lw: 1, lc: VERM[4] });
    P.detail(rectP(-half, hy - 18, half * 2, 18), lin(0, hy - 18, 0, hy, [[0, rgba(WOOD[2], 0.6)], [1, rgba(WOOD[3], 0.8)]]), { clip: walls });
    for (const x of [-half + 6, -door - 8, door + 8, half - 6]) {
      const p = box(x - 5, hy - wall - 2, 10, wall + 4, 1.5);
      P.add(p, sideLit(x - 5, x + 5, VERM), true, { lw: 0.9, lc: VERM[4] });
      P.band(p, [[x - 2.5, hy - wall], [x - 2.5, hy]], 1.2, rgba(VERM[0], 0.5));
    }
    P.add(box(-half - 4, hy - wall - 6, half * 2 + 8, 9, 2), vgrad(hy - wall - 6, hy - wall + 3, VERM), true, { lw: 0.9, lc: VERM[4] });
    // weathering: faded patches, a long crack in the plaster, moss at the walls' foot
    P.detail(curve([[-half + 14, hy - 60], [-half + 50, hy - 64], [-half + 44, hy - 40], [-half + 18, hy - 44]]), rgba('#e8d0cc', 0.45), { clip: walls });
    P.band(walls, [[half - 40, hy - wall + 10], [half - 34, hy - 60], [half - 38, hy - 40]], 1.2, rgba('#b89aa0', 0.6));
    // the sliding lattice doors, dark warm inside
    const dr = rectP(-door, hy - wall + 6, door * 2, wall - 6);
    P.add(dr, lin(0, hy - wall, 0, hy, [[0, '#6a4a62'], [1, '#4e3a54']]), true, { lw: 0.9, lc: WOOD[4] });
    for (let x = -door + 7.5; x < door; x += 7.5) P.band(dr, [[x, hy - wall + 6], [x, hy]], 1.6, rgba(WOOD[2], 0.85));
    for (let y = hy - wall + 14; y < hy; y += 9) P.band(dr, [[-door, y], [door, y]], 1.6, rgba(WOOD[2], 0.85));
    P.band(dr, [[0, hy - wall + 6], [0, hy]], 2.4, WOOD[3]);
    // the roof: deep eaves swept up at the corners, old copper gone green, a ridge with crossed finials
    const ry = hy - wall - 4;
    const rf = curve([[-half - 64, ry + 4], [-half - 40, ry - 8], [-half + 10, ry - 40], [-half + 34, ry - (roof - wall - plinth) + 6], [half - 34, ry - (roof - wall - plinth) + 6], [half - 10, ry - 40], [half + 40, ry - 8], [half + 64, ry + 4], [half + 40, ry + 6], [-half - 40, ry + 6]]);
    P.add(rf, lin(0, -roof, 0, ry + 6, [[0, '#9cc8b4'], [0.5, '#76a894'], [1, '#527e74']]), true, { lw: 1.2, lc: '#3e6060' });
    for (let k = 0; k < 16; k++) {
      const u = (k + 0.5) / 16;
      const bx = lerp(-half - 50, half + 50, u);
      P.band(rf, [[bx * 0.4, -roof + 8], [bx, ry + 4]], 1.3, rgba('#3e6060', 0.3));
    }
    P.band(rf, [[-half - 60, ry + 2], [half + 60, ry + 2]], 4, rgba('#c8e8d8', 0.55));
    P.band(rf, [[-half - 38, ry - 8], [-half + 30, ry - (roof - wall - plinth) + 10]], 3, rgba(RIM, 0.5));
    P.detail(curve([[-40, -roof + 20], [10, -roof + 14], [40, -roof + 30], [-10, -roof + 40]]), rgba(MOSS[2], 0.8), { clip: rf });
    P.detail(curve([[half - 4, ry - 26], [half + 30, ry - 14], [half + 20, ry - 4], [half - 10, ry - 10]]), rgba(MOSS[1], 0.7), { clip: rf });
    const ridge = box(-half + 26, -roof - 4, (half - 26) * 2, 12, 4);
    P.add(ridge, vgrad(-roof - 4, -roof + 8, ['#e0f0e8', '#a8d0bc', '#76a894', '#527e74']), true, { lw: 1, lc: '#3e6060' });
    // the ridge's end tiles: a fox's ears, one at each end, pricked up and out (it's their shrine)
    for (const s of [-1, 1]) {
      const fx = s * (half - 24);
      const ear = curve([[fx - s * 6, -roof + 2], [fx - s * 2, -roof - 12], [fx + s * 5, -roof - 21], [fx + s * 9, -roof - 10], [fx + s * 10, -roof + 2]]);
      P.add(ear, lin(fx - 6, -roof - 21, fx + 10, -roof + 2, [[0, '#c8e8d8'], [0.5, '#8cbca8'], [1, '#527e74']]), true, { lw: 1, lc: '#3e6060' });
      P.detail(curve([[fx - s * 2, -roof - 1], [fx + s * 1, -roof - 10], [fx + s * 4.5, -roof - 15], [fx + s * 6.5, -roof - 7], [fx + s * 6, -roof - 1]]), rgba(VERM[1], 0.75));
    }
    for (const x of [-34, 0, 34]) P.add(box(x - 7, -roof - 12, 14, 8, 3), lin(0, -roof - 12, 0, -roof - 4, [[0, '#a8d0bc'], [1, '#527e74']]), true, { lw: 0.9, lc: '#3e6060' });
    // the bell rope from the eaves to the offering box (its bells drawn each frame once someone hangs them)
    const [bx, by] = HALL.bell;
    const rope = [];
    for (let y = by + 8; y < -16; y += 3) rope.push([bx + Math.sin(y * 0.05) * 1.2, y]);
    P.stroke(rope, VERM[3], 4.2);
    for (let i = 0; i < rope.length; i += 3) P.stroke([[rope[i][0] - 2, rope[i][1]], [rope[i][0] + 2, rope[i][1] + 3]], rgba(PAPER[0], 0.85), 1.6);
    // the offering box: a slatted wooden chest at the steps' foot
    const ob = soft([[-26, 6], [-26, -18], [26, -18], [26, 6]], 2);
    P.add(ob, sideLit(-26, 26, WOOD), true, { lw: 1, lc: WOOD[4] });
    for (let x = -22; x < 24; x += 6) P.band(ob, [[x, -18], [x, -12]], 2, rgba(WOOD[4], 0.6));
    P.band(ob, [[-26, -11], [26, -11]], 1.4, rgba(WOOD[4], 0.5));
    P.band(ob, [[-24, -17], [24, -17]], 1.4, rgba(RIM, 0.6));
    // cobwebs in the eaves' corners until the shrine is cared for again (soft, no spider)
    if (!lit) {
      for (const s of [-1, 1]) {
        const cx = s * (half - 2);
        const cy = ry + 4;
        for (let k = 0; k < 4; k++) P.stroke([[cx, cy], [cx - s * (22 - k * 6), cy + k * 7]], rgba('#ffffff', 0.45), 0.7);
        for (let k = 1; k < 4; k++) P.stroke([[cx - s * k * 6, cy], [cx - s * k * 4.4, cy + k * 4.4], [cx, cy + k * 7]], rgba('#ffffff', 0.4), 0.6);
      }
    }
  }, { out: VERM[4], lw: 1 });
}
// The fox charm sealed across the shrine's doors (its middle at 0,0): a long paper slip with a vermilion fox mask.
export function charmPiece() {
  return piece('sp:charm', [-12, -32, 12, 32], (P) => {
    const slip = soft([[-9, -30], [9, -30], [9, 30], [-9, 30]], 1.5);
    P.add(slip, lin(-9, 0, 9, 0, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 0.8, lc: PAPER[3] });
    foxMask(P, 0, -8, 0.62, rgba(VERM[2], 0.9), VERM[3]);
    for (const y of [10, 17, 24]) P.stroke([[-5, y], [-1, y - 2], [3, y + 1], [6, y - 1]], rgba(VERM[3], 0.8), 1);
  }, { out: PAPER[3], lw: 0.8 });
}
// The Nekomata's bells on the shrine rope (their ring at 0,0): three round gold bells and a red cord bow.
export function bellsPiece() {
  return piece('sp:bells', [-16, -6, 16, 20], (P) => {
    P.add(curve([[-10, -4], [-2, 0], [-10, 4], [-8, 0]]), VERM[2], true, { lw: 0.7, lc: VERM[4] });
    P.add(curve([[10, -4], [2, 0], [10, 4], [8, 0]]), VERM[2], true, { lw: 0.7, lc: VERM[4] });
    for (const [x, y, s] of [[-7, 9, 5], [7, 9, 5], [0, 13, 6]]) {
      const b = ell(x, y, s, s);
      P.add(b, rad(x - s * 0.4, y - s * 0.4, s * 1.3, [[0, '#fff6cc'], [0.5, '#f4d088'], [1, '#c89450']]), true, { lw: 0.8, lc: '#a87842' });
      P.stroke([[x - s * 0.7, y + 0.6], [x + s * 0.7, y + 0.6]], '#a87842', 0.9);
    }
  }, { out: '#a87842', lw: 0.8 });
}
// A stone lantern (its foot at 0,0; planted): a stepped base, a post, the fire box with its windows (warm when lit,
// cold and dark with old leaves in it until then), a curved cap, a jewel on top.
export const TORO = { box: -50 };
export function toroPiece(lit) {
  return piece(`sp:toro:${lit ? 1 : 0}`, [-22, -86, 22, 8], (P) => {
    const st = (path, a = 0) => P.add(path, lin(-20, 0, 20, 0, [[0, STONE[0]], [0.45, STONE[1 + a]], [1, STONE[3]]]), true, { lw: 1, lc: STONE[4] });
    st(soft([[-17, 6], [-16, -6], [16, -6], [17, 6]], 3));
    st(soft([[-12, -5], [-10, -12], [10, -12], [12, -5]], 2));
    st(box(-5, -34, 10, 24, 2));
    st(soft([[-14, -34], [-12, -40], [12, -40], [14, -34]], 2));
    const fb = soft([[-11, -40], [-11, -60], [11, -60], [11, -40]], 2);
    st(fb);
    const win = box(-6, -56, 12, 12, 2);
    P.detail(win, lit ? rad(0, -50, 10, [[0, '#fffbe6'], [0.6, '#ffd890'], [1, '#f4a860']]) : lin(0, -56, 0, -44, [[0, '#5c4a66'], [1, '#76607e']]), { clip: fb });
    P.stroke([[0, -56], [0, -44]], STONE[3], 1.4);
    if (!lit) {
      mapleLeaf(P, -2, -46, 3, 0.4, rgba(MAPLE[3], 0.9), win);
      P.stroke([[-6, -56], [4, -48]], rgba('#ffffff', 0.4), 0.6);
      P.stroke([[-6, -50], [0, -56]], rgba('#ffffff', 0.35), 0.6);
    }
    const cap = curve([[-21, -58], [-12, -64], [0, -70], [12, -64], [21, -58], [12, -60], [-12, -60]]);
    P.add(cap, lin(0, -70, 0, -58, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1, lc: STONE[4] });
    P.band(cap, [[-18, -59], [-8, -65], [0, -69]], 1.8, rgba(RIM, 0.7));
    P.add(curve([[-5, -69], [0, -80], [5, -69]]), lin(0, -80, 0, -69, [[0, STONE[0]], [1, STONE[2]]]), true, { lw: 1, lc: STONE[4] });
    P.detail(curve([[-14, -6], [-4, -9], [6, -6], [-2, -3]]), MOSS[2]);
    P.detail(curve([[-18, -59], [-8, -63], [-2, -60], [-12, -58]]), MOSS[2]);
  }, { out: STONE[4], lw: 1 });
}
// A fox guardian (its plinth's foot at 0,0; planted), facing `face` (1 east, -1 west): a stone fox sitting tall on a
// plinth, ears up, its brush curling up its back, a key held in its mouth (its red bib drawn each frame).
export const FOX = { bib: [9, -64] };
export function foxStatuePiece(face) {
  const m = face;
  const X = (x) => x * m;
  return piece(`sp:fox:${face}`, [-34, -124, 34, 8], (P) => {
    const pl = soft([[-24, 6], [-22, -30], [22, -30], [24, 6]], 4);
    P.add(pl, lin(-24, 0, 24, 0, [[0, STONE[0]], [0.4, STONE[1]], [1, STONE[3]]]), true, { lw: 1.1, lc: STONE[4] });
    P.band(pl, [[-20, -28], [20, -28]], 2.2, rgba(RIM, 0.7));
    P.band(pl, [[-22, -10], [22, -10]], 1.2, rgba(STONE[4], 0.4));
    P.detail(curve([[-22, -2], [-10, -8], [4, -4], [-8, 2]]), MOSS[2], { clip: pl });
    const g = lin(X(-20), -110, X(20), -30, [[0, '#fcf6fa'], [0.5, '#e0d6e4'], [1, '#aea0be']]);
    // the brush curling up behind it
    const tail = curve([[X(-6), -32], [X(-22), -40], [X(-26), -66], [X(-18), -88], [X(-8), -84], [X(-14), -64], [X(-8), -46]]);
    P.add(tail, g, true, { lw: 1.1, lc: STONE[4] });
    P.detail(curve([[X(-18), -88], [X(-10), -92], [X(-6), -84], [X(-12), -80]]), STONE[0]);
    // the body sitting tall, the forelegs straight down
    const body = curve([[X(-14), -30], [X(-14), -56], [X(-6), -74], [X(8), -76], [X(14), -60], [X(14), -30]]);
    P.add(body, g, true, { lw: 1.1, lc: STONE[4] });
    for (const lx of [4, 10]) P.band(body, [[X(lx), -58], [X(lx), -32]], 1.2, rgba(STONE[4], 0.5));
    // the head: long muzzle toward where it faces, ears up
    const head = curve([[X(-4), -76], [X(-6), -92], [X(2), -100], [X(10), -98], [X(24), -88], [X(22), -84], [X(8), -78]]);
    P.add(head, g, true, { lw: 1.1, lc: STONE[4] });
    for (const [ex, et] of [[-2, -118], [8, -116]]) P.add(curve([[X(ex - 4), -97], [X(ex), et], [X(ex + 5), -98]]), g, true, { lw: 1, lc: STONE[4] });
    P.stroke([[X(10), -92], [X(15), -93]], STONE[4], 1.4);
    P.detail(curve([[X(-4), -100], [X(6), -104], [X(10), -98], [X(0), -96]]), MOSS[2], { clip: head });
    // the key in its mouth
    P.stroke([[X(16), -84], [X(30), -82]], '#c89450', 2);
    P.add(ell(X(30), -82, 3, 3), '#f4d088', true, { lw: 0.8, lc: '#a87842' });
  }, { out: STONE[4], lw: 1.1 });
}
// The guardian's red bib (its tie at 0,0): a soft rounded cloth hanging from its neck.
export function bibPiece() {
  return piece('sp:bib', [-12, -4, 12, 22], (P) => {
    const b = curve([[-10, 0], [10, 0], [9, 10], [0, 18], [-9, 10]]);
    P.add(b, lin(-10, 0, 10, 0, [[0, VERM[1]], [0.5, VERM[2]], [1, VERM[3]]]), true, { lw: 0.8, lc: VERM[4] });
    P.band(b, [[-10, 1.5], [10, 1.5]], 2.4, rgba('#fff0e0', 0.7));
  }, { out: VERM[4], lw: 0.8 });
}

// ---------- the maples ----------
// A maple's trunk (its foot at 0,0; planted), `s` its size: a gnarled grey-brown trunk forking into two limbs.
export const MAPLE_H = { crown: -112, trunk: -78 };
export function mapleTrunkPiece(s) {
  return piece(`sp:mtrunk:${s}`, [-40 * s, -120 * s, 40 * s, 8], (P) => {
    const BARK = ['#e2d0bc', '#b49880', '#866a5a', '#5e4a44'];
    const t = curve([[-9 * s, 6], [-6 * s, -40 * s], [-16 * s, -84 * s], [-10 * s, -88 * s], [-1 * s, -56 * s], [6 * s, -92 * s], [13 * s, -88 * s], [6 * s, -40 * s], [10 * s, 6]]);
    P.add(t, lin(-10 * s, 0, 10 * s, 0, [[0, BARK[0]], [0.45, BARK[1]], [1, BARK[2]]]), true, { lw: 1.1, lc: BARK[3] });
    P.band(t, [[-6 * s, 2], [-4 * s, -40 * s], [-12 * s, -82 * s]], 2, rgba(RIM, 0.6));
    P.band(t, [[2 * s, -10 * s], [3 * s, -36 * s]], 1.4, rgba(BARK[3], 0.45));
    P.detail(curve([[-9 * s, 0], [-2 * s, -10 * s], [4 * s, -2 * s], [-4 * s, 4]]), MOSS[2]);
  }, { out: '#5e4a44', lw: 1.1 });
}
// A maple's crown (its middle at 0,0), `s` its size, `seed` its own shape: a Japanese maple's layered canopy, three
// tiers of scalloped leaf spreading like a parasol (gold at the top where the sun is, deepening to red and wine
// underneath), limbs showing dark between the tiers, leaf clumps inside each tier lit along their tops, a few loose
// leaves at its edges (it sways each frame).
export function mapleCrownPiece(s, seed) {
  const R = 64 * s;
  return piece(`sp:mcrown:${s}:${seed % 4}`, [-R * 1.85, -R * 1.2, R * 1.85, R * 0.95], (P) => {
    const r = rng(seed % 4 + 11);
    const lean = (r() - 0.5) * 0.36;
    // a spray: a low dome of a few soft scallops on top, a flat, softly bumped underside
    const spray = (cx, cy, hw, h) => {
      const n = 3 + Math.floor(hw / (14 * s));
      const pts = [[cx - hw, cy + h * 0.2]];
      for (let k = 0; k < n; k++) {
        const u0 = -1 + (2 * k) / n;
        const u1 = -1 + (2 * (k + 1)) / n;
        const um = (u0 + u1) / 2;
        const top = (u) => cy - h * Math.pow(Math.max(0, 1 - u * u), 0.6);
        pts.push([cx + u0 * hw, top(u0) + h * 0.1], [cx + um * hw, top(um) - h * (0.12 + r() * 0.12)]);
      }
      pts.push([cx + hw, cy + h * 0.2], [cx + hw * 0.5, cy + h * 0.36], [cx, cy + h * 0.3], [cx - hw * 0.5, cy + h * 0.38]);
      return curve(pts);
    };
    // the canopy wider than tall, leaning a little its own way: its lowest, deepest sprays first, the sunlit top last
    const layers = [
      { y: 0.36, xs: [-1.08, -0.56, -0.02, 0.5, 1.02], w: [0.36, 0.46], h: 0.26, C: [MAPLE[2], MAPLE[3], MAPLE[4]] },
      { y: -0.06, xs: [-0.78, -0.22, 0.34, 0.86], w: [0.36, 0.46], h: 0.3, C: [MAPLE[1], MAPLE[2], MAPLE[3]] },
      { y: -0.5, xs: [-0.36, 0.26], w: [0.38, 0.46], h: 0.34, C: [MAPLE[0], MAPLE[1], MAPLE[2]] },
    ];
    // the limbs reaching out to the sprays
    const clip = rectP(-R * 2, -R * 2, R * 4, R * 4);
    for (const [x1, y1] of [[-R * 0.8, R * 0.3], [R * 0.75, R * 0.32], [-R * 0.3, -R * 0.1], [R * (0.3 + lean), -R * 0.45]]) {
      P.band(clip, [[0, R * 0.95], [x1 * 0.45, lerp(R * 0.95, y1, 0.6)], [x1, y1]], (u) => 4.5 * s * (1 - u) + 1.4, '#7a6052');
    }
    for (const [li, L] of layers.entries()) {
      for (const fx of L.xs) {
        const cx = R * (fx + lean * (1 - L.y)) + (r() - 0.5) * 6 * s;
        const cy = R * L.y + (r() - 0.5) * 6 * s + Math.abs(fx) * R * 0.08;
        const hw = R * lerp(L.w[0], L.w[1], r());
        const h = R * L.h * (0.85 + r() * 0.3);
        const p = spray(cx, cy, hw, h);
        // the shade it casts on what's under it
        P.band(clip, [[cx - hw * 0.8, cy + h * 0.42], [cx + hw * 0.8, cy + h * 0.42]], h * 0.4, rgba(MAPLE[4], 0.3), { blur: 4 });
        P.add(p, lin(cx - hw * 0.3, cy - h, cx + hw * 0.2, cy + h * 0.4, [[0, L.C[0]], [0.5, L.C[1]], [1, L.C[2]]]), true, { lw: 1, lc: rgba(MAPLE[4], li ? 0.75 : 0.9) });
        // leaf texture: two or three smaller lit scallops inside it, the sun on its top edge
        for (let k = 0; k < 2 + Math.floor(r() * 2); k++) {
          const qx = cx + (r() - 0.5) * hw * 1.1;
          const qy = cy - h * (0.1 + r() * 0.3);
          const qw = hw * (0.22 + r() * 0.14);
          const j = () => 0.8 + r() * 0.4;
          P.detail(curve([[qx - qw, qy + qw * 0.3], [qx - qw * 0.6, qy - qw * 0.35 * j()], [qx - qw * 0.15, qy - qw * 0.55 * j()], [qx + qw * 0.3, qy - qw * 0.3 * j()], [qx + qw * 0.7, qy - qw * 0.5 * j()], [qx + qw, qy + qw * 0.3], [qx, qy + qw * 0.5]]), rgba(L.C[0], 0.38), { clip: p, blur: 1 });
        }
        P.band(p, [[cx - hw * 0.9, cy - h * 0.1], [cx - hw * 0.4, cy - h * 0.85], [cx + hw * 0.2, cy - h * 0.95]], h * 0.22, rgba(MAPLE[0], 0.5), { blur: 2 });
      }
    }
    // a few loose leaves at its edges
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI * (0.05 + r() * 0.9);
      mapleLeaf(P, Math.cos(a) * R * 1.3, R * 0.2 + Math.sin(a) * R * 0.85, 4 + r() * 2, r() * TAU, r() < 0.5 ? MAPLE[2] : MAPLE[3]);
    }
  }, { out: MAPLE[4], lw: 1.1 });
}

// ---------- the chalk arrow ----------
// His chalk on the bank (its foot at 0,0 on his row): THIS WAY, its arrow running east, curling up and right round
// back to its own tail.
export function chalkPiece() {
  return piece(`sp:chalk:${F()}`, [-90, -150, 120, 0], (P) => {
    // the line: east along the bank, up and right round a big loop, and back down to point at its own tail
    const pts = [];
    for (let x = -74; x <= 26; x += 10) pts.push([x, -72 - Math.sin((x + 74) * 0.05) * 1.5]);
    const [cx, cy, rr] = [40, -104, 32];
    for (let a = 100; a >= -200; a -= 12) {
      const u = (a * Math.PI) / 180;
      pts.push([cx + Math.cos(u) * rr * (1 + (100 - a) * 0.0006), cy + Math.sin(u) * rr]);
    }
    const end = pts[pts.length - 1];
    for (let k = 1; k <= 5; k++) pts.push([lerp(end[0], -58, k / 5), lerp(end[1], -80, k / 5) - Math.sin((k / 5) * Math.PI) * 6]);
    // chalk: a soft wide stroke, a finer brighter one over it a hair off, so it reads hand-drawn
    P.stroke(pts, rgba('#fffaf4', 0.4), 4.4);
    P.stroke(pts.map(([x, y], i) => [x + Math.sin(i * 1.7) * 0.6, y + 0.4]), rgba('#fffaf4', 0.85), 2.2);
    // the arrowhead, pointing back at the tail it started from
    const [hx, hy] = pts[pts.length - 1];
    const [px, py] = pts[pts.length - 2];
    const d = Math.atan2(hy - py, hx - px);
    for (const sd of [-1, 1]) P.stroke([[hx, hy], [hx - Math.cos(d + sd * 0.6) * 11, hy - Math.sin(d + sd * 0.6) * 11]], rgba('#fffaf4', 0.85), 2.4);
    letterWords(P, -26, -58, 'THIS WAY', 'spChalk');
  }, { out: INK, lw: 1 });
}

// ---------- the doors ----------
// The path back to the Twilight Ruins (its foot at 0,0; planted): a cedar signpost pointing west, its board low (under
// the door's own name tag, which shows over the door while you stand at it), stepping stones.
export function pathDoorPiece() {
  return piece(`sp:pathdoor:${F()}`, [-50, -80, 150, 8], (P) => {
    P.add(box(76, -60, 8, 66, 3), sideLit(76, 84, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    const b = soft([[14, -70], [112, -70], [112, -48], [14, -48], [3, -59]], 3);
    P.add(b, lin(0, -70, 0, -48, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    P.band(b, [[10, -68], [110, -68]], 1.6, rgba(RIM, 0.6));
    letterWords(P, 62, -59, '← Twilight Ruins', 'spRoad');
    for (const [x, w] of [[-30, 22], [6, 26], [44, 20]]) P.add(soft([[x, 6], [x + 2, 1], [x + w, 0], [x + w + 2, 6]], 3), lin(0, 0, 0, 6, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 0.9, lc: STONE[4] });
  }, { out: WOOD[4], lw: 1 });
}
// The road down to the Clockwork Carnival (its foot at 0,0 on the summit; planted): a cedar signpost pointing east
// with bunting from its top, the road's paving.
export function roadDoorPiece() {
  return piece(`sp:roaddoor:${F()}`, [-170, -130, 40, 8], (P) => {
    P.add(box(-94, -104, 8, 110, 3), sideLit(-94, -86, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    const b = soft([[-160, -112], [-34, -112], [-22, -100], [-34, -88], [-160, -88]], 3);
    P.add(b, lin(0, -112, 0, -88, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    letterWords(P, -96, -100, 'Clockwork Carnival →', 'spRoad');
    for (const [x, w] of [[-60, 24], [-28, 22], [2, 26]]) P.add(soft([[x, 6], [x + 2, 1], [x + w, 0], [x + w + 2, 6]], 3), lin(0, 0, 0, 6, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 0.9, lc: STONE[4] });
  }, { out: WOOD[4], lw: 1 });
}
// A lantern pole by the carnival road (its foot at 0,0; planted): a slim post with a crook, its paper lantern hung
// from it each frame.
export const POLE = 74;
export function polePiece() {
  return piece('sp:pole', [-8, -POLE - 10, 22, 8], (P) => {
    P.add(box(-3, -POLE, 6, POLE + 6, 2), sideLit(-3, 3, WOOD), true, { lw: 0.8, lc: WOOD[4] });
    P.stroke([[0, -POLE + 2], [6, -POLE - 4], [14, -POLE - 4], [14, -POLE + 2]], WOOD[3], 2.4);
  }, { out: WOOD[4], lw: 0.8 });
}
export { lerp };
