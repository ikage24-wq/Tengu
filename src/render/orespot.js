// The rock you mine (render/gathering.js draws every ore spot with it; the standard since 2026-12-02, the player: "it
// should be the standard"; painted again 2026-12-16 with the maps' own soft outlines). A heap of big rounded stones in
// broad soft planes, and in it sockets where the tier's ore sits: copper nuggets, iron with its rust, silver leaf, mithril
// crystals. Every lump is a part of its own: mined, the sockets are empty hollows with rubble at the foot, and the lumps
// grow back into them one by one. A rich rock carries its gem on its shoulder.
//   drawRock(ctx, x, y, s): (x, y) the floor under it; s: { tier, g (0 just mined .. 1 ready), gem (a colour or null),
//   time, wx, jolt }
import { TAU, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, clamp, piece, drawPiece, drawPlanted, OWN } from './bossart/kit.js';

const SOFT = { out: OWN, lw: 1.8 };
const TIERS = [
  { id: 'copper', stone: ['#fff2ec', '#e2ccd0', '#b8a0b4', '#8c7898'], ore: ['#fff0cc', '#ffbc84', '#f0845c', '#b85458'] },
  { id: 'iron', stone: ['#f2f4fc', '#ccd2e4', '#9ea6c6', '#767ca6'], ore: ['#f4f8ff', '#b4c4ec', '#7c8cc8', '#545c9c'], rust: '#f0a07c' },
  { id: 'silver', stone: ['#f6eefc', '#d0c0e4', '#a292c8', '#786ca8'], ore: ['#ffffff', '#f0f4ff', '#c4d0f0', '#8c98cc'] },
  { id: 'mithril', stone: ['#ecfaf8', '#bcdce0', '#8cb0c4', '#6684a8'], ore: ['#f0fffa', '#a8fce8', '#58dccc', '#3498b0'] },
];
const tierOf = (t) => TIERS[clamp(t, 1, 4) - 1];
const P0 = (key, box, build) => {
  const pc = piece(`ore:${key}`, box, build, SOFT);
  pc.plant = false;
  return pc;
};
function put(ctx, pc, x, y, a = 0, k = 1) {
  if (k < 0.03) return;
  ctx.save();
  ctx.translate(x, y);
  if (a) ctx.rotate(a);
  if (k !== 1) ctx.scale(k, k);
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
}
// Where the lumps sit: x, y, size, turn.
// (Three, well apart, and never deep: crowded round holes turn the player's stomach, 2026-12-16.)
const SOCKETS = [[-3, -24, 1.3, -0.2], [-20, -8, 1, 0.3], [19, -8, 1, -0.4]];

// one stone: its outline, then broad planes of light and shade melting into each other
function stone(P, pts, S) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0] = [Math.min(...xs), Math.max(...xs), Math.min(...ys)];
  const [w, h] = [x1 - x0, -y0];
  const p = poly(cr(pts, true, 7));
  P.add(p, lin(x0, y0, x0 + w * 0.8, 0, [[0, S[0]], [0.4, S[1]], [0.8, S[2]], [1, mixHex(S[2], S[3], 0.5)]]), true);
  // its shaded side, its lit top, one soft edge between them
  P.detail(poly(cr([[x0 + w * 0.6, y0 - 2], [x0 + w * 0.66, y0 + h * 0.45], [x0 + w * 0.56, 4], [x1 + 4, 4], [x1 + 4, y0]], true, 4)), rgba(S[3], 0.42), { clip: p, blur: 1.4 });
  P.detail(ell(x0 + w * 0.36, y0 + h * 0.16, w * 0.32, h * 0.13, -0.16), rgba('#ffffff', 0.7), { clip: p, blur: 1.3 });
  P.detail(ell(x0 + w * 0.4, 1, w * 0.6, h * 0.2), rgba(S[3], 0.4), { clip: p, blur: 2 });
  return p;
}
const rock = (t) => P0(`rock:${t}`, [-36, -44, 36, 5], (P) => {
  const S = tierOf(t).stone;
  stone(P, [[-20, 2], [-21, -14], [-15, -30], [-2, -38], [12, -36], [21, -24], [24, -8], [23, 2]], S);
  const l = stone(P, [[-33, 2], [-32, -9], [-25, -17], [-15, -17], [-8, -9], [-6, 2]], S);
  const r = stone(P, [[8, 2], [10, -8], [17, -15], [26, -13], [32, -5], [32, 2]], S);
  P.detail(ell(-9, -4, 6, 9), rgba(S[3], 0.2), { clip: l, blur: 2 });
  P.detail(ell(30, 0, 8, 6), rgba(S[3], 0.24), { clip: r, blur: 2 });
  // a crack or two, only a soft line
  for (const pts of [[[2, -38], [4, -31], [1, -26]], [[14, -26], [17, -20], [15, -16]], [[-28, -12], [-25, -7], [-27, -3]]]) P.detail(poly(ribbon(pts, (u) => 1.1 * (1 - u) + 0.2, { n: 5 })), rgba(S[3], 0.6));
  // the hollows the ore sits in
  for (const [x, y, k, a] of SOCKETS) {
    const hollow = (r) => poly(cr([[-5.6, 1.4], [-5, -3], [-1, -4.2], [3, -4.6], [5.8, -1.4], [4.6, 2.8], [0.6, 4.4], [-3.6, 3.8]].map(([u, v]) => [x + (u * Math.cos(a) - v * Math.sin(a)) * k * r, y + (u * Math.sin(a) + v * Math.cos(a)) * k * r]), true, 4));
    P.detail(hollow(1.14), rgba('#ffffff', 0.55), { blur: 0.5 });
    P.detail(hollow(1), lin(x, y - 5 * k, x, y + 5 * k, [[0, mixHex(S[2], S[3], 0.4)], [1, mixHex(S[2], S[1], 0.6)]]), { blur: 0.4 });
  }
});
const rubble = (t) => P0(`rubble:${t}`, [-40, -8, 40, 4], (P) => {
  const S = tierOf(t).stone;
  for (const [x, r] of [[-35, 3], [-29, 2], [3, 3.4], [-3, 2.2], [34, 3.2], [28.6, 2]]) P.add(poly(cr([[x - r, 1.6], [x - r * 0.8, -r * 0.6], [x, -r * 1.2], [x + r * 0.9, -r * 0.5], [x + r, 1.6]], true, 4)), lin(x - r, -r, x + r, 1, [[0, S[0]], [0.5, S[1]], [1, S[2]]]), true, { lw: 1.4 });
});
// one lump of ore, its middle at (0, 0)
const lump = (t) => P0(`lump:${t}`, [-11, -17, 11, 9], (P) => {
  const o = tierOf(t);
  const M = o.ore;
  if (o.id === 'mithril') {
    for (const [x, h, w, a] of [[-2.6, 10, 4.4, -0.46], [3, 9, 4, 0.5], [0, 15, 5.4, 0.04]]) {
      const [s, c] = [Math.sin(a), Math.cos(a)];
      const q = (u, v) => [x + c * u + s * v, 3.4 + s * u - c * v];
      const p = poly([q(-w * 0.42, 0), q(-w / 2, h * 0.68), q(0, h), q(w / 2, h * 0.66), q(w * 0.42, 0)]);
      P.add(p, lin(...q(-w / 2, h), ...q(w / 2, 0), [[0, M[0]], [0.45, M[1]], [1, M[2]]]), true);
      P.detail(poly([q(0.2, 0), q(0.2, h * 0.6), q(0, h), q(w / 2, h * 0.66), q(w * 0.42, 0)]), rgba(M[3], 0.4), { clip: p });
      P.detail(poly([q(-w * 0.3, h * 0.1), q(-w * 0.36, h * 0.62), q(-w * 0.14, h * 0.64), q(-w * 0.1, h * 0.1)]), rgba('#ffffff', 0.9), { clip: p });
    }
    return;
  }
  if (o.id === 'silver') {
    // leaves of bright metal, one over the other
    for (const [x, y, w, a] of [[1.6, 1.8, 6, 0.3], [-2, 0.4, 6.2, -0.35], [1, -2.2, 5.4, 0.12]]) {
      const p = poly(cr([[-w, 0.6], [-w * 0.4, -2.6], [w * 0.5, -2.4], [w, 0.4], [w * 0.3, 2.4], [-w * 0.5, 2.4]], true, 5).map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]));
      P.add(p, lin(x - w, y - 3, x + w, y + 3, [[0, M[0]], [0.4, M[1]], [0.7, M[2]], [1, M[0]]]), true);
      P.detail(ell(x - w * 0.3, y - 1.2, w * 0.4, 0.6, a), '#ffffff', { clip: p });
    }
    return;
  }
  const p = poly(cr([[-6.2, 0.6], [-4.4, -4], [0.6, -5.4], [5.2, -3.4], [6.4, 0.8], [3.4, 4.4], [-2.6, 4.6]], true, 5));
  P.add(p, rad(-2.4, -3, 12, [[0, M[0]], [0.35, M[1]], [0.75, M[2]], [1, M[3]]]), true);
  P.detail(ell(2.4, 2.4, 4.4, 2.6, -0.3), rgba(M[3], 0.45), { clip: p, blur: 1 });
  P.detail(ell(-2.6, -2.7, 1.9, 1, -0.5), rgba('#ffffff', 0.95), { clip: p });
  if (o.rust) {
    P.detail(ell(3.2, -1.4, 2.8, 1.7, 0.5), rgba(o.rust, 0.85), { clip: p, blur: 0.5 });
    P.detail(ell(-2, 3, 2.4, 1.2, 0.1), rgba(o.rust, 0.7), { clip: p, blur: 0.5 });
  } else P.detail(ell(1.8, -2.4, 0.9, 0.6), rgba('#ffffff', 0.7), { clip: p });
});
const gemPiece = (c) => P0(`gem:${c}`, [-9, -18, 9, 4], (P) => {
  const [hi, lo] = [mixHex(c, '#ffffff', 0.7), mixHex(c, '#8c4ca0', 0.4)];
  for (const [x, h, w, a] of [[-3.4, 9, 4.6, -0.5], [3.6, 8, 4.2, 0.5], [0, 15, 6.6, 0]]) {
    const [s, q] = [Math.sin(a), Math.cos(a)];
    const at = (u, v) => [x + q * u + s * v, 2 + s * u - q * v];
    const p = poly([at(-w * 0.4, 0), at(-w / 2, h * 0.68), at(0, h), at(w / 2, h * 0.68), at(w * 0.4, 0)]);
    P.add(p, lin(...at(-w / 2, h), ...at(w / 2, 0), [[0, '#ffffff'], [0.3, hi], [0.65, c], [1, lo]]), true);
    P.detail(poly([at(w * 0.08, 0), at(w * 0.08, h * 0.62), at(0, h), at(w / 2, h * 0.68), at(w * 0.4, 0)]), rgba(lo, 0.4), { clip: p });
    P.detail(poly([at(-w * 0.3, h * 0.08), at(-w * 0.36, h * 0.62), at(-w * 0.16, h * 0.64), at(-w * 0.12, h * 0.08)]), rgba('#ffffff', 0.9), { clip: p });
  }
});
const grown = (g, i, n) => {
  if (g >= 1) return 1;
  const u = clamp((g - (i / (n - 1)) * 0.6) / 0.4, 0, 1);
  return u <= 0 ? 0 : 1 - (1 - u) ** 3 + 0.14 * Math.sin(Math.PI * u) * u;
};

export function drawRock(ctx, x, y, s) {
  const j = s.jolt;
  ctx.save();
  ctx.translate(x, y + 0.6);
  ctx.save();
  ctx.scale(1, 0.14);
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 42);
  g.addColorStop(0, 'rgba(80,60,110,0.36)');
  g.addColorStop(1, 'rgba(80,60,110,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-42, -42, 84, 84);
  ctx.restore();
  ctx.translate(j * 1.2, 0);
  ctx.rotate(j * 0.02);
  if (s.gem) put(ctx, gemPiece(s.gem), 15, -29, 0.44, 1.15 * grown(s.g, 4, 5));
  drawPlanted(ctx, rock(s.tier), 0.4);
  SOCKETS.forEach(([lx, ly, k, a], i) => put(ctx, lump(s.tier), lx, ly, (s.tier === 4 ? a * 0.5 : a) + j * 0.1, k * grown(s.g, i, SOCKETS.length)));
  drawPlanted(ctx, rubble(s.tier), 1);
  // a light sliding over the metal now and then, lump by lump
  if (s.g >= 1) SOCKETS.forEach(([lx, ly, k], i) => {
    const u = ((((s.time + s.wx * 0.07) * 0.34 - i * 0.09) % 1) + 1) % 1;
    if (u > 0.16) return;
    const v = Math.sin((u / 0.16) * Math.PI);
    ctx.fillStyle = `rgba(255,255,255,${0.85 * v})`;
    const r = 4.4 * k * v;
    ctx.beginPath();
    for (let q = 0; q < 8; q++) {
      const an = (q / 8) * TAU;
      const rr = q % 2 ? r * 0.2 : r;
      ctx.lineTo(lx - 2 + Math.cos(an) * rr, ly - 2.4 + Math.sin(an) * rr);
    }
    ctx.fill();
  });
  ctx.restore();
}
