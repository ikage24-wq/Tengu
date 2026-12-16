// What was going on in Frozen Peak when the day was stopped: the snowfolk on their holiday and everything they had out
// with them, the signs cut from ice, the lolly lamps, what you climb, the washing line, the hatch and the two ways out.
// Each piece stands with its foot on (0, 0); index.js puts it where the layout says and moves what moves.
import { piece, join } from '../bossart/kit.js';
import { line, dot } from '../livekit.js';
import { letterWords, lettersReady } from '../lettering.js';
import { tone, rgba, mixHex, lin, rad, poly, ell, soft, curve, rng, clamp, box, sheen, HONEY, CORAL, LEMON, MINT, ROSE, WOOD } from './paint.js';
import { slice } from './ice.js';

const INK = '#8089bd';
const WOODLINE = '#7a5344';
const words = (key) => `${key}:${lettersReady() ? 1 : 0}`;

// ---------- the snowfolk ----------
// Two balls of snow in a body and a head, mittens on soft arms. Each dressed for what they were doing.
const FOLK = {
  guard: { k: 1, mitt: CORAL }, kite: { k: 0.74, mitt: MINT }, ace: { k: 0.96, mitt: LEMON }, dash: { k: 0.88, mitt: ROSE }, splash: { k: 0.66, mitt: '#8cc8f4' },
  camp: { k: 0.94, mitt: '#e08a5a' }, mallow: { k: 0.82, mitt: '#b48ae0' }, sit: { k: 0.94, mitt: ROSE }, sat: { k: 1, mitt: '#7a9ce0' }, bang: { k: 0.94, mitt: '#f0b04a' },
};
const SNOWFILL = (y0, y1) => lin(0, y0, 0, y1, [[0, '#ffffff'], [0.55, '#f4f6ff'], [1, '#c9d2f2']]);
const bodyPiece = (id) => piece(`fp:folk:body:${id}`, [-24, -32, 24, 2], (P) => {
  const b = curve([[-13, 0], [-16.5, -8], [-13, -20], [0, -25], [13, -20], [16.5, -8], [13, 0], [0, 1]]);
  P.add(b, SNOWFILL(-26, 1), true, { lc: INK, lw: 1.5 });
  P.detail(ell(8, -4, 12, 5), rgba('#9aa6dc', 0.22), { clip: b });
  const scarf = (c) => {
    P.add(curve([[-10, -25], [0, -21], [10, -25], [11, -21], [0, -16.5], [-11, -21]]), c, true, { lc: mixHex(c, '#5a3a6e', 0.5), lw: 1.1 });
  };
  const buttons = (c) => [-15, -10, -5].forEach((y) => P.detail(ell(0, y, 1.3, 1.3), c));
  if (id === 'guard') {
    P.detail(curve([[-15, -13], [0, -10], [15, -13], [16, -3], [0, 0], [-16, -3]]), '#f2705f', { clip: b });
    P.stroke([[-7, -23], [0, -15], [7, -23]], '#f7c64a', 1.4);
    P.add(ell(0, -13.4, 2.6, 2.2), '#ffd86a', true, { lc: '#a8793a', lw: 0.9 });
  } else if (id === 'kite') {
    scarf(CORAL);
    buttons('#6a78b8');
  } else if (id === 'ace') {
    P.detail(curve([[-16, -15], [0, -12], [16, -15], [17, 2], [-17, 2]]), '#fff0c0', { clip: b });
    for (const x of [-9, -3, 3, 9]) P.stroke([[x, -12], [x * 1.2, 1]], rgba('#f2c15a', 0.8), 1, { clip: b });
  } else if (id === 'dash') {
    P.detail(curve([[-16, -14], [0, -11], [16, -14], [17, 2], [-17, 2]]), '#ffd3df', { clip: b });
    P.stroke([[-15, -9], [0, -6], [15, -9]], rgba('#f07a9a', 0.85), 1.8, { clip: b });
  } else if (id === 'splash') {
    const ring = curve([[-19, -9], [-12, -14.5], [0, -16], [12, -14.5], [19, -9], [13, -3.4], [0, -1.6], [-13, -3.4]]);
    P.add(ring, '#fff6ea', true, { lc: '#b0576e', lw: 1.3 });
    for (const x of [-15, -5, 6, 16]) P.detail(ell(x, -8.5, 3.2, 9, 0.2), '#ff8fa0', { clip: ring });
    P.stroke([[-12, -11.6], [0, -13.2], [11, -11.6]], rgba('#ffffff', 0.9), 1.5, { clip: ring });
  } else if (id === 'camp' || id === 'mallow') {
    const c = id === 'camp' ? '#f2a05c' : '#a58be4';
    const w = curve([[-17, 2], [-18, -10], [-12, -23], [0, -26], [12, -23], [18, -10], [17, 2], [5, 2], [2, -10], [0, -17], [-2, -10], [-5, 2]]);
    P.add(w, lin(0, -25, 0, 2, [[0, mixHex(c, '#ffffff', 0.35)], [1, c]]), true, { lc: mixHex(c, '#5a2f5e', 0.55), lw: 1.3 });
    for (const y of [-17, -9, -2]) P.stroke([[-18, y], [-9, y - 2], [-3, y]], rgba('#ffffff', 0.55), 1.4, { clip: w });
    for (const y of [-17, -9, -2]) P.stroke([[18, y], [9, y - 2], [3, y]], rgba('#ffffff', 0.55), 1.4, { clip: w });
  } else if (id === 'bang') {
    scarf('#f0b04a');
    buttons('#7a5cc0');
  }
}, { out: INK, lw: 1.5 });
const headPiece = (id) => piece(`fp:folk:head:${id}`, [-21, -27, 21, 14], (P) => {
  // (its middle on 0,0; seen from behind for the two on the bench)
  const back = id === 'sit' || id === 'sat';
  const h = ell(0, 0, 12.4, 11.6);
  P.add(h, SNOWFILL(-12, 12), true, { lc: INK, lw: 1.5 });
  P.detail(ell(5, 7, 9, 4), rgba('#9aa6dc', 0.2), { clip: h });
  if (!back) {
    for (const x of [-6.4, 7.4]) P.detail(ell(x, 3.6, 2.6, 1.6), rgba('#ff9fb0', 0.75), { clip: h });
    if (id !== 'guard') for (const x of [-3.4, 5]) {
      P.detail(ell(x, -0.6, 1.5, 2.1), '#4b4677');
      P.detail(ell(x - 0.5, -1.3, 0.55, 0.7), '#ffffff');
    }
    P.add(curve([[0, 1], [4, 0.4], [8.4, 2.4], [5, 4], [0.8, 3.6]]), '#ffa45c', true, { lc: '#c2683c', lw: 0.9 });
    if (id === 'splash' || id === 'dash' || id === 'kite') P.detail(curve([[-2.4, 5], [0, 5.8], [2.6, 5.2], [1.6, 8.2], [-0.8, 8.2]]), '#c2566c');
    else P.stroke([[-2.6, 5.4], [-0.6, 6.8], [2, 6.6]], '#6a5a94', 1.2);
  }
  if (id === 'guard') {
    const g = curve([[-8, -3.6], [0, -4.4], [9, -3.6], [9, 0.6], [5, 2], [2, 0], [-1, 0], [-4, 2], [-8, 0.6]]);
    P.add(g, '#4a4486', true, { lc: '#2f2a60', lw: 0.9 });
    P.stroke([[-6, -2.4], [-3, -2.8]], rgba('#ffffff', 0.8), 1.1);
    P.stroke([[3, -2.8], [6, -2.6]], rgba('#ffffff', 0.8), 1.1);
    P.add(curve([[-12, -5], [-11, -12], [-3, -16], [6, -15], [12, -9], [12.4, -5], [0, -7.4]]), '#f2705f', true, { lc: '#a8444c', lw: 1.3 });
    P.add(curve([[-1, -7.6], [12, -8], [19, -4.6], [17, -2.8], [8, -5], [0, -5.4]]), '#ffffff', true, { lc: '#a8444c', lw: 1.1 });
  } else if (id === 'kite') {
    P.add(curve([[-12.6, -4], [-12, -12], [-3, -18], [6, -16.6], [12, -10], [12.8, -4], [0, -6.6]]), MINT, true, { lc: '#4c8f7c', lw: 1.3 });
    P.stroke([[-12.4, -5.4], [0, -8.4], [12.6, -5.4]], '#ffffff', 3.4);
    P.add(ell(2, -19.6, 4.6, 4.3), '#ffffff', true, { lc: '#4c8f7c', lw: 1.2 });
  } else if (id === 'ace') {
    P.add(curve([[-12.8, -3.4], [0, -8], [12.8, -3.4], [12.6, -7], [0, -11.4], [-12.6, -7]]), LEMON, true, { lc: '#b08a38', lw: 1.1 });
    P.add(curve([[3, -8.6], [13, -8], [20, -3.4], [18, -2], [10, -4.6], [3, -5.6]]), rgba('#ffdf6a', 0.9), true, { lc: '#b08a38', lw: 1 });
  } else if (id === 'dash') {
    P.add(curve([[-12.8, -3.6], [0, -8.2], [12.8, -3.6], [12.5, -6.8], [0, -11.2], [-12.5, -6.8]]), ROSE, true, { lc: '#b05074', lw: 1.1 });
    P.add(curve([[-12, -6], [-18, -10], [-19, -5], [-13, -3.4]]), ROSE, true, { lc: '#b05074', lw: 1 });
  } else if (id === 'splash') {
    for (const x of [-3.6, 5.2]) P.add(ell(x, -7.6, 3.8, 3), '#9fdcf6', true, { lc: '#4a78ac', lw: 1.1 });
    P.stroke([[-11.6, -5.6], [-7.2, -7.2]], '#4a78ac', 1.3);
    P.stroke([[8.8, -7.2], [11.8, -5.4]], '#4a78ac', 1.3);
  } else if (id === 'camp') {
    P.add(curve([[-9, -8], [-8, -16], [1, -19], [9, -15.6], [10, -8], [0, -9.6]]), '#f6d592', true, { lc: '#a07a44', lw: 1.2 });
    P.stroke([[-8.6, -10], [0, -12], [9.4, -10]], CORAL, 2.4);
    P.add(curve([[-19, -6.6], [-8, -10], [9, -10], [20, -6.4], [10, -4.6], [-9, -4.8]]), '#ffe4ac', true, { lc: '#a07a44', lw: 1.2 });
  } else if (id === 'mallow') {
    P.add(curve([[-12.6, -2], [-12, -12], [0, -16.4], [12, -12], [12.6, -2], [0, -6.6]]), '#8d74d4', true, { lc: '#54408e', lw: 1.3 });
    for (const x of [-12.4, 12.4]) P.add(curve([[x - 3.4, -4], [x + 3.4, -4], [x + 3.2, 5], [x, 7], [x - 3.2, 5]]), '#f4efff', true, { lc: '#54408e', lw: 1.1 });
  } else if (id === 'sit') {
    P.add(ell(0, -3, 20, 8.4), '#ffe6ea', true, { lc: '#b0607e', lw: 1.3 });
    P.add(curve([[-10, -4], [-9, -13], [0, -16], [9, -13], [10, -4], [0, -1.6]]), '#ffc9d4', true, { lc: '#b0607e', lw: 1.2 });
    P.stroke([[-9.8, -5], [0, -2.8], [9.8, -5]], '#f0718c', 2.2);
  } else if (id === 'sat') {
    P.add(ell(0, -5, 15.6, 4.6), '#f8e2b0', true, { lc: '#9a7446', lw: 1.2 });
    P.add(box(-9.4, -14.6, 9.4, -5, 3), '#ffeec4', true, { lc: '#9a7446', lw: 1.2 });
    P.stroke([[-9, -7.4], [9, -7.4]], '#6f90dc', 2.8);
  } else if (id === 'bang') {
    P.stroke([[-11, -3], [-8, -11.6], [0, -14.6], [8, -11.6], [11, -3]], '#f0b04a', 2.6);
    for (const x of [-12, 12]) P.add(ell(x, 0.4, 4.2, 5), '#ffcf7a', true, { lc: '#a8743a', lw: 1.2 });
  }
}, { out: INK, lw: 1.5 });
// One of them at (x, y): `dir` the way they face, leaning, squashed, the head turned and tipped; `arms` each
// [from the side -1/1, the mitten's place], `hold(ctx, mx, my)` what's in it, drawn behind the mitten.
export function folk(ctx, draw, id, x, y, { dir = 1, lean = 0, squash = 0, head = 0, nod = 0, look = 0, arms = [], sunk = 0 } = {}) {
  const F = FOLK[id];
  const arm = ({ side, to: [mx, my], hold = null }) => {
    const sx = side * 11;
    const sy = -19;
    const ex = (sx + mx) / 2 + side * 2;
    const ey = (sy + my) / 2 + 4;
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      pts.push([(1 - u) ** 2 * sx + 2 * u * (1 - u) * ex + u * u * mx, (1 - u) ** 2 * sy + 2 * u * (1 - u) * ey + u * u * my]);
    }
    hold?.(ctx, mx, my);
    line(ctx, pts, INK, 7.4);
    line(ctx, pts, '#f7f8ff', 4.8);
    const c = F.mitt;
    dot(ctx, mx, my, 4.5, 4.2, mixHex(c, '#5a3a6e', 0.5));
    dot(ctx, mx, my, 3.3, 3, c);
    dot(ctx, mx - 0.9, my - 1, 1.1, 0.9, mixHex(c, '#ffffff', 0.6));
  };
  ctx.save();
  ctx.translate(x, y + sunk);
  ctx.scale(dir * F.k * (1 + squash * 0.7), F.k * (1 - squash));
  ctx.rotate(lean);
  for (const a of arms) if (a.behind) arm(a);
  draw(bodyPiece(id), 0, 0);
  draw(headPiece(id), look * 2.2, -33 + nod, head);
  for (const a of arms) if (!a.behind) arm(a);
  ctx.restore();
}
export const FOLK_IDS = Object.keys(FOLK);

// ---------- the beach ----------
export const castlePiece = () => piece('fp:castle', [-27, -46, 27, 4], (P) => {
  const S = lin(0, -40, 0, 2, [[0, '#ffeec2'], [0.6, '#f2d29a'], [1, '#d6a874']]);
  const o = { lc: '#a27650', lw: 1.4 };
  P.add(curve([[-27, 2], [-20, -5], [0, -8], [20, -5], [27, 2]]), '#e6c08c', true, o);
  const tower = (x, w, h) => {
    P.add(soft([[x - w, -2], [x - w * 0.86, -h], [x + w * 0.86, -h], [x + w, -2]], 3), S, true, o);
    for (const k of [-1, 0, 1]) P.add(box(x + k * w * 0.62 - w * 0.2, -h - 4, x + k * w * 0.62 + w * 0.2, -h + 1, 1.4), '#f6dca8', true, { ...o, lw: 1.1 });
    P.detail(box(x - 1.7, -h + 6, x + 1.7, -h + 11, 1.6), '#b98560');
  };
  tower(-13, 7, 20);
  tower(13, 7, 22);
  tower(0, 9, 32);
  P.detail(curve([[-4, -1], [-4, -8], [0, -11], [4, -8], [4, -1]]), '#b07c58');
  for (const [x, y, r] of [[-13, -20, 6], [13, -22, 6], [0, -32, 8]]) P.detail(curve([[x - r, y + 1], [x - r * 0.4, y - 1], [x + r * 0.4, y - 1], [x + r, y + 1], [x + r * 0.4, y + 3.4], [x - r * 0.4, y + 2.6]]), '#ffffff');
  P.stroke([[0, -34], [0, -45]], '#b98c5c', 1.5);
  // the bucket it was made with
  P.add(soft([[18, -11], [27, -11], [25.4, 1], [19.6, 1]], 2), lin(0, -11, 0, 1, [[0, '#ff9d8c'], [1, '#e86a62']]), true, { lc: '#a84650', lw: 1.2 });
  P.stroke([[18.4, -11], [22.5, -16], [26.8, -11]], '#f8e8d0', 1.3);
}, { out: '#a27650', lw: 1.4 });
export const CASTLE_FLAG = [0, -45];
export const chairTowerPiece = () => piece(words('fp:guard'), [-36, -62, 36, 4], (P) => {
  const W = lin(-30, 0, 30, 0, [[0, '#ffffff'], [1, '#d8e0f4']]);
  const o = { lc: '#7f8cba', lw: 1.4 };
  const leg = (x0, x1) => P.add(poly([[x0 - 2.6, 2], [x0 + 2.6, 2], [x1 + 2.4, -50], [x1 - 2.4, -50]]), W, true, o);
  leg(-25, -14);
  leg(25, 14);
  for (const [y, w] of [[-10, 22], [-22, 19.5], [-34, 17]]) P.add(box(-w, y - 2.4, w, y + 2.4, 2), W, true, o);
  P.add(box(-21, -52, 21, -46, 2.4), W, true, o);
  // his board
  P.add(box(-27, -33, 27, -12, 4), lin(0, -33, 0, -12, [[0, '#fff6e8'], [1, '#ffe3c4']]), true, { lc: '#b0504e', lw: 1.4 });
  letterWords(P, 0, -26.6, 'NO RUNNING', 'fpTag', 48);
  letterWords(P, 0, -18, 'NO MOVING', 'fpTagBig', 48);
  for (const x of [-25, 25]) P.detail(ell(x, 0, 7, 2.4), '#ffffff');
}, { out: '#7f8cba', lw: 1.4 });

// what's stopped in the blocks and cubes: [box, build], the middle of the block's floor on (0, 0)
export const swanPiece = () => piece('fp:held:swan', [-72, -108, 62, 12], (P) => {
  const o = { lc: '#7a88bc', lw: 1.5 };
  const W = lin(0, -96, 0, 8, [[0, '#ffffff'], [0.6, '#f3f6ff'], [1, '#ccd6f2']]);
  const neck = curve([[-40, -20], [-46, -44], [-38, -62], [-34, -74], [-42, -84], [-52, -82], [-58, -90], [-48, -98], [-32, -96], [-22, -82], [-24, -64], [-30, -46], [-22, -24], [-26, -10]]);
  P.add(neck, W, true, o);
  P.add(curve([[-53, -88], [-58, -90], [-68, -84], [-69, -79], [-60, -80], [-52, -80]]), '#ffac58', true, { lc: '#b8703c', lw: 1.2 });
  P.detail(ell(-46, -89, 1.8, 2.2), '#4b4677');
  P.detail(ell(-46.6, -89.8, 0.6, 0.7), '#ffffff');
  P.detail(ell(-41, -84, 3, 1.8), rgba('#ff9fb0', 0.7));
  // its little awning, and the bench sunk in its back
  for (const x of [-14, 12]) P.add(box(x - 1.3, -70, x + 1.3, -24, 1), '#f4f7ff', true, { ...o, lw: 1 });
  const top = curve([[-24, -66], [-20, -76], [-1, -82], [18, -76], [22, -66], [12, -64], [6, -67], [-1, -64], [-8, -67], [-14, -64]]);
  P.add(top, '#fff3dc', true, { lc: '#b0575a', lw: 1.3 });
  for (const x of [-18, -1, 16]) P.detail(ell(x, -72, 4.4, 14), '#ff9d8c', { clip: top });
  P.add(box(-18, -44, 18, -20, 5), '#ff9d8c', true, { lc: '#b0575a', lw: 1.2 });
  P.stroke([[-13, -39], [13, -39]], '#ffd0c4', 2);
  const hull = curve([[-52, -18], [-30, -26], [10, -28], [40, -32], [58, -46], [60, -28], [50, -8], [30, 4], [-20, 5], [-44, -2]]);
  P.add(hull, W, true, o);
  P.add(curve([[-18, -26], [0, -42], [30, -46], [54, -56], [52, -38], [36, -20], [8, -13], [-12, -16]]), lin(0, -52, 0, -14, [[0, '#ffffff'], [1, '#dbe3f8']]), true, o);
  for (const [a, b] of [[[4, -22], [30, -34]], [[14, -18], [38, -28]]]) P.stroke([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3], b], rgba('#9fb0dc', 0.7), 1.6);
  // its number
  P.add(ell(-30, -10, 8, 6.4), '#fff4d8', true, { lc: '#c49a58', lw: 1.1 });
  P.stroke([[-31.5, -13], [-29.4, -14], [-29.4, -6.6]], '#e0705f', 1.7);
}, { out: '#7a88bc', lw: 1.5 });
export const ducklingPiece = () => piece('fp:held:duckling', [-12, -17, 12, 5], (P) => {
  const o = { lc: '#b98a3a', lw: 1.2 };
  P.add(curve([[-9, -2], [-4, -6], [4, -6], [11, -9], [9, 1], [2, 3.6], [-6, 3]]), '#ffe27a', true, o);
  P.add(ell(-4.6, -9, 5, 4.7), '#ffe88e', true, o);
  P.add(curve([[-9, -9], [-12, -7.6], [-9, -6.4]]), '#ff9f5c', true, { ...o, lw: 0.9 });
  P.detail(ell(-5.4, -9.8, 0.9, 1.1), '#5a4a3a');
});
// the water a cannonball threw up: a bowl of it, its rim pulled out into five soft tongues leaning away, drops gone on
export const crownPiece = () => piece('fp:held:crown', [-92, -104, 92, 12], (P) => {
  const o = { lc: '#4a93ae', lw: 1.4 };
  const tips = [[-74, -44], [-47, -70], [-8, -84], [33, -74], [70, -50]];
  const feet = [[-60, -14], [-40, -24], [-17, -30], [11, -30], [37, -25], [58, -14]];
  // the far side of the bowl
  P.add(curve([[-56, 2], [-58, -22], [-40, -36], [-26, -26], [-14, -42], [4, -30], [18, -44], [32, -28], [46, -36], [56, -20], [56, 2]]), lin(0, -44, 0, 4, [[0, '#d8f5f2'], [1, '#6cc2cd']]), true, { ...o, lw: 1.1 });
  const pts = [[-50, 6], [-62, -2]];
  tips.forEach(([x, y], i) => {
    const [a, b] = [feet[i], feet[i + 1]];
    const l = (p, q, u) => p + (q - p) * u;
    pts.push(a, [l(a[0], x, 0.55) + 2, l(a[1], y, 0.5)], [x - 3.6, y + 5], [x - 1, y - 2], [x + 3.4, y + 4], [l(b[0], x, 0.55) - 2, l(b[1], y, 0.46)]);
  });
  pts.push(feet[5], [62, -2], [50, 6], [0, 11]);
  const b = curve(pts);
  P.add(b, lin(0, -84, 0, 10, [[0, '#ffffff'], [0.45, '#d3f5f1'], [1, '#7dced5']]), true, o);
  tips.forEach(([x, y], i) => {
    const m = [(feet[i][0] + feet[i + 1][0]) / 2, (feet[i][1] + feet[i + 1][1]) / 2];
    P.band(b, [[m[0], 2], [(m[0] + x) / 2, (m[1] + y) / 2 + 4], [x, y + 4]], (u) => 5.4 * (1 - u * 0.7), rgba('#ffffff', 0.75), { blur: 0.8 });
    P.band(b, [[m[0] + 8, 4], [(m[0] + x) / 2 + 5, (m[1] + y) / 2 + 8]], () => 3, rgba('#4fb0c4', 0.35), { blur: 1.2 });
    P.add(ell(x * 1.1, y - 13 - (i % 2) * 4, 3.4 - (i % 2), 4 - (i % 2)), '#e4fbf8', true, { ...o, lw: 1.1 });
    P.detail(ell(x * 1.1 - 1, y - 14 - (i % 2) * 4, 0.9, 1.1), '#ffffff');
  });
  // foam where it stands
  for (const [x, r] of [[-56, 6], [-40, 8], [-22, 7], [-4, 9], [14, 7], [32, 8], [50, 6]]) P.detail(ell(x, 6, r, r * 0.5), '#ffffff');
}, { out: '#4a93ae', lw: 1.4 });
export const swimRingPiece = () => piece('fp:held:ring', [-27, -12, 27, 12], (P) => {
  const p = new Path2D();
  p.ellipse(0, 0, 25, 10, 0, 0, Math.PI * 2);
  P.add(p, '#fff6ea', true, { lc: '#b0576e', lw: 1.4 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    P.detail(ell(Math.cos(a) * 18, Math.sin(a) * 7.4, 5.6, 4.6, a), '#ff8fa0', { clip: p });
  }
  P.add(ell(0, -0.6, 12.4, 4.2), '#8ad6da', true, { lc: '#b0576e', lw: 1.2 });
  P.stroke([[-17, -5.4], [-8, -8], [4, -8.4]], rgba('#ffffff', 0.95), 1.8);
});
export const hatPiece = () => piece('fp:held:hat', [-19, -13, 19, 7], (P) => {
  const o = { lc: '#a07a44', lw: 1.2 };
  P.add(curve([[-18, 2], [-8, -2], [8, -2], [18, 2], [8, 5], [-8, 5]]), '#ffe4ac', true, o);
  P.add(curve([[-9, 1], [-8, -8], [0, -11.4], [8, -8], [9, 1], [0, 2.6]]), '#f6d592', true, o);
  P.stroke([[-8.6, -0.8], [0, 0.8], [8.6, -0.8]], MINT, 2.2);
});
// the cubes': a lolly, a beach ball, a pair of flip-flops (held in the ice, off the floor: never planted in it)
export const heldSmall = (kind) => Object.assign(heldIn(kind), { plant: false });
const heldIn = (kind) => piece(`fp:held:${kind}`, [-30, -28, 30, 28], (P) => {
  if (kind === 'lolly') {
    P.add(box(-2.6, 8, 2.6, 25, 2), WOOD[0], true, { lc: WOODLINE, lw: 1.1 });
    const b = box(-11, -25, 11, 12, 10);
    P.add(b, lin(0, -25, 0, 12, [[0, '#ffd07a'], [0.5, '#ff9d74'], [1, '#f2708a']]), true, { lc: '#a84a60', lw: 1.4 });
    for (const x of [-4, 4]) P.detail(box(x - 1.6, -18, x + 1.6, 6, 1.6), rgba('#ffffff', 0.35), { clip: b });
    P.detail(ell(13, -22, 8, 8), '#e2f8f3');
    P.stroke([[5.6, -24.4], [5, -19], [9, -15], [11, -14]], '#a84a60', 1.3);
  } else if (kind === 'ball') {
    const b = ell(0, 0, 23, 23);
    P.add(b, '#ffffff', true, { lc: '#7a88bc', lw: 1.5 });
    ['#ff8f84', '#ffd96a', '#7fd0e6'].forEach((c, i) => {
      const a = i * 2.09 - 0.6;
      P.detail(curve([[0, -4], [Math.cos(a) * 16, Math.sin(a) * 16 - 4], [Math.cos(a) * 27, Math.sin(a) * 27], [Math.cos(a + 1) * 27, Math.sin(a + 1) * 27], [Math.cos(a + 1) * 16, Math.sin(a + 1) * 16 - 4]]), c, { clip: b });
    });
    P.detail(ell(1, -4, 4, 3.4), '#ffffff');
    P.detail(b, rad(-7, -9, 34, [[0, rgba('#ffffff', 0.5)], [0.5, rgba('#ffffff', 0)], [1, rgba('#6a78b8', 0.3)]]));
  } else {
    for (const [x, y, a] of [[-13, 4, -0.35], [13, -3, 0.3]]) {
      const c = Math.cos(a);
      const s = Math.sin(a);
      const t = (px, py) => [x + px * c - py * s, y + px * s + py * c];
      P.add(curve([t(-7, -14), t(0, -18), t(7, -14), t(6, 0), t(7, 13), t(0, 17), t(-7, 13), t(-5, 0)]), a < 0 ? '#ffd96a' : '#ffcf5c', true, { lc: '#b07a3a', lw: 1.3 });
      P.stroke([t(-6, 0), t(-3, -6), t(0, -9), t(3, -6), t(6, 0)], '#f2708a', 2.8);
    }
  }
});

// ---------- the lemonade ----------
export const GLASS = { w: 30, h: 92 };
export const glassPiece = () => piece('fp:glass', [-40, -118, 40, 4], (P) => {
  const { w, h } = GLASS;
  const o = { lc: '#8c7a9e', lw: 1.5 };
  P.stroke([[12, -20], [22, -h - 4], [34, -h - 20]], '#b0575a', 6.4);
  P.stroke([[12, -20], [22, -h - 4], [34, -h - 20]], '#fff6ea', 4.4);
  for (const [a, b] of [[[17, -56], [18.4, -66]], [[20, -80], [21.4, -90]], [[26.4, -105], [30, -112]]]) P.stroke([a, b], CORAL, 4.4);
  const g = soft([[-w, -h], [w, -h], [w - 5, 1], [-w + 5, 1]], 6);
  P.add(g, rgba('#f2fbff', 0.55), true, o);
  const drink = soft([[-w + 2.6, -h + 22], [w - 2.6, -h + 22], [w - 7, -3], [-w + 7, -3]], 5);
  P.detail(drink, lin(0, -h + 22, 0, 0, [[0, '#fff0a0'], [0.5, '#ffd95e'], [1, '#ffb84e']]), { clip: g });
  P.detail(ell(0, -h + 22, w - 3, 4), '#fff8cc', { clip: g });
  slice(P, g, -11, -h + 40, 11);
  for (const [x, y, a] of [[10, -34, 0.3], [-9, -22, -0.2]]) {
    const c = box(x - 9, y - 8, x + 9, y + 8, 4);
    P.detail(c, rgba('#ffffff', 0.5), { clip: g });
    P.stroke([[x - 5, y - 5 + a * 4], [x + 1, y - 5]], '#ffffff', 1.6);
  }
  sheen(P, g, [[-w + 7, -h + 6], [-w + 9, -h * 0.5], [-w + 12, -8]], 6, rgba('#ffffff', 0.8));
  P.stroke([[w - 5, -h + 10], [w - 9, -10]], rgba('#ffffff', 0.7), 1.5);
  P.detail(ell(0, -1, w, 2.8), '#ffffff');
}, { out: '#8c7a9e', lw: 1.5 });
// the jug, tipped over a heap of snow, its lip to the west
export const JUG_LIP = [-38, -42];
export const jugPiece = () => piece('fp:jug', [-48, -68, 44, 5], (P) => {
  const o = { lc: '#8c7a9e', lw: 1.6 };
  P.add(curve([[-34, 2], [-26, -9], [-8, -15], [14, -14], [32, -8], [40, 2]]), lin(0, -15, 0, 2, [[0, '#ffffff'], [1, '#cbdcf4']]), true, { lc: '#7f8cba', lw: 1.4 });
  // (its own frame: standing up, then turned about its middle)
  const a = -0.98;
  const q = (x, y) => [2 + x * Math.cos(a) - y * Math.sin(a), -34 + x * Math.sin(a) + y * Math.cos(a)];
  P.stroke([q(19, -18), q(33, -16), q(35, 2), q(30, 14), q(18, 14)], '#8c7a9e', 7);
  P.stroke([q(19, -18), q(33, -16), q(35, 2), q(30, 14), q(18, 14)], '#eef7ff', 4.2);
  const g = curve([q(-28, -31), q(-18, -27), q(0, -28), q(19, -28), q(18, -10), q(22, 12), q(18, 28), q(0, 30), q(-18, 28), q(-22, 12), q(-18, -10), q(-20, -22)]);
  P.add(g, rgba('#f2fbff', 0.62), true, o);
  // the lemonade lying level in it, run up to the lip
  P.detail(curve([[-44, -44], [-30, -47], [0, -44], [40, -42], [44, 6], [-30, 4], [-34, -26]]), lin(0, -46, 0, -8, [[0, '#fff0a0'], [0.5, '#ffd95e'], [1, '#ffbe54']]), { clip: g });
  slice(P, g, 4, -27, 9);
  slice(P, g, -15, -36, 7);
  sheen(P, g, [q(-12, -20), q(-14, 4), q(-11, 24)], 6, rgba('#ffffff', 0.75));
}, { out: '#8c7a9e', lw: 1.6 });
// the pour between them, in the map's own frame
export function pourLine(L) {
  const J = L.P.jug;
  const G = L.P.glass;
  const a = [J.x + JUG_LIP[0], J.y + JUG_LIP[1]];
  const b = [G.x + 4, G.y - GLASS.h + 22];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    pts.push([a[0] + dx * (1 - (1 - u) ** 1.7), a[1] - 10 * Math.sin(Math.PI * Math.min(1, u * 3)) * (u < 0.34 ? 1 : 0) + dy * u ** 1.5]);
  }
  return pts;
}
export const POUR_W = (u) => 11 - 4 * u + 2.5 * Math.sin(u * 9);
export const pourPiece = (L) => {
  const pts = pourLine(L);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return piece(`fp:pour:${L.id}`, [Math.min(...xs) - 20, Math.min(...ys) - 18, Math.max(...xs) + 18, Math.max(...ys) + 8], (P) => {
    const edge = (d) => pts.map(([x, y], i) => {
      const [x0, y0] = pts[Math.max(0, i - 1)];
      const [x1, y1] = pts[Math.min(pts.length - 1, i + 1)];
      const l = Math.hypot(x1 - x0, y1 - y0) || 1;
      const w = POUR_W(i / (pts.length - 1)) * d;
      return [x - ((y1 - y0) / l) * w, y + ((x1 - x0) / l) * w];
    });
    const s = curve([...edge(1), ...edge(-1).reverse()]);
    P.add(s, lin(xs.at(-1), 0, xs[0], 0, [[0, '#ffc95c'], [0.5, '#ffe07c'], [1, '#fff2b4']]), true, { lc: '#b98a3e', lw: 1.5 });
    P.band(s, edge(0.45), (u) => 3.4 * Math.sin(Math.PI * clamp(u, 0.03, 0.97)), rgba('#ffffff', 0.75), { n: 2 });
    P.band(s, edge(-0.55), (u) => 3 * Math.sin(Math.PI * clamp(u, 0.03, 0.97)), rgba('#f2a23e', 0.5), { n: 2 });
    for (const [u, d, r] of [[0.28, 22, 3.2], [0.4, 26, 2.2], [0.56, -24, 2.8], [0.72, -19, 2]]) {
      const [x, y] = pts[Math.round(u * 14)];
      P.add(ell(x + d * 0.7, y + d * 0.5, r, r * 1.1), '#ffe894', true, { lc: '#b98a3e', lw: 1 });
    }
  });
};

// ---------- noon on the roof ----------
export const CART = { wheel: [24, -15, 15], cones: [-30, -62] };
export const cartPiece = () => piece(words('fp:cart'), [-64, -104, 64, 4], (P) => {
  const o = { lc: '#8a5f86', lw: 1.5 };
  for (const x of [-46, 46]) P.add(box(x - 2, -84, x + 2, -44, 1.6), '#ffffff', true, { ...o, lw: 1.2 });
  P.add(box(-52, -48, 52, -14, 6), lin(0, -48, 0, -14, [[0, '#d9f6ea'], [1, '#a4e0cc']]), true, o);
  P.add(box(-56, -53, 56, -45, 3.4), '#ffffff', true, o);
  P.add(box(-36, -14, -31, 1, 2), WOOD[1], true, { lc: WOODLINE, lw: 1.2 });
  P.add(box(-44, -42, 4, -20, 5), '#fff8ea', true, { lc: '#b0607e', lw: 1.2 });
  letterWords(P, -20, -35, 'ICES', 'fpStall', 40);
  letterWords(P, -20, -25.4, 'out of ice', 'fpStallSmall', 42);
  // its tubs
  for (const [x, c] of [[-2, '#ffc4d2'], [16, '#fff0c4'], [34, '#cdb9f6']]) {
    P.add(curve([[x - 8, -52], [x - 6, -58], [x, -60.4], [x + 6, -58], [x + 8, -52]]), c, true, { lc: mixHex(c, '#7a4a76', 0.5), lw: 1.1 });
    P.detail(ell(x - 2, -57.4, 2.2, 1.2), rgba('#ffffff', 0.8));
  }
  // its awning, scalloped
  const A = curve([[-58, -80], [-50, -96], [0, -102], [50, -96], [58, -80], [48, -75], [38, -80], [28, -75], [19, -80], [9, -75], [0, -80], [-9, -75], [-19, -80], [-28, -75], [-38, -80], [-48, -75]]);
  P.add(A, '#fff8ee', true, o);
  for (const x of [-48, -28, -9, 9, 28, 48]) if (x !== 9 && x !== -28 && x !== 48) P.detail(ell(x * 0.96, -88, 9, 22), '#ff9fb2', { clip: A });
  P.detail(ell(36, -88, 9, 22), '#ff9fb2', { clip: A });
  P.detail(curve([[-48, -95], [0, -101.5], [48, -95], [30, -94], [0, -96.5], [-30, -93.4]]), '#ffffff');
}, { out: '#8a5f86', lw: 1.5 });
export const wheelPiece = () => piece('fp:cart:wheel', [-17, -17, 17, 17], (P) => {
  const p = new Path2D();
  p.arc(0, 0, 14.6, 0, Math.PI * 2);
  p.arc(0, 0, 10.6, 0, Math.PI * 2, true);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI;
    P.stroke([[Math.cos(a) * 11, Math.sin(a) * 11], [-Math.cos(a) * 11, -Math.sin(a) * 11]], WOOD[0], 2.4);
  }
  P.add(p, '#ff9fb2', true, { lc: '#8a5f86', lw: 1.3 });
  P.add(ell(0, 0, 3.4, 3.4), '#fff4d8', true, { lc: '#8a5f86', lw: 1.1 });
});
export const conesPiece = () => piece('fp:cart:cones', [-16, -19, 16, 13], (P) => {
  // a ring of cones that goes round
  for (const [x, y, c] of [[-9, 2, '#ffc4d2'], [9, 2, '#cdeedd'], [0, 4, '#fff0c4']]) {
    P.add(soft([[x - 4.6, y - 6], [x + 4.6, y - 6], [x, y + 8]], 2.4), '#f0c488', true, { lc: '#a0714a', lw: 1 });
    P.add(curve([[x - 5.4, y - 5.4], [x - 5, y - 11], [x, y - 14], [x + 5, y - 11], [x + 5.4, y - 5.4], [x, y - 4]]), c, true, { lc: mixHex(c, '#7a4a76', 0.5), lw: 1 });
  }
});
// the jingle, its notes stopped in the air (0, 1, 2)
export const notePiece = (k) => piece(`fp:note:${k}`, [-13, -17, 13, 9], (P) => {
  const c = ['#ffb0c4', '#ffe08a', '#a8dcf8'][k];
  const ink = mixHex(c, '#5f4a8e', 0.55);
  const o = { lc: ink, lw: 1.3 };
  if (k === 1) {
    P.add(poly([[-6, -14], [9, -15.6], [9, 2], [6.4, 2], [6.4, -9.6], [-3.4, -8.4], [-3.4, 4], [-6, 4]]), c, true, o);
    P.add(ell(-7, 4, 4.2, 3.2, -0.3), c, true, o);
    P.add(ell(5.4, 2.4, 4.2, 3.2, -0.3), c, true, o);
  } else {
    P.add(curve([[0.4, 3], [0.6, -14], [3.4, -14], [8, -8], [8.6, -4], [6.8, -5], [3.2, -8], [3.2, 3]]), c, true, o);
    P.add(ell(-1.6, 3.6, 4.8, 3.6, -0.3), c, true, o);
  }
  P.detail(ell(-3, 2.6, 1.2, 0.9), rgba('#ffffff', 0.9));
});
export const kitePiece = () => piece('fp:kite', [-30, -38, 30, 40], (P) => {
  const b = soft([[0, -36], [26, -8], [0, 36], [-26, -8]], 8);
  P.add(b, lin(0, -36, 0, 36, [[0, '#ffe3a0'], [1, '#ffae84']]), true, { lc: '#a8566a', lw: 1.5 });
  P.detail(soft([[0, -38], [28, -8], [0, -8]], 4), rgba('#ff8fa4', 0.75), { clip: b });
  P.detail(soft([[0, 40], [-28, -8], [0, -8]], 4), rgba('#8fd8e0', 0.8), { clip: b });
  P.stroke([[0, -33], [0, 33]], '#fff8ec', 1.8, { clip: b });
  P.stroke([[-24, -8], [24, -8]], '#fff8ec', 1.8, { clip: b });
});

// ---------- the afternoon, the evening, the night ----------
export const netPiece = () => piece('fp:net', [-14, -48, 14, 4], (P) => {
  // (seen a little from one side: its near pole, the mesh, its far pole)
  P.add(box(8, -44, 10.6, -2, 1.2), '#e6ecfa', true, { lc: '#7f8cba', lw: 1.1 });
  const n = poly([[-8, -42], [9, -40], [9, -20], [-8, -18]]);
  P.detail(n, rgba('#ffffff', 0.55));
  for (let i = 0; i <= 4; i++) P.stroke([[-8 + i * 4.2, -42 + i * 0.5], [-8 + i * 4.2, -18 - i * 0.5]], rgba('#8a96c8', 0.55), 0.8);
  for (let i = 1; i <= 4; i++) P.stroke([[-8, -42 + i * 4.8], [9, -40 + i * 4]], rgba('#8a96c8', 0.55), 0.8);
  P.stroke([[-8, -42], [9, -40]], '#ff9d8c', 3);
  P.add(box(-10.6, -46, -7, 2, 1.6), '#ffffff', true, { lc: '#7f8cba', lw: 1.3 });
  P.detail(ell(-8.6, 0, 6, 2), '#ffffff');
});
export const racket = (ctx, x, y, a, c) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  line(ctx, [[0, 3], [0, -10]], '#7a5a86', 3.6);
  line(ctx, [[0, 3], [0, -10]], c, 2);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.strokeStyle = '#7a5a86';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, -17, 6.4, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = c;
  ctx.lineWidth = 1.7;
  ctx.stroke();
  line(ctx, [[-3, -23], [-3, -11]], 'rgba(138,150,200,0.7)', 0.7);
  line(ctx, [[3, -23], [3, -11]], 'rgba(138,150,200,0.7)', 0.7);
  line(ctx, [[-5.6, -19], [5.6, -19]], 'rgba(138,150,200,0.7)', 0.7);
  line(ctx, [[-5.6, -14.6], [5.6, -14.6]], 'rgba(138,150,200,0.7)', 0.7);
  ctx.restore();
};
export const shuttlePiece = () => piece('fp:shuttle', [-6, -9, 6, 6], (P) => {
  P.add(soft([[-5, -8], [5, -8], [2.4, 2], [-2.4, 2]], 2), '#ffffff', true, { lc: '#7f8cba', lw: 1.1 });
  P.stroke([[-2, -7], [-1, 1]], rgba('#a9b6dc', 0.9), 0.8);
  P.stroke([[2, -7], [1, 1]], rgba('#a9b6dc', 0.9), 0.8);
  P.add(ell(0, 2.8, 2.8, 2.4), '#ff9d8c', true, { lc: '#a8566a', lw: 1 });
});
export const poolToyBack = () => piece('fp:paddling:back', [-46, -24, 46, 3], (P) => {
  P.add(ell(0, -14, 41, 7.4), '#ffd0dc', true, { lc: '#b0607e', lw: 1.4 });
  P.detail(ell(0, -13, 35, 4.8), lin(0, -18, 0, -8, [[0, '#9fe2ec'], [1, '#d2f4f6']]));
});
export const poolToyFront = () => piece('fp:paddling:front', [-46, -24, 46, 4], (P) => {
  const o = { lc: '#b0607e', lw: 1.4 };
  const f = new Path2D();
  f.moveTo(-42, -13);
  f.quadraticCurveTo(0, -3, 42, -13);
  f.quadraticCurveTo(46, -3, 37, 1);
  f.quadraticCurveTo(0, 6, -37, 1);
  f.quadraticCurveTo(-46, -3, -42, -13);
  P.add(f, lin(0, -14, 0, 2, [[0, '#ffe0e8'], [0.5, '#ffb4c6'], [1, '#ee92ac']]), true, o);
  for (const x of [-30, -12, 8, 27]) P.detail(ell(x, -3 + Math.abs(x) * -0.04, 4.4, 3.4), '#fff6ea', { clip: f });
  P.stroke([[-36, -9.4], [0, -2.6], [30, -7.6]], rgba('#ffffff', 0.8), 1.8, { clip: f });
});
export const firePiece = () => piece('fp:fire:logs', [-26, -15, 26, 4], (P) => {
  const o = { lc: WOODLINE, lw: 1.4 };
  for (const x of [-20, -8, 8, 20]) P.add(ell(x, -1, 6, 4), '#dfe4f8', true, { lc: '#7f86b8', lw: 1.2 });
  P.add(poly([[-17, -2], [-15, -7], [14, -13], [16, -8]]), WOOD[1], true, o);
  P.add(poly([[17, -2], [15, -7], [-14, -13], [-16, -8]]), WOOD[0], true, o);
  P.add(ell(-15, -10.6, 2.8, 3), '#ffe8c4', true, { ...o, lw: 1.1 });
});
// a flame of amber glass: 0 the big one, 1 and 2 either side
export const flamePiece = (k) => piece(`fp:flame:${k}`, [-18, -50, 18, 4], (P) => {
  const h = [44, 27, 30][k];
  const w = [14, 8.6, 9][k];
  const d = [1, -1, 1][k];
  const f = curve([[-w, -2], [-w * 1.08, -h * 0.3], [-w * 0.5, -h * 0.58], [-w * 0.36 * d, -h * 0.8], [w * 0.1 * d, -h], [w * 0.34 * d, -h * 0.82], [w * 0.6, -h * 0.56], [w * 1.08, -h * 0.28], [w, -2], [0, 2]]);
  P.add(f, lin(0, -h, 0, 0, [[0, '#ffd48a'], [0.45, '#ffa25e'], [1, '#f2705a']]), true, { lc: '#b0504a', lw: 1.4 });
  const g = curve([[-w * 0.56, -2], [-w * 0.6, -h * 0.24], [-w * 0.1, -h * 0.5], [w * 0.1 * d, -h * 0.66], [w * 0.36, -h * 0.4], [w * 0.6, -h * 0.2], [w * 0.5, -2]]);
  P.detail(g, lin(0, -h * 0.6, 0, 0, [[0, '#fff3b4'], [1, '#ffd05e']]), { clip: f });
  P.band(f, [[-w * 0.72, -h * 0.16], [-w * 0.66, -h * 0.34], [-w * 0.24, -h * 0.6]], (u) => 2.6 * Math.sin(Math.PI * clamp(u, 0.05, 0.95)), rgba('#ffffff', 0.85));
});
export const stoolPiece = () => piece('fp:stool', [-17, -13, 17, 3], (P) => {
  P.add(box(-15, -11, 15, 1, 5), lin(0, -11, 0, 1, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lc: WOODLINE, lw: 1.4 });
  P.add(ell(0, -10.6, 14.6, 2.8), WOOD[0], true, { lc: WOODLINE, lw: 1.2 });
});
// the slab the sunset is kept in: its picture (the sun and the glitter on its sea go in live), then its glaze
export const SLAB = { w: 66, h: 124, sea: -44 };
const slabPath = (d = 0) => soft([[-SLAB.w + d, -SLAB.h + 12 + d], [-SLAB.w + 26, -SLAB.h + d], [SLAB.w - 20, -SLAB.h + 3 + d], [SLAB.w - d, -SLAB.h + 20], [SLAB.w - 2 - d, 2], [-SLAB.w + 3 + d, 2]], 16);
export const slabPicture = () => slabPath(6);
export const slabBack = () => piece('fp:slab', [-SLAB.w - 4, -SLAB.h - 5, SLAB.w + 4, 5], (P) => {
  P.add(slabPath(), lin(0, -SLAB.h, 0, 0, [[0, '#f3e9ff'], [0.5, '#f8d6e2'], [1, '#c8b0e4']]), true, { lc: '#7a5592', lw: 1.8 });
  const p = slabPath(6);
  P.detail(p, lin(0, -SLAB.h, 0, SLAB.sea, [[0, '#8f86d8'], [0.35, '#e59ac4'], [0.7, '#ffb48e'], [1, '#ffe3a0']]));
  for (const [x, y, w] of [[-30, -94, 22], [24, -104, 26], [34, -78, 17], [-18, -72, 14]]) P.detail(curve([[x - w, y + 2], [x - w * 0.4, y - 4], [x + w * 0.3, y - 3], [x + w, y + 2], [x + w * 0.2, y + 4], [x - w * 0.5, y + 4]]), rgba('#ffd7d0', 0.7), { clip: p, blur: 0.5 });
});
export const slabSea = () => piece('fp:slab:sea', [-SLAB.w - 4, SLAB.sea - 4, SLAB.w + 4, 5], (P) => {
  const p = slabPath(6);
  P.detail(poly([[-SLAB.w, SLAB.sea], [SLAB.w, SLAB.sea], [SLAB.w, 6], [-SLAB.w, 6]]), lin(0, SLAB.sea, 0, 0, [[0, '#ffb79a'], [0.25, '#d98ab8'], [1, '#7a70c8']]), { clip: p });
  P.stroke([[-SLAB.w, SLAB.sea], [SLAB.w, SLAB.sea]], rgba('#fff3cf', 0.8), 1.2, { clip: p });
});
export const slabGlaze = () => piece('fp:slab:glaze', [-SLAB.w - 4, -SLAB.h - 5, SLAB.w + 4, 5], (P) => {
  const p = slabPath();
  sheen(P, p, [[-20, -SLAB.h + 4], [-36, -70], [-54, -14]], 13, rgba('#ffffff', 0.34), { blur: 0.8 });
  sheen(P, p, [[-6, -SLAB.h + 6], [-18, -80], [-28, -46]], 4.4, rgba('#ffffff', 0.4), { blur: 0.5 });
  P.stroke([[SLAB.w - 5, -SLAB.h + 28], [SLAB.w - 6, -12]], rgba('#ffffff', 0.8), 2, { clip: p });
  P.detail(curve([[-SLAB.w + 2, -SLAB.h + 16], [-SLAB.w + 24, -SLAB.h + 1], [SLAB.w - 22, -SLAB.h + 3], [SLAB.w - 3, -SLAB.h + 20], [SLAB.w - 20, -SLAB.h + 12], [6, -SLAB.h + 9], [-SLAB.w + 26, -SLAB.h + 10]]), '#ffffff');
});
export const benchPiece = () => piece('fp:bench', [-42, -26, 42, 3], (P) => {
  const o = { lc: WOODLINE, lw: 1.3 };
  for (const x of [-32, 32]) P.add(box(x - 2.4, -22, x + 2.4, 2, 1.6), WOOD[2], true, o);
  for (const y of [-21, -14]) P.add(box(-38, y - 2.6, 38, y + 2.6, 2.2), lin(0, y - 3, 0, y + 3, [[0, WOOD[0]], [1, WOOD[1]]]), true, o);
  P.detail(ell(-26, -24, 9, 1.8), '#ffffff');
});
export const cratePiece = () => piece(words('fp:crate'), [-32, -26, 32, 4], (P) => {
  const o = { lc: WOODLINE, lw: 1.5 };
  P.add(box(-29, -23, 29, 2, 2.4), lin(0, -23, 0, 2, [[0, WOOD[0]], [1, WOOD[1]]]), true, o);
  for (const y of [-15, -7]) P.stroke([[-28, y], [28, y]], rgba(WOOD[2], 0.6), 1.2);
  P.add(box(-21, -19, 21, -4, 3), '#fff4dc', true, { lc: '#b0575a', lw: 1.1 });
  letterWords(P, 0, -11.4, 'THIS WAY UP', 'fpTag', 38);
}, { out: WOODLINE, lw: 1.5 });
export const rocketPiece = (k) => piece(`fp:rocket:${k}`, [-8, -48, 8, 4], (P) => {
  const c = ['#ff8f9c', '#ffd262', '#8fd0f4', '#b79af0'][k];
  const o = { lc: mixHex(c, '#4a3a7e', 0.6), lw: 1.3 };
  P.stroke([[0, -10], [0, 3]], WOOD[1], 2);
  const b = box(-5, -36, 5, -10, 2);
  P.add(b, lin(-5, 0, 5, 0, [[0, mixHex(c, '#ffffff', 0.5)], [1, c]]), true, o);
  for (const y of [-30, -20]) P.detail(poly([[-6, y + 4], [6, y - 2], [6, y + 2], [-6, y + 8]]), rgba('#ffffff', 0.8), { clip: b });
  P.add(curve([[-7, -35], [-3, -41], [0, -46], [3, -41], [7, -35], [0, -34]]), mixHex(c, '#ffffff', 0.25), true, o);
});
// the fox with two tails, sat looking into the pool
export const foxPiece = () => piece('fp:fox', [-18, -32, 14, 3], (P) => {
  const o = { lc: '#9a7fae', lw: 1.4 };
  const W = lin(0, -30, 0, 2, [[0, '#ffffff'], [0.6, '#fff8f4'], [1, '#ead9ec']]);
  P.add(curve([[8, 1], [10, -8], [5, -16], [-3, -17], [-7, -9], [-8, 1], [0, 2]]), W, true, o);
  P.add(curve([[-9, 1], [-8, -6], [-4, -8], [-2, -2], [-2, 1.6]]), '#ffffff', true, { ...o, lw: 1.1 });
  // (its ears: rounded, pink inside)
  for (const [x, t] of [[-11, -1], [-1, 1]]) {
    P.add(curve([[x - 3.6, -22], [x - 2 + t, -29], [x + t * 1.4, -31], [x + 2.4 + t * 0.5, -28], [x + 4, -22]]), W, true, o);
    P.detail(curve([[x - 1.4, -23], [x - 0.6 + t, -27.4], [x + 1 + t * 0.5, -27], [x + 2, -23]]), '#ffc4cf');
  }
  P.add(curve([[-17, -15], [-15, -22], [-7, -25.4], [1, -23], [4, -16], [0, -10], [-8, -8.4], [-14, -10.4]]), W, true, o);
  P.detail(ell(-15.6, -13.6, 1.5, 1.2), '#5a4470');
  P.stroke([[-11.4, -15.4], [-9.6, -13.9], [-7.4, -15]], '#5a4470', 1.3);
  P.detail(ell(-6.4, -11.8, 2.4, 1.4), rgba('#ff9fb0', 0.75));
  P.add(ell(-3.4, -8.4, 4.6, 2.2), '#ff9d8c', true, { lc: '#a8566a', lw: 1 });
}, { out: '#9a7fae', lw: 1.4 });
export const foxTailPiece = () => piece('fp:fox:tail', [-10, -30, 14, 4], (P) => {
  const t = curve([[-3, 2], [-5, -8], [-2, -20], [5, -27], [11, -24], [11, -14], [7, -4], [3, 2]]);
  P.add(t, lin(0, -28, 0, 2, [[0, '#ffdcb4'], [0.35, '#ffffff'], [1, '#eddcf0']]), true, { lc: '#9a7fae', lw: 1.4 });
  P.band(t, [[-1, -3], [1, -14], [6, -22]], (u) => 2.6 * Math.sin(Math.PI * clamp(u, 0.05, 0.95)), rgba('#d8bfe0', 0.6));
});

// ---------- signs, lamps ----------
const SAYS = {
  summer: { w: 60, h: 46, rows: [['SUMMER', 'fpSummer', -33], ['paused', 'fpSmall', -20.4]], bars: true },
  swan: { w: 60, h: 40, rows: [['10:02', 'fpTime', -33], ['A NICE', 'fpBoard', -22.4], ['SIT DOWN', 'fpBoard', -13.6]] },
  splash: { w: 60, h: 40, rows: [['10:06', 'fpTime', -33], ['CANNONBALL', 'fpBoard', -22], ['nobody owned up', 'fpSmall', -13]] },
  hatch: { w: 60, h: 42, rows: [['SUNROOF', 'fpBoard', -35], ['KEEP SHUT', 'fpBoard', -25], ['(it gets out)', 'fpSmall', -14.6]] },
  match: { w: 60, h: 40, rows: [['3:15', 'fpTime', -33], ['MATCH POINT', 'fpBoard', -22], ['since last August', 'fpSmall', -13]] },
  fire: { w: 60, h: 40, rows: [['8:10', 'fpTime', -33], ['CAMPFIRE', 'fpBoard', -22], ['(quite safe)', 'fpSmall', -13]] },
  sunset: { w: 60, h: 40, rows: [['7:42', 'fpTime', -33], ['THE SUNSET', 'fpBoard', -22], ['do not finish', 'fpSmall', -13]] },
  bang: { w: 60, h: 40, rows: [['9:00', 'fpTime', -33], ['FIREWORKS', 'fpBoard', -22], ['stand back. stay.', 'fpSmall', -13]] },
  star: { w: 60, h: 40, rows: [['THE TAIL STAR', 'fpBoard', -30], ['(look down)', 'fpSmall', -19.6]], down: true },
};
export const SIGN_SAYS = Object.keys(SAYS);
export const signPiece = (say, y) => piece(words(`fp:sign:${say}:${Math.round(y)}`), [-34, -56, 34, 4], (P) => {
  const S = SAYS[say];
  const T = tone(y);
  const r = rng(say.length * 13 + say.charCodeAt(0));
  const w = S.w / 2;
  const t = -S.h - 4;
  // a slab cut from the ice, a little uneven, stood in the snow
  const b = soft([[-w, t + 4 + r() * 3], [-w * 0.3, t + r() * 2], [w * 0.4, t + 1 + r() * 2], [w, t + 4 + r() * 3], [w - 1.4, 2], [-w + 1.4, 2]], 7);
  P.add(b, lin(0, t, 0, 0, [[0, '#ffffff'], [0.5, mixHex(T.hi, '#ffffff', 0.55)], [1, mixHex(T.hi, T.base, 0.5)]]), true, { lc: T.ink, lw: 1.6 });
  P.stroke([[-w + 4, t + 10], [-w + 5, -8]], rgba('#ffffff', 0.95), 1.8, { clip: b });
  P.stroke([[w - 3.6, t + 10], [w - 4.4, -6]], rgba(T.deep, 0.5), 1.6, { clip: b });
  for (const [text, style, ty] of S.rows) letterWords(P, 0, ty, text, style, S.w - 10);
  if (S.bars) for (const x of [-4.4, 4.4]) P.detail(box(x - 2.2, -14.6, x + 2.2, -5, 1.4), '#f2705f');
  if (S.down) {
    P.stroke([[0, -14.6], [0, -6.4]], '#6a5cc0', 2);
    P.stroke([[-4, -9.6], [0, -5.6], [4, -9.6]], '#6a5cc0', 2);
  }
  // frost on its shoulders, snow round its foot
  P.detail(curve([[-w - 1, t + 7], [-w * 0.6, t + 0.6], [0, t - 0.8], [w * 0.6, t + 1], [w + 1, t + 7], [w * 0.5, t + 5], [0, t + 3.6], [-w * 0.5, t + 5.4]]), '#ffffff');
  P.detail(curve([[-w - 2, 2], [-w * 0.6, -3], [0, -1.4], [w * 0.6, -3.4], [w + 2, 2]]), '#ffffff');
});
export const LOLLY = { h: 46, mid: -32 };
export const lollyPiece = (c, y) => piece(`fp:lolly:${c}:${Math.round(y)}`, [-12, -48, 12, 4], (P) => {
  const ink = mixHex(c, '#6a3a72', 0.55);
  P.add(box(-1.9, -20, 1.9, 2, 1.6), WOOD[0], true, { lc: WOODLINE, lw: 1.1 });
  const b = box(-8.4, -45, 8.4, -17, 8);
  P.add(b, lin(0, -45, 0, -17, [[0, mixHex(c, '#ffffff', 0.62)], [0.6, mixHex(c, '#ffffff', 0.18)], [1, c]]), true, { lc: ink, lw: 1.4 });
  for (const x of [-3.2, 3.2]) P.detail(box(x - 1.2, -39, x + 1.2, -23, 1.2), rgba('#ffffff', 0.55), { clip: b });
  P.detail(ell(0, 0, 9, 2.4), '#ffffff');
});

// ---------- what you climb ----------
// A climb's art between its top and its foot, on x = 0 from 0 down to `h`.
export const climbPiece = (kind, h, k = 0) => piece(`fp:climb:${kind}:${h}:${k}`, [-18, -10, 18, h + 4], (P) => {
  if (kind === 'hose') {
    const pts = [];
    for (let y = -6; y <= h; y += 8) pts.push([Math.sin(y / 26) * 3, y]);
    P.stroke(pts, '#3e7f68', 8.4);
    P.stroke(pts, '#7fd0a0', 5.8);
    P.stroke(pts.map(([x, y]) => [x - 1.4, y]), '#c4f2cf', 1.7);
    // the loops it's knotted in, one to a hand
    for (let y = 18; y < h - 14; y += 26) {
      const x = Math.sin(y / 26) * 3;
      P.add(ell(x, y, 8, 4.6), '#7fd0a0', true, { lc: '#3e7f68', lw: 1.3 });
      P.detail(ell(x, y, 3.8, 1.5), '#3e7f68');
      P.detail(ell(x - 3, y - 2.4, 2.6, 0.9), '#dcf8e0');
    }
    P.add(curve([[-16, h + 2], [-13, h - 7], [0, h - 10], [13, h - 7], [16, h + 2], [0, h + 4]]), '#7fd0a0', true, { lc: '#3e7f68', lw: 1.4 });
    P.stroke([[-10, h - 3.6], [0, h - 5.4], [10, h - 3.6]], '#3e7f68', 1.3);
  } else if (kind === 'kite') {
    P.stroke([[0, -8], [0, h - 20], [-4, h]], '#9a6a94', 3);
    P.stroke([[0, -8], [0, h - 20], [-4, h]], '#fff8ee', 1.6);
    const C = ['#ff9fae', '#ffd87c', '#9fdcf0', '#c4a8f4'];
    let i = 0;
    for (let y = 16; y < h - 16; y += 24, i++) {
      const c = C[i % 4];
      const o = { lc: mixHex(c, '#6a3a72', 0.55), lw: 1.1 };
      P.add(curve([[0, y], [-10, y - 6], [-13, y], [-10, y + 6]]), c, true, o);
      P.add(curve([[0, y], [10, y - 6], [13, y], [10, y + 6]]), mixHex(c, '#ffffff', 0.25), true, o);
      P.add(ell(0, y, 3, 3), '#ffffff', true, o);
    }
  } else if (kind === 'lights') {
    const pts = [];
    for (let y = -6; y <= h - 4; y += 8) pts.push([Math.sin(y / 20 + k) * 4, y]);
    P.stroke(pts, '#54407e', 3.6);
    P.stroke(pts, '#8a74bc', 1.8);
    for (let y = 10; y < h - 8; y += 20) {
      const x = Math.sin(y / 20 + k) * 4;
      const s = (y / 20) % 2 < 1 ? 1 : -1;
      P.add(box(x + s * 2 - 2, y - 2, x + s * 6 + 2, y + 2.6, 1.6), '#6f5aa4', true, { lc: '#54407e', lw: 1 });
      P.add(ell(x + s * 10, y + 2, 4.6, 5.2), '#ffe6a4', true, { lc: '#b5793e', lw: 1.1 });
      P.detail(ell(x + s * 8.8, y, 1.4, 1.7), '#ffffff');
    }
  } else {
    // a rocket's trail: one soft rope of smoke, widening on the way down, its gold still running up the middle of it
    const r = rng(60 + k);
    const mid = [];
    for (let y = -6; y <= h - 8; y += 12) mid.push([Math.sin(y / 38 + k) * 3, y]);
    mid.push([0, h + 2]);
    const w = (y, s) => 6 + (y / h) * 4.4 + 1.5 * Math.sin(y / 11 + s * 2 + k);
    const b = curve([...mid.map(([x, y]) => [x - w(y, 0), y]), ...mid.slice().reverse().map(([x, y]) => [x + w(y, 1.3), y])]);
    P.add(b, lin(0, 0, 0, h, [[0, '#fff3dc'], [0.4, '#f6ebff'], [1, '#cfc4f6']]), true, { lc: '#7a6cc0', lw: 1.3 });
    P.band(b, mid.map(([x, y]) => [x + w(y, 1.3) * 0.62, y]), () => 4.6, rgba('#a596e6', 0.42), { n: 1, blur: 1.4 });
    P.band(b, mid, () => 4.2, '#ffe9b4', { n: 1, blur: 1.6 });
    P.band(b, mid, () => 1.8, '#fffdf2', { n: 1, blur: 0.5 });
    // where it left the ground: the smoke rolled out on the snow
    const foot = join(...[[-11, 4.6], [-4.6, 6.6], [4, 7], [11, 4.8]].map(([x, s]) => ell(x, h - s * 0.5 + 1, s, s * 0.8)));
    P.add(foot, lin(0, h - 8, 0, h + 3, [[0, '#f3ecff'], [1, '#d4caf6']]), true, { lc: '#7a6cc0', lw: 1.3 });
    // sparks still in it, beside the gold
    for (let y = 14, i = 0; y < h - 10; y += 19, i++) P.detail(ell(Math.sin(y / 38 + k) * 3 + (i % 2 ? 4.6 : -4.4), y + r() * 6, 1.3, 1.7), ['#ffcf6e', '#ff9db4', '#8fdcf4'][i % 3]);
  }
}, { out: '#6f62b8', lw: 1.4 });

// ---------- the washing line ----------
export const postPiece = (h, top) => piece(`fp:post:${h}:${top ? 1 : 0}`, [-14, -h - 12, 14, 4], (P) => {
  const o = { lc: WOODLINE, lw: 1.4 };
  P.add(poly([[-3.4, 2], [3.4, 2], [2.6, -h - 6], [-2.6, -h - 6]]), lin(-4, 0, 4, 0, [[0, WOOD[0]], [1, WOOD[1]]]), true, o);
  P.add(box(-10, -h - 4, 10, -h + 1, 2), WOOD[0], true, o);
  P.detail(curve([[-11, -h - 3], [0, -h - 9], [11, -h - 3], [0, -h - 2]]), '#ffffff');
  P.detail(ell(0, 0, 9, 2.4), '#ffffff');
  if (top) P.add(ell(0, -h - 0.6, 3, 3), '#ffd86a', true, { lc: '#a8793a', lw: 1.1 });
});
export const WASH = ['towel', 'sock', 'shorts', 'sun', 'sock2', 'towel2'];
export const washPiece = (kind) => piece(`fp:wash:${kind}`, [-19, -5, 19, 42], (P) => {
  const peg = (x) => P.add(box(x - 1.4, -4, x + 1.4, 4, 1), WOOD[0], true, { lc: WOODLINE, lw: 0.9 });
  const ice = (p) => P.detail(p, lin(0, 0, 0, 40, [[0, rgba('#ffffff', 0)], [1, rgba('#dff2ff', 0.45)]]));
  if (kind === 'towel' || kind === 'towel2' || kind === 'sun') {
    const c = kind === 'towel' ? ['#fff6ea', '#ff9d8c', '#a8566a'] : kind === 'towel2' ? ['#eafaf4', '#7fd0c4', '#3f8f8c'] : ['#ffe9a0', '#ffb44e', '#b5793e'];
    const p = soft([[-15, 0], [15, 0], [16.4, 36], [4, 34.4], [-6, 36.6], [-15.4, 35]], 2.6);
    P.add(p, c[0], true, { lc: c[2], lw: 1.4 });
    if (kind === 'sun') {
      P.detail(ell(0, 18, 8, 8), c[1], { clip: p });
      for (let i = 0; i < 8; i++) P.detail(ell(Math.cos(i * 0.785) * 12, 18 + Math.sin(i * 0.785) * 12, 2, 2), c[1], { clip: p });
    } else for (const y of [7, 17, 27]) P.detail(poly([[-18, y - 2.6], [18, y - 2], [18, y + 2.4], [-18, y + 2]]), c[1], { clip: p });
    ice(p);
    peg(-11);
    peg(11);
  } else if (kind === 'shorts') {
    const p = soft([[-11, 0], [11, 0], [14, 23], [3, 24.6], [0, 13], [-3, 24.6], [-14, 23]], 3);
    P.add(p, '#8fc4f2', true, { lc: '#4a6ea8', lw: 1.4 });
    for (const [x, y] of [[-7, 8], [5, 6], [8, 17], [-8, 18]]) P.detail(ell(x, y, 2.4, 2.4), '#fff6c0', { clip: p });
    ice(p);
    peg(-8);
    peg(8);
  } else {
    const c = kind === 'sock' ? ['#ffd0dc', '#e8708e'] : ['#dccbfa', '#8a6cd0'];
    const p = curve([[-5, 0], [5, 0], [5, 14], [7, 19], [14, 22], [13, 28], [3, 28], [-5, 23], [-5.6, 12]]);
    P.add(p, c[0], true, { lc: c[1], lw: 1.3 });
    for (const y of [4, 10]) P.detail(box(-8, y - 1.4, 8, y + 1.4, 1), c[1], { clip: p });
    ice(p);
    peg(0);
  }
});
// the trolley: a clothes peg big enough to hang from
export const trolleyPiece = () => piece('fp:trolley', [-8, -9, 8, 19], (P) => {
  const o = { lc: WOODLINE, lw: 1.3 };
  P.add(box(-5, -7, -0.4, 16, 2), WOOD[0], true, o);
  P.add(box(0.4, -7, 5, 16, 2), WOOD[1], true, o);
  P.add(ell(0, 3, 4.4, 2.6), '#e6ecfa', true, { lc: '#7f8cba', lw: 1.1 });
});

// ---------- the hatch ----------
export const HATCH = { w: 27, h: 9 };
export const hatchFrame = () => piece('fp:hatch', [-32, -12, 32, 12], (P) => {
  const o = { lc: '#a86a52', lw: 1.5 };
  P.detail(box(-23, -3, 23, 8, 3), lin(0, -3, 0, 8, [[0, '#fffbe0'], [1, '#ffd07c']]));
  P.add(poly([[-28, 2], [-25, -7], [-21, -7], [-21, 2]]), '#fff3dc', true, o);
  P.add(poly([[28, 2], [25, -7], [21, -7], [21, 2]]), '#fff3dc', true, o);
});
// its lid, hinged at (0, 0), lying out to the east
export const hatchLid = () => piece('fp:hatch:lid', [-4, -9, 50, 4], (P) => {
  const o = { lc: '#a86a52', lw: 1.5 };
  P.add(box(-1, -7, 47, 0, 3), lin(0, -7, 0, 0, [[0, '#ffc08a'], [1, '#f08a68']]), true, o);
  P.detail(box(5, -5.4, 21, -2, 1.4), '#fff2c4');
  P.detail(box(25, -5.4, 41, -2, 1.4), '#fff2c4');
  P.add(ell(0, -3, 2.8, 2.8), '#ffd86a', true, { lc: '#a8793a', lw: 1.1 });
});
// the broom that hooks it shut
export const broomPiece = () => piece('fp:broom', [-12, -44, 12, 40], (P) => {
  P.add(box(-1.7, -20, 1.7, 40, 1.4), WOOD[0], true, { lc: WOODLINE, lw: 1.2 });
  const b = curve([[-4, -18], [4, -18], [9, -38], [0, -42], [-9, -38]]);
  P.add(b, lin(0, -42, 0, -18, [[0, '#ffe3a0'], [1, '#f0b45e']]), true, { lc: '#a8743a', lw: 1.3 });
  for (const x of [-4, 0, 4]) P.stroke([[x * 0.5, -20], [x * 1.5, -37]], rgba('#b57a3a', 0.55), 1);
  P.stroke([[-5, -22], [5, -22]], '#f2708a', 2.6);
});

// ---------- the ways out ----------
// Serpent Springs: a beach windbreak with a doorway in it, the warm road going down between its poles.
export const springsDoor = () => piece(words('fp:door:springs'), [-62, -120, 126, 5], (P) => {
  const o = { lc: '#8c6a72', lw: 1.6 };
  const inside = curve([[-30, 3], [-30, -62], [-18, -78], [4, -82], [26, -76], [36, -60], [36, 3]]);
  P.add(curve([[-48, 3], [-46, -66], [-30, -92], [4, -100], [38, -90], [52, -64], [54, 3]]), lin(0, -100, 0, 3, [[0, '#ffffff'], [0.5, '#dff3f2'], [1, '#a9dcdc']]), true, { lc: '#3d7f96', lw: 1.7 });
  P.add(inside, lin(0, -80, 0, 3, [[0, '#ffe6cc'], [0.5, '#f9c7b0'], [1, '#d59aa0']]), true, { lc: '#3d7f96', lw: 1.4 });
  // down it: steps of warm stone, a lantern, the springs' far glow
  P.glow(inside, 2, -40, 44, '#fff8e0', 0.95);
  for (const [y, w] of [[-4, 31], [-13, 25], [-21, 20], [-28, 15]]) P.detail(curve([[2 - w, y + 5], [2 - w, y - 1], [2, y - 3], [2 + w, y - 1], [2 + w, y + 5]]), mixHex('#e8b8a8', '#fff0dc', (-y) / 34), { clip: inside });
  // the windbreak's canvas either side, striped, frost along its top
  for (const [x0, x1, h0, h1] of [[-58, -34, 48, 56], [42, 62, 54, 48]]) {
    const c = poly([[x0, 2], [x0, -h0], [x1, -h1], [x1, 2]]);
    P.add(c, '#fff8ee', true, o);
    for (let k = 0; k < 3; k++) P.detail(box(x0 + 2 + k * 8, -70, x0 + 6 + k * 8, 4, 1), k % 2 ? '#8fd0da' : '#ff9d8c', { clip: c });
    P.detail(curve([[x0 - 1, -h0 + 3], [x0, -h0 - 3], [x1, -h1 - 3], [x1 + 1, -h1 + 3], [(x0 + x1) / 2, -(h0 + h1) / 2 + 5]]), '#ffffff');
  }
  for (const x of [-60, 64]) P.add(box(x - 2, -60, x + 2, 2, 1.6), WOOD[0], true, { lc: WOODLINE, lw: 1.2 });
  // its board, hung over the way out on the side you come from
  for (const x of [38, 108]) P.stroke([[x, -114], [x, -104]], '#8c6a72', 1.6);
  P.add(poly([[4, -117], [118, -117], [118, -113], [4, -113]]), WOOD[0], true, { lc: WOODLINE, lw: 1.2 });
  P.add(soft([[28, -107], [119, -107], [124, -97], [119, -87], [28, -87]], 5), lin(0, -107, 0, -87, [[0, '#ffffff'], [1, '#d9f2f0']]), true, { lc: '#3d7f96', lw: 1.5 });
  letterWords(P, 73, -96.6, 'Serpent Springs', 'fpRoad', 84);
  P.detail(curve([[28, -105], [60, -109], [100, -108.6], [120, -105], [100, -104], [60, -104.6]]), '#ffffff');
}, { out: '#8c6a72', lw: 1.6 });
// The Sky Garden: a ring of cloud with the garden's light in it, paper streamers at its foot.
export const skyDoor = () => piece(words('fp:door:sky'), [-62, -118, 62, 6], (P) => {
  const r = rng(12);
  const at = [];
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * (-0.08 + (1.16 * i) / 14);
    const s = 11 + r() * 5;
    at.push([-Math.cos(a) * 37, -38 - Math.sin(a) * 38, s]);
  }
  const inner = curve([[-30, 3], [-31, -36], [-20, -62], [0, -70], [20, -62], [31, -36], [30, 3]]);
  P.add(join(...at.map(([x, y, s]) => ell(x, y, s, s * 0.94)), ell(-36, -6, 14, 10), ell(36, -6, 14, 10)), lin(0, -92, 0, 4, [[0, '#ffffff'], [0.5, '#f4f0ff'], [1, '#c7bff0']]), true, { lc: '#7a76c0', lw: 1.6 });
  P.detail(inner, lin(0, -70, 0, 3, [[0, '#a8dcff'], [0.5, '#dff4ff'], [1, '#fff8e6']]));
  P.glow(inner, 0, -34, 34, '#ffffff', 0.9);
  // the garden up there, a little way off: an island with a tree on it
  P.detail(curve([[-13, -36], [0, -39], [13, -36], [8, -28], [0, -23], [-8, -28]]), '#b7a3dc', { clip: inner });
  P.detail(curve([[-14, -36], [-4, -41], [8, -40], [14, -36], [0, -33.6]]), '#8fd6a0', { clip: inner });
  P.detail(ell(3, -46, 7, 6.4), '#a6e4b0', { clip: inner });
  P.detail(ell(0.6, -48, 2.6, 2), rgba('#ffffff', 0.6), { clip: inner });
  for (const [x, y, s] of at) P.stroke([0, 1, 2, 3, 4].map((k) => [x + Math.cos(0.7 + k * 0.4) * s * 0.7, y + Math.sin(0.7 + k * 0.4) * s * 0.64]), rgba('#a9a1e4', 0.55), 1.4);
  // its board
  P.add(box(-46, -112, 46, -92, 7), lin(0, -112, 0, -92, [[0, '#ffffff'], [1, '#e4e0ff']]), true, { lc: '#7a76c0', lw: 1.5 });
  letterWords(P, 0, -101.6, 'Sky Garden', 'fpSky', 80);
}, { out: '#7a76c0', lw: 1.6 });

// ---------- the fireworks ----------
// One burst, stopped at its fullest: petals of sparks, each a soft streak bending over under its own weight to a round
// drop of light. (k: its colours; n petals, r their reach)
export const BURSTS = [['#ffe9a8', '#ffb35e', '#ff8a6a'], ['#ffe0ec', '#ff9fc4', '#e070b8'], ['#e2fff4', '#8fe8cc', '#4fc0c8'], ['#efe6ff', '#bda0ff', '#8a78ee'], ['#e4f6ff', '#94d4ff', '#6a9cf4']];
export const burstPiece = (k, R, n) => piece(`fp:burst:far:${k}:${R}:${n}`, [-R * 1.2, -R * 1.16, R * 1.2, R * 1.36], (P) => {
  const [hi, mid, low] = BURSTS[k];
  P.detail(ell(0, 0, R * 1.1, R * 1.1), rad(0, 0, R * 1.1, [[0, rgba(mid, 0.42)], [0.5, rgba(low, 0.16)], [1, rgba(low, 0)]]));
  const ring = (m, r0, r1, w, a0, c) => {
    for (let i = 0; i < m; i++) {
      const a = a0 + (i / m) * Math.PI * 2;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const pts = [];
      for (let q = 0; q <= 8; q++) {
        const u = q / 8;
        const l = r0 + (r1 - r0) * u;
        pts.push([dx * l, dy * l + R * 0.2 * u * u]);
      }
      P.band(null, pts, (u) => w * (0.25 + 0.75 * u), lin(dx * r0, dy * r0, dx * r1, dy * r1, [[0, rgba(hi, 0.15)], [0.5, rgba(c, 0.8)], [1, hi]]), { n: 3 });
      const [x, y] = pts.at(-1);
      P.detail(ell(x, y, w * 1.9, w * 1.9), rgba(c, 0.5));
      P.detail(ell(x, y, w * 1.12, w * 1.12), hi);
    }
  };
  ring(n, R * 0.26, R, 2.6, 0.1, mid);
  ring(Math.round(n * 0.7), R * 0.2, R * 0.66, 2.1, 0.32, low);
  ring(Math.round(n * 0.45), R * 0.08, R * 0.34, 1.7, 0.2, hi);
  P.detail(ell(0, 0, R * 0.1, R * 0.1), '#ffffff', { blur: 1 });
});

export const thingPieces = (L) => [
  ...FOLK_IDS.flatMap((id) => [bodyPiece(id), headPiece(id)]), castlePiece(), chairTowerPiece(), swanPiece(), ducklingPiece(), crownPiece(), swimRingPiece(), hatPiece(), ...['lolly', 'ball', 'flipflops'].map(heldSmall),
  glassPiece(), jugPiece(), pourPiece(L), cartPiece(), wheelPiece(), conesPiece(), ...[0, 1, 2].map(notePiece), kitePiece(), netPiece(), shuttlePiece(), poolToyBack(), poolToyFront(), firePiece(), ...[0, 1, 2].map(flamePiece), stoolPiece(),
  slabBack(), slabSea(), slabGlaze(), benchPiece(), cratePiece(), ...[0, 1, 2, 3].map(rocketPiece), foxPiece(), foxTailPiece(), ...L.SIGNS.map((s) => signPiece(s.say, s.y)), ...L.LOLLIES.map((l) => lollyPiece(l.c, l.foot)),
  ...['hose', 'kite', 'lights', 'trail'].map((k) => climbPiece(k, 240)), postPiece(47, true), ...WASH.map(washPiece), trolleyPiece(), hatchFrame(), hatchLid(), broomPiece(), springsDoor(), skyDoor(), ...BURSTS.map((_, k) => burstPiece(k, 60, 16)),
];
