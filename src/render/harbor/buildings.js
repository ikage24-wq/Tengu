// Pastel Harbor's buildings and pieces (render/harbor/index.js places them where layout.js says), each painted once
// round its own foot's middle (0, 0) with the maps' kit, at the softer standard (2026-12-02): thin outlines in a soft
// warm ink, shading in soft bands, no rows of identical blobs. The thieves' port trying very hard to look honest: a
// padlock on the clock, a chain on the bench, "NOT STOLEN" tags, the galleon freshly renamed, the warehouse "definitely
// empty".
import { TAU, lerp, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, piece } from '../bossart/kit.js';
import { WOOD, STONE, PETAL, GRASS, rng, rect, flower } from '../sproutvillage/ground.js';
import { CREAM, PINK, MINT, SKY, PLUM, RED, GLASS, flowerBox } from '../sproutvillage/buildings.js';
import { letterSign, letterWords, lettersReady } from '../lettering.js';
// (a piece with words on it is keyed on the fonts being in, so it's painted again once they arrive)
const F = () => (lettersReady() ? 'f' : 'n');

export const INK = '#8a6a74';
const O = { out: INK, lw: 1.4 };
const BUTTER = ['#fffbe8', '#fff0c0', '#f4d88a', '#d8b464', '#a88a46'];
const PEACH = ['#fff2ea', '#ffd8c4', '#f4b498', '#d68e74', '#a8685a'];
const LILAC = ['#f6f0ff', '#e0d4fc', '#c4b2ee', '#9c88cc', '#6e5c9a'];
export const COLOURS = { pink: PINK, lilac: LILAC, butter: BUTTER, mint: MINT, sky: SKY, peach: PEACH };
const IRON = ['#e8e4f0', '#b8b0c8', '#8a80a0', '#625878', '#403a52'];
const BRICK = ['#ffe4dc', '#f4bcae', '#e09484', '#bc6e64', '#8a4c4c'];
const SAIL = ['#ffffff', '#fff6ec', '#f2e2d4', '#d8c2b4', '#a89080'];
const lit = (x, y, w, h) => lin(0, y, 0, y + h, [[0, '#fff6d8'], [1, '#ffd890']]);

// A window: frame, lit glass, a cross bar, shutters or a little flower box.
function window1(P, x, y, w, h, pal, { shutters = false, box = false, arch = false } = {}) {
  const shape = arch ? poly(cr([[x, y + h], [x, y + h * 0.35], [x + w / 2, y], [x + w, y + h * 0.35], [x + w, y + h]], true, 3)) : rect(x, y, w, h);
  P.add(shape, lit(x, y, w, h), true, { lw: 1.1, lc: pal[4] });
  P.stroke([[x + w / 2, y + 2], [x + w / 2, y + h - 1]], rgba(pal[0], 0.9), 1.4);
  P.stroke([[x + 1, y + h * 0.5], [x + w - 1, y + h * 0.5]], rgba(pal[0], 0.9), 1.4);
  if (shutters) for (const sx of [x - w * 0.42 - 1, x + w + 1]) P.add(rect(sx, y, w * 0.42, h), lin(sx, 0, sx + w * 0.42, 0, [[0, pal[2]], [1, pal[3]]]), true, { lw: 0.9, lc: pal[4] });
  if (box) flowerBox(P, x - 2, y + h + 1, w + 4);
}

// ---------- canal houses: tall and thin, each its own gable and colour ----------
export function canalHousePiece(h) {
  const pal = COLOURS[h.c] ?? PINK;
  const { w } = h;
  const H = h.h;
  return piece(`hb:house:${w}:${H}:${h.c}:${h.gable}:${h.seed}`, [-w / 2 - 14, -H - 60, w / 2 + 14, 4], (P) => {
    const r = rng(h.seed);
    P.detail(ell(0, 1, w * 0.56, 4), rgba('#5a4050', 0.18));
    const body = rect(-w / 2, -H, w, H);
    P.add(body, lin(-w / 2, 0, w / 2, 0, [[0, pal[1]], [0.6, pal[2]], [1, mixHex(pal[2], pal[3], 0.5)]]), true, { lw: 1.4, lc: pal[4] });
    P.band(body, [[-w / 2 + 3, -H], [-w / 2 + 3, 0]], 5, rgba(pal[0], 0.6));
    // the gable on top: stepped, bell or a neck with a hoist beam
    let top;
    if (h.gable === 'step') top = poly([[-w / 2, -H], [-w / 2, -H - 16], [-w / 3, -H - 16], [-w / 3, -H - 32], [-w / 6, -H - 32], [-w / 6, -H - 48], [w / 6, -H - 48], [w / 6, -H - 32], [w / 3, -H - 32], [w / 3, -H - 16], [w / 2, -H - 16], [w / 2, -H]]);
    else if (h.gable === 'bell') top = poly(cr([[-w / 2, -H], [-w / 2, -H - 10], [-w / 3, -H - 24], [-w / 5, -H - 46], [0, -H - 54], [w / 5, -H - 46], [w / 3, -H - 24], [w / 2, -H - 10], [w / 2, -H]], true, 3));
    else top = poly(cr([[-w / 2, -H], [-w / 2, -H - 8], [-w / 4, -H - 14], [-w / 4, -H - 42], [w / 4, -H - 42], [w / 4, -H - 14], [w / 2, -H - 8], [w / 2, -H]], true, 2));
    P.add(top, lin(0, -H - 54, 0, -H, [[0, pal[1]], [1, pal[2]]]), true, { lw: 1.4, lc: pal[4] });
    P.stroke([[-w / 2 - 2, -H], [w / 2 + 2, -H]], CREAM.hi, 4);
    if (h.gable === 'neck') {
      P.add(rect(-4, -H - 50, 8, 10), WOOD[3], true, { lw: 1 });
      P.stroke([[0, -H - 40], [0, -H - 24]], '#8a7060', 1);
    }
    // a round window up in the gable
    P.add(ell(0, -H - 22, 7, 7), lit(-7, -H - 29, 14, 14), true, { lw: 1, lc: pal[4] });
    // the upper floors: a string course under each (a lit band and its shadow), three windows a floor with shutters
    // on one floor and flower boxes on another
    const fTop = -H + 14;
    const shopTop = -62;
    const floors = Math.max(1, Math.floor((shopTop - fTop - 10) / 52));
    const fh = (shopTop - fTop - 10) / floors;
    for (let f = 0; f < floors; f++) {
      const fy = fTop + f * fh;
      P.stroke([[-w / 2, fy + fh - 2], [w / 2, fy + fh - 2]], rgba(pal[0], 0.85), 2.4);
      P.stroke([[-w / 2, fy + fh + 1], [w / 2, fy + fh + 1]], rgba(pal[3], 0.5), 1.2);
      const ww = w * 0.17;
      const xs = w > 100 ? [-w * 0.36, -ww / 2, w * 0.36 - ww] : [-w * 0.3, w * 0.3 - ww];
      for (const wx of xs) window1(P, wx, fy + 10, ww, Math.min(30, fh - 20), pal, { shutters: f === 0 && r() < 0.6, box: f === floors - 1, arch: f === 0 && h.gable === 'bell' });
    }
    // the shop floor: a striped awning over a wide window and the door with its fanlight
    const stripe = mixHex(pal[2], '#ffffff', 0.15);
    for (let i = 0; i < 6; i++) {
      const ax = -w / 2 + 4 + i * ((w - 8) / 6);
      P.add(poly([[ax, shopTop - 4], [ax + (w - 8) / 6, shopTop - 4], [ax + (w - 8) / 6 + 2, shopTop + 10], [ax + 2, shopTop + 10]]), i % 2 ? '#ffffff' : stripe, true, { lw: 0.8, lc: pal[4] });
    }
    for (let i = 0; i < 6; i++) P.add(ell(-w / 2 + 6 + (i + 0.5) * ((w - 8) / 6), shopTop + 10, (w - 8) / 12, 3), i % 2 ? '#ffffff' : stripe, true, { lw: 0.7, lc: pal[4] });
    window1(P, -w / 2 + 10, shopTop + 22, w * 0.38, 26, pal, {});
    const dx = w * 0.16;
    P.add(poly(cr([[dx - 13, 0], [dx - 13, -38], [dx, -48], [dx + 13, -38], [dx + 13, 0]], true, 2)), lin(dx - 13, 0, dx + 13, 0, [[0, mixHex(pal[3], WOOD[3], 0.6)], [1, WOOD[4]]]), true, { lw: 1.2, lc: pal[4] });
    P.add(poly(cr([[dx - 9, -38], [dx, -45], [dx + 9, -38]], true, 2)), lit(dx - 9, -45, 18, 8), true, { lw: 0.7, lc: pal[4] });
    P.add(ell(dx + 7, -20, 1.5, 1.5), '#ffe08a', true, { lw: 0.6 });
    P.add(rect(dx - 17, -3, 34, 4), STONE.base, true, { lw: 0.8, lc: STONE.deep });
    // a little lamp on a bracket by the door
    P.stroke([[dx + 16, -44], [dx + 22, -44]], '#625878', 1.2);
    P.add(rect(dx + 19, -44, 6, 8), lit(dx + 19, -44, 6, 8), true, { lw: 0.7, lc: '#625878' });
  }, O);
}

// ---------- the Fish Market ----------
export function fishStallPiece() {
  return piece(`hb:fishstall:${F()}`, [-62, -118, 62, 4], (P) => {
    P.detail(ell(0, 1, 58, 4), rgba('#5a4050', 0.18));
    for (const x of [-52, 46]) P.add(rect(x, -96, 6, 96), lin(x, 0, x + 6, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.2 });
    // the striped awning, scalloped
    const aw = [];
    for (let i = 0; i <= 8; i++) aw.push([-60 + i * 15, -88 + (i % 2) * 6]);
    for (let i = 0; i < 8; i++) P.add(poly([[-58 + i * 15, -108], [-43 + i * 15, -108], [-45 + i * 15, -88], [-60 + i * 15, -88]]), i % 2 ? '#ffffff' : SKY[2], true, { lw: 0.9, lc: SKY[4] });
    for (let i = 0; i < 8; i++) P.add(ell(-52 + i * 15, -88, 7.5, 4), i % 2 ? '#ffffff' : SKY[2], true, { lw: 0.8, lc: SKY[4] });
    // the counter, the ice tray and the fish on it, a scale
    P.add(rect(-54, -44, 108, 44), lin(0, -44, 0, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.3 });
    P.add(rect(-50, -54, 100, 12), lin(0, -54, 0, -42, [[0, '#f4fbff'], [1, '#c6e6f6']]), true, { lw: 1, lc: SKY[3] });
    const r = rng(3);
    for (let i = 0; i < 6; i++) {
      const fx = -40 + i * 16;
      const fc = ['#9ad0f0', '#ffb0a0', '#c8d8f0'][i % 3];
      P.add(poly(cr([[fx - 7, -54], [fx - 2, -58], [fx + 5, -56], [fx + 8, -52], [fx + 5, -50], [fx - 2, -50]], true, 2)), fc, true, { lw: 0.8, lc: mixHex(fc, '#3a2a40', 0.4) });
      P.add(poly([[fx + 6, -54], [fx + 11, -57], [fx + 11, -51]]), fc, true, { lw: 0.7, lc: mixHex(fc, '#3a2a40', 0.4) });
      P.detail(ell(fx - 3, -55, 0.9, 0.9), '#3a2a40');
    }
    // the honest tags: "NOT STOLEN" on little strings
    for (const [x, t] of [[-30, 'NOT STOLEN'], [20, 'HONEST!']]) {
      P.stroke([[x, -88], [x, -72]], '#8a7a8a', 0.6);
      letterSign(P, x, -67, t, 'tag', 32);
    }
    for (let i = 0; i < 4; i++) P.detail(ell(-40 + i * 26 + r() * 6, -22, 6, 1.2), rgba(WOOD[3], 0.35));
  }, O);
}
// Marlo's cart: a little wheeled cart with a canopy, bottles and parcels, his sign.
export function cartPiece() {
  return piece(`hb:cart:${F()}`, [-50, -104, 50, 6], (P) => {
    P.add(rect(-42, -40, 84, 26), lin(0, -40, 0, -14, [[0, PEACH[1]], [1, PEACH[3]]]), true, { lw: 1.3 });
    for (const x of [-26, 26]) {
      P.add(ell(x, -10, 10, 10), WOOD[2], true, { lw: 1.2 });
      P.add(ell(x, -10, 3, 3), WOOD[4], true, { lw: 0.8 });
      for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; P.stroke([[x, -10], [x + Math.cos(a) * 9, -10 + Math.sin(a) * 9]], WOOD[3], 1); }
    }
    for (const x of [-40, 38]) P.add(rect(x, -84, 4, 44), WOOD[3], true, { lw: 1 });
    P.add(poly(cr([[-48, -82], [0, -96], [48, -82], [44, -76], [0, -88], [-44, -76]], true, 3)), lin(0, -96, 0, -76, [[0, PLUM[1]], [1, PLUM[2]]]), true, { lw: 1.2, lc: PLUM[4] });
    for (const [x, c] of [[-28, '#9ad8f0'], [-16, '#ffb0c0'], [-4, '#c8f0b8']]) {
      P.add(poly(cr([[x - 4, -40], [x - 4, -50], [x - 1.5, -53], [x - 1.5, -58], [x + 1.5, -58], [x + 1.5, -53], [x + 4, -50], [x + 4, -40]], true, 2)), lin(x - 4, 0, x + 4, 0, [[0, mixHex(c, '#ffffff', 0.5)], [1, c]]), true, { lw: 0.8 });
    }
    P.add(rect(8, -54, 24, 14), '#e8c8a0', true, { lw: 1 });
    P.stroke([[8, -47], [32, -47]], '#c09060', 1);
    letterSign(P, 0, -92, "Marlo's Wares", 'merchant', 66);
  }, O);
}
export function chainBenchPiece() {
  return piece('hb:chainbench', [-34, -26, 34, 4], (P) => {
    for (const x of [-24, 22]) P.add(rect(x, -12, 4, 12), IRON[3], true, { lw: 0.9 });
    P.add(rect(-30, -16, 60, 5), lin(0, -16, 0, -11, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1 });
    P.add(rect(-30, -26, 60, 5), lin(0, -26, 0, -21, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1 });
    for (const x of [-26, 24]) P.add(rect(x, -26, 3, 10), WOOD[3], true, { lw: 0.8 });
    // chained to a ring in the street
    for (let k = 0; k <= 5; k++) P.add(ell(26 + k * 1.6, -11 + k * 2.2, 1.8, 1.2, 0.6), IRON[1], true, { lw: 0.6, lc: IRON[3] });
    P.add(ell(36, 0, 3.2, 1.4), IRON[2], true, { lw: 0.7 });
  }, O);
}

// ---------- Harbor Square ----------
export const CLOCK = { h: 300, face: -236, r: 18 };
export function clockTowerPiece() {
  const { h, face, r } = CLOCK;
  return piece('hb:clock', [-38, -h - 64, 38, 4], (P) => {
    P.detail(ell(0, 1, 34, 3.4), rgba('#5a4050', 0.18));
    const body = poly([[-26, 0], [-22, -h], [22, -h], [26, 0]]);
    P.add(body, lin(-26, 0, 26, 0, [[0, CREAM.hi], [0.55, CREAM.base], [1, CREAM.sh]]), true, { lw: 1.4 });
    for (let k = 1; k < 6; k++) P.stroke([[-25 + k * 0.6, -k * h / 6], [25 - k * 0.6, -k * h / 6]], rgba(CREAM.deep, 0.4), 1, { clip: body });
    for (const y of [-70, -140]) window1(P, -6, y, 12, 22, PEACH, { arch: true });
    P.add(poly(cr([[-12, 0], [-12, -34], [0, -42], [12, -34], [12, 0]], true, 2)), WOOD[3], true, { lw: 1.1 });
    // the clock face (its hands and the padlock are drawn live), the belfry, the green spire, a little flag
    P.add(ell(0, face, r + 4, r + 4), CREAM.base, true, { lw: 1.2 });
    P.add(ell(0, face, r, r), rad(-4, face - 4, r * 1.4, [[0, '#ffffff'], [1, '#f2e8d8']]), true, { lw: 1 });
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; P.stroke([[Math.cos(a) * (r - 4), face + Math.sin(a) * (r - 4)], [Math.cos(a) * (r - 1.5), face + Math.sin(a) * (r - 1.5)]], '#7a6a7a', k % 3 ? 0.8 : 1.6); }
    P.add(rect(-24, -h - 34, 48, 34), lin(0, -h - 34, 0, -h, [[0, CREAM.lt], [1, CREAM.sh]]), true, { lw: 1.3 });
    P.add(poly(cr([[-12, -h - 2], [-12, -h - 24], [0, -h - 30], [12, -h - 24], [12, -h - 2]], true, 2)), '#5a4a5a', true, { lw: 1 });
    P.add(poly([[-30, -h - 34], [0, -h - 62], [30, -h - 34]]), lin(0, -h - 62, 0, -h - 34, [[0, MINT[2]], [1, MINT[3]]]), true, { lw: 1.4, lc: MINT[4] });
  }, O);
}
export function padlockPiece() {
  return piece('hb:padlock', [-8, -10, 8, 10], (P) => {
    P.stroke(cr([[-4, -2], [-4, -7], [0, -9], [4, -7], [4, -2]], false, 3), IRON[2], 1.8);
    P.add(rect(-6, -2, 12, 10), lin(-6, 0, 6, 0, [[0, '#ffe08a'], [1, '#d8a84a']]), true, { lw: 1, lc: '#a87a2e' });
    P.add(ell(0, 2.4, 1.4, 1.6), '#7a5a2a', true, { lw: 0.5 });
  }, O);
}
export function officePiece() {
  return piece(`hb:office:${F()}`, [-70, -168, 70, 4], (P) => {
    P.detail(ell(0, 1, 64, 4), rgba('#5a4050', 0.18));
    const body = rect(-60, -110, 120, 110);
    P.add(body, lin(-60, 0, 60, 0, [[0, SKY[1]], [0.6, SKY[2]], [1, mixHex(SKY[2], SKY[3], 0.5)]]), true, { lw: 1.4, lc: SKY[4] });
    for (let y = -100; y < 0; y += 12) P.stroke([[-58, y], [58, y]], rgba(SKY[3], 0.35), 1, { clip: body });
    P.add(poly([[-70, -106], [0, -150], [70, -106]]), lin(0, -150, 0, -106, [[0, '#fffaf2'], [1, CREAM.sh]]), true, { lw: 1.4 });
    P.stroke([[-70, -106], [70, -106]], CREAM.hi, 3);
    for (const x of [-46, 26]) window1(P, x, -86, 20, 26, SKY, { shutters: true });
    P.add(poly(cr([[-14, 0], [-14, -46], [0, -54], [14, -46], [14, 0]], true, 2)), lin(-14, 0, 14, 0, [[0, '#fff6ea'], [1, CREAM.sh]]), true, { lw: 1.2 });
    P.add(ell(0, -30, 6, 6), lit(-6, -36, 12, 12), true, { lw: 0.9 });
    // a life ring on the wall, the sign
    P.add(ell(44, -40, 10, 10), '#ff8a8a', true, { lw: 1 });
    P.add(ell(44, -40, 5, 5), SKY[2], true, { lw: 0.8 });
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.4; P.add(rect(44 + Math.cos(a) * 7.5 - 2, -40 + Math.sin(a) * 7.5 - 2, 4, 4), '#ffffff', false); }
    letterSign(P, 0, -118, 'Harbor Office', 'office', 80);
  }, O);
}
// The fish weathervane on the office's ridge (turned live), round its pivot.
export function fishVanePiece() {
  return piece('hb:fishvane', [-16, -8, 16, 6], (P) => {
    P.add(poly(cr([[-12, 0], [-4, -5], [6, -4], [10, 0], [6, 4], [-4, 5]], true, 2)), '#ffd86a', true, { lw: 0.9, lc: '#b8902e' });
    P.add(poly([[9, 0], [15, -5], [15, 5]]), '#ffd86a', true, { lw: 0.8, lc: '#b8902e' });
    P.detail(ell(-7, -1, 1, 1), '#3a2a40');
  }, O);
}
export function fountainPiece() {
  return piece('hb:fountain', [-62, -78, 62, 4], (P) => {
    P.add(poly(cr([[-58, 0], [-58, -16], [-40, -22], [40, -22], [58, -16], [58, 0]], true, 3)), lin(0, -22, 0, 0, [[0, STONE.lt], [1, STONE.sh]]), true, { lw: 1.3, lc: STONE.deep });
    P.add(ell(0, -20, 52, 7), lin(0, -26, 0, -14, [[0, '#cfeefc'], [1, '#8ccde8']]), true, { lw: 1, lc: SKY[3] });
    P.add(poly(cr([[-6, -20], [-5, -46], [-14, -52], [14, -52], [5, -46], [6, -20]], true, 3)), lin(-6, 0, 6, 0, [[0, STONE.lt], [1, STONE.sh]]), true, { lw: 1.1, lc: STONE.deep });
    P.add(ell(0, -52, 20, 5), lin(0, -56, 0, -48, [[0, '#cfeefc'], [1, '#8ccde8']]), true, { lw: 0.9, lc: SKY[3] });
    // a stone fish on top spouting the water (its water runs live)
    P.add(poly(cr([[-8, -58], [-2, -68], [6, -66], [8, -60], [2, -56]], true, 3)), STONE.lt, true, { lw: 1, lc: STONE.deep });
    P.add(poly([[-8, -60], [-14, -66], [-14, -56]]), STONE.lt, true, { lw: 0.9, lc: STONE.deep });
    P.detail(ell(3, -63, 1, 1), '#5a4a5a');
  }, O);
}
export function boardPiece() {
  return piece(`hb:board:${F()}`, [-46, -146, 58, 4], (P) => {
    for (const x of [-34, 30]) P.add(rect(x, -112, 5, 112), lin(x, 0, x + 5, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1 });
    P.add(rect(-38, -110, 76, 62), lin(0, -110, 0, -48, [[0, '#f8e4c8'], [1, '#e8c8a0']]), true, { lw: 1.3 });
    const r = rng(9);
    for (let i = 0; i < 5; i++) {
      const nx = -30 + (i % 3) * 24 + r() * 3;
      const ny = -104 + Math.floor(i / 3) * 26 + r() * 3;
      P.add(rect(nx, ny, 18, 20), ['#fffaf0', '#ffe0ec', '#e0f0ff', '#fff2c0', '#e8ffe0'][i], true, { lw: 0.7, lc: '#a08a7a' });
      P.detail(ell(nx + 9, ny + 1, 1.6, 1.6), PINK[3]);
      for (let k = 0; k < 3; k++) P.stroke([[nx + 3, ny + 7 + k * 4], [nx + 15 - (k % 2) * 4, ny + 7 + k * 4]], rgba('#8a7a8a', 0.6), 0.6);
    }
    letterSign(P, 0, -118, 'Party Board', 'party', 60);
  }, O);
}
// The town stove: an iron ship's stove with a little chimney pipe (its fire, lid and steam live in index.js).
export function stovePiece() {
  return piece('hb:stove', [-34, -100, 44, 4], (P) => {
    P.detail(ell(0, 1, 30, 3), rgba('#5a4050', 0.2));
    for (const x of [-20, 16]) P.add(rect(x, -10, 5, 10), IRON[3], true, { lw: 0.9 });
    P.add(poly(cr([[-26, -10], [-26, -50], [26, -50], [26, -10]], true, 2)), lin(-26, 0, 26, 0, [[0, IRON[1]], [0.6, IRON[2]], [1, IRON[3]]]), true, { lw: 1.3, lc: IRON[4] });
    P.add(poly(cr([[-12, -12], [-12, -34], [0, -40], [12, -34], [12, -12]], true, 2)), '#3a2a34', true, { lw: 1, lc: IRON[4] });
    P.add(rect(-28, -54, 56, 6), IRON[2], true, { lw: 1 });
    P.add(rect(18, -96, 8, 44), lin(18, 0, 26, 0, [[0, IRON[1]], [1, IRON[3]]]), true, { lw: 1 });
    P.add(poly(cr([[-14, -54], [-16, -64], [16, -64], [14, -54]], true, 2)), lin(0, -64, 0, -54, [[0, '#ffc8b0'], [1, '#c06a58']]), true, { lw: 1.1 });
    P.stroke([[-22, -30], [22, -30]], rgba(IRON[0], 0.5), 1);
  }, O);
}
// The workshop round the craft bench: a timber lean-to with a slate roof and its sign (the bench stands inside).
export function workshedPiece() {
  return piece(`hb:shed:${F()}`, [-76, -140, 76, 4], (P) => {
    P.add(rect(-68, -104, 136, 104), lin(0, -104, 0, 0, [[0, '#f2dcc4'], [1, '#d8b896']]), true, { lw: 1.3 });
    for (let x = -60; x < 68; x += 14) P.stroke([[x, -100], [x, -2]], rgba(WOOD[3], 0.3), 1);
    P.add(rect(-56, -90, 112, 90), lin(0, -90, 0, 0, [[0, '#6a5050'], [1, '#8a6a5a']]), true, { lw: 1.1 });
    P.add(poly([[-76, -100], [-64, -124], [64, -124], [76, -100]]), lin(0, -124, 0, -100, [[0, '#a8b0c8'], [1, '#7a82a0']]), true, { lw: 1.3, lc: IRON[4] });
    for (let k = 1; k < 3; k++) P.stroke([[-74 + k * 4, -100 - k * 8], [74 - k * 4, -100 - k * 8]], rgba(IRON[4], 0.35), 1);
    for (const x of [-66, 62]) P.add(rect(x, -100, 6, 100), WOOD[3], true, { lw: 1 });
    // tools on pegs on the back wall
    for (const [x, kind] of [[-36, 'saw'], [-14, 'ham'], [36, 'wrench']]) {
      P.stroke([[x, -84], [x, -60]], WOOD[1], 2.2);
      if (kind === 'ham') P.add(rect(x - 6, -86, 12, 5), IRON[2], true, { lw: 0.8 });
      else if (kind === 'saw') P.add(poly([[x - 2, -72], [x + 14, -74], [x + 14, -66], [x - 2, -64]]), IRON[1], true, { lw: 0.7 });
      else P.add(ell(x, -86, 4, 4), IRON[2], true, { lw: 0.8 });
    }
    letterSign(P, 0, -110, 'Workshop', 'plank', 62);
  }, O);
}

// ---------- the Galleon Bay: the boardwalk over the water, the galleon ----------
// The boardwalk across the bay from x0 to x1 (world x; drawn at its own place): planks on piles over the water, a
// rope rail along its far edge, the water seen between the piles below.
export function boardwalkPiece(x0, x1, gy, bottom) {
  return piece(`hb:boardwalk:${x0}:${x1}:${gy}:${bottom}`, [x0 - 8, gy - 30, x1 + 8, bottom], (P) => {
    // piles down into the water
    for (let x = x0 + 18; x < x1 - 8; x += 54) P.add(rect(x - 5, gy + 6, 10, bottom - gy), lin(x - 5, 0, x + 5, 0, [[0, WOOD[2]], [1, WOOD[4]]]), true, { lw: 1.1 });
    // the deck: planks, their ends showing along its front edge
    P.add(rect(x0, gy - 2, x1 - x0, 12), lin(0, gy - 2, 0, gy + 10, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.3 });
    for (let x = x0 + 12; x < x1; x += 13) P.stroke([[x, gy - 1], [x, gy + 9]], rgba(WOOD[4], 0.3), 0.8);
    P.band(rect(x0, gy - 2, x1 - x0, 12), [[x0, gy], [x1, gy]], 1.4, rgba('#ffffff', 0.5));
    // a rope rail on short posts along the far edge
    for (let x = x0 + 30; x < x1 - 10; x += 90) P.add(rect(x - 2.5, gy - 26, 5, 26), WOOD[3], true, { lw: 1 });
    for (let x = x0 + 30; x < x1 - 100; x += 90) P.stroke(cr([[x, gy - 22], [x + 45, gy - 16], [x + 90, gy - 22]], false, 4), '#c8a070', 1.6);
  }, O);
}
// Her hull's outline (round her keel's middle at the waterline, from her decks): the bulwark stands BULWARK px above every
// deck, so the deck you stand on is always backed by solid hull, never sky (2026-12-02, the player: the far town
// showed through her under the rail; "how did u even miss this? make a rule and check").
export const BULWARK = 12;
export function galleonHull([stern, main]) {
  const sy = stern[2];
  const my = main[2];
  return [[-230, sy - BULWARK], [stern[1] + 4, sy - BULWARK], [stern[1] + 6, my - BULWARK], [main[1] + 10, my - BULWARK], [232, my - 30], [214, my + 6], [190, 4], [-170, 4], [-212, -14], [-232, sy + 30]];
}
// The galleon round her keel's middle at the waterline: a rosy hull with a gold stripe and portholes, a high stern
// castle (her stern deck), the main deck, three masts with furled sails, the crow's nest, and her name board: the new
// honest name freshly painted over the old one, which still shows faintly underneath. Her decks are the map's ledges
// (deck tops at the platforms' heights, local `decks`).
export function galleonPiece(g, decks) {
  const [stern, main, nest] = decks;
  return piece(`hb:galleon:${g.name}:${decks.flat().join(',')}:${F()}`, [-250, nest[2] - 40, 240, 30], (P) => {
    const sy = stern[2];
    const my = main[2];
    // the hull
    // (her bulwark stands solid above every deck you stand on: galleonHull, tests/harbor.test.js)
    const hull = poly(cr(galleonHull(decks), true, 3));
    P.add(hull, lin(0, my, 0, 4, [[0, PINK[1]], [0.5, PINK[2]], [1, PINK[3]]]), true, { lw: 1.6, lc: PINK[4] });
    P.band(hull, [[-210, my + 34], [200, my + 34]], 7, rgba('#ffe08a', 0.95));
    P.band(hull, [[-210, my + 30], [200, my + 30]], 1.4, rgba('#ffffff', 0.6));
    for (let i = 0; i < 7; i++) P.add(ell(-150 + i * 50, my + 52, 5.5, 5.5), lit(-150 + i * 50 - 5, my + 46, 11, 11), true, { lw: 1, lc: PINK[4] });
    P.band(hull, [[-190, -6], [190, -6]], 10, rgba(PINK[4], 0.3));
    // the stern castle with its gallery windows, the rails along the decks
    P.add(rect(stern[0] - 4, sy, stern[1] - stern[0] + 8, my + 10 - sy), lin(0, sy, 0, my, [[0, PINK[1]], [1, PINK[2]]]), true, { lw: 1.4, lc: PINK[4] });
    for (let i = 0; i < 3; i++) window1(P, stern[0] + 14 + i * 30, sy + 10, 16, 18, PINK, { arch: true });
    // the rail along the top of the bulwark over each deck
    for (const [a, b, y] of [stern, main]) {
      const top = y - BULWARK;
      for (let x = a + 4; x < b; x += 14) P.add(rect(x - 1.5, top - 12, 3, 12), CREAM.base, true, { lw: 0.7 });
      P.stroke([[a, top - 12], [b, top - 12]], CREAM.hi, 2.4);
      P.stroke([[a, top + 1], [b, top + 1]], rgba('#ffffff', 0.6), 1.4);
    }
    // the masts, the furled sails on their yards, the rigging
    const masts = [main[0] + 40, nest[0] + (nest[1] - nest[0]) / 2, main[1] - 30];
    masts.forEach((mx, i) => {
      const top = i === 1 ? nest[2] - 40 : nest[2] + 30;
      P.add(rect(mx - 3.5, top, 7, my - top), lin(mx - 3, 0, mx + 3, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1 });
      for (const k of [0.3, 0.62]) {
        const y = lerp(top, my, k);
        P.add(rect(mx - 46 + k * 10, y - 3, 92 - k * 20, 5), WOOD[2], true, { lw: 0.9 });
        P.add(poly(cr([[mx - 42 + k * 10, y + 2], [mx + 42 - k * 10, y + 2], [mx + 36 - k * 10, y + 12], [mx - 36 + k * 10, y + 12]], true, 3)), lin(0, y, 0, y + 12, [[0, SAIL[0]], [1, SAIL[2]]]), true, { lw: 1, lc: SAIL[4] });
        for (let t = -2; t <= 2; t++) P.stroke([[mx + t * 14, y + 3], [mx + t * 13, y + 11]], rgba(SAIL[4], 0.5), 0.8);
      }
      P.stroke([[mx, top + 4], [main[0] - 10 + i * 40, my - 4]], rgba('#8a7060', 0.6), 0.8);
      P.stroke([[mx, top + 4], [main[1] + 20 - i * 20, my - 4]], rgba('#8a7060', 0.6), 0.8);
    });
    // the crow's nest round the middle mast, a little flag at the top
    P.add(poly(cr([[nest[0] - 4, nest[2]], [nest[1] + 4, nest[2]], [nest[1], nest[2] + 16], [nest[0], nest[2] + 16]], true, 2)), lin(0, nest[2], 0, nest[2] + 16, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.2 });
    // the bowsprit
    P.stroke([[214, my - 14], [262, my - 40]], WOOD[3], 4);
    // the name board: the new name painted over the old one, still faintly showing
    const nx = (main[0] + main[1]) / 2 - 60;
    // (the old name ghosted under the fresh navy board, peeking out above and below it)
    letterWords(P, nx, my + 13, g.was, 'ghost');
    letterSign(P, nx, my + 24, g.name, 'ship', 150);
    letterWords(P, nx + 8, my + 35, g.was, 'ghost');
  }, O);
}

// The night market (Slick's, open after dark on the galleon's main deck): a striped canvas awning on two poles, a
// counter of crates with his "genuine" goods (glowing jars, a pocket watch that is a spoon, a rolled treasure map, a
// chest of pirate gold that is chocolate), its sign and a tag swearing it's legal. Its lanterns glow live.
export function nightMarketPiece() {
  return piece(`hb:nightmarket:${F()}`, [-66, -112, 66, 4], (P) => {
    for (const x of [-56, 52]) P.add(rect(x, -96, 4, 96), lin(x, 0, x + 4, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1 });
    for (let i = 0; i < 7; i++) P.add(poly([[-60 + i * 17, -100], [-43 + i * 17, -100], [-45 + i * 17, -82], [-62 + i * 17, -82]]), i % 2 ? '#2f2a4a' : '#7a5ab0', true, { lw: 0.8, lc: '#20183e' });
    for (let i = 0; i < 7; i++) P.add(ell(-53 + i * 17, -82, 8.5, 4), i % 2 ? '#2f2a4a' : '#7a5ab0', true, { lw: 0.7, lc: '#20183e' });
    // the crates for a counter, a cloth over them
    for (const [x, w] of [[-48, 36], [-10, 40], [32, 30]]) {
      P.add(rect(x, -30, w, 30), lin(x, 0, x + w, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1 });
      P.stroke([[x + 2, -15], [x + w - 2, -15]], rgba(WOOD[4], 0.4), 0.8);
    }
    P.add(poly(cr([[-50, -30], [62, -30], [60, -24], [40, -20], [10, -26], [-20, -20], [-48, -24]], true, 3)), lin(0, -30, 0, -20, [[0, '#c84a6a'], [1, '#8a2a4a']]), true, { lw: 0.9, lc: '#6a1a3a' });
    // the goods: three glowing jars, the "watch" (a spoon), a rolled map, a chest of chocolate gold
    for (const [x, c] of [[-40, '#a8f4ea'], [-30, '#ffd0f0'], [-20, '#fff2a0']]) {
      P.add(poly(cr([[x - 4, -30], [x - 4, -42], [x + 4, -42], [x + 4, -30]], true, 2)), lin(x - 4, 0, x + 4, 0, [[0, mixHex(c, '#ffffff', 0.5)], [1, c]]), true, { lw: 0.8 });
      P.add(rect(x - 4.5, -45, 9, 3), '#a8805a', true, { lw: 0.6 });
    }
    P.stroke(cr([[-4, -32], [2, -36], [8, -40]], false, 3), '#d8d8e8', 1.6);
    P.add(ell(10, -42, 3.4, 2.4, 0.5), '#e8e8f4', true, { lw: 0.7 });
    P.add(poly(cr([[16, -32], [30, -34], [30, -38], [16, -36]], true, 2)), '#f4e4c0', true, { lw: 0.8 });
    P.add(rect(38, -42, 18, 12), lin(0, -42, 0, -30, [[0, '#c8844e'], [1, '#8a5a36']]), true, { lw: 0.9 });
    for (const dx of [41, 46, 51]) P.add(ell(dx, -43, 2.6, 1.6), '#ffd86a', true, { lw: 0.5, lc: '#b8902e' });
    letterSign(P, 0, -108, 'Night Market', 'moth', 70);
    letterSign(P, 44, -62, '(totally legal)', 'tag', 50);
  }, O);
}

// ---------- Dancers' Alley ----------
// The Moth Hall (Vex's): a tall violet hall with a round moon window, moth lanterns either side of its door (they
// flutter live), the sign.
export function mothHallPiece() {
  return piece(`hb:mothhall:${F()}`, [-90, -210, 90, 4], (P) => {
    P.detail(ell(0, 1, 74, 4), rgba('#5a4050', 0.2));
    const body = rect(-68, -150, 136, 150);
    P.add(body, lin(-68, 0, 68, 0, [[0, '#8a78c8'], [0.6, '#6e5ab0'], [1, '#56468e']]), true, { lw: 1.4, lc: '#40306e' });
    for (let y = -140; y < 0; y += 16) P.stroke([[-66, y], [66, y]], rgba('#40306e', 0.25), 1, { clip: body });
    P.add(poly(cr([[-80, -146], [-40, -190], [0, -204], [40, -190], [80, -146]], true, 3)), lin(0, -204, 0, -146, [[0, '#4a3a7a'], [1, '#30245a']]), true, { lw: 1.4, lc: '#20183e' });
    // the moon window, glowing violet
    P.add(ell(0, -110, 24, 24), rad(-6, -116, 30, [[0, '#fff6ff'], [0.5, '#e8d0ff'], [1, '#b89ae8']]), true, { lw: 1.2, lc: '#40306e' });
    P.add(poly(cr([[-10, -96], [-2, -118], [10, -124], [4, -110], [10, -96]], true, 3)), '#ffffff', false);
    // the door with its moth knocker
    P.add(poly(cr([[-16, 0], [-16, -50], [0, -62], [16, -50], [16, 0]], true, 2)), lin(-16, 0, 16, 0, [[0, '#3a2a5a'], [1, '#2a1e42']]), true, { lw: 1.2 });
    P.add(ell(-5, -32, 4, 3, -0.4), '#e8d8ff', true, { lw: 0.6 });
    P.add(ell(5, -32, 4, 3, 0.4), '#e8d8ff', true, { lw: 0.6 });
    for (const x of [-46, 30]) window1(P, x, -70, 16, 26, LILAC, { arch: true });
    letterSign(P, 0, -136, 'Moth Hall', 'moth', 84);
  }, O);
}
// A moth lantern (hung beside the Moth Hall's door): a paper lantern with moth wings (they open and close live).
export function mothLanternPiece() {
  return piece('hb:mothlantern', [-9, -2, 9, 22], (P) => {
    P.stroke([[0, -2], [0, 2]], IRON[3], 1);
    P.add(ell(0, 10, 7, 9), rad(-2, 8, 10, [[0, '#fff8e0'], [1, '#ffd890']]), true, { lw: 0.9, lc: '#a07a3a' });
    for (const y of [5, 10, 15]) P.stroke([[-6, y], [6, y]], rgba('#c8a060', 0.5), 0.6);
  }, O);
}
export function marloweHousePiece() {
  return piece('hb:marlowe', [-66, -200, 66, 4], (P) => {
    P.detail(ell(0, 1, 60, 4), rgba('#5a4050', 0.18));
    const body = rect(-56, -150, 112, 150);
    P.add(body, lin(-56, 0, 56, 0, [[0, SKY[0]], [0.6, SKY[1]], [1, SKY[2]]]), true, { lw: 1.4, lc: SKY[4] });
    for (let y = -140; y < 0; y += 22) P.stroke([[-54, y], [54, y]], rgba(SKY[3], 0.25), 1.4, { clip: body });
    P.add(poly([[-64, -146], [0, -196], [64, -146]]), lin(0, -196, 0, -146, [[0, '#4a6ac8'], [1, '#2f4f9a']]), true, { lw: 1.4, lc: '#1f3a78' });
    P.stroke([[-64, -146], [64, -146]], CREAM.hi, 3);
    // the round window with a little ship in it (it bobs, live), a porthole, the door with an anchor
    P.add(ell(0, -170, 9, 9), lit(-9, -179, 18, 18), true, { lw: 1, lc: SKY[4] });
    window1(P, -40, -120, 22, 30, SKY, { box: true });
    P.add(ell(32, -104, 12, 12), CREAM.base, true, { lw: 1.1 });
    P.add(ell(32, -104, 8, 8), lit(24, -112, 16, 16), true, { lw: 0.9 });
    P.add(poly(cr([[-14, 0], [-14, -46], [0, -54], [14, -46], [14, 0]], true, 2)), lin(-14, 0, 14, 0, [[0, '#2f5fb8'], [1, '#1f3a78']]), true, { lw: 1.2 });
    P.stroke([[0, -38], [0, -20]], '#ffe08a', 1.4);
    P.stroke(cr([[-6, -24], [0, -18], [6, -24]], false, 3), '#ffe08a', 1.4);
    P.stroke([[-4, -36], [4, -36]], '#ffe08a', 1.2);
  }, O);
}
// The warehouse, "definitely empty": brick, big double doors (they rattle live), a crane beam with its hook, the
// loading gallery and the flat roof you can climb (the map's `gallery` ledges, local `gal`).
export function warehousePiece(gal) {
  const [g1, g2] = gal;
  return piece(`hb:warehouse:${gal.flat().join(',')}:${F()}`, [-118, g2[2] - 40, 118, 4], (P) => {
    P.detail(ell(0, 1, 110, 5), rgba('#5a4050', 0.2));
    const top = g2[2];
    const body = rect(-104, top, 208, -top);
    P.add(body, lin(-104, 0, 104, 0, [[0, BRICK[1]], [0.6, BRICK[2]], [1, BRICK[3]]]), true, { lw: 1.4, lc: BRICK[4] });
    for (let y = top + 10, k = 0; y < 0; y += 10, k++) { P.stroke([[-102, y], [102, y]], rgba(BRICK[4], 0.22), 0.8, { clip: body }); for (let x = -100 + (k % 2) * 12; x < 104; x += 24) P.stroke([[x, y - 10], [x, y]], rgba(BRICK[4], 0.18), 0.7, { clip: body }); }
    P.add(rect(-108, top - 6, 216, 8), CREAM.base, true, { lw: 1.2 });
    // the gallery along its front: planks on brackets, a rail
    P.add(rect(g1[0], g1[2], g1[1] - g1[0], 7), lin(0, g1[2], 0, g1[2] + 7, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.2 });
    for (let x = g1[0] + 14; x < g1[1]; x += 50) P.add(poly([[x - 3, g1[2] + 7], [x + 3, g1[2] + 7], [x + 3, g1[2] + 26], [x - 3, g1[2] + 12]]), WOOD[3], true, { lw: 0.9 });
    // the loft door and the crane beam (its hook swings live), the big doors' frame, the sign
    P.add(rect(-20, top + 14, 40, g1[2] - top - 18), '#6a4a4a', true, { lw: 1.1 });
    P.add(rect(-6, top + 4, 70, 7), WOOD[3], true, { lw: 1 });
    // (the big doors stand under the gallery; the sign on the wall between the gallery and the roof)
    P.add(rect(-58, -72, 116, 72), CREAM.base, true, { lw: 1.2 });
    for (const x of [-90, 66]) window1(P, x, -60, 22, 26, PEACH, {});
    letterWords(P, -40, Math.round((g1[2] + top) / 2), 'WAREHOUSE', 'stencil');

  }, O);
}
export function warehouseDoorsPiece() {
  return piece(`hb:whdoors:${F()}`, [-56, -70, 56, 2], (P) => {
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -54 : 0;
      const d = rect(x0, -68, 54, 68);
      P.add(d, lin(x0, 0, x0 + 54, 0, [[0, '#8aa0c8'], [1, '#6a80a8']]), true, { lw: 1.2, lc: '#46587e' });
      for (let x = x0 + 9; x < x0 + 54; x += 9) P.stroke([[x, -66], [x, -2]], rgba('#46587e', 0.35), 0.8, { clip: d });
      P.stroke([[x0 + 4, -64], [x0 + 50, -4]], CREAM.base, 3);
    }
    // a note pinned to the door, and a big padlock and a chain across them
    letterSign(P, 28, -52, '(definitely empty)', 'tag', 52);
    P.add(ell(28, -57, 1.2, 1.2), '#d8505a', true, { lw: 0.4 });
    P.stroke(cr([[-40, -38], [0, -30], [40, -38]], false, 4), IRON[1], 2.4);
    P.add(rect(-7, -34, 14, 12), lin(-7, 0, 7, 0, [[0, '#ffe08a'], [1, '#d8a84a']]), true, { lw: 1 });
  }, O);
}

// ---------- the Docks ----------
export function netRackPiece() {
  return piece('hb:netrack', [-52, -96, 52, 4], (P) => {
    for (const x of [-44, 40]) P.add(rect(x, -86, 5, 86), lin(x, 0, x + 5, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1 });
    P.add(rect(-48, -90, 96, 5), WOOD[2], true, { lw: 1 });
    // a net draped over the bar (its sway and drips are live), a float or two
    const net = poly(cr([[-40, -86], [38, -86], [34, -40], [10, -30], [-14, -38], [-38, -48]], true, 3));
    P.add(net, rgba('#c8d8e8', 0.35), true, { lw: 0.9, lc: '#8a9ab0' });
    for (let x = -38; x < 38; x += 7) P.stroke([[x, -86], [x + 2, -36 - Math.abs(x) * 0.15]], rgba('#8a9ab0', 0.6), 0.6, { clip: net });
    for (let y = -80; y < -36; y += 7) P.stroke([[-40, y], [38, y]], rgba('#8a9ab0', 0.6), 0.6, { clip: net });
    for (const [x, y] of [[-20, -50], [18, -42]]) P.add(ell(x, y, 5, 5), '#ff9a8a', true, { lw: 0.8 });
    P.add(rect(-34, -12, 30, 12), '#d8b888', true, { lw: 1 });
  }, O);
}
export function berthPiece() {
  return piece(`hb:berth:${F()}`, [-56, -122, 56, 4], (P) => {
    for (const x of [-46, 40]) { P.add(rect(x, -18, 8, 18), WOOD[3], true, { lw: 1 }); P.add(ell(x + 4, -18, 6, 3), WOOD[2], true, { lw: 0.9 }); }
    P.stroke(cr([[-42, -16], [0, -6], [44, -16]], false, 4), '#c8a070', 2);
    for (const x of [-30, 26]) P.add(rect(x, -90, 4, 90), WOOD[3], true, { lw: 1 });
    letterSign(P, 0, -96, 'The Sea Biscuit', 'berth', 82);
    P.add(rect(-16, -70, 32, 22), '#fffaf0', true, { lw: 0.8, lc: '#a08a7a' });
    for (let k = 0; k < 3; k++) P.stroke([[-12, -64 + k * 5], [12 - k * 3, -64 + k * 5]], rgba('#8a7a8a', 0.6), 0.7);
  }, O);
}
// The Sea Biscuit, Bobbin's little paddle steamer, moored at the berth (behind it, on the water): her hull, the cabin,
// the red funnel (its puffs live), the paddle box.
export function steamerPiece() {
  return piece('hb:steamer', [-90, -110, 90, 14], (P) => {
    const hull = poly(cr([[-84, -30], [80, -30], [86, -40], [70, 4], [-70, 4], [-88, -36]], true, 3));
    P.add(hull, lin(0, -30, 0, 4, [[0, '#ffffff'], [1, '#d8e4f0']]), true, { lw: 1.4, lc: SKY[4] });
    P.band(hull, [[-80, -16], [80, -16]], 6, rgba(SKY[2], 0.9));
    P.add(rect(-50, -64, 80, 34), lin(0, -64, 0, -30, [[0, CREAM.hi], [1, CREAM.sh]]), true, { lw: 1.2 });
    for (let i = 0; i < 4; i++) P.add(ell(-38 + i * 20, -48, 5, 5), lit(-43 + i * 20, -53, 10, 10), true, { lw: 0.8 });
    P.add(rect(-56, -70, 92, 6), '#ff8a8a', true, { lw: 1 });
    P.add(rect(8, -104, 16, 36), lin(8, 0, 24, 0, [[0, '#ff9a8a'], [1, '#d8605a']]), true, { lw: 1.2 });
    P.add(rect(6, -108, 20, 6), '#3a2a34', true, { lw: 0.9 });
    P.add(ell(52, -36, 20, 18), lin(0, -54, 0, -18, [[0, '#ffd08a'], [1, '#e0a050']]), true, { lw: 1.2 });
  }, O);
}
export function lighthousePiece() {
  return piece('hb:lighthouse', [-50, -300, 60, 40], (P) => {
    // the breakwater rocks it stands on
    P.add(poly(cr([[-48, 36], [-40, 6], [-20, -4], [24, -6], [46, 8], [56, 36]], true, 3)), lin(0, -6, 0, 36, [[0, STONE.lt], [1, STONE.sh]]), true, { lw: 1.3, lc: STONE.deep });
    const tower = poly([[-24, 0], [-15, -220], [15, -220], [24, 0]]);
    P.add(tower, lin(-24, 0, 24, 0, [[0, '#ffffff'], [0.6, '#f6eee8'], [1, '#e0d0d4']]), true, { lw: 1.4 });
    for (const y of [-40, -100, -160]) P.detail(poly([[-24, y], [24, y], [24, y - 26], [-24, y - 26]]), RED[2], { clip: tower });
    window1(P, -4, -130, 8, 14, PEACH, { arch: true });
    P.add(rect(-22, -228, 44, 8), '#c88a8a', true, { lw: 1.1 });
    P.add(rect(-14, -262, 28, 34), lin(0, -262, 0, -228, [[0, '#fff8d8'], [1, '#ffd890']]), true, { lw: 1.2 });
    P.add(poly(cr([[-18, -262], [0, -290], [18, -262]], true, 2)), lin(0, -290, 0, -262, [[0, RED[2]], [1, RED[3]]]), true, { lw: 1.2 });
  }, O);
}
// A harbour lamp: a curly iron post and a lantern with moth-glass panes.
export function lampPiece() {
  return piece('hb:lamp', [-16, -108, 16, 4], (P) => {
    P.add(rect(-2.5, -90, 5, 90), lin(-2, 0, 3, 0, [[0, IRON[1]], [1, IRON[3]]]), true, { lw: 1 });
    P.stroke(cr([[0, -86], [8, -94], [14, -90]], false, 4), IRON[3], 2);
    P.add(poly(cr([[-6, 0], [-8, -6], [8, -6], [6, 0]], true, 2)), IRON[2], true, { lw: 0.9 });
    P.add(poly([[-9, -92], [9, -92], [6, -106], [-6, -106]]), lit(-9, -106, 18, 14), true, { lw: 1, lc: IRON[4] });
    P.add(poly([[-10, -106], [0, -112], [10, -106]]), IRON[3], true, { lw: 0.9 });
    P.stroke([[-3, -104], [3, -94]], rgba('#c8a8ff', 0.7), 1);
    P.stroke([[3, -104], [-3, -94]], rgba('#c8a8ff', 0.7), 1);
  }, O);
}

// ---------- the gates and the pier arch, and the views through them ----------
export function gatePiece(d) {
  return piece(`hb:gate:${d.kind}`, [-60, -130, 60, 6], (P) => {
    if (d.kind === 'pierarch') {
      for (const x of [-30, 30]) P.add(rect(x - 5, -86, 10, 86), lin(x - 5, 0, x + 5, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.3 });
      P.add(poly(cr([[-40, -80], [0, -110], [40, -80], [40, -72], [0, -100], [-40, -72]], true, 4)), lin(0, -110, 0, -72, [[0, SKY[1]], [1, SKY[3]]]), true, { lw: 1.3, lc: SKY[4] });
      for (const [x, c] of [[-22, '#ffd0e0'], [0, '#ffffff'], [22, '#ffe0a0']]) P.add(poly(cr([[x - 6, -92], [x, -100], [x + 6, -92], [x, -88]], true, 3)), c, true, { lw: 0.8 });
      // (no name board: the game names the door, `signed`)
    } else {
      // the town gate: two brick piers, an iron arch with its name, lanterns on hooks
      for (const x of [-34, 34]) {
        P.add(rect(x - 9, -92, 18, 92), lin(x - 9, 0, x + 9, 0, [[0, BRICK[1]], [1, BRICK[3]]]), true, { lw: 1.3, lc: BRICK[4] });
        P.add(rect(x - 12, -98, 24, 8), CREAM.base, true, { lw: 1 });
        P.add(ell(x, -106, 7, 7), CREAM.base, true, { lw: 1 });
      }
      P.stroke(cr([[-26, -86], [0, -116], [26, -86]], false, 4), IRON[3], 3);
      P.stroke(cr([[-26, -78], [0, -104], [26, -78]], false, 4), IRON[3], 1.6);
      for (let k = 0; k < 6; k++) P.add(ell(-16 + k * 6.4, -94 - Math.sin((k / 5) * Math.PI) * 10, 2, 2), IRON[2], true, { lw: 0.6 });
    }
  }, O);
}
export const PEEKS = {
  clover: (P) => {
    P.detail(rect(-90, -160, 180, 162), lin(0, -150, 0, 0, [[0, '#bfe6ff'], [1, '#f2fff0']]));
    P.detail(poly([[-90, -36], ...Array.from({ length: 19 }, (_, i) => [-90 + i * 10, -40 + Math.sin(i * 0.6) * 6]), [90, 2], [-90, 2]]), '#a8dc90');
    P.detail(rect(8, -76, 30, 30), RED[2]);
    P.detail(poly([[4, -74], [23, -94], [42, -74]]), RED[3]);
  },
  woods: (P) => {
    P.detail(rect(-90, -160, 180, 162), lin(0, -150, 0, 0, [[0, '#c8e8c0'], [1, '#f2fff0']]));
    for (const [x, r] of [[-40, 30], [10, 38], [52, 28]]) { P.detail(rect(x - 4, -50, 8, 52), '#a8805a'); P.detail(ell(x, -66, r, r * 0.9), '#7cc27a'); }
  },
  tidepool: (P) => {
    P.detail(rect(-90, -160, 180, 162), lin(0, -150, 0, 0, [[0, '#5a8ad8'], [0.7, '#9ac8e8'], [1, '#ffd8c0']]));
    P.detail(rect(-90, -26, 180, 28), lin(0, -26, 0, 0, [[0, '#7cc8e8'], [1, '#4ea6c8']]));
    P.detail(rect(-60, -34, 120, 8), WOOD[2]);
    for (let x = -50; x < 60; x += 30) P.detail(rect(x - 2, -26, 4, 26), WOOD[3]);
  },
};
export function peekPiece(kind) {
  return piece(`hb:peek:${kind}`, [-90, -160, 90, 4], (P) => PEEKS[kind]?.(P), { out: INK, lw: 0 });
}
export const openingPath = (d) => {
  const [x0, y0, x1] = d.open;
  const p = new Path2D();
  p.moveTo(d.x + x0, d.y);
  p.lineTo(d.x + x0, d.y + y0 + (d.arch ?? 0));
  if (d.arch) p.quadraticCurveTo(d.x + (x0 + x1) / 2, d.y + y0 - d.arch, d.x + x1, d.y + y0 + d.arch);
  else p.lineTo(d.x + x1, d.y + y0);
  p.lineTo(d.x + x1, d.y);
  p.closePath();
  return p;
};
export { TAU, ribbon, GRASS, PETAL, flower };
