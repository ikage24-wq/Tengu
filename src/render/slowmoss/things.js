// What stands about in Mossy Woods, each part painted once: the floor, the gates of two grown-together trees, the Golden Bun
// campers' things, the cart left for five minutes, the snail and its stop, the poets' stage.
import { TAU, RIM, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, hash, rect, soft, smooth, INK, MOSS, BARK, LEAF, FUNG, LINEN, blanket, clumps, stalks, cushion, wisp, slab, word, wordWidth, leaves } from './paint.js';

const O = { out: INK, lw: 2.6 };
const WOOD = ['#ffe6bc', '#dcae7c', '#ac7a5a', '#744c48', '#46303e'];
// a stick of wood from a to b
const stick = (P, a, b, w = 5, C = WOOD, lw = 2) => {
  P.stroke([a, b], INK, w + lw * 2);
  P.stroke([a, b], C[2], w);
  P.stroke([[a[0] - w * 0.2, a[1]], [b[0] - w * 0.2, b[1]]], C[1], w * 0.42);
};

// ---------- the floor ----------
// One stretch from x0, `w` wide; `prof` its line [[x, dy]...] measured from its own left end, dy from its y; `deep` down to
// the map's foot.
export const bed = (x0, w, prof, deep) => piece(`sm:bed:${x0}:${w}:${deep}:${prof.map((p) => p.join(',')).join(':')}`, [-16, -60, w + 16, deep], (P) => {
  const top = (x) => {
    for (let i = 1; i < prof.length; i++) if (x <= prof[i][0]) return lerp(prof[i - 1][1], prof[i][1], (x - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0] || 1));
    return prof.at(-1)[1];
  };
  const inner = prof.filter(([x]) => x >= 0 && x <= w).map((p) => p[1]);
  const ln = (d, a = -44, b = w + 44) => [a, ...prof.map((p) => p[0]).filter((x) => x > a && x < b), b].map((x) => [x, top(x) + d]);
  const body = P.add(poly([...ln(0), [w + 44, deep + 40], [-44, deep + 40]]), lin(0, 0, 0, deep, [[0, '#4c3a4c'], [0.4, '#3a2c44'], [1, '#231c34']]), false);
  // (everything is worked out in the map's own x, so one stretch meets the next)
  const world = (step, pad, fn) => { for (let k = Math.floor((x0 - pad) / step); k <= (x0 + w + pad) / step; k++) fn(k, k * step - x0); };
  // earth, and stones in it
  world(19, 60, (k, x) => {
    for (let r = 0; r < 4; r++) {
      const h = hash(k * 1.7 + r * 9);
      P.detail(ell(x + 14 * h, top(x) + 34 + r * 27 + 14 * hash(k + r * 3), 9 + 8 * h, 5 + 4 * h), rgba(h < 0.5 ? '#6a5062' : '#2c2238', 0.42), { clip: body });
    }
  });
  world(97, 60, (k, x) => {
    const h = hash(k * 4.4);
    const [a, b, r] = [x + 50 * h, top(x) + 56 + 44 * hash(k * 2.2), 6 + 6 * h];
    const s = P.add(ell(a, b, r * 1.25, r, 0.2), lin(a - r, 0, a + r, 0, [[0, '#a4b8b4'], [1, '#64768a']]), true, { lw: 1.8, lc: '#221a30', clip: body });
    P.detail(ell(a - r * 0.3, b - r * 0.34, r * 0.6, r * 0.3), rgba('#e8f4e4', 0.7), { clip: s });
  });
  // roots going everywhere, in no hurry either
  world(310, 360, (k, x) => {
    const h = hash(k * 6.1);
    const y = 40 + 30 * h;
    const l = [[x - 40, top(x) + y - 26], [x + 60, top(x + 60) + y + 12], [x + 150, top(x + 150) + y - 4], [x + 240, top(x + 240) + y + 22], [x + 350, top(x + 350) + y + 4]];
    const b = P.add(poly(ribbon(l, (u) => 17 * (1 - 0.6 * u), { n: 9 })), lin(0, 30, 0, 110, [[0, BARK[2]], [1, BARK[3]]]), true, { lw: 2, lc: '#221a30', clip: body });
    P.stroke(cr(l, false, 9).map(([a, c]) => [a, c - 3.4]), rgba(BARK[0], 0.45), 2, { clip: b });
    const m = [[x + 120, top(x) + y], [x + 150, top(x) + y + 26], [x + 190, top(x) + y + 40], [x + 214, top(x) + y + 70]];
    const q = P.add(poly(ribbon(m, (u) => 9 * (1 - 0.7 * u), { n: 7 })), BARK[3], true, { lw: 1.8, lc: '#221a30', clip: body });
    P.stroke(cr(m, false, 7).map(([a, c]) => [a - 1, c - 1.4]), rgba(BARK[0], 0.35), 1.4, { clip: q });
  });
  // the dark under the moss, then the moss
  P.detail(poly([...ln(8), ...ln(36).reverse()]), rgba('#1c2438', 0.5), { clip: body, blur: 5 });
  const bump = (x) => { const g = x + x0; return 1 + 1.4 * Math.abs(Math.sin(g * 0.09)) + 0.8 * Math.abs(Math.sin(g * 0.041)); };
  const tongue = (x) => { const g = x + x0; return 17 + 8 * Math.abs(Math.sin(g * 0.047)) + 15 * Math.abs(Math.sin(g * 0.019 + 1)) ** 4 + 3 * Math.sin(g * 0.13); };
  const W = [];
  for (let x = -36; x <= w + 36; x += 4) W.push([x, top(x)]);
  const b = P.add(poly([...W.map(([x, y]) => [x, y - bump(x)]), ...W.map(([x, y]) => [x, y + tongue(x)]).reverse()]), lin(0, Math.min(...inner), 0, Math.max(...inner) + 40, [[0, MOSS[1]], [0.22, MOSS[2]], [0.7, MOSS[3]], [1, MOSS[4]]]), true, { lw: 2.2, lc: RIM });
  P.stroke(W.map(([x, y]) => [x, y - bump(x)]), MOSS[1], 3);
  for (let r = 0; r < 4; r++) {
    world(11, 44, (k, x) => {
      const h = hash(k * 2.3 + r * 31);
      const [a, d, s] = [x + 9 * h, 4 + r * 7 + 5 * hash(k * 1.1 + r), 4.2 + 4 * hash(k * 3.7 + r * 5)];
      const y = top(a) + d;
      P.detail(ell(a + 0.6, y + s * 0.42, s * 1.24, s * 0.8), rgba(MOSS[4], 0.32), { clip: b });
      P.detail(ell(a, y, s * 1.2, s * 0.74), rgba(mixHex(k % 3 ? MOSS[2] : MOSS[1], MOSS[3], r * 0.27), 0.85), { clip: b });
      P.detail(ell(a - s * 0.22, y - s * 0.24, s * 0.7, s * 0.34), rgba(mixHex(MOSS[1], MOSS[0], 0.4), 0.62 - 0.13 * r), { clip: b });
    });
  }
  P.stroke(W.map(([x, y]) => [x, y + 1]), rgba(MOSS[0], 0.5), 2.4, { clip: b });
  world(3, 12, (k, x) => {
    const h = hash(k * 5.9);
    if (h > 0.3) P.stroke([[x, top(x) - bump(x) + 1.4], [x + (h - 0.6) * 2, top(x) - bump(x) - 3.2 * h]], rgba(h > 0.66 ? MOSS[0] : MOSS[1], 0.9), 1.1);
  });
  world(7, 12, (k, x) => {
    if (hash(k * 3.3) < 0.6) return;
    const y = top(x) + tongue(x);
    wisp(P, x, y - 4, 8 + 16 * hash(k * 1.9), k, MOSS, 4);
  });
  // what grows out of it: stalks with their caps, a few small daisies
  world(58, 20, (k, x) => {
    const h = hash(k * 8.3);
    const q = x + 40 * h;
    const y = top(q) - 1;
    if (q < 10 || q > w - 10) return;
    if (h < 0.42) stalks(P, q, y, 2 + Math.floor(h * 6), k, { w: 13, h: [6, 12] });
    else if (h < 0.6) {
      for (const d of [-5, 4]) {
        P.stroke([[q + d, y + 1], [q + d * 1.2, y - 6]], MOSS[3], 1.2);
        for (let j = 0; j < 5; j++) P.detail(ell(q + d * 1.2 + Math.cos((j / 5) * TAU) * 2.2, y - 7 + Math.sin((j / 5) * TAU) * 2, 1.5, 1.3), '#ffffff');
        P.detail(ell(q + d * 1.2, y - 7, 1.2, 1.1), '#ffd24a');
      }
    }
  });
}, O);

// ---------- the gates ----------
// what you see through each, painted to its own floor: (0, 0) the middle of the doorway's foot
export const view = (kind) => piece(`sm:view:${kind}:peek`, [-42, -114, 42, 6], (P) => {
  const sky = { harbor: ['#a8dcff', '#ffe6cc'], grove: ['#4a4290', '#b89ae0'], manor: ['#3a3278', '#c48ac8'], glade: ['#7cb4ec', '#e4f4ff'] }[kind];
  const b = P.add(rect(-40, -112, 80, 118), lin(0, -108, 0, 0, [[0, sky[0]], [1, sky[1]]]), false);
  const c = { clip: b };
  if (kind === 'harbor') {
    P.detail(ell(18, -78, 9, 9), '#fff8d4', c);
    P.detail(rect(-40, -36, 80, 42), lin(0, -36, 0, 4, [[0, '#58b8d0'], [1, '#3a8cb8']]), c);
    for (const [x, y, l] of [[-24, -28, 14], [6, -20, 18], [-12, -10, 20], [18, -30, 10]]) P.stroke([[x, y], [x + l, y]], rgba('#e4fff4', 0.8), 2, c);
    for (const [x, w, h, r] of [[-38, 18, 24, '#ff9a88'], [-22, 14, 32, '#8ac4f4']]) {
      P.add(rect(x, -36 - h, w, h + 2), '#fff0dc', true, { lw: 1.6, lc: INK, clip: b });
      P.add(poly([[x - 3, -36 - h], [x + w / 2, -50 - h], [x + w + 3, -36 - h]]), r, true, { lw: 1.6, lc: INK, clip: b });
      P.detail(rect(x + w / 2 - 2, -30 - h * 0.6, 4, 6), '#5a6a9a', c);
    }
    P.stroke([[14, -34], [14, -66]], '#5a4254', 2.4, c);
    P.add(poly([[16, -64], [16, -42], [32, -42]]), '#ffffff', true, { lw: 1.6, lc: INK, clip: b });
    P.add(poly([[4, -38], [34, -38], [28, -30], [10, -30]]), '#ff8a70', true, { lw: 1.6, lc: INK, clip: b });
  }
  if (kind === 'grove') {
    P.detail(ell(-14, -84, 9, 9), '#fff6dc', c);
    P.detail(ell(-10, -86, 8, 8), sky[0], c);
    for (const [x, w, h, a] of [[-32, 5, 90, 0.5], [2, 4, 96, 0.5], [30, 6, 88, 0.5], [-18, 9, 104, 1], [20, 10, 108, 1]]) {
      P.detail(poly([[x - w / 2, -h], [x + w / 2, -h], [x + w, 4], [x - w, 4]]), rgba('#e6e0ff', a * 0.9), c);
      P.stroke([[x + w * 0.3, -h], [x + w * 0.6, 4]], rgba('#8a7cc4', a), 2.4, c);
    }
    for (const [x, y, r] of [[-26, -84, 20], [20, -92, 24], [-4, -100, 18]]) for (let k = 0; k < 9; k++) P.detail(ell(x + (hash(k + x) - 0.5) * r * 2, y + (hash(k * 2 + x) - 0.5) * r, 5, 3.4, k), k % 3 ? '#8a7cd0' : '#c8f4e0', c);
    for (const [x, y] of [[-18, -40], [20, -52], [20, -26]]) { P.detail(ell(x, y, 4, 5), '#ffd884', c); P.stroke([[x, y - 5], [x, y + 5]], '#6a5aa4', 1, c); }
    P.detail(ell(0, 6, 50, 14), '#6a5aac', c);
  }
  if (kind === 'manor') {
    P.detail(ell(16, -86, 11, 11), '#fff2d8', c);
    P.detail(poly(cr([[-44, 8], [-40, -24], [-10, -46], [14, -46], [44, -20], [44, 8]], true, 6)), '#5a4a94', c);
    P.add(poly([[-16, -44], [-16, -66], [-10, -66], [-10, -78], [-5, -86], [0, -78], [0, -64], [10, -64], [10, -74], [15, -82], [20, -74], [20, -44]]), '#34285e', true, { lw: 1.4, lc: '#201848', clip: b });
    for (const [x, y] of [[-5, -72], [-11, -56], [-2, -54], [6, -56], [15, -66], [14, -54]]) P.detail(rect(x - 1.5, y - 2.4, 3, 5), '#ffd27a', c);
    P.stroke(cr([[4, -44], [10, -32], [-8, -20], [4, 4]], false, 6), '#c8a8dc', 4, c);
    for (const [x, y] of [[-30, -20], [32, -16]]) { P.stroke([[x, y], [x, y - 14]], '#241c4c', 2.4, c); P.detail(ell(x, y - 16, 4, 4), '#ffc880', c); }
  }
  if (kind === 'glade') {
    P.detail(poly(cr([[-44, 8], [-44, -44], [-20, -60], [10, -50], [44, -64], [44, 8]], true, 6)), '#8cc8d8', c);
    P.detail(poly(cr([[-44, 8], [-44, -20], [-10, -34], [20, -24], [44, -34], [44, 8]], true, 6)), '#64aebc', c);
    for (const s of [-1, 1]) {
      const q = P.detail(poly(cr([[s * 42, -110], [s * 20, -108], [s * 24, -60], [s * 34, -34], [s * 42, -30]], true, 6)), '#b8a4ec', c);
      for (const d of [26, 32, 38]) P.stroke([[s * d, -108], [s * (d + 1), -40]], '#8a78d0', 2, { clip: q });
    }
    for (const [x, y, s] of [[-14, -18, 1], [2, -26, 1.2], [16, -16, 0.9]]) {
      P.stroke(cr([[x, y + 20], [x + 2, y - 2], [x + 8 * s, y - 8]], false, 5), '#3e8a88', 1.8, c);
      P.detail(poly(cr([[x + 4, y - 8], [x + 12 * s, y - 8], [x + 14 * s, y + 2], [x + 8 * s, y], [x + 2, y + 2]], true, 4)), '#ffffff', c);
    }
    P.detail(ell(0, 4, 46, 12), '#4c98a4', c);
  }
  P.detail(rect(-40, -112, 80, 118), rad(0, -50, 64, [[0, rgba('#ffffff', 0.22)], [0.7, rgba('#ffffff', 0)], [1, rgba('#17303a', 0.4)]]), c);
}, O);
// the two young trees, grown together over it
export const gate = (text, seed) => piece(`sm:gate:${text}`, [-104, -176, 104, 20], (P) => {
  const C = BARK;
  for (const s of [-1, 1]) {
    const l = [[s * 56, 12], [s * 47, -34], [s * 49, -78], [s * 34, -116], [s * -8, -140], [s * -36, -152]];
    const b = P.add(poly(ribbon(l, (u) => 25 - 20 * u, { n: 9 })), lin(-70, 0, 70, 0, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), true, { lw: 2.6, lc: INK });
    for (const d of [-5, 1, 6]) P.stroke(cr(l, false, 9).map(([x, y]) => [x + d, y]), rgba(d < 0 ? C[0] : C[4], 0.42), 1.8, { clip: b });
    clumps(P, b, [s * 58 - 12, -90, s * 58 + 12, 6], 12, seed + s, { r: [3, 6], a: 0.8 });
    const r = [[s * 50, -26], [s * 62, -8], [s * 70, 8]];
    const q = P.add(poly(ribbon(r, (u) => 18 * (1 - 0.6 * u), { n: 6 })), C[2], true, { lw: 2.2, lc: INK });
    P.stroke(cr(r, false, 6).map(([x, y]) => [x, y - 3]), rgba(C[0], 0.5), 1.8, { clip: q });
    cushion(P, s * 62, 1, 12, 10, seed + s * 3, { lw: 2 });
  }
  // leaves at the tips of them; the cords its name hangs by
  for (const s of [-1, 1]) { const t = [[s * 26, -138], [s * 40, -146], [s * 54, -158]]; P.add(poly(ribbon(t, (u) => 9 * (1 - 0.6 * u), { n: 6 })), BARK[2], true, { lw: 2.2, lc: INK }); leaves(P, s * 52, -146, 38, 22, seed + s, { s: 0.7 }); }
  const size = 12.4;
  const w = wordWidth(text, size) + 18;
  for (const s of [-1, 1]) { P.stroke([[s * 34, -136], [s * w * 0.36, -126]], INK, 3.8); P.stroke([[s * 34, -136], [s * w * 0.36, -126]], '#c89a5e', 1.9); }
  // moss over the top, and tied back down each side like curtains
  blanket(P, cr([[-58, -104], [-46, -124], [-20, -143], [0, -148], [20, -143], [46, -124], [58, -104]], false, 8), 17, seed, { up: 3 });
  for (const s of [-1, 1]) {
    const o = [[s * 8, -134], [s * 44, -126], [s * 46, -80], [s * 45, -50], [s * 50, -16], [s * 34, -12], [s * 36, -50], [s * 29, -76], [s * 16, -104]];
    const b = P.add(smooth(o, 6), lin(0, -134, 0, -12, [[0, MOSS[2]], [0.6, MOSS[3]], [1, MOSS[4]]]), true, { lw: 2.2, lc: INK });
    for (const d of [0, 1, 2, 3]) P.stroke(cr([[s * (14 + d * 9), -128], [s * (26 + d * 5), -84], [s * (37 + d * 2.2), -52], [s * (36 + d * 4), -14]], false, 7), rgba(d % 2 ? MOSS[1] : MOSS[4], 0.55), 2.4, { clip: b });
    clumps(P, b, [Math.min(s * 8, s * 48), -134, Math.max(s * 8, s * 48), -60], 14, seed + s * 7, { r: [3, 5.4], a: 0.6 });
    P.stroke([[s * 32, -54], [s * 49, -49]], INK, 6.4);
    P.stroke([[s * 32, -54], [s * 49, -49]], '#e8b060', 3.4);
    for (const d of [-1, 1]) P.stroke([[s * 34, -52], [s * 31 + d * 3, -42]], '#e8b060', 1.8);
  }
  // its name, hung under the moss
  slab(P, -w / 2, -129, w, 24, seed);
  word(P, text, 0, -110.6, size, seed);
}, O);

// ---------- the campers ----------
// "Any day now", they said of the tree.
export const timber = () => piece('sm:timber', [-58, -96, 58, 20], (P) => {
  stick(P, [-3, 10], [3, -70], 6);
  slab(P, -42, -82, 84, 25, 2);
  word(P, 'TIMBER!', 0, -62.6, 14.6, 4);
  slab(P, -32, -56, 64, 14, 6, { lw: 2 });
  word(P, 'ANY DAY NOW', 0, -46, 6.6, 5, { tufts: false, w: 0.22 });
  cushion(P, -2, 2, 15, 9, 3);
  stalks(P, 8, -2, 3, 2, { w: 10 });
}, O);
// the tally: how long they've been waiting for the Golden Bun
export const tally = () => piece('sm:tally', [-40, -78, 40, 20], (P) => {
  for (const s of [-1, 1]) stick(P, [s * 20, 8], [s * 14, -60], 4.4);
  const b = P.add(soft(-25, -68, 50, 46, 3), lin(0, -68, 0, -22, [[0, '#55707c'], [1, '#34485c']]), true, { lw: 2.4, lc: INK });
  for (const y of [-68, -26]) P.detail(rect(-25, y, 50, 4), WOOD[2], { clip: b });
  // a bun, in chalk, with rays; then the days, five by five
  P.stroke(cr([[-10, -47], [-9, -55], [0, -58], [9, -55], [10, -47], [0, -45]], true, 5), '#ffe890', 1.8);
  for (const s of [-1, 1]) P.stroke(cr([[s * 4, -57], [s * 6, -63], [s * 2.4, -58]], false, 4), '#ffe890', 1.6);
  for (const a of [-2.8, -0.3]) P.stroke([[Math.cos(a) * 14, -52 + Math.sin(a) * 8], [Math.cos(a) * 18, -52 + Math.sin(a) * 10]], '#ffe890', 1.4);
  for (let g = 0; g < 5; g++) {
    const x = -20 + g * 8.6;
    for (let k = 0; k < 4; k++) P.stroke([[x + k * 1.6, -40], [x + k * 1.6, -34]], '#f4fbf4', 0.9);
    if (g < 4) P.stroke([[x - 1, -34.6], [x + 5.8, -39.4]], '#f4fbf4', 0.9);
  }
  blanket(P, cr([[-27, -66], [-8, -69], [12, -69], [28, -66]], false, 6), 8, 3, { up: 2, lw: 1.8 });
  cushion(P, -19, 2, 10, 7, 4, { lw: 1.8 });
}, O);
// each tent: where the feet stick out, and where its door's top is
export const TENT = [{ feet: [22, -2] }, { feet: [-22, -2] }];
const CANVAS = [['#ffe6d4', '#f4a88c', '#d07470', '#8c4a64'], ['#e4ecff', '#a4b4ec', '#7482c8', '#484e90']];
export const tent = (k) => piece(`sm:tent:${k}`, [-62, -80, 62, 18], (P) => {
  const C = CANVAS[k];
  const s = k ? -1 : 1;
  const X = (x) => x * s;
  const back = P.add(poly(cr([[X(-44), 4], [X(-30), -34], [X(-8), -58], [X(4), -60], [X(24), -30], [X(43), 4]], false, 6)), lin(X(-46), 0, X(44), 0, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), true, { lw: 2.6, lc: INK });
  for (const q of [[[-32, 2], [-16, -46]], [[-14, 2], [-4, -56]]]) P.stroke(q.map(([x, y]) => [X(x), y]), rgba(C[3], 0.5), 1.6, { clip: back });
  P.stroke([[X(-44), 0], [X(-28), -33], [X(-8), -56]], rgba(C[0], 0.9), 3, { clip: back });
  const p = P.add(rect(X(-24) - 5, -22, 11, 11), k ? '#ffe08a' : '#9ad0b8', true, { lw: 1.6, lc: C[3], clip: back });
  P.stroke([[X(-24) - 3, -19], [X(-24) + 4, -14]], '#ffffff', 1.2, { clip: p });
  // the way in, dark; the end of a sleeping bag; a flap folded back
  const dark = P.add(poly([[X(2), 4], [X(6), -52], [X(37), 4]]), lin(0, -50, 0, 2, [[0, '#2a2040'], [1, '#463258']]), true, { lw: 2, lc: INK });
  P.detail(ell(X(20), 1, 22, 8), k ? '#ffb8a0' : '#8ad0d8', { clip: dark });
  for (const d of [-10, 0, 10]) P.stroke([[X(20) + d, -8], [X(20) + d * 1.1, 2]], rgba(INK, 0.3), 1.4, { clip: dark });
  P.add(poly(cr([[X(6), -52], [X(5), -24], [X(-1), 3], [X(-9), 3], [X(-4), -26]], true, 4)), C[1], true, { lw: 2, lc: INK });
  stick(P, [X(4), -58], [X(5), -68], 3, WOOD, 1.6);
  // and the moss, coming up over it: one's been here longer
  blanket(P, cr([[X(-41), -12], [X(-28), -35], [X(-9), -58], [X(6), -60], [X(18), -40]].sort((a, b) => a[0] - b[0]), false, 8), k ? 25 : 14, 5 + k, { up: 2.4, lw: 2 });
  cushion(P, X(-34), 2, 12, k ? 15 : 9, 7 + k, { lw: 2 });
  stalks(P, X(-12), -58, 3 + k * 2, 3 + k, { w: 18 });
}, O);
// somebody's feet, in odd socks, toes up: (0, 0) the heels
export const feet = (k) => piece(`sm:feet:${k}`, [-14, -22, 14, 8], (P) => {
  const C = [['#ffd24a', '#ff8a6a'], ['#8ae0c0', '#ff9ac0']][k];
  for (const i of [0, 1]) {
    const x = i * 9 - 4.5;
    const b = P.add(poly(cr([[x - 4, 3], [x - 4, -8], [x - 2, -14], [x + 3, -13], [x + 3, -5], [x + 4, 3]], true, 5)), C[i], true, { lw: 2, lc: INK });
    for (const y of [-9, -3]) P.stroke([[x - 5, y], [x + 5, y - 1]], '#ffffff', 2, { clip: b });
    clumps(P, b, [x - 5, -15, x + 2, -10], 3, k + i, { r: [1.6, 2.6] });
  }
}, O);
export const pot = () => piece('sm:pot', [-34, -62, 34, 18], (P) => {
  for (const [a, b] of [[[-18, 4], [1, -52]], [[18, 4], [-1, -52]]]) stick(P, a, b, 3.6, WOOD, 1.8);
  P.stroke([[0, -50], [0, -32]], INK, 3);
  P.stroke([[0, -50], [0, -32]], '#8a94a8', 1.4);
  for (const [x, y, a] of [[-6, 0, 0.2], [6, 0, -0.2]]) { const c = P.add(ell(x, y, 10, 4, a), BARK[3], true, { lw: 1.8, lc: INK }); P.detail(ell(x - 4, y - 1, 4, 1.4, a), '#8c5a50', { clip: c }); }
  const b = P.add(poly(cr([[-13, -27], [-15, -17], [-9, -9], [9, -9], [15, -17], [13, -27]], true, 5)), lin(-15, 0, 15, 0, [[0, '#8a98b0'], [0.4, '#5a6684'], [1, '#34385a']]), true, { lw: 2.2, lc: INK });
  P.add(ell(0, -27, 14, 4), '#7a88a4', true, { lw: 2, lc: INK });
  P.detail(ell(0, -26.6, 11, 2.7), '#7cae5c');
  P.stroke(cr([[-12, -25], [-12, -17], [-8, -12]], false, 5), rgba('#dce8f4', 0.8), 2, { clip: b });
  blanket(P, cr([[-15, -24], [-9, -29], [-2, -29]], false, 5), 8, 2, { up: 1.4, lw: 1.6, threads: false });
}, O);
// a crate propped on a stick over a carrot: the stick; the crate (its hinge at (0, 0)); the bait on its string
export const trapstick = () => piece('sm:trapstick', [-12, -38, 14, 10], (P) => { stick(P, [3, 4], [-2, -30], 4, WOOD, 1.8); cushion(P, 3, 2, 6, 4, 2, { lw: 1.6 }); }, O);
export const crate = () => piece('sm:crate', [-10, -46, 58, 14], (P) => {
  const b = P.add(poly([[0, 0], [44, 0], [42, -28], [2, -28]]), lin(0, -28, 0, 0, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 2.4, lc: INK });
  for (const y of [-19, -9.5]) { P.stroke([[0, y], [44, y]], rgba(WOOD[4], 0.8), 1.8, { clip: b }); P.stroke([[0, y + 1.6], [44, y + 1.6]], rgba(WOOD[0], 0.7), 1.2, { clip: b }); }
  for (const x of [5, 39]) { P.detail(rect(x - 3, -28, 6, 28), rgba(WOOD[3], 0.7), { clip: b }); P.detail(ell(x, -14, 1.3, 1.3), WOOD[0], { clip: b }); }
  blanket(P, cr([[0, -28], [16, -30], [30, -30], [45, -28]], false, 6), 11, 6, { up: 2.4, lw: 2 });
}, O);
export const carrot = () => piece('sm:carrot', [-12, -16, 12, 24], (P) => {
  for (const a of [-0.5, 0, 0.5]) P.stroke(cr([[0, 0], [a * 8, -6], [a * 13, -11]], false, 4), LEAF[2], 2.6);
  const b = P.add(poly(cr([[-5, 1], [0, -2], [5, 1], [2.6, 12], [0, 19], [-2.6, 12]], true, 5)), lin(-5, 0, 5, 0, [[0, '#ffc07a'], [0.5, '#ff9440'], [1, '#dc5f34']]), true, { lw: 1.8, lc: INK });
  for (const y of [4, 8.5]) P.stroke([[-3.6, y], [-0.6, y + 0.6]], '#c8542c', 1, { clip: b });
}, O);

// ---------- the cart ----------
export const CART = { sign: [40, -62] };
export const cart = () => piece('sm:cart', [-96, -88, 92, 20], (P) => {
  // the shafts, down on the ground
  P.add(poly(ribbon([[-34, -28], [-52, -14], [-62, 4]], () => 6, { n: 6 })), WOOD[2], true, { lw: 2.2, lc: INK });
  // logs, maple
  for (const [x, y, r] of [[-30, -46, 10], [-10, -47, 11], [12, -46, 10], [32, -47, 11], [-20, -62, 10], [2, -63, 11], [23, -62, 10]]) {
    P.add(ell(x, y, r, r), '#8a5044', true, { lw: 2.2, lc: INK });
    for (const [q, c] of [[0.78, '#f2bd92'], [0.52, '#d8906c'], [0.36, '#f2bd92'], [0.15, '#a45c48']]) P.detail(ell(x, y, r * q, r * q), c);
  }
  const b = P.add(poly([[-48, -40], [50, -40], [44, -16], [-42, -16]]), lin(0, -40, 0, -16, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 2.5, lc: INK });
  P.stroke([[-48, -28], [50, -28]], rgba(WOOD[4], 0.8), 1.8, { clip: b });
  P.stroke([[-48, -26.4], [50, -26.4]], rgba(WOOD[0], 0.8), 1.2, { clip: b });
  for (const x of [-34, 0, 36]) P.stroke([[x, -40], [x * 0.9, -16]], rgba(WOOD[3], 0.8), 4, { clip: b });
  // its wheel, sunk to the axle
  const rim = cr(Array.from({ length: 16 }, (_, i) => [6 + Math.cos((i / 16) * TAU) * 22, -6 + Math.sin((i / 16) * TAU) * 22]), true, 2);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + 0.2; stick(P, [6, -6], [6 + Math.cos(a) * 20, -6 + Math.sin(a) * 20], 2.6, WOOD, 1.4); }
  P.stroke([...rim, rim[0]], INK, 9);
  P.stroke([...rim, rim[0]], WOOD[2], 5);
  P.stroke(rim.slice(14, 26).map(([x, y]) => [x + 0.8, y + 1]), WOOD[0], 1.6);
  P.add(ell(6, -6, 5, 5), WOOD[0], true, { lw: 2, lc: INK });
  // and then the moss got in
  blanket(P, cr([[-50, -41], [-34, -58], [-14, -73], [8, -75], [28, -71], [44, -54], [53, -40]], false, 8), (u) => 19 + 10 * Math.sin(u * 7) ** 2, 12, { up: 3 });
  cushion(P, -34, 3, 20, 20, 8);
  cushion(P, 24, 3, 21, 15, 9);
  cushion(P, 49, 3, 13, 10, 10);
  stalks(P, -20, -70, 5, 4, { w: 30 });
  stalks(P, 24, -11, 4, 5, { w: 22 });
}, O);
// the sign left on it, on its nail at (0, 0)
export const backsoon = () => piece('sm:backsoon', [-40, -8, 40, 38], (P) => {
  for (const s of [-1, 1]) P.stroke([[0, -4], [s * 22, 7]], '#c89a5e', 2);
  slab(P, -32, 5, 64, 25, 14, { lw: 2.2 });
  word(P, 'BACK IN', 0, 16, 7.2, 6, { tufts: false, w: 0.22 });
  word(P, 'MINUTES', 5, 26.4, 7.2, 8, { tufts: false, w: 0.22 });
  // (a five: the letters have no numbers)
  const F = [[[-21, 19.4], [-25, 19.4]], [[-25, 19.4], [-25.4, 22.4]], [[-25.4, 22.4], [-21.4, 23.2]], [[-21.4, 23.2], [-22, 26]], [[-22, 26], [-25.8, 26]]];
  for (const [c, w] of [['#150f22', 4], [MOSS[3], 2.6], [MOSS[1], 1.5]]) for (const l of F) P.stroke(l, c, w);
}, O);

// ---------- the snail ----------
export const stop = () => piece('sm:stop', [-44, -84, 44, 16], (P) => {
  stick(P, [0, 6], [0, -66], 5);
  const b = P.add(ell(0, -56, 23, 23), lin(0, -80, 0, -32, [[0, FUNG[1]], [1, FUNG[2]]]), true, { lw: 2.6, lc: INK });
  P.detail(ell(0, -56, 18.4, 18.4), FUNG[0], { clip: b });
  // the snail on it
  const sh = P.add(ell(3, -60, 9.6, 9.2), FUNG[3], true, { lw: 1.8, lc: INK });
  P.stroke(Array.from({ length: 20 }, (_, i) => [3 + Math.cos(i * 0.5) * (8 - i * 0.4), -60 + Math.sin(i * 0.5) * (8 - i * 0.4)]), FUNG[1], 2, { clip: sh });
  P.add(poly(ribbon([[14, -50], [0, -50], [-10, -51], [-13, -58]], () => 5, { n: 5 })), '#f4d8a8', true, { lw: 1.6, lc: INK });
  for (const d of [-3, 1]) P.stroke([[-13, -59], [-14 + d, -65]], INK, 1.6);
  slab(P, -26, -44, 52, 16, 3, { lw: 2 });
  word(P, 'SNAIL', 0, -31.6, 9.4, 3, { tufts: false });
  cushion(P, 0, 2, 11, 7, 3, { lw: 1.8 });
}, O);
// Its shell, the same from either end: (0, 0) the middle of the top you stand on, `w` across, the foot 44 below.
export const shell = (w) => piece(`sm:shell:${w}`, [-w / 2 - 22, -24, w / 2 + 22, 50], (P) => {
  const h = w / 2;
  const b = P.add(poly(cr([[-h - 8, 40], [-h - 9, 22], [-h + 2, 5], [-h * 0.4, 0], [h * 0.4, 0], [h - 2, 5], [h + 9, 22], [h + 8, 40], [0, 44]], true, 7)), lin(0, 0, 0, 44, [[0, FUNG[1]], [0.45, FUNG[2]], [1, FUNG[3]]]), true, { lw: 2.6, lc: INK });
  const spiral = Array.from({ length: 44 }, (_, i) => { const a = i * 0.36; const r = 19 * (1 - i / 48); return [Math.cos(a) * r * 1.3, 24 + Math.sin(a) * r]; });
  P.stroke(spiral, rgba(FUNG[4], 0.85), 4.6, { clip: b });
  P.stroke(spiral.map(([x, y]) => [x - 0.6, y - 1.6]), rgba(FUNG[0], 0.8), 1.8, { clip: b });
  for (const s of [-1, 1]) for (const [x, y] of [[34, 20], [39, 30]]) P.detail(ell(s * x, y, 3, 4.4), rgba(FUNG[0], 0.7), { clip: b });
  // moss on its roof, a seat worn in it, a post at each end to hold
  blanket(P, cr([[-h - 1, 5], [-h + 8, 1], [-h * 0.3, 0], [h * 0.3, 0], [h - 8, 1], [h + 1, 5]], false, 7), 11, 8, { up: 1.6, lw: 2 });
  for (const s of [-1, 1]) { stick(P, [s * (h - 3), 3], [s * (h - 2), -14], 2.6, WOOD, 1.4); P.add(ell(s * (h - 2), -16, 2.8, 2.8), FUNG[2], true, { lw: 1.6, lc: INK }); }
  stalks(P, -h * 0.5, 0, 2, 3, { w: 10, h: [5, 8] });
}, O);

// ---------- the poets' stump ----------
export const STAGE = { board: -99, lectern: 0.34, stool: 0.66 };
export const stump = (w, h) => piece(`sm:stump:${w}:${h}`, [-44, -12, w + 44, h + 22], (P) => {
  const b = P.add(poly([...cr([[2, 2], [-2, h * 0.4], [-8, h * 0.8], [-22, h + 12]], false, 6), ...cr([[w + 22, h + 12], [w + 8, h * 0.8], [w + 2, h * 0.4], [w - 2, 2]], false, 6)]), lin(0, 0, w, 0, [[0, BARK[2]], [0.16, BARK[1]], [0.45, BARK[2]], [1, BARK[4]]]), true, { lw: 2.8, lc: INK });
  for (let k = 0; k < 26; k++) {
    const x = (w * (k + 0.5)) / 26;
    const l = cr([[x, 4], [x + 3 * (hash(k) - 0.5), h * 0.5], [x + (x - w / 2) * 0.06 + 5 * (hash(k * 2) - 0.5), h + 12]], false, 5);
    P.stroke(l, rgba(BARK[4], 0.5), 1.6 + 2 * hash(k * 3), { clip: b });
    P.stroke(l.map(([a, c]) => [a + 2, c]), rgba(BARK[0], 0.3 * (1 - k / 40)), 1.2, { clip: b });
  }
  // folds of root along its foot
  for (let k = 0; k < 6; k++) {
    const x = w * (0.04 + 0.184 * k);
    const r = P.add(poly(cr([[x - 20, h + 12], [x - 8, h * 0.72], [x, h * 0.5], [x + 9, h * 0.72], [x + 22, h + 12]], false, 6)), lin(x - 20, 0, x + 20, 0, [[0, BARK[1]], [0.5, BARK[2]], [1, BARK[4]]]), true, { lw: 2, lc: INK, clip: b });
    P.stroke([[x - 6, h * 0.74], [x - 14, h + 8]], rgba(BARK[0], 0.4), 2, { clip: r });
  }
  // the cut face of it, just showing: its rings
  P.add(poly([[0, 8], [4, -1], [w - 4, -1], [w, 8]]), '#f6d3a8', true, { lw: 2.4, lc: INK });
  for (const y of [2, 5]) P.stroke([[4, y], [w - 4, y]], rgba('#c4885e', 0.7), 1.1);
  // moss laid over the front like a stage cloth
  blanket(P, cr(Array.from({ length: 15 }, (_, i) => [-6 + ((w + 12) * i) / 14, i === 0 || i === 14 ? 8 : 3]), false, 4), (u) => 19 + 15 * Math.abs(Math.sin(u * Math.PI * 4)), 31, { up: 1.2 });
  cushion(P, -6, h + 2, 15, 14, 5);
  cushion(P, w + 5, h + 2, 15, 12, 6);
  stalks(P, w * 0.2, h - 2, 4, 5, { w: 20 });
}, O);
// two saplings bent over the stage, the name of the show grown on a slab between them, curtains of moss: (0, 0) its left end
export const proscenium = (w) => piece(`sm:proscenium:${w}`, [-34, -136, w + 34, 10], (P) => {
  for (const s of [0, 1]) {
    const X = (x) => (s ? w - x : x);
    const l = [[X(16), 4], [X(12), -46], [X(16), -86], [X(44), -106], [X(90), -104]];
    const b = P.add(poly(ribbon(l, (u) => 13 * (1 - 0.6 * u), { n: 8 })), lin(X(8), 0, X(24), 0, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 2.4, lc: INK });
    P.stroke(cr(l, false, 8).map(([x, y]) => [x - 2, y - 1]), rgba(BARK[0], 0.5), 1.6, { clip: b });
    const o = [[X(14), -98], [X(58), -100], [X(46), -70], [X(27), -42], [X(30), -4], [X(6), -2], [X(8), -44], [X(6), -78]];
    const c = P.add(smooth(o, 6), lin(0, -100, 0, 0, [[0, MOSS[2]], [0.6, MOSS[3]], [1, MOSS[4]]]), true, { lw: 2.2, lc: INK });
    for (const d of [0, 1, 2, 3]) P.stroke(cr([[X(20 + d * 10), -98], [X(14 + d * 6), -64], [X(11 + d * 4), -40], [X(9 + d * 5), -4]], false, 7), rgba(d % 2 ? MOSS[1] : MOSS[4], 0.5), 2.4, { clip: c });
    clumps(P, c, [Math.min(X(8), X(56)), -100, Math.max(X(8), X(56)), -58], 16, 5 + s, { r: [3, 5.6], a: 0.6 });
    P.stroke([[X(6), -42], [X(30), -40]], INK, 6);
    P.stroke([[X(6), -42], [X(30), -40]], '#e8b060', 3);
    leaves(P, X(70), -98, 46, 22, 5 + s, { s: 0.7 });
  }
  const W1 = wordWidth('SAD POETRY READINGS', 13.4) + 24;
  const m = w / 2;
  for (const d of [-1, 1]) { P.stroke([[m + d * 92, -105], [m + d * 88, -96]], INK, 4); P.stroke([[m + d * 92, -105], [m + d * 88, -96]], '#c89a5e', 2); }
  slab(P, m - W1 / 2, -110, W1, 40, 9);
  word(P, 'SAD POETRY READINGS', m, -91.4, 13.4, 2);
  word(P, 'NIGHTLY', m, -75.6, 10.4, 7, { C: ['#ffffff', '#f4e07a', '#dcb04c', '#a4703c', '#5c3c40'], tufts: false });
}, O);
export const lectern = () => piece('sm:lectern', [-24, -54, 24, 10], (P) => {
  stick(P, [0, 4], [0, -32], 6);
  P.add(poly([[-9, 3], [9, 3], [5, -3], [-5, -3]]), WOOD[2], true, { lw: 2, lc: INK });
  P.add(poly([[-16, -32], [16, -32], [13, -40], [-13, -40]]), WOOD[1], true, { lw: 2.2, lc: INK });
  for (const s of [-1, 1]) {
    const p = P.add(poly(cr([[0, -35], [s * 7, -38], [s * 14, -35], [s * 13, -44], [s * 6, -47], [0, -44]], true, 3)), '#fffaf0', true, { lw: 1.8, lc: INK });
    for (const y of [-43, -40.4]) P.stroke([[s * 3, y], [s * 11, y]], rgba('#7a78a8', 0.8), 0.9, { clip: p });
  }
  cushion(P, -8, 2, 7, 5, 2, { lw: 1.8 });
}, O);
// a toadstool to sit on, with a jug of water on it, and a flower that's been listening
export const stool = () => piece('sm:stool', [-20, -46, 20, 10], (P) => {
  P.add(poly(cr([[-4, 4], [-3, -10], [3, -10], [4, 4]], false, 4)), FUNG[0], true, { lw: 2, lc: INK });
  const b = P.add(poly(cr([[-15, -9], [-11, -18], [0, -21], [11, -18], [15, -9], [0, -7]], true, 5)), lin(-15, 0, 15, 0, [[0, FUNG[2]], [1, FUNG[3]]]), true, { lw: 2.2, lc: INK });
  for (const [x, y, r] of [[-7, -14, 2.4], [3, -17, 2], [9, -12, 2]]) P.detail(ell(x, y, r, r * 0.8), FUNG[0], { clip: b });
  const j = P.add(poly(cr([[-5, -20], [-6, -28], [-3, -34], [4, -34], [6, -28], [5, -20]], true, 4)), '#cfe8f4', true, { lw: 1.8, lc: INK });
  P.detail(rect(-7, -27, 14, 8), '#8ac4e4', { clip: j });
  P.stroke(cr([[1, -26], [2, -38], [9, -39], [11, -32]], false, 5), LEAF[2], 1.6);
  for (let k = 0; k < 5; k++) P.detail(ell(11 + Math.cos(k * 1.26) * 2.6, -30 + Math.sin(k * 1.26) * 2.4, 2, 1.8), '#c8a8f0');
  P.detail(ell(11, -30, 1.4, 1.4), '#ffe08a');
}, O);
// a page of it, turning: (0, 0) the spine
export const page = () => piece('sm:page', [-6, -14, 14, 4], (P) => { const p = P.add(poly([[0, 0], [11, -1], [10, -9], [0, -8]]), '#fffaf0', true, { lw: 1.4, lc: INK }); P.stroke([[2, -5], [8, -5.6]], rgba('#7a78a8', 0.8), 0.8, { clip: p }); }, O);
// the hankies: please take one
export const tissues = () => piece('sm:tissues', [-26, -48, 26, 12], (P) => {
  P.add(poly(cr([[-6, 6], [-4, -16], [4, -16], [6, 6]], false, 5)), lin(-6, 0, 6, 0, [[0, FUNG[0]], [1, FUNG[1]]]), true, { lw: 2.2, lc: INK });
  const c = P.add(poly(cr([[-17, -14], [-13, -22], [0, -25], [13, -22], [17, -14], [0, -11]], true, 5)), lin(-17, 0, 17, 0, [[0, '#f49ab0'], [1, '#b8567e']]), true, { lw: 2.4, lc: INK });
  for (const [x, y] of [[-9, -18], [10, -17]]) P.detail(ell(x, y, 2.4, 1.8), '#ffe4ea', { clip: c });
  const b = P.add(poly([[-10, -23], [10, -23], [9, -34], [-9, -34]]), lin(0, -34, 0, -23, [[0, '#a8c0f4'], [1, '#7c8cd4']]), true, { lw: 2.2, lc: INK });
  P.detail(ell(0, -28, 4.6, 3.2), '#ffffff', { clip: b });
  P.detail(poly([[0, -31], [-2, -28], [0, -26], [2, -28]]), '#7cb4e8', { clip: b });
  P.stroke([[-5, -34], [5, -34]], INK, 2.4);
  cushion(P, 8, 3, 9, 6, 3, { lw: 1.8 });
}, O);
export const tissue = () => piece('sm:tissue', [-12, -18, 12, 4], (P) => { const b = P.add(poly(cr([[-4, 1], [-8, -8], [-3, -12], [1, -9], [6, -14], [8, -6], [4, 1]], true, 4)), lin(-8, 0, 8, 0, [[0, LINEN[0]], [1, LINEN[2]]]), true, { lw: 1.8, lc: INK }); P.stroke([[0, 0], [-1, -9]], rgba(LINEN[3], 0.6), 1.2, { clip: b }); }, O);

// ---------- light ----------
export const jar = () => piece('sm:jar', [-14, -34, 14, 22], (P) => {
  P.stroke([[0, -32], [0, -10]], INK, 3);
  P.stroke([[0, -32], [0, -10]], '#c89a5e', 1.4);
  const b = P.add(soft(-8, -6, 16, 20, 5), lin(-8, 0, 8, 0, [[0, '#f4fff0'], [0.5, '#cdeedc'], [1, '#9cccc4']]), true, { lw: 2.2, lc: INK });
  P.detail(ell(0, 12, 8, 3), MOSS[2], { clip: b });
  P.stroke([[-5, -2], [-5, 8]], '#ffffff', 1.8, { clip: b });
  P.add(soft(-7, -11, 14, 6, 2), WOOD[1], true, { lw: 2, lc: INK });
}, O);
export const cap = () => piece('sm:cap', [-14, -20, 14, 10], (P) => {
  P.add(poly(cr([[-3, 8], [-2, -6], [2, -6], [3, 8]], false, 4)), '#fff4dc', true, { lw: 1.8, lc: INK });
  const b = P.add(poly(cr([[-10, -4], [-7, -12], [0, -15], [7, -12], [10, -4], [0, -2]], true, 5)), lin(-10, 0, 10, 0, [[0, '#fff0b4'], [1, '#f4b45c']]), true, { lw: 2, lc: INK });
  P.detail(ell(-3, -10, 3, 2), '#ffffff', { clip: b });
}, O);
// a small hanky on the line, pegged at (0, 0)
const HUES = ['#ffd6e0', '#dce4ff', '#fff0c4', '#d4f4e4'];
export const pegged = (k) => piece(`sm:pegged:${k}`, [-16, -8, 16, 30], (P) => {
  const b = P.add(poly(cr([[-9, 0], [9, 0], [10, 12], [8, 22], [0, 20], [-8, 23], [-10, 12]], true, 4)), lin(-10, 0, 10, 14, [[0, '#ffffff'], [1, HUES[k]]]), true, { lw: 2, lc: INK });
  P.stroke(cr([[-8, 17], [0, 15], [8, 17]], false, 4), mixHex(HUES[k], '#7a6ab0', 0.4), 1.6, { clip: b });
  P.stroke([[-3, 2], [-4, 14]], rgba('#8a94c8', 0.4), 1.6, { clip: b });
  for (const s of [-1, 1]) P.add(rect(s * 7 - 1.4, -4, 2.8, 7), WOOD[1], true, { lw: 1.2, lc: INK });
}, O);
// one cushion of moss, to be stepped on: (0, 0) its foot
export const pad = (seed) => piece(`sm:pad:${seed}`, [-36, -36, 36, 12], (P) => { cushion(P, 0, 2, 23, 17, seed); stalks(P, 4, -14, 4, seed, { w: 24 }); }, O);
// moss that's grown over somebody's toes, more and more of it: (0, 0) the floor between their feet
export const toes = (k, dusk = 0) => piece(`sm:toes:${k}:${dusk}`, [-26, -26, 26, 2], (P) => {
  const C = MOSS.map((c) => (dusk ? mixHex(c, '#1a2a5c', 0.56) : c));
  const all = k < 2 ? [[-9, 7 + k * 2, 5 + k * 2], [8, 7 + k * 2, 4 + k * 2], [0, 6 + k * 2, 3.4 + k * 2]] : [[-12, 9, 8], [11, 9, 7.4], [0, 9, 6]];
  for (const [x, w, h] of all) cushion(P, x, 5, w, h + 3, 3 + x, { lw: 1.6, C });
  if (k) for (const s of k > 1 ? [-1, 1] : [1]) stalks(P, s * 15, -2, 2, 4 + s, { w: 7, h: [4, 7] });
}, O);
