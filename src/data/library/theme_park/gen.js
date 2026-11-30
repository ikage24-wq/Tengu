// The Theme park's generators (docs/library.md, pack 13 "Fun places"): coasters, carousel, ticket booths. Its palette
// (made the Colours tool's way from its key colours: candy pink, sky blue, sunny yellow, and the park's mint, lilac,
// cherry red, painted wood and steel), its prop families (coaster track pieces and cars, a carousel, teacups, a
// ferris wheel, a drop tower, a swing ride, bumper cars, the entrance arch, a fountain, and the pack's stalls, carts,
// benches, lamps, bins, planters, signs, flags, balloons, fences and trees in the park's own style), its background
// sets and its effects. Every draft a pure function of its seed (never Math.random); PICKS are the ones kept.
import { paletteOf, family, rrect, rect, arc, band, tube, smoothLine, sagLine, starPts, heartPts, sym, scallopEdge, M, glowAt, post, tentRoof, domeRoof, bulbs, wheel, icon, snowCap, leafLitter, unionPts, lerp, DEG } from './funkit.js';
import { stallFamily, cartFamily, benchFamily, lampFamily, binFamily, planterFamily, treeFamily, fenceFamily, signFamily, flagFamily, balloonFamily } from './funmade.js';
import { cloudsLayer, hillsLayer, rowLayer, handLayer, frameLayer, groundBody, ridge, spots, SKIES, bgSet, bgFamily, seasonSwaps, ferrisSil, tentSil, coasterSil, treeSil, fxOf, L, layerBench } from './funscene.js';

const TH = 'theme_park';
const K = (k) => `${TH}_${k}`;
export const PALETTE = paletteOf(TH, {
  pink: '#ff6a94',
  blue: '#56c4f4',
  sun: '#ffd64e',
  mint: '#56d0a8',
  lilac: '#ae8ae6',
  red: '#ee5060',
  wood: '#c4885a',
  steel: '#7a7aa6',
  stone: '#c8b4c0',
  leaf: '#6ac25c',
  autumn: '#ee8a3c',
  snow: '#c8d6ee',
  navy: '#4a4e8c',
});
const S = {
  theme: TH,
  wood: K('wood'),
  bark: K('wood'),
  metal: K('steel'),
  paint: 'cream',
  paints: ['cream', K('blue'), 'cream', K('lilac'), 'cream'],
  paint2: K('blue'),
  trim: K('pink'),
  cloth: [K('pink'), 'cream'],
  clothPairs: [[K('pink'), 'cream'], [K('blue'), 'cream'], [K('red'), K('sun')], [K('mint'), 'cream'], [K('lilac'), K('sun')]],
  glass: K('blue'),
  leaf: K('leaf'),
  autumn: K('autumn'),
  snow: K('snow'),
  stone: K('stone'),
  gold: K('sun'),
  bulb: K('sun'),
  bulbCols: [K('sun'), K('pink'), K('blue'), K('mint')],
  balloons: [K('pink'), K('blue'), K('sun'), K('mint'), K('lilac'), K('red')],
  glowC: '#ffe6a6',
  icons: ['star', 'heart', 'ticket'],
  tyre: K('navy'),
  rope: K('red'),
  fence: 'cream',
  pumpkin: K('autumn'),
  blossom: K('pink'),
  flowers: [K('pink'), K('sun'), K('lilac')],
  mapBase: 'sage',
};

// ---------- goods on the stalls' counters ----------
const goods = {
  popcorn(add, r, x0, x1, y) {
    const n = 3;
    for (let i = 0; i < n; i++) icon(add, 'popcorn', lerp(x0 + 4, x1 - 4, i / (n - 1)), y - 5.5 - (i % 2) * 0.6, 8.6, { ramp: K('red'), ramp2: 'cream', ramp3: K('sun') });
  },
  floss(add, r, x0, x1, y) {
    add({ name: 'Floss machine', type: 'path', pts: [[x0 + 2, y], [x0 + 1, y - 6], [x0 + 15, y - 6], [x0 + 14, y]], ...M.metal(K('steel'), 1) });
    add({ name: 'Floss in the bowl', type: 'path', pts: unionPts([{ x: x0 + 5, y: y - 8, r: 4 }, { x: x0 + 10, y: y - 9.5, r: 5 }, { x: x0 + 14, y: y - 7.5, r: 3.5 }], 20, y - 5.5), ramp: K('pink'), tone: 0.4, shade: 0.4, rim: 0.5, texture: 'speckle', seed: 4, cast: 0.3 });
    const n = 2;
    for (let i = 0; i < n; i++) icon(add, 'floss', lerp(x0 + 21, x1 - 3, n === 1 ? 0.5 : i / (n - 1)), y - 7, 9, { ramp: [K('pink'), K('blue'), K('lilac')][i % 3], ramp2: 'cream' });
  },
  tickets(add, r, x0, x1, y) {
    add({ name: 'Ticket roll', type: 'ellipse', e: { cx: x1 - 6, cy: y - 3.2, rx: 3.4, ry: 3.2 }, ramp: K('sun'), tone: 0.7, shade: 0.45, rim: 0.5, gloss: 0.3, cast: 0.3 });
    add({ name: 'Ticket strip', type: 'path', pts: [[x1 - 9, y - 1.6], [x1 - 17, y - 1.2], [x1 - 18, y], [x1 - 9, y]], ramp: K('sun'), tone: 0.5, shade: 0.3 });
    add({ name: 'Bell', type: 'path', pts: [[x0 + 3, y], [x0 + 3.5, y - 2.6], [x0 + 6, y - 4.4], [x0 + 8.5, y - 2.6], [x0 + 9, y]], ...M.metal(K('sun'), 0.8) });
  },
  icecream(add, r, x0, x1, y) {
    const glass = add({ name: 'Cold glass', type: 'path', pts: [[x0 + 1, y], [x0 + 1, y - 7], [x0 + 4, y - 10], [x1 - 14, y - 10], [x1 - 11, y - 7], [x1 - 11, y]], sharp: [0, 5], ...M.glass(K('blue'), 0.6) });
    const n = Math.max(2, Math.round((x1 - x0 - 14) / 7));
    for (let i = 0; i < n; i++) add({ name: 'Ice cream tub', type: 'ellipse', e: { cx: lerp(x0 + 5, x1 - 15, i / Math.max(1, n - 1)), cy: y - 3, rx: 3, ry: 2.4 }, ramp: [K('pink'), 'cream', K('mint'), K('sun')][i % 4], tone: 0.6, shade: 0.4, gloss: 0.3, outline: false, clip: glass.id });
    for (let i = 0; i < 2; i++) icon(add, 'icecream', x1 - 7 + i * 4, y - 8 - i * 1.5, 9, { ramp: [K('pink'), K('mint')][i] });
  },
  prizes(add, r, x0, x1, y) {
    const kinds = ['star', 'heart', 'balloon', 'star'];
    const n = 4;
    for (let i = 0; i < n; i++) icon(add, kinds[i % 4], lerp(x0 + 5, x1 - 5, i / (n - 1)), y - 6 - (i % 2) * 2, 10, { ramp: [K('sun'), K('pink'), K('blue'), K('mint')][i % 4] });
  },
  slush(add, r, x0, x1, y) {
    for (let i = 0; i < 2; i++) {
      const tx = x0 + 3 + i * 9;
      const tank = add({ name: 'Slush tank', type: 'path', soft: false, pts: rrect(tx, y - 14, tx + 8, y - 2.5, 2), ...M.glass('cream', 0.5) });
      add({ name: 'Slush', type: 'path', soft: false, pts: rect(tx - 1, y - 10, tx + 9, y - 2), ramp: [K('red'), K('blue')][i], tone: 0.8, shade: 0.3, outline: false, clip: tank.id });
      add({ name: 'Swirl', type: 'line', pts: [[tx + 2, y - 9], [tx + 5, y - 7], [tx + 3, y - 5]], ramp: 'cream', tone: 0.2, w: 0.8, clip: tank.id });
      add({ name: 'Tank base', type: 'path', soft: false, pts: rrect(tx - 0.5, y - 2.8, tx + 8.5, y, 0.8), ...M.metal(K('steel'), 1.2) });
    }
    const n = Math.max(1, Math.round((x1 - x0 - 22) / 6));
    for (let i = 0; i < n; i++) {
      const cx = lerp(x0 + 24, x1 - 3, n === 1 ? 0.5 : i / (n - 1));
      add({ name: 'Cup', type: 'path', soft: false, pts: [[cx - 2.4, y - 7], [cx + 2.4, y - 7], [cx + 1.8, y], [cx - 1.8, y]], ...M.paint(K('pink'), 0.9) });
      add({ name: 'Dome lid', type: 'path', pts: [...arc(cx, y - 7, 2.6, 2.4, 180, 360, 6)], ramp: 'cream', tone: 0.2, ...M.glass('cream', 0.3) });
      add({ name: 'Straw', type: 'line', pts: [[cx + 0.6, y - 9], [cx + 1.6, y - 13]], ramp: K('mint'), tone: 0.8, w: 0.9 });
    }
  },
};
const STALL_KINDS = {
  tickets: { name: 'Ticket booth', icon: 'ticket', iconRamp: K('red'), goods: goods.tickets, topper: 'ticket', tags: ['tickets'] },
  popcorn: { name: 'Popcorn stand', icon: 'popcorn', iconRamp: K('red'), goods: goods.popcorn, topper: 'popcorn', tags: ['food', 'popcorn'] },
  floss: { name: 'Candy floss stand', icon: 'floss', iconRamp: K('pink'), goods: goods.floss, topper: 'floss', tags: ['food', 'candy'] },
  icecream: { name: 'Ice cream kiosk', icon: 'icecream', iconRamp: K('pink'), goods: goods.icecream, topper: 'icecream', tags: ['food', 'ice cream'] },
  prizes: { name: 'Prize stand', icon: 'star', iconRamp: K('sun'), goods: goods.prizes, topper: 'star', tags: ['prizes', 'game'] },
  slush: { name: 'Slush stand', icon: 'drop', iconRamp: K('blue'), goods: goods.slush, topper: 'drop', tags: ['food', 'drinks'] },
};
const CART_KINDS = {
  balloons: { name: 'Balloon cart', icon: 'balloon', iconRamp: K('pink') },
  popcorn: {
    name: 'Popcorn cart',
    icon: 'popcorn',
    iconRamp: K('red'),
    goods(add, r, x0, x1, y) {
      const box = add({ name: 'Popper glass', type: 'path', soft: false, pts: rrect(x0 + 4, y - 16, x1 - 4, y, 1.6), ...M.glass('cream', 0.45) });
      add({ name: 'Popcorn heap', type: 'path', pts: unionPts([{ x: x0 + 9, y: y - 2, r: 4 }, { x: (x0 + x1) / 2, y: y - 4, r: 5.5 }, { x: x1 - 9, y: y - 2.4, r: 4.4 }], 22, y), ramp: K('sun'), tone: 0.35, shade: 0.4, rim: 0.4, texture: 'speckle', seed: 6, clip: box.id });
      add({ name: 'Kettle', type: 'path', pts: [[(x0 + x1) / 2 - 4, y - 13], [(x0 + x1) / 2 + 4, y - 13], [(x0 + x1) / 2 + 3, y - 9], [(x0 + x1) / 2 - 3, y - 9]], ...M.metal(K('steel'), 1), clip: box.id });
      add({ name: 'Popper roof', type: 'path', soft: false, pts: rrect(x0 + 2.5, y - 19, x1 - 2.5, y - 15.5, 1.2), ...M.paint(K('red'), 0.9), cast: 0.4 });
      add({ name: 'Popper glass shine', type: 'path', soft: false, pts: [[x0 + 6, y - 14], [x0 + 8.5, y - 14], [x0 + 6.5, y - 2], [x0 + 5, y - 2]], ramp: 'cream', tone: 0, flat: true, alpha: 0.4, outline: false });
    },
  },
  floss: {
    name: 'Candy floss cart',
    icon: 'floss',
    iconRamp: K('pink'),
    goods(add, r, x0, x1, y) {
      add({ name: 'Floss bowl', type: 'path', pts: [[x0 + 3, y], [x0 + 2, y - 7], [x1 - 2, y - 7], [x1 - 3, y]], ...M.metal(K('steel'), 1) });
      add({ name: 'Floss cloud', type: 'path', pts: unionPts([{ x: x0 + 9, y: y - 9, r: 5 }, { x: (x0 + x1) / 2, y: y - 12, r: 7 }, { x: x1 - 9, y: y - 9.5, r: 5.5 }], 26, y - 6), ramp: K('pink'), tone: 0.45, shade: 0.4, rim: 0.5, texture: 'speckle', seed: 2, cast: 0.3 });
      for (let i = 0; i < 3; i++) icon(add, 'floss', x1 + 1 - i * 3.6, y - 19 - i * 2, 8, { ramp: [K('blue'), K('lilac'), K('pink')][i] });
    },
  },
  icecream: {
    name: 'Ice cream cart',
    icon: 'icecream',
    iconRamp: K('mint'),
    goods(add, r, x0, x1, y) {
      for (let i = 0; i < 3; i++) add({ name: 'Tub lid', type: 'path', pts: arc(x0 + 6 + i * ((x1 - x0 - 12) / 2), y, 4.4, 3.2, 180, 360, 6), ...M.metal(K('steel'), 0.9), cast: 0.3 });
      icon(add, 'icecream', (x0 + x1) / 2, y - 13, 14, { ramp: K('pink') });
    },
  },
};

// ---------- the park's own rides and things ----------
const coaster = family({
  theme: TH, id: 'coaster', name: 'Coaster track', cat: 'Rides', tags: ['ride', 'coaster', 'track'], main: K('pink'), accent: K('blue'), seasons: ['winter'], night: true,
  spec: { piece: ['hill', 'loop', 'drop', 'hops'], w: [84, 112], col: [0, 1, 2] },
  draw(k) {
    const { q, add, night, r } = k;
    const W = Math.round(q.w);
    const hw = W / 2;
    const spineR = [K('pink'), K('blue'), K('mint')][q.col];
    const supR = [K('blue'), K('lilac'), K('sun')][q.col];
    const glow = [];
    let line;
    if (q.piece === 'hill') line = smoothLine([[-hw, -14], [-hw * 0.55, -20], [-hw * 0.2, -46], [0, -52], [hw * 0.2, -46], [hw * 0.55, -20], [hw, -14]], 5);
    else if (q.piece === 'drop') line = smoothLine([[-hw, -84], [-hw * 0.62, -88], [-hw * 0.3, -78], [hw * 0.05, -36], [hw * 0.4, -14], [hw, -12]], 6);
    else if (q.piece === 'hops') line = smoothLine([[-hw, -16], [-hw * 0.5, -40], [0, -18], [hw * 0.5, -40], [hw, -16]], 6);
    else line = [[-hw, -12], [hw, -12]];
    // supports: columns from the track to the ground, braced
    const cols = [];
    for (let x = -hw + 8; x <= hw - 6; x += q.piece === 'loop' ? 22 : 16) {
      let y = -12;
      for (let i = 1; i < line.length; i++) if ((line[i - 1][0] - x) * (line[i][0] - x) <= 0) y = lerp(line[i - 1][1], line[i][1], (x - line[i - 1][0]) / ((line[i][0] - line[i - 1][0]) || 1));
      cols.push([x, y]);
    }
    for (let i = 1; i < cols.length; i++) {
      const [ax, ay] = cols[i - 1];
      const [bx, by] = cols[i];
      if (Math.min(-ay, -by) > 26) add({ name: 'Brace', type: 'path', pts: tube([[ax, -6], [bx, Math.max(ay, by) + 8]], 0.9), ...M.metal(supR, 1.5) });
    }
    for (const [x, y] of cols) {
      add({ name: 'Support', type: 'path', soft: false, pts: rrect(x - 1.7, y + 1, x + 1.7, -1.5, 0.8), ...M.metal(supR, 1.1), cast: 0.25 });
      add({ name: 'Foot plate', type: 'path', soft: false, pts: rrect(x - 3.6, -2.2, x + 3.6, 0, 0.8), ...M.stone(K('stone'), r, 1.2) });
    }
    let tops = [];
    if (q.piece === 'loop') {
      const cy = -42;
      add({ name: 'Loop leg', type: 'path', soft: false, pts: rrect(-2.4, cy + 10, 2.4, -12, 1), ...M.metal(supR, 1.2) });
      for (const sx of [-1, 1]) add({ name: 'Loop strut', type: 'path', pts: tube([[sx * 16, -12], [sx * 6, cy + 8]], 1.1), ...M.metal(supR, 1.3) });
      add({ name: 'Loop', type: 'path', pts: band(0, cy, 25, 28.6, 90, 270, 16), ramp: spineR, tone: 0.95, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 });
      add({ name: 'Loop', type: 'path', pts: band(0, cy, 25, 28.6, -90, 90, 16), ramp: spineR, tone: 1.05, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 });
      add({ name: 'Loop rail', type: 'path', pts: band(0, cy, 21, 22.4, 0, 360, 28), ramp: 'cream', tone: 0.6, shade: 0.4, gloss: 0.4 });
      for (let i = 0; i < 16; i++) {
        const a = i * 22.5 * DEG;
        add({ name: 'Tie', type: 'line', pts: [[Math.cos(a) * 22, cy + Math.sin(a) * 22], [Math.cos(a) * 25.5, cy + Math.sin(a) * 25.5]], ramp: K('navy'), tone: 1.6, w: 1.2 });
      }
      if (night) bulbs(add, { pts: arc(0, cy, 29.6, 29.6, -90, 270, 24), n: 14, ramp: K('sun'), night, glow, colours: [K('sun'), K('pink'), K('blue')], glowC: '#ffe8b0', every: 3, k: 0.25 });
      tops = [{ pts: arc(0, cy, 28.6, 28.6, 200, 340, 10), thick: 2 }];
    }
    // the track: a candy spine, ties, a light rail on top
    add({ name: 'Track spine', type: 'path', pts: tube(line, 2.8), ramp: spineR, tone: 1, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.35 });
    const railLine = line.map(([x, y], i) => {
      const a = line[Math.max(0, i - 1)];
      const b = line[Math.min(line.length - 1, i + 1)];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [x + ((b[1] - a[1]) / d) * 4.4, y - ((b[0] - a[0]) / d) * 4.4];
    });
    for (let i = 0; i < line.length; i += 2) add({ name: 'Tie', type: 'line', pts: [line[i], railLine[i]], ramp: K('navy'), tone: 1.5, w: 1.3 });
    add({ name: 'Rail', type: 'path', pts: tube(railLine, 1.05), ramp: 'cream', tone: 0.55, shade: 0.4, rim: 0.4, gloss: 0.5 });
    if (night) {
      const n = Math.round(W / 10);
      bulbs(add, { pts: line.map(([x, y]) => [x, y + 2.6]), n, ramp: K('sun'), night, glow, colours: [K('sun'), K('pink'), K('blue')], glowC: '#ffe8b0', every: 3, k: 0.25 });
    }
    if (k.winter) {
      tops.push({ pts: railLine.map(([x, y]) => [x, y - 0.6]), thick: 2 });
      for (const t of tops) snowCap(add, k.rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 2 });
    }
    const names = { hill: 'Coaster hill', loop: 'Coaster loop', drop: 'Coaster drop', hops: 'Coaster bunny hops' };
    return { name: names[q.piece], tags: [q.piece], glow, contact: { w: W, a: 0.22 } };
  },
});

const coasterCar = family({
  theme: TH, id: 'coastercar', name: 'Coaster car', cat: 'Rides', tags: ['ride', 'coaster', 'car', 'vehicle'], main: K('red'), accent: K('sun'), night: true,
  spec: { style: ['rocket', 'bubble', 'log', 'mine'], col: [0, 1, 2, 3] },
  draw(k) {
    const { q, r, add, night } = k;
    const body = [K('red'), K('blue'), K('mint'), K('lilac')][q.col];
    const glow = [];
    // its bit of track on two little feet
    for (const x of [-20, 20]) add({ name: 'Track foot', type: 'path', soft: false, pts: rrect(x - 1.6, -5, x + 1.6, 0, 0.6), ...M.metal(K('steel'), 1.2) });
    add({ name: 'Track spine', type: 'path', soft: false, pts: rrect(-30, -7.6, 30, -4.2, 1.6), ...M.paint(K('pink'), 1) });
    add({ name: 'Rail', type: 'path', soft: false, pts: rrect(-30, -9.6, 30, -7.8, 0.8), ...M.metal('cream', 0.6) });
    for (const x of [-16, -2, 12]) add({ name: 'Wheel', type: 'ellipse', e: { cx: x, cy: -11.5, rx: 3, ry: 3 }, ...M.metal(K('steel'), 1.2) });
    // the seats first: their backs show over the car's rim
    const seatXs = q.style === 'log' ? [-13, 5] : [-14, 2];
    const seatC = q.style === 'log' ? K('red') : q.col === 1 ? K('pink') : K('navy');
    for (const sx of seatXs) {
      add({ name: 'Seat back', type: 'path', pts: [[sx - 5, -22], [sx - 5.6, -33], [sx - 3.6, -37], [sx + 1.2, -37], [sx + 3, -33.6], [sx + 2.6, -22]], ...M.soft(seatC, 0.9), rim: 0.5, gloss: 0.25, cast: 0.3 });
      add({ name: 'Seat cushion', type: 'path', soft: false, pts: rrect(sx - 3.6, -34.6, sx + 1.2, -25, 2), ramp: seatC, tone: 0.55, shade: 0.3, outline: false });
    }
    let nm = 'Coaster car';
    if (q.style === 'rocket') {
      const b = add({ name: 'Rocket body', type: 'path', pts: [[-24, -11], [-25, -22], [-21, -27], [14, -27], [24, -22], [31, -17], [24, -12], [16, -11]], sharp: [0, 5], ...M.paint(body, 0.9), gloss: 0.4, cast: 0.3 });
      add({ name: 'Nose cone', type: 'path', soft: false, pts: rect(18, -30, 34, -9), ramp: K('sun'), tone: 0.8, shade: 0.45, outline: false, clip: b.id });
      add({ name: 'Racing stripe', type: 'path', soft: false, pts: rect(-26, -19.5, 20, -16.8), ramp: 'cream', tone: 0.3, shade: 0.3, outline: false, clip: b.id });
      add({ name: 'Fin', type: 'path', pts: [[-18, -26], [-27, -36], [-29, -35], [-25, -25]], sharp: [1, 2], ...M.paint(K('sun'), 0.85), cast: 0.3 });
      add({ name: 'Porthole', type: 'ellipse', e: { cx: 22, cy: -20.5, rx: 2.4, ry: 2.4 }, ...M.glass(K('blue'), 0.5) });
      nm = 'Rocket coaster car';
    } else if (q.style === 'bubble') {
      const b = add({ name: 'Bubble body', type: 'path', pts: [[-24, -11], [-26, -19], [-22, -27], [0, -29], [18, -28], [27, -21], [27, -14], [22, -11]], ...M.plastic(body, 0.9), cast: 0.3 });
      add({ name: 'Racing stripe', type: 'path', soft: false, pts: rect(-28, -20, 30, -17.4), ramp: 'cream', tone: 0.3, shade: 0.3, outline: false, clip: b.id });
      add({ name: 'Bumper ball', type: 'ellipse', e: { cx: 28, cy: -14, rx: 4, ry: 4 }, ...M.plastic(K('sun'), 0.8), cast: 0.3 });
      icon(add, 'star', 16, -23.4, 6, { ramp: K('sun'), tone: 0.6 });
      icon(add, 'heart', -19, -23, 5.4, { ramp: 'cream', tone: 0.2 });
      nm = 'Bubble coaster car';
    } else if (q.style === 'log') {
      add({ name: 'Log boat', type: 'path', pts: [[-27, -12], [-28, -22], [-25, -27], [24, -27], [28, -22], [27, -12]], ...M.wood(K('wood'), r, 1), cast: 0.3 });
      for (const x of [-26, 26]) {
        add({ name: 'Log end', type: 'ellipse', e: { cx: x, cy: -19.5, rx: 3, ry: 7.6 }, ...M.wood(K('wood'), r, 0.55), texture: undefined });
        add({ name: 'Log ring', type: 'ellipse', e: { cx: x, cy: -19.5, rx: 1.3, ry: 3.8 }, ramp: K('wood'), tone: 1.5, flat: true, outline: false, alpha: 0.7 });
      }
      add({ name: 'Sprout', type: 'path', pts: [[6, -27], [4, -33], [8, -36], [9, -30], [12, -34], [11, -27]], ramp: K('leaf'), tone: 0.9, shade: 0.4, rim: 0.4 });
      add({ name: 'Splash guard', type: 'path', soft: false, pts: rrect(-28, -14, 28, -11, 1.2), ...M.wood(K('wood'), r, 1.5) });
      nm = 'Log flume boat';
    } else {
      add({ name: 'Mine cart', type: 'path', soft: false, pts: [[-25, -27], [25, -27], [22, -11], [-22, -11]], ...M.metal(K('steel'), 1.05), texture: 'grain', seed: 7, cast: 0.3 });
      for (const x of [-12, 0, 12]) add({ name: 'Plank seam', type: 'line', pts: [[x, -26], [x * 0.92, -12]], ramp: K('steel'), tone: 2.2, w: 0.7 });
      for (const y of [-25, -13.5]) add({ name: 'Band', type: 'path', soft: false, pts: rrect(-25, y - 1, 25, y + 1, 0.5), ...M.metal(K('sun'), 1.1) });
      add({ name: 'Lantern post', type: 'path', soft: false, pts: rrect(25.2, -36, 26.8, -26, 0.4), ...M.metal(K('steel'), 1.2) });
      add({ name: 'Lantern roof', type: 'path', pts: [[22.6, -38], [26, -41], [29.4, -38]], sharp: [0, 2], ...M.metal(K('navy'), 1) });
      add({ name: 'Lantern', type: 'path', soft: false, pts: rrect(23.4, -38, 28.6, -32, 1.2), ramp: night ? 'butter' : K('sun'), tone: night ? 0.1 : 0.9, shade: 0.4, gloss: 0.5 });
      if (night) glow.push(glowAt(26, -35, 30, '#ffe6a6', 0.4));
      nm = 'Mine train cart';
    }
    // padded lap bars resting on the rim in front of each seat
    for (const sx of seatXs) add({ name: 'Lap bar', type: 'path', pts: tube(smoothLine([[sx + 2.6, -27], [sx + 5, -31.6], [sx + 8.6, -31], [sx + 9.6, -27.4]], 3), 1.1), ...M.soft(K('sun'), 0.8), cast: 0.3 });
    add({ name: 'Headlamp', type: 'ellipse', e: { cx: q.style === 'rocket' ? 30 : 25, cy: -15, rx: 1.8, ry: 1.8 }, ramp: 'butter', tone: night ? 0 : 0.8, shade: 0.2, gloss: 0.8, outline: !night });
    if (night) glow.push(glowAt(30, -15, 34, '#fff2c0', 0.4));
    return { name: nm, tags: [q.style], glow, contact: { w: 62, a: 0.25 } };
  },
});

// A carousel's seats: carriages, cupcakes, stars, rockets, teacups, clouds (never animals).
function carouselSeat(add, r, kind, x, y, col) {
  if (kind === 'carriage') {
    add({ name: 'Carriage', type: 'path', pts: [[x - 9, y], [x - 10, y - 9], [x - 7, y - 15], [x - 2, y - 12], [x + 5, y - 12], [x + 9, y - 7], [x + 9, y]], ...M.paint(col, 0.85), gloss: 0.3, cast: 0.35 });
    add({ name: 'Carriage scroll', type: 'path', pts: tube(arc(x - 7.5, y - 12.5, 2.4, 2.4, 0, 300, 8), 0.7), ...M.metal(K('sun'), 0.8) });
    add({ name: 'Cushion', type: 'path', soft: false, pts: rrect(x - 6, y - 5, x + 6, y - 1.5, 1.4), ...M.soft(K('pink'), 0.7) });
  } else if (kind === 'cupcake') {
    add({ name: 'Cupcake case', type: 'path', soft: false, pts: [[x - 7, y - 8], [x + 7, y - 8], [x + 5.4, y], [x - 5.4, y]], ...M.paint(col, 0.9), texture: 'stripes', seed: 2, cast: 0.3 });
    add({ name: 'Icing', type: 'path', pts: unionPts([{ x: x - 4, y: y - 10, r: 4 }, { x: x + 4, y: y - 10, r: 4 }, { x, y: y - 14, r: 4.6 }], 22, y - 7.5), ...M.soft('cream', 0.3), cast: 0.35 });
    add({ name: 'Cherry', type: 'ellipse', e: { cx: x, cy: y - 19, rx: 2, ry: 2 }, ...M.plastic(K('red'), 0.9) });
  } else if (kind === 'star') {
    add({ name: 'Star seat', type: 'path', pts: starPts(x, y - 8, 10, 0.55), ...M.plastic(K('sun'), 0.75), cast: 0.35 });
    add({ name: 'Saddle', type: 'path', soft: false, pts: rrect(x - 4, y - 10, x + 4, y - 6.5, 1.6), ...M.soft(col, 0.8) });
  } else if (kind === 'rocket') {
    add({ name: 'Rocket seat', type: 'path', pts: [[x - 10, y - 2], [x - 10, y - 10], [x + 4, y - 11], [x + 11, y - 6], [x + 4, y - 1]], sharp: [3], ...M.paint(col, 0.85), gloss: 0.35, cast: 0.35 });
    add({ name: 'Fin', type: 'path', pts: [[x - 8, y - 10], [x - 12, y - 15], [x - 6, y - 10.5]], sharp: [1], ...M.paint(K('sun'), 0.85) });
    add({ name: 'Window', type: 'ellipse', e: { cx: x + 3, cy: y - 6, rx: 1.8, ry: 1.8 }, ...M.glass(K('blue'), 0.4) });
  } else if (kind === 'teacup') {
    add({ name: 'Teacup seat', type: 'path', pts: [[x - 9, y - 12], [x + 9, y - 12], [x + 7, y - 3], [x, y], [x - 7, y - 3]], sharp: [0, 1], ...M.paint(col, 0.85), gloss: 0.35, cast: 0.35 });
    add({ name: 'Handle', type: 'path', pts: tube(arc(x + 9.5, y - 7.5, 2.6, 2.6, -80, 80, 6), 0.8), ...M.paint(col, 1.1) });
    icon(add, 'heart', x, y - 7, 5, { ramp: 'cream', tone: 0.2 });
  } else {
    add({ name: 'Cloud seat', type: 'path', pts: unionPts([{ x: x - 5, y: y - 5, r: 5 }, { x: x + 5, y: y - 5.5, r: 5 }, { x, y: y - 9, r: 5.5 }], 24, y), ...M.soft('cream', 0.25), cast: 0.35 });
    add({ name: 'Rainbow trim', type: 'path', pts: band(x, y, 6, 7.5, 180, 360, 10), ...M.paint(col, 0.8) });
  }
}
const carousel = family({
  theme: TH, id: 'carousel', name: 'Carousel', cat: 'Rides', tags: ['ride', 'carousel', 'big'], main: K('blue'), accent: K('pink'), seasons: ['winter'], night: true,
  spec: { seats: ['carriage', 'cupcake', 'star', 'rocket', 'teacup', 'cloud'], seats2: ['carriage', 'cupcake', 'star', 'rocket', 'teacup', 'cloud'], w: [104, 120], roof: [0, 1, 2] },
  draw(k) {
    const { q, r, add, night } = k;
    const W = Math.round(q.w);
    const hw = W / 2;
    const glow = [];
    const [ra, rb] = [[K('pink'), 'cream'], [K('blue'), 'cream'], [K('lilac'), K('sun')]][q.roof];
    add({ name: 'Base step', type: 'path', soft: false, pts: rrect(-hw - 3, -6, hw + 3, 0, 2), ...M.stone(K('stone'), r, 1.2) });
    const plat = add({ name: 'Platform', type: 'path', soft: false, pts: rrect(-hw, -15, hw, -5, 4), ...M.paint(K('blue'), 0.9), cast: 0.3 });
    for (let i = 0; i < 6; i++) add({ name: 'Platform panel', type: 'path', soft: false, pts: rrect(-hw + 4 + i * ((W - 8) / 6), -13, -hw + 4 + (i + 1) * ((W - 8) / 6) - 2.5, -7, 1.4), ramp: 'cream', tone: 0.5, shade: 0.4, rim: 0.4, outline: false, clip: plat.id });
    bulbs(add, { pts: [[-hw + 6, -10], [hw - 6, -10]], n: 6, ramp: K('sun'), night, glow, colours: [K('sun'), K('pink')], glowC: '#ffe6a6', r0: 1.2, every: 2, k: 0.3 });
    // the centre column with its mirrors
    const col = add({ name: 'Centre column', type: 'path', soft: false, pts: rrect(-13, -92, 13, -15, 2), ...M.paint(K('lilac'), 0.85), cast: 0.3 });
    for (const x of [-6.5, 6.5]) {
      add({ name: 'Mirror', type: 'path', pts: [...arc(x, -66, 4.4, 9, 180, 360, 6), [x + 4.4, -44], ...arc(x, -44, 4.4, 4, 0, 180, 4).slice(1, -1), [x - 4.4, -44]], ...M.glass('cream', 0.35), clip: col.id });
    }
    add({ name: 'Column frieze', type: 'path', soft: false, pts: rect(-14, -36, 14, -30), ramp: K('sun'), tone: 0.8, shade: 0.4, outline: false, clip: col.id });
    // poles and seats, at their own heights
    const kinds = [q.seats, q.seats2];
    const xs = [-hw * 0.72, -hw * 0.38, hw * 0.38, hw * 0.72];
    const seatIds = [];
    const cols = [K('pink'), K('mint'), K('red'), K('blue')];
    xs.forEach((x, i) => {
      add({ name: 'Brass pole', type: 'path', soft: false, pts: rrect(x - 1, -100, x + 1, -15, 0.5), ...M.metal(K('sun'), 0.8) });
      const y = -24 - (i % 2 ? 12 : 4);
      const n0 = k.data.shapes.length;
      add({ name: 'Pole collar', type: 'path', soft: false, pts: rrect(x - 1.8, y - 1, x + 1.8, y + 1.2, 0.5), ...M.metal(K('sun'), 0.6) });
      carouselSeat(add, r, kinds[i % 2], x, y, cols[i]);
      for (let n = n0; n < k.data.shapes.length; n++) seatIds.push(k.data.shapes[n].id);
    });
    // the rounding board, the canopy
    const rb2 = add({ name: 'Rounding board', type: 'path', soft: false, pts: rrect(-hw - 5, -104, hw + 5, -92, 2), ...M.paint('cream', 0.5), cast: 0.4 });
    for (let i = 0; i < 5; i++) icon(add, i % 2 ? 'heart' : 'star', -hw + (W * (i + 0.5)) / 5, -98, 7, { ramp: i % 2 ? K('pink') : K('sun') });
    void rb2;
    bulbs(add, { pts: [[-hw - 3, -92.5], [hw + 3, -92.5]], n: 10, ramp: K('sun'), night, glow, colours: [K('sun'), K('pink'), K('blue')], glowC: '#ffe6a6', r0: 1.15, every: 2, k: 0.3 });
    tentRoof(add, r, { yTop: -142, yEave: -104, w: W + 14, a: ra, b: rb, stripes: 12, scallops: 10, depth: 3.6, bulge: 0.55, flag: K('red'), pole: K('steel') });
    if (night) glow.push(glowAt(0, -60, 110, '#ffe2a6', 0.35));
    if (k.winter) {
      snowCap(add, k.rv, [[-hw - 7, -104], [-hw * 0.45, -128], [0, -142], [hw * 0.45, -128], [hw + 7, -104]], { thick: 3, ramp: K('snow'), drips: 2 });
      snowCap(add, k.rv, [[-hw - 3, -6], [hw + 3, -6]], { thick: 1.6, ramp: K('snow'), drips: 0 });
    }
    return { name: 'Carousel', tags: [q.seats, q.seats2], glow, moves: { kind: 'bob', parts: seatIds, amp: 2.2, period: 1.8 }, contact: { w: W + 10, a: 0.3 } };
  },
});

const teacups = family({
  theme: TH, id: 'teacup', name: 'Teacup ride', cat: 'Rides', tags: ['ride', 'teacup'], main: K('pink'), accent: 'cream', seasons: ['winter'],
  spec: { pattern: ['hearts', 'stripes', 'flowers', 'scallops'], shape: ['round', 'tall', 'flared'], col: [0, 1, 2, 3], pair: [0, 1] },
  draw(k) {
    const { q, r, add } = k;
    const cols = [K('pink'), K('blue'), K('mint'), K('lilac')];
    const cupOne = (x, s, col, pattern, shape) => {
      add({ name: 'Saucer', type: 'path', soft: false, pts: rrect(x - 30 * s, -7 * s, x + 30 * s, 0, 3.4 * s), ...M.paint('cream', 0.5), cast: 0.3 });
      add({ name: 'Saucer rim', type: 'path', soft: false, pts: rrect(x - 30 * s, -7 * s, x + 30 * s, -5 * s, 1), ramp: col, tone: 0.9, shade: 0.3, outline: false });
      const topW = (shape === 'flared' ? 27 : shape === 'tall' ? 20 : 23) * s;
      const botW = (shape === 'flared' ? 12 : shape === 'tall' ? 15 : 14) * s;
      const top = (shape === 'tall' ? -44 : -36) * s;
      const cup = add({ name: 'Cup', type: 'path', pts: sym([[0, top], [-topW, top], [-topW * 0.98, top * 0.7], [-topW * 0.78, top * 0.38], [-botW, -9 * s], [-botW * 0.7, -6 * s], [0, -6 * s]], x), ...M.paint(col, 0.85), gloss: 0.4, cast: 0.3 });
      add({ name: 'Handle', type: 'path', pts: tube(arc(x + topW * 0.98, top * 0.55, 7 * s, 7 * s, -80, 80, 8), 1.8 * s), ...M.paint(col, 1.05), cast: 0.3 });
      // the pattern band
      const by = top * 0.58;
      if (pattern === 'stripes') {
        for (let i = -3; i <= 3; i++) add({ name: 'Stripe', type: 'path', soft: false, pts: [[x + i * 7 * s - 2 * s, top - 1], [x + i * 7 * s + 2 * s, top - 1], [x + i * 4.6 * s + 1.4 * s, -5 * s], [x + i * 4.6 * s - 1.4 * s, -5 * s]], ramp: 'cream', tone: 0.3, shade: 0.3, outline: false, clip: cup.id });
      } else {
        add({ name: 'Pattern band', type: 'path', soft: false, pts: pattern === 'scallops' ? [...scallopEdge(x - topW, x + topW, by + 4 * s, 7, 3 * s), [x + topW, by - 4 * s], [x - topW, by - 4 * s]] : rect(x - topW, by - 4 * s, x + topW, by + 4 * s), ramp: 'cream', tone: 0.3, shade: 0.3, outline: false, clip: cup.id });
        if (pattern !== 'scallops') for (let i = -2; i <= 2; i++) icon(add, pattern === 'hearts' ? 'heart' : 'flower', x + i * 8.5 * s, by, 5.4 * s, { ramp: [K('red'), K('sun'), K('pink')][(i + 3) % 3], ramp3: K('sun') });
      }
      add({ name: 'Cup rim', type: 'ellipse', e: { cx: x, cy: top, rx: topW, ry: 4 * s }, ...M.paint('cream', 0.4) });
      add({ name: 'Inside', type: 'ellipse', e: { cx: x, cy: top + 0.4 * s, rx: topW - 2.2 * s, ry: 2.6 * s }, ramp: col, tone: 2.4, flat: true, outline: false });
      add({ name: 'Wheel in the cup', type: 'ellipse', e: { cx: x, cy: top - 1.6 * s, rx: 5 * s, ry: 1.6 * s }, ...M.metal(K('sun'), 0.9) });
      add({ name: 'Wheel post', type: 'path', soft: false, pts: rrect(x - 0.8 * s, top - 1.6 * s, x + 0.8 * s, top + 1.4 * s, 0.3), ...M.metal(K('steel'), 1.2) });
      return cup;
    };
    let tops = [];
    if (q.pair) {
      add({ name: 'Turntable', type: 'path', soft: false, pts: rrect(-46, -5, 46, 0, 2.4), ...M.paint(K('lilac'), 0.9), cast: 0.25 });
      cupOne(-18, 0.72, cols[(q.col + 1) % 4], q.pattern === 'hearts' ? 'flowers' : 'hearts', 'round');
      cupOne(18, 0.82, cols[q.col], q.pattern, q.shape);
      tops = [{ pts: [[-46, -5], [46, -5]], thick: 1.6 }];
    } else {
      cupOne(0, 1, cols[q.col], q.pattern, q.shape);
      tops = [{ pts: [[-30, -7], [30, -7]], thick: 1.6 }];
    }
    if (k.winter) for (const t of tops) snowCap(add, k.rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 0 });
    return { name: q.pair ? 'Teacups for two' : 'Spinning teacup', tags: [q.pattern], moves: { kind: 'sway', amount: 0.1 }, contact: { w: q.pair ? 96 : 64, a: 0.3 } };
  },
});

const ferris = family({
  theme: TH, id: 'ferris', name: 'Ferris wheel', cat: 'Rides', tags: ['ride', 'ferris wheel', 'big'], main: K('steel'), accent: K('pink'), seasons: ['winter'], night: true,
  spec: { R: [52, 62], cabins: [8, 10], col: [0, 1] },
  draw(k) {
    const { q, r, add, night } = k;
    const R = Math.round(q.R);
    const cy = -R - 22;
    const glow = [];
    const n = Math.round(q.cabins);
    const legR = [K('navy'), K('lilac')][q.col];
    // the base and the legs
    add({ name: 'Base', type: 'path', soft: false, pts: rrect(-38, -9, 38, 0, 2.4), ...M.stone(K('stone'), r, 1.1), cast: 0.2 });
    add({ name: 'Boarding deck', type: 'path', soft: false, pts: rrect(-16, -14, 16, -8.6, 1.6), ...M.wood(K('wood'), r, 0.9), cast: 0.3 });
    for (let i = 0; i < 3; i++) add({ name: 'Step', type: 'path', soft: false, pts: rrect(16 + i * 4, -11 + i * 3.6, 22 + i * 4, -8.6 + i * 3.6, 0.8), ...M.wood(K('wood'), r, 1.1 + i * 0.1) });
    for (const sx of [-1, 1]) {
      add({ name: 'Leg', type: 'path', pts: tube([[sx * 32, -8], [sx * 2, cy]], 2.8, 2), ...M.metal(legR, 1.15), cast: 0.25 });
      add({ name: 'Leg brace', type: 'path', pts: tube([[sx * 22, -32], [sx * 6, -32]], 1.1), ...M.metal(legR, 1.35) });
    }
    // the wheel (these parts turn)
    const turn = [];
    const T = (s) => {
      turn.push(s.id);
      return s;
    };
    for (let i = 0; i < n; i++) {
      const a0 = (i * 360) / n;
      const a1 = ((i + 1) * 360) / n;
      T(add({ name: 'Sail', type: 'path', soft: false, pts: [[0, cy], ...arc(0, cy, R * 0.6, R * 0.6, a0, a1, 4)], ramp: [K('pink'), K('sun'), K('blue'), K('mint')][i % 4], tone: 0.6, shade: 0.3, alpha: 0.62, outline: false }));
    }
    for (let i = 0; i < n; i++) {
      const a = ((i * 360) / n) * DEG;
      T(add({ name: 'Spoke', type: 'line', pts: [[Math.cos(a) * 4, cy + Math.sin(a) * 4], [Math.cos(a) * (R - 2), cy + Math.sin(a) * (R - 2)]], ramp: K('steel'), tone: 1.2, w: 1.1 }));
    }
    T(add({ name: 'Inner rim', type: 'path', pts: band(0, cy, R * 0.6 - 1.6, R * 0.6, -90, 90, 14), ...M.metal('cream', 0.6) }));
    T(add({ name: 'Inner rim', type: 'path', pts: band(0, cy, R * 0.6 - 1.6, R * 0.6, 90, 270, 14), ...M.metal('cream', 0.6) }));
    T(add({ name: 'Rim', type: 'path', pts: band(0, cy, R - 3.6, R, -90, 90, 20), ...M.paint(K('pink'), 0.9), cast: 0.3 }));
    T(add({ name: 'Rim', type: 'path', pts: band(0, cy, R - 3.6, R, 90, 270, 20), ...M.paint(K('pink'), 1), cast: 0.3 }));
    const rimBulbs = bulbs(add, { pts: arc(0, cy, R - 1.8, R - 1.8, -90, 270, 40), n: n * 2, ramp: K('sun'), night, glow: null, colours: [K('sun'), 'cream'], r0: 1.1 });
    turn.push(...rimBulbs);
    add({ name: 'Hub', type: 'ellipse', e: { cx: 0, cy, rx: 7, ry: 7 }, ...M.metal(K('sun'), 0.8), cast: 0.3 });
    add({ name: 'Hub star', type: 'path', pts: starPts(0, cy, 4.4, 0.5), ramp: K('red'), tone: 0.8, shade: 0.3, gloss: 0.4, outline: false });
    // the cabins hanging from the rim
    const cabCols = [K('pink'), K('blue'), K('sun'), K('mint'), K('lilac')];
    for (let i = 0; i < n; i++) {
      const a = ((i * 360) / n + 90 / n) * DEG;
      const px = Math.cos(a) * R;
      const py = cy + Math.sin(a) * R;
      add({ name: 'Hanger', type: 'line', pts: [[px, py], [px, py + 4]], ramp: K('steel'), tone: 1.6, w: 1 });
      add({ name: 'Cabin roof', type: 'path', pts: arc(px, py + 5.5, 6, 3.4, 180, 360, 6), ...M.paint(cabCols[i % 5], 0.8), cast: 0.3 });
      const cab = add({ name: 'Cabin', type: 'path', soft: false, pts: rrect(px - 5.4, py + 5, px + 5.4, py + 14, 2.6), ...M.paint(cabCols[i % 5], 1), cast: 0.3 });
      add({ name: 'Cabin window', type: 'path', soft: false, pts: rrect(px - 3.6, py + 6.4, px + 3.6, py + 9.8, 1.2), ramp: night ? 'butter' : K('blue'), tone: night ? 0.2 : 0.6, shade: 0.3, gloss: 0.5, outline: false, clip: cab.id });
    }
    if (night) {
      glow.push(glowAt(0, cy, R * 1.6, '#ffe6b0', 0.3));
      for (let i = 0; i < 4; i++) glow.push(glowAt(Math.cos((i * 90 + 45) * DEG) * R, cy + Math.sin((i * 90 + 45) * DEG) * R, 30, '#ffe6b0', 0.25));
    }
    if (k.winter) {
      snowCap(add, k.rv, [[-38, -9], [38, -9]], { thick: 2, ramp: K('snow'), drips: 1 });
      snowCap(add, k.rv, arc(0, cy, R, R, 215, 325, 12), { thick: 2.4, ramp: K('snow'), drips: 1 });
    }
    return { name: 'Ferris wheel', glow, moves: { kind: 'spin', parts: turn, pivot: [0, cy], speed: 0.25, drive: 'motor' }, contact: { w: 80, a: 0.3 } };
  },
});

const dropTower = family({
  theme: TH, id: 'droptower', name: 'Drop tower', cat: 'Rides', tags: ['ride', 'tower', 'big'], main: K('blue'), accent: K('sun'), seasons: ['winter'], night: true,
  spec: { h: [128, 150], col: [0, 1, 2], ring: [0.4, 0.62] },
  draw(k) {
    const { q, r, add, night } = k;
    const H = Math.round(q.h);
    const glow = [];
    const [ca, cb] = [[K('blue'), 'cream'], [K('pink'), 'cream'], [K('lilac'), K('sun')]][q.col];
    add({ name: 'Base', type: 'path', soft: false, pts: rrect(-26, -8, 26, 0, 3), ...M.stone(K('stone'), r, 1.1), cast: 0.2 });
    for (let i = 0; i < 6; i++) add({ name: 'Fence post', type: 'path', soft: false, pts: rrect(-24 + i * 9.6 - 0.8, -16, -24 + i * 9.6 + 0.8, -8, 0.4), ...M.metal(K('steel'), 1.1) });
    add({ name: 'Fence rail', type: 'path', soft: false, pts: rrect(-25, -16.5, 25, -14.6, 0.8), ...M.metal(K('sun'), 0.9) });
    const col = add({ name: 'Tower', type: 'path', soft: false, pts: rrect(-6, -H, 6, -7, 2.4), ...M.paint(ca, 0.9), cast: 0.25 });
    for (let y = -H + 4; y < -10; y += 14) add({ name: 'Tower stripe', type: 'path', soft: false, pts: [[-8, y], [8, y - 6], [8, y - 1], [-8, y + 5]], ramp: cb, tone: 0.5, shade: 0.3, outline: false, clip: col.id });
    bulbs(add, { pts: [[0, -H + 14], [0, -24]], n: 9, ramp: K('sun'), night, glow, colours: [K('sun'), K('pink')], glowC: '#ffe6a6', r0: 1.1, every: 3, k: 0.25 });
    // the crown on top
    add({ name: 'Crown band', type: 'path', soft: false, pts: rrect(-11, -H - 6, 11, -H + 3, 2), ...M.paint(K('sun'), 0.85), cast: 0.3 });
    add({ name: 'Crown', type: 'path', pts: [[-11, -H - 6], [-11, -H - 13], [-6, -H - 9], [0, -H - 16], [6, -H - 9], [11, -H - 13], [11, -H - 6]], sharp: [0, 1, 3, 5, 6], ...M.metal(K('sun'), 0.7), cast: 0.3 });
    add({ name: 'Top light', type: 'ellipse', e: { cx: 0, cy: -H - 18.5, rx: 2.6, ry: 2.6 }, ramp: K('red'), tone: night ? 0.1 : 0.8, shade: 0.3, gloss: 0.7, outline: !night });
    if (night) glow.push(glowAt(0, -H - 18, 40, '#ff9aa8', 0.45));
    // the seat ring (it rides up and down)
    const ry = -H * q.ring;
    const ids = [];
    ids.push(add({ name: 'Seat ring', type: 'path', soft: false, pts: rrect(-20, ry - 4, 20, ry + 4, 3), ...M.paint(K('red'), 0.9), cast: 0.35 }).id);
    for (const sx of [-14, -5, 5, 14]) {
      ids.push(add({ name: 'Seat', type: 'path', soft: false, pts: rrect(sx - 3.8, ry - 13, sx + 3.8, ry + 2, 2), ...M.soft(K('navy'), 1), cast: 0.3 }).id);
      ids.push(add({ name: 'Harness', type: 'path', pts: tube(arc(sx, ry - 9, 2.8, 3.6, 180, 0, 8), 0.85), ...M.soft(K('sun'), 0.8) }).id);
    }
    if (k.winter) {
      snowCap(add, k.rv, [[-11, -H - 6], [11, -H - 6]], { thick: 2, ramp: K('snow'), drips: 1 });
      snowCap(add, k.rv, [[-26, -8], [26, -8]], { thick: 1.8, ramp: K('snow'), drips: 0 });
    }
    return { name: 'Drop tower', glow, moves: { kind: 'bob', parts: ids, amp: 3, period: 3.2 }, contact: { w: 54, a: 0.3 } };
  },
});

const swingRide = family({
  theme: TH, id: 'swingride', name: 'Swing ride', cat: 'Rides', tags: ['ride', 'swings', 'big'], main: K('pink'), accent: K('sun'), seasons: ['winter'], night: true,
  spec: { col: [0, 1, 2], top: ['tent', 'dome'], spread: [0.85, 1.1] },
  draw(k) {
    const { q, r, add, night } = k;
    const glow = [];
    const [ca, cb] = [[K('pink'), 'cream'], [K('mint'), 'cream'], [K('blue'), K('sun')]][q.col];
    add({ name: 'Base', type: 'path', soft: false, pts: rrect(-30, -7, 30, 0, 3), ...M.stone(K('stone'), r, 1.1), cast: 0.2 });
    add({ name: 'Pole', type: 'path', soft: false, pts: rrect(-4, -96, 4, -6, 1.6), ...M.paint(cb === 'cream' ? K('lilac') : K('navy'), 0.9) });
    add({ name: 'Pole band', type: 'path', soft: false, pts: rrect(-5, -40, 5, -34, 1.2), ...M.metal(K('sun'), 0.8) });
    // the turning crown, chains flying out, little seats
    const sp = q.spread;
    for (const [sx, d, h] of [[-1, 44, 50], [-1, 22, 56], [1, 22, 56], [1, 44, 50]]) {
      const ax = sx * (d > 30 ? 30 : 14);
      const bx = sx * d * sp;
      const by = -96 + h;
      add({ name: 'Chain', type: 'line', pts: [[ax, -92], [bx - sx * 2, by - 3]], ramp: K('steel'), tone: 1.6, w: 0.8 });
      add({ name: 'Chain', type: 'line', pts: [[ax + sx * 4, -92], [bx + sx * 2, by - 3]], ramp: K('steel'), tone: 1.6, w: 0.8 });
      add({ name: 'Swing seat', type: 'path', soft: false, pts: [[bx - 4, by - 4], [bx + 4, by - 4], [bx + 3.6, by + 1], [bx - 3.6, by + 1]], ...M.plastic([K('sun'), K('red'), K('blue'), K('mint')][(sx + 1 + (d > 30 ? 1 : 0)) % 4], 0.9), cast: 0.3 });
      add({ name: 'Seat back', type: 'path', soft: false, pts: rrect(bx - (sx > 0 ? 4 : -1.4) - 1.4, by - 11, bx - (sx > 0 ? 4 : -1.4) + 1.4, by - 3, 1), ...M.plastic([K('sun'), K('red'), K('blue'), K('mint')][(sx + 1 + (d > 30 ? 1 : 0)) % 4], 1.1) });
    }
    add({ name: 'Crown ring', type: 'path', soft: false, pts: rrect(-36, -97, 36, -89, 3), ...M.paint('cream', 0.5), cast: 0.4 });
    bulbs(add, { pts: [[-34, -93], [34, -93]], n: 9, ramp: K('sun'), night, glow, colours: [K('sun'), K('pink'), K('blue')], glowC: '#ffe6a6', r0: 1.1, every: 2, k: 0.3 });
    if (q.top === 'tent') tentRoof(add, r, { yTop: -122, yEave: -97, w: 78, a: ca, b: cb, stripes: 10, scallops: 9, depth: 3.4, flag: K('sun'), pole: K('steel') });
    else domeRoof(add, r, { yBase: -97, w: 74, h: 22, a: ca, b: cb, stripes: 10, finial: K('sun'), star: true });
    if (night) glow.push(glowAt(0, -70, 90, '#ffe2a6', 0.3));
    if (k.winter) snowCap(add, k.rv, q.top === 'tent' ? [[-39, -97], [0, -122], [39, -97]] : arc(0, -97, 37, 22, 180, 360, 12), { thick: 2.8, ramp: K('snow'), drips: 1 });
    return { name: 'Swing ride', tags: [q.top], glow, contact: { w: 70, a: 0.3 } };
  },
});

const bumperCar = family({
  theme: TH, id: 'bumpercar', name: 'Bumper car', cat: 'Rides', tags: ['ride', 'bumper car', 'vehicle'], main: K('red'), accent: K('sun'), night: true,
  spec: { col: [0, 1, 2, 3, 4], deco: ['star', 'heart', 'flame', 'number'] },
  draw(k) {
    const { q, add, night } = k;
    const glow = [];
    const col = [K('red'), K('blue'), K('mint'), K('sun'), K('lilac')][q.col];
    // the pole up to the ceiling grid, its spark shoe
    add({ name: 'Pole', type: 'path', soft: false, pts: rrect(-15, -62, -13, -14, 0.8), ...M.metal(K('steel'), 1.1) });
    add({ name: 'Pole spring', type: 'line', pts: Array.from({ length: 9 }, (_, i) => [-14 + (i % 2 ? 1.6 : -1.6), -30 - i * 1.2]), ramp: K('steel'), tone: 1.4, w: 0.8 });
    add({ name: 'Spark shoe', type: 'path', soft: false, pts: rrect(-17, -65, -11, -61.6, 1.2), ...M.metal(K('sun'), 0.8) });
    if (night) {
      add({ name: 'Spark', type: 'path', soft: false, pts: starPts(-14, -67, 3.2, 0.3, 4), ramp: K('blue'), tone: 0, flat: true, outline: false });
      glow.push(glowAt(-14, -66, 26, '#a8e6ff', 0.5));
    }
    // the rubber bumper, the body, its seat and wheel
    add({ name: 'Rubber bumper', type: 'path', soft: false, pts: rrect(-21, -9, 21, -1, 4), ramp: K('navy'), tone: 1.6, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.2 });
    const b = add({ name: 'Car body', type: 'path', pts: [[-19, -8], [-20, -14], [-16, -21], [-4, -22], [6, -18], [15, -19], [20, -14], [19, -8]], ...M.plastic(col, 0.9), cast: 0.35 });
    add({ name: 'Fender shine', type: 'path', pts: [[-15, -19], [-6, -20.4], [-10, -18]], ramp: 'cream', tone: 0, flat: true, alpha: 0.5, outline: false, clip: b.id });
    add({ name: 'Seat back', type: 'path', soft: false, pts: rrect(-14, -31, -5, -18, 3), ...M.soft(K('navy'), 1), cast: 0.35 });
    add({ name: 'Steering column', type: 'path', pts: tube([[6, -18], [3, -25]], 0.9), ...M.metal(K('steel'), 1.2) });
    add({ name: 'Steering wheel', type: 'ellipse', e: { cx: 2.6, cy: -26, rx: 3.6, ry: 1.6, a: -20 }, ...M.plastic(K('navy'), 1.2) });
    if (q.deco === 'number') add({ name: 'Number disc', type: 'ellipse', e: { cx: 10, cy: -13, rx: 4, ry: 3.6 }, ...M.paint('cream', 0.3) });
    icon(add, q.deco === 'flame' ? 'heart' : q.deco === 'number' ? 'star' : q.deco, 10, -13, q.deco === 'number' ? 5 : 7, { ramp: q.deco === 'number' ? col : 'cream', tone: q.deco === 'number' ? 0.9 : 0.25 });
    add({ name: 'Headlamp', type: 'ellipse', e: { cx: 18.4, cy: -12, rx: 1.4, ry: 1.6 }, ramp: 'butter', tone: night ? 0 : 0.7, gloss: 0.8, shade: 0.2, outline: !night });
    if (night) glow.push(glowAt(19, -12, 22, '#fff2c0', 0.35));
    return { name: 'Bumper car', tags: [q.deco], glow, contact: { w: 46, a: 0.32 } };
  },
});

const arch = family({
  theme: TH, id: 'arch', name: 'Entrance arch', cat: 'Gates', tags: ['gate', 'arch', 'entrance', 'big'], main: K('lilac'), accent: K('pink'), seasons: ['winter'], night: true,
  spec: { w: [118, 136], tower: ['cone', 'dome'], col: [0, 1] },
  draw(k) {
    const { q, r, add, night } = k;
    const W = Math.round(q.w);
    const hw = W / 2;
    const glow = [];
    const tw = [K('lilac'), K('blue')][q.col];
    const roofR = [K('pink'), K('mint')][q.col];
    const tops = [];
    // the arch sign between the towers (behind them)
    const ay = -78;
    const archBand = add({ name: 'Arch sign', type: 'path', pts: [...arc(0, ay + 30, hw - 6, 44, 180, 360, 16), ...arc(0, ay + 30, hw - 6, 32, 360, 180, 16)], ...M.paint('cream', 0.45), cast: 0.4 });
    void archBand;
    add({ name: 'Arch trim', type: 'path', pts: band(0, ay + 30, hw - 6, hw - 4, 180, 360, 18, 44 / (hw - 6)), ...M.paint(K('pink'), 0.9) });
    const icons = ['star', 'ticket', 'heart', 'ticket', 'star'];
    icons.forEach((ic, i) => {
      const a = (200 + i * 35) * DEG;
      icon(add, ic, Math.cos(a) * (hw - 6) * 0.86, ay + 30 + Math.sin(a) * 38, ic === 'ticket' ? 10 : 8, { ramp: [K('sun'), K('red'), K('pink')][i % 3], ramp3: K('sun') });
    });
    bulbs(add, { pts: arc(0, ay + 30, hw - 3, 47, 185, 355, 24), n: 15, ramp: K('sun'), night, glow, colours: [K('sun'), K('pink'), K('blue')], glowC: '#ffe6a6', r0: 1.2, every: 3, k: 0.28 });
    tops.push({ pts: arc(0, ay + 30, hw - 5, 46, 200, 340, 14), thick: 2.6 });
    // the valance under it and the gate posts
    add({ name: 'Valance', type: 'path', soft: false, pts: [[-hw + 18, -62], [hw - 18, -62], ...scallopEdge(-hw + 18, hw - 18, -58, 9, 3.4).reverse()], ...M.cloth(K('pink'), r, 0.9), cast: 0.4 });
    // the towers
    for (const sx of [-1, 1]) {
      const x = sx * (hw - 9);
      add({ name: 'Tower', type: 'path', soft: false, pts: rrect(x - 10, -76, x + 10, 0, 2), ...M.paint(tw, 0.95), texture: 'bricks', seed: r.int(1, 99), cast: 0.3 });
      add({ name: 'Tower band', type: 'path', soft: false, pts: rrect(x - 11, -78, x + 11, -72, 1.4), ...M.paint('cream', 0.5), cast: 0.35 });
      add({ name: 'Tower window', type: 'path', pts: [[x - 3.6, -44], [x - 3.6, -54], ...arc(x, -54, 3.6, 4, 180, 360, 6).slice(1, -1), [x + 3.6, -54], [x + 3.6, -44]], sharp: [0, 7], ramp: night ? 'butter' : K('blue'), tone: night ? 0.15 : 0.7, shade: 0.35, gloss: 0.5 });
      if (night) glow.push(glowAt(x, -49, 30, '#ffe6a6', 0.4));
      add({ name: 'Tower door', type: 'path', pts: [[x - 4.4, 0], [x - 4.4, -12], ...arc(x, -12, 4.4, 4.4, 180, 360, 6).slice(1, -1), [x + 4.4, -12], [x + 4.4, 0]], sharp: [0, 7], ...M.wood(K('wood'), r, 1.3) });
      if (q.tower === 'cone') {
        add({ name: 'Turret roof', type: 'path', pts: [[x - 13, -77], [x - 6, -92], [x, -108], [x + 6, -92], [x + 13, -77]], sharp: [0, 2, 4], ramp: roofR, tone: 0.9, shade: 0.55, rim: 0.5, texture: 'tiles', seed: r.int(1, 99), cast: 0.4 });
        tops.push({ pts: [[x - 13, -77], [x, -108], [x + 13, -77]], thick: 2.4 });
        add({ name: 'Flag pole', type: 'line', pts: [[x, -107], [x, -118]], ramp: K('steel'), tone: 1.4, w: 1 });
        add({ name: 'Flag', type: 'path', pts: [[x + 0.5, -118], [x + 9, -116], [x + 0.5, -112]], sharp: [0, 1, 2], ...M.cloth(K('sun'), r, 0.8) });
      } else {
        domeRoof(add, r, { x, yBase: -77, w: 24, h: 16, a: roofR, b: 'cream', stripes: 6, finial: K('sun'), star: true });
        tops.push({ pts: arc(x, -77, 12, 16, 180, 360, 10), thick: 2.4 });
      }
    }
    if (night) glow.push(glowAt(0, -60, 80, '#ffe2a6', 0.25));
    if (k.winter) for (const t of tops) snowCap(add, k.rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 1 });
    return { name: 'Park entrance arch', tags: [q.tower], glow, contact: { w: W, a: 0.25 } };
  },
});

const fountain = family({
  theme: TH, id: 'fountain', name: 'Fountain', cat: 'Plaza', tags: ['fountain', 'water', 'plaza'], main: K('stone'), accent: K('blue'), seasons: ['winter'], night: true,
  spec: { tiers: [1, 2], w: [56, 70], deco: ['star', 'heart', 'ball'] },
  draw(k) {
    const { q, r, add, night, winter } = k;
    const W = Math.round(q.w);
    const hw = W / 2;
    const glow = [];
    const water = K('blue');
    add({ name: 'Basin', type: 'path', soft: false, pts: rrect(-hw, -13, hw, 0, 4), ...M.stone(K('stone'), r, 1), texture: 'blocks', cast: 0.3 });
    add({ name: 'Basin rim', type: 'path', soft: false, pts: rrect(-hw - 2, -15.5, hw + 2, -11.5, 2), ...M.stone(K('stone'), r, 0.7), cast: 0.35 });
    add({ name: 'Pool', type: 'ellipse', e: { cx: 0, cy: -14.5, rx: hw - 2, ry: 2.4 }, ramp: winter ? K('snow') : water, tone: winter ? 0.2 : 0.8, shade: 0.3, gloss: 0.5, outline: false });
    const topY = q.tiers === 2 ? -56 : -40;
    add({ name: 'Column', type: 'path', pts: sym([[0, topY + 6], [-4.4, topY + 6], [-3.2, -24], [-5.6, -16], [0, -16]]), ...M.stone(K('stone'), r, 0.9) });
    add({ name: 'Bowl', type: 'path', pts: sym([[0, -38], [-20, -38], [-17, -33], [-9, -29], [-4, -27], [0, -27]]), ...M.stone(K('stone'), r, 0.8), cast: 0.35 });
    if (q.tiers === 2) add({ name: 'Small bowl', type: 'path', pts: sym([[0, -54], [-11, -54], [-9, -50], [-4, -47], [0, -47]]), ...M.stone(K('stone'), r, 0.75), cast: 0.35 });
    if (q.deco === 'ball') add({ name: 'Top ball', type: 'ellipse', e: { cx: 0, cy: topY - 1, rx: 4.4, ry: 4.4 }, ...M.plastic(K('pink'), 0.8), cast: 0.3 });
    else icon(add, q.deco, 0, topY - 2, 10, { ramp: q.deco === 'star' ? K('sun') : K('pink') });
    if (!winter) {
      // the water: a little plume from the top, thin streams falling into the bowl, a soft curtain off its lip
      const bowlY = q.tiers === 2 ? -54 : -38;
      add({ name: 'Water plume', type: 'path', pts: [[0, topY - 14], [2.4, topY - 9], [2, topY - 5], [0, topY - 4], [-2, topY - 5], [-2.4, topY - 9]], ramp: water, tone: 0.25, shade: 0.2, alpha: 0.7, gloss: 0.5, outline: false });
      for (const sx of [-1, 1]) {
        add({ name: 'Water stream', type: 'path', pts: tube(smoothLine([[sx * 1.6, topY - 10], [sx * 6, topY - 12], [sx * 9, topY - 6], [sx * 10, bowlY - 0.6]], 4), 0.8, 0.45), ramp: water, tone: 0.3, shade: 0.2, alpha: 0.6, outline: false });
        add({ name: 'Water curtain', type: 'path', pts: [[sx * 19, -38.4], [sx * 21.6, -33], [sx * 23, -24], [sx * 22, -15.6], [sx * 19.6, -15.6], [sx * 19.4, -24], [sx * 18, -33]], ramp: water, tone: 0.45, shade: 0.25, alpha: 0.55, gloss: 0.3, outline: false });
        add({ name: 'Splash ring', type: 'ellipse', e: { cx: sx * 21, cy: -15, rx: 3.4, ry: 0.9 }, ramp: 'cream', tone: 0.1, flat: true, alpha: 0.7, outline: false });
      }
      for (const [x, y] of [[-hw * 0.6, -18], [hw * 0.55, -17.5], [-6, -41], [7, -42]]) add({ name: 'Glint', type: 'path', soft: false, pts: starPts(x, y, 2, 0.28, 4), ramp: 'cream', tone: 0, flat: true, outline: false });
    }
    if (night) {
      for (const x of [-hw * 0.5, 0, hw * 0.5]) glow.push(glowAt(x, -14, 34, '#a8e6ff', 0.35));
    }
    if (winter) {
      snowCap(add, k.rv, [[-hw - 2, -15.5], [hw + 2, -15.5]], { thick: 2.6, ramp: K('snow'), drips: 2 });
      snowCap(add, k.rv, [[-20, -38], [20, -38]], { thick: 2.6, ramp: K('snow'), drips: 1 });
    }
    return { name: q.tiers === 2 ? 'Tiered fountain' : 'Plaza fountain', tags: [q.deco], glow, contact: { w: W + 6, a: 0.3 } };
  },
});

// ---------- all the families ----------
export const FAMILIES = [
  coaster,
  coasterCar,
  carousel,
  teacups,
  ferris,
  dropTower,
  swingRide,
  bumperCar,
  arch,
  fountain,
  stallFamily(S, { kinds: STALL_KINDS }),
  cartFamily(S, { kinds: CART_KINDS }),
  benchFamily(S, { styles: ['curvy', 'slats', 'picnic'] }),
  lampFamily(S, { styles: ['twin', 'globe', 'bulbs', 'mushroom'] }),
  binFamily(S, { styles: ['rocket', 'dome', 'trio'] }),
  planterFamily(S, { styles: ['ball', 'twin', 'cone', 'flowers'], pots: ['tub', 'urn', 'box'] }),
  treeFamily(S, { styles: ['round', 'cloud'] }),
  fenceFamily(S, { styles: ['queue', 'railing', 'hedge', 'picket'] }),
  signFamily(S, {
    styles: ['arrows', 'height', 'map', 'aframe'],
    mapDraw(add, r, clip, H) {
      add({ name: 'Map coaster', type: 'line', pts: smoothLine([[-15, -H * 0.4], [-10, -H * 0.66], [-6, -H * 0.42], [-1, -H * 0.7], [3, -H * 0.45]], 3), ramp: K('pink'), tone: 0.8, w: 1.2, clip });
      add({ name: 'Map wheel', type: 'ellipse', e: { cx: 12, cy: -H * 0.42, rx: 3, ry: 3 }, ramp: K('sun'), tone: 0.7, shade: 0.3, outline: false, clip });
    },
  }),
  flagFamily(S, { styles: ['pole', 'bunting', 'banner'] }),
  balloonFamily(S, { styles: ['bunch', 'arch', 'pillar'] }),
];

// ---------- backgrounds ----------
const leafSwaps = seasonSwaps({
  spring: { [K('leaf')]: K('mint') },
  autumn: { [K('leaf')]: K('autumn') },
  winter: { [K('leaf')]: K('snow'), [K('mint')]: K('snow') },
});
const midway = bgFamily(TH, 'midway', 'Midway skyline', (sd, seed) => {
  const lamps = [];
  const far = rowLayer(sd + 2, {
    id: 'rides', name: 'Far rides', depth: 0.3, scroll: 0.3, y: 262, w: 640, haze: 0.42, n: 3, gap: 180,
    draw(add, r, x, i) {
      if (i === 0) ferrisSil(add, x, 54, { ramp: K('lilac'), car: K('pink'), tone: 1.05, cars: 10, lamps, layer: 'rides' });
      else if (i === 1) coasterSil(add, x - 90, x + 90, { ramp: K('blue'), rail: K('pink'), hi: 96, lo: 22, loop: true, lamps, layer: 'rides', seed: sd });
      else {
        add({ name: 'Drop tower', type: 'path', soft: false, pts: rrect(x - 4, -140, x + 4, 2, 2), ramp: K('blue'), tone: 1.05, shade: 0.35, rim: 0.3 });
        add({ name: 'Tower crown', type: 'path', pts: [[x - 8, -140], [x - 8, -146], [x - 4, -143], [x, -150], [x + 4, -143], [x + 8, -146], [x + 8, -140]], sharp: [0, 1, 3, 5, 6], ramp: K('sun'), tone: 1, shade: 0.3 });
        add({ name: 'Seat ring', type: 'path', soft: false, pts: rrect(x - 13, -70, x + 13, -64, 2), ramp: K('pink'), tone: 1.05, shade: 0.3 });
        lamps.push({ layer: 'rides', x: r1(x), y: -152, r: 14, c: '#ff9aa8', k: 0.7 });
      }
    },
  });
  const mid = rowLayer(sd + 3, {
    id: 'park', name: 'Tents and trees', depth: 0.55, scroll: 0.55, y: 300, w: 640, haze: 0.14, ink: 0.4, n: 7, gap: 80,
    ground: K('leaf'), groundTone: 1.05, amp: 3,
    draw(add, r, x, i) {
      if (i % 3 === 0) tentSil(add, x, 64, 54, { a: [K('pink'), K('blue'), K('red')][i % 3], b: 'cream', tone: 0.95, lamps, layer: 'park' });
      else treeSil(add, x, r.range(1.1, 1.4), { ramp: K('leaf'), trunk: K('wood'), tone: 1.05, seed: r.int(1, 99) });
    },
  });
  const near = rowLayer(sd + 4, {
    id: 'path', name: 'Hedges and lamps', depth: 0.8, scroll: 0.8, y: 336, w: 640, haze: 0.02, ink: 0.6, n: 6, gap: 90,
    ground: K('stone'), groundTone: 0.75,
    draw(add, r, x, i) {
      if (i % 2) {
        add({ name: 'Lamp post', type: 'path', soft: false, pts: rrect(x - 1.4, -48, x + 1.4, 2, 0.7), ramp: K('steel'), tone: 1.1, shade: 0.4, rim: 0.3 });
        for (const sx of [-1, 1]) add({ name: 'Globe', type: 'ellipse', e: { cx: x + sx * 6, cy: -50, rx: 3.8, ry: 4 }, ramp: K('sun'), tone: 0.5, shade: 0.3, gloss: 0.5 });
        add({ name: 'Lamp arms', type: 'line', pts: [[x - 6, -46], [x, -44], [x + 6, -46]], ramp: K('steel'), tone: 1.2, w: 1.2 });
        lamps.push({ layer: 'path', x: r1(x - 6), y: -50, r: 26, c: '#ffe2a0', k: 0.6 }, { layer: 'path', x: r1(x + 6), y: -50, r: 26, c: '#ffe2a0', k: 0.6 });
      } else {
        const w = r.range(50, 70);
        add({ name: 'Hedge', type: 'path', pts: [[x - w / 2, 2], [x - w / 2 - 1, -10], [x - w / 2 + 3, -15], [x, -16.5], [x + w / 2 - 3, -15], [x + w / 2 + 1, -10], [x + w / 2, 2]], ramp: K('leaf'), tone: 1.15, shade: 0.5, rim: 0.45, texture: 'leaves', seed: r.int(1, 99) });
        for (let j = 0; j < 3; j++) add({ name: 'Flower', type: 'ellipse', e: { cx: x - w * 0.3 + j * w * 0.3, cy: -12 + (j % 2) * 3, rx: 2.4, ry: 2.2 }, ramp: [K('pink'), K('sun'), K('lilac')][j], tone: 0.6, shade: 0.3, outline: false });
      }
    },
  });
  return bgSet({
    theme: TH, id: 'midway', name: 'Midway skyline', tags: ['park', 'rides', 'tents'], seed,
    sky: SKIES.bright,
    layers: [
      cloudsLayer(sd + 1, { y: 150, n: 4, ramp: 'cream', under: K('blue'), scale: 1.1 }),
      hillsLayer(sd + 5, { id: 'far_hills', name: 'Far hills', depth: 0.14, scroll: 0.18, y: 246, ramp: K('mint'), tone: 1.0, amp: 14, haze: 0.5, trees: 9, treeRamp: K('leaf'), treeSize: 0.8 }),
      far,
      mid,
      near,
    ],
    fog: [{ between: ['far_hills', 'rides'], y: 250, h: 26, colour: '#fff2f6', alpha: 0.3 }],
    foreground: [frameLayer(sd + 6, { ramp: K('leaf'), n: 2, gap: 420 })],
    lamps,
    seasons: leafSwaps,
  });
});
const coasterHills = bgFamily(TH, 'coaster_hills', 'Coaster hills', (sd, seed) => {
  const lamps = [];
  const big = handLayer({
    id: 'coaster', name: 'The big coaster', depth: 0.45, scroll: 0.45, y: 292, w: 960, haze: 0.18, ink: 0.3,
    draw(add) {
      const r = seeded2(sd + 9);
      const track = coasterSil(add, 0, 960, { ramp: K('blue'), rail: K('pink'), tone: 1.1, hi: 150, lo: 30, loop: false, lamps, layer: 'coaster', seed: sd + 3, thick: 3.4 });
      void track;
      // a loop and a little station
      add({ name: 'Loop', type: 'path', pts: band(430, -70, 31, 38, 0, 180, 14), ramp: K('pink'), tone: 1.1, shade: 0.3, rim: 0.3 });
      add({ name: 'Loop', type: 'path', pts: band(430, -70, 31, 38, 180, 360, 14), ramp: K('pink'), tone: 1.1, shade: 0.3, rim: 0.3 });
      add({ name: 'Loop leg', type: 'path', soft: false, pts: rect(427.6, -34, 432.4, 4), ramp: K('blue'), tone: 1.2, flat: true, outline: false });
      for (let i = 0; i < 10; i++) lamps.push({ layer: 'coaster', x: r1(430 + Math.cos(i * 36 * DEG) * 35), y: r1(-70 + Math.sin(i * 36 * DEG) * 35), r: 8, c: '#fff0b8', k: 0.55 });
      add({ name: 'Station', type: 'path', soft: false, pts: rrect(60, -40, 130, 4, 2), ramp: 'cream', tone: 0.9, shade: 0.35, rim: 0.3 });
      add({ name: 'Station roof', type: 'path', pts: [[52, -40], [95, -60], [138, -40]], sharp: [0, 1, 2], ramp: K('red'), tone: 1, shade: 0.35, texture: 'tiles', seed: 3 });
      for (let i = 0; i < 4; i++) add({ name: 'Station window', type: 'path', soft: false, pts: rrect(68 + i * 15, -30, 78 + i * 15, -20, 1.4), ramp: K('blue'), tone: 0.8, flat: true, outline: false });
      for (let i = 0; i < 4; i++) lamps.push({ layer: 'coaster', x: 73 + i * 15, y: -25, r: 12, c: '#ffe2a0', k: 0.6 });
      void r;
    },
  });
  return bgSet({
    theme: TH, id: 'coaster_hills', name: 'Coaster hills', tags: ['park', 'coaster', 'hills'], seed,
    sky: SKIES.bright,
    layers: [
      cloudsLayer(sd + 1, { y: 140, n: 5, ramp: 'cream', under: K('blue') }),
      hillsLayer(sd + 2, { id: 'far_hills', name: 'Far hills', depth: 0.15, scroll: 0.2, y: 236, ramp: K('lilac'), tone: 0.6, amp: 26, haze: 0.55, waves: [1, 2, 3] }),
      hillsLayer(sd + 3, { id: 'mid_hills', name: 'Green hills', depth: 0.3, scroll: 0.32, y: 268, ramp: K('mint'), tone: 0.95, amp: 18, haze: 0.3, trees: 8, treeRamp: K('leaf'), treeSize: 0.9 }),
      big,
      hillsLayer(sd + 4, { id: 'near_hill', name: 'Near meadow', depth: 0.75, scroll: 0.75, y: 330, ramp: K('leaf'), tone: 1.05, amp: 8, haze: 0.02, ink: 0.55, trees: 4, treeRamp: K('leaf'), treeSize: 1.5 }),
    ],
    fog: [{ between: ['mid_hills', 'coaster'], y: 278, h: 24, colour: '#fff6ee', alpha: 0.25 }],
    foreground: [frameLayer(sd + 6, { ramp: K('leaf'), n: 3, gap: 330 })],
    lamps,
    seasons: leafSwaps,
  });
});
const castlePlaza = bgFamily(TH, 'castle_plaza', 'Castle plaza', (sd, seed) => {
  const lamps = [];
  const castle = handLayer({
    id: 'castle', name: 'Storybook castle', depth: 0.25, scroll: 0.25, y: 250, w: 640, haze: 0.35, ink: 0,
    draw(add) {
      const cx = 380;
      add({ name: 'Castle hill', type: 'path', pts: [[200, 4], [260, -14], [340, -22], [420, -22], [500, -12], [560, 4]], ramp: K('mint'), tone: 1, shade: 0.3 });
      const towers = [[-58, 70, 9], [-30, 96, 11], [0, 120, 13], [30, 96, 11], [58, 70, 9]];
      add({ name: 'Castle wall', type: 'path', soft: false, pts: rrect(cx - 66, -60, cx + 66, -14, 2), ramp: K('lilac'), tone: 0.55, shade: 0.3, rim: 0.3, texture: 'blocks', seed: 4 });
      for (const [dx, h, w] of towers) {
        add({ name: 'Tower', type: 'path', soft: false, pts: rrect(cx + dx - w, -h, cx + dx + w, -14, 2), ramp: K('lilac'), tone: 0.45, shade: 0.35, rim: 0.3 });
        add({ name: 'Cone roof', type: 'path', pts: [[cx + dx - w - 3, -h], [cx + dx, -h - w * 3], [cx + dx + w + 3, -h]], sharp: [0, 1, 2], ramp: K('pink'), tone: 0.8, shade: 0.35, rim: 0.3 });
        add({ name: 'Pennant', type: 'path', pts: [[cx + dx, -h - w * 3 - 8], [cx + dx + 7, -h - w * 3 - 6], [cx + dx, -h - w * 3 - 4]], sharp: [0, 1, 2], ramp: K('sun'), tone: 0.8, shade: 0.3 });
        add({ name: 'Window', type: 'path', soft: false, pts: rrect(cx + dx - 2.5, -h + 10, cx + dx + 2.5, -h + 18, 1.2), ramp: K('navy'), tone: 1.4, flat: true, outline: false });
        lamps.push({ layer: 'castle', x: cx + dx, y: -h + 14, r: 12, c: '#ffe2a0', k: 0.7 });
      }
      add({ name: 'Gate', type: 'path', pts: [[cx - 12, -14], [cx - 12, -34], [cx, -42], [cx + 12, -34], [cx + 12, -14]], sharp: [0, 4], ramp: K('navy'), tone: 1.2, flat: true, outline: false });
      lamps.push({ layer: 'castle', x: cx, y: -26, r: 24, c: '#ffd890', k: 0.55 });
    },
  });
  const plaza = rowLayer(sd + 3, {
    id: 'plaza', name: 'Plaza trees', depth: 0.55, scroll: 0.55, y: 304, w: 640, haze: 0.12, ink: 0.4, n: 6, gap: 90, ground: K('stone'), groundTone: 0.7,
    draw(add, r, x, i) {
      if (i === 2) {
        add({ name: 'Fountain basin', type: 'path', soft: false, pts: rrect(x - 34, -14, x + 34, 2, 4), ramp: K('stone'), tone: 0.8, shade: 0.4, rim: 0.4 });
        add({ name: 'Fountain column', type: 'path', soft: false, pts: rrect(x - 3, -40, x + 3, -12, 1.4), ramp: K('stone'), tone: 0.7, shade: 0.4 });
        add({ name: 'Fountain bowl', type: 'path', pts: [[x - 18, -40], [x + 18, -40], [x + 8, -32], [x - 8, -32]], ramp: K('stone'), tone: 0.6, shade: 0.4 });
        for (const sx of [-1, 1]) add({ name: 'Water', type: 'path', pts: tube(smoothLine([[x, -48], [x + sx * 12, -50], [x + sx * 22, -36], [x + sx * 28, -14]], 3), 1.6, 0.8), ramp: K('blue'), tone: 0.4, alpha: 0.75, shade: 0.2, outline: false });
        lamps.push({ layer: 'plaza', x: r1(x), y: -16, r: 30, c: '#a8e6ff', k: 0.45 });
      } else treeSil(add, x, r.range(1.3, 1.6), { ramp: K('leaf'), trunk: K('wood'), tone: 1.05, seed: r.int(1, 99) });
    },
  });
  const beds = rowLayer(sd + 4, {
    id: 'beds', name: 'Flower beds', depth: 0.8, scroll: 0.8, y: 338, w: 640, haze: 0, ink: 0.6, n: 5, gap: 110, ground: K('leaf'), groundTone: 1.1,
    draw(add, r, x) {
      const w = r.range(60, 80);
      add({ name: 'Flower bed', type: 'path', pts: [[x - w / 2, 2], [x - w / 2 + 4, -9], [x, -12], [x + w / 2 - 4, -9], [x + w / 2, 2]], ramp: K('leaf'), tone: 0.95, shade: 0.4, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
      for (let j = 0; j < 5; j++) add({ name: 'Bloom', type: 'ellipse', e: { cx: x - w * 0.36 + j * w * 0.18, cy: -8 - (j % 2) * 2.4, rx: 2.8, ry: 2.6 }, ramp: [K('pink'), K('sun'), K('lilac'), K('red')][j % 4], tone: 0.55, shade: 0.35, rim: 0.3 });
    },
  });
  return bgSet({
    theme: TH, id: 'castle_plaza', name: 'Castle plaza', tags: ['park', 'castle', 'plaza', 'fountain'], seed,
    sky: SKIES.bright,
    layers: [
      cloudsLayer(sd + 1, { y: 130, n: 4, ramp: 'cream', under: K('lilac') }),
      hillsLayer(sd + 2, { id: 'far_hills', name: 'Far hills', depth: 0.12, scroll: 0.16, y: 240, ramp: K('blue'), tone: 0.5, amp: 20, haze: 0.55 }),
      castle,
      plaza,
      beds,
    ],
    fog: [{ between: ['castle', 'plaza'], y: 262, h: 30, colour: '#fff0f8', alpha: 0.3 }],
    foreground: [frameLayer(sd + 6, { ramp: K('leaf'), n: 2, gap: 420 })],
    lamps,
    seasons: leafSwaps,
  });
});
// (a small seeded random for hand layers)
function seeded2(s) {
  let v = (Math.floor(s * 2654435761) ^ 0x9e3779b9) >>> 0 || 1;
  const r = () => {
    v ^= v << 13;
    v >>>= 0;
    v ^= v >>> 17;
    v ^= v << 5;
    v >>>= 0;
    return v / 4294967296;
  };
  r.range = (a, b) => a + r() * (b - a);
  return r;
}
const r1 = (v) => Math.round(v * 10) / 10;
FAMILIES.push(midway, coasterHills, castlePlaza);

// ---------- effects ----------
const PARTY = ['#ff6a94', '#56c4f4', '#ffd64e', '#56d0a8', '#ae8ae6'];
export const EFFECTS = [
  fxOf(TH, 'confetti_burst', 'Confetti burst', { cat: 'feedback', element: 'party', size: 'big', dur: 1.4, tags: ['celebrate', 'confetti'], layers: [
    L.glow({ y: -30, s1: 34, color: '#ffe6a6', core: '#ffffff', t1: 0.35 }),
    L.icons({ y: -30, shape: 'confetti', colors: PARTY, n: 22, spread1: 70, cone: 150, aim: -90, rise: 30, fall: 90, spin: 2, flip: 3, s0: 3.4, s1: 3.4, t1: 1.4, stagger: 0.12, seed: 4, core: '#ffffff' }),
    L.icons({ y: -30, shape: 'star', colors: ['#ffd64e', '#ff6a94'], n: 6, spread1: 46, rise: 14, fall: 30, s0: 3.6, s1: 3, t0: 0.05, t1: 1.1, seed: 9, core: '#fffbe8' }),
    L.sparkles({ y: -30, n: 8, spread1: 50, color: '#fff2c0', core: '#ffffff', t1: 1.2 }),
  ] }),
  fxOf(TH, 'confetti_drift', 'Confetti in the air', { cat: 'ambient', element: 'party', size: 'big', loop: true, dur: 6, tags: ['confetti'], layers: [
    L.drift({ shape: 'confetti', colors: PARTY, n: 26, w: 340, h: 200, y: -100, cycles: 1, sway: 10, swayK: 3, spin: 2, flip: 4, s0: 3.6, s1: 3.6, a0: 0.95, a1: 0.95, seed: 3, core: '#ffffff' }),
  ] }),
  fxOf(TH, 'balloons_rising', 'Balloons drifting up', { cat: 'ambient', element: 'party', size: 'big', loop: true, dur: 9, tags: ['balloons'], layers: [
    L.drift({ shape: ['orb', 'heart', 'orb'], colors: PARTY, n: 12, w: 360, h: 240, y: -120, cycles: -1, sway: 14, swayK: 2, s0: 8, s1: 8, a0: 0.95, a1: 0.95, seed: 8, core: '#ffffff', twinkle: 0 }),
  ] }),
  fxOf(TH, 'ride_lights', 'Ride lights twinkling', { cat: 'ambient', element: 'light', size: 'big', loop: true, dur: 4, tags: ['lights', 'night'], layers: [
    L.drift({ shape: 'twinkle', colors: ['#ffe6a6', '#ffb8d0', '#b8e8ff'], n: 24, w: 340, h: 150, y: -110, cycles: 0, sway: 0, twinkle: 0.85, twK: 3, s0: 4.4, s1: 4.4, a0: 1, a1: 1, seed: 6, core: '#ffffff' }),
  ] }),
  fxOf(TH, 'popcorn_pop', 'Popcorn popping', { cat: 'feedback', element: 'food', size: 'hit', dur: 1, tags: ['popcorn', 'food'], layers: [
    L.icons({ y: -16, shape: 'cloud', colors: ['#fff6dc', '#ffe8a8', '#fff0c4'], n: 9, spread1: 26, cone: 120, aim: -90, rise: 36, fall: 70, spin: 1, s0: 3.4, s1: 3.4, t1: 1, seed: 11, core: '#ffffff', stagger: 0.3 }),
    L.puffs({ y: -10, color: '#fff2d8', t1: 0.4, s1: 8, n: 4 }),
  ] }),
  fxOf(TH, 'whee', 'Whee!', { cat: 'feedback', element: 'party', size: 'hit', dur: 1.2, tags: ['coaster', 'word'], layers: [
    L.text({ text: 'WHEE!', y: -46, s0: 9, s1: 20, color: '#ff6a94', core: '#fff0f6', t1: 1.2, a1: 0.35, wave: 1, waveK: 2 }),
    L.icons({ y: -46, shape: 'star', colors: ['#ffd64e', '#56c4f4'], n: 5, spread1: 30, rise: 10, fall: 10, s0: 3, s1: 2.4, t0: 0.1, t1: 1, seed: 2, core: '#ffffff' }),
  ] }),
  fxOf(TH, 'prize_win', 'Prize won', { cat: 'pickup', element: 'party', size: 'hit', dur: 1.3, tags: ['prize', 'win'], layers: [
    L.glow({ y: -40, s1: 26, color: '#ffe6a6', core: '#ffffff', t1: 0.5 }),
    L.glyph({ shape: 'medal', y: -40, s0: 2, s1: 11, color: '#ffd64e', core: '#fffbe8', alt: '#ff6a94', t1: 1.3, a1: 0.9, bob: 2, bobK: 2 }),
    L.ring({ y: -40, s1: 30, color: '#ffd64e', core: '#ffffff', t1: 0.6, thick: 3 }),
    L.sparkles({ y: -40, n: 7, spread1: 28, color: '#fff2c0', core: '#ffffff', t1: 1.2 }),
  ] }),
];

// ---------- the ones kept ----------
// [family, seed, settings (to fix what the seed picks), looks]: each a saved prop; its season and night looks follow.
export const PICKS = [
  ['coaster', 1, { piece: 'hill', col: 0 }],
  ['coaster', 2, { piece: 'loop', col: 1 }],
  ['coaster', 3, { piece: 'drop', col: 2 }],
  ['coaster', 4, { piece: 'hops', col: 0 }],
  ['coastercar', 1, { style: 'rocket', col: 0 }],
  ['coastercar', 2, { style: 'bubble', col: 1 }],
  ['coastercar', 3, { style: 'log', col: 2 }],
  ['coastercar', 4, { style: 'mine', col: 3 }],
  ['carousel', 1, { seats: 'carriage', seats2: 'cupcake', roof: 0 }],
  ['carousel', 2, { seats: 'rocket', seats2: 'star', roof: 2 }],
  ['teacup', 1, { pattern: 'hearts', shape: 'round', col: 0, pair: 0 }],
  ['teacup', 2, { pattern: 'stripes', shape: 'flared', col: 1, pair: 1 }],
  ['ferris', 1, { R: 58, cabins: 8, col: 0 }],
  ['droptower', 1, { col: 0 }],
  ['swingride', 1, { col: 0, top: 'tent' }],
  ['bumpercar', 1, { col: 0, deco: 'star' }],
  ['bumpercar', 2, { col: 1, deco: 'heart' }],
  ['arch', 1, { tower: 'cone', col: 0 }],
  ['fountain', 1, { tiers: 2, deco: 'star' }],
  ['stall', 1, { kind: 'tickets', body: 'booth', roof: 'dome', cloth: 1 }],
  ['stall', 2, { kind: 'popcorn', body: 'counter', roof: 'awning', cloth: 2 }],
  ['stall', 3, { kind: 'floss', body: 'counter', roof: 'tent', cloth: 0 }],
  ['stall', 4, { kind: 'icecream', body: 'round', roof: 'topper', cloth: 3 }],
  ['stall', 5, { kind: 'prizes', body: 'counter', roof: 'gable', cloth: 4 }],
  ['stall', 6, { kind: 'slush', body: 'counter', roof: 'awning', cloth: 1 }],
  ['cart', 1, { kind: 'balloons', top: 'none', body: 'tub', cloth: 0 }],
  ['cart', 2, { kind: 'popcorn', top: 'umbrella', body: 'box', cloth: 2 }],
  ['cart', 3, { kind: 'floss', top: 'canopy', body: 'wagon', cloth: 4 }],
  ['bench', 1, { style: 'curvy' }],
  ['bench', 2, { style: 'picnic' }],
  ['lamp', 1, { style: 'twin' }],
  ['lamp', 2, { style: 'mushroom' }],
  ['lamp', 3, { style: 'bulbs' }],
  ['bin', 1, { style: 'rocket' }],
  ['bin', 2, { style: 'dome' }],
  ['planter', 1, { style: 'ball', pot: 'tub' }],
  ['planter', 2, { style: 'cone', pot: 'urn' }],
  ['planter', 3, { style: 'flowers', pot: 'box' }],
  ['tree', 1, { style: 'round' }],
  ['fence', 1, { style: 'queue' }],
  ['fence', 2, { style: 'railing' }],
  ['sign', 1, { style: 'arrows' }],
  ['sign', 2, { style: 'height' }],
  ['sign', 3, { style: 'map' }],
  ['flag', 1, { style: 'bunting' }],
  ['flag', 2, { style: 'pole' }],
  ['balloons', 1, { style: 'bunch' }],
  ['balloons', 2, { style: 'arch' }],
];
export const BACKGROUND_PICKS = [['midway', 1], ['coaster_hills', 1], ['castle_plaza', 1]];
