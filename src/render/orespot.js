// The mining spot (render/gathering.js draws every ore spot with it; the standard since 2026-12-02, the player: "the
// mining spots still look bad", "it should be the standard"). Painted once per tier and stage with the maps' kit
// (bossart/kit.js), in the maps' soft style: a cluster of rounded stones, softly lit from the top left, a thin outline in
// the stone's own darker tone, a mossy cap and grass at its foot, and the tier's ore set into it (copper nuggets, iron
// seams with rust, silver bands, mithril crystals), filling back in as it regrows; mined, it's a split stone and rubble.
// Round its foot's middle (0, 0); about 64 wide, 46 tall.
import { cr, poly, ell, lin, rgba, mixHex, piece, drawPiece } from './bossart/kit.js';

const TIERS = [
  { stone: ['#ece0e6', '#c9b8c4', '#ab98a8', '#8a7688', '#5e4e62'], ore: ['#fff0dc', '#ffc890', '#f0975a', '#c86a3a'], style: 'nugget' },
  { stone: ['#e2e6ee', '#bcc2d2', '#9ca2b8', '#7c8298', '#565b72'], ore: ['#e4ecff', '#a8b8e0', '#7a8cc0', '#56649a'], rust: '#e09a70', style: 'seam' },
  { stone: ['#e6e0f0', '#c2b8da', '#a298c0', '#80769e', '#5a5276'], ore: ['#ffffff', '#f2f6ff', '#d6e0f4', '#a8b4d0'], style: 'band' },
  { stone: ['#e0eaec', '#b8cace', '#98aeb4', '#78929a', '#526a72'], ore: ['#e8fffc', '#a8f4ea', '#62dccc', '#3aa89c'], style: 'crystal' },
];
const MOSS = ['#e2fad0', '#b6eaa6', '#8cd48e', '#62b27a', '#46906a'];

// One stone of the cluster: a chunky faceted boulder (rounded corners), its lit top face, its shaded side, a crack.
function stone(P, x, y, rx, ry, S, seed) {
  const j = (k) => 1 + 0.07 * Math.sin(seed * 2.7 + k * 1.9);
  const pts = [[x - rx, y + 1], [x - rx * 0.97 * j(1), y - ry * 0.42], [x - rx * 0.58, y - ry * 0.9 * j(2)], [x + rx * 0.08, y - ry * j(3)], [x + rx * 0.72 * j(4), y - ry * 0.72], [x + rx * j(5), y - ry * 0.22], [x + rx * 0.96, y + 1]];
  const body = poly(cr(pts, true, 2));
  P.add(body, lin(x - rx, y - ry, x + rx * 0.6, y, [[0, S[1]], [0.55, S[2]], [1, S[3]]]), true, { lw: 1.3, lc: S[4] });
  // the lit top face
  P.detail(poly(cr([[x - rx * 0.86, y - ry * 0.42], [x - rx * 0.5, y - ry * 0.84], [x + rx * 0.06, y - ry * 0.93], [x + rx * 0.5, y - ry * 0.66], [x + rx * 0.05, y - ry * 0.5], [x - rx * 0.45, y - ry * 0.36]], true, 2)), rgba(S[0], 0.75), { clip: body });
  // the shaded side
  P.detail(poly(cr([[x + rx * 0.32, y - ry * 0.4], [x + rx * 0.72, y - ry * 0.68], [x + rx * 1.02, y - ry * 0.2], [x + rx, y + 2], [x + rx * 0.2, y + 2]], true, 2)), rgba(S[4], 0.28), { clip: body });
  P.stroke(cr([[x - rx * 0.1, y - ry * 0.48], [x + rx * 0.05, y - ry * 0.28], [x - rx * 0.05, y - ry * 0.08]], false, 3), rgba(S[4], 0.5), 0.9, { clip: body });
  return body;
}
// A nugget of ore in its socket: the dark hollow round it, the chunk, its shine.
function nugget(P, x, y, r, M, S, clip) {
  P.detail(ell(x + 0.6, y + 0.8, r * 1.25, r * 1.05), rgba(S[4], 0.45), { clip });
  const pts = [[x - r, y + r * 0.2], [x - r * 0.6, y - r * 0.8], [x + r * 0.3, y - r], [x + r, y - r * 0.2], [x + r * 0.6, y + r * 0.8], [x - r * 0.4, y + r * 0.9]];
  P.add(poly(cr(pts, true, 2)), lin(x - r, y - r, x + r, y + r, [[0, M[0]], [0.35, M[1]], [0.8, M[2]], [1, M[3]]]), true, { lw: 0.9, lc: M[3], clip });
  P.detail(poly([[x - r * 0.5, y - r * 0.3], [x - r * 0.2, y - r * 0.7], [x + r * 0.1, y - r * 0.55], [x - r * 0.25, y - r * 0.15]]), rgba('#ffffff', 0.9), { clip });
}

export function orePiece(tier, stage, gem = null) {
  const o = TIERS[Math.max(0, Math.min(3, tier - 1))];
  const S = o.stone;
  const M = o.ore;
  return piece(`ore:${tier}:${stage}:${gem ?? ''}`, [-38, -52, 38, 5], (P) => {
    P.detail(ell(0, 1.5, 34, 4), rgba('#5a4050', 0.18));
    if (stage === 0) {
      // mined: the big stone split, a fresh pale face, rubble round its foot
      stone(P, -10, 0, 13, 15, S, 1);
      stone(P, 12, 0, 11, 11, S, 2);
      P.add(poly(cr([[-4, -2], [-2, -14], [4, -16], [6, -4]], true, 3)), lin(0, -16, 0, -2, [[0, '#ffffff'], [1, S[1]]]), true, { lw: 0.8, lc: S[3] });
      for (const [x, r] of [[-26, 3.4], [-20, 2.4], [22, 3], [27, 2.2], [4, 2.6]]) P.add(ell(x, -r + 0.6, r, r * 0.75), lin(0, -r, 0, r, [[0, S[1]], [1, S[3]]]), true, { lw: 0.7, lc: S[4] });
      return;
    }
    // grass at its foot, behind the stones (tufts at the ends and between them)
    for (const [x, n] of [[-34, 4], [-4, 2], [30, 4]]) for (let k = 0; k < n; k++) {
      const bx = x + k * 3.6;
      P.stroke(cr([[bx, 1], [bx + 0.6, -3], [bx + 1.8, -7 - (k % 2) * 2]], false, 3), MOSS[k % 2 ? 2 : 3], 1.2);
    }
    // the cluster: a big stone at the back, two in front
    const back = stone(P, 2, 0, 22, 32, S, 3);
    const left = stone(P, -17, 0, 15, 18, S, 4);
    const right = stone(P, 18, 0, 13, 14, S, 5);
    // the ore set into the stones, more of it as it grows back
    const n = [0, 2, 4, 6][stage];
    if (o.style === 'nugget') {
      const at = [[0, -17, 5.4, back], [-15, -8, 4.4, left], [9, -27, 4, back], [17, -6, 3.6, right], [-7, -28, 3.2, back], [11, -14, 3.4, back]];
      for (const [x, y, r, clip] of at.slice(0, n)) nugget(P, x, y, r, M, S, clip);
    } else if (o.style === 'seam') {
      const seams = [[[-10, -8], [-4, -16], [4, -18], [12, -26]], [[-20, -6], [-14, -12], [-8, -10]], [[10, -6], [18, -9], [24, -6]]];
      seams.slice(0, Math.ceil(n / 2)).forEach((pts, i) => {
        const clip = [back, left, right][i];
        P.stroke(cr(pts, false, 4), M[3], 3.4, { clip });
        P.stroke(cr(pts, false, 4), M[1], 1.8, { clip });
        P.stroke(cr(pts.map(([x, y]) => [x - 0.6, y - 0.8]), false, 4), rgba('#ffffff', 0.6), 0.6, { clip });
      });
      for (const [x, y] of [[-6, -13], [14, -9]].slice(0, stage)) P.detail(ell(x, y, 2.4, 1.6), rgba(o.rust, 0.85));
    } else if (o.style === 'band') {
      [[-26, -14], [-16, -6]].slice(0, stage >= 2 ? 2 : 1).forEach(([y0, y1]) => {
        const band = poly(cr([[-16, y0 + 4], [0, y0], [20, y0 + 3], [20, y0 + 7], [0, y0 + 4], [-16, y0 + 8]], true, 3));
        P.detail(band, lin(0, y0, 0, y0 + 8, [[0, M[0]], [1, M[2]]]), { clip: back });
        P.stroke(cr([[-16, y0 + 8], [0, y0 + 4], [20, y0 + 7]], false, 3), rgba(M[3], 0.7), 0.8, { clip: back });
        P.detail(poly([[-6, y0 + 2.6], [6, y0 + 1.4], [6, y0 + 2.4], [-6, y0 + 3.6]]), rgba('#ffffff', 0.9), { clip: back });
      });
    } else {
      // mithril: teal crystals jutting out of the stone
      for (const [x, h, lean] of [[-4, 18, -0.3], [4, 24, 0.15], [12, 14, 0.45], [-14, 11, -0.5]].slice(0, Math.max(1, Math.round(n / 1.5)))) {
        const tip = [x + Math.sin(lean) * h, -12 - Math.cos(lean) * h];
        const cry = poly([[x - 3.6, -10], tip, [x + 3.6, -10], [x + 2, -6], [x - 2, -6]]);
        P.add(cry, lin(x - 4, 0, x + 4, 0, [[0, M[0]], [0.5, M[1]], [1, M[2]]]), true, { lw: 0.8, lc: M[3] });
        P.stroke([[x, -8], tip], rgba('#ffffff', 0.7), 0.8);
      }
    }
    // a gem in a ready rock
    if (gem && stage === 3) {
      const g = poly([[20, -16], [24, -24], [28, -16], [24, -12]]);
      P.add(g, lin(20, -24, 28, -12, [[0, mixHex(gem, '#ffffff', 0.6)], [0.5, gem], [1, mixHex(gem, '#3a2a40', 0.3)]]), true, { lw: 0.8, lc: mixHex(gem, '#3a2a40', 0.5) });
      P.detail(poly([[22, -18], [24, -22], [25, -18]]), rgba('#ffffff', 0.8));
    }
    // a mossy cap on the big stone, grass round the foot
    P.add(poly(cr([[-15, -22], [-12, -28], [-5, -32.5], [3, -33.5], [9, -30], [4, -27.5], [-4, -25.5], [-10, -21.5]], true, 4)), lin(0, -34, 0, -22, [[0, MOSS[0]], [0.5, MOSS[1]], [1, MOSS[2]]]), true, { lw: 0.8, lc: MOSS[3] });
    P.detail(ell(-3, -30.5, 4, 1.2, -0.2), rgba('#ffffff', 0.5));
  }, { out: S[4], lw: 1.2 });
}
export function drawOre(ctx, tier, stage, gem, x, y, alpha = 1) {
  const pc = orePiece(tier, stage, gem);
  ctx.save();
  ctx.translate(x, y);
  if (alpha < 0.999) ctx.globalAlpha *= alpha;
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
}
