// The City life pack's shops and signs (docs/library.md, pack 12): shop fronts (a café, a bakery with arched windows,
// a florist, a bookshop, a toy shop, a deli; each its own fascia lettering, awning or not, its own window display and
// what stands outside), awnings on their brackets, billboards with silly adverts (lit by their lamps at night), a
// phone booth, a news kiosk, neon signs and hanging signs (they swing), string lights and bunting, and the rooftop
// things: water towers and chimneys with their aerials and dishes. Each drawer is `(seed, q, o, pal)`.
import { start, finish, rrect, rtop, archPts, arc, oval, capsule, starPts, heartPts, ribbon, glass, halo, glowAt, snowOn, word, textWidth, pict, lumpPts, turnPts, lerp } from './kit.js';

const { round, max, min, sin, cos, PI } = Math;
const pick = (pal, k, d) => pal[k] ?? d;
const LIT = '#ffe2a0';

// ---------- shop fronts ----------
// What each kind of shop has: its lettering, awning or arched windows, its window display and what's outside.
export const SHOPS = {
  cafe: { word: 'CAFE', awning: true, goods: 'cafe', outside: 'box', sign: 'heart' },
  bakery: { word: 'BAKERY', arch: true, goods: 'bread', outside: 'box', sign: 'star' },
  florist: { word: 'BLOOM', awning: true, goods: 'flowers', outside: 'buckets', sign: 'heart' },
  books: { word: 'BOOKS', arch: false, goods: 'books', outside: 'cart', sign: 'star' },
  toys: { word: 'TOYS', awning: true, goods: 'toys', outside: 'balloon', sign: 'star' },
  deli: { word: 'DELI', awning: true, goods: 'deli', outside: 'crates', sign: 'heart' },
  records: { word: 'MUSIC', arch: true, goods: 'records', outside: 'board', sign: 'note' },
  sweets: { word: 'SWEETS', awning: true, goods: 'sweets', outside: 'box', sign: 'heart' },
};
// The window's display: a few shapes clipped to the glass, standing on its shelf (y).
function goods(add, r, kind, x0, x1, y, pal, clip) {
  const C = [pick(pal, 'paint', 'coral'), pick(pal, 'paint2', 'butter'), pick(pal, 'paint3', 'sky'), pick(pal, 'bloom', 'rose')];
  const w = x1 - x0;
  const at = (t) => x0 + w * t;
  const c = { clip };
  if (kind === 'cafe') {
    add({ name: 'Cake stand', type: 'path', pts: [[at(0.16), y], [at(0.2), y - 2], [at(0.36), y - 2], [at(0.4), y]], soft: false, ramp: 'cream', tone: 0.3, shade: 0.4, rim: 0.4, ...c });
    add({ name: 'Cake', type: 'path', pts: rtop(at(0.18), y - 11, at(0.38), y - 2, 3), ramp: C[3], tone: 0.4, shade: 0.5, rim: 0.5, gloss: 0.3, ...c });
    add({ name: 'Cup', type: 'path', pts: [[at(0.56), y - 7], [at(0.7), y - 7], [at(0.68), y - 1], [at(0.58), y - 1]], sharp: [0, 1], ramp: 'cream', tone: 0.15, shade: 0.45, rim: 0.4, ...c });
    add({ name: 'Cup', type: 'path', pts: [[at(0.76), y - 6], [at(0.88), y - 6], [at(0.86), y - 1], [at(0.78), y - 1]], sharp: [0, 1], ramp: C[2], tone: 0.4, shade: 0.45, rim: 0.4, ...c });
  } else if (kind === 'bread') {
    for (const [t, ww, hh, k] of [[0.2, 0.22, 7, 0], [0.48, 0.24, 8, 1], [0.76, 0.2, 6.4, 0]]) add({ name: 'Loaf', type: 'path', pts: [[at(t - ww / 2), y], [at(t - ww / 2), y - hh * 0.5], [at(t - ww * 0.3), y - hh], [at(t + ww * 0.3), y - hh], [at(t + ww / 2), y - hh * 0.5], [at(t + ww / 2), y]], sharp: [0, 5], ramp: k ? 'sand' : 'oak', tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.25, ...c });
    add({ name: 'Baguette', type: 'path', pts: turnPts(capsule(at(0.1), y - 22, at(0.9), y - 18), -6, at(0.5), y - 20), ramp: 'oak', tone: 0.5, shade: 0.5, rim: 0.5, ...c });
  } else if (kind === 'flowers') {
    add({ name: 'Flower mass', type: 'path', pts: lumpPts(r, at(0.5), y - 8, w * 0.42, 8, 0.12, 14, y), ramp: pick(pal, 'leaf', 'leaf'), tone: 0.8, shade: 0.5, rim: 0.4, texture: 'leaves', seed: 3, ...c });
    for (const [t, k] of [[0.24, 3], [0.5, 1], [0.76, 3]]) add({ name: 'Bloom', type: 'path', pts: starPts(at(t), y - 12, 3.6, 1.9, 5, 20), ramp: C[k], tone: 0.4, shade: 0.4, rim: 0.4, ...c });
  } else if (kind === 'books') {
    let x = at(0.08);
    for (const [ww, hh, k] of [[4, 14, 0], [3, 12, 2], [5, 15, 1], [3.6, 11, 3], [4.4, 13, 2]]) {
      add({ name: 'Book', type: 'path', pts: rrect(x, y - hh, x + ww, y, 0.6), soft: false, ramp: C[k], tone: 0.6, shade: 0.5, rim: 0.4, ...c });
      x += ww + 1.2;
    }
  } else if (kind === 'toys') {
    add({ name: 'Ball', type: 'ellipse', e: { cx: at(0.2), cy: y - 5, rx: 5, ry: 5 }, ramp: C[0], tone: 0.5, shade: 0.5, rim: 0.5, gloss: 0.5, ...c });
    add({ name: 'Block', type: 'path', pts: rrect(at(0.38), y - 9, at(0.38) + 9, y, 1), soft: false, ramp: C[1], tone: 0.4, shade: 0.5, rim: 0.5, ...c });
    add({ name: 'Rocket', type: 'path', pts: [[at(0.72) - 3, y], [at(0.72) - 3, y - 12], [at(0.72), y - 18], [at(0.72) + 3, y - 12], [at(0.72) + 3, y]], sharp: [0, 2, 4], ramp: C[2], tone: 0.4, shade: 0.5, rim: 0.5, gloss: 0.3, ...c });
    add({ name: 'Star', type: 'path', pts: starPts(at(0.9), y - 16, 4, 2, 5, -90), ramp: C[1], tone: 0.3, shade: 0.4, ...c });
  } else if (kind === 'deli') {
    add({ name: 'Cheese', type: 'path', pts: [[at(0.1), y], [at(0.1), y - 7], [at(0.4), y - 10], [at(0.4), y]], soft: false, ramp: 'butter', tone: 0.4, shade: 0.5, rim: 0.5, ...c });
    for (const [t, k] of [[0.55, 0], [0.72, 2]]) add({ name: 'Jar', type: 'path', pts: rrect(at(t) - 3.4, y - 10, at(t) + 3.4, y, 1.6), soft: false, ramp: C[k], tone: 0.5, shade: 0.5, rim: 0.4, gloss: 0.5, ...c });
    add({ name: 'Bottle', type: 'path', pts: [[at(0.88) - 2.4, y], [at(0.88) - 2.4, y - 9], [at(0.88) - 1, y - 12], [at(0.88) - 1, y - 15], [at(0.88) + 1, y - 15], [at(0.88) + 1, y - 12], [at(0.88) + 2.4, y - 9], [at(0.88) + 2.4, y]], sharp: [0, 3, 4, 7], ramp: C[3], tone: 0.5, gloss: 0.5, shade: 0.4, ...c });
  } else if (kind === 'records') {
    for (const [t, k] of [[0.22, 0], [0.5, 2], [0.78, 3]]) {
      add({ name: 'Sleeve', type: 'path', pts: rrect(at(t) - 6, y - 13, at(t) + 6, y - 1, 0.6), soft: false, ramp: C[k], tone: 0.5, shade: 0.4, rim: 0.4, ...c });
    }
    add({ name: 'Record', type: 'ellipse', e: { cx: at(0.36), cy: y - 9, rx: 5, ry: 5 }, ramp: 'iron', tone: 1.4, shade: 0.4, gloss: 0.5, ...c });
  } else {
    for (const [t, k] of [[0.2, 0], [0.45, 3], [0.7, 1]]) add({ name: 'Sweet jar', type: 'path', pts: rrect(at(t) - 4, y - 11, at(t) + 4, y, 2), soft: false, ramp: C[k], tone: 0.35, shade: 0.4, rim: 0.4, gloss: 0.55, ...c });
    add({ name: 'Lolly', type: 'ellipse', e: { cx: at(0.88), cy: y - 13, rx: 4.4, ry: 4.4 }, ramp: C[2], tone: 0.4, shade: 0.4, gloss: 0.5, ...c });
  }
}
// A shop front: its wall (brick or plaster) in a stone surround, a fascia with its lettering, an awning or arched
// windows, the display window and its sill, a door with glass, a lamp over the door, what stands outside (a flower
// box, buckets of flowers, a book cart, fruit crates, a big balloon, a chalk board) and a hanging sign (it swings).
// Night: windows and lamp lit. Winter: snow on the awning and the cornice, evergreens in the box.
export function shopFront(seed, q, o, pal) {
  const style = q.style ?? 'cafe';
  const S = SHOPS[style] ?? SHOPS.cafe;
  const Wl = pick(pal, q.wall ?? 'brick', 'peach');
  const St = pick(pal, 'stone', 'stone');
  const Tr = pick(pal, q.trim ?? 'trim', 'cream');
  const Sg = pick(pal, q.sign ?? 'sign', 'leaf');
  const U = pick(pal, q.cloth ?? 'cloth', 'coral');
  const U2 = pick(pal, 'cloth2', 'cream');
  const { data, add, r, sd } = start(seed, q.name ?? `${S.word[0]}${S.word.slice(1).toLowerCase()} front`, { cat: 'Shop fronts', main: Wl, accent: Tr });
  const night = o.night;
  const winter = o.season === 'winter';
  add({ name: 'Wall', type: 'path', pts: rrect(-58, -108, 58, 0, 1), soft: false, ramp: Wl, tone: 1, shade: 0.5, rim: 0.3, texture: q.wall === 'wall' ? 'speckle' : 'bricks', seed: sd() });
  add({ name: 'Stone surround', type: 'path', pts: [[-60, 0], [-60, -106], [60, -106], [60, 0], [53.6, 0], [53.6, -99.4], [-53.6, -99.4], [-53.6, 0]], soft: false, ramp: St, tone: 0.75, shade: 0.45, rim: 0.45, texture: 'blocks', seed: sd() });
  add({ name: 'Cornice', type: 'path', pts: rrect(-63, -112, 63, -105, 1.2), soft: false, ramp: St, tone: 0.55, shade: 0.45, rim: 0.55, cast: 0.45 });
  // fascia and its lettering
  add({ name: 'Fascia', type: 'path', pts: rrect(-50, -98, 50, -83, 2), soft: false, ramp: Sg, tone: 0.7, shade: 0.45, rim: 0.5, gloss: 0.2, cast: 0.3 });
  const size = min(9, 84 / max(1, textWidth(S.word, 1)));
  word(add, q.word ?? S.word, 0, -90.4, size, { ramp: pick(pal, 'letter', 'cream'), tone: night ? 0 : 0.12, w: max(1.2, size * 0.18) });
  // awning, or arched heads over window and door
  const top = -80;
  if (S.awning) {
    const can = add({ name: 'Awning', type: 'path', pts: [[-52, top - 2], [52, top - 2], [57, -65], [-57, -65]], soft: false, ramp: U, tone: 0.7, shade: 0.55, rim: 0.45, texture: 'folds', seed: sd(), cast: 0.45 });
    for (let i = 0; i < 4; i++) {
      const a0 = -52 + (i * 2 + 1) * 13;
      const b0 = -57 + (i * 2 + 1) * 14.25;
      add({ name: 'Awning stripe', type: 'path', pts: [[a0, top - 3], [a0 + 13, top - 3], [b0 + 14.25, -64], [b0, -64]], soft: false, ramp: U2, tone: 0.15, shade: 0.5, rim: 0.3, clip: can.id });
    }
    const val = [[-57, -65.4]];
    for (let i = 0; i <= 12; i++) {
      const x = -57 + (i * 114) / 12;
      val.push([x, -65.4], [x + 4.75, -59.8]);
    }
    val.pop();
    val.push([57, -65.4]);
    add({ name: 'Valance', type: 'path', pts: val.slice(0, -1), soft: false, ramp: U, tone: 0.95, shade: 0.45, rim: 0.3, cast: 0.4 });
    if (winter) snowOn(add, r, [[-52, top - 2.2], [-26, top - 2.6], [0, top - 2.8], [26, top - 2.6], [52, top - 2.2]], { ramp: pick(pal, 'snow', 'cream'), th: 2.2, drips: 2 });
  }
  // the display window
  const wx0 = -50;
  const wx1 = 6;
  const wy0 = S.awning ? -58 : -74;
  const wy1 = -14;
  add({ name: 'Window frame', type: 'path', pts: S.arch ? archPts(wx0, wy0 - 4, wx1, wy1 + 2, 10) : rrect(wx0, wy0, wx1, wy1 + 2, 2), soft: false, ramp: Tr, tone: 0.6, shade: 0.5, rim: 0.5, cast: 0.35 });
  const gl = glass(add, S.arch ? archPts(wx0 + 3, wy0 - 1, wx1 - 3, wy1, 10) : rrect(wx0 + 3, wy0 + 3, wx1 - 3, wy1, 1.2), { ramp: pick(pal, 'glass', 'sky'), night, tone: 0.7, name: 'Shop window' });
  add({ name: 'Display shelf', type: 'line', pts: [[wx0 + 3, wy1 - 1.2], [wx1 - 3, wy1 - 1.2]], ramp: Tr, tone: 1.2, w: 1.4, clip: gl.id });
  goods(add, r, S.goods, wx0 + 4, wx1 - 4, wy1 - 2, pal, gl.id);
  add({ name: 'Sill', type: 'path', pts: rrect(wx0 - 2, wy1, wx1 + 2, wy1 + 3.4, 0.8), soft: false, ramp: St, tone: 0.6, shade: 0.4, rim: 0.5, cast: 0.4 });
  // the door
  const dx0 = 18;
  const dx1 = 46;
  add({ name: 'Door frame', type: 'path', pts: S.arch ? archPts(dx0 - 2, -70, dx1 + 2, 0, 10) : rrect(dx0 - 2, -66, dx1 + 2, 0, 1.4), soft: false, ramp: Tr, tone: 0.6, shade: 0.5, rim: 0.5, cast: 0.3 });
  add({ name: 'Door', type: 'path', pts: S.arch ? archPts(dx0 + 1, -67, dx1 - 1, 0, 10) : rrect(dx0 + 1, -63, dx1 - 1, 0, 1), soft: false, ramp: pick(pal, q.door ?? 'door', 'sky'), tone: 0.8, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd() });
  glass(add, S.arch ? archPts(dx0 + 5, -62, dx1 - 5, -30, 8) : rrect(dx0 + 5, -58, dx1 - 5, -30, 1), { ramp: pick(pal, 'glass', 'sky'), night, tone: 0.65, name: 'Door glass' });
  add({ name: 'Handle', type: 'path', pts: rrect(dx1 - 6.4, -27, dx1 - 4.2, -19, 1), soft: false, ramp: 'brass', tone: 0.5, gloss: 0.6, cast: 0.4 });
  // the lamp over the door
  const lx = (dx0 + dx1) / 2;
  const ly = S.awning ? -71 : -76;
  {
    add({ name: 'Lamp bracket', type: 'line', pts: [[lx, ly - 5], [lx, ly - 1]], ramp: pick(pal, 'metal', 'iron'), tone: 1.2, w: 1 });
    add({ name: 'Lamp', type: 'path', pts: [[lx - 3, ly - 1], [lx + 3, ly - 1], [lx + 2, ly + 4], [lx - 2, ly + 4]], soft: false, ...(night ? { color: '#fff0c8' } : { ramp: pick(pal, 'glass', 'butter'), tone: 0.3 }), shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.3 });
  }
  // outside
  const out = S.outside;
  const pp = { leaf: pick(pal, 'leaf', 'leaf'), bloom: pick(pal, 'bloom', 'rose'), bloom2: pick(pal, 'bloom2', 'butter') };
  if (out === 'box') {
    add({ name: 'Flower mass', type: 'path', pts: lumpPts(r, -22, wy1 + 4, 22, 4.6, 0.14, 14, wy1 + 7), ramp: winter ? pick(pal, 'leaf2', 'moss') : pp.leaf, tone: 0.85, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd(), cast: 0.3 });
    if (!winter) for (const [x, k] of [[-34, 0], [-22, 1], [-10, 0]]) add({ name: 'Bloom', type: 'path', pts: starPts(x, wy1 + 1.4, 3, 1.6, 5, r.range(0, 60)), ramp: k ? pp.bloom2 : pp.bloom, tone: 0.4, shade: 0.4, rim: 0.4, cast: 0.3 });
    add({ name: 'Flower box', type: 'path', pts: rrect(-46, wy1 + 4, 2, wy1 + 12, 1.2), soft: false, ramp: Tr, tone: 0.8, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(), cast: 0.4 });
    if (winter) snowOn(add, r, [[-44, wy1 + 0.6], [-22, wy1 - 0.4], [0, wy1 + 0.6]], { ramp: pick(pal, 'snow', 'cream'), th: 1.6 });
  } else if (out === 'buckets') {
    for (const x of [-38, -14]) {
      add({ name: 'Flower mass', type: 'path', pts: lumpPts(r, x, -17, 9, 6, 0.14, 12, -12), ramp: pp.leaf, tone: 0.85, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd(), cast: 0.3 });
      if (!winter) add({ name: 'Bloom', type: 'path', pts: starPts(x - 2, -20, 3.4, 1.8, 5, r.range(0, 60)), ramp: x < -20 ? pp.bloom : pp.bloom2, tone: 0.4, shade: 0.4, rim: 0.4, cast: 0.3 });
      add({ name: 'Bucket', type: 'path', pts: [[x - 6, 0], [x - 7.6, -13], [x + 7.6, -13], [x + 6, 0]], soft: false, ramp: pick(pal, 'paint3', 'slate'), tone: 0.6, shade: 0.55, rim: 0.5, gloss: 0.4, cast: 0.4 });
    }
  } else if (out === 'cart') {
    add({ name: 'Book cart', type: 'path', pts: rrect(-46, -22, -10, -12, 1.2), soft: false, ramp: Tr, tone: 0.8, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(), cast: 0.4 });
    let x = -44;
    for (const [ww, hh, k] of [[4, 9, 'paint'], [3, 8, 'paint3'], [5, 10, 'paint2'], [3.6, 7, 'bloom'], [4.4, 9, 'paint3'], [3, 8, 'paint']]) {
      add({ name: 'Book', type: 'path', pts: rrect(x, -22 - hh, x + ww, -22, 0.5), soft: false, ramp: pick(pal, k, 'coral'), tone: 0.6, shade: 0.5, rim: 0.4 });
      x += ww + 1;
    }
    for (const x2 of [-42, -14]) add({ name: 'Cart leg', type: 'path', pts: rrect(x2 - 1, -12, x2 + 1, 0, 0.4), soft: false, ramp: Tr, tone: 1.2 });
  } else if (out === 'crates') {
    for (const [x, k] of [[-38, 'apple'], [-16, 'cherries']]) {
      add({ name: 'Fruit', type: 'path', pts: lumpPts(r, x, -13, 9, 4, 0.12, 12, -10), ramp: k === 'apple' ? pick(pal, 'paint', 'coral') : pick(pal, 'paint2', 'butter'), tone: 0.5, shade: 0.5, rim: 0.5, gloss: 0.4, texture: 'leaves', seed: sd() });
      add({ name: 'Crate', type: 'path', pts: rrect(x - 10, -12, x + 10, 0, 1), soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 0.8, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(), cast: 0.4 });
    }
  } else if (out === 'balloon') {
    add({ name: 'String', type: 'line', pts: [[-12, -13], [-14, -30], [-11, -44]], ramp: 'cream', tone: 1, w: 0.6 });
    pict(add, 'balloon', -11, -52, 18, { ramp: 'cream', ramp2: pick(pal, 'paint', 'coral'), tone: 0.4 });
  } else if (out === 'board') {
    add({ name: 'Board leg', type: 'line', pts: [[-30, -24], [-36, 0]], ramp: pick(pal, 'wood', 'oak'), tone: 1.4, w: 1.6 });
    add({ name: 'Chalk board', type: 'path', pts: [[-34, -26], [-22, -26], [-18, 0], [-38, 0]], soft: false, ramp: pick(pal, 'board', 'slate'), tone: 2.2, shade: 0.4, rim: 0.3, texture: 'speckle', seed: sd() });
    word(add, 'LP', -28, -16, 5, { color: '#f4f0e8', w: 0.8 });
  }
  // the hanging sign (it swings)
  const hx = -58;
  add({ name: 'Sign bracket', type: 'line', pts: [[hx, -78], [hx - 15, -78], [hx - 15, -77]], ramp: pick(pal, 'metal', 'iron'), tone: 1.1, w: 1.3 });
  const n0 = data.shapes.length;
  add({ name: 'Hanging sign', type: 'path', pts: rrect(hx - 22, -76, hx - 7, -61, 2), soft: false, ramp: Sg, tone: 0.6, shade: 0.5, rim: 0.5, cast: 0.4 });
  pict(add, S.sign, hx - 14.5, -68.5, 9.6, { ramp: 'cream', ramp2: pick(pal, 'letter', 'cream'), ramp3: pick(pal, 'letter', 'cream'), tone: 0.15 });
  const parts = data.shapes.slice(n0).map((s) => s.id);
  if (winter) snowOn(add, r, [[-63, -112], [-30, -112.4], [0, -112.6], [30, -112.4], [63, -112]], { ramp: pick(pal, 'snow', 'cream'), th: 2.4, drips: 2 });
  if (night) {
    halo(add, lx, ly + 2, 12, '#fff0c8', 0.9);
    data.glow = [glowAt((wx0 + wx1) / 2, (wy0 + wy1) / 2, 90, '#ffe6b0', 0.42, 0.03), glowAt(lx, ly + 2, 50, LIT, 0.35, 0.03)];
  }
  return finish(data, { moves: { kind: 'pendulum', pivot: [hx - 14.5, -77], parts, len: 14, period: 1.3, amount: 0.6 }, tags: ['shop', 'door', 'building'] });
}

// An awning on its brackets over a door or window (it hangs on the wall): striped, a scalloped valance, a rolled
// top. Winter: snow on it.
export function awning(seed, q, o, pal) {
  const U = pick(pal, q.cloth ?? 'cloth', 'coral');
  const U2 = pick(pal, q.cloth2 ?? 'cloth2', 'cream');
  const { data, add, r, sd } = start(seed, q.name ?? 'Awning', { cat: 'Awnings', rests: 'wall', main: U, accent: U2 });
  const w = round(q.w ?? 64);
  const hw = w / 2;
  const n = Math.max(2, Math.round(q.stripes ?? 4));
  for (const sx of [-1, 1]) add({ name: 'Bracket', type: 'line', pts: [[sx * (hw - 3), -22], [sx * (hw + 1), -6]], ramp: pick(pal, 'metal', 'iron'), tone: 1.1, w: 1.2 });
  const can = add({ name: 'Canopy', type: 'path', pts: [[-hw + 2, -24], [hw - 2, -24], [hw + 3, -6], [-hw - 3, -6]], soft: false, ramp: U, tone: 0.7, shade: 0.55, rim: 0.45, texture: 'folds', seed: sd(), cast: 0.4 });
  const sw = (w - 4) / (n * 2);
  const bw = (w + 6) / (n * 2);
  for (let i = 0; i < n; i++) {
    const a = -hw + 2 + (i * 2 + 1) * sw;
    const b = -hw - 3 + (i * 2 + 1) * bw;
    add({ name: 'Stripe', type: 'path', pts: [[a, -25], [a + sw, -25], [b + bw, -5], [b, -5]], soft: false, ramp: U2, tone: 0.15, shade: 0.5, rim: 0.3, clip: can.id });
  }
  const val = [];
  const k = round(w / 9);
  for (let i = 0; i <= k; i++) {
    const x = -hw - 3 + (i * (w + 6)) / k;
    val.push([x, -6.4]);
    if (i < k) val.push([x + (w + 6) / k / 2, -0.4]);
  }
  add({ name: 'Valance', type: 'path', pts: val, soft: false, ramp: U, tone: 0.95, shade: 0.45, rim: 0.3, cast: 0.4 });
  add({ name: 'Roller', type: 'path', pts: capsule(-hw, -27, hw, -23), ramp: U, tone: 1.2, shade: 0.5, rim: 0.4, cast: 0.3 });
  for (const sx of [-1, 1]) add({ name: 'Wall plate', type: 'path', pts: rrect(sx * (hw - 3) - 1.6, -26, sx * (hw - 3) + 1.6, -19, 0.6), soft: false, ramp: pick(pal, 'metal', 'iron'), tone: 1, shade: 0.4, rim: 0.4 });
  add({ name: 'Valance trim', type: 'line', pts: [[-hw - 3, -6.6], [hw + 3, -6.6]], ramp: U2, tone: 0.2, w: 0.8 });
  if (o.season === 'winter') snowOn(add, r, [[-hw + 2, -24.6], [-hw / 2, -25], [0, -25.2], [hw / 2, -25], [hw - 2, -24.6]], { ramp: pick(pal, 'snow', 'cream'), th: 2.2, drips: 2 });
  return finish(data, { tags: ['shop', 'shade'] });
}

// ---------- billboards and signs ----------
// The silly adverts: a picture and a word (or two), on a colour.
export const ADS = [
  { word: 'TOAST!', pict: 'toast', bg: 'paint2' },
  { word: 'NAPS', pict: 'pillow', bg: 'paint3' },
  { word: 'SOCKS', pict: 'sock', bg: 'poster' },
  { word: 'HONK', pict: 'horn', bg: 'paint' },
  { word: 'YUM!', pict: 'donut', bg: 'bloom' },
  { word: 'MILK!', pict: 'milk', bg: 'paint3' },
  { word: 'SMILE', pict: 'tooth', bg: 'paint2' },
  { word: 'SALE', pict: 'bag', bg: 'paint' },
  { word: 'FLY!', pict: 'plane', bg: 'paint3' },
  { word: 'NOMS', pict: 'pizza', bg: 'poster' },
];
// A billboard: legs (on two legs with a catwalk), pole (one big pole), or roof (a frame of girders, for a rooftop).
// Its advert one of the silly ones (`ad`: which). Night: its two lamps lit and the board bright.
export function billboard(seed, q, o, pal) {
  const style = q.style ?? 'legs';
  const ad = ADS[Math.floor(Math.abs(q.ad ?? 0)) % ADS.length];
  const M = pick(pal, 'metal', 'iron');
  const Bg = pick(pal, ad.bg, 'butter');
  const { data, add, r, sd } = start(seed, q.name ?? 'Billboard', { cat: 'Billboards', main: M, accent: Bg });
  const night = o.night;
  const W = 46;
  const yb = style === 'roof' ? -14 : -40;
  const yt = yb - 48;
  if (style === 'legs') {
    for (const x of [-28, 28]) add({ name: 'Leg', type: 'path', pts: rrect(x - 2, yb, x + 2, 0, 0.6), soft: false, ramp: M, tone: 1.1, shade: 0.55, rim: 0.45, gloss: 0.2 });
    add({ name: 'Brace', type: 'line', pts: [[-26, -4], [26, yb + 4]], ramp: M, tone: 1.4, w: 1.2 });
    add({ name: 'Brace', type: 'line', pts: [[26, -4], [-26, yb + 4]], ramp: M, tone: 1.4, w: 1.2 });
    add({ name: 'Catwalk', type: 'path', pts: rrect(-W - 2, yb - 1, W + 2, yb + 2.4, 0.8), soft: false, ramp: M, tone: 0.9, shade: 0.4, rim: 0.5, texture: 'weave', seed: sd(), cast: 0.4 });
  } else if (style === 'pole') {
    add({ name: 'Pole', type: 'path', pts: rrect(-3.6, yb, 3.6, 0, 1), soft: false, ramp: M, tone: 1, shade: 0.6, rim: 0.5, gloss: 0.25 });
    add({ name: 'Foot', type: 'path', pts: rrect(-7, -3, 7, 0, 1), soft: false, ramp: M, tone: 1.3, shade: 0.4 });
    add({ name: 'Catwalk', type: 'path', pts: rrect(-W - 2, yb - 1, W + 2, yb + 2.4, 0.8), soft: false, ramp: M, tone: 0.9, shade: 0.4, rim: 0.5, texture: 'weave', seed: sd(), cast: 0.4 });
  } else {
    for (const x of [-36, 0, 36]) add({ name: 'Girder', type: 'path', pts: rrect(x - 1.6, yb, x + 1.6, 0, 0.4), soft: false, ramp: M, tone: 1.1, shade: 0.5, rim: 0.4 });
    add({ name: 'Girder', type: 'line', pts: [[-36, -2], [0, yb + 2], [36, -2]], ramp: M, tone: 1.3, w: 1.2 });
    add({ name: 'Base beam', type: 'path', pts: rrect(-44, -3, 44, 0, 0.6), soft: false, ramp: M, tone: 1.3, shade: 0.4 });
  }
  add({ name: 'Frame', type: 'path', pts: rrect(-W - 2, yt - 2, W + 2, yb - 0.6, 2.4), soft: false, ramp: M, tone: 0.75, shade: 0.5, rim: 0.55, gloss: 0.25, cast: 0.35 });
  const bd = add({ name: 'Advert', type: 'path', pts: rrect(-W, yt, W, yb - 2.6, 1.2), soft: false, ramp: Bg, tone: night ? 0.1 : 0.35, shade: night ? 0.15 : 0.35, rim: 0.3 });
  const ink = pick(pal, ad.bg === 'paint' || ad.bg === 'paint3' ? 'letter' : 'ink2', ad.bg === 'paint' || ad.bg === 'paint3' ? 'cream' : 'indigo');
  pict(add, ad.pict, -W + 21, (yt + yb) / 2 - 1, 32, { ramp: 'cream', ramp2: pick(pal, 'paint', 'coral'), ramp3: pick(pal, 'paint2', 'butter'), back: Bg, backTone: night ? 0.1 : 0.35, tone: 0.35, clip: bd.id });
  const size = min(13, 46 / max(1, textWidth(ad.word, 1)));
  word(add, ad.word, W - 25, (yt + yb) / 2 - 1, size, { ramp: ink, tone: ink === 'cream' ? 0.05 : 1.2, w: size * 0.2, slant: 0.12, clip: bd.id });
  add({ name: 'Burst', type: 'path', pts: starPts(W - 8, yt + 7, 6.4, 4, 8, -90), soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.25, shade: 0.3, rim: 0.4, cast: 0.3 });
  // its lamps
  for (const x of [-24, 24]) {
    add({ name: 'Lamp arm', type: 'line', pts: [[x, yt - 2], [x, yt - 7], [x + 3, yt - 10]], ramp: M, tone: 1, w: 1.1 });
    add({ name: 'Lamp', type: 'path', pts: turnPts(rrect(x + 1, yt - 13, x + 8, yt - 9, 1.6), 24, x + 4, yt - 11), soft: false, ramp: M, tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.4, cast: 0.3 });
  }
  if (o.season === 'winter') snowOn(add, r, [[-W - 2, yt - 2], [-W / 2, yt - 2.4], [0, yt - 2.6], [W / 2, yt - 2.4], [W + 2, yt - 2]], { ramp: pick(pal, 'snow', 'cream'), th: 2.4, drips: 2 });
  if (night) {
    for (const x of [-20, 28]) add({ name: 'Lamp beam', type: 'path', pts: [[x + 2, yt - 9], [x + 6, yt - 8], [x + 14, yt + 24], [x - 10, yt + 24]], color: '#fff2c8', flat: true, alpha: 0.2, blur: 3, outline: false });
    data.glow = [glowAt(0, (yt + yb) / 2, 110, '#fff2c8', 0.4, 0)];
  }
  return finish(data, { tags: ['advert', 'silly', 'read'] });
}

// A phone booth: a domed roof with its lettered band, glass panes on its door, the phone inside. Night: lit.
export function phoneBooth(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint', 'coral');
  const { data, add, r } = start(seed, q.name ?? 'Phone booth', { cat: 'Booths', main: C, accent: 'cream' });
  const night = o.night;
  add({ name: 'Plinth', type: 'path', pts: rrect(-13, -3.4, 13, 0, 1), soft: false, ramp: pick(pal, 'stone', 'stone'), tone: 0.9, shade: 0.5, rim: 0.4 });
  add({ name: 'Booth', type: 'path', pts: rrect(-11.6, -66, 11.6, -3, 1.6), soft: false, ramp: C, tone: 0.8, shade: 0.6, rim: 0.5, gloss: 0.3 });
  add({ name: 'Sign band', type: 'path', pts: rrect(-10, -63.6, 10, -58, 0.8), soft: false, ...(night ? { color: '#fff6e0' } : { ramp: 'cream', tone: 0.15 }), shade: 0.3, rim: 0.3 });
  word(add, q.word ?? 'PHONE', 0, -60.8, 3.4, { ramp: 'iron', tone: 1.6, w: 0.7 });
  add({ name: 'Roof', type: 'path', pts: [[-13, -65.4], [-12, -69], [-6, -72.4], [0, -73.4], [6, -72.4], [12, -69], [13, -65.4]], sharp: [0, 6], ramp: C, tone: 0.65, shade: 0.5, rim: 0.55, gloss: 0.4, cast: 0.45 });
  const g = glass(add, rrect(-8.6, -55, 8.6, -14, 0.8), { ramp: pick(pal, 'glass', 'sky'), night, tone: 0.6, name: 'Door glass' });
  add({ name: 'Phone', type: 'path', pts: rrect(-4, -42, 4, -32, 1.2), soft: false, ramp: 'iron', tone: 1.3, shade: 0.4, rim: 0.3, clip: g.id });
  add({ name: 'Receiver', type: 'path', pts: capsule(-5.4, -45, 5.4, -42.2), ramp: 'iron', tone: 1.1, shade: 0.4, rim: 0.4, clip: g.id });
  for (const y of [-41.4, -27.8]) add({ name: 'Glazing bar', type: 'line', pts: [[-8.6, y], [8.6, y]], ramp: C, tone: 0.9, w: 1.6, clip: g.id });
  add({ name: 'Glazing bar', type: 'line', pts: [[0, -55], [0, -14]], ramp: C, tone: 0.9, w: 1.4, clip: g.id });
  add({ name: 'Handle', type: 'path', pts: rrect(6.4, -36, 8.2, -28, 0.8), soft: false, ramp: 'brass', tone: 0.5, gloss: 0.6, cast: 0.4 });
  add({ name: 'Kick panel', type: 'path', pts: rrect(-8.6, -12, 8.6, -5, 1), soft: false, ramp: C, tone: 1.15, shade: 0.4, rim: 0.3, edge: 0.3 });
  if (o.season === 'winter') snowOn(add, r, [[-13, -65.8], [-6, -73], [0, -74], [6, -73], [13, -65.8]], { ramp: pick(pal, 'snow', 'cream'), th: 2.4 });
  if (night) {
    halo(add, 0, -40, 16, '#fff0c8', 0.8);
    data.glow = [glowAt(0, -40, 64, '#fff0c8', 0.38, 0)];
  }
  return finish(data, { tags: ['call', 'booth'] });
}

// A news kiosk: a little hut with its roof sign, papers stacked on the counter, magazines on its front. Night: its
// hatch lit.
export function newsKiosk(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint3', 'sky');
  const { data, add, r, sd } = start(seed, q.name ?? 'News kiosk', { cat: 'Kiosks', main: C, accent: 'cream' });
  const night = o.night;
  add({ name: 'Hut', type: 'path', pts: rrect(-26, -52, 26, 0, 2), soft: false, ramp: C, tone: 0.85, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd() });
  add({ name: 'Hatch', type: 'path', pts: rrect(-21, -44, 21, -24, 1.4), soft: false, ...(night ? { color: '#ffe9c0' } : { ramp: C, tone: 2.6 }), shade: 0.3 });
  add({ name: 'Counter', type: 'path', pts: rrect(-23, -25, 23, -21.6, 0.8), soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 0.6, shade: 0.4, rim: 0.5, texture: 'grain', seed: sd(), cast: 0.45 });
  for (const [x, h] of [[-14, 7], [-4, 5], [10, 8]]) add({ name: 'Papers', type: 'path', pts: rrect(x - 4.4, -25 - h, x + 4.4, -25, 0.6), soft: false, ramp: 'paper', tone: 0.2, shade: 0.4, rim: 0.4, texture: 'stripes', seed: sd(), cast: 0.35 });
  const cols = [pick(pal, 'paint', 'coral'), pick(pal, 'paint2', 'butter'), pick(pal, 'bloom', 'rose'), pick(pal, 'paint3', 'sky')];
  [-18, -7, 4, 15].forEach((x, i) => {
    const m = add({ name: 'Magazine', type: 'path', pts: turnPts(rrect(x - 4.2, -19, x + 4.2, -8, 0.6), (i % 2 ? 4 : -4), x, -13), soft: false, ramp: cols[i], tone: 0.45, shade: 0.4, rim: 0.4, cast: 0.35 });
    void m;
    add({ name: 'Cover', type: 'path', pts: turnPts(rrect(x - 2.6, -16, x + 2.6, -11.6, 0.4), (i % 2 ? 4 : -4), x, -13), soft: false, ramp: 'cream', tone: 0.15, shade: 0.3 });
  });
  add({ name: 'Rail', type: 'line', pts: [[-23, -7], [23, -7]], ramp: pick(pal, 'metal', 'iron'), tone: 1, w: 1.2 });
  add({ name: 'Roof', type: 'path', pts: [[-31, -50], [31, -50], [28, -58], [-28, -58]], soft: false, ramp: pick(pal, 'paint', 'coral'), tone: 0.7, shade: 0.5, rim: 0.55, cast: 0.45 });
  add({ name: 'Roof sign', type: 'path', pts: rrect(-15, -68, 15, -58.6, 1.6), soft: false, ...(night ? { color: '#fff6e0' } : { ramp: 'cream', tone: 0.15 }), shade: 0.4, rim: 0.5, cast: 0.3 });
  word(add, q.word ?? 'NEWS', 0, -63.3, 5.4, { ramp: C, tone: 1, w: 1 });
  if (o.season === 'winter') snowOn(add, r, [[-28, -58.2], [-14, -68.4], [14, -68.4], [28, -58.2]], { ramp: pick(pal, 'snow', 'cream'), th: 2.2 });
  if (night) {
    halo(add, 0, -34, 20, '#ffe9c0', 0.8);
    data.glow = [glowAt(0, -34, 80, '#ffe6b8', 0.4, 0.03)];
  }
  return finish(data, { tags: ['news', 'shop', 'read'] });
}

// A neon sign hanging in a window on two chains (it swings a little): a word and a little picture in glowing tubes.
// By day the tubes are pale; at night they glow.
export function neonSign(seed, q, o, pal) {
  const N = pick(pal, q.neon ?? 'neon', 'rose');
  const N2 = pick(pal, q.neon2 ?? 'neon2', 'sky');
  const B = pick(pal, 'board', 'night');
  const { data, add, r } = start(seed, q.name ?? 'Neon sign', { cat: 'Signs', rests: 'hang', main: B, accent: N });
  const night = o.night;
  const text = q.word ?? 'OPEN';
  const tw = textWidth(text, 8);
  const w = tw / 2 + 15;
  for (const x of [-w + 6, w - 6]) add({ name: 'Chain', type: 'line', pts: [[x, 0], [x, 7]], ramp: pick(pal, 'metal', 'iron'), tone: 1.2, w: 0.7 });
  add({ name: 'Backing', type: 'path', pts: rrect(-w, 6, w, 26, 4), soft: false, ramp: B, tone: 1.6, shade: 0.4, rim: 0.4, gloss: 0.15 });
  add({ name: 'Frame', type: 'line', pts: [...rrect(-w + 1.6, 7.6, w - 1.6, 24.4, 3), [-w + 1.6, 10.6]], soft: false, ramp: B, tone: 0.9, w: 0.7 });
  add({ name: 'Transformer', type: 'path', pts: rrect(w - 9, 2.6, w - 3, 6.4, 0.8), soft: false, ramp: pick(pal, 'metal', 'iron'), tone: 1, shade: 0.4, rim: 0.4 });
  add({ name: 'Cable', type: 'line', pts: [[w - 6, 2.6], [w - 4, -0.6], [w - 1, 0]], ramp: 'iron', tone: 1.4, w: 0.6 });
  const nc = night ? { color: '#fff0fa' } : { ramp: N, tone: 0.45 };
  const glowC = q.glow ?? '#ff8ad8';
  word(add, text, 6, 16, 8, { ...nc, w: 1.7 });
  const px = -w + 9;
  const mark = q.mark ?? 'heart';
  if (mark === 'heart') {
    const hp = heartPts(px, 16.4, 9);
    add({ name: 'Tube heart', type: 'line', pts: [...hp, hp[0]], sharp: [0, 8, 16], ...(night ? { color: '#fff4fe' } : { ramp: N2, tone: 0.45 }), w: 1.5 });
  }
  else add({ name: 'Tube star', type: 'line', pts: [...starPts(px, 16, 5, 2.2, 5, -90), starPts(px, 16, 5, 2.2, 5, -90)[0]], soft: false, ...(night ? { color: '#f4fbff' } : { ramp: N2, tone: 0.45 }), w: 1.4 });
  if (night) {
    add({ name: 'Neon glow', type: 'path', pts: rrect(-w - 3, 4, w + 3, 28, 7), color: glowC, flat: true, alpha: 0.3, blur: 3.4, outline: false });
    halo(add, 4, 16, 18, glowC, 1);
    data.glow = [glowAt(0, 16, 70, glowC, 0.45, 0.12)];
  }
  void r;
  return finish(data, { moves: { kind: 'pendulum', pivot: [0, 0], len: 14, period: 1.2, amount: 0.25 }, tags: ['sign', 'neon', 'shop'] });
}

// A hanging shop sign on a wall bracket (it swings): a board with a little picture.
export function hangingSign(seed, q, o, pal) {
  const Sg = pick(pal, q.sign ?? 'sign', 'leaf');
  const M = pick(pal, 'metal', 'iron');
  const { data, add, r } = start(seed, q.name ?? 'Hanging sign', { cat: 'Signs', rests: 'wall', main: Sg, accent: M });
  add({ name: 'Wall plate', type: 'path', pts: rrect(-2, -40, 2, -30, 1), soft: false, ramp: M, tone: 1, shade: 0.4, rim: 0.4 });
  add({ name: 'Bracket', type: 'line', pts: [[0, -37], [26, -37]], ramp: M, tone: 1, w: 1.6 });
  add({ name: 'Scroll', type: 'line', pts: [[0, -31], [6, -32.4], [10, -35.6], [12, -36.6], [14, -35.4], [13.2, -33.6], [11.6, -34]], ramp: M, tone: 1.1, w: 1.1 });
  add({ name: 'Finial', type: 'ellipse', e: { cx: 27, cy: -37, rx: 1.5, ry: 1.5 }, ramp: M, tone: 0.8, gloss: 0.4 });
  const n0 = data.shapes.length;
  for (const x of [8, 22]) add({ name: 'Ring', type: 'line', pts: arc(x, -35, 1.2, 1.6, 0, 360, 8), ramp: M, tone: 1.2, w: 0.7 });
  const shape = q.shape ?? 'round';
  const b = shape === 'round' ? add({ name: 'Sign board', type: 'ellipse', e: { cx: 15, cy: -22, rx: 11, ry: 11 }, ramp: Sg, tone: 0.65, shade: 0.55, rim: 0.5, gloss: 0.25, cast: 0.4 })
    : add({ name: 'Sign board', type: 'path', pts: shape === 'shield' ? [[4, -33.4], [26, -33.4], [26, -20], [15, -10], [4, -20]] : rrect(4, -33.4, 26, -12, 2.4), soft: shape === 'shield' ? undefined : false, sharp: shape === 'shield' ? [0, 1, 3] : undefined, ramp: Sg, tone: 0.65, shade: 0.55, rim: 0.5, gloss: 0.25, cast: 0.4 });
  add({ name: 'Border', type: 'line', pts: shape === 'round' ? arc(15, -22, 9, 9, 0, 360, 18) : shape === 'shield' ? [[6, -31.4], [24, -31.4], [24, -20.6], [15, -12.4], [6, -20.6], [6, -31.4]] : [...rrect(6, -31.4, 24, -14, 1.6), [6, -29.8]], soft: shape === 'round' ? undefined : false, ramp: pick(pal, 'letter', 'cream'), tone: 0.2, w: 0.7, clip: b.id });
  pict(add, q.mark ?? 'cup', 15, -22.4, 11, { ramp: pick(pal, 'letter', 'cream'), ramp2: pick(pal, 'paint', 'coral'), ramp3: pick(pal, 'paint2', 'butter'), tone: 0.15, back: Sg, backTone: 0.65 });
  const parts = data.shapes.slice(n0).map((s) => s.id);
  if (o.season === 'winter') snowOn(add, r, [[0, -37.6], [13, -38], [26, -37.6]], { ramp: pick(pal, 'snow', 'cream'), th: 1.4, drips: 0 });
  return finish(data, { moves: { kind: 'pendulum', pivot: [15, -36], parts, len: 18, period: 1.4 }, tags: ['sign', 'shop'] });
}

// String lights between two hooks (they hang): a sagging wire, round bulbs; lit at night (each bulb its glow).
export function stringLights(seed, q, o, pal) {
  const { data, add, r } = start(seed, q.name ?? 'String lights', { cat: 'Lights', rests: 'hang', main: pick(pal, 'metal', 'iron'), accent: 'butter' });
  const w = round(q.w ?? 96);
  const sag = q.sag ?? 12;
  const n = round(q.n ?? 7);
  const night = o.night;
  const wire = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return [-w / 2 + t * w, sin(PI * t) * sag];
  });
  add({ name: 'Wire', type: 'line', pts: wire, ramp: pick(pal, 'metal', 'iron'), tone: 1.4, w: 0.8 });
  const cols = q.colours ? [pick(pal, 'paint', 'coral'), pick(pal, 'paint2', 'butter'), pick(pal, 'paint3', 'sky'), pick(pal, 'bloom', 'rose')] : ['butter'];
  const glowC = ['#ffe9a8', '#ffd0c0', '#d0ecff', '#ffd4ea'];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = -w / 2 + t * w;
    const y = sin(PI * t) * sag;
    const c = cols[i % cols.length];
    add({ name: 'Socket', type: 'path', pts: rrect(x - 1, y - 0.4, x + 1, y + 1.6, 0.4), soft: false, ramp: pick(pal, 'metal', 'iron'), tone: 1.2 });
    add({ name: 'Bulb', type: 'path', pts: [[x, y + 1.4], [x - 2, y + 3.4], [x - 2, y + 5], [x, y + 6.6], [x + 2, y + 5], [x + 2, y + 3.4]], ...(night ? { color: '#fffaf0' } : { ramp: c, tone: 0.35 }), shade: 0.3, rim: 0.3, gloss: 0.6 });
    if (night) add({ name: 'Bulb glow', type: 'ellipse', e: { cx: x, cy: y + 4, rx: 6, ry: 6 }, color: q.colours ? glowC[i % glowC.length] : glowC[0], flat: true, alpha: 0.4, blur: 2.4, outline: false });
  }
  void r;
  if (night) data.glow = [glowAt(0, sag, w * 0.7, '#ffe9b0', 0.3, 0.05)];
  return finish(data, { moves: { kind: 'rope', pivot: [0, 0], len: sag, period: 1.8, amount: 0.15 }, tags: ['lights', 'festive'] });
}
// Bunting between two hooks (it hangs): a sagging string of pennants in turns of the theme's colours.
export function bunting(seed, q, o, pal) {
  const { data, add, r } = start(seed, q.name ?? 'Bunting', { cat: 'Lights', rests: 'hang', main: pick(pal, 'cloth', 'coral'), accent: 'cream' });
  const w = round(q.w ?? 96);
  const sag = q.sag ?? 10;
  const n = round(q.n ?? 8);
  const line = Array.from({ length: 13 }, (_, i) => [-w / 2 + (i / 12) * w, sin(PI * (i / 12)) * sag]);
  add({ name: 'String', type: 'line', pts: line, ramp: 'cream', tone: 1.2, w: 0.8 });
  const cols = [pick(pal, 'cloth', 'coral'), pick(pal, 'paint2', 'butter'), pick(pal, 'paint3', 'sky'), pick(pal, 'bloom', 'rose')];
  for (let i = 0; i < n; i++) {
    const t0 = (i + 0.1) / n;
    const t1 = (i + 0.9) / n;
    const a = [-w / 2 + t0 * w, sin(PI * t0) * sag];
    const b = [-w / 2 + t1 * w, sin(PI * t1) * sag];
    const tip = [(a[0] + b[0]) / 2 + r.range(-0.6, 0.6), (a[1] + b[1]) / 2 + 10];
    add({ name: 'Pennant', type: 'path', pts: [a, b, tip], soft: false, ramp: cols[i % cols.length], tone: 0.55, shade: 0.5, rim: 0.4, texture: 'folds', seed: i + 3 });
  }
  for (const sx of [-1, 1]) {
    add({ name: 'Hook', type: 'line', pts: arc(sx * w / 2, -1.4, 1.4, 1.6, 0, 360, 8), ramp: pick(pal, 'metal', 'iron'), tone: 1.1, w: 0.8 });
    add({ name: 'Bow', type: 'path', pts: [[sx * w / 2, 1], [sx * w / 2 - 3, -0.6], [sx * w / 2 - 2.6, 3.2], [sx * w / 2, 1.4], [sx * w / 2 + 2.6, 3.2], [sx * w / 2 + 3, -0.6]], sharp: [0, 3], ramp: cols[1], tone: 0.5, shade: 0.4, rim: 0.4 });
  }
  return finish(data, { moves: { kind: 'rope', pivot: [0, 0], len: sag, period: 1.6, amount: 0.12 }, tags: ['festive', 'party'] });
}

// ---------- rooftops ----------
// A rooftop water tower: a wooden tank with metal hoops on four legs (two in front, two behind, cross braces), a
// cone roof, a ladder up its side. Night: a little red light on top.
export function waterTower(seed, q, o, pal) {
  const W = pick(pal, 'wood', 'oak');
  const M = pick(pal, 'metal', 'iron');
  const { data, add, r, sd } = start(seed, q.name ?? 'Water tower', { cat: 'Rooftop', main: W, accent: M });
  const night = o.night;
  const h = round(q.h ?? 38);
  const rr = round(q.w ?? 17);
  for (const x of [-rr * 0.55, rr * 0.55]) add({ name: 'Back leg', type: 'path', pts: rrect(x - 1, -h, x + 1, 0, 0.4), soft: false, ramp: M, tone: 1.8, shade: 0.3 });
  add({ name: 'Brace', type: 'line', pts: [[-rr * 0.85, -3], [rr * 0.85, -h + 3]], ramp: M, tone: 1.5, w: 0.9 });
  add({ name: 'Brace', type: 'line', pts: [[rr * 0.85, -3], [-rr * 0.85, -h + 3]], ramp: M, tone: 1.5, w: 0.9 });
  for (const x of [-rr * 0.9, rr * 0.9]) add({ name: 'Leg', type: 'path', pts: [[x - 1.4, 0], [x * 0.92 - 1.4, -h], [x * 0.92 + 1.4, -h], [x + 1.4, 0]], soft: false, ramp: M, tone: 1.05, shade: 0.55, rim: 0.45, gloss: 0.2 });
  add({ name: 'Platform', type: 'path', pts: rrect(-rr - 3, -h - 2.4, rr + 3, -h + 0.6, 0.6), soft: false, ramp: W, tone: 1.1, shade: 0.45, rim: 0.4, texture: 'grain', seed: sd(), cast: 0.35 });
  const top = -h - 2.4 - rr * 1.7;
  const tank = add({ name: 'Tank', type: 'path', pts: [[-rr, -h - 2.4], [-rr * 1.02, top + 2], [rr * 1.02, top + 2], [rr, -h - 2.4]], soft: false, ramp: W, tone: 0.85, shade: 0.6, rim: 0.45, texture: 'grain', seed: sd() });
  for (const t of [0.22, 0.55, 0.85]) add({ name: 'Hoop', type: 'line', pts: [[-rr * 1.05, lerp(-h - 2.4, top + 2, t)], [rr * 1.05, lerp(-h - 2.4, top + 2, t)]], ramp: M, tone: 1.1, w: 1.1, clip: tank.id });
  add({ name: 'Roof', type: 'path', pts: [[-rr - 2.4, top + 2.6], [0, top - rr * 0.7], [rr + 2.4, top + 2.6]], sharp: [0, 2], ramp: pick(pal, 'roof', M), tone: 0.8, shade: 0.6, rim: 0.5, texture: 'tiles', seed: sd(), cast: 0.45 });
  add({ name: 'Hatch', type: 'path', pts: rrect(-3, top - rr * 0.25, 3, top + 0.8, 0.6), soft: false, ramp: W, tone: 1.3, shade: 0.4, rim: 0.3 });
  add({ name: 'Ladder', type: 'path', pts: rrect(rr * 0.4, top + 4, rr * 0.4 + 4, 0, 0.4), soft: false, ramp: M, tone: 1.2, shade: 0.3, rim: 0.3, texture: 'stripes', seed: sd(), alpha: 0.95 });
  add({ name: 'Finial', type: 'ellipse', e: { cx: 0, cy: top - rr * 0.72, rx: 1.4, ry: 1.4 }, ...(night ? { color: '#ff9a8a', flat: true } : { ramp: pick(pal, 'paint', 'coral'), tone: 0.5 }), gloss: 0.5 });
  if (o.season === 'winter') snowOn(add, r, [[-rr - 2.4, top + 2.2], [-rr / 2, top - rr * 0.32], [0, top - rr * 0.68], [rr / 2, top - rr * 0.32], [rr + 2.4, top + 2.2]], { ramp: pick(pal, 'snow', 'cream'), th: 2.2 });
  if (night) {
    halo(add, 0, top - rr * 0.72, 7, '#ff9a8a', 1);
    data.glow = [glowAt(0, top - rr * 0.72, 30, '#ff8a7a', 0.4, 0.3)];
  }
  return finish(data, { tags: ['rooftop', 'water', 'landmark'] });
}
// A chimney with its pots and an aerial (fishbone), a satellite dish, or both. The aerial sways in the wind.
export function chimneyAerial(seed, q, o, pal) {
  const Bk = pick(pal, 'brick', 'peach');
  const M = pick(pal, 'steel', 'slate');
  const kind = q.kind ?? 'aerial';
  const { data, add, r, sd } = start(seed, q.name ?? 'Chimney with aerial', { cat: 'Rooftop', main: Bk, accent: M });
  add({ name: 'Chimney', type: 'path', pts: rrect(-11, -30, 11, 0, 1), soft: false, ramp: Bk, tone: 0.9, shade: 0.6, rim: 0.4, texture: 'bricks', seed: sd() });
  add({ name: 'Chimney cap', type: 'path', pts: rrect(-13, -34, 13, -29.4, 1), soft: false, ramp: pick(pal, 'stone', 'stone'), tone: 0.6, shade: 0.45, rim: 0.55, cast: 0.45 });
  for (const [x, h] of [[-6.5, 7], [6, 5]]) {
    add({ name: 'Chimney pot', type: 'path', pts: [[x - 3, -34], [x - 2.4, -34 - h], [x - 3.2, -35 - h], [x + 3.2, -35 - h], [x + 2.4, -34 - h], [x + 3, -34]], soft: false, ramp: pick(pal, 'pot', 'peach'), tone: 0.7, shade: 0.55, rim: 0.5, cast: 0.35 });
  }
  const n0 = data.shapes.length;
  if (kind === 'aerial' || kind === 'both') {
    const ax = kind === 'both' ? -6.5 : 0;
    add({ name: 'Mast', type: 'line', pts: [[ax + 3, -36], [ax + 3, -76]], ramp: M, tone: 0.9, w: 1.6 });
    for (const [y, half] of [[-70, 10], [-63, 12], [-56, 10.6], [-49, 8]]) add({ name: 'Element', type: 'line', pts: [[ax + 3 - half, y + 1.4], [ax + 3, y], [ax + 3 + half, y + 1.4]], ramp: M, tone: 0.8, w: 1.2 });
    add({ name: 'Mast tip', type: 'ellipse', e: { cx: ax + 3, cy: -77, rx: 1.4, ry: 1.4 }, ramp: pick(pal, 'paint', 'coral'), tone: 0.5, gloss: 0.5 });
  }
  const parts = data.shapes.slice(n0).map((s) => s.id);
  if (kind === 'dish' || kind === 'both') {
    const dx = kind === 'both' ? 10 : 0;
    add({ name: 'Dish arm', type: 'line', pts: [[dx, -26], [dx + 6, -36]], ramp: M, tone: 1, w: 1.4 });
    add({ name: 'Dish', type: 'path', pts: turnPts([[dx - 2, -36], ...arc(dx + 5, -40, 9, 9, 100, 260, 10)], -30, dx + 4, -38), ramp: 'cream', tone: 0.2, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.4 });
    add({ name: 'Receiver arm', type: 'line', pts: [[dx + 1, -40], [dx + 10, -47]], ramp: M, tone: 1, w: 0.9 });
    add({ name: 'Receiver', type: 'path', pts: rrect(dx + 9, -49, dx + 12.4, -46, 0.8), soft: false, ramp: M, tone: 0.8, gloss: 0.4 });
  }
  if (o.season === 'winter') snowOn(add, r, [[-13, -34], [0, -34.4], [13, -34]], { ramp: pick(pal, 'snow', 'cream'), th: 2.2 });
  return finish(data, { moves: parts.length ? { kind: 'sway', pivot: [0, -36], parts, amount: 0.05, period: 2 } : undefined, tags: ['rooftop', 'chimney'] });
}
