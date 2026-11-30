// The Water park's generators (docs/library.md, pack 13 "Fun places"): slides, wave pool, floaties. Its palette (made
// the Colours tool's way from its key colours: pool aqua, warm sand, coral, with deep pool blue, lime, sun, orange,
// lilac, teak and tropical green), its prop families (water slides with their towers, rubber tubes, floaties,
// loungers and parasols, pool edges, splash-pad fountains, a lifeguard chair, lockers, showers and towel racks, and
// the pack's stalls, carts, lamps, bins, planters, palms, fences, signs and flags in the park's own style), its
// background sets and its effects. Every draft a pure function of its seed (never Math.random); PICKS are the ones kept.
import { paletteOf, family, rrect, rect, arc, band, tube, smoothLine, sagLine, starPts, heartPts, sym, scallopEdge, M, glowAt, post, awning, tentRoof, bulbs, icon, snowCap, unionPts, leafPts, ladder, waterPool, turnPts, lerp, DEG } from '../theme_park/funkit.js';
import { stallFamily, cartFamily, lampFamily, binFamily, planterFamily, treeFamily, fenceFamily, signFamily, flagFamily } from '../theme_park/funmade.js';
import { cloudsLayer, seaLayer, hillsLayer, rowLayer, handLayer, frameLayer, SKIES, bgSet, bgFamily, seasonSwaps, palmSil, fxOf, L } from '../theme_park/funscene.js';

const TH = 'water_park';
const K = (k) => `${TH}_${k}`;
export const PALETTE = paletteOf(TH, {
  aqua: '#38c8ec',
  pool: '#2a86d2',
  sand: '#e8d2b4',
  coral: '#ff7a8a',
  lime: '#94d244',
  sun: '#ffd448',
  orange: '#ff9442',
  lilac: '#b08ce6',
  teak: '#c08a58',
  leaf: '#3eb46a',
  steel: '#7c86b4',
  tile: '#86d6d2',
  snow: '#c8d6ee',
});
const S = {
  theme: TH,
  wood: K('teak'),
  bark: K('teak'),
  metal: K('steel'),
  paint: 'cream',
  paints: ['cream', K('aqua'), 'cream', K('sun'), 'cream'],
  paint2: K('aqua'),
  trim: K('coral'),
  cloth: [K('coral'), 'cream'],
  clothPairs: [[K('aqua'), 'cream'], [K('coral'), 'cream'], [K('lime'), K('sun')], [K('orange'), 'cream'], [K('lilac'), 'cream']],
  glass: K('aqua'),
  leaf: K('leaf'),
  palm: K('leaf'),
  autumn: K('orange'),
  snow: K('snow'),
  stone: K('sand'),
  gold: K('sun'),
  bulb: K('sun'),
  bulbCols: [K('sun'), K('coral'), K('aqua')],
  glowC: '#ffe6a6',
  icons: ['wave', 'drop', 'sun'],
  tyre: K('steel'),
  fence: 'cream',
  pumpkin: K('orange'),
  blossom: K('coral'),
  flowers: [K('coral'), K('sun'), K('lilac')],
  fruit: K('sun'),
  mapBase: K('sand'),
};
const COLS = [K('coral'), K('aqua'), K('sun'), K('lime'), K('lilac'), K('orange')];

// ---------- slides ----------
// A platform tower: two posts, braces, a deck with its rail, a ladder, a striped canopy. Returns the deck's height.
function tower(add, r, { x, H, w = 16, col, canopy = true, winter = false, rv = null }) {
  for (const sx of [-1, 1]) add({ name: 'Tower post', type: 'path', soft: false, pts: rrect(x + sx * w / 2 - 1.8, -H, x + sx * w / 2 + 1.8, 0, 0.8), ...M.wood(K('teak'), r, 1.1), cast: 0.2 });
  for (let y = -12; y > -H + 6; y -= 18) add({ name: 'Brace', type: 'path', pts: tube([[x - w / 2, y], [x + w / 2, y - 14]], 0.9), ...M.wood(K('teak'), r, 1.4) });
  ladder(add, { x: x - w / 2 - 5, y0: 0, y1: -H + 1, w: 6, ramp: K('steel'), rungs: Math.round(H / 7), tone: 0.9 });
  add({ name: 'Deck', type: 'path', soft: false, pts: rrect(x - w / 2 - 4, -H - 1, x + w / 2 + 4, -H + 3, 1), ...M.wood(K('teak'), r, 0.85), cast: 0.4 });
  for (const sx of [-1, 1]) add({ name: 'Rail post', type: 'path', soft: false, pts: rrect(x + sx * (w / 2 + 3) - 0.7, -H - 11, x + sx * (w / 2 + 3) + 0.7, -H - 1, 0.3), ...M.metal(K('steel'), 1) });
  add({ name: 'Deck rail', type: 'path', soft: false, pts: rrect(x - w / 2 - 4, -H - 12, x + w / 2 + 4, -H - 10, 0.8), ...M.paint(col, 0.9) });
  if (canopy) {
    for (const sx of [-1, 1]) add({ name: 'Canopy pole', type: 'path', soft: false, pts: rrect(x + sx * (w / 2 + 3) - 0.7, -H - 24, x + sx * (w / 2 + 3) + 0.7, -H - 11, 0.3), ...M.metal(K('steel'), 1.1) });
    tentRoof(add, r, { x, yTop: -H - 38, yEave: -H - 23, w: w + 16, a: col, b: 'cream', stripes: 6, scallops: 5, depth: 2.6, flag: K('sun'), pole: K('steel') });
    if (winter && rv) snowCap(add, rv, [[x - w / 2 - 8, -H - 23], [x, -H - 38], [x + w / 2 + 8, -H - 23]], { thick: 2.4, ramp: K('snow'), drips: 1 });
  }
  if (winter && rv) snowCap(add, rv, [[x - w / 2 - 4, -H - 1], [x + w / 2 + 4, -H - 1]], { thick: 1.8, ramp: K('snow'), drips: 1 });
}
// The slide itself along a line: its trough, the lighter channel, water streaks.
function chute(add, line, { col, w = 4, water = true, enclosed = false }) {
  const t = add({ name: enclosed ? 'Slide tube' : 'Slide', type: 'path', pts: tube(line, w), ...M.plastic(col, 0.95), cast: 0.35 });
  if (enclosed) {
    for (let i = 3; i < line.length - 2; i += 4) {
      const a = line[i - 1];
      const b = line[i + 1];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / d;
      const ny = (b[0] - a[0]) / d;
      add({ name: 'Tube joint', type: 'line', pts: [[line[i][0] - nx * w, line[i][1] - ny * w], [line[i][0] + nx * w, line[i][1] + ny * w]], ramp: col, tone: 1.9, w: 0.9, clip: t.id });
    }
    add({ name: 'Tube shine', type: 'path', pts: tube(line.map(([x, y]) => [x - 1, y - w * 0.45]), w * 0.18), ramp: 'cream', tone: 0, flat: true, alpha: 0.45, outline: false, clip: t.id });
  } else {
    add({ name: 'Channel', type: 'path', pts: tube(line.map(([x, y]) => [x, y - w * 0.25]), w * 0.55), ...M.plastic(col, 0.45), outline: false, clip: t.id });
    if (water) for (let i = 2; i < line.length - 3; i += 5) add({ name: 'Water streak', type: 'line', pts: [[line[i][0], line[i][1] - w * 0.3], [line[i + 2][0], line[i + 2][1] - w * 0.3]], ramp: K('aqua'), tone: 0.2, w: 1, alpha: 0.85, clip: t.id });
  }
  return t;
}
function splashAt(add, x, y, s = 1) {
  for (const [dx, a, L] of [[-3, -120, 7], [0, -90, 9], [3, -60, 7]]) {
    const tip = [x + dx + Math.cos(a * DEG) * L * s, y + Math.sin(a * DEG) * L * s];
    add({ name: 'Splash', type: 'path', pts: tube(smoothLine([[x + dx * 0.5, y], [lerp(x + dx, tip[0], 0.5), lerp(y, tip[1], 0.6) - 1], tip], 3), 1.2 * s, 0.4), ramp: K('aqua'), tone: 0.3, shade: 0.3, alpha: 0.85, gloss: 0.4, outline: false });
  }
  add({ name: 'Splash drop', type: 'ellipse', e: { cx: x - 6 * s, cy: y - 9 * s, rx: 1.3 * s, ry: 1.6 * s }, ramp: K('aqua'), tone: 0.3, gloss: 0.6, shade: 0.2, outline: false });
}
const slide = family({
  theme: TH, id: 'slide', name: 'Water slide', cat: 'Slides', tags: ['slide', 'ride', 'water', 'big'], main: K('coral'), accent: K('aqua'), seasons: ['winter'],
  spec: { style: ['flume', 'tube', 'speed', 'kiddie'], col: [0, 1, 2, 3, 4] },
  draw(k) {
    const { q, r, add, winter, rv } = k;
    const col = COLS[q.col];
    const can = COLS[(q.col + 1) % COLS.length];
    const H = { flume: 70, tube: 76, speed: 96, kiddie: 28 }[q.style];
    const tx = -24;
    if (q.style === 'kiddie') {
      add({ name: 'Steps', type: 'path', soft: false, pts: [[tx - 14, 0], [tx - 14, -6], [tx - 9, -6], [tx - 9, -12], [tx - 4, -12], [tx - 4, -18], [tx + 1, -18], [tx + 1, -H], [tx + 8, -H], [tx + 8, 0]], ...M.plastic(K('sun'), 0.9), cast: 0.3 });
      for (const [x, y] of [[tx - 12, -6], [tx - 7, -12], [tx - 2, -18]]) add({ name: 'Step lip', type: 'path', soft: false, pts: rrect(x - 2.4, y - 1, x + 2.4, y + 0.8, 0.6), ...M.plastic('cream', 0.4), outline: false });
      add({ name: 'Rail', type: 'path', pts: tube(smoothLine([[tx - 13, -14], [tx - 3, -26], [tx + 3, -38], [tx + 8, -36]], 3), 0.9), ...M.metal(K('steel'), 0.9) });
      const line = smoothLine([[tx + 6, -H + 3], [tx + 18, -H + 6], [tx + 26, -12], [tx + 36, -16], [tx + 46, -6]], 5);
      chute(add, line, { col, w: 4 });
      for (const [x, y] of [[tx + 22, -16], [tx + 36, -14]]) add({ name: 'Slide leg', type: 'path', soft: false, pts: rrect(x - 1.2, y + 2, x + 1.2, 0, 0.5), ...M.metal(K('steel'), 1.1) });
      // a mushroom shade over the top
      add({ name: 'Shade pole', type: 'path', soft: false, pts: rrect(tx + 3.2, -H - 24, tx + 5, -H, 0.5), ...M.metal(K('steel'), 1.1) });
      add({ name: 'Shade cap', type: 'path', pts: [[tx - 12, -H - 16], [tx - 8, -H - 24], [tx + 4, -H - 28], [tx + 16, -H - 24], [tx + 20, -H - 16], [tx + 4, -H - 18]], ...M.plastic(can, 0.85), cast: 0.4 });
      for (const [dx, dy, rr] of [[-4, -22, 2], [8, -21, 2.4], [14, -18, 1.4]]) add({ name: 'Cap spot', type: 'ellipse', e: { cx: tx + dx, cy: -H + dy, rx: rr * 1.3, ry: rr }, ramp: 'cream', tone: 0.3, shade: 0.2, outline: false });
      waterPool(add, { x0: tx + 40, x1: tx + 66, y: -3, depth: 3, ramp: K('aqua') });
      add({ name: 'Pool rim', type: 'path', soft: false, pts: rrect(tx + 38, -4, tx + 68, 0, 1.6), ...M.plastic(K('sun'), 0.9) });
      splashAt(add, tx + 50, -5, 0.8);
      if (winter) snowCap(add, rv, [[tx - 12, -H - 16], [tx + 4, -H - 28], [tx + 20, -H - 16]], { thick: 2.4, ramp: K('snow'), drips: 1 });
      return { name: 'Little splash slide', tags: ['kiddie'], contact: { w: 96, a: 0.28 } };
    }
    tower(add, r, { x: tx, H, col: can, winter, rv });
    let line;
    if (q.style === 'flume') line = smoothLine([[tx + 8, -H + 2], [tx + 26, -H + 4], [tx + 44, -H * 0.62], [tx + 30, -H * 0.38], [tx + 40, -H * 0.16], [tx + 62, -9], [tx + 80, -7]], 5);
    else if (q.style === 'tube') line = smoothLine([[tx + 8, -H + 4], [tx + 40, -H * 0.82], [tx + 46, -H * 0.66], [tx + 14, -H * 0.5], [tx + 12, -H * 0.36], [tx + 44, -H * 0.22], [tx + 64, -10], [tx + 80, -8]], 5);
    else line = smoothLine([[tx + 8, -H + 3], [tx + 18, -H + 4], [tx + 30, -H * 0.62], [tx + 44, -H * 0.2], [tx + 58, -8], [tx + 86, -6]], 5);
    // supports under the run
    for (const x of [tx + 30, tx + 48, tx + 66]) {
      let y = -6;
      for (let i = 1; i < line.length; i++) if ((line[i - 1][0] - x) * (line[i][0] - x) <= 0) y = Math.max(y, lerp(line[i - 1][1], line[i][1], (x - line[i - 1][0]) / ((line[i][0] - line[i - 1][0]) || 1)));
      if (y < -10) add({ name: 'Slide leg', type: 'path', soft: false, pts: rrect(x - 1.4, y + 3, x + 1.4, 0, 0.6), ...M.metal(K('steel'), 1.1), cast: 0.25 });
    }
    chute(add, line, { col, w: q.style === 'tube' ? 5.4 : 4.2, enclosed: q.style === 'tube' });
    const ex = line[line.length - 1][0];
    waterPool(add, { x0: ex - 14, x1: ex + 16, y: -3, depth: 3, ramp: K('aqua') });
    add({ name: 'Pool rim', type: 'path', soft: false, pts: rrect(ex - 16, -4, ex + 18, 0, 1.6), ...M.stone(K('tile'), r, 0.8), texture: 'tiles' });
    splashAt(add, ex + 2, -6, 1);
    const names = { flume: 'Twisty flume slide', tube: 'Spiral tube slide', speed: 'Speed drop slide' };
    return { name: names[q.style], tags: [q.style], contact: { w: 120, a: 0.28 } };
  },
});

// ---------- tubes and floaties ----------
// A rubber ring lying flat (seen from a little above): its body, the hole in shadow, a shine, the valve.
function flatRing(add, x, y, R, col, { sq = 0.42, stripe = null, name = 'Tube' } = {}) {
  const ring = add({ name, type: 'ellipse', e: { cx: x, cy: y, rx: R, ry: R * sq }, ...M.plastic(col, 0.85), cast: 0.35 });
  if (stripe) for (const a of [30, 150, 250]) add({ name: 'Tube stripe', type: 'path', soft: false, pts: [[x, y], [x + Math.cos((a - 14) * DEG) * R * 1.2, y + Math.sin((a - 14) * DEG) * R * sq * 1.2], [x + Math.cos((a + 14) * DEG) * R * 1.2, y + Math.sin((a + 14) * DEG) * R * sq * 1.2]], ramp: stripe, tone: 0.5, shade: 0.3, outline: false, clip: ring.id });
  add({ name: 'Hole', type: 'ellipse', e: { cx: x, cy: y - R * sq * 0.18, rx: R * 0.46, ry: R * sq * 0.42 }, ramp: col, tone: 2.6, shade: 0.3, flat: true, outline: false });
  add({ name: 'Inner rim', type: 'path', pts: arc(x, y - R * sq * 0.18, R * 0.5, R * sq * 0.48, 200, 340, 8).concat(arc(x, y - R * sq * 0.1, R * 0.5, R * sq * 0.36, 340, 200, 8)), ramp: col, tone: 0.5, shade: 0.2, outline: false });
  add({ name: 'Shine', type: 'path', pts: arc(x - R * 0.2, y + R * sq * 0.2, R * 0.6, R * sq * 0.5, 120, 170, 6).concat(arc(x - R * 0.2, y + R * sq * 0.2, R * 0.52, R * sq * 0.38, 170, 120, 6)), ramp: 'cream', tone: 0, flat: true, alpha: 0.6, outline: false });
  add({ name: 'Valve', type: 'ellipse', e: { cx: x + R * 0.78, cy: y - R * sq * 0.35, rx: 1.2, ry: 1 }, ramp: col, tone: 1.6, shade: 0.3, outline: false });
  return ring;
}
const tubes = family({
  theme: TH, id: 'tube', name: 'Rubber tubes', cat: 'Floats', tags: ['tube', 'float', 'water'], main: K('coral'), accent: 'cream', seasons: ['winter'],
  spec: { style: ['single', 'double', 'stack', 'rack'], col: [0, 1, 2, 3, 4, 5] },
  draw(k) {
    const { q, r, add, winter, rv } = k;
    const c = (i) => COLS[(q.col + i) % COLS.length];
    let nm = 'Rubber tube';
    let tops = [];
    if (q.style === 'single') {
      flatRing(add, 0, -6, 15, c(0), { stripe: 'cream' });
      tops = [{ pts: arc(0, -6, 15, 6.3, 190, 350, 10), thick: 1.8 }];
    } else if (q.style === 'double') {
      flatRing(add, -11, -6.5, 13, c(0));
      flatRing(add, 11, -6.5, 13, c(1));
      for (const x of [-22, 22]) add({ name: 'Handle', type: 'path', pts: tube(arc(x, -9, 3, 2.6, x < 0 ? 100 : -100, x < 0 ? 260 : 80, 6), 0.8), ...M.plastic(K('sun'), 0.9) });
      nm = 'Double tube';
      tops = [{ pts: [[-22, -11], [22, -11]], thick: 1.8 }];
    } else if (q.style === 'stack') {
      for (let i = 0; i < 4; i++) flatRing(add, (i % 2 ? 1.5 : -1.5), -5 - i * 7.2, 15 - i * 0.6, c(i), { stripe: i % 2 ? 'cream' : null });
      nm = 'Stack of tubes';
      tops = [{ pts: arc(0, -26.6, 13.2, 5.5, 190, 350, 10), thick: 2 }];
    } else {
      for (const x of [-26, 26]) add({ name: 'Rack post', type: 'path', soft: false, pts: rrect(x - 2, -44, x + 2, 0, 0.8), ...M.wood(K('teak'), r, 1.1), cast: 0.2 });
      add({ name: 'Rack bar', type: 'path', soft: false, pts: rrect(-29, -46, 29, -42, 1), ...M.wood(K('teak'), r, 0.9), cast: 0.35 });
      for (let i = 0; i < 3; i++) {
        const x = -16 + i * 16;
        add({ name: 'Peg', type: 'path', soft: false, pts: rrect(x - 1, -44, x + 1, -39, 0.4), ...M.metal(K('steel'), 1) });
        add({ name: 'Hanging tube', type: 'path', pts: band(x, -28, 4.8, 9.6, -90, 90, 10), ...M.plastic(c(i), 0.85), cast: 0.35 });
        add({ name: 'Hanging tube', type: 'path', pts: band(x, -28, 4.8, 9.6, 90, 270, 10), ...M.plastic(c(i), 0.95), cast: 0.35 });
        add({ name: 'Tube shine', type: 'path', pts: band(x, -28, 6.8, 8.4, 200, 250, 4), ramp: 'cream', tone: 0, flat: true, alpha: 0.6, outline: false });
      }
      nm = 'Tube rack';
      tops = [{ pts: [[-29, -46], [29, -46]], thick: 1.8 }];
    }
    if (winter) for (const t of tops) snowCap(add, rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 1 });
    return { name: nm, tags: [q.style], moves: q.style === 'rack' ? undefined : { kind: 'water', amp: 1.2, period: 3 }, contact: { w: q.style === 'double' ? 52 : q.style === 'rack' ? 62 : 34, a: 0.28 } };
  },
});
const floatie = family({
  theme: TH, id: 'floatie', name: 'Floatie', cat: 'Floats', tags: ['float', 'toy', 'water'], main: K('coral'), accent: 'cream',
  spec: { style: ['donut', 'melon', 'pizza', 'star', 'heart', 'noodles', 'kickboards', 'ball'], col: [0, 1, 2, 3] },
  draw(k) {
    const { q, r, add } = k;
    const c = COLS[q.col];
    let nm = 'Floatie';
    if (q.style === 'donut') {
      const ring = flatRing(add, 0, -6, 16, K('sand'), {});
      void ring;
      add({ name: 'Icing', type: 'path', pts: [...arc(0, -6.6, 15, 5.6, 180, 360, 12), [15, -5], [12, -3.2], [9, -4.2], [5, -2.6], [1, -4], [-3, -2.4], [-7, -3.8], [-11, -2.8], [-15, -4.6]], ...M.plastic(K('coral'), 0.6), outline: false });
      add({ name: 'Hole', type: 'ellipse', e: { cx: 0, cy: -7.3, rx: 7.2, ry: 2.6 }, ramp: K('sand'), tone: 2.6, flat: true, outline: false });
      for (const [x, y, a, cc] of [[-10, -7, 30, K('sun')], [-6, -10, -40, K('aqua')], [6, -10.4, 60, K('lime')], [10, -7.6, -20, 'cream'], [-1, -11.2, 10, K('lilac')], [3, -4, -60, K('sun')]]) add({ name: 'Sprinkle', type: 'path', soft: false, pts: rrect(x - 1.4, y - 0.45, x + 1.4, y + 0.45, 0.4).map(([px, py]) => [x + (px - x) * Math.cos(a * DEG) - (py - y) * Math.sin(a * DEG), y + (px - x) * Math.sin(a * DEG) + (py - y) * Math.cos(a * DEG)]), ramp: cc, tone: 0.6, shade: 0.2, outline: false });
      nm = 'Donut float';
    } else if (q.style === 'melon') {
      add({ name: 'Rind', type: 'path', pts: [[-18, -4], ...arc(0, -4, 18, 13, 180, 360, 12).slice(1, -1), [18, -4], [14, -1], [-14, -1]], ...M.plastic(K('lime'), 1.05), cast: 0.3 });
      add({ name: 'Rind white', type: 'path', pts: [[-15.4, -4.6], ...arc(0, -4.6, 15.4, 10.6, 180, 360, 12).slice(1, -1), [15.4, -4.6]], ...M.plastic('cream', 0.3), outline: false });
      const fl = add({ name: 'Melon', type: 'path', pts: [[-14, -5], ...arc(0, -5, 14, 9.6, 180, 360, 12).slice(1, -1), [14, -5]], ...M.plastic(K('coral'), 0.7), outline: false });
      for (const [x, y] of [[-7, -9], [0, -11], [7, -9]]) add({ name: 'Seed', type: 'path', pts: [[x, y - 1.8], [x + 1, y], [x, y + 1.2], [x - 1, y]], ramp: K('coral'), tone: 2.2, shade: 0.2, outline: false, clip: fl.id });
      add({ name: 'Grab handle', type: 'path', pts: tube(arc(0, -12, 4, 3, 200, 340, 6), 0.8), ...M.plastic(K('lime'), 1.3) });
      for (const sx of [-1, 1]) add({ name: 'Grab loop', type: 'path', pts: tube(arc(sx * 15, -10, 3.4, 3, sx > 0 ? -80 : 100, sx > 0 ? 80 : 260, 6), 0.7), ...M.plastic(K('lime'), 1.2) });
      add({ name: 'Shine', type: 'ellipse', e: { cx: -6, cy: -12.6, rx: 4, ry: 1.2, a: -12 }, ramp: 'cream', tone: 0, flat: true, alpha: 0.5, outline: false });
      nm = 'Watermelon float';
    } else if (q.style === 'pizza') {
      add({ name: 'Pizza slice', type: 'path', pts: [[-20, -10], [-18, -13], [18, -13], [20, -10], [0, -1]], sharp: [4], ...M.plastic(K('sun'), 0.7), cast: 0.3 });
      add({ name: 'Crust', type: 'path', soft: false, pts: rrect(-21, -16, 21, -11, 2.4), ...M.plastic(K('orange'), 0.75), cast: 0.35 });
      for (const [x, y] of [[-9, -10], [5, -9.5], [-1, -5.5]]) add({ name: 'Topping', type: 'ellipse', e: { cx: x, cy: y, rx: 3, ry: 1.7 }, ...M.plastic(K('coral'), 0.9), gloss: 0.4 });
      add({ name: 'Leaf', type: 'path', pts: leafPts(9, -6, 6, 1.6, -20, 0.3), ramp: K('leaf'), tone: 0.9, shade: 0.3 });
      add({ name: 'Leaf', type: 'path', pts: leafPts(-14, -11, 5, 1.4, 20, 0.3), ramp: K('leaf'), tone: 1.1, shade: 0.3 });
      add({ name: 'Pepper', type: 'path', pts: tube(arc(-3, -9, 3, 2, 200, 340, 6), 0.8), ...M.plastic(K('lime'), 0.9) });
      add({ name: 'Cheese drip', type: 'path', pts: [[4, -1.6], [6, -1.6], [5.6, 1.4], [4.6, 1.6]], ramp: K('sun'), tone: 0.6, shade: 0.3 });
      add({ name: 'Shine', type: 'ellipse', e: { cx: -8, cy: -12.4, rx: 5, ry: 0.8 }, ramp: 'cream', tone: 0, flat: true, alpha: 0.5, outline: false });
      nm = 'Pizza float';
    } else if (q.style === 'star' || q.style === 'heart') {
      const pts = q.style === 'star' ? starPts(0, -16, 17, 0.55).map(([x, y]) => [x, -16 + (y + 16) * 0.55]) : heartPts(0, -14, 15).map(([x, y]) => [x, -14 + (y + 14) * 0.6]);
      add({ name: `${q.style === 'star' ? 'Star' : 'Heart'} float`, type: 'path', pts, ...M.plastic(c, 0.8), cast: 0.3 });
      add({ name: 'Seam', type: 'path', pts: pts.map(([x, y]) => [x * 0.72, -15 + (y + 15) * 0.72 - 0.6]), ramp: c, tone: 0.45, shade: 0.2, outline: false });
      add({ name: 'Shine', type: 'ellipse', e: { cx: -6, cy: -17, rx: 4, ry: 1.4, a: -10 }, ramp: 'cream', tone: 0, flat: true, alpha: 0.6, outline: false });
      add({ name: 'Valve', type: 'ellipse', e: { cx: 8, cy: -13, rx: 1.2, ry: 1 }, ramp: c, tone: 1.8, outline: false });
      icon(add, q.style === 'star' ? 'heart' : 'star', 0, -15.4, 7, { ramp: 'cream', tone: 0.25 });
      add({ name: 'Rope handle', type: 'path', pts: tube(arc(q.style === 'star' ? -15 : -14, -12, 4, 3, 100, 250, 8), 0.7), ramp: K('sand'), tone: 1, shade: 0.4, texture: 'weave', seed: 2 });
      add({ name: 'Rope handle', type: 'path', pts: tube(arc(q.style === 'star' ? 15 : 14, -12, 4, 3, -70, 80, 8), 0.7), ramp: K('sand'), tone: 1, shade: 0.4, texture: 'weave', seed: 3 });
      add({ name: 'Wet shine', type: 'ellipse', e: { cx: 6, cy: -11, rx: 2, ry: 0.8, a: -10 }, ramp: 'cream', tone: 0, flat: true, alpha: 0.5, outline: false });
      nm = q.style === 'star' ? 'Star float' : 'Heart float';
    } else if (q.style === 'noodles') {
      add({ name: 'Bucket', type: 'path', soft: false, pts: [[-9, -12], [9, -12], [7.6, 0], [-7.6, 0]], ...M.plastic(K('aqua'), 0.9), cast: 0.3 });
      for (let i = 0; i < 4; i++) {
        const x = -5 + i * 3.4;
        const lean = (i - 1.5) * 3;
        add({ name: 'Pool noodle', type: 'path', pts: tube([[x, -10], [x + lean, -46 - (i % 2) * 4]], 1.8), ...M.plastic(COLS[(q.col + i) % COLS.length], 0.85), cast: 0.3 });
      }
      for (let i = 0; i < 4; i++) {
        const x = -5 + i * 3.4 + (i - 1.5) * 3;
        add({ name: 'Noodle end', type: 'ellipse', e: { cx: x, cy: -46 - (i % 2) * 4, rx: 1.8, ry: 0.9 }, ...M.plastic(COLS[(q.col + i) % COLS.length], 0.4), outline: false });
      }
      add({ name: 'Bucket rim', type: 'path', soft: false, pts: rrect(-10, -14, 10, -11, 1.2), ...M.plastic(K('aqua'), 0.65), cast: 0.3 });
      add({ name: 'Bucket band', type: 'path', soft: false, pts: rrect(-8.6, -7, 8.6, -5, 0.6), ...M.plastic('cream', 0.3), outline: false });
      add({ name: 'Bucket handle', type: 'path', pts: tube(arc(0, -13, 10, 5, 190, 350, 8), 0.6), ...M.metal(K('steel'), 1) });
      nm = 'Pool noodles';
    } else if (q.style === 'kickboards') {
      // three boards leaning out in a fan on their stand, each its own outline
      add({ name: 'Board stand', type: 'path', soft: false, pts: rrect(-22, -3, 22, 0, 1), ...M.wood(K('teak'), r, 1.1) });
      for (let i = 0; i < 3; i++) {
        const x = -13 + i * 13;
        const a = (i - 1) * 16;
        const c = COLS[(q.col + i) % COLS.length];
        add({ name: 'Kickboard', type: 'path', pts: turnPts([[x - 5.4, -2], [x - 6.4, -18], [x - 3.6, -26], [x + 3.6, -26], [x + 6.4, -18], [x + 5.4, -2]], a, x, -2), ...M.plastic(c, 0.85), cast: 0.35 });
        add({ name: 'Hand hole', type: 'ellipse', e: { cx: x + Math.sin(a * DEG) * 18, cy: -2 - Math.cos(a * DEG) * 18, rx: 2.4, ry: 1.3, a }, ramp: c, tone: 2.4, flat: true, outline: false });
        icon(add, ['wave', 'star', 'drop'][i], x + Math.sin(a * DEG) * 9, -2 - Math.cos(a * DEG) * 9, 5.4, { ramp: 'cream', tone: 0.25 });
      }
      nm = 'Kickboards';
    } else {
      add({ name: 'Sand pile', type: 'path', pts: [[-20, 0], [-16, -4], [-8, -6], [2, -5], [8, 0]], ...M.stone(K('sand'), r, 0.8) });
      icon(add, 'beachball', -6, -13, 20, { ramp: K('coral'), ramp2: 'cream', ramp3: K('aqua') });
      add({ name: 'Bucket', type: 'path', soft: false, pts: [[8, -12], [18, -12], [17, 0], [9, 0]], ...M.plastic(K('sun'), 0.8), cast: 0.3 });
      add({ name: 'Bucket rim', type: 'path', soft: false, pts: rrect(7.4, -13.4, 18.6, -11.4, 0.8), ...M.plastic(K('sun'), 0.6) });
      add({ name: 'Bucket handle', type: 'path', pts: tube(arc(13, -12.4, 5, 4, 190, 350, 6), 0.5), ...M.plastic(K('coral'), 0.9) });
      add({ name: 'Spade', type: 'path', pts: tube([[20, -2], [25, -18]], 0.8), ...M.plastic(K('aqua'), 0.9), cast: 0.3 });
      add({ name: 'Spade blade', type: 'path', pts: [[18.4, -1], [21.8, 0], [22.4, -3.6], [19, -4.4]], ...M.plastic(K('aqua'), 0.7) });
      nm = 'Beach toys';
    }
    return { name: nm, tags: [q.style], moves: ['noodles', 'kickboards'].includes(q.style) ? undefined : { kind: 'water', amp: 1.2, period: 3.2 }, contact: { w: 40, a: 0.26 } };
  },
});

// ---------- loungers, parasols, cabanas ----------
const lounger = family({
  theme: TH, id: 'lounger', name: 'Lounger', cat: 'Seats', tags: ['seat', 'sun', 'rest'], main: 'cream', accent: K('coral'), seasons: ['winter'],
  spec: { style: ['lounger', 'deckchair', 'cabana', 'parasol'], col: [0, 1, 2, 3, 4] },
  draw(k) {
    const { q, r, add, winter, rv } = k;
    const c = COLS[q.col];
    let nm = 'Sun lounger';
    let tops = [];
    const curtains = [];
    if (q.style === 'lounger') {
      for (const x of [-20, 14]) add({ name: 'Leg', type: 'path', soft: false, pts: rrect(x - 1.2, -9, x + 1.2, 0, 0.5), ...M.plastic('cream', 0.8) });
      add({ name: 'Wheel', type: 'ellipse', e: { cx: 22, cy: -2.6, rx: 2.6, ry: 2.6 }, ...M.plastic(K('steel'), 1.1) });
      add({ name: 'Lounger bed', type: 'path', soft: false, pts: rrect(-24, -11, 22, -7.4, 1.4), ...M.plastic('cream', 0.4), cast: 0.35 });
      add({ name: 'Backrest', type: 'path', pts: tube([[-21, -10], [-30, -29]], 2.2), ...M.plastic('cream', 0.5), cast: 0.35 });
      for (let i = 1; i < 8; i++) add({ name: 'Slat gap', type: 'line', pts: [[-24 + i * 5.8, -10.6], [-24 + i * 5.8, -7.8]], ramp: 'cream', tone: 2, w: 0.6 });
      const tw = add({ name: 'Towel', type: 'path', pts: [[-27, -28], [-19, -12], [10, -12.6], [12, -10], [-20, -9.6], [-30, -27]], ...M.cloth(c, r, 0.8), cast: 0.3 });
      add({ name: 'Towel stripe', type: 'path', soft: false, pts: rect(-40, -20, 20, -17), ramp: 'cream', tone: 0.2, outline: false, clip: tw.id });
      add({ name: 'Rolled towel', type: 'path', soft: false, pts: rrect(-31, -32, -23, -28, 2), ...M.cloth(c, r, 0.95) });
      tops = [{ pts: [[-18, -12], [12, -12.6]], thick: 2 }];
    } else if (q.style === 'deckchair') {
      add({ name: 'Back leg', type: 'path', pts: tube([[-12, 0], [-4, -34]], 1.3), ...M.wood(K('teak'), r, 1.3) });
      add({ name: 'Front leg', type: 'path', pts: tube([[12, 0], [-12, -20]], 1.3), ...M.wood(K('teak'), r, 1.2), cast: 0.3 });
      const can = add({ name: 'Canvas', type: 'path', pts: [[-4, -33], [-7, -22], [-2, -12], [6, -9], [9, -13], [3, -18], [0, -32]], ...M.cloth(c, r, 0.85), cast: 0.35 });
      for (let i = 0; i < 3; i++) add({ name: 'Canvas stripe', type: 'path', soft: false, pts: [[-10 + i * 6, -40], [-8 + i * 6, -40], [6 + i * 6, -4], [4 + i * 6, -4]], ramp: 'cream', tone: 0.2, outline: false, clip: can.id });
      add({ name: 'Arm', type: 'path', soft: false, pts: rrect(-6, -21, 14, -19, 0.8), ...M.wood(K('teak'), r, 0.9) });
      add({ name: 'Head pillow', type: 'path', soft: false, pts: rrect(-8, -36, 1, -31, 2.4), ...M.soft('cream', 0.4), cast: 0.35 });
      for (const x of [-12, 12]) add({ name: 'Foot', type: 'ellipse', e: { cx: x, cy: -0.6, rx: 1.6, ry: 0.8 }, ...M.plastic(K('steel'), 1.2) });
      add({ name: 'Flip-flops', type: 'path', soft: false, pts: rrect(16, -1.6, 24, 0, 0.8), ...M.plastic(K('coral'), 0.8) });
      add({ name: 'Flip-flop strap', type: 'path', pts: tube([[17.4, -1.4], [19.6, -3.4], [22, -1.4]], 0.5), ...M.plastic(K('sun'), 0.8) });
      nm = 'Deckchair';
      tops = [{ pts: [[-6, -21], [14, -21]], thick: 1.4 }];
    } else if (q.style === 'cabana') {
      for (const x of [-22, 22]) add({ name: 'Cabana post', type: 'path', soft: false, pts: rrect(x - 1.4, -46, x + 1.4, 0, 0.6), ...M.wood(K('teak'), r, 1.1) });
      add({ name: 'Back curtain', type: 'path', soft: false, pts: rect(-21, -44, 21, 0), ...M.cloth('cream', r, 0.6) });
      add({ name: 'Day bed', type: 'path', soft: false, pts: rrect(-20, -12, 20, -4, 2.4), ...M.soft(c, 0.85), cast: 0.35 });
      add({ name: 'Bed base', type: 'path', soft: false, pts: rrect(-21, -5, 21, 0, 1), ...M.wood(K('teak'), r, 1.2) });
      for (const x of [-12, 10]) add({ name: 'Cushion', type: 'path', soft: false, pts: rrect(x - 5, -19, x + 5, -11, 3), ...M.soft(x < 0 ? K('sun') : K('aqua'), 0.8), cast: 0.35 });
      for (const sx of [-1, 1]) {
        curtains.push(add({ name: 'Curtain', type: 'path', pts: [[sx * 23, -44], [sx * 14, -44], [sx * 16, -30], [sx * 21, -24], [sx * 18, -8], [sx * 23, 0]], ...M.cloth(c, r, 0.9), cast: 0.35 }).id);
        add({ name: 'Tie-back', type: 'path', soft: false, pts: rrect(sx * 20 - 2.4, -25.5, sx * 20 + 2.4, -23.4, 0.8), ...M.plastic(K('sun'), 0.8) });
      }
      awning(add, r, { x0: -28, x1: 28, y0: -54, y1: -44, a: c, b: 'cream', stripes: 8, scallops: 7, depth: 3, slant: 3 });
      nm = 'Cabana';
      tops = [{ pts: [[-25, -54], [25, -54]], thick: 2.4 }];
    } else {
      add({ name: 'Parasol base', type: 'path', pts: [[-7, 0], [-6, -3.6], [6, -3.6], [7, 0]], ...M.plastic(K('steel'), 1.1), cast: 0.2 });
      add({ name: 'Parasol pole', type: 'path', soft: false, pts: rrect(-1, -60, 1, -3, 0.4), ...M.wood(K('teak'), r, 1) });
      const um = add({ name: 'Parasol', type: 'path', soft: false, pts: [...arc(0, -50, 30, 14, 180, 360, 14), ...scallopEdge(-30, 30, -50, 8, 3).reverse().slice(1, -1)], ...M.cloth(c, r, 0.85), cast: 0.45 });
      for (let i = 1; i < 8; i += 2) add({ name: 'Panel', type: 'path', soft: false, pts: [[0, -66], [-30 + i * 7.5, -46], [-30 + (i + 1) * 7.5, -46]], ramp: 'cream', tone: 0.2, outline: false, clip: um.id });
      add({ name: 'Finial', type: 'ellipse', e: { cx: 0, cy: -65, rx: 1.8, ry: 1.8 }, ...M.plastic(K('sun'), 0.8) });
      add({ name: 'Side table', type: 'path', soft: false, pts: rrect(8, -14, 20, -12, 0.8), ...M.plastic('cream', 0.4), cast: 0.3 });
      add({ name: 'Table leg', type: 'path', soft: false, pts: rrect(13.2, -12, 14.8, 0, 0.4), ...M.plastic('cream', 0.7) });
      add({ name: 'Drink', type: 'path', soft: false, pts: [[11, -21], [16, -21], [15, -14], [12, -14]], ...M.glass(K('orange'), 0.6) });
      add({ name: 'Drink brolly', type: 'path', pts: [[10, -23], [13.5, -26], [17, -23]], ramp: K('lime'), tone: 0.8, shade: 0.3 });
      nm = 'Parasol and table';
      tops = [{ pts: arc(0, -50, 30, 14, 190, 350, 12), thick: 2.4 }];
    }
    if (winter) for (const t of tops) snowCap(add, rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 1 });
    return { name: nm, tags: [q.style], moves: q.style === 'cabana' ? { kind: 'cloth', parts: curtains, pin: 'top', wind: true, amount: 0.2 } : undefined, contact: { w: q.style === 'parasol' ? 30 : 54, a: 0.28 } };
  },
});

// ---------- the pool's edges ----------
const poolEdge = family({
  theme: TH, id: 'pooledge', name: 'Pool edge', cat: 'Pool', tags: ['pool', 'water', 'edge'], main: K('tile'), accent: K('steel'), seasons: ['winter'],
  spec: { style: ['ladder', 'steps', 'beach', 'marker'] },
  draw(k) {
    const { q, r, add, winter, rv } = k;
    const water = winter ? K('snow') : K('pool');
    let nm = 'Pool edge';
    let tops = [];
    if (q.style === 'ladder' || q.style === 'marker') {
      add({ name: 'Pool side', type: 'path', soft: false, pts: rrect(-30, -10, 4, 0, 1.2), ...M.stone(K('tile'), r, 0.8), texture: 'tiles' });
      add({ name: 'Coping', type: 'path', soft: false, pts: rrect(-32, -12.6, 6, -9, 1.4), ...M.stone('cream', r, 0.5), cast: 0.35 });
      const w = add({ name: 'Pool water', type: 'path', soft: false, pts: rrect(6, -8.6, 38, 0, 1), ramp: water, tone: winter ? 0.3 : 0.9, shade: 0.4, rim: 0.5, gloss: 0.5, alpha: winter ? 1 : 0.9 });
      if (!winter) for (const x of [14, 28]) add({ name: 'Ripple', type: 'line', pts: [[x - 5, -6.8], [x, -7.6], [x + 5, -6.8]], ramp: 'cream', tone: 0.1, w: 0.8, alpha: 0.8, clip: w.id });
      if (q.style === 'ladder') {
        for (const dx of [0, 7]) add({ name: 'Grab rail', type: 'path', pts: tube(smoothLine([[-6 + dx, -12.6], [-6 + dx, -24], [-1 + dx, -29], [5 + dx, -24], [6 + dx, -12], [7 + dx, 0]], 4), 1.1), ...M.metal(K('steel'), 0.7), cast: 0.35 });
        for (const y of [-8, -3]) add({ name: 'Step', type: 'path', soft: false, pts: rrect(4.6, y - 0.9, 13.6, y + 0.9, 0.6), ...M.metal(K('steel'), 0.9), alpha: winter ? 1 : 0.85 });
        nm = 'Pool ladder';
      } else {
        add({ name: 'Marker post', type: 'path', soft: false, pts: rrect(-22, -40, -18, -12.6, 1), ...M.paint('cream', 0.5) });
        const bd = add({ name: 'Marker board', type: 'path', soft: false, pts: rrect(-30, -46, -10, -32, 2.4), ...M.paint(K('aqua'), 0.85), cast: 0.35 });
        void bd;
        icon(add, 'wave', -24.5, -39, 9, { ramp: 'cream', tone: 0.2 });
        icon(add, 'drop', -14.5, -39, 6.4, { ramp: K('sun'), tone: 0.7 });
        add({ name: 'Depth band', type: 'path', soft: false, pts: rect(-30, -3, 4, -1), ramp: K('pool'), tone: 1.2, outline: false });
        nm = 'Depth marker';
        tops = [{ pts: [[-30, -46], [-10, -46]], thick: 1.6 }];
      }
      tops.push({ pts: [[-32, -12.6], [6, -12.6]], thick: 1.6 });
    } else if (q.style === 'steps') {
      for (let i = 0; i < 4; i++) add({ name: 'Pool step', type: 'path', soft: false, pts: rrect(-32 + i * 9, -16 + i * 4, 30, -12 + i * 4, 1), ...M.stone(K('tile'), r, 0.7 + i * 0.12), texture: 'tiles', cast: 0.3 });
      add({ name: 'Step nosing', type: 'line', pts: [[-32, -16], [30, -16]], ramp: K('aqua'), tone: 0.9, w: 1.2 });
      if (!winter) {
        const w = add({ name: 'Pool water', type: 'path', soft: false, pts: rrect(-14, -9, 32, 0, 1), ramp: water, tone: 0.75, shade: 0.4, rim: 0.5, gloss: 0.5, alpha: 0.72 });
        add({ name: 'Water line', type: 'line', pts: [[-14, -8.6], [32, -8.6]], ramp: 'cream', tone: 0.1, w: 1, alpha: 0.8, clip: w.id });
      }
      add({ name: 'Handrail', type: 'path', pts: tube(smoothLine([[-28, -16], [-28, -30], [-22, -34], [0, -22], [6, -12]], 4), 1.1), ...M.metal(K('steel'), 0.7), cast: 0.35 });
      nm = 'Pool steps';
      tops = [{ pts: [[-32, -16], [-23, -16]], thick: 1.6 }];
    } else {
      add({ name: 'Beach slope', type: 'path', pts: [[-34, -14], [-8, -12], [14, -6], [34, -2], [34, 0], [-34, 0]], sharp: [3, 4, 5], ...M.stone(K('sand'), r, 0.8), cast: 0.25 });
      if (!winter) {
        add({ name: 'Shallow water', type: 'path', pts: [[-6, -11], [14, -5.4], [34, -1.6], [34, 0], [-6, 0]], sharp: [2, 3, 4], ramp: K('aqua'), tone: 0.6, shade: 0.3, alpha: 0.7, gloss: 0.4, outline: false });
        for (const [x0, x1] of [[-6, 10], [8, 26]]) add({ name: 'Foam', type: 'path', pts: tube(smoothLine([[x0, -11 + (x0 + 6) * 0.3], [(x0 + x1) / 2, -11.6 + ((x0 + x1) / 2 + 6) * 0.3], [x1, -10 + (x1 + 6) * 0.3]], 3), 1.1), ramp: 'cream', tone: 0.05, shade: 0.2, outline: false });
      }
      icon(add, 'shell', -22, -15.6, 5, { ramp: K('coral'), tone: 0.6 });
      nm = 'Wave pool beach';
      tops = [{ pts: [[-34, -14], [-8, -12]], thick: 1.6 }];
    }
    if (winter) for (const t of tops) snowCap(add, rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 1 });
    return { name: nm, tags: [q.style], contact: { w: 68, a: 0.2 } };
  },
});

// ---------- splash pad ----------
const splash = family({
  theme: TH, id: 'splashpad', name: 'Splash pad fountain', cat: 'Splash pad', tags: ['fountain', 'water', 'play'], main: K('sun'), accent: K('aqua'), seasons: ['winter'],
  spec: { style: ['mushroom', 'bucket', 'hoop', 'cannon'], col: [0, 1, 2, 3] },
  draw(k) {
    const { q, r, add, winter, rv } = k;
    const c = COLS[q.col];
    const c2 = COLS[(q.col + 2) % COLS.length];
    let nm = 'Splash fountain';
    let moves;
    let tops = [];
    add({ name: 'Splash mat', type: 'ellipse', e: { cx: 0, cy: -0.6, rx: 30, ry: 2.6 }, ramp: winter ? K('snow') : K('aqua'), tone: 0.8, shade: 0.3, rim: 0.4, gloss: 0.3, outline: false });
    if (q.style === 'mushroom') {
      add({ name: 'Stem', type: 'path', pts: sym([[0, -40], [-4, -40], [-3.6, -14], [-6, -3], [-7, 0], [0, 0]]), ...M.plastic('cream', 0.5), cast: 0.3 });
      const cap = add({ name: 'Cap', type: 'path', pts: [[-26, -38], [-22, -48], [-10, -55], [10, -55], [22, -48], [26, -38], [0, -41]], ...M.plastic(c, 0.85), cast: 0.4 });
      for (const [dx, dy, rr] of [[-12, -47, 3], [5, -50, 3.6], [16, -44, 2.2]]) add({ name: 'Cap spot', type: 'ellipse', e: { cx: dx, cy: dy, rx: rr * 1.3, ry: rr }, ramp: 'cream', tone: 0.3, shade: 0.2, outline: false, clip: cap.id });
      if (!winter) for (let i = 0; i < 7; i++) {
        const x = -24 + i * 8;
        add({ name: 'Water curtain', type: 'path', pts: tube([[x, -38 + Math.abs(x) * 0.05], [x * 1.12, -2]], 0.9, 0.5), ramp: K('aqua'), tone: 0.3, shade: 0.2, alpha: 0.6, gloss: 0.4, outline: false });
      }
      nm = 'Mushroom fountain';
      tops = [{ pts: [[-26, -38], [-22, -48], [-10, -55], [10, -55], [22, -48], [26, -38]], thick: 2.6 }];
    } else if (q.style === 'bucket') {
      for (const sx of [-1, 1]) add({ name: 'Frame post', type: 'path', soft: false, pts: rrect(sx * 18 - 2, -66, sx * 18 + 2, 0, 1), ...M.paint(c2, 0.9), cast: 0.2 });
      add({ name: 'Top bar', type: 'path', soft: false, pts: rrect(-21, -70, 21, -64, 2), ...M.paint(c2, 0.8), cast: 0.35 });
      const ids = [];
      ids.push(add({ name: 'Bucket', type: 'path', soft: false, pts: [[-11, -62], [11, -62], [8, -44], [-8, -44]], ...M.plastic(c, 0.85), cast: 0.4 }).id);
      ids.push(add({ name: 'Bucket rim', type: 'path', soft: false, pts: rrect(-12.4, -64, 12.4, -60.6, 1.4), ...M.plastic(c, 0.6) }).id);
      ids.push(add({ name: 'Bucket band', type: 'path', soft: false, pts: rrect(-10, -55, 10, -52, 0.8), ...M.plastic('cream', 0.3), outline: false }).id);
      add({ name: 'Pivot', type: 'ellipse', e: { cx: 0, cy: -66, rx: 2.4, ry: 2.4 }, ...M.metal(K('steel'), 0.8) });
      if (!winter) {
        ids.push(add({ name: 'Spill', type: 'path', pts: [[8, -46], [13, -44], [16, -30], [18, -6], [12, -6], [11, -30]], ramp: K('aqua'), tone: 0.35, shade: 0.2, alpha: 0.7, gloss: 0.4, outline: false }).id);
        for (const x of [-16, 22]) add({ name: 'Spray drop', type: 'ellipse', e: { cx: x, cy: -12, rx: 1.4, ry: 1.8 }, ramp: K('aqua'), tone: 0.3, gloss: 0.6, outline: false });
      }
      moves = { kind: 'hinge', parts: ids, pivot: [0, -66], axis: 'flat', open: 0.7, every: 4 };
      nm = 'Tipping bucket';
      tops = [{ pts: [[-21, -70], [21, -70]], thick: 2.2 }];
    } else if (q.style === 'hoop') {
      add({ name: 'Spray hoop', type: 'path', pts: band(0, -4, 22, 26, 180, 360, 18), ...M.plastic(c, 0.85), cast: 0.3 });
      add({ name: 'Hoop stripe', type: 'path', pts: band(0, -4, 22, 26, 250, 290, 6), ...M.plastic('cream', 0.3), outline: false });
      for (const sx of [-1, 1]) add({ name: 'Hoop foot', type: 'path', soft: false, pts: rrect(sx * 24 - 3.4, -4, sx * 24 + 3.4, 0, 1.2), ...M.plastic(c2, 0.9) });
      if (!winter) for (let i = 0; i < 5; i++) {
        const a = (200 + i * 35) * DEG;
        const x = Math.cos(a) * 22;
        const y = -4 + Math.sin(a) * 22;
        add({ name: 'Jet', type: 'path', pts: tube(smoothLine([[x, y], [x * 0.6, y + 8], [x * 0.3, -2]], 3), 0.8, 0.4), ramp: K('aqua'), tone: 0.3, alpha: 0.7, shade: 0.2, outline: false });
      }
      nm = 'Spray hoop';
      tops = [{ pts: arc(0, -4, 26, 26, 200, 340, 10), thick: 2 }];
    } else {
      add({ name: 'Cannon post', type: 'path', soft: false, pts: rrect(-3, -28, 3, 0, 1.2), ...M.paint(c2, 0.9), cast: 0.2 });
      add({ name: 'Swivel', type: 'ellipse', e: { cx: 0, cy: -30, rx: 4.4, ry: 3.4 }, ...M.metal(K('steel'), 0.9) });
      add({ name: 'Water cannon', type: 'path', pts: tube([[-6, -32], [16, -40]], 3.4, 2.4), ...M.plastic(c, 0.85), cast: 0.35 });
      add({ name: 'Nozzle', type: 'path', soft: false, pts: rrect(15, -44, 19, -37, 1), ...M.metal(K('steel'), 0.8) });
      add({ name: 'Handle', type: 'path', pts: tube([[-6, -32], [-11, -26]], 1), ...M.plastic('cream', 0.6) });
      add({ name: 'Base plate', type: 'path', soft: false, pts: rrect(-7, -3, 7, 0, 1), ...M.metal(K('steel'), 1.1) });
      add({ name: 'Post band', type: 'path', soft: false, pts: rrect(-3.6, -20, 3.6, -17, 0.8), ...M.plastic('cream', 0.4) });
      if (!winter) {
        add({ name: 'Jet', type: 'path', pts: tube(smoothLine([[20, -41], [36, -48], [48, -38], [56, -14]], 4), 1.6, 0.6), ramp: K('aqua'), tone: 0.3, alpha: 0.75, shade: 0.2, gloss: 0.4, outline: false });
        splashAt(add, 56, -12, 0.7);
      }
      nm = 'Water cannon';
      tops = [{ pts: [[-6, -35], [16, -43.4]], thick: 1.6 }];
    }
    if (winter) for (const t of tops) snowCap(add, rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 1 });
    return { name: nm, tags: [q.style], moves, contact: { w: 50, a: 0.22 } };
  },
});

// ---------- lifeguard chair, lockers, showers, towels ----------
const lifeguard = family({
  theme: TH, id: 'lifeguard', name: 'Lifeguard chair', cat: 'Pool', tags: ['lifeguard', 'chair', 'tall'], main: 'cream', accent: K('coral'), seasons: ['winter'],
  spec: { col: [0, 1], h: [62, 72] },
  draw(k) {
    const { q, r, add, winter, rv } = k;
    const H = Math.round(q.h);
    const c = [K('coral'), K('orange')][q.col];
    for (const sx of [-1, 1]) add({ name: 'Leg', type: 'path', pts: tube([[sx * 13, 0], [sx * 7, -H + 18]], 1.6), ...M.paint('cream', 0.5), cast: 0.25 });
    for (const y of [-14, -30]) add({ name: 'Rung', type: 'path', soft: false, pts: rrect(-12 + (-y / H) * 5, y - 1, 12 - (-y / H) * 5, y + 1, 0.6), ...M.paint('cream', 0.7) });
    add({ name: 'Seat', type: 'path', soft: false, pts: rrect(-10, -H + 16, 10, -H + 20, 1), ...M.paint(c, 0.85), cast: 0.35 });
    add({ name: 'Seat back', type: 'path', soft: false, pts: rrect(-9, -H + 4, 9, -H + 17, 1.6), ...M.paint(c, 0.95), cast: 0.3 });
    icon(add, 'heart', 0, -H + 10.5, 7, { ramp: 'cream', tone: 0.2 });
    add({ name: 'Arm rest', type: 'path', soft: false, pts: rrect(-11, -H + 14, -8, -H + 21, 0.8), ...M.paint('cream', 0.6) });
    add({ name: 'Umbrella pole', type: 'path', soft: false, pts: rrect(8.4, -H - 22, 10, -H + 18, 0.4), ...M.metal(K('steel'), 1) });
    const um = add({ name: 'Umbrella', type: 'path', soft: false, pts: [...arc(9, -H - 14, 20, 10, 180, 360, 12), ...scallopEdge(-11, 29, -H - 14, 6, 2.6).reverse().slice(1, -1)], ...M.cloth(K('sun'), r, 0.8), cast: 0.4 });
    for (let i = 1; i < 6; i += 2) add({ name: 'Panel', type: 'path', soft: false, pts: [[9, -H - 26], [-11 + i * 6.7, -H - 10], [-11 + (i + 1) * 6.7, -H - 10]], ramp: 'cream', tone: 0.2, outline: false, clip: um.id });
    icon(add, 'ring', -10, -H + 34, 11, { ramp: K('coral'), ramp2: 'cream' });
    add({ name: 'Whistle cord', type: 'line', pts: [[6, -H + 21], [5, -H + 26], [7, -H + 28]], ramp: K('sun'), tone: 0.9, w: 0.7 });
    if (winter) {
      snowCap(add, rv, arc(9, -H - 14, 20, 10, 190, 350, 10), { thick: 2.2, ramp: K('snow'), drips: 1 });
      snowCap(add, rv, [[-10, -H + 16], [10, -H + 16]], { thick: 1.8, ramp: K('snow'), drips: 0 });
    }
    return { name: 'Lifeguard chair', contact: { w: 34, a: 0.28 } };
  },
});
const kit = family({
  theme: TH, id: 'poolkit', name: 'Pool things', cat: 'Pool', tags: ['pool', 'changing'], main: K('aqua'), accent: K('coral'), seasons: ['winter'],
  spec: { style: ['lockers', 'shower', 'towels'], col: [0, 1, 2] },
  draw(k) {
    const { q, r, add, winter, rv } = k;
    let nm = 'Pool things';
    let moves;
    let tops = [];
    if (q.style === 'lockers') {
      add({ name: 'Locker plinth', type: 'path', soft: false, pts: rrect(-24, -4, 24, 0, 1), ...M.stone(K('tile'), r, 1.1) });
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 2; j++) {
          const x = -23 + i * 11.5;
          const y = -4 - (j + 1) * 21;
          const c = COLS[(i + j * 2 + q.col) % COLS.length];
          add({ name: 'Locker door', type: 'path', soft: false, pts: rrect(x, y, x + 11, y + 20.4, 1.2), ...M.paint(c, 0.9), cast: 0.25 });
          for (let v = 0; v < 3; v++) add({ name: 'Vent', type: 'line', pts: [[x + 3, y + 3 + v * 1.8], [x + 8, y + 3 + v * 1.8]], ramp: c, tone: 2.2, w: 0.7 });
          add({ name: 'Handle', type: 'path', soft: false, pts: rrect(x + 8, y + 9, x + 9.4, y + 13, 0.5), ...M.metal(K('steel'), 0.7), outline: false });
          if ((i + j) % 3 === 0) icon(add, ['wave', 'drop', 'sun', 'star'][(i + j) % 4], x + 5.5, y + 14, 5, { ramp: 'cream', tone: 0.2 });
        }
      }
      add({ name: 'Locker top', type: 'path', soft: false, pts: rrect(-25, -49, 25, -46, 1), ...M.paint('cream', 0.5), cast: 0.3 });
      nm = 'Lockers';
      tops = [{ pts: [[-25, -49], [25, -49]], thick: 2 }];
    } else if (q.style === 'shower') {
      add({ name: 'Pebble mat', type: 'path', soft: false, pts: rrect(-16, -3, 16, 0, 1.4), ...M.stone(K('sand'), r, 1), texture: 'speckle' });
      add({ name: 'Drain', type: 'path', soft: false, pts: rrect(-6, -2.6, 6, -1, 0.6), ...M.metal(K('steel'), 1.2), outline: false });
      add({ name: 'Shower post', type: 'path', soft: false, pts: rrect(-12, -62, -8, -3, 1.2), ...M.paint(COLS[q.col], 0.85), cast: 0.25 });
      add({ name: 'Shower arm', type: 'path', pts: tube(smoothLine([[-10, -62], [-6, -66], [4, -64]], 3), 1.1), ...M.metal(K('steel'), 0.8) });
      add({ name: 'Shower head', type: 'path', pts: [[0, -66], [8, -66], [10, -61], [-2, -61]], sharp: [0, 1], ...M.metal(K('steel'), 0.7), cast: 0.3 });
      add({ name: 'Tap', type: 'path', soft: false, pts: rrect(-8, -38, -4, -35, 1), ...M.metal(K('steel'), 0.7) });
      if (!winter) for (let i = 0; i < 4; i++) add({ name: 'Shower water', type: 'path', pts: tube([[-0.5 + i * 3, -60], [-2 + i * 4, -6]], 0.6, 0.35), ramp: K('aqua'), tone: 0.3, alpha: 0.6, shade: 0.2, outline: false });
      icon(add, 'drop', -10, -50, 4.4, { ramp: 'cream', tone: 0.2 });
      nm = 'Outdoor shower';
      tops = [{ pts: [[0, -66], [8, -66]], thick: 1.4 }];
    } else {
      for (const x of [-22, 22]) add({ name: 'Rack post', type: 'path', soft: false, pts: rrect(x - 1.4, -38, x + 1.4, 0, 0.6), ...M.wood(K('teak'), r, 1.1) });
      add({ name: 'Rack bar', type: 'path', soft: false, pts: rrect(-24, -38, 24, -35.4, 1), ...M.wood(K('teak'), r, 0.9), cast: 0.3 });
      const ids = [];
      for (let i = 0; i < 3; i++) {
        const x = -15 + i * 15;
        const c = COLS[(q.col + i * 2) % COLS.length];
        const tw = add({ name: 'Towel', type: 'path', pts: [[x - 6.4, -37], [x + 6.4, -37], [x + 6, -20 + (i % 2) * 3], [x + 2, -18 + (i % 2) * 3], [x - 6, -19 + (i % 2) * 3]], sharp: [0, 1], ...M.cloth(c, r, 0.85), cast: 0.35 });
        ids.push(tw.id);
        for (const yy of [-31, -27]) ids.push(add({ name: 'Towel stripe', type: 'path', soft: false, pts: rect(x - 8, yy, x + 8, yy + 1.6), ramp: 'cream', tone: 0.2, outline: false, clip: tw.id }).id);
      }
      moves = { kind: 'cloth', parts: ids, pin: 'top', wind: true, amount: 0.3 };
      nm = 'Towel rack';
      tops = [{ pts: [[-24, -38], [24, -38]], thick: 1.6 }];
    }
    if (winter) for (const t of tops) snowCap(add, rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 1 });
    return { name: nm, tags: [q.style], moves, contact: { w: 52, a: 0.26 } };
  },
});

// ---------- the park's stalls and carts ----------
const STALL_KINDS = {
  snowcone: {
    name: 'Shaved ice stand', icon: 'drop', iconRamp: K('aqua'), topper: 'drop', tags: ['food', 'ice'],
    goods(add, r, x0, x1, y) {
      for (let i = 0; i < 3; i++) {
        const x = lerp(x0 + 5, x1 - 5, i / 2);
        add({ name: 'Paper cone', type: 'path', soft: false, pts: [[x - 3, y - 6], [x + 3, y - 6], [x + 1, y], [x - 1, y]], ...M.paint('cream', 0.3) });
        add({ name: 'Shaved ice', type: 'path', pts: unionPts([{ x: x - 1.6, y: y - 7.6, r: 2.6 }, { x: x + 1.6, y: y - 7.6, r: 2.6 }, { x, y: y - 9.6, r: 2.8 }], 18, y - 5.6), ramp: [K('coral'), K('aqua'), K('lime')][i], tone: 0.5, shade: 0.3, rim: 0.5, texture: 'speckle', seed: i + 2, cast: 0.25 });
      }
    },
  },
  lollies: {
    name: 'Ice lolly hut', icon: 'lolly', iconRamp: K('coral'), topper: 'lolly', tags: ['food', 'ice'],
    goods(add, r, x0, x1, y) {
      add({ name: 'Cool box', type: 'path', soft: false, pts: rrect(x0 + 2, y - 8, x1 - 2, y, 1.6), ...M.plastic(K('aqua'), 0.8) });
      for (let i = 0; i < 4; i++) {
        const x = lerp(x0 + 7, x1 - 7, i / 3);
        add({ name: 'Ice lolly', type: 'path', soft: false, pts: rrect(x - 2.2, y - 17, x + 2.2, y - 9, 2), ...M.plastic([K('coral'), K('orange'), K('lime'), K('lilac')][i], 0.7) });
        add({ name: 'Lolly stick', type: 'path', soft: false, pts: rrect(x - 0.6, y - 10, x + 0.6, y - 7.4, 0.3), ...M.wood(K('sand'), r, 0.6) });
      }
    },
  },
  snacks: {
    name: 'Snack shack', icon: 'sun', iconRamp: K('orange'), topper: 'sun', tags: ['food'],
    goods(add, r, x0, x1, y) {
      for (let i = 0; i < 3; i++) {
        const x = lerp(x0 + 6, x1 - 6, i / 2);
        add({ name: 'Snack box', type: 'path', soft: false, pts: [[x - 3.6, y - 7], [x + 3.6, y - 7], [x + 2.8, y], [x - 2.8, y]], ...M.paint(K('coral'), 0.8) });
        for (let j = 0; j < 3; j++) add({ name: 'Fry', type: 'path', soft: false, pts: rrect(x - 2.4 + j * 1.6, y - 11 + (j % 2), x - 1.4 + j * 1.6, y - 6, 0.4), ramp: K('sun'), tone: 0.5, shade: 0.3, outline: false });
      }
    },
  },
  swimshop: {
    name: 'Swim shop', icon: 'ring', iconRamp: K('coral'), topper: 'ring', tags: ['shop'],
    goods(add, r, x0, x1, y) {
      icon(add, 'beachball', x0 + 6, y - 5, 10, { ramp: K('coral'), ramp2: 'cream', ramp3: K('aqua') });
      icon(add, 'ring', (x0 + x1) / 2, y - 6, 12, { ramp: K('orange'), ramp2: 'cream' });
      add({ name: 'Goggles', type: 'path', pts: tube([[x1 - 12, y - 4], [x1 - 6, y - 6], [x1 - 1, y - 4]], 0.7), ...M.plastic(K('lilac'), 0.9) });
      for (const x of [x1 - 9, x1 - 4]) add({ name: 'Goggle lens', type: 'ellipse', e: { cx: x, cy: y - 3.6, rx: 2.4, ry: 2 }, ...M.glass(K('aqua'), 0.4) });
    },
  },
};
const CART_KINDS = {
  lollies: {
    name: 'Ice lolly cart', icon: 'lolly', iconRamp: K('coral'),
    goods(add, r, x0, x1, y) {
      for (let i = 0; i < 3; i++) add({ name: 'Lid', type: 'path', pts: arc(x0 + 6 + i * ((x1 - x0 - 12) / 2), y, 4.4, 3, 180, 360, 6), ...M.plastic([K('coral'), K('aqua'), K('lime')][i], 0.8), cast: 0.3 });
      icon(add, 'lolly', (x0 + x1) / 2, y - 12, 12, { ramp: K('coral'), ramp2: 'cream' });
    },
  },
  coconut: {
    name: 'Coconut drinks cart', icon: 'sun', iconRamp: K('orange'),
    goods(add, r, x0, x1, y) {
      for (let i = 0; i < 3; i++) {
        const x = lerp(x0 + 6, x1 - 6, i / 2);
        add({ name: 'Coconut', type: 'ellipse', e: { cx: x, cy: y - 4.2, rx: 4.4, ry: 4.2 }, ...M.wood(K('teak'), r, 1.4), texture: 'grain', cast: 0.3 });
        add({ name: 'Straw', type: 'line', pts: [[x + 1, y - 7], [x + 3, y - 13]], ramp: [K('coral'), K('lime'), K('aqua')][i], tone: 0.8, w: 1 });
        add({ name: 'Drink brolly', type: 'path', pts: [[x + 0.5, y - 12], [x + 3, y - 15], [x + 5.5, y - 12]], ramp: [K('sun'), K('coral'), K('lilac')][i], tone: 0.8, shade: 0.3 });
      }
    },
  },
};

export const FAMILIES = [
  slide,
  tubes,
  floatie,
  lounger,
  poolEdge,
  splash,
  lifeguard,
  kit,
  stallFamily(S, { kinds: STALL_KINDS, roofs: ['awning', 'tent', 'gable', 'topper'], bodies: ['counter', 'round'] }),
  cartFamily(S, { kinds: CART_KINDS }),
  lampFamily(S, { styles: ['torch', 'globe', 'lantern'] }),
  binFamily(S, { styles: ['slats', 'trio', 'barrel'] }),
  planterFamily(S, { styles: ['flowers', 'ball'], pots: ['tub', 'box'] }),
  treeFamily(S, { styles: ['palm', 'round'] }),
  fenceFamily(S, { styles: ['panel', 'railing', 'rope'] }),
  signFamily(S, {
    styles: ['arrows', 'height', 'aframe', 'map'],
    mapDraw(add, r, clip, H) {
      add({ name: 'Map slide', type: 'line', pts: smoothLine([[-14, -H * 0.82], [-6, -H * 0.66], [-12, -H * 0.5], [-2, -H * 0.4]], 3), ramp: K('coral'), tone: 0.8, w: 1.4, clip });
      add({ name: 'Map pool', type: 'ellipse', e: { cx: 5, cy: -H * 0.48, rx: 7, ry: 3 }, ramp: K('aqua'), tone: 0.7, outline: false, clip });
    },
  }),
  flagFamily(S, { styles: ['banner', 'pole', 'bunting'] }),
];

// ---------- backgrounds ----------
const swaps = seasonSwaps({
  autumn: { [K('leaf')]: K('orange') },
  winter: { [K('leaf')]: K('snow'), [K('sand')]: K('snow'), [K('lime')]: K('snow') },
});
// A slide tower in the distance with its tubes twisting down.
function slideSil(add, x, h, cols, tone, lamps, layer) {
  add({ name: 'Tower', type: 'path', soft: false, pts: rrect(x - 10, -h, x + 10, 4, 2), ramp: K('teak'), tone: tone + 0.15, shade: 0.35, rim: 0.3 });
  for (let y = -h + 14; y < -6; y += 16) add({ name: 'Tower floor', type: 'path', soft: false, pts: rect(x - 11, y, x + 11, y + 2.4), ramp: 'cream', tone: 0.5, flat: true, outline: false });
  add({ name: 'Tower roof', type: 'path', pts: [[x - 16, -h], [x - 8, -h - 10], [x, -h - 18], [x + 8, -h - 10], [x + 16, -h]], sharp: [0, 2, 4], ramp: cols[0], tone, shade: 0.35, rim: 0.3 });
  const a = smoothLine([[x + 10, -h + 8], [x + 48, -h * 0.76], [x + 16, -h * 0.52], [x + 54, -h * 0.28], [x + 80, 0]], 5);
  const b = smoothLine([[x - 10, -h + 14], [x - 42, -h * 0.62], [x - 24, -h * 0.32], [x - 58, 0]], 5);
  add({ name: 'Slide', type: 'path', pts: tube(a, 4.6), ramp: cols[1], tone, shade: 0.4, rim: 0.4, gloss: 0.3 });
  add({ name: 'Slide shine', type: 'line', pts: a.map(([px, py]) => [px - 1, py - 2.4]), ramp: 'cream', tone: 0.2, w: 1.2, alpha: 0.7 });
  add({ name: 'Slide', type: 'path', pts: tube(b, 4.2), ramp: cols[2], tone, shade: 0.4, rim: 0.4, gloss: 0.3 });
  add({ name: 'Slide shine', type: 'line', pts: b.map(([px, py]) => [px + 1, py - 2.2]), ramp: 'cream', tone: 0.2, w: 1.1, alpha: 0.7 });
  if (lamps) lamps.push({ layer, x: x, y: -h + 6, r: 16, c: '#ffe6a6', k: 0.6 });
}
const slideHill = bgFamily(TH, 'slide_hill', 'Slide hill', (sd, seed) => {
  const lamps = [];
  return bgSet({
    theme: TH, id: 'slide_hill', name: 'Slide hill', tags: ['water park', 'slides', 'palms'], seed,
    sky: SKIES.tropic,
    layers: [
      cloudsLayer(sd + 1, { y: 140, n: 4, ramp: 'cream', under: K('aqua') }),
      seaLayer(sd + 2, { id: 'sea', depth: 0.12, scroll: 0.16, y: 232, ramp: K('pool'), haze: 0.35 }),
      hillsLayer(sd + 3, { id: 'island', name: 'Green hills', depth: 0.22, scroll: 0.24, y: 246, ramp: K('leaf'), tone: 0.9, amp: 16, haze: 0.4, waves: [1, 2, 3] }),
      rowLayer(sd + 4, {
        id: 'slides', name: 'Slide towers', depth: 0.45, scroll: 0.45, y: 296, w: 640, haze: 0.1, ink: 0.35, n: 3, gap: 200, ground: K('sand'), groundTone: 0.85,
        draw(add, r, x, i) {
          slideSil(add, x, 104 + (i % 2) * 24, [[K('coral'), K('aqua'), K('sun')], [K('lilac'), K('lime'), K('coral')], [K('aqua'), K('orange'), K('lilac')]][i % 3], 0.9, lamps, 'slides');
          for (const dx of [-60, 70]) palmSil(add, x + dx, r.range(1, 1.3), { ramp: K('leaf'), trunk: K('teak'), tone: 1, lean: dx > 0 ? -6 : 6 });
        },
      }),
      rowLayer(sd + 5, {
        id: 'deck', name: 'Pool deck', depth: 0.78, scroll: 0.78, y: 334, w: 640, haze: 0, ink: 0.55, n: 5, gap: 110, ground: K('tile'), groundTone: 0.7,
        back(add) {
          add({ name: 'Pool', type: 'path', soft: false, pts: rect(0, -4, 640, 3), ramp: K('aqua'), tone: 0.7, flat: true, outline: false });
        },
        draw(add, r, x, i) {
          if (i % 2) {
            add({ name: 'Parasol pole', type: 'path', soft: false, pts: rect(x - 0.8, -40, x + 0.8, 0), ramp: K('teak'), tone: 1.1, flat: true, outline: false });
            add({ name: 'Parasol', type: 'path', pts: [...arc(x, -34, 22, 11, 180, 360, 12), [x + 22, -34], [x - 22, -34]], ramp: [K('coral'), K('sun'), K('lime')][i % 3], tone: 0.85, shade: 0.4, rim: 0.4 });
          } else {
            add({ name: 'Lounger', type: 'path', soft: false, pts: [[x - 18, -8], [x + 14, -8], [x + 14, -5], [x - 18, -5]], ramp: 'cream', tone: 0.5, shade: 0.4, rim: 0.3 });
            add({ name: 'Backrest', type: 'path', pts: tube([[x - 16, -7], [x - 22, -20]], 1.8), ramp: 'cream', tone: 0.6, shade: 0.4 });
            add({ name: 'Towel', type: 'path', soft: false, pts: rrect(x - 10, -10, x + 8, -7.4, 1), ramp: [K('aqua'), K('coral')][i % 2], tone: 0.8, shade: 0.3 });
            for (const lx of [x - 15, x + 11]) add({ name: 'Leg', type: 'path', soft: false, pts: rect(lx - 0.7, -5, lx + 0.7, 0), ramp: 'cream', tone: 1, flat: true, outline: false });
          }
        },
      }),
    ],
    fog: [{ between: ['island', 'slides'], y: 250, h: 22, colour: '#f0fcff', alpha: 0.3 }],
    foreground: [frameLayer(sd + 6, { ramp: K('leaf'), n: 2, gap: 420, draw: (add, r, x) => palmFrame(add, r, x) })],
    lamps,
    seasons: swaps,
  });
});
// A big palm frond or two reaching in from the bottom (the dark foreground).
function palmFrame(add, r, x) {
  for (let i = 0; i < 3; i++) {
    const a = (-120 + i * 34 + r.range(-8, 8)) * DEG;
    const L = r.range(90, 130);
    const tip = [x + Math.cos(a) * L, 30 + Math.sin(a) * L * 0.8];
    add({ name: 'Frond', type: 'path', pts: tube(smoothLine([[x, 40], [lerp(x, tip[0], 0.5), lerp(40, tip[1], 0.5) - 12], tip], 4), 9, 1), ramp: K('leaf'), tone: 2, shade: 0.4, rim: 0.3, texture: 'leaves', seed: r.int(1, 99) });
  }
}
const wavePool = bgFamily(TH, 'wave_pool', 'Wave pool', (sd, seed) => {
  const lamps = [];
  return bgSet({
    theme: TH, id: 'wave_pool', name: 'Wave pool', tags: ['water park', 'pool', 'beach'], seed,
    sky: SKIES.tropic,
    layers: [
      cloudsLayer(sd + 1, { y: 130, n: 5, ramp: 'cream', under: K('aqua'), scale: 0.9 }),
      hillsLayer(sd + 2, { id: 'far_hills', name: 'Far hills', depth: 0.12, scroll: 0.16, y: 228, ramp: K('aqua'), tone: 0.6, amp: 20, haze: 0.55, waves: [1, 2, 3] }),
      rowLayer(sd + 3, {
        id: 'towers', name: 'Slides far off', depth: 0.25, scroll: 0.28, y: 244, w: 640, haze: 0.35, n: 2, gap: 260,
        draw(add, r, x, i) {
          slideSil(add, x, 66 + i * 12, [[K('sun'), K('coral'), K('lime')], [K('coral'), K('aqua'), K('lilac')]][i % 2], 0.9, lamps, 'towers');
        },
      }),
      seaLayer(sd + 4, { id: 'pool', depth: 0.4, scroll: 0.42, y: 252, ramp: K('aqua'), haze: 0.08, lines: 7 }),
      rowLayer(sd + 5, {
        id: 'beach', name: 'Pool beach', depth: 0.72, scroll: 0.72, y: 326, w: 640, haze: 0, ink: 0.5, n: 5, gap: 110, ground: K('sand'), groundTone: 0.8, amp: 4,
        back(add) {
          add({ name: 'Foam line', type: 'path', pts: tube(smoothLine([[0, -6], [160, -8], [320, -5], [480, -8], [640, -6]], 4), 2.4), ramp: 'cream', tone: 0.1, flat: true, outline: false });
        },
        draw(add, r, x, i) {
          if (i % 2 === 0) {
            add({ name: 'Parasol pole', type: 'path', soft: false, pts: rect(x - 0.8, -44, x + 0.8, 0), ramp: K('teak'), tone: 1.1, flat: true, outline: false });
            add({ name: 'Parasol', type: 'path', pts: [...arc(x, -38, 24, 12, 180, 360, 12), [x + 24, -38], [x - 24, -38]], ramp: [K('coral'), K('aqua'), K('sun')][i % 3], tone: 0.85, shade: 0.4, rim: 0.4 });
            lamps.push({ layer: 'beach', x: r1(x), y: -30, r: 20, c: '#ffe6a6', k: 0.4 });
          } else palmSil(add, x, r.range(1.3, 1.6), { ramp: K('leaf'), trunk: K('teak'), tone: 1.05, lean: r.range(-8, 8) });
        },
      }),
    ],
    fog: [{ between: ['towers', 'pool'], y: 252, h: 16, colour: '#effcff', alpha: 0.35 }],
    foreground: [frameLayer(sd + 6, { ramp: K('leaf'), n: 2, gap: 420, draw: (add, r, x) => palmFrame(add, r, x) })],
    lamps,
    seasons: swaps,
  });
});
const lazyRiver = bgFamily(TH, 'lazy_river', 'Lazy river', (sd, seed) => {
  const lamps = [];
  return bgSet({
    theme: TH, id: 'lazy_river', name: 'Lazy river', tags: ['water park', 'river', 'jungle'], seed,
    sky: SKIES.tropic,
    layers: [
      cloudsLayer(sd + 1, { y: 120, n: 3, ramp: 'cream', under: K('aqua') }),
      hillsLayer(sd + 2, { id: 'far_hills', name: 'Jungle hills', depth: 0.15, scroll: 0.2, y: 246, ramp: K('leaf'), tone: 0.85, amp: 30, haze: 0.36, trees: 12, treeRamp: K('leaf'), treeSize: 1.3 }),
      rowLayer(sd + 3, {
        id: 'rocks', name: 'Rocks and palms', depth: 0.4, scroll: 0.4, y: 286, w: 640, haze: 0.12, ink: 0.3, n: 7, gap: 80, ground: K('leaf'), groundTone: 1,
        draw(add, r, x, i) {
          if (i % 2) palmSil(add, x, r.range(1.5, 1.9), { ramp: K('leaf'), trunk: K('teak'), tone: 1, lean: r.range(-8, 8) });
          else {
            add({ name: 'Rock', type: 'path', pts: [[x - 30, 2], [x - 26, -18], [x - 8, -30], [x + 12, -27], [x + 28, -12], [x + 32, 2]], ramp: K('sand'), tone: 1.15, shade: 0.4, rim: 0.4, texture: 'speckle', seed: r.int(1, 99) });
            for (let j = 0; j < 3; j++) add({ name: 'Big leaf', type: 'path', pts: leafPts(x + 20 + j * 4, 2, r.range(16, 22), 5, -90 + (j - 1) * 30, (j - 1) * 0.4), ramp: K('leaf'), tone: 0.95 + j * 0.1, shade: 0.4, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
          }
        },
      }),
      handLayer({
        id: 'river', name: 'The river', depth: 0.6, scroll: 0.6, y: 300, w: 640, haze: 0.05, ink: 0.35,
        draw(add) {
          const w = add({ name: 'River', type: 'path', soft: false, pts: rect(0, -14, 640, 40), ramp: K('aqua'), tone: 0.8, flat: true, outline: false });
          add({ name: 'Far bank', type: 'path', pts: tube(smoothLine([[0, -14], [160, -16], [320, -13], [480, -16], [640, -14]], 4), 2), ramp: K('sand'), tone: 0.9, flat: true, outline: false });
          for (let i = 0; i < 8; i++) add({ name: 'Current', type: 'line', pts: [[i * 80 + 10, -2 + (i % 2) * 6], [i * 80 + 30, -3 + (i % 2) * 6], [i * 80 + 50, -2 + (i % 2) * 6]], ramp: 'cream', tone: 0.1, w: 1.1, alpha: 0.7, clip: w.id });
          for (const [x, c] of [[120, K('coral')], [340, K('sun')], [540, K('lime')]]) {
            add({ name: 'Floating tube', type: 'ellipse', e: { cx: x, cy: 4, rx: 19, ry: 6.6 }, ramp: c, tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.4 });
            add({ name: 'Tube hole', type: 'ellipse', e: { cx: x, cy: 3, rx: 8, ry: 2.6 }, ramp: K('aqua'), tone: 1.4, flat: true, outline: false });
            add({ name: 'Wake', type: 'line', pts: [[x - 34, 8], [x - 24, 7], [x - 20, 9]], ramp: 'cream', tone: 0.1, w: 1.2, alpha: 0.7 });
          }
          // a little rope bridge
          add({ name: 'Bridge', type: 'path', pts: tube(smoothLine([[420, -12], [460, -4], [500, -12]], 4), 2.2), ramp: K('teak'), tone: 1, shade: 0.4, texture: 'grain', seed: 3 });
          for (const x of [420, 500]) add({ name: 'Bridge post', type: 'path', soft: false, pts: rect(x - 2, -28, x + 2, -8), ramp: K('teak'), tone: 1.2, shade: 0.4 });
          add({ name: 'Bridge rope', type: 'line', pts: smoothLine([[420, -26], [460, -16], [500, -26]], 4), ramp: K('sand'), tone: 1, w: 1 });
          lamps.push({ layer: 'river', x: 420, y: -30, r: 16, c: '#ffc878', k: 0.6 }, { layer: 'river', x: 500, y: -30, r: 16, c: '#ffc878', k: 0.6 });
        },
      }),
      rowLayer(sd + 5, {
        id: 'plants', name: 'Big leaves', depth: 0.82, scroll: 0.82, y: 342, w: 640, haze: 0, ink: 0.55, n: 5, gap: 110, ground: K('sand'), groundTone: 0.9,
        draw(add, r, x) {
          for (let j = 0; j < 4; j++) add({ name: 'Big leaf', type: 'path', pts: leafPts(x, 2, r.range(22, 30), r.range(6, 8), -90 + (j - 1.5) * 32, (j - 1.5) * 0.5), ramp: K('leaf'), tone: 1 + (j % 2) * 0.2, shade: 0.45, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
          add({ name: 'Flower', type: 'ellipse', e: { cx: x + 4, cy: -18, rx: 3.4, ry: 3 }, ramp: K('coral'), tone: 0.6, shade: 0.3 });
        },
      }),
    ],
    fog: [{ between: ['far_hills', 'rocks'], y: 244, h: 24, colour: '#effcf4', alpha: 0.3 }],
    foreground: [frameLayer(sd + 6, { ramp: K('leaf'), n: 2, gap: 420, draw: (add, r, x) => palmFrame(add, r, x) })],
    lamps,
    seasons: swaps,
  });
});
const r1 = (v) => Math.round(v * 10) / 10;
FAMILIES.push(slideHill, wavePool, lazyRiver);

// ---------- effects ----------
const WATER = ['#38c8ec', '#8ae4f6', '#e8fbff'];
export const EFFECTS = [
  fxOf(TH, 'big_splash', 'Big splash', { cat: 'impact', element: 'water', size: 'big', dur: 1, tags: ['splash'], layers: [
    L.ripples({ y: 0, s1: 40, n: 3, color: '#8ae4f6', core: '#ffffff', t1: 1, thick: 2 }),
    L.icons({ y: -4, shape: 'splash', colors: WATER, n: 7, spread1: 30, cone: 120, aim: -90, rise: 26, fall: 50, s0: 6, s1: 5, t1: 0.9, seed: 4, core: '#ffffff', aimed: 90 }),
    L.icons({ y: -6, shape: 'drop', colors: WATER, n: 10, spread1: 44, cone: 150, aim: -90, rise: 34, fall: 80, s0: 2.6, s1: 2.2, t1: 1, seed: 7, core: '#ffffff', aimed: 90 }),
    L.puffs({ y: -2, color: '#e8fbff', n: 5, s1: 9, t1: 0.5 }),
  ] }),
  fxOf(TH, 'pool_ripples', 'Pool ripples', { cat: 'ambient', element: 'water', size: 'big', loop: true, dur: 4, tags: ['water'], layers: [
    L.ripples({ y: 0, s0: 4, s1: 28, a0: 0.7, a1: 0, n: 4, cycles: 2, w: 200, color: '#8ae4f6', core: '#ffffff', t1: 4, stagger: 0 }),
  ] }),
  fxOf(TH, 'water_glints', 'Sun on the water', { cat: 'ambient', element: 'light', size: 'big', loop: true, dur: 4, tags: ['water', 'sparkle'], layers: [
    L.drift({ shape: 'twinkle', colors: ['#ffffff', '#e8fbff', '#fff6c8'], n: 14, w: 320, h: 26, y: -6, cycles: 0, xcycles: 0, sway: 6, swayK: 1, twinkle: 0.9, twK: 3, s0: 3, s1: 3, seed: 3, core: '#ffffff' }),
  ] }),
  fxOf(TH, 'slide_drips', 'Drips off a slide', { cat: 'ambient', element: 'water', size: 'hit', loop: true, dur: 3, tags: ['water', 'drip'], layers: [
    L.emit({ shape: 'drop', color: '#8ae4f6', core: '#ffffff', n: 4, w: 40, h: 2, y: -40, cycles: 2, rise: 0, fall: 44, s0: 2.4, s1: 2.4, sway: 0, tilt: 0 }),
  ] }),
  fxOf(TH, 'sploosh', 'Sploosh!', { cat: 'feedback', element: 'water', size: 'hit', dur: 1.2, tags: ['word', 'splash'], layers: [
    L.text({ text: 'SPLOOSH!', y: -44, s0: 6, s1: 15, color: '#38c8ec', core: '#e8fbff', t1: 1.2, wave: 1, waveK: 2 }),
    L.icons({ y: -30, shape: 'drop', colors: WATER, n: 7, spread1: 30, cone: 160, aim: -90, rise: 14, fall: 40, s0: 2.6, s1: 2, t1: 1, seed: 5, core: '#ffffff', aimed: 90 }),
  ] }),
  fxOf(TH, 'pool_bubbles', 'Pool bubbles', { cat: 'ambient', element: 'water', size: 'hit', loop: true, dur: 4, tags: ['bubbles'], layers: [
    L.emit({ shape: 'bubble', color: '#8ae4f6', core: '#ffffff', n: 6, w: 40, h: 4, y: 0, cycles: 2, rise: 40, sway: 5, s0: 2, s1: 3.4 }),
  ] }),
  fxOf(TH, 'beach_ball_bonk', 'Beach ball bonk', { cat: 'impact', element: 'party', size: 'tap', dur: 0.7, tags: ['ball', 'toy'], layers: [
    L.glyph({ shape: 'pow', y: -24, s0: 3, s1: 10, color: '#ffd448', core: '#fffbe8', t1: 0.6 }),
    L.icons({ y: -24, shape: 'star', colors: ['#ff7a8a', '#38c8ec', '#ffd448'], n: 5, spread1: 22, s0: 2.6, s1: 2, t1: 0.7, seed: 3, core: '#ffffff' }),
  ] }),
];

export const PICKS = [
  ['slide', 1, { style: 'flume', col: 0 }],
  ['slide', 2, { style: 'tube', col: 1 }],
  ['slide', 3, { style: 'speed', col: 4 }],
  ['slide', 4, { style: 'kiddie', col: 2 }],
  ['tube', 1, { style: 'single', col: 0 }],
  ['tube', 2, { style: 'double', col: 1 }],
  ['tube', 3, { style: 'stack', col: 2 }],
  ['tube', 4, { style: 'rack', col: 3 }],
  ['floatie', 1, { style: 'donut', col: 0 }],
  ['floatie', 2, { style: 'melon', col: 0 }],
  ['floatie', 3, { style: 'pizza', col: 0 }],
  ['floatie', 4, { style: 'star', col: 2 }],
  ['floatie', 5, { style: 'heart', col: 0 }],
  ['floatie', 6, { style: 'noodles', col: 1 }],
  ['floatie', 7, { style: 'kickboards', col: 3 }],
  ['floatie', 8, { style: 'ball', col: 0 }],
  ['lounger', 1, { style: 'lounger', col: 1 }],
  ['lounger', 2, { style: 'deckchair', col: 0 }],
  ['lounger', 3, { style: 'cabana', col: 4 }],
  ['lounger', 4, { style: 'parasol', col: 2 }],
  ['pooledge', 1, { style: 'ladder' }],
  ['pooledge', 2, { style: 'steps' }],
  ['pooledge', 3, { style: 'beach' }],
  ['pooledge', 4, { style: 'marker' }],
  ['splashpad', 1, { style: 'mushroom', col: 0 }],
  ['splashpad', 2, { style: 'bucket', col: 2 }],
  ['splashpad', 3, { style: 'hoop', col: 1 }],
  ['splashpad', 4, { style: 'cannon', col: 3 }],
  ['lifeguard', 1, { col: 0 }],
  ['poolkit', 1, { style: 'lockers', col: 0 }],
  ['poolkit', 2, { style: 'shower', col: 1 }],
  ['poolkit', 3, { style: 'towels', col: 2 }],
  ['stall', 1, { kind: 'snowcone', body: 'counter', roof: 'awning', cloth: 0 }],
  ['stall', 2, { kind: 'lollies', body: 'round', roof: 'topper', cloth: 1 }],
  ['stall', 3, { kind: 'snacks', body: 'counter', roof: 'gable', cloth: 3 }],
  ['stall', 4, { kind: 'swimshop', body: 'counter', roof: 'tent', cloth: 4 }],
  ['cart', 1, { kind: 'lollies', top: 'umbrella', body: 'tub', cloth: 1 }],
  ['cart', 2, { kind: 'coconut', top: 'canopy', body: 'wagon', cloth: 2 }],
  ['lamp', 1, { style: 'torch' }],
  ['lamp', 2, { style: 'globe' }],
  ['bin', 1, { style: 'trio' }],
  ['planter', 1, { style: 'flowers', pot: 'tub' }],
  ['tree', 1, { style: 'palm' }],
  ['tree', 2, { style: 'round' }],
  ['fence', 1, { style: 'panel' }],
  ['fence', 2, { style: 'rope' }],
  ['sign', 1, { style: 'arrows' }],
  ['sign', 2, { style: 'height' }],
  ['sign', 3, { style: 'map' }],
  ['flag', 1, { style: 'banner' }],
];
export const BACKGROUND_PICKS = [['slide_hill', 1], ['wave_pool', 1], ['lazy_river', 1]];
