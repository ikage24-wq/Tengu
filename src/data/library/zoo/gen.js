// The Zoo's generators (docs/library.md, pack 13 "Fun places"): paths, maps, popcorn carts, animal friends' homes.
// Its palette (made the Colours tool's way from its key colours: fresh grass, warm sand, safari orange, with jungle
// green, bark, stone, pond blue, banana yellow, berry red and bamboo), its prop families (path pieces, exhibit signs,
// feeding stations, acacias and bamboo, rocks and ponds, huts and hides, the zoo train, the entrance gate, and the
// pack's stalls, carts, benches, lamps, bins, planters, trees, fences and signs in the zoo's own style), its background
// sets and its effects. No animals: they're rigged creatures (docs/library.md), never props. Every draft a pure function
// of its seed (never Math.random); PICKS are the ones kept.
import { paletteOf, family, rrect, rect, arc, band, tube, smoothLine, sagLine, starPts, heartPts, sym, scallopEdge, M, glowAt, post, awning, tentRoof, bulbs, wheel, icon, signBoard, snowCap, leafLitter, springTuft, leafBall, unionPts, leafPts, lumpPts, seeded, lerp, DEG } from '../theme_park/funkit.js';
import { stallFamily, cartFamily, benchFamily, lampFamily, binFamily, planterFamily, treeFamily, fenceFamily, signFamily } from '../theme_park/funmade.js';
import { cloudsLayer, hillsLayer, rowLayer, handLayer, frameLayer, SKIES, bgSet, bgFamily, seasonSwaps, treeSil, palmSil, fxOf, L } from '../theme_park/funscene.js';

const TH = 'zoo';
const K = (k) => `${TH}_${k}`;
export const PALETTE = paletteOf(TH, {
  grass: '#8fcf6a',
  sand: '#e6ccaa',
  orange: '#e8804a',
  jungle: '#3fa058',
  bark: '#a8744a',
  stone: '#a8988a',
  pond: '#4cb2e0',
  banana: '#ffd64a',
  berry: '#e65a62',
  bamboo: '#b4cc5a',
  teal: '#2fa6a0',
  snow: '#c8d6ee',
});
const S = {
  theme: TH,
  wood: K('bark'),
  bark: K('bark'),
  metal: 'iron',
  paint: K('sand'),
  paints: [K('sand'), 'cream', K('sand')],
  paint2: K('teal'),
  trim: K('orange'),
  cloth: [K('orange'), 'cream'],
  clothPairs: [[K('orange'), 'cream'], [K('jungle'), K('sand')], [K('teal'), 'cream']],
  glass: K('pond'),
  leaf: K('jungle'),
  palm: K('jungle'),
  autumn: K('orange'),
  snow: K('snow'),
  stone: K('stone'),
  gold: K('banana'),
  bulb: K('banana'),
  bulbCols: [K('banana'), K('orange')],
  glowC: '#ffe2a0',
  icons: ['paw', 'leaf', 'heart'],
  tyre: K('bark'),
  fence: K('sand'),
  pumpkin: K('orange'),
  blossom: K('berry'),
  flowers: [K('berry'), K('banana'), K('orange')],
  fruit: K('orange'),
  board: K('jungle'),
  chalk: K('banana'),
  mapBase: K('grass'),
  rope: K('sand'),
};

// ---------- paths ----------
const pathPiece = family({
  theme: TH, id: 'path', name: 'Zoo path', cat: 'Paths', tags: ['path', 'ground', 'walk'], main: K('stone'), accent: K('grass'), seasons: ['autumn', 'winter'], layer: 'back',
  spec: { style: ['paws', 'boardwalk', 'bridge', 'edging'], w: [56, 72] },
  draw(k) {
    const { q, r, add, winter, rv, season } = k;
    const W = Math.round(q.w);
    const hw = W / 2;
    let nm = 'Zoo path';
    let tops = [];
    if (q.style === 'paws') {
      for (let i = 0; i < 4; i++) {
        const x = -hw + 8 + i * ((W - 16) / 3);
        const s = add({ name: 'Stepping stone', type: 'path', pts: lumpPts(r, x, -2.6, 7.4, 3, 0.08, 12, 0), ...M.stone(K('stone'), r, 0.85 + (i % 2) * 0.15), cast: 0.25 });
        void s;
        icon(add, 'paw', x, -3.2, 5.2, { ramp: K('stone'), tone: 1.8 });
      }
      for (let i = 0; i < 5; i++) add({ name: 'Grass blade', type: 'path', pts: leafPts(-hw + 2 + i * (W / 4.5), 0, 5 + (i % 2) * 2, 1.2, -90 + (i % 3 - 1) * 20, 0.3), ramp: K('grass'), tone: 1, shade: 0.4, rim: 0.3 });
      nm = 'Paw print stepping stones';
      tops = [{ pts: [[-hw + 2, -4.6], [hw - 2, -4.6]], thick: 1.2 }];
    } else if (q.style === 'boardwalk') {
      for (let i = 0; i < Math.round(W / 8); i++) add({ name: 'Board', type: 'path', soft: false, pts: rrect(-hw + i * 8, -5, -hw + i * 8 + 7.4, -1.2, 0.8), ...M.wood(K('bark'), r, 0.8 + (i % 3) * 0.12), cast: 0.25 });
      add({ name: 'Joist', type: 'path', soft: false, pts: rrect(-hw, -1.6, hw, 0, 0.4), ...M.wood(K('bark'), r, 1.5) });
      for (const x of [-hw + 2, 0, hw - 2]) post(add, r, { x, y0: -4, y1: -22, w: 3, ramp: K('bark'), wood: true, cap: 'flat' });
      for (const [a, b] of [[-hw + 3.5, -1.5], [1.5, hw - 3.5]]) add({ name: 'Rope rail', type: 'path', pts: tube(sagLine([a, -19], [b, -19], 3.4, 10), 0.9), ramp: K('sand'), tone: 0.9, shade: 0.4, texture: 'weave', seed: 2, cast: 0.3 });
      nm = 'Boardwalk with rope rail';
      tops = [{ pts: [[-hw, -5], [hw, -5]], thick: 1.6 }];
    } else if (q.style === 'bridge') {
      const deck = smoothLine([[-hw, -2], [-hw * 0.5, -10], [0, -13], [hw * 0.5, -10], [hw, -2]], 5);
      add({ name: 'Bridge deck', type: 'path', pts: tube(deck, 2.6), ...M.wood(K('bark'), r, 0.85), cast: 0.3 });
      for (let i = 1; i < deck.length - 1; i += 3) add({ name: 'Plank seam', type: 'line', pts: [[deck[i][0], deck[i][1] - 2.4], [deck[i][0], deck[i][1] + 2.4]], ramp: K('bark'), tone: 2.2, w: 0.6 });
      const rail = deck.map(([x, y]) => [x, y - 13]);
      add({ name: 'Bridge rail', type: 'path', pts: tube(rail, 1.2), ...M.wood(K('bark'), r, 0.95), cast: 0.3 });
      for (let i = 0; i < deck.length; i += 4) add({ name: 'Baluster', type: 'path', soft: false, pts: rrect(deck[i][0] - 1.1, rail[i][1], deck[i][0] + 1.1, deck[i][1] - 1, 0.4), ...M.wood(K('bark'), r, 1.2) });
      add({ name: 'Water under', type: 'path', soft: false, pts: rrect(-hw * 0.6, -2.4, hw * 0.6, 0, 1), ramp: winter ? K('snow') : K('pond'), tone: winter ? 0.2 : 0.8, shade: 0.3, gloss: 0.5, outline: false });
      nm = 'Little arched bridge';
      tops = [{ pts: rail.map(([x, y]) => [x, y - 0.6]), thick: 1.6 }];
    } else {
      for (let i = 0; i < 5; i++) {
        const x = -hw + 6 + i * ((W - 12) / 4);
        add({ name: 'Edging stone', type: 'path', pts: lumpPts(r, x, -4, 6, 4.6, 0.1, 12, 0), ...M.stone(K('stone'), r, 0.8 + (i % 2) * 0.2), cast: 0.3 });
      }
      for (let i = 0; i < 3; i++) springTuft(add, r, { x: -hw + 12 + i * ((W - 24) / 2), leaf: K('grass'), petal: K('banana'), h: 6, flowers: i === 1 ? 1 : 0 });
      nm = 'Stone path edging';
      tops = [{ pts: [[-hw + 1, -8], [hw - 1, -8]], thick: 1.4 }];
    }
    if (winter) for (const t of tops) snowCap(add, rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 0 });
    if (season === 'autumn') leafLitter(add, rv, { x0: -hw, x1: hw, n: 4, ramps: [K('orange'), K('banana'), K('berry')] });
    return { name: nm, tags: [q.style], contact: { w: W, a: 0.18 } };
  },
});

// ---------- exhibit signs ----------
const exhibit = family({
  theme: TH, id: 'exhibit', name: 'Exhibit sign', cat: 'Signs', tags: ['sign', 'exhibit', 'info'], main: K('bark'), accent: K('teal'), seasons: ['autumn', 'winter'],
  spec: { style: ['board', 'hanging', 'rock', 'totem'], icon: ['paw', 'leaf', 'banana'] },
  draw(k) {
    const { q, r, add, winter, rv, season } = k;
    let nm = 'Exhibit sign';
    let tops = [];
    const ic = q.icon === 'banana' ? 'leaf' : q.icon;
    if (q.style === 'board') {
      for (const x of [-16, 16]) post(add, r, { x, y0: 0, y1: -30, w: 3.6, ramp: K('bark'), wood: true, cap: 'none' });
      const fr = add({ name: 'Board frame', type: 'path', soft: false, pts: rrect(-21, -46, 21, -18, 3), ...M.wood(K('bark'), r, 1), cast: 0.4 });
      void fr;
      add({ name: 'Board', type: 'path', soft: false, pts: rrect(-18.5, -43.5, 18.5, -20.5, 2), ramp: K('sand'), tone: 0.5, shade: 0.4, rim: 0.4 });
      add({ name: 'Picture panel', type: 'path', soft: false, pts: rrect(-15.5, -40.5, -2.5, -24, 1.4), ramp: K('grass'), tone: 0.7, shade: 0.3, outline: false });
      icon(add, ic, -9, -32, 9, { ramp: K('orange'), ramp2: 'cream' });
      for (let i = 0; i < 3; i++) add({ name: 'Text line', type: 'line', pts: [[1, -38 + i * 5], [15 - (i % 2) * 4, -38 + i * 5]], ramp: K('bark'), tone: 1.6, w: 1.1, alpha: 0.8 });
      for (const [lx, a] of [[-21, -150], [21, -30], [-19, 160]]) add({ name: 'Leaf trim', type: 'path', pts: leafPts(lx, lx < 0 ? -46 : -46, 8, 2.4, a, 0.3), ramp: season === 'autumn' ? K('orange') : K('jungle'), tone: 0.9, shade: 0.4, rim: 0.4, cast: 0.3 });
      nm = 'Exhibit board';
      tops = [{ pts: [[-21, -46], [21, -46]], thick: 2 }];
    } else if (q.style === 'hanging') {
      for (const x of [-18, 18]) post(add, r, { x, y0: 0, y1: -54, w: 3.6, ramp: K('bark'), wood: true, cap: 'ball', capRamp: K('bark') });
      add({ name: 'Cross beam', type: 'path', soft: false, pts: rrect(-22, -54, 22, -50, 1.4), ...M.wood(K('bark'), r, 0.9), cast: 0.35 });
      const ids = [];
      for (const x of [-9, 9]) ids.push(add({ name: 'Chain', type: 'line', pts: [[x, -50], [x, -42]], ramp: 'iron', tone: 1.4, w: 0.8 }).id);
      ids.push(add({ name: 'Hanging sign', type: 'path', soft: false, pts: rrect(-14, -43, 14, -27, 2.6), ...M.paint(K('teal'), 0.85), texture: 'grain', seed: 3, cast: 0.4 }).id);
      const n0 = k.data.shapes.length;
      icon(add, ic, -6, -35, 9, { ramp: K('banana'), ramp2: 'cream' });
      icon(add, 'arrow', 7, -35, 8, { ramp: 'cream', tone: 0.3 });
      for (let n = n0; n < k.data.shapes.length; n++) ids.push(k.data.shapes[n].id);
      for (let i = 0; i < 3; i++) add({ name: 'Vine', type: 'path', pts: leafPts(-20 + i * 2.6, -50 + i * 6, 6, 2, 100 + i * 20, 0.4), ramp: season === 'autumn' ? K('orange') : K('jungle'), tone: 1, shade: 0.4, rim: 0.3 });
      nm = 'Hanging exhibit sign';
      tops = [{ pts: [[-22, -54], [22, -54]], thick: 1.8 }];
      if (winter) for (const t of tops) snowCap(add, rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 1 });
      return { name: nm, tags: [q.style], moves: { kind: 'pendulum', parts: ids, pivot: [0, -50], period: 1.6, amount: 0.4 }, contact: { w: 44, a: 0.25 } };
    } else if (q.style === 'rock') {
      const rk = add({ name: 'Sign rock', type: 'path', pts: lumpPts(r, 0, -14, 22, 15, 0.07, 14, 0), ...M.stone(K('stone'), r, 0.9), cast: 0.3 });
      add({ name: 'Carved face', type: 'path', soft: false, pts: rrect(-13, -24, 13, -9, 3), ramp: K('stone'), tone: 0.5, shade: 0.3, outline: false, clip: rk.id });
      icon(add, ic, -6, -16.5, 9, { ramp: K('teal'), ramp2: 'cream' });
      for (let i = 0; i < 2; i++) add({ name: 'Carved line', type: 'line', pts: [[1, -20 + i * 5], [10, -20 + i * 5]], ramp: K('stone'), tone: 2, w: 1, alpha: 0.8 });
      add({ name: 'Moss', type: 'path', pts: [[-20, -19], [-14, -27], [-6, -29], [-10, -25], [-17, -18]], ramp: K('grass'), tone: 1, shade: 0.4, texture: 'leaves', seed: 2 });
      for (let i = 0; i < 4; i++) add({ name: 'Grass blade', type: 'path', pts: leafPts(14 + i * 2, 0, 6 + (i % 2) * 2, 1.3, -90 + (i - 1.5) * 18, 0.3), ramp: K('grass'), tone: 1.1, shade: 0.4, rim: 0.3 });
      nm = 'Carved sign rock';
      tops = [{ pts: lumpPts(seeded(3), 0, -14, 22, 15, 0, 14, 0).filter(([, y]) => y < -18), thick: 2.4 }];
    } else {
      const tot = add({ name: 'Totem post', type: 'path', soft: false, pts: rrect(-7, -62, 7, 0, 2.4), ...M.wood(K('bark'), r, 0.95), cast: 0.25 });
      void tot;
      const segs = [K('orange'), K('teal'), K('banana'), K('berry')];
      for (let i = 0; i < 4; i++) {
        add({ name: 'Painted band', type: 'path', soft: false, pts: rrect(-7.6, -58 + i * 14, 7.6, -48 + i * 14, 1.6), ...M.paint(segs[i], 0.85), cast: 0.3 });
        icon(add, ['paw', 'leaf', 'star', 'heart'][i], 0, -53 + i * 14, 7, { ramp: 'cream', tone: 0.25 });
      }
      add({ name: 'Top leaf', type: 'path', pts: leafPts(-1, -62, 14, 4, -110, 0.4), ramp: season === 'autumn' ? K('orange') : K('jungle'), tone: 0.9, shade: 0.4, rim: 0.4, cast: 0.3 });
      add({ name: 'Top leaf', type: 'path', pts: leafPts(1, -62, 13, 4, -60, -0.4), ramp: season === 'autumn' ? K('orange') : K('jungle'), tone: 1.1, shade: 0.4, rim: 0.4, cast: 0.3 });
      nm = 'Painted totem sign';
      tops = [{ pts: [[-7, -62], [7, -62]], thick: 1.6 }];
    }
    if (winter) for (const t of tops) snowCap(add, rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 1 });
    if (season === 'autumn') leafLitter(add, rv, { x0: -16, x1: 16, n: 3, ramps: [K('orange'), K('banana')] });
    return { name: nm, tags: [q.style], contact: { w: 40, a: 0.25 } };
  },
});

// ---------- feeding stations ----------
function veg(add, kind, x, y, s = 1) {
  if (kind === 'carrot') {
    add({ name: 'Carrot', type: 'path', pts: [[x - 2 * s, y - 1], [x + 2 * s, y - 1], [x + 0.4 * s, y + 7 * s], [x - 0.4 * s, y + 7 * s]], ramp: K('orange'), tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.2 });
    add({ name: 'Carrot top', type: 'path', pts: leafPts(x, y - 1, 5 * s, 1.4 * s, -100, 0.4), ramp: K('grass'), tone: 1, shade: 0.4 });
  } else if (kind === 'apple') {
    add({ name: 'Apple', type: 'path', pts: unionPts([{ x: x - 1.5 * s, y, r: 2.6 * s }, { x: x + 1.5 * s, y, r: 2.6 * s }], 18), ramp: K('berry'), tone: 0.8, shade: 0.45, rim: 0.4, gloss: 0.6, cast: 0.3 });
    add({ name: 'Apple leaf', type: 'path', pts: leafPts(x + 0.4, y - 2.4 * s, 3 * s, 1 * s, -40, 0.3), ramp: K('grass'), tone: 0.9, shade: 0.3 });
  } else if (kind === 'banana') {
    add({ name: 'Bananas', type: 'path', pts: tube(arc(x, y - 4 * s, 5 * s, 4 * s, 20, 160, 8), 1.4 * s, 1), ramp: K('banana'), tone: 0.75, shade: 0.45, rim: 0.4, gloss: 0.3, cast: 0.3 });
    add({ name: 'Bananas', type: 'path', pts: tube(arc(x + 1.4 * s, y - 3 * s, 5 * s, 4 * s, 30, 170, 8), 1.4 * s, 1), ramp: K('banana'), tone: 0.95, shade: 0.45, rim: 0.4, cast: 0.3 });
  } else {
    add({ name: 'Lettuce', type: 'path', pts: unionPts([{ x: x - 2 * s, y, r: 2.6 * s }, { x: x + 2 * s, y, r: 2.6 * s }, { x, y: y - 1.6 * s, r: 3 * s }], 20), ramp: K('grass'), tone: 0.7, shade: 0.4, rim: 0.4, texture: 'leaves', seed: 3 });
  }
}
const feeding = family({
  theme: TH, id: 'feeding', name: 'Feeding station', cat: 'Feeding', tags: ['feeding', 'food', 'keeper'], main: K('bark'), accent: K('grass'), seasons: ['winter'],
  spec: { style: ['hayrack', 'trough', 'basket', 'bowls', 'browse'] },
  draw(k) {
    const { q, r, add, winter, rv } = k;
    let nm = 'Feeding station';
    let moves;
    let tops = [];
    if (q.style === 'hayrack') {
      for (const x of [-16, 16]) post(add, r, { x, y0: 0, y1: -40, w: 3.4, ramp: K('bark'), wood: true, cap: 'flat' });
      const hay = add({ name: 'Hay', type: 'path', pts: unionPts([{ x: -9, y: -28, r: 8 }, { x: 0, y: -31, r: 9 }, { x: 9, y: -28, r: 8 }], 28, -20), ramp: K('banana'), tone: 1.25, shade: 0.5, rim: 0.4, texture: 'grain', seed: 3, cast: 0.3 });
      void hay;
      for (let i = 0; i < 6; i++) add({ name: 'Rack slat', type: 'path', soft: false, pts: rrect(-15 + i * 6, -38, -13.4 + i * 6, -18, 0.5), ...M.wood(K('bark'), r, 1.2), cast: 0.35 });
      add({ name: 'Rack rail', type: 'path', soft: false, pts: rrect(-17, -20, 17, -16.6, 0.8), ...M.wood(K('bark'), r, 1) });
      for (const [x, a] of [[-12, 120], [4, 70], [12, 100]]) add({ name: 'Hay wisp', type: 'line', pts: [[x, -17], [x + Math.cos(a * DEG) * 6, -17 + Math.sin(a * DEG) * 6]], ramp: K('banana'), tone: 1.3, w: 0.8 });
      add({ name: 'Fallen hay', type: 'path', pts: [[-14, 0], [-10, -2.6], [-2, -3], [4, -1.6], [8, 0]], ramp: K('banana'), tone: 1.3, shade: 0.4, texture: 'grain', seed: 4 });
      nm = 'Hay rack';
      tops = [{ pts: [[-12, -36], [0, -40], [12, -36]], thick: 2.2 }];
    } else if (q.style === 'trough') {
      for (const x of [-18, 18]) add({ name: 'Trough leg', type: 'path', soft: false, pts: rrect(x - 2, -10, x + 2, 0, 0.6), ...M.wood(K('bark'), r, 1.3) });
      add({ name: 'Trough', type: 'path', soft: false, pts: [[-22, -20], [22, -20], [19, -8], [-19, -8]], ...M.wood(K('bark'), r, 0.95), cast: 0.3 });
      add({ name: 'Trough band', type: 'path', soft: false, pts: rrect(-21, -15, 21, -13, 0.6), ...M.metal('iron', 1.2) });
      veg(add, 'carrot', -14, -25, 1);
      veg(add, 'apple', -5, -22.6, 1);
      veg(add, 'lettuce', 4, -22.4, 1.1);
      veg(add, 'apple', 12, -22.6, 0.9);
      veg(add, 'carrot', 17, -25.5, 0.9);
      add({ name: 'Trough rim', type: 'path', soft: false, pts: rrect(-23, -21.6, 23, -19, 0.8), ...M.wood(K('bark'), r, 0.75) });
      nm = 'Veggie trough';
      tops = [{ pts: [[-23, -21.6], [23, -21.6]], thick: 1.6 }];
    } else if (q.style === 'basket') {
      for (const x of [-16, 16]) post(add, r, { x, y0: 0, y1: -62, w: 3.4, ramp: K('bark'), wood: true, cap: 'ball', capRamp: K('bark') });
      add({ name: 'Beam', type: 'path', soft: false, pts: rrect(-20, -62, 20, -58, 1.4), ...M.wood(K('bark'), r, 0.9), cast: 0.35 });
      const ids = [];
      ids.push(add({ name: 'Rope', type: 'line', pts: [[0, -58], [0, -42]], ramp: K('sand'), tone: 1.2, w: 1 }).id);
      const n0 = k.data.shapes.length;
      veg(add, 'banana', -3, -40, 1.1);
      veg(add, 'banana', 4, -41, 1);
      veg(add, 'apple', 0, -36, 1);
      ids.push(add({ name: 'Basket', type: 'path', pts: [[-9, -39], [9, -39], ...arc(0, -39, 9, 9, 0, 180, 8).slice(1, -1)], ...M.wood(K('sand'), r, 1), texture: 'weave', cast: 0.35 }).id);
      for (let n = n0; n < k.data.shapes.length; n++) ids.push(k.data.shapes[n].id);
      moves = { kind: 'pendulum', parts: ids, pivot: [0, -58], period: 1.8, amount: 0.6 };
      nm = 'Hanging fruit basket';
      tops = [{ pts: [[-20, -62], [20, -62]], thick: 1.8 }];
    } else if (q.style === 'bowls') {
      add({ name: 'Feed mat', type: 'path', soft: false, pts: rrect(-24, -2, 24, 0, 1), ...M.stone(K('stone'), r, 1.2) });
      for (const [x, c] of [[-14, K('teal')], [2, K('orange')]]) {
        add({ name: 'Bowl', type: 'path', pts: [[x - 8, -6], [x + 8, -6], [x + 6, -1], [x - 6, -1]], sharp: [0, 1], ...M.plastic(c, 0.85), cast: 0.3 });
        add({ name: 'Bowl food', type: 'ellipse', e: { cx: x, cy: -6.4, rx: 6.4, ry: 1.6 }, ramp: x < 0 ? K('grass') : K('sand'), tone: 0.8, shade: 0.3, outline: false });
      }
      veg(add, 'carrot', -16, -12, 0.8);
      veg(add, 'apple', 2, -9.6, 0.8);
      add({ name: 'Bucket', type: 'path', soft: false, pts: [[12, -16], [23, -16], [22, -1], [13, -1]], ...M.metal('iron', 0.9), cast: 0.3 });
      add({ name: 'Bucket band', type: 'path', soft: false, pts: rrect(12.6, -10, 22.4, -8.4, 0.6), ...M.metal('iron', 1.3), outline: false });
      add({ name: 'Bucket handle', type: 'path', pts: tube(arc(17.5, -16, 5.5, 4.4, 190, 350, 6), 0.5), ...M.metal('iron', 1.1) });
      veg(add, 'carrot', 16, -21, 0.8);
      veg(add, 'carrot', 19, -20, 0.8);
      nm = 'Feeding bowls';
      tops = [{ pts: [[12, -16], [23, -16]], thick: 1.4 }];
    } else {
      add({ name: 'Browse pole', type: 'path', soft: false, pts: rrect(-2.4, -92, 2.4, 0, 1), ...M.wood(K('bark'), r, 1), cast: 0.2 });
      add({ name: 'Pole foot', type: 'path', pts: [[-8, 0], [-6, -4], [6, -4], [8, 0]], ...M.stone(K('stone'), r, 1) });
      add({ name: 'Basket cage', type: 'path', pts: [[-11, -92], [11, -92], [9, -76], [-9, -76]], sharp: [0, 1], ...M.wood(K('sand'), r, 0.95), texture: 'weave', cast: 0.3 });
      for (let i = 0; i < 6; i++) add({ name: 'Leafy branch', type: 'path', pts: leafPts(-8 + i * 3.2, -91, 9, 2.6, -90 + (i - 2.5) * 22, 0.4), ramp: K('jungle'), tone: 0.9 + (i % 2) * 0.25, shade: 0.4, rim: 0.4, cast: 0.25 });
      icon(add, 'leaf', 0, -50, 8, { ramp: K('grass') });
      nm = 'Tall browse feeder';
      tops = [{ pts: [[-11, -92], [11, -92]], thick: 2 }];
    }
    if (winter) for (const t of tops) snowCap(add, rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 1 });
    return { name: nm, tags: [q.style], moves, contact: { w: 50, a: 0.25 } };
  },
});

// ---------- acacia and bamboo ----------
const wildTree = family({
  theme: TH, id: 'wildtree', name: 'Zoo tree', cat: 'Plants', tags: ['tree', 'plant'], main: K('jungle'), accent: K('bark'), seasons: ['spring', 'summer', 'autumn', 'winter'],
  spec: { style: ['acacia', 'bamboo'], h: [70, 92] },
  draw(k) {
    const { q, r, rv, add, season } = k;
    const H = Math.round(q.h);
    const leaf = season === 'autumn' ? K('orange') : K('jungle');
    if (q.style === 'acacia') {
      add({ name: 'Trunk', type: 'path', pts: tube(smoothLine([[0, 0], [2, -H * 0.3], [-1, -H * 0.55]], 4), 3.2, 2.2, { round0: false }), ...M.wood(K('bark'), r, 1.1), cast: 0.2 });
      for (const [sx, len] of [[-1, 26], [1, 30], [1, 14]]) add({ name: 'Branch', type: 'path', pts: tube(smoothLine([[-1, -H * 0.55], [sx * len * 0.5, -H * 0.66], [sx * len, -H * 0.76]], 3), 1.6, 0.8), ...M.wood(K('bark'), r, 1.2) });
      if (season !== 'winter') {
        const cs = [];
        for (let i = 0; i < 6; i++) cs.push({ x: -30 + i * 12, y: -H * 0.82 - Math.sin((i / 5) * Math.PI) * 5, r: r.range(7, 10) });
        const crown = add({ name: 'Flat crown', type: 'path', pts: unionPts(cs, 40, -H * 0.74), ramp: leaf, tone: 1.1, shade: 0.55, rim: 0.5, texture: 'leaves', seed: r.int(1, 99), cast: 0.3 });
        add({ name: 'Crown light', type: 'path', pts: unionPts(cs.slice(0, 4).map((c) => ({ ...c, y: c.y - 2, r: c.r * 0.7 })), 30), ramp: leaf, tone: 0.7, shade: 0.2, outline: false, texture: 'leaves', seed: r.int(1, 99), clip: crown.id });
        add({ name: 'Crown shade', type: 'path', soft: false, pts: rect(-40, -H * 0.79, 40, -H * 0.7), ramp: leaf, tone: 2.4, flat: true, alpha: 0.4, outline: false, clip: crown.id, blur: 1.2 });
        if (season === 'spring') for (let i = 0; i < 4; i++) icon(add, 'flower', -24 + i * 16, -H * 0.86, 4.4, { ramp: K('banana') });
      } else {
        snowCap(add, rv, [[-26, -H * 0.76], [-1, -H * 0.58], [30, -H * 0.78]], { thick: 1.6, ramp: K('snow'), drips: 0 });
      }
      for (const sx of [-1, 1]) add({ name: 'Root', type: 'path', pts: [[sx * 7, 0], [sx * 3, -4.4], [sx * 1.4, -1]], ...M.wood(K('bark'), r, 1.25) });
      add({ name: 'Grass tuft', type: 'path', pts: [[-10, 0], [-8, -6], [-5, -2], [-2, -8], [1, -2], [4, -7], [7, 0]], sharp: [0, 1, 3, 5, 6], ramp: season === 'winter' ? K('snow') : K('sand'), tone: 0.9, shade: 0.4, rim: 0.3 });
      add({ name: 'Grass tuft', type: 'path', pts: [[10, 0], [12, -5], [14, -1.6], [16, -6], [18, 0]], sharp: [0, 1, 3, 4], ramp: season === 'winter' ? K('snow') : K('grass'), tone: 1, shade: 0.4, rim: 0.3 });
      if (season === 'autumn') leafLitter(add, rv, { x0: -14, x1: 14, n: 3, ramps: [K('orange'), K('banana')] });
      return { name: 'Acacia tree', tags: ['acacia'], moves: { kind: 'sway', amount: 0.1 }, contact: { w: 40, a: 0.28 } };
    }
    // bamboo: a clump of jointed canes with leaf sprays
    const n = 5;
    const ids = [];
    for (let i = 0; i < n; i++) {
      const x = -9 + i * 4.4 + r.range(-1, 1);
      const h = H * r.range(0.7, 1);
      const lean = (i - 2) * 2.4;
      const cane = add({ name: 'Bamboo cane', type: 'path', pts: tube([[x, 0], [x + lean, -h]], 2.3, 1.8), ramp: season === 'winter' ? K('sand') : i % 2 ? K('bamboo') : K('grass'), tone: 1.05 + (i % 2) * 0.15, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.25 });
      ids.push(cane.id);
      for (let y = -12; y > -h + 4; y -= 13) add({ name: 'Joint', type: 'line', pts: [[x + lean * (-y / h) - 2.4, y], [x + lean * (-y / h) + 2.4, y]], ramp: K('bamboo'), tone: 2.2, w: 1.1, clip: cane.id });
      for (let j = 0; j < 3; j++) {
        const ly = -h * (0.45 + j * 0.22);
        ids.push(add({ name: 'Leaf spray', type: 'path', pts: leafPts(x + lean * (-ly / h), ly, 13, 3, ((i + j) % 2 ? -25 : -155) + j * 12, 0.4), ramp: season === 'autumn' ? K('orange') : K('jungle'), tone: 0.85 + j * 0.15, shade: 0.45, rim: 0.4, cast: 0.25 }).id);
      }
    }
    if (season === 'winter') snowCap(add, rv, [[-12, -H * 0.72], [0, -H * 0.95], [12, -H * 0.72]], { thick: 1.6, ramp: K('snow'), drips: 0 });
    if (season === 'spring') springTuft(add, rv, { x: 10, leaf: K('grass'), petal: K('berry') });
    return { name: 'Bamboo clump', tags: ['bamboo'], moves: { kind: 'bend', amount: 0.35, parts: ids }, contact: { w: 30, a: 0.25 } };
  },
});

// ---------- rocks, ponds, logs ----------
const rocky = family({
  theme: TH, id: 'rocks', name: 'Rocks and pond', cat: 'Rocks', tags: ['rock', 'nature'], main: K('stone'), accent: K('grass'), seasons: ['autumn', 'winter'],
  spec: { style: ['boulders', 'pond', 'log', 'stump'], w: [40, 56] },
  draw(k) {
    const { q, r, add, winter, rv, season } = k;
    const W = Math.round(q.w);
    let nm = 'Rocks';
    let tops = [];
    if (q.style === 'boulders') {
      const big = add({ name: 'Boulder', type: 'path', pts: lumpPts(r, -4, -14, W * 0.34, 14, 0.09, 14, 0), ...M.stone(K('stone'), r, 0.9), cast: 0.3 });
      add({ name: 'Rock light', type: 'ellipse', e: { cx: -9, cy: -20, rx: W * 0.18, ry: 5 }, ramp: K('stone'), tone: 0.5, shade: 0.2, outline: false, clip: big.id });
      add({ name: 'Crack', type: 'line', pts: [[2, -24], [4, -17], [1, -11]], ramp: K('stone'), tone: 2.2, w: 0.8, clip: big.id });
      add({ name: 'Small rock', type: 'path', pts: lumpPts(r, W * 0.32, -6, 9, 6, 0.1, 12, 0), ...M.stone(K('stone'), r, 1.05), cast: 0.3 });
      add({ name: 'Moss', type: 'path', pts: [[-W * 0.3, -18], [-W * 0.2, -26], [-6, -28], [-12, -23], [-W * 0.26, -15]], ramp: K('grass'), tone: 1, shade: 0.4, texture: 'leaves', seed: 3 });
      springTuft(add, r, { x: -W * 0.42, leaf: K('grass'), petal: K('banana'), flowers: 0 });
      nm = 'Mossy boulders';
      tops = [{ pts: lumpPts(seeded(q.w), -4, -14, W * 0.34, 14, 0, 14, 0).filter(([, y]) => y < -16), thick: 2.6 }];
    } else if (q.style === 'pond') {
      const p = add({ name: 'Pond', type: 'ellipse', e: { cx: 0, cy: -3, rx: W / 2, ry: 4.4 }, ramp: winter ? K('snow') : K('pond'), tone: winter ? 0.25 : 0.8, shade: 0.35, rim: 0.5, gloss: 0.5 });
      if (!winter) for (const x of [-W * 0.2, W * 0.15]) add({ name: 'Ripple', type: 'line', pts: [[x - 5, -3.4], [x, -4.2], [x + 5, -3.4]], ramp: 'cream', tone: 0.1, w: 0.8, alpha: 0.8, clip: p.id });
      for (const [x, s] of [[-W / 2, 8], [W / 2 - 2, 7], [-W * 0.1, 5]]) add({ name: 'Edge stone', type: 'path', pts: lumpPts(r, x, -3, s, s * 0.6, 0.1, 12, 0), ...M.stone(K('stone'), r, 0.9), cast: 0.3 });
      if (!winter) {
        add({ name: 'Lily pad', type: 'path', pts: [...arc(W * 0.22, -3.6, 5, 1.8, 20, 340, 10), [W * 0.22, -3.6]], ramp: K('grass'), tone: 0.9, shade: 0.3, outline: false });
        icon(add, 'flower', W * 0.22, -5, 4.2, { ramp: K('berry') });
      }
      for (let i = 0; i < 3; i++) add({ name: 'Reed', type: 'path', pts: leafPts(W / 2 - 6 + i * 2, -3, 14 + i * 3, 1.3, -90 + (i - 1) * 10, 0.2), ramp: season === 'autumn' ? K('orange') : K('grass'), tone: 1, shade: 0.4, rim: 0.3 });
      nm = 'Little pond';
    } else if (q.style === 'log') {
      const lg = add({ name: 'Hollow log', type: 'path', soft: false, pts: rrect(-W / 2, -16, W / 2, 0, 7), ...M.wood(K('bark'), r, 1), cast: 0.3 });
      add({ name: 'Log end', type: 'ellipse', e: { cx: W / 2 - 3, cy: -8, rx: 5, ry: 8 }, ...M.wood(K('sand'), r, 0.7), texture: undefined });
      add({ name: 'Hollow', type: 'ellipse', e: { cx: W / 2 - 2.4, cy: -8, rx: 3, ry: 5.2 }, ramp: K('bark'), tone: 2.4, flat: true, outline: false });
      add({ name: 'Moss', type: 'path', pts: [[-W / 2 + 4, -15], [-W / 2 + 10, -19], [-4, -18], [-W / 2 + 12, -14]], ramp: K('grass'), tone: 0.9, shade: 0.4, texture: 'leaves', seed: 5 });
      add({ name: 'Bark ridge', type: 'line', pts: [[-W / 2 + 6, -6], [W / 2 - 10, -7]], ramp: K('bark'), tone: 2, w: 0.8, clip: lg.id });
      add({ name: 'Sprout', type: 'path', pts: leafPts(-2, -16, 7, 2, -70, 0.3), ramp: K('grass'), tone: 0.9, shade: 0.3 });
      for (const [x, s2] of [[6, 1], [10, 0.75]]) {
        add({ name: 'Toadstool stem', type: 'path', soft: false, pts: rrect(x - 0.9 * s2, -20 * 1 - 3 * s2, x + 0.9 * s2, -15.6, 0.4), ramp: 'cream', tone: 0.4, shade: 0.4 });
        add({ name: 'Toadstool cap', type: 'path', pts: [[x - 3.4 * s2, -19 - 3 * s2], ...arc(x, -19 - 3 * s2, 3.4 * s2, 3 * s2, 180, 360, 6).slice(1, -1), [x + 3.4 * s2, -19 - 3 * s2]], ramp: K('berry'), tone: 0.85, shade: 0.4, rim: 0.4, gloss: 0.3, cast: 0.3 });
      }
      for (let i = 0; i < 4; i++) add({ name: 'Fern', type: 'path', pts: leafPts(-W / 2 - 1 + i * 1.6, 0, 8 + (i % 2) * 2, 1.8, -120 + i * 14, 0.3), ramp: K('jungle'), tone: 1, shade: 0.4, rim: 0.3 });
      nm = 'Hollow log';
      tops = [{ pts: [[-W / 2 + 3, -16], [W / 2 - 3, -16]], thick: 2.4 }];
    } else {
      add({ name: 'Stump', type: 'path', pts: [[-12, 0], [-14, -3], [-10, -5], [-10, -18], [10, -18], [10, -5], [14, -3], [12, 0]], sharp: [3, 4], ...M.wood(K('bark'), r, 1), cast: 0.3 });
      add({ name: 'Stump top', type: 'ellipse', e: { cx: 0, cy: -18, rx: 10, ry: 3 }, ...M.wood(K('sand'), r, 0.6), texture: undefined });
      add({ name: 'Ring', type: 'ellipse', e: { cx: 0, cy: -18, rx: 5.6, ry: 1.6 }, ramp: K('bark'), tone: 1.4, flat: true, outline: false, alpha: 0.6 });
      add({ name: 'Ring', type: 'ellipse', e: { cx: 0, cy: -18, rx: 2.4, ry: 0.7 }, ramp: K('bark'), tone: 1.6, flat: true, outline: false, alpha: 0.6 });
      for (const sx of [-1, 1]) springTuft(add, r, { x: sx * 15, leaf: K('grass'), petal: K('banana'), flowers: sx > 0 ? 1 : 0 });
      nm = 'Tree stump seat';
      tops = [{ pts: [[-10, -18], [10, -18]], thick: 2.2 }];
    }
    if (winter) for (const t of tops) snowCap(add, rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 1 });
    if (season === 'autumn') leafLitter(add, rv, { x0: -W / 2, x1: W / 2, n: 3, ramps: [K('orange'), K('banana'), K('berry')] });
    return { name: nm, tags: [q.style], contact: { w: W, a: 0.25 } };
  },
});

// ---------- huts, sheds and hides ----------
const hut = family({
  theme: TH, id: 'hut', name: 'Zoo hut', cat: 'Buildings', tags: ['building', 'hut', 'keeper'], main: K('bark'), accent: K('sand'), seasons: ['winter'], night: true,
  spec: { style: ['thatch', 'shed', 'hide'], w: [62, 76] },
  draw(k) {
    const { q, r, add, night, winter, rv } = k;
    const W = Math.round(q.w);
    const hw = W / 2;
    const glow = [];
    let tops = [];
    let nm = 'Zoo hut';
    const win = (x, y, w, h) => {
      add({ name: 'Window', type: 'path', soft: false, pts: rrect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, 1.4), ramp: night ? K('banana') : K('pond'), tone: night ? 0.2 : 0.9, shade: 0.3, gloss: 0.4, cast: 0.3 });
      add({ name: 'Window bars', type: 'line', pts: [[x, y - h / 2], [x, y + h / 2]], ramp: K('bark'), tone: 1.4, w: 1 });
      if (night) glow.push(glowAt(x, y, 40, '#ffe2a0', 0.4));
    };
    if (q.style === 'thatch') {
      add({ name: 'Wall', type: 'path', soft: false, pts: rrect(-hw + 6, -38, hw - 6, 0, 2), ...M.stone(K('sand'), r, 0.85), texture: 'blocks', cast: 0.3 });
      add({ name: 'Door', type: 'path', pts: [[-7, 0], [-7, -20], ...arc(0, -20, 7, 7, 180, 360, 8).slice(1, -1), [7, -20], [7, 0]], sharp: [0, 9], ...M.wood(K('bark'), r, 1.1) });
      win(-hw + 16, -22, 10, 9);
      win(hw - 16, -22, 10, 9);
      const roof = add({ name: 'Thatch roof', type: 'path', pts: [[-hw - 6, -34], [-hw + 4, -50], [-10, -64], [0, -68], [10, -64], [hw - 4, -50], [hw + 6, -34], [0, -38]], ramp: K('banana'), tone: 1.3, shade: 0.55, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.45 });
      add({ name: 'Thatch fringe', type: 'path', soft: false, pts: [...scallopEdge(-hw - 6, hw + 6, -35, 12, 3.4), [hw + 6, -40], [-hw - 6, -40]], ramp: K('banana'), tone: 1.6, shade: 0.4, outline: false, clip: roof.id });
      add({ name: 'Rope binding', type: 'path', soft: false, pts: rrect(-5, -70, 5, -64, 2), ramp: K('bark'), tone: 1.1, shade: 0.4, texture: 'weave', seed: 3 });
      icon(add, 'paw', 0, -48, 9, { ramp: K('orange') });
      nm = 'Thatched hut';
      tops = [{ pts: [[-hw - 6, -34], [-10, -64], [0, -68], [10, -64], [hw + 6, -34]], thick: 3 }];
    } else if (q.style === 'shed') {
      add({ name: 'Shed wall', type: 'path', soft: false, pts: rrect(-hw + 4, -40, hw - 4, 0, 1.6), ...M.wood(K('teal'), r, 0.9), cast: 0.3 });
      for (let i = 1; i < 8; i++) add({ name: 'Board seam', type: 'line', pts: [[-hw + 4 + (i * (W - 8)) / 8, -39], [-hw + 4 + (i * (W - 8)) / 8, -1]], ramp: K('teal'), tone: 2.1, w: 0.6, alpha: 0.7 });
      add({ name: 'Shed door', type: 'path', soft: false, pts: rrect(-8, -28, 8, 0, 1), ...M.wood('cream', r, 0.6) });
      add({ name: 'Door brace', type: 'line', pts: [[-7, -2], [7, -26]], ramp: 'cream', tone: 1.6, w: 1.6 });
      win(hw - 15, -24, 11, 9);
      add({ name: 'Roof', type: 'path', soft: false, pts: [[-hw - 2, -38], [hw + 2, -46], [hw + 4, -42.6], [-hw, -34.6]], ramp: K('orange'), tone: 0.9, shade: 0.5, rim: 0.5, texture: 'tiles', seed: 3, cast: 0.45 });
      signBoard(add, r, { x: -hw + 16, y: -27, w: 16, h: 8, board: 'cream', frame: K('bark'), icon: 'paw', iconRamp: K('orange'), wood: true });
      add({ name: 'Water butt', type: 'path', soft: false, pts: rrect(hw - 2, -14, hw + 8, 0, 2.4), ...M.wood(K('bark'), r, 1), texture: 'grain', cast: 0.3 });
      add({ name: 'Broom', type: 'path', pts: tube([[-hw + 2, 0], [-hw + 6, -26]], 0.6), ...M.wood(K('sand'), r, 1) });
      add({ name: 'Broom head', type: 'path', pts: [[-hw - 1, 0], [-hw + 5, 0], [-hw + 4, -5], [-hw + 1, -5]], ramp: K('sand'), tone: 0.8, shade: 0.4, texture: 'grain', seed: 2 });
      nm = "Keeper's shed";
      tops = [{ pts: [[-hw - 2, -38], [hw + 2, -46]], thick: 2.6 }];
    } else {
      add({ name: 'Hide wall', type: 'path', soft: false, pts: rrect(-hw, -34, hw, 0, 1.4), ...M.wood(K('bark'), r, 1), cast: 0.3 });
      for (let i = 1; i < 4; i++) add({ name: 'Plank', type: 'line', pts: [[-hw + 1, -34 + i * 8.5], [hw - 1, -34 + i * 8.5]], ramp: K('bark'), tone: 2, w: 0.7 });
      const slot = add({ name: 'Viewing slot', type: 'path', soft: false, pts: rrect(-hw + 6, -26, hw - 6, -18, 2), ramp: K('bark'), tone: 2.8, flat: true, outline: false });
      void slot;
      add({ name: 'Slot ledge', type: 'path', soft: false, pts: rrect(-hw + 4, -18, hw - 4, -15.6, 0.8), ...M.wood(K('sand'), r, 0.8), cast: 0.35 });
      for (const sx of [-1, 1]) add({ name: 'Leafy screen', type: 'path', pts: unionPts([{ x: sx * hw, y: -10, r: 9 }, { x: sx * (hw - 4), y: -20, r: 8 }, { x: sx * (hw + 3), y: -26, r: 6 }], 26, 0), ramp: K('jungle'), tone: 1.1, shade: 0.5, rim: 0.4, texture: 'leaves', seed: r.int(1, 99), cast: 0.3 });
      add({ name: 'Hide roof', type: 'path', soft: false, pts: [[-hw - 4, -32], [hw + 4, -32], [hw, -42], [-hw, -42]], ramp: K('sand'), tone: 0.9, shade: 0.5, rim: 0.4, texture: 'grain', seed: 4, cast: 0.45 });
      icon(add, 'leaf', 0, -37, 7, { ramp: K('grass') });
      if (night) glow.push(glowAt(0, -22, 46, '#ffe2a0', 0.3));
      nm = 'Viewing hide';
      tops = [{ pts: [[-hw, -42], [hw, -42]], thick: 2.4 }];
    }
    if (winter) for (const t of tops) snowCap(add, rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 2 });
    return { name: nm, tags: [q.style], glow, contact: { w: W + 6, a: 0.3 } };
  },
});

// ---------- the zoo train ----------
const train = family({
  theme: TH, id: 'train', name: 'Zoo train', cat: 'Rides', tags: ['train', 'ride', 'vehicle'], main: K('orange'), accent: K('banana'), night: true,
  spec: { car: ['engine', 'carriage', 'safari'], col: [0, 1, 2] },
  draw(k) {
    const { q, r, add, night } = k;
    const glow = [];
    const c = [K('orange'), K('teal'), K('berry')][q.col];
    const c2 = [K('banana'), K('banana'), K('sand')][q.col];
    // wheels and the chassis
    add({ name: 'Chassis', type: 'path', soft: false, pts: rrect(-24, -11, 24, -7, 1.2), ...M.metal('iron', 1.2), cast: 0.3 });
    for (const x of [-15, 15]) wheel(add, { x, y: -6, R: 6, tyre: 'iron', rim: c2, hub: K('banana'), spokes: 6, rot: r.range(0, 60) });
    let nm = 'Zoo train';
    if (q.car === 'engine') {
      add({ name: 'Boiler', type: 'path', soft: false, pts: rrect(-6, -26, 22, -11, 7), ...M.paint(c, 0.85), cast: 0.3 });
      add({ name: 'Boiler band', type: 'path', soft: false, pts: rrect(4, -27, 7, -10, 0.8), ...M.metal(K('banana'), 0.8) });
      add({ name: 'Cab', type: 'path', soft: false, pts: rrect(-23, -38, -5, -11, 2), ...M.paint(c, 1), cast: 0.3 });
      add({ name: 'Cab roof', type: 'path', soft: false, pts: rrect(-26, -42, -2, -37, 2.4), ...M.paint(c2, 0.85), cast: 0.4 });
      add({ name: 'Cab window', type: 'path', soft: false, pts: rrect(-20, -34, -9, -25, 2), ramp: night ? K('banana') : K('pond'), tone: night ? 0.2 : 0.8, shade: 0.3, gloss: 0.5 });
      add({ name: 'Chimney', type: 'path', pts: [[12, -26], [11, -34], [9, -38], [19, -38], [17, -34], [16, -26]], sharp: [2, 3], ...M.metal('iron', 1), cast: 0.3 });
      add({ name: 'Bell', type: 'path', pts: [[2, -26], [2.6, -30], [4.6, -31.4], [6.6, -30], [7.2, -26]], ...M.metal(K('banana'), 0.7) });
      add({ name: 'Headlamp', type: 'ellipse', e: { cx: 22, cy: -22, rx: 2.4, ry: 2.4 }, ramp: K('banana'), tone: night ? 0 : 0.7, gloss: 0.8, shade: 0.2, outline: !night });
      add({ name: 'Cow catcher', type: 'path', pts: [[22, -11], [28, -4], [22, -4]], sharp: [0, 1, 2], ...M.metal(c2, 1) });
      add({ name: 'Puff', type: 'path', pts: unionPts([{ x: 14, y: -44, r: 3.4 }, { x: 19, y: -47, r: 4.4 }, { x: 25, y: -50, r: 3.6 }], 22), ramp: 'cream', tone: 0.2, shade: 0.3, rim: 0.4, alpha: 0.9 });
      icon(add, 'paw', 10, -18.5, 7, { ramp: 'cream', tone: 0.25 });
      if (night) glow.push(glowAt(24, -22, 44, '#fff2c0', 0.45), glowAt(-14, -30, 30, '#ffe2a0', 0.35));
      nm = 'Zoo train engine';
    } else {
      const safari = q.car === 'safari';
      add({ name: 'Car body', type: 'path', soft: false, pts: rrect(-22, -22, 22, -10, 2), ...M.paint(c, 0.9), texture: safari ? 'grain' : undefined, seed: 3, cast: 0.3 });
      for (const x of [-12, 4]) add({ name: 'Bench seat', type: 'path', soft: false, pts: rrect(x - 4, -29, x + 8, -22, 2), ...M.soft(c2, 0.8), cast: 0.3 });
      for (const x of [-20, 20]) add({ name: 'Canopy post', type: 'path', soft: false, pts: rrect(x - 1, -44, x + 1, -22, 0.5), ...M.metal('iron', 1.1) });
      if (safari) {
        const rf = add({ name: 'Canvas roof', type: 'path', pts: [[-25, -44], [-20, -49], [20, -49], [25, -44], [0, -42]], ...M.cloth(K('sand'), r, 0.9), cast: 0.4 });
        void rf;
        for (let i = 0; i < 5; i++) add({ name: 'Roof stitch', type: 'line', pts: [[-18 + i * 9, -48], [-18 + i * 9, -43]], ramp: K('sand'), tone: 1.8, w: 0.6 });
      } else awning(add, r, { x0: -25, x1: 25, y0: -50, y1: -43, a: c, b: 'cream', stripes: 8, scallops: 7, depth: 2.6, slant: 2 });
      icon(add, safari ? 'leaf' : 'heart', 0, -16, 7, { ramp: 'cream', tone: 0.25 });
      add({ name: 'Coupler', type: 'path', soft: false, pts: rrect(-28, -10, -22, -8, 0.6), ...M.metal('iron', 1.2) });
      bulbs(add, { pts: [[-22, -41], [22, -41]], n: 6, ramp: K('banana'), night, glow, colours: [K('banana'), K('orange')], glowC: '#ffe6a6', r0: 1.05, every: 2, k: 0.25 });
      nm = safari ? 'Safari carriage' : 'Train carriage';
    }
    return { name: nm, tags: [q.car], glow, contact: { w: 56, a: 0.28 } };
  },
});

// ---------- the entrance gate ----------
const gate = family({
  theme: TH, id: 'gate', name: 'Zoo gate', cat: 'Gates', tags: ['gate', 'entrance', 'big'], main: K('bark'), accent: K('jungle'), seasons: ['autumn', 'winter'], night: true,
  spec: { w: [112, 130], style: ['log', 'stone'] },
  draw(k) {
    const { q, r, add, night, winter, rv, season } = k;
    const W = Math.round(q.w);
    const hw = W / 2;
    const glow = [];
    const tops = [];
    const leaf = season === 'autumn' ? K('orange') : K('jungle');
    for (const sx of [-1, 1]) {
      const x = sx * (hw - 8);
      if (q.style === 'log') {
        add({ name: 'Log pillar', type: 'path', soft: false, pts: rrect(x - 7, -84, x + 7, 0, 3), ...M.wood(K('bark'), r, 1), cast: 0.25 });
        for (const y of [-70, -40, -14]) add({ name: 'Rope lashing', type: 'path', soft: false, pts: rrect(x - 7.6, y - 2, x + 7.6, y + 2, 1), ramp: K('sand'), tone: 1, shade: 0.4, texture: 'weave', seed: 2 });
      } else {
        add({ name: 'Stone pillar', type: 'path', soft: false, pts: rrect(x - 9, -80, x + 9, 0, 2), ...M.stone(K('stone'), r, 0.9), texture: 'blocks', cast: 0.25 });
        add({ name: 'Pillar cap', type: 'path', soft: false, pts: rrect(x - 11, -86, x + 11, -79, 2), ...M.stone(K('stone'), r, 0.7), cast: 0.35 });
      }
      add({ name: 'Lantern', type: 'path', soft: false, pts: rrect(x - 4, -100, x + 4, -90, 1.4), ramp: night ? K('banana') : K('sand'), tone: night ? 0.1 : 0.7, shade: 0.3, gloss: 0.5 });
      add({ name: 'Lantern roof', type: 'path', pts: [[x - 6, -100], [x, -106], [x + 6, -100]], sharp: [0, 1, 2], ...M.wood(K('bark'), r, 1) });
      add({ name: 'Lantern post', type: 'path', soft: false, pts: rrect(x - 1, -90, x + 1, q.style === 'log' ? -84 : -86, 0.4), ...M.metal('iron', 1.1) });
      if (night) glow.push(glowAt(x, -95, 50, '#ffe2a0', 0.5, 0.1));
      tops.push({ pts: [[x - 6, -100], [x, -106], [x + 6, -100]], thick: 1.6 });
    }
    // the arched sign, leaves round it
    add({ name: 'Arch beam', type: 'path', pts: [...arc(0, -50, hw - 8, 30, 180, 360, 16), ...arc(0, -50, hw - 8, 22, 360, 180, 16)], ...M.wood(K('bark'), r, 0.9), cast: 0.4 });
    const sg = add({ name: 'Sign board', type: 'path', soft: false, pts: rrect(-30, -88, 30, -70, 4), ...M.paint(K('teal'), 0.85), texture: 'grain', seed: 6, cast: 0.45 });
    void sg;
    icon(add, 'paw', -18, -79, 10, { ramp: K('banana') });
    icon(add, 'leaf', 0, -79, 10, { ramp: K('grass') });
    icon(add, 'heart', 18, -79, 9, { ramp: K('berry') });
    for (let i = 0; i < 9; i++) {
      const a = (195 + i * 18.75) * DEG;
      const lx = Math.cos(a) * (hw - 6);
      const ly = -50 + Math.sin(a) * 31;
      add({ name: 'Leaf garland', type: 'path', pts: leafPts(lx, ly, 9, 3, (a / DEG) + (i % 2 ? 60 : -60), 0.4), ramp: leaf, tone: 0.9 + (i % 3) * 0.15, shade: 0.45, rim: 0.4, cast: 0.3 });
    }
    if (season !== 'winter') for (const [x, y] of [[-hw + 16, -72], [hw - 16, -72]]) icon(add, 'flower', x, y, 6, { ramp: K('berry') });
    tops.push({ pts: [[-30, -88], [30, -88]], thick: 2.4 }, { pts: arc(0, -50, hw - 8, 30, 200, 340, 12), thick: 2 });
    if (winter) for (const t of tops) snowCap(add, rv, t.pts, { thick: t.thick, ramp: K('snow'), drips: 1 });
    if (season === 'autumn') leafLitter(add, rv, { x0: -hw, x1: hw, n: 5, ramps: [K('orange'), K('banana'), K('berry')] });
    return { name: 'Zoo entrance gate', tags: [q.style], glow, contact: { w: W, a: 0.25 } };
  },
});

// ---------- the zoo's stalls and carts ----------
const STALL_KINDS = {
  snacks: {
    name: 'Snack hut', icon: 'popcorn', iconRamp: K('berry'), topper: 'popcorn', tags: ['food'],
    goods(add, r, x0, x1, y) {
      for (let i = 0; i < 3; i++) icon(add, 'popcorn', lerp(x0 + 5, x1 - 5, i / 2), y - 5.5, 8.4, { ramp: K('berry'), ramp2: 'cream', ramp3: K('banana') });
    },
  },
  gifts: {
    name: 'Gift shop stall', icon: 'heart', iconRamp: K('berry'), topper: 'balloon', tags: ['shop', 'gifts'],
    goods(add, r, x0, x1, y) {
      icon(add, 'balloon', x0 + 5, y - 9, 10, { ramp: K('orange') });
      add({ name: 'Safari hat', type: 'path', pts: [[x0 + 11, y - 1], [x0 + 13, y - 6], [x0 + 16, y - 8], [x0 + 21, y - 6], [x0 + 23, y - 1]], ...M.cloth(K('sand'), r, 0.8) });
      add({ name: 'Hat band', type: 'path', soft: false, pts: rrect(x0 + 12.6, y - 4.4, x0 + 21.4, y - 2.8, 0.5), ramp: K('orange'), tone: 0.9, shade: 0.3 });
      add({ name: 'Folded maps', type: 'path', soft: false, pts: rrect(x1 - 12, y - 5, x1 - 2, y, 0.6), ...M.paint(K('grass'), 0.6) });
      icon(add, 'paw', x1 - 7, y - 2.6, 4, { ramp: K('orange') });
    },
  },
  icecream: {
    name: 'Ice cream hut', icon: 'icecream', iconRamp: K('berry'), topper: 'icecream', tags: ['food', 'ice cream'],
    goods(add, r, x0, x1, y) {
      for (let i = 0; i < 3; i++) icon(add, 'icecream', lerp(x0 + 5, x1 - 5, i / 2), y - 7, 10, { ramp: [K('berry'), K('banana'), K('grass')][i] });
    },
  },
};
const CART_KINDS = {
  popcorn: {
    name: 'Popcorn cart', icon: 'popcorn', iconRamp: K('berry'),
    goods(add, r, x0, x1, y) {
      const box = add({ name: 'Popper glass', type: 'path', soft: false, pts: rrect(x0 + 4, y - 16, x1 - 4, y, 1.6), ...M.glass('cream', 0.45) });
      add({ name: 'Popcorn heap', type: 'path', pts: unionPts([{ x: x0 + 9, y: y - 2, r: 4 }, { x: (x0 + x1) / 2, y: y - 4, r: 5.5 }, { x: x1 - 9, y: y - 2.4, r: 4.4 }], 22, y), ramp: K('banana'), tone: 0.35, shade: 0.4, rim: 0.4, texture: 'speckle', seed: 6, clip: box.id });
      add({ name: 'Popper roof', type: 'path', soft: false, pts: rrect(x0 + 2.5, y - 19, x1 - 2.5, y - 15.5, 1.2), ...M.paint(K('berry'), 0.9), cast: 0.4 });
    },
  },
  peanuts: {
    name: 'Peanut and pretzel cart', icon: 'leaf', iconRamp: K('grass'),
    goods(add, r, x0, x1, y) {
      for (let i = 0; i < 3; i++) {
        const x = lerp(x0 + 6, x1 - 6, i / 2);
        add({ name: 'Paper bag', type: 'path', soft: false, pts: [[x - 3.4, y - 9], [x + 3.4, y - 9], [x + 3, y], [x - 3, y]], ...M.paint('paper', 0.8) });
        add({ name: 'Bag fold', type: 'path', soft: false, pts: [[x - 3.4, y - 9], [x + 3.4, y - 9], [x + 3.4, y - 7.6], [x - 3.4, y - 7.6]], ramp: 'paper', tone: 1.4, outline: false });
        icon(add, 'star', x, y - 4, 4, { ramp: K('orange') });
      }
      add({ name: 'Pretzel', type: 'path', pts: tube(smoothLine([[x1 - 2, y - 14], [x1 - 6, y - 18], [x1 - 9, y - 14], [x1 - 5, y - 11], [x1 - 1, y - 16]], 3), 1), ramp: K('bark'), tone: 0.8, shade: 0.4, gloss: 0.3 });
    },
  },
};

export const FAMILIES = [
  pathPiece,
  exhibit,
  feeding,
  wildTree,
  rocky,
  hut,
  train,
  gate,
  stallFamily(S, { kinds: STALL_KINDS, roofs: ['awning', 'gable', 'tent', 'topper'], bodies: ['counter', 'round'] }),
  cartFamily(S, { kinds: CART_KINDS }),
  benchFamily(S, { styles: ['log', 'slats', 'picnic'] }),
  lampFamily(S, { styles: ['lantern', 'mushroom', 'globe'] }),
  binFamily(S, { styles: ['barrel', 'trio', 'slats'] }),
  planterFamily(S, { styles: ['flowers', 'ball'], pots: ['box', 'urn'] }),
  treeFamily(S, { styles: ['palm', 'round', 'cloud'] }),
  fenceFamily(S, { styles: ['log', 'rope', 'panel', 'hedge'] }),
  signFamily(S, {
    styles: ['arrows', 'map', 'aframe'],
    mapDraw(add, r, clip, H) {
      for (const [x, y, c] of [[-12, -H * 0.84, K('sand')], [3, -H * 0.84, K('grass')], [-12, -H * 0.58, K('pond')]]) add({ name: 'Map enclosure', type: 'path', soft: false, pts: rrect(x - 4, y - 3, x + 4, y + 3, 1.2), ramp: c, tone: 0.8, shade: 0.3, outline: false, clip });
      icon(add, 'paw', 12, -H * 0.62, 4, { ramp: K('orange') });
    },
  }),
];

// ---------- backgrounds ----------
const swaps = seasonSwaps({
  spring: { [K('grass')]: K('bamboo') },
  autumn: { [K('jungle')]: K('orange'), [K('grass')]: K('sand') },
  winter: { [K('jungle')]: K('snow'), [K('grass')]: K('snow'), [K('sand')]: K('snow'), [K('bamboo')]: K('snow') },
});
function acaciaSil(add, x, s, tone) {
  add({ name: 'Acacia trunk', type: 'path', pts: tube(smoothLine([[x, 2], [x + 2 * s, -20 * s], [x - 1 * s, -30 * s]], 3), 2 * s, 1.2 * s), ramp: K('bark'), tone: tone + 0.2, shade: 0.3 });
  add({ name: 'Acacia crown', type: 'path', pts: unionPts([{ x: x - 16 * s, y: -34 * s, r: 7 * s }, { x: x - 5 * s, y: -37 * s, r: 8 * s }, { x: x + 7 * s, y: -37 * s, r: 8 * s }, { x: x + 17 * s, y: -34 * s, r: 6.5 * s }], 32, -30 * s), ramp: K('jungle'), tone, shade: 0.4, rim: 0.3 });
}
const savanna = bgFamily(TH, 'savanna_view', 'Savanna view', (sd, seed) => {
  const lamps = [];
  return bgSet({
    theme: TH, id: 'savanna_view', name: 'Savanna view', tags: ['zoo', 'savanna', 'open'], seed,
    sky: SKIES.country,
    layers: [
      cloudsLayer(sd + 1, { y: 130, n: 3, ramp: 'cream', under: K('pond'), scale: 1.2 }),
      hillsLayer(sd + 2, { id: 'far_hills', name: 'Blue hills', depth: 0.12, scroll: 0.16, y: 240, ramp: K('teal'), tone: 0.75, amp: 26, haze: 0.42, waves: [1, 2, 3] }),
      rowLayer(sd + 3, {
        id: 'plain', name: 'Grassland and acacias', depth: 0.35, scroll: 0.35, y: 272, w: 640, haze: 0.16, ink: 0.25, n: 6, gap: 90, ground: K('grass'), groundTone: 1.05, amp: 5,
        draw(add, r, x, i) {
          if (i % 2 === 0) acaciaSil(add, x, r.range(1.9, 2.4), 1);
          else {
            add({ name: 'Rock', type: 'path', pts: lumpPts(r, x, -8, 20, 11, 0.1, 12, 2), ramp: K('stone'), tone: 0.9, shade: 0.4, rim: 0.3 });
            for (let j = 0; j < 5; j++) add({ name: 'Tall grass', type: 'path', pts: leafPts(x + 18 + j * 3, 2, r.range(12, 18), 1.6, -90 + (j - 2) * 14, 0.3), ramp: K('banana'), tone: 1.3, shade: 0.4, rim: 0.3 });
          }
        },
      }),
      rowLayer(sd + 4, {
        id: 'enclosure', name: 'Enclosure edge', depth: 0.6, scroll: 0.6, y: 304, w: 640, haze: 0.08, ink: 0.4, n: 6, gap: 80, ground: K('grass'), groundTone: 1, amp: 3,
        draw(add, r, x, i) {
          if (i % 3 === 0) {
            add({ name: 'Sign post', type: 'path', soft: false, pts: rect(x - 1.4, -26, x + 1.4, 2), ramp: K('bark'), tone: 1.1, shade: 0.3 });
            add({ name: 'Sign', type: 'path', soft: false, pts: rrect(x - 10, -34, x + 10, -22, 2), ramp: K('teal'), tone: 0.9, shade: 0.3, rim: 0.3 });
          } else {
            const w = r.range(44, 62);
            add({ name: 'Bush', type: 'path', pts: unionPts([{ x: x - w * 0.3, y: -9, r: w * 0.3 }, { x: x + w * 0.3, y: -10, r: w * 0.32 }, { x, y: -16, r: w * 0.34 }], 28, 2), ramp: K('jungle'), tone: 1, shade: 0.45, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
            icon(add, 'flower', x - w * 0.2, -14, 6, { ramp: K('berry') });
          }
        },
      }),
      handLayer({
        id: 'fence', name: 'Log fence', depth: 0.82, scroll: 0.82, y: 338, w: 640, haze: 0, ink: 0.55,
        draw(add) {
          add({ name: 'Path', type: 'path', soft: false, pts: rect(0, 0, 640, 60), ramp: K('sand'), tone: 0.8, flat: true, outline: false });
          for (const y of [-10, -22]) add({ name: 'Rail', type: 'path', soft: false, pts: rrect(-4, y - 2, 644, y + 2, 2), ramp: K('bark'), tone: 1, shade: 0.4, rim: 0.3, texture: 'grain', seed: 3 });
          for (let x = 20; x < 640; x += 80) add({ name: 'Post', type: 'path', soft: false, pts: rrect(x - 3.4, -30, x + 3.4, 2, 2), ramp: K('bark'), tone: 0.9, shade: 0.45, rim: 0.4, texture: 'grain', seed: x });
          for (const x of [100, 420]) {
            add({ name: 'Lamp', type: 'path', soft: false, pts: rect(x - 1.2, -54, x + 1.2, -30), ramp: 'iron', tone: 1.1, shade: 0.3 });
            add({ name: 'Lantern', type: 'path', soft: false, pts: rrect(x - 4, -62, x + 4, -53, 1.4), ramp: K('banana'), tone: 0.6, shade: 0.3, gloss: 0.4 });
            lamps.push({ layer: 'fence', x, y: -57, r: 30, c: '#ffe2a0', k: 0.6 });
          }
        },
      }),
    ],
    fog: [{ between: ['far_hills', 'plain'], y: 252, h: 28, colour: '#fff6e4', alpha: 0.35 }],
    foreground: [frameLayer(sd + 6, { ramp: K('jungle'), n: 2, gap: 420 })],
    lamps,
    seasons: swaps,
  });
});
const jungleDome = bgFamily(TH, 'jungle_dome', 'Jungle dome', (sd, seed) => {
  const lamps = [];
  return bgSet({
    theme: TH, id: 'jungle_dome', name: 'Jungle dome', tags: ['zoo', 'greenhouse', 'jungle'], seed,
    sky: SKIES.forest,
    layers: [
      cloudsLayer(sd + 1, { y: 120, n: 3, ramp: 'cream', under: K('pond') }),
      hillsLayer(sd + 2, { id: 'far_trees', name: 'Far trees', depth: 0.15, scroll: 0.2, y: 250, ramp: K('jungle'), tone: 0.8, amp: 12, haze: 0.5, trees: 12, treeRamp: K('jungle'), treeSize: 1 }),
      handLayer({
        id: 'dome', name: 'The glass dome', depth: 0.32, scroll: 0.32, y: 262, w: 640, haze: 0.22, ink: 0.15,
        draw(add) {
          const cx = 300;
          const d = add({ name: 'Glass dome', type: 'path', pts: [...arc(cx, 0, 120, 96, 180, 360, 24), [cx + 120, 4], [cx - 120, 4]], ramp: K('pond'), tone: 0.5, shade: 0.3, rim: 0.5, gloss: 0.4, alpha: 0.85 });
          for (let i = 1; i < 8; i++) add({ name: 'Rib', type: 'line', pts: smoothLine([[cx, -96], [cx + (i - 4) * 20, -70], [cx + (i - 4) * 30, 2]], 4), ramp: 'cream', tone: 0.6, w: 1.4, clip: d.id });
          for (const yy of [-30, -62]) add({ name: 'Ring', type: 'line', pts: [[cx - 120, yy], [cx + 120, yy]], ramp: 'cream', tone: 0.6, w: 1.2, clip: d.id });
          add({ name: 'Plants inside', type: 'path', pts: unionPts([{ x: cx - 70, y: -20, r: 26 }, { x: cx - 20, y: -36, r: 34 }, { x: cx + 40, y: -28, r: 30 }, { x: cx + 84, y: -16, r: 20 }], 40, 4), ramp: K('jungle'), tone: 1, shade: 0.4, alpha: 0.75, outline: false, clip: d.id });
          add({ name: 'Dome top', type: 'ellipse', e: { cx, cy: -98, rx: 8, ry: 5 }, ramp: K('banana'), tone: 0.8, shade: 0.3 });
          for (const x of [cx - 60, cx, cx + 60]) lamps.push({ layer: 'dome', x, y: -30, r: 40, c: '#c8ffd8', k: 0.35 });
        },
      }),
      rowLayer(sd + 4, {
        id: 'jungle', name: 'Jungle plants', depth: 0.6, scroll: 0.6, y: 306, w: 640, haze: 0.06, ink: 0.4, n: 6, gap: 85, ground: K('jungle'), groundTone: 1.2,
        draw(add, r, x, i) {
          if (i % 2) palmSil(add, x, r.range(1.3, 1.6), { ramp: K('jungle'), trunk: K('bark'), tone: 1, lean: r.range(-8, 8) });
          else for (let j = 0; j < 5; j++) add({ name: 'Big leaf', type: 'path', pts: leafPts(x, 2, r.range(24, 32), r.range(7, 9), -90 + (j - 2) * 30, (j - 2) * 0.4), ramp: K('jungle'), tone: 0.9 + (j % 2) * 0.2, shade: 0.45, rim: 0.4, texture: 'leaves', seed: r.int(1, 99) });
        },
      }),
      handLayer({
        id: 'walk', name: 'Boardwalk', depth: 0.84, scroll: 0.84, y: 342, w: 640, haze: 0, ink: 0.55,
        draw(add) {
          add({ name: 'Boards', type: 'path', soft: false, pts: rect(0, -4, 640, 40), ramp: K('bark'), tone: 0.9, flat: true, outline: false, texture: 'grain', seed: 4 });
          for (let x = 0; x < 640; x += 64) add({ name: 'Post', type: 'path', soft: false, pts: rrect(x + 30, -28, x + 34, -2, 1.2), ramp: K('bark'), tone: 1, shade: 0.4, rim: 0.3 });
          for (let x = 0; x < 640; x += 64) add({ name: 'Rope', type: 'path', pts: tube(sagLine([x + 34, -24], [x + 94, -24], 5, 8), 1), ramp: K('sand'), tone: 0.9, shade: 0.3 });
        },
      }),
    ],
    fog: [{ between: ['far_trees', 'dome'], y: 258, h: 24, colour: '#eefaf0', alpha: 0.35 }],
    foreground: [frameLayer(sd + 6, { ramp: K('jungle'), n: 3, gap: 330 })],
    lamps,
    seasons: swaps,
  });
});
const zooPath = bgFamily(TH, 'zoo_path', 'Zoo path', (sd, seed) => {
  const lamps = [];
  return bgSet({
    theme: TH, id: 'zoo_path', name: 'Zoo path', tags: ['zoo', 'path', 'kiosks'], seed,
    sky: SKIES.bright,
    layers: [
      cloudsLayer(sd + 1, { y: 140, n: 4, ramp: 'cream', under: K('pond') }),
      hillsLayer(sd + 2, { id: 'far_hills', name: 'Far hills', depth: 0.14, scroll: 0.18, y: 240, ramp: K('grass'), tone: 0.8, amp: 16, haze: 0.5, trees: 10, treeRamp: K('jungle'), treeSize: 0.8 }),
      rowLayer(sd + 3, {
        id: 'huts', name: 'Huts and trees', depth: 0.4, scroll: 0.4, y: 280, w: 640, haze: 0.2, ink: 0.25, n: 5, gap: 110, ground: K('grass'), groundTone: 0.95, amp: 3,
        draw(add, r, x, i) {
          if (i % 2 === 0) {
            add({ name: 'Hut wall', type: 'path', soft: false, pts: rrect(x - 20, -24, x + 20, 2, 2), ramp: K('sand'), tone: 0.8, shade: 0.35, rim: 0.3 });
            add({ name: 'Thatch', type: 'path', pts: [[x - 28, -20], [x, -44], [x + 28, -20]], sharp: [0, 1, 2], ramp: K('sand'), tone: 1.1, shade: 0.35, rim: 0.3, texture: 'grain', seed: i + 1 });
            add({ name: 'Window', type: 'path', soft: false, pts: rrect(x - 5, -16, x + 5, -8, 1.4), ramp: K('bark'), tone: 1.6, flat: true, outline: false });
            lamps.push({ layer: 'huts', x: r1(x), y: -12, r: 16, c: '#ffe2a0', k: 0.6 });
          } else treeSil(add, x, r.range(1.2, 1.5), { ramp: K('jungle'), trunk: K('bark'), tone: 1, seed: r.int(1, 99) });
        },
      }),
      rowLayer(sd + 4, {
        id: 'kiosks', name: 'Kiosks and hedges', depth: 0.66, scroll: 0.66, y: 316, w: 640, haze: 0.04, ink: 0.45, n: 5, gap: 110, ground: K('sand'), groundTone: 0.7,
        draw(add, r, x, i) {
          if (i % 2) {
            add({ name: 'Kiosk', type: 'path', soft: false, pts: rrect(x - 16, -26, x + 16, 2, 2), ramp: 'cream', tone: 0.6, shade: 0.35, rim: 0.3 });
            add({ name: 'Awning', type: 'path', soft: false, pts: [[x - 20, -26], [x + 20, -26], [x + 22, -18], [x - 22, -18]], ramp: K('orange'), tone: 0.9, shade: 0.35, rim: 0.3 });
            for (let s = 0; s < 4; s++) add({ name: 'Stripe', type: 'path', soft: false, pts: [[x - 18 + s * 10, -26], [x - 14 + s * 10, -26], [x - 13 + s * 10, -18], [x - 17 + s * 10, -18]], ramp: 'cream', tone: 0.4, flat: true, outline: false });
            lamps.push({ layer: 'kiosks', x: r1(x), y: -12, r: 26, c: '#ffe2a0', k: 0.55 });
          } else {
            const w = r.range(50, 70);
            add({ name: 'Hedge', type: 'path', pts: [[x - w / 2, 2], [x - w / 2 - 1, -10], [x - w / 2 + 3, -16], [x, -17.5], [x + w / 2 - 3, -16], [x + w / 2 + 1, -10], [x + w / 2, 2]], ramp: K('jungle'), tone: 1.05, shade: 0.5, rim: 0.45, texture: 'leaves', seed: r.int(1, 99) });
          }
        },
      }),
    ],
    fog: [{ between: ['far_hills', 'huts'], y: 252, h: 24, colour: '#fff8ea', alpha: 0.3 }],
    foreground: [frameLayer(sd + 6, { ramp: K('jungle'), n: 2, gap: 420 })],
    lamps,
    seasons: swaps,
  });
});
const r1 = (v) => Math.round(v * 10) / 10;
FAMILIES.push(savanna, jungleDome, zooPath);

// ---------- effects ----------
export const EFFECTS = [
  fxOf(TH, 'leaf_fall', 'Leaves drifting down', { cat: 'ambient', element: 'nature', size: 'big', loop: true, dur: 8, tags: ['leaves'], layers: [
    L.drift({ shape: 'leaf', colors: ['#5ab86a', '#8fcf6a', '#b4cc5a'], n: 10, w: 340, h: 200, y: -100, cycles: 1, sway: 16, swayK: 2, spin: 1, s0: 4, s1: 4, seed: 4, core: '#e8ffd0' }),
  ] }),
  fxOf(TH, 'birdsong', 'Songs in the trees', { cat: 'ambient', element: 'music', size: 'big', loop: true, dur: 6, tags: ['notes', 'song'], layers: [
    L.emit({ shape: ['note', 'notes'], colors: ['#ffd64a', '#e8804a', '#2fa6a0'], core: '#fffbe8', n: 5, w: 120, h: 40, y: -120, cycles: 2, rise: 30, drift: 14, sway: 6, s0: 3.4, s1: 4.4 }),
  ] }),
  fxOf(TH, 'happy_hearts', 'Happy hearts', { cat: 'feedback', element: 'love', size: 'hit', dur: 1.4, tags: ['hearts', 'happy'], layers: [
    L.emit({ shape: 'heart', colors: ['#e65a62', '#ff9aa8', '#ffd64a'], core: '#ffffff', n: 6, w: 24, h: 6, y: -30, cycles: 1, rise: 36, sway: 6, s0: 3, s1: 4.6, t1: 1.4, once: false }),
    L.sparkles({ y: -34, n: 5, spread1: 22, color: '#fff2c0', core: '#ffffff', t1: 1.2 }),
  ] }),
  fxOf(TH, 'feeding_time', 'Feeding time', { cat: 'pickup', element: 'nature', size: 'hit', dur: 1.1, tags: ['food', 'feeding'], layers: [
    L.glow({ y: -20, s1: 24, color: '#ffe2a0', core: '#ffffff', t1: 0.4 }),
    L.icons({ y: -20, shape: ['leaf', 'flower', 'leaf'], colors: ['#8fcf6a', '#e8804a', '#ffd64a'], n: 8, spread1: 30, rise: 18, fall: 20, spin: 1, s0: 3.6, s1: 3, t1: 1.1, seed: 6, core: '#fffbe8' }),
  ] }),
  fxOf(TH, 'pond_ripples', 'Pond ripples', { cat: 'ambient', element: 'water', size: 'hit', loop: true, dur: 4, tags: ['water', 'pond'], layers: [
    L.ripples({ y: 0, s0: 3, s1: 22, a0: 0.7, a1: 0, n: 3, cycles: 2, w: 60, color: '#8ad6f0', core: '#ffffff', t1: 4, stagger: 0 }),
  ] }),
  fxOf(TH, 'dappled_light', 'Dappled light', { cat: 'ambient', element: 'light', size: 'big', loop: true, dur: 8, tags: ['sun', 'leaves'], layers: [
    L.rays({ y: -130, w: 300, h: 240, n: 4, s0: 16, s1: 16, a0: 0.35, a1: 0.35, angle: 70, color: '#fff2c0', core: '#ffffff', cycles: 1 }),
  ] }),
];

export const PICKS = [
  ['path', 1, { style: 'paws' }],
  ['path', 2, { style: 'boardwalk' }],
  ['path', 3, { style: 'bridge' }],
  ['path', 4, { style: 'edging' }],
  ['exhibit', 1, { style: 'board', icon: 'paw' }],
  ['exhibit', 2, { style: 'hanging', icon: 'leaf' }],
  ['exhibit', 3, { style: 'rock', icon: 'paw' }],
  ['exhibit', 4, { style: 'totem' }],
  ['feeding', 1, { style: 'hayrack' }],
  ['feeding', 2, { style: 'trough' }],
  ['feeding', 3, { style: 'basket' }],
  ['feeding', 4, { style: 'bowls' }],
  ['feeding', 5, { style: 'browse' }],
  ['wildtree', 1, { style: 'acacia' }],
  ['wildtree', 2, { style: 'bamboo' }],
  ['rocks', 1, { style: 'boulders' }],
  ['rocks', 2, { style: 'pond' }],
  ['rocks', 3, { style: 'log' }],
  ['rocks', 4, { style: 'stump' }],
  ['hut', 1, { style: 'thatch' }],
  ['hut', 2, { style: 'shed' }],
  ['hut', 3, { style: 'hide' }],
  ['train', 1, { car: 'engine', col: 0 }],
  ['train', 2, { car: 'carriage', col: 1 }],
  ['train', 3, { car: 'safari', col: 2 }],
  ['gate', 1, { style: 'log' }],
  ['stall', 1, { kind: 'snacks', body: 'counter', roof: 'gable', cloth: 0 }],
  ['stall', 2, { kind: 'gifts', body: 'counter', roof: 'awning', cloth: 1 }],
  ['stall', 3, { kind: 'icecream', body: 'round', roof: 'topper', cloth: 2 }],
  ['cart', 1, { kind: 'popcorn', top: 'umbrella', body: 'box', cloth: 0 }],
  ['cart', 2, { kind: 'peanuts', top: 'canopy', body: 'wagon', cloth: 1 }],
  ['bench', 1, { style: 'log' }],
  ['bench', 2, { style: 'picnic' }],
  ['lamp', 1, { style: 'lantern' }],
  ['lamp', 2, { style: 'mushroom' }],
  ['bin', 1, { style: 'barrel' }],
  ['planter', 1, { style: 'flowers', pot: 'box' }],
  ['tree', 1, { style: 'palm' }],
  ['tree', 2, { style: 'cloud' }],
  ['fence', 1, { style: 'log' }],
  ['fence', 2, { style: 'rope' }],
  ['fence', 3, { style: 'hedge' }],
  ['sign', 1, { style: 'arrows' }],
  ['sign', 2, { style: 'map' }],
];
export const BACKGROUND_PICKS = [['savanna_view', 1], ['jungle_dome', 1], ['zoo_path', 1]];
