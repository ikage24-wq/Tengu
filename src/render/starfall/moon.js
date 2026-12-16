// The moon, in for repairs: a real ball, its seas and craters rolling round it (turn.js), held in its brass stand. The ball
// itself is drawn live (one round of light, and the dark laid over it); its seas and craters are painted once each and laid
// on it squashed by how far round they've gone. The stand (its band round the moon, the ring you run, the foot and its
// wheel), the lamp house Twinkle stands in and the old moons are pieces.
import { pc, poly, ell, lin, rad, rgba, cr, ribbon, rnd, soft, bar, limb, swell, pitted, brassRod, knob, pane, at, lerp, TAU, MOON, DARK, BRASS, TEAL, TINTS, STARRY } from './paint.js';
import { BAND, lineY } from './layout.js';
import { starWord } from './letters.js';

// ---------- the ball ----------
// [how far round, how far up (radians), how big, which]
const SEAS = [[-0.75, 0.5, 170, 0], [0.5, 0.72, 130, 1], [-0.2, -0.45, 150, 2], [1.9, 0.2, 190, 1], [2.9, -0.4, 160, 0], [-2.2, 0.35, 150, 2], [-1.6, -0.3, 120, 1]];
const PITS = [
  [-1.02, 0.1, 62, 0], [-0.44, 0.28, 34, 1], [-0.62, -0.28, 46, 2], [-0.12, 0.62, 40, 0], [0.22, 0.22, 26, 2], [-0.3, -0.82, 44, 1],
  [-0.86, 0.86, 36, 2], [0.44, -0.56, 54, 0], [0.78, 0.3, 48, 1], [0.1, -0.2, 22, 1], [-0.26, 0.08, 20, 0], [0.98, -0.16, 38, 2],
  [1.5, 0.4, 58, 0], [1.9, -0.3, 44, 1], [2.3, 0.6, 50, 2], [2.8, 0.1, 62, 0], [3.2, -0.5, 40, 1], [-2.7, 0.5, 46, 2], [-2.3, -0.1, 56, 0], [-1.8, 0.3, 36, 1], [-1.5, -0.6, 48, 2],
];
export const seaPiece = (i) => pc(`sea${i}`, [-150, -124, 150, 124], (P) => {
  const n = 9;
  const pts = Array.from({ length: n }, (_, k) => {
    const a = (k / n) * TAU;
    const r = 1 - 0.3 * rnd(i * 17 + k * 3.1);
    return [Math.cos(a) * 112 * r, Math.sin(a) * 88 * r];
  });
  const m = poly(cr(pts, true, 7));
  P.detail(m, 'rgba(206,168,184,0.26)', { blur: 13 });
  P.detail(m, rad(-30, -34, 120, [[0, 'rgba(190,152,180,0.04)'], [1, 'rgba(190,152,184,0.26)']]), { blur: 18 });
}, { lw: 0 });
export const pitPiece = (i) => pc(`pit${i}`, [-62, -60, 62, 60], (P) => {
  const ring = (r, wob, s) => poly(cr(Array.from({ length: 11 }, (_, k) => {
    const a = (k / 11) * TAU;
    const q = r * (1 + wob * 0.6 * (rnd(i * 31 + s + k * 2.3) - 0.5));
    return [Math.cos(a) * q, Math.sin(a) * q];
  }), true, 6));
  // what it threw up, its lit far wall, its floor
  P.detail(ring(54, 0.16, 5), rad(0, 0, 58, [[0.6, 'rgba(255,252,232,0.5)'], [1, 'rgba(255,252,232,0)']]));
  P.detail(ring(44, 0.1, 1), lin(-34, -34, 34, 34, [[0, '#fffdf0'], [0.5, '#f8e2bd'], [1, '#d7b2ae']]));
  const bowl = ring(36, 0.1, 2);
  P.detail(bowl, lin(-28, -28, 28, 28, [[0, '#b792ac'], [0.42, '#d6b2b0'], [0.8, '#f3dcbc'], [1, '#fff4d8']]));
  P.detail(poly(cr([[-34, 4], [-26, -22], [0, -35], [25, -24], [12, -20], [-8, -18], [-22, -4], [-27, 12]], true, 6)), 'rgba(146,112,154,0.34)', { clip: bowl, blur: 1.4 });
  // (never one thing in the middle of it: that's an eye)
  const small = [[[-12, 17, 7], [25, -31, 5]], [[38, 18, 10]], [[40, -22, 8], [33, 35, 6], [-38, -27, 5]]][i];
  for (const [x, y, r] of small) pitted(P, undefined, [[x, y, r, 0.9]], [MOON[0], 0, '#d6b2b0', '#a9839f']);
}, { lw: 0 });

const spin = (list, R, roll, draw) => {
  for (const [lon, lat, r, k] of list) {
    const a = lon + roll * TAU;
    const c = Math.cos(a);
    if (c < 0.06) continue;
    draw(R * Math.cos(lat) * Math.sin(a), -R * Math.sin(lat), r, Math.max(0.08, c), Math.max(0.3, Math.cos(lat)), k);
  }
};
// the edge of the dark at a height (-1 top .. 1 bottom), as a share of the rim. Wet paint has a wobbly edge.
export const edgeAt = (lit, v, wet) => lit * Math.sqrt(Math.max(0, 1 - v * v)) + wet * (0.026 * Math.sin(v * 13 + 1) + 0.012 * Math.sin(v * 29 + 2) + 0.014 * Math.sin(v * 6.3 + 2));
export function darkPath(O, lit, wet) {
  const p = new Path2D();
  const N = 180;
  for (let i = 0; i <= N; i++) {
    const v = -1 + (2 * i) / N;
    const x = O.x + O.r * edgeAt(lit, v, wet);
    const y = O.y + O.r * v;
    if (i) p.lineTo(x, y);
    else p.moveTo(x, y);
  }
  p.arc(O.x, O.y, O.r + 1, TAU / 4, -TAU / 4, true);
  p.closePath();
  return p;
}
export function drawBall(ctx, O, T, glow) {
  const { x, y, r } = O;
  const disc = new Path2D();
  disc.arc(x, y, r, 0, TAU);
  const g = ctx.createRadialGradient(x - r * 0.36, y - r * 0.4, r * 0.1, x - r * 0.1, y - r * 0.12, r * 1.18);
  g.addColorStop(0, MOON[0]);
  g.addColorStop(0.42, MOON[1]);
  g.addColorStop(0.74, MOON[2]);
  g.addColorStop(1, MOON[3]);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fill(disc);
  ctx.clip(disc);
  spin(SEAS, r, T.roll, (u, v, q, sx, sy, k) => at(ctx, seaPiece(k), x + u, y + v, 0, (q / 94) * sx, (q / 94) * sy));
  spin(PITS, r, T.roll, (u, v, q, sx, sy, k) => at(ctx, pitPiece(k), x + u, y + v, 0, (q / 44) * sx, (q / 44) * sy));
  // the night painted on it, thin enough to see the moon through
  if (T.lit < 0.995) {
    const d = darkPath(O, T.lit, T.on ? 0.25 : 1);
    const dg = ctx.createLinearGradient(x - r, y - r * 0.4, x + r, y + r * 0.6);
    dg.addColorStop(0, rgba(DARK[0], 0.93));
    dg.addColorStop(0.55, rgba(DARK[1], 0.93));
    dg.addColorStop(1, rgba(DARK[3], 0.95));
    ctx.strokeStyle = rgba('#8f82cc', 0.5);
    ctx.lineWidth = 7;
    ctx.stroke(d);
    ctx.fillStyle = dg;
    ctx.fill(d);
  }
  if (glow > 0) {
    const l = ctx.createRadialGradient(x, y, 0, x, y, r);
    l.addColorStop(0, `rgba(255,255,236,${0.55 * glow})`);
    l.addColorStop(0.8, `rgba(255,246,206,${0.3 * glow})`);
    l.addColorStop(1, `rgba(255,236,190,${0.12 * glow})`);
    ctx.fillStyle = l;
    ctx.fill(disc);
  }
  // the shade round its lower right
  const s = ctx.createRadialGradient(x - r * 0.16, y - r * 0.2, r * 0.78, x - r * 0.06, y - r * 0.08, r * 1.12);
  s.addColorStop(0, 'rgba(96,70,140,0)');
  s.addColorStop(1, 'rgba(96,70,140,0.42)');
  ctx.fillStyle = s;
  ctx.fill(disc);
  ctx.restore();
}
// the strokes the painter's brush has left in the dark, broad and crooked
export const strokesPiece = (i) => pc(`strokes${i}`, [-6, -14, 190, 30], (P) => {
  for (let k = 0; k < 5; k++) {
    const y = k * 6 - 8;
    const x1 = 110 + 70 * rnd(i * 9 + k);
    P.detail(swell([[4 + 12 * rnd(i + k), y], [x1 * 0.5, y + 4 * (rnd(i * 3 + k) - 0.5)], [x1, y + 5]], 2.6, 6), rgba(k % 2 ? '#8d86d8' : '#2b2767', 0.2));
  }
}, { lw: 0 });
// where its wet edge bulges out furthest over the light: that's where it runs
export const bulges = (lit) => {
  const out = [];
  for (let v = -0.8; v < 0.8; v += 0.01) if (edgeAt(lit, v, 1) < edgeAt(lit, v - 0.01, 1) && edgeAt(lit, v, 1) <= edgeAt(lit, v + 0.01, 1)) out.push(v);
  return out;
};
// what's run down from it, over the bright side: thick where it leaves, a fat drop at the end
export const runPiece = (i) => pc(`run${i}`, [-12, -22, 26, 76], (P) => {
  const l = 34 + 30 * rnd(i * 5.3);
  P.detail(poly(cr([[24, -20], [8, -16], [0, -4], [-1.6, 12], [-1.4, l * 0.6], [-3.4, l - 5], [0, l], [3.6, l - 5], [2.2, l * 0.6], [3.4, 16], [10, 6], [24, 4]], false, 6)), lin(-4, 0, 22, 0, [[0, '#5f57ad'], [0.36, '#554ea4'], [1, 'rgba(81,74,159,0)']]));
  P.detail(ell(-0.8, l - 6, 1, 2.4), 'rgba(224,222,255,0.85)');
}, { lw: 0 });
// the line the painter was told to stop at, in chalk
export const chalkPiece = () => pc('chalk', [-150, -34, 12, 40], (P) => {
  starWord(P, 'PAINT TO HERE', -74, -8, 12, { c: '#8e78c0', flat: true, w: 0.16 });
  P.detail(poly(ribbon([[-120, 8], [-70, 11], [-14, 7]], () => 2, { n: 8 })), '#9a86c8');
  P.detail(poly(ribbon([[-24, 0], [-13, 7], [-22, 16]], () => 2.2, { n: 5 })), '#9a86c8');
}, { lw: 0 });

// ---------- its stand ----------
export function drawBand(ctx, O, a0, a1) {
  const r = O.r + BAND.out - BAND.thick / 2;
  const arc = (w, c, q = r) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(O.x, O.y, q, a0, a1);
    ctx.stroke();
  };
  const slant = (a, b, c) => {
    const g = ctx.createLinearGradient(O.x - r, O.y - r, O.x + r, O.y + r);
    g.addColorStop(0, a);
    g.addColorStop(0.55, b);
    g.addColorStop(1, c);
    return g;
  };
  arc(BAND.thick + 2.4, '#8d5c56');
  arc(BAND.thick, slant(BRASS[1], '#e8b26c', BRASS[3]));
  arc(4.6, slant('#fff4cc', '#f3c988', '#c08a64'), r + BAND.thick / 2 - 3.6);
  arc(1.4, 'rgba(128,78,74,0.55)', r - BAND.thick / 2 + 5);
}
// a notch of the band's scale every two degrees, longer every fifth
export function drawScale(ctx, O, a0, a1) {
  const r = O.r + BAND.out;
  ctx.strokeStyle = 'rgba(122,74,74,0.75)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  const step = TAU / 180;
  for (let i = Math.ceil(a0 / step); i * step <= a1; i++) {
    const [c, s] = [Math.cos(i * step), Math.sin(i * step)];
    const l = i % 5 ? 9 : 13;
    ctx.moveTo(O.x + c * (r - 5), O.y + s * (r - 5));
    ctx.lineTo(O.x + c * (r - l), O.y + s * (r - l));
  }
  ctx.stroke();
}
// a moon let into the brass, `ph` of the way through its month
function phaseOn(P, x, y, r, ph) {
  P.detail(ell(x, y, r + 1.6, r + 1.6), '#a06a5a');
  P.detail(ell(x, y, r, r), '#4c4690');
  if (ph < 0.02) return;
  const side = ph < 0.5 ? 1 : -1;
  const lit = Math.cos(ph * TAU);
  const pts = [];
  for (let q = 0; q <= 12; q++) pts.push([x + Math.sin((q / 12) * Math.PI) * r * side, y - Math.cos((q / 12) * Math.PI) * r]);
  for (let q = 12; q >= 0; q--) pts.push([x + Math.sin((q / 12) * Math.PI) * r * lit * side, y - Math.cos((q / 12) * Math.PI) * r]);
  P.detail(poly(pts), '#fff3c8');
}
// the ring you run: brass, with a plank walk laid on it; the phases let into its edge, in order, as you go along
export const RINGSTEP = 374;
export const ringPiece = (L, i) => pc(`ring${i}:${L.id}`, [-30, -6, RINGSTEP + 30, 60], (P) => {
  const { x0, x1 } = L.RING;
  const b = Math.min(RINGSTEP, x1 - x0 - i * RINGSTEP);
  const first = i === 0;
  const last = x0 + (i + 1) * RINGSTEP >= x1;
  const [l, r] = [first ? -2 : -12, last ? b + 2 : b + 12];
  const clip = poly([[first ? -30 : 0, -8], [last ? b + 30 : b, -8], [last ? b + 30 : b, 62], [first ? -30 : 0, 62]]);
  // where it's held: a curled bracket under each end
  for (const [on, s, x] of [[first, 1, 0], [last, -1, b]]) if (on) brassRod(P, cr([[x + s * 16, 22], [x + s * 30, 42], [x + s * 66, 49], [x + s * 120, 30]], false, 5), 6);
  P.add(bar(l, 7, r, 25, 3), lin(0, 7, 0, 25, [[0, BRASS[0]], [0.3, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.6, clip, lineClip: clip });
  P.detail(bar(l, 20, r, 22, 0.4), 'rgba(140,84,74,0.35)', { clip });
  P.add(bar(l - (first ? 3 : 0), 0, r + (last ? 3 : 0), 8, 2.4), lin(0, 0, 0, 8, [[0, '#f6dcc0'], [0.5, '#d9ae98'], [1, '#a97c84']]), true, { lw: 1.5, clip, lineClip: clip });
  for (let k = 0; k < 9; k++) {
    const x = k * 42 + 22 + 8 * rnd(i * 9 + k);
    P.detail(bar(x, 1, x + 1.1, 7.4, 0.3), 'rgba(120,78,92,0.5)', { clip });
  }
  for (let k = 0; k < 2; k++) if (94 + k * 187 < b - 10) phaseOn(P, 94 + k * 187, 14.4, 5.4, (i * 2 + k) / 8);
  for (const [on, s, x] of [[first, 1, 0], [last, -1, b]]) if (on) {
    knob(P, x + s * 18, 27, 5);
    knob(P, x + s, 16, 7);
  }
});
// its rail, low, behind whoever's on it: one post and the rail on to the next
export const RAIL = 94;
export const railPiece = () => pc('rail', [-4, -36, RAIL + 4, 0], (P) => {
  P.add(poly(ribbon([[0, -31], [RAIL / 2, -27.6], [RAIL, -31]], () => 2.6, { n: 10 })), lin(0, -33, 0, -26, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.2 });
});
export const railPostPiece = () => pc('railpost', [-6, -38, 6, 5], (P) => {
  P.add(soft([[-2.6, 3], [-1.8, -8], [-3.2, -15], [-1.6, -22], [-1.8, -30], [1.8, -30], [1.6, -22], [3.2, -15], [1.8, -8], [2.6, 3]], 4), lin(-3, 0, 3, 0, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.3 });
  knob(P, 0, -32, 3);
});

// the column and the claw foot
export const footPiece = (h) => pc(`foot:${h}`, [-128, -h - 22, 128, 14], (P) => {
  const side = (s) => cr([[s * 30, -h], [s * 46, -h + 26], [s * 24, -h + 52], [s * 20, -h + 96], [s * 34, -h + 128], [s * 22, -h + 160], [s * 18, -128], [s * 40, -104], [s * 46, -84], [s * 30, -62]], false, 6);
  // three legs, the side ones curling out to their feet
  for (const s of [-1, 1]) {
    const leg = limb([[s * 18, -74], [s * 50, -72], [s * 78, -44], [s * 88, -14], [s * 104, 4]], 30, 15);
    P.add(leg, lin(s < 0 ? -110 : 0, -60, s < 0 ? 0 : 110, 10, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[2]]]), true, { lw: 2 });
    P.detail(swell([[s * 28, -78], [s * 54, -76], [s * 80, -44], [s * 90, -16]], 5), 'rgba(255,248,214,0.6)', { clip: leg });
  }
  const body = poly([...side(-1), ...side(1).reverse()]);
  P.add(body, lin(-44, 0, 44, 0, [[0, BRASS[0]], [0.34, BRASS[1]], [0.78, BRASS[2]], [1, BRASS[3]]]), true, { lw: 2.2 });
  for (const [y, w] of [[-h + 26, 45], [-h + 128, 33], [-104, 39]]) {
    P.detail(ell(0, y + 3, w, 5), 'rgba(140,84,74,0.4)', { clip: body });
    P.detail(ell(0, y - 1, w, 4), 'rgba(255,244,206,0.65)', { clip: body });
  }
  P.detail(swell([[-13, -h + 60], [-12, -h + 96], [-18, -h + 128], [-12, -160], [-10, -128]], 5, 8), 'rgba(255,255,240,0.7)', { clip: body });
  const front = soft([[-20, -70], [20, -70], [26, -30], [20, 4], [24, 12], [-24, 12], [-20, 4], [-26, -30]], 5);
  P.add(front, lin(-24, 0, 24, 0, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[2]]]), true, { lw: 2 });
  P.detail(swell([[-12, -60], [-16, -30], [-11, 0]], 4), 'rgba(255,255,236,0.6)', { clip: front });
  // the cup the moon sits in
  // (up round the band, so it's held)
  P.add(poly([...cr([[-74, -h - 14], [-36, -h - 8], [0, -h - 6], [36, -h - 8], [74, -h - 14]], false, 6), ...cr([[78, -h - 8], [60, -h + 16], [28, -h + 34], [0, -h + 38], [-28, -h + 34], [-60, -h + 16], [-78, -h - 8]], false, 6)]), lin(-70, 0, 70, 0, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[3]]]), true, { lw: 2 });
});
export const WHEEL = 66;
export const wheelPiece = () => pc('wheel', [-WHEEL - 10, -WHEEL - 10, WHEEL + 10, WHEEL + 10], (P) => {
  const n = 22;
  const pts = [];
  for (let i = 0; i < n; i++) for (const [u, r] of [[0.04, WHEEL - 7], [0.24, WHEEL], [0.5, WHEEL], [0.7, WHEEL - 7]]) pts.push([Math.cos(((i + u) / n) * TAU) * r, Math.sin(((i + u) / n) * TAU) * r]);
  const w = new Path2D();
  w.addPath(poly(pts));
  for (let i = 0; i < 5; i++) {
    const a0 = (i / 5) * TAU + 0.17;
    const a1 = ((i + 1) / 5) * TAU - 0.17;
    const m = (a0 + a1) / 2;
    w.addPath(poly(cr([[a0, 46], [m, 48], [a1, 46], [a1 - 0.12, 24], [m, 18], [a0 + 0.12, 24]].map(([a, r]) => [Math.cos(a) * r, Math.sin(a) * r]), true, 5)));
  }
  P.add(w, lin(-WHEEL, -WHEEL, WHEEL, WHEEL, [[0, TEAL[0]], [0.4, TEAL[1]], [1, TEAL[2]]]), true, { rule: 'evenodd', lw: 1.7 });
  P.stroke(Array.from({ length: 41 }, (_, i) => [Math.cos((i / 40) * TAU) * 53, Math.sin((i / 40) * TAU) * 53]), 'rgba(48,104,132,0.5)', 1.4);
  knob(P, 0, 0, 12);
});

// ---------- the lamp house ----------
// A brass drum bolted to the ring, the moon's light in it: the bulb's gone, its door's open and Twinkle's standing in.
export const HOUSE = { w: 66, h: 92 };
export const housePiece = () => pc('house', [-50, -112, 62, 8], (P) => {
  for (const x of [-40, 40]) P.add(soft([[x - 6, 6], [x - 4, -24], [x + 4, -24], [x + 6, 6]], 4), lin(x - 5, 0, x + 5, 0, [[0, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1.5 });
  const drum = poly(cr([[-42, 6], [-43, -50], [-38, -78], [-20, -94], [0, -98], [20, -94], [38, -78], [43, -50], [42, 6]], false, 6));
  P.add(drum, lin(-43, 0, 43, 0, [[0, BRASS[0]], [0.35, BRASS[1]], [0.8, BRASS[2]], [1, BRASS[3]]]), true, { lw: 2 });
  P.detail(swell([[-36, -6], [-37, -48], [-32, -74], [-18, -88]], 5), 'rgba(255,255,240,0.75)', { clip: drum });
  P.add(poly(cr([[-29, 6], [-29, -48], [-24, -70], [0, -82], [24, -70], [29, -48], [29, 6]], false, 6)), rad(0, -34, 62, [[0, '#fffdf0'], [0.45, '#ffeeb4'], [1, '#f3bc7a']]), true, { lw: 1.7 });
  // the socket, hanging empty over her head
  P.add(bar(-7, -82, 7, -72, 2), lin(-7, 0, 7, 0, [[0, '#f4f0ff'], [1, '#a59cc8']]), true, { lw: 1.2 });
  for (const y of [-79, -76]) P.detail(bar(-7, y, 7, y + 1, 0.3), 'rgba(110,100,160,0.6)');
  knob(P, 0, -101, 5);
  for (const [x, y] of [[-36, -22], [36, -22], [-36, -52], [36, -52]]) P.detail(ell(x, y, 1.8, 1.8), '#a96f56');
});
// its door, hung from its left edge, swung out of the way
export const leafPiece = () => pc('leaf', [-4, -82, 30, 8], (P) => {
  P.add(poly(cr([[0, 4], [0, -76], [10, -72], [21, -58], [25, -42], [25, 4]], false, 5)), lin(0, 0, 26, 0, [[0, BRASS[2]], [0.5, BRASS[1]], [1, BRASS[0]]]), true, { lw: 1.6 });
  P.detail(poly(cr([[5, -2], [5, -64], [14, -58], [20, -42], [20, -2]], false, 5)), 'rgba(150,92,78,0.28)');
  knob(P, 19, -28, 2.6);
});
export const bulbSignPiece = () => pc('bulbsign', [-50, -2, 50, 44], (P) => {
  for (const s of [-1, 1]) brassRod(P, [[s * 12, 32], [s * 8, 42]], 3);
  pane(P, -46, 0, 46, 34);
  starWord(P, 'TEMPORARY', 0, 14.4, 8, { max: 82 });
  starWord(P, 'BULB', 0, 28.6, 9, { max: 60 });
});

// ---------- last month's moons ----------
export function oldShape(f) {
  const w = f.x1 - f.x0;
  const m = w / 2;
  const top = f.pts ? f.pts.map(([x, y]) => [x - f.x0, y - f.y]) : [[0, 0], [w, 0]];
  const ends = top[0][1];
  const under = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI;
    // (its tips stand out a little past where you walk, so the rim is round and not cut off)
    under.push([m + Math.cos(a) * (m + 3), ends + 3 + Math.sin(a) * f.deep]);
  }
  return { w, m, ends, path: poly([...top, ...under]), bottom: ends + f.deep + 6 };
}
export const oldPiece = (L, f, i) => {
  const { w, m, ends, path, bottom } = oldShape(f);
  return pc(`old${i}:${L.id}`, [-8, -5, w + 8, bottom + 4], (P) => {
    const t = TINTS[i % TINTS.length];
    const topAt = (u) => (f.pts ? lineY(f.pts, f.x0 + u * w) - f.y : 0);
    P.add(path, rad(m * 0.7, -4, Math.max(m, bottom) * 1.5, [[0, t[0]], [0.34, t[1]], [0.72, t[2]], [1, t[3]]]), true, { lw: 1.9 });
    const pits = [];
    const n = f.art === 'sliver' ? 2 : Math.round(w / (f.art === 'half' ? 46 : 62));
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5 + 0.5 * (rnd(i * 7 + k) - 0.5)) / n;
      const r = f.art === 'sliver' ? 3.4 + 2.6 * rnd(k * 3 + i) : 4 + 21 * rnd(i * 11 + k * 3.3) ** 2.2;
      const room = ends - topAt(u) + Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) * f.deep - r * 1.6 - 18;
      pits.push([u * w, topAt(u) + 13 + r * 0.6 + Math.max(0, room) * rnd(i * 5 + k * 1.7), r]);
    }
    pitted(P, path, pits, t);
    // the lit edge you walk on, and the light back up off the dust along its belly
    // (one band all the way along, the flat and the curves: the same line again, a little lower)
    const top = Array.from({ length: 61 }, (_, k) => [2 + ((w - 4) * k) / 60, topAt((2 + ((w - 4) * k) / 60) / w)]);
    P.detail(poly([...top.map(([x, y]) => [x, y + 0.6]), ...top.reverse().map(([x, y]) => [x, y + 5.8])]), 'rgba(255,255,255,0.62)', { clip: path });
    P.detail(swell(Array.from({ length: 11 }, (_, k) => {
      const a = (0.12 + 0.05 * k) * Math.PI;
      return [m + Math.cos(a) * (m - 4), ends + Math.sin(a) * (f.deep - 2)];
    }), 4, 4), 'rgba(196,186,255,0.5)', { clip: path });
  });
};
// hung like a picture: two threads up to a pin. Gives back where the pin is.
export function threads(ctx, x0, x1, y, t = 0) {
  const m = (x0 + x1) / 2;
  const h = 58 + (x1 - x0) * 0.1;
  ctx.strokeStyle = 'rgba(206,204,255,0.62)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x0 + 5, y);
  ctx.quadraticCurveTo(lerp(x0, m, 0.5), y - h * 0.5 + 3 * t, m, y - h);
  ctx.quadraticCurveTo(lerp(x1, m, 0.5), y - h * 0.5 + 3 * t, x1 - 5, y);
  ctx.stroke();
  return [m, y - h];
}
export const pinPiece = () => pc('pin', [-7, -7, 7, 7], (P) => {
  P.detail(ell(0, 0, 6.4, 6.4), rad(0, 0, 6.4, [[0, 'rgba(255,248,206,0.9)'], [1, 'rgba(255,248,206,0)']]));
  P.detail(ell(0, 0, 2.5, 2.5), STARRY[0]);
}, { lw: 0 });
// a link of the chains you climb: a ring, then one seen edge on
export const LINK = 30;
export const linkPiece = () => pc('link', [-7, -2, 7, LINK + 3], (P) => {
  P.add(bar(-1.7, 15.6, 1.7, LINK + 1.4, 1.6), lin(-2, 0, 2, 0, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.2 });
  const ring = new Path2D();
  ring.addPath(soft([[-5, 4], [0, 0], [5, 4], [5.4, 10], [5, 15], [0, 19], [-5, 15], [-5.4, 10]], 6));
  ring.addPath(soft([[-2.2, 6], [0, 4], [2.2, 6], [2.4, 10], [2.2, 13.4], [0, 15.4], [-2.2, 13.4], [-2.4, 10]], 6));
  P.add(ring, lin(-5, 0, 5, 18, [[0, BRASS[0]], [0.5, BRASS[1]], [1, BRASS[2]]]), true, { rule: 'evenodd', lw: 1.3 });
});
