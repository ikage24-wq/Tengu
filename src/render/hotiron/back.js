// Behind Ember Crag: a warm evening with no wind in it. Far off the crags she worked among, one of them the anvil she began
// on; then the heather valley where the rest of her kitchen stands, so big that villages have grown up round its feet; then
// the heather bank behind the street. Smoke goes straight up and spreads out soft. All of it is softer and paler than the
// street, and every piece has a night side (`n`). Layers and how much each moves with you: layout.js BACK.
import { TAU, piece, poly, ell, cr, lin, rad, rgba, mixHex, ribbon, lerp, clamp } from '../bossart/kit.js';
import { cloudTower, softTree, crown, house } from '../farkit.js';
import { phase } from '../phase.js';
import { HOT, hash, rect, soft, both, glow } from './paint.js';
import { BACK } from './layout.js';

const F = BACK.map((b) => b.f);
const FAR = { lw: 0.01 };
const mod = (v, n) => ((v % n) + n) % n;
// a line that comes round to where it began: `waves` [height, how many in `w`, where it starts]
const roll = (w, waves) => (x) => waves.reduce((s, [a, k, p]) => s + a * Math.sin((x / w) * TAU * k + p), 0);
const runOf = (w, f, step = 12) => Array.from({ length: Math.round((w + 48) / step) + 1 }, (_, i) => [-24 + i * step, f(-24 + i * step)]);
// the night laid over a finished piece, its lights left out
const nightfall = (P, [x0, y0, x1, y1], a, b, ka, kb) => P.detail(rect(x0, y0, x1 - x0, y1 - y0), lin(0, y0, 0, y1, [[0, rgba(a, ka)], [1, rgba(b, kb)]]), { comp: 'source-atop' });

const sky = (w) => piece(`hi:sky:${w}:far`, [0, 0, w, 360], (P) => {
  P.detail(rect(0, 0, w, 360), lin(0, 0, 0, 360, [[0, '#8cb0ee'], [0.2, '#b0bcf2'], [0.38, '#dcc2ec'], [0.54, '#ffc8cc'], [0.68, '#ffd8b0'], [1, '#ffe8bc']]));
}, FAR);
const sun = () => piece('hi:sun:far', [-200, -200, 200, 200], (P) => {
  P.detail(ell(0, 0, 198, 198), rad(0, 0, 198, [[0, rgba('#fff4c4', 0.9)], [0.2, rgba('#ffe09c', 0.5)], [0.55, rgba('#ffcf9c', 0.2)], [1, rgba('#ffc8a8', 0)]]));
  P.detail(ell(0, 0, 25, 25), rad(0, -6, 34, [[0, '#fffdee'], [0.7, '#fff3c4'], [1, '#ffe29c']]));
}, FAR);

// ---------- the clouds ----------
const HEAPS = [
  [150, 60, [-0.5, 0.6, 0.3], [0, 1, 0.32], [0.5, 0.66, 0.3]],
  [112, 40, [-0.36, 1, 0.36], [0.36, 0.66, 0.34]],
  [84, 20, [-0.4, 0.6, 0.34], [0.2, 1, 0.4]],
];
const heap = (k, n) => piece(`hi:heap:${k}:${n}:far`, [-HEAPS[k][0] * 1.3, -HEAPS[k][1] * 1.26, HEAPS[k][0] * 1.3, 16], (P) => {
  if (n) cloudTower(P, HEAPS[k], k + 5, { tones: ['#8c8cd4', '#7470be', '#5c56a2', '#4e4890'], shade: '44,36,108', light: '214,198,255', thin: 0.4, dark: 0.18, lit: 0.3 });
  else cloudTower(P, HEAPS[k], k + 5, { tones: ['#fffaf0', '#ffe8dc', '#fcc8cc', '#e6b4dc'], shade: '190,130,200', light: '255,244,216', thin: 0.4, dark: 0.08, lit: 0.58 });
}, FAR);
// [which, along, how high, size]
const CLOUDS = [[0, 250, 176, 1.15], [1, 620, 120, 0.9], [2, 60, 74, 1], [0, 2 * 490, 190, 0.95], [2, 830, 60, 0.8]];
const CLOUDW = 2 * 600;

// ---------- the crags ----------
const CW = 2 * 480;
// one crag: its outline, lit along its shoulders by the low sun, going down into the evening's mist
function crag(P, pts, c0, c1, seed, q = 6) {
  const o = cr(pts, false, q);
  const ys = o.map((p) => p[1]);
  const [x0, x1, y0] = [o[0][0], o.at(-1)[0], Math.min(...ys)];
  const b = P.detail(poly([...o, [x1, 170], [x0, 170]]), lin(0, y0, 0, 60, [[0, c0], [1, c1]]));
  // folds going down it, and the light on every shoulder that faces the sun
  for (let k = 0; k < 7; k++) {
    const i = Math.floor(o.length * (0.12 + 0.76 * ((k + hash(seed + k) * 0.8) / 7)));
    const [x, y] = o[i];
    const l = 34 + 60 * hash(seed + k * 3);
    P.detail(poly(ribbon([[x, y - 4], [x - 8 + 14 * hash(k + seed), y + l * 0.5], [x - 14 + 34 * hash(k * 5 + seed), y + l]], (u) => 22 * (1 - u) + 3, { n: 5 })), rgba(k % 2 ? '#ffe4cc' : '#8468b4', k % 2 ? 0.2 : 0.16), { clip: b, blur: 4.5 });
  }
  P.stroke(o.map(([x, y]) => [x, y + 2]), rgba('#ffeccc', 0.5), 7, { clip: b, blur: 2.4 });
  return b;
}
const crags = (n) => piece(`hi:crags:${n}:far`, [0, -190, CW, 170], (P) => {
  for (const o of [-CW, 0, CW]) {
    const at = (l) => l.map(([x, y]) => [x + o, y]);
    crag(P, at([[-60, 40], [30, 4], [110, -34], [160, -62], [214, -30], [300, -10], [420, -22], [500, -56], [548, -78], [604, -44], [700, -8], [800, -40], [850, -50], [900, -20], [2 * 505, 40]]), '#dcb4dc', '#ffd8d0', 3 + o);
  }
  for (const o of [-CW, 0, CW]) {
    const at = (l) => l.map(([x, y]) => [x + o, y]);
    // the anvil: horn to the east, heel to the west, a waist, broad feet going out into the hills; its beds lie level in it
    const av = at([[120, 64], [186, 34], [222, 14], [238, -12], [240, -36], [226, -50], [204, -58], [196, -72], [198, -92], [208, -98], [300, -100], [366, -99], [404, -92], [436, -80], [448, -70], [436, -62], [396, -54], [368, -45], [356, -30], [364, -6], [394, 16], [440, 38], [500, 64]]);
    const b = crag(P, av, '#c0a0da', '#f6c4cc', 11 + o);
    for (const [y, c, a] of [[-82, '#8c70bc', 0.2], [-66, '#ffe4d0', 0.24], [-50, '#8c70bc', 0.18], [-26, '#ffe4d0', 0.22], [-6, '#8c70bc', 0.14]]) P.stroke(cr([[190 + o, y + 2], [260 + o, y - 1], [340 + o, y + 2], [440 + o, y - 2]], false, 5), rgba(c, a), 8, { clip: b, blur: 2.4 });
    P.stroke([[206 + o, -97], [300 + o, -99], [400 + o, -92]], rgba('#fff4dc', 0.8), 5, { clip: b, blur: 1.6 });
    crag(P, at([[560, 70], [640, 30], [690, -28], [722, -84], [744, -98], [772, -86], [800, -40], [842, -14], [880, -34], [904, -42], [940, -18], [2 * 500, 34], [2 * 530, 70]]), '#b692d4', '#f6c4cc', 17 + o);
  }
  P.detail(rect(-2, -60, CW + 4, 240), lin(0, -50, 0, 60, [[0, rgba('#ffe0cc', 0)], [1, rgba('#ffe0cc', 0.9)]]), { comp: 'source-atop' });
  if (n) nightfall(P, [-2, -190, CW + 2, 170], '#34307c', '#544a98', 0.66, 0.74);
}, FAR);
// where the smoke of her old fires still goes up: [x, y, how big the light is]
const VENTS = [[290, -98, 13], [746, -92, 12]];

// ---------- the valley her kitchen stands in ----------
const VW = 2 * 600;
const VALLEY = roll(VW, [[7, 2, 0.6], [4, 5, 2], [2, 9, 0.3]]);
const AIR = '#f4c4cc';
const air = (c, k = 0.36) => mixHex(c, AIR, k);
// something as big as a hill, smooth and round and far away: light on its west shoulder, shade in the east, mist at its foot
function big(P, pts, C, [x0, x1], { round = true, q = 7, rim = true } = {}) {
  const o = cr(pts, round, q);
  const b = P.detail(poly(o), lin(x0, 0, x1, 0, [[0, air(C[1])], [0.28, air(C[0])], [0.62, air(C[1])], [1, air(C[2])]]));
  P.stroke([...o, o[0]].map(([x, y]) => [x - 9, y - 3]), rgba(C[2], 0.34), 22, { clip: b, blur: 8 });
  if (rim) P.stroke([...o, o[0]].map(([x, y]) => [x + 4, y + 4]), rgba('#fff0d8', 0.6), 5, { clip: b, blur: 2.6 });
  return b;
}
const tube = (P, l, C, w) => {
  const b = P.detail(poly(ribbon(l, () => w, { n: 8 })), air(C[1]));
  P.stroke(cr(l, false, 8).map(([x, y]) => [x - w * 0.12, y - w * 0.2]), rgba(air(C[0], 0.1), 0.9), w * 0.36, { clip: b, blur: w * 0.1 });
  P.stroke(cr(l, false, 8).map(([x, y]) => [x + w * 0.16, y + w * 0.3]), rgba(C[2], 0.4), w * 0.3, { clip: b, blur: w * 0.12 });
};
const COPPER = ['#ffd0b4', '#ec9c94', '#b0688e'];
const SLATE = ['#d0d0f4', '#9c9cd2', '#6f68ac'];
const SEAGREEN = ['#d4f2e4', '#8cc4c4', '#5c88a8'];
const GILT = ['#ffeec0', '#f0c088', '#b87c84'];
// a little wood: single round trees, the tall ones behind, standing along `line(x)`
function grove(P, x0, x1, line, r, seed, k = 0) {
  const n = Math.max(3, Math.round((x1 - x0) / (r * 1.15)));
  const T = [['#ffdcb4', '#f4aa94', '#c07c9c'], ['#ffd4c4', '#e898a4', '#b070a0'], ['#ffe6b8', '#f2b88c', '#c88490']];
  for (const back of [1, 0]) for (let i = back; i < n; i += 2) {
    const x = lerp(x0, x1, (i + 0.5) / n) + r * 0.4 * (hash(seed + i) - 0.5);
    const q = r * (back ? 1.1 : 0.86) * (0.84 + 0.4 * hash(seed * 3 + i));
    softTree(P, x, line(x) + (back ? -1 : 2), q, T[Math.floor(hash(seed + i * 5) * 3)].map((c) => air(c, k)), air('#a8688c', k), seed + i);
  }
}
// its way in and its windows: round-topped, with a warm light inside
const lights = (P, list) => { for (const [x, y, w = 4] of list) P.detail(soft(x - w / 2, y - w * 0.8, w, w * 1.6, w * 0.5), '#ffe4a0'); };
const GIANTS = {
  kettle: [214, (P) => {
    tube(P, [[-44, -92], [-46, -126], [-30, -146], [0, -152], [30, -146], [46, -126], [44, -92]], GILT, 9);
    const sp = P.detail(poly(ribbon([[52, -34], [78, -46], [86, -74], [100, -92], [114, -96]], (u) => 27 - 13 * u, { n: 8, caps: false })), lin(60, -60, 96, -40, [[0, air(COPPER[0])], [0.5, air(COPPER[1])], [1, air(COPPER[2])]]));
    P.stroke([[56, -44], [74, -54], [80, -78], [96, -98], [112, -102]], rgba('#fff0d8', 0.5), 3, { clip: sp, blur: 1.4 });
    big(P, [[-60, 10], [-74, -24], [-66, -62], [-40, -90], [0, -98], [40, -90], [66, -62], [74, -24], [60, 10]], COPPER, [-74, 74]);
    big(P, [[-34, -90], [-22, -103], [0, -108], [22, -103], [34, -90], [0, -84]], COPPER, [-34, 34]);
    big(P, [[-7, -108], [-6, -118], [0, -121], [6, -118], [7, -108]], GILT, [-7, 7], { rim: false });
  }],
  cauldron: [640, (P) => {
    // a wood has seeded itself in it
    grove(P, -70, 70, () => -92, 13, 4, 0.2);
    for (const x of [-46, 44]) tube(P, [[x, -20], [x * 1.12, 8]], SLATE, 15);
    big(P, [[-72, -92], [-82, -56], [-64, -16], [-24, -1], [24, -1], [64, -16], [82, -56], [72, -92], [0, -98]], SLATE, [-82, 82]);
    P.detail(soft(-86, -101, 172, 14, 6.5), lin(-86, 0, 86, 0, [[0, air(SLATE[1])], [0.28, air(SLATE[0], 0.2)], [0.62, air(SLATE[1])], [1, air(SLATE[2])]]));
    P.stroke([[-80, -98], [80, -98]], rgba('#fff0e4', 0.6), 3, { blur: 1 });
    P.stroke([[-72, -85], [72, -85]], rgba(SLATE[2], 0.4), 5, { blur: 2 });
    for (const s of [-1, 1]) tube(P, [[s * 78, -70], [s * 95, -72], [s * 98, -54], [s * 84, -46]], GILT, 6);
  }],
  iron: [2 * 510, (P) => {
    tube(P, [[-42, -52], [-38, -88], [-20, -98], [34, -94], [46, -82], [44, -50]], GILT, 11);
    big(P, [[-76, 8], [-76, -12], [-66, -44], [-48, -57], [30, -56], [64, -36], [98, -6], [104, 8]], SEAGREEN, [-76, 100], { q: 5 });
    P.stroke([[-80, -5], [108, -5]], rgba(air(SEAGREEN[2]), 0.5), 5, { blur: 0.6 });
  }],
};
const VILLAGE = [ // [x, y over the line, size, roof, side on]
  [96, 12, 17, 0, 1], [118, 18, 15, 1, 0], [138, 9, 16, 2, 1], [298, 14, 16, 1, 0], [320, 9, 18, 0, 1], [344, 18, 15, 2, 0], [300, 30, 15, 2, 1],
  [520, 12, 17, 2, 1], [544, 20, 15, 0, 0], [742, 10, 18, 1, 1], [768, 17, 16, 0, 0], [792, 8, 15, 2, 1], [750, 30, 15, 2, 0],
  [2 * 455, 12, 16, 0, 0], [2 * 467, 20, 17, 1, 1], [2 * 563, 10, 17, 2, 0], [2 * 575, 18, 15, 0, 1],
];
const ROOFS = ['#e8847c', '#b480b4', '#f0a878'];
// (a door to one side and two windows up a stair from it: never a row over a door, which looks back at you like a face)
const LAMPS = { kettle: [[-8, -30], [12, -50], [-34, -7, 8]], cauldron: [[2, -34], [26, -54], [-26, -11, 8]], iron: [[-6, -22], [14, -36], [-38, -5, 7]] };
// the melt she left running, a thin warm stream down out of the crags
const MELT = cr([[448, -2], [462, 8], [438, 18], [452, 30], [486, 42], [470, 60], [440, 84], [452, 124]], false, 8);
const valley = (n) => piece(`hi:valley:${n}:far`, [0, -170, VW, 150], (P) => {
  const line = runOf(VW, VALLEY);
  const g = P.detail(poly([...line, [VW + 24, 150], [-24, 150]]), lin(0, -14, 0, 130, [[0, '#f4b8c0'], [0.3, '#dc9cc0'], [1, '#b884bc']]));
  P.stroke(line.map(([x, y]) => [x, y + 2]), rgba('#fff0d4', 0.5), 5, { clip: g, blur: 2 });
  // fields of heather lying over it, one behind another
  for (let k = 0; k < 4; k++) {
    const f = roll(VW, [[6, 2 + k, k * 1.9], [3, 5 + k, k]]);
    const l = runOf(VW, (x) => 18 + k * 24 + f(x));
    const b = P.detail(poly([...l, [VW + 24, 150], [-24, 150]]), lin(0, 10 + k * 24, 0, 70 + k * 24, [[0, rgba(['#ecaac0', '#d490bc', '#c484b8', '#b478b4'][k], 0.8)], [1, rgba('#a878b8', 0.5)]]), { clip: g });
    P.stroke(l.map(([x, y]) => [x, y + 1.6]), rgba('#ffe4d0', 0.22), 5, { clip: b, blur: 2.4 });
  }
  // the stream, in its own light
  for (const [w, c, a, bl] of [[15, HOT[3], 0.3, 5], [5.4, HOT[3], 0.8, 1], [2.6, HOT[1], 1, 0.5]]) P.detail(poly(ribbon(MELT, (u) => w * (0.4 + 0.9 * u), { n: 1 })), rgba(c, a), { clip: g, blur: bl });
  for (const [a, b, s] of [[30, 84, 7], [356, 420, 8], [2 * 412, 2 * 448, 8], [2 * 580, 2 * 598, 7]]) grove(P, a, b, (x) => VALLEY(x) + 5, s + 1, a);
  for (const [k, [x, put]] of Object.entries(GIANTS)) {
    const y = VALLEY(x) + 12;
    P.detail(ell(x + 20, y + 4, 104, 10), rgba('#8c5c9c', 0.3), { clip: g, blur: 5 });
    const Q = moved(P, x, y);
    put(Q);
    lights(Q, LAMPS[k]);
  }
  for (const [x, up, w, c, side] of VILLAGE) house(P, x, VALLEY(x) + up, w, ROOFS[c], side);
  // mist lying along the feet of everything
  P.detail(rect(-2, -60, VW + 4, 210), lin(0, -20, 0, 150, [[0, rgba('#ffdcd0', 0)], [0.3, rgba('#ffdcd0', 0.2)], [1, rgba('#ecc0d8', 0.5)]]), { comp: 'source-atop' });
  if (!n) return;
  nightfall(P, [-2, -170, VW + 2, 150], '#2e2c74', '#463e8c', 0.66, 0.72);
  for (const [w, c, a, bl] of [[20, HOT[3], 0.36, 7], [5, HOT[3], 0.9, 1], [2.4, HOT[1], 1, 0.5]]) P.detail(poly(ribbon(MELT, (u) => w * (0.4 + 0.9 * u), { n: 1 })), rgba(c, a), { blur: bl });
  for (const [k, [x]] of Object.entries(GIANTS)) lights(moved(P, x, VALLEY(x) + 12), LAMPS[k]);
  for (const [x, up, w] of VILLAGE) P.detail(rect(x + w * 0.12, VALLEY(x) + up - w * 0.4, w * 0.2, w * 0.21), '#ffdf94');
}, FAR);
// a Painter that paints the same things (dx, dy) further on
function moved(P, dx, dy) {
  const wrap = (o) => (o.clip ? { ...o, clip: undefined, within: o.clip } : o);
  const draw = (item) => P.detail(null, null, { draw: (g) => item(g) });
  const go = (path, fill, o) => {
    const { within, blur, alpha, dash, sw, comp } = { ...o };
    draw((g) => {
      const k = Math.hypot(g.getTransform().a, g.getTransform().b) || 1;
      g.translate(dx, dy);
      for (const c of [].concat(within ?? [])) if (c) g.clip(c);
      if (alpha != null) g.globalAlpha *= alpha;
      if (comp) g.globalCompositeOperation = comp;
      if (blur) g.filter = `blur(${(blur * k).toFixed(2)}px)`;
      if (sw) { g.lineCap = g.lineJoin = 'round'; if (dash) g.setLineDash(dash); g.strokeStyle = fill; g.lineWidth = sw; g.stroke(path); } else { g.fillStyle = typeof fill === 'function' ? fill(g) : fill; g.fill(path); }
    });
    return path;
  };
  return {
    detail: (path, fill, o = {}) => go(path, fill, wrap(o)),
    stroke: (pts, c, w, o = {}) => {
      const p = new Path2D();
      pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
      return go(p, c, { ...wrap(o), sw: w });
    },
  };
}

// ---------- the heather bank ----------
const BW = 2 * 420;
const BANK = roll(BW, [[16, 2, 0.4], [9, 3, 2.1], [4, 7, 1]]);
const bank = (n) => piece(`hi:bank:${n}:mid`, [0, -70, BW, 120], (P) => {
  const line = runOf(BW, BANK);
  // clumps of it along the top, against the light
  for (let k = 0; k < 5; k++) { const x = 60 + k * 170 + 60 * hash(k * 3); crown(P, x, BANK(x) + 5, 34 + 12 * hash(k), 10 + 4 * hash(k * 5), 12, 10, ['#f4acbc', '#d884b0', '#a868a4'], k + 2, { shade: '#8c5498', gloss: 0.3 }); }
  const g = P.detail(poly([...line, [BW + 24, 120], [-24, 120]]), lin(0, -26, 0, 110, [[0, '#c47cac'], [0.4, '#a468a4'], [1, '#845698']]));
  P.stroke(line.map(([x, y]) => [x, y + 2.4]), rgba('#ffd8d0', 0.6), 6, { clip: g, blur: 1.8 });
  for (let k = 0; k < 3; k++) {
    const f = roll(BW, [[8, 2 + k, 1 + k * 2.2], [4, 5, k]]);
    const l = runOf(BW, (x) => 22 + k * 28 + f(x));
    const b = P.detail(poly([...l, [BW + 24, 120], [-24, 120]]), lin(0, 14 + k * 28, 0, 74 + k * 28, [[0, rgba(['#b874ac', '#a066a4', '#8c5c9c'][k], 0.9)], [1, rgba('#7c5294', 0.6)]]), { clip: g });
    P.stroke(l.map(([x, y]) => [x, y + 1.8]), rgba('#f8bccc', 0.26), 6, { clip: b, blur: 2.6 });
  }
  if (n) nightfall(P, [-2, -70, BW + 2, 120], '#28245e', '#2e2866', 0.66, 0.72);
}, FAR);

const STARS = Array.from({ length: 60 }, (_, k) => [hash(k * 3.1), hash(k * 5.7), 0.5 + 0.8 * hash(k * 7), k * 1.7]);
// Smoke, or steam: a column going up, spreading and thinning as it goes; the wind lays it over. Soft all through.
export function column(ctx, x, y, time, { h = 120, r0 = 5, r1 = 22, n = 13, a = 0.4, c = '#fff2ea', speed = 0.05, wind = 0, seed = 0 } = {}) {
  for (let k = 0; k < n; k++) {
    const u = mod(time * speed + k / n + seed, 1);
    const r = lerp(r0, r1, u ** 0.8);
    glow(ctx, x + Math.sin(u * 5 - time * 0.35 + seed * 9) * r1 * 0.34 * u + wind * u ** 1.5 * h, y - h * u * (1 - 0.35 * wind), r * 1.5, c, a * Math.min(1, u * 7) * (1 - u) ** 0.8);
  }
}

export function drawFar(ctx, cam, width, height, time, map, L, wind = 0) {
  const night = map.night ?? 0;
  const rise = L.H - height - cam.y; // how far the camera has climbed
  const put = (pc, x, y, s = 1, sy = s) => {
    ctx.save();
    ctx.translate(x, y);
    if (s !== 1 || sy !== 1) ctx.scale(s, sy);
    both(ctx, pc);
    ctx.restore();
  };
  // a piece by day, the same by night laid over it as the night comes on
  const lit = (pc, x, y, s = 1) => {
    if (night < 0.98) put(pc(0), x, y, s);
    if (night > 0.02) {
      ctx.save();
      ctx.globalAlpha *= night;
      put(pc(1), x, y, s);
      ctx.restore();
    }
  };
  const tiled = (w, f, go) => { for (let x = -mod(cam.x * f, w); x < width; x += w) go(x); };
  put(sky(Math.ceil(width)), 0, 0, 1, height / 360);
  const [sx, sy] = [width * 0.7 - cam.x * F[0], 148 + rise * F[0]];
  if (night < 0.98) {
    ctx.save();
    ctx.globalAlpha *= 1 - night;
    put(sun(), sx, sy);
    ctx.restore();
  }
  if (night > 0.01) {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, `rgba(28,26,92,${0.82 * night})`);
    g.addColorStop(0.6, `rgba(64,44,120,${0.72 * night})`);
    g.addColorStop(1, `rgba(140,68,116,${0.5 * night})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    for (const [u, v, r, p] of STARS) {
      ctx.fillStyle = `rgba(255,246,226,${night * (0.35 + 0.5 * (0.5 + 0.5 * Math.sin(time * 1.2 + p)))})`;
      ctx.beginPath();
      ctx.arc(u * width, v * height * 0.5, r, 0, TAU);
      ctx.fill();
    }
  }
  // clouds, hardly moving; the wind takes them off in one long stream
  const drift = phase(map, 'hotiron:clouds', time, 1.4 + 24 * wind);
  for (const [k, hx, hy, s] of CLOUDS) {
    const span = Math.max(CLOUDW, width + 460);
    lit((n) => heap(k, n), mod(hx - cam.x * F[0] * 2 + drift * (0.7 + 0.3 * s), span) - 230, hy + rise * F[0] * 1.6, s);
  }
  const smoke = night > 0.5 ? '#c4b0e0' : '#fff0e6';
  // ---- the crags ----
  {
    const y = 206 + rise * F[1];
    tiled(CW, F[1], (x) => {
      for (const [vx, vy] of VENTS) column(ctx, x + vx, y + vy + 4, time, { h: 130, r0: 5, r1: 24, a: 0.3, c: smoke, wind, seed: vx * 0.01, speed: 0.034 });
      lit(crags, x, y);
      VENTS.forEach(([vx, vy, r], i) => glow(ctx, x + vx, y + vy + 4, r * 2.2, '#ffb47c', (0.4 + 0.4 * night) * (0.7 + 0.3 * Math.sin(time * 0.9 + i * 1.7)), r));
    });
  }
  // ---- her kitchen ----
  {
    const y = 240 + rise * F[2];
    tiled(VW, F[2], (x) => {
      const K = [x + GIANTS.kettle[0], y + VALLEY(GIANTS.kettle[0]) + 12];
      lit(valley, x, y);
      column(ctx, K[0] + 118, K[1] - 98, time, { h: 84, r0: 4, r1: 18, n: 12, a: 0.5, c: smoke, wind, speed: 0.09 });
      for (const [vx, up, w] of VILLAGE) if (hash(vx) > 0.55) column(ctx, x + vx - w * 0.2, y + VALLEY(vx) + up - w * 1.1, time, { h: 34, r0: 1.6, r1: 6, n: 7, a: 0.4, c: smoke, wind, speed: 0.08, seed: hash(vx * 3) });
      // brighter places going down the stream
      for (let j = 0; j < 4; j++) {
        const q = mod(time * 0.045 + j / 4, 1);
        const [mx, my] = MELT[Math.round(q * (MELT.length - 1))];
        glow(ctx, x + mx, y + my, 12 + 8 * q, '#ffe49c', 0.7 * Math.sin(Math.PI * q));
      }
      if (night > 0.02) for (const [k, [gx]] of Object.entries(GIANTS)) for (const [lx, ly, w = 4] of LAMPS[k]) glow(ctx, x + gx + lx, y + VALLEY(gx) + 12 + ly, w * 3.4, '#ffd080', 0.6 * night);
    });
  }
  // ---- the heather bank ----
  {
    const y = 282 + rise * F[3];
    if (y - 70 > height) return;
    tiled(BW, F[3], (x) => lit(bank, x, y));
    for (let k = 0; k < 10; k++) {
      const u = mod(time * (0.04 + 0.03 * hash(k)) + hash(k * 3), 1);
      const x = mod(k * 83 - cam.x * F[3] + 12 * Math.sin(u * 6 + k) + wind * 120 * u, width + 40) - 20;
      const a = 0.85 * Math.sin(Math.PI * clamp(u, 0, 1));
      glow(ctx, x, y + 10 - 170 * u, 5, k % 2 ? '#ffb468' : '#ffeca8', a);
      glow(ctx, x, y + 10 - 170 * u, 2, '#fff6d0', a);
    }
  }
}
// what's painted before it's needed
export const farPieces = () => [crags(0), valley(0), bank(0), sun(), ...[0, 1, 2].map((k) => heap(k, 0))];
