// Serpent Springs' far view (index.js drawSpringsBack; layout.js BACK lists it for the checks): the steamy sky and four
// painted layers at their own depths, each with life, all drawn new for the springs:
//   sky   warm and misty down in the yard, clear cold blue up on the snowy top; the afternoon sun in the west, its glow
//         breathing (a pale moon and a few soft stars at night); Frozen Peak, the great white mountain in the east,
//         snow glittering on its slopes; the Candy Volcano's pink cone beside it, puffing a sugar-steam ring now and
//         then, straight up
//   far   the far valley: misty blue-green hills, far hot springs steaming among them (thin columns, straight up, each
//         on its own slow beat), mist banks breathing between the hills, the cave mountain's lavender shoulder in the
//         west
//   mid   the middle slopes: bamboo groves and round pines, a far red bathhouse gate with a string of lanterns (glowing
//         at dusk, each on its own beat), a far little falls glinting
//   near  warm mineral crags right behind the play floors, hung with ferns: steam seeps from their cracks and rises,
//         drops fall from the ferns' tips
// As you climb, the far country sinks a little below you (each layer by its depth).
import { TAU, poly, ell, lin, rgba, mixHex, piece, drawPiece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { curve } from '../windycanyon/pieces.js';
import { soft } from '../glade/pieces.js';
import { BACK } from './layout.js';
import { EARTH, CRUST, LEAF, LAV, CANDY, SNOW, WATER, RED, BAMBOO } from './pieces.js';

const [, FAR_F, MID_F, NEAR_F] = BACK.map((b) => b.f);
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005 || r <= 0.5) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function twinkle(ctx, x, y, r, a, c = '#fffef4') {
  if (a <= 0.01 || r <= 0.2) return;
  ctx.fillStyle = rgba(c, a);
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.2, y + r * 0.2, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.2, y + r * 0.2, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.2, y - r * 0.2, x, y - r);
  ctx.fill();
}
// A soft puff of steam (painted once, drawn from that: no gradient made per puff per frame).
// (`shade` 0..1: a cool blue-grey shade under it, a little lower and wider, so the puff has a body and reads against a
// pale wall as well as against the sky)
const PUFFS = {};
function puffOf(c) {
  if (!PUFFS[c]) {
    const cv = (PUFFS[c] = document.createElement('canvas'));
    cv.width = cv.height = 64;
    const g = cv.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [u, a] of [[0, 0.62], [0.3, 0.42], [0.6, 0.16], [0.82, 0.045], [1, 0]]) gr.addColorStop(u, rgba(c, a));
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
  }
  return PUFFS[c];
}
const SHADE = '#86aebe';
function puff(ctx, x, y, r, a, shade = 0) {
  if (a <= 0.01 || r <= 0.5) return;
  if (typeof document === 'undefined') return glow(ctx, x, y, r, '#ffffff', a);
  const pa = ctx.globalAlpha;
  if (shade > 0) {
    ctx.globalAlpha = pa * a * shade;
    const rs = r * 1.08;
    ctx.drawImage(puffOf(SHADE), x - rs, y - rs + r * 0.2, rs * 2, rs * 2);
  }
  ctx.globalAlpha = pa * a;
  ctx.drawImage(puffOf('#ffffff'), x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = pa;
}
const HAZE = '#d6ece8';
// each layer's own frame: its horizon is y 700
const HORIZON = 700;
const SPAN_PAD = 1280;
let SPAN_FAR = 1400;

// ---------- Frozen Peak and the Candy Volcano (the sky's own) ----------
// (its foot's middle at 0, the horizon) The great white mountain: a broad round-shouldered peak, all snow, blue shade
// down its east faces, a scarf of cloud round its shoulder, its foot lost in haze.
const PEAK_GLINTS = [[-58, 612], [-22, 580], [8, 566], [-90, 640], [34, 600], [-10, 624]];
function peakPiece() {
  return piece('ss:back:peak', [-250, 536, 250, 720], (P) => {
    const line = [[-240, 706], [-176, 668], [-120, 636], [-72, 600], [-38, 570], [-12, 553], [10, 551], [34, 568], [66, 594], [96, 606], [130, 634], [176, 664], [240, 706]];
    const mt = curve([...line, [240, 716], [-240, 716]]);
    P.add(mt, lin(0, 550, 0, 706, [[0, '#ffffff'], [0.5, '#f0f6ff'], [1, '#d4e4f4']]), true, { lw: 1, lc: '#a8c0e0' });
    // the east faces in blue shade, each a soft facet falling away from a ridge
    P.detail(curve([[10, 551], [34, 568], [66, 594], [96, 606], [130, 634], [176, 664], [240, 706], [120, 706], [60, 650], [22, 600]]), rgba('#a8c2ea', 0.5), { clip: mt, blur: 1.5 });
    P.detail(curve([[-72, 600], [-56, 612], [-40, 650], [-60, 706], [-110, 706], [-96, 650]]), rgba('#b8cef0', 0.4), { clip: mt, blur: 2 });
    P.band(mt, [[-12, 553], [-2, 590], [12, 640], [10, 706]], 3, rgba('#9ab6e2', 0.35), { blur: 1.2 });
    // a lit rim down its west shoulder
    P.band(mt, line.slice(0, 7).map(([x, y]) => [x + 2, y + 3]), 3, rgba('#fffdf0', 0.9), { blur: 0.8 });
    // the scarf of cloud round its shoulder
    for (const [x, y, rx, ry] of [[-70, 628, 46, 9], [-24, 632, 40, 8], [30, 626, 44, 9], [78, 632, 34, 7]]) P.detail(ell(x, y, rx, ry), rgba('#ffffff', 0.85), { blur: 2 });
    // its foot lost in haze
    P.detail(poly([[-250, 660], [250, 660], [250, 720], [-250, 720]]), lin(0, 660, 0, 712, [[0, rgba(HAZE, 0)], [1, rgba(HAZE, 0.95)]]));
  }, { out: '#a8c0e0', lw: 1 });
}
// (its foot's middle at 0, the horizon) The Candy Volcano: a pink sugar cone with a round crater lip, white icing run
// down from it in rounded drips.
export const VOLCANO_TOP = [0, 628];
function volcanoPiece() {
  return piece('ss:back:volcano', [-96, 612, 96, 720], (P) => {
    const cone = curve([[-90, 708], [-52, 672], [-26, 636], [-16, 629], [16, 629], [26, 636], [52, 672], [90, 708], [0, 716]]);
    P.add(cone, lin(-80, 0, 80, 0, [[0, CANDY[1]], [0.5, CANDY[2]], [1, CANDY[3]]]), true, { lw: 1, lc: mixHex(CANDY[4], HAZE, 0.3) });
    const ice = curve([[-18, 628], [18, 628], [27, 638], [24, 650], [18, 642], [12, 656], [5, 644], [-3, 660], [-10, 646], [-17, 654], [-25, 640]]);
    P.add(ice, lin(0, 628, 0, 660, [[0, '#ffffff'], [1, '#fff0e4']]), true, { lw: 0.8, lc: '#eac8c0', clip: cone, lineClip: cone });
    P.detail(ell(0, 629.5, 14, 2.6), rgba(CANDY[4], 0.5));
    P.detail(poly([[-96, 676], [96, 676], [96, 720], [-96, 720]]), lin(0, 676, 0, 712, [[0, rgba(HAZE, 0)], [1, rgba(HAZE, 0.95)]]));
  }, { out: CANDY[4], lw: 1 });
}

// ---------- the far valley ----------
const farY = (x) => 676 - Math.sin(x * 0.0041 + 0.6) * 14 - Math.sin(x * 0.011) * 5;
// the far springs: little bright pools on the hills' saddles (x along the span, 0..1)
const FAR_SPRINGS = [0.3, 0.44, 0.57, 0.71, 0.86];
const springAt = (k) => {
  const x = FAR_SPRINGS[k] * SPAN_FAR;
  return [x, farY(x) + 8 + (k % 2) * 7];
};
function farPiece() {
  const W = SPAN_FAR;
  return piece(`ss:back:far:${W}`, [-60, 560, W + 60, 980], (P) => {
    // two rows of far hills, the farther paler
    for (const [k, base, c0, c1] of [[0, -18, '#cfe6e6', '#b8d8d8'], [1, 0, '#b4d8d2', '#96c4bc']]) {
      const line = [];
      for (let x = -60; x <= W + 60; x += 20) line.push([x, farY(x * (1 + k * 0.5) + k * 260) + base + k * 6]);
      P.detail(poly([...line, [W + 60, 980], [-60, 980]]), lin(0, 650 + base, 0, 800, [[0, c0], [1, c1]]));
      if (k === 0) P.detail(poly([[-60, 664], [W + 60, 664], [W + 60, 700], [-60, 700]]), lin(0, 664, 0, 700, [[0, rgba(HAZE, 0)], [1, rgba(HAZE, 0.7)]]));
    }
    // the cave mountain's lavender shoulder, rising off the west edge
    const sh = curve([[-70, 980], [-70, 566], [40, 584], [130, 628], [210, 664], [290, 690], [330, 720], [330, 980]]);
    P.add(sh, lin(-60, 0, 330, 0, [[0, mixHex(LAV[2], HAZE, 0.25)], [1, mixHex(LAV[1], HAZE, 0.45)]]), true, { lw: 1, lc: mixHex(LAV[3], HAZE, 0.4) });
    P.band(sh, [[-70, 572], [40, 590], [130, 634], [210, 670], [290, 696]], 5, rgba('#ffffff', 0.4), { blur: 1.6 });
    for (const y of [640, 700, 760]) P.band(sh, [[-70, y - 40], [60, y], [200, y + 50]], 6, rgba(LAV[3], 0.16), { blur: 3 });
    // the far springs: bright little pools ringed in pale crust
    for (let k = 0; k < FAR_SPRINGS.length; k++) {
      const [x, y] = springAt(k);
      P.detail(ell(x, y + 0.6, 15, 3.6), rgba(CRUST[0], 0.9));
      P.detail(ell(x, y, 12, 2.4), mixHex(WATER[1], HAZE, 0.2));
      P.detail(ell(x - 3, y - 0.5, 5, 0.8), rgba('#ffffff', 0.9));
    }
    // a few far round trees along the nearer hills
    const r = rng(23);
    for (let x = 360 + r() * 60; x < W; x += 46 + r() * 90) {
      const y = farY(x * 1.5 + 260) + 8 + r() * 10;
      const s = 5 + r() * 4;
      P.detail(ell(x, y - s * 0.7, s, s * 0.9), rgba('#86b8ac', 0.9));
      P.detail(ell(x - s * 0.3, y - s, s * 0.5, s * 0.4), rgba('#b4dcd0', 0.7));
    }
  }, { out: '#86b0a8', lw: 1 });
}

// ---------- the middle slopes ----------
const MID_TILE = 640;
const midY = (x) => 716 - Math.sin((x * TAU) / (MID_TILE * 3) + 0.8) * 18 - Math.sin((x * TAU * 4) / (MID_TILE * 3)) * 5;
export const GATE = { x: 330, lanterns: [0, 1, 2, 3, 4, 5].map((k) => [356 + k * 26, 0]) };
export const LITTLE_FALLS = { x: 410, top: 0, len: 44 };
const lanternAt = (k, i) => {
  const [lx] = GATE.lanterns[k];
  const x0 = GATE.x + 20;
  const x1 = GATE.x + 190;
  const u = (lx - x0) / (x1 - x0);
  const ya = midY(i * MID_TILE + x0) - 30;
  const yb = midY(i * MID_TILE + x1) - 24;
  return [lx, ya + (yb - ya) * u + 9 * Math.sin(u * Math.PI)];
};
function pine(P, x, y, s) {
  P.detail(soft([[x - s * 0.12, y + 2], [x + s * 0.12, y + 2], [x + s * 0.1, y - s * 0.5], [x - s * 0.1, y - s * 0.5]], 1), '#7a8a78');
  for (const [dy, rr] of [[-0.45, 0.62], [-0.95, 0.5], [-1.4, 0.36]]) {
    P.detail(ell(x, y + dy * s, rr * s, rr * s * 0.62), '#5ea088');
    P.detail(ell(x - rr * s * 0.3, y + dy * s - rr * s * 0.2, rr * s * 0.55, rr * s * 0.3), rgba('#a4d8bc', 0.75));
  }
}
function midPiece(k) {
  const X0 = k * MID_TILE;
  return piece(`ss:back:mid:${k}`, [-4, 560, MID_TILE + 4, 990], (P) => {
    const line = [];
    for (let x = -20; x <= MID_TILE + 20; x += 16) line.push([x, midY(X0 + x)]);
    const land = poly([...line, [MID_TILE + 20, 990], [-20, 990]]);
    P.detail(land, lin(0, 690, 0, 860, [[0, '#a8d8c4'], [0.4, '#8cc8b4'], [1, '#74b4a4']]));
    P.band(land, line.map(([x, y]) => [x, y + 3]), 4, rgba('#d4f0dc', 0.7), { blur: 1 });
    for (const d of [30, 62]) P.band(land, line.map(([x, y]) => [x, y + d + Math.sin((X0 + x) * 0.02 + d) * 4]), 8, rgba('#5ea090', 0.16), { blur: 3 });
    const r = rng(k * 17 + 5);
    const at = (x) => midY(X0 + x);
    if (k === 0) {
      // a bamboo grove: slim pale canes under soft leaf clouds
      for (let x = 190; x < 330; x += 9 + r() * 7) {
        const h = 40 + r() * 26;
        P.detail(soft([[x - 1.2, at(x) + 3], [x + 1.2, at(x) + 3], [x + 1 + r() * 2, at(x) - h], [x - 1 + r(), at(x) - h]], 1), mixHex(BAMBOO[1], HAZE, 0.3));
        P.detail(ell(x + r() * 4, at(x) - h + 4, 11 + r() * 5, 6 + r() * 3), rgba(mixHex(LEAF[1], HAZE, 0.25), 0.9));
        P.detail(ell(x - 3, at(x) - h, 6, 3), rgba('#d8f2c8', 0.7));
      }
      pine(P, 110, at(110) + 2, 30);
      pine(P, 470, at(470) + 2, 36);
      pine(P, 540, at(540) + 3, 26);
    } else if (k === 1) {
      // the far red bathhouse gate, its lantern string running off to a pole
      const gx = GATE.x;
      const gy = at(gx) + 2;
      for (const s of [-1, 1]) P.detail(soft([[gx + s * 17 - 2.6, gy], [gx + s * 17 + 2.6, gy], [gx + s * 15 + 2.2, gy - 44], [gx + s * 15 - 2.2, gy - 44]], 1.4), mixHex(RED[2], HAZE, 0.2));
      P.detail(soft([[gx - 27, gy - 47], [gx - 30, gy - 53], [gx, gy - 50], [gx + 30, gy - 53], [gx + 27, gy - 47], [gx, gy - 45]], 2), mixHex(RED[3], HAZE, 0.2));
      P.detail(soft([[gx - 20, gy - 38], [gx + 20, gy - 38], [gx + 20, gy - 34], [gx - 20, gy - 34]], 1.4), mixHex(RED[2], HAZE, 0.2));
      const x1 = gx + 190;
      P.detail(soft([[x1 - 1.6, at(x1) + 2], [x1 + 1.6, at(x1) + 2], [x1 + 1.4, at(x1) - 26], [x1 - 1.4, at(x1) - 26]], 1), '#8a7a70');
      const cord = [];
      for (let u = 0; u <= 1.001; u += 0.1) cord.push([gx + 20 + 170 * u, at(gx + 20) - 30 + (at(x1) - 24 - at(gx + 20) + 30) * u + 9 * Math.sin(u * Math.PI)]);
      P.stroke(cord, rgba('#7a6a68', 0.8), 0.8);
      for (let q = 0; q < GATE.lanterns.length; q++) {
        const [lx, ly] = lanternAt(q, 1);
        P.detail(ell(lx, ly + 3.4, 2.6, 3.2), mixHex(q % 2 ? '#ffd890' : RED[1], HAZE, 0.1));
      }
      // the far bathhouse's roofs behind the gate
      for (const [x, w, h] of [[gx - 96, 60, 26], [gx - 50, 44, 20]]) {
        const y = at(x) + 2;
        P.detail(soft([[x - w * 0.36, y], [x + w * 0.36, y], [x + w * 0.36, y - h], [x - w * 0.36, y - h]], 1.4), '#f0e2cc');
        P.detail(curve([[x - w * 0.6, y - h + 2], [x - w * 0.3, y - h - 6], [x, y - h - 9], [x + w * 0.3, y - h - 6], [x + w * 0.6, y - h + 2], [x, y - h]]), mixHex('#627cb4', HAZE, 0.3));
      }
      pine(P, 80, at(80) + 2, 32);
      pine(P, 590, at(590) + 2, 28);
    } else {
      // a far little falls down a step of pale rock, pines either side
      const fx = LITTLE_FALLS.x;
      const fy = at(fx) - 34;
      const rock = curve([[fx - 46, at(fx - 46) + 4], [fx - 30, fy - 4], [fx - 6, fy - 12], [fx + 22, fy - 6], [fx + 44, at(fx + 44) + 4]]);
      P.detail(rock, lin(0, fy - 12, 0, fy + 44, [[0, mixHex(EARTH[1], HAZE, 0.3)], [1, mixHex(EARTH[3], HAZE, 0.35)]]));
      P.detail(soft([[fx - 5, fy - 9], [fx + 5, fy - 9], [fx + 7, fy + 36], [fx - 7, fy + 36]], 3), rgba('#ffffff', 0.92));
      P.detail(ell(fx, fy + 38, 16, 4.4), rgba('#ffffff', 0.8), { blur: 1.5 });
      pine(P, fx - 84, at(fx - 84) + 2, 34);
      pine(P, fx + 96, at(fx + 96) + 2, 30);
      pine(P, 120, at(120) + 3, 24);
    }
    // round bushes scattered along the slope
    for (let x = 20 + r() * 40; x < MID_TILE - 10; x += 60 + r() * 80) {
      const s = 7 + r() * 6;
      const y = at(x) + 14 + r() * 26;
      P.detail(ell(x, y, s * 1.5, s * 0.7), rgba('#6cac98', 0.8));
      P.detail(ell(x - s * 0.4, y - s * 0.26, s * 0.8, s * 0.3), rgba('#b8e4cc', 0.6));
    }
  }, { out: '#5e9c8a', lw: 1 });
}
const littleFallsY = () => midY(2 * MID_TILE + LITTLE_FALLS.x) - 34;

// ---------- the near crags ----------
const NEAR_TILE = 640;
const NEAR_BASE = 770;
// each tile: its crags [x, half width, height, lean of the top] (where their steam cracks and ferns are), and its
// travertine terrace [x0, x1]: white stepped basins of hot water, the springs' own kind of rock. No two crags share
// a shape: a low loaf, a tall leaning spire, a big dome, a stump.
const CRAGS = [
  [[92, 76, 58, 0.34], [556, 40, 156, -0.3]],
  [[152, 84, 134, -0.1], [344, 42, 50, 0.22]],
];
const TERRACES = [[214, 446], [430, 616]];
const STEPS = 3;
const stepOf = (k, i) => {
  const [x0, x1] = TERRACES[k];
  return [x0 + i * 36, x1 - i * 28, NEAR_BASE - 14 - i * 25];
};
const cragTop = ([x, hw, h, t]) => [x + hw * t, NEAR_BASE - h];
export const nearCracks = (k) => CRAGS[k].map(([x, hw, h, t]) => [x + hw * (0.22 + (t + 0.1) * 0.6), NEAR_BASE - h * 0.6]);
export const nearFerns = (k) => CRAGS[k].map(([x, hw, h, t], i) => [x - hw * (0.5 - i * 0.08 - (t + 0.1) * 0.8), NEAR_BASE - h * 0.72 + 15]);
export const nearPool = (k) => {
  const [a, b, y] = stepOf(k, STEPS - 1);
  return [(a + b) / 2, y];
};
function nearPiece(k) {
  return piece(`ss:back:near:${k}`, [-4, 600, NEAR_TILE + 4, 1010], (P) => {
    const C = [mixHex(EARTH[1], HAZE, 0.22), mixHex(EARTH[2], HAZE, 0.24), mixHex(EARTH[3], HAZE, 0.26), mixHex(EARTH[4], HAZE, 0.3)];
    // the low rock they stand in: one soft rolling bank (the same at both ends of every tile)
    const bank = [];
    for (let x = -20; x <= NEAR_TILE + 20; x += 16) bank.push([x, NEAR_BASE - 6 * Math.sin((x * TAU * 3) / NEAR_TILE) - 4 * Math.sin((x * TAU * 7) / NEAR_TILE)]);
    const land = poly([...bank, [NEAR_TILE + 20, 1010], [-20, 1010]]);
    P.detail(land, lin(0, NEAR_BASE - 10, 0, 900, [[0, C[1]], [1, C[3]]]));
    P.band(land, bank.map(([x, y]) => [x, y + 3]), 5, rgba(CRUST[0], 0.7), { blur: 1 });
    const r = rng(k * 29 + 7);
    CRAGS[k].forEach((c, i) => {
      const [x, hw, h, t] = c;
      const [tx, ty] = cragTop(c);
      const s = hw * (t + 0.1);
      const crag = curve([[x - hw, NEAR_BASE + 14], [x - hw * 0.86 + s * 0.3, NEAR_BASE - h * 0.42], [x - hw * 0.56 + s, NEAR_BASE - h * 0.86], [tx, ty], [x + hw * 0.4 + s, NEAR_BASE - h * 0.9], [x + hw * 0.8 + s * 0.3, NEAR_BASE - h * 0.5], [x + hw, NEAR_BASE + 14]]);
      P.add(crag, lin(x - hw, 0, x + hw, 0, [[0, C[0]], [0.5, C[1]], [1, C[2]]]), true, { lw: 1, lc: C[3] });
      // strata, a pale crust cap run over its shoulders in rounded drips
      for (const u of [0.3, 0.55, 0.78]) P.band(crag, [[x - hw, NEAR_BASE - h * u + 8], [x, NEAR_BASE - h * u], [x + hw, NEAR_BASE - h * u + 12]], 5, rgba(u > 0.5 ? C[3] : CRUST[0], 0.2), { blur: 2 });
      const cap = curve([[x - hw * 0.62 + s, NEAR_BASE - h * 0.8], [x - hw * 0.5 + s, NEAR_BASE - h * 0.9], [tx, ty - 1], [x + hw * 0.36 + s, NEAR_BASE - h * 0.93], [x + hw * 0.5 + s, NEAR_BASE - h * 0.8], [x + hw * 0.3 + s, NEAR_BASE - h * 0.72], [x + hw * 0.14 + s, NEAR_BASE - h * 0.84], [x - hw * 0.06 + s, NEAR_BASE - h * 0.7], [x - hw * 0.26 + s, NEAR_BASE - h * 0.84], [x - hw * 0.44 + s, NEAR_BASE - h * 0.72]]);
      P.detail(cap, rgba(CRUST[0], 0.9), { clip: crag });
      // its steam crack: a short soft split, warm inside
      const [cx, cy] = nearCracks(k)[i];
      P.detail(curve([[cx - 2.4, cy - 11], [cx + 1.6, cy - 3], [cx - 1, cy + 5], [cx + 2, cy + 12], [cx - 2.6, cy + 5], [cx - 1, cy - 3]]), rgba(mixHex('#a86a5a', HAZE, 0.2), 0.85), { clip: crag });
      // a fern hung from a pocket in its west face: a soft fan of fronds
      const [fx, fy] = nearFerns(k)[i];
      for (let q = 0; q < 5; q++) {
        const an = -1.9 + q * 0.42 + (r() - 0.5) * 0.1;
        const l = 13 + r() * 6;
        const ex = fx + Math.cos(an) * l * 0.5 - 2;
        const ey = fy + Math.abs(Math.sin(an)) * l * 0.2 + l * 0.62 - 15;
        P.detail(curve([[fx - 1, fy - 15], [(fx + ex) / 2 - 2.4, (fy - 15 + ey) / 2 - 2], [ex, ey], [(fx + ex) / 2 + 1.6, (fy - 15 + ey) / 2 + 2]]), mixHex(q % 2 ? LEAF[1] : LEAF[2], HAZE, 0.2));
      }
    });
    // the travertine terrace: stepped white basins brimming with hot water, each spilling into the next in a
    // scalloped curtain (the top one drawn first, the lower ones in front of it)
    for (let i = STEPS - 1; i >= 0; i--) {
      const [a, b, y] = stepOf(k, i);
      const foot = i ? stepOf(k, i - 1)[2] + 6 : NEAR_BASE + 16;
      const n = Math.max(3, Math.round((b - a) / 26));
      const hem = [];
      for (let q = n; q >= 0; q--) {
        const x = a - 5 + ((b - a + 10) * q) / n;
        hem.push([x, foot - 4]);
        if (q) hem.push([x - (b - a + 10) / n / 2, foot + 3]);
      }
      const wall = soft([[a - 3, y], [b + 3, y], [b + 6, y + 6], ...hem, [a - 6, y + 6]], 3);
      P.add(wall, lin(0, y, 0, foot, [[0, CRUST[0]], [0.5, mixHex(CRUST[1], HAZE, 0.1)], [1, mixHex(CRUST[3], HAZE, 0.25)]]), true, { lw: 1, lc: C[3] });
      for (let q = 1; q < n; q++) {
        const x = a - 5 + ((b - a + 10) * q) / n;
        P.band(wall, [[x, y + 5], [x + 0.6, foot - 6]], 1.4, rgba(C[2], 0.3), { blur: 0.6 });
      }
      const pool = ell((a + b) / 2, y + 1.6, (b - a) / 2 - 2, 3.4);
      P.detail(pool, lin(0, y - 2, 0, y + 5, [[0, mixHex(WATER[0], HAZE, 0.1)], [1, mixHex(WATER[2], HAZE, 0.15)]]));
      P.detail(ell((a + b) / 2 - (b - a) * 0.14, y + 0.6, (b - a) * 0.2, 0.9), rgba('#ffffff', 0.9));
    }
  }, { out: mixHex(EARTH[4], HAZE, 0.3), lw: 1 });
}

// the sky by how high you are (0 down in the yard's steam, 1 on the snowy top) and how dark it is
const SKY = [
  ['#7cc6d6', '#c4e6e6', '#fff0e2'],
  ['#72b8dc', '#bfe2ee', '#f6f2e6'],
  ['#62a8e2', '#b0d8f2', '#eef6fb'],
];
const NIGHT = ['#1c2850', '#39457c', '#6c6a98'];
function skyAt(c, k, night) {
  const a = c < 0.5 ? SKY[0][k] : SKY[1][k];
  const b = c < 0.5 ? SKY[1][k] : SKY[2][k];
  return mixHex(mixHex(a, b, c < 0.5 ? c * 2 : (c - 0.5) * 2), NIGHT[k], night * 0.86);
}
const STARS = [];
{
  const r = rng(91);
  for (let i = 0; i < 16; i++) STARS.push({ x: r(), y: r() * 0.5, s: 1 + r() * 1.4, per: 3 + r() * 4, off: r() * 9 });
}
const pmod = (a, b) => ((a % b) + b) % b;

export function drawSpringsFar(ctx, cam, width, height, time, map, L) {
  SPAN_FAR = Math.ceil(L.WIDTH * FAR_F + SPAN_PAD);
  const night = Math.max(0, Math.min(1, ((map.night ?? 0) - 0.15) / 0.5));
  const cold = map.spCold ? 1 : 0;
  const camBottom = Math.max(1, (map.height ?? L.GY + 40) - height);
  // how high you've climbed, 0 at the bottom to 1 at the top
  const c = Math.max(0, Math.min(1, 1 - cam.y / camBottom));
  // each layer's horizon on the screen: a little under the middle at the bottom, sinking as you climb, the nearer
  // layers further
  const dyOf = (f) => height * (0.5 + c * (0.12 + 0.6 * f)) - HORIZON;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, skyAt(c, 0, night));
  sky.addColorStop(0.55, skyAt(c, 1, night));
  sky.addColorStop(1, skyAt(c, 2, night));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  // a few soft stars at night, each twinkling on its own beat
  if (night > 0.2) {
    for (const s of STARS) {
      const u = pmod(time + s.off, s.per) / s.per;
      const a = (night - 0.2) * 1.25 * (0.4 + 0.6 * Math.sin(u * Math.PI));
      twinkle(ctx, s.x * width, s.y * height, s.s * (1.4 + Math.sin(u * Math.PI)), a, '#f4f6ff');
    }
  }
  // the afternoon sun in the west, its glow breathing (a pale moon once it's night)
  {
    const sx = width * 0.2;
    const sy = height * 0.17 + (1 - c) * 14;
    glow(ctx, sx, sy, 190 + Math.sin(time * 0.4) * 8, '#fff2c8', 0.42 * (1 - night));
    glow(ctx, sx, sy, 64, '#fffbe8', 0.7 * (1 - night));
    ctx.fillStyle = rgba('#fffdf0', 0.95 * (1 - night) + 0.6 * night);
    ctx.beginPath();
    ctx.arc(sx, sy, 22 - night * 7, 0, TAU);
    ctx.fill();
    if (night > 0.05) glow(ctx, sx, sy, 56, '#dce8ff', 0.35 * night);
  }
  // Frozen Peak and the Candy Volcano (the sky's own: they stay where they are)
  {
    const dy = dyOf(0);
    const px = width * 0.76;
    const vx = width * 0.5;
    ctx.save();
    ctx.translate(vx, dy);
    both(ctx, volcanoPiece());
    // its sugar-steam ring: puffed straight up now and then, widening as it thins
    {
      const per = 7.5;
      const u = pmod(time, per) / per;
      if (u < 0.62) {
        const v = u / 0.62;
        const e = 1 - (1 - v) * (1 - v);
        const [tx, ty] = VOLCANO_TOP;
        ctx.strokeStyle = rgba(mixHex(CANDY[1], '#8a7ab0', night * 0.5), 0.8 * Math.sin(v * Math.PI));
        ctx.lineWidth = 3.4 - v * 1.6;
        ctx.beginPath();
        ctx.ellipse(tx, ty - 6 - e * 46, 7 + e * 13, 2.2 + e * 2.6, 0, 0, TAU);
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.save();
    ctx.translate(px, dy);
    both(ctx, peakPiece());
    // snow glitter on its slopes
    PEAK_GLINTS.forEach(([gx, gy], i) => {
      const u = pmod(time + i * 1.7, 4.6) / 4.6;
      if (u < 0.24) twinkle(ctx, gx, gy, 3.6 * Math.sin((u / 0.24) * Math.PI), 0.95 * (1 - night * 0.4));
    });
    ctx.restore();
  }
  // the far valley: its springs' steam, the mist between the hills
  {
    const f = FAR_F;
    const dy = dyOf(f);
    ctx.save();
    ctx.translate(-cam.x * f, dy);
    both(ctx, farPiece());
    for (let k = 0; k < FAR_SPRINGS.length; k++) {
      const [sx, sy] = springAt(k);
      if (sx - cam.x * f < -40 || sx - cam.x * f > width + 40) continue;
      const per = 7 + k * 0.9;
      // (a tall column rising straight up into the still air; thinner while the springs' warmth is stolen)
      const n = cold ? 2 : 6;
      for (let q = 0; q < n; q++) {
        const u = pmod(time / per + q / n + k * 0.37, 1);
        puff(ctx, sx + (q % 2 ? 2 : -2) * (1 + u), sy - 4 - u * (cold ? 50 : 104), 5 + u * 15, (cold ? 0.3 : 0.6) * Math.sin(u * Math.PI), 0.3);
      }
    }
    ctx.restore();
    // mist banks breathing between the hills
    for (let q = 0; q < 2; q++) {
      const y = dy + 684 + q * 22;
      const a = 0.3 + 0.12 * Math.sin(time * 0.3 + q * 2.1);
      const mg = ctx.createLinearGradient(0, y - 16, 0, y + 16);
      mg.addColorStop(0, rgba(mixHex(HAZE, NIGHT[2], night * 0.7), 0));
      mg.addColorStop(0.5, rgba(mixHex(HAZE, NIGHT[2], night * 0.7), a));
      mg.addColorStop(1, rgba(mixHex(HAZE, NIGHT[2], night * 0.7), 0));
      ctx.fillStyle = mg;
      ctx.fillRect(0, y - 16, width, 32);
    }
  }
  // the middle slopes: the gate's lanterns, the little falls
  {
    const f = MID_F;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const first = Math.floor(-ox / MID_TILE) - 1;
    for (let i = first; i < first + width / MID_TILE + 3; i++) {
      const k = pmod(i, 3);
      ctx.save();
      ctx.translate(i * MID_TILE + ox, dy);
      both(ctx, midPiece(k));
      if (k === 1) {
        for (let j = 0; j < GATE.lanterns.length; j++) {
          const [lx, ly] = lanternAt(j, 1);
          const b = 0.75 + 0.25 * Math.sin(time * (1.1 + j * 0.13) + j * 2.3);
          glow(ctx, lx, ly + 3.4, 5 + night * 9, '#ffd890', (0.25 + night * 0.6) * b);
        }
      }
      if (k === 2) {
        const fx = LITTLE_FALLS.x;
        const fy = littleFallsY();
        // its water running: pale dashes sliding down it, a glint at its foot
        ctx.fillStyle = rgba('#ffffff', 0.9);
        for (let q = 0; q < 4; q++) {
          const u = pmod(time * 0.9 + q / 4, 1);
          ctx.globalAlpha = Math.sin(u * Math.PI) * 0.8;
          ctx.beginPath();
          ctx.ellipse(fx + (q % 2 ? 2 : -2), fy - 6 + u * 40, 1.1, 4.5, 0, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        const g = pmod(time, 3.4) / 3.4;
        if (g < 0.3) twinkle(ctx, fx + 4, fy + 34, 3.4 * Math.sin((g / 0.3) * Math.PI), 0.9);
        puff(ctx, fx, fy + 36, 12 + 2 * Math.sin(time * 0.8), 0.5);
      }
      ctx.restore();
    }
  }
  // the near crags: steam seeping from their cracks, drops off the ferns' tips
  {
    const f = NEAR_F;
    const ox = -cam.x * f;
    const dy = dyOf(f);
    const first = Math.floor(-ox / NEAR_TILE) - 1;
    for (let i = first; i < first + width / NEAR_TILE + 3; i++) {
      const k = pmod(i, 2);
      ctx.save();
      ctx.translate(i * NEAR_TILE + ox, dy);
      both(ctx, nearPiece(k));
      nearCracks(k).forEach(([cx, cy], q) => {
        const per = 4.2 + q * 0.9;
        for (let j = 0; j < (cold ? 1 : 3); j++) {
          const u = pmod(time / per + j / 3 + q * 0.31 + i * 0.17, 1);
          puff(ctx, cx + (j % 2 ? 2 : -2), cy - 8 - u * 46, 5 + u * 10, (cold ? 0.3 : 0.6) * Math.sin(u * Math.PI), 0.3);
        }
      });
      // the terrace: every basin steams (the top one most), and thin films of water run down its curtains
      for (let st = 0; st < STEPS; st++) {
        const [a, b, y] = stepOf(k, st);
        const top = st === STEPS - 1;
        const n = cold ? 1 : top ? 5 : 3;
        for (let j = 0; j < n; j++) {
          const u = pmod(time / (5.2 + st * 0.7) + j / n + i * 0.23 + st * 0.41, 1);
          const px = top ? (a + b) / 2 + (j % 2 ? 7 : -7) : j % 2 ? a + 12 + u * 4 : b - 12 - u * 4;
          puff(ctx, px, y - 6 - u * (top ? 70 : 40), (top ? 8 : 6) + u * (top ? 16 : 10), (cold ? 0.3 : 0.55) * Math.sin(u * Math.PI), 0.3);
        }
        const foot = st ? stepOf(k, st - 1)[2] : NEAR_BASE + 12;
        const m = Math.max(3, Math.round((b - a) / 34));
        for (let j = 0; j < m; j++) {
          const u = pmod(time * 0.42 + j * 0.37 + st * 0.29 + i * 0.13, 1);
          const x = a + 6 + ((b - a - 12) * (j + 0.5)) / m + (st % 2 ? 5 : -4);
          ctx.fillStyle = rgba(WATER[2], 0.7 * Math.sin(u * Math.PI));
          ctx.beginPath();
          ctx.ellipse(x, y + 7 + u * (foot - y - 12), 1.3, 4.2, 0, 0, TAU);
          ctx.fill();
        }
      }
      nearFerns(k).forEach(([fx, fy], q) => {
        const per = 3.6 + q * 1.3;
        const u = pmod(time + q * 1.9 + i, per) / per;
        // (it swells on the tip, lets go, falls faster and faster)
        const x = fx - 6;
        if (u < 0.5) {
          ctx.fillStyle = rgba('#e8fbff', 0.9);
          ctx.beginPath();
          ctx.ellipse(x, fy + 1, 1 + u * 1.6, 1 + u * 2.4, 0, 0, TAU);
          ctx.fill();
        } else {
          const v = (u - 0.5) / 0.5;
          ctx.fillStyle = rgba('#e8fbff', 0.9 * (1 - v * v));
          ctx.beginPath();
          ctx.ellipse(x, fy + 2 + v * v * 30, 1.5, 2.6, 0, 0, TAU);
          ctx.fill();
        }
      });
      ctx.restore();
    }
  }
}
// A mote of steam caught in a sunbeam: a soft round warm-gold dot (from a picture painted once).
function mote(ctx, x, y, r, a, c = '#ffcf70') {
  if (a <= 0.01 || typeof document === 'undefined') return;
  const pa = ctx.globalAlpha;
  ctx.globalAlpha = pa * Math.min(1, a * 1.5);
  ctx.drawImage(puffOf(c), x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = pa;
}
// A bath bubble: a thin sea-blue skin going lilac at the rim, a window's shine on its shoulder (painted once).
let BUBBLE = null;
function bubble(ctx, x, y, r, a) {
  if (a <= 0.01 || typeof document === 'undefined') return;
  if (!BUBBLE) {
    BUBBLE = document.createElement('canvas');
    BUBBLE.width = BUBBLE.height = 48;
    const g = BUBBLE.getContext('2d');
    const gr = g.createRadialGradient(24, 24, 0, 24, 24, 23);
    for (const [u, c] of [[0, 'rgba(196,232,255,0.07)'], [0.6, 'rgba(170,216,250,0.16)'], [0.86, 'rgba(104,168,226,0.7)'], [0.95, 'rgba(156,132,222,0.55)'], [1, 'rgba(156,132,222,0)']]) gr.addColorStop(u, c);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(24, 24, 23, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.beginPath();
    g.ellipse(16, 15, 5.6, 3.2, -0.7, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.beginPath();
    g.arc(31.5, 33, 2.1, 0, TAU);
    g.fill();
  }
  const pa = ctx.globalAlpha;
  ctx.globalAlpha = pa * Math.min(1, a);
  ctx.drawImage(BUBBLE, x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = pa;
}
// A snowflake: a soft round white dot with a breath of cool shade under it, so it shows against a pale sky too.
function flake(ctx, x, y, r, a) {
  if (a <= 0.01 || typeof document === 'undefined') return;
  const pa = ctx.globalAlpha;
  ctx.globalAlpha = pa * a * 0.8;
  ctx.drawImage(puffOf(SHADE), x - r * 2, y - r * 1.6, r * 4, r * 4);
  ctx.globalAlpha = pa * a;
  const w = puffOf('#ffffff');
  ctx.drawImage(w, x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2);
  ctx.drawImage(w, x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2);
  ctx.globalAlpha = pa;
}
export { glow, twinkle, puff, mote, bubble, flake };
