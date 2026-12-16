// What grows on the Fox Shrine Path, and what the hill's made of: the Great Maple (the foxes' bank) and its clipped clouds of
// leaves, the two sacred cedars with their ropes on, the leaves that carry you, pampas grass, and the ground: ink-blue earth
// laid down in soft beds, with the foxes' own front rooms just under the path.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, O, INK, edge, VERM, CAP, GOLD, PAPER, MOSS, EARTH, STONE, MAPLE, GINKGO, BARK, STRAW, stroke, rope, tassel, moss, tuft, momiji, foliage, cushion } from './paint.js';

// ---------- the maple ----------
export const VAULT = [0, -56, 33]; // the round door in its trunk: where, and how wide
// `pads`: where each of its clouds is, from its foot
export const maple = (pads, key) => piece(`shrine:maple:${key}`, [-250, -490, 260, 12], (P) => {
  const trunk = [[0, 6], [-4, -70], [-22, -140], [2, -214], [34, -290], [16, -372], [0, -452]];
  const tw = (u) => lerp(132, 36, Math.min(1, u * 1.15) ** 0.72);
  const G = lin(-70, 0, 70, 0, [[0, BARK[2]], [0.28, BARK[1]], [0.6, BARK[2]], [1, BARK[4]]]);
  // its arms, out to each cloud
  const l = cr(trunk, false, 12);
  for (const [x, y, w] of pads) {
    const from = l.reduce((b, q) => (Math.abs(q[1] - (y + 74)) < Math.abs(b[1] - (y + 74)) ? q : b), l[0]);
    for (const [end, d, t] of [[x + w * 0.1, 24, 1], [x + (x < 0 ? -1 : 1) * w * 0.28, 22, 0.6], [x - (x < 0 ? -1 : 1) * w * 0.22, 26, 0.5]]) {
      const line = [[from[0], from[1] + 10], [lerp(from[0], end, 0.4), from[1] - 14], [lerp(from[0], end, 0.8), y + d + 22], [end, y + d - 6]];
      const b = P.add(poly(ribbon(line, (u) => lerp(27, 9, u) * t + 2, { n: 8 })), G, true, { lw: 1.8 });
      const c = cr(line, false, 8);
      P.stroke(c.map(([a, e]) => [a, e - 5 * t]), rgba(BARK[0], 0.6), 2.2 * t, { clip: b });
      P.stroke(c.map(([a, e]) => [a, e + 5 * t]), rgba(BARK[5], 0.4), 3 * t, { clip: b });
    }
  }
  const body = P.add(poly(ribbon(trunk, tw, { n: 12 })), G, true, { lw: 1.8 });
  // roots, flaring into the ground
  for (const [x, y, w, s] of [[-92, 6, 24, -1], [-66, 8, 28, -1], [70, 8, 28, 1], [94, 6, 22, 1]]) {
    const b = P.add(poly(ribbon([[s * 34, -56], [s * 50, -26], [x * 0.82, -6], [x, y]], (u) => lerp(44, w * 0.4, u), { n: 8 })), G, true, { lw: 1.8 });
    P.stroke(cr([[s * 30, -60], [s * 45, -32], [x * 0.8, -12], [x, y - 5]], false, 6), rgba(BARK[0], 0.55), 2.4, { clip: b });
  }
  P.detail(poly(ribbon(trunk, tw, { n: 12 })), G);
  // bark: long plates down it, and knots
  for (let k = 0; k < 22; k++) {
    const u0 = 0.8 * hash(k * 1.7);
    const s = (hash(k * 3.1) - 0.5) * 0.84;
    const run = [];
    for (let i = 0; i < 9; i++) { const u = Math.min(0.97, u0 + i * 0.022); const q = l[Math.floor(u * (l.length - 1))]; run.push([q[0] + s * tw(u) + 1.8 * Math.sin(i * 1.4 + k), q[1]]); }
    P.stroke(run, rgba(BARK[4], 0.6), 2, { clip: body });
    P.stroke(run.map(([x, y]) => [x + 2, y]), rgba(BARK[0], s < 0.1 ? 0.5 : 0.2), 1.3, { clip: body });
  }
  for (const [x, y, r] of [[22, -262, 8], [-28, -150, 9], [30, -120, 6]]) { P.detail(ell(x, y, r, r * 1.2), mixHex(BARK[3], BARK[2], 0.4), { clip: body }); P.detail(ell(x + r * 0.12, y + r * 0.16, r * 0.62, r * 0.8), mixHex(BARK[3], BARK[4], 0.4), { clip: body, blur: 1 }); P.stroke(cr([[x - r, y + r], [x, y + r * 1.5], [x + r, y + r]], false, 4), rgba(BARK[0], 0.6), 1.5, { clip: body }); }
  // the rope round it: it's a holy tree as well as a bank
  rope(P, [[-61, -126], [-20, -112], [22, -113], [44, -124]], (u) => 10 + 5 * Math.sin(Math.PI * u), { lay: 6 });
  for (const x of [-34, 28]) tassel(P, x, -108, 1.1);
  // the vault: a round iron mouth with gold behind it
  const [vx, vy, r] = VAULT;
  P.add(ell(vx, vy, r + 8, r + 8), lin(0, vy - r, 0, vy + r, [[0, GOLD[1]], [0.5, GOLD[3]], [1, GOLD[4]]]), true, { lw: 1.8 });
  const hole = P.add(ell(vx, vy, r, r), rad(vx + 4, vy + 12, r * 1.3, [[0, '#ffd46a'], [0.5, '#b8603a'], [1, '#3c1c30']]), true, { lw: 1.7 });
  for (let k = 0; k < 34; k++) { const a = hash(k * 1.3); const b = hash(k * 2.9); P.add(momiji(vx - r + 2 * r * a, vy + r - 24 * b * Math.sin(Math.PI * a) - 2, 6.4, TAU * hash(k)), [GINKGO[1], MAPLE[1], GINKGO[2], MAPLE[2]][k % 4], true, { lw: 1.3, clip: hole, lineClip: hole }); }
  for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU + 0.2; P.detail(ell(vx + Math.cos(a) * (r + 4), vy + Math.sin(a) * (r + 4), 1.8, 1.8), GOLD[0]); P.stroke([[vx + Math.cos(a) * (r + 4) - 1.6, vy + Math.sin(a) * (r + 4) + 1.4], [vx + Math.cos(a) * (r + 4) + 1.6, vy + Math.sin(a) * (r + 4) + 1.4]], rgba(GOLD[4], 0.7), 0.9); }
  for (const x of [-70, -44, 48, 76]) moss(P, [[x - 8, 1], [x, -3], [x + 8, 1]], { r: 4.4, seed: x });
}, O);
export const vaultdoor = () => piece('shrine:vaultdoor', [-38, -38, 38, 38], (P) => {
  const r = VAULT[2] + 2;
  const b = P.add(ell(0, 0, r, r), lin(-r, -r, r, r, [[0, GOLD[0]], [0.35, GOLD[1]], [0.7, GOLD[2]], [1, GOLD[3]]]), true, { lw: 1.8 });
  P.stroke(cr(Array.from({ length: 16 }, (_, k) => [Math.cos((k / 16) * TAU) * (r - 6), Math.sin((k / 16) * TAU) * (r - 6)]), true, 3), rgba(GOLD[4], 0.6), 2, { clip: b });
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; P.detail(ell(Math.cos(a) * (r - 11), Math.sin(a) * (r - 11), 2, 2), GOLD[4], { clip: b }); P.detail(ell(Math.cos(a) * (r - 11) - 0.6, Math.sin(a) * (r - 11) - 0.7, 1, 1), GOLD[0], { clip: b }); }
  const m = P.add(momiji(0, 4, 15), lin(0, -12, 0, 14, [[0, MAPLE[1]], [1, MAPLE[3]]]), true, { lw: 1.7 });
  for (const a of [-1, 0, 1]) P.stroke([[0, 4], [Math.sin(a) * 11, 4 - Math.cos(a) * 11]], rgba(MAPLE[4], 0.6), 1.1, { clip: m });
}, O);
export const vaultwheel = () => piece('shrine:vaultwheel', [-17, -17, 17, 17], (P) => {
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; P.stroke([[0, 0], [Math.cos(a) * 12, Math.sin(a) * 12]], edge(GOLD[2]), 4.6); P.stroke([[0, 0], [Math.cos(a) * 12, Math.sin(a) * 12]], GOLD[2], 3); P.add(ell(Math.cos(a) * 12, Math.sin(a) * 12, 3.4, 3.4), VERM[2], true, { lw: 1.6 }); }
  P.add(ell(0, 0, 4.4, 4.4), GOLD[1], true, { lw: 1.8 });
}, O);
// one of its clouds: level on top, round underneath
export const pad = (w, seed, crown = false) => piece(`shrine:pad:${w}:${seed}:${crown ? 1 : 0}`, [-w / 2 - 22, -18, w / 2 + 22, crown ? 112 : 82], (P) => {
  const h = crown ? 92 : 62;
  const C = seed % 3 === 1 ? [MAPLE[0], '#ffb458', '#f5803e', '#d4553a', '#9a3840', '#5c2436'] : MAPLE;
  const s = cushion(w, h, seed * 5 + 1);
  P.add(s, lin(0, 0, 0, h, [[0, C[1]], [0.3, C[2]], [0.75, C[3]], [1, C[4]]]), true, { lw: 1.8 });
  foliage(P, s, -w / 2 - 6, 6, w / 2 + 6, h, { C: [mixHex(C[0], C[1], 0.5), mixHex(C[1], C[2], 0.3), C[2], C[3], C[4], C[5]], seed: seed * 3, r: crown ? 6.4 : 5.6, n: Math.round((w * h) / (crown ? 520 : 420)) });
  P.stroke(cr([[-w / 2 - 2, h * 0.24], [-w * 0.25, h * 0.72], [w * 0.1, h * 0.74], [w / 2, h * 0.3]], false, 6), rgba(C[5], 0.24), 15, { clip: s, blur: 4 });
  // the top, where you walk: clipped flat, every leaf laid the same way
  P.detail(rect(-w / 2 - 4, -1, w + 8, 5), C[0], { clip: s });
  for (let x = -w / 2 + 5, k = 0; x < w / 2 - 3; x += 6.6, k++) P.detail(momiji(x, 5.4, 6.2, (hash(k + seed) - 0.5) * 0.9), [C[0], C[1], C[1], C[2]][Math.floor(hash(k * 3 + seed) * 4)], { clip: s });
  // and leaves stuck out over the edge of it
  for (const [x, y, a, c] of [[-w / 2 - 7, 9, -1.3, 2], [-w / 2 + 2, h * 0.5, -2, 3], [w / 2 + 7, 8, 1.4, 1], [w / 2 - 1, h * 0.46, 2.1, 2], [-w * 0.2, h * 0.94, 2.9, 3], [w * 0.16, h * 0.96, -2.8, 2]]) P.add(momiji(x, y, 7, a), C[c], true, { lw: 1.7 });
}, O);

// ---------- the cedars ----------
// a cedar frond, hanging from (x, y): three soft fingers
const sprig = (x, y, r, a) => { const d = 1 + 0.3 * Math.sin(a * 3); const l = r * 0.34 * Math.sin(a); return poly(cr([[x - r * 0.5, y - r * 0.5], [x + r * 0.5, y - r * 0.5], [x + r * 0.72 + l, y + r * 0.5 * d], [x + r * 0.5 + l, y + r * 0.86 * d], [x + r * 0.28, y + r * 0.5], [x + l, y + r * 1.35 * d], [x - r * 0.28, y + r * 0.5], [x - r * 0.52 + l, y + r * 0.9 * d], [x - r * 0.72 + l, y + r * 0.46 * d]], true, 3)); };
const CEDAR = ['#cfe096', '#98bf76', '#679f69', '#467f68', '#356659', '#2a5050'];
// `h` from its flat top to the ground; `x0, x1` how far the top goes either side of the trunk
export const cedar = (h, x0, x1, k) => piece(`shrine:cedar${k}:${h}:${x0}:${x1}`, [Math.min(-150, x0 - 24), -20, Math.max(150, x1 + 24), h + 8], (P) => {
  const tw = (u) => lerp(58, 98, u ** 1.5);
  const line = [[0, 12], [k ? -4 : 4, h * 0.36], [0, h * 0.7], [0, h + 3]];
  const body = P.add(poly(ribbon(line, tw, { n: 10, caps: false })), lin(-46, 0, 46, 0, [[0, BARK[3]], [0.22, BARK[1]], [0.5, BARK[2]], [1, BARK[4]]]), true, { lw: 1.8 });
  // buttress roots
  for (const s of [-1, 1]) P.add(poly(cr([[s * 30, h - 62], [s * 44, h - 30], [s * 60, h - 4], [s * 56, h + 3], [s * 26, h + 3]], true, 5)), lin(-50, 0, 50, 0, [[0, BARK[2]], [0.4, BARK[2]], [1, BARK[4]]]), true, { lw: 1.8 });
  P.detail(poly(ribbon(line, tw, { n: 10, caps: false })), lin(-46, 0, 46, 0, [[0, BARK[3]], [0.22, BARK[1]], [0.5, BARK[2]], [1, BARK[4]]]));
  for (let i = 0; i < 46; i++) {
    const u = hash(i * 1.7 + k);
    const v = hash(i * 2.9 + k * 3) * 0.94;
    const x = (u - 0.5) * tw(v) * 0.94;
    const len = 26 + 60 * hash(i + k);
    P.stroke(cr([[x, h * v], [x + 2 * (hash(i) - 0.5), h * v + len * 0.5], [x * 1.04, h * v + len]], false, 4), rgba(BARK[4], 0.62), 2, { clip: body });
    P.stroke([[x + 2, h * v + 4], [x + 2, h * v + len * 0.8]], rgba(BARK[0], u < 0.55 ? 0.42 : 0.14), 1.5, { clip: body });
  }
  moss(P, [[-46, h], [-20, h - 5], [8, h]], { r: 5, seed: k + 9 });
  // boughs, drooping, darker the lower they are
  const fan = (x, y, w, d, s, q) => {
    // a bough: level along the top, its fronds hanging off it longer toward the trunk
    const low = [];
    for (let i = 0; i <= 8; i++) { const u = 1 - i / 8; const l = d * (0.34 + 0.62 * Math.sin(Math.PI * clamp(0.24 + (1 - u) * 0.62, 0, 1))); low.push([x + s * w * (u + (i < 8 ? -0.06 : 0)), y + l * (0.78 + 0.3 * hash(i * 3 + x + y))]); if (i < 8) low.push([x + s * w * (u - 0.1), y + l * 0.62]); }
    const b = P.add(poly(cr([[x, y - d * 0.26], [x + s * w * 0.4, y - d * 0.34], [x + s * w * 0.82, y - d * 0.12], [x + s * w * 1.04, y + d * 0.16], ...low], true, 4)), lin(0, y - d * 0.3, 0, y + d, [[0, mixHex(CEDAR[1], CEDAR[3], q)], [1, mixHex(CEDAR[3], CEDAR[5], q)]]), true, { lw: 1.8 });
    foliage(P, b, Math.min(x, x + s * w), y - d * 0.4, Math.max(x, x + s * w), y + d, { C: CEDAR.map((c) => mixHex(c, CEDAR[4], q * 0.5)), seed: x + y, r: 5.4, leaf: sprig });
  };
  for (const [v, w, s] of k ? [[0.2, 92, -1], [0.3, 100, 1], [0.5, 74, 1]] : [[0.2, 96, 1], [0.31, 92, -1], [0.52, 70, -1]]) fan(s * 22, h * v, w, 46, s, 0.25 + v * 0.7);
  // ropes round it, and its paper
  for (const [v, t] of [[0.42, 14], [0.72, 17]]) { const w = tw(v) / 2 + 3; rope(P, [[-w, h * v - 6], [-w * 0.4, h * v + 6], [w * 0.4, h * v + 6], [w, h * v - 6]], (u) => t * (0.7 + 0.4 * Math.sin(Math.PI * u)), { lay: t * 0.5 }); }
  // the top: where the lightning took it, grown over flat
  const w = x1 - x0;
  const m = (x0 + x1) / 2;
  const shape = cushion(w, 74, 4 + k * 3);
  const M = new Path2D();
  M.addPath(shape, { a: 1, b: 0, c: 0, d: 1, e: m, f: 0 });
  P.add(M, lin(0, 0, 0, 74, [[0, CEDAR[1]], [0.35, CEDAR[2]], [1, CEDAR[4]]]), true, { lw: 1.8 });
  foliage(P, M, x0 - 6, 6, x1 + 6, 74, { C: CEDAR, seed: 31 + k, r: 6, leaf: sprig });
  P.detail(rect(x0 - 4, -1, w + 8, 5), CEDAR[0], { clip: M });
  for (let x = x0 + 6, i = 0; x < x1 - 4; x += 6, i++) P.detail(sprig(x, 4.5, 5.4, i), [CEDAR[0], CEDAR[1], CEDAR[1], CEDAR[2]][Math.floor(hash(i * 3 + k) * 4)], { clip: M });
}, O);
export const BELTS = [[0.42, 14], [0.72, 17]];

// the straw rope between the second cedar and the great gate, thick enough to walk on
export const straw = (w) => piece(`shrine:straw:${w}`, [-w / 2 - 26, -14, w / 2 + 26, 50], (P) => {
  rope(P, [[-w / 2 - 9, 10], [-w * 0.2, 12], [w * 0.2, 12], [w / 2 + 9, 10]], () => 23, { lay: 10, lw: 1.8 });
  for (let x = -w / 2 + 8; x < w / 2; x += 13) P.stroke([[x, -1], [x + 4 * (hash(x) - 0.2), -5 - 2 * hash(x * 2)]], STRAW[1], 1.5);
  for (const u of [-0.28, 0.28]) tassel(P, u * w, 22, 1.25);
}, O);
// the lantern hung between the cedars, its lid wide enough to stand on
export const greatlantern = (w) => piece(`shrine:great:${w}`, [-w / 2 - 12, -6, w / 2 + 12, 116], (P) => {
  const r = w / 2 + 4;
  const b = P.add(poly(cr([[-r * 0.66, 8], [r * 0.66, 8], [r, 28], [r * 1.03, 46], [r, 64], [r * 0.66, 84], [-r * 0.66, 84], [-r, 64], [-r * 1.03, 46], [-r, 28]], true, 6)), rad(0, 46, r * 1.3, [[0, '#ffe9a8'], [0.45, '#ff9c58'], [1, '#d8442e']]), true, { lw: 1.8 });
  for (let k = 0; k < 8; k++) { const y = 14 + k * 9.2; const q = r * Math.sin(Math.acos(clamp((y - 46) / 60, -1, 1))); P.stroke(cr([[-q - 4, y - 2], [0, y + 3], [q + 4, y - 2]], false, 6), rgba(VERM[4], 0.42), 1.5, { clip: b }); P.stroke(cr([[-q - 4, y - 0.4], [0, y + 4.6], [q + 4, y - 0.4]], false, 6), rgba('#fff0c0', 0.4), 1.2, { clip: b }); }
  // a ring, in one breath
  stroke(P, [[6, 28], [-12, 32], [-20, 48], [-10, 64], [10, 64], [20, 50], [16, 35]], 6.4, VERM[4], 5, { sweep: true, clip: b, paper: '#ffb86a' });
  for (const [y, q, t] of [[-0.5, w / 2, 11], [82, r * 0.7, 9]]) { const c = P.add(soft(-q, y, q * 2, t, 3), lin(0, y, 0, y + t, [[0, CAP[1]], [1, CAP[4]]]), true, { lw: 1.8 }); P.stroke([[-q + 4, y + 2.4], [q - 4, y + 2.4]], CAP[0], 1.5, { clip: c }); }
  P.stroke([[0, 91], [0, 96]], VERM[3], 2.4);
  tassel(P, 0, 95, 1.2, [VERM[0], VERM[1], VERM[2], VERM[3], VERM[4], VERM[5]]);
}, O);
// what it hangs by: from a trunk at (0, 0) to (w, h)
export const hanger = (w, h) => piece(`shrine:hanger:${w}:${h}`, [Math.min(0, w) - 12, -12, Math.max(0, w) + 12, h + 34], (P) => { rope(P, [[0, 0], [w * 0.36, h * 0.7 + 12], [w * 0.75, h + 8], [w, h]], () => 6.4, { lay: 5, lw: 1.9 }); }, O);

// ---------- the leaves that carry you ----------
export const raft = (w, k) => piece(`shrine:raft:${w}:${k}`, [-w / 2 - 22, -20, w / 2 + 26, 36], (P) => {
  const C = k % 2 ? MAPLE : GINKGO;
  const h = w / 2;
  // a leaf as big as a mat, lying flat, its fingers curled up at the ends
  const s = P.add(poly(cr([[-h - 10, -11], [-h + 2, -2], [-h * 0.6, 0], [0, 0], [h * 0.6, 0], [h - 2, -2], [h + 10, -12], [h + 5, 4], [h * 0.82, 13], [h * 0.6, 12], [h * 0.46, 21], [h * 0.22, 17], [0, 25], [-h * 0.22, 17], [-h * 0.46, 21], [-h * 0.6, 12], [-h * 0.82, 13], [-h - 5, 4]], true, 4)), lin(0, -8, 0, 25, [[0, C[1]], [0.35, C[2]], [1, C[4]]]), true, { lw: 1.8 });
  P.stroke(cr([[-h - 8, -9], [-h + 2, 1], [-h * 0.6, 2.4], [h * 0.6, 2.4], [h - 2, 1], [h + 8, -9]], false, 5), C[0], 2.6, { clip: s });
  for (const u of [-0.8, -0.44, 0, 0.44, 0.8]) { P.stroke(cr([[u * h * 0.16, 4], [u * h * 0.6, 8], [u * h * 1.02, 19 - 12 * Math.abs(u)]], false, 4), rgba(C[4], 0.6), 1.7, { clip: s }); }
  P.stroke(cr([[h * 0.1, 3], [h * 0.7, 5], [h + 2, 0], [h + 18, -15]], false, 6), edge(C[3]), 4);
  P.stroke(cr([[h * 0.1, 3], [h * 0.7, 5], [h + 2, 0], [h + 18, -15]], false, 6), C[3], 2.4);
  // a red stamp: this one's worth a great deal
  P.stroke(cr(Array.from({ length: 10 }, (_, i) => [-h * 0.34 + Math.cos((i / 10) * TAU) * 6.4, 8.6 + Math.sin((i / 10) * TAU) * 4.2]), true, 3), rgba(VERM[4], 0.85), 1.6, { clip: s });
}, O);
// one falling leaf of the foxes' money, stamped
export const note = (k) => piece(`shrine:note${k}`, [-11, -11, 11, 11], (P) => { const C = [MAPLE, GINKGO, MAPLE][k]; const l = P.add(momiji(0, 2, 8.4), lin(0, -7, 0, 6, [[0, C[1]], [1, C[k === 2 ? 3 : 2]]]), true, { lw: 1.6 }); for (const a of [-1, 0, 1]) P.stroke([[0, 2], [Math.sin(a) * 6, 2 - Math.cos(a) * 6]], rgba(C[4], 0.55), 0.8, { clip: l }); }, O);

// ---------- ropes to climb ----------
export const bellrope = (l) => piece(`shrine:bellrope:${l}`, [-14, -4, 14, l + 8], (P) => {
  const n = Math.max(3, Math.round(l / 40));
  rope(P, Array.from({ length: n + 1 }, (_, k) => [0, 14 + ((l - 22) * k) / n]), () => 8.4, { lay: 5.6, lw: 1.7, C: [PAPER[0], PAPER[1], PAPER[2], PAPER[3], PAPER[4], PAPER[5]] });
  // a red band tied round it every so often, to put a hand on
  for (let y = 46; y < l - 26; y += 62) { const b = P.add(soft(-5, y, 10, 6.4, 2.4), lin(-5, 0, 5, 0, [[0, VERM[1]], [0.5, VERM[2]], [1, VERM[3]]]), true, { lw: 1.4 }); P.stroke([[-4, y + 3.4], [4, y + 2.6]], rgba(VERM[0], 0.5), 1, { clip: b }); }
  P.stroke([[0, -2], [0, 4]], STRAW[3], 4);
  const b = P.add(ell(0, 9, 9.4, 9), lin(-8, 2, 8, 18, [[0, GOLD[0]], [0.4, GOLD[2]], [1, GOLD[4]]]), true, { lw: 1.8 });
  P.stroke([[-9, 10.4], [9, 10.4]], rgba(GOLD[4], 0.9), 1.7, { clip: b });
  P.detail(ell(0, 14, 2, 1.6), GOLD[5]);
  P.detail(ell(-3.2, 5, 2.2, 1.5, -0.5), '#ffffff');
  tassel(P, 0, l - 12, 1);
}, O);

// ---------- grass ----------
// a plume: hair by hair, all of it hanging to one side of its stalk
export const pampas = (k) => piece(`shrine:pampas${k}`, [-18, -66, 36, 6], (P) => {
  const l = [54, 45, 37][k];
  const stalk = cr([[0, 3], [0.6, -l * 0.46], [4 + k, -l * 0.8], [12 + k * 2, -l]], false, 10);
  for (const [a, b, c] of [[[-5, -l * 0.28], [-14, -l * 0.36], '#a09a5c'], [[4, -l * 0.3], [15, -l * 0.3], '#b6ae68'], [[-2, -l * 0.34], [-5, -l * 0.6], '#8f9058']]) P.detail(poly(ribbon([[0, 3], a, b], (u) => 2.3 * (1 - u * 0.86), { n: 5 })), c);
  P.stroke(stalk, '#a3905a', 1.7);
  const n = 30;
  const hair = (i, dark) => {
    const u = i / (n - 1);
    const [x, y] = stalk[Math.min(stalk.length - 1, Math.round((0.46 + 0.54 * u) * (stalk.length - 1)))];
    const long = (7 + 9 * Math.sin(Math.PI * Math.min(1, 0.2 + u * 0.75))) * (0.8 + 0.4 * hash(i * 2.3 + k));
    const side = i % 3 === 0 ? -0.55 : 1;
    const tip = [x + side * long * 0.72 + 3 * u, y + long * (0.1 + 0.62 * (1 - u)) - 2 * u];
    P.detail(poly(ribbon([[x - 0.5, y - 1], [(x + tip[0]) / 2 + side, (y + tip[1]) / 2 - long * 0.24], tip], (v) => (dark ? 4.4 : 3.1) * (1 - v * 0.82), { n: 4 })), dark ? rgba('#c39a80', 0.75) : ['#fff6e2', '#f8e4c6', '#eecfae'][(i * 5 + k) % 3]);
  };
  for (let i = 0; i < n; i++) hair(i, true);
  for (let i = 0; i < n; i++) hair(i, false);
}, O);
export const tufts = (k) => piece(`shrine:tuft${k}`, [-16, -20, 16, 5], (P) => { tuft(P, -4, 0, k * 3 + 1); tuft(P, 5, 0.4, k * 5 + 2, MOSS, 0.8); if (k === 2) P.add(momiji(8, -2, 5, 1), MAPLE[2], true, { lw: 1.3 }); }, O);

// ---------- the ground ----------
// what the stones are bedded in: earth gone green
const JOIN = mixHex(EARTH[1], MOSS[3], 0.42);
// One stretch of the hill: `prof` its line (relative to (a, y0)), `w` long, `depth` down to the bottom of the map. `wet`:
// the gully, where the stream lies in it.
export const ground = (a, prof, w, top, depth, wet) => piece(`shrine:ground:${a}:${w}:${depth}:${wet ? wet.join(',') : 0}:${prof.map((q) => q.join(',')).join(';')}`, [-3, top - 12, w + 3, depth], (P) => {
  const at = (x) => { for (let i = 1; i < prof.length; i++) if (x <= prof[i][0]) return prof[i - 1][1] + ((prof[i][1] - prof[i - 1][1]) * (x - prof[i - 1][0])) / (prof[i][0] - prof[i - 1][0] || 1); return prof.at(-1)[1]; };
  const slope = (x) => Math.abs(at(x + 3) - at(x - 3)) > 1;
  const [p, q] = [prof[0][0], prof.at(-1)[0]];
  const body = new Path2D();
  prof.forEach(([x, y], i) => (i ? body.lineTo(x, y) : body.moveTo(x, y)));
  body.lineTo(q, depth + 20);
  body.lineTo(p, depth + 20);
  body.closePath();
  // darker the deeper it goes, always measured from the path above it, so one stretch runs into the next without a join
  const line = (d) => { const l = []; const r = Math.min(300, d * 0.7); for (let x = -16; x <= w + 16; x += 8) l.push([x, (at(x - r) + at(x - r / 2) + at(x) * 2 + at(x + r / 2) + at(x + r)) / 6 + d]); return l; };
  const SHADE = [[0, EARTH[1]], [70, EARTH[2]], [210, EARTH[3]], [430, EARTH[4]], [700, EARTH[5]]];
  const shade = (d) => { const k = Math.max(1, SHADE.findIndex(([v]) => v >= d)); if (d >= 700) return EARTH[5]; const [[u, c], [v, e]] = [SHADE[k - 1], SHADE[k]]; return mixHex(c, e, (d - u) / (v - u)); };
  P.add(body, EARTH[1], true, { lw: 1.8 });
  for (let d = 8; d < 720; d += 8) { const l = line(d); if (l.every(([, y]) => y > depth)) break; P.detail(poly([...l, [w + 16, depth + 20], [-16, depth + 20]]), shade(d), { clip: body }); }
  // soft beds one under the other, each with a pale lip; nothing ruled, nothing scratched
  for (let j = 0; j < 12; j++) {
    const d = 44 + j * 50;
    const base = line(d);
    if (base.every(([, y]) => y > depth + 20)) break;
    const l = base.map(([x, y]) => { const wx = x + a; return [x, y + 9 * Math.sin(wx * 0.0093 + j * 1.9) + 4 * Math.sin(wx * 0.021 + j * 2.7)]; });
    const deep = (x) => 15 + 8 * Math.sin((x + a) * 0.012 + j * 2.3);
    P.detail(poly([...l, ...l.map(([x, y]) => [x, y + deep(x)]).reverse()]), rgba(j % 2 ? EARTH[4] : EARTH[0], j % 2 ? 0.2 : 0.11), { clip: body });
    P.stroke(l, rgba(EARTH[0], 0.2), 2.4, { clip: body });
  }
  // a few stones lying in it, the earth's own colour
  for (let k = Math.floor((a - 120) / 260); k * 260 < a + w + 120; k++) for (let j = 0; j < 2; j++) {
    const x = k * 260 + 210 * hash(k * 3.1 + j * 7) - a;
    const y = at(x) + 150 + j * 130 + 60 * hash(k * 5.3 + j);
    if (y > depth + 30) continue;
    const r = 13 + 12 * hash(k * 2.3 + j * 5);
    const q = k * 5 + j;
    const C = shade(y - at(x));
    const s = P.detail(poly(cr(Array.from({ length: 7 }, (_, i) => { const t = (i / 7) * TAU + 0.4; const z = r * (0.8 + 0.34 * hash(q + i * 1.7)); return [x + Math.cos(t) * z * 1.5, y + Math.sin(t) * z * 0.8]; }), true, 5)), lin(0, y - r, 0, y + r, [[0, mixHex(C, '#b9c8bc', 0.42)], [0.5, mixHex(C, '#8fa6a0', 0.22)], [1, mixHex(C, EARTH[5], 0.3)]]), { clip: body });
    P.detail(ell(x - r * 0.3, y - r * 0.44, r * 0.9, r * 0.22, -0.12), rgba('#e2ecd8', 0.22), { clip: [body, s] });
  }
  if (wet) {
    // the stream lies in it, over its own bed, and the path goes across on stones
    const [wa, wb, wy] = wet;
    const bed = cr([[wa - 4, wy + 2], [wa + 26, wy + 30], [(wa + wb) / 2, wy + 46], [wb - 26, wy + 32], [wb + 4, wy + 2]], false, 10);
    const pool = P.add(poly([[wa - 4, wy + 2], [wb + 4, wy + 2], ...bed.reverse()]), lin(0, wy, 0, wy + 46, [[0, '#c4f0dc'], [0.2, '#7cc8bc'], [0.6, '#4494a0'], [1, '#2c6480']]), true, { lw: 1.8, clip: body, lineClip: body });
    P.stroke([[wa, wy + 4], [wb, wy + 4]], rgba('#ffffff', 0.85), 1.8, { clip: [body, pool] });
    for (let k = Math.floor((wa + a) / 34); k * 34 < wb + a; k++) { const x = k * 34 + 20 * hash(k) - a; P.detail(ell(x, wy + 40 + 8 * hash(k * 3), 9 + 5 * hash(k * 2), 4), ['#8cb4ac', '#5c8c94', '#b4c8b0'][Math.abs(k) % 3], { clip: [body, pool], alpha: 0.7 }); }
  }
  const inWater = (x) => wet && x > wet[0] && x < wet[1];
  // the path on top: long flat stones on the level, a stair up the hillsides, moss between
  if (!wet) P.stroke(prof.map(([x, y]) => [x, y + 7]), JOIN, 13, { clip: body });
  else for (const [u, v] of [[p, wet[0]], [wet[1], q]]) { const l = [[u, at(u)], ...prof.filter(([x]) => x > u && x < v), [v, at(v)]]; P.stroke(l.map(([x, y]) => [x, y + 7]), JOIN, 13, { clip: body }); }
  for (let k = Math.floor((a - 60) / 42) - 1; k * 42 < a + w + 60; k++) {
    let x0 = k * 42 + 7 * (hash(k * 2.1) - 0.5) - a;
    let x1 = (k + 1) * 42 + 7 * (hash((k + 1) * 2.1) - 0.5) - a;
    // (where the stair begins, the last stone's cut to fit)
    for (const [c] of prof) if (c > x0 - 16 && c < x1 + 16) { if (slope(c - 8) && c < x1 - 13) x0 = c - 2; else if (slope(c + 8) && c > x0 + 13) x1 = c + 2; }
    const m = (x0 + x1) / 2;
    if (x1 - x0 < 13 || slope(m)) continue;
    const y = at(m);
    const d = 11 + 5 * hash(k * 5);
    const c = hash(k * 3.7);
    const s = P.add(poly(cr([[x0 + 2, y + 1], [x0 + 5, y], [x1 - 5, y], [x1 - 2, y + 1], [x1 - 2.4, y + d * 0.7], [x1 - 8, y + d], [x0 + 7, y + d + 1], [x0 + 2, y + d * 0.6]], true, 3)), lin(0, y, 0, y + d, [[0, STONE[1]], [0.4, mixHex(STONE[2], STONE[1], c * 0.6)], [1, STONE[4]]]), true, { lw: 1.9 });
    P.stroke([[x0 + 5, y + 1.6], [x1 - 5, y + 1.6]], STONE[0], 1.9, { clip: s });
    if (c > 0.7) P.stroke(cr([[m - 6, y + 2], [m - 2, y + 7], [m + 1, y + d]], false, 4), rgba(STONE[5], 0.5), 1.1, { clip: s });
    if (inWater(m)) continue;
    // moss grown up through the join, level with the stones
    for (const [e, t] of [[-2.6, 5], [0.4, 7.4], [2.8, 4.6]]) P.detail(poly([[x0 + e - 1.5, y + 3], [x0 + e * 1.5, y - t * 0.44], [x0 + e + 1.5, y + 3]]), e ? MOSS[2] : MOSS[1]);
    P.detail(poly(cr([[x0 - 4.4, y + 1.4], [x0, y + 0.3], [x0 + 4.4, y + 1.4], [x0 + 2.2, y + 7], [x0, y + 12], [x0 - 2.2, y + 7]], true, 4)), lin(0, y, 0, y + 12, [[0, MOSS[1]], [0.4, MOSS[2]], [1, JOIN]]));
  }
  // each step a block of its own, let into the slope
  for (let k = Math.floor((a - 40) / 17) - 1; k * 17 < a + w + 40; k++) {
    const x = k * 17 - a;
    if (!slope(x + 8)) continue;
    const [y0, y1] = [at(x), at(x + 17)];
    const y = (y0 + y1) / 2 - 0.5;
    const up = y1 < y0 ? 1 : -1;
    const s = P.add(rect(x - (up < 0 ? 4 : 0), y, 21, 15), lin(0, y, 0, y + 15, [[0, STONE[1]], [0.35, mixHex(STONE[2], STONE[3], hash(k) * 0.5)], [1, STONE[4]]]), true, { lw: 1.8 });
    P.stroke([[x - 2, y + 1.6], [x + 19, y + 1.6]], STONE[0], 2, { clip: s });
    if (hash(k * 3.3) > 0.62) { P.detail(ell(x + 8 + 6 * hash(k), y + 1.4, 5, 2), MOSS[2], { clip: s }); P.detail(ell(x + 8 + 6 * hash(k), y + 0.8, 3.4, 1.2), MOSS[1], { clip: s }); }
  }
}, O);

// The foxes' front rooms, a window's worth of each, just under the path, and never anybody in: whoever it is has always
// just gone. 0 the counting room; 1 the bed; 2 the kettle
export const DEN = [62, 29];
const DARK = ['#7d5058', '#a86a58', '#d99a62', '#ffd48c'];
export const den = (k) => piece(`shrine:den${k}`, [-74, -42, 74, 42], (P) => {
  const [rx, ry] = DEN;
  const pts = Array.from({ length: 14 }, (_, i) => { const t = (i / 14) * TAU; const z = 1 + 0.04 * Math.sin(i * 2.1 + k * 3); const e = (v) => Math.sign(v) * Math.abs(v) ** 0.72; return [e(Math.cos(t)) * rx * z, e(Math.sin(t)) * ry * z]; });
  P.detail(poly(cr(pts.map(([x, y]) => [x * 1.08, y * 1.15]), true, 4)), rgba(EARTH[4], 0.55), { blur: 1.5 });
  const r = P.add(poly(cr(pts, true, 4)), rad(0, 6, rx, [[0, DARK[3]], [0.5, DARK[2]], [1, DARK[1]]]), true);
  // its floor, boarded, with a round mat
  P.detail(poly(cr([[-rx - 4, 14], [-20, 15.4], [20, 15], [rx + 4, 13.6], [rx, 44], [-rx, 44]], true, 4)), '#a9694e', { clip: r });
  P.stroke(cr([[-rx, 14.4], [-20, 15.8], [20, 15.4], [rx, 14]], false, 5), '#f2bd7e', 1.6, { clip: r });
  P.detail(ell(k === 1 ? -4 : 0, 20, 36, 4.6), [MAPLE[3], GINKGO[3], VERM[3]][k], { clip: r });
  P.detail(ell(k === 1 ? -4 : 0, 19.4, 30, 3.2), [MAPLE[2], GINKGO[2], VERM[2]][k], { clip: r });
  if (k === 0) {
    // leaves in neat stacks on a low desk, an abacus, a purse somebody's halfway through, and the lamp it's all done by
    P.add(soft(-40, 5, 52, 4.4, 1.6), lin(0, 5, 0, 10, [[0, '#e2a878'], [1, '#b87656']]), true, { lw: 1.5, clip: r, lineClip: r });
    for (const x of [-35, 5]) P.detail(rect(x, 9, 3.6, 9), '#9a6050', { clip: r });
    for (const [x, n] of [[-31, 5], [-18, 8], [-5, 3]]) for (let i = 0; i < n; i++) P.detail(ell(x + 0.8 * (i % 2), 3.8 - i * 2.3, 5.6, 1.7), [GINKGO[1], GINKGO[2], MAPLE[1], MAPLE[2]][(i + n) % 4], { clip: r });
    const f = P.add(soft(16, 8, 15, 9, 1.4), '#8c5650', true, { lw: 1.4, clip: r, lineClip: r });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) P.detail(ell(18.6 + i * 3.4, 10.6 + j * 3.8 + (i === 2 ? 0.8 : 0), 1.3, 1.1), j ? GOLD[2] : VERM[1], { clip: f });
    P.add(soft(37, 1, 10, 15, 3), lin(0, 1, 0, 16, [[0, '#fffbe2'], [1, '#ffd88c']]), true, { lw: 1.6, clip: r, lineClip: r });
    for (const y of [5, 9, 13]) P.stroke([[37, y], [47, y]], rgba('#d8944c', 0.5), 0.9, { clip: r });
  } else if (k === 1) {
    // the bed, still warm: its quilt thrown back
    P.add(poly(cr([[-40, 18], [-41, 10], [-20, 8], [16, 8], [34, 10], [35, 18]], true, 4)), lin(0, 8, 0, 18, [[0, PAPER[1]], [1, PAPER[3]]]), true, { lw: 1.6, clip: r, lineClip: r });
    P.add(poly(cr([[-40, 9], [-38, 3], [-27, 2], [-23, 8], [-28, 11]], true, 4)), lin(0, 2, 0, 11, [[0, '#ffffff'], [1, '#dcd2e4']]), true, { lw: 1.6, clip: r, lineClip: r });
    const f = P.add(poly(cr([[-10, 17], [-13, 7], [-6, 1], [6, 3], [22, 5], [38, 10], [38, 18]], true, 5)), lin(0, 0, 0, 17, [[0, '#f7a8ac'], [1, '#c8647c']]), true, { lw: 1.7, clip: r, lineClip: r });
    P.detail(poly(cr([[-12, 10], [-10, 3], [-4, 2], [-3, 10], [-6, 17]], true, 4)), '#ffe6d4', { clip: f });
    for (const [x, y] of [[8, 9], [20, 10], [30, 14], [14, 15]]) P.detail(momiji(x, y, 3.4, x), '#ffe0c8', { clip: f });
    P.detail(soft(43, 4, 8, 12, 2), '#b98a68', { clip: r });
  } else {
    // a kettle on a low fire, a cup, and a shelf of tea
    P.stroke([[0, -ry - 3], [0, -13]], '#8c5650', 1.6, { clip: r });
    P.stroke(cr([[-8, -5], [-6, -13], [6, -13], [8, -5]], false, 5), '#8c5650', 1.8, { clip: r });
    P.add(poly(cr([[-17, 15], [-15, 11], [15, 11], [17, 15], [12, 20], [-12, 20]], true, 4)), '#86707c', true, { lw: 1.5, clip: r, lineClip: r });
    for (let i = 0; i < 5; i++) P.detail(ell(-9 + i * 4.6, 12, 3, 1.8), i % 2 ? '#ffc25c' : '#ff8450', { clip: r });
    const t = P.add(poly(cr([[-11, 8], [-13, 0], [-6, -6], [6, -6], [13, 0], [11, 8]], true, 4)), lin(-12, 0, 12, 0, [[0, '#b6aec4'], [0.4, '#857a9c'], [1, '#63587c']]), true, { lw: 1.7, clip: r, lineClip: r });
    P.add(poly(cr([[12, 1], [19, -3], [20, -0.6], [13, 5]], true, 3)), '#857a9c', true, { lw: 1.4, clip: r, lineClip: r });
    P.detail(ell(-5, -1, 2.2, 3.2, 0.4), rgba('#ffffff', 0.5), { clip: t });
    P.detail(rect(-52, -2, 22, 2.6), '#9a6050', { clip: r });
    for (const [x, c] of [[-48, '#8fc0b0'], [-41, '#e8a488'], [-34.6, '#e8cc84']]) P.add(soft(x - 2.8, -9, 5.8, 7, 1.6), c, true, { lw: 1.3, clip: r, lineClip: r });
    P.add(poly(cr([[30, 9], [38, 9], [37, 16], [31, 16]], true, 3)), lin(30, 0, 38, 0, [[0, '#e4f2e4'], [1, '#8cb4a8']]), true, { lw: 1.4, clip: r, lineClip: r });
  }
  // the shade under the roof of it
  P.stroke(cr(pts, true, 4), rgba(DARK[0], 0.3), 7, { clip: r, blur: 2 });
}, O);

// the way from one room to the next: 340 between their middles
export const RUN = 340;
export const runY = (u) => 14 + 13 * Math.sin(Math.PI * u) + 2.4 * Math.sin(u * 14);
export const tunnel = (k) => piece(`shrine:tunnel${k}`, [24, -44, RUN - 24, 56], (P) => {
  const l = Array.from({ length: 25 }, (_, i) => { const u = 0.14 + (i / 24) * 0.72; return [u * RUN, runY(u) - 10]; });
  P.detail(poly(ribbon(l, (u) => 27 + 3 * Math.sin(u * 17 + k * 2), { n: 24 })), rgba(EARTH[4], 0.55), { blur: 1.5 });
  const r = P.add(poly(ribbon(l, (u) => 21 + 3 * Math.sin(u * 17 + k * 2), { n: 24 })), lin(0, -8, 0, 32, [[0, DARK[0]], [0.5, '#96605a'], [1, '#c48860']]), true);
  P.stroke(l.map(([x, y]) => [x, y + 9.4]), '#eab67c', 1.6, { clip: r });
}, O);
// the post each side's rope is tied to
export const hook = () => piece('shrine:hook', [-12, -58, 12, 8], (P) => {
  const s = P.add(rect(-4, -48, 8, 52), lin(-4, 0, 4, 0, [[0, VERM[1]], [0.4, VERM[2]], [1, VERM[4]]]), true, { lw: 1.8 });
  P.stroke([[-1.6, -46], [-1.6, 2]], rgba(VERM[0], 0.7), 1.4, { clip: s });
  P.add(soft(-6, -53, 12, 7, 2), lin(0, -53, 0, -46, [[0, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.9 });
  for (const y of [-40, -36.6]) P.stroke([[-5, y], [5, y + 1]], STRAW[1], 2.4);
  P.add(soft(-6, -3, 12, 6, 2), CAP[2], true, { lw: 1.9 });
}, O);

export const woodPieces = (L) => {
  const M = L.MAPLE;
  return [
    ...(M ? [maple(L.PADS.map((p) => [p.mid - M.x, p.y - M.y, p.w]), 'm'), vaultdoor(), vaultwheel()] : []),
    ...L.PADS.map((p, i) => pad(p.w, i, p.p.crown)), ...L.CEDARS.filter((c) => c.top).map((c) => cedar(c.y - c.top.y, c.top.x - c.x, c.top.x1 - c.x, c.k)),
    ...(L.STRAW ? [straw(L.STRAW.w)] : []), ...(L.GREAT ? [greatlantern(L.GREAT.w)] : []), ...L.LEAVES.map((p, i) => raft(p.w, i)),
    ...[0, 1, 2].flatMap((k) => [note(k), pampas(k), tufts(k), den(k)]), ...L.ROPES.map((r) => bellrope(r.bottom - r.top)),
    tunnel(0), tunnel(1), hook(),
  ];
};
