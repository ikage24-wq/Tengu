// The cave itself: the shelves, the roof with the crack in it, the side walls, the floor with its agate, the great crystals,
// the ladders and the chains. Whatever shines in the dark has a second picture (`…Glow`) laid over it when the lights go out.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, mod, hash, rect, soft, crystal, cluster, brass, slate, word, ease, pick, edge, HOLE, PAIRS, ROCK, ICE, BRASS, AGATE, LIGHT, NEON, KINDS, O, NONE } from './paint.js';

export const DEEP = 108; // how far down a shelf goes at most, its crystals and all
const wave = (x, s) => 0.5 + 0.28 * Math.sin(x * 0.021 + s * 2.1) + 0.22 * Math.sin(x * 0.053 + s * 4.7);
// how deep a shelf is at x: thick where it leaves the wall, thin out at its free end
export function depthAt(x, w, wall, s) {
  const ends = wall < 0 ? (w - x) / 90 : wall > 0 ? x / 90 : Math.min(x, w - x) / 70;
  const root = wall < 0 ? 46 * ease(1 - x / 230) : wall > 0 ? 46 * ease(1 - (w - x) / 230) : 0;
  return (15 + 24 * wave(x, s) + root) * (0.34 + 0.66 * ease(ends)) + 5;
}
// what hangs under a shelf, and the odd one on top: the same list for both its pictures. Everything on one shelf keeps to
// the same two colours, in two or three good clumps with bare rock between them
export const famOf = (s) => PAIRS[Math.floor(s * 1.7) % PAIRS.length];
export function partsOf(w, wall, s) {
  const hang = [];
  for (let x = 50 + 60 * hash(s); x < w - 34; x += 170 + 110 * hash(s + x)) {
    const h = 30 + 18 * hash(s + x * 1.3);
    hang.push({ x, h, r: 13 + 6 * hash(s + x * 2.1), n: 5, s: s + x });
    if (hash(s + x * 0.7) > 0.45) hang.push({ x: x + 30 + 12 * hash(x), h: h * 0.5, r: 8, n: 3, s: s + x + 0.5 });
  }
  const tops = [];
  for (let x = 24 + 70 * hash(s + 4); x < w - 14; x += 130 + 150 * hash(s + x * 0.9)) tops.push({ x, h: 7 + 5 * hash(x + s), s: s + x, k: famOf(s)[Math.floor(2 * hash(x)) % 2] });
  return { hang, tops };
}
const outline = (w, wall, s) => {
  const under = [];
  for (let x = w; x >= 0; x -= 22) under.push([x, depthAt(x, w, wall, s)]);
  if (under.at(-1)[0] > 0) under.push([0, depthAt(0, w, wall, s)]);
  const [a, b] = [wall < 0 ? [[-60, 0]] : [[-5, 7], [0, 0]], wall > 0 ? [[w + 60, 0]] : [[w, 0], [w + 5, 7]]];
  return { pts: [...b, ...cr([...(wall > 0 ? [[w + 60, depthAt(w, w, wall, s) + 6]] : []), ...under, ...(wall < 0 ? [[-60, depthAt(0, w, wall, s) + 6]] : [])], false, 4), ...a], under };
};
// a hollow in the rock, crystal all the way round it, the low ones longest, and light lying in the middle of them
const hollow = (g, k) => poly(cr(Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * TAU; const r = 1 + 0.2 * (hash(g.s + i * 1.9) - 0.5); return [g.x + Math.cos(a) * (g.rx * r + k), g.y + Math.sin(a) * (g.ry * r + k)]; }), true, 5));
function geode(P, g, clip, neon) {
  const C = LIGHT[g.k];
  const hole = hollow(g, 0);
  const c = [].concat(clip, hole);
  if (!neon) {
    P.detail(hollow(g, 5), rgba(AGATE[3], 0.5), { clip });
    P.detail(hollow(g, 2.6), rgba(AGATE[0], 0.8), { clip });
    P.detail(hole, lin(0, g.y - g.ry, 0, g.y + g.ry, [[0, C[4]], [1, C[3]]]), { clip });
  }
  for (const ring of [0, 1]) for (let i = 0; i < 9; i++) {
    const a = ((i + ring * 0.5) / 9) * TAU + g.s; const q = 1 - 0.3 * ring; const [x, y] = [g.x + Math.cos(a) * g.rx * 1.1 * q, g.y + Math.sin(a) * g.ry * 1.12 * q];
    crystal(P, x, y, g.ry * (0.62 + 0.2 * hash(g.s + i)), g.ry * (0.62 + 0.5 * hash(g.s + i * 2.1) + 0.3 * Math.sin(a)) * (1 - 0.25 * ring), Math.atan2(g.x - x, -(g.y - y)) + 0.5 * (hash(g.s + i * 3.7 + ring) - 0.5), C, { seed: g.s + i + ring * 9, neon: neon ? g.k : null, clip: c, line: false });
  }
  if (neon) P.detail(hole, rad(g.x, g.y, g.rx * 0.9, [[0, rgba(NEON[g.k][0], 0.95)], [0.4, rgba(NEON[g.k][1], 0.75)], [1, rgba(NEON[g.k][1], 0.06)]]), { clip });
  if (!neon) P.detail(ell(g.x - g.rx * 0.1, g.y + g.ry * 0.1, g.rx * 0.5, g.ry * 0.5), rad(g.x - g.rx * 0.1, g.y + g.ry * 0.1, g.rx * 0.5, [[0, rgba('#ffffff', 0.7)], [1, rgba(C[0], 0)]]), { clip: c });
}
// a stripe of agate, thick here and thin there: `l` the line it hangs from, `k` how thick, `wx` where its x 0 is in the world
const stripe = (P, l, k, c, clip, wx = 0) => P.detail(poly([...l, ...l.slice().reverse().map(([x, y]) => [x, y + k * (0.72 + 0.4 * Math.sin((x + wx) * 0.017 + k) + 0.18 * Math.sin((x + wx) * 0.041 + k * 3))])]), c, { clip });
// the pale crust you walk on, `line` its top: broad cut facets, no two alike. `wx` as above
function crust(P, line, b, wx, g) {
  const k = (x) => Math.round((x + wx) / 10);
  const deepOf = (n) => 7 + 8 * hash(n * 0.53) * (mod(n, 3) === 0 ? 1 : 0.35);
  const low = line.map(([x, y]) => [x, y + deepOf(k(x))]);
  P.detail(poly([...line, ...low.slice().reverse().map(([x, y]) => [x, y + 5])]), rgba(ROCK[4], 0.4), { clip: b });
  P.detail(poly([...line.map(([x, y]) => [x, y - 3]), ...low.slice().reverse()]), g, { clip: b });
  for (let i = 2; i < low.length - 1; i++) { const n = k(low[i][0]); if (mod(n, 3)) continue; const w = hash(n * 1.7) > 0.5 ? 1 : 2; const [a, z] = [Math.max(0, i - w), Math.min(low.length - 1, i + 3 - w)]; P.detail(poly([line[a], low[i], low[a]]), rgba(ICE[3], 0.34), { clip: b }); P.detail(poly([line[a], line[z], low[i]]), rgba('#ffffff', 0.42), { clip: b }); }
  P.stroke(line.map(([x, y]) => [x, y + 1.6]), rgba('#ffffff', 0.95), 2, { clip: b });
}
const keyOf = (w, wall, s) => `${Math.round(w)}:${wall}:${s}`;
const boxOf = (w, wall) => [wall < 0 ? -40 : -14, -18, wall > 0 ? w + 40 : w + 14, DEEP + 26];
export const shelf = (w, wall, s) => piece(`cave:shelf:${keyOf(w, wall, s)}`, boxOf(w, wall), (P) => {
  const { hang, tops } = partsOf(w, wall, s);
  const fam = famOf(s);
  for (const h of hang) cluster(P, h.x, depthAt(h.x, w, wall, s) - 8, h.r, h.h, Math.PI, { seed: h.s, n: h.n, fam });
  for (const t of tops) crystal(P, t.x, 3, 5.4, t.h + 3, 0.5 * (hash(t.s) - 0.5), LIGHT[t.k], { seed: t.s, lw: 1.1 });
  const { pts } = outline(w, wall, s);
  const b = P.add(poly(pts), lin(0, 0, 0, 76, [[0, ROCK[2]], [0.45, ROCK[3]], [1, mixHex(ROCK[3], ROCK[4], 0.7)]]), true, { lw: 2 });
  const X = []; for (let x = wall < 0 ? -40 : 2; x <= (wall > 0 ? w + 40 : w - 2); x += 12) X.push(x);
  const down = (u, q = 0) => cr(X.map((x) => [x, 8 + (depthAt(clamp(x, 0, w), w, wall, s) - 8) * (u + 0.035 * Math.sin(x * 0.031 + q))]), false, 3);
  // light on the upper half of the rock, then the agate: broad soft stripes that follow the underside
  stripe(P, down(0.18, 1), 12, rgba(ROCK[1], 0.26), b);
  for (const [u, c, k, a] of [[0.5, AGATE[4], 5, 0.5], [0.62, AGATE[0], 3.4, 0.72], [0.7, AGATE[3], 5.6, 0.66], [0.84, AGATE[1], 3, 0.6]]) stripe(P, down(u, 2), k, rgba(c, a), b);
  const line = []; for (let x = -60; x <= w + 70; x += 10) line.push([x, 0]);
  crust(P, line, b, s * 10, lin(0, 0, 0, 15, [[0, ICE[0]], [0.35, ICE[1]], [0.8, ICE[2]], [1, mixHex(ICE[2], ICE[3], 0.6)]]));
}, O);
export const shelfGlow = (w, wall, s) => piece(`cave:glow:shelf:${keyOf(w, wall, s)}`, boxOf(w, wall), (P) => {
  const { hang, tops } = partsOf(w, wall, s);
  for (const h of hang) cluster(P, h.x, depthAt(h.x, w, wall, s) - 8, h.r, h.h, Math.PI, { seed: h.s, n: h.n, fam: famOf(s), neon: true });
  for (const t of tops) crystal(P, t.x, 3, 5.4, t.h + 3, 0.5 * (hash(t.s) - 0.5), LIGHT[t.k], { seed: t.s, neon: t.k });
  const b = poly(outline(w, wall, s).pts);
  P.stroke([[-60, 1], [w + 60, 1]], rgba(NEON.ice[0], 0.95), 1.5, { clip: b });
  // (the light of it going a little way down into the rock, deeper here than there)
  for (const [d, a] of [[16, 0.14], [9, 0.2], [4.5, 0.28]]) P.detail(poly([[-60, 0], [w + 60, 0], ...Array.from({ length: Math.ceil((w + 120) / 14) + 1 }, (_, k) => { const x = w + 60 - k * 14; return [x, d * (0.7 + 0.3 * Math.sin(x * 0.031 + s) + 0.24 * Math.sin(x * 0.083 + s * 2))]; })]), rgba(NEON[famOf(s)[0]][1], a), { clip: b });
}, NONE);

// what a clump of crystal does with daylight: splits it, a fan of every colour falling away from its tip at (0, 0)
export const spectrum = () => piece('cave:spectrum', [-10, -6, 96, 116], (P) => {
  ['rose', 'gold', 'mint', 'aqua', 'violet'].forEach((k, i) => { const a = 1.22 - i * 0.14; const q = (d, r) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; P.detail(poly([[0, 0], q(-0.085, 112), q(0.085, 112)]), rad(0, 0, 108, [[0, rgba(LIGHT[k][1], 0.2)], [0.25, rgba(LIGHT[k][1], 0.85)], [1, rgba(LIGHT[k][1], 0)]]), { blur: 1.6 }); });
}, NONE);

// a flat-topped crystal out between two shelves, held by the shelf on its west (dx across to it, dy down to its floor)
export const slab = (w, dx, dy) => piece(`cave:slab:${w}:${dx}:${dy}`, [-dx - 30, -22 + Math.min(0, dy), w + 12, Math.max(40, dy + 44)], (P) => {
  const [a, b] = [[w * 0.5, 15], [-dx - 12, dy + 22]];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  crystal(P, b[0], b[1], 19, l, Math.atan2(a[0] - b[0], -(a[1] - b[1])), ICE, { seed: w + dy });
  crystal(P, w * 0.7, 10, 13, 34, Math.PI - 0.2, LIGHT.aqua, { seed: w });
  crystal(P, w * 0.32, 10, 10, 26, Math.PI + 0.25, LIGHT.violet, { seed: w + 2 });
  slabTop(P, w);
}, O);
function slabTop(P, w) {
  const s = P.add(poly([[-4, 4], [2, 0], [w - 2, 0], [w + 4, 4], [w - 5, 17], [w * 0.5, 21], [5, 17]]), lin(0, 0, 0, 20, [[0, ICE[1]], [0.4, ICE[2]], [1, ICE[4]]]), true, { lw: 1.9 });
  P.detail(poly([[-4, 4], [2, 0], [w - 2, 0], [w + 4, 4]]), ICE[0], { clip: s });
  for (const u of [0.22, 0.5, 0.74]) P.stroke([[w * u, 4], [w * u + (u - 0.5) * -8, 19]], rgba('#ffffff', 0.7), 1.2, { clip: s });
  P.detail(poly([[w * 0.74, 4], [w + 4, 4], [w - 5, 17], [w * 0.7, 20]]), rgba(ICE[4], 0.5), { clip: s });
}
export const slabGlow = (w) => piece(`cave:glow:slab:${w}`, [-8, -6, w + 8, 26], (P) => { P.detail(poly([[-4, 4], [2, 0], [w - 2, 0], [w + 4, 4], [w - 5, 17], [w * 0.5, 21], [5, 17]]), lin(0, 0, 0, 20, [[0, rgba(NEON.ice[0], 0.95)], [0.3, rgba(NEON.ice[1], 0.8)], [1, rgba(NEON.ice[2], 0.25)]])); }, NONE);
// the crystal you fish off: its root in the bank, its end out over the water
export const dock = (w) => piece(`cave:dock:${w}`, [-24, -14, w + 16, 46], (P) => {
  crystal(P, w * 0.16, 40, 20, 34, -0.3, LIGHT.aqua, { seed: 4 });
  crystal(P, w * 0.3, 42, 14, 30, 0.4, LIGHT.mint, { seed: 9 });
  const s = P.add(poly([[-18, 18], [-2, 0], [w - 6, 0], [w + 10, 9], [w - 4, 16], [w * 0.4, 24]]), lin(0, 0, 0, 24, [[0, ICE[1]], [0.45, ICE[2]], [1, ICE[4]]]), true, { lw: 1.9 });
  P.detail(poly([[-2, 0], [w - 6, 0], [w + 10, 9], [0, 7]]), ICE[0], { clip: s });
  P.stroke([[0, 7], [w + 10, 9]], rgba('#ffffff', 0.9), 1.3, { clip: s });
  for (const u of [0.2, 0.44, 0.68]) P.stroke([[w * u, 8], [w * u - 6, 22]], rgba(ICE[5], 0.35), 1.2, { clip: s });
}, O);

// ---------- the great crystals ----------
// (they stand behind the ledges: a little of the cave's own haze in all of it)
const BEAMS = ['#eefbfa', '#cdebf0', '#a6d4e2', '#80b6d0', '#6298c0', '#4c7cae'];
export const LONG = 220; // one stretch of a great crystal
const beamC = (c) => { const L = LIGHT[c]; return c === 'ice' ? BEAMS : L.map((v, i) => mixHex(v, BEAMS[i], 0.58)); };
const beamEdge = (C) => mixHex(C[4], C[5], 0.5);
// its long faces, lit from above: [from, to, colour at one edge, at the other]
const FACES = [[-0.5, -0.27, 2, 1], [-0.27, 0.16, 1, 2], [0.16, 0.5, 3, 4]];
// a stretch lying along x, its middle line y = 0
export const beam = (w, c, k) => piece(`cave:beam:${w}:${c}:${k}`, [0, -w / 2 - 2, LONG, w / 2 + 2], (P) => {
  const C = beamC(c);
  const b = rect(-40, -w / 2, LONG + 80, w);
  for (const [u0, u1, i, j] of FACES) P.detail(rect(-40, u0 * w, LONG + 80, (u1 - u0) * w + 0.6), lin(0, u0 * w, 0, u1 * w, [[0, C[i]], [1, C[j]]]));
  // veils hanging in it, where it stopped growing for a hundred years and went on again: each a soft cut plane right across
  for (let n = 0; n < 2; n++) { const x = 34 + 100 * n + 26 * hash(k * 3 + n * 4.4); const d = w * (0.3 + 0.3 * hash(n + k)); P.detail(poly([[x, -w * 0.27], [x + d * 0.7, -w * 0.5], [x + d * 0.7 + 22, -w * 0.5], [x + 30, -w * 0.27], [x + 30 + d * 0.5, w * 0.16], [x + 6 + d * 0.5, w * 0.16]]), lin(x, 0, x + 40, 0, [[0, rgba('#ffffff', 0.34)], [1, rgba('#ffffff', 0.02)]]), { clip: b }); P.detail(poly([[x + 6 + d * 0.5, w * 0.16], [x + 30 + d * 0.5, w * 0.16], [x + d * 0.2 + 20, w * 0.5], [x + d * 0.2, w * 0.5]]), rgba(C[2], 0.3), { clip: b }); }
  // and a long slow streak or two of light
  for (let n = 0; n < 3; n++) { const x = 20 + (LONG - 120) * hash(k * 7 + n * 1.9); const y = w * [-0.39, -0.08, 0.06][n]; const l = 50 + 40 * hash(n + k); P.detail(poly(ribbon([[x, y], [x + l / 2, y], [x + l, y]], (u) => 1.6 * Math.sin(Math.PI * clamp(u, 0.02, 0.98)), { n: 8 })), rgba('#ffffff', 0.55), { clip: b }); }
  for (const [u, a] of [[-0.27, 0.8], [0.16, 0.36]]) P.stroke([[-40, u * w], [LONG + 40, u * w]], rgba('#ffffff', a), 1.5);
  for (const q of [-1, 1]) P.stroke([[-40, (q * w) / 2], [LONG + 40, (q * w) / 2]], beamEdge(C), 1.5);
}, NONE);
export const beamTip = (w, c) => piece(`cave:beamtip:${w}:${c}`, [-w * 1.05 - 4, -w / 2 - 3, 30, w / 2 + 3], (P) => {
  const C = beamC(c);
  const [ax, ay] = [-w * 1.0, -w * 0.08];
  const all = P.add(poly([[90, -w / 2], [-w * 0.2, -w / 2], [ax, ay], [-w * 0.34, w / 2], [90, w / 2]]), C[2], true, { lw: 1.5, lc: beamEdge(C) });
  for (const [u0, u1, i, j] of FACES) P.detail(poly([[94, u0 * w], [-w * (0.2 + 0.1 * (u0 + 0.5)), u0 * w], [ax, ay], [-w * (0.2 + 0.1 * (u1 + 0.5)), u1 * w + 0.6], [94, u1 * w + 0.6]]), lin(0, u0 * w, 0, u1 * w, [[0, C[i]], [1, C[j]]]), { clip: all });
  for (const u of [-0.27, 0.16]) P.stroke([[60, u * w], [-w * (0.2 + 0.1 * (u + 0.5)), u * w], [ax, ay]], rgba('#ffffff', u < 0 ? 0.85 : 0.5), 1.6, { clip: all });
  P.detail(poly([[-w * 0.223, -w * 0.27], [ax, ay], [-w * 0.2, -w / 2]]), rgba('#ffffff', 0.5), { clip: all });
}, O);
// the same with the lights out, `len` long, drawn live in one go: lit along its edges, faint between
export function beamShine(ctx, w, c, len, a) {
  const N = NEON[c];
  const [tx, ty] = [0, -w * 0.08];
  const g = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
  for (const [u, k, q] of [[0, 1, 0.6], [0.3, 2, 0.34], [0.7, 2, 0.12], [1, 2, 0.42]]) g.addColorStop(u, rgba(N[k], q * a));
  const path = () => { ctx.beginPath(); ctx.moveTo(len, -w / 2); ctx.lineTo(w * 0.8, -w / 2); ctx.lineTo(tx, ty); ctx.lineTo(w * 0.66, w / 2); ctx.lineTo(len, w / 2); };
  path(); ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); ctx.moveTo(w * 0.8, -w / 2); ctx.lineTo(tx, ty); ctx.lineTo(w * 0.77, -w * 0.27); ctx.fillStyle = rgba(N[0], 0.5 * a); ctx.fill();
  ctx.lineJoin = 'round';
  path(); ctx.strokeStyle = rgba(N[0], a); ctx.lineWidth = 1.9; ctx.stroke();
  for (const [u, k] of [[-0.27, 0.8], [0.16, 0.5]]) { ctx.beginPath(); ctx.moveTo(len, u * w); ctx.lineTo(w * (0.8 - 0.1 * (u + 0.5)), u * w); ctx.lineTo(tx, ty); ctx.strokeStyle = rgba(N[1], k * a); ctx.lineWidth = 1.2; ctx.stroke(); }
}

// ---------- the roof and the walls ----------
export const SPAN = 320;
// the roof's underside at x: it comes down in lumps, and goes up into the crack
export function roofY(x, crack, base) {
  const y = base + 26 * Math.sin(x * 0.011 + 1) + 14 * Math.sin(x * 0.027) + 6 * Math.sin(x * 0.071);
  if (!crack) return y;
  const d = Math.min(x - crack.x, crack.x + crack.w - x);
  return d < -60 ? y : lerp(y, -60, ease((d + 60) / 90));
}
export const roofParts = (i, crack, base) => { const out = []; for (let x = i * SPAN + 24; x < (i + 1) * SPAN - 10; x += 66 + 96 * hash(x)) { const y = roofY(x, crack, base); if (y > 46 && !(crack && x > crack.x - 46 && x < crack.x + crack.w + 46)) out.push({ x: x - i * SPAN, y: y - 8, h: 28 + 48 * hash(x * 1.7) ** 1.6, r: 12 + 8 * hash(x * 2.1), s: x, fam: PAIRS[Math.floor(x / 430) % PAIRS.length] }); } return out; };
export const roof = (i, crack, base) => piece(`cave:roof:${i}:${crack?.x}:${crack?.w}:${base}`, [-30, -12, SPAN + 30, base + 130], (P) => {
  for (const q of roofParts(i, crack, base)) cluster(P, q.x, q.y, q.r, q.h, Math.PI, { seed: q.s, n: 5, fam: q.fam });
  const l = [];
  for (let x = -72; x <= SPAN + 72; x += 12) l.push([x, roofY(x + i * SPAN, crack, base)]);
  const b = poly([[-72, -90], [SPAN + 72, -90], ...l.slice().reverse()]);
  P.detail(b, lin(0, 0, 0, base + 40, [[0, ROCK[4]], [1, ROCK[3]]]));
  for (const [d, c, k, a] of [[-34, AGATE[1], 3, 0.5], [-26, AGATE[3], 6, 0.6], [-17, AGATE[0], 3.4, 0.6], [-11, AGATE[4], 5, 0.5]]) stripe(P, l.map(([x, y]) => [x, y + d + 4 * Math.sin((x + i * SPAN) * 0.021 + d)]), k, rgba(c, a), b, i * SPAN);
  stripe(P, l.map(([x, y]) => [x, y - 62 + 8 * Math.sin((x + i * SPAN) * 0.013)]), 14, rgba(ROCK[2], 0.3), b, i * SPAN);
  P.stroke(l, edge(ROCK[3]), 1.5);
}, NONE);
export const roofGlow = (i, crack, base) => piece(`cave:glow:roof:${i}:${crack?.x}:${crack?.w}:${base}`, [-30, -12, SPAN + 30, base + 130], (P) => { for (const q of roofParts(i, crack, base)) cluster(P, q.x, q.y, q.r, q.h, Math.PI, { seed: q.s, n: 5, fam: q.fam, neon: true }); }, NONE);
// what you see up through the crack, `w` wide: sky, and the far side of the hole with the garden's grass along the top of it
// (it curls up behind the near roof at both ends)
const curl = (x, w) => ease(clamp(Math.min(x + 58, w + 58 - x) / 84, 0, 1));
export const opening = (w) => piece(`cave:b:opening:${w}`, [-70, 0, w + 70, 250], (P) => {
  const farY = (x) => lerp(40, 152 + 9 * Math.sin(x * 0.02 + 1) + 5 * Math.sin(x * 0.057), curl(x, w));
  const X = Array.from({ length: Math.ceil((w + 260) / 13) + 1 }, (_, i) => -130 + i * 13);
  P.detail(poly([[-130, -40], [w + 130, -40], ...X.map((x) => [x, farY(x) + 8]).reverse()]), lin(0, 40, 0, 160, [[0, '#6cc4ff'], [0.6, '#c4ecff'], [1, '#fff4d4']]));
  const low = X.map((x) => [x, farY(x) + (33 + 10 * Math.sin(x * 0.031 + 2) + 6 * Math.sin(x * 0.083)) * curl(x, w)]);
  for (let x = 44; x < w - 34; x += 46 + 40 * hash(x)) cluster(P, x, farY(x) + 34 + 10 * Math.sin(x * 0.031 + 2), 8, 18 + 26 * hash(x * 1.3), Math.PI, { seed: x, n: 4, lw: 1.2 });
  const b = poly([...X.map((x) => [x, farY(x)]), ...low.slice().reverse()]);
  P.detail(b, lin(0, 146, 0, 206, [[0, '#e8d8b4'], [0.3, ROCK[1]], [1, ROCK[4]]]));
  for (const [u, c, k] of [[0.36, AGATE[1], 3], [0.5, AGATE[5], 5], [0.64, AGATE[3], 3]]) P.stroke(X.map((x, i) => [x, lerp(farY(x), low[i][1], u)]), rgba(c, 0.75), k, { clip: b });
  P.stroke(low, edge(ROCK[3]), 1.4);
  P.stroke(X.map((x) => [x, farY(x) + 2]), '#4ca464', 9); P.stroke(X.map((x) => [x, farY(x) - 1]), '#9ce07c', 4);
  for (let x = -60; x < w + 60; x += 7) { const l = 8 + 16 * hash(x * 1.1); P.detail(poly([[x - 2.6, farY(x) + 2], [x + 2.6, farY(x) + 2], [x + 4 * (hash(x) - 0.5), farY(x) + 4 + l]]), hash(x * 3) > 0.5 ? '#4ca464' : '#7ccc70'); P.detail(poly([[x - 2, farY(x)], [x + 2, farY(x)], [x + 5 * (hash(x * 2) - 0.5), farY(x) - 4 - l * 0.5]]), '#8cd878'); }
  for (let x = 4; x < w; x += 31 + 30 * hash(x)) { const y = farY(x) - 8 - 9 * hash(x * 2); P.stroke([[x, farY(x)], [x, y]], '#4ca464', 1.4); for (let q = 0; q < 5; q++) P.detail(ell(x + Math.cos(q * 1.257) * 3, y + Math.sin(q * 1.257) * 3, 2.5, 2.1), ['#ffffff', '#ffc4dc', '#fff0a0'][Math.floor(hash(x * 5) * 3)]); P.detail(ell(x, y, 1.7, 1.7), '#ffc040'); }
}, NONE);
// what grows over the edge of the crack: the Sky Garden's grass, and a few of its flowers leaning in to look
// (it follows the edge of the hole round, thickest where the garden is and down to a few blades at the lip; `s` 1 its west
// side, 2 its east; x measured from that side of the crack)
const lipAt = (s, crack) => crack.x + (s === 1 ? 0 : crack.w);
export const turf = (s, crack, base) => piece(`cave:turf:${s}:${crack.x}:${crack.w}:${base}`, [-96, -20, 96, 196], (P) => {
  const d = s === 1 ? 1 : -1; const e = lipAt(s, crack);
  const l = Array.from({ length: 30 }, (_, i) => { const x = d * (-60 + i * 3.4); return [x, roofY(e + x, crack, base) + 1]; }).filter(([, y]) => y > -70);
  const n = l.length;
  const under = l.map(([x, y], i) => { const u = i / (n - 1); return [x + d * 13 * u ** 0.6, y + 3 + 9 * u ** 0.7 + 2.4 * Math.sin(i * 1.3)]; });
  const over = l.map(([x, y], i) => [x - d * 11 * (i / (n - 1)) ** 0.5, y - 3 - 2 * Math.sin(i * 0.9 + s)]);
  for (const back of [true, false]) for (let i = back ? 2 : 1; i < n - 1; i += 2) { const u = i / (n - 1); const [x, y] = under[i]; const h = (9 + 24 * hash(s * 5 + i)) * (0.45 + 0.7 * u) * (back ? 1.25 : 1); P.add(poly(ribbon(cr([[x, y - 7], [x + d * (2 + 3 * hash(i)), y + h * 0.5], [x + d * 7 * hash(i * 3 + s), y + h]], false, 5), (q) => 2.8 * (1 - q * 0.9), { n: 5 })), back ? '#4c9c68' : i % 3 ? '#74c06c' : '#aee07c', true, { lw: 1.2, lc: '#3f8064' }); }
  const b = P.add(poly([...over, ...under.slice().reverse()]), lin(0, 0, 0, 150, [[0, '#9cd874'], [0.6, '#64b068'], [1, '#478f66']]), true, { lw: 1.8, lc: '#3f8064' });
  P.stroke(l.map(([x, y]) => [x + d * 1, y - 1]), rgba('#d4f49c', 0.75), 2.2, { clip: b });
}, O);
// where its flowers hang from, and one of them
export const blooms = (s, crack, base) => [[-34, 0], [-12, 1], [8, 2]].map(([x, k]) => { const q = (s === 1 ? 1 : -1) * x; return { x: lipAt(s, crack) + q, y: roofY(lipAt(s, crack) + q, crack, base) + 8, k: k + s }; });
export const bloom = (k) => piece(`cave:turfbloom:${k}`, [-10, -4, 12, 34 + (k % 3) * 7], (P) => {
  const y = 20 + (k % 3) * 7;
  P.stroke(cr([[0, 0], [3, y * 0.6], [0, y]], false, 5), '#3c8460', 1.8);
  for (let q = 0; q < 5; q++) P.add(ell(Math.cos(q * 1.257) * 4.6, y + 3 + Math.sin(q * 1.257) * 4.6, 3.6, 3), ['#ffffff', '#ffc8dc', '#fff0a0'][k % 3], true, { lw: 0.9, lc: '#b892b4' });
  P.detail(ell(0, y + 3, 2.6, 2.6), '#ffcf50');
}, O);
// a side wall, 320 of it, its edge toward the cave at x = edge
export const wallX = (y, d) => 22 + 10 * Math.sin(y * 0.014 + d * 2) + 6 * Math.sin(y * 0.041 + d);
export const wall = (j, d) => piece(`cave:wall:${j}:${d}`, d < 0 ? [-2, -30, 66, SPAN + 30] : [-66, -30, 2, SPAN + 30], (P) => {
  const X = (v) => -d * v;
  const l = [];
  for (let y = -72; y <= SPAN + 72; y += 14) l.push([X(wallX(y + j * SPAN, d)), y]);
  for (let y = 40 + 40 * hash(j + d); y < SPAN - 20; y += 150 + 90 * hash(y + j)) cluster(P, X(wallX(y + j * SPAN, d) - 6), y, 11, 30, -d * (Math.PI / 2 + 0.2), { seed: y + j * 7 + d, n: 5, fam: PAIRS[(j + 2) % PAIRS.length] });
  const b = poly([[X(-40), -72], ...l, [X(-40), SPAN + 72]]);
  P.detail(b, lin(0, 0, X(36), 0, [[0, ROCK[4]], [1, ROCK[3]]]));
  for (const [q, c, k] of [[-9, AGATE[4], 4], [-14, AGATE[0], 2.4], [-19, AGATE[3], 4]]) P.stroke(l.map(([x, y]) => [x + X(q + 2 * Math.sin((y + j * SPAN) * 0.023 + q)), y]), rgba(c, 0.55), k, { clip: b });
  P.stroke(l, edge(ROCK[3]), 1.5);
}, NONE);

// ---------- the floor ----------
// One stretch of it: `prof` the line you walk along, `deep` how far down the world goes, `pond` the lake's [x0, x1, y]
// (its bed is in the profile already). Every stripe is measured from that line; whatever's scattered goes by `id`, the
// stretch's own x in the world.
const yOn = (prof, x) => { for (let i = 1; i < prof.length; i++) if (x <= prof[i][0]) return lerp(prof[i - 1][1], prof[i][1], (x - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0] || 1)); return prof.at(-1)[1]; };
// how the stripes in the rock wander, by x in the world
export const bob = (x, n) => 4 * Math.sin(x * 0.02 + n) + 2.4 * Math.sin(x * 0.053 + n * 2.1);
// what's shut up in the rock: one thing to a stretch, a split full of crystal or a shell out of some older sea
export const buried = (id, w, deep, prof) => { const k = Math.round(id / w); const x = w * (0.36 + 0.28 * hash(id * 0.7)); const y0 = yOn(prof, x); const room = deep - y0; const r = 13 + 5 * hash(id * 1.3); return [{ x, y: y0 + Math.min(room - r - 12, 58 + (room - 100) * (0.2 + 0.5 * hash(id * 0.9))), t: k % 3 === 2 ? 'shell' : 'geode', s: id * 0.37, r, k: PAIRS[k % PAIRS.length][0] }]; };
export const ground = (id, prof, w, top, deep) => piece(`cave:ground:${id}:${Math.round(w)}:${Math.round(deep)}:${prof.map((e) => e.join(',')).join(';')}`, [-2, top - 16, w + 2, deep], (P) => {
  const line = [];
  for (let x = -60 - mod(id, 10); x <= w + 70; x += 10) line.push([x, yOn(prof, x)]); // (on the world's own tens, so two stretches' edges agree)
  const b = poly([...line, [w + 60, deep + 40], [-60, deep + 40]]);
  // (shaded from the same height in every stretch, hill or no hill: from its own top, two that met showed a line between)
  P.detail(b, lin(0, 0, 0, deep, [[0, ROCK[2]], [0.34, ROCK[3]], [1, ROCK[4]]]));
  for (const [d, c, k, a] of [[17, ROCK[1], 12, 0.24], [30, AGATE[4], 6, 0.5], [39, AGATE[0], 4, 0.7], [46, AGATE[3], 8, 0.62], [57, AGATE[1], 4, 0.55], [84, ROCK[2], 13, 0.4], [108, AGATE[4], 7, 0.36], [118, AGATE[3], 5, 0.34], [146, ROCK[2], 12, 0.3]]) stripe(P, line.map(([x, y]) => [x, y + d + bob(x + id, Math.floor(d / 26))]), k, rgba(c, a), b, id);
  for (const q of buried(id, w, deep, prof)) if (q.t === 'geode') geode(P, { x: q.x, y: q.y, rx: q.r * 1.3, ry: q.r, k: q.k, s: q.s }, b, false); else shell(P, q, b, false);
  crust(P, line, b, id, lin(0, 0, 0, 70, [[0, ICE[1]], [1, ICE[2]]]));
  P.stroke(line, edge(ICE[3]), 1.5);
}, NONE);
// a shell turned to stone a long time ago, curled up
function shell(P, { x, y, r, s }, clip, neon) {
  const a0 = s * 3;
  const l = Array.from({ length: 44 }, (_, i) => { const u = i / 43; const a = a0 + u * 14; return [x + Math.cos(a) * r * (1 - u * 0.92), y + Math.sin(a) * r * (1 - u * 0.92)]; });
  const N = NEON[pick(['mint', 'rose', 'aqua'], s)];
  if (neon) { P.stroke(l, rgba(N[2], 0.5), 5, { clip }); P.stroke(l, N[0], 1.6, { clip }); for (let k = 3; k < 30; k += 2) P.stroke([l[k], [lerp(l[k][0], x, 0.24), lerp(l[k][1], y, 0.24)]], rgba(N[1], 0.85), 1.2, { clip }); return; }
  P.detail(ell(x, y, r * 1.06, r * 1.06), lin(0, y - r, 0, y + r, [[0, mixHex(AGATE[0], ROCK[1], 0.3)], [1, mixHex(AGATE[1], ROCK[2], 0.5)]]), { clip });
  P.stroke(l, rgba(ROCK[3], 0.6), 1.4, { clip });
  for (let k = 3; k < 30; k += 2) P.stroke([l[k], [lerp(l[k][0], x, 0.24), lerp(l[k][1], y, 0.24)]], rgba(ROCK[3], 0.32), 1, { clip });
}
export const groundGlow = (id, prof, w, top, deep) => piece(`cave:glow:ground:${id}:${Math.round(w)}:${Math.round(deep)}:${prof.map((e) => e.join(',')).join(';')}`, [-2, top - 16, w + 2, deep], (P) => {
  const line = [];
  for (let x = -60 - mod(id, 10); x <= w + 70; x += 10) line.push([x, yOn(prof, x)]); // (on the world's own tens, so two stretches' edges agree)
  const b = poly([...line, [w + 60, deep + 40], [-60, deep + 40]]);
  for (const q of buried(id, w, deep, prof)) if (q.t === 'geode') geode(P, { x: q.x, y: q.y, rx: q.r * 1.3, ry: q.r, k: q.k, s: q.s }, b, true); else shell(P, q, b, true);
  P.stroke(line.map(([x, y]) => [x, y + 1]), rgba(NEON.ice[0], 0.9), 1.6, { clip: b });
  for (const [d, a] of [[18, 0.12], [10, 0.18], [5, 0.26]]) P.detail(poly([...line, ...line.slice().reverse().map(([x, y]) => [x, y + d * (0.7 + 0.3 * Math.sin((x + id) * 0.031) + 0.24 * Math.sin((x + id) * 0.083))])]), rgba(NEON.aqua[1], a), { clip: [b, rect(0, top - 20, w, deep + 60)] });
}, NONE);

// ---------- ladders and chains ----------
export const ladder = (h) => piece(`cave:ladder:${h}`, [-17, -16, 17, h + 2], (P) => {
  for (const s of [-1, 1]) { const r = rect(s * 10 - 2, -12, 4, h + 13); brass(P, r, [s * 10 - 2, 0, s * 10 + 2, 0], { across: true, lw: 1.7 }); P.add(ell(s * 10, -13, 3.4, 3.4), BRASS[1], true, { lw: 1.5 }); }
  for (let y = 10; y < h - 4; y += 16) { const r = P.add(poly([[-13, y], [-9, y - 3], [9, y - 3], [13, y], [9, y + 3], [-9, y + 3]]), ICE[2], true, { lw: 1.6, lc: ICE[4] }); P.detail(poly([[-13, y], [-9, y - 3], [9, y - 3], [13, y]]), ICE[1], { clip: r }); P.detail(poly([[-13, y], [13, y], [9, y + 3], [-9, y + 3]]), rgba(ICE[3], 0.8), { clip: r }); P.stroke([[-8, y - 1.5], [6, y - 1.5]], '#ffffff', 1, { clip: r }); }
}, O);
// a chain with a plug on the end of it
export const chain = (h) => piece(`cave:chain:${h}`, [-12, -6, 12, h + 2], (P) => {
  // (long brass rods hooked end to end, a cuff over each join: no beads in a row, and no holes)
  P.add(rect(-1.9, -2, 3.8, h - 28), lin(-2, 0, 2, 0, [[0, BRASS[1]], [0.35, '#fff0c0'], [1, BRASS[3]]]), true, { lw: 1.4 });
  for (let y = 22; y < h - 48; y += 44) { const c = P.add(soft(-3.8, y - 5, 7.6, 10, 2.6), lin(-4, 0, 4, 0, [[0, BRASS[1]], [0.3, '#fff0c0'], [1, BRASS[3]]]), true, { lw: 1.4 }); P.stroke([[-4, y], [4, y]], rgba(BRASS[4], 0.5), 1, { clip: c }); }
  P.add(ell(0, h - 30, 6, 6), rad(-2, h - 32, 8, [[0, '#fff4cc'], [0.45, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1.5 });
}, O);
export const plug = () => piece('cave:plug', [-19, -4, 19, 24], (P) => {
  brass(P, soft(-5, -3, 10, 8, 2), [-5, 0, 5, 0], { across: true });
  P.add(poly([[-15, 4], [15, 4], [11, 20], [-11, 20]]), lin(0, 4, 0, 20, [[0, '#586c80'], [0.4, '#384a60'], [1, '#222f42']]), true, { lw: 2 });
  P.add(soft(-17, 3, 34, 5.4, 2.6), '#7088a0', true, { lw: 1.8 });
  P.stroke([[-9, 11], [-7, 18]], rgba('#ffffff', 0.5), 2);
}, O);
// the tag on it
export const TAGS = { 1: 'PLUG', 2: 'SPARE', 3: 'SPARE SPARE' };
export const tag = (n) => piece(`cave:tag:${n}`, [-46, -8, 46, 24], (P) => { const s = TAGS[n] ?? 'PLUG'; slate(P, [s], s.length > 6 ? 78 : s.length * 10 + 8, 0, 15, 7.4, { lw: 1.6 }); }, O);
export const tagGlow = (n) => piece(`cave:glow:tag:${n}`, [-46, -8, 46, 24], (P) => word(P, TAGS[n] ?? 'PLUG', 0, 11.2, 7.4, { neon: 'ice' }), NONE);

// ---------- walking on a pipe ----------
export const PIPE = 15; // half its thickness
export const pipeBack = (w) => piece(`cave:pipeback:${w}`, [-46, -4, w + 46, PIPE * 2 + 10], (P) => {
  // (a thinner one goes on into the shelf at each end)
  P.add(rect(-44, PIPE - 6, w + 88, 12), lin(0, PIPE - 6, 0, PIPE + 6, [[0, BRASS[1]], [0.3, BRASS[0]], [0.6, BRASS[2]], [1, BRASS[4]]]), true, { lw: 2 });
  P.add(soft(0, 0, w, PIPE * 2, 8), '#2f5a80', true, { lw: 1.5, lc: '#5688a8' });
}, O);
export const pipeFront = (w) => piece(`cave:pipefront:${w}`, [-8, -4, w + 8, PIPE * 2 + 10], (P) => {
  const b = soft(1, 1, w - 2, PIPE * 2 - 2, 7);
  P.detail(b, lin(0, 0, 0, PIPE * 2, [[0, rgba('#ffffff', 0.85)], [0.1, rgba('#ffffff', 0.3)], [0.4, rgba('#d8f6ff', 0.04)], [0.8, rgba('#4c8cb0', 0.1)], [1, rgba('#2c5680', 0.4)]]));
  for (let x = 20; x < w - 30; x += 64) P.stroke([[x, 7], [x + 34, 7]], rgba('#ffffff', 0.8), 2, { clip: b });
  P.stroke([[8, PIPE * 2 - 5], [w - 8, PIPE * 2 - 5]], rgba('#ffffff', 0.35), 1.4, { clip: b });
  const n = Math.max(2, Math.round(w / 118));
  for (let i = 0; i <= n; i++) { const x = lerp(4, w - 4, i / n); brass(P, soft(x - 6, -1.4, 12, PIPE * 2 + 3, 2.4), [0, 0, 0, PIPE * 2], { lw: 2 }); P.stroke([[x, 3], [x, PIPE * 2 - 3]], rgba(BRASS[3], 0.7), 1.4); }
}, O);

export const rockPieces = () => [dock(112), plug(), spectrum(), tag(1), tag(2), tag(3), bloom(0), bloom(1), bloom(2), slabGlow(72)];
