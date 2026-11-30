// The City life pack's vehicles as props (docs/library.md, pack 12): parked cars (bubble, hatch, mini, wagon; a taxi
// with its roof sign), the city bus, a delivery van, food trucks with a giant goofy something on the roof, mopeds
// and bicycles, and the street food cart under its striped umbrella. Seen from the side, facing right, standing on
// their wheels; round, friendly, chunky. Each drawer is `(seed, q, o, pal)` (kitstreet.js says how).
import { start, finish, rrect, rtop, arc, capsule, starPts, ribbon, tube, glass, wheel, halo, glowAt, snowOn, word, pict, lumpPts, turnPts } from './kit.js';

const { round, max, min } = Math;
const pick = (pal, k, d) => pal[k] ?? d;
const LIT = '#ffe2a0';

// The car bodies, facing right (x forward, y up negative), ground at 0: [body outline (its first and last points
// the bottom corners), window outline, wheel xs, pillar xs, roof line for snow, length].
const BODIES = {
  bubble: {
    body: [[-31, -4.5], [-33, -11], [-31.5, -18.4], [-26, -25.4], [-16, -30.2], [-4, -31.6], [6.4, -30], [13, -25], [17.2, -19.6], [26, -17.2], [31.6, -14], [33, -9], [32, -4.5]],
    win: [[-24.6, -18.6], [-22, -23.6], [-14.6, -27.8], [-4, -29], [5.6, -27.6], [11.2, -22.8], [14.2, -18.6]],
    wheels: [-19, 20],
    pillars: [-5],
    roof: [[-25, -25.6], [-16, -30.6], [-4, -32], [6.2, -30.4], [12.6, -25.4]],
    hood: [[17.4, -19.8], [26, -17.4], [31.4, -14.2]],
    lamp: [30.4, -12.6],
  },
  hatch: {
    body: [[-30, -4.5], [-31.2, -12], [-30.6, -24.6], [-27.6, -29.6], [-6, -31], [5.6, -30.4], [13.4, -21.2], [27.6, -18.6], [31.6, -15], [32.2, -4.5]],
    win: [[-27.4, -19.6], [-26.4, -27], [-6, -28.4], [4.4, -27.8], [10.8, -19.6]],
    wheels: [-19.4, 20.6],
    pillars: [-9, -21],
    roof: [[-28.6, -29.6], [-6, -31.4], [5.6, -30.8]],
    hood: [[13.6, -21.4], [27.6, -19], [31.4, -15.2]],
    lamp: [30.8, -13.4],
  },
  mini: {
    body: [[-23, -4.5], [-24.6, -12], [-24.2, -27], [-20, -33], [-2, -34], [6, -32], [11.4, -22], [20, -19.4], [24, -15.4], [24.6, -4.5]],
    win: [[-21.4, -21], [-20.4, -29.4], [-2, -31], [5, -29.4], [9, -21]],
    wheels: [-14, 15.4],
    pillars: [-7],
    roof: [[-20.4, -33.2], [-2, -34.4], [5.8, -32.4]],
    hood: [[11.6, -22.2], [20, -19.6], [23.8, -15.6]],
    lamp: [23.2, -13.6],
  },
  wagon: {
    body: [[-37, -4.5], [-38.2, -12], [-37.4, -26], [-33, -30.6], [0, -31.6], [10, -30], [17.4, -21], [30, -18.6], [37, -14.6], [38.2, -4.5]],
    win: [[-34.6, -19.6], [-33.6, -27.6], [0, -29], [8.8, -27.6], [14.6, -19.6]],
    wheels: [-24.4, 25.4],
    pillars: [-22, -6],
    roof: [[-33, -30.8], [0, -32], [10, -30.4]],
    hood: [[17.6, -21.2], [30, -19], [36.8, -14.8]],
    lamp: [36, -13],
  },
};
// A parked car: bubble, hatch, mini or wagon, in one of the theme's paints; a taxi (`taxi`) with its checker band
// and roof sign (lit at night); a roof load (luggage, a surfboard, flowers) for fun; snow on its roof in winter.
export function car(seed, q, o, pal) {
  const style = q.style ?? 'bubble';
  const B = BODIES[style] ?? BODIES.bubble;
  const taxi = !!q.taxi;
  const C = pick(pal, taxi ? 'taxi' : q.paint ?? 'paint', 'coral');
  const T = 'iron';
  const Ch = pick(pal, 'chrome', 'slate');
  const { data, add, r } = start(seed, q.name ?? (taxi ? 'Taxi' : 'Parked car'), { cat: 'Vehicles', main: C, accent: Ch });
  const night = o.night;
  const body = add({ name: 'Body', type: 'path', pts: B.body, sharp: [0, B.body.length - 1], ramp: C, tone: 0.8, shade: 0.6, rim: 0.5, gloss: 0.4 });
  for (const wx of B.wheels) add({ name: 'Wheel arch', type: 'path', pts: [[wx - 9, -3], ...arc(wx, -6.4, 8.6, 8.4, 180, 360, 10), [wx + 9, -3]], ramp: C, tone: 2.3, shade: 0.3, clip: body.id });
  const [wx0, wy0, wx1] = [B.win[0][0], B.win[0][1], B.win[B.win.length - 1][0]];
  const g = glass(add, B.win, { ramp: pick(pal, 'glass', 'sky'), tone: 0.45, soft: true, name: 'Windows' });
  g.sharp = [0, B.win.length - 1];
  for (const px of B.pillars) add({ name: 'Pillar', type: 'path', pts: rrect(px - 1.1, wy0 - 14, px + 1.1, wy0 + 0.5, 0.4), soft: false, ramp: C, tone: 0.95, shade: 0.4, rim: 0.3, clip: g.id });
  add({ name: 'Belt line', type: 'line', pts: [[wx0 - 1, wy0 + 0.3], [wx1 + 1, wy0 + 0.3]], ramp: Ch, tone: 0.5, w: 0.8 });
  const dx = B.pillars[0];
  add({ name: 'Door seam', type: 'line', pts: [[dx, wy0 + 0.6], [dx, -8], [dx + 2, -6.6], [B.wheels[1] - 9.6, -6.6], [B.wheels[1] - 8.4, -9], [wx1 - 0.6, wy0 + 0.6]], ramp: C, tone: 2.2, w: 0.6, alpha: 0.75 });
  add({ name: 'Handle', type: 'path', pts: rrect(B.wheels[1] - 15, wy0 + 3, B.wheels[1] - 11.4, wy0 + 4.4, 0.6), soft: false, ramp: Ch, tone: 0.4, gloss: 0.5, cast: 0.3 });
  const [lx, ly] = B.lamp;
  add({ name: 'Headlight', type: 'path', pts: rrect(lx - 2, ly - 2.4, lx + 1.6, ly + 1.4, 1.4), soft: false, ...(night ? { color: '#fff6dc' } : { ramp: 'butter', tone: 0.2 }), shade: 0.3, gloss: 0.7, rim: 0.3 });
  const tx = B.body[1][0];
  add({ name: 'Tail light', type: 'path', pts: rrect(tx - 0.6, -15, tx + 1.8, -10.6, 0.8), soft: false, ramp: 'coral', tone: 0.5, gloss: 0.5, shade: 0.4 });
  const fx = B.body[B.body.length - 1][0];
  const bx = B.body[0][0];
  add({ name: 'Front bumper', type: 'path', pts: rrect(fx - 6, -7.6, fx + 2.2, -3.4, 1.6), soft: false, ramp: Ch, tone: 0.45, shade: 0.5, rim: 0.5, gloss: 0.55, cast: 0.3 });
  add({ name: 'Back bumper', type: 'path', pts: rrect(bx - 2.6, -7.6, bx + 5.4, -3.4, 1.6), soft: false, ramp: Ch, tone: 0.5, shade: 0.5, rim: 0.5, gloss: 0.55, cast: 0.3 });
  const [hx] = B.hood[0];
  add({ name: 'Mirror', type: 'path', pts: [[hx - 1.6, -19.4], [hx + 1.4, -22], [hx + 3, -20.4], [hx + 0.6, -18.2]], ramp: C, tone: 0.7, shade: 0.4, rim: 0.4, cast: 0.4 });
  for (const wx of B.wheels) wheel(add, wx, -6.4, 6.4, { tyre: T, hub: Ch });
  if (taxi) {
    const sq = 2.6;
    for (let i = 0; i < 5; i++) {
      const x = B.wheels[0] + 6 + i * sq * 2;
      add({ name: 'Checker', type: 'path', pts: rrect(x, -14.2, x + sq, -11.6, 0.2), soft: false, ramp: pick(pal, 'ink2', 'iron'), tone: 1.4, shade: 0.2, clip: body.id });
    }
    const rx = (B.roof[0][0] + B.roof[B.roof.length - 1][0]) / 2;
    const ry = Math.min(...B.roof.map((p) => p[1]));
    add({ name: 'Roof sign', type: 'path', pts: rtop(rx - 8, ry - 6.4, rx + 8, ry + 0.6, 2.4), ...(night ? { color: '#fff2c4' } : { ramp: 'cream', tone: 0.2 }), shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.35 });
    word(add, 'TAXI', rx, ry - 2.6, 3.6, { ramp: C, tone: night ? 1.6 : 1.2, w: 0.75 });
    if (night) {
      halo(add, rx, ry - 3, 12, '#fff2c4', 0.9);
      data.glow = [glowAt(rx, ry - 3, 40, '#fff0c0', 0.35, 0)];
    }
  } else {
    add({ name: 'Antenna', type: 'line', pts: [[B.roof[0][0] + 3, B.roof[0][1] + 1], [B.roof[0][0] - 2.4, B.roof[0][1] - 9]], ramp: Ch, tone: 1, w: 0.6 });
    add({ name: 'Antenna tip', type: 'ellipse', e: { cx: B.roof[0][0] - 2.4, cy: B.roof[0][1] - 9.4, rx: 0.9, ry: 0.9 }, ramp: pick(pal, 'paint2', 'butter'), tone: 0.4, gloss: 0.5 });
  }
  const load = taxi ? 'none' : q.load ?? 'none';
  const top = Math.min(...B.roof.map((p) => p[1]));
  const mid = (B.roof[0][0] + B.roof[B.roof.length - 1][0]) / 2;
  if (load === 'luggage' && o.season !== 'winter') {
    add({ name: 'Roof rack', type: 'line', pts: [[mid - 12, top - 1.2], [mid + 10, top - 1.2]], ramp: Ch, tone: 0.8, w: 1.2 });
    add({ name: 'Suitcase', type: 'path', pts: rrect(mid - 11, top - 9.4, mid - 1, top - 1.6, 1.2), soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.6, shade: 0.5, rim: 0.5, cast: 0.4 });
    add({ name: 'Strap', type: 'line', pts: [[mid - 6, top - 9.4], [mid - 6, top - 1.6]], ramp: pick(pal, 'wood', 'oak'), tone: 1.2, w: 0.9 });
    add({ name: 'Bag', type: 'path', pts: lumpPts(r, mid + 4.6, top - 5, 5.4, 3.6, 0.08, 10, top - 1.4), ramp: pick(pal, 'paint3', 'sky'), tone: 0.7, shade: 0.5, rim: 0.5, texture: 'folds', seed: 4, cast: 0.4 });
  } else if (load === 'surf' && o.season !== 'winter') {
    add({ name: 'Surfboard', type: 'path', pts: capsule(mid - 26, top - 5.6, mid + 24, top - 1.4), ramp: pick(pal, 'paint3', 'sky'), tone: 0.5, shade: 0.5, rim: 0.55, gloss: 0.4, cast: 0.4 });
    add({ name: 'Stripe', type: 'line', pts: [[mid - 20, top - 3.5], [mid + 18, top - 3.5]], ramp: pick(pal, 'paint2', 'butter'), tone: 0.3, w: 1 });
  } else if (load === 'flowers' && o.season !== 'winter') {
    add({ name: 'Crate', type: 'path', pts: rrect(mid - 9, top - 6, mid + 9, top - 0.8, 0.8), soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 0.8, shade: 0.5, rim: 0.4, texture: 'grain', seed: 6, cast: 0.4 });
    for (const [x, k] of [[-6, 0], [-1, 1], [4, 0], [8, 1]]) add({ name: 'Flower', type: 'path', pts: starPts(mid + x, top - 7.6 - (k ? 1.6 : 0), 2.8, 1.4, 5, r.range(0, 60)), ramp: k ? pick(pal, 'bloom2', 'butter') : pick(pal, 'bloom', 'rose'), tone: 0.4, shade: 0.4, rim: 0.4, cast: 0.3 });
  }
  if (o.season === 'winter') {
    snowOn(add, r, B.roof, { ramp: pick(pal, 'snow', 'cream'), th: 2.6, drips: 1 });
    snowOn(add, r, B.hood, { ramp: pick(pal, 'snow', 'cream'), th: 1.6, drips: 0 });
  }
  if (night && !taxi) data.glow = [glowAt(lx + 6, ly, 36, '#fff6dc', 0.25, 0)];
  return finish(data, { tags: ['car', 'parked', 'road'] });
}

// The city bus: a long round body in two colours, a row of windows, two doors, its route sign, an advert between the
// wheels. Night: windows and route sign lit.
export function cityBus(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint2', 'butter');
  const C2 = pick(pal, q.paint2 ?? 'paint', 'coral');
  const Ch = pick(pal, 'chrome', 'slate');
  const { data, add, r, sd } = start(seed, q.name ?? 'City bus', { cat: 'Vehicles', main: C, accent: C2 });
  const night = o.night;
  const body = add({ name: 'Body', type: 'path', pts: [[-74, -5], [-76, -12], [-76, -58], [-72, -63], [60, -63], [68, -60], [74, -52], [76.4, -38], [77, -12], [75, -5]], sharp: [0, 9], ramp: C, tone: 0.65, shade: 0.55, rim: 0.5, gloss: 0.3 });
  add({ name: 'Skirt', type: 'path', pts: rrect(-77, -27, 78, -4, 1), soft: false, ramp: C2, tone: 0.8, shade: 0.5, rim: 0.3, clip: body.id });
  add({ name: 'Roof unit', type: 'path', pts: rrect(-40, -68.4, 6, -62, 2.4), soft: false, ramp: Ch, tone: 0.6, shade: 0.5, rim: 0.55, gloss: 0.3, texture: 'stripes', seed: sd() });
  for (const wx of [-50, 50]) add({ name: 'Wheel arch', type: 'path', pts: [[wx - 12, -3], ...arc(wx, -8, 11.4, 11, 180, 360, 10), [wx + 12, -3]], ramp: C2, tone: 2.3, shade: 0.3, clip: body.id });
  const win = glass(add, rrect(-71, -57, 42, -35, 2.4), { ramp: pick(pal, 'glass', 'sky'), night, tone: 0.5, name: 'Windows' });
  for (const x of [-46, -22, 22]) add({ name: 'Window post', type: 'path', pts: rrect(x - 1.3, -58, x + 1.3, -34, 0.3), soft: false, ramp: C, tone: 0.9, shade: 0.3, clip: win.id });
  // (the doors: middle and front)
  for (const [x0, x1] of [[-16, -2], [46, 60]]) {
    add({ name: 'Door', type: 'path', pts: rrect(x0, -56, x1, -6, 1.6), soft: false, ramp: C2, tone: 1.3, shade: 0.4, rim: 0.3 });
    const dg = glass(add, rrect(x0 + 1.4, -54, x1 - 1.4, -14, 1.2), { ramp: pick(pal, 'glass', 'sky'), night, tone: 0.6, name: 'Door glass', shine: false });
    add({ name: 'Door seam', type: 'line', pts: [[(x0 + x1) / 2, -56], [(x0 + x1) / 2, -6]], ramp: C2, tone: 2, w: 0.9, clip: dg.id });
  }
  const ws = glass(add, [[62, -36], [62, -58], [67.6, -58.6], [73.6, -50], [75.6, -36]], { ramp: pick(pal, 'glass', 'sky'), night, tone: 0.4, name: 'Windscreen' });
  void ws;
  add({ name: 'Route sign', type: 'path', pts: rrect(52, -62.6, 68, -58.2, 1), soft: false, ramp: 'iron', tone: 1.7, shade: 0.3 });
  word(add, q.route ?? '42', 60, -60.4, 3.2, { color: night ? '#ffe28a' : '#f2c84a', w: 0.7 });
  // (the advert between the wheels)
  const adR = pick(pal, 'poster', 'cream');
  const ad = add({ name: 'Advert', type: 'path', pts: rrect(-36, -24, 34, -10, 1.4), soft: false, ramp: adR, tone: 0.3, shade: 0.35, rim: 0.3 });
  pict(add, q.ad ?? 'icecream', -26, -17, 11, { ramp: C2, ramp2: pick(pal, 'paint3', 'sky'), ramp3: C, tone: 0.4, back: adR, backTone: 0.3, clip: ad.id });
  word(add, q.word ?? 'YUM!', 6, -17, 7, { ramp: C2, tone: 0.9, clip: ad.id });
  add({ name: 'Headlight', type: 'path', pts: rrect(72.4, -17.4, 76.4, -13, 1.4), soft: false, ...(night ? { color: '#fff6dc' } : { ramp: 'butter', tone: 0.2 }), gloss: 0.6, shade: 0.3 });
  add({ name: 'Bumper', type: 'path', pts: rrect(66, -8.6, 79, -3.6, 2), soft: false, ramp: Ch, tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.5, cast: 0.3 });
  add({ name: 'Bumper', type: 'path', pts: rrect(-79, -8.6, -66, -3.6, 2), soft: false, ramp: Ch, tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.5, cast: 0.3 });
  add({ name: 'Mirror', type: 'path', pts: [[74, -54], [80, -58], [82.6, -56], [82.6, -46], [79.4, -46], [79.4, -54.6], [75.4, -52]], sharp: [0, 6], ramp: 'iron', tone: 1.2, shade: 0.4, gloss: 0.4, cast: 0.3 });
  for (const wx of [-50, 50]) wheel(add, wx, -8, 8, { tyre: 'iron', hub: Ch, cap: false });
  if (o.season === 'winter') snowOn(add, r, [[-74, -63.4], [-44, -63.8], [8, -63.8], [40, -63.8], [64, -62]], { ramp: pick(pal, 'snow', 'cream'), th: 2.6, drips: 2 });
  if (night) data.glow = [glowAt(-14, -46, 90, '#fff0c8', 0.3, 0), glowAt(80, -15, 40, '#fff6dc', 0.3, 0)];
  return finish(data, { tags: ['bus', 'road', 'ride'] });
}

// A delivery van: a cab and a tall box with a picture on its side (a gift, a bag, a cup), its roll-up door.
export function van(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint3', 'sky');
  const Ch = pick(pal, 'chrome', 'slate');
  const { data, add, r } = start(seed, q.name ?? 'Delivery van', { cat: 'Vehicles', main: C, accent: 'cream' });
  const night = o.night;
  add({ name: 'Box', type: 'path', pts: rrect(-40, -52, 14, -6, 3), soft: false, ramp: q.box ? pick(pal, q.box, 'cream') : 'cream', tone: 0.3, shade: 0.55, rim: 0.5, gloss: 0.2 });
  add({ name: 'Cab', type: 'path', pts: [[12, -6], [12, -40], [16, -42], [26, -41], [33, -28], [38, -24.4], [40, -16], [40, -6]], sharp: [0, 7], ramp: C, tone: 0.75, shade: 0.6, rim: 0.5, gloss: 0.35 });
  glass(add, [[17, -27], [17, -38.6], [25, -38.4], [30.6, -27]], { ramp: pick(pal, 'glass', 'sky'), tone: 0.45, name: 'Cab window' });
  add({ name: 'Box stripe', type: 'path', pts: rrect(-40, -16, 14, -11, 0.4), soft: false, ramp: C, tone: 0.8, shade: 0.4 });
  add({ name: 'Picture panel', type: 'path', pts: rrect(-34, -46, -4, -20, 2), soft: false, ramp: C, tone: 0.5, shade: 0.4, rim: 0.4 });
  pict(add, q.mark ?? 'gift', -19, -33, 20, { ramp: 'cream', ramp2: pick(pal, 'paint', 'coral'), ramp3: pick(pal, 'paint2', 'butter'), tone: 0.4, back: C, backTone: 0.5 });
  add({ name: 'Roll door', type: 'line', pts: [[2, -48], [2, -16]], ramp: 'slate', tone: 1.4, w: 0.7 });
  add({ name: 'Roll door', type: 'line', pts: [[8, -48], [8, -16]], ramp: 'slate', tone: 1.4, w: 0.7 });
  add({ name: 'Door handle', type: 'path', pts: rrect(21, -24, 25, -22.6, 0.6), soft: false, ramp: Ch, tone: 0.4, gloss: 0.5 });
  add({ name: 'Headlight', type: 'path', pts: rrect(37, -20.6, 40.6, -16.6, 1.4), soft: false, ...(night ? { color: '#fff6dc' } : { ramp: 'butter', tone: 0.2 }), gloss: 0.6 });
  add({ name: 'Bumper', type: 'path', pts: rrect(32, -8.4, 42, -3.6, 1.8), soft: false, ramp: Ch, tone: 0.5, shade: 0.5, rim: 0.5, gloss: 0.5, cast: 0.3 });
  add({ name: 'Back step', type: 'path', pts: rrect(-43, -8, -34, -4, 1.2), soft: false, ramp: Ch, tone: 0.7, shade: 0.4, rim: 0.4 });
  for (const wx of [-26, 25]) {
    add({ name: 'Wheel arch', type: 'path', pts: [[wx - 9, -6], ...arc(wx, -7, 8.4, 8.2, 180, 360, 8), [wx + 9, -6]], ramp: 'iron', tone: 2.2, shade: 0.3 });
    wheel(add, wx, -7, 7, { tyre: 'iron', hub: Ch });
  }
  if (o.season === 'winter') snowOn(add, r, [[-40, -52], [-14, -52.4], [12, -52.2], [16, -42.4], [25, -41.4]], { ramp: pick(pal, 'snow', 'cream'), th: 2.4, drips: 2 });
  return finish(data, { tags: ['van', 'deliveries', 'road'] });
}

// A food truck: its hatch propped open over a counter, a menu, a giant goofy something on its roof (a donut, an ice
// cream, a cup, a pretzel...). Night: its hatch lit and a string of bulbs.
export function foodTruck(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint', 'coral');
  const Ch = pick(pal, 'chrome', 'slate');
  const food = q.food ?? 'donut';
  const { data, add, r, sd } = start(seed, q.name ?? 'Food truck', { cat: 'Vehicles', main: C, accent: 'cream' });
  const night = o.night;
  add({ name: 'Body', type: 'path', pts: [[-46, -6], [-47, -12], [-47, -54], [-43, -58], [24, -58], [28, -54], [32, -40], [44, -34], [47, -22], [47, -6]], sharp: [0, 9], ramp: C, tone: 0.75, shade: 0.6, rim: 0.5, gloss: 0.3 });
  add({ name: 'Wave stripe', type: 'path', pts: [[-47, -20], [-30, -23], [-10, -19], [10, -23], [30, -19], [47, -22], [47, -14], [-47, -14]], sharp: [0, 5, 6, 7], ramp: q.stripe ? pick(pal, q.stripe, 'cream') : 'cream', tone: 0.2, shade: 0.35, rim: 0.3 });
  add({ name: 'Hatch', type: 'path', pts: rrect(-38, -47, 14, -24, 1.4), soft: false, ...(night ? { color: '#ffe9b8' } : { ramp: C, tone: 2.6 }), shade: 0.3 });
  add({ name: 'Counter', type: 'path', pts: rrect(-40, -25, 16, -21.4, 1), soft: false, ramp: Ch, tone: 0.5, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.45 });
  add({ name: 'Cup', type: 'path', pts: [[-12, -25], [-12.8, -32], [-6.8, -32], [-7.6, -25]], soft: false, ramp: 'cream', tone: 0.15, shade: 0.4, rim: 0.4, cast: 0.3 });
  add({ name: 'Napkins', type: 'path', pts: rrect(4, -30, 10, -25, 0.6), soft: false, ramp: pick(pal, 'paint3', 'sky'), tone: 0.6, shade: 0.4, rim: 0.4, cast: 0.3 });
  add({ name: 'Flap', type: 'path', pts: [[-40, -48], [16, -48], [19, -59], [-43, -59]], soft: false, ramp: C, tone: 0.55, shade: 0.5, rim: 0.55, gloss: 0.25, cast: 0.45 });
  add({ name: 'Flap edge', type: 'path', pts: [[-43.6, -60.4], [19.6, -60.4], [19, -58], [-43, -58]], soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.4, shade: 0.4, rim: 0.4 });
  for (const x of [-38, 12]) add({ name: 'Prop', type: 'line', pts: [[x, -47], [x - 1.6, -58]], ramp: Ch, tone: 1, w: 0.8 });
  add({ name: 'Menu', type: 'path', pts: rrect(-46, -46, -40.6, -28, 0.8), soft: false, ramp: pick(pal, 'board', 'slate'), tone: 2, shade: 0.3, texture: 'stripes', seed: sd() });
  glass(add, [[30.4, -40], [26.6, -54], [28, -55], [33.6, -41.4]], { ramp: pick(pal, 'glass', 'sky'), tone: 0.4, name: 'Cab window' });
  add({ name: 'Headlight', type: 'path', pts: rrect(43.6, -22, 47.6, -17.6, 1.4), soft: false, ...(night ? { color: '#fff6dc' } : { ramp: 'butter', tone: 0.2 }), gloss: 0.6 });
  add({ name: 'Bumper', type: 'path', pts: rrect(38, -8.4, 49, -3.6, 1.8), soft: false, ramp: Ch, tone: 0.5, shade: 0.5, rim: 0.5, gloss: 0.5, cast: 0.3 });
  // (the giant goofy thing on the roof)
  add({ name: 'Roof post', type: 'path', pts: rrect(-11.4, -64, -8.6, -57.6, 0.6), soft: false, ramp: Ch, tone: 0.9 });
  pict(add, food, -10, -76, 24, { ramp: 'cream', ramp2: pick(pal, 'paint2', 'butter'), ramp3: pick(pal, 'paint3', 'sky'), tone: 0.35, back: 'sky', backTone: 0.6 });
  for (const wx of [-30, 30]) {
    add({ name: 'Wheel arch', type: 'path', pts: [[wx - 9.6, -6], ...arc(wx, -7, 8.8, 8.6, 180, 360, 8), [wx + 9.6, -6]], ramp: C, tone: 2.3, shade: 0.3 });
    wheel(add, wx, -7, 7, { tyre: 'iron', hub: Ch });
  }
  if (night) {
    const bulbs = [-36, -22, -8, 6];
    add({ name: 'Bulb string', type: 'line', pts: [[-42, -58], [-29, -55], [-15, -57.4], [1, -55], [17, -58]], ramp: 'iron', tone: 1.4, w: 0.5 });
    for (const x of bulbs) add({ name: 'Bulb', type: 'ellipse', e: { cx: x, cy: -55, rx: 1.3, ry: 1.5 }, color: '#fff2b8', flat: true, outline: false });
    halo(add, -12, -36, 22, '#ffe9b8', 0.8);
    data.glow = [glowAt(-12, -36, 80, '#ffe2a8', 0.42, 0.04)];
  }
  if (o.season === 'winter') snowOn(add, r, [[-47, -58.4], [-30, -58.8], [0, -58.8], [24, -58.4]], { ramp: pick(pal, 'snow', 'cream'), th: 2.4, drips: 2 });
  return finish(data, { tags: ['food', 'buy', 'road'] });
}

// A moped: a round body over its back wheel, a front shield, a padded seat, a round mirror on a stalk, a delivery
// box with a picture on the back.
export function moped(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint3', 'sky');
  const Ch = pick(pal, 'chrome', 'slate');
  const { data, add, r } = start(seed, q.name ?? 'Moped', { cat: 'Vehicles', main: C, accent: Ch });
  add({ name: 'Floor', type: 'path', pts: rrect(-8, -10, 10, -6.6, 1.4), soft: false, ramp: 'iron', tone: 1.2, shade: 0.4, rim: 0.4 });
  add({ name: 'Body', type: 'path', pts: [[-22, -10], [-23.4, -16], [-19.6, -22.4], [-10, -24.4], [-4, -21.4], [-6, -10]], sharp: [0, 5], ramp: C, tone: 0.7, shade: 0.6, rim: 0.55, gloss: 0.45 });
  add({ name: 'Shield', type: 'path', pts: [[8, -6.6], [10.4, -20], [13.6, -31], [16.4, -31.4], [15, -20], [13, -6.6]], sharp: [0, 5], ramp: C, tone: 0.65, shade: 0.55, rim: 0.55, gloss: 0.45, cast: 0.3 });
  add({ name: 'Front fender', type: 'path', pts: [[10.6, -9.6], ...arc(17, -6.4, 7.6, 7.4, 200, 340, 6), [24, -7.4], [21.4, -10.4]], ramp: C, tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.4 });
  add({ name: 'Seat', type: 'path', pts: capsule(-21.4, -28.4, -3.6, -23.4), ramp: pick(pal, 'seat', 'heart'), tone: 0.7, shade: 0.55, rim: 0.45, gloss: 0.25, cast: 0.4 });
  add({ name: 'Stem', type: 'line', pts: [[14.6, -30], [13.4, -36]], ramp: Ch, tone: 0.8, w: 1.6 });
  add({ name: 'Handlebar', type: 'path', pts: rrect(8.6, -38.4, 19.4, -35.4, 1.4), soft: false, ramp: C, tone: 0.6, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.3 });
  add({ name: 'Headlamp', type: 'ellipse', e: { cx: 18.8, cy: -33.4, rx: 2.6, ry: 2.4 }, ...(o.night ? { color: '#fff6dc' } : { ramp: 'butter', tone: 0.2 }), shade: 0.3, gloss: 0.7, rim: 0.4 });
  add({ name: 'Mirror stalk', type: 'line', pts: [[10, -38], [8.6, -43.4]], ramp: Ch, tone: 1, w: 0.7 });
  add({ name: 'Mirror', type: 'ellipse', e: { cx: 8.4, cy: -45, rx: 2, ry: 1.6 }, ramp: Ch, tone: 0.4, gloss: 0.6, shade: 0.4 });
  add({ name: 'Rack', type: 'line', pts: [[-21, -28.4], [-25, -30]], ramp: Ch, tone: 0.8, w: 1.2 });
  add({ name: 'Delivery box', type: 'path', pts: rrect(-33, -44, -17, -29.4, 2), soft: false, ramp: pick(pal, q.box ?? 'paint2', 'butter'), tone: 0.55, shade: 0.55, rim: 0.5, gloss: 0.25, cast: 0.4 });
  pict(add, q.mark ?? 'pizza', -25, -36.6, 9, { ramp2: pick(pal, 'paint', 'coral'), ramp3: 'cream', tone: 0.3 });
  add({ name: 'Kickstand', type: 'line', pts: [[-4, -8], [-7, -0.6]], ramp: Ch, tone: 1.2, w: 1 });
  wheel(add, -16, -5.6, 5.6, { tyre: 'iron', hub: Ch });
  wheel(add, 17, -5.6, 5.6, { tyre: 'iron', hub: Ch });
  if (o.season === 'winter') snowOn(add, r, [[-33, -44], [-25, -44.4], [-17, -44]], { ramp: pick(pal, 'snow', 'cream'), th: 2, drips: 0 });
  return finish(data, { tags: ['ride', 'road', 'deliveries'] });
}

// A bicycle: city (step-through, a basket with a baguette or flowers), or kid's (small, streamers on its grips).
export function bicycle(seed, q, o, pal) {
  const kid = q.style === 'kid';
  const C = pick(pal, q.paint ?? 'paint', 'coral');
  const Ch = pick(pal, 'chrome', 'slate');
  const { data, add, r } = start(seed, q.name ?? (kid ? "Kid's bike" : 'City bike'), { cat: 'Bikes', main: C, accent: Ch });
  const R = kid ? 6.4 : 8.6;
  const bx = kid ? -11 : -15;
  const fx = kid ? 12 : 16;
  const wy = -R;
  const by = wy;
  const seatX = kid ? -5 : -7;
  const seatY = kid ? -21 : -28;
  const headX = kid ? 9 : 12;
  const headY = kid ? -22 : -29;
  for (const x of [bx, fx]) {
    add({ name: 'Tyre', type: 'ellipse', e: { cx: x, cy: wy, rx: R, ry: R }, ramp: 'iron', tone: 1.5, shade: 0.5, rim: 0.3 });
    const rim = add({ name: 'Rim', type: 'ellipse', e: { cx: x, cy: wy, rx: R - 1.8, ry: R - 1.8 }, ramp: Ch, tone: 0.3, shade: 0.45, rim: 0.3, gloss: 0.3 });
    for (const a of [20, 80, 140]) add({ name: 'Spoke', type: 'line', pts: turnPts([[x - R, wy], [x + R, wy]], a, x, wy), ramp: Ch, tone: 1.3, w: 0.5, clip: rim.id });
    add({ name: 'Hub', type: 'ellipse', e: { cx: x, cy: wy, rx: 1.4, ry: 1.4 }, ramp: Ch, tone: 0.8, gloss: 0.5 });
  }
  const crank = [kid ? 0 : -1, by + 1];
  tube(add, [bx, by], crank, 2.2, C, { name: 'Chain stay' });
  tube(add, crank, [seatX, seatY + 3], 2.4, C, { name: 'Seat tube' });
  tube(add, [bx, by], [seatX + 0.4, seatY + 5], 2, C, { name: 'Seat stay' });
  if (kid) tube(add, crank, [headX - 1, headY + 6], 2.6, C, { name: 'Down tube' });
  else add({ name: 'Step-through', type: 'path', pts: ribbon([crank, [3, by - 3], [8, by - 11], [headX - 0.6, headY + 7]], 2.6, 2.6), ramp: C, tone: 1, shade: 0.5, rim: 0.45, gloss: 0.3 });
  tube(add, [headX, headY], [fx, wy], 2.2, C, { name: 'Fork' });
  add({ name: 'Chain guard', type: 'path', pts: ribbon([[bx + 2, by - 1], [crank[0] + 2.4, crank[1] - 1]], 3.4, 4.4), ramp: C, tone: 0.7, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.3 });
  add({ name: 'Crank', type: 'ellipse', e: { cx: crank[0], cy: crank[1], rx: 2.4, ry: 2.4 }, ramp: Ch, tone: 0.6, gloss: 0.4, cast: 0.3 });
  add({ name: 'Pedal', type: 'path', pts: rrect(crank[0] + 1, crank[1] + 2.6, crank[0] + 5, crank[1] + 4, 0.6), soft: false, ramp: 'iron', tone: 1.2 });
  add({ name: 'Seat post', type: 'line', pts: [[seatX, seatY + 3], [seatX - 0.6, seatY]], ramp: Ch, tone: 0.8, w: 1.2 });
  add({ name: 'Saddle', type: 'path', pts: [[seatX - 6, seatY - 0.4], [seatX - 5, seatY - 2.6], [seatX + 1, seatY - 2.8], [seatX + 4.4, seatY - 1.6], [seatX + 1, seatY + 0.8], [seatX - 4.6, seatY + 1]], ramp: pick(pal, 'seat', 'heart'), tone: 0.7, shade: 0.5, rim: 0.45, gloss: 0.3, cast: 0.4 });
  add({ name: 'Stem', type: 'line', pts: [[headX, headY], [headX - 1.4, headY - 4.6]], ramp: Ch, tone: 0.8, w: 1.4 });
  add({ name: 'Handlebar', type: 'line', pts: [[headX - 5.4, headY - 5.2], [headX - 1.4, headY - 4.8], [headX + 1.6, headY - 6]], ramp: Ch, tone: 0.8, w: 1.3 });
  add({ name: 'Grip', type: 'path', pts: capsule(headX - 7.6, headY - 6.4, headX - 3.6, headY - 4.2), ramp: pick(pal, 'seat', 'heart'), tone: 0.8, shade: 0.4, rim: 0.4 });
  if (kid) {
    for (const [dy, k] of [[0, 'paint2'], [1.4, 'paint3']]) add({ name: 'Streamer', type: 'line', pts: [[headX - 7.6, headY - 5.4 + dy], [headX - 11, headY - 3 + dy], [headX - 14, headY - 4.4 + dy]], ramp: pick(pal, k, 'butter'), tone: 0.4, w: 1.1 });
    add({ name: 'Bell', type: 'ellipse', e: { cx: headX - 2.2, cy: headY - 6.8, rx: 1.3, ry: 1.1 }, ramp: pick(pal, 'paint2', 'butter'), tone: 0.4, gloss: 0.6 });
  } else {
    const basket = add({ name: 'Basket', type: 'path', pts: [[headX + 1, headY - 1.4], [headX + 13, headY - 1.4], [headX + 11.6, headY + 7], [headX + 2.4, headY + 7]], soft: false, ramp: pick(pal, 'wicker', 'oak'), tone: 0.7, shade: 0.5, rim: 0.45, texture: 'weave', seed: 3, cast: 0.4 });
    void basket;
    if (q.load === 'flowers' && o.season !== 'winter') {
      for (const [x, k] of [[3.6, 0], [7, 1], [10.4, 0]]) add({ name: 'Flower', type: 'path', pts: starPts(headX + x, headY - 3.6 - k * 1.4, 2.6, 1.3, 5, r.range(0, 60)), ramp: k ? pick(pal, 'bloom2', 'butter') : pick(pal, 'bloom', 'rose'), tone: 0.4, shade: 0.4, rim: 0.4, cast: 0.3 });
    } else {
      add({ name: 'Baguette', type: 'path', pts: turnPts(capsule(headX + 2, headY - 9, headX + 18, headY - 5.6), -38, headX + 7, headY - 4), ramp: 'oak', tone: 0.5, shade: 0.5, rim: 0.5, gloss: 0.2, cast: 0.4 });
      add({ name: 'Score', type: 'line', pts: turnPts([[headX + 8, headY - 8.4], [headX + 10, headY - 6.2]], -38, headX + 7, headY - 4), ramp: 'sand', tone: 0.2, w: 0.7 });
    }
  }
  add({ name: 'Kickstand', type: 'line', pts: [[crank[0] - 1, crank[1] + 1], [crank[0] - 4, 0]], ramp: Ch, tone: 1.2, w: 0.9 });
  if (o.season === 'winter') snowOn(add, r, [[seatX - 6, seatY - 1], [seatX - 1, seatY - 3], [seatX + 4, seatY - 1.8]], { ramp: pick(pal, 'snow', 'cream'), th: 1.6, drips: 0 });
  return finish(data, { tags: ['ride', 'bike'] });
}

// A street food cart under a big striped umbrella (it sways): hot dogs, pretzels, ice cream or coffee.
export function foodCart(seed, q, o, pal) {
  const kind = q.food ?? 'pretzel';
  const Ch = pick(pal, 'chrome', 'slate');
  const U = pick(pal, q.cloth ?? 'cloth', 'coral');
  const U2 = pick(pal, 'cloth2', 'cream');
  const { data, add, r, sd } = start(seed, q.name ?? 'Food cart', { cat: 'Food carts', main: Ch, accent: U });
  add({ name: 'Leg', type: 'path', pts: rrect(14, -8, 16.4, 0, 0.6), soft: false, ramp: Ch, tone: 1, shade: 0.4 });
  add({ name: 'Cart', type: 'path', pts: rrect(-21, -28, 21, -7, 2), soft: false, ramp: Ch, tone: 0.5, shade: 0.55, rim: 0.55, gloss: 0.45, texture: 'stripes', seed: sd() });
  const panel = add({ name: 'Front panel', type: 'path', pts: rrect(-17, -24, 7, -10, 1.6), soft: false, ramp: pick(pal, q.paint ?? 'paint2', 'butter'), tone: 0.45, shade: 0.4, rim: 0.4 });
  pict(add, kind, -5, -17, 11.4, { ramp: 'cream', ramp2: pick(pal, 'paint', 'coral'), ramp3: pick(pal, 'paint3', 'sky'), tone: 0.35, clip: panel.id });
  add({ name: 'Counter', type: 'path', pts: rrect(-23, -31, 23, -27.4, 1.2), soft: false, ramp: Ch, tone: 0.3, shade: 0.4, rim: 0.55, gloss: 0.55, cast: 0.4 });
  add({ name: 'Bottle', type: 'path', pts: [[10, -31], [10, -36], [11, -38], [12, -38], [13, -36], [13, -31]], sharp: [0, 5], ramp: pick(pal, 'paint', 'coral'), tone: 0.5, shade: 0.4, gloss: 0.5, cast: 0.3 });
  add({ name: 'Bottle', type: 'path', pts: [[14.4, -31], [14.4, -35.4], [15.4, -37.4], [16.4, -37.4], [17.4, -35.4], [17.4, -31]], sharp: [0, 5], ramp: pick(pal, 'paint2', 'butter'), tone: 0.4, shade: 0.4, gloss: 0.5, cast: 0.3 });
  add({ name: 'Handle', type: 'line', pts: [[21, -22], [27, -24], [28, -27]], ramp: Ch, tone: 0.8, w: 1.4 });
  wheel(add, -11, -7, 7, { tyre: 'iron', hub: Ch });
  const n0 = data.shapes.length;
  add({ name: 'Umbrella pole', type: 'path', pts: rrect(-1, -70, 1, -31, 0.5), soft: false, ramp: Ch, tone: 0.8, shade: 0.4, rim: 0.4 });
  const can = add({ name: 'Canopy', type: 'path', pts: [[-30, -57], [-27, -61.6], [-15, -68], [0, -70.4], [15, -68], [27, -61.6], [30, -57], [25, -58.6], [20, -56.4], [15, -58.6], [10, -56.4], [5, -58.6], [0, -56.4], [-5, -58.6], [-10, -56.4], [-15, -58.6], [-20, -56.4], [-25, -58.6]], sharp: [0, 6], ramp: U, tone: 0.65, shade: 0.6, rim: 0.5, cast: 0.5 });
  for (const [a, b] of [[-20, -10], [0, 10], [20, 30]]) add({ name: 'Stripe', type: 'path', pts: [[0, -72], [a * 1.06, -55], [b * 1.06, -55]], soft: false, ramp: U2, tone: 0.2, shade: 0.5, rim: 0.3, clip: can.id });
  add({ name: 'Finial', type: 'ellipse', e: { cx: 0, cy: -71.6, rx: 1.8, ry: 1.8 }, ramp: Ch, tone: 0.4, gloss: 0.5 });
  if (o.season === 'winter') snowOn(add, r, [[-27, -61.8], [-15, -68.4], [0, -70.8], [15, -68.4], [27, -61.8]], { ramp: pick(pal, 'snow', 'cream'), th: 2.2 });
  const parts = data.shapes.slice(n0).map((s) => s.id);
  return finish(data, { moves: { kind: 'sway', pivot: [0, -31], parts, amount: 0.12, period: 1.8 }, tags: ['food', 'buy'] });
}
