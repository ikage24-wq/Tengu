// Frozen Peak's ice: the mountain with the day held in it, the great wave, the sea's floor, the blocks and cubes with
// something stopped in each, the ledges, the sunroof, the sprinkler's arc, the hammock, the summit and the cloud step.
// Everything here is painted once, in the map's own frame, read from the layout (layout.js).
import { piece, join, along } from '../bossart/kit.js';
import { tone, HOURS, rgba, mixHex, lin, rad, poly, ell, soft, curve, rng, clamp, box, sheen, shelf, drift, HONEY, CORAL, ROSE, WOOD } from './paint.js';
import { lineY, groundY } from './layout.js';

// (the land itself: never planted in its own floor, bossart/kit.js GROUND)
const land = (pc) => {
  pc.plant = false;
  return pc;
};

// ---------- the mountain ----------
// Its two sides at height y: they wrap round its own floors, only ever widening on the way down, so a ledge always rests
// on ice and one moved in the studio takes the mountain with it.
function sides(L) {
  if (L.SIDES) return L.SIDES;
  const own = [L.SUMMIT, ...L.LEDGES, L.ROOF, L.FLOOR, ...L.PORCH].filter((f) => f && f.y <= (L.FLOOR?.y ?? L.GY));
  const ys = [...new Set(own.map((f) => f.y))].sort((a, b) => a - b);
  let a = 1e9;
  let b = -1e9;
  const W = [];
  const E = [];
  for (const y of ys) {
    for (const f of own) if (f.y === y) {
      a = Math.min(a, f.x0);
      b = Math.max(b, f.x1);
    }
    W.push([y, a]);
    E.push([y, b]);
  }
  const M = L.MOUNT;
  const y0 = ys.at(-1);
  const k = L.GY + 12 - y0;
  for (const [u, v] of [[0.34, 0.24], [0.66, 0.55], [0.88, 0.8], [1, 1]]) {
    W.push([y0 + k * u, a + (M.x0 - a) * v]);
    E.push([y0 + k * u, b + (M.x1 - b) * v]);
  }
  return (L.SIDES = { W, E });
}
const sideAt = (S, y) => lineY(S, y);
export function mountPath(L) {
  if (L.MPATH) return L.MPATH;
  const { W, E } = sides(L);
  const run = (S, d) => {
    const out = [];
    S.forEach(([y, x], i) => {
      out.push([x - d * 10, y + 6]);
      const n = S[i + 1];
      if (n && n[0] - y > 60) out.push([x - d * 4 + (n[1] - x) * 0.16, y + (n[0] - y) * 0.45], [x - d * 6 + (n[1] - x) * 0.6, y + (n[0] - y) * 0.82]);
    });
    return out;
  };
  const w = run(W, 1);
  const e = run(E, -1);
  return (L.MPATH = curve([...w.reverse(), ...e, [L.MOUNT.x1, L.GY + 60], [L.MOUNT.x0, L.GY + 60]]));
}
export const inMount = (L, x, y) => {
  const { W, E } = sides(L);
  return y > L.SUMMIT.y && x > sideAt(W, y) - 24 && x < sideAt(E, y) + 24;
};
export const MT = { w: 560, h: 420 };
export function mountTiles(L) {
  if (L.MTILES) return L.MTILES;
  const out = [];
  const { W, E } = sides(L);
  for (let y = L.SUMMIT.y - 20; y < L.GY + 20; y += MT.h) for (let x = L.MOUNT.x0 - 20; x < L.MOUNT.x1 + 20; x += MT.w) {
    const y1 = Math.min(L.GY + 20, y + MT.h);
    const a = Math.min(sideAt(W, y + 10), sideAt(W, y1));
    const b = Math.max(sideAt(E, y + 10), sideAt(E, y1));
    if (x + MT.w < a - 30 || x > b + 30) continue;
    out.push([x, y, Math.min(L.MOUNT.x1 + 20, x + MT.w), y1]);
  }
  return (L.MTILES = out);
}
export const mountPiece = (L, t) => land(mountain(L, t));
const mountain = (L, [x0, y0, x1, y1]) => piece(`fp:mount:${L.id}:${x0}:${y0}`, [x0, y0, x1, y1], (P) => {
  const body = mountPath(L);
  const { W, E } = sides(L);
  const top = HOURS.at(-1);
  const span = HOURS[0] - top;
  P.add(body, lin(0, top, 0, HOURS[0], HOURS.map((h) => [(h - top) / span, mixHex(tone(h).base, tone(h).deep, 0.3)]).reverse()), true, { lc: tone(y0 + 200).ink, lw: 1.8 });
  const at = (u, y, i) => sideAt(W, y) + (sideAt(E, y) - sideAt(W, y)) * u + Math.sin(y / 150 + i * 2.1) * 16 * Math.sin(Math.PI * u);
  // its folds: tall curtains of ice falling from the summit to the sea, each lit down its west edge
  const r = rng(411);
  const N = 15;
  let u0 = 0;
  // (their colour runs with the height like the ice's own, so two stretches of it agree where they meet)
  const hue = (key, al) => lin(0, top, 0, HOURS[0], HOURS.map((h) => [(h - top) / span, rgba(tone(h)[key], al)]).reverse());
  for (let i = 0; i < N; i++) {
    const u1 = i === N - 1 ? 1.02 : (i + 1) / N + (r() - 0.5) * 0.035;
    const k = r();
    const a = [];
    const b = [];
    for (let y = y0 - 70; y <= y1 + 70; y += 46) {
      a.push([at(u0, y, i), y]);
      b.push([at(u1, y, i + 1), y]);
    }
    u0 = u1;
    if (!a.some(([x], q) => x < x1 + 40 && b[q][0] > x0 - 40)) continue;
    P.detail(poly([...a, ...b.slice().reverse()]), hue(i % 2 ? 'deep' : 'hi', i % 2 ? 0.1 + k * 0.08 : 0.12 + k * 0.1), { clip: body, blur: 2 });
    P.band(body, a.map(([x, y]) => [x + 5, y]), () => 7 + k * 8, rgba('#ffffff', 0.2), { blur: 3, n: 2 });
    P.band(body, b.map(([x, y]) => [x - 10, y]), () => 12 + k * 12, hue('deep', 0.22), { blur: 6, n: 2 });
  }
  // what light is in it: the summer room's warmth, and the evening's fire and sunset on the ledges in front of it
  const R = L.ROOM;
  const glows = [
    ...(R ? [[(R.x0 + R.x1) / 2, (R.top + R.y) / 2, 620, '#fff6ea', 0.42], [R.x0 + 60, R.y, 300, '#fffbe6', 0.36], [R.x1 - 60, R.y, 300, '#fffbe6', 0.36]] : []),
    ...(L.P.campfire ? [[L.P.campfire.x, L.P.campfire.y - 50, 250, '#ffc890', 0.5]] : []),
    ...(L.P.sunset ? [[L.P.sunset.x, L.P.sunset.y - 70, 300, '#ffb49c', 0.55]] : []),
    ...(L.SUMMIT ? [[(L.SUMMIT.x0 + L.SUMMIT.x1) / 2, L.SUMMIT.y + 80, 340, '#c0a8ff', 0.35]] : []),
  ];
  for (const [x, y, q, c, al] of glows) if (x + q > x0 && x - q < x1 && y + q > y0 && y - q < y1) P.glow(body, x, y, q, c, al);
  // things the day had in it, deep in: soft shapes only, each in its own hour
  for (const d of deepOf(L)) if (d.x > x0 - 110 && d.x < x1 + 110 && d.y > y0 - 90 && d.y < y1 + 90) DEEP[d.kind](P, body, d.x, d.y, d.s, tone(d.y));
  // bubbles gone up and stopped on the way
  for (let i = 0; i < 46; i++) {
    const y = 460 + r() * (L.GY - 520);
    const x = sideAt(W, y) + (sideAt(E, y) - sideAt(W, y)) * (0.06 + r() * 0.88);
    const n = 3 + Math.floor(r() * 4);
    const s = 1.4 + r() * 2.2;
    if (x < x0 - 30 || x > x1 + 30 || y < y0 - 90 || y > y1 + 90) continue;
    for (let k = 0; k < n; k++) {
      const q = s * (1 - k * 0.12);
      const X = x + Math.sin(k * 1.7 + i) * 4;
      P.detail(ell(X, y - k * 11, q, q * 1.1), rgba('#ffffff', 0.3), { clip: body });
      P.detail(ell(X - q * 0.3, y - k * 11 - q * 0.3, q * 0.35, q * 0.35), rgba('#ffffff', 0.7), { clip: body });
    }
  }
});
// The shapes deep in it, placed by where they are in the day (a share of the mountain's width, a height)
function deepOf(L) {
  if (L.DEEP) return L.DEEP;
  const { W, E } = sides(L);
  const put = (kind, u, y, s) => ({ kind, s, y, x: sideAt(W, y) + (sideAt(E, y) - sideAt(W, y)) * u });
  return (L.DEEP = [
    put('gulls', 0.2, 1745, 1.1), put('sail', 0.47, 1745, 1.15), put('whale', 0.71, 1745, 1.15),
    put('balloon', 0.5, 1245, 1.2), put('balloon', 0.8, 1010, 0.8), put('lanterns', 0.36, 760, 1), put('lanterns', 0.62, 730, 1), put('moon', 0.52, 535, 1),
  ]);
}
const DEEP = {
  gulls(P, c, x, y, s, T) {
    for (const [dx, dy, k] of [[0, 0, 1], [34, -16, 0.7], [58, 6, 0.6]]) {
      const q = 13 * s * k;
      P.detail(curve([[x + dx - q, y + dy - q * 0.34], [x + dx - q * 0.45, y + dy - q * 0.42], [x + dx, y + dy + q * 0.06], [x + dx + q * 0.45, y + dy - q * 0.42], [x + dx + q, y + dy - q * 0.34], [x + dx + q * 0.4, y + dy - q * 0.1], [x + dx, y + dy + q * 0.36], [x + dx - q * 0.4, y + dy - q * 0.1]]), rgba(T.hi, 0.6), { clip: c, blur: 0.4 });
    }
  },
  sail(P, c, x, y, s, T) {
    P.detail(curve([[x - 30 * s, y + 14 * s], [x, y + 13 * s], [x + 30 * s, y + 14 * s], [x + 20 * s, y + 25 * s], [x - 18 * s, y + 25 * s]]), rgba(T.hi, 0.6), { clip: c, blur: 0.5 });
    P.detail(soft([[x - 2 * s, y - 40 * s], [x - 2 * s, y + 8 * s], [x - 26 * s, y + 8 * s]], 5), rgba(T.hi, 0.5), { clip: c, blur: 0.5 });
    P.detail(soft([[x + 3 * s, y - 32 * s], [x + 3 * s, y + 8 * s], [x + 22 * s, y + 8 * s]], 5), rgba('#ffd9c0', 0.55), { clip: c, blur: 0.5 });
  },
  // a whale going by, a long way in: only its shadow, its flipper and its flukes
  whale(P, c, x, y, s, T) {
    const q = (a, b) => [x + a * s, y + b * s];
    P.detail(curve([q(-64, -2), q(-58, -14), q(-36, -22), q(-4, -22), q(30, -13), q(58, -8), q(72, -15), q(88, -22), q(84, -11), q(76, -5), q(88, 4), q(74, 2), q(58, -1), q(30, 5), q(-2, 13), q(-38, 13), q(-57, 7)]), rgba(T.deep, 0.4), { clip: c, blur: 2 });
    P.detail(curve([q(-22, 7), q(-12, 10), q(-4, 24), q(4, 32), q(-8, 28), q(-20, 18)]), rgba(T.deep, 0.36), { clip: c, blur: 2 });
    P.detail(curve([q(-60, 2), q(-36, 8), q(-6, 8), q(-34, 12), q(-54, 8)]), rgba(T.hi, 0.35), { clip: c, blur: 2 });
  },
  balloon(P, c, x, y, s, T) {
    const b = ell(x, y, 26 * s, 29 * s);
    P.detail(b, rgba('#ffe9d4', 0.5), { clip: c, blur: 0.5 });
    for (const k of [-1, 0, 1]) P.detail(ell(x + k * 16 * s, y, 6 * s, 28 * s), rgba(CORAL, 0.26), { clip: [c, b], blur: 0.5 });
    P.stroke([[x - 14 * s, y + 25 * s], [x - 6 * s, y + 42 * s]], rgba(T.ink, 0.3), 1, { clip: c });
    P.stroke([[x + 14 * s, y + 25 * s], [x + 6 * s, y + 42 * s]], rgba(T.ink, 0.3), 1, { clip: c });
    P.detail(box(x - 7 * s, y + 41 * s, x + 7 * s, y + 51 * s, 3), rgba('#c98a6a', 0.45), { clip: c, blur: 0.4 });
  },
  lanterns(P, c, x, y, s) {
    for (const [dx, dy, k] of [[0, 0, 1], [38, -30, 0.75], [-34, -24, 0.65], [16, -62, 0.55]]) {
      const q = 11 * s * k;
      P.glow(c, x + dx, y + dy, q * 3, HONEY, 0.4);
      P.detail(soft([[x + dx - q * 0.8, y + dy - q], [x + dx + q * 0.8, y + dy - q], [x + dx + q, y + dy + q * 0.8], [x + dx + q * 0.6, y + dy + q * 1.1], [x + dx - q * 0.6, y + dy + q * 1.1], [x + dx - q, y + dy + q * 0.8]]), rgba('#ffdca0', 0.75), { clip: c, blur: 0.4 });
    }
  },
  moon(P, c, x, y, s) {
    P.glow(c, x, y, 70 * s, '#fff2d8', 0.35);
    P.detail(ell(x, y, 22 * s, 22 * s), rgba('#fff4dc', 0.5), { clip: c, blur: 0.5 });
  },
};

// ---------- the sea's floor ----------
export const STRIP = 500;
// where the sea's ice runs out over the beach, and the bed under it
export const shoreOf = (L) => (L.BEACH?.x1 ?? 0) - 40;
const bedY = (L, x) => L.GY + 4 + 82 * clamp((x - shoreOf(L) + 10) / 420, 0, 1) ** 0.7 + Math.sin(x / 90) * 3;
// the water under the sea's ice, down to its bed (the light that goes through it: index.js)
export function waterPath(L) {
  if (L.WATER) return L.WATER;
  const a = shoreOf(L) - 10;
  const top = [];
  const bed = [];
  for (let x = Math.ceil(a / 10) * 10; x <= L.WIDTH; x += 10) {
    const y = groundY(L, x) + 11;
    top.push([x, y]);
    bed.push([x, Math.max(y, bedY(L, x) - 2)]);
  }
  return (L.WATER = poly([...top, ...bed.reverse()]));
}
export const groundPiece = (L, x0, x1) => land(seaFloor(L, x0, x1));
const seaFloor = (L, x0, x1) => piece(`fp:ground:${L.id}:${x0}`, [x0, L.GY - 22, x1, L.H + 40], (P) => {
  const GY = L.GY;
  const r = rng(900 + x0);
  const a = x0 - 12;
  const b = x1 + 12;
  const top = [];
  const h = L.ICE;
  for (let x = Math.floor(a / 10) * 10; x <= b; x += 10) {
    top.push([x, groundY(L, clamp(x, 0, L.WIDTH))]);
    // (the hole's step: straight down and straight up again)
    if (h) for (const [e, y0, y1] of [[h.x0, GY, h.y], [h.x1, h.y, GY]]) if (e >= x && e < x + 10) {
      if (e === x) top.pop();
      top.push([e, y0], [e, y1]);
    }
  }
  const all = poly([...top, [b, L.H + 46], [a, L.H + 46]]);
  const shore = shoreOf(L);
  P.add(all, lin(0, GY - 14, 0, L.H, [[0, '#c2f0e8'], [0.2, '#8fdad8'], [0.6, '#5cb4c6'], [1, '#4797b4']]), true, { lc: tone(GY).ink, lw: 1.6 });
  // the sea bed under the ice, coming up to the beach
  const bed = [];
  for (let x = Math.floor(a / 20) * 20; x <= b + 20; x += 20) bed.push([x, x < shore - 10 ? GY - 30 : bedY(L, x)]);
  P.detail(poly([...bed, [b + 20, L.H + 46], [a - 20, L.H + 46]]), lin(0, GY, 0, L.H, [[0, '#f7e6bf'], [0.4, '#eccf9d'], [1, '#d3a878']]), { clip: all });
  for (let i = 0; i < 9; i++) {
    const x = x0 + r() * (x1 - x0);
    const y = Math.max(GY + 12, (x < shore ? GY : bedY(L, x)) + 10 + r() * 60);
    P.stroke([[x - 14 - r() * 12, y], [x, y - 2.4], [x + 16 + r() * 12, y]], rgba('#b98a5e', 0.32), 1.5, { clip: all });
  }
  // what's lying on it and stopped over it
  if (x1 > shore + 120) for (let i = 0; i < 6; i++) {
    const x = Math.max(shore + 130, x0 + ((i + 0.2 + r() * 0.6) * (x1 - x0)) / 6);
    if (x > x1 - 10 || x < x0 + 10 || (h && x > h.x0 - 24 && x < h.x1 + 24)) continue;
    const y = bedY(L, x);
    const k = Math.floor(r() * 4);
    if (k === 0) weed(P, all, x, y + 3, 26 + r() * 26, r);
    else if (k === 1) shell(P, all, x, y + 1, 5 + r() * 2.5, [ROSE, '#ffe3c8', '#ffcf9a'][Math.floor(r() * 3)]);
    else if (k === 2) seastar(P, all, x, y + 1, 6 + r() * 2, r() * 2);
    else bubbles(P, all, x, y - 16, 4 + Math.floor(r() * 3), r);
  }
  // light held in the ice: long soft slants
  for (let i = 0; i < 5; i++) {
    // (whole ones only: none runs over the strip's end)
    const x = x0 + 32 + ((i + r()) * (x1 - x0 - 60)) / 5;
    if (x < shore + 60) continue;
    sheen(P, all, [[x + 16, GY + 8], [x, GY + 34], [x - 22, GY + 72]], 5 + r() * 5, rgba('#ffffff', 0.28), { blur: 2 });
  }
  // the beach: dry sand with frost gathered on it, then the ice's thin edge running up over it
  const dry = top.filter(([x]) => x <= shore + 10);
  if (dry.length > 1) {
    P.band(all, dry.map(([x, y]) => [x, y + 3]), () => 9, '#fff3d4', { n: 1 });
    for (let i = 0; i < 7; i++) P.detail(ell(x0 + r() * (Math.min(x1, shore) - x0), GY + 3, 16 + r() * 22, 3.4), rgba('#ffffff', 0.85), { clip: all });
    // footprints going one way only: out to the sea
    for (let i = 0; i < 9; i++) {
      const x = 96 + i * 34;
      if (x > x0 - 10 && x < Math.min(x1 + 10, shore - 14)) P.detail(ell(x, GY + 10 + (i % 2) * 5, 5, 2), rgba('#c9995f', 0.42), { clip: all });
    }
  }
  const ice = top.filter(([x]) => x >= shore - 2);
  if (ice.length > 1) {
    P.band(all, ice.map(([x, y]) => [x, y + 2.5]), () => 8, rgba('#ffffff', 0.92), { n: 1 });
    P.band(all, ice.filter((_, i) => i % 2 === 0).map(([x, y]) => [x, y + 9 + Math.sin(x / 37) * 2]), () => 6, rgba('#eafcfa', 0.75), { n: 4, blur: 0.6 });
    P.band(all, ice.map(([x, y]) => [x, y + 17]), () => 5, rgba('#ffffff', 0.22), { n: 1, blur: 1.4 });
  }
});
function weed(P, c, x, y, h, r) {
  for (let k = 0; k < 3; k++) {
    const dx = (k - 1) * 7;
    const l = h * (0.7 + r() * 0.4);
    const pts = [0, 0.25, 0.5, 0.75, 1].map((u) => [x + dx + Math.sin(u * 4 + k) * 5 * u + dx * u * 0.5, y - l * u]);
    P.band(c, pts, (u) => 5.5 * (1 - u * 0.65), k === 1 ? '#57b48c' : '#79c9a0', {});
  }
}
function shell(P, c, x, y, s, col) {
  const p = curve([[x - s, y], [x - s * 1.05, y - s * 0.7], [x - s * 0.5, y - s * 1.4], [x + s * 0.5, y - s * 1.4], [x + s * 1.05, y - s * 0.7], [x + s, y]]);
  P.detail(p, col, { clip: c });
  for (const k of [-0.5, 0, 0.5]) P.stroke([[x + k * s * 0.5, y - 0.5], [x + k * s * 1.4, y - s * 1.1]], rgba('#b9708a', 0.45), 0.8, { clip: [c, p] });
}
function seastar(P, c, x, y, s, a) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const q = a + (i / 10) * Math.PI * 2;
    const l = i % 2 ? s * 0.52 : s;
    pts.push([x + Math.cos(q) * l, y - s * 0.4 + Math.sin(q) * l * 0.62]);
  }
  P.detail(soft(pts), '#ff9f7e', { clip: c });
  P.detail(ell(x, y - s * 0.45, s * 0.26, s * 0.18), '#ffc6a6', { clip: c });
}
function bubbles(P, c, x, y, n, r) {
  for (let k = 0; k < n; k++) {
    const q = 1.6 + r() * 2;
    const X = x + (r() - 0.5) * 12;
    const Y = y - k * 9;
    P.detail(ell(X, Y, q, q), rgba('#ffffff', 0.34), { clip: c });
    P.detail(ell(X - q * 0.3, Y - q * 0.3, q * 0.35, q * 0.35), rgba('#ffffff', 0.85), { clip: c });
  }
}
// a small fish, head to the west, its middle on 0,0 (index.js swims them where they're stopped)
export const FISH = ['#ff9d6a', '#ffd063', '#ff8fa8'];
export const fishPiece = (k) => piece(`fp:fish:${k}`, [-15, -9, 15, 9], (P) => {
  const c = FISH[k];
  const ink = mixHex(c, '#6a4a80', 0.5);
  const dark = mixHex(c, '#8a68ac', 0.4);
  // its fins and its tail, thin enough to see through, then its body: lit along the back, silver under
  P.add(curve([[-3, -5], [1, -8.6], [7, -7], [6, -2.4]]), mixHex(c, '#ffffff', 0.2), true, { lc: ink, lw: 0.9 });
  P.add(curve([[7, 0], [10, -3.4], [14.6, -6.6], [13, -0.6], [14, 5.4], [10, 3]]), lin(7, 0, 14, 0, [[0, c], [1, mixHex(c, '#ffffff', 0.45)]]), true, { lc: ink, lw: 1 });
  const b = curve([[-13, 0.6], [-10, -3.2], [-4, -5.8], [3, -4.6], [9, -1], [9, 1], [3, 4], [-4, 5], [-10, 3.2]]);
  P.add(b, lin(0, -6, 0, 5, [[0, dark], [0.3, c], [0.7, mixHex(c, '#ffffff', 0.5)], [1, '#fff4ec']]), true, { lc: ink, lw: 1 });
  P.band(b, [[-7.4, -5], [-6, 0], [-7.6, 5]], () => 1, rgba(ink, 0.5));
  for (const [x, y] of [[-2, -1.6], [1.6, -1.2], [-0.4, 0.8], [3.4, 0.6]]) P.stroke([[x, y - 1.2], [x + 1, y], [x, y + 1.2]], rgba('#ffffff', 0.7), 0.7, { clip: b });
  P.add(curve([[-5, 1], [-1, 2], [0.6, 5], [-3.4, 4]]), mixHex(c, '#ffffff', 0.35), true, { lc: ink, lw: 0.8 });
  P.detail(ell(-10, -0.6, 0.9, 1), '#5f4a78');
});
// the fishing hole's rim and water, cut in the sunk ice
export const holePiece = (L) => piece(`fp:hole:${L.id}`, [L.ICE.x0 - 8, L.ICE.y - 30, L.ICE.x1 + 8, L.ICE.y + 34], (P) => {
  const { x0, x1, y } = L.ICE;
  for (const [x, d] of [[x0, 1], [x1, -1]]) {
    P.detail(curve([[x - d * 5, y - 24], [x + d * 3, y - 24], [x + d * 4, y - 10], [x + d * 9, y - 1], [x - d * 5, y + 2]]), lin(0, y - 24, 0, y + 2, [[0, '#ffffff'], [1, '#bfeae6']]));
  }
  const h = L.HOLE ?? { x: (x0 + x1) / 2, y };
  // the snow they heaped round the hole they cut (the hole itself is the game's fishing spot)
  const c = join(...[[-31, 5.4], [-21, 7], [-9, 7.6], [4, 7.8], [16, 7.4], [27, 6.2], [34, 4.6]].map(([dx, s]) => ell(h.x + dx, y + 5.5 - Math.abs(dx) * 0.05, s * 1.3, s * 0.72)), ell(h.x, y + 2, 36, 8.4));
  P.add(c, lin(0, y - 6, 0, y + 13, [[0, '#ffffff'], [1, '#d4eef2']]), true, { lc: '#5b9aac', lw: 1.3 });
});

// ---------- the great wave ----------
function wavePaths(L) {
  if (L.WPATH) return L.WPATH;
  const C = L.FOAM.find((f) => f.crest) ?? L.FOAM[0];
  const s = L.FOAM.filter((f) => f !== C).sort((a, b) => a.y - b.y);
  const A = s[0] ?? C;
  const B = s[1] ?? A;
  const G = L.GY + 8;
  const X = L.WAVE.x1;
  const inner = (p) => {
    p.bezierCurveTo(B.x0 + 22, G - 34, B.x0 + 66, B.y + 12, A.x0 + 34, A.y + 68);
    p.bezierCurveTo(A.x1 - 34, A.y + 34, C.x0 + 92, C.y + 102, C.x0 + 152, C.y + 142);
    p.bezierCurveTo(C.x0 + 198, C.y + 174, C.x0 + 204, G - 24, C.x0 + 192, G);
  };
  const body = new Path2D();
  body.moveTo(X + 22, G);
  body.bezierCurveTo(X - 14, G - 36, C.x1 + 36, C.y + 120, C.x1 + 12, C.y + 26);
  body.quadraticCurveTo(C.x1 + 6, C.y + 2, C.x1 - 20, C.y + 2);
  body.lineTo(C.x0 + 24, C.y + 2);
  body.bezierCurveTo(C.x0 - 44, C.y + 4, A.x0 + 26, A.y - 38, A.x0 - 6, A.y + 6);
  body.bezierCurveTo(A.x0 - 40, A.y + 28, B.x0 + 12, B.y - 26, B.x0 - 12, B.y + 8);
  body.bezierCurveTo(B.x0 - 26, B.y + 30, B.x0 - 32, G - 22, B.x0 - 22, G);
  body.lineTo(B.x0 + 18, G);
  inner(body);
  body.closePath();
  const hollow = new Path2D();
  hollow.moveTo(B.x0 + 18, G);
  inner(hollow);
  hollow.closePath();
  return (L.WPATH = { body, hollow, C, A, B, G, X, eye: [C.x0 + 10, L.GY - 34] });
}
export const waveOf = wavePaths;
export const wavePiece = (L) => {
  const W = wavePaths(L);
  const { A, B, C, G, X, eye } = W;
  return piece(`fp:wave:${L.id}`, [B.x0 - 50, C.y - 6, X + 36, L.GY + 6], (P) => {
    // the barrel: the light at its far end, the water turning round it
    P.detail(W.hollow, rad(eye[0], eye[1], 230, [[0, '#fff6cf'], [0.16, '#d9f6dc'], [0.38, '#7fd2cf'], [0.72, '#3d9db3'], [1, '#2c7f9f']]));
    for (let k = 0; k < 8; k++) {
      const q = 36 + k * 26;
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const t = Math.PI * (1.02 + (i / 14) * 0.98);
        pts.push([eye[0] + Math.cos(t) * q * 1.22, eye[1] + 26 + Math.sin(t) * q * 0.72]);
      }
      P.band(W.hollow, pts, (u) => (3 + k * 0.9) * Math.sin(Math.PI * clamp(u, 0.03, 0.97)), rgba(k % 2 ? '#ffffff' : '#1f6f92', k % 2 ? 0.34 : 0.2), { n: 3, blur: 0.8 });
    }
    P.detail(ell(eye[0], eye[1] + 12, 30, 17), rgba('#fffbe6', 0.9), { clip: W.hollow, blur: 4 });
    // the wave itself
    P.add(W.body, lin(0, C.y, 0, G, [[0, '#e4fbf2'], [0.22, '#a5e7de'], [0.6, '#62c2cb'], [1, '#3f9db8']]), true, { lc: '#2f7f96', lw: 2 });
    P.detail(W.body, rad(C.x0 + 120, C.y + 40, 300, [[0, rgba('#fff6cf', 0.6)], [1, rgba('#fff6cf', 0)]]));
    // water drawn up its back and over into the lip, long smooth strokes
    for (let k = 0; k < 11; k++) {
      const u = k / 10;
      const pts = [
        [X - 14 - u * 150, G + 4], [X - 44 - u * 116, G - 66 + u * 12], [C.x1 - 4 - u * 66, C.y + 96 + u * 20], [C.x1 - 60 - u * 34, C.y + 34 + u * 46],
        [C.x0 + 120, C.y + 18 + u * 66], [C.x0 + 20, C.y + 24 + u * 62], [A.x0 + 76, A.y - 8 + u * 46], [A.x0 + 18, A.y + 26 + u * 34], [B.x0 + 46, B.y + 2 + u * 22], [B.x0 - 4 + u * 12, B.y + 42],
      ];
      P.band(W.body, pts, (v) => (k % 3 === 0 ? 8 : 4.6) * Math.sin(Math.PI * clamp(v, 0.04, 0.96)), rgba(k % 2 ? '#ffffff' : '#2f8fab', k % 2 ? 0.42 : 0.26), { n: 8, blur: 0.5 });
    }
    // deep in its shoulder, a weed and bubbles carried up with it
    bubbles(P, W.body, C.x1 + 6, G - 70, 5, rng(4));
    bubbles(P, W.body, C.x1 - 60, G - 40, 6, rng(9));
    weed(P, W.body, X - 46, G + 2, 34, rng(5));
  });
};
// A head of foam you stand on: round curls under a level top.
export const foamPiece = (f) => piece(`fp:foam:${f.x0}:${f.x1}:${f.y}`, [f.x0 - 18, f.y - 8, f.x1 + 18, f.y + 44], (P) => {
  const r = rng(f.x0 + f.y);
  const w = f.x1 - f.x0;
  const lumps = [box(f.x0 + 2, f.y, f.x1 - 2, f.y + 17, 8)];
  const n = Math.round(w / 17);
  const at = [];
  for (let i = 0; i <= n; i++) {
    const x = f.x0 + 4 + ((w - 8) * i) / n;
    const s = 9 + r() * 6 + (f.crest ? 2 : 0);
    at.push([x, f.y + s + 1 + r() * 6, s]);
  }
  for (const [x, y, s] of at) lumps.push(ell(x, y, s * 1.05, s));
  P.add(join(...lumps), lin(0, f.y, 0, f.y + 38, [[0, '#ffffff'], [0.5, '#f2fdfb'], [1, '#b4e8e2']]), true, { lc: '#4f9fb0', lw: 1.5 });
  // every curl round: lit on its upper left, a soft shade gathered low on its right
  const all = join(...lumps);
  for (const [x, y, s] of at) {
    P.detail(ell(x + s * 0.34, y + s * 0.5, s * 0.7, s * 0.42, -0.5), rgba('#7ccfd2', 0.42), { clip: all, blur: 2.2 });
    P.detail(ell(x - s * 0.26, y - s * 0.06, s * 0.5, s * 0.4, -0.5), rgba('#ffffff', 0.9), { clip: all, blur: 1.6 });
  }
});

// ---------- blocks and cubes ----------
// A great block (or a cube) of ice standing on the sea, or held in the lemonade: its back, then what's stopped in it
// (things.js, drawn by index.js between the two), then its glaze.
export function cubeBox(L, c) {
  const g = Math.max(groundY(L, c.x0), groundY(L, (c.x0 + c.x1) / 2), groundY(L, c.x1));
  const stands = g - c.y < 170;
  return { x0: c.x0, x1: c.x1, y0: c.y, y1: stands ? g + 6 : c.y + 46, stands };
}
const cubePath = (b) => soft([[b.x0, b.y0], [b.x1, b.y0], [b.x1 - 2, b.y1], [b.x0 + 2, b.y1]], 9);
export const cubeBack = (L, c) => {
  const b = cubeBox(L, c);
  return piece(`fp:cube:${c.x0}:${c.x1}:${c.y}`, [b.x0 - 3, b.y0 - 8, b.x1 + 3, b.y1 + 3], (P) => {
    const lemon = !b.stands;
    const T = lemon ? { hi: '#fff9dd', base: '#ffeaa4', deep: '#f2c25e', ink: '#b07a35' } : tone(b.y0);
    const p = cubePath(b);
    P.add(p, lin(0, b.y0, 0, b.y1, [[0, mixHex(T.hi, '#ffffff', 0.4)], [0.35, mixHex(T.hi, T.base, 0.35)], [1, mixHex(T.base, T.deep, 0.25)]]), true, { lc: T.ink, lw: 1.7 });
    // its far edges, seen through it
    P.stroke([[b.x0 + 9, b.y0 + 12], [b.x1 - 9, b.y0 + 12], [b.x1 - 9, b.y1 - 4]], rgba(T.deep, 0.3), 1.2, { clip: p });
    P.stroke([[b.x0 + 9, b.y0 + 12], [b.x0 + 9, b.y1 - 4]], rgba(T.deep, 0.3), 1.2, { clip: p });
    P.glow(p, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.x1 - b.x0) * 0.5, '#ffffff', 0.4);
    if (!lemon) return;
    const x = (b.x0 + b.x1) / 2;
    const y = (b.y0 + b.y1) / 2 + 4;
    if (c.holds === 'mint') {
      for (const [dx, a] of [[-18, -0.5], [4, 0.2], [24, 0.7]]) {
        P.detail(curve([[x + dx - 13, y + 2 + a * 6], [x + dx - 4, y - 8], [x + dx + 9, y - 6 + a * 4], [x + dx + 14, y + a * 4], [x + dx + 4, y + 8], [x + dx - 7, y + 8]]), '#7fcf9c', { clip: p });
        P.stroke([[x + dx - 11, y + 2 + a * 6], [x + dx, y + 1], [x + dx + 12, y + a * 4]], rgba('#3f9a6e', 0.6), 1, { clip: p });
      }
      return;
    }
    for (const [dx, s] of [[-26, 13], [22, 15]]) slice(P, p, x + dx, y, s);
  });
};
// a round of lemon
export function slice(P, clip, x, y, s) {
  P.detail(ell(x, y, s, s * 0.94), '#ffd84f', { clip });
  P.detail(ell(x, y, s * 0.82, s * 0.76), '#fff3b8', { clip });
  for (let k = 0; k < 6; k++) {
    const t = (k / 6) * Math.PI * 2 + 0.3;
    P.detail(soft([[x + Math.cos(t) * s * 0.14, y + Math.sin(t) * s * 0.13], [x + Math.cos(t - 0.36) * s * 0.7, y + Math.sin(t - 0.36) * s * 0.65], [x + Math.cos(t + 0.36) * s * 0.7, y + Math.sin(t + 0.36) * s * 0.65]], 2.4), '#ffe57c', { clip });
  }
}
export const cubeGlaze = (L, c) => {
  const b = cubeBox(L, c);
  return piece(`fp:glaze:${c.x0}:${c.x1}:${c.y}`, [b.x0 - 3, b.y0 - 8, b.x1 + 3, b.y1 + 3], (P) => {
    const w = b.x1 - b.x0;
    const h = b.y1 - b.y0;
    const p = cubePath({ ...b, x0: b.x0 + 1, x1: b.x1 - 1 });
    P.detail(p, lin(0, b.y0, 0, b.y1, [[0, rgba('#ffffff', 0.34)], [0.3, rgba('#ffffff', 0.06)], [1, rgba('#7cc8dc', b.stands ? 0.26 : 0.04)]]));
    // light lying across its front, and down its near edge
    sheen(P, p, [[b.x0 + w * 0.34, b.y0 + 4], [b.x0 + w * 0.22, b.y0 + h * 0.5], [b.x0 + w * 0.1, b.y1 - 4]], Math.min(17, w * 0.12), rgba('#ffffff', 0.34), { blur: 0.8 });
    sheen(P, p, [[b.x0 + w * 0.42, b.y0 + 8], [b.x0 + w * 0.33, b.y0 + h * 0.42], [b.x0 + w * 0.26, b.y0 + h * 0.7]], Math.min(6, w * 0.05), rgba('#ffffff', 0.36), { blur: 0.6 });
    P.stroke([[b.x1 - 5, b.y0 + 12], [b.x1 - 7, b.y1 - 12]], rgba('#ffffff', 0.7), 1.8, { clip: p });
    drift(P, b.x0 + 1, b.x1 - 1, b.y0, { seed: c.x0, T: tone(b.y0), thick: w > 200 ? 7 : 5 });
  });
};

// ---------- ledges ----------
export const ledgePiece = (f) => {
  const long = f.x1 - f.x0 > 290;
  return piece(`fp:ledge:${f.x0}:${f.x1}:${f.y}`, [f.x0 - 5, f.y - 7, f.x1 + 5, f.y + (long ? 72 : 46)], (P) => {
    shelf(P, f.x0, f.x1, f.y, long ? 33 : 21, { seed: f.x0 % 13, melt: long ? 20 : 10, T: tone(f.y) });
  });
};
// The sunroof over the summer room: a long slab of ice with windows let into it, the room's light coming up through them.
const PANE = 92;
export function panesOf(L) {
  const R = L.ROOM;
  const f = L.ROOF;
  const a = Math.max(f.x0, R.x0) + 26;
  const b = Math.min(f.x1, R.x1) - 26;
  const n = Math.floor((b - a) / PANE);
  const gap = (b - a) / n;
  return Array.from({ length: n }, (_, i) => [a + gap * i + 5, a + gap * (i + 1) - 5]);
}
export const roofPiece = (L) => piece(`fp:roof:${L.id}`, [L.ROOF.x0 - 5, L.ROOF.y - 7, L.ROOF.x1 + 5, L.ROOM.top + 34], (P) => {
  const f = L.ROOF;
  const T = tone(f.y);
  const d = L.ROOM.top - f.y;
  shelf(P, f.x0, f.x1, f.y, d, { seed: 3, melt: 8, T, frost: 0 });
  for (const [a, b] of panesOf(L)) {
    const p = box(a, f.y + 6, b, f.y + d - 8, 5);
    P.add(p, lin(0, f.y, 0, f.y + d, [[0, '#fff3cf'], [0.6, '#ffdc9a'], [1, '#ffc982']]), true, { lc: '#b98a62', lw: 1.3 });
    P.detail(p, rad((a + b) / 2, f.y + d, 60, [[0, rgba('#fffbe8', 0.9)], [1, rgba('#fffbe8', 0)]]));
    sheen(P, p, [[a + 24, f.y + 6], [a + 14, f.y + 18], [a + 6, f.y + d - 8]], 6, rgba('#ffffff', 0.7), {});
    P.stroke([[(a + b) / 2, f.y + 6], [(a + b) / 2, f.y + d - 8]], '#fff8ec', 2.2);
    P.stroke([[(a + b) / 2 + 1.3, f.y + 7], [(a + b) / 2 + 1.3, f.y + d - 9]], rgba('#b98a62', 0.5), 0.8);
  }
  drift(P, f.x0, f.x1, f.y, { seed: 8, T, thick: 3.6 });
});

// ---------- the sprinkler's arc, the hammock ----------
const topLine = (f) => {
  const line = [];
  for (let x = f.x0; x <= f.x1; x += 10) line.push([x, lineY(f.pts, x)]);
  return line;
};
export const sprayPiece = (f) => piece(`fp:spray:${f.x0}:${f.y}`, [f.x0 - 16, f.y - 46, f.x1 + 16, f.y + 40], (P) => {
  const line = topLine(f);
  const n = line.length - 1;
  const r = rng(77);
  const arc = poly([...line, ...line.map(([x, y], i) => [x, y + 22 * (0.5 + 0.5 * Math.sin(Math.PI * (i / n)))]).reverse()]);
  P.add(arc, lin(0, f.y - 36, 0, f.y + 20, [[0, '#f6feff'], [0.5, '#c4eef4'], [1, '#93d4e6']]), true, { lc: '#6d7fb0', lw: 1.4 });
  // the rainbow that was in it
  [['#ff9aa8', 4], ['#ffd27c', 7.4], ['#fff0a0', 10.6], ['#a8e8b4', 13.8], ['#a6c8ff', 17]].forEach(([c, d]) => P.band(arc, line.map(([x, y]) => [x, y + d]), (u) => 3.3 * Math.min(1, Math.sin(Math.PI * clamp(u, 0, 1)) * 3), rgba(c, 0.72), { n: 1 }));
  P.band(arc, line.map(([x, y]) => [x, y + 1.6]), () => 3, rgba('#ffffff', 0.95), { n: 1 });
  // drops that had left it, hung under it
  for (let i = 0; i < 22; i++) {
    const u = 0.08 + r() * 0.84;
    const [x, y] = along(line, u, 1).p;
    const d = 22 * Math.sin(Math.PI * u) + 5 + r() * 18;
    const s = 1.4 + r() * 1.7;
    P.add(curve([[x, y + d - s * 1.9], [x + s * 0.9, y + d - s * 0.2], [x + s * 0.8, y + d + s * 0.9], [x - s * 0.8, y + d + s * 0.9], [x - s * 0.9, y + d - s * 0.2]]), '#d9f5fb', true, { lc: '#7d93bf', lw: 0.9 });
  }
  // the sprinkler, at its west end
  P.add(box(f.x0 - 11, f.y - 9, f.x0 + 3, f.y + 1, 3), lin(0, f.y - 9, 0, f.y, [[0, '#ffd98a'], [1, '#e0a050']]), true, { lc: '#9a6a3c', lw: 1.2 });
  P.add(ell(f.x0 - 4, f.y - 11, 6, 3.2), '#ff9d8a', true, { lc: '#b0575a', lw: 1.1 });
});
const sag = (u) => 13 + 9 * Math.sin(Math.PI * u);
export const hammockPiece = (f) => piece(`fp:hammock:${f.x0}:${f.y}`, [f.x0 - 26, f.y - 56, f.x1 + 26, f.y + 50], (P) => {
  const line = topLine(f);
  const n = line.length - 1;
  for (const [x, d] of [[f.x0, -1], [f.x1, 1]]) {
    const top = [x + d * 20, f.y - 46];
    P.add(poly([[x + d * 10, f.y + 2], [x + d * 17, f.y + 2], [top[0] + 3, top[1]], [top[0] - 3, top[1]]]), lin(x - 5, 0, x + 22, 0, [[0, WOOD[0]], [1, WOOD[1]]]), true, { lc: '#7a5344', lw: 1.3 });
    P.detail(ell(top[0], top[1] + 1, 5, 2.4), '#ffffff');
    P.stroke([[top[0], top[1] + 6], [x + d * 6, f.y - 20], [x - d * 6, f.y + 4]], '#f3ead6', 1.8);
    P.stroke([[top[0], top[1] + 10], [x + d * 2, f.y - 8], [x - d * 10, f.y + 8]], '#e2d4bc', 1.4);
  }
  const cloth = poly([...line, ...line.map(([x, y], i) => [x, y + sag(i / n)]).reverse()]);
  P.add(cloth, lin(0, f.y, 0, f.y + 44, [[0, '#fff3e0'], [1, '#f6cdb0']]), true, { lc: '#8c4f74', lw: 1.5 });
  for (let i = 0; i < 12; i++) {
    const q = [i / 12 + 0.012, i / 12 + 0.05];
    const top = q.map((u) => along(line, u, 1).p);
    P.detail(poly([...top, ...top.slice().reverse().map(([x, y], k) => [x, y + sag(q[1 - k])])]), i % 2 ? '#f58c7c' : '#ffc46e', { clip: cloth });
  }
  P.band(cloth, line.map(([x, y], i) => [x, y + sag(i / n) - 3]), () => 6, rgba('#8c4f9c', 0.2), { n: 1, blur: 1.5 });
  P.band(cloth, line.map(([x, y]) => [x, y + 1.4]), () => 2.6, rgba('#ffffff', 0.75), { n: 1 });
});
// (where its tassels hang, drawn live: index.js)
export const hammockHem = (f, n = 17) => Array.from({ length: n }, (_, i) => {
  const u = (i + 0.5) / n;
  const x = f.x0 + (f.x1 - f.x0) * u;
  return [x, lineY(f.pts, x) + sag(u), u];
});

// ---------- the top ----------
export const summitPiece = (f) => piece(`fp:summit:${f.x0}:${f.x1}:${f.y}`, [f.x0 - 5, f.y - 7, f.x1 + 5, f.y + 86], (P) => {
  shelf(P, f.x0, f.x1, f.y, 44, { seed: 6, melt: 22, T: { hi: '#e4e6ff', base: '#a9abec', deep: '#6f6ec8', ink: '#6663b4' } });
});
// the mirror pool sunk in it: the night sky in it, whatever the hour (its stars and the Tail Star are drawn live)
export const poolShape = (f, k = 0) => curve([[f.p0 + 2 + k, f.y - 1], [f.p0 + 30, f.y - 2], [(f.p0 + f.p1) / 2, f.y - 2.4], [f.p1 - 30, f.y - 2], [f.p1 - 2 - k, f.y - 1], [f.p1 - 8 - k, f.y + 12 - k], [f.p1 - 36, f.y + 24 - k], [(f.p0 + f.p1) / 2, f.y + 28 - k], [f.p0 + 36, f.y + 24 - k], [f.p0 + 8 + k, f.y + 12 - k]]);
export const poolPiece = (f) => piece(`fp:pool:${f.p0}:${f.p1}:${f.y}`, [f.p0 - 4, f.y - 6, f.p1 + 4, f.y + 32], (P) => {
  P.add(poolShape(f), '#f4f6ff', true, { lc: '#5554a8', lw: 1.4 });
  const w = poolShape(f, 3.4);
  P.detail(w, lin(0, f.y - 2, 0, f.y + 28, [[0, '#26286e'], [0.6, '#3d3a94'], [1, '#6a56b4']]));
  P.glow(w, (f.p0 + f.p1) / 2, f.y + 10, 46, '#b59cff', 0.5);
});
export const cloudPiece = (f) => piece(`fp:cloud:${f.x0}:${f.x1}:${f.y}`, [f.x0 - 22, f.y - 8, f.x1 + 22, f.y + 60], (P) => {
  const r = rng(41);
  const w = f.x1 - f.x0;
  const at = [];
  for (let i = 0; i <= 9; i++) {
    const u = i / 9;
    const s = 13 + 12 * Math.sin(Math.PI * u) + r() * 4;
    at.push([f.x0 + 2 + (w - 4) * u, f.y + s * 0.86 + 1, s]);
  }
  P.add(join(box(f.x0 + 4, f.y, f.x1 - 4, f.y + 24, 12), ...at.map(([x, y, s]) => ell(x, y, s * 1.15, s * 0.9))), lin(0, f.y, 0, f.y + 52, [[0, '#ffffff'], [0.45, '#f1efff'], [1, '#bdb6ee']]), true, { lc: '#7a76c0', lw: 1.5 });
  for (const [x, y, s] of at) P.stroke([0, 1, 2, 3, 4, 5].map((k) => [x + Math.cos(0.55 + k * 0.36) * s * 0.84, y + Math.sin(0.55 + k * 0.36) * s * 0.64]), rgba('#a9a1e4', 0.6), 1.5);
});

// The kinds of floor painted here (tests/frozenpeak.test.js: none is left without its art)
export const FLOOR_ART = ['foam', 'ledge', 'cube', 'block', 'room', 'roof', 'spray', 'hammock', 'summit', 'cloud'];
// every piece here, for the build check
export const icePieces = (L) => [...mountTiles(L).map((t) => mountPiece(L, t)), groundPiece(L, 0, STRIP), groundPiece(L, STRIP * 5, STRIP * 6), wavePiece(L), holePiece(L), ...L.FOAM.map(foamPiece), ...[...L.CUBES, ...L.BLOCKS].flatMap((c) => [cubeBack(L, c), cubeGlaze(L, c)]), ...L.LEDGES.map(ledgePiece), ...L.PORCH.map(ledgePiece), roofPiece(L), sprayPiece(L.SPRAY), hammockPiece(L.HAMMOCK), summitPiece(L.SUMMIT), poolPiece(L.SUMMIT), cloudPiece(L.CLOUD), ...FISH.map((_, k) => fishPiece(k))];
