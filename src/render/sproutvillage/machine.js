// The one rope (2026-12-16). With no wind, everybody takes turns heaving the windmill round by hand, and everything in
// the village is hitched to that rope: what's painted yellow turns with it, a notch a heave, all over the hill at once.
// When the wind is back it all runs by itself.
//   turnOf(map, time)  how far it has been pulled (`a`, in notches), how hard it's pulling now (`beat`, 0..1), `wind`
//   drawFlourLine      the line from the mill's balcony down to the bakery: full sacks down, empty ones back; you can
//                      hold on to it and ride (data/maps/sprout.js ziplines)
//   drawEastRope       the same rope running on along the square, over the festival's bunting, half of it never hung
//   drawHoist          the rope up the side of the bakery to its flour deck
//   drawGear           the yellow wheels
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece, clamp, OWN } from '../bossart/kit.js';
import { at } from '../canopydoor/paint.js';
import { soft } from '../sunnydock/paint.js';
import { WOOD } from './ground.js';
import { HEAVE, RUN, LINE, LINE_POSTS, EAST_POSTS, DECK, HOIST, PLACES, groundY } from './layout.js';

export const YEL = ['#fff8d0', '#ffe080', '#f4b860', '#c48454', '#b47c64'];
export const CORD = ['#fff6dc', '#f4d8a8', '#cca078', '#b08878'];
const ease = (u) => u * u * (3 - 2 * u);

export function turnOf(map, time) {
  const st = (map.svTurn ??= { t: time, a: 0, beat: 0 });
  if (st.t === time) return st;
  const dt = clamp(time - st.t, 0, 0.1);
  const was = st.a;
  const wind = Boolean(map.sproutWind);
  const hv = map.svHeave;
  if (wind) st.a += dt * (2.6 + 0.7 * Math.sin(time * 0.4));
  else if (hv) st.a = hv.angle / 0.24;
  else {
    const c = ((time % HEAVE.period) + HEAVE.period) % HEAVE.period;
    st.a = Math.floor(time / HEAVE.period) + ease(Math.min(1, c / HEAVE.pull));
  }
  const v = dt > 0 ? clamp((st.a - was) / dt, 0, 4) : 0;
  const want = wind ? 0.45 + 0.1 * Math.sin(time * 1.3) : clamp(v / 1.4, 0, 1);
  st.beat += (want - st.beat) * (1 - Math.exp(-dt * 9));
  st.t = time;
  st.wind = wind;
  return st;
}

// ---------- Yellow wheels ----------
export const gearPiece = (r, teeth = 0) => piece(`sv:gear:${r}:${teeth}`, [-r - 5, -r - 5, r + 5, r + 5], (P) => {
  const gold = lin(-r, -r, r, r, [[0, YEL[0]], [0.4, YEL[1]], [1, YEL[2]]]);
  if (teeth) {
    const pts = [];
    for (let k = 0; k < teeth; k++) for (const [q, d] of [[-0.3, 0], [-0.17, 4], [0.17, 4], [0.3, 0]]) {
      const a = ((k + q) / teeth) * TAU;
      pts.push([Math.cos(a) * (r + d), Math.sin(a) * (r + d)]);
    }
    P.add(poly(soft(pts, 1.4, 2)), gold, true, { lw: 1.6 });
  } else P.add(ell(0, 0, r, r), gold, true, { lw: 1.6 });
  const n = r > 15 ? 6 : 4;
  for (let k = 0; k < n; k++) {
    const a = ((k + 0.5) / n) * TAU;
    const w = (TAU / n) * 0.34;
    const [q0, q1] = [r * 0.34, r * 0.76];
    P.add(poly(soft([[Math.cos(a - w) * q1, Math.sin(a - w) * q1], [Math.cos(a) * q1 * 1.05, Math.sin(a) * q1 * 1.05], [Math.cos(a + w) * q1, Math.sin(a + w) * q1], [Math.cos(a) * q0, Math.sin(a) * q0]], r * 0.1, 3)), YEL[4], false);
    P.stroke([[Math.cos(a - w) * q1, Math.sin(a - w) * q1], [Math.cos(a) * q1 * 1.05, Math.sin(a) * q1 * 1.05], [Math.cos(a + w) * q1, Math.sin(a + w) * q1]], rgba(YEL[0], 0.8), Math.max(0.7, r * 0.06));
  }
  // (a raised rim, and the light soft along the top of it)
  P.detail(ell(0, 0, r * 0.84, r * 0.84), 'rgba(255,255,255,0)', { stroke: rgba(YEL[3], 0.36), slw: Math.max(0.7, r * 0.05) });
  P.detail(poly(ribbon(cr(Array.from({ length: 9 }, (_, k) => [Math.cos(3.3 + k * 0.2) * r * 0.9, Math.sin(3.3 + k * 0.2) * r * 0.9]), false, 2), (u) => r * 0.12 * Math.sin(Math.PI * u) + 0.2, { n: 2 })), 'rgba(255,255,255,0.8)');
  P.add(ell(0, 0, r * 0.24, r * 0.24), rad(0, 0, r * 0.26, [[0, '#ffffff'], [1, YEL[2]]], -1, -1), true, { lw: 1.2 });
}, { out: OWN, lw: 1.5 });
export const drawGear = (ctx, x, y, r, a, teeth = 0) => at(ctx, gearPiece(r, teeth), x, y, a);

export function cord(ctx, pts, w = 2.4) {
  for (const [c, k] of [[CORD[3], w + 1.5], [CORD[1], w]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = k;
    ctx.beginPath();
    ctx.moveTo(...pts[0]);
    for (const p of pts.slice(1)) ctx.lineTo(...p);
    ctx.stroke();
  }
}
// little marks running along a rope, so you see it move: `d` how far it has gone
function running(ctx, [x0, y0], [x1, y1], d, gap = 16) {
  const l = Math.hypot(x1 - x0, y1 - y0);
  const [dx, dy] = [(x1 - x0) / l, (y1 - y0) / l];
  ctx.strokeStyle = CORD[2];
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let s = ((d % gap) + gap) % gap; s < l; s += gap) {
    ctx.moveTo(x0 + dx * s - dy * 1.1 - dx, y0 + dy * s + dx * 1.1 - dy);
    ctx.lineTo(x0 + dx * s + dy * 1.1 + dx, y0 + dy * s - dx * 1.1 + dy);
  }
  ctx.stroke();
}

// ---------- The flour line ----------
const NOTCH = 22; // how far it runs on one heave
const GAP = 152; // between one sack and the next
const LEN = Math.hypot(LINE.x2 - LINE.x1, LINE.y2 - LINE.y1);
const LOOP = Math.ceil(LEN / GAP) * GAP;
const onLine = (d, off = 0) => {
  const u = d / LEN;
  return [LINE.x1 + (LINE.x2 - LINE.x1) * u, LINE.y1 + (LINE.y2 - LINE.y1) * u + off];
};
const lineY = (x) => LINE.y1 + ((LINE.y2 - LINE.y1) * (x - LINE.x1)) / (LINE.x2 - LINE.x1);
const UP = -15; // the empty side runs back over the full one
export const sackPiece = (v) => piece(`sv:sack:${v}`, [-16, -6, 16, 34], (P) => {
  if (v === 1) {
    // empty: folded over the hook, limp
    const b = poly(cr([[-4, 0], [4, 0], [6, 9], [5, 17], [0, 15], [-5, 18], [-6, 9]], true, 4));
    P.add(b, lin(-6, 0, 6, 0, [[0, '#fff8e4'], [1, '#dcb898']]), true, { lw: 1.4 });
    return;
  }
  const b = poly(cr([[-3, 4], [-9, 9], [-13, 20], [-10, 30], [0, 32], [10, 30], [13, 20], [9, 9], [3, 4]], true, 5));
  P.add(b, rad(-4, 14, 24, [[0, '#ffffff'], [0.5, '#fff0d4'], [1, '#dcac88']]), true, { lw: 1.6 });
  P.add(poly(cr([[-5, 5], [-7, -2], [-2, 0], [1, -3], [6, -1], [5, 5], [0, 6]], true, 4)), '#fff4dc', true, { lw: 1.4 });
  P.detail(poly(ribbon(cr([[-5.6, 4.6], [0, 5.8], [5.6, 4.6]], false, 4), () => 2.4, { n: 2 })), lin(-5, 0, 5, 0, [[0, '#ff9cac'], [1, '#e46c84']]));
  // an ear of wheat for a label
  P.stroke(cr([[0, 27], [0.6, 20], [0, 14]], false, 3), '#b4703c', 1.4);
  for (const [x, y, a] of [[-3, 17, 0.6], [3, 17, -0.6], [-3, 21, 0.6], [3, 21, -0.6], [0, 12.6, 1.57]]) P.detail(ell(x, y, 3, 1.4, a), '#ec9c34');
  P.detail(ell(-7, 17, 2.6, 6, 0.2), 'rgba(255,255,255,0.9)', { clip: b, blur: 1.2 });
  P.detail(ell(8, 25, 5, 7), 'rgba(208,140,120,0.3)', { clip: b, blur: 2 });
}, { out: OWN, lw: 1.6 });
export const postPiece = (h) => piece(`sv:post:${h}`, [-15, -h - 6, 15, 4], (P) => {
  const p = poly(ribbon([[0, 3], [0.8, -h * 0.5], [0, -h]], () => 6.4, { n: 5, caps: false }));
  P.add(p, lin(-3, 0, 4, 0, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.6 });
  for (let y = -14; y > -h + 12; y -= 26) P.stroke([[-1.6, y], [-1, y - 10]], rgba(WOOD[3], 0.6), 1, { clip: p });
  P.add(poly(soft([[-12, -h], [12, -h], [11, -h + 5], [-11, -h + 5]], 2)), WOOD[1], true, { lw: 1.4 });
  for (const s of [-1, 1]) P.add(poly([[s * 9, -h + 5], [s * 3, -h + 14], [s * 3, -h + 10], [s * 6, -h + 5]]), WOOD[2], true, { lw: 1 });
}, { out: OWN, lw: 1.6 });
export const handlePiece = () => piece('sv:handle', [-9, -8, 9, 12], (P) => {
  P.add(ell(0, 0, 5, 5), lin(0, -5, 0, 5, [[0, YEL[0]], [1, YEL[2]]]), true, { lw: 1.4 });
  P.stroke([[0, 3], [0, 9]], YEL[3], 2.4);
  P.add(poly(soft([[-8, 7], [8, 7], [8, 10.6], [-8, 10.6]], 1.8)), '#f0546c', true, { lw: 1.3 });
}, { out: OWN, lw: 1.4 });
// the mast it ends at, on the bakery's deck, its arm reaching out over the hoist
export const mastPiece = () => piece('sv:mast', [-30, -74, 54, 4], (P) => {
  for (const [x0, y0, x1, y1, w] of [[0, 3, 0, -70, 6.4], [-20, 2, -1, -38, 4.4], [0, -56, 40, -56, 5], [2, -34, 24, -54, 4]]) P.add(poly(ribbon([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]], () => w, { n: 3, caps: false })), lin(-3, 0, 4, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.5 });
}, { out: OWN, lw: 1.6 });

export function drawFlourLine(ctx, map, time, near) {
  const { a, beat, wind } = turnOf(map, time);
  const run = a * NOTCH;
  const [ex, ey] = [LINE.x2, LINE.y2];
  const [sx, sy] = [LINE.x1, LINE.y1];
  const you = map.svYou;
  const rd = map.ziplines?.[0]?.rideD;
  const riding = rd != null;
  for (const x of LINE_POSTS) if (near(x, 30)) at(ctx, postPiece(Math.round(groundY(x) - lineY(x) - 4)), x, groundY(x));
  if (near(ex, 60)) at(ctx, mastPiece(), ex, DECK.y);
  // both sides of the rope (the low one dipping under a rider), and their marks running
  const held = riding ? onLine(clamp(rd, 0, LEN))[0] : 0;
  const lower = [];
  for (let k = 0; k <= 60; k++) {
    const [x, y] = onLine((k / 60) * LEN);
    lower.push([x, y + (riding ? 5 * Math.max(0, 1 - Math.abs(x - held) / 160) : 0)]);
  }
  cord(ctx, [onLine(0, UP), onLine(LEN, UP)], 2.2);
  cord(ctx, lower, 2.6);
  running(ctx, onLine(LEN, UP), onLine(0, UP), run);
  running(ctx, onLine(0), onLine(LEN), run);
  // the sacks: full ones on their way down, empties flapping back up over them
  for (let k = 0; k * GAP < LOOP; k++) {
    const d = (run + k * GAP) % LOOP;
    const swing = 0.1 * beat * Math.sin(time * 6 + k) + 0.03 * Math.sin(time * 1.3 + k * 2);
    if (d > 44 && d < LEN - 14) {
      const [x, y] = onLine(d);
      const bump = you && Math.abs(you.x - x) < 30 && Math.abs(you.y - y - 60) < 40;
      if (near(x, 30)) at(ctx, sackPiece(0), x, y, swing + (bump ? 0.25 * Math.sin(time * 9) : 0), 0.86);
    }
    const e = (run + k * GAP + GAP / 2) % LOOP;
    if (e > 30 && e < LEN - 50) {
      const [x, y] = onLine(LEN - e, UP);
      if (near(x, 24)) at(ctx, sackPiece(1), x, y, swing * 1.8 + (wind ? 0.3 * Math.sin(time * 3 + k) : 0), 0.7);
    }
  }
  for (const x of LINE_POSTS) if (near(x, 30)) drawGear(ctx, x, lineY(x) + 7, 8, run / 8);
  if (near(ex, 40)) {
    drawGear(ctx, ex, ey + UP / 2, 11, run / 11);
    // where a sack lets go, flour
    const u = clamp((((run - LEN + 14) % GAP) + GAP) % GAP / 60, 0, 1);
    if (u < 1) for (let k = 0; k < 7; k++) {
      ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - u)})`;
      ctx.beginPath();
      ctx.arc(ex + 4 + Math.cos(k * 2.4) * (4 + u * 20), ey + 24 + Math.sin(k * 1.7) * (3 + u * 12) - u * 6, 2 + u * 4, 0, TAU);
      ctx.fill();
    }
  }
  if (near(sx, 40)) drawGear(ctx, sx, sy + UP / 2, 11, run / 11);
  // the handle, waiting by the balcony or in your hands
  const [hx, hy] = onLine(riding ? clamp(rd, 0, LEN) : 3);
  if (near(hx, 30)) at(ctx, handlePiece(), hx, hy + (riding ? 5 : 0), riding ? 0.12 * Math.sin(time * 9) : 0.05 * Math.sin(time * 1.4));
}

// ---------- The baker's hoist ----------
const knotPiece = () => piece('sv:knot', [-8, -6, 8, 6], (P) => {
  const b = poly(cr([[-4.6, -0.6], [-2.6, -3.4], [2.8, -3.2], [4.8, 0.4], [2.6, 3.4], [-2.8, 3.2]], true, 5));
  P.add(b, rad(-1.4, -1.6, 7, [[0, CORD[0]], [0.6, CORD[1]], [1, CORD[2]]]), true, { lw: 1 });
  P.stroke(cr([[-4, 1.4], [0, -0.4], [3.4, -2.6]], false, 4), rgba(CORD[3], 0.7), 0.9, { clip: b });
}, { out: OWN, lw: 1 });
export function drawHoist(ctx, map, time) {
  const { a, beat } = turnOf(map, time);
  const { x, top, bottom } = HOIST;
  const you = map.svYou;
  const held = you?.rope && Math.abs(you.x - x) < 10;
  const sway = (held ? 2.4 * Math.sin(time * 4) : 1.1 * Math.sin(time * 0.9)) * (1 + beat);
  const [y0, y1] = [top - 46, bottom - 6];
  cord(ctx, Array.from({ length: 15 }, (_, k) => [x + sway * Math.sin((k / 14) * Math.PI), y0 + ((y1 - y0) * k) / 14]), 3.2);
  for (let y = top + 18; y < bottom - 20; y += 24) at(ctx, knotPiece(), x + sway * Math.sin(((y - y0) / (y1 - y0)) * Math.PI), y);
  drawGear(ctx, x, top - 50, 8, a * 2.2);
}

// ---------- The rope along the square, and the festival that never was ----------
export const FLAGC = [['#ff94b4', '#dc6c94'], ['#ffe07c', '#e0a850'], ['#80d4f0', '#54a4cc'], ['#a8e48c', '#6cb87c'], ['#c8a8f4', '#9c7ccc']];
const flag = (ctx, x, y, r, [c, e]) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  ctx.fillStyle = c;
  ctx.strokeStyle = e;
  ctx.lineWidth = 1.3;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-6.4, 0);
  ctx.quadraticCurveTo(0, 1.4, 6.4, 0);
  ctx.quadraticCurveTo(4.4, 7, 1.2, 12.6);
  ctx.quadraticCurveTo(0, 14, -1.2, 12.6);
  ctx.quadraticCurveTo(-4.4, 7, -6.4, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(-5, 1.2);
  ctx.quadraticCurveTo(-2.6, 1.8, -1.6, 1.6);
  ctx.quadraticCurveTo(-1.4, 6, -0.8, 10.6);
  ctx.quadraticCurveTo(-3.6, 6, -5, 1.2);
  ctx.fill();
  ctx.restore();
};
export function drawEastRope(ctx, map, time, near) {
  const { a, beat, wind } = turnOf(map, time);
  const run = a * NOTCH;
  const pegs = [[PLACES.mill + 40, groundY(PLACES.mill) - 122], ...EAST_POSTS.map(([x, h]) => [x, groundY(x) - h]), [PLACES.shed - 56, groundY(PLACES.shed) - 112]];
  for (const [x, h] of EAST_POSTS) if (near(x, 30)) at(ctx, postPiece(h - 4), x, groundY(x));
  for (let i = 1; i < pegs.length; i++) {
    const [p, q] = [pegs[i - 1], pegs[i]];
    if (!near((p[0] + q[0]) / 2, (q[0] - p[0]) / 2 + 20)) continue;
    cord(ctx, [p, q], 2.2);
    running(ctx, p, q, run);
    // the bunting under it: hung as far as the fountain on festival night, and there it stopped (all of it once the
    // wind is back)
    const n = Math.max(2, Math.round((q[0] - p[0]) / 17));
    // (none over Posy's board: it would hide the word)
    const hung = i === 3 ? 0 : wind ? n : [n, Math.round(n * 0.8), 0, 0][i - 1] ?? 0;
    if (!hung) continue;
    const on = (u) => [p[0] + (q[0] - p[0]) * u, p[1] + 9 + (q[1] - p[1]) * u + 13 * Math.sin(u * Math.PI)];
    const pts = Array.from({ length: 21 }, (_, k) => on((k / 20) * (hung / n)));
    // (its loose end hanging down where they let go of it)
    if (hung < n) pts.push([pts[20][0] + 5, pts[20][1] + 14], [pts[20][0] + 4, pts[20][1] + 34]);
    cord(ctx, pts, 1.2);
    for (let k = 0; k < hung; k++) {
      const r = 0.05 * Math.sin(time * 1.2 + k) + 0.14 * beat * Math.sin(time * 7 + k * 1.3) + (wind ? 0.35 + 0.2 * Math.sin(time * 5 + k) : 0);
      const [x, y] = on((k + 0.5) / n);
      flag(ctx, x, y + 1, r, FLAGC[(k + i) % 5]);
    }
    if (hung < n) flag(ctx, pts[22][0], pts[22][1] - 6, 0.5 + 0.1 * Math.sin(time), FLAGC[0]);
  }
  for (const [x, y] of pegs) if (near(x, 20)) drawGear(ctx, x, y, 8, run / 8);
}

// ---------- The running targets ----------
// Over the archers' range: the same rope in a loop, its wheels yellow, small wooden targets hung along it. They only
// move when the village heaves, so you have to time your shot.
const runnerPiece = (v) => piece(`sv:runner:${v}`, [-13, -2, 13, 30], (P) => {
  P.add(poly(ribbon([[0, 0], [0, 9]], () => 2, { n: 2, caps: false })), WOOD[2], true, { lw: 0.8 });
  const b = v
    ? poly(cr([[-10, 24], [-11, 16], [-6, 9], [0, 7.4], [6, 9], [11, 16], [10, 24], [0, 26.4]], true, 5))
    : ell(0, 17, 10, 10);
  P.add(b, lin(-9, 8, 9, 26, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.5 });
  for (const [r, c, d] of [[6.6, '#ffffff', '#f8e8e8'], [4.5, '#ff9c9c', '#f07c88'], [1.9, '#ffffff', '#fce8ec']]) P.detail(ell(0, 17.4, r, r), rad(-1.6, 15.6, r * 1.7, [[0, c], [1, d]]));
}, { out: OWN, lw: 1.5 });
export function drawRunners(ctx, map, time, near) {
  const [x0, x1, h] = RUN;
  if (!near((x0 + x1) / 2, (x1 - x0) / 2 + 40)) return;
  const { a, beat, wind } = turnOf(map, time);
  const run = a * NOTCH;
  const y = groundY(x1) - h;
  if (near(x1, 30)) at(ctx, postPiece(h - 4), x1, groundY(x1));
  cord(ctx, [[x0, y - 9], [x1, y - 9]], 2);
  cord(ctx, [[x0, y], [x1, y]], 2.2);
  running(ctx, [x1, y - 9], [x0, y - 9], run);
  running(ctx, [x0, y], [x1, y], run);
  const l = x1 - x0;
  const gap = 74;
  const loop = Math.ceil(l / gap) * gap;
  for (let k = 0; k * gap < loop; k++) {
    const d = (run + k * gap) % loop;
    if (d < 20 || d > l - 18) continue;
    const s = Math.min(1, (d - 20) / 12, (l - 18 - d) / 12);
    const r = 0.05 * Math.sin(time * 1.4 + k) - 0.26 * beat * Math.cos(time * 5 + k) * (wind ? 0.5 : 1);
    if (near(x0 + d, 20)) at(ctx, runnerPiece(k % 2), x0 + d, y, r, s);
  }
  drawGear(ctx, x0, y - 4.5, 8, run / 8);
  drawGear(ctx, x1, y - 4.5, 8, run / 8);
}
