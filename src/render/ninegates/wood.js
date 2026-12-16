// What grows on the Fox Shrine Path, and what the hill's made of: the Great Maple (the foxes' bank) and its clipped clouds of
// leaves, the two sacred cedars with their ropes on, the leaves that carry you, pampas grass, and the ground: ink-blue earth
// raked into rings like a temple's gravel, with the foxes' own front rooms just under the path.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, O, INK, VERM, CAP, GOLD, PAPER, MOSS, EARTH, STONE, MAPLE, GINKGO, BARK, STRAW, FUR, stroke, rope, tassel, moss, tuft, momiji, foliage, cushion } from './paint.js';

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
      const b = P.add(poly(ribbon(line, (u) => lerp(27, 9, u) * t + 2, { n: 8 })), G, true, { lw: 2.3 });
      const c = cr(line, false, 8);
      P.stroke(c.map(([a, e]) => [a, e - 5 * t]), rgba(BARK[0], 0.6), 2.2 * t, { clip: b });
      P.stroke(c.map(([a, e]) => [a, e + 5 * t]), rgba(BARK[5], 0.4), 3 * t, { clip: b });
    }
  }
  const body = P.add(poly(ribbon(trunk, tw, { n: 12 })), G, true, { lw: 2.6 });
  // roots, flaring into the ground
  for (const [x, y, w, s] of [[-92, 6, 24, -1], [-66, 8, 28, -1], [70, 8, 28, 1], [94, 6, 22, 1]]) {
    const b = P.add(poly(ribbon([[s * 34, -56], [s * 50, -26], [x * 0.82, -6], [x, y]], (u) => lerp(44, w * 0.4, u), { n: 8 })), G, true, { lw: 2.4 });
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
  for (const [x, y, r] of [[22, -262, 8], [-28, -150, 9], [30, -120, 6]]) { P.detail(ell(x, y, r, r * 1.2), BARK[4], { clip: body }); P.detail(ell(x, y + 1, r * 0.6, r * 0.75), BARK[5], { clip: body }); P.stroke(cr([[x - r, y + r], [x, y + r * 1.5], [x + r, y + r]], false, 4), rgba(BARK[0], 0.6), 1.5, { clip: body }); }
  // the rope round it: it's a holy tree as well as a bank
  rope(P, [[-61, -126], [-20, -112], [22, -113], [44, -124]], (u) => 10 + 5 * Math.sin(Math.PI * u), { lay: 6 });
  for (const x of [-34, 28]) tassel(P, x, -108, 1.1);
  // the vault: a round iron mouth with gold behind it
  const [vx, vy, r] = VAULT;
  P.add(ell(vx, vy, r + 8, r + 8), lin(0, vy - r, 0, vy + r, [[0, GOLD[1]], [0.5, GOLD[3]], [1, GOLD[4]]]), true, { lw: 2.4 });
  const hole = P.add(ell(vx, vy, r, r), rad(vx + 4, vy + 12, r * 1.3, [[0, '#ffd46a'], [0.5, '#b8603a'], [1, '#3c1c30']]), true, { lw: 2 });
  for (let k = 0; k < 34; k++) { const a = hash(k * 1.3); const b = hash(k * 2.9); P.add(momiji(vx - r + 2 * r * a, vy + r - 24 * b * Math.sin(Math.PI * a) - 2, 6.4, TAU * hash(k)), [GINKGO[1], MAPLE[1], GINKGO[2], MAPLE[2]][k % 4], true, { lw: 1.3, clip: hole, lineClip: hole }); }
  for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU + 0.2; P.detail(ell(vx + Math.cos(a) * (r + 4), vy + Math.sin(a) * (r + 4), 1.8, 1.8), GOLD[0]); P.stroke([[vx + Math.cos(a) * (r + 4) - 1.6, vy + Math.sin(a) * (r + 4) + 1.4], [vx + Math.cos(a) * (r + 4) + 1.6, vy + Math.sin(a) * (r + 4) + 1.4]], rgba(GOLD[4], 0.7), 0.9); }
  for (const x of [-70, -44, 48, 76]) moss(P, [[x - 8, 1], [x, -3], [x + 8, 1]], { r: 4.4, seed: x });
}, O);
export const vaultdoor = () => piece('shrine:vaultdoor', [-38, -38, 38, 38], (P) => {
  const r = VAULT[2] + 2;
  const b = P.add(ell(0, 0, r, r), lin(-r, -r, r, r, [[0, GOLD[0]], [0.35, GOLD[1]], [0.7, GOLD[2]], [1, GOLD[3]]]), true, { lw: 2.4 });
  P.stroke(cr(Array.from({ length: 16 }, (_, k) => [Math.cos((k / 16) * TAU) * (r - 6), Math.sin((k / 16) * TAU) * (r - 6)]), true, 3), rgba(GOLD[4], 0.6), 2, { clip: b });
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; P.detail(ell(Math.cos(a) * (r - 11), Math.sin(a) * (r - 11), 2, 2), GOLD[4], { clip: b }); P.detail(ell(Math.cos(a) * (r - 11) - 0.6, Math.sin(a) * (r - 11) - 0.7, 1, 1), GOLD[0], { clip: b }); }
  const m = P.add(momiji(0, 4, 15), lin(0, -12, 0, 14, [[0, MAPLE[1]], [1, MAPLE[3]]]), true, { lw: 2 });
  for (const a of [-1, 0, 1]) P.stroke([[0, 4], [Math.sin(a) * 11, 4 - Math.cos(a) * 11]], rgba(MAPLE[4], 0.6), 1.1, { clip: m });
}, O);
export const vaultwheel = () => piece('shrine:vaultwheel', [-17, -17, 17, 17], (P) => {
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; P.stroke([[0, 0], [Math.cos(a) * 12, Math.sin(a) * 12]], INK, 6); P.stroke([[0, 0], [Math.cos(a) * 12, Math.sin(a) * 12]], GOLD[2], 3); P.add(ell(Math.cos(a) * 12, Math.sin(a) * 12, 3.4, 3.4), VERM[2], true, { lw: 1.6 }); }
  P.add(ell(0, 0, 4.4, 4.4), GOLD[1], true, { lw: 1.8 });
}, O);
// one of its clouds: level on top, round underneath
export const pad = (w, seed, crown = false) => piece(`shrine:pad:${w}:${seed}:${crown ? 1 : 0}`, [-w / 2 - 22, -18, w / 2 + 22, crown ? 112 : 82], (P) => {
  const h = crown ? 92 : 62;
  const C = seed % 3 === 1 ? [MAPLE[0], '#ffb458', '#f5803e', '#d4553a', '#9a3840', '#5c2436'] : MAPLE;
  const s = cushion(w, h, seed * 5 + 1);
  P.add(s, lin(0, 0, 0, h, [[0, C[1]], [0.3, C[2]], [0.75, C[3]], [1, C[4]]]), true, { lw: 2.6 });
  foliage(P, s, -w / 2 - 6, 6, w / 2 + 6, h, { C, seed: seed * 3, r: crown ? 6.4 : 5.6 });
  P.stroke(cr([[-w / 2 - 2, h * 0.24], [-w * 0.25, h * 0.72], [w * 0.1, h * 0.74], [w / 2, h * 0.3]], false, 6), rgba(C[5], 0.24), 15, { clip: s, blur: 4 });
  // the top, where you walk: clipped flat, every leaf laid the same way
  P.detail(rect(-w / 2 - 4, -1, w + 8, 5), C[0], { clip: s });
  for (let x = -w / 2 + 5, k = 0; x < w / 2 - 3; x += 6.6, k++) P.detail(momiji(x, 5.4, 6.2, (hash(k + seed) - 0.5) * 0.9), [C[0], C[1], C[1], C[2]][Math.floor(hash(k * 3 + seed) * 4)], { clip: s });
  // and leaves stuck out over the edge of it
  for (const [x, y, a, c] of [[-w / 2 - 7, 9, -1.3, 2], [-w / 2 + 2, h * 0.5, -2, 3], [w / 2 + 7, 8, 1.4, 1], [w / 2 - 1, h * 0.46, 2.1, 2], [-w * 0.2, h * 0.94, 2.9, 3], [w * 0.16, h * 0.96, -2.8, 2]]) P.add(momiji(x, y, 7, a), C[c], true, { lw: 1.7 });
}, O);

// ---------- the cedars ----------
const sprig = (x, y, r, a) => { const d = 1.2 + 0.5 * Math.sin(a); return poly(cr([[x - r * 0.42, y - r * 0.5], [x + r * 0.42, y - r * 0.5], [x + r * 0.5, y + r * 0.5 * d], [x, y + r * 1.1 * d], [x - r * 0.5, y + r * 0.5 * d]], true, 2)); };
const CEDAR = ['#dcE890'.toLowerCase(), '#9cc070', '#629a62', '#3d7660', '#285650', '#193a40'];
// `h` from its flat top to the ground; `x0, x1` how far the top goes either side of the trunk
export const cedar = (h, x0, x1, k) => piece(`shrine:cedar${k}:${h}:${x0}:${x1}`, [Math.min(-150, x0 - 24), -20, Math.max(150, x1 + 24), h + 8], (P) => {
  const tw = (u) => lerp(58, 98, u ** 1.5);
  const line = [[0, 12], [k ? -4 : 4, h * 0.36], [0, h * 0.7], [0, h + 3]];
  const body = P.add(poly(ribbon(line, tw, { n: 10, caps: false })), lin(-46, 0, 46, 0, [[0, BARK[3]], [0.22, BARK[1]], [0.5, BARK[2]], [1, BARK[4]]]), true, { lw: 2.6 });
  // buttress roots
  for (const s of [-1, 1]) P.add(poly(cr([[s * 30, h - 62], [s * 44, h - 30], [s * 60, h - 4], [s * 56, h + 3], [s * 26, h + 3]], true, 5)), lin(-50, 0, 50, 0, [[0, BARK[2]], [0.4, BARK[2]], [1, BARK[4]]]), true, { lw: 2.4 });
  P.detail(poly(ribbon(line, tw, { n: 10, caps: false })), lin(-46, 0, 46, 0, [[0, BARK[3]], [0.22, BARK[1]], [0.5, BARK[2]], [1, BARK[4]]]));
  for (let i = 0; i < 46; i++) {
    const u = hash(i * 1.7 + k);
    const v = hash(i * 2.9 + k * 3) * 0.94;
    const x = (u - 0.5) * tw(v) * 0.94;
    const len = 26 + 60 * hash(i + k);
    P.stroke(cr([[x, h * v], [x + 2 * (hash(i) - 0.5), h * v + len * 0.5], [x * 1.04, h * v + len]], false, 4), rgba(BARK[4], 0.62), 2, { clip: body });
    P.stroke([[x + 2, h * v + 4], [x + 2, h * v + len * 0.8]], rgba(BARK[0], u < 0.55 ? 0.42 : 0.14), 1.5, { clip: body });
  }
  moss(P, [[-36, h * 0.82], [-28, h * 0.9], [-36, h * 0.97]], { r: 7, seed: k + 3, clip: body });
  moss(P, [[-46, h], [-20, h - 5], [8, h]], { r: 5, seed: k + 9 });
  // boughs, drooping, darker the lower they are
  const fan = (x, y, w, d, s, q) => {
    const b = P.add(poly(cr([[x, y - d * 0.3], [x + s * w * 0.5, y - d * 0.36], [x + s * w, y + d * 0.2], [x + s * w * 0.96, y + d * 0.62], [x + s * w * 0.7, y + d * 0.74], [x + s * w * 0.46, y + d * 0.9], [x + s * w * 0.2, y + d * 0.74], [x, y + d * 0.5]], true, 5)), lin(0, y - d * 0.3, 0, y + d, [[0, mixHex(CEDAR[1], CEDAR[3], q)], [1, mixHex(CEDAR[3], CEDAR[5], q)]]), true, { lw: 2.4 });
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
  P.add(M, lin(0, 0, 0, 74, [[0, CEDAR[1]], [0.35, CEDAR[2]], [1, CEDAR[4]]]), true, { lw: 2.6 });
  foliage(P, M, x0 - 6, 6, x1 + 6, 74, { C: CEDAR, seed: 31 + k, r: 6, leaf: sprig });
  P.detail(rect(x0 - 4, -1, w + 8, 5), CEDAR[0], { clip: M });
  for (let x = x0 + 6, i = 0; x < x1 - 4; x += 6, i++) P.detail(sprig(x, 4.5, 5.4, i), [CEDAR[0], CEDAR[1], CEDAR[1], CEDAR[2]][Math.floor(hash(i * 3 + k) * 4)], { clip: M });
}, O);
export const BELTS = [[0.42, 14], [0.72, 17]];

// the straw rope between the second cedar and the great gate, thick enough to walk on
export const straw = (w) => piece(`shrine:straw:${w}`, [-w / 2 - 26, -14, w / 2 + 26, 50], (P) => {
  rope(P, [[-w / 2 - 9, 10], [-w * 0.2, 12], [w * 0.2, 12], [w / 2 + 9, 10]], () => 23, { lay: 10, lw: 2.5 });
  for (let x = -w / 2 + 8; x < w / 2; x += 13) P.stroke([[x, -1], [x + 4 * (hash(x) - 0.2), -5 - 2 * hash(x * 2)]], STRAW[1], 1.5);
  for (const u of [-0.28, 0.28]) tassel(P, u * w, 22, 1.25);
}, O);
// the lantern hung between the cedars, its lid wide enough to stand on
export const greatlantern = (w) => piece(`shrine:great:${w}`, [-w / 2 - 12, -6, w / 2 + 12, 116], (P) => {
  const r = w / 2 + 4;
  const b = P.add(poly(cr([[-r * 0.66, 8], [r * 0.66, 8], [r, 28], [r * 1.03, 46], [r, 64], [r * 0.66, 84], [-r * 0.66, 84], [-r, 64], [-r * 1.03, 46], [-r, 28]], true, 6)), rad(0, 46, r * 1.3, [[0, '#ffe9a8'], [0.45, '#ff9c58'], [1, '#d8442e']]), true, { lw: 2.5 });
  for (let k = 0; k < 8; k++) { const y = 14 + k * 9.2; const q = r * Math.sin(Math.acos(clamp((y - 46) / 60, -1, 1))); P.stroke(cr([[-q - 4, y - 2], [0, y + 3], [q + 4, y - 2]], false, 6), rgba(VERM[4], 0.42), 1.5, { clip: b }); P.stroke(cr([[-q - 4, y - 0.4], [0, y + 4.6], [q + 4, y - 0.4]], false, 6), rgba('#fff0c0', 0.4), 1.2, { clip: b }); }
  // a ring, in one breath
  stroke(P, [[6, 28], [-12, 32], [-20, 48], [-10, 64], [10, 64], [20, 50], [16, 35]], 6.4, INK, 5, { sweep: true, clip: b, paper: '#ffb86a' });
  for (const [y, q, t] of [[-0.5, w / 2, 11], [82, r * 0.7, 9]]) { const c = P.add(soft(-q, y, q * 2, t, 3), lin(0, y, 0, y + t, [[0, CAP[1]], [1, CAP[4]]]), true, { lw: 2.3 }); P.stroke([[-q + 4, y + 2.4], [q - 4, y + 2.4]], CAP[0], 1.5, { clip: c }); }
  P.stroke([[0, 91], [0, 96]], INK, 3);
  tassel(P, 0, 95, 1.2, [VERM[0], VERM[1], VERM[2], VERM[3], VERM[4], VERM[5]]);
}, O);
// what it hangs by: from a trunk at (0, 0) to (w, h)
export const hanger = (w, h) => piece(`shrine:hanger:${w}:${h}`, [Math.min(0, w) - 12, -12, Math.max(0, w) + 12, h + 34], (P) => { rope(P, [[0, 0], [w * 0.36, h * 0.7 + 12], [w * 0.75, h + 8], [w, h]], () => 6.4, { lay: 5, lw: 1.9 }); }, O);

// ---------- the leaves that carry you ----------
export const raft = (w, k) => piece(`shrine:raft:${w}:${k}`, [-w / 2 - 22, -20, w / 2 + 26, 36], (P) => {
  const C = k % 2 ? MAPLE : GINKGO;
  const h = w / 2;
  // a leaf as big as a mat, lying flat, its fingers curled up at the ends
  const s = P.add(poly(cr([[-h - 10, -11], [-h + 2, -2], [-h * 0.6, 0], [0, 0], [h * 0.6, 0], [h - 2, -2], [h + 10, -12], [h + 5, 4], [h * 0.82, 13], [h * 0.6, 12], [h * 0.46, 21], [h * 0.22, 17], [0, 25], [-h * 0.22, 17], [-h * 0.46, 21], [-h * 0.6, 12], [-h * 0.82, 13], [-h - 5, 4]], true, 4)), lin(0, -8, 0, 25, [[0, C[1]], [0.35, C[2]], [1, C[4]]]), true, { lw: 2.5 });
  P.stroke(cr([[-h - 8, -9], [-h + 2, 1], [-h * 0.6, 2.4], [h * 0.6, 2.4], [h - 2, 1], [h + 8, -9]], false, 5), C[0], 2.6, { clip: s });
  for (const u of [-0.8, -0.44, 0, 0.44, 0.8]) { P.stroke(cr([[u * h * 0.16, 4], [u * h * 0.6, 8], [u * h * 1.02, 19 - 12 * Math.abs(u)]], false, 4), rgba(C[4], 0.6), 1.7, { clip: s }); }
  P.stroke(cr([[h * 0.1, 3], [h * 0.7, 5], [h + 2, 0], [h + 18, -15]], false, 6), INK, 5);
  P.stroke(cr([[h * 0.1, 3], [h * 0.7, 5], [h + 2, 0], [h + 18, -15]], false, 6), C[3], 2.4);
  // a red stamp: this one's worth a great deal
  P.stroke(cr(Array.from({ length: 10 }, (_, i) => [-h * 0.34 + Math.cos((i / 10) * TAU) * 6.4, 8.6 + Math.sin((i / 10) * TAU) * 4.2]), true, 3), rgba(VERM[4], 0.85), 1.6, { clip: s });
}, O);
// one falling leaf of the foxes' money, stamped
export const note = (k) => piece(`shrine:note${k}`, [-11, -11, 11, 11], (P) => { const C = [MAPLE, GINKGO, MAPLE][k]; const l = P.add(momiji(0, 2, 8.4), lin(0, -7, 0, 6, [[0, C[1]], [1, C[k === 2 ? 3 : 2]]]), true, { lw: 1.6 }); for (const a of [-1, 0, 1]) P.stroke([[0, 2], [Math.sin(a) * 6, 2 - Math.cos(a) * 6]], rgba(C[4], 0.55), 0.8, { clip: l }); }, O);

// ---------- ropes to climb ----------
export const bellrope = (l) => piece(`shrine:bellrope:${l}`, [-14, -4, 14, l + 8], (P) => {
  const n = Math.max(3, Math.round(l / 40));
  rope(P, Array.from({ length: n + 1 }, (_, k) => [0, 14 + ((l - 22) * k) / n]), () => 8.4, { lay: 5.6, lw: 2.1, red: VERM[2], C: ['#ffffff', PAPER[1], PAPER[2], PAPER[3], '#9a7c7c', '#5c4450'] });
  P.stroke([[0, -2], [0, 4]], INK, 5);
  const b = P.add(ell(0, 9, 9.4, 9), lin(-8, 2, 8, 18, [[0, GOLD[0]], [0.4, GOLD[2]], [1, GOLD[4]]]), true, { lw: 2.1 });
  P.stroke([[-9, 10.4], [9, 10.4]], rgba(GOLD[4], 0.9), 1.7, { clip: b });
  P.detail(ell(0, 14, 2, 1.6), INK);
  P.detail(ell(-3.2, 5, 2.2, 1.5, -0.5), '#ffffff');
  tassel(P, 0, l - 12, 1);
}, O);

// ---------- grass ----------
export const pampas = (k) => piece(`shrine:pampas${k}`, [-14, -62, 26, 6], (P) => {
  const l = [52, 44, 36][k];
  const line = [[0, 3], [1, -l * 0.5], [5 + k, -l * 0.86], [13 + k * 2, -l]];
  P.stroke(cr(line, false, 6), '#8a7a4c', 2.2);
  P.stroke(cr([[0, 3], [-4, -l * 0.3], [-10, -l * 0.42]], false, 5), '#9c9858', 2);
  P.stroke(cr([[0, 3], [5, -l * 0.26], [12, -l * 0.32]], false, 5), '#b4ac64', 1.8);
  const b = P.add(poly(ribbon(line.slice(1).map(([x, y], i) => (i ? [x, y] : [x + 1.4, y - l * 0.1])), (u) => 1 + 9 * Math.sin(Math.PI * Math.min(1, 0.16 + u * 0.84)) * (1 - u * 0.3), { n: 7 })), lin(0, -l, 10, -l * 0.5, [[0, '#fffaf0'], [0.6, '#f6dfbc'], [1, '#d4a888']]), true, { lw: 1.7, lc: rgba('#6a4c50', 0.9) });
  for (let i = 0; i < 7; i++) { const u = i / 7; const x = lerp(3, 12 + k * 2, u); const y = lerp(-l * 0.62, -l * 0.98, u); P.stroke([[x, y], [x + 5, y + 3.6]], rgba('#b48a78', 0.6), 1, { clip: b }); }
}, O);
export const tufts = (k) => piece(`shrine:tuft${k}`, [-16, -20, 16, 5], (P) => { tuft(P, -4, 0, k * 3 + 1); tuft(P, 5, 0.4, k * 5 + 2, MOSS, 0.8); if (k === 2) P.add(momiji(8, -2, 5, 1), MAPLE[2], true, { lw: 1.3 }); }, O);

// ---------- the ground ----------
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
  P.add(body, EARTH[1], true, { lw: 2.6 });
  for (let d = 8; d < 720; d += 8) { const l = line(d); if (l.every(([, y]) => y > depth)) break; P.detail(poly([...l, [w + 16, depth + 20], [-16, depth + 20]]), shade(d), { clip: body }); }
  // raked rings round the stones that lie in it
  const rocks = [];
  for (let k = Math.floor((a - 120) / 170); k * 170 < a + w + 120; k++) for (let j = 0; j < 5; j++) {
    const x = k * 170 + 130 * hash(k * 3.1 + j * 7) - a;
    const y = at(x) + 122 + j * 78 + 40 * hash(k * 5.3 + j);
    if (y > depth + 30) continue;
    rocks.push([x, y, 10 + 13 * hash(k * 2.3 + j * 5), k * 5 + j]);
  }
  // the long lines: they go round whatever's in the way
  for (let j = 0; j < 46; j++) {
    const d = 30 + j * 13;
    const l = [];
    const base = line(d);
    for (let x = -16; x <= w + 16; x += 8) {
      const wx = x + a;
      let y = base[(x + 16) / 8][1] + 3.4 * Math.sin(wx * 0.013 + j * 0.32) + 2 * Math.sin(wx * 0.031 + j * 0.21);
      for (const [rx, ry, r] of rocks) { const dx = (x - rx) / (r * 3.2); const dy = y - ry; const f = Math.exp(-dx * dx) * Math.exp(-((dy / (r * 2)) ** 2)); y += Math.tanh(dy / (r * 0.6)) * f * r * 0.95; }
      l.push([x, y]);
    }
    if (l.every(([, y]) => y > depth + 10)) break;
    P.stroke(l, rgba(j % 4 === 1 ? EARTH[0] : EARTH[1], j % 4 === 1 ? 0.5 : 0.3), j % 4 === 1 ? 2.2 : 1.5, { clip: body });
    P.stroke(l.map(([x, y]) => [x, y + 2.2]), rgba(EARTH[5], 0.3), 1.4, { clip: body });
  }
  for (const [x, y, r, k] of rocks) {
    const s = P.add(poly(cr(Array.from({ length: 8 }, (_, i) => { const t = (i / 8) * TAU; const z = r * (0.82 + 0.3 * hash(k + i * 1.7)); return [x + Math.cos(t) * z * 1.35, y + Math.sin(t) * z * 0.86]; }), true, 4)), lin(0, y - r, 0, y + r, [[0, '#9aa8a4'], [0.4, '#6e7f84'], [1, '#3e4c5c']]), true, { lw: 2.2, lc: '#1c2a36' });
    P.detail(ell(x - r * 0.3, y - r * 0.42, r * 0.6, r * 0.2, -0.2), rgba('#dfe8dc', 0.5), { clip: s });
  }
  // roots come down under the top of it
  for (let k = Math.floor((a - 30) / 74); k * 74 < a + w + 30; k++) { if (wet || hash(k * 1.9) < 0.35) continue; const x = k * 74 + 40 * hash(k) - a; const y = at(x); const l = 20 + 26 * hash(k * 4); P.stroke(cr([[x, y + 8], [x + 5 * (hash(k * 7) - 0.5), y + 8 + l * 0.5], [x + 14 * (hash(k * 9) - 0.5), y + 8 + l]], false, 5), rgba(BARK[3], 0.9), 2.4, { clip: body }); }
  if (wet) {
    // the stream lies in it, over its own bed, and the path goes across on stones
    const [wa, wb, wy] = wet;
    const bed = cr([[wa - 4, wy + 2], [wa + 26, wy + 30], [(wa + wb) / 2, wy + 46], [wb - 26, wy + 32], [wb + 4, wy + 2]], false, 10);
    const pool = P.add(poly([[wa - 4, wy + 2], [wb + 4, wy + 2], ...bed.reverse()]), lin(0, wy, 0, wy + 46, [[0, '#c4f0dc'], [0.2, '#7cc8bc'], [0.6, '#4494a0'], [1, '#2c6480']]), true, { lw: 2.2, lc: '#1c2a36', clip: body, lineClip: body });
    P.stroke([[wa, wy + 4], [wb, wy + 4]], rgba('#ffffff', 0.85), 1.8, { clip: [body, pool] });
    for (let k = Math.floor((wa + a) / 34); k * 34 < wb + a; k++) { const x = k * 34 + 20 * hash(k) - a; P.detail(ell(x, wy + 40 + 8 * hash(k * 3), 9 + 5 * hash(k * 2), 4), ['#8cb4ac', '#5c8c94', '#b4c8b0'][Math.abs(k) % 3], { clip: [body, pool], alpha: 0.7 }); }
  }
  const inWater = (x) => wet && x > wet[0] && x < wet[1];
  // the path on top: long flat stones on the level, a stair up the hillsides, moss between
  if (!wet) P.stroke(prof.map(([x, y]) => [x, y + 7]), EARTH[4], 13, { clip: body });
  else for (const [u, v] of [[p, wet[0]], [wet[1], q]]) { const l = [[u, at(u)], ...prof.filter(([x]) => x > u && x < v), [v, at(v)]]; P.stroke(l.map(([x, y]) => [x, y + 7]), EARTH[4], 13, { clip: body }); }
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
    P.detail(ell(x0, y + 3, 3.4, 3), MOSS[3]);
    P.detail(ell(x0 - 0.4, y + 1.4, 2.6, 1.7), MOSS[1]);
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
}, { ...O, out: '#1f2a36' });

// The foxes' front rooms, a window's worth of each, just under the path. 0 the counting room; 1 somebody asleep; 2 the kettle
export const DEN = [58, 27];
export const den = (k) => piece(`shrine:den${k}`, [-70, -40, 70, 40], (P) => {
  const [rx, ry] = DEN;
  const pts = Array.from({ length: 14 }, (_, i) => { const t = (i / 14) * TAU; const z = 1 + 0.1 * Math.sin(i * 2.1 + k * 3); return [Math.cos(t) * rx * z, Math.sin(t) * ry * z]; });
  P.add(poly(cr(pts.map(([x, y]) => [x * 1.09, y * 1.16]), true, 4)), EARTH[4], true, { lw: 2.2, lc: '#1a2430' });
  const r = P.add(poly(cr(pts, true, 4)), rad(0, 4, rx, [[0, '#ffcf7c'], [0.5, '#d88648'], [1, '#6c3a3c']]), true, { lw: 2, lc: '#2c1c28' });
  P.detail(poly(cr([[-rx, 14], [-20, 16], [20, 15], [rx, 13], [rx, 40], [-rx, 40]], true, 4)), '#8c5640', { clip: r });
  P.stroke(cr([[-rx, 14], [-20, 16], [20, 15], [rx, 13]], false, 5), '#f4b86c', 1.6, { clip: r });
  for (const [x, l] of [[-34, 9], [28, 7], [-8, 5]]) P.stroke(cr([[x, -ry], [x + 2, -ry + l * 0.6], [x - 1, -ry + l]], false, 4), BARK[4], 2, { clip: r });
  if (k === 0) {
    // leaves in neat stacks, a purse, and the lamp it does the sums by
    for (const [x, n] of [[-34, 5], [-20, 8], [-6, 3]]) for (let i = 0; i < n; i++) P.add(ell(x + (i % 2), 14 - i * 3.4, 6.6, 2.1), [GINKGO[2], MAPLE[1], MAPLE[2]][(i + n) % 3], true, { lw: 1.3, clip: r });
    P.add(poly(cr([[12, 15], [9, 7], [15, 0], [22, 0], [28, 7], [25, 15]], true, 4)), lin(9, 0, 28, 14, [[0, '#8cc0c8'], [1, '#3c6c8c']]), true, { lw: 1.7, clip: r });
    P.stroke([[14, 1], [23, 1]], GOLD[2], 2.4, { clip: r });
    P.add(soft(34, 4, 9, 11, 2), '#fff3c4', true, { lw: 1.6, clip: r });
  } else if (k === 1) {
    const f = P.add(poly(cr([[-30, 16], [-28, 6], [-6, 2], [18, 4], [26, 15]], true, 4)), lin(0, 0, 0, 16, [[0, '#f4909c'], [1, '#b84c68']]), true, { lw: 1.8, clip: r });
    for (const [x, y] of [[-18, 9], [-4, 7], [10, 9], [-10, 13], [4, 13]]) P.detail(momiji(x, y, 3.4, x), '#ffe0c8', { clip: f });
    P.add(soft(-42, 7, 15, 8, 3.4), PAPER[1], true, { lw: 1.6, clip: r });
  } else {
    P.add(ell(0, 14, 17, 4), '#4c2c34', true, { lw: 1.6, clip: r });
    for (let i = 0; i < 5; i++) P.detail(ell(-9 + i * 4.6, 13.4, 2.6, 1.7), i % 2 ? '#ffb04c' : '#ff6c3c', { clip: r });
    const t = P.add(poly(cr([[-11, 10], [-13, 1], [-6, -6], [6, -6], [13, 1], [11, 10]], true, 4)), lin(-12, 0, 12, 0, [[0, '#86809c'], [0.4, '#544c6c'], [1, '#2c2440']]), true, { lw: 1.8, clip: r });
    P.detail(ell(-5, -1, 2.4, 3.4, 0.4), rgba('#ffffff', 0.5), { clip: t });
    P.stroke(cr([[-9, -5], [-7, -15], [7, -15], [9, -5]], false, 5), INK, 2.2, { clip: r });
    P.stroke([[0, -15], [0, -ry]], INK, 1.8, { clip: r });
    for (const [x, c] of [[-34, '#f08c74'], [32, '#78b0ac']]) P.add(ell(x, 14, 11, 4), c, true, { lw: 1.6, clip: r });
  }
}, { ...O, out: '#2c1c28' });

// the way from one room to the next: 340 between their middles
export const RUN = 340;
export const runY = (u) => 14 + 13 * Math.sin(Math.PI * u) + 2.4 * Math.sin(u * 14);
export const tunnel = (k) => piece(`shrine:tunnel${k}`, [24, -44, RUN - 24, 56], (P) => {
  const l = Array.from({ length: 25 }, (_, i) => { const u = 0.14 + (i / 24) * 0.72; return [u * RUN, runY(u) - 12]; });
  const b = P.add(poly(ribbon(l, (u) => 33 + 3 * Math.sin(u * 17 + k * 2), { n: 24 })), EARTH[4], true, { lw: 2.2, lc: '#1a2430' });
  const r = P.add(poly(ribbon(l, (u) => 27 + 3 * Math.sin(u * 17 + k * 2), { n: 24 })), lin(0, -14, 0, 30, [[0, '#4c2c38'], [0.5, '#8c5244'], [1, '#b87450']]), true, { lw: 1.8, lc: '#2c1c28' });
  P.stroke(l.map(([x, y]) => [x, y + 12.4]), '#e0a068', 1.8, { clip: r });
  for (const u of [0.3, 0.44, 0.63, 0.74]) P.stroke(cr([[u * RUN, runY(u) - 28], [u * RUN + 2, runY(u) - 21], [u * RUN - 1, runY(u) - 16]], false, 4), BARK[4], 1.8, { clip: [b, r] });
}, { ...O, out: '#2c1c28' });
// who runs it: a small fox, in parts, its legs drawn as it goes (index.js)
export const courier = () => piece('shrine:courier', [-20, -18, 26, 10], (P) => {
  const t = P.add(poly(ribbon([[-7, -5], [-13, -8], [-19, -7]], (u) => 4 + 5 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.15)), { n: 5 })), lin(-19, 0, -7, 0, [[0, '#fffaf0'], [0.35, '#fff0dc'], [0.45, FUR[2]], [1, FUR[2]]]), true, { lw: 1.7 });
  P.stroke([[-17, -9], [-10, -9]], rgba('#ffffff', 0.6), 1, { clip: t });
  P.add(poly(cr([[-9, -7], [-2, -10], [6, -9], [9, -5], [5, -1.4], [-5, -1.4], [-9, -3]], true, 4)), lin(0, -10, 0, -1, [[0, FUR[1]], [0.65, FUR[2]], [0.7, '#fff0dc'], [1, '#fff0dc']]), true, { lw: 1.8 });
  for (const x of [8, 12.4]) P.add(poly(cr([[x - 2, -11], [x - 0.6, -17], [x + 2.4, -11]], true, 3)), lin(0, -17, 0, -11, [[0, '#5c3038'], [1, FUR[2]]]), true, { lw: 1.6 });
  const h = P.add(poly(cr([[5, -9], [8, -12.6], [13, -12], [17, -7.4], [21, -5.4], [17, -3.6], [9, -3.6]], true, 4)), lin(0, -13, 0, -3, [[0, FUR[1]], [0.55, FUR[2]], [0.6, '#fff4e4'], [1, '#fff4e4']]), true, { lw: 1.8 });
  P.detail(ell(13.6, -8.2, 1.2, 1.6), INK, { clip: h });
  P.detail(ell(20.4, -5.6, 1.4, 1.2), INK);
}, O);
// the post each side's rope is tied to
export const hook = () => piece('shrine:hook', [-12, -58, 12, 8], (P) => {
  const s = P.add(rect(-4, -48, 8, 52), lin(-4, 0, 4, 0, [[0, VERM[1]], [0.4, VERM[2]], [1, VERM[4]]]), true, { lw: 2.1 });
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
    tunnel(0), tunnel(1), courier(), hook(),
  ];
};
