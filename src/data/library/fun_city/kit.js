// Fun city's own drawers (docs/library.md, pack 12 City life): bouncy buildings, candy colours, silly signs. A wacky
// waving tube man (no face: a tube, arms and a tuft), a curly lamp post with a lollipop light, a mailbox on a spring,
// a jelly-bean car, a balloon seller's cart, a squishy sofa bench, wobbly houses, an ice cream cone kiosk, a teacup
// planter, a rack of pogo sticks, a rocket ride, a pinwheel stand, lollipop trees, a gift-box shop, a bubble
// machine, a giant donut sign, an umbrella table, a candy-striped clock tower. Drawn with the city pack's kit
// (../downtown/kit.js), each `(seed, q, o, pal)` like the pack's other drawers.
import { start, finish, rrect, rtop, archPts, arc, oval, capsule, starPts, heartPts, ribbon, glass, wheel, halo, glowAt, snowOn, word, textWidth, pict, pot, plant, lumpPts, turnPts, lerp, DEG } from '../downtown/kit.js';

const { round, max, min, sin, cos, PI } = Math;
const pick = (pal, k, d) => pal[k] ?? d;
const snowR = (pal) => pick(pal, 'snow', 'cream');

// A wacky waving tube man on his blower (he bends and flails: no face, just a tube with arms and a tuft on top).
export function tubeMan(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint', 'coral');
  const C2 = pick(pal, q.paint2 ?? 'paint2', 'butter');
  const { data, add, r, sd } = start(seed, q.name ?? 'Wacky tube man', { cat: 'Silly things', main: C, accent: C2 });
  const h = round(q.h ?? 76);
  add({ name: 'Blower', type: 'path', pts: rrect(-11, -12, 11, 0, 2.4), soft: false, ramp: pick(pal, 'metal', 'slate'), tone: 0.8, shade: 0.55, rim: 0.5, gloss: 0.3 });
  add({ name: 'Grille', type: 'path', pts: rrect(-8, -9.6, 4, -3, 1.4), soft: false, ramp: pick(pal, 'metal', 'slate'), tone: 1.6, shade: 0.3, texture: 'weave', seed: sd() });
  add({ name: 'Switch', type: 'ellipse', e: { cx: 7.6, cy: -6.4, rx: 1.6, ry: 1.6 }, ramp: C2, tone: 0.4, gloss: 0.5 });
  add({ name: 'Collar', type: 'path', pts: rrect(-6.4, -15, 6.4, -11.4, 1.4), soft: false, ramp: pick(pal, 'metal', 'slate'), tone: 0.6, shade: 0.4, rim: 0.5, cast: 0.35 });
  const n0 = data.shapes.length;
  const lean = q.lean ?? 1;
  const sp = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    return [sin(t * PI * 1.6 + 0.4) * 5 * lean * t, -14 - t * (h - 14)];
  });
  const body = add({ name: 'Tube', type: 'path', pts: ribbon(sp, 10, 8.4), ramp: C, tone: 0.55, shade: 0.55, rim: 0.55, gloss: 0.35 });
  for (const t of [0.3, 0.55, 0.8]) {
    const i = round(t * 8);
    add({ name: 'Stripe', type: 'line', pts: [[sp[i][0] - 6, sp[i][1] + 1], [sp[i][0] + 6, sp[i][1] - 1]], ramp: C2, tone: 0.3, w: 2.2, clip: body.id });
  }
  const sh = sp[6];
  for (const side of [-1, 1]) {
    const a = side < 0 ? 200 + r.range(-15, 15) : -30 + r.range(-15, 15);
    const arm = Array.from({ length: 5 }, (_, i) => {
      const t = i / 4;
      return [sh[0] + cos(a * DEG) * 22 * t + sin(t * PI * 2) * 2.4 * side, sh[1] + sin(a * DEG) * 22 * t - t * t * 8];
    });
    add({ name: 'Arm', type: 'path', pts: ribbon(arm, 6, 4.4), ramp: C, tone: 0.65, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.35 });
    add({ name: 'Hand puff', type: 'ellipse', e: { cx: arm[4][0], cy: arm[4][1], rx: 3, ry: 3 }, ramp: C2, tone: 0.4, shade: 0.4, rim: 0.5 });
  }
  const tp = sp[8];
  add({ name: 'Tuft', type: 'path', pts: starPts(tp[0], tp[1] - 3, 8.4, 3.6, 7, -90), ramp: C2, tone: 0.35, shade: 0.45, rim: 0.5, cast: 0.35 });
  add({ name: 'Head', type: 'ellipse', e: { cx: tp[0], cy: tp[1] + 1, rx: 5.4, ry: 5 }, ramp: C, tone: 0.45, shade: 0.5, rim: 0.55, gloss: 0.4 });
  const parts = data.shapes.slice(n0).map((s) => s.id);
  void r;
  return finish(data, { moves: { kind: 'bend', pivot: [0, -14], parts, amount: 0.7, period: 0.9 }, tags: ['silly', 'wind', 'advert'] });
}

// A curly lamp post: its pole curling up into a swirl that holds a lollipop light (lit at night).
export function curlyLamp(seed, q, o, pal) {
  const M = pick(pal, 'metal', 'plum');
  const G = pick(pal, 'paint', 'coral');
  const { data, add, r } = start(seed, q.name ?? 'Curly lamp post', { cat: 'Street lights', main: M, accent: G });
  const h = round(q.h ?? 78);
  const night = o.night;
  add({ name: 'Foot', type: 'path', pts: [[0, 0], [-7, 0], [-6.4, -3], [-3, -6], [0, -6.4]], mirror: true, ramp: M, tone: 1.05, shade: 0.55, rim: 0.5, gloss: 0.3 });
  const sp = Array.from({ length: 10 }, (_, i) => {
    const t = i / 9;
    return [sin(t * PI * 2.2) * 2.6, -5 - t * (h - 22)];
  });
  const wp = add({ name: 'Wiggly pole', type: 'path', pts: ribbon(sp, 3.6, 3), ramp: M, tone: 0.9, shade: 0.55, rim: 0.5, gloss: 0.3 });
  for (const k of [3, 6]) add({ name: 'Pole band', type: 'line', pts: [[sp[k][0] - 3, sp[k][1] + 1], [sp[k][0] + 3, sp[k][1] - 1]], ramp: pick(pal, 'paint2', 'butter'), tone: 0.35, w: 1.8, clip: wp.id });
  add({ name: 'Foot ring', type: 'path', pts: rrect(-4.4, -7.6, 4.4, -5, 1.2), soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.45, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.35 });
  const top = sp[9];
  const curl = [top, [top[0] + 3, top[1] - 6], [top[0] + 9, top[1] - 8], [top[0] + 12, top[1] - 4], [top[0] + 9, top[1] - 1], [top[0] + 6.6, top[1] - 3.6]];
  add({ name: 'Curl', type: 'path', pts: ribbon(curl, 3, 2), ramp: M, tone: 0.85, shade: 0.5, rim: 0.5, gloss: 0.3 });
  const lx = top[0] - 4;
  const ly = top[1] - 14;
  add({ name: 'Light stem', type: 'line', pts: [[top[0], top[1] - 2], [lx + 1, ly + 6]], ramp: M, tone: 1, w: 1.6 });
  const g = glass(add, oval(lx, ly, 7.4, 7.4, 20), { ramp: G, night, lit: '#fff0f8', tone: 0.45, name: 'Lollipop light', soft: true });
  add({ name: 'Swirl', type: 'line', pts: Array.from({ length: 22 }, (_, i) => {
    const a = i * 0.62;
    const rr = 0.5 + i * 0.3;
    return [lx + cos(a) * rr, ly + sin(a) * rr];
  }), ...(night ? { color: '#ffd0ec' } : { ramp: 'cream', tone: 0.1 }), w: 1.3, clip: g.id });
  add({ name: 'Bow', type: 'path', pts: [[lx, ly + 7.6], [lx - 4, ly + 5.4], [lx - 3.6, ly + 10], [lx, ly + 8], [lx + 3.6, ly + 10], [lx + 4, ly + 5.4]], sharp: [0, 3], ramp: pick(pal, 'paint3', 'sky'), tone: 0.5, shade: 0.4, rim: 0.4, cast: 0.35 });
  if (o.season === 'winter') snowOn(add, r, arc(lx, ly, 7.4, 7.4, 205, 335, 6), { ramp: snowR(pal), th: 1.8, drips: 0 });
  if (night) {
    halo(add, lx, ly, 14, '#ffd0ec', 1);
    data.glow = [glowAt(lx, ly, 80, '#ffd8f0', 0.48, 0.03)];
  }
  return finish(data, { tags: ['light', 'silly'] });
}

// A mailbox on a big spring (it bobs): a round-topped box with a flag and a heart.
export function springBox(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint3', 'sky');
  const { data, add, r } = start(seed, q.name ?? 'Spring mailbox', { cat: 'Post', main: C, accent: pick(pal, 'paint', 'coral') });
  add({ name: 'Base', type: 'path', pts: rrect(-9, -3.4, 9, 0, 1.4), soft: false, ramp: pick(pal, 'metal', 'slate'), tone: 0.9, shade: 0.5, rim: 0.5 });
  for (const x of [-6.4, 6.4]) add({ name: 'Bolt', type: 'ellipse', e: { cx: x, cy: -1.7, rx: 0.9, ry: 0.8 }, ramp: pick(pal, 'steel', 'slate'), tone: 0.4, gloss: 0.5 });
  add({ name: 'Spring plate', type: 'path', pts: rrect(-6, -5, 6, -3, 0.8), soft: false, ramp: pick(pal, 'steel', 'slate'), tone: 0.6, shade: 0.4, rim: 0.5 });
  const zig = [[0, -3]];
  for (let i = 1; i <= 8; i++) zig.push([i % 2 ? -5 : 5, -3 - i * 2.6]);
  zig.push([0, -26]);
  add({ name: 'Spring', type: 'line', pts: zig, soft: false, ramp: pick(pal, 'steel', 'slate'), tone: 0.6, w: 2 });
  add({ name: 'Spring shine', type: 'line', pts: zig.map(([x, y]) => [x - 0.4, y - 0.4]), soft: false, ramp: 'cream', tone: 0.1, w: 0.6, alpha: 0.6 });
  const n0 = data.shapes.length;
  add({ name: 'Box foot', type: 'path', pts: rrect(-8, -28, 8, -25, 1), soft: false, ramp: C, tone: 1.2, shade: 0.4, rim: 0.4 });
  add({ name: 'Box', type: 'path', pts: rtop(-11, -50, 11, -27, 10), ramp: C, tone: 0.7, shade: 0.6, rim: 0.55, gloss: 0.35, cast: 0.3 });
  add({ name: 'Lid line', type: 'line', pts: [[-10.6, -40], [10.6, -40]], ramp: C, tone: 1.6, w: 0.8 });
  pict(add, 'heart', 0, -33.6, 7, { ramp2: pick(pal, 'paint', 'coral'), tone: 0.4 });
  add({ name: 'Flag arm', type: 'path', pts: rrect(10.4, -46, 12, -34, 0.6), soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.5, shade: 0.4, rim: 0.4, cast: 0.4 });
  add({ name: 'Flag', type: 'path', pts: [[11, -52], [19, -50], [16.4, -47.4], [19, -45], [11, -45]], soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.4, shade: 0.4, rim: 0.5, cast: 0.4 });
  const parts = data.shapes.slice(n0).map((s) => s.id);
  if (o.season === 'winter') snowOn(add, r, arc(0, -40, 11, 10, 190, 350, 8), { ramp: snowR(pal), th: 2.4 });
  return finish(data, { moves: { kind: 'bob', parts, amp: 2.4, period: 1.2 }, tags: ['letters', 'silly', 'bouncy'] });
}

// A jelly-bean car: one round glossy bean on tiny wheels, a bubble window, an antenna with a heart.
export function jellyCar(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint', 'coral');
  const { data, add, r } = start(seed, q.name ?? 'Jelly-bean car', { cat: 'Vehicles', main: C, accent: pick(pal, 'glass', 'sky') });
  const body = add({ name: 'Bean', type: 'path', pts: [[-27, -9], [-29, -16], [-24, -24], [-12, -27], [0, -24.6], [12, -26.4], [24, -23], [29, -15], [27, -8], [18, -4.6], [0, -5.6], [-18, -4.6]], ramp: C, tone: 0.55, shade: 0.6, rim: 0.6, gloss: 0.65 });
  add({ name: 'Belly', type: 'path', pts: [[-24, -8], [0, -8.6], [24, -8], [18, -5], [0, -5.8], [-18, -5]], ramp: C, tone: 1.3, shade: 0.3, clip: body.id });
  glass(add, [[-14, -22], ...arc(-2, -24, 13, 10, 180, 360, 10), [10, -22]], { ramp: pick(pal, 'glass', 'sky'), tone: 0.4, name: 'Bubble window', soft: true });
  add({ name: 'Antenna', type: 'line', pts: [[14, -25], [17, -34], [16, -38]], ramp: pick(pal, 'steel', 'slate'), tone: 0.8, w: 0.8 });
  pict(add, 'heart', 16, -40.6, 5, { ramp2: pick(pal, 'paint2', 'butter'), tone: 0.4 });
  add({ name: 'Headlight', type: 'ellipse', e: { cx: 26, cy: -14, rx: 2, ry: 2.4 }, ...(o.night ? { color: '#fff6dc' } : { ramp: 'butter', tone: 0.2 }), gloss: 0.7, shade: 0.3 });
  add({ name: 'Tail light', type: 'ellipse', e: { cx: -27.6, cy: -14, rx: 1.4, ry: 2 }, ramp: pick(pal, 'paint2', 'coral'), tone: 0.4, gloss: 0.5 });
  add({ name: 'Bumper', type: 'path', pts: capsule(20, -8.6, 31, -5), ramp: pick(pal, 'chrome', 'slate'), tone: 0.4, shade: 0.4, rim: 0.5, gloss: 0.6, cast: 0.3 });
  for (const x of [-15, 15]) wheel(add, x, -3.8, 3.8, { tyre: 'iron', hub: pick(pal, 'paint2', 'butter') });
  add({ name: 'Shine', type: 'path', pts: [[-20, -22], [-10, -25.4], [-4, -25], [-12, -22.4]], color: '#ffffff', flat: true, alpha: 0.5, outline: false, clip: body.id });
  if (o.season === 'winter') snowOn(add, r, [[-24, -24.6], [-12, -27.6], [0, -25.4], [12, -27], [24, -23.6]], { ramp: snowR(pal), th: 2.4, drips: 1 });
  return finish(data, { tags: ['car', 'silly', 'parked'] });
}

// A balloon seller's cart: a striped box on wheels, a bunch of balloons tied to it (they sway).
export function balloonCart(seed, q, o, pal) {
  const cols = [pick(pal, 'paint', 'coral'), pick(pal, 'paint2', 'butter'), pick(pal, 'paint3', 'sky'), pick(pal, 'bloom', 'rose'), pick(pal, 'sign', 'lavender')];
  const { data, add, r, sd } = start(seed, q.name ?? 'Balloon cart', { cat: 'Food carts', main: pick(pal, 'wood', 'oak'), accent: cols[0] });
  const n0 = data.shapes.length;
  const tie = [4, -30];
  const spots = [[-12, -66], [-2, -74], [10, -70], [18, -60], [-6, -56], [6, -55]].slice(0, round(q.n ?? 6));
  for (const [i, [x, y]] of spots.entries()) add({ name: 'String', type: 'line', pts: [tie, [lerp(tie[0], x, 0.5) + r.range(-2, 2), lerp(tie[1], y, 0.5)], [x, y + 8]], ramp: 'cream', tone: 1, w: 0.5 });
  for (const [i, [x, y]] of spots.entries()) {
    const c = cols[i % cols.length];
    add({ name: 'Balloon', type: 'path', pts: [[x, y + 8.4], [x - 5.6, y + 4], [x - 7, y - 2], [x - 5, y - 7.6], [x, y - 9], [x + 5, y - 7.6], [x + 7, y - 2], [x + 5.6, y + 4]], ramp: c, tone: 0.45, shade: 0.55, rim: 0.55, gloss: 0.6, cast: 0.3 });
    add({ name: 'Knot', type: 'path', pts: [[x, y + 8], [x - 1.4, y + 10], [x + 1.4, y + 10]], soft: false, ramp: c, tone: 0.8 });
  }
  const parts = data.shapes.slice(n0).map((s) => s.id);
  add({ name: 'Cart', type: 'path', pts: rrect(-18, -30, 18, -8, 2), soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 0.8, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd() });
  const pnl = add({ name: 'Panel', type: 'path', pts: rrect(-15, -27, 15, -11, 1.4), soft: false, ramp: 'cream', tone: 0.2, shade: 0.4, rim: 0.4 });
  for (const x of [-10, 0, 10]) add({ name: 'Stripe', type: 'path', pts: rrect(x - 2.6, -28, x + 2.6, -10, 0.2), soft: false, ramp: cols[0], tone: 0.5, shade: 0.3, clip: pnl.id });
  add({ name: 'Handle', type: 'line', pts: [[18, -24], [25, -26], [26, -29]], ramp: pick(pal, 'metal', 'slate'), tone: 0.8, w: 1.4 });
  wheel(add, -10, -6.4, 6.4, { tyre: 'iron', hub: cols[1] });
  add({ name: 'Leg', type: 'path', pts: rrect(12, -8, 14.4, 0, 0.6), soft: false, ramp: pick(pal, 'metal', 'slate'), tone: 1 });
  return finish(data, { moves: { kind: 'sway', pivot: tie, parts, amount: 0.12, period: 2 }, tags: ['balloons', 'buy', 'party'] });
}

// A squishy sofa bench: a round back cushion, two seat cushions, plump arms, stubby legs, a heart pillow.
export function sofaBench(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint3', 'sky');
  const C2 = pick(pal, q.paint2 ?? 'paint', 'coral');
  const { data, add, r, sd } = start(seed, q.name ?? 'Squishy sofa bench', { cat: 'Benches', main: C, accent: C2 });
  const w = round(q.w ?? 52);
  const hw = w / 2;
  for (const x of [-hw + 6, hw - 6]) add({ name: 'Stubby leg', type: 'path', pts: rrect(x - 2.4, -5, x + 2.4, 0, 1.4), soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 0.9, shade: 0.5, rim: 0.4 });
  add({ name: 'Back cushion', type: 'path', pts: [[-hw + 4, -14], [-hw + 3, -26], [-hw + 9, -31], [0, -32.4], [hw - 9, -31], [hw - 3, -26], [hw - 4, -14]], ramp: C, tone: 0.7, shade: 0.6, rim: 0.5, gloss: 0.2, texture: 'folds', seed: sd() });
  add({ name: 'Tuft', type: 'line', pts: [[0, -30], [0, -18]], ramp: C, tone: 1.6, w: 0.8, alpha: 0.7 });
  add({ name: 'Base', type: 'path', pts: rrect(-hw + 2, -13, hw - 2, -4, 3), soft: false, ramp: C, tone: 1.1, shade: 0.55, rim: 0.4 });
  for (const x of [-hw / 2 + 2, hw / 2 - 2]) add({ name: 'Seat cushion', type: 'path', pts: capsule(x - hw / 2 + 3, -17, x + hw / 2 - 3, -10), ramp: C, tone: 0.55, shade: 0.55, rim: 0.55, gloss: 0.25, cast: 0.4 });
  for (const sx of [-1, 1]) add({ name: 'Arm', type: 'path', pts: capsule(sx < 0 ? -hw - 2 : hw - 7, -24, sx < 0 ? -hw + 7 : hw + 2, -4), ramp: C, tone: 0.8, shade: 0.55, rim: 0.55, gloss: 0.25, cast: 0.45 });
  add({ name: 'Heart pillow', type: 'path', pts: heartPts(-hw + 15, -19.6, 10), sharp: [0, 8], ramp: C2, tone: 0.45, shade: 0.5, rim: 0.55, gloss: 0.3, cast: 0.45 });
  add({ name: 'Round pillow', type: 'ellipse', e: { cx: hw - 14, cy: -19, rx: 4.6, ry: 4.6 }, ramp: pick(pal, 'paint2', 'butter'), tone: 0.4, shade: 0.5, rim: 0.55, cast: 0.45 });
  add({ name: 'Button', type: 'ellipse', e: { cx: hw - 14, cy: -19, rx: 1.2, ry: 1.2 }, ramp: pick(pal, 'paint2', 'butter'), tone: 1.2, shade: 0.3 });
  if (o.season === 'winter') snowOn(add, r, [[-hw + 3, -26], [-hw / 2, -31.6], [0, -33], [hw / 2, -31.6], [hw - 3, -26]], { ramp: snowR(pal), th: 2.4 });
  return finish(data, { tags: ['sit', 'rest', 'silly'] });
}

// A wobbly house front: bulging walls, a crooked tiled cap of a roof, round windows, an arched door, a crooked
// chimney, window boxes. Night: its windows lit.
export function wobblyHouse(seed, q, o, pal) {
  const C = pick(pal, q.wall ?? 'wall', 'cream');
  const Rf = pick(pal, q.roof ?? 'paint', 'coral');
  const { data, add, r, sd } = start(seed, q.name ?? 'Wobbly house', { cat: 'Buildings', main: C, accent: Rf });
  const night = o.night;
  const w = round(q.w ?? 46);
  const h = round(q.h ?? 92);
  const lean = q.lean ?? 3;
  const wall = [[-w, 0], [-w - 4, -h * 0.35], [-w + 1, -h * 0.7], [-w + 4 + lean, -h], [w - 4 + lean, -h], [w + 1 + lean * 0.5, -h * 0.7], [w + 4, -h * 0.35], [w, 0]];
  add({ name: 'Wobbly wall', type: 'path', pts: wall, sharp: [0, 7], ramp: C, tone: 0.75, shade: 0.55, rim: 0.45, texture: 'speckle', seed: sd() });
  add({ name: 'Chimney', type: 'path', pts: turnPts(rrect(w * 0.35, -h - 26, w * 0.35 + 9, -h, 2), 8, w * 0.4, -h), soft: false, ramp: pick(pal, 'brick', 'peach'), tone: 0.8, shade: 0.5, rim: 0.45, texture: 'bricks', seed: sd() });
  add({ name: 'Roof', type: 'path', pts: [[-w - 8, -h + 6], [-w - 4, -h - 8], [-w * 0.4 + lean, -h - 22], [w * 0.3 + lean, -h - 20], [w + 6 + lean, -h - 6], [w + 9, -h + 6], [w * 0.4, -h + 2], [-w * 0.4, -h + 3]], sharp: [0, 5], ramp: Rf, tone: 0.65, shade: 0.55, rim: 0.5, texture: 'tiles', seed: sd(), cast: 0.45 });
  const wins = [[-w * 0.45, -h * 0.68, 8], [w * 0.45, -h * 0.72, 7], [-w * 0.5, -h * 0.34, 7.6]];
  for (const [x, y, rr] of wins) {
    add({ name: 'Window frame', type: 'ellipse', e: { cx: x, cy: y, rx: rr + 2, ry: rr + 2 }, ramp: pick(pal, 'trim', 'cream'), tone: 0.4, shade: 0.5, rim: 0.5, cast: 0.35 });
    glass(add, oval(x, y, rr, rr, 18), { ramp: pick(pal, 'glass', 'sky'), night, tone: 0.55, name: 'Round window', soft: true });
    add({ name: 'Window bar', type: 'line', pts: [[x - rr, y], [x + rr, y]], ramp: pick(pal, 'trim', 'cream'), tone: 0.6, w: 1.2 });
  }
  add({ name: 'Window box', type: 'path', pts: rrect(-w * 0.5 - 10, -h * 0.34 + 9, -w * 0.5 + 10, -h * 0.34 + 14, 1.4), soft: false, ramp: pick(pal, 'paint3', 'sky'), tone: 0.6, shade: 0.5, rim: 0.4, cast: 0.4 });
  for (const [x, k] of [[-w * 0.5 - 6, 'bloom'], [-w * 0.5, 'bloom2'], [-w * 0.5 + 6, 'bloom']]) add({ name: 'Flower', type: 'path', pts: starPts(x, -h * 0.34 + 7.6, 2.8, 1.5, 5, r.range(0, 60)), ramp: pick(pal, k, 'rose'), tone: 0.4, shade: 0.4, rim: 0.4 });
  const dx = w * 0.32;
  add({ name: 'Door', type: 'path', pts: archPts(dx - 9, -34, dx + 9, 0, 10), soft: false, ramp: pick(pal, q.door ?? 'door', 'sky'), tone: 0.6, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd() });
  add({ name: 'Door knob', type: 'ellipse', e: { cx: dx + 5, cy: -15, rx: 1.4, ry: 1.4 }, ramp: pick(pal, 'paint2', 'butter'), tone: 0.4, gloss: 0.6 });
  add({ name: 'Heart window', type: 'path', pts: heartPts(dx, -25, 6), sharp: [0, 8], ...(night ? { color: '#fff0c8' } : { ramp: pick(pal, 'glass', 'sky'), tone: 0.3 }), gloss: 0.5, shade: 0.3 });
  add({ name: 'Step', type: 'path', pts: rrect(dx - 12, -3, dx + 12, 0, 1.2), soft: false, ramp: pick(pal, 'stone', 'stone'), tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.3 });
  if (o.season === 'winter') snowOn(add, r, [[-w - 4, -h - 8.4], [-w * 0.4 + lean, -h - 22.6], [w * 0.3 + lean, -h - 20.6], [w + 6 + lean, -h - 6.4]], { ramp: snowR(pal), th: 3, drips: 2 });
  if (night) {
    halo(add, -w * 0.45, -h * 0.68, 12, '#fff0c8', 0.8);
    data.glow = wins.map(([x, y]) => glowAt(x, y, 46, '#ffe6b8', 0.32, 0.03));
  }
  return finish(data, { tags: ['house', 'building', 'silly'] });
}

// An ice cream cone kiosk: the cone its walls (a waffle), the scoop its roof with a cherry on top, a serving window.
export function coneKiosk(seed, q, o, pal) {
  const Sc = pick(pal, q.scoop ?? 'bloom', 'rose');
  const { data, add, r, sd } = start(seed, q.name ?? 'Ice cream cone kiosk', { cat: 'Kiosks', main: 'oak', accent: Sc });
  const night = o.night;
  add({ name: 'Base', type: 'path', pts: rrect(-16, -5, 16, 0, 2), soft: false, ramp: pick(pal, 'stone', 'stone'), tone: 0.9, shade: 0.5, rim: 0.4 });
  const cone = add({ name: 'Cone', type: 'path', pts: [[-12, -4], [-26, -62], [26, -62], [12, -4]], soft: false, ramp: 'oak', tone: 0.55, shade: 0.6, rim: 0.45, texture: 'weave', seed: sd() });
  add({ name: 'Window', type: 'path', pts: rrect(-13, -46, 13, -28, 3), soft: false, ...(night ? { color: '#ffe9c8' } : { ramp: 'oak', tone: 2.6 }), shade: 0.3, clip: cone.id });
  add({ name: 'Counter', type: 'path', pts: rrect(-15, -29, 15, -26, 1), soft: false, ramp: 'cream', tone: 0.2, shade: 0.4, rim: 0.5, cast: 0.45 });
  pict(add, 'icecream', -6, -34.6, 9, { ramp2: Sc, ramp3: pick(pal, 'paint3', 'sky'), tone: 0.35 });
  add({ name: 'Scoop roof', type: 'path', pts: [[-30, -58], [-31, -68], [-24, -79], [-10, -86], [6, -86], [22, -80], [30, -69], [30, -58], [22, -55], [14, -59], [4, -54], [-6, -59], [-16, -55], [-24, -59]], sharp: [0, 7], ramp: Sc, tone: 0.45, shade: 0.55, rim: 0.55, gloss: 0.35, cast: 0.5 });
  add({ name: 'Drip', type: 'path', pts: [[8, -56], [10, -48], [12.6, -46.6], [14, -55]], ramp: Sc, tone: 0.5, shade: 0.4, rim: 0.4, gloss: 0.3, cast: 0.35 });
  add({ name: 'Cherry', type: 'ellipse', e: { cx: -2, cy: -91, rx: 5, ry: 5 }, ramp: pick(pal, 'paint', 'coral'), tone: 0.45, shade: 0.5, rim: 0.55, gloss: 0.65, cast: 0.35 });
  add({ name: 'Stalk', type: 'line', pts: [[-1, -95.6], [2, -101], [6, -102]], ramp: pick(pal, 'leaf', 'leaf'), tone: 0.9, w: 1.2 });
  for (const [x, y, c] of [[-16, -72, 'paint2'], [-4, -78, 'paint3'], [12, -74, 'paint2'], [20, -66, 'paint3']]) add({ name: 'Sprinkle', type: 'path', pts: turnPts(capsule(x - 2.4, y - 0.8, x + 2.4, y + 0.8), r.range(-50, 50), x, y), ramp: pick(pal, c, 'butter'), tone: 0.3, shade: 0.3 });
  add({ name: 'Sign', type: 'path', pts: rrect(-14, -21, 14, -13, 2), soft: false, ramp: 'cream', tone: 0.15, shade: 0.4, rim: 0.4, cast: 0.3 });
  word(add, q.word ?? 'YUM', 0, -17, 5, { ramp: Sc, tone: 0.9, w: 1 });
  if (o.season === 'winter') snowOn(add, r, [[-31, -68], [-24, -79.6], [-10, -86.6], [6, -86.6], [22, -80.6], [30, -69]], { ramp: snowR(pal), th: 2.6 });
  if (night) {
    halo(add, 0, -37, 18, '#ffe9c8', 0.8);
    data.glow = [glowAt(0, -37, 70, '#ffe6c0', 0.42, 0.03)];
  }
  return finish(data, { tags: ['ice cream', 'shop', 'silly'] });
}

// A giant teacup used as a planter, on its saucer, flowers spilling out (they change with the seasons).
export function teacupPlanter(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint3', 'sky');
  const { data, add, r, sd } = start(seed, q.name ?? 'Teacup planter', { cat: 'Plants', main: C, accent: pick(pal, 'bloom', 'rose') });
  const season = o.season;
  add({ name: 'Saucer', type: 'path', pts: [[-22, -1], [-20, -4.4], [20, -4.4], [22, -1], [14, 0], [-14, 0]], ramp: C, tone: 0.6, shade: 0.5, rim: 0.55, gloss: 0.4 });
  const pp = { leaf: pick(pal, 'leaf', 'leaf'), leaf2: pick(pal, 'leaf2', 'moss'), bloom: pick(pal, 'bloom', 'rose'), bloom2: pick(pal, 'paint2', 'butter'), autumn: pick(pal, 'autumn', 'peach'), snow: snowR(pal) };
  plant(add, r, { x: -4, y: -26, kind: 'shrub', s: 22, pal: pp, season, sd: sd() });
  plant(add, r, { x: 7, y: -26, kind: season === 'winter' ? 'grass' : 'tulips', s: 14, pal: season === 'autumn' ? { ...pp, bloom: pp.autumn } : pp, season, sd: sd() });
  add({ name: 'Handle', type: 'line', pts: arc(18, -16, 6, 6.4, -80, 80, 8), ramp: C, tone: 0.6, w: 3 });
  const cup = add({ name: 'Cup', type: 'path', pts: [[-17, -26], [17, -26], [15, -14], [9, -6], [-9, -6], [-15, -14]], sharp: [0, 1], ramp: C, tone: 0.45, shade: 0.55, rim: 0.55, gloss: 0.5 });
  add({ name: 'Cup band', type: 'line', pts: [[-17, -21.4], [17, -21.4]], ramp: pick(pal, 'paint2', 'butter'), tone: 0.4, w: 1.6, clip: cup.id });
  pict(add, 'heart', 0, -14.6, 7, { ramp2: pick(pal, 'paint', 'coral'), tone: 0.45 });
  add({ name: 'Rim', type: 'path', pts: rrect(-18, -27.6, 18, -25, 1.2), soft: false, ramp: C, tone: 0.3, shade: 0.4, rim: 0.6, gloss: 0.4, cast: 0.35 });
  if (season === 'winter') snowOn(add, r, [[-18, -28], [0, -28.4], [18, -28]], { ramp: snowR(pal), th: 1.6, drips: 0 });
  return finish(data, { tags: ['plants', 'flowers', 'silly'] });
}

// A rack of pogo sticks (a goofy kind of parking): two posts, a rail, three pogos in their own colours.
export function pogoRack(seed, q, o, pal) {
  const M = pick(pal, 'metal', 'slate');
  const { data, add, r } = start(seed, q.name ?? 'Pogo stick rack', { cat: 'Bikes', main: M, accent: pick(pal, 'paint', 'coral') });
  add({ name: 'Base rail', type: 'path', pts: rrect(-24, -3, 24, 0, 1.2), soft: false, ramp: M, tone: 1.1, shade: 0.4, rim: 0.4 });
  for (const x of [-22, 22]) add({ name: 'Post', type: 'path', pts: rrect(x - 1.6, -30, x + 1.6, -2, 0.8), soft: false, ramp: M, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.3 });
  add({ name: 'Top rail', type: 'path', pts: rrect(-24, -31, 24, -27.6, 1.4), soft: false, ramp: M, tone: 0.8, shade: 0.45, rim: 0.5, gloss: 0.3, cast: 0.35 });
  const cols = [pick(pal, 'paint', 'coral'), pick(pal, 'paint2', 'butter'), pick(pal, 'paint3', 'sky')];
  [-12, 0, 12].forEach((x, i) => {
    const tilt = (i - 1) * 4 + r.range(-2, 2);
    const T = (pts) => turnPts(pts, tilt, x, 0);
    add({ name: 'Pogo pole', type: 'path', pts: T(rrect(x - 1.4, -44, x + 1.4, -6, 0.6)), soft: false, ramp: cols[i], tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.4 });
    add({ name: 'Handlebar', type: 'path', pts: T(capsule(x - 6, -46, x + 6, -42.6)), ramp: 'iron', tone: 1.2, shade: 0.4, rim: 0.4 });
    const zig = [];
    for (let k = 0; k <= 6; k++) zig.push([x + (k % 2 ? -2.6 : 2.6), -20 + k * 2]);
    add({ name: 'Spring', type: 'line', pts: T(zig), soft: false, ramp: pick(pal, 'steel', 'slate'), tone: 0.5, w: 1.2 });
    add({ name: 'Foot pegs', type: 'path', pts: T(rrect(x - 5.4, -10, x + 5.4, -8, 0.8)), soft: false, ramp: 'iron', tone: 1.1, shade: 0.4 });
    add({ name: 'Tip', type: 'path', pts: T(capsule(x - 1.8, -7, x + 1.8, -2)), ramp: 'iron', tone: 1.5, shade: 0.4 });
  });
  if (o.season === 'winter') snowOn(add, r, [[-24, -31], [0, -31.4], [24, -31]], { ramp: snowR(pal), th: 1.4, drips: 0 });
  return finish(data, { tags: ['bounce', 'silly', 'play'] });
}

// A coin-operated rocket ride (it rocks gently): a chubby rocket on a round base, fins, a porthole, a coin box.
export function rocketRide(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint', 'coral');
  const C2 = pick(pal, q.paint2 ?? 'paint3', 'sky');
  const { data, add, r } = start(seed, q.name ?? 'Rocket ride', { cat: 'Rides', main: C, accent: C2 });
  const night = o.night;
  add({ name: 'Base', type: 'path', pts: [[-22, 0], [-20, -6], [20, -6], [22, 0]], soft: false, ramp: pick(pal, 'metal', 'slate'), tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.3 });
  add({ name: 'Coin box', type: 'path', pts: rrect(14, -16, 22, -6, 1.4), soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.5, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 });
  add({ name: 'Coin slot', type: 'line', pts: [[18, -14], [18, -10]], ramp: 'iron', tone: 2, w: 0.9 });
  const n0 = data.shapes.length;
  const T = (pts) => turnPts(pts, -10, 0, -8);
  add({ name: 'Back fin', type: 'path', pts: T([[-6, -14], [-14, -8], [-12, -22], [-4, -26]]), sharp: [1], ramp: C2, tone: 0.6, shade: 0.5, rim: 0.5, cast: 0.3 });
  add({ name: 'Rocket', type: 'path', pts: T([[-8, -8], [-9.6, -24], [-6, -40], [0, -50], [6, -40], [9.6, -24], [8, -8]]), sharp: [0, 3, 6], ramp: C, tone: 0.5, shade: 0.6, rim: 0.6, gloss: 0.5 });
  add({ name: 'Band', type: 'path', pts: T(rrect(-9.8, -22, 9.8, -18.4, 0.6)), soft: false, ramp: C2, tone: 0.5, shade: 0.4, rim: 0.4 });
  add({ name: 'Porthole rim', type: 'ellipse', e: { cx: -1.6, cy: -32, rx: 5, ry: 5 }, ramp: pick(pal, 'chrome', 'slate'), tone: 0.4, gloss: 0.5, shade: 0.4 });
  add({ name: 'Porthole', type: 'ellipse', e: { cx: -1.6, cy: -32, rx: 3.6, ry: 3.6 }, ...(night ? { color: '#e8f8ff' } : { ramp: pick(pal, 'glass', 'sky'), tone: 0.3 }), gloss: 0.6, shade: 0.3 });
  add({ name: 'Front fin', type: 'path', pts: T([[4, -14], [14, -6], [13, -20], [6, -26]]), sharp: [1], ramp: C2, tone: 0.45, shade: 0.5, rim: 0.55, cast: 0.4 });
  add({ name: 'Seat', type: 'path', pts: T(capsule(-5, -16, 5, -12)), ramp: pick(pal, 'paint2', 'butter'), tone: 0.5, shade: 0.4, rim: 0.4, cast: 0.3 });
  add({ name: 'Flame', type: 'path', pts: T([[-5, -8], [0, 0], [5, -8], [2, -6], [0, -9], [-2, -6]]), sharp: [1], ramp: pick(pal, 'paint2', 'butter'), tone: 0.3, shade: 0.3, rim: 0.4 });
  add({ name: 'Nose star', type: 'path', pts: starPts(T([[0, -46]])[0][0], T([[0, -46]])[0][1], 2.4, 1.1, 5, -90), ramp: pick(pal, 'paint2', 'butter'), tone: 0.3, shade: 0.3 });
  const parts = data.shapes.slice(n0).map((s) => s.id);
  if (night) data.glow = [glowAt(-1, -32, 30, '#e0f4ff', 0.3, 0)];
  void r;
  return finish(data, { moves: { kind: 'bob', parts, amp: 1.6, period: 1.4 }, tags: ['ride', 'play', 'coins'] });
}

// A pinwheel on a tall striped post (it turns in the wind): four bright blades round a hub.
export function pinwheelStand(seed, q, o, pal) {
  const cols = [pick(pal, 'paint', 'coral'), pick(pal, 'paint2', 'butter'), pick(pal, 'paint3', 'sky'), pick(pal, 'bloom', 'rose')];
  const { data, add, r } = start(seed, q.name ?? 'Pinwheel post', { cat: 'Silly things', main: pick(pal, 'metal', 'slate'), accent: cols[0] });
  const h = round(q.h ?? 64);
  add({ name: 'Foot', type: 'path', pts: rrect(-6, -3, 6, 0, 1.2), soft: false, ramp: pick(pal, 'metal', 'slate'), tone: 1, shade: 0.4, rim: 0.4 });
  const p = add({ name: 'Post', type: 'path', pts: rrect(-1.8, -h, 1.8, -2, 0.8), soft: false, ramp: 'cream', tone: 0.2, shade: 0.5, rim: 0.5 });
  for (let y = -h + 4; y < -4; y += 7) add({ name: 'Post stripe', type: 'line', pts: [[-2, y + 2], [2, y - 1]], ramp: cols[0], tone: 0.5, w: 2.2, clip: p.id });
  const n0 = data.shapes.length;
  const cx = 0;
  const cy = -h - 2;
  for (let i = 0; i < 4; i++) {
    const a = i * 90 + 20;
    add({ name: 'Blade', type: 'path', pts: turnPts([[0, 0], [14, -2], [10, 8]], a, 0, 0).map(([x, y]) => [cx + x, cy + y]), sharp: [0, 1], ramp: cols[i], tone: 0.45, shade: 0.5, rim: 0.5, gloss: 0.25, cast: 0.3 });
  }
  add({ name: 'Hub', type: 'ellipse', e: { cx, cy, rx: 2.6, ry: 2.6 }, ramp: pick(pal, 'paint2', 'butter'), tone: 0.3, shade: 0.4, gloss: 0.6 });
  const parts = data.shapes.slice(n0).map((s) => s.id);
  void r;
  return finish(data, { moves: { kind: 'turn', pivot: [cx, cy], parts, blades: 4, speed: 2 }, tags: ['wind', 'toy', 'silly'] });
}

// A lollipop tree: a giant lollipop on a little mound, its swirl, a ribbon bow; snow on it in winter.
export function lollipopTree(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'bloom', 'rose');
  const { data, add, r } = start(seed, q.name ?? 'Lollipop tree', { cat: 'Trees', main: C, accent: 'cream' });
  const h = round(q.h ?? 62);
  add({ name: 'Mound', type: 'path', pts: lumpPts(r, 0, -1, 15, 4, 0.08, 12, 0.4), ramp: o.season === 'winter' ? snowR(pal) : pick(pal, 'leaf', 'leaf'), tone: o.season === 'winter' ? 0.2 : 0.8, shade: 0.5, rim: 0.45, texture: 'leaves', seed: 5 });
  const st = add({ name: 'Stick', type: 'path', pts: rrect(-1.8, -h + 10, 1.8, -2, 0.8), soft: false, ramp: 'cream', tone: 0.15, shade: 0.5, rim: 0.4 });
  for (let y = -h + 14; y < -6; y += 8) add({ name: 'Stick stripe', type: 'line', pts: [[-2, y + 1.6], [2, y - 1.6]], ramp: pick(pal, q.paint ?? 'bloom', 'rose'), tone: 0.5, w: 1.6, clip: st.id });
  if (o.season !== 'winter') for (const [x, k] of [[-9, 'paint2'], [10, 'paint3']]) {
    add({ name: 'Flower stem', type: 'line', pts: [[x, -1], [x + 0.6, -6]], ramp: pick(pal, 'leaf', 'leaf'), tone: 1, w: 0.9 });
    add({ name: 'Little flower', type: 'path', pts: starPts(x + 0.6, -7.4, 2.4, 1.2, 5, r.range(0, 60)), ramp: pick(pal, k, 'butter'), tone: 0.35, shade: 0.4, rim: 0.4 });
  }
  const d = add({ name: 'Lolly', type: 'ellipse', e: { cx: 0, cy: -h, rx: 17, ry: 17 }, ramp: C, tone: 0.5, shade: 0.55, rim: 0.55, gloss: 0.5 });
  add({ name: 'Swirl', type: 'line', pts: Array.from({ length: 30 }, (_, i) => {
    const a = i * 0.55;
    const rr = 1 + i * 0.52;
    return [cos(a) * rr, -h + sin(a) * rr];
  }), ramp: q.swirl ? pick(pal, q.swirl, 'cream') : 'cream', tone: 0.1, w: 2.6, clip: d.id });
  add({ name: 'Shine', type: 'path', pts: [[-12, -h - 4], [-8, -h - 12], [-4, -h - 13], [-8, -h - 8]], color: '#ffffff', flat: true, alpha: 0.55, outline: false, clip: d.id });
  add({ name: 'Bow', type: 'path', pts: [[0, -h + 16], [-6, -h + 12.6], [-5.6, -h + 20], [0, -h + 16.6], [5.6, -h + 20], [6, -h + 12.6]], sharp: [0, 3], ramp: pick(pal, 'paint3', 'sky'), tone: 0.45, shade: 0.4, rim: 0.5, cast: 0.4 });
  if (o.season === 'winter') snowOn(add, r, arc(0, -h, 17, 17, 210, 330, 7), { ramp: snowR(pal), th: 2.6 });
  return finish(data, { moves: o.season === 'winter' ? undefined : { kind: 'sway', pivot: [0, 0], amount: 0.05, period: 2.2 }, tags: ['tree', 'sweet', 'silly'] });
}

// A gift-box shop: the building a present, ribbon bands round it and a huge bow on top; a door and windows. Night lit.
export function giftShop(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint3', 'sky');
  const Rb = pick(pal, q.ribbon ?? 'paint', 'coral');
  const { data, add, r, sd } = start(seed, q.name ?? 'Gift-box shop', { cat: 'Buildings', main: C, accent: Rb });
  const night = o.night;
  const w = 44;
  const h = 84;
  add({ name: 'Box', type: 'path', pts: rrect(-w, -h, w, 0, 3), soft: false, ramp: C, tone: 0.7, shade: 0.55, rim: 0.5, texture: 'speckle', seed: sd() });
  add({ name: 'Lid', type: 'path', pts: rrect(-w - 4, -h - 10, w + 4, -h + 2, 3), soft: false, ramp: C, tone: 0.5, shade: 0.5, rim: 0.55, cast: 0.45 });
  add({ name: 'Ribbon', type: 'path', pts: rrect(-6, -h - 10, 6, 0, 0.6), soft: false, ramp: Rb, tone: 0.5, shade: 0.5, rim: 0.5, gloss: 0.3 });
  add({ name: 'Ribbon band', type: 'path', pts: rrect(-w, -h * 0.62, w, -h * 0.62 + 10, 0.6), soft: false, ramp: Rb, tone: 0.55, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.3 });
  add({ name: 'Bow loop', type: 'path', pts: [[0, -h - 10], [-10, -h - 30], [-26, -h - 26], [-22, -h - 12], [0, -h - 10]], ramp: Rb, tone: 0.45, shade: 0.55, rim: 0.55, gloss: 0.35, cast: 0.4 });
  add({ name: 'Bow loop', type: 'path', pts: [[0, -h - 10], [10, -h - 30], [26, -h - 26], [22, -h - 12], [0, -h - 10]], ramp: Rb, tone: 0.55, shade: 0.55, rim: 0.5, gloss: 0.35, cast: 0.4 });
  add({ name: 'Bow knot', type: 'ellipse', e: { cx: 0, cy: -h - 13, rx: 6, ry: 5 }, ramp: Rb, tone: 0.4, shade: 0.5, rim: 0.55, gloss: 0.4, cast: 0.4 });
  for (const x of [-w * 0.6, w * 0.6]) {
    add({ name: 'Window frame', type: 'path', pts: rrect(x - 11, -h * 0.5, x + 11, -h * 0.5 + 20, 2.4), soft: false, ramp: 'cream', tone: 0.2, shade: 0.4, rim: 0.4, cast: 0.3 });
    glass(add, rrect(x - 8.6, -h * 0.5 + 2.4, x + 8.6, -h * 0.5 + 17.6, 1.6), { ramp: pick(pal, 'glass', 'sky'), night, tone: 0.55, name: 'Window' });
  }
  add({ name: 'Door', type: 'path', pts: archPts(-9, -30, 9, 0, 10), soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.5, shade: 0.55, rim: 0.45 });
  add({ name: 'Door star', type: 'path', pts: starPts(0, -19, 4, 2, 5, -90), ...(night ? { color: '#fff0c8' } : { ramp: 'cream', tone: 0.2 }), shade: 0.3 });
  add({ name: 'Sign', type: 'path', pts: rrect(-20, -h * 0.62 + 1, 20, -h * 0.62 + 9, 1.6), soft: false, ramp: 'cream', tone: 0.15, shade: 0.4, rim: 0.4, cast: 0.3 });
  word(add, q.word ?? 'GIFTS', 0, -h * 0.62 + 5, 5, { ramp: Rb, tone: 0.9, w: 1 });
  if (o.season === 'winter') snowOn(add, r, [[-w - 4, -h - 10], [-w / 2, -h - 10.4], [-8, -h - 10.4]], { ramp: snowR(pal), th: 2.4 });
  if (night) {
    halo(add, 0, -20, 14, '#fff0c8', 0.8);
    data.glow = [glowAt(-w * 0.6, -h * 0.4, 50, '#ffe8c0', 0.34, 0.03), glowAt(w * 0.6, -h * 0.4, 50, '#ffe8c0', 0.34, 0.03)];
  }
  return finish(data, { tags: ['shop', 'gifts', 'building', 'silly'] });
}

// A bubble machine on a little tripod: a box with a wand wheel that turns, a few bubbles floating off.
export function bubbleMachine(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint3', 'sky');
  const { data, add, r } = start(seed, q.name ?? 'Bubble machine', { cat: 'Silly things', main: C, accent: 'cream' });
  for (const [a, b] of [[[-2, -24], [-10, 0]], [[2, -24], [10, 0]], [[0, -24], [1, 0]]]) add({ name: 'Leg', type: 'line', pts: [a, b], ramp: pick(pal, 'metal', 'slate'), tone: 1, w: 1.4 });
  add({ name: 'Box', type: 'path', pts: rrect(-11, -38, 11, -23, 3), soft: false, ramp: C, tone: 0.6, shade: 0.55, rim: 0.55, gloss: 0.35 });
  add({ name: 'Grille', type: 'path', pts: rrect(-8, -35, 0, -26, 1.6), soft: false, ramp: C, tone: 1.6, shade: 0.3, texture: 'weave', seed: 3 });
  add({ name: 'Bottle', type: 'path', pts: [[4, -38], [4, -44], [5.6, -46], [7.4, -46], [9, -44], [9, -38]], sharp: [0, 5], ramp: pick(pal, 'bloom', 'rose'), tone: 0.4, shade: 0.4, gloss: 0.5, cast: 0.3 });
  const n0 = data.shapes.length;
  add({ name: 'Wand wheel', type: 'line', pts: arc(14, -31, 6, 6, 0, 360, 16), ramp: pick(pal, 'paint2', 'butter'), tone: 0.4, w: 1.6 });
  for (let i = 0; i < 4; i++) add({ name: 'Wand', type: 'line', pts: arc(14 + cos(i * PI / 2) * 6, -31 + sin(i * PI / 2) * 6, 2.2, 2.2, 0, 360, 8), ramp: pick(pal, 'paint2', 'butter'), tone: 0.3, w: 0.9 });
  const parts = data.shapes.slice(n0).map((s) => s.id);
  for (const [x, y, rr] of [[26, -42, 4.4], [34, -54, 3.4], [22, -62, 5]]) {
    add({ name: 'Bubble', type: 'ellipse', e: { cx: x, cy: y, rx: rr, ry: rr }, ramp: pick(pal, 'glass', 'sky'), tone: 0.15, shade: 0.2, rim: 0.7, gloss: 0.7, alpha: 0.7 });
  }
  void r;
  return finish(data, { moves: { kind: 'spin', pivot: [14, -31], parts, speed: 1.4 }, tags: ['bubbles', 'toy', 'silly'] });
}

// A giant donut on a pole (a shop's sign): icing, sprinkles, and bulbs round it that light up at night.
export function donutSign(seed, q, o, pal) {
  const M = pick(pal, 'metal', 'slate');
  const { data, add, r } = start(seed, q.name ?? 'Giant donut sign', { cat: 'Signs', main: M, accent: pick(pal, 'bloom', 'rose') });
  const night = o.night;
  const h = round(q.h ?? 66);
  add({ name: 'Foot', type: 'path', pts: rrect(-7, -3, 7, 0, 1.2), soft: false, ramp: M, tone: 1, shade: 0.4, rim: 0.4 });
  add({ name: 'Pole', type: 'path', pts: rrect(-2, -h + 10, 2, -2, 1), soft: false, ramp: M, tone: 0.9, shade: 0.55, rim: 0.5, gloss: 0.3 });
  pict(add, 'donut', 0, -h, 40, { ramp: 'cream', ramp2: pick(pal, q.icing ?? 'bloom', 'rose'), ramp3: pick(pal, 'paint3', 'sky'), dough: 'oak', back: 'sky', backTone: 0.4, tone: 0.4, shade: 0.5, rim: 0.5 });
  for (const [i, a] of [210, 270, 330, 30, 150].entries()) {
    const x = cos(a * DEG) * 22;
    const y = -h + sin(a * DEG) * 17;
    add({ name: 'Bulb', type: 'ellipse', e: { cx: x, cy: y, rx: 1.6, ry: 1.6 }, ...(night ? { color: '#fff6d0', flat: true } : { ramp: pick(pal, 'paint2', 'butter'), tone: 0.35 }), gloss: 0.6, shade: 0.3 });
    void i;
  }
  if (o.season === 'winter') snowOn(add, r, arc(0, -h + 1.4, 19, 15, 205, 335, 8), { ramp: snowR(pal), th: 2.4 });
  if (night) {
    halo(add, 0, -h, 24, '#ffe0f0', 0.7);
    data.glow = [glowAt(0, -h, 80, '#ffd8ec', 0.42, 0.06)];
  }
  return finish(data, { tags: ['sign', 'sweet', 'silly'] });
}

// A café table under a striped umbrella (it sways), two little curly chairs.
export function umbrellaTable(seed, q, o, pal) {
  const U = pick(pal, q.cloth ?? 'cloth', 'coral');
  const U2 = pick(pal, 'cloth2', 'cream');
  const M = pick(pal, 'metal', 'slate');
  const { data, add, r } = start(seed, q.name ?? 'Umbrella table', { cat: 'Tables', main: M, accent: U });
  for (const sx of [-1, 1]) {
    const x = sx * 19;
    add({ name: 'Chair back', type: 'line', pts: [[x + sx * 4, -26], [x + sx * 6, -18], [x + sx * 5, -12]], ramp: M, tone: 0.9, w: 1.6 });
    add({ name: 'Chair curl', type: 'line', pts: arc(x + sx * 4, -28, 2.4, 2.4, 0, 300, 8), ramp: M, tone: 0.9, w: 1.2 });
    add({ name: 'Chair seat', type: 'path', pts: capsule(x - 6, -13.4, x + 6, -10.4), ramp: pick(pal, sx < 0 ? 'paint2' : 'paint3', 'butter'), tone: 0.5, shade: 0.5, rim: 0.5, cast: 0.35 });
    add({ name: 'Chair legs', type: 'line', pts: [[x - 4.6, 0], [x - 3.6, -11], [x + 3.6, -11], [x + 4.6, 0]], ramp: M, tone: 1.1, w: 1.2 });
  }
  add({ name: 'Table leg', type: 'path', pts: rrect(-1.6, -18, 1.6, -1, 0.6), soft: false, ramp: M, tone: 1, shade: 0.5, rim: 0.4 });
  add({ name: 'Table foot', type: 'path', pts: [[-8, 0], [-6, -2.4], [6, -2.4], [8, 0]], soft: false, ramp: M, tone: 1, shade: 0.4 });
  add({ name: 'Table top', type: 'path', pts: rrect(-12, -20, 12, -17, 1.4), soft: false, ramp: 'cream', tone: 0.2, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.4 });
  add({ name: 'Cup', type: 'path', pts: [[-6, -20], [-6.6, -24.6], [-2, -24.6], [-2.6, -20]], soft: false, ramp: pick(pal, 'paint', 'coral'), tone: 0.5, shade: 0.4, rim: 0.4, cast: 0.3 });
  const n0 = data.shapes.length;
  add({ name: 'Umbrella pole', type: 'path', pts: rrect(-0.9, -62, 0.9, -20, 0.4), soft: false, ramp: M, tone: 0.9 });
  const can = add({ name: 'Canopy', type: 'path', pts: [[-30, -52], [-24, -58], [-12, -63], [0, -65], [12, -63], [24, -58], [30, -52], [22, -53.6], [15, -51.6], [7.6, -53.6], [0, -51.6], [-7.6, -53.6], [-15, -51.6], [-22, -53.6]], sharp: [0, 6], ramp: U, tone: 0.6, shade: 0.55, rim: 0.5, cast: 0.5 });
  for (const [a, b] of [[-22, -12], [-2, 8], [18, 28]]) add({ name: 'Stripe', type: 'path', pts: [[0, -67], [a, -50], [b, -50]], soft: false, ramp: U2, tone: 0.2, shade: 0.5, rim: 0.3, clip: can.id });
  add({ name: 'Finial', type: 'ellipse', e: { cx: 0, cy: -66, rx: 1.6, ry: 1.6 }, ramp: pick(pal, 'paint2', 'butter'), tone: 0.4, gloss: 0.5 });
  const parts = data.shapes.slice(n0).map((s) => s.id);
  if (o.season === 'winter') snowOn(add, r, [[-24, -58.4], [-12, -63.6], [0, -65.6], [12, -63.6], [24, -58.4]], { ramp: snowR(pal), th: 2.2 });
  return finish(data, { moves: { kind: 'sway', pivot: [0, -20], parts, amount: 0.08, period: 1.9 }, tags: ['sit', 'eat', 'cafe'] });
}

// A candy-striped clock tower: wobbly sides, a round clock face (marks, hands), a striped cone roof, a flag.
// Night: its face glows.
export function clockTower(seed, q, o, pal) {
  const C = pick(pal, q.wall ?? 'wall', 'cream');
  const Rf = pick(pal, q.roof ?? 'paint', 'coral');
  const { data, add, r, sd } = start(seed, q.name ?? 'Clock tower', { cat: 'Clocks', main: C, accent: Rf });
  const night = o.night;
  const h = round(q.h ?? 110);
  add({ name: 'Tower', type: 'path', pts: [[-16, 0], [-18, -h * 0.3], [-14, -h * 0.65], [-17, -h], [17, -h], [14, -h * 0.65], [18, -h * 0.3], [16, 0]], sharp: [0, 7], ramp: C, tone: 0.7, shade: 0.55, rim: 0.45, texture: 'bricks', seed: sd() });
  add({ name: 'Door', type: 'path', pts: archPts(-6.4, -20, 6.4, 0, 8), soft: false, ramp: pick(pal, 'door', 'sky'), tone: 0.6, shade: 0.5, rim: 0.4 });
  add({ name: 'Little window', type: 'path', pts: archPts(-4, -h * 0.5, 4, -h * 0.5 + 10, 6), soft: false, ...(night ? { color: '#fff0c8' } : { ramp: pick(pal, 'glass', 'sky'), tone: 0.5 }), shade: 0.3, gloss: 0.4 });
  const cy = -h + 16;
  add({ name: 'Clock rim', type: 'ellipse', e: { cx: 0, cy, rx: 12, ry: 12 }, ramp: pick(pal, 'paint2', 'butter'), tone: 0.45, shade: 0.5, rim: 0.55, gloss: 0.4, cast: 0.35 });
  add({ name: 'Clock face', type: 'ellipse', e: { cx: 0, cy, rx: 9.6, ry: 9.6 }, ...(night ? { color: '#fff6e0' } : { ramp: 'cream', tone: 0.1 }), shade: 0.2, gloss: 0.3 });
  for (const a of [0, 90, 180, 270]) add({ name: 'Mark', type: 'line', pts: [[cos(a * DEG) * 7.2, cy + sin(a * DEG) * 7.2], [cos(a * DEG) * 8.6, cy + sin(a * DEG) * 8.6]], ramp: Rf, tone: 0.8, w: 1.4 });
  add({ name: 'Hand', type: 'line', pts: [[0, cy], [4, cy - 3]], ramp: Rf, tone: 1.2, w: 1.4 });
  add({ name: 'Hand', type: 'line', pts: [[0, cy], [-1, cy - 7]], ramp: Rf, tone: 1.2, w: 1 });
  const roof = add({ name: 'Cone roof', type: 'path', pts: [[-22, -h + 2], [-2, -h - 40], [2, -h - 40], [22, -h + 2], [0, -h - 2]], sharp: [0, 3], ramp: Rf, tone: 0.55, shade: 0.55, rim: 0.5, gloss: 0.25, cast: 0.45 });
  for (let i = 0; i < 4; i++) add({ name: 'Roof stripe', type: 'line', pts: [[-24, -h + 2 - i * 10], [24, -h - 8 - i * 10]], ramp: 'cream', tone: 0.1, w: 3, clip: roof.id });
  add({ name: 'Flag pole', type: 'line', pts: [[0, -h - 40], [0, -h - 54]], ramp: pick(pal, 'metal', 'slate'), tone: 1, w: 1 });
  add({ name: 'Flag', type: 'path', pts: [[0.6, -h - 54], [12, -h - 50.6], [0.6, -h - 47]], soft: false, ramp: pick(pal, 'paint3', 'sky'), tone: 0.45, shade: 0.4, rim: 0.4, texture: 'folds', seed: 3 });
  if (o.season === 'winter') snowOn(add, r, [[-22, -h + 1.6], [-10, -h - 20], [0, -h - 39], [10, -h - 20], [22, -h + 1.6]], { ramp: snowR(pal), th: 2.2, drips: 2 });
  if (night) {
    halo(add, 0, cy, 18, '#fff0c8', 0.8);
    data.glow = [glowAt(0, cy, 70, '#fff0c8', 0.4, 0)];
  }
  return finish(data, { tags: ['time', 'landmark', 'silly'] });
}
