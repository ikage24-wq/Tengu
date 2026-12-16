// What Prismaris keeps in the cave, painted once: everything that makes light, holds it, or has it coming to it. Whatever
// moves (the light itself, above all) is drawn live over these by index.js, from the measures each one gives beside it.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, hash, rect, soft, crystal, cluster, brass, glass, lathePts, word, slate, duck, INK, ROCK, ICE, GOLD, ROSE, MINT, AQUA, VIOLET, BRASS, WOOD, IRON, CLOTH, AGATE, LIGHT, NEON, O, NONE } from './paint.js';

// ---------- the top ----------
// the funnel the daylight falls in: its mouth, its neck
export const FUN = { y: -138, rx: 60, ry: 11, neck: -62, out: -44 };
export const funnel = () => piece('cave:funnel', [-74, -158, 74, 6], (P) => {
  for (const s of [-1, 1]) { const l = P.add(poly(ribbon(cr([[s * 26, -96], [s * 44, -50], [s * 40, -20], [s * 52, 0]], false, 6), () => 3.4, { n: 4 })), BRASS[2], true, { lw: 2 }); P.detail(poly(ribbon(cr([[s * 26 - 1, -96], [s * 44 - 1, -50], [s * 40 - 1, -20]], false, 6), () => 1, { n: 4 })), BRASS[0], { clip: l }); P.add(soft(s * 52 - 9, -5, 18, 6, 2.6), BRASS[3], true, { lw: 1.8 }); }
  brass(P, rect(-9, -70, 18, 71), [-9, 0, 9, 0], { across: true, lw: 2 });
  for (const y of [-58, -30, -8]) brass(P, soft(-12.5, y - 4, 25, 8, 3), [0, y - 4, 0, y + 4]);
  const b = brass(P, poly(cr([[-60, -138], [-50, -116], [-24, -88], [-11, -66], [11, -66], [24, -88], [50, -116], [60, -138]], false, 7)), [-60, 0, 60, 0], { across: true, lw: 2.4 });
  for (const [y, w] of [[-122, 54], [-98, 33], [-80, 18]]) P.stroke(cr([[-w, y], [0, y + w * 0.16], [w, y]], false, 8), rgba(BRASS[4], 0.5), 1.6, { clip: b });
  P.detail(poly(cr([[-50, -126], [-40, -112], [-20, -90], [-12, -76], [-17, -88], [-34, -114], [-42, -128]], true, 5)), rgba('#ffffff', 0.7), { clip: b });
  P.add(ell(0, -138, 63, 13), lin(-60, 0, 60, 0, [[0, BRASS[2]], [0.3, BRASS[0]], [0.6, BRASS[2]], [1, BRASS[3]]]), true, { lw: 2.4 });
  P.detail(ell(0, -137.4, 56, 9.6), '#a8602c');
}, O);

// the bath: [half width, rim's y, how far down the light goes]
export const TUB = { w: 46, rim: -43, tap: [56, -74] };
export const tub = () => piece('cave:tub', [-62, -98, 74, 6], (P) => {
  // the tap that fills it, off a pipe at the back
  P.add(poly(ribbon(cr([[62, 0], [62, -66], [60, -82], [48, -84], [42, -72]], false, 8), () => 4, { n: 4 })), BRASS[2], true, { lw: 2 }); P.stroke(cr([[61, -4], [61, -66], [59, -80], [49, -82]], false, 8), BRASS[0], 1.4);
  P.add(soft(38, -74, 9, 6, 2), BRASS[1], true, { lw: 1.6 });
  for (const s of [-1, 1]) { P.add(poly(cr([[s * 30, -10], [s * 38, -6], [s * 40, 0], [s * 28, 0], [s * 26, -8]], true, 5)), lin(0, -10, 0, 0, [[0, BRASS[1]], [1, BRASS[3]]]), true, { lw: 2 }); P.detail(ell(s * 34, -3, 2.4, 1.6), BRASS[0]); }
  const b = P.add(poly(cr([[-52, -44], [-48, -24], [-36, -9], [0, -6], [36, -9], [48, -24], [54, -46]], false, 8)), lin(0, -46, 0, -6, [[0, '#ffffff'], [0.4, '#eef6f4'], [0.8, '#b4ccd8'], [1, '#7c9cb4']]), true, { lw: 2.4 });
  P.stroke(cr([[-42, -34], [-36, -19], [-22, -13]], false, 6), rgba('#ffffff', 0.95), 3, { clip: b });
  P.stroke(cr([[-30, -8.6], [0, -7], [34, -9], [46, -24]], false, 6), rgba(GOLD[2], 0.5), 5, { clip: b });
  P.add(poly(ribbon([[-55, -45], [-20, -43], [20, -43], [57, -47]], () => 3.2, { n: 8 })), '#ffffff', true, { lw: 2 });
  // a cloth over the end of it
  P.add(poly(cr([[-57, -47], [-44, -47], [-43, -28], [-46, -20], [-53, -23], [-58, -18]], true, 4)), ROSE[1], true, { lw: 1.8 }); for (const y of [-40, -33, -26]) P.stroke([[-57, y], [-44, y]], rgba(ROSE[3], 0.6), 1.6);
}, O);
export const tubduck = () => piece('cave:tubduck', [-15, -13, 14, 9], (P) => duck(P, 0, 0, 8.4), O);
export const lounger = () => piece('cave:lounger', [-40, -44, 40, 4], (P) => {
  for (const x of [-22, 18]) P.add(poly(ribbon([[x - 5, -14], [x + 5, 0]], () => 1.9, { n: 2 })), WOOD[2], true, { lw: 1.6 }), P.add(poly(ribbon([[x + 5, -14], [x - 5, 0]], () => 1.9, { n: 2 })), WOOD[1], true, { lw: 1.6 });
  const b = P.add(poly(ribbon(cr([[-34, -38], [-20, -20], [-8, -15], [32, -15]], false, 7), () => 3.6, { n: 5 })), AQUA[1], true, { lw: 2 });
  for (let k = 0; k < 7; k++) { const q = cr([[-34, -38], [-20, -20], [-8, -15], [32, -15]], false, 7); const [x, y] = q[Math.floor((k + 0.5) * (q.length / 7))]; P.stroke([[x - 1.5, y - 5], [x + 1.5, y + 5]], k % 2 ? '#ffffff' : AQUA[3], 3.6, { clip: b }); }
  P.add(poly(cr([[-37, -42], [-29, -38], [-25, -28], [-32, -30]], true, 4)), '#ffffff', true, { lw: 1.6 });
}, O);
export const PARA = { x: 8, y: -92 };
export const parapole = () => piece('cave:parapole', [-6, -96, 6, 4], (P) => { brass(P, rect(-1.8, -92, 3.6, 92), [-2, 0, 2, 0], { across: true, lw: 1.6 }); P.add(ell(0, -1, 6, 2.6), BRASS[3], true, { lw: 1.5 }); }, O);

// a jar with a whole sky in it: where the glass is
export const JAR = { w: 36, top: -116, foot: -26 };
export const jarShape = () => poly(cr([[-9, JAR.top + 8], [-26, JAR.top + 16], [-35, JAR.top + 40], [-35, -44], [-31, JAR.foot], [31, JAR.foot], [35, -44], [35, JAR.top + 40], [26, JAR.top + 16], [9, JAR.top + 8]], false, 7));
export const jarBack = (say) => piece(`cave:skyjar:${say}`, [-46, -142, 46, 4], (P) => {
  P.add(poly([[-40, 0], [-38, -24], [38, -24], [40, 0]]), lin(-38, 0, 38, 0, [[0, WOOD[2]], [0.3, WOOD[1]], [0.7, WOOD[2]], [1, WOOD[4]]]), true, { lw: 2.2 });
  brass(P, soft(-41, -29, 82, 7, 3), [0, -29, 0, -22], { lw: 2 });
  const s = soft(-33, -20, 66, 16, 3); P.add(s, '#22385a', true, { lw: 1.5 }); word(P, say, 0, -6.6, 10.4);
}, O);
export const jarFront = () => piece('cave:skyjarfront', [-42, -142, 42, -22], (P) => {
  glass(P, jarShape(), [-35, JAR.top + 8, 35, JAR.foot], { body: 0.02 });
  P.add(soft(-10, JAR.top - 6, 20, 15, 3), lin(-10, 0, 10, 0, [[0, '#c89068'], [0.4, '#eec094'], [1, '#8c5c48']]), true, { lw: 2 });
  for (const [x, y] of [[-4, -114], [3, -118], [5, -111]]) P.detail(ell(x, y, 1.3, 0.9), '#7c4c40');
  P.add(poly(ribbon(cr([[-12, JAR.top + 10], [0, JAR.top + 13], [12, JAR.top + 10]], false, 5), () => 2, { n: 3 })), BRASS[1], true, { lw: 1.5 });
}, O);

// ---------- the upper works ----------
// Elowen's candles, on three steps of rock; FLAMES where each wick is
const CANDLES = Array.from({ length: 22 }, (_, i) => { const t = i < 5 ? 2 : i < 13 ? 1 : 0; const [n, i0] = t === 2 ? [5, 0] : t === 1 ? [8, 5] : [9, 13]; const u = (i - i0 + 0.5) / n - 0.5; return { x: u * [184, 128, 70][t] + 5 * (hash(i * 3.7) - 0.5), y: [-13, -33, -55][t], h: 14 + 24 * hash(i * 2.3), w: 4.6 + 3 * hash(i * 5.9), c: ['#fff6e2', '#ffe4c8', '#ffd0d4', '#e8f0d8'][i % 4], k: i }; });
export const FLAMES = CANDLES.map((c) => ({ x: c.x, y: c.y - c.h - 3, k: c.k }));
export const candles = () => piece('cave:candles', [-108, -140, 108, 6], (P) => {
  // the words over them, on two brass hooks
  for (const s of [-1, 1]) P.add(poly(ribbon(cr([[s * 46, -56], [s * 47, -104], [s * 40, -118], [s * 28, -118]], false, 6), () => 2, { n: 4 })), BRASS[2], true, { lw: 1.6 });
  slate(P, ['IOU'], 50, -131, -109, 14);
  for (const [w, y0, y1, n] of [[42, -56, -30, 4], [72, -34, -12, 6], [102, -14, 0, 8]]) {
    const b = P.add(poly(cr([[-w, y1 + 6], [-w + 2, y0 + 4], [-w + 10, y0], [w - 10, y0], [w - 2, y0 + 4], [w, y1 + 6]], false, 4)), lin(0, y0, 0, y1 + 6, [[0, ROCK[1]], [0.5, ROCK[2]], [1, ROCK[3]]]), true, { lw: 2.2 });
    P.detail(rect(-w, y0 - 2, 2 * w, 5), ICE[1], { clip: b });
    for (let k = 0; k < n; k++) P.stroke([[lerp(-w, w, (k + 0.6) / n), y0 + 5], [lerp(-w, w, (k + 0.4) / n), y1 + 4]], rgba(ROCK[4], 0.5), 1.5, { clip: b });
    for (const c of CANDLES) if (Math.abs(c.y - y0 - 1) < 2) {
      const s = P.add(soft(c.x - c.w, c.y - c.h, c.w * 2, c.h + 3, 2.6), lin(c.x - c.w, 0, c.x + c.w, 0, [[0, c.c], [0.5, mixHex(c.c, '#ffffff', 0.6)], [1, mixHex(c.c, '#c88c7c', 0.5)]]), true, { lw: 1.7 });
      P.detail(ell(c.x, c.y - c.h + 1.4, c.w * 0.8, 1.6), rgba('#ffb85c', 0.7), { clip: s });
      for (let d = 0; d < 2; d++) { const x = c.x + c.w * (d ? 0.7 : -0.6); P.add(poly(cr([[x - 1.8, c.y - c.h], [x + 1.8, c.y - c.h], [x + 1.5, c.y - c.h * 0.4], [x, c.y - c.h * 0.26], [x - 1.5, c.y - c.h * 0.4]], true, 4)), mixHex(c.c, '#ffffff', 0.3), true, { lw: 0.9, lc: rgba(INK, 0.5) }); }
      P.detail(poly(cr([[c.x - c.w - 5, c.y + 2], [c.x - c.w, c.y - 2], [c.x + c.w, c.y - 2], [c.x + c.w + 4, c.y + 2]], true, 4)), c.c);
      P.stroke([[c.x, c.y - c.h + 1], [c.x + 0.6, c.y - c.h - 3]], INK, 1.4);
    }
  }
}, O);

// the organ: nine glass pipes in a brass rack, the cut crystal that splits the light in front. ORG[i] = [x, its height, colour]
export const ORG = [[-92, 92, 'rose'], [-69, 122, 'gold'], [-46, 148, 'mint'], [-23, 168, 'aqua'], [0, 178, 'violet'], [23, 168, 'rose'], [46, 148, 'gold'], [69, 122, 'mint'], [92, 92, 'aqua']];
export const ORGW = 8.6;
export const organBack = () => piece('cave:organback', [-122, -214, 122, 6], (P) => {
  // a rack of brass, its top a swoop
  const b = P.add(poly([...cr([[-110, 0], [-110, -84], [-104, -112], [-60, -158], [0, -194], [60, -158], [104, -112], [110, -84], [110, 0]], false, 8)]), lin(0, -190, 0, 0, [[0, '#2c5070'], [1, '#1a3450']]), true, { lw: 2.4 });
  P.detail(ell(0, -60, 90, 80), rgba('#4c80a8', 0.35), { clip: b });
  P.add(poly(ribbon(cr([[-110, -2], [-110, -84], [-104, -112], [-60, -158], [0, -194], [60, -158], [104, -112], [110, -84], [110, -2]], false, 8), () => 4.4, { n: 2 })), BRASS[2], true, { lw: 2 });
  P.stroke(cr([[-112, -20], [-112, -84], [-106, -113], [-61, -161], [0, -197], [58, -162]], false, 8), BRASS[0], 1.6);
  crystal(P, 0, -190, 13, 22, 0, VIOLET, { seed: 3 });
}, O);
export const organFront = () => piece('cave:organfront', [-118, -190, 118, 6], (P) => {
  for (const [x, h] of ORG) {
    glass(P, soft(x - ORGW, -h, ORGW * 2, h - 22, 8), [x - ORGW, -h, x + ORGW, -22], { lw: 1.9 });
    for (const y of [-h * 0.62, -32]) brass(P, soft(x - ORGW - 1.6, y - 3, ORGW * 2 + 3.2, 6, 2), [0, y - 3, 0, y + 3], { lw: 1.6 });
  }
  const d = P.add(poly([[-114, 0], [-110, -27], [110, -27], [114, 0]]), lin(0, -27, 0, 0, [[0, WOOD[1]], [0.5, WOOD[2]], [1, WOOD[4]]]), true, { lw: 2.4 });
  P.stroke([[-108, -24.6], [108, -24.6]], rgba(WOOD[0], 0.9), 1.8, { clip: d });
  for (let k = 0; k < 9; k++) { const x = -92 + k * 23; if (k === 4) continue; P.add(ell(x, -12, 4.6, 4.6), LIGHT[ORG[k][2]][2], true, { lw: 1.5 }); P.detail(ell(x - 1.4, -13.6, 1.5, 1.2), '#ffffff'); }
  // the splitter
  brass(P, soft(-17, -24, 34, 24, 4), [-17, 0, 17, 0], { across: true, lw: 2 });
  P.add(poly([[0, -23], [14, -2], [-14, -2]]), lin(-12, 0, 12, 0, [[0, '#ffffff'], [0.3, ROSE[1]], [0.5, GOLD[1]], [0.7, MINT[1]], [1, VIOLET[1]]]), true, { lw: 1.8 });
  P.stroke([[0, -22], [3, -3]], rgba('#ffffff', 0.9), 1.4);
}, O);

// the mirror ball: its cord, its cap (the ball turns, live)
export const BALLR = 30;
export const ballcap = () => piece('cave:ballcap', [-12, -16, 12, 8], (P) => { brass(P, soft(-9, -6, 18, 10, 3), [-9, 0, 9, 0], { across: true }); P.add(ell(0, -9, 3.6, 4.4), BRASS[1], true, { lw: 1.6 }); P.detail(ell(0, -9, 1.4, 2), INK); }, O);
export const ballshade = () => piece('cave:ballshade', [-BALLR - 4, -BALLR - 4, BALLR + 4, BALLR + 4], (P) => {
  P.detail(ell(0, 0, BALLR, BALLR), rad(-10, -12, BALLR * 1.5, [[0, rgba('#ffffff', 0.5)], [0.3, rgba('#ffffff', 0)], [0.62, rgba('#24406c', 0.1)], [1, rgba('#14244a', 0.72)]]));
  P.stroke(Array.from({ length: 41 }, (_, i) => [Math.cos((i / 40) * TAU) * BALLR, Math.sin((i / 40) * TAU) * BALLR]), INK, 2.2);
}, NONE);

// the thing on the wall: a pale slab to throw it on, a duck on a block, a lamp on three legs
export const SHADE = { slab: [-66, -150, 26, -6], duck: [44, -20], lamp: [80, -34] };
export const shadeslab = () => piece('cave:shadeslab', [-80, -166, 40, 6], (P) => {
  const b = P.add(poly([[-68, 0], [-70, -120], [-52, -148], [-20, -158], [16, -150], [30, -116], [28, 0]]), lin(0, -158, 0, 0, [[0, '#fffdf0'], [0.6, '#f4ecd4'], [1, '#c8ccc4']]), true, { lw: 2.4 });
  P.stroke([[-52, -148], [-48, -118], [-50, 0]], rgba(ICE[3], 0.6), 1.6, { clip: b }); P.stroke([[16, -150], [12, -112], [16, 0]], rgba(ICE[3], 0.6), 1.6, { clip: b }); P.stroke([[-48, -118], [12, -112]], rgba(ICE[3], 0.45), 1.4, { clip: b });
  P.detail(poly([[-68, 0], [-70, -120], [-52, -148], [-48, -118], [-50, 0]]), rgba(ICE[2], 0.6), { clip: b }); P.detail(poly([[28, 0], [30, -116], [16, -150], [12, -112], [16, 0]]), rgba(ICE[3], 0.55), { clip: b });
  cluster(P, -62, 2, 10, 20, -0.2, { seed: 5, n: 4, kind: 'aqua' }); cluster(P, 24, 2, 8, 15, 0.2, { seed: 8, n: 3, kind: 'violet' });
}, O);
export const shadeset = () => piece('cave:shadeset', [30, -48, 98, 4], (P) => {
  P.add(soft(34, -12, 20, 12, 2), WOOD[2], true, { lw: 1.8 }); P.detail(soft(35, -11, 18, 3, 1), WOOD[0]);
  duck(P, 44, -18, 7);
  for (const s of [-9, 1, 10]) P.add(poly(ribbon([[80, -26], [80 + s, 0]], () => 1.5, { n: 2 })), BRASS[3], true, { lw: 1.5 });
  brass(P, poly([[90, -42], [94, -36], [90, -28], [74, -24], [68, -34], [73, -46]]), [0, -46, 0, -24], { lw: 2 });
  P.add(ell(71, -35, 4, 11.4, 0.1), '#fffbe0', true, { lw: 1.8 });
}, O);

// ---------- the middle ----------
// a notice on a post with its own little lamp over it
export const BOARD_ROWS = { 'LIGHTS STAY ON': ['LIGHTS', 'STAY ON'], 'DO NOT PULL': ['DO NOT', 'PULL'] };
export const board = (say) => piece(`cave:board:${say}`, [-54, -134, 54, 6], (P) => {
  P.add(rect(-3, -58, 6, 58), lin(-3, 0, 3, 0, [[0, BRASS[1]], [0.5, BRASS[2]], [1, BRASS[4]]]), true, { lw: 2 }); P.add(ell(0, 0, 11, 4), BRASS[3], true, { lw: 1.8 });
  P.add(poly(ribbon(cr([[0, -104], [0, -122], [14, -128], [24, -122]], false, 6), () => 1.9, { n: 4 })), BRASS[2], true, { lw: 1.6 });
  slate(P, BOARD_ROWS[say] ?? [say], 90, -104, -56, 15);
}, O);
export const boardlamp = () => piece('cave:boardlamp', [-9, -4, 9, 14], (P) => { brass(P, poly([[-3, -3], [3, -3], [7.6, 5], [-7.6, 5]]), [-7, 0, 7, 0], { across: true, lw: 1.6 }); P.add(ell(0, 6.4, 4, 4), '#fffbe0', true, { lw: 1.4 }); }, O);
export const bucket = () => piece('cave:bucket', [-18, -30, 18, 4], (P) => {
  P.stroke(cr([[-12, -18], [-10, -27], [0, -30], [10, -27], [12, -18]], false, 6), INK, 3); P.stroke(cr([[-12, -18], [-10, -27], [0, -30], [10, -27], [12, -18]], false, 6), IRON[1], 1.3);
  const b = P.add(poly([[-13, -20], [13, -20], [10, 0], [-10, 0]]), lin(-13, 0, 13, 0, [[0, IRON[1]], [0.3, IRON[0]], [0.6, IRON[2]], [1, IRON[3]]]), true, { lw: 2 });
  for (const y of [-14, -5]) P.stroke([[-13, y], [13, y]], rgba(IRON[4], 0.7), 1.5, { clip: b });
  P.add(ell(0, -20, 13, 3.4), GOLD[1], true, { lw: 1.8 }); P.detail(ell(0, -20, 10, 2), GOLD[0]);
}, O);

// the tank: a glass belly as big as a house. PROF its outline, half width at each height
export const TANKP = [[26, -262], [27, -240], [62, -222], [110, -180], [128, -122], [118, -66], [88, -30]];
export const tankBack = () => piece('cave:tankback', [-146, -276, 146, 6], (P) => {
  P.add(poly(lathePts(TANKP)), lin(0, -262, 0, -30, [[0, '#2c5676'], [1, '#1c3a58']]), true, { lw: 2.4 });
}, O);
export const tankFront = () => piece('cave:tankfront', [-146, -282, 146, 6], (P) => {
  const b = poly(lathePts(TANKP));
  glass(P, b, [-128, -262, 128, -30], { lw: 2.6, body: 0.05, shine: 0.9 });
  P.stroke(cr([[96, -176], [112, -124], [102, -74]], false, 6), rgba('#ffffff', 0.5), 3, { clip: b });
  // a brass cage round it
  for (const [y, w] of [[-182, 109], [-122, 129], [-66, 119]]) { P.add(poly(ribbon(cr([[-w, y], [-w * 0.6, y + 9], [0, y + 13], [w * 0.6, y + 9], [w, y]], false, 8), () => 3.4, { n: 2 })), lin(-w, 0, w, 0, [[0, BRASS[3]], [0.25, BRASS[0]], [0.5, BRASS[1]], [1, BRASS[4]]]), true, { lw: 1.8 }); }
  for (const s of [-1, 1]) P.add(poly(ribbon(cr([[s * 30, -240], [s * 74, -214], [s * 96, -120], [s * 74, -34]], false, 8), () => 2.8, { n: 3 })), s < 0 ? BRASS[1] : BRASS[3], true, { lw: 1.8 });
  brass(P, soft(-33, -276, 66, 18, 5), [-33, 0, 33, 0], { across: true, lw: 2.2 });
  // what it stands in
  const d = brass(P, poly([[-96, -38], [96, -38], [118, -8], [122, 0], [-122, 0], [-118, -8]]), [-120, 0, 120, 0], { across: true, lw: 2.4 });
  for (let k = 0; k < 9; k++) P.detail(ell(-92 + k * 23, -24, 2.4, 2.4), BRASS[4], { clip: d });
  P.stroke([[-116, -8], [116, -8]], rgba(BRASS[4], 0.6), 2, { clip: d });
  P.add(ell(0, -18, 17, 14), '#22344c', true, { lw: 2 }); P.add(ell(0, -18, 12, 9.6), BRASS[3], true, { lw: 1.6 }); P.detail(ell(0, -18, 6, 4.6), INK);
}, O);
// how light is it? the dial, its needle drawn live
export const GAUGE = { y: -52, r: 23 };
export const gauge = () => piece('cave:gauge', [-32, -84, 32, 6], (P) => {
  P.add(rect(-3, -32, 6, 32), lin(-3, 0, 3, 0, [[0, BRASS[1]], [0.5, BRASS[2]], [1, BRASS[4]]]), true, { lw: 2 }); P.add(soft(-12, -5, 24, 6, 2.6), BRASS[3], true, { lw: 1.8 });
  P.add(ell(0, GAUGE.y, 28, 28), lin(-24, -78, 24, -26, [[0, BRASS[0]], [0.5, BRASS[2]], [1, BRASS[4]]]), true, { lw: 2.2 });
  const f = P.add(ell(0, GAUGE.y, GAUGE.r, GAUGE.r), '#fdf8e6', true, { lw: 1.6 });
  for (let k = 0; k < 5; k++) { const [a0, a1] = [-2.62 + k * 0.42, -2.62 + (k + 1) * 0.42]; const q = (a, r) => [Math.cos(a) * r, GAUGE.y + Math.sin(a) * r]; P.detail(poly([q(a0, 13), q((a0 + a1) / 2, 13.2), q(a1, 13), q(a1, 20), q((a0 + a1) / 2, 20.4), q(a0, 20)]), ['#22345c', '#54569c', '#e8787c', '#ffb44c', '#ffe070'][k], { clip: f }); }
  // a moon at one end of it, a sun at the other
  P.detail(ell(-13, GAUGE.y + 8, 4.4, 4.4), '#4c548c', { clip: f }); P.detail(ell(-11, GAUGE.y + 6.8, 3.9, 3.9), '#fdf8e6', { clip: f });
  P.detail(ell(13, GAUGE.y + 8, 3.2, 3.2), '#f0a02c', { clip: f }); for (let k = 0; k < 8; k++) P.stroke([[13 + Math.cos(k * 0.785) * 4.4, GAUGE.y + 8 + Math.sin(k * 0.785) * 4.4], [13 + Math.cos(k * 0.785) * 6.2, GAUGE.y + 8 + Math.sin(k * 0.785) * 6.2]], '#f0a02c', 1.3, { clip: f });
}, O);

// ---------- the lower works ----------
// his bed. A star on every post, and the count of how often he has looked under it
export const BED = { under: [0, -8], mobile: [34, -128], tally: [-64, -50] };
export const bed = () => piece('cave:bed', [-108, -160, 108, 6], (P) => {
  // the posts and the rail the mobile hangs from
  for (const x of [-88, 88]) { brass(P, rect(x - 3.4, x < 0 ? -146 : -112, 6.8, x < 0 ? 146 : 112), [x - 3, 0, x + 3, 0], { across: true, lw: 2 }); const y = x < 0 ? -150 : -116; P.add(poly(Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 4.4 : 9.4; const a = k * 0.628; return [x + Math.sin(a) * r, y - Math.cos(a) * r]; })), GOLD[1], true, { lw: 1.7 }); }
  P.add(poly(ribbon(cr([[-88, -138], [-40, -150], [0, -148], [34, -138]], false, 8), () => 2, { n: 5 })), BRASS[2], true, { lw: 1.7 });
  // the headboard: a crown
  const h = P.add(poly([[-86, -20], [-86, -88], [-74, -74], [-62, -98], [-48, -74], [-36, -84], [-36, -20]]), lin(0, -98, 0, -20, [[0, VIOLET[1]], [0.5, VIOLET[2]], [1, VIOLET[4]]]), true, { lw: 2.3 });
  for (const [x, y, c] of [[-86, -90, ROSE], [-62, -100, GOLD], [-36, -86, MINT]]) P.add(ell(x, y, 4, 4), c[2], true, { lw: 1.6 });
  P.stroke([[-82, -78], [-82, -24]], rgba('#ffffff', 0.5), 2, { clip: h });
  // under it: a lamp, just in case
  P.detail(rect(-84, -22, 168, 20), '#22345a'); P.detail(ell(0, -8, 80, 15), rgba(GOLD[2], 0.5)); P.detail(ell(0, -7, 40, 11), rgba(GOLD[0], 0.8));
  P.add(soft(-6, -13, 12, 12, 3), '#fffbe0', true, { lw: 1.6 }); P.add(soft(-8, -16, 16, 4, 2), BRASS[2], true, { lw: 1.5 });
  // the bed
  const m = P.add(soft(-84, -44, 170, 24, 8), lin(0, -44, 0, -20, [[0, '#ffffff'], [0.6, '#dceaf0'], [1, '#9cb8cc']]), true, { lw: 2.2 });
  for (let x = -76; x < 84; x += 16) P.stroke([[x, -23], [x + 5, -29]], rgba('#7c9cb8', 0.7), 1.6, { clip: m });
  P.add(poly(cr([[-76, -44], [-78, -58], [-58, -62], [-38, -58], [-38, -44]], true, 5)), lin(0, -62, 0, -44, [[0, '#ffffff'], [1, '#c8dce8']]), true, { lw: 2 }); P.stroke(cr([[-68, -54], [-58, -51], [-48, -54]], false, 4), rgba('#7c9cb8', 0.8), 1.5);
  const q = P.add(poly(cr([[-40, -46], [-30, -56], [10, -58], [60, -55], [86, -50], [92, -30], [88, -15], [60, -11], [20, -14], [-20, -11], [-42, -18]], true, 6)), ROSE[2], true, { lw: 2.3 });
  const cols = [ROSE[2], GOLD[1], AQUA[2], MINT[2], VIOLET[2]];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const [x, y] = [-44 + i * 15.6 + (j % 2) * 1.6, -60 + j * 13]; P.detail(rect(x, y, 15, 12.4), cols[(i * 2 + j * 3) % 5], { clip: q }); P.detail(rect(x, y, 15, 3), rgba('#ffffff', 0.35), { clip: q }); if ((i + j) % 3 === 0) P.detail(ell(x + 7.5, y + 7, 2.6, 2.6), rgba('#ffffff', 0.8), { clip: q }); P.stroke([[x, y + 12.6], [x + 15, y + 12.6]], rgba(INK, 0.28), 0.9, { clip: q }); P.stroke([[x, y], [x, y + 13]], rgba(INK, 0.28), 0.9, { clip: q }); }
  P.detail(poly(cr([[-40, -18], [20, -20], [92, -24], [88, -10], [-30, -8]], true, 4)), rgba('#34204c', 0.24), { clip: q });
}, O);
// what he's chalked up on a slate at the foot of it: how many times he has looked
export const tallies = () => piece('cave:tallies', [-34, -52, 34, 6], (P) => {
  P.add(poly(ribbon([[-14, 0], [-10, -46]], () => 2, { n: 2 })), WOOD[2], true, { lw: 1.6 }); P.add(poly(ribbon([[14, 0], [10, -46]], () => 2, { n: 2 })), WOOD[2], true, { lw: 1.6 });
  P.add(soft(-27, -46, 54, 34, 3), WOOD[1], true, { lw: 2 }); const s = soft(-24, -43, 48, 28, 2); P.detail(s, '#22344c');
  for (let r = 0; r < 2; r++) for (let g = 0; g < 4; g++) { const x = -20 + g * 11; const y = -40 + r * 13; for (let k = 0; k < 4; k++) P.stroke([[x + k * 2.1, y], [x + k * 2.1 + 0.5, y + 8.6]], '#f4fbf4', 1.1, { clip: s }); P.stroke([[x - 1.6, y + 7], [x + 8, y + 1.6]], '#f4fbf4', 1.1, { clip: s }); }
}, O);
export const mobilestar = (k) => piece(`cave:mobile:${k}`, [-9, -9, 9, 9], (P) => { const c = [GOLD, ROSE, AQUA, MINT][k]; if (k === 2) { P.add(poly(cr([[2, -7], [-5, -4], [-6, 3], [1, 7], [6, 5], [0, 2], [-1, -3]], true, 5)), c[1], true, { lw: 1.4 }); return; } P.add(poly(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 3.5 : 7.4; return [Math.sin(i * 0.628) * r, -Math.cos(i * 0.628) * r]; })), c[1], true, { lw: 1.4 }); P.detail(ell(-1.6, -1.6, 1.8, 1.2), '#ffffff'); }, O);

// the bottling line: where the belt is, where the light comes in, where the lids go on
export const LINE = { w: 134, belt: -30, spout: [0, -96], lid: [66, -92], each: 46 };
export const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
export const line = () => piece('cave:line', [-160, -140, 160, 6], (P) => {
  // the frame over the belt
  for (const x of [-24, 92]) brass(P, rect(x - 3, -120, 6, 92), [x - 3, 0, x + 3, 0], { across: true, lw: 2 });
  brass(P, soft(-34, -126, 136, 13, 4), [0, -126, 0, -113], { lw: 2.2 });
  for (let k = 0; k < 6; k++) P.detail(ell(-24 + k * 23, -119.5, 1.9, 1.9), BRASS[4]);
  brass(P, poly([[-12, -114], [12, -114], [5, -98], [-5, -98]]), [-12, 0, 12, 0], { across: true, lw: 2 });
  brass(P, rect(LINE.lid[0] - 3, -114, 6, 12), [LINE.lid[0] - 3, 0, LINE.lid[0] + 3, 0], { across: true, lw: 1.8 });
  // the belt on its legs
  for (const x of [-112, -38, 38, 112]) { P.add(poly(ribbon([[x - 8, -20], [x + 5, 0]], () => 2.4, { n: 2 })), WOOD[3], true, { lw: 1.7 }); P.add(poly(ribbon([[x + 8, -20], [x - 5, 0]], () => 2.4, { n: 2 })), WOOD[2], true, { lw: 1.7 }); }
  P.add(soft(-146, -30, 292, 17, 8.5), IRON[3], true, { lw: 2.3 });
  P.add(rect(-138, -25, 276, 7), lin(0, -25, 0, -18, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.6 });
}, O);
export const roller = () => piece('cave:roller', [-7, -7, 7, 7], (P) => { P.add(ell(0, 0, 5.4, 5.4), BRASS[2], true, { lw: 1.5 }); P.stroke([[-3.4, 0], [3.4, 0]], BRASS[4], 1.2); P.stroke([[0, -3.4], [0, 3.4]], BRASS[4], 1.2); }, O);
// one day's bottle: its back, its front (with which day it is), its lid
export const BOT = { w: 13, h: 36 };
const botShape = () => poly(cr([[-7, -36], [-8, -31], [-13, -25], [-13, -4], [-10, 0], [10, 0], [13, -4], [13, -25], [8, -31], [7, -36]], false, 5));
export const bottle = (d) => piece(`cave:bottle:${d}`, [-18, -42, 18, 4], (P) => { glass(P, botShape(), [-13, -36, 13, 0], { lw: 1.8, body: 0.08 }); const s = soft(-11, -19, 22, 11, 2); P.add(s, d === 'SUN' ? GOLD[0] : '#fdf8ea', true, { lw: 1, lc: rgba(INK, 0.6) }); word(P, d, 0, -10.2, 6.4, { C: d === 'SUN' ? [GOLD[2], GOLD[3], GOLD[4], GOLD[4]] : [IRON[2], IRON[3], IRON[4], IRON[4]], ink: rgba(INK, 0), t: 0.24 }); }, O);
export const lid = () => piece('cave:lid', [-10, -8, 10, 4], (P) => { brass(P, soft(-8, -5, 16, 7, 2), [-8, 0, 8, 0], { across: true, lw: 1.6 }); }, O);
export const ram = () => piece('cave:ram', [-12, -34, 12, 4], (P) => { brass(P, rect(-2.4, -32, 4.8, 28), [-2, 0, 2, 0], { across: true, lw: 1.6 }); P.add(soft(-10, -6, 20, 7, 2.4), IRON[2], true, { lw: 1.8 }); P.detail(soft(-9, -5, 18, 2, 1), IRON[0]); }, O);

// the nightlights that wouldn't do, on their shelves: NIGHTS where each one's glow is
export const NIGHTS = Array.from({ length: 15 }, (_, i) => ({ x: -56 + (i % 5) * 28, y: -18 - Math.floor(i / 5) * 33, k: i, c: ['#ffe070', '#ff9cc0', '#8cecff', '#a4f4b4', '#d0a8ff'][(i * 2 + Math.floor(i / 5)) % 5] }));
export const cabinet = () => piece('cave:cabinet', [-90, -134, 90, 6], (P) => {
  const b = P.add(poly([[-78, 0], [-78, -104], ...cr([[-78, -104], [-60, -110], [-40, -122], [0, -127], [40, -122], [60, -110], [78, -104]], false, 6), [78, -104], [78, 0]]), lin(-78, 0, 78, 0, [[0, WOOD[1]], [0.5, WOOD[2]], [1, WOOD[3]]]), true, { lw: 2.4 });
  for (let j = 0; j < 3; j++) { P.detail(rect(-71, -34 - j * 33, 142, 27), '#263a58', { clip: b }); P.detail(rect(-71, -34 - j * 33, 142, 5), rgba('#101c34', 0.55), { clip: b }); P.stroke([[-72, -6.4 - j * 33], [72, -6.4 - j * 33]], WOOD[0], 2, { clip: b }); for (let i = 1; i < 5; i++) P.detail(rect(-71 + i * 28.4 - 1.6, -34 - j * 33, 3.2, 27), WOOD[2], { clip: b }); }
  P.add(poly(Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 4 : 8.4; return [Math.sin(k * 0.628) * r, -115 - Math.cos(k * 0.628) * r]; })), GOLD[1], true, { lw: 1.6 });
  for (const n of NIGHTS) nightlight(P, n);
}, O);
// moon, star, shell, mushroom, house, cloud, duck, egg, flower, heart, fish, boat, leaf, cat, lantern
function nightlight(P, { x, y, k, c }) {
  const C = [mixHex(c, '#ffffff', 0.7), c, mixHex(c, '#50407c', 0.4)];
  const f = lin(0, y - 10, 0, y + 9, [[0, C[0]], [0.6, C[1]], [1, C[2]]]);
  const o = { lw: 1.4 };
  const add = (pts, n = 5, fill = f) => P.add(poly(cr(pts.map(([a, b]) => [x + a, y + b]), true, n)), fill, true, o);
  P.add(soft(x - 6, y + 7, 12, 4, 1.4), BRASS[3], true, { lw: 1.2 });
  if (k === 0) add([[3, -10], [-6, -6], [-7, 3], [2, 8], [8, 5], [1, 2], [-1, -4]]);
  else if (k === 1) P.add(poly(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 4.6 : 10; return [x + Math.sin(i * 0.628) * r, y - 1 - Math.cos(i * 0.628) * r]; })), f, true, o);
  else if (k === 2) { const s = add([[0, 8], [-9, -1], [-5, -9], [0, -10], [5, -9], [9, -1]]); for (const d of [-5, -2, 2, 5]) P.stroke([[x, y + 7], [x + d, y - 8]], rgba(C[2], 0.8), 1.1, { clip: s }); }
  else if (k === 3) { P.add(soft(x - 3.4, y - 2, 6.8, 10, 3), '#fff6e4', true, o); add([[-10, -1], [-6, -9], [0, -11], [6, -9], [10, -1], [0, 1]]); for (const [a, b] of [[-4, -5], [2, -7], [5, -3]]) P.detail(ell(x + a, y + b, 1.7, 1.4), '#ffffff'); }
  else if (k === 4) { P.add(rect(x - 7, y - 4, 14, 12), f, true, o); P.add(poly([[x - 10, y - 3], [x, y - 12], [x + 10, y - 3]]), C[2], true, o); P.detail(rect(x - 2.4, y, 4.8, 8), '#fffbe0'); }
  else if (k === 5) add([[-9, 5], [-10, -1], [-5, -4], [-2, -9], [4, -7], [9, -2], [9, 5]]);
  else if (k === 6) duck(P, x + 1, y + 1, 7.4, { lw: 1.4 });
  else if (k === 7) add([[0, -11], [-6, -3], [-6, 5], [0, 8], [6, 5], [6, -3]]);
  else if (k === 8) { for (let i = 0; i < 6; i++) P.add(ell(x + Math.cos(i * 1.047) * 5.6, y - 1 + Math.sin(i * 1.047) * 5.6, 4, 3.4), f, true, { lw: 1.1 }); P.detail(ell(x, y - 1, 3, 3), '#fffbe0'); }
  else if (k === 9) add([[0, 8], [-9, -2], [-7, -9], [-2, -9], [0, -6], [2, -9], [7, -9], [9, -2]]);
  else if (k === 10) { add([[-10, 0], [-3, -7], [5, -3], [10, -7], [9, 0], [10, 6], [5, 3], [-3, 6]]); P.detail(ell(x - 5, y - 1.4, 1.2, 1.4), INK); }
  else if (k === 11) { P.add(poly([[x - 9, y + 1], [x + 9, y + 1], [x + 5, y + 8], [x - 5, y + 8]]), C[2], true, o); P.add(poly([[x - 1, y - 11], [x + 8, y - 1], [x - 1, y - 1]]), f, true, o); }
  else if (k === 12) { const s = add([[0, 8], [-7, 0], [-4, -8], [3, -11], [7, -2]]); P.stroke([[x, y + 8], [x + 2, y - 9]], rgba(C[2], 0.9), 1.2, { clip: s }); }
  else if (k === 13) { add([[-8, 7], [-8, -4], [-8, -11], [-3, -7], [3, -7], [8, -11], [8, -4], [8, 7]], 2); for (const d of [-3.4, 3.4]) P.stroke(cr([[x + d - 2, y - 1], [x + d, y + 0.6], [x + d + 2, y - 1]], false, 3), INK, 1.1); }
  else { P.add(soft(x - 6, y - 8, 12, 15, 4), f, true, o); for (const d of [-6, 5]) P.add(rect(x - 5, y - 8 + d + 5, 10, 2.4), BRASS[2], true, { lw: 1 }); }
}

// a piece of somebody else's street: kerb, bench, lamp and all
export const STREET = { lamp: [0, -80] };
export const street = () => piece('cave:street', [-84, -106, 84, 10], (P) => {
  const b = P.add(poly([[-76, 8], [-72, -7], [70, -7], [74, 2], [62, 8], [40, 5], [10, 9], [-30, 5]]), lin(0, -7, 0, 8, [[0, '#e8dcc8'], [0.35, '#b8aca4'], [1, '#6c6878']]), true, { lw: 2.2 });
  for (const x of [-48, -22, 4, 30, 54]) P.stroke([[x, -7], [x - 2, 8]], rgba('#4c4860', 0.7), 1.5, { clip: b }); P.stroke([[-72, -5], [70, -5]], rgba('#ffffff', 0.6), 1.5, { clip: b });
  // the lamp
  P.add(poly([[-7, -7], [-4, -18], [-2.4, -68], [2.4, -68], [4, -18], [7, -7]]), lin(-5, 0, 5, 0, [[0, IRON[1]], [0.4, IRON[2]], [1, IRON[4]]]), true, { lw: 2 });
  for (const y of [-20, -46]) P.add(soft(-5.4, y, 10.8, 4.6, 2), IRON[2], true, { lw: 1.5 });
  P.add(poly([[-8, -70], [8, -70], [11, -90], [-11, -90]]), lin(0, -90, 0, -70, [[0, '#fffbe0'], [1, '#ffd470']]), true, { lw: 2 }); P.stroke([[0, -70], [0, -90]], rgba(INK, 0.6), 1.2);
  P.add(poly([[-13, -90], [0, -102], [13, -90]]), IRON[2], true, { lw: 2 }); P.add(ell(0, -103, 2.6, 2.6), BRASS[1], true, { lw: 1.4 });
  // the bench
  for (const x of [20, 56]) P.add(poly(cr([[x - 3, -7], [x - 2, -20], [x - 4, -36], [x, -36], [x + 2, -20], [x + 2, -7]], true, 3)), IRON[3], true, { lw: 1.7 });
  for (const [y, h] of [[-36, 5], [-29, 5], [-20, 5]]) P.add(soft(13, y, 50, h, 2), lin(0, y, 0, y + h, [[0, MINT[2]], [1, MINT[4]]]), true, { lw: 1.7 });
  // and the bin
  P.add(poly([[-58, -28], [-38, -28], [-41, -7], [-55, -7]]), lin(-58, 0, -38, 0, [[0, IRON[1]], [1, IRON[3]]]), true, { lw: 1.9 }); for (const x of [-53, -48, -43]) P.stroke([[x, -26], [x, -9]], rgba(IRON[4], 0.8), 1.4); P.add(soft(-60, -31, 24, 4.4, 2), IRON[2], true, { lw: 1.6 });
}, O);

// ---------- the bottom ----------
// sunflowers, in a cave. Their box and stalks; each head turns by itself
export const SUNS = [[-62, 58], [-32, 78], [0, 64], [32, 84], [62, 60]];
export const planter = () => piece('cave:planter', [-92, -24, 92, 6], (P) => {
  P.detail(poly(cr([[-80, -14], [-40, -20], [0, -17], [44, -21], [80, -14]], false, 5)), '#4c3440');
  const b = P.add(poly([[-84, -16], [84, -16], [78, 0], [-78, 0]]), lin(0, -16, 0, 0, [[0, CLOTH[2]], [1, CLOTH[4]]]), true, { lw: 2.2 });
  P.add(soft(-88, -20, 176, 7, 3), CLOTH[1], true, { lw: 2 });
  for (let x = -72; x < 80; x += 18) P.detail(poly([[x, -11], [x + 8, -11], [x + 4, -4]]), rgba('#ffffff', 0.5), { clip: b });
}, O);
export const sunleaf = () => piece('cave:sunleaf', [-4, -12, 26, 8], (P) => { P.add(poly(cr([[0, 0], [8, -9], [22, -5], [14, 5]], true, 5)), lin(0, -9, 0, 5, [[0, MINT[2]], [1, MINT[4]]]), true, { lw: 1.5 }); P.stroke([[1, 0], [18, -4]], rgba(MINT[0], 0.7), 1.1); }, O);
export const sunhead = () => piece('cave:sunhead', [-21, -21, 21, 21], (P) => {
  for (let r = 0; r < 2; r++) for (let k = 0; k < 13; k++) { const a = ((k + r * 0.5) / 13) * TAU; const [c, s] = [Math.cos(a), Math.sin(a)]; const l = r ? 15 : 18.5; P.add(poly(cr([[c * 7 - s * 3, s * 7 + c * 3], [c * l * 0.7 - s * 3.2, s * l * 0.7 + c * 3.2], [c * l, s * l], [c * l * 0.7 + s * 3.2, s * l * 0.7 - c * 3.2], [c * 7 + s * 3, s * 7 - c * 3]], true, 3)), r ? GOLD[1] : GOLD[2], true, { lw: 1.1, lc: GOLD[4] }); }
  P.add(ell(0, 0, 9, 9), rad(-2, -2, 11, [[0, '#a8683c'], [0.6, '#744434'], [1, '#48283a']]), true, { lw: 1.5 });
  for (let k = 0; k < 18; k++) { const a = k * 2.4; const r = 1.7 * Math.sqrt(k); P.detail(ell(Math.cos(a) * r, Math.sin(a) * r, 0.9, 0.9), k % 2 ? '#e0a860' : '#5a3038'); }
}, O);
// crates of bottles waiting to be filled
export const empties = () => piece('cave:empties', [-70, -92, 70, 6], (P) => {
  const crate = (x, y) => {
    for (let k = 0; k < 3; k++) { const bx = x - 15 + k * 15; P.add(poly(cr([[bx - 2.6, y - 42], [bx - 5.6, y - 33], [bx - 5.6, y - 10], [bx + 5.6, y - 10], [bx + 5.6, y - 33], [bx + 2.6, y - 42]], false, 4)), lin(bx - 6, 0, bx + 6, 0, [[0, rgba('#e8ffff', 0.85)], [0.4, rgba('#9cccdc', 0.6)], [1, rgba('#5c90ac', 0.85)]]), true, { lw: 1.6 }); P.stroke([[bx - 3, y - 31], [bx - 3, y - 16]], rgba('#ffffff', 0.9), 1.4); }
    const b = P.add(rect(x - 25, y - 24, 50, 24), lin(0, y - 24, 0, y, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 2.1 });
    P.stroke([[x - 25, y - 12], [x + 25, y - 12]], rgba(WOOD[5], 0.8), 1.6, { clip: b }); P.stroke([[x - 24, y - 22.4], [x + 24, y - 22.4]], rgba(WOOD[0], 0.8), 1.4, { clip: b });
    P.detail(ell(x, y - 12, 6, 6), WOOD[4], { clip: b }); for (let k = 0; k < 8; k++) P.stroke([[x + Math.cos(k * 0.785) * 2.6, y - 12 + Math.sin(k * 0.785) * 2.6], [x + Math.cos(k * 0.785) * 5, y - 12 + Math.sin(k * 0.785) * 5]], GOLD[1], 1.1, { clip: b });
  };
  crate(-28, 0); crate(28, 0); crate(-4, -44);
}, O);
export const onebottle = () => piece('cave:onebottle', [-20, -9, 20, 9], (P) => { P.add(poly(cr([[-17, -2.6], [-9, -6], [12, -6], [15, 0], [12, 6], [-9, 6], [-17, 2.6]], false, 4)), lin(0, -6, 0, 6, [[0, rgba('#f0ffff', 0.8)], [0.5, rgba('#9cd0e0', 0.4)], [1, rgba('#5c90ac', 0.8)]]), true, { lw: 1.7 }); P.stroke([[-6, -3], [9, -3]], rgba('#ffffff', 0.95), 1.5); }, O);
// the octopuses' jars on a ledge of their own
export const OURS = [-44, -22, 0, 22, 44];
export const ours = () => piece('cave:ours', [-72, -100, 72, 6], (P) => {
  for (const x of [-30, 30]) P.add(poly(ribbon([[x, -20], [x * 0.94, -72]], () => 1.9, { n: 2 })), WOOD[2], true, { lw: 1.6 });
  slate(P, ['OURS'], 48, -91, -71, 12);
  const b = P.add(poly(cr([[-64, 0], [-60, -14], [-20, -17], [24, -16], [60, -13], [66, 0]], false, 5)), lin(0, -17, 0, 0, [[0, ROCK[1]], [0.5, ROCK[2]], [1, ROCK[4]]]), true, { lw: 2.2 }); P.detail(rect(-70, -19, 140, 6), ICE[1], { clip: b });
  OURS.forEach((x, i) => { const h = 22 + 6 * (i % 2); P.add(soft(x - 8.4, -15 - h, 16.8, h, 4.6), lin(x - 8, 0, x + 8, 0, [[0, rgba('#e8ffff', 0.8)], [0.3, rgba('#2c5a78', 0.75)], [1, rgba('#1c3c5c', 0.9)]]), true, { lw: 1.7 }); P.stroke([[x - 5, -11 - h], [x - 5, -22]], rgba('#ffffff', 0.85), 1.6); P.add(soft(x - 8, -19 - h, 16, 5.4, 2), [ROSE[2], MINT[2], GOLD[2], AQUA[2], VIOLET[2]][i], true, { lw: 1.5 }); });
}, O);
// every lamp he has ever borrowed. HEAP where each one shines: [x, y, reach, colour]
export const HEAP = [[-66, -26, 34, '#ffc94a'], [-22, -36, 36, '#ff9c7c'], [24, -30, 34, '#8cecff'], [70, -24, 34, '#ffe070'], [-44, -62, 32, '#ffe89a'], [48, -58, 34, '#ff9cc0']];
export const BEACON = [2, -92];
export const borrowed = () => piece('cave:borrowed', [-112, -166, 112, 8], (P) => {
  for (const s of [-1, 1]) P.add(poly(ribbon([[s * 52, -30], [s * 49, -136]], () => 2, { n: 2 })), WOOD[2], true, { lw: 1.6 });
  slate(P, ['BORROWED'], 106, -157, -133, 13);
  const b = P.add(poly(cr([[-104, 4], [-96, -10], [-60, -16], [-50, -44], [-18, -56], [26, -54], [56, -42], [68, -14], [98, -8], [106, 4]], false, 6)), lin(0, -56, 0, 4, [[0, ROCK[2]], [1, ROCK[4]]]), true, { lw: 2.2 });
  for (let k = 0; k < 9; k++) { const x = -80 + k * 20; P.detail(poly([[x - 9, -4], [x, -13 - 6 * hash(k)], [x + 10, -5], [x + 2, 1]]), rgba(k % 2 ? ROCK[1] : ROCK[5], 0.5), { clip: b }); }
  // the harbour's great lamp on the very top
  brass(P, poly([[-15, -60], [-19, -50], [23, -50], [19, -60]]), [-19, 0, 23, 0], { across: true, lw: 2 });
  P.add(rect(-12, -66, 28, 7), BRASS[3], true, { lw: 1.8 });
  // ship's lantern, paper lantern, miner's lamp, storm lamp, candlestick, rose lamp
  const L6 = [['iron', 0], ['paper', 1], ['iron', 2], ['iron', 3], ['stick', 4], ['shade', 5]];
  for (const [t, i] of L6) {
    const [x, y, , c] = HEAP[i]; const hot = lin(0, y - 12, 0, y + 12, [[0, mixHex(c, '#ffffff', 0.7)], [1, c]]);
    if (t === 'paper') { const s = P.add(ell(x, y, 14, 16), hot, true, { lw: 2 }); for (const d of [-9, -3, 3, 9]) P.stroke(cr([[x - 13, y + d], [x, y + d + 2], [x + 13, y + d]], false, 4), rgba('#b8503c', 0.7), 1.2, { clip: s }); for (const d of [-17, 14]) P.add(soft(x - 6, y + d, 12, 4, 1.4), INK, true, { lw: 1 }); }
    else if (t === 'stick') { brass(P, poly([[x - 2, y + 8], [x + 2, y + 8], [x + 3, y + 18], [x + 9, y + 22], [x - 9, y + 22], [x - 3, y + 18]]), [x - 9, 0, x + 9, 0], { across: true, lw: 1.7 }); P.add(soft(x - 3.4, y - 6, 6.8, 15, 1.6), '#fff6e4', true, { lw: 1.6 }); P.add(poly(cr([[x, y - 17], [x - 3.6, y - 9], [x, y - 5], [x + 3.6, y - 9]], true, 4)), hot, true, { lw: 1.4 }); }
    else if (t === 'shade') { brass(P, poly([[x - 1.8, y + 4], [x + 1.8, y + 4], [x + 2, y + 18], [x + 8, y + 22], [x - 8, y + 22], [x - 2, y + 18]]), [x - 8, 0, x + 8, 0], { across: true, lw: 1.7 }); P.add(poly([[x - 7, y - 13], [x + 7, y - 13], [x + 13, y + 5], [x - 13, y + 5]]), hot, true, { lw: 1.9 }); for (const d of [-8, 0, 8]) P.stroke([[x + d * 0.5, y - 12], [x + d, y + 4]], rgba('#ffffff', 0.6), 1.4); }
    else { P.stroke(cr([[x - 7, y - 12], [x - 6, y - 21], [x, y - 24], [x + 6, y - 21], [x + 7, y - 12]], false, 5), INK, 3); P.stroke(cr([[x - 7, y - 12], [x - 6, y - 21], [x, y - 24], [x + 6, y - 21], [x + 7, y - 12]], false, 5), IRON[1], 1.3); P.add(soft(x - 8, y - 10, 16, 20, 3), hot, true, { lw: 1.9 }); for (const d of [-3, 3]) P.stroke([[x + d, y - 10], [x + d, y + 10]], rgba(INK, 0.7), 1.3); P.add(poly([[x - 10, y - 9], [x - 5, y - 16], [x + 5, y - 16], [x + 10, y - 9]]), [BRASS[2], 0, IRON[2], MINT[3]][i] || BRASS[2], true, { lw: 1.7 }); P.add(soft(x - 10, y + 9, 20, 6, 2), [BRASS[2], 0, IRON[2], MINT[3]][i] || BRASS[2], true, { lw: 1.7 }); }
  }
}, O);
export const beacon = () => piece('cave:beacon', [-22, -34, 22, 34], (P) => {
  const b = soft(-15, -26, 30, 52, 8);
  glass(P, b, [-15, -26, 15, 26], { lw: 2.1, body: 0.3 });
  for (let y = -20; y <= 20; y += 8) P.stroke(cr([[-15, y], [0, y + 2.6], [15, y]], false, 5), rgba('#5c9cc0', 0.8), 1.5, { clip: b });
  brass(P, soft(-17, -32, 34, 8, 3), [-17, 0, 17, 0], { across: true, lw: 1.8 }); brass(P, soft(-17, 24, 34, 8, 3), [-17, 0, 17, 0], { across: true, lw: 1.8 });
}, O);

// ---------- doors ----------
// the way out to somewhere: a hollow in the rock, ringed with agate, crystals all round its lip, and the place itself
// through it
export const GEO = { y: -50, rx: 37, ry: 47 };
const PEEKS = {
  tea: (P, c) => { P.detail(rect(-50, -110, 100, 116), lin(0, -98, 0, 0, [[0, '#cfe6ea'], [1, '#fdf4dc']]), { clip: c }); P.detail(ell(16, -74, 9, 9), '#ffd460', { clip: c }); for (const [y, k] of [[-46, '#a8d8c0'], [-32, '#7cbc7c'], [-16, '#4c9058']]) { P.detail(poly([...cr([[-50, y + 8], [-20, y - 6], [10, y + 2], [50, y - 8]], false, 6), [50, 10], [-50, 10]]), k, { clip: c }); P.stroke(cr([[-50, y + 12], [-20, y - 1], [10, y + 7], [50, y - 3]], false, 6), rgba('#ffffff', 0.5), 2, { clip: c }); } P.add(poly(cr([[-26, -20], [-28, -32], [-14, -38], [0, -32], [-2, -20]], true, 5)), '#f4faf6', true, { lw: 1.4, clip: c }); P.stroke(cr([[-28, -24], [-36, -30], [-38, -36]], false, 4), '#f4faf6', 3, { clip: c }); P.detail(ell(-14, -28, 3, 3), '#416cc6', { clip: c }); },
  sky: (P, c) => { P.detail(rect(-50, -110, 100, 116), lin(0, -98, 0, 0, [[0, '#4ca4f4'], [0.6, '#a4dcff'], [1, '#fff2dc']]), { clip: c }); for (const [x, y, r] of [[-26, -24, 11], [-10, -20, 14], [10, -18, 12], [28, -24, 10], [0, -8, 20]]) P.detail(ell(x, y, r * 1.5, r), '#ffffff', { clip: c }); for (const [x, y, s] of [[-12, -62, 1], [18, -48, 0.7]]) { P.add(poly(cr([[x - 16 * s, y], [x + 16 * s, y], [x + 8 * s, y + 12 * s], [x - 2 * s, y + 18 * s], [x - 10 * s, y + 10 * s]], true, 4)), '#a88470', true, { lw: 1.3, clip: c }); P.add(soft(x - 17 * s, y - 4 * s, 34 * s, 7 * s, 3 * s), '#7cc870', true, { lw: 1.3, clip: c }); P.add(ell(x - 3 * s, y - 11 * s, 8 * s, 7 * s), '#ffb4cc', true, { lw: 1.2, clip: c }); } },
  springs: (P, c) => { P.detail(rect(-50, -110, 100, 116), lin(0, -98, 0, 0, [[0, '#f8c890'], [0.5, '#f0a088'], [1, '#8c6c90']]), { clip: c }); P.add(poly([[-30, -40], [-30, -60], [24, -60], [24, -40]]), '#fff0d8', true, { lw: 1.3, clip: c }); P.add(poly(cr([[-40, -56], [-20, -68], [-3, -78], [16, -68], [34, -56]], false, 5)), '#5c5484', true, { lw: 1.4, clip: c }); for (const x of [-20, -4, 12]) P.detail(rect(x - 4, -54, 8, 12), '#ffb44c', { clip: c }); P.add(poly(cr([[-46, -34], [-10, -38], [44, -34], [44, 6], [-46, 6]], true, 4)), lin(0, -38, 0, 0, [[0, '#bff4ee'], [1, '#4ca8b4']]), true, { lw: 1.3, clip: c }); for (const [x, y, r] of [[-28, -34, 8], [26, -34, 9], [-34, -12, 10], [32, -10, 11]]) P.add(ell(x, y, r, r * 0.6), '#9c8ca8', true, { lw: 1.2, clip: c }); },
};
export const geodoor = (peek) => piece(`cave:door:${peek}`, [-66, -116, 66, 8], (P) => {
  const ring = (k, seed) => poly(cr(Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * TAU; const r = 1 + 0.05 * Math.sin(i * 2.7 + seed); return [Math.cos(a) * (GEO.rx + k) * r, Math.min(6, GEO.y + Math.sin(a) * (GEO.ry + k) * r)]; }), true, 4));
  P.add(ring(20, 1), lin(0, -114, 0, 4, [[0, ROCK[1]], [0.5, ROCK[2]], [1, ROCK[4]]]), true, { lw: 2.4 });
  for (const [k, c] of [[14, AGATE[1]], [11, AGATE[3]], [8, AGATE[0]], [5, AGATE[4]], [2, AGATE[2]]]) P.detail(ring(k, 1 + k * 0.1), c);
  const c = P.add(ell(0, GEO.y, GEO.rx, GEO.ry + 4), '#1c3454', true, { lw: 1.8 });
  (PEEKS[peek] ?? PEEKS.sky)(P, c);
  P.detail(ell(0, GEO.y, GEO.rx, GEO.ry + 4), rad(0, GEO.y, 54, [[0, rgba('#142844', 0)], [0.62, rgba('#142844', 0)], [1, rgba('#142844', 0.6)]]), { clip: c });
  for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; if (Math.sin(a) > 0.82) continue; const [x, y] = [Math.cos(a) * (GEO.rx + 2), GEO.y + Math.sin(a) * (GEO.ry + 5)]; crystal(P, x, y, 7, 9 + 9 * hash(i * 3.1), Math.atan2(-Math.cos(a), Math.sin(a)), LIGHT[['violet', 'ice', 'rose', 'ice', 'aqua'][i % 5]], { seed: i, lw: 1.2 }); }
  P.detail(poly([[-30, -1], [30, -1], [36, 6], [-36, 6]]), rgba(ICE[1], 0.9));
}, O);
const rowsOf = (text) => { const ws = text.toUpperCase().split(' '); return ws.length === 1 ? ws : ws.length === 2 ? (ws[0].length + ws[1].length < 9 ? [ws.join(' ')] : ws) : [ws.slice(0, -1).join(' '), ws.at(-1)]; };
// a door's name: its foot at y = 0, on two little brass legs
export const plate = (text) => piece(`cave:plate:${text}`, [-92, -62, 92, 10], (P) => {
  const rows = rowsOf(text);
  const h = 13;
  const w = Math.max(...rows.map((r) => r.length)) * h * 0.78 + 16;
  for (const s of [-1, 1]) brass(P, rect(s * w * 0.26 - 2.4, -12, 4.8, 18), [s * w * 0.26 - 2.4, 0, s * w * 0.26 + 2.4, 0], { across: true, lw: 1.6 });
  slate(P, rows, w, -8 - rows.length * 19, -8, h);
}, O);
// words cut in crystal shine like all the rest of it when the lights are out. Every sign: its rows, from y0 to y1, how tall
export const signGlow = ([rows, y0, y1, h]) => piece(`cave:glow:sign:${rows.join('/')}:${y0}`, [-92, y0 - 4, 92, y1 + 4], (P) => rows.forEach((r, i) => word(P, r, 0, y0 + ((y1 - y0) / rows.length) * (i + 0.5) + h / 2, h, { neon: 'ice' })), NONE);
export const plateRows = (text) => { const rows = rowsOf(text); return [rows, -8 - rows.length * 19, -8, 13]; };
export const SAYS = { board: (say) => [BOARD_ROWS[say] ?? [say], -104, -56, 15], candles: [['IOU'], -131, -109, 14], ours: [['OURS'], -91, -71, 12], borrowed: [['BORROWED'], -157, -133, 13], hush: [['SHH'], 2, 20, 11] };
// his own door: oak, with a round window the light goes in at. WINDOW where that is
export const DARK = { win: [0, -82], r: 13 };
export const darkdoor = () => piece('cave:darkdoor', [-72, -162, 72, 8], (P) => {
  for (const s of [-1, 1]) { crystal(P, s * 44, 4, 21, 132, s * 0.03, VIOLET, { seed: 3 + s }); crystal(P, s * 56, 4, 12, 62, s * 0.12, LIGHT.ice, { seed: 7 + s }); }
  P.add(poly([[-38, 0], [-38, -92], ...cr([[-38, -92], [-34, -116], [0, -134], [34, -116], [38, -92]], false, 7), [38, -92], [38, 0]]), BRASS[2], true, { lw: 2.4 });
  const d = P.add(poly([[-32, 0], [-32, -92], ...cr([[-32, -92], [-28, -112], [0, -127], [28, -112], [32, -92]], false, 7), [32, -92], [32, 0]]), lin(-32, 0, 32, 0, [[0, WOOD[2]], [0.5, WOOD[3]], [1, WOOD[4]]]), true, { lw: 2 });
  for (const x of [-19, -6, 7, 20]) P.stroke([[x, 0], [x, -126]], rgba(WOOD[5], 0.8), 1.5, { clip: d });
  for (const y of [-28, -104]) P.add(rect(-32, y, 64, 6), IRON[2], true, { lw: 1.5, clip: d });
  brass(P, ell(0, DARK.win[1], DARK.r + 4.6, DARK.r + 4.6), [0, -100, 0, -64], { lw: 2 });
  P.add(ell(0, DARK.win[1], DARK.r, DARK.r), '#1c2a4c', true, { lw: 1.8 });
  P.add(ell(22, -46, 4, 4), BRASS[1], true, { lw: 1.6 });
  // a flap at the bottom of it, for jars
  P.add(soft(-13, -20, 26, 16, 3), BRASS[3], true, { lw: 1.7 }); P.detail(soft(-10, -17, 20, 10, 2), '#22344c'); P.stroke([[-12, -18], [12, -18]], BRASS[0], 1.3);
}, O);
// the old throne room's doors: two leaves of crystal and a crown, and a note: MOVED, and which way
export const oldthrone = () => piece('cave:oldthrone', [-90, -208, 90, 8], (P) => {
  for (const s of [-1, 1]) { crystal(P, s * 62, 4, 26, 168, s * 0.02, LIGHT.ice, { seed: 11 + s }); cluster(P, s * 64, 4, 13, 34, 0, { seed: 21 + s, n: 4, kind: 'violet' }); }
  const f = P.add(poly([[-48, 0], [-48, -118], ...cr([[-48, -118], [-40, -142], [0, -160], [40, -142], [48, -118]], false, 7), [48, -118], [48, 0]]), lin(0, -160, 0, 0, [[0, VIOLET[1]], [0.5, VIOLET[2]], [1, VIOLET[4]]]), true, { lw: 2.5 });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const y = -20 - k * 40; const g = P.add(poly([[s * 24, y - 32], [s * 40, y - 14], [s * 24, y + 10], [s * 7, y - 14]]), lin(0, y - 32, 0, y + 10, [[0, VIOLET[0]], [0.5, VIOLET[1]], [1, VIOLET[3]]]), true, { lw: 1.5, clip: f }); P.stroke([[s * 24, y - 32], [s * 24, y + 10]], rgba('#ffffff', 0.6), 1.3, { clip: g }); }
  P.stroke([[0, 0], [0, -160]], INK, 2.2, { clip: f });
  for (const s of [-1, 1]) P.add(ell(s * 6, -60, 3.4, 4.4), GOLD[1], true, { lw: 1.6 });
  // the crown over it
  const c = P.add(poly([[-30, -158], [-36, -190], [-18, -174], [0, -200], [18, -174], [36, -190], [30, -158]]), lin(-34, 0, 34, 0, [[0, GOLD[1]], [0.4, GOLD[0]], [0.6, GOLD[2]], [1, GOLD[3]]]), true, { lw: 2.2 });
  P.stroke([[-30, -163], [30, -163]], rgba(GOLD[4], 0.6), 2, { clip: c });
  for (const [x, y, k] of [[-36, -192, ROSE], [0, -202, AQUA], [36, -192, MINT]]) P.add(ell(x, y, 4.4, 4.4), k[2], true, { lw: 1.6 });
}, O);
export const note = () => piece('cave:note', [-38, -20, 38, 20], (P) => { const b = P.add(poly([[-33, -14], [32, -16], [34, 13], [-31, 15]]), '#fffaea', true, { lw: 1.8 }); word(P, 'MOVED', 0, -1, 10, { C: [IRON[2], IRON[3], IRON[4], IRON[4]], ink: rgba(INK, 0), t: 0.22, clip: b }); P.stroke([[-18, 7], [18, 7]], ROSE[3], 2.4); P.stroke([[-11, 2.6], [-18, 7], [-11, 11.4]], ROSE[3], 2.4); P.add(ell(0, -15, 3.2, 3.2), ROSE[2], true, { lw: 1.4 }); }, O);

// ---------- here and there ----------
// a lamp at the end of a pipe: a brass cap and a drop of glass in its colour (what shines in it is live)
export const bulb = (c) => piece(`cave:bulb:${c}`, [-15, -14, 15, 30], (P) => {
  P.add(poly(cr([[-5, 0], [-11, 10], [-8, 21], [0, 26], [8, 21], [11, 10], [5, 0]], false, 6)), lin(0, 0, 0, 26, [[0, rgba(c, 0.9)], [0.5, mixHex(c, '#ffffff', 0.55)], [1, c]]), true, { lw: 1.9 });
  P.stroke(cr([[-6, 7], [-7.4, 13], [-5, 19]], false, 4), rgba('#ffffff', 0.95), 1.9);
  brass(P, poly([[-3.6, -10], [3.6, -10], [7.4, 2], [-7.4, 2]]), [-7, 0, 7, 0], { across: true, lw: 1.7 });
}, O);
export const post = () => piece('cave:lamppost', [-14, -84, 14, 4], (P) => { brass(P, rect(-2.6, -72, 5.2, 72), [-3, 0, 3, 0], { across: true, lw: 1.8 }); P.add(soft(-10, -5, 20, 6, 2.6), BRASS[3], true, { lw: 1.8 }); P.add(ell(0, -74, 6, 3.4), BRASS[2], true, { lw: 1.6 }); }, O);
export const collar = () => piece('cave:collar', [-12, -8, 12, 8], (P) => { brass(P, soft(-10, -5, 20, 10, 2.6), [-10, 0, 10, 0], { across: true, lw: 1.8 }); for (const x of [-7, 7]) P.detail(ell(x, 0, 1.2, 1.2), BRASS[4]); }, O);
export const elbow = () => piece('cave:elbow', [-14, -14, 14, 14], (P) => { P.add(ell(0, 0, 11, 11), rad(-3, -4, 14, [[0, BRASS[0]], [0.4, BRASS[1]], [0.75, BRASS[2]], [1, BRASS[4]]]), true, { lw: 1.9 }); P.add(ell(0, 0, 5, 5), BRASS[2], true, { lw: 1.4 }); P.stroke([[-2.4, -2.4], [2.4, 2.4]], BRASS[4], 1.4); P.stroke([[2.4, -2.4], [-2.4, 2.4]], BRASS[4], 1.4); }, O);
// a bat asleep: wings round itself, a mask over its eyes. `up` awake, mask pushed back
export const bat = (up) => piece(`cave:bat:${up ? 1 : 0}`, [-15, -4, 15, 40], (P) => {
  const C = ['#b8a0d8', '#8c70b4', '#644c90', '#3c2c62'];
  for (const s of [-3, 3]) P.stroke([[s, -2], [s, 5]], INK, 3.2);
  P.add(poly(cr([[-9, 5], [-11, 18], [-6, 27], [0, 29], [6, 27], [11, 18], [9, 5], [0, 2]], true, 6)), lin(0, 4, 0, 29, [[0, C[2]], [1, C[1]]]), true, { lw: 1.9 });
  for (const s of [-1, 1]) P.add(poly(cr([[s * 8, 31], [s * 10.6, 40], [s * 3, 35]], true, 3)), C[1], true, { lw: 1.6 });
  P.add(ell(0, 28, 9.4, 8.2), C[0], true, { lw: 1.8 });
  if (up) { for (const s of [-1, 1]) { P.detail(ell(s * 3.6, 27, 2.5, 2.9), INK); P.detail(ell(s * 3.6 - 0.8, 28.2, 0.9, 1), '#ffffff'); } P.add(poly(cr([[-9, 34], [0, 33], [9, 34], [8, 37], [-8, 37]], true, 4)), ROSE[1], true, { lw: 1.4 }); } else { P.add(poly(cr([[-9.6, 25], [0, 23.4], [9.6, 25], [8, 31], [0, 29.6], [-8, 31]], true, 5)), ROSE[1], true, { lw: 1.5 }); for (const s of [-1, 1]) P.stroke(cr([[s * 6, 28.4], [s * 3.8, 26.6], [s * 1.8, 28.2]], false, 3), ROSE[4], 1.2); }
  P.stroke(cr([[-2, 22.6], [0, 21.6], [2, 22.6]], false, 3), INK, 1.1);
  for (const s of [-1, 1]) P.stroke(cr([[s * 1.4, 6], [s * 3, 14], [s * 2, 21]], false, 4), rgba(C[3], 0.8), 1.3);
}, O);
export const perch = (w) => piece(`cave:perch:${w}`, [-14, -64, w + 14, 12], (P) => {
  for (const x of [14, w - 14]) { P.stroke([[x, -60], [x, 0]], INK, 3.4); P.stroke([[x, -60], [x, 0]], BRASS[2], 1.5); }
  P.add(poly([[-8, 0], [-2, -4], [w + 2, -4], [w + 8, 0], [w + 2, 4], [-2, 4]]), ROSE[2], true, { lw: 1.9 }); P.detail(poly([[-8, 0], [-2, -4], [w + 2, -4], [w + 8, 0]]), ROSE[1]); P.stroke([[2, -2], [w - 2, -2]], '#ffffff', 1.1);
}, O);
export const hush = () => piece('cave:hush', [-28, -16, 28, 26], (P) => { for (const s of [-1, 1]) { P.stroke([[s * 14, -14], [s * 14, 2]], INK, 3); P.stroke([[s * 14, -14], [s * 14, 2]], BRASS[1], 1.3); } slate(P, ['SHH'], 40, 2, 20, 11, { lw: 1.8 }); }, O);
// the chandelier you ride: a dish of cut glass, a ring of candles round it, drops of crystal underneath
export const chandelier = (w) => piece(`cave:chandelier:${w}`, [-16, -14, w + 16, 92], (P) => {
  for (let k = 0; k < 9; k++) { const u = (k + 0.5) / 9; const h = 26 + 44 * Math.sin(Math.PI * u); crystal(P, w * u, 17, 12, h, Math.PI + (u - 0.5) * -0.5, LIGHT[['gold', 'ice', 'rose', 'ice', 'violet', 'ice', 'aqua', 'ice', 'mint'][k]], { seed: k * 2.7 }); }
  brass(P, poly([[4, 10], [w - 4, 10], [w - 22, 26], [22, 26]]), [4, 0, w - 4, 0], { across: true, lw: 2 });
  const s = P.add(poly([[-8, 6], [0, 0], [w, 0], [w + 8, 6], [w - 2, 14], [2, 14]]), lin(0, 0, 0, 14, [[0, ICE[0]], [0.5, ICE[2]], [1, ICE[4]]]), true, { lw: 2.2 }); P.stroke([[0, 1.6], [w, 1.6]], '#ffffff', 1.8, { clip: s });
  for (let x = 8; x < w; x += 14) P.stroke([[x, 5], [x + (x / w - 0.5) * -8, 13]], rgba(ICE[4], 0.7), 1.3, { clip: s });
}, O);
export const chandelierGlow = (w) => piece(`cave:glow:chandelier:${w}`, [-16, -14, w + 16, 92], (P) => { for (let k = 0; k < 9; k++) { const u = (k + 0.5) / 9; const h = 26 + 44 * Math.sin(Math.PI * u); crystal(P, w * u, 17, 12, h, Math.PI + (u - 0.5) * -0.5, ICE, { seed: k * 2.7, neon: ['gold', 'ice', 'rose', 'ice', 'violet', 'ice', 'aqua', 'ice', 'mint'][k] }); } P.stroke([[0, 1], [w, 1]], NEON.ice[0], 1.6); }, NONE);
export const chandring = () => piece('cave:chandring', [-12, -12, 12, 12], (P) => { P.add(ell(0, 0, 9, 9), BRASS[2], true, { lw: 2 }); P.add(ell(0, 0, 4.6, 4.6), '#1c3454', true, { lw: 1.6 }); P.stroke(cr([[-6.6, -2], [-3, -6], [2, -7]], false, 4), BRASS[0], 1.5); }, O);
// a loose crystal or two on the floor
export const sprig = (k, neon) => piece(`cave:${neon ? 'glow:' : ''}sprig:${k}`, [-26, -44, 26, 4], (P) => cluster(P, 0, 3, 11 + 3 * (k % 2), 20 + 5 * (k % 3), 0.06 * ((k % 3) - 1), { seed: 5 + k * 3.1, n: 4 + (k % 2), neon }), neon ? NONE : O);
export const SPRIGS = 5;

export const thingPieces = () => [
  funnel(), tub(), tubduck(), lounger(), parapole(), ...['DAWN', 'NOON', 'DUSK'].map(jarBack), jarFront(), candles(), organBack(), organFront(), ballcap(), ballshade(), shadeslab(), shadeset(),
  ...Object.keys(BOARD_ROWS).map(board), boardlamp(), bucket(), tankBack(), tankFront(), gauge(), bed(), tallies(), ...[0, 1, 2, 3].map(mobilestar), line(), roller(), ...DAYS.map(bottle), lid(), ram(), cabinet(), street(),
  planter(), sunleaf(), sunhead(), empties(), onebottle(), ours(), borrowed(), beacon(), darkdoor(), oldthrone(), note(), post(), collar(), elbow(), bat(false), bat(true), perch(230), hush(), chandring(),
  ...Array.from({ length: SPRIGS }, (_, k) => [sprig(k, false), sprig(k, true)]).flat(),
];
