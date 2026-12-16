// The First Smith's tools, as big as houses: her helmet, her gauntlet and file, her tongs, the Crag Blade in its rock, her
// hammer, and the dragon of a stove she cooked on. Each is painted once; what moves on them is a piece of its own.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, INK, IRON, STEEL, HOT, BRASS, OAK, RED, CREAM, HIDE, hash, rect, smooth, iron, cast, plate, rounded, rivet, bar, chain, forged } from './paint.js';

const O = { out: INK, lw: 2.6 };
const arch = (x0, x1, top, foot = 1, n = 12) => poly([[x0, foot], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [(x0 + x1) / 2 + (Math.cos(a) * (x1 - x0)) / 2, top + (x1 - x0) / 2 - (Math.sin(a) * (x1 - x0)) / 2]; }), [x1, foot]]);
export { arch };

// ---------- the Warrior Hall ----------
// Foot in the middle of its floor. Its brow's top is the horns' height; the crown is the dome ledge.
export const HALL = { eyes: [[-54, -99], [54, -99]], hook: [0, -74], plume: [0, -268] };
const CROWN = [[-126, -236], [-64, -272], [0, -284], [64, -272], [126, -236]];
// the dome's outline, for the light that plays over it
export const DOME = cr([[-156, -134], [-150, -190], ...CROWN, [150, -190], [156, -134]], false, 8);
export const helmet = () => piece('hi:helmet', [-176, -300, 176, 8], (P) => {
  const dome = poly(DOME);
  P.add(dome, iron(-156, 156, -250, -160));
  cast(P, dome, cr([[-150, -190], ...CROWN], false, 8), { w: 5, warm: 0, dents: 12, seed: 4, box: [-140, -262, 140, -170] });
  // the quarters of the crown, strapped and riveted
  for (const s of [-1, 1]) {
    const strap = cr([[s * 58, -160], [s * 62, -220], [s * 40, -279]], false, 8);
    P.stroke(strap, INK, 15, { clip: dome });
    P.stroke(strap, IRON[3], 11, { clip: dome });
    P.stroke(strap.map(([x, y]) => [x - 3, y]), rgba(IRON[1], 0.7), 2, { clip: dome });
    for (const u of [0.12, 0.45, 0.8]) { const q = strap[Math.round(u * (strap.length - 1))]; rivet(P, q[0], q[1], 3, BRASS, dome); }
  }
  // cheeks, and the dark of the visor between them
  const inside = P.add(rect(-112, -130, 224, 132), lin(0, -126, 0, 0, [[0, '#5a2444'], [0.5, '#963a48'], [1, '#e27a48']]), false);
  P.glow(inside, 0, -20, 90, HOT[1], 0.7);
  // the hall behind the door: beams and a long table's end, small
  for (const x of [-70, -38, 38, 70]) P.stroke([[x, -128], [x, 0]], rgba('#4a1c3a', 0.5), 5, { clip: inside });
  P.stroke([[-110, -86], [110, -86]], rgba('#4a1c3a', 0.5), 4, { clip: inside });
  for (const s of [-1, 1]) {
    const m = ([x, y]) => [s * x, y];
    const cheek = [[156, -128], [160, -70], [146, 4], [28, 4], [28, -62], [40, -76], [84, -78], [97, -92], [96, -112], [84, -122], [52, -124], [40, -132]].map(m);
    const o = rounded(cheek, 9);
    const c = P.add(poly(o), iron(s > 0 ? 24 : -160, s > 0 ? 170 : -20, -120, -30), true, { lw: 2.8 });
    cast(P, c, o, { w: 3.4, warm: 0.5, dents: 6, seed: 9 + s, box: s > 0 ? [60, -70, 146, -8] : [-146, -70, -60, -8] });
    // a brass rim round the eye and down beside the door
    const rim = rounded([[40, -131], [52, -124], [84, -122], [96, -112], [97, -92], [84, -78], [40, -76], [28, -62], [28, 4]].map(m), 8).slice(5, -5);
    P.stroke(rim, INK, 8); P.stroke(rim, BRASS[2], 5.4); P.stroke(rim.map(([x, y]) => [x - 0.8, y - 0.9]), BRASS[0], 1.6);
    for (const [x, y] of [[140, -104], [142, -40], [58, -16], [120, -14]]) rivet(P, s * x, y, 3.2);
    // a deep old dent with a bandage of plate over it
    if (s > 0) { plate(P, [[98, -62], [134, -66], [136, -34], [100, -30]], { r: 4, C: STEEL, w: 2, lw: 1.8, seed: 3 }); for (const [x, y] of [[104, -57], [129, -60], [131, -39], [105, -36]]) rivet(P, x, y, 1.9, IRON); }
  }
  // the brow
  const bo = rounded([[-164, -170], [164, -170], [160, -126], [-160, -126]], 12);
  const brow = P.add(poly(bo), lin(0, -170, 0, -126, [[0, BRASS[1]], [0.4, BRASS[2]], [1, BRASS[3]]]), true, { lw: 2.8 });
  cast(P, brow, bo, { C: BRASS, w: 3, warm: 0.3 });
  const well = rounded([[-118, -162], [118, -162], [116, -133], [-116, -133]], 7);
  P.add(poly(well), lin(0, -162, 0, -133, [[0, IRON[5]], [1, IRON[4]]]), true, { lw: 1.8 });
  for (const s of [-1, 1]) for (const x of [134, 150]) rivet(P, s * x, -148, 4, IRON);
  forged(P, 'WARRIOR HALL', 0, -139, 17, { seed: 3 });
  // the nose guard
  const no = rounded([[-15, -128], [15, -128], [12, -74], [0, -58], [-12, -74]], 4);
  const nose = P.add(poly(no), iron(-16, 16, 0, 0, STEEL), true, { lw: 2.4 });
  cast(P, nose, no, { C: STEEL, w: 2, warm: 0.2 });
  P.stroke([[0, -126], [0, -64]], rgba(STEEL[4], 0.5), 1.6, { clip: nose });
}, O);
// Her helmet's horns. `s` the side; the right one was broken off and capped in brass. The ledge is its top, from 170 to 260 out.
export const horn = (s) => piece(`hi:horn:${s}`, s < 0 ? [-318, -258, -120, -100] : [120, -216, 292, -100], (P) => {
  const whole = [[132, -158], [172, -166], [254, -167], [280, -184], [294, -214], [292, -248], [306, -208], [298, -158], [262, -124], [196, -108], [132, -108]];
  const broken = [[132, -158], [172, -166], [254, -167], [272, -172], [282, -152], [268, -128], [240, -114], [196, -108], [132, -108]];
  const pts = cr(s < 0 ? whole : broken, true, 6).map(([x, y]) => [s * x, y]);
  const b = P.add(poly(pts), lin(0, -170, 0, -108, [[0, '#fffaf0'], [0.4, '#f2dcc0'], [0.8, '#c89c90'], [1, '#8e6678']]), true, { lw: 2.8 });
  P.band(b, [[s * 140, -156], [s * 200, -158], [s * 262, -158]], 5, rgba('#ffffff', 0.8));
  for (let k = 0; k < 6; k++) P.stroke([[s * (186 + k * 15), -170], [s * (192 + k * 15), -138], [s * (184 + k * 13), -106]], rgba('#9a6c74', 0.35), 1.6, { clip: b });
  const tipx = s < 0 ? [[-308, -206], [-280, -202]] : null;
  if (tipx) P.stroke(tipx, rgba('#8e6678', 0.4), 2, { clip: b });
  else { const cap = plate(P, [[252, -173], [276, -174], [286, -152], [268, -124], [248, -114]], { r: 6, C: BRASS, w: 2.4, seed: 5 }); rivet(P, 264, -160, 2.6, IRON, cap); rivet(P, 260, -134, 2.6, IRON, cap); }
  const cuff = rounded([[126, -164], [160, -172], [164, -102], [126, -102]].map(([x, y]) => [s * x, y]), 5);
  const c = P.add(poly(cuff), iron(s * 126 - 20, s * 160 + 10, 0, 0), true, { lw: 2.4 });
  cast(P, c, cuff, { w: 2.4 });
  for (const y of [-156, -134, -114]) rivet(P, s * 146, y, 3);
}, O);
// its plume, root at (0, 0)
export const plume = () => piece('hi:plume', [-36, -78, 92, 14], (P) => {
  for (const [k, l] of [[0, [[0, 8], [6, -34], [40, -60], [82, -44]]], [1, [[0, 8], [-2, -38], [22, -66], [60, -66]]], [2, [[-2, 8], [-12, -32], [-2, -62], [28, -72]]], [3, [[-4, 8], [-18, -24], [-18, -50], [-2, -64]]]]) {
    const b = P.add(poly(ribbon(l, (u) => 20 * Math.sin(Math.PI * (0.22 + 0.76 * u)) ** 0.7, { n: 10 })), lin(0, -70, 0, 8, [[0, RED[1]], [0.5, RED[2]], [1, RED[3]]]), true, { lw: 2.2 });
    P.stroke(cr(l, false, 8).map(([x, y]) => [x - 3, y - 3]), rgba(RED[0], 0.55), 2, { clip: b });
    if (k % 2) P.stroke(cr(l, false, 8).map(([x, y]) => [x + 4, y + 4]), rgba(RED[3], 0.6), 2.4, { clip: b });
  }
  plate(P, [[-17, -4], [17, -4], [20, 13], [-20, 13]], { r: 4, C: BRASS, w: 2 });
}, O);

// ---------- Rowan's gauntlet ----------
export const GAUNT = { w: 168, top: -220, finger: [63, -214] };
export const gauntlet = () => piece('hi:gauntlet', [-100, -232, 100, 8], (P) => {
  // the cuff: three lames and the flare he lives in
  const cuffO = rounded([[-50, -126], [50, -126], [62, -86], [86, 4], [-86, 4], [-62, -86]], 8);
  const cuff = P.add(poly(cuffO), iron(-86, 92, -60, -20, STEEL), true, { lw: 2.8 });
  cast(P, cuff, cuffO, { C: STEEL, w: 4, warm: 0.6, dents: 5, seed: 12, box: [-66, -70, 66, -10] });
  const lip = plate(P, [[-92, -13], [92, -13], [94, 4], [-94, 4]], { r: 5, C: BRASS, w: 2.4 });
  for (const x of [-78, -56, 56, 78]) rivet(P, x, -5, 2.8, IRON, lip);
  for (const [k, y] of [[0, -92], [1, -108], [2, -124]]) {
    const w = 64 - k * 5;
    const l = plate(P, [[-w, y], [w, y], [w + 3, y + 19], [0, y + 25], [-w - 3, y + 19]], { r: 6, C: STEEL, w: 2.6, seed: k });
    for (const s of [-1, 1]) rivet(P, s * (w - 8), y + 10, 2.4, BRASS, l);
  }
  // the door, and his name
  const hole = P.add(arch(-25, 25, -81), BRASS[3], true, { lw: 2.4 });
  P.stroke([[-22, 0], [-22, -56]], BRASS[1], 2, { clip: hole });
  const d = P.add(arch(-20, 20, -76), lin(-20, 0, 20, 0, [[0, RED[1]], [0.6, RED[2]], [1, RED[3]]]), true, { lw: 1.8 });
  for (const x of [-7, 7]) P.stroke([[x, 0], [x, -76]], rgba(RED[3], 0.8), 1.6, { clip: d });
  for (const y of [-18, -48]) { P.stroke([[-20, y], [10, y]], INK, 5.4, { clip: d }); P.stroke([[-20, y], [9, y]], IRON[2], 3, { clip: d }); }
  P.add(ell(12, -32, 3, 3), BRASS[1], true, { lw: 1.3 });
  P.add(ell(0, -58, 6, 6), '#ffe9a8', true, { lw: 1.6 });
  P.stroke([[0, -64], [0, -52]], INK, 1.2); P.stroke([[-6, -58], [6, -58]], INK, 1.2);
  forged(P, 'ROWAN', 0, -99, 12, { mode: 'cut', fat: 0.18, clip: undefined });
  // the fist
  const palm = rounded([[-86, -206], [86, -206], [80, -138], [50, -120], [-50, -120], [-80, -138]], 16);
  const p = P.add(poly(palm), iron(-86, 92, 0, 0), true, { lw: 2.6 });
  P.detail(rect(-90, -150, 180, 34), rgba(IRON[4], 0.45), { clip: p });
  [-63, -21, 21].forEach((x, k) => knuckle(P, x, k));
  // the thumb, tucked across
  const th = [[-74, -152], [-40, -134], [4, -132], [34, -142]];
  const t = P.add(poly(ribbon(th, (u) => 30 - 6 * u, { n: 8 })), iron(-80, 60, -150, -110, STEEL), true, { lw: 2.6 });
  P.stroke(cr(th, false, 8).map(([x, y]) => [x - 2, y - 8]), rgba(STEEL[0], 0.8), 3, { clip: t });
  P.stroke(cr(th, false, 8).map(([x, y]) => [x + 2, y + 10]), rgba(HOT[3], 0.3), 3, { clip: t });
  for (const x of [-38, 2]) P.stroke([[x, -154], [x + 5, -136], [x, -116]], rgba(INK, 0.85), 2, { clip: t });
}, O);
function knuckle(P, x, k) {
  const o = rounded([[x - 20, -220], [x + 20, -220], [x + 20, -176], [x + 16, -146], [x - 16, -146], [x - 20, -176]], 10);
  const f = P.add(poly(o), lin(0, -220, 0, -146, [[0, STEEL[1]], [0.2, STEEL[2]], [0.6, STEEL[3]], [1, STEEL[4]]]), true, { lw: 2.6 });
  cast(P, f, o, { C: STEEL, w: 2.6, warm: 0.4, dents: 1, seed: k + 2, box: [x - 12, -200, x + 12, -160] });
  P.stroke([[x - 20, -194], [x, -188], [x + 20, -194]], INK, 2, { clip: f });
  P.stroke([[x - 20, -166], [x, -160], [x + 20, -166]], INK, 2, { clip: f });
  rivet(P, x, -206, 3.4, BRASS, f);
}
// the finger that drums: its pivot is its knuckle, GAUNT.finger
export const finger = () => piece('hi:finger', [-26, -14, 26, 76], (P) => {
  const Q = { add: (p, ...a) => P.add(p, ...a) };
  const o = rounded([[-20, -6], [20, -6], [20, 38], [16, 68], [-16, 68], [-20, 38]], 10);
  const f = Q.add(poly(o), lin(0, -6, 0, 68, [[0, STEEL[1]], [0.2, STEEL[2]], [0.6, STEEL[3]], [1, STEEL[4]]]), true, { lw: 2.6 });
  cast(P, f, o, { C: STEEL, w: 2.6, warm: 0.4 });
  P.stroke([[-20, 20], [0, 26], [20, 20]], INK, 2, { clip: f });
  P.stroke([[-20, 48], [0, 54], [20, 48]], INK, 2, { clip: f });
  rivet(P, 0, 8, 3.4, BRASS, f);
}, O);
// The file in it: from the fist's side (0, 0) to its end (w, dy), its worn top the way across.
export const file = (w, dy) => piece(`hi:file:${w}:${dy}`, [-220, -30, w + 12, 60], (P) => {
  const at = (x) => (x / w) * dy;
  const T = 27;
  const tang = [[-196, at(-196) + 15], [-150, at(-150) + 14], [-60, at(-60) + 13]];
  const h = P.add(poly(ribbon(tang, (u) => 20 + 8 * Math.sin(u * 5), { n: 8 })), lin(0, 0, 0, 40, [[0, OAK[1]], [1, OAK[3]]]), true, { lw: 2.4 });
  P.stroke(tang.map(([x, y]) => [x, y - 5]), rgba(OAK[0], 0.8), 3, { clip: h });
  const o = rounded([[-70, at(-70)], [w, dy], [w, dy + T], [-70, at(-70) + T + 4]], 4);
  const b = P.add(poly(o), lin(0, dy, 0, 36, [[0, STEEL[1]], [0.3, STEEL[2]], [0.7, STEEL[3]], [1, STEEL[4]]]), true, { lw: 2.6 });
  // its teeth, cut one way and then the other
  for (let x = -60; x < w + 30; x += 9) { P.stroke([[x, at(x) + 7], [x - 16, at(x) + T + 2]], rgba(STEEL[4], 0.55), 1.4, { clip: b }); P.stroke([[x + 1.6, at(x) + 7], [x - 14.4, at(x) + T + 2]], rgba(STEEL[0], 0.4), 0.9, { clip: b }); }
  for (let x = -60; x < w + 30; x += 18) P.stroke([[x, at(x) + 7], [x + 16, at(x) + T + 2]], rgba(STEEL[4], 0.3), 1.2, { clip: b });
  P.stroke([[-70, at(-70) + 3], [w, dy + 3]], STEEL[0], 4.6, { clip: b });
  P.stroke([[-70, at(-70) + 6.4], [w, dy + 6.4]], rgba(STEEL[4], 0.55), 1.2, { clip: b });
  P.stroke([[-70, at(-70) + T], [w, dy + T - 1]], rgba(HOT[3], 0.35), 2.4, { clip: b });
}, O);

// ---------- her tongs ----------
// Pivot at (0, 0); feet `half` out and `h` down.
export const tongs = (half, h) => piece(`hi:tongs:${half}:${h}`, [-half - 24, -76, half + 24, h + 8], (P) => {
  for (const s of [1, -1]) {
    // the jaw on the one side is the leg on the other
    const l = [[-s * 70, -52], [-s * 84, -30], [-s * 54, -8], [0, 4], [s * 44, 56], [s * (half * 0.58), h * 0.44], [s * (half * 0.92), h * 0.8], [s * half, h + 6]];
    bar(P, l, 24, { widths: (u) => (u < 0.1 ? 16 + u * 80 : 26 - 8 * u), n: 10, lw: 2.8 });
    // wrapped in hide where a hand went
    for (let k = 0; k < 7; k++) {
      const u = 0.7 + k * 0.026;
      const c = cr(l, false, 10);
      const q = c[Math.round(u * (c.length - 1))];
      P.stroke([[q[0] - 11, q[1] + 3 * s], [q[0] + 11, q[1] - 3 * s]], INK, 8.4);
      P.stroke([[q[0] - 10, q[1] + 3 * s], [q[0] + 10, q[1] - 3 * s]], HIDE[k % 2 ? 2 : 1], 5.6);
    }
    P.add(ell(s * half, h - 1, 13, 9), iron(s * half - 12, s * half + 14), true, { lw: 2.4 });
  }
  P.add(ell(0, 2, 22, 22), iron(-22, 24, -20, 20), true, { lw: 2.8 });
  P.add(ell(0, 2, 14, 14), rad(-5, -4, 24, [[0, BRASS[0]], [0.35, BRASS[1]], [0.8, BRASS[2]], [1, BRASS[3]]]), true, { lw: 2 });
}, O);
export const rung = (w, s) => piece(`hi:rung:${w}:${s}`, [-w / 2 - 6, -6, w / 2 + 6, 34], (P) => {
  // a step let into the leg, on its bracket
  if (s) bar(P, [[s * w * 0.4, 5], [s * w * 0.1, 18], [-s * w * 0.26, 28]], 6, { n: 6, lw: 2 });
  const b = plate(P, [[-w / 2, 0], [w / 2, 0], [w / 2 - 2, 12], [-w / 2 + 2, 12]], { r: 4, C: STEEL, w: 2, lw: 2.4 });
  for (const x of [-w / 2 + 8, w / 2 - 8]) rivet(P, x, 6.4, 2.6, BRASS, b);
}, O);
// what they're holding, still hot: top at y = 0
export const ingot = (w) => piece(`hi:ingot:${w}`, [-w / 2 - 8, -8, w / 2 + 8, 36], (P) => {
  const o = rounded([[-w / 2, 0], [w / 2, 0], [w / 2 - 6, 28], [-w / 2 + 6, 28]], 5);
  const b = P.add(poly(o), lin(0, 0, 0, 28, [[0, HOT[0]], [0.3, HOT[1]], [0.65, HOT[2]], [1, HOT[3]]]), true, { lw: 2.6, lc: HOT[5] });
  P.stroke([[-w / 2 + 4, 25], [w / 2 - 4, 25]], rgba(HOT[4], 0.8), 4, { clip: b });
  for (const s of [-1, 1]) P.detail(ell(s * w * 0.5, 14, 22, 26), rad(s * w * 0.5, 14, 24, [[0, rgba(HOT[4], 0.8)], [1, rgba(HOT[4], 0)]]), { clip: b });
  // scale lifting off it
  for (let k = 0; k < 7; k++) P.detail(ell(-w * 0.42 + w * 0.84 * hash(k + 3), 8 + 14 * hash(k + 8), 5, 2.4, hash(k)), rgba(HOT[5], 0.4), { clip: b });
}, O);
// The chain across to the sword: `pts` the way over it, from its first end.
export const hangchain = (pts) => piece(`hi:chain:${pts.map((p) => p.join(',')).join(':')}`, [pts[0][0] - 26, Math.min(...pts.map((p) => p[1])) - 14, pts.at(-1)[0] + 26, Math.max(...pts.map((p) => p[1])) + 26], (P) => {
  chain(P, pts.map(([x, y]) => [x, y + 8]), 15, { lw: 2.2 });
}, O);

// ---------- the Crag Blade ----------
// Middle of its guard's top at (0, 0): the pommel `up` over it, the rock `down` under it.
export const sword = (up, down, gw, pw) => piece(`hi:sword:${up}:${down}:${gw}:${pw}`, [-gw / 2 - 12, -up - 8, gw / 2 + 12, down + 26], (P) => {
  // the blade, cold at the guard and red where it goes in
  const bl = [[-41, 20], [41, 20], [37, down + 22], [-37, down + 22]];
  const b = P.add(poly(bl), lin(0, 20, 0, down + 14, [[0, STEEL[2]], [0.34, STEEL[1]], [0.55, '#f0c8d0'], [0.7, HOT[4]], [0.84, HOT[3]], [0.94, HOT[1]], [1, HOT[0]]]), true, { lw: 2.8 });
  P.detail(poly([[12, 20], [41, 20], [37, down + 22], [12, down + 22]]), lin(0, 20, 0, down, [[0, rgba(STEEL[4], 0.5)], [0.5, rgba(STEEL[4], 0.36)], [0.8, rgba(HOT[4], 0.4)], [1, rgba(HOT[3], 0)]]), { clip: b });
  P.detail(poly([[-41, 20], [-30, 20], [-28, down + 22], [-37, down + 22]]), lin(0, 20, 0, down, [[0, rgba('#ffffff', 0.95)], [1, rgba('#ffffff', 0.5)]]), { clip: b });
  // the fuller, and an old notch or two
  const fu = P.add(poly(rounded([[-11, 34], [11, 34], [7, down - 26], [0, down - 12], [-7, down - 26]], 5)), lin(-11, 0, 11, 0, [[0, rgba(STEEL[4], 0.7)], [1, rgba(STEEL[1], 0.7)]]), false, { clip: b });
  P.stroke([[-11, 36], [-7, down - 26]], rgba(STEEL[5], 0.4), 1.4, { clip: b }); void fu;
  for (const [x, y] of [[40, 78], [-40, 128], [39, 170]]) P.add(poly([[x, y - 7], [x - Math.sign(x) * 8, y], [x, y + 8]]), '#b8a6cc', true, { lw: 1.8 });
  for (const y of [60, 96, 150]) P.stroke([[-26, y], [26, y - 14]], rgba('#ffffff', 0.4), 1.6, { clip: b });
  // the guard, its name struck in it
  const go = rounded([[-gw / 2, 0], [gw / 2, 0], [gw / 2 + 4, 16], [gw / 2 - 8, 34], [gw / 2 - 30, 30], [-gw / 2 + 30, 30], [-gw / 2 + 8, 34], [-gw / 2 - 4, 16]], 9);
  const g = P.add(poly(go), lin(0, 0, 0, 34, [[0, BRASS[0]], [0.2, BRASS[1]], [0.6, BRASS[2]], [1, BRASS[3]]]), true, { lw: 2.8 });
  cast(P, g, go, { C: BRASS, w: 3, warm: 0.3 });
  for (const s of [-1, 1]) { P.add(ell(s * (gw / 2 - 13), 17, 8, 8), rad(s * (gw / 2 - 13) - 3, 14, 12, [[0, '#ffd0c0'], [0.4, RED[1]], [1, RED[3]]]), true, { lw: 1.8 }); }
  forged(P, 'THE CRAG BLADE', -24, 23, 14, { mode: 'cut', clip: g, fat: 0.17 });
  // the grip, wound in hide, its studs the way up
  const gr = P.add(poly([[-17, 2], [17, 2], [15, -up + 34], [-15, -up + 34]]), lin(-17, 0, 17, 0, [[0, HIDE[1]], [0.4, HIDE[2]], [1, HIDE[3]]]), true, { lw: 2.6 });
  for (let y = -4; y > -up + 34; y -= 11) { P.stroke([[-18, y], [18, y - 8]], rgba(HIDE[4], 0.85), 2.2, { clip: gr }); P.stroke([[-18, y - 3], [18, y - 11]], rgba(HIDE[0], 0.6), 1.4, { clip: gr }); }
  // the pommel, flat on top where people stand
  const po = rounded([[-pw / 2, -up], [pw / 2, -up], [pw / 2 - 4, -up + 22], [pw / 2 - 20, -up + 42], [-pw / 2 + 20, -up + 42], [-pw / 2 + 4, -up + 22]], 8);
  const p = P.add(poly(po), lin(0, -up, 0, -up + 42, [[0, BRASS[0]], [0.25, BRASS[1]], [0.65, BRASS[2]], [1, BRASS[3]]]), true, { lw: 2.8 });
  cast(P, p, po, { C: BRASS, w: 3, warm: 0.3 });
  P.add(ell(0, -up + 22, 13, 12), rad(-4, -up + 17, 18, [[0, '#ffffff'], [0.2, '#ffc0b0'], [0.55, RED[1]], [1, RED[3]]]), true, { lw: 2 });
}, O);
// The rock it stands in: top middle at (0, 0), `w` across the top, `h` down to the street, cracked from the heat.
// where the heat goes up it
export const CRACKS = (h) => [[[0, 4], [-30, 40], [-48, 90], [-30, 140], [-44, h]], [[4, 4], [36, 46], [50, 88], [50, 150], [40, h]], [[-48, 92], [-84, 106]], [[52, 92], [92, 104]]].map((l) => cr(l, false, 6));
export const rock = (w, h) => piece(`hi:rock:${w}:${h}`, [-w / 2 - 60, -10, w / 2 + 60, h + 8], (P) => {
  const a = w / 2;
  const o = cr([[-a, 0], [0, -1], [a, 0], [a + 6, 24], [a - 6, 60], [a + 20, 110], [a + 12, 160], [a + 42, h + 6], [-a - 42, h + 6], [-a - 14, 170], [-a - 24, 120], [-a + 2, 70], [-a - 8, 28]], true, 5);
  const b = P.add(poly(o), lin(-a, 0, a * 0.8, h, [[0, '#8f86b8'], [0.4, '#655c94'], [0.8, '#433b70'], [1, '#33295a']]), true, { lw: 2.8 });
  // it split into blocks when the sword went in
  const blocks = [[[-a - 10, 2], [-34, 2], [-58, 66], [-a, 60]], [[34, 2], [a + 8, 2], [a - 4, 70], [52, 58]], [[-a + 4, 72], [-62, 76], [-40, 138], [-a - 20, 128]], [[46, 68], [a + 4, 78], [a + 18, 132], [64, 142]], [[-a - 22, 138], [-44, 148], [-58, h], [-a - 44, h]], [[60, 152], [a + 14, 144], [a + 44, h], [52, h]]];
  blocks.forEach((q, k) => {
    const r = rounded(q, 10);
    P.detail(poly(r), rgba(k % 2 ? '#8a80b4' : '#746aa4', 0.62), { clip: b });
    P.stroke(r.slice(0, 12).map(([x, y]) => [x + 2, y + 2.6]), rgba('#d8d0f4', 0.62), 2.6, { clip: b });
    P.stroke(r, rgba('#2a2152', 0.6), 2, { clip: b });
  });
  // cracks with the heat still in them
  for (const l of CRACKS(h)) {
    P.stroke(l, '#2a1844', 8, { clip: b }); P.stroke(l, HOT[4], 4.4, { clip: b }); P.stroke(l, HOT[2], 1.8, { clip: b });
  }
  P.glow(b, 0, 4, 84, HOT[2], 0.75);
  P.stroke([[-a, 2.4], [a, 2.4]], '#d4ccf0', 4, { clip: b });
  P.glow(b, 0, 2, 52, HOT[0], 0.8);
}, O);

// ---------- her hammer ----------
// The handle's end at (0, 0), running down to (dx, dy); then the head, its flat face the ledge (from `f0` to `f1`), gone
// through the roof below.
export const handle = (dx, dy) => piece(`hi:handle:${dx}:${dy}`, [-34, -24, dx + 60, dy + 70], (P) => {
  const l = Math.hypot(dx, dy);
  const [ux, uy] = [dx / l, dy / l];
  const q = (s, v) => [ux * s - uy * v, uy * s + ux * v];
  const o = rounded([q(-6, 0), q(l + 50, 0), q(l + 50, 34), q(-6, 34)], 8);
  const b = P.add(poly(o), (g) => { const [a, c] = [q(0, 0), q(0, 34)]; const f = g.createLinearGradient(a[0], a[1], c[0], c[1]); [[0, OAK[0]], [0.25, OAK[1]], [0.6, OAK[2]], [1, OAK[3]]].forEach(([u, k]) => f.addColorStop(u, k)); return f; }, true, { lw: 2.8 });
  for (let k = 0; k < 9; k++) { const [s, v] = [l * (0.36 + 0.6 * hash(k * 3 + 1)), 8 + 20 * hash(k + 5)]; P.stroke([q(s, v), q(s + 30 + 40 * hash(k), v + 1.4)], rgba(OAK[3], 0.45), 1.6, { clip: b }); }
  for (const s of [l * 0.52, l * 0.78]) { P.stroke(cr([q(s - 10, 17), q(s, 11), q(s + 12, 17), q(s, 23), q(s - 10, 17)], false, 5), rgba(OAK[4], 0.5), 1.6, { clip: b }); P.detail(ell(...q(s, 17), 4, 3, 0.4), rgba(OAK[4], 0.4), { clip: b }); }
  // the hide wound round the end she held
  for (let s = 18; s < l * 0.34; s += 12) { P.stroke([q(s, -2), q(s + 8, 36)], INK, 12, { clip: b }); P.stroke([q(s, -2), q(s + 8, 36)], HIDE[(s / 12) & 1 ? 2 : 1], 9, { clip: b }); P.stroke([q(s - 2, 4), q(s + 1, 16)], rgba(HIDE[0], 0.7), 2, { clip: b }); }
  P.stroke([q(-6, 2.4), q(l + 50, 2.4)], rgba('#fff2d8', 0.8), 3.6, { clip: b });
  P.stroke([q(-6, 31), q(l + 50, 31)], rgba(HOT[3], 0.28), 4, { clip: b });
  const cap = rounded([q(-12, -2), q(10, -2), q(10, 36), q(-12, 36)], 6);
  const c = P.add(poly(cap), BRASS[2], true, { lw: 2.4 });
  P.stroke([q(-9, 3), q(7, 3)], BRASS[0], 3, { clip: c }); P.stroke([q(-9, 30), q(7, 30)], rgba(BRASS[3], 0.9), 6, { clip: c });
}, O);
export const HEADL = 205;
export const hammer = (fx, fy) => piece(`hi:hammer:${fx}:${fy}`, [-fy / Math.hypot(fx, fy) * HEADL - 14, -8, fx + 14, fy + HEADL + 8], (P) => {
  const l = Math.hypot(fx, fy);
  const [ux, uy] = [fx / l, fy / l];
  const q = (u, v) => [ux * u - uy * v, uy * u + ux * v];
  const grad = (stops) => (g) => { const [a, c] = [q(0, 0), q(l, 0)]; const f = g.createLinearGradient(a[0], a[1], c[0], c[1]); stops.forEach(([u, k]) => f.addColorStop(u, k)); return f; };
  const steel = grad([[0, IRON[2]], [0.14, IRON[0]], [0.3, IRON[1]], [0.62, IRON[2]], [0.9, IRON[3]], [1, IRON[4]]]);
  const body = rounded([q(14, 34), q(l - 14, 34), q(l - 14, HEADL), q(14, HEADL)], 8);
  const b = P.add(poly(body), grad([[0, IRON[2]], [0.2, IRON[1]], [0.5, IRON[2]], [0.86, IRON[3]], [1, IRON[4]]]), true, { lw: 2.8 });
  cast(P, b, body, { w: 3, warm: 0.4, dents: 7, seed: 6, box: [q(40, 60)[0] - 60, 90, q(l - 40, 60)[0] - 30, 190] });
  // the band with her mark: a flame in a ring
  const m = q(l / 2, 96);
  P.add(ell(...m, 27, 27), BRASS[3], true, { lw: 2.2 });
  P.detail(ell(m[0] - 1, m[1] - 1, 23, 23), IRON[4]);
  P.detail(smooth([[0, -17], [7, -7], [12, 5], [7, 15], [0, 18], [-8, 15], [-12, 5], [-6, -2], [-4, -9]].map(([x, y]) => [m[0] + x * ux - y * uy, m[1] + x * uy + y * ux])), HOT[3]);
  P.detail(smooth([[1, -3], [5, 5], [3, 12], [-3, 12], [-5, 5]].map(([x, y]) => [m[0] + x * ux - y * uy, m[1] + x * uy + y * ux])), HOT[1]);
  // the face: worn flat and bright, its edge rolled over by a thousand blows
  const fo = rounded([q(0, 0), q(l, 0), q(l + 3, 18), q(l - 10, 38), q(10, 38), q(-3, 18)], 9);
  const f = P.add(poly(fo), steel, true, { lw: 2.8 });
  P.stroke([q(4, 3), q(l - 4, 3)], '#ffffff', 5, { clip: f });
  P.stroke([q(4, 33), q(l - 4, 33)], rgba(IRON[4], 0.7), 5, { clip: f });
  for (const u of [0.2, 0.47, 0.8]) P.stroke([q(l * u, 12), q(l * u + 14, 13)], rgba(IRON[0], 0.8), 2, { clip: f });
}, O);

// ---------- the Great Forge ----------
// She sleeps with her chin on the street. Foot of her belly at (0, 0). Her mouth, eye, wing and the rest are placed here.
export const DRAGON = { mouth: [-352, -224], throat: [-268, -6], eye: [-254, -136], nose: [-340, -112], belly: [-2, -120], wing: [92, -226], pump: [136, 224, -76], pipe: [276, -484] };
// her neck and belly as outlines, for the light of her breath going down them
const NECK = [[-84, -236], [-146, -214], [-196, -176], [-232, -128], [-244, -84]];
export const THROAT = ribbon(NECK, (u) => 118 - 22 * u, { n: 10 });
export const BELLY = cr([[-112, -274], [-50, -300], [0, -313], [48, -304], [100, -276], [128, -200], [132, -120], [108, -46], [60, -22], [-84, -22], [-132, -50], [-152, -128], [-142, -214]], true, 6);
export const dragon = () => piece('hi:dragon', [-378, -340, 330, 10], (P) => {
  // the plates of her spine, behind the saddle
  for (const [x, y, s, r] of [[-196, -238, 30, -0.7], [-164, -272, 34, -0.45], [-126, -300, 36, -0.2]]) {
    const c = Math.cos(r); const n = Math.sin(r);
    const b = P.add(poly(rounded([[-s * 0.6, 14], [s * 0.6, 14], [s * 0.24, -s * 0.72], [0, -s], [-s * 0.3, -s * 0.66]].map(([a, d]) => [x + a * c - d * n, y + a * n + d * c]), 6)), lin(0, y - s, 0, y + 10, [[0, RED[1]], [1, RED[3]]]), true, { lw: 2.4 });
    P.stroke([[x - s * 0.2 * c, y - s * 0.6], [x - s * 0.4, y + 4]], rgba(RED[0], 0.5), 3, { clip: b });
  }
  // feet
  for (const x of [-112, 84]) {
    const o = cr([[x - 34, 6], [x - 42, -8], [x - 30, -22], [x - 12, -52], [x + 24, -54], [x + 30, -20], [x + 28, 6]], true, 6);
    const f = P.add(poly(o), iron(x - 40, x + 34, 0, 0), true, { lw: 2.6 });
    P.stroke([[x - 30, -18], [x - 8, -40]], rgba(IRON[0], 0.6), 3, { clip: f });
    for (const k of [-34, -18, -2]) { const c = P.add(smooth([[x + k - 7, 5], [x + k - 7, -7], [x + k, -11], [x + k + 7, -6], [x + k + 7, 5]]), lin(0, -10, 0, 5, [[0, CREAM[1]], [1, CREAM[3]]]), true, { lw: 1.8 }); P.stroke([[x + k - 3, -7], [x + k - 4, 1]], '#ffffff', 1.4, { clip: c }); }
  }
  // the neck
  const nb = P.add(poly(THROAT), lin(-220, -230, -120, -80, [[0, IRON[1]], [0.3, IRON[2]], [0.7, IRON[3]], [1, IRON[4]]]), true, { lw: 2.8 });
  const nl = cr(NECK, false, 10);
  for (let k = 4; k < nl.length - 4; k += 7) {
    const [a, b] = [nl[k - 1], nl[k + 1]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, ny] = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
    const c = nl[k];
    const bow = (u) => [c[0] + nx * u + (b[0] - a[0]) / d * 10 * (1 - (u / 60) ** 2), c[1] + ny * u + (b[1] - a[1]) / d * 10 * (1 - (u / 60) ** 2)];
    const ln = Array.from({ length: 9 }, (_, i) => bow(-64 + i * 16));
    P.stroke(ln, INK, 2.6, { clip: nb }); P.stroke(ln.map(([x, y]) => [x + 2.6, y - 2]), rgba(IRON[0], 0.6), 2, { clip: nb });
  }
  P.stroke(nl.map(([x, y], i) => [x + 44, y + 26 - i * 0.2]), rgba(HOT[3], 0.26), 12, { clip: nb });
  // her belly: a stove you could stand up in
  const b = P.add(poly(BELLY), lin(-150, -240, 150, -60, [[0, IRON[1]], [0.18, mixHex(IRON[0], IRON[1], 0.4)], [0.4, IRON[2]], [0.72, IRON[3]], [1, IRON[4]]]), true, { lw: 3 });
  cast(P, b, BELLY, { w: 5, warm: 0.5, dents: 10, seed: 21, box: [-120, -250, 110, -60] });
  for (const y of [-238, -60]) {
    const ln = cr([[-160, y - 10], [-60, y + 10], [40, y + 10], [140, y - 10]], false, 8);
    P.stroke(ln, INK, 18, { clip: b }); P.stroke(ln, BRASS[2], 13, { clip: b }); P.stroke(ln.map(([x, v]) => [x, v - 4]), BRASS[0], 2.4, { clip: b }); P.stroke(ln.map(([x, v]) => [x, v + 4.6]), BRASS[3], 2.4, { clip: b });
    for (let k = 1; k < 8; k++) { const q = ln[Math.round((k / 8) * (ln.length - 1))]; rivet(P, q[0], q[1], 3, IRON, b); }
  }
  // the top of her back, worn level
  const top = cr([[-100, -291], [-50, -307], [-5, -313], [40, -307], [90, -291]], false, 8);
  P.stroke(top.map(([x, y]) => [x, y + 4]), IRON[0], 7, { clip: b });
  // the door in her belly
  const [bx, by] = [-2, -126];
  P.add(ell(bx, by, 52, 50), BRASS[2], true, { lw: 2.8 });
  P.stroke(Array.from({ length: 20 }, (_, i) => [bx + Math.cos(2.6 + i * 0.13) * 50, by + Math.sin(2.6 + i * 0.13) * 46]), BRASS[0], 3);
  const win = P.add(ell(bx, by, 44, 40), rad(bx, by + 20, 70, [[0, '#ffb050'], [0.4, '#d04438'], [1, '#4a1438']]), true, { lw: 2.2 });
  for (const x of [-28, -14, 0, 14, 28]) { P.stroke([[bx + x, by - 46], [bx + x, by + 46]], INK, 7, { clip: win }); P.stroke([[bx + x, by - 46], [bx + x, by + 46]], IRON[3], 4.4, { clip: win }); P.stroke([[bx + x - 1.2, by - 46], [bx + x - 1.2, by + 46]], rgba(IRON[0], 0.6), 1.2, { clip: win }); }
  for (const y of [-26, 26]) plate(P, [[bx + 48, by + y - 8], [bx + 68, by + y - 7], [bx + 68, by + y + 7], [bx + 48, by + y + 8]], { r: 3, C: BRASS, w: 1.6, lw: 2 });
  const np = rounded([[-72, -214], [66, -214], [65, -190], [-71, -190]], 6);
  const pl = P.add(poly(np), lin(0, -214, 0, -188, [[0, IRON[4]], [1, IRON[5]]]), true, { lw: 2.4 });
  P.stroke([[-68, -212], [62, -212]], rgba(IRON[1], 0.7), 1.6, { clip: pl });
  for (const x of [-66, 60]) rivet(P, x, -202, 2.2);
  forged(P, 'GREAT FORGE', -3, -196, 12, { seed: 6 });
  // ---- the head ----
  // the throat behind the teeth
  const th = P.add(poly(rounded([[-352, -84], [-230, -100], [-218, 2], [-346, 2]], 8)), lin(-350, 0, -220, 0, [[0, '#5a1a3a'], [0.5, '#a83038'], [1, '#ff9a44']]), false);
  P.glow(th, -250, -20, 90, HOT[1], 0.6);
  // the lower jaw, lying on the street
  const lj = rounded([[-360, -20], [-346, -26], [-300, -14], [-236, -14], [-212, -34], [-196, 6], [-356, 6]], 7);
  const j = P.add(poly(lj), iron(-362, -196, 0, 0), true, { lw: 2.8 });
  P.stroke([[-356, -18], [-300, -10], [-230, -10]], rgba(IRON[0], 0.7), 2.4, { clip: j });
  // the upper
  const uj = cr([[-368, -92], [-362, -116], [-334, -128], [-296, -134], [-276, -158], [-240, -166], [-206, -146], [-194, -100], [-200, -54], [-212, -30], [-232, -44], [-246, -72], [-296, -80], [-346, -74]], true, 6);
  const u = P.add(poly(uj), lin(-330, -150, -240, -50, [[0, IRON[0]], [0.24, IRON[1]], [0.55, IRON[2]], [1, IRON[4]]]), true, { lw: 3 });
  cast(P, u, uj, { w: 4, warm: 0.6, dents: 3, seed: 2, box: [-320, -110, -220, -80] });
  P.stroke(cr([[-346, -78], [-296, -84], [-246, -76], [-232, -48]], false, 6), rgba(HOT[2], 0.75), 3.4, { clip: u });
  P.stroke(cr([[-356, -100], [-320, -106], [-290, -102], [-262, -92]], false, 6), rgba(IRON[4], 0.5), 2, { clip: u });
  // her nostril, and the ring somebody brave put through it
  P.add(ell(-342, -108, 8, 5.6, -0.4), '#3a1634', true, { lw: 1.8 });
  P.stroke(Array.from({ length: 13 }, (_, i) => [-350 + Math.cos(-0.6 + i * 0.36) * 11, -88 + Math.sin(-0.6 + i * 0.36) * 12]), INK, 6.4);
  P.stroke(Array.from({ length: 13 }, (_, i) => [-350 + Math.cos(-0.6 + i * 0.36) * 11, -88 + Math.sin(-0.6 + i * 0.36) * 12]), BRASS[1], 3.4);
  // the eye's hollow (the eye itself is drawn live)
  P.add(ell(-254, -134, 17, 14, -0.2), IRON[4], true, { lw: 2.2 });
  // horns, swept back
  for (const [x, y, k] of [[-222, -160, 1], [-206, -144, 0.74]]) {
    const l = [[x, y + 6], [x + 22 * k, y - 22 * k], [x + 52 * k, y - 32 * k], [x + 78 * k, y - 26 * k]];
    const h = P.add(poly(ribbon(l, (q) => 20 * k * (1 - q * 0.86), { n: 8 })), lin(x, y, x + 70, y - 20, [[0, '#c89c90'], [0.5, '#f2dcc0'], [1, '#fffaf0']]), true, { lw: 2.4 });
    for (const q of [0.2, 0.4, 0.6]) { const c = cr(l, false, 8); const z = c[Math.round(q * (c.length - 1))]; P.stroke([[z[0] - 5, z[1] - 10], [z[0] + 4, z[1] + 10]], rgba('#9a6c74', 0.5), 1.6, { clip: h }); }
  }
}, O);
export const teeth = () => piece('hi:teeth', [-356, -90, -268, -6], (P) => {
  // teeth: blunt, round, more a grate than a bite
  for (const [x, y, d, w] of [[-344, -76, 1, 7], [-322, -79, 1, 6], [-300, -81, 1, 6], [-278, -79, 1, 5.4], [-340, -24, -1, 6], [-316, -18, -1, 6], [-292, -15, -1, 5.4]]) P.add(smooth([[x - w, y], [x - w * 0.8, y + d * 10], [x, y + d * 15], [x + w * 0.8, y + d * 10], [x + w, y]]), lin(0, y, 0, y + d * 15, [[0, CREAM[3]], [0.5, CREAM[1]]]), true, { lw: 1.8 });
}, O);
// Her tail: stovepipe in joints, behind her. The cowl at its end is the ledge, `w` across.
export const pipe = (w, tx, ty) => piece(`hi:pipe:${w}:${tx}:${ty}`, [70, ty - 10, tx + w / 2 + 24, -120], (P) => {
  const l = cr([[80, -176], [150, -158], [206, -190], [222, -256], [200, -320], [206, -392], [tx - 22, ty + 64], [tx, ty + 18]], false, 12);
  const b = P.add(poly(ribbon(l.filter((_, i) => i % 3 === 0), (u) => 58 - 14 * u, { n: 4, caps: false })), iron(150, 300, -300, -260), true, { lw: 2.8 });
  P.stroke(l.map(([x, y]) => [x - 12, y - 7]), rgba(IRON[0], 0.62), 6, { clip: b });
  P.stroke(l.map(([x, y]) => [x + 18, y + 12]), rgba(HOT[3], 0.2), 6, { clip: b });
  for (let k = 10; k < l.length - 34; k += 12) {
    const [a, c] = [l[k - 2], l[k + 2]];
    const d = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const [nx, ny] = [-(c[1] - a[1]) / d, (c[0] - a[0]) / d];
    const h = (58 - 14 * (k / l.length)) / 2 + 3;
    const [p, q] = [[l[k][0] - nx * h, l[k][1] - ny * h], [l[k][0] + nx * h, l[k][1] + ny * h]];
    P.stroke([p, q], INK, 12); P.stroke([p, q], IRON[2], 7.4);
    P.stroke([[lerp(p[0], q[0], 0.1), lerp(p[1], q[1], 0.1)], [lerp(p[0], q[0], 0.4), lerp(p[1], q[1], 0.4)]], nx * 1 + ny > 0 ? IRON[0] : IRON[1], 3);
    for (const u of [0.25, 0.75]) rivet(P, lerp(p[0], q[0], u), lerp(p[1], q[1], u), 2);
  }
  // the cowl: an arrowhead of a tail's end, flat on top
  const o = rounded([[tx - w / 2, ty], [tx + w / 2, ty], [tx + w / 2 + 12, ty + 15], [tx + 24, ty + 34], [tx - 24, ty + 34], [tx - w / 2 - 12, ty + 15]], 6);
  const c = P.add(poly(o), lin(0, ty, 0, ty + 34, [[0, RED[1]], [0.4, RED[2]], [1, RED[3]]]), true, { lw: 2.8 });
  P.stroke([[tx - w / 2, ty + 3], [tx + w / 2, ty + 3]], RED[0], 4, { clip: c });
  for (const x of [-22, -8, 8, 22]) P.add(poly(rounded([[tx + x - 4, ty + 14], [tx + x + 4, ty + 14], [tx + x + 3.4, ty + 24], [tx + x - 3.4, ty + 24]], 2.4)), '#3a1634', true, { lw: 1.2 });
}, O);
// Her wing, rooted at (0, 0), pointing right and a little down when it's slack: hide over three bones, patched.
export const WINGL = 196;
export const wing = () => piece('hi:wing', [-26, -60, 214, 132], (P) => {
  const bones = [[[0, 0], [58, -30], [120, -30], [196, 8]], [[40, -22], [92, 10], [150, 44], [176, 66]], [[24, -10], [58, 32], [98, 78], [118, 108]]];
  const edge = cr([[0, 0], [58, -30], [120, -30], [196, 8], [178, 30], [176, 66], [142, 74], [118, 108], [82, 84], [40, 62], [10, 24]], true, 6);
  const b = P.add(poly(edge), lin(60, -30, 120, 110, [[0, RED[1]], [0.45, RED[2]], [1, RED[3]]]), true, { lw: 2.8 });
  for (const [a, d] of [[[58, -20], [160, 30]], [[70, 6], [146, 62]], [[40, 8], [100, 78]], [[50, 30], [80, 78]]]) P.stroke(cr([a, [(a[0] + d[0]) / 2 + 4, (a[1] + d[1]) / 2 + 10], d], false, 6), rgba(RED[3], 0.55), 6, { clip: b });
  P.stroke(cr([[70, -14], [120, -10], [172, 18]], false, 6), rgba(RED[0], 0.4), 5, { clip: b });
  const pt = P.add(poly(rounded([[96, 28], [122, 22], [130, 44], [104, 52]], 4)), HIDE[1], true, { lw: 1.8 });
  P.stroke([[99, 31], [121, 25], [127, 43], [106, 49], [99, 31]], HIDE[3], 1.2, { clip: pt, dash: [3, 2.6] });
  for (const [k, l] of bones.entries()) bar(P, l, k ? 9 : 14, { widths: (u) => (k ? 10 : 17) * (1 - 0.55 * u), C: IRON, n: 8, lw: 2.2 });
  P.add(ell(0, 0, 19, 19), iron(-18, 20, -16, 14), true, { lw: 2.8 });
  P.add(ell(0, 0, 9, 9), rad(-3, -3, 13, [[0, BRASS[0]], [0.5, BRASS[2]], [1, BRASS[3]]]), true, { lw: 1.8 });
}, O);
export const eyelid = () => piece('hi:eyelid', [-22, -18, 22, 18], (P) => {
  const b = P.add(ell(0, 0, 17, 14, -0.2), lin(0, -14, 0, 12, [[0, IRON[0]], [0.5, IRON[2]], [1, IRON[3]]]), true, { lw: 2.2 });
  P.stroke(cr([[-15, 4], [-5, 9], [7, 8], [16, 0]], false, 6), INK, 2.4, { clip: b });
}, O);
export { TAU };
