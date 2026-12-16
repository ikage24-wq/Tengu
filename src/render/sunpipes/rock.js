// The cave itself: the shelves, the roof with the crack in it, the side walls, the floor with its agate, the great crystals,
// the ladders and the chains. Whatever shines in the dark has a second picture (`…Glow`) laid over it when the lights go out.
import { TAU, piece, poly, ell, cr, ribbon, lin, rgba, mixHex, lerp, clamp, mod, hash, rect, soft, crystal, cluster, brass, slate, word, ease, pick, INK, ROCK, ICE, BRASS, AGATE, LIGHT, NEON, KINDS, O, NONE } from './paint.js';

export const DEEP = 108; // how far down a shelf goes at most, its crystals and all
const wave = (x, s) => 0.5 + 0.28 * Math.sin(x * 0.021 + s * 2.1) + 0.22 * Math.sin(x * 0.053 + s * 4.7);
// how deep a shelf is at x: thick where it leaves the wall, thin out at its free end
export function depthAt(x, w, wall, s) {
  const ends = wall < 0 ? (w - x) / 90 : wall > 0 ? x / 90 : Math.min(x, w - x) / 70;
  const root = wall < 0 ? 46 * ease(1 - x / 230) : wall > 0 ? 46 * ease(1 - (w - x) / 230) : 0;
  return (15 + 24 * wave(x, s) + root) * (0.34 + 0.66 * ease(ends)) + 5;
}
// what hangs under a shelf, and what's hollow in it: the same list for both its pictures
function partsOf(w, wall, s) {
  const hang = [];
  for (let x = 34 + 30 * hash(s); x < w - 26; x += 62 + 74 * hash(s + x)) hang.push({ x, h: 16 + 26 * hash(s + x * 1.3), r: 8 + 7 * hash(s + x * 2.1), n: 3 + Math.floor(3 * hash(s + x * 0.7)), s: s + x });
  const geodes = [];
  for (let x = 120 + 80 * hash(s + 2); x < w - 60; x += 220 + 160 * hash(s + x * 0.31)) { const d = depthAt(x, w, wall, s); if (d > 32) geodes.push({ x, y: 10 + d * 0.42, rx: 19 + 13 * hash(x), ry: Math.min(d * 0.28, 12), k: pick(KINDS, s + x), s: s + x }); }
  const tops = [];
  for (let x = 18 + 50 * hash(s + 4); x < w - 14; x += 70 + 120 * hash(s + x * 0.9)) tops.push({ x, h: 6 + 6 * hash(x + s), s: s + x, k: pick(KINDS, x * 0.3 + s) });
  return { hang, geodes, tops };
}
const outline = (w, wall, s) => {
  const under = [];
  for (let x = w; x >= 0; x -= 22) under.push([x, depthAt(x, w, wall, s)]);
  if (under.at(-1)[0] > 0) under.push([0, depthAt(0, w, wall, s)]);
  const [a, b] = [wall < 0 ? [[-60, 0]] : [[-5, 7], [0, 0]], wall > 0 ? [[w + 60, 0]] : [[w, 0], [w + 5, 7]]];
  return { pts: [...b, ...cr([...(wall > 0 ? [[w + 60, depthAt(w, w, wall, s) + 6]] : []), ...under, ...(wall < 0 ? [[-60, depthAt(0, w, wall, s) + 6]] : [])], false, 4), ...a], under };
};
// a hollow with crystals growing in from its edge
function geode(P, g, clip, neon) {
  if (!neon) {
    for (const [k, c] of [[1.5, AGATE[1]], [1.34, AGATE[3]], [1.2, AGATE[0]], [1.08, AGATE[4]]]) P.detail(ell(g.x, g.y, g.rx * k + 2, g.ry * k + 2), c, { clip });
    P.detail(ell(g.x, g.y, g.rx, g.ry), lin(0, g.y - g.ry, 0, g.y + g.ry, [[0, LIGHT[g.k][5]], [1, LIGHT[g.k][4]]]), { clip });
  }
  const hole = ell(g.x, g.y, g.rx + (neon ? 0 : 1), g.ry + (neon ? 0 : 1));
  const n = Math.round(g.rx * 0.62);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const [x, y] = [g.x + Math.cos(a) * g.rx, g.y + Math.sin(a) * g.ry]; crystal(P, x, y, 5.4, g.ry * (0.6 + 0.4 * hash(g.s + i)), Math.atan2(g.x - x, -(g.y - y)), LIGHT[g.k], { seed: g.s + i, neon: neon ? g.k : null, lw: 0.9, clip: [].concat(clip, hole), line: false }); }
  if (!neon) P.stroke(Array.from({ length: 25 }, (_, i) => [g.x + Math.cos((i / 24) * TAU) * g.rx, g.y + Math.sin((i / 24) * TAU) * g.ry]), rgba(INK, 0.6), 1.2, { clip });
}
const keyOf = (w, wall, s) => `${Math.round(w)}:${wall}:${s}`;
const boxOf = (w, wall) => [wall < 0 ? -40 : -14, -18, wall > 0 ? w + 40 : w + 14, DEEP + 26];
export const shelf = (w, wall, s) => piece(`cave:shelf:${keyOf(w, wall, s)}`, boxOf(w, wall), (P) => {
  const { hang, geodes, tops } = partsOf(w, wall, s);
  for (const h of hang) cluster(P, h.x, depthAt(h.x, w, wall, s) - 7, h.r, h.h, Math.PI, { seed: h.s, n: h.n });
  for (const t of tops) crystal(P, t.x, 3, 5, t.h + 3, 0.5 * (hash(t.s) - 0.5), LIGHT[t.k], { seed: t.s, lw: 1.1 });
  const { pts } = outline(w, wall, s);
  const b = P.add(poly(pts), lin(0, 0, 0, 76, [[0, ROCK[2]], [0.45, ROCK[3]], [1, ROCK[4]]]), true, { lw: 2.4 });
  // the agate: stripes that follow the underside, each at its own share of the way down
  for (const [u, c, k] of [[0.96, AGATE[5], 5], [0.84, AGATE[1], 2.6], [0.75, AGATE[3], 3.4], [0.66, AGATE[0], 1.8], [0.6, AGATE[4], 2.4]]) {
    const l = [];
    for (let x = wall < 0 ? -40 : 4; x <= (wall > 0 ? w + 40 : w - 4); x += 12) l.push([x, 8 + (depthAt(clamp(x, 0, w), w, wall, s) - 8) * (u + 0.03 * Math.sin(x * 0.07 + u * 20))]);
    P.stroke(cr(l, false, 3), rgba(c, 0.86), k, { clip: b });
  }
  // chips and shade in the plain rock
  for (let k = 0; k < w / 22; k++) { const x = w * hash(s + k * 1.9); const y = 14 + (depthAt(x, w, wall, s) * 0.5 - 8) * hash(s + k * 3.1); const r = 4 + 7 * hash(k + s); P.detail(poly([[x - r, y + 2], [x - r * 0.2, y - 3], [x + r, y], [x + r * 0.3, y + 4]]), rgba(k % 2 ? ROCK[1] : ROCK[4], 0.5), { clip: b }); }
  for (const g of geodes) geode(P, g, b, false);
  // the pale crust you walk on: cut facets along its lower edge
  const low = [];
  for (let x = -64, k = 0; x < w + 64; x += 7 + 9 * hash(s + k), k++) low.push([x, (k % 2 ? 6 : 12) + 3 * hash(k * 2.3 + s)]);
  P.detail(poly([[-64, -3], [w + 64, -3], ...low.slice().reverse()]), lin(0, 0, 0, 14, [[0, ICE[0]], [0.3, ICE[1]], [0.65, ICE[2]], [1, ICE[3]]]), { clip: b });
  for (let k = 1; k < low.length - 1; k += 1) P.stroke([[low[k][0] + (k % 2 ? 2 : -2), 2], low[k]], rgba(k % 2 ? ICE[4] : '#ffffff', 0.55), 1, { clip: b });
  P.stroke(low, rgba(ROCK[5], 0.6), 1.4, { clip: b });
  P.stroke([[-60, 1.6], [w + 60, 1.6]], rgba('#ffffff', 0.95), 1.6, { clip: b });
}, O);
export const shelfGlow = (w, wall, s) => piece(`cave:glow:shelf:${keyOf(w, wall, s)}`, boxOf(w, wall), (P) => {
  const { hang, geodes, tops } = partsOf(w, wall, s);
  for (const h of hang) cluster(P, h.x, depthAt(h.x, w, wall, s) - 7, h.r, h.h, Math.PI, { seed: h.s, n: h.n, neon: true });
  for (const t of tops) crystal(P, t.x, 3, 5, t.h + 3, 0.5 * (hash(t.s) - 0.5), LIGHT[t.k], { seed: t.s, neon: t.k });
  const b = poly(outline(w, wall, s).pts);
  for (const g of geodes) geode(P, g, b, true);
  P.stroke([[-60, 1], [w + 60, 1]], rgba(NEON.ice[0], 0.95), 1.5, { clip: b });
  for (let x = 0, k = 0; x < w; x += 10 + 22 * hash(s + k), k++) P.stroke([[x, 3], [x + 3, 7 + 7 * hash(k + s)]], rgba(NEON[pick(KINDS, Math.floor(x / 160) + s)][1], 0.8), 1.6, { clip: b });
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
  const s = P.add(poly([[-4, 4], [2, 0], [w - 2, 0], [w + 4, 4], [w - 5, 17], [w * 0.5, 21], [5, 17]]), lin(0, 0, 0, 20, [[0, ICE[1]], [0.4, ICE[2]], [1, ICE[4]]]), true, { lw: 2.2 });
  P.detail(poly([[-4, 4], [2, 0], [w - 2, 0], [w + 4, 4]]), ICE[0], { clip: s });
  for (const u of [0.22, 0.5, 0.74]) P.stroke([[w * u, 4], [w * u + (u - 0.5) * -8, 19]], rgba('#ffffff', 0.7), 1.2, { clip: s });
  P.detail(poly([[w * 0.74, 4], [w + 4, 4], [w - 5, 17], [w * 0.7, 20]]), rgba(ICE[4], 0.5), { clip: s });
}
export const slabGlow = (w) => piece(`cave:glow:slab:${w}`, [-8, -6, w + 8, 26], (P) => { P.detail(poly([[-4, 4], [2, 0], [w - 2, 0], [w + 4, 4], [w - 5, 17], [w * 0.5, 21], [5, 17]]), lin(0, 0, 0, 20, [[0, rgba(NEON.ice[0], 0.95)], [0.3, rgba(NEON.ice[1], 0.8)], [1, rgba(NEON.ice[2], 0.25)]])); }, NONE);
// the crystal you fish off: its root in the bank, its end out over the water
export const dock = (w) => piece(`cave:dock:${w}`, [-24, -14, w + 16, 46], (P) => {
  crystal(P, w * 0.16, 40, 20, 34, -0.3, LIGHT.aqua, { seed: 4 });
  crystal(P, w * 0.3, 42, 14, 30, 0.4, LIGHT.mint, { seed: 9 });
  const s = P.add(poly([[-18, 18], [-2, 0], [w - 6, 0], [w + 10, 9], [w - 4, 16], [w * 0.4, 24]]), lin(0, 0, 0, 24, [[0, ICE[1]], [0.45, ICE[2]], [1, ICE[4]]]), true, { lw: 2.2 });
  P.detail(poly([[-2, 0], [w - 6, 0], [w + 10, 9], [0, 7]]), ICE[0], { clip: s });
  P.stroke([[0, 7], [w + 10, 9]], rgba('#ffffff', 0.9), 1.3, { clip: s });
  for (const u of [0.2, 0.44, 0.68]) P.stroke([[w * u, 8], [w * u - 6, 22]], rgba(ICE[5], 0.35), 1.2, { clip: s });
}, O);

// ---------- the great crystals ----------
const BEAMS = ['#f4ffff', '#d2f0f6', '#a4d4e6', '#70a8d0', '#4a7cb4', '#2f5490'];
export const LONG = 220; // one stretch of a great crystal
const beamC = (c) => { const L = LIGHT[c]; return c === 'ice' ? BEAMS : L.map((v, i) => mixHex(v, BEAMS[i], 0.52)); };
// its long faces, lit from above: [from, to, colour at one edge, at the other]
const FACES = [[-0.5, -0.24, 2, 1], [-0.24, 0.2, 0, 2], [0.2, 0.5, 3, 4]];
// a stretch lying along x, its middle line y = 0
export const beam = (w, c, k) => piece(`cave:beam:${w}:${c}:${k}`, [0, -w / 2 - 2, LONG, w / 2 + 2], (P) => {
  const C = beamC(c);
  const b = rect(-40, -w / 2, LONG + 80, w);
  for (const [u0, u1, i, j] of FACES) P.detail(rect(-40, u0 * w, LONG + 80, (u1 - u0) * w + 0.6), lin(0, u0 * w, 0, u1 * w, [[0, C[i]], [1, C[j]]]));
  for (let n = 0; n < 9; n++) { const x = 16 + (LONG - 60) * hash(k * 7 + n * 1.9); const y = (hash(k * 3 + n * 2.7) - 0.5) * w * 0.9; const l = 18 + 34 * hash(n + k); P.stroke([[x, y], [x + l, y + (hash(n * 3 + k) - 0.5) * 3]], rgba(n % 3 ? '#ffffff' : C[4], n % 3 ? 0.5 : 0.35), 1.3); }
  // a flaw or two, where it catches its own light
  for (let n = 0; n < 2; n++) { const x = 40 + 120 * hash(k + n * 4.4); const y = w * (0.3 * hash(n + k * 2) - 0.2); P.detail(poly([[x, y], [x + w * 0.26, y - w * 0.2], [x + w * 0.4, y + w * 0.04], [x + w * 0.16, y + w * 0.16]]), rgba('#ffffff', 0.3), { clip: b }); P.stroke([[x, y], [x + w * 0.26, y - w * 0.2], [x + w * 0.4, y + w * 0.04]], rgba('#ffffff', 0.65), 1.1); }
  for (const u of [-0.24, 0.2]) P.stroke([[-40, u * w], [LONG + 40, u * w]], rgba('#ffffff', u < 0 ? 0.85 : 0.5), 1.6);
  for (const s of [-1, 1]) P.stroke([[-40, (s * w) / 2], [LONG + 40, (s * w) / 2]], INK, 2.4);
}, NONE);
export const beamTip = (w, c) => piece(`cave:beamtip:${w}:${c}`, [-w * 1.05 - 4, -w / 2 - 3, 30, w / 2 + 3], (P) => {
  const C = beamC(c);
  const [ax, ay] = [-w * 1.0, -w * 0.08];
  const all = P.add(poly([[90, -w / 2], [-w * 0.2, -w / 2], [ax, ay], [-w * 0.34, w / 2], [90, w / 2]]), C[2], true, { lw: 2.4 });
  for (const [u0, u1, i, j] of FACES) P.detail(poly([[94, u0 * w], [-w * (0.2 + 0.1 * (u0 + 0.5)), u0 * w], [ax, ay], [-w * (0.2 + 0.1 * (u1 + 0.5)), u1 * w + 0.6], [94, u1 * w + 0.6]]), lin(0, u0 * w, 0, u1 * w, [[0, C[i]], [1, C[j]]]), { clip: all });
  for (const u of [-0.24, 0.2]) P.stroke([[60, u * w], [-w * (0.2 + 0.1 * (u + 0.5)), u * w], [ax, ay]], rgba('#ffffff', u < 0 ? 0.85 : 0.5), 1.6, { clip: all });
  P.detail(poly([[-w * 0.24, -w * 0.24], [ax, ay], [-w * 0.2, -w / 2]]), rgba('#ffffff', 0.5), { clip: all });
}, O);
// the same with the lights out, `len` long, drawn live in one go: lit along its edges, faint between
export function beamShine(ctx, w, c, len, a) {
  const N = NEON[c];
  const [tx, ty] = [0, -w * 0.08];
  const g = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
  for (const [u, k, q] of [[0, 1, 0.6], [0.3, 2, 0.34], [0.7, 2, 0.12], [1, 2, 0.42]]) g.addColorStop(u, rgba(N[k], q * a));
  const path = () => { ctx.beginPath(); ctx.moveTo(len, -w / 2); ctx.lineTo(w * 0.8, -w / 2); ctx.lineTo(tx, ty); ctx.lineTo(w * 0.66, w / 2); ctx.lineTo(len, w / 2); };
  path(); ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); ctx.moveTo(w * 0.8, -w / 2); ctx.lineTo(tx, ty); ctx.lineTo(w * 0.77, -w * 0.24); ctx.fillStyle = rgba(N[0], 0.5 * a); ctx.fill();
  ctx.lineJoin = 'round';
  path(); ctx.strokeStyle = rgba(N[0], a); ctx.lineWidth = 1.9; ctx.stroke();
  for (const [u, k] of [[-0.24, 0.8], [0.2, 0.5]]) { ctx.beginPath(); ctx.moveTo(len, u * w); ctx.lineTo(w * (0.8 - 0.1 * (u + 0.5)), u * w); ctx.lineTo(tx, ty); ctx.strokeStyle = rgba(N[1], k * a); ctx.lineWidth = 1.2; ctx.stroke(); }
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
const roofParts = (i, crack, base) => { const out = []; for (let x = i * SPAN + 24; x < (i + 1) * SPAN - 10; x += 44 + 50 * hash(x)) { const y = roofY(x, crack, base); if (y > 46 && !(crack && x > crack.x - 46 && x < crack.x + crack.w + 46)) out.push({ x: x - i * SPAN, y: y - 8, h: 24 + 44 * hash(x * 1.7), r: 9 + 8 * hash(x * 2.1), s: x }); } return out; };
export const roof = (i, crack, base) => piece(`cave:roof:${i}:${crack?.x}:${crack?.w}:${base}`, [-30, -12, SPAN + 30, base + 130], (P) => {
  for (const q of roofParts(i, crack, base)) cluster(P, q.x, q.y, q.r, q.h, Math.PI, { seed: q.s, n: 4 });
  const l = [];
  for (let x = -72; x <= SPAN + 72; x += 12) l.push([x, roofY(x + i * SPAN, crack, base)]);
  const b = poly([[-72, -90], [SPAN + 72, -90], ...l.slice().reverse()]);
  P.detail(b, lin(0, 0, 0, base + 40, [[0, ROCK[5]], [0.6, ROCK[4]], [1, ROCK[3]]]));
  for (const [d, c, k] of [[-5, AGATE[5], 8], [-14, AGATE[1], 2.6], [-20, AGATE[3], 3.4], [-26, AGATE[0], 1.8]]) P.stroke(l.map(([x, y]) => [x, y + d + 2 * Math.sin((x + i * SPAN) * 0.06 + d)]), rgba(c, 0.8), k, { clip: b });
  for (let k = 0; k < 12; k++) { const x = 22 + (SPAN - 76) * hash(i * 9 + k * 1.3); const y = roofY(x + i * SPAN, crack, base) - 34 - 50 * hash(i + k * 2.9); const r = 8 + 12 * hash(k + i); P.detail(poly([[x - r, y + 3], [x - r * 0.2, y - 5], [x + r, y], [x + r * 0.3, y + 7]]), rgba(k % 2 ? ROCK[2] : ROCK[5], 0.5), { clip: b }); }
  P.stroke(l, INK, 2.6);
}, NONE);
export const roofGlow = (i, crack, base) => piece(`cave:glow:roof:${i}:${crack?.x}:${crack?.w}:${base}`, [-30, -12, SPAN + 30, base + 130], (P) => { for (const q of roofParts(i, crack, base)) cluster(P, q.x, q.y, q.r, q.h, Math.PI, { seed: q.s, n: 4, neon: true }); }, NONE);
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
  P.stroke(low, INK, 2.2);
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
  for (const back of [true, false]) for (let i = back ? 2 : 1; i < n - 1; i += 2) { const u = i / (n - 1); const [x, y] = under[i]; const h = (9 + 24 * hash(s * 5 + i)) * (0.45 + 0.7 * u) * (back ? 1.25 : 1); P.add(poly(ribbon(cr([[x, y - 7], [x + d * (2 + 3 * hash(i)), y + h * 0.5], [x + d * 7 * hash(i * 3 + s), y + h]], false, 5), (q) => 2.8 * (1 - q * 0.9), { n: 5 })), back ? '#4c9c68' : i % 3 ? '#74c06c' : '#aee07c', true, { lw: 1.2, lc: '#1e4c50' }); }
  const b = P.add(poly([...over, ...under.slice().reverse()]), lin(0, 0, 0, 150, [[0, '#9cd874'], [0.6, '#64b068'], [1, '#478f66']]), true, { lw: 1.8, lc: '#1e4c50' });
  P.stroke(l.map(([x, y]) => [x + d * 1, y - 1]), rgba('#d4f49c', 0.75), 2.2, { clip: b });
}, O);
// where its flowers hang from, and one of them
export const blooms = (s, crack, base) => [[-34, 0], [-12, 1], [8, 2]].map(([x, k]) => { const q = (s === 1 ? 1 : -1) * x; return { x: lipAt(s, crack) + q, y: roofY(lipAt(s, crack) + q, crack, base) + 8, k: k + s }; });
export const bloom = (k) => piece(`cave:turfbloom:${k}`, [-10, -4, 12, 34 + (k % 3) * 7], (P) => {
  const y = 20 + (k % 3) * 7;
  P.stroke(cr([[0, 0], [3, y * 0.6], [0, y]], false, 5), '#3c8460', 1.8);
  for (let q = 0; q < 5; q++) P.add(ell(Math.cos(q * 1.257) * 4.6, y + 3 + Math.sin(q * 1.257) * 4.6, 3.6, 3), ['#ffffff', '#ffc8dc', '#fff0a0'][k % 3], true, { lw: 0.9, lc: '#5c7c94' });
  P.detail(ell(0, y + 3, 2.6, 2.6), '#ffcf50');
}, O);
// a side wall, 320 of it, its edge toward the cave at x = edge
export const wallX = (y, d) => 22 + 10 * Math.sin(y * 0.014 + d * 2) + 6 * Math.sin(y * 0.041 + d);
export const wall = (j, d) => piece(`cave:wall:${j}:${d}`, d < 0 ? [-2, -30, 66, SPAN + 30] : [-66, -30, 2, SPAN + 30], (P) => {
  const X = (v) => -d * v;
  const l = [];
  for (let y = -72; y <= SPAN + 72; y += 14) l.push([X(wallX(y + j * SPAN, d)), y]);
  for (let y = 40 + 40 * hash(j + d); y < SPAN - 20; y += 90 + 70 * hash(y + j)) cluster(P, X(wallX(y + j * SPAN, d) - 6), y, 9, 24, -d * (Math.PI / 2 + 0.2), { seed: y + j * 7 + d, n: 4 });
  const b = poly([[X(-40), -72], ...l, [X(-40), SPAN + 72]]);
  P.detail(b, lin(0, 0, X(36), 0, [[0, ROCK[5]], [1, ROCK[3]]]));
  for (const [q, c, k] of [[-4, AGATE[5], 6], [-11, AGATE[1], 2.4], [-16, AGATE[3], 3]]) P.stroke(l.map(([x, y]) => [x + X(q), y]), rgba(c, 0.75), k, { clip: b });
  P.stroke(l, INK, 2.4);
}, NONE);

// ---------- the floor ----------
// One stretch of it: `prof` the line you walk along, `deep` how far down the world goes, `pond` the lake's [x0, x1, y]
// (its bed is in the profile already). Every stripe is measured from that line; whatever's scattered goes by `id`, the
// stretch's own x in the world.
const yOn = (prof, x) => { for (let i = 1; i < prof.length; i++) if (x <= prof[i][0]) return lerp(prof[i - 1][1], prof[i][1], (x - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0] || 1)); return prof.at(-1)[1]; };
// how the stripes in the rock wander, by x in the world
export const bob = (x, n) => 4 * Math.sin(x * 0.02 + n) + 2.4 * Math.sin(x * 0.053 + n * 2.1);
export const buried = (id, w, deep, prof) => { const out = []; for (let k = 0; k < 4; k++) { const x = 34 + (w - 68) * ((k + 0.5) / 4 + 0.12 * (hash(id + k * 3.1) - 0.5)); const y0 = yOn(prof, x); const y = y0 + 44 + (deep - y0 - 86) * hash(id * 0.7 + k * 1.9); out.push({ x, y, t: hash(id * 0.3 + k * 2.3) < 0.55 ? 'geode' : 'shell', s: id + k * 5.3, r: 9 + 7 * hash(id + k) }); } return out; };
export const ground = (id, prof, w, top, deep) => piece(`cave:ground:${id}:${Math.round(w)}:${Math.round(deep)}:${prof.map((e) => e.join(',')).join(';')}`, [-2, top - 16, w + 2, deep], (P) => {
  const line = [];
  for (let x = -60 - mod(id, 10); x <= w + 70; x += 10) line.push([x, yOn(prof, x)]); // (on the world's own tens, so two stretches' edges agree)
  const b = poly([...line, [w + 60, deep + 40], [-60, deep + 40]]);
  // (shaded from the same height in every stretch, hill or no hill: from its own top, two that met showed a line between)
  P.detail(b, lin(0, 0, 0, deep, [[0, ROCK[2]], [0.3, ROCK[3]], [0.66, ROCK[4]], [1, ROCK[5]]]));
  for (const [d, c, k] of [[24, AGATE[4], 3], [30, AGATE[0], 2], [36, AGATE[3], 4.6], [43, AGATE[1], 2.6], [66, AGATE[5], 5], [73, AGATE[2], 2.6], [96, AGATE[0], 1.6], [104, AGATE[5], 6], [124, AGATE[3], 3]]) P.stroke(line.map(([x, y]) => [x, y + d + bob(x + id, Math.floor(d / 26))]), rgba(c, 0.8 - d * 0.0028), k, { clip: b });
  for (const q of buried(id, w, deep, prof)) if (q.t === 'geode') geode(P, { x: q.x, y: q.y, rx: q.r * 1.6, ry: q.r, k: pick(KINDS, q.s), s: q.s }, b, false); else shell(P, q, b, false);
  // the crust
  const low = line.map(([x, y]) => [x, y + (mod(Math.round((x + id) / 10), 2) ? 7 : 14) + 3 * hash(Math.round(x + id) * 0.37)]);
  P.detail(poly([...line.map(([x, y]) => [x, y - 3]), ...low.slice().reverse()]), lin(0, 0, 0, 70, [[0, ICE[1]], [1, ICE[2]]]), { clip: b });
  for (let k = 1; k < low.length; k++) P.stroke([[line[k][0], line[k][1] + 2], low[k]], rgba(mod(Math.round((line[k][0] + id) / 10), 2) ? ICE[4] : '#ffffff', 0.6), 1.1, { clip: b });
  P.stroke(low, rgba(ROCK[5], 0.6), 1.5, { clip: b });
  P.stroke(line.map(([x, y]) => [x, y + 2]), rgba('#ffffff', 0.95), 1.8, { clip: b });
  P.stroke(line, INK, 2.4);
}, NONE);
// a shell turned to stone a long time ago, curled up
function shell(P, { x, y, r, s }, clip, neon) {
  const a0 = s * 3;
  const l = Array.from({ length: 44 }, (_, i) => { const u = i / 43; const a = a0 + u * 14; return [x + Math.cos(a) * r * (1 - u * 0.92), y + Math.sin(a) * r * (1 - u * 0.92)]; });
  const N = NEON[pick(['mint', 'rose', 'aqua'], s)];
  if (neon) { P.stroke(l, rgba(N[2], 0.5), 5, { clip }); P.stroke(l, N[0], 1.6, { clip }); for (let k = 3; k < 30; k += 2) P.stroke([l[k], [lerp(l[k][0], x, 0.24), lerp(l[k][1], y, 0.24)]], rgba(N[1], 0.85), 1.2, { clip }); return; }
  P.detail(ell(x, y, r * 1.06, r * 1.06), AGATE[1], { clip });
  P.detail(ell(x - r * 0.2, y - r * 0.24, r * 0.7, r * 0.66), rgba(AGATE[0], 0.7), { clip });
  P.stroke(l, rgba(ROCK[5], 0.8), 1.5, { clip });
  for (let k = 3; k < 30; k += 2) P.stroke([l[k], [lerp(l[k][0], x, 0.24), lerp(l[k][1], y, 0.24)]], rgba(ROCK[4], 0.55), 1, { clip });
}
export const groundGlow = (id, prof, w, top, deep) => piece(`cave:glow:ground:${id}:${Math.round(w)}:${Math.round(deep)}:${prof.map((e) => e.join(',')).join(';')}`, [-2, top - 16, w + 2, deep], (P) => {
  const line = [];
  for (let x = -60 - mod(id, 10); x <= w + 70; x += 10) line.push([x, yOn(prof, x)]); // (on the world's own tens, so two stretches' edges agree)
  const b = poly([...line, [w + 60, deep + 40], [-60, deep + 40]]);
  for (const q of buried(id, w, deep, prof)) if (q.t === 'geode') geode(P, { x: q.x, y: q.y, rx: q.r * 1.6, ry: q.r, k: pick(KINDS, q.s), s: q.s }, b, true); else shell(P, q, b, true);
  P.stroke(line.map(([x, y]) => [x, y + 1]), rgba(NEON.ice[0], 0.9), 1.6, { clip: b });
  for (let k = 1; k < line.length; k++) { const h = hash(Math.round(line[k][0] + id) * 0.31); if (h > 0.35) P.stroke([[line[k][0], line[k][1] + 3], [line[k][0] + 3, line[k][1] + 6 + 9 * h]], rgba(NEON[pick(KINDS, Math.floor((line[k][0] + id) / 170))][1], 0.8), 1.7, { clip: b }); }
}, NONE);

// ---------- ladders and chains ----------
export const ladder = (h) => piece(`cave:ladder:${h}`, [-17, -16, 17, h + 2], (P) => {
  for (const s of [-1, 1]) { const r = rect(s * 10 - 2, -12, 4, h + 13); brass(P, r, [s * 10 - 2, 0, s * 10 + 2, 0], { across: true, lw: 1.7 }); P.add(ell(s * 10, -13, 3.4, 3.4), BRASS[1], true, { lw: 1.5 }); }
  for (let y = 10, k = 0; y < h - 4; y += 16, k++) { const C = LIGHT[KINDS[1 + (k % 5)]]; const r = P.add(poly([[-14, y], [-10, y - 3.2], [10, y - 3.2], [14, y], [10, y + 3.2], [-10, y + 3.2]]), C[2], true, { lw: 1.5 }); P.detail(poly([[-14, y], [-10, y - 3.2], [10, y - 3.2], [14, y]]), C[1], { clip: r }); P.stroke([[-9, y - 1.4], [7, y - 1.4]], rgba('#ffffff', 0.9), 1, { clip: r }); }
}, O);
// a chain with a plug on the end of it
export const chain = (h) => piece(`cave:chain:${h}`, [-12, -6, 12, h + 2], (P) => {
  for (let y = 0, k = 0; y < h - 34; y += 9, k++) { if (k % 2) P.add(soft(-1.7, y - 2, 3.4, 13, 1.7), BRASS[2], true, { lw: 1.4 }); else { P.add(ell(0, y + 5, 4.6, 6.4), lin(-4, 0, 4, 0, [[0, BRASS[1]], [0.5, BRASS[2]], [1, BRASS[3]]]), true, { lw: 1.5 }); P.detail(ell(0, y + 5, 1.9, 3.5), INK); } }
  P.add(ell(0, h - 30, 6, 6), BRASS[2], true, { lw: 1.6 }); P.detail(ell(0, h - 30, 2.6, 2.6), INK);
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
  P.add(soft(0, 0, w, PIPE * 2, 8), '#1c3a52', true, { lw: 2.4 });
}, O);
export const pipeFront = (w) => piece(`cave:pipefront:${w}`, [-8, -4, w + 8, PIPE * 2 + 10], (P) => {
  const b = soft(1, 1, w - 2, PIPE * 2 - 2, 7);
  P.detail(b, lin(0, 0, 0, PIPE * 2, [[0, rgba('#ffffff', 0.85)], [0.1, rgba('#ffffff', 0.3)], [0.4, rgba('#d8f6ff', 0.04)], [0.8, rgba('#4c8cb0', 0.1)], [1, rgba('#1c3a5c', 0.5)]]));
  for (let x = 20; x < w - 30; x += 64) P.stroke([[x, 7], [x + 34, 7]], rgba('#ffffff', 0.8), 2, { clip: b });
  P.stroke([[8, PIPE * 2 - 5], [w - 8, PIPE * 2 - 5]], rgba('#ffffff', 0.35), 1.4, { clip: b });
  const n = Math.max(2, Math.round(w / 118));
  for (let i = 0; i <= n; i++) { const x = lerp(4, w - 4, i / n); brass(P, soft(x - 6, -1.4, 12, PIPE * 2 + 3, 2.4), [0, 0, 0, PIPE * 2], { lw: 2 }); for (const y of [5, PIPE * 2 - 4]) P.detail(ell(x, y, 1.5, 1.5), BRASS[4]); }
}, O);

export const rockPieces = () => [dock(112), plug(), tag(1), tag(2), tag(3), bloom(0), bloom(1), bloom(2), slabGlow(72)];
