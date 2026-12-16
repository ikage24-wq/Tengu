// The Gilded Kettle's room itself: the inn is a kettle (render/coinbridge/east.js), so its inside is one too. A beaten
// copper dome overhead, a timber rib where it meets the plaster, a stair up round the wall to the rooms, the door out
// under the landing, and a nook beneath the stair for cards. Everything here is in the room's own units, which are the
// map's (data/maps/coin_inn.js: 640 x 372, the floor people walk on at y 344, the wall's foot at WALL).
import { piece, cr, poly, ell, lin, rad, rgba, mixHex, lerp, ribbon } from '../bossart/kit.js';
import { SOFT, STONE, COPPER, GOLD, WOOD, IRON, PLASTER, hash, rect, soft, voussoirs, coinWord, beam, planksDown } from '../coinbridge/paint.js';

export const WALL = 314; // where the wall meets the floor
// the inn's painted panelling: the town's teal, quieter, so a hero in front of it wins
export const PANEL = ['#d3ece0', '#93c4b6', '#6ba39e', '#4d7f88', '#446676'];
const CREAM = ['#fffaea', '#fdeccb', '#f2d0a4', '#d8a488', '#a6827a'];
const FLOOR = ['#f6cd98', '#dca170', '#c4855f', '#96604f', '#784a4c'];

// the dome's line over the wall
const DOME = { x: 316, a: 336, h: 192, y: 240, p: 2.6 };
export const dome = (x, e = 0) => DOME.y - (DOME.h + e) * (1 - Math.min(1, Math.abs(x - DOME.x) / (DOME.a + e)) ** DOME.p) ** (1 / DOME.p);
const domeLine = (e, step = 8) => Array.from({ length: Math.floor(660 / step) + 1 }, (_, k) => [-10 + k * step, dome(-10 + k * step, e)]);

export const DOOR = { x: 60, pane: [60, 235, 7.6] };
export const WINDOW = { x: 174, y: 118, r: 25 };
export const LANDING = { y: 182, x: 108 };
const FOOT = [222, 318];
export const LANTERN = [145, 262];
export const TABLE = { x: 162, y: 303, foot: 329 };

export const room = () => piece('gk:room', [0, 0, 640, 480], (P) => {
  // ---------- the copper overhead ----------
  const all = rect(-6, -6, 652, 492);
  P.detail(all, rad(316, 70, 360, [[0, '#f2a27a'], [0.35, '#d97c62'], [0.75, '#a9535a'], [1, '#7e3f54']]));
  // its sheets, fanned out from the flue: every other one a shade deeper, a soft lip where each laps the next
  const fan = (k) => cr([[316 + k * 16, -14], [316 + k * 62, dome(316 + k * 62) * 0.4], [316 + k * 84, dome(316 + k * 84) + 8]], false, 6);
  for (let k = -4; k <= 3; k++) {
    const [a, b] = [fan(k), fan(k + 1)];
    P.detail(poly([...a, ...b.reverse()]), rgba(k % 2 ? COPPER[4] : COPPER[1], 0.2));
    P.stroke(a, rgba(COPPER[4], 0.4), 3.4, { blur: 0.9 });
    P.stroke(a.map(([x, y]) => [x + 2.4, y]), rgba(COPPER[0], 0.32), 1.8, { blur: 0.5 });
  }

  // ---------- the plaster ----------
  const wall = poly([...domeLine(0), [650, WALL + 2], [-10, WALL + 2]]);
  P.detail(wall, lin(0, 48, 0, WALL, [[0, '#fbe3bd'], [0.3, '#fdeccd'], [0.7, '#f7d9b0'], [1, '#e9bc98']]));
  // brushed on by hand: broad soft patches, a lighter one and a deeper one by turns
  for (let k = 0; k < 14; k++) P.detail(ell(24 + k * 46, 110 + 110 * hash(k * 2.3), 40 + 22 * hash(k), 18 + 12 * hash(k + 4), (hash(k * 5) - 0.5) * 0.5), rgba(k % 2 ? CREAM[0] : CREAM[2], 0.3), { clip: wall, blur: 7 });
  // ...gone in two places to the town's own stone
  for (const [x, y, w] of [[206, 194, 21], [216, 205, 16], [198, 205, 16], [209, 216, 20], [611, 184, 20], [603, 195, 17], [622, 195, 20], [612, 206, 18]]) {
    const b = P.detail(soft(x, y, w, 9.6, 2), lin(0, y, 0, y + 9.6, [[0, rgba('#fff0cc', 0.75)], [1, rgba('#e4b48a', 0.7)]]), { clip: wall });
    P.stroke([[x + 2, y + 1.2], [x + w - 3, y + 1.2]], rgba('#ffffff', 0.5), 1.1, { clip: b });
    P.stroke([[x + 2, y + 9.4], [x + w - 1, y + 9.4], [x + w - 0.4, y + 2]], rgba('#b87c6c', 0.4), 1.1, { clip: b });
  }
  // the dome's shade on it, and the light the fire throws up the middle
  P.detail(poly([...domeLine(0), ...domeLine(-26).reverse()]), rgba('#a2546c', 0.3), { clip: wall, blur: 7 });
  P.detail(rect(124, 34, 380, 220), rad(314, 224, 190, [[0, rgba('#ffc46a', 0.5)], [1, rgba('#ffc46a', 0)]]), { clip: wall });
  for (const [x0, x1] of [[-10, 60], [650, 572]]) P.detail(rect(Math.min(x0, x1), 60, Math.abs(x1 - x0), 260), lin(x0, 0, x1, 0, [[0, rgba('#8e5a62', 0.42)], [1, rgba('#8e5a62', 0)]]), { clip: wall });

  // the timber rib between the two
  const rib = P.detail(poly([...domeLine(5), ...domeLine(-5).reverse()]), lin(0, 40, 0, 240, [[0, WOOD[1]], [0.5, mixHex(WOOD[1], WOOD[2], 0.7)], [1, WOOD[3]]]));
  P.stroke(domeLine(3.2), rgba(WOOD[0], 0.75), 1.6, { clip: rib });
  P.stroke(domeLine(-3.6), rgba(WOOD[4], 0.55), 2.4, { clip: rib });
  P.stroke(domeLine(0.2), rgba(WOOD[3], 0.35), 1, { clip: rib });

  // ---------- the panelling ----------
  const pan = P.detail(rect(-6, 252, 652, 64), lin(0, 252, 0, 316, [[0, PANEL[1]], [1, PANEL[2]]]));
  for (let x = -8, k = 0; x < 640; x += 24, k++) {
    P.detail(rect(x, 252, 24, 64), rgba(hash(k * 3.1) > 0.5 ? PANEL[0] : PANEL[3], 0.16 * hash(k * 1.7)), { clip: pan });
    P.stroke([[x, 256], [x, 316]], rgba(PANEL[4], 0.5), 1.3, { clip: pan });
    P.stroke([[x + 1.5, 256], [x + 1.5, 316]], rgba(PANEL[0], 0.5), 1, { clip: pan });
  }
  P.detail(rect(-6, 256, 652, 7), lin(0, 256, 0, 263, [[0, rgba(PANEL[4], 0.5)], [1, rgba(PANEL[4], 0)]]));
  const cap = P.detail(rect(-6, 248, 652, 8), lin(0, 248, 0, 256, [[0, '#f8d09c'], [0.5, WOOD[1]], [1, WOOD[2]]]));
  P.stroke([[-6, 249.4], [646, 249.4]], rgba('#fff0cc', 0.7), 1.2, { clip: cap });
  P.detail(rect(-6, 306, 652, 10), lin(0, 306, 0, 316, [[0, mixHex(WOOD[1], WOOD[2], 0.5)], [0.3, WOOD[2]], [1, WOOD[3]]]));
  P.stroke([[-6, 306.8], [646, 306.8]], rgba(WOOD[0], 0.7), 1.1);

  // ---------- the floor: broad old boards, wider as they come to you ----------
  const fl = P.detail(rect(-6, WALL + 1, 652, 172), lin(0, WALL, 0, 480, [[0, mixHex(FLOOR[1], FLOOR[2], 0.7)], [0.16, FLOOR[1]], [0.36, mixHex(FLOOR[1], FLOOR[0], 0.3)], [1, mixHex(FLOOR[1], FLOOR[2], 0.8)]]));
  const rows = [WALL + 1, 322, 332, 345, 361, 380, 403, 430, 462, 500];
  for (let r = 0; r < rows.length - 1; r++) {
    const [y0, y1] = [rows[r], rows[r + 1]];
    for (let x = -60 - 130 * hash(r * 2.7), k = 0; x < 650; k++) {
      const w = 120 + 90 * hash(r * 5.3 + k * 2.9);
      const t = hash(r * 7.1 + k * 3.7);
      const fan = (X, y) => X + (X - 316) * (y - y0) * 0.0035;
      const b = poly([[fan(x, y0), y0], [fan(x + w, y0), y0], [fan(x + w, y1), y1], [fan(x, y1), y1]]);
      P.detail(b, rgba(t > 0.5 ? FLOOR[0] : FLOOR[2], 0.1 + 0.26 * Math.abs(t - 0.5) * 2), { clip: fl });
      P.stroke([[fan(x, y0), y0 + 0.6], [fan(x, y1), y1 - 0.6]], rgba(FLOOR[3], 0.55), 1.1, { clip: fl });
      // a line or two of grain along it
      const g = y0 + (y1 - y0) * (0.35 + 0.35 * hash(k + r * 4));
      P.stroke(cr([[x + w * 0.16, g], [x + w * 0.4, g + 0.9], [x + w * 0.66, g - 0.4]], false, 5), rgba(FLOOR[3], 0.26), 1, { clip: fl });
      x += w;
    }
    if (r) {
      P.stroke([[-6, y0], [646, y0]], rgba(FLOOR[3], 0.6), 1.3, { clip: fl });
      P.stroke([[-6, y0 + 1.5], [646, y0 + 1.5]], rgba(FLOOR[0], 0.5), 1, { clip: fl });
    }
  }
  P.detail(rect(-6, WALL + 1, 652, 12), lin(0, WALL + 1, 0, WALL + 13, [[0, rgba('#5e3a4a', 0.46)], [1, rgba('#5e3a4a', 0)]]));
}, { ...SOFT, lw: 1 });

// The evening coming in: a plum dusk over the whole room, thinnest round each of its `lamps` (the map's own
// list), and none of it on what's outside its `windows`.
export const evening = (lamps, windows) => piece('gk:evening', [0, 0, 640, 480], (P) => {
  P.detail(rect(-6, -6, 652, 492), lin(0, 40, 0, 400, [[0, 'rgba(44,30,92,0.6)'], [0.6, 'rgba(56,34,92,0.5)'], [1, 'rgba(48,28,84,0.56)']]));
  for (const { x, y } of lamps) P.detail(ell(x, y, 130, 130), rad(x, y, 130, [[0, 'rgba(0,0,0,0.8)'], [0.4, 'rgba(0,0,0,0.42)'], [1, 'rgba(0,0,0,0)']]), { comp: 'destination-out' });
  for (const [x, y, r] of windows) P.detail(ell(x, y, r, r), 'rgba(0,0,0,0.85)', { comp: 'destination-out' });
}, SOFT);

// ---------- a round window, as outside: four panes in a copper ring ----------
// What's through it is the town it stands in: its roofs, and the bridge's arch going off half way (`night`: after dark).
export const pane = (r, night, seed = 1) => piece(`gk:pane:${r}:${night ? 1 : 0}:${seed}`, [-r - 8, -r - 8, r + 8, r + 8], (P) => {
  const R = r + 5;
  P.add(ell(0, 0, R, R), lin(-r, -r, r, r, [[0, '#ffe0b0'], [0.4, COPPER[1]], [0.75, COPPER[2]], [1, COPPER[3]]]), true, { lw: 1.7 });
  P.detail(ell(0, 0, r + 1.4, r + 1.4), rgba(COPPER[4], 0.6));
  const g = P.detail(ell(0, 0, r, r), night ? lin(0, -r, 0, r, [[0, '#33366e'], [0.6, '#5a558e'], [1, '#8c6f98']]) : lin(0, -r, 0, r, [[0, '#8fd0ee'], [0.6, '#c4e8f0'], [1, '#fff0cc']]));
  if (r > 12) {
    const C = night ? ['#6a6298', '#4c4884', '#3d3b74'] : ['#f6dcc0', '#e6b49c', '#c88c84'];
    const roof = night ? '#47649a' : '#86c8b8';
    const q = (pts) => poly(pts.map(([x, y]) => [x * r, y * r]));
    const lamp = (x, y) => P.detail(soft(x * r - 1.7, y * r - 2.4, 3.4, 4.8, 1.4), night ? '#ffdc90' : '#a87080', { clip: g });
    // (one moon, so only the window on the stair has it)
    if (night && seed % 2) P.detail(ell(r * 0.46, -r * 0.5, r * 0.19, r * 0.19), '#fff4cc', { clip: g });
    if (!night) P.detail(poly(cr([[-0.9, -0.3], [-0.6, -0.52], [-0.3, -0.5], [-0.06, -0.62], [0.16, -0.4], [0.3, -0.28]].map(([x, y]) => [(seed % 2 ? x : -x) * r, y * r]), true, 5)), rgba('#ffffff', 0.85), { clip: g, blur: 0.9 });
    if (seed % 2) {
      // down the street: a tall house with a stepped gable, its neighbour's green copper dome
      P.detail(q([[0.12, 1.1], [0.12, 0.4], ...cr([[0.12, 0.4], [0.2, 0.16], [0.46, 0.02], [0.72, 0.16], [0.8, 0.4]], false, 4), [0.8, 1.1]]), roof, { clip: g });
      P.stroke([[r * 0.46, r * 0.04], [r * 0.46, -r * 0.14]], roof, 1.6, { clip: g });
      P.detail(q([[0.06, 1.1], [0.06, 0.44], [0.88, 0.44], [0.88, 1.1]]), C[1], { clip: g });
      P.detail(q([[-0.94, 1.1], [-0.94, 0.28], [-0.78, 0.28], [-0.78, 0.08], [-0.62, 0.08], [-0.62, -0.12], [-0.4, -0.12], [-0.4, 0.08], [-0.24, 0.08], [-0.24, 0.28], [-0.08, 0.28], [-0.08, 1.1]]), C[0], { clip: g });
      lamp(-0.51, 0.34);
      lamp(0.46, 0.66);
    } else {
      // over the river: the bridge's one finished arch, and the tower at its end
      P.detail(q([[-1.1, 1.1], [-1.1, 0.34], [1.1, 0.34], [1.1, 1.1], [0.66, 1.1], ...cr([[0.66, 1.1], [0.56, 0.78], [0.1, 0.56], [-0.36, 0.78], [-0.46, 1.1]], false, 4)]), C[1], { clip: g });
      P.detail(q([[0.36, 0.36], [0.36, -0.2], [0.74, -0.2], [0.74, 0.36]]), C[0], { clip: g });
      P.detail(q([[0.28, -0.18], [0.55, -0.62], [0.82, -0.18]]), roof, { clip: g });
      P.detail(q([[-1.1, 0.34], [1.1, 0.34], [1.1, 0.42], [-1.1, 0.42]]), C[2], { clip: g });
      lamp(0.55, 0.04);
    }
  }
  const bar = mixHex(COPPER[2], COPPER[3], 0.5);
  P.stroke([[0, -r], [0, r]], bar, r > 12 ? 2.6 : 1.6, { clip: g });
  P.stroke([[-r, 0], [r, 0]], bar, r > 12 ? 2.6 : 1.6, { clip: g });
  P.detail(poly([[-r * 0.9, r * 0.1], [-r * 0.4, r * 0.1], [r * 0.45, -r], [0, -r]]), rgba('#ffffff', night ? 0.12 : 0.3), { clip: g });
  P.stroke(cr([[-R + 2, -1], [-R * 0.68, -R * 0.62], [-1, -R + 2]], false, 5), rgba('#ffffff', 0.75), 1.5);
}, SOFT);

// ---------- the door out, under the landing ----------
export const door = () => piece('gk:door', [26, 200, 94, 332], (P) => {
  const [x, y] = [60, 236];
  for (const s of [-1, 1]) {
    const p = P.add(rect(x + s * 27 - 5, y, 10, 82), s < 0 ? STONE[1] : mixHex(STONE[1], STONE[2], 0.7), true, { lw: 1.6 });
    for (const yy of [258, 280, 300]) P.stroke([[x + s * 27 - 5, yy], [x + s * 27 + 5, yy]], rgba(STONE[3], 0.5), 1.2, { clip: p });
  }
  voussoirs(P, x, y, 22, 8, 9, { seed: 14, lw: 1.4 });
  const d = new Path2D();
  d.moveTo(x - 22, 318);
  d.lineTo(x - 22, y);
  d.arc(x, y, 22, Math.PI, 0);
  d.lineTo(x + 22, 318);
  d.closePath();
  P.add(d, WOOD[1], true, { lw: 1.6 });
  planksDown(P, d, x - 22, y - 24, x + 22, 318, 8.8, WOOD, 3);
  P.detail(poly([[x - 22, y - 24], [x + 22, y - 24], [x + 22, y - 8], [x - 22, y - 8]]), rgba(WOOD[4], 0.24), { clip: d, blur: 3 });
  for (const yy of [256, 296]) {
    const s = P.detail(poly(ribbon([[x - 23, yy], [x - 4, yy], [x + 9, yy]], (u) => 4.6 - 2.4 * u, { n: 4 })), IRON[2], { clip: d });
    P.stroke([[x - 22, yy - 1.1], [x + 4, yy - 0.8]], rgba(IRON[0], 0.7), 1, { clip: s });
  }
  P.add(ell(x + 15, 278, 2.8, 2.8), GOLD[1], true, { lw: 1.1 });
  P.detail(ell(x + 14.2, 277.2, 1, 1), '#ffffff');
  // the mat, worn pale down the middle
  const m = P.add(poly([[38, 319], [82, 319], [87, 327], [33, 327]]), lin(0, 319, 0, 327, [[0, '#b8506a'], [1, '#d8707c']]), true, { lw: 1.2 });
  P.detail(ell(60, 323, 15, 3), rgba('#f4b8a8', 0.6), { clip: m, blur: 1 });
  for (const s of [0, 1]) P.stroke([[lerp(41, 79, s), 319], [lerp(37, 83, s), 327]], rgba('#ffe0b8', 0.85), 1.5, { clip: m });
}, SOFT);

// ---------- the rooms upstairs ----------
export const updoor = () => piece('gk:updoor', [52, 108, 120, 186], (P) => {
  const x = 86;
  const arch = (w, top, foot) => {
    const p = new Path2D();
    p.moveTo(x - w, foot);
    p.lineTo(x - w, top + w);
    p.arc(x, top + w, w, Math.PI, 0);
    p.lineTo(x + w, foot);
    p.closePath();
    return p;
  };
  P.add(arch(16, 130, 184), lin(x - 16, 0, x + 16, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.5 });
  const d = P.detail(arch(12.5, 133.5, 184), lin(0, 134, 0, 184, [[0, PLASTER.wine[3]], [1, mixHex(PLASTER.wine[2], PLASTER.wine[3], 0.4)]]));
  for (const q of [-4.2, 4.2]) P.stroke([[x + q, 134], [x + q, 184]], rgba(PLASTER.wine[4], 0.6), 1.2, { clip: d });
  P.detail(poly([[x - 13, 133], [x - 4, 133], [x - 8, 184], [x - 13, 184]]), rgba('#ffd0c8', 0.22), { clip: d });
  P.detail(ell(x + 8, 163, 1.7, 1.7), GOLD[1]);
  // the sign over it, struck in coins like every word in town
  const b = P.add(soft(x - 30, 114.4, 60, 14, 4), lin(0, 114, 0, 129, [[0, PLASTER.teal[3]], [1, PLASTER.teal[4]]]), true, { lw: 1.4 });
  P.stroke([[x - 27, 116], [x + 26, 116]], rgba('#ffffff', 0.45), 1, { clip: b });
  coinWord(P, 'ROOMS', x, 121.4, 5.4, { seed: 3, jig: 0.2 });
}, SOFT);

// ---------- the stair, its landing, and the nook under it ----------
export const STEPS = 9;
const step = (k) => [lerp(LANDING.x, FOOT[0] - 4, k / STEPS), lerp(LANDING.y, FOOT[1], k / STEPS)];
export const stair = () => piece('gk:stair', [-4, 140, 232, 324], (P) => {
  const X = LANDING.x;
  // the nook: panelled dark, lit by its own lantern
  const n = P.detail(poly([[X, 201], [FOOT[0] - 18, FOOT[1] + 2], [X, FOOT[1] + 2]]), lin(0, 200, 0, 318, [[0, '#6a4658'], [0.6, '#8a5c5e'], [1, '#7a4e58']]));
  for (let x = X + 12, k = 0; x < FOOT[0]; x += 14, k++) {
    P.stroke([[x, 190], [x, 309]], rgba('#4e3450', 0.5), 1.3, { clip: n });
    P.stroke([[x + 1.4, 190], [x + 1.4, 309]], rgba('#c08a78', 0.36), 1, { clip: n });
  }
  P.detail(ell(LANTERN[0], LANTERN[1] + 12, 62, 62), rad(LANTERN[0], LANTERN[1] + 12, 62, [[0, rgba('#ffcc74', 0.75)], [0.5, rgba('#f8a860', 0.3)], [1, rgba('#f8a860', 0)]]), { clip: n });
  P.detail(poly([[X, 310], [FOOT[0], 310], [FOOT[0], 318], [X, 318]]), WOOD[3], { clip: n });
  // its side: a broad board cut to the steps, rose carpet over the treads
  const prof = [];
  for (let k = 0; k < STEPS; k++) {
    const [a, b] = [step(k), step(k + 1)];
    prof.push([a[0], b[1]], [b[0], b[1]]);
  }
  const s = P.add(poly([[X - 2, LANDING.y], [X, LANDING.y], ...prof, [FOOT[0] - 4, 320], [FOOT[0] - 20, 320], [X - 2, 205]]), lin(X, 190, X + 60, 290, [[0, WOOD[1]], [1, mixHex(WOOD[1], WOOD[2], 0.7)]]), true, { lw: 1.7 });
  P.stroke([[X - 2, 203], [FOOT[0] - 21, 319]], rgba(WOOD[3], 0.75), 3, { clip: s });
  P.stroke([[X - 2, 198], [FOOT[0] - 16, 320]], rgba(WOOD[0], 0.4), 1.2, { clip: s });
  for (let k = 0; k < STEPS; k++) {
    const [a, b] = [step(k), step(k + 1)];
    P.stroke([[a[0] + 0.8, a[1] + 2], [a[0] + 0.8, b[1]]], rgba(WOOD[3], 0.5), 1.4, { clip: s });
    P.add(soft(a[0] - 2.4, b[1] - 1.2, b[0] - a[0] + 3.4, 3.4, 1.4), WOOD[0], true, { lw: 1.1 });
    P.detail(soft(a[0] + 0.6, b[1] - 2.2, b[0] - a[0] - 1.6, 2.4, 1), '#d8647c');
  }
  // the landing and the post that carries it
  const post = P.add(rect(X - 5, 188, 10, 132), lin(X - 5, 0, X + 5, 0, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.6 });
  P.stroke([[X + 1, 196], [X + 0.4, 316]], rgba(WOOD[3], 0.3), 1, { clip: post });
  P.add(poly(cr([[X - 4, 212], [X - 10, 204], [X - 20, 194], [X - 26, 190], [X - 4, 190]], true, 4)), mixHex(WOOD[1], WOOD[2], 0.6), true, { lw: 1.4 });
  const l = P.add(rect(-8, LANDING.y, X + 14, 11), lin(0, LANDING.y, 0, LANDING.y + 11, [[0, WOOD[0]], [0.3, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.7 });
  P.stroke([[-8, LANDING.y + 1.3], [X + 5, LANDING.y + 1.3]], rgba('#fff0cc', 0.8), 1.3, { clip: l });
  P.stroke([[-8, LANDING.y + 5], [X + 5, LANDING.y + 5]], rgba(WOOD[3], 0.4), 1, { clip: l });
}, SOFT);
// the banister, in front of the upstairs door and whoever's on the stair
export const banister = () => piece('gk:banister', [-4, 144, 234, 324], (P) => {
  const X = LANDING.x;
  const W = ['#ffe4b4', '#e4a86c', '#bc7c54', '#8c584c', WOOD[4]];
  const bal = (x, y0, y1) => {
    const h = y1 - y0;
    const b = P.add(poly(cr([[x - 1.2, y0], [x + 1.2, y0], [x + 1.2, y0 + h * 0.3], [x + 2.1, y0 + h * 0.62], [x + 1.1, y1 - 2], [x + 1.6, y1], [x - 1.6, y1], [x - 1.1, y1 - 2], [x - 2.1, y0 + h * 0.62], [x - 1.2, y0 + h * 0.3]], true, 3)), W[1], true, { lw: 1 });
    P.stroke([[x - 0.8, y0], [x - 1, y1]], rgba(W[0], 0.8), 0.9, { clip: b });
  };
  for (const x of [12, 34, 56, 78, 97]) bal(x, 158, LANDING.y + 1);
  const rail = (k) => lerp(155, 290, k);
  for (let k = 0; k < STEPS; k++) {
    const [a, b] = [step(k), step(k + 1)];
    const x = (a[0] + b[0]) / 2 + 1;
    bal(x, rail((x - X) / (FOOT[0] - X)) + 1, b[1]);
  }
  beam(P, [[-8, 156], [X, 156]], 5, W, { lw: 1.5, grain: false });
  beam(P, [[X, 155], [FOOT[0], 290]], 5, W, { lw: 1.5, grain: false });
  for (const [x, y0, y1] of [[X, 150, 194], [FOOT[0], 283, 320]]) {
    const p = P.add(soft(x - 4, y0, 8, y1 - y0, 1.6), lin(x - 4, 0, x + 4, 0, [[0, W[0]], [0.45, W[1]], [1, W[2]]]), true, { lw: 1.5 });
    P.detail(rect(x - 4, y0 + 7, 8, 2), rgba(W[3], 0.6), { clip: p });
    P.add(ell(x, y0 - 2.6, 4.6, 4.2), rad(x - 1.4, y0 - 4, 6, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]]), true, { lw: 1.4 });
  }
}, SOFT);

// ---------- cards under the stair ----------
export const lantern = () => piece('gk:lantern', [-12, -9, 12, 24], (P) => {
  P.stroke(cr([[-2.6, -6], [0.4, -7], [1.8, -4.6], [0, -2.4], [0, 3]], false, 5), IRON[3], 1.7);
  P.add(poly([[-7, 8], [-2, 2], [2, 2], [7, 8]]), lin(-7, 0, 7, 0, [[0, COPPER[0]], [0.5, COPPER[1]], [1, COPPER[3]]]), true, { lw: 1.3 });
  const g = P.add(poly(cr([[-5.4, 8], [5.4, 8], [6.8, 13], [5, 19], [-5, 19], [-6.8, 13]], true, 4)), rad(0, 14, 9, [[0, '#ffffff'], [0.4, '#fff0a8'], [1, '#ffb24e']]), true, { lw: 1.2 });
  P.stroke([[0, 8], [0, 19]], rgba(COPPER[3], 0.5), 1, { clip: g });
  P.add(soft(-5.6, 18.4, 11.2, 3, 1.2), COPPER[2], true, { lw: 1.1 });
}, SOFT);
export const tableleg = () => piece('gk:tableleg', [TABLE.x - 24, 300, TABLE.x + 24, 336], (P) => {
  const { x, foot } = TABLE;
  P.detail(ell(x, foot, 27, 3.6), rgba('#5e3a4a', 0.34), { blur: 1.6 });
  P.add(poly(cr([[x - 20, foot + 1], [x - 12, foot - 4], [x - 4, foot - 8], [x - 5, 312], [x - 3.4, 304], [x + 3.4, 304], [x + 5, 312], [x + 4, foot - 8], [x + 12, foot - 4], [x + 20, foot + 1], [x + 13, foot + 1], [x, foot - 3], [x - 13, foot + 1]], true, 4)), lin(x - 8, 0, x + 10, 0, [[0, WOOD[1]], [0.5, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.4 });
}, SOFT);
const card = (P, x, y, w, h, a, face) => {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  // (lying on the table: seen low, so its length is squeezed)
  const q = (u, v) => [x + u * w * c - v * h * s, y + (u * w * s + v * h * c) * 0.42];
  const p = P.add(poly([q(-0.5, -0.5), q(0.5, -0.5), q(0.5, 0.5), q(-0.5, 0.5)]), face ? '#fffaf0' : '#d8607a', true, { lw: 0.9 });
  if (face) P.detail(ell(x, y, 1.5, 0.9, a), '#e0506a', { clip: p });
  else P.stroke([q(-0.28, 0), q(0.28, 0)], '#ffe0c0', 0.9, { clip: p });
};
export const tabletop = () => piece('gk:tabletop', [TABLE.x - 44, 288, TABLE.x + 44, 316], (P) => {
  const { x, y } = TABLE;
  P.add(poly(cr([[x - 39, y], [x - 37, y + 5], [x - 20, y + 9.6], [x, y + 11], [x + 20, y + 9.6], [x + 37, y + 5], [x + 39, y], [x, y - 3]], true, 5)), lin(x - 39, 0, x + 39, 0, [[0, WOOD[1]], [0.3, WOOD[0]], [0.6, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.6 });
  const t = P.add(ell(x, y, 39, 7.6), lin(x - 39, 0, x + 39, 0, [[0, '#ffdaa4'], [0.5, '#dc9c64'], [1, '#b0704e']]), true, { lw: 1.6 });
  const f = P.detail(ell(x, y, 35, 6.1), lin(0, y - 6, 0, y + 6, [[0, '#3f8a84'], [1, '#63b49c']]), { clip: t });
  P.detail(ell(x - 2, y, 22, 4), rgba('#fff0a8', 0.36), { clip: f, blur: 2 });
  for (const [dx, dy, a, u] of [[-21, 1, -0.3, 1], [-13, -1.6, 0.1, 1], [-5, 1.4, 0.35, 0], [15, 2.2, -0.2, 0]]) card(P, x + dx, y + dy, 6.6, 9.4, a, u);
  // the pot: two short heaps of the town's coins
  for (const [sx, sy, n] of [[5, y + 0.6, 3], [11, y - 1.4, 2]]) for (let k = 0; k < n; k++) P.add(soft(x + sx - 3.4, sy - 2.2 * (k + 1), 6.8, 2.6, 1.1), k % 2 ? GOLD[1] : GOLD[0], true, { lw: 0.9 });
}, SOFT);
// the ace that isn't hers, honestly: it lives on a clip under the rim
export const ace = () => piece('gk:ace', [-6, -2, 6, 15], (P) => {
  const p = P.add(soft(-4.4, 0, 8.8, 12.4, 1.2), '#fffaf0', true, { lw: 1 });
  P.detail(poly(cr([[0, 10.4], [-2.7, 7.2], [-2.2, 5.2], [0, 6.2], [2.2, 5.2], [2.7, 7.2]], true, 4)), '#e0506a', { clip: p });
}, SOFT);
export const stool = () => piece('gk:stool', [-14, -22, 14, 6], (P) => {
  P.detail(ell(0, 1, 13, 2.8), rgba('#5e3a4a', 0.32), { blur: 1.4 });
  for (const s of [-1, 1]) P.add(poly(ribbon([[s * 5, -14], [s * 9, 1]], (u) => 3.6 - 1 * u, { n: 3 })), s < 0 ? WOOD[1] : WOOD[2], true, { lw: 1.2 });
  P.stroke([[-7, -5.4], [7, -5.4]], WOOD[2], 2);
  P.add(soft(-10, -15.6, 20, 4, 1.8), lin(-10, 0, 10, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.3 });
  const c = P.add(poly(cr([[-10, -15], [-10.6, -18.4], [-5, -20.4], [5, -20.4], [10.6, -18.4], [10, -15]], true, 4)), lin(0, -21, 0, -14, [[0, '#f08c94'], [1, '#c04c6c']]), true, { lw: 1.3 });
  P.stroke(cr([[-8, -18], [-3, -19.2], [3, -19.2]], false, 3), rgba('#ffffff', 0.6), 1.2, { clip: c });
}, SOFT);
