// The cave itself: the shelves, the roof with the crack in it, the side walls, the floor with its agate, the great crystals,
// the ladders and the chains. Whatever shines in the dark has a second picture (`…Glow`) laid over it when the lights go out.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, mod, hash, rect, soft, crystal, cluster, brass, slate, word, ease, pick, worn, ROCK, ICE, ROSE, AQUA, BRASS, AGATE, LIGHT, NEON, KINDS, O, NONE } from './paint.js';

export const DEEP = 108; // how far down a shelf goes at most, its crystals and all
const wave = (x, s) => 0.5 + 0.28 * Math.sin(x * 0.021 + s * 2.1) + 0.22 * Math.sin(x * 0.053 + s * 4.7);
// how deep a shelf is at x: thick where it leaves the wall, thin out at its free end
export function depthAt(x, w, wall, s) {
  const ends = wall < 0 ? (w - x) / 90 : wall > 0 ? x / 90 : Math.min(x, w - x) / 70;
  const root = wall < 0 ? 46 * ease(1 - x / 230) : wall > 0 ? 46 * ease(1 - (w - x) / 230) : 0;
  return (15 + 24 * wave(x, s) + root) * (0.34 + 0.66 * ease(ends)) + 5;
}
// what hangs under a shelf: a few good crystals with room between them. The same list for both its pictures
function partsOf(w, wall, s) {
  const hang = [];
  for (let x = 60 + 70 * hash(s); x < w - 40; x += 150 + 130 * hash(s + x)) hang.push({ x, h: 26 + 24 * hash(s + x * 1.3), r: 11 + 5 * hash(s + x * 2.1), s: s + x });
  return hang;
}
// the crust of frost you walk on: how far it hangs down at x, in slow uneven scallops
const rime = (x, s) => 7 + 6 * Math.abs(Math.sin(x * 0.052 + s + 0.9 * Math.sin(x * 0.019 + s * 2))) + 2 * Math.sin(x * 0.031 + s * 3);
const LINE = '#7488b8'; // round the biggest things, which are painted in stretches
const outline = (w, wall, s) => {
  const under = [];
  for (let x = w; x >= 0; x -= 22) under.push([x, depthAt(x, w, wall, s)]);
  if (under.at(-1)[0] > 0) under.push([0, depthAt(0, w, wall, s)]);
  const [a, b] = [wall < 0 ? [[-60, 0]] : [[-5, 7], [0, 0]], wall > 0 ? [[w + 60, 0]] : [[w, 0], [w + 5, 7]]];
  return { pts: [...b, ...cr([...(wall > 0 ? [[w + 60, depthAt(w, w, wall, s) + 6]] : []), ...under, ...(wall < 0 ? [[-60, depthAt(0, w, wall, s) + 6]] : [])], false, 4), ...a], under };
};
// a few crystals shut up in the rock, as they grew: you see them through it, so they've no line of their own
function gem(P, g, clip, neon) {
  if (!neon) P.detail(ell(g.x, g.y, g.r * 2.7, g.r * 1.9), rad(g.x, g.y, g.r * 2.7, [[0, rgba(LIGHT[g.k][0], 0.5)], [1, rgba(LIGHT[g.k][0], 0)]]), { clip });
  const C = LIGHT[g.k].map((c) => mixHex(c, ROCK[1], 0.22));
  for (const [dx, dy, w, l, a] of [[0.7, 0.5, 0.66, 1.5, 0.75], [-0.75, 0.55, 0.6, 1.3, -0.7], [0, 0.9, 0.92, 2.3, 0.06]]) crystal(P, g.x + dx * g.r, g.y + dy * g.r, w * g.r, l * g.r, a + g.a, C, { seed: g.s + dx, neon: neon ? g.k : null, clip, line: false });
}
const keyOf = (w, wall, s) => `${Math.round(w)}:${wall}:${s}`;
const boxOf = (w, wall) => [wall < 0 ? -40 : -14, -18, wall > 0 ? w + 40 : w + 14, DEEP + 26];
export const shelf = (w, wall, s) => piece(`cave:shelf:${keyOf(w, wall, s)}`, boxOf(w, wall), (P) => {
  for (const h of partsOf(w, wall, s)) cluster(P, h.x, depthAt(h.x, w, wall, s) - 8, h.r, h.h, Math.PI, { seed: h.s });
  const { pts, under } = outline(w, wall, s);
  const b = P.add(poly(pts), lin(0, 0, 0, 80, [[0, ROCK[1]], [0.4, ROCK[2]], [1, ROCK[3]]]), true, { lw: 2.3 });
  // one band of agate following the underside, rose running into cream
  const l = (u) => { const q = []; for (let x = wall < 0 ? -40 : 0; x <= (wall > 0 ? w + 40 : w); x += 12) q.push([x, 9 + (depthAt(clamp(x, 0, w), w, wall, s) - 9) * (u + 0.04 * Math.sin(x * 0.023 + u * 9 + s))]); return cr(q, false, 3); };
  P.stroke(l(0.7), rgba(AGATE[3], 0.5), 7, { clip: b, blur: 0.8 }); P.stroke(l(0.86), rgba(AGATE[1], 0.6), 4, { clip: b, blur: 0.5 });
  // light off the floor below catches the underside; it's in its own shade just under the crust
  P.stroke(under, rgba('#eafaff', 0.4), 4, { clip: b, blur: 1.4 });
  P.detail(rect(-64, 8, w + 128, 16), lin(0, 8, 0, 24, [[0, rgba(ROCK[4], 0.34)], [1, rgba(ROCK[4], 0)]]), { clip: b });
  const low = [];
  for (let x = -64; x <= w + 64; x += 4) low.push([x, rime(x, s)]);
  P.detail(poly([[-64, -3], [w + 64, -3], ...low.slice().reverse()]), lin(0, 0, 0, 14, [[0, ICE[0]], [0.4, ICE[1]], [1, ICE[3]]]), { clip: b });
  P.stroke(low, rgba(ROCK[3], 0.4), 1.1, { clip: b });
  P.stroke([[-60, 1.6], [w + 60, 1.6]], rgba('#ffffff', 0.95), 1.6, { clip: b });
}, O);
export const shelfGlow = (w, wall, s) => piece(`cave:glow:shelf:${keyOf(w, wall, s)}`, boxOf(w, wall), (P) => {
  for (const h of partsOf(w, wall, s)) cluster(P, h.x, depthAt(h.x, w, wall, s) - 8, h.r, h.h, Math.PI, { seed: h.s, neon: true });
  shining(P, (x) => [x, 0], -60, w + 60, poly(outline(w, wall, s).pts), (x) => x * 0.006 + s);
}, NONE);
// the edge of a floor in the dark: white along the top, and its colour soaking down into the frost, changing as it goes
function shining(P, at, x0, x1, clip, hue) {
  const top = []; for (let x = x0; x <= x1; x += 10) top.push(at(x));
  const stops = Array.from({ length: 13 }, (_, i) => { const u = hue(lerp(x0, x1, i / 12)); const k = Math.floor(u); return [i / 12, mixHex(NEON[KINDS[mod(k * 5, 6)]][2], NEON[KINDS[mod(k * 5 + 5, 6)]][2], ease(u - k))]; });
  for (const [k, q, r] of [[13, 0.44, 4], [6, 0.5, 2]]) P.detail(poly([...top.map(([x, y]) => [x, y - 2]), ...top.slice().reverse().map(([x, y]) => [x, y + k])]), lin(x0, 0, x1, 0, stops.map(([u, c]) => [u, rgba(c, q)])), { clip, blur: r });
  P.stroke(top.map(([x, y]) => [x, y + 1]), rgba(NEON.ice[0], 0.95), 1.6, { clip });
}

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
const BEAMS = ['#fafffe', '#eaf8f9', '#d4eaf3', '#bcd4ec', '#a9c0e6', '#8ea4d2'];
export const LONG = 220; // one stretch of a great crystal
const beamC = (c) => { const L = LIGHT[c]; return c === 'ice' ? BEAMS : L.map((v, i) => mixHex(v, BEAMS[i], 0.56)); };
// its long faces, lit from above: [from, to, colour at one edge, at the other]
const FACES = [[-0.5, -0.24, 2, 1], [-0.24, 0.2, 0, 2], [0.2, 0.5, 3, 4]];
// a stretch lying along x, its middle line y = 0
export const beam = (w, c, k) => piece(`cave:beam:${w}:${c}:${k}`, [0, -w / 2 - 2, LONG, w / 2 + 2], (P) => {
  const C = beamC(c);
  const b = rect(-40, -w / 2, LONG + 80, w);
  for (const [u0, u1, i, j] of FACES) P.detail(rect(-40, u0 * w, LONG + 80, (u1 - u0) * w + 0.6), lin(0, u0 * w, 0, u1 * w, [[0, C[i]], [1, C[j]]]));
  // one long streak of light in it, and a breath of colour from the next one over
  P.detail(rect(-40, -w / 2, LONG + 80, w), lin(0, 0, LONG, 0, [[0, rgba(C[0], 0)], [0.5, rgba(k % 2 ? '#ffe4ec' : '#fff6dc', 0.3)], [1, rgba(C[0], 0)]]), { clip: b });
  { const x = 30 + 50 * hash(k * 3 + w); const y = w * (-0.1 + 0.12 * hash(k + w)); P.stroke([[x, y], [x + 70 + 40 * hash(k * 5), y]], rgba('#ffffff', 0.6), w * 0.06); }
  for (const u of [-0.24, 0.2]) P.stroke([[-40, u * w], [LONG + 40, u * w]], rgba('#ffffff', u < 0 ? 0.6 : 0.32), 1.4);
  for (const s of [-1, 1]) P.stroke([[-40, (s * w) / 2], [LONG + 40, (s * w) / 2]], LINE, 1.5);
}, NONE);
export const beamTip = (w, c) => piece(`cave:beamtip:${w}:${c}`, [-w * 1.05 - 4, -w / 2 - 3, 30, w / 2 + 3], (P) => {
  const C = beamC(c);
  const [ax, ay] = [-w * 1.0, -w * 0.08];
  const all = P.add(poly(worn([[90, -w / 2], [-w * 0.2, -w / 2], [ax, ay], [-w * 0.34, w / 2], [90, w / 2]], (i) => (i === 0 || i === 4 ? 0.1 : w * 0.16))), C[2], true, { lw: 1.5, lc: LINE });
  for (const [u0, u1, i, j] of FACES) P.detail(poly([[94, u0 * w], [-w * (0.2 + 0.1 * (u0 + 0.5)), u0 * w], [ax, ay], [-w * (0.2 + 0.1 * (u1 + 0.5)), u1 * w + 0.6], [94, u1 * w + 0.6]]), lin(0, u0 * w, 0, u1 * w, [[0, C[i]], [1, C[j]]]), { clip: all });
  for (const u of [-0.24, 0.2]) P.stroke([[60, u * w], [-w * (0.2 + 0.1 * (u + 0.5)), u * w], [ax, ay]], rgba('#ffffff', u < 0 ? 0.85 : 0.5), 1.6, { clip: all });
  P.detail(poly([[-w * 0.24, -w * 0.24], [ax, ay], [-w * 0.2, -w / 2]]), rgba('#ffffff', 0.5), { clip: all });
}, O);
// the same with the lights out, `len` long, drawn live in one go: lit along its edges, faint between
export function beamShine(ctx, w, c, len, a) {
  const N = NEON[c].map((v) => mixHex(v, '#8fc4f4', 0.22));
  const [tx, ty] = [0, -w * 0.08];
  const g = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
  for (const [u, k, q] of [[0, 1, 0.6], [0.3, 2, 0.34], [0.7, 2, 0.12], [1, 2, 0.42]]) g.addColorStop(u, rgba(N[k], q * a));
  const path = () => { ctx.beginPath(); ctx.moveTo(len, -w / 2); ctx.arcTo(w * 0.8, -w / 2, tx, ty, w * 0.3); ctx.arcTo(tx, ty, w * 0.66, w / 2, w * 0.12); ctx.arcTo(w * 0.66, w / 2, len, w / 2, w * 0.3); ctx.lineTo(len, w / 2); };
  path(); ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); ctx.moveTo(w * 0.74, -w * 0.46); ctx.lineTo(w * 0.12, ty - w * 0.04); ctx.lineTo(w * 0.77, -w * 0.24); ctx.fillStyle = rgba(N[0], 0.5 * a); ctx.fill();
  ctx.lineJoin = 'round';
  path(); ctx.strokeStyle = rgba(N[0], a); ctx.lineWidth = 1.9; ctx.stroke();
  for (const [u, k] of [[-0.24, 0.8], [0.2, 0.5]]) { ctx.beginPath(); ctx.moveTo(len, u * w); ctx.lineTo(w * (0.8 - 0.1 * (u + 0.5)), u * w); ctx.lineTo(w * 0.12, ty + u * w * 0.16); ctx.strokeStyle = rgba(N[1], k * a); ctx.lineWidth = 1.2; ctx.stroke(); }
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
const roofParts = (i, crack, base) => { const out = []; for (let x = i * SPAN + 24; x < (i + 1) * SPAN - 10; x += 130 + 120 * hash(x)) { const y = roofY(x, crack, base); if (y > 46 && !(crack && x > crack.x - 46 && x < crack.x + crack.w + 46)) out.push({ x: x - i * SPAN, y: y - 8, h: 34 + 40 * hash(x * 1.7), r: 13 + 6 * hash(x * 2.1), s: x }); } return out; };
export const roof = (i, crack, base) => piece(`cave:roof:${i}:${crack?.x}:${crack?.w}:${base}`, [-30, -12, SPAN + 30, base + 130], (P) => {
  for (const q of roofParts(i, crack, base)) cluster(P, q.x, q.y, q.r, q.h, Math.PI, { seed: q.s });
  const l = [];
  for (let x = -72; x <= SPAN + 72; x += 12) l.push([x, roofY(x + i * SPAN, crack, base)]);
  const b = poly([[-72, -90], [SPAN + 72, -90], ...l.slice().reverse()]);
  P.detail(b, lin(0, 0, 0, base + 40, [[0, ROCK[4]], [0.5, ROCK[3]], [1, ROCK[1]]]));
  for (const [d, c, k, a] of [[-30, AGATE[3], 13, 0.42], [-43, AGATE[1], 6, 0.5]]) P.stroke(l.map(([x, y]) => [x, y + d + 5 * Math.sin((x + i * SPAN) * 0.026 + d)]), rgba(c, a), k, { clip: b, blur: 1 });
  P.stroke(l, rgba('#eafaff', 0.5), 7, { clip: b, blur: 2 });
  P.stroke(l, LINE, 1.7);
}, NONE);
export const roofGlow = (i, crack, base) => piece(`cave:glow:roof:${i}:${crack?.x}:${crack?.w}:${base}`, [-30, -12, SPAN + 30, base + 130], (P) => { for (const q of roofParts(i, crack, base)) cluster(P, q.x, q.y, q.r, q.h, Math.PI, { seed: q.s, neon: true }); }, NONE);
// what you see up through the crack, `w` wide: sky, and the far side of the hole with the garden's grass along the top of it
// (it curls up behind the near roof at both ends)
const curl = (x, w) => ease(clamp(Math.min(x + 58, w + 58 - x) / 84, 0, 1));
export const opening = (w) => piece(`cave:b:opening:${w}`, [-70, 0, w + 70, 250], (P) => {
  const farY = (x) => lerp(40, 152 + 9 * Math.sin(x * 0.02 + 1) + 5 * Math.sin(x * 0.057), curl(x, w));
  const X = Array.from({ length: Math.ceil((w + 260) / 13) + 1 }, (_, i) => -130 + i * 13);
  P.detail(poly([[-130, -40], [w + 130, -40], ...X.map((x) => [x, farY(x) + 8]).reverse()]), lin(0, 40, 0, 160, [[0, '#6cc4ff'], [0.6, '#c4ecff'], [1, '#fff4d4']]));
  const low = X.map((x) => [x, farY(x) + (33 + 10 * Math.sin(x * 0.031 + 2) + 6 * Math.sin(x * 0.083)) * curl(x, w)]);
  for (let x = 70; x < w - 50; x += 120 + 80 * hash(x)) cluster(P, x, farY(x) + 32 + 10 * Math.sin(x * 0.031 + 2), 10, 24 + 20 * hash(x * 1.3), Math.PI, { seed: x, lw: 1.2 });
  const b = poly([...X.map((x) => [x, farY(x)]), ...low.slice().reverse()]);
  P.detail(b, lin(0, 146, 0, 206, [[0, '#e8d8b4'], [0.3, ROCK[1]], [1, ROCK[4]]]));
  for (const [u, c, k] of [[0.42, AGATE[1], 4], [0.6, AGATE[3], 7]]) P.stroke(X.map((x, i) => [x, lerp(farY(x), low[i][1], u)]), rgba(c, 0.5), k, { clip: b, blur: 0.6 });
  P.stroke(low, LINE, 1.5);
  P.stroke(X.map((x) => [x, farY(x) + 2]), '#82c88c', 9); P.stroke(X.map((x) => [x, farY(x) - 1]), '#bceca0', 4);
  for (let x = -60; x < w + 60; x += 7) { const l = 8 + 16 * hash(x * 1.1); P.detail(poly([[x - 2.6, farY(x) + 2], [x + 2.6, farY(x) + 2], [x + 4 * (hash(x) - 0.5), farY(x) + 4 + l]]), hash(x * 3) > 0.5 ? '#82c88c' : '#a2dc96'); P.detail(poly([[x - 2, farY(x)], [x + 2, farY(x)], [x + 5 * (hash(x * 2) - 0.5), farY(x) - 4 - l * 0.5]]), '#b0e6a0'); }
  for (let x = 4; x < w; x += 58 + 60 * hash(x)) { const y = farY(x) - 8 - 9 * hash(x * 2); P.stroke([[x, farY(x)], [x, y]], '#82c88c', 1.6); for (let q = 0; q < 5; q++) P.detail(ell(x + Math.cos(q * 1.257) * 3.4, y + Math.sin(q * 1.257) * 3.4, 3, 2.6), ['#ffffff', '#ffc4dc', '#fff0a0'][Math.floor(hash(x * 5) * 3)]); P.detail(ell(x, y, 1.7, 1.7), '#ffc040'); }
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
  for (const back of [true, false]) for (let i = back ? 2 : 1; i < n - 1; i += 2) { const u = i / (n - 1); const [x, y] = under[i]; const h = (9 + 24 * hash(s * 5 + i)) * (0.45 + 0.7 * u) * (back ? 1.25 : 1); P.add(poly(ribbon(cr([[x, y - 7], [x + d * (2 + 3 * hash(i)), y + h * 0.5], [x + d * 7 * hash(i * 3 + s), y + h]], false, 5), (q) => 2.8 * (1 - q * 0.9), { n: 5 })), back ? '#80c48e' : i % 3 ? '#9ed894' : '#c6eea4', true, { lw: 1.2, lc: '#5c9a84' }); }
  const b = P.add(poly([...over, ...under.slice().reverse()]), lin(0, 0, 0, 150, [[0, '#c0ec9e'], [0.6, '#96d494'], [1, '#78bc92']]), true, { lw: 1.8, lc: '#5c9a84' });
  P.stroke(l.map(([x, y]) => [x + d * 1, y - 1]), rgba('#d4f49c', 0.75), 2.2, { clip: b });
}, O);
// where its flowers hang from, and one of them
export const blooms = (s, crack, base) => [[-34, 0], [-12, 1], [8, 2]].map(([x, k]) => { const q = (s === 1 ? 1 : -1) * x; return { x: lipAt(s, crack) + q, y: roofY(lipAt(s, crack) + q, crack, base) + 8, k: k + s }; });
export const bloom = (k) => piece(`cave:turfbloom:${k}`, [-10, -4, 12, 34 + (k % 3) * 7], (P) => {
  const y = 20 + (k % 3) * 7;
  P.stroke(cr([[0, 0], [3, y * 0.6], [0, y]], false, 5), '#78b48c', 1.8);
  for (let q = 0; q < 5; q++) P.add(ell(Math.cos(q * 1.257) * 4.6, y + 3 + Math.sin(q * 1.257) * 4.6, 3.6, 3), ['#ffffff', '#ffc8dc', '#fff0a0'][k % 3], true, { lw: 0.9, lc: '#9aa4cc' });
  P.detail(ell(0, y + 3, 2.6, 2.6), '#ffcf50');
}, O);
// a side wall, 320 of it, its edge toward the cave at x = edge
export const wallX = (y, d) => 22 + 10 * Math.sin(y * 0.014 + d * 2) + 6 * Math.sin(y * 0.041 + d);
export const wall = (j, d) => piece(`cave:wall:${j}:${d}`, d < 0 ? [-2, -30, 66, SPAN + 30] : [-66, -30, 2, SPAN + 30], (P) => {
  const X = (v) => -d * v;
  const l = [];
  for (let y = -72; y <= SPAN + 72; y += 14) l.push([X(wallX(y + j * SPAN, d)), y]);
  for (let y = 90 + 60 * hash(j + d); y < SPAN - 50; y += 190 + 70 * hash(y + j)) cluster(P, X(wallX(y + j * SPAN, d) - 7), y, 12, 32, -d * (Math.PI / 2 + 0.3), { seed: y + j * 7 + d });
  const b = poly([[X(-40), -72], ...l, [X(-40), SPAN + 72]]);
  P.detail(b, lin(0, 0, X(36), 0, [[0, ROCK[4]], [1, ROCK[2]]]));
  for (const [q, c, k, a] of [[-12, AGATE[3], 7, 0.42], [-19, AGATE[1], 4, 0.5]]) P.stroke(l.map(([x, y]) => [x + X(q), y]), rgba(c, a), k, { clip: b, blur: 0.7 });
  P.stroke(l, rgba('#eafaff', 0.5), 5, { clip: b, blur: 1.6 });
  P.stroke(l, LINE, 1.6);
}, NONE);

// ---------- the floor ----------
// One stretch of it: `prof` the line you walk along, `deep` how far down the world goes, `pond` the lake's [x0, x1, y]
// (its bed is in the profile already). Every stripe is measured from that line; whatever's scattered goes by `id`, the
// stretch's own x in the world.
const yOn = (prof, x) => { for (let i = 1; i < prof.length; i++) if (x <= prof[i][0]) return lerp(prof[i - 1][1], prof[i][1], (x - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0] || 1)); return prof.at(-1)[1]; };
// how the stripes in the rock wander, by x in the world
export const bob = (x, n) => 4 * Math.sin(x * 0.02 + n) + 2.4 * Math.sin(x * 0.053 + n * 2.1);
// what's shut up in a stretch of it: one lot of crystals at most, and now and then a shell; plain rock everywhere else
export const buried = (id, w, deep, prof) => { const n = Math.round(id / w); if (n % 4 === 3) return []; const x = w * (0.34 + 0.32 * hash(id + 3.1)); const y0 = yOn(prof, x); return [{ x, y: y0 + 62 + 22 * hash(id * 0.7), t: n % 4 === 1 ? 'shell' : 'gem', s: id + 5.3, r: 13 + 4 * hash(id), k: pick(KINDS, id * 0.31 + 2), a: 0.5 * (hash(id * 1.7) - 0.5) }]; };
export const ground = (id, prof, w, top, deep) => piece(`cave:ground:${id}:${Math.round(w)}:${Math.round(deep)}:${prof.map((e) => e.join(',')).join(';')}`, [-2, top - 16, w + 2, deep], (P) => {
  const line = [];
  for (let x = -60 - mod(id, 10); x <= w + 70; x += 10) line.push([x, yOn(prof, x)]); // (on the world's own tens, so two stretches' edges agree)
  const b = poly([...line, [w + 60, deep + 40], [-60, deep + 40]]);
  // (shaded from the same height in every stretch, hill or no hill: from its own top, two that met showed a line between)
  P.detail(b, lin(0, 0, 0, deep, [[0, ROCK[1]], [0.3, ROCK[2]], [1, ROCK[3]]]));
  for (const [d, c, k, a] of [[34, AGATE[3], 10, 0.42], [44, AGATE[1], 5, 0.5], [104, AGATE[4], 16, 0.26]]) P.stroke(line.map(([x, y]) => [x, y + d + bob(x + id, Math.floor(d / 26))]), rgba(c, a), k, { clip: b, blur: 1 });
  for (const q of buried(id, w, deep, prof)) (q.t === 'gem' ? gem : shell)(P, q, b, false);
  // the crust
  const fine = [];
  for (let x = line[0][0]; x <= w + 70; x += 5) fine.push([x, yOn(prof, x) + rime(x + id, 2)]);
  P.stroke(line.map(([x, y]) => [x, y + 15]), rgba(ROCK[4], 0.3), 12, { clip: b, blur: 2.4 });
  P.detail(poly([...line.map(([x, y]) => [x, y - 3]), ...fine.slice().reverse()]), lin(0, 0, 0, 70, [[0, ICE[0]], [1, ICE[2]]]), { clip: b });
  P.stroke(fine, rgba(ROCK[3], 0.45), 1.2, { clip: b });
  P.stroke(line.map(([x, y]) => [x, y + 2]), rgba('#ffffff', 0.95), 1.8, { clip: b });
  P.stroke(line, LINE, 1.8);
}, NONE);
// a shell turned to stone a long time ago, curled up
function shell(P, { x, y, r, s }, clip, neon) {
  const a0 = s * 3;
  const turn = (u, k = 1) => { const a = a0 + u * 12; return [x + Math.cos(a) * r * 1.2 * k * (1 - u * 0.94), y + Math.sin(a) * r * 1.2 * k * (1 - u * 0.94)]; };
  const l = Array.from({ length: 50 }, (_, i) => turn(i / 49));
  const N = NEON[pick(['mint', 'rose', 'aqua'], s)];
  if (neon) { P.stroke(l, rgba(N[2], 0.4), 5, { clip }); P.stroke(l, N[1], 1.6, { clip }); return; }
  const all = ell(x, y, r * 1.28, r * 1.24);
  P.detail(all, lin(x, y - r * 1.2, x, y + r * 1.2, [[0, mixHex(AGATE[1], ROCK[1], 0.2)], [1, mixHex(AGATE[2], ROCK[2], 0.42)]]), { clip });
  P.stroke(l, rgba(AGATE[3], 0.6), 2.2, { clip });
  P.stroke(l.slice(0, 38).map(([a, b]) => [a - 1, b - 1.6]), rgba('#ffffff', 0.5), 1.2, { clip: [].concat(clip, all) });
}
export const groundGlow = (id, prof, w, top, deep) => piece(`cave:glow:ground:${id}:${Math.round(w)}:${Math.round(deep)}:${prof.map((e) => e.join(',')).join(';')}`, [-2, top - 16, w + 2, deep], (P) => {
  const line = [];
  for (let x = -60 - mod(id, 10); x <= w + 70; x += 10) line.push([x, yOn(prof, x)]); // (on the world's own tens, so two stretches' edges agree)
  const b = poly([...line, [w + 60, deep + 40], [-60, deep + 40]]);
  for (const q of buried(id, w, deep, prof)) (q.t === 'gem' ? gem : shell)(P, q, b, true);
  shining(P, (x) => [x, yOn(prof, x)], line[0][0], w + 70, [b, rect(0, -200, w, deep + 400)], (x) => (x + id) * 0.006); // (each stretch keeps to its own: two glows on top of one another would show)
}, NONE);

// ---------- ladders and chains ----------
export const ladder = (h) => piece(`cave:ladder:${h}`, [-17, -16, 17, h + 2], (P) => {
  for (const s of [-1, 1]) { const r = rect(s * 10 - 2, -12, 4, h + 13); brass(P, r, [s * 10 - 2, 0, s * 10 + 2, 0], { across: true, lw: 1.7 }); P.add(ell(s * 10, -13, 3.4, 3.4), BRASS[1], true, { lw: 1.5 }); }
  for (let y = 10, k = 0; y < h - 4; y += 16, k++) { const C = k % 4 === 1 ? ROSE : k % 4 === 3 ? AQUA : ICE; const r = P.add(poly(worn([[-14, y], [-10, y - 3.2], [10, y - 3.2], [14, y], [10, y + 3.2], [-10, y + 3.2]], 1.6)), C[2], true, { lw: 1.5 }); P.detail(poly([[-14, y], [-10, y - 3.2], [10, y - 3.2], [14, y]]), C[1], { clip: r }); P.stroke([[-9, y - 1.4], [7, y - 1.4]], rgba('#ffffff', 0.9), 1, { clip: r }); }
}, O);
// a chain with a plug on the end of it, the kind a bath has: brass beads on a wire
export const chain = (h) => piece(`cave:chain:${h}`, [-12, -6, 12, h + 2], (P) => {
  P.add(rect(-1, 0, 2, h - 32), BRASS[2], true, { lw: 1.4 });
  for (let y = 6; y < h - 38; y += 12) { const b = P.add(ell(0, y, 3.9, 4.1), lin(-4, 0, 4, 0, [[0, BRASS[0]], [0.5, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1.4 }); P.detail(ell(-1.1, y - 1.3, 1.3, 1.1), '#ffffff', { clip: b }); }
  P.add(ell(0, h - 31, 6, 6), rad(-2, h - 33, 8, [[0, BRASS[0]], [0.5, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1.6 });
}, O);
export const plug = () => piece('cave:plug', [-19, -4, 19, 24], (P) => {
  brass(P, soft(-5, -3, 10, 8, 2), [-5, 0, 5, 0], { across: true });
  P.add(poly([[-15, 4], [15, 4], [11, 20], [-11, 20]]), lin(0, 4, 0, 20, [[0, '#a8a2d0'], [1, '#8280b8']]), true, { lw: 2 });
  P.add(soft(-17, 3, 34, 5.4, 2.6), '#c2bce2', true, { lw: 1.8 });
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
  P.add(soft(0, 0, w, PIPE * 2, 8), lin(0, 0, 0, PIPE * 2, [[0, '#c8e2ea'], [1, '#a2c0dc']]), true, { lw: 2.2 });
}, O);
export const pipeFront = (w) => piece(`cave:pipefront:${w}`, [-8, -4, w + 8, PIPE * 2 + 10], (P) => {
  const b = soft(1, 1, w - 2, PIPE * 2 - 2, 7);
  P.detail(b, lin(0, 0, 0, PIPE * 2, [[0, rgba('#ffffff', 0.85)], [0.1, rgba('#ffffff', 0.3)], [0.4, rgba('#d8f6ff', 0.04)], [0.8, rgba('#8cb8d8', 0.08)], [1, rgba('#7898c4', 0.4)]]));
  for (let x = 24; x < w - 70; x += 190) P.stroke([[x, 7], [x + 90, 7]], rgba('#ffffff', 0.8), 2, { clip: b });
  P.stroke([[8, PIPE * 2 - 5], [w - 8, PIPE * 2 - 5]], rgba('#ffffff', 0.35), 1.4, { clip: b });
  const n = Math.max(2, Math.round(w / 190));
  for (let i = 0; i <= n; i++) { const x = lerp(4, w - 4, i / n); brass(P, soft(x - 6, -1.4, 12, PIPE * 2 + 3, 2.4), [0, 0, 0, PIPE * 2], { lw: 2 }); }
}, O);

export const rockPieces = () => [dock(112), plug(), tag(1), tag(2), tag(3), bloom(0), bloom(1), bloom(2), slabGlow(72)];
