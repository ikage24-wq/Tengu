// The stone docks and the small things of the town: the nets, the Sea Biscuit (the one boat with nothing to hide), the
// lighthouse, the three ways out, the lamps and their moths, the lucky dip, what's in the loot net, the signal flags.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp } from '../bossart/kit.js';
import { INK, TAR, PAINTS, BRASS, RAW, ROPE, IRON, STONE, VIOLET, hash, rect, soft, smooth, seams, enamel, brushEdge, board, rope, sign, porthole } from './paint.js';

const SNUG = 30;
// ---------- the net rack ----------
export const netrack = () => piece('hb:netrack', [-62, -96, 62, SNUG], (P) => {
  for (const [x, c] of [[-46, 'sky'], [46, 'pink']]) {
    P.add(poly([[x - 3, SNUG], [x - 2.6, -80], [x + 2.6, -80], [x + 3, SNUG]]), lin(x - 3, 0, x + 3, 0, [[0, RAW[0]], [1, RAW[2]]]), true, { lw: 1.7, lc: RAW[4] });
    P.add(smooth([[x - 4, -58], [x - 7, -74], [x - 6, -88], [x, -92], [x + 6, -88], [x + 7, -74], [x + 4, -58]], 5), PAINTS[c][1], true, { lw: 1.7, lc: PAINTS[c][4] });
    P.stroke([[x - 2.6, -84], [x - 3, -68]], '#ffffff', 1.6);
  }
  rope(P, [[-50, -58], [0, -54], [50, -58]], 3.4);
}, { out: INK });
// the net on it, hung from its top line; swings a little when somebody brushes by
export const hungnet = () => piece('hb:hungnet', [-46, -4, 46, 48], (P) => {
  const s = poly(cr([[-42, 0], [0, 4], [42, 0], [40, 18], [34, 32], [12, 40], [-8, 37], [-30, 41], [-40, 22]], true, 5));
  P.detail(s, rgba('#8ad8cc', 0.12));
  for (let k = -9; k < 18; k++) {
    P.stroke(cr([[-46 + k * 8, 0], [-28 + k * 8, 22], [-14 + k * 8, 46]], false, 4), rgba('#2f8c90', 0.9), 1.2, { clip: s });
    P.stroke(cr([[46 - k * 8, 0], [28 - k * 8, 22], [14 - k * 8, 46]], false, 4), rgba('#2f8c90', 0.9), 1.2, { clip: s });
  }
  P.stroke(cr([[-42, 0], [-40, 22], [-30, 41], [-8, 37], [12, 40], [34, 32], [40, 18], [42, 0]], false, 5), '#1e5664', 2.4);
  for (const [x, y, c] of [[-29, 40, 'coral'], [-8, 37, 'cream'], [13, 40, 'coral'], [33, 32, 'cream']]) P.add(ell(x, y, 5, 4.4), rad(x - 1.5, y - 1.5, 6, [[0, '#ffffff'], [0.5, PAINTS[c][1]], [1, PAINTS[c][2]]]), true, { lw: 1.4, lc: PAINTS[c][4] });
}, { out: INK });

// ---------- the Sea Biscuit ----------
// A stubby paddle steamer the colour of a biscuit; (0, 0) her waterline amidships. She was always this honest.
export const BISCUIT = { funnel: [6, -104], wheel: [-12, -14, 25] };
const CRUST = ['#fff2d0', '#f8d090', '#e0a458', '#a8683c', '#5c3430'];
export const steamer = () => piece('hb:steamer', [-104, -116, 112, 22], (P) => {
  // the deckhouse and her bridge
  const cab = P.add(poly([[-52, -32], [-50, -62], [52, -62], [56, -32]]), lin(0, -62, 0, -32, [[0, '#ffffff'], [1, PAINTS.cream[2]]]), true, { lw: 2.2, lc: CRUST[4] });
  for (const y of [-54, -44]) P.stroke([[-54, y], [56, y]], rgba(PAINTS.cream[3], 0.4), 1.1, { clip: cab });
  for (const [x, l] of [[-34, 0], [34, 1]]) porthole(P, x, -47, 7.4, { lit: l });
  P.add(soft(-58, -67, 118, 7, 3), PAINTS.sky[1], true, { lw: 1.8, lc: PAINTS.sky[4] });
  const br = P.add(poly([[14, -66], [16, -88], [52, -88], [54, -66]]), lin(0, -88, 0, -66, [[0, '#ffffff'], [1, PAINTS.cream[2]]]), true, { lw: 2, lc: CRUST[4] });
  const gl = P.add(rect(21, -83, 27, 11), lin(0, -83, 0, -72, [[0, '#fff8c8'], [1, '#f8c070']]), true, { lw: 1.5, lc: CRUST[4], clip: br });
  P.stroke([[34, -84], [34, -72]], '#ffffff', 2, { clip: gl });
  P.add(poly(cr([[10, -88], [34, -95], [59, -88]], false, 5).concat([[59, -84], [10, -84]])), PAINTS.sky[1], true, { lw: 1.8, lc: PAINTS.sky[4] });
  // her funnel, a tea-dunked ginger snap
  const f = P.add(poly([[-5, -62], [-4, -102], [16, -102], [17, -62]]), lin(-5, 0, 17, 0, [[0, PAINTS.coral[0]], [0.4, PAINTS.coral[1]], [1, PAINTS.coral[2]]]), true, { lw: 2, lc: PAINTS.coral[4] });
  P.detail(rect(-8, -90, 30, 10), '#ffffff', { clip: f });
  P.add(soft(-8, -106, 28, 7, 3), TAR[1], true, { lw: 1.7, lc: TAR[4] });
  // the hull, its rail pinked like the edge of a biscuit
  const h = poly([[-92, -34], ...cr([[-92, -34], [-40, -28], [20, -28], [70, -34], [102, -46]], false, 6), ...cr([[102, -46], [92, -20], [72, 2], [58, 14]], false, 6), [-66, 14], ...cr([[-66, 14], [-86, -2], [-94, -20], [-92, -34]], false, 5)]);
  P.add(h, lin(0, -46, 0, 14, [[0, CRUST[0]], [0.4, CRUST[1]], [1, CRUST[2]]]), true, { lw: 2.6, lc: CRUST[4] });
  seams(P, h, [[[-94, -16], [0, -11], [96, -24]], [[-90, -2], [0, 2], [84, -8]]], CRUST, { joints: false });
  for (let k = 0; k < 26; k++) P.detail(ell(-78 + 160 * hash(k), -22 + 26 * hash(k + 5), 1.8, 1.4), rgba(CRUST[3], 0.5), { clip: h });
  P.detail(poly(ribbon(cr([[-84, -26], [-30, -20], [50, -22], [88, -34]], false, 6), () => 3, { n: 1 })), rgba('#ffffff', 0.6), { clip: h });
  const edge = cr([[-94, -34], [-40, -28.6], [20, -28.6], [70, -34.6], [104, -47]], false, 12);
  for (let i = 0; i < edge.length; i += 2) P.add(ell(edge[i][0], edge[i][1], 4.6, 4.6), i % 4 ? '#ffffff' : CRUST[0], true, { lw: 1.5, lc: CRUST[4] });
}, { out: INK });
// her paddle wheel's spokes, turning over while she waits; and the biscuit over them
export const paddles = () => piece('hb:paddles', [-28, -28, 28, 28], (P) => {
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU;
    const q = (r, t) => [Math.cos(a) * r - Math.sin(a) * t, Math.sin(a) * r + Math.cos(a) * t];
    P.add(poly([q(13, -2), q(25, -3), q(25, 3), q(13, 2)]), PAINTS.coral[1], true, { lw: 1.5, lc: PAINTS.coral[4] });
  }
}, { out: INK });
export const biscuit = () => piece('hb:biscuit', [-28, -28, 28, 28], (P) => {
  const p = [];
  for (let k = 0; k < 72; k++) {
    const a = (k / 72) * TAU;
    const r = 19 + 1.5 * Math.cos(a * 18);
    p.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  P.add(poly(p), rad(-5, -6, 26, [[0, CRUST[0]], [0.6, CRUST[1]], [1, CRUST[2]]]), true, { lw: 2, lc: CRUST[4] });
  P.stroke(ringOf(14.5), rgba(CRUST[3], 0.5), 1.3);
  for (const [x, y] of [[-6, -6], [6, -6], [-6, 6], [6, 6], [0, 0]]) P.detail(ell(x, y, 1.9, 1.9), CRUST[3]);
}, { out: INK });
const ringOf = (r) => Array.from({ length: 33 }, (_, k) => [Math.cos((k / 32) * TAU) * r, Math.sin((k / 32) * TAU) * r]);
export const berthsign = () => piece('hb:berthsign', [-72, -122, 72, SNUG], (P) => {
  for (const x of [-54, 54]) {
    P.add(poly([[x - 4, SNUG], [x - 3.4, -110], [x + 3.4, -110], [x + 4, SNUG]]), lin(x - 4, 0, x + 4, 0, [[0, TAR[0]], [1, TAR[2]]]), true, { lw: 1.8, lc: TAR[4] });
    P.add(soft(x - 6, -116, 12, 8, 3), '#ffffff', true, { lw: 1.6, lc: TAR[4] });
  }
  sign(P, 'THE SEA BISCUIT', 0, -101, 10.2, { C: [CRUST[0], CRUST[0], CRUST[1], CRUST[2], CRUST[4]], c: CRUST[4], seed: 30, pad: 5, drips: 0 });
}, { out: INK });

// ---------- the lighthouse ----------
export const LIGHT = { gallery: -216, lamp: -240 };
export const lighthouse = () => piece('hb:lighthouse', [-62, -288, 62, SNUG], (P) => {
  // a foot of the same stone as the dock
  P.add(poly([[-42, SNUG], [-40, -8], [-34, -16], [34, -16], [40, -8], [42, SNUG]]), lin(-40, 0, 40, 0, [[0, STONE[0]], [0.4, STONE[1]], [1, STONE[3]]]), true, { lw: 2.2, lc: STONE[4] });
  P.stroke([[-40, 0], [40, 0]], rgba(STONE[4], 0.5), 1.4);
  const t = P.add(poly([[-33, -14], [-23, -206], [23, -206], [33, -14]]), lin(-33, 0, 33, 0, [[0, '#ffffff'], [0.5, '#fff6e8'], [1, PAINTS.cream[2]]]), true, { lw: 2.7, lc: TAR[4] });
  // wide stripes: coral, cream, coral... and the top one still the black it always was
  for (const [y0, y1] of [[-14, -54], [-94, -134]]) {
    const b = poly([...brushEdge(-40, 40, y1, y0 + 90, { amp: 3, up: 1 }), ...brushEdge(-40, 40, y0, y0 + 30, { amp: 2.4 }).reverse()]);
    enamel(P, b, PAINTS.coral, [-34, y1, 34, y0], { clip: t, line: false, marks: 9, seed: -y0, shine: 0 });
  }
  const k = poly([...brushEdge(-40, 40, -172, 9, { amp: 5 }).reverse(), [-40, -230], [40, -230]]);
  P.detail(k, lin(-30, 0, 30, 0, [[0, TAR[0]], [0.5, TAR[1]], [1, TAR[3]]]), { clip: t });
  P.detail(poly([[14, -220], [60, -220], [60, 0], [22, 0]]), rgba(TAR[3], 0.2), { clip: t, blur: 2 });
  P.detail(poly(ribbon([[-24, -22], [-18, -166]], () => 4, { n: 2 })), rgba('#ffffff', 0.7), { clip: t, blur: 0.6 });
  porthole(P, -19, -112, 4.6, { lit: 1 });
  porthole(P, 18, -152, 4.4, {});
  for (const s of [-1, 1]) P.add(poly(ribbon(cr([[s * 24, -198], [s * 34, -204], [s * 42, -212]], false, 5), () => 5, { n: 1 })), TAR[1], true, { lw: 1.5, lc: TAR[4] });
  P.add(soft(-50, -217, 100, 10, 4), lin(0, -217, 0, -207, [[0, '#ffffff'], [1, STONE[1]]]), true, { lw: 2, lc: TAR[4] });
}, { out: INK });
// the lamp room, behind whoever is out on the gallery; its lamp turns live
export const lamproom = () => piece('hb:lamproom', [-54, -84, 54, 4], (P) => {
  for (let x = -44; x <= 44; x += 11) P.add(poly([[x - 1.6, 2], [x - 1.6, -20], [x + 1.6, -20], [x + 1.6, 2]]), '#ffffff', true, { lw: 1.4, lc: TAR[4] });
  P.add(soft(-48, -25, 96, 6, 3), PAINTS.coral[1], true, { lw: 1.7, lc: PAINTS.coral[4] });
  P.add(rect(-18, -42, 36, 44), lin(0, -42, 0, 0, [[0, '#fff6c0'], [1, '#ffd890']]), true, { lw: 2.1, lc: BRASS[4] });
  for (const x of [-18, -6, 6, 18]) P.stroke([[x, -42], [x, 0]], BRASS[3], 2);
  P.add(rect(-21, -8, 42, 10), PAINTS.cream[0], true, { lw: 1.7, lc: TAR[4] });
  P.add(poly(cr([[-25, -42], [-20, -56], [0, -66], [20, -56], [25, -42]], false, 6)), lin(-25, 0, 25, 0, [[0, PAINTS.coral[0]], [0.4, PAINTS.coral[1]], [1, PAINTS.coral[2]]]), true, { lw: 2.2, lc: PAINTS.coral[4] });
  P.add(soft(-28, -46, 56, 6, 3), '#ffffff', true, { lw: 1.7, lc: TAR[4] });
  P.add(ell(0, -70, 4.4, 4.4), BRASS[1], true, { lw: 1.5, lc: BRASS[4] });
}, { out: INK });
// a telescope on the gallery's end, pointed at somebody's house
export const spyglass = () => piece('hb:spyglass', [-16, -36, 22, 4], (P) => {
  for (const x of [-7, 7]) P.stroke([[0, -18], [x, 2]], TAR[4], 4);
  for (const x of [-7, 7]) P.stroke([[0, -18], [x, 2]], RAW[1], 2);
  P.add(poly([[-12, -15], [-11, -20], [4, -27], [6, -21]]), BRASS[2], true, { lw: 1.5, lc: BRASS[4] });
  P.add(poly([[3, -28], [16, -34], [19, -25], [6, -20]]), lin(0, -34, 0, -20, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.6, lc: BRASS[4] });
}, { out: INK });

// ---------- the ways out ----------
// Three ribs of a ship set up on the street, one inside the other; you walk out between them. (0, 0) the step.
export const GATE = { open: [-26, 26, -74] };
const within = () => {
  const p = new Path2D();
  p.moveTo(-27, SNUG);
  p.lineTo(-27, -50);
  p.bezierCurveTo(-27, -68, -14, -78, 0, -78);
  p.bezierCurveTo(14, -78, 27, -68, 27, -50);
  p.lineTo(27, SNUG);
  p.closePath();
  return p;
};
export const gateview = (id) => piece(`hb:gateview:${id}:peek`, [-30, -82, 30, SNUG], (P) => {
  const o = within();
  const c = { clip: o };
  if (id === 'west') {
    P.detail(o, lin(0, -78, 0, -20, [[0, '#8fd0f4'], [1, '#fdf2cc']]));
    P.detail(smooth([[-40, -34], [-20, -46], [4, -38], [40, -48], [40, 40], [-40, 40]], 6), '#a8d880', c);
    P.detail(smooth([[-40, -20], [-10, -30], [20, -22], [40, -30], [40, 40], [-40, 40]], 6), '#f6d060', c);
    for (let k = 0; k < 22; k++) P.stroke([[-28 + k * 2.7, -16 - 8 * hash(k)], [-29 + k * 2.7, 4]], k % 2 ? '#fff0a0' : '#d89c3c', 1.3, c);
    P.detail(poly([[8, -42], [8, -54], [14, -60], [20, -54], [20, -42]]), '#e05848', c);
  } else if (id === 'east') {
    P.detail(o, lin(0, -78, 0, -10, [[0, '#e8fce0'], [1, '#84c894']]));
    for (const [x, w, col] of [[-18, 9, '#5c9c7c'], [8, 12, '#4c8c70'], [24, 8, '#6cb08c']]) P.detail(rect(x - w / 2, -84, w, 120), col, c);
    for (const [x, y, r] of [[-20, -76, 16], [4, -80, 18], [24, -74, 14]]) P.detail(ell(x, y, r, r * 0.7), '#3c7c60', c);
    P.detail(smooth([[-40, -12], [-14, -18], [12, -12], [40, -18], [40, 40], [-40, 40]], 6), '#78bc70', c);
    for (let k = 0; k < 8; k++) P.detail(ell(-24 + k * 7, -13 - 2 * hash(k), 4, 2.4), '#a4dc84', c);
  } else {
    P.detail(o, lin(0, -78, 0, -30, [[0, '#a8ccf8'], [1, '#ffe4d0']]));
    P.detail(rect(-40, -36, 80, 90), lin(0, -36, 0, 6, [[0, '#7cdcd8'], [1, '#3494b8']]), c);
    for (let k = 0; k < 6; k++) P.stroke([[-24 + 44 * hash(k), -32 + k * 5], [-14 + 44 * hash(k), -32 + k * 5]], rgba('#ffffff', 0.8), 1.5, c);
    P.detail(poly([[-5, -34], [5, -34], [20, 10], [-20, 10]]), '#e4b88c', c);
    for (let k = 0; k < 5; k++) P.stroke([[-6 - k * 3, -28 + k * 8], [6 + k * 3, -28 + k * 8]], '#9c6c54', 1.4, c);
  }
  P.detail(o, rad(0, -34, 50, [[0, rgba('#ffffff', 0.5)], [1, rgba('#ffffff', 0)]]));
}, { out: INK });
export const ribgate = (c, word, id) => piece(`hb:ribgate:${id}:${word}`, [-78, -122, 78, SNUG], (P) => {
  const C = PAINTS[c];
  const band = (w0, w1, h0, h1) => {
    const p = new Path2D();
    for (const [w, h, back] of [[w1, h1, 0], [w0, h0, 1]]) {
      const s = back ? -1 : 1;
      if (back) p.lineTo(w, SNUG);
      else p.moveTo(-w, SNUG);
      p.lineTo(-w * s, -h * 0.55);
      p.bezierCurveTo(-w * s, -h * 0.86, -w * 0.5 * s, -h, 0, -h);
      p.bezierCurveTo(w * 0.5 * s, -h, w * s, -h * 0.86, w * s, -h * 0.55);
      if (!back) p.lineTo(w, SNUG);
      else p.lineTo(-w, SNUG);
    }
    p.closePath();
    return p;
  };
  const coats = [[41, 48, 92, 100, TAR], [34, 41.6, 85, 93, C], [27, 34.6, 78, 86, PAINTS.cream]];
  for (const [a, b, h0, h1, K] of coats) {
    const r = band(a, b, h0, h1);
    P.add(r, lin(-b, 0, b, 0, [[0, K[0]], [0.3, K[1]], [1, K[2]]]), true, { lw: 2, lc: TAR[4] });
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) P.detail(ell((s * (a + b)) / 2, -4 - k * 13, 1.2, 1.2), K[4]);
    P.stroke([[-b + 2, 0], [-b + 2, -h0 * 0.5]], rgba('#ffffff', 0.6), 1.6, { clip: r });
  }
  if (id === 'east') {
    // the woods have started on it already
    for (const s of [-1, 1]) for (let k = 0; k < 13; k++) {
      const u = hash(k * 3 + s);
      P.add(ell(s * (46 - 9 * hash(k)), -2 - 70 * u * u, 6 - 2 * u, 4.4 - 1.4 * u), mixHex('#5cac68', '#a4dc84', hash(k + 9)), true, { lw: 1.2, lc: '#1e5048' });
    }
  }
  sign(P, word, 0, -98, 12.4, { C: PAINTS.cream, c: C[4], seed: word.length + 2, pad: 6 });
}, { out: INK });
export const pierarch = (c, word) => piece(`hb:pierarch:${word}`, [-74, -126, 74, SNUG], (P) => {
  const C = PAINTS[c];
  // half a ship's wheel set over two mooring posts
  for (let k = 1; k < 8; k++) {
    const a = Math.PI * (1 + k / 8);
    const q = (r, t) => [Math.cos(a) * r - Math.sin(a) * t, -46 + Math.sin(a) * r + Math.cos(a) * t];
    P.add(poly([q(40, -2.4), q(54, -3.4), q(58, 0), q(54, 3.4), q(40, 2.4)]), BRASS[1], true, { lw: 1.6, lc: BRASS[4] });
  }
  const w = new Path2D();
  w.arc(0, -46, 45, Math.PI, 0);
  w.lineTo(33, -46);
  w.arc(0, -46, 33, 0, Math.PI, true);
  w.closePath();
  enamel(P, w, C, [-45, -92, 45, -46], { seed: 44, marks: 12, lw: 2.2, shine: 0 });
  const iw = new Path2D();
  iw.arc(0, -46, 33, Math.PI, 0);
  iw.lineTo(28, -46);
  iw.arc(0, -46, 28, 0, Math.PI, true);
  iw.closePath();
  P.add(iw, '#ffffff', true, { lw: 1.6, lc: TAR[4] });
  for (const s of [-1, 1]) {
    P.add(poly([[s * 29, SNUG], [s * 29, -48], [s * 45, -48], [s * 46, SNUG]]), lin(s * 37 - 8, 0, s * 37 + 8, 0, [[0, TAR[0]], [0.4, TAR[1]], [1, TAR[3]]]), true, { lw: 2.1, lc: TAR[4] });
    for (const y of [-40, -36, -32]) P.stroke([[s * 28.4, y], [s * 45.6, y + 1]], ROPE[1], 3);
    P.add(soft(s * 37 - 11, -53, 22, 8, 3), '#ffffff', true, { lw: 1.8, lc: TAR[4] });
  }
  sign(P, word, 0, -100, 12, { C: PAINTS.cream, c: C[4], seed: 19, pad: 6 });
}, { out: INK });

// ---------- lamps ----------
export const HEAD = -92;
export const lamppost = () => piece('hb:lamppost', [-20, -120, 20, SNUG], (P) => {
  const p = P.add(poly([[-5, SNUG], [-5, -4], [-2.8, -10], [-2.4, -78], [2.4, -78], [2.8, -10], [5, -4], [5, SNUG]]), lin(-4, 0, 4, 0, [[0, TAR[0]], [0.5, TAR[1]], [1, TAR[3]]]), true, { lw: 1.8, lc: TAR[4] });
  enamel(P, poly([...brushEdge(-9, 9, -48, 3, { amp: 3, step: 3, up: 1 }), [9, SNUG], [-9, SNUG]]), PAINTS.mint, [-5, -48, 5, 0], { clip: p, line: false, marks: 3, shine: 0 });
  P.add(soft(-5, -56, 10, 4.4, 2), BRASS[1], true, { lw: 1.3, lc: BRASS[4] });
  P.add(poly([[-8, -80], [8, -80], [11, -100], [-11, -100]]), lin(0, -100, 0, -80, [[0, '#fffbe0'], [1, '#ffdc90']]), true, { lw: 1.8, lc: TAR[4] });
  P.stroke([[0, -80], [0, -100]], TAR[2], 1.4);
  // a moth cut out of the tin
  for (const s of [-1, 1]) P.detail(smooth([[0, -89], [s * 5, -95], [s * 6.4, -90], [s * 3, -85]], 5), rgba(VIOLET[2], 0.75));
  P.add(poly([[-14, -100], [0, -113], [14, -100]]), PAINTS.lilac[1], true, { lw: 1.8, lc: PAINTS.lilac[4] });
  P.add(soft(-10, -82, 20, 5, 2), BRASS[1], true, { lw: 1.4, lc: BRASS[4] });
  P.add(ell(0, -114, 2.6, 2.6), BRASS[0], true, { lw: 1.2, lc: BRASS[4] });
}, { out: INK });
// one wing of a moth; the other is its mirror
export const mothhalf = (n) => piece(`hb:mothhalf:${n}`, [-2, -9, 12, 9], (P) => {
  const C = [['#ffffff', '#e8d4ff', '#7c54b0'], ['#fff4d8', '#ffd8a0', '#a8683c'], ['#e4f8ff', '#a8dcf8', '#3c74a8']][n % 3];
  P.add(smooth([[0, -1], [6, -8], [11, -5], [8, 0], [2, 1]], 5), lin(0, -8, 10, 0, [[0, C[0]], [1, C[1]]]), true, { lw: 1.1, lc: C[2] });
  P.add(smooth([[1, 1], [7, 1], [7, 6], [3, 7]], 5), C[1], true, { lw: 1.1, lc: C[2] });
  P.detail(ell(6.6, -4, 1.4, 1.4), C[2]);
}, { out: INK });

// ---------- the lucky dip ----------
// a diver's helmet on a capstan, capsules tumbling where the diver's face was
export const DIP = { y: -67, r: 20, crank: [35, -58] };
export const dipback = () => piece('hb:dipback', [-46, -108, 46, SNUG], (P) => {
  P.add(smooth([[-28, -42], [-33, -62], [-28, -86], [0, -98], [28, -86], [33, -62], [28, -42]], 6), lin(-32, 0, 32, 0, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[3]]]), true, { lw: 2.5, lc: BRASS[4] });
  P.detail(ell(-14, -87, 8, 3, -0.5), rgba('#ffffff', 0.85));
  P.add(ell(0, DIP.y, DIP.r + 1, DIP.r + 1), lin(0, -88, 0, -48, [[0, '#d8f4ff'], [1, '#88c8f0']]), false);
}, { out: INK });
export const dipfront = () => piece('hb:dipfront', [-58, -132, 58, SNUG], (P) => {
  const r = new Path2D();
  r.arc(0, DIP.y, DIP.r + 7, 0, TAU);
  r.arc(0, DIP.y, DIP.r, 0, TAU, true);
  P.add(r, lin(-26, -90, 26, -44, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1.9, lc: BRASS[4] });
  for (let k = 0; k < 10; k++) P.add(ell(Math.cos((k / 10) * TAU) * (DIP.r + 3.5), DIP.y + Math.sin((k / 10) * TAU) * (DIP.r + 3.5), 1.6, 1.6), BRASS[0], true, { lw: 0.9, lc: BRASS[4] });
  P.stroke(cr([[-15, DIP.y - 3], [-11, DIP.y - 12], [-3, DIP.y - 16]], false, 5), rgba('#ffffff', 0.9), 3);
  P.add(soft(-36, -43, 72, 10, 4), BRASS[1], true, { lw: 2, lc: BRASS[4] });
  for (let k = 0; k < 6; k++) P.add(ell(-28 + k * 11.2, -38, 2.2, 2.2), BRASS[0], true, { lw: 1, lc: BRASS[4] });
  const b = poly([[-27, -33], [27, -33], [22, -12], [32, 2], [32, SNUG], [-32, SNUG], [-32, 2], [-22, -12]]);
  enamel(P, b, PAINTS.pink, [-32, -33, 32, 2], { seed: 13, a: 1, marks: 12, lw: 2.2, shine: 0 });
  for (const x of [-14, 14]) P.stroke(cr([[x, -32], [x * 0.84, -12], [x * 1.2, 2], [x * 1.2, SNUG]], false, 4), rgba(PAINTS.pink[3], 0.6), 1.4, { clip: b });
  // where the prize drops
  const m = new Path2D();
  m.moveTo(-10, -2);
  m.lineTo(-10, -14);
  m.arc(0, -14, 10, Math.PI, 0);
  m.lineTo(10, -2);
  m.closePath();
  P.add(m, TAR[4], true, { lw: 2.8, lc: BRASS[3] });
  P.add(soft(-14, -3, 28, 5, 2), BRASS[1], true, { lw: 1.4, lc: BRASS[4] });
  sign(P, 'LUCKY DIP', 0, -114, 12.5, { C: PAINTS.cream, c: PAINTS.pink[4], seed: 15, pad: 6 });
}, { out: INK });
export const dipcrank = () => piece('hb:dipcrank', [-12, -12, 12, 12], (P) => {
  const r = new Path2D();
  r.arc(0, 0, 9, 0, TAU);
  r.arc(0, 0, 5.4, 0, TAU, true);
  P.add(r, PAINTS.coral[1], true, { lw: 1.6, lc: PAINTS.coral[4] });
  for (let k = 0; k < 3; k++) P.stroke([[0, 0], [Math.cos((k / 3) * TAU) * 7, Math.sin((k / 3) * TAU) * 7]], PAINTS.coral[4], 3.4);
  P.add(ell(0, 0, 3, 3), BRASS[1], true, { lw: 1.3, lc: BRASS[4] });
}, { out: INK });

// ---------- the fishing nook ----------
export const fishnook = () => piece('hb:fishnook', [-46, -62, 46, SNUG], (P) => {
  // a keg to sit on, a bucket, a rod left in its rest, a board with a fish on it
  P.add(smooth([[-34, SNUG], [-37, -4], [-34, -20], [-14, -20], [-11, -4], [-14, SNUG]], 4), lin(-37, 0, -11, 0, [[0, PAINTS.mint[0]], [0.4, PAINTS.mint[1]], [1, PAINTS.mint[2]]]), true, { lw: 1.9, lc: PAINTS.mint[4] });
  P.add(ell(-24, -20, 10.4, 2.8), PAINTS.mint[0], true, { lw: 1.6, lc: PAINTS.mint[4] });
  P.stroke([[-36, -11], [-12, -11]], BRASS[3], 2.8);
  // the rod, propped in a forked stick, out over the edge
  P.stroke([[24, 2], [24, -13], [20, -19]], TAR[4], 4);
  P.stroke([[24, 2], [24, -13], [29, -18]], TAR[4], 4);
  P.stroke([[24, 2], [24, -13], [20, -19]], RAW[1], 2);
  P.stroke([[24, -13], [29, -18]], RAW[1], 2);
  P.stroke([[2, -2], [42, -33]], TAR[4], 4.4);
  P.stroke([[2, -2], [42, -33]], PAINTS.coral[1], 2.2);
  P.stroke([[2, -2], [13, -10.5]], BRASS[1], 2.8);
  const b = P.add(poly([[2, -15], [18, -15], [16, 2], [4, 2]]), lin(2, 0, 18, 0, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.7, lc: IRON[4] });
  P.add(ell(10, -15, 8, 2.6), '#58b8d8', true, { lw: 1.4, lc: IRON[4] });
  P.stroke(cr([[2, -15], [4, -24], [10, -27], [16, -24], [18, -15]], false, 5), IRON[3], 1.6);
  P.detail(rect(2, -9, 20, 3), rgba('#ffffff', 0.5), { clip: b });
}, { out: INK });

// ---------- what hangs over the street ----------
// Things in the loot net that nobody has stolen; each about its own middle.
export const loot = (n) => piece(`hb:loot:${n}`, [-24, -24, 24, 24], (P) => {
  if (n === 0) {
    // a garden gnome's hat and beard
    P.add(smooth([[-10, 14], [-11, 2], [10, 2], [11, 14]], 4), PAINTS.sky[2], true, { lw: 1.6, lc: PAINTS.sky[4] });
    P.add(smooth([[-9, -2], [9, -2], [6, 8], [0, 13], [-6, 8]], 5), '#ffffff', true, { lw: 1.5, lc: '#6c6088' });
    P.add(ell(0, -3, 6, 5), '#f8c8a4', true, { lw: 1.3, lc: RAW[4] });
    P.add(ell(0, -1.6, 2, 1.7), '#f09484', true, { lw: 1, lc: RAW[4] });
    P.add(poly(cr([[-10, -5], [-5, -14], [3, -22], [6, -12], [10, -5]], true, 4)), PAINTS.coral[2], true, { lw: 1.6, lc: PAINTS.coral[4] });
  } else if (n === 1) {
    // a kitchen chair, upside down
    for (const x of [-10, 10]) P.add(rect(x - 2, -18, 4, 20), PAINTS.mint[1], true, { lw: 1.5, lc: PAINTS.mint[4] });
    P.add(rect(-13, 0, 26, 5), PAINTS.mint[0], true, { lw: 1.6, lc: PAINTS.mint[4] });
    for (const x of [-11, 0, 11]) P.add(rect(x - 1.8, 5, 3.6, 14), PAINTS.mint[1], true, { lw: 1.4, lc: PAINTS.mint[4] });
  } else if (n === 2) {
    // a portrait of somebody's aunt
    P.add(rect(-13, -15, 26, 30), BRASS[1], true, { lw: 1.8, lc: BRASS[4] });
    const c = P.add(rect(-9, -11, 18, 22), '#5878a8', true, { lw: 1.2, lc: BRASS[4] });
    P.detail(ell(0, 10, 9, 7), '#b84878', { clip: c });
    P.detail(ell(0, -7, 6.4, 5), '#b8a4d0', { clip: c });
    P.detail(ell(0, -2, 4.6, 5.4), '#f8d4b4', { clip: c });
    for (const x of [-1.8, 1.8]) P.detail(ell(x, -2.4, 0.7, 0.9), '#2c1c38');
    P.stroke([[-1.6, 1], [1.6, 0.6]], '#a83c5c', 1.1);
  } else if (n === 3) {
    // a gramophone
    P.add(rect(-12, 4, 22, 11), RAW[1], true, { lw: 1.6, lc: RAW[4] });
    P.stroke(cr([[4, 5], [6, -2], [0, -4]], false, 4), BRASS[3], 3);
    P.add(smooth([[0, -2], [-7, -10], [-14, -20], [3, -22], [14, -14], [7, -6]], 6), lin(-12, -20, 8, 0, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.7, lc: BRASS[4] });
    P.add(ell(-1, -18, 12, 4, 0.36), BRASS[3], true, { lw: 1.4, lc: BRASS[4] });
  } else if (n === 4) {
    // a signpost, pointing here
    P.add(rect(-2.4, -18, 4.8, 36), RAW[2], true, { lw: 1.5, lc: RAW[4] });
    P.add(poly([[-16, -15], [10, -15], [17, -9], [10, -3], [-16, -3]]), PAINTS.cream[0], true, { lw: 1.6, lc: RAW[4] });
    P.stroke([[-12, -9], [8, -9]], PAINTS.coral[2], 2.2);
  } else {
    // a fat rubber duck, ransom unpaid
    P.add(smooth([[-15, 2], [-12, 12], [8, 13], [16, 4], [17, -4], [8, 0], [2, -2], [-8, -2]], 6), BRASS[1], true, { lw: 1.7, lc: BRASS[4] });
    P.add(ell(-6, -8, 8, 7.4), BRASS[1], true, { lw: 1.7, lc: BRASS[4] });
    P.add(smooth([[-13, -8], [-21, -6], [-20, -3], [-12, -4]], 4), PAINTS.coral[1], true, { lw: 1.4, lc: PAINTS.coral[4] });
    P.detail(ell(-8.6, -10, 1.3, 1.7), '#2c1c38');
    P.detail(ell(-3, -13, 3, 1.6), rgba('#ffffff', 0.8));
  }
}, { out: INK });
// a signal flag, hung by its top corners: between them they spell a message nobody sober has read
export const pennant = (n) => piece(`hb:pennant:${n}`, [-13, -4, 13, 26], (P) => {
  const a = [PAINTS.coral, PAINTS.sky, PAINTS.butter, PAINTS.mint, PAINTS.lilac][n % 5];
  const b = [PAINTS.cream, PAINTS.butter, PAINTS.pink, PAINTS.cream, PAINTS.butter][n % 5];
  const s = P.add(poly(cr([[-10, 0], [0, 1.4], [10, 0], [9.4, 11], [10.4, 21], [0, 19.6], [-10.4, 21.4], [-9.6, 11]], true, 4)), a[1], true, { lw: 1.6, lc: a[4] });
  const c = { clip: s };
  if (n % 5 === 0) P.detail(rect(-12, 7, 24, 7), b[1], c);
  else if (n % 5 === 1) P.detail(ell(0, 10.6, 5.4, 5.4), b[1], c);
  else if (n % 5 === 2) P.detail(poly([[-12, -2], [12, 23], [12, -2]]), b[1], c);
  else if (n % 5 === 3) { P.detail(rect(-12, -2, 12, 12.6), b[1], c); P.detail(rect(0, 10.6, 12, 14), b[1], c); } else { P.stroke([[-11, 0], [11, 22]], b[1], 5, c); P.stroke([[11, 0], [-11, 22]], b[1], 5, c); }
  for (const x of [-4, 5]) P.stroke(cr([[x, 1], [x + 1.4, 11], [x - 0.6, 21]], false, 4), rgba(a[4], 0.26), 1.6, c);
}, { out: INK });
// the coat hanger you ride the rope on
export const hanger = () => piece('hb:hanger', [-24, -8, 24, 44], (P) => {
  P.add(ell(0, 0, 6, 6), lin(0, -6, 0, 6, [[0, IRON[0]], [1, IRON[2]]]), true, { lw: 1.7, lc: IRON[4] });
  P.detail(ell(0, 0, 2, 2), IRON[4]);
  P.stroke([[0, 4], [0, 20]], IRON[4], 4.4);
  P.stroke([[0, 4], [0, 20]], IRON[1], 2.2);
  P.add(poly(ribbon(cr([[-19, 33], [-10, 25], [0, 20], [10, 25], [19, 33]], false, 6), () => 5.6, { n: 1 })), PAINTS.coral[1], true, { lw: 1.6, lc: PAINTS.coral[4] });
}, { out: INK });
// a crate that would rather you looked the other way
export const crate = () => piece('hb:crate', [-19, -32, 19, 4], (P) => {
  const b = P.add(soft(-16, -29, 32, 28, 2), lin(0, -29, 0, 0, [[0, RAW[1]], [1, RAW[2]]]), true, { lw: 2, lc: RAW[4] });
  for (const x of [-5, 6]) P.stroke([[x, -28], [x, -2]], rgba(RAW[3], 0.7), 1.3, { clip: b });
  for (const y of [-29, -7]) board(P, -17, y, 34, 6, y + 60, PAINTS.butter, { lw: 1.5 });
  sign(P, 'FISH', 0, -15, 8.4, { C: PAINTS.cream, c: RAW[4], seed: 2, pad: 2, drips: 0 });
}, { out: INK });
export const shoe = () => piece('hb:shoe', [-7, -8, 8, 3], (P) => {
  P.add(rect(-3, -8, 4.4, 7), '#5a5878', true, { lw: 1.1, lc: '#1c1630' });
  P.add(smooth([[-4, -2], [1, -4], [6, -1], [6, 1.4], [-4, 1.4]], 4), '#8c5440', true, { lw: 1.2, lc: '#3c2038' });
}, { out: INK });
// Squint the lookout's things on the warehouse's keel
export const squintkit = () => piece('hb:squintkit', [-20, -22, 20, 6], (P) => {
  P.add(poly([[-15, 2], [-13, -11], [7, -11], [9, 2]]), PAINTS.sky[1], true, { lw: 1.6, lc: PAINTS.sky[4] });
  P.add(smooth([[-17, -11], [-10, -17], [4, -17], [11, -11]], 4), PAINTS.sky[0], true, { lw: 1.6, lc: PAINTS.sky[4] });
  P.add(poly([[11, 2], [12, -8], [18, -8], [19, 2]]), '#ffffff', true, { lw: 1.4, lc: TAR[4] });
  void lerp;
}, { out: INK });
