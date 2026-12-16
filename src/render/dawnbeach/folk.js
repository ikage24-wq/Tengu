// Who lives on Dawnlight Beach (render/dawnbeach/): the crabs who have found your fluff, a gull asleep on your boom, the old
// turtle in the grotto, a few fish. Few on purpose: the beach is the crabs' and yours. `e` is how stirred a thing
// is by someone passing, 0..1. Everything moves off the clock or off how far it has gone, never off a speed times time.
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece, clamp, smoothU, OWN } from '../bossart/kit.js';
import { drawTurn, fishFront } from '../turning.js';
import { CORAL, TEAL, LEAF, hash, at, fan, whelk } from './paint.js';

const line = (ctx, pts, c, w) => {
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};
const blink = (time, ph) => (time + ph) % 3.9 < 0.13;

// ---------- The crabs ----------
const COATS = [['#ffd4b8', '#ff9a7c', '#ec6c5c', '#b04c54'], ['#ffdcc4', '#ff9878', '#ee6a58', '#b04c50']];
const crabBody = (v, glad) => piece(`db:crabs${v}${glad ? 'g' : ''}`, [-16, -15, 16, 6], (P) => {
  const C = COATS[v];
  // a smooth wide shell, pale under its lip
  const b = poly(cr([[-12.6, -5], [-10, -10], [-4, -12.4], [4, -12.4], [10, -10], [12.6, -5], [9, 1], [0, 2.8], [-9, 1]], true, 7));
  P.add(b, rad(-4, -10, 19, [[0, C[0]], [0.36, C[1]], [1, C[2]]]), true, { lw: 1.5 });
  P.detail(poly(cr([[-9, -2.2], [0, -0.6], [9, -2.2], [8, 2], [0, 4], [-8, 2]], true, 6)), rgba('#ffecd4', 0.75), { clip: b, blur: 0.5 });
  P.detail(ell(-4, -10, 5, 1.5, -0.2), 'rgba(255,255,255,0.6)', { clip: b, blur: 0.5 });
  for (const [x, y, r] of [[4.6, -9.6, 1.1], [7.6, -7.4, 0.8], [1.6, -10.6, 0.7]]) P.detail(ell(x, y, r, r * 0.8), rgba(C[0], 0.9), { clip: b });
  for (const s of [-1, 1]) P.detail(ell(s * 7.4, -3.4, 2.2, 1.3), 'rgba(255,110,126,0.5)', { clip: b, blur: 0.4 });
  if (glad) P.detail(poly(cr([[-2, -3.8], [2, -3.8], [1.2, -1.6], [0, -1.1], [-1.2, -1.6]], true, 4)), '#a8404c');
  else P.stroke(cr([[-1.8, -3.4], [0, -2.5], [1.8, -3.4]], false, 4), C[3], 1);
}, { out: OWN, lw: 1.5 });
const clawPiece = (v) => piece(`db:claws${v}`, [-4, -14, 13, 5], (P) => {
  const C = COATS[v];
  P.add(poly(ribbon([[-1, 1], [2, -1], [4, -3.4]], () => 3.4, { n: 4 })), C[1], true, { lw: 1.4 });
  // the palm of it, the big finger, and the small one that shuts against it
  const g = rad(4, -9, 10, [[0, C[0]], [0.7, C[1]], [1, C[2]]]);
  P.add(poly(cr([[2.4, -2.4], [1, -7], [3, -11.4], [7, -13], [6.6, -10], [6.4, -7.6], [8, -5], [6, -2]], true, 6)), g, true, { lw: 1.4 });
  P.add(poly(cr([[6, -6], [9, -8.6], [11, -11], [11.8, -7.4], [10, -3.4], [6.4, -2]], true, 6)), g, true, { lw: 1.4 });
  P.detail(ell(3.4, -8.6, 1, 2, 0.2), 'rgba(255,255,255,0.6)');
}, { out: OWN, lw: 1.4 });
// A crab, its feet at (x, y). It goes sideways, as crabs do, its shell turned a little the way it's off to: face -1..1
// (through 0, face on, when it turns back: never from one side to the other at once), walk: how fast, -1..1, so it leans
// back on its heels as it goes. step: how far it has walked (px);
// up: claws lifted 0..1; wave: one claw waving 0..1; look: -1..1; sink: 0 stood, 1 down in the sand with its eyes out
export function drawCrab(ctx, x, y, time, { v = 0, s = 1, step = 0, up = 0, wave = 0, look = 0, sink = 0, seed = 0, lean = 0, glad = false, tired = 0, face = 0, walk = 0 } = {}) {
  const C = COATS[v];
  ctx.save();
  if (sink > 0) {
    ctx.beginPath();
    ctx.rect(x - 34, y - 60, 68, 60.6);
    ctx.clip();
  }
  ctx.translate(x, y + sink * 11 * s);
  ctx.rotate(lean);
  ctx.scale(s, s);
  ctx.transform(1, 0, 0.16 * clamp(walk, -1, 1), 1, 0, 0);
  ctx.lineCap = ctx.lineJoin = 'round';
  const ph = step / 5.2;
  const bob = 0.8 * Math.abs(Math.sin(ph)) * (1 - sink) + 0.25 * Math.sin(time * 2 + seed);
  const by = -6.4 - bob;
  // six legs, stepping in two sets of three
  for (const side of [-1, 1]) for (let k = 0; k < 3; k++) {
    const p = ph + ((k + (side > 0 ? 1 : 0)) % 2) * Math.PI;
    const swing = 2.6 * Math.cos(p) * (step ? 1 : 0.1);
    const lift = Math.max(0, Math.sin(p)) * 2.6 * (step ? 1 : 0);
    const fx = side * (9 + k * 2.4) + swing;
    const l = [[side * (6 + k * 0.8), by + 0.6], [side * (9.6 + k * 2) + swing * 0.5, by - 2.6 + k * 1.4 - lift * 0.5], [fx, -0.4 - lift]];
    line(ctx, l, C[3], 2.9);
    line(ctx, l, C[1], 1.7);
  }
  // two dark shining eyes on short stalks (the last of it to go under)
  const shut = blink(time, seed * 1.7) || tired > 0.5;
  for (const side of [-1, 1]) {
    const ex = side * (3.7 - 0.5 * Math.abs(face)) + look * 1.1 + face * 1.9;
    const ey = by - 12.2 - sink * 2.4 + 0.4 * Math.sin(time * 1.7 + seed + side);
    line(ctx, [[side * 3.2 + face * 1.4, by - 7], [ex, ey + 1]], C[2], 2.8);
    line(ctx, [[side * 3.2 + face * 1.4, by - 7], [ex, ey + 1]], C[1], 1.5);
    if (shut) line(ctx, [[ex - 1.7, ey], [ex, ey + 0.8], [ex + 1.7, ey]], '#5c3448', 1.2);
    else {
      ctx.fillStyle = '#42283c';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 1.9, 2.4, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex - 0.6 + look * 0.4, ey - 0.9, 0.75, 0.85, 0, 0, TAU);
      ctx.fill();
    }
  }
  at(ctx, crabBody(v, glad), 0, by + 3.4, 0.05 * Math.sin(ph));
  for (const side of [-1, 1]) {
    const w = side > 0 ? wave : 0;
    const a = -0.25 * (1 - up) - up * 0.34 + 0.08 * Math.sin(time * 1.9 + seed + side) - w * (0.3 + 0.34 * Math.sin(time * 9 + seed));
    ctx.save();
    ctx.translate(side * 9.4 + face * 1.5, by - 1 - up * 4 - w * 3);
    // (the claw it leads with is the nearer one)
    const near = 1 + 0.14 * side * face;
    ctx.scale(side * near, near);
    ctx.rotate(a);
    at(ctx, clawPiece(v), 0, 0);
    ctx.restore();
  }
  ctx.restore();
}
// The line of crabs between your boat and their castle, each where it has got to: it walks on by itself, waits its turn,
// and drops into the sand when you come near, its fluff left sitting on top. `road` [x0, x1].
export function crabLine(map, time, road, you, n = 2) {
  const st = (map.dbCrabs ??= { t: time, list: Array.from({ length: n }, (_, i) => ({ u: (i + 0.5) / n, back: i % 2 === 1, step: i * 7, sink: 0, go: 0, inside: 0, face: i % 2 ? -1 : 1 })) });
  const dt = clamp(time - st.t, 0, 0.1);
  st.t = time;
  const len = road[1] - road[0];
  for (const [i, c] of st.list.entries()) {
    const x = road[0] + c.u * len;
    const scared = you && Math.abs(you.x - x) < 46 && Math.abs(you.y - 790) < 60;
    c.sink += ((scared && !c.inside ? 1 : 0) - c.sink) * Math.min(1, dt * (scared ? 11 : 3.2));
    // it looks where it's off to; in the dark behind the door it comes round, and is facing you as it steps out
    const way = (c.inside > 0.46 ? !c.back : c.back) ? -1 : 1;
    const to = c.inside > 0.16 && c.inside < 0.8 ? 0 : way;
    c.face += (to - c.face) * Math.min(1, dt * 4.5);
    if (c.inside > 0) {
      // in at a door, and out again a moment later, its claws empty or full
      // (it waits in the dark till the doorstep is clear)
      const busy = st.list.some((o) => o !== c && !o.inside && Math.abs(o.u - c.u) * len < 40);
      c.inside = c.inside < 0.5 ? Math.min(0.5, c.inside + dt / 2.4) : busy && c.inside < 0.52 ? 0.5 : c.inside + dt / 2.4;
      if (c.inside >= 1) {
        c.inside = 0;
        c.back = !c.back;
      }
      c.go += (0 - c.go) * Math.min(1, dt * 9);
      c.step += dt * 26 * (c.inside === 0.5 ? 0 : 1);
      continue;
    }
    // (not into the one in front going the same way)
    const ahead = st.list.some((o) => o !== c && o.back === c.back && !o.inside && (c.back ? c.u - o.u : o.u - c.u) > 0 && Math.abs(o.u - c.u) * len < 34);
    const want = c.sink > 0.06 || ahead ? 0 : (c.back ? -46 - 6 * hash(i) : 25 + 4 * hash(i)) * clamp(((c.back ? c.u : 1 - c.u) * len) / 22, 0.3, 1); // (slowing for the door)
    c.go += (want - c.go) * Math.min(1, dt * 7);
    c.u += (c.go * dt) / len;
    c.step += Math.abs(c.go * dt);
    if ((c.u >= 1 && !c.back) || (c.u <= 0 && c.back)) {
      c.u = clamp(c.u, 0, 1);
      c.inside = 0.001;
    }
  }
  return st.list;
}

// ---------- The gulls ----------
const gullBody = () => piece('db:gull', [-18, -20, 16, 6], (P) => {
  for (const x of [-1.6, 3]) {
    P.stroke([[x, -3], [x, 3]], '#e08c3c', 1.7);
    P.stroke([[x - 1, 3], [x + 3, 3]], '#e08c3c', 1.6);
  }
  P.add(poly(cr([[-10, -7], [-17, -6], [-15.4, -3.4], [-8, -3]], true, 4)), '#6c7494', true, { lw: 1.3 });
  const b = poly(cr([[9, -9], [7, -3.4], [0, -1.4], [-8, -3], [-12, -7], [-6, -12], [2, -14]], true, 6));
  P.add(b, lin(0, -14, 0, -1, [[0, '#ffffff'], [1, '#e4e4f4']]), true, { lw: 1.5 });
  P.add(poly(cr([[3, -11], [2, -6], [-6, -4.4], [-14, -5.6], [-9, -10.4], [-2, -12.6]], true, 5)), lin(0, -12, 0, -4, [[0, '#c4cce8'], [1, '#98a4cc']]), true, { lw: 1.2 });
  P.stroke(cr([[0, -7], [-5, -6.2], [-11, -6.8]], false, 4), 'rgba(120,128,168,0.6)', 1);
}, { out: OWN, lw: 1.5 });
const gullHead = (shut) => piece(`db:gullhead${shut ? 1 : 0}`, [-8, -14, 16, 6], (P) => {
  P.add(poly(cr([[5, -5.6], [12.6, -3.4], [13.4, -1.6], [5, -1.4]], true, 4)), '#ffb84c', true, { lw: 1.2 });
  P.detail(ell(10.6, -2, 1.2, 0.9), '#e8604c');
  P.add(poly(cr([[-5, 4], [-6, -4], [-1, -9.6], [5, -8], [7, -3.6], [4.4, 0.6], [3.6, 4]], true, 5)), rad(-1, -6, 11, [[0, '#ffffff'], [1, '#eaeaf8']]), true, { lw: 1.5 });
  P.detail(ell(0, 3, 6, 3), '#f4f4fc');
  if (shut) P.stroke(cr([[0.4, -4.6], [2.4, -3.6], [4.4, -4.6]], false, 4), '#34304c', 1.2);
  else {
    P.detail(ell(2.6, -4.6, 1.5, 1.8), '#34304c');
    P.detail(ell(2.2, -5.3, 0.6, 0.6), '#ffffff');
  }
}, { out: OWN, lw: 1.5 });
// doze: 1 asleep, its head drawn down; it wakes and shuffles as `e` rises
export function drawGull(ctx, x, y, time, e, { dir = 1, doze = 1, seed = 0, s = 1 } = {}) {
  const wake = Math.max(1 - doze, smoothU(clamp(e * 2, 0, 1)));
  const br = Math.sin(time * 1.6 + seed);
  const shuf = 4 * smoothU(e) * Math.sin(time * 7);
  // (every so often it looks round)
  const look = smoothU(clamp((Math.sin(time * 0.6 + seed) - 0.4) / 0.35, 0, 1));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.rotate(0.05 * e * Math.sin(time * 14));
  at(ctx, gullBody(), shuf * 0.3, -2.6 + (1 - wake) * 2, 0, 1, 1 + 0.02 * br);
  at(ctx, gullHead(wake < 0.5 || blink(time, seed)), 6 + shuf * 0.3 - (1 - wake) * 4, -15.4 + (1 - wake) * 5 - 0.5 * br, (1 - wake) * 0.34 + wake * (-0.2 * look + 0.04 * Math.sin(time * 2) * (1 - look)));
  ctx.restore();
}
// ---------- The old turtle ----------
const SHELL = ['#d0f0bc', '#8cd0a8', '#5ca49c', '#447c8c', '#3c6480'];
const turtleShell = () => piece('db:tshell', [-44, -48, 44, 6], (P) => {
  const b = poly(cr([[-38, 0], [-37, -16], [-24, -34], [0, -42], [24, -36], [37, -18], [39, 0], [0, 4]], true, 7));
  P.add(b, rad(-10, -32, 62, [[0, SHELL[0]], [0.4, SHELL[1]], [0.8, SHELL[2]], [1, SHELL[3]]]), true, { lw: 1.9 });
  for (const pts of [[[-13, -39], [-9, -25], [10, -25], [14, -39]], [[-9, -25], [-18, -10], [-12, 2]], [[10, -25], [19, -11], [14, 2]], [[-18, -10], [-38, -13]], [[19, -11], [38, -15]], [[-18, -10], [0, -8], [19, -11]]]) {
    P.stroke(cr(pts, false, 5), rgba(SHELL[4], 0.6), 2, { clip: b });
    P.stroke(cr(pts.map(([x, y]) => [x, y + 1.8]), false, 5), 'rgba(224,255,224,0.35)', 1.1, { clip: b });
  }
  const rim = cr([[-40, -2], [-20, 1], [0, 2], [20, 1], [41, -2]], false, 6);
  const hem = poly(ribbon(rim, (u) => 6.4 + 1.2 * Math.sin(u * Math.PI), { n: 1 }));
  P.add(hem, lin(0, -4, 0, 5, [[0, '#c4e8b4'], [1, '#78b49c']]), true, { lw: 1.6 });
  for (let k = 0; k < 9; k++) P.stroke([[-34 + k * 8.5, -4], [-33 + k * 8.4, 6]], rgba(SHELL[4], 0.45), 1.2, { clip: hem });
  // what's grown on it in a hundred years: moss, a shell or two, a small reef
  P.detail(poly(cr([[-26, -33], [-14, -40], [4, -42], [10, -36], [0, -32], [-8, -34], [-18, -27]], true, 5)), LEAF[1], { clip: b, stroke: rgba(LEAF[3], 0.8), slw: 1 });
  whelk(P, 20, -36, 4.4, 1, 1.1);
  fan(P, 12, -40, 4.4, 0.2, 0, 1.1);
}, { out: OWN, lw: 1.9 });
const turtleHead = (open) => piece(`db:thead${open}`, [-26, -20, 16, 10], (P) => {
  const b = poly(cr([[12, -9], [2, -12], [-8, -16], [-18, -13], [-22, -5], [-18, 2], [-6, 5], [12, 5]], true, 6));
  P.add(b, rad(-12, -10, 30, [[0, '#d8f0b8'], [0.6, '#94c89c'], [1, '#4c8c88']]), true, { lw: 1.7 });
  for (const [x, y, r] of [[-6, -11, 2], [0, -8, 1.7], [6, -6, 1.8], [2, -2, 1.4]]) P.detail(ell(x, y, r, r * 0.8), 'rgba(60,124,120,0.5)', { clip: b });
  if (open) {
    P.detail(ell(-12, -6, 3.2, 3.4), '#fffdf0', { stroke: SHELL[4], slw: 1.3 });
    P.detail(ell(-13, -5.6, 1.9, 2.3), '#2c2040');
    P.detail(ell(-13.6, -6.6, 0.8, 0.8), '#ffffff');
    P.stroke(cr([[-16, -10], [-12, -10.4], [-8, -8]], false, 4), SHELL[4], 1.6);
  } else P.stroke(cr([[-15.6, -6], [-12, -3.8], [-8.4, -6]], false, 4), SHELL[4], 1.6);
  P.stroke(cr([[-21, -1], [-15, 1], [-9, -0.6]], false, 4), rgba(SHELL[4], 0.85), 1.3);
  P.detail(ell(-8, -1, 2.6, 1.5), 'rgba(255,140,140,0.45)', { clip: b });
}, { out: OWN, lw: 1.7 });
const flipperPiece = () => piece('db:flip', [-22, -9, 8, 8], (P) => {
  P.add(poly(cr([[5, -6], [-6, -6], [-18, -1], [-20, 4], [-8, 5], [5, 4]], true, 5)), lin(0, -6, 0, 5, [[0, '#c0e4b0'], [1, '#5c9c94']]), true, { lw: 1.6 });
  for (const [x, y] of [[-12, 0], [-7, -2.6], [-5, 2], [0, -1]]) P.detail(ell(x, y, 1.8, 1.4), 'rgba(60,124,120,0.5)');
}, { out: OWN, lw: 1.6 });
export function drawTurtle(ctx, x, y, time, e) {
  const br = Math.sin(time * 0.9);
  const wake = e > 0.35;
  at(ctx, flipperPiece(), x + 33, y - 4, 0, -0.8, 0.8);
  at(ctx, turtleHead(wake ? 1 : 0), x - 34 - 5 * smoothU(clamp(e, 0, 1)), y - 7 - 0.5 * br - 4 * smoothU(clamp(e, 0, 1)), 0.1 * smoothU(clamp(e, 0, 1)));
  at(ctx, turtleShell(), x, y - 4, 0, 1 + 0.006 * br, 1 + 0.018 * br);
  at(ctx, flipperPiece(), x - 18, y - 4.4, 0.03 * br);
  if (!wake) {
    const u = (time * 0.22) % 1;
    const a = Math.sin(u * Math.PI);
    ctx.fillStyle = `rgba(214,255,248,${0.28 * a})`;
    ctx.strokeStyle = `rgba(236,255,252,${0.85 * a})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x - 58 - u * 5, y - 10 - u * 12, 2 + u * 4.6, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
}

// ---------- What swims ----------
const FISH = [['#fff0a8', '#ffb84c', '#b8643c'], ['#e0f4ff', '#7cb4f4', '#4c64a8'], ['#ffe0ec', '#ff94b4', '#a84470']];
const fishPiece = (v) => piece(`db:fish${v}`, [-12, -8, 11, 8], (P) => {
  const C = FISH[v];
  P.add(poly(cr([[-5, 0], [-11, -5], [-9, 0], [-11, 5]], true, 4)), C[1], true, { lw: 1.2 });
  const b = poly(cr([[-6, 0], [-1, -5], [5, -4], [9, 0], [5, 4], [-1, 5]], true, 5));
  P.add(b, lin(0, -5, 0, 5, [[0, C[1]], [1, C[0]]]), true, { lw: 1.3 });
  P.stroke(cr([[0, -6], [1.4, 0], [0, 6]], false, 4), 'rgba(255,255,255,0.8)', 1.8, { clip: b });
  P.detail(ell(5, -1, 1, 1.2), '#34203c');
}, { out: OWN, lw: 1.2 });
// a fish going round and round its own loop, its tail beating, coming round nose first at each end
export function drawFish(ctx, x, y, rx, ry, time, v, f, ph, s = 1) {
  const a = time * f + ph;
  const c = -Math.sin(a) * Math.sign(f);
  ctx.save();
  ctx.translate(x + Math.cos(a) * rx, y + Math.sin(a * 2) * ry);
  ctx.rotate(0.1 * Math.sin(time * 6 + ph));
  ctx.scale(s, s);
  const [light, body, line] = FISH[v];
  drawTurn(ctx, clamp(c * 3, -1, 1), () => at(ctx, fishPiece(v), 0, 0, 0, 1 - 0.06 * Math.abs(Math.sin(time * 8 + ph)), 1), (q) => fishFront(ctx, 4.6, { body, light, fin: body, eye: '#34203c', line }, time + ph, q));
  ctx.restore();
}
// an anemone: open, its arms wavering; shut to a bud when you're near
export function drawAnemone(ctx, x, y, time, e, v = 0, s = 1) {
  const shut = smoothU(clamp(e * 1.5 - 0.2, 0, 1));
  const C = [['#ffc4d8', '#f07ca4', '#943c68'], ['#d4ffe8', '#6cd4b4', '#2c7c7c'], ['#ffe8b0', '#f8a854', '#a4582c']][v];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  for (const [c, w] of [[C[2], 4.2], [C[1], 2.6], [C[0], 1.1]]) for (let k = 0; k < 7; k++) {
    const u = k / 6 - 0.5;
    const a = u * 2.5 * (1 - shut * 0.85) + 0.14 * Math.sin(time * 1.7 + k * 1.1 + x) * (1 - shut);
    const l = 12 - 6 * shut - Math.abs(u) * 4;
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(u * 7, -4);
    ctx.quadraticCurveTo(u * 9 + Math.sin(a) * 4, -8, u * 7 + Math.sin(a) * l, -4 - Math.cos(a) * l);
    ctx.stroke();
  }
  ctx.fillStyle = C[1];
  ctx.strokeStyle = C[2];
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-6, 2);
  ctx.quadraticCurveTo(-5.6, -6, 0, -6);
  ctx.quadraticCurveTo(5.6, -6, 6, 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
// the reef at the foot of the jetty
export const reefPiece = (v) => piece(`db:reef${v}`, [-34, -40, 34, 8], (P) => {
  const branch = (x, y, a, l, n, c, w) => {
    const t = [x + Math.sin(a) * l, y - Math.cos(a) * l];
    P.add(poly(ribbon([[x, y], [(x + t[0]) / 2 + 1, (y + t[1]) / 2], t], (u) => w * (1 - 0.3 * u), { n: 5 })), c[1], true, { lw: 1.3 });
    if (n > 0) for (const s of [-1, 1]) branch(t[0], t[1], a + s * (0.45 + 0.2 * hash(x + l)), l * 0.72, n - 1, c, w * 0.78);
  };
  const A = v ? CORAL : ['#ffe0b0', '#ffc068', '#e09040', '#94582c'];
  const B = v ? ['#e4d0ff', '#b094e8', '#7c5cb8', '#4c3478'] : CORAL;
  branch(-12, 4, -0.12, 13, 2, A, 6);
  branch(14, 5, 0.14, 10, 2, B, 5.4);
  for (const [x, r] of [[0, 8], [-25, 7], [26, 6]]) {
    const b = ell(x, 2, r, r * 0.8);
    P.add(b, rad(x - 2, -2, r * 1.4, [[0, TEAL[0]], [1, TEAL[2]]]), true, { lw: 1.3 });
    for (let k = 0; k < 4; k++) P.stroke(cr([[x - r, 2 - r * 0.6 + k * r * 0.42], [x, 2 - r * 0.8 + k * r * 0.42], [x + r, 2 - r * 0.5 + k * r * 0.42]], false, 4), 'rgba(28,74,108,0.4)', 1, { clip: b });
  }
}, { out: OWN, lw: 1.3 });
