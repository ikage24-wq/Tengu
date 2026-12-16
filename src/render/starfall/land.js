// The moondust, the pool of night sky in it, the dent Twinkle left, the spilt night, the pedal and the boards.
import { pc, poly, ell, lin, rad, rgba, mixHex, cr, rnd, soft, bar, limb, swell, starOn, starPts, brassRod, knob, pane, DUST, DARK, BRASS, CORAL, STARRY, TAU } from './paint.js';
import { groundY } from './layout.js';
import { WOOD } from './office.js';
import { starWord } from './letters.js';

export const STRIP = 500;
// The floor, a stretch at a time, its own line along the top: pale dust over packed dust, dips and half-buried rock in it.
// the ones nobody found: stars that came down hard and went right in, dimmer the deeper they are (index.js has them
// brighten and dim, each in its own time, as if they were breathing)
export function buried(L, a, b) {
  const out = [];
  for (let i = Math.floor(a / 210) - 1; i <= b / 210 + 1; i++) {
    const deep = rnd(i * 7.1);
    out.push({ i, x: i * 210 + 150 * rnd(i * 3.3), y: L.GY + 40 + 46 * deep, r: 5 + 6 * rnd(i * 5.7), deep, c: ((i % 3) + 3) % 3 });
  }
  return out;
}
export const groundPiece = (L, x0) => pc(`ground${x0}:${L.id}`, [x0 - 1, L.GY - 30, x0 + STRIP + 1, L.H + 60], (P) => {
  const [a, b] = [x0 - 1, x0 + STRIP + 1];
  const line = [];
  for (let x = a; x <= b; x += 6) line.push([x, groundY(L, x)]);
  line.push([b, groundY(L, b)]);
  const clip = poly([[a, L.GY - 30], [b, L.GY - 30], [b, L.H + 60], [a, L.H + 60]]);
  const body = poly([...line, [b + 8, groundY(L, b)], [b + 8, L.H + 66], [a - 8, L.H + 66], [a - 8, groundY(L, a)]]);
  P.add(body, lin(0, L.GY - 22, 0, L.H, [[0, DUST[1]], [0.3, DUST[2]], [0.62, DUST[3]], [1, DUST[4]]]), true, { lw: 2, clip, lineClip: clip });
  // how it's settled: long low layers, darker as they go down
  for (let k = 0; k < 4; k++) {
    const y = L.GY + 26 + k * 20;
    const wave = (x) => y + 7 * Math.sin(x * 0.011 + k * 2) + 4 * Math.sin(x * 0.027 + k);
    const pts = [];
    for (let x = a; x <= b + 10; x += 12) pts.push([x, wave(x)]);
    P.detail(poly([...pts, [b + 10, L.H + 66], [a, L.H + 66]]), `rgba(96,84,166,${0.1 + 0.03 * k})`, { clip: body });
  }
  for (const { i, x, y, r, deep, c: hue } of buried(L, a, b)) {
    const c = [STARRY, ['#fff0ec', '#ffc4c0', '#dd90aa'], ['#eef8ff', '#b8d6fc', '#8a9fe0']][hue].map((h) => mixHex(h, '#8f82c8', 0.22 + 0.36 * deep));
    P.detail(ell(x, y, r * 4.4, r * 3.4), rad(x, y, r * 4.4, [[0, rgba(c[1], 0.42 - 0.2 * deep)], [1, rgba(c[1], 0)]]), { clip });
    P.detail(soft(starPts(r, rnd(i) * 3).map(([u, v]) => [x + u, y + v]), 5), lin(x - r, y - r, x + r, y + r, [[0, c[0]], [0.5, c[1]], [1, c[2]]]), { clip });
    // (the way it went in)
    P.detail(swell([[x - 3, y - r - 2], [x - 12, y - r - 14], [x - 19, y - r - 24]], 2.6, 6), 'rgba(236,226,255,0.3)', { clip });
  }
  // the fresh dust along the top, a deep soft drift of it
  const deep = (x) => 9 + 4 * Math.sin(x * 0.019 + 1) + 3 * Math.sin(x * 0.047);
  P.detail(poly([...line, ...[...line].reverse().map(([x, y]) => [x, y + deep(x)])]), lin(0, L.GY - 24, 0, L.GY + 14, [[0, '#ffffff'], [1, DUST[0]]]), { clip: body });
  // shallow dents all over it, none the same; a glint where something fine came down
  for (let i = Math.floor(a / 150) - 1; i <= b / 150 + 1; i++) {
    const x = i * 150 + 120 * rnd(i * 1.9);
    if (L.POOL && x > L.POOL.x0 - 30 && x < L.POOL.x1 + 30) continue;
    const y = groundY(L, x) + 6 + 9 * rnd(i * 4.3);
    const r = 5 + 17 * rnd(i * 2.7) ** 1.5;
    P.detail(ell(x, y, r, r * 0.26), lin(0, y - r * 0.26, 0, y + r * 0.26, [[0, 'rgba(140,124,200,0.6)'], [1, 'rgba(255,255,255,0.75)']]), { clip: body });
  }
});
// a low drift behind the floor, so it doesn't end at its own line: `i` picks its shape
export const driftPiece = (i) => pc(`drift${i}`, [-190, -54, 190, 52], (P) => {
  const h = 22 + 22 * rnd(i * 3.7);
  const p = 0.3 + 0.4 * rnd(i * 1.3);
  const pts = cr([[-186, 8], [-120, -h * 0.3], [-186 + 372 * p, -h], [90, -h * 0.4], [186, 8]], false, 8);
  P.detail(poly([...pts, [186, 50], [-186, 50]]), lin(0, -h, 0, 8, [[0, '#cfc5f0'], [0.6, '#b5aae0'], [1, '#a99cda']]));
  P.detail(poly([...pts.map(([x, y]) => [x, y]), ...[...pts].reverse().map(([x, y]) => [x + 4, y + 6])]), 'rgba(255,255,255,0.35)');
}, { lw: 0 });

// ---------- the pool of night sky ----------
export const poolPiece = (L) => {
  const { x0, x1, y } = L.POOL;
  const bed = Math.max(...L.TERRAIN.filter(([x]) => x >= x0 && x <= x1).map((q) => q[1]));
  return pc(`pool:${L.id}`, [x0 - 4, y - 4, x1 + 4, bed + 4], (P) => {
    const rim = [];
    for (let x = x0; x <= x1; x += 4) if (groundY(L, x) >= y) rim.push([x, groundY(L, x) + 1.5]);
    const [a, b] = [rim[0][0], rim.at(-1)[0]];
    const w = poly([[a, y], [b, y], ...[...rim].reverse()]);
    P.detail(w, lin(0, y, 0, bed, [[0, '#544ea6'], [0.5, '#39358a'], [1, '#262363']]));
    P.detail(swell([[a + 20, y + 7], [(a + b) / 2, y + 12], [b - 24, y + 6]], 9, 8), 'rgba(170,150,238,0.35)', { clip: w });
    P.detail(bar(a, y, b, y + 1.6, 0.5), 'rgba(226,222,255,0.85)');
  });
};
// its water over whoever wades in it, as far down as the floor they stand on
export const poolFrontPiece = (L) => {
  const { x0, x1, y } = L.POOL;
  const bed = Math.max(...L.TERRAIN.filter(([x]) => x >= x0 && x <= x1).map((q) => q[1]));
  return pc(`poolfront:${L.id}`, [x0 - 2, y, x1 + 2, bed], (P) => {
    const rim = [];
    for (let x = x0; x <= x1; x += 4) if (groundY(L, x) >= y) rim.push([x, Math.min(bed, groundY(L, x))]);
    const w = poly([[rim[0][0], y], [rim.at(-1)[0], y], ...[...rim].reverse()]);
    P.detail(w, lin(0, y, 0, bed, [[0, 'rgba(120,112,206,0.5)'], [1, 'rgba(66,60,150,0.62)']]));
  }, { lw: 0 });
};
export const boardOverPiece = (w) => pc(`overboard:${w}`, [-6, -4, w + 6, 30], (P) => {
  for (const x of [8, w * 0.46]) P.add(limb([[x, 4], [x, 28]], 5, 5), WOOD[2], true, { lw: 1.5 });
  P.add(bar(-4, 0, w + 2, 8, 2.4), lin(0, 0, 0, 8, [[0, WOOD[0]], [0.45, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.7 });
  for (const x of [w * 0.3, w * 0.64]) P.detail(bar(x, 1, x + 1.3, 7.6, 0.4), 'rgba(141,98,116,0.55)');
  P.detail(bar(-2, 0.8, w, 2.8, 0.8), 'rgba(255,250,236,0.7)');
});

// ---------- the dent ----------
// Where Twinkle came down: scorched a little, some sparkle left in it, four pegs and a ribbon round it.
export const PEGS = [-42, -15, 15, 42];
export const dentPiece = () => pc('dent', [-60, -16, 60, 18], (P) => {
  P.detail(ell(0, 5, 52, 9), lin(0, -4, 0, 14, [[0, 'rgba(122,104,186,0.75)'], [1, 'rgba(236,228,255,0.7)']]));
  P.detail(ell(0, 5.6, 34, 5.4), 'rgba(92,76,160,0.55)');
  P.detail(ell(0, 5.6, 24, 3.6), rad(0, 5.6, 24, [[0, 'rgba(255,238,176,0.75)'], [1, 'rgba(255,238,176,0)']]));
  for (const [x, y, r] of [[-17, 5, 3.4], [6, 7.4, 2.6], [22, 4.4, 3]]) starOn(P, x, y, r, x, undefined, false);
});
export const pegPiece = (i) => pc(`peg${i}`, [-5, -24, 5, 6], (P) => {
  P.add(limb([[0, 5], [0.4, -8], [0, -21]], 4.4, 3.6), lin(-2, 0, 2, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.4 });
  if (i % 2) P.detail(bar(-2.2, -20, 2.2, -16, 0.6), CORAL[1]);
});

// ---------- the spilt night ----------
export const puddlePiece = () => pc('puddle', [-60, -7, 60, 14], (P) => {
  const p = soft([[-54, 3], [-40, -2], [-20, -1], [-4, -4], [18, -2], [36, -3], [54, 1], [50, 7], [30, 8], [14, 11], [-8, 8], [-30, 10], [-46, 8]], 6);
  P.add(p, lin(0, -4, 0, 11, [[0, '#6a62ba'], [0.5, '#46408f'], [1, '#33307a']]), true, { lw: 1.4 });
  P.detail(swell([[-38, 2], [-10, 0], [16, 2]], 2.2), 'rgba(206,202,255,0.7)', { clip: p });
  for (const [x, y, r] of [[-50, -0.5, 3], [58, 3, 2.4]]) P.detail(ell(x, y + 6, r, r * 0.6), DARK[1]);
});

// ---------- the pedal ----------
// A great brass foot pedal, the rod off it running to the wheel. `pedalPiece` is the plate, drawn tipped as it's trodden.
// (0,0) its bed's middle on the dust; the tread hangs off the hinge on the right, PEDALTOP up, with a fat spring under it
export const PEDALTOP = 30;
export const pedalBedPiece = () => pc('pedalbed', [-44, -36, 48, 8], (P) => {
  P.add(soft([[-38, 6], [-35, -2], [-14, -5], [18, -5], [36, -3], [42, 6]], 5), lin(0, -6, 0, 6, [[0, BRASS[2]], [1, BRASS[3]]]), true, { lw: 1.8 });
  P.add(soft([[23, 0], [25, -14], [26, -29], [34, -29], [35, -14], [39, 0]], 5), lin(23, 0, 39, 0, [[0, BRASS[0]], [0.5, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.7 });
});
export const SPRING = 20;
export const coilPiece = () => pc('pedalcoil', [-13, -SPRING - 3, 13, 3], (P) => {
  for (const [lw, c] of [[5.4, '#7a6cae'], [3.2, '#cfc6ee'], [1.1, '#ffffff']]) for (let k = 0; k < 4; k++) P.stroke(cr([[-9, -k * 5], [0, -k * 5 + 1.4], [9, -k * 5 - 1.8], [0, -k * 5 - 4], [-9, -k * 5 - 5]], false, 5), c, lw);
});
export const pedalPiece = () => pc('pedal', [-68, -9, 8, 10], (P) => {
  P.add(poly(cr([[3, -5], [-18, -5], [-46, -5], [-60, -5], [-64, 0], [-60, 5], [-20, 5], [3, 5]], true, 4)), lin(0, -6, 0, 6, [[0, BRASS[0]], [0.5, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.8 });
  // worn bright where everybody's trodden it
  P.detail(ell(-32, -3.4, 20, 1.8), 'rgba(255,255,244,0.85)');
  for (const x of [-54, -46, -18, -10]) P.detail(bar(x, -3.4, x + 2, 3.4, 0.8), 'rgba(140,84,74,0.4)');
  knob(P, 0, 0, 5.4);
});

// ---------- the boards ----------
// Panes of night with a sentence in starlight, each hung from an arm off a post.
export const SAYS = {
  repairs: [['MOON CLOSED', 8.4], ['FOR REPAIRS', 7.2]],
  pedal: [['TURNS MOON', 8.4], ['ONCE A MONTH', 6.6]],
  landing: [['STARS', 8.6], ['LAND HERE', 7.6]],
  half: [['OLD MOONS', 8.4], ['NOT FOR EATING', 6.4]],
  drop: [['STARS ONLY', 8.4], ['MIND THE NET', 6.6]],
};
export const signPostPiece = () => pc('signpost', [-10, -84, 10, 8], (P) => {
  P.add(limb([[0, 6], [0.6, -40], [0, -78]], 6.4, 4.6), lin(-3, 0, 3, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.7 });
  P.add(soft([[-7, 6], [-5, -2], [0, -5], [5, -2], [7, 6]], 5), WOOD[2], true, { lw: 1.4 });
});
export const signArmPiece = () => pc('signarm', [-38, -88, 38, -64], (P) => {
  brassRod(P, cr([[-32, -70], [-30, -76], [0, -79], [30, -76], [32, -70]], false, 6), 4);
  starOn(P, 0, -81, 5, 0, undefined);
});
export const signPanePiece = (say) => pc(`sign:${say}`, [-38, -2, 38, 40], (P) => {
  for (const x of [-30, 30]) P.stroke([[x, 0], [x, 6]], BRASS[3], 1.4);
  pane(P, -36, 5, 36, 37);
  const [[a, s], [b, t]] = SAYS[say];
  starWord(P, a, 0, 18.4, s, { max: 62 });
  starWord(P, b, 0, 31.4, t, { max: 62 });
});
