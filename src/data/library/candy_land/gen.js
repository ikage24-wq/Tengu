// Candy land's generators (docs/library.md, pack 8 "Whimsy"): lollipops, gumdrops, frosting hills. Its palette (the
// Colours tool's way: each ramp from one of its sweets' colours, lit warm and shaded cool, a soft ink), its prop
// families (lollipop trees, gumdrop rocks, frosting hills, candy-cane fences, cotton-candy trees, candy flowers and
// grass, candy mushrooms, gumball lamps, chocolate benches, wrapped sweets, rock-candy crystals, marshmallows, a
// barley-sugar arch, a cookie signpost, jelly pools), its background sets and its effects. Every draft a pure
// function of its seed (never Math.random); SAVED lists the drafts kept as the theme's props.
import { propFamily, paletteOf, rngOf, oval, arc, rrect, topRound, dome, spine, ribbonOf, spiral, star, heart, puffs, scallops, dripEdge, wave, rod, tuft, rosette, blob, shift, turn, flipX, snowCap, glint, sprinkles, stripesIn, bow, glowAt, lerp, clamp, r1, DEG, TAU } from './kit.js';
import { ridgeTop, wavesOf, stripUnder, bandUnder, topAt, placesAlong, wrapEach, peaksTop, capsOf, cloudShape, layerOf, lightsOf, skyOf } from './kitbg.js';
import { builder } from './kit.js';
import { fx, drift, emit, burst, glyph, glow, ring, sparkles, swirl, halo, orbit, ripples, puffsL } from './kitfx.js';

const T = 'candy_land';
const { cos, sin, abs, min, max, round, PI } = Math;

export const PALETTE = paletteOf('candy', {
  pink: '#ff8cc6',
  berry: '#ee4a78',
  mint: '#6fd8bc',
  apple: '#a6d860',
  sky: '#7cc8ff',
  lemon: '#ffdc5a',
  grape: '#b088ec',
  caramel: '#e09848',
  cocoa: '#9c5c48',
  icing: { c: '#fff0f4', light: true, s: 0.4, l: 0.86 },
});
const HEADS = ['candy_pink', 'candy_sky', 'candy_lemon', 'candy_grape', 'candy_mint'];
// (autumn is toffee time: the greens and blues go caramel and grape; winter is sugar snow)
const AUTUMN = { candy_mint: 'candy_caramel', candy_apple: 'candy_caramel', candy_sky: 'candy_grape', candy_pink: 'candy_berry', candy_lemon: 'candy_caramel', candy_grape: 'candy_berry' };
const inSeason = (ramp, o) => (o.season === 'autumn' ? AUTUMN[ramp] ?? ramp : ramp);
const grassOf = (o) => (o.season === 'winter' ? 'candy_icing' : o.season === 'autumn' ? 'candy_caramel' : 'candy_apple');

// ---------- shared little parts ----------
// A striped stick from (x0, y0) to (x1, y1): white candy with diagonal stripes (cane), a two-colour twist, or a
// baked pretzel stick. Returns the stick's id.
function stick(B, x0, y0, x1, y1, w, kind, stripe = 'candy_berry') {
  if (kind === 'pretzel') {
    const id = B.path('Pretzel stick', rod(x0, y0, x1, y1, w), { ramp: 'candy_caramel', tone: 1.1, shade: 0.55, rim: 0.45, texture: 'grain', seed: 3 });
    for (const t of [0.3, 0.62]) B.path('Salt glint', glint(lerp(x0, x1, t) - w * 0.15, lerp(y0, y1, t), 1.3), { color: '#fffaf0', flat: true, outline: false });
    return id;
  }
  const id = B.path(kind === 'twist' ? 'Twisted stick' : 'Candy stick', rod(x0, y0, x1, y1, w), { ramp: kind === 'twist' ? stripe : 'candy_icing', tone: kind === 'twist' ? 1.6 : 0.5, shade: 0.55, rim: 0.5, gloss: 0.25 });
  const bx = [min(x0, x1) - w, min(y0, y1) - w, max(x0, x1) + w, max(y0, y1) + w];
  stripesIn(B, id, bx, { bw: w * 0.5, gap: w * 1.25, ang: -28, ramp: kind === 'twist' ? 'candy_icing' : stripe, tone: kind === 'twist' ? 0.4 : 1.1 });
  return id;
}
// A little candy blossom (spring): five round petals and a lemon heart.
function blossom(B, x, y, r, ramp = 'candy_pink') {
  B.path('Candy blossom', rosette(x, y, r, r * 0.45, 5, -90, 1, 0.75), { ramp, tone: 0.6, shade: 0.3, rim: 0.4, gloss: 0.3 });
  B.ell('Blossom heart', x, y, r * 0.34, r * 0.34, { ramp: 'candy_lemon', tone: 0.6, gloss: 0.4, outline: false });
}
// A lollipop's round candy (or heart, or star) at (x, y), R across, with its swirl. Returns the head's id.
function lollyHead(B, x, y, R, kind, ramp, r, o) {
  let id;
  // (its thickness first: the candy's edge, a little below and right, away from the light)
  const ex = R * 0.06;
  const ey = R * 0.1;
  if (kind === 'heart') B.path('Candy edge', heart(x + ex, y + ey, R * 2.1, R * 1.9), { ramp, tone: 2, shade: 0.4 });
  else if (kind === 'star') B.path('Candy edge', star(x + ex, y + ey, R * 1.12, R * 0.66, 5, -90), { ramp, tone: 2, shade: 0.4 });
  else B.ell('Candy edge', x + ex, y + ey, R, R, { ramp, tone: 2, shade: 0.4 });
  if (kind === 'heart') id = B.path('Heart lolly', heart(x, y, R * 2.1, R * 1.9), { ramp, tone: 0.9, shade: 0.5, rim: 0.55, gloss: 0.5, edge: 0.25 });
  else if (kind === 'star') id = B.path('Star lolly', star(x, y, R * 1.12, R * 0.66, 5, -90), { ramp, tone: 0.9, shade: 0.5, rim: 0.55, gloss: 0.5, edge: 0.25 });
  else id = B.ell('Lolly', x, y, R, R, { ramp, tone: 0.9, shade: 0.5, rim: 0.55, gloss: 0.55, edge: 0.3 });
  if (kind === 'rings') {
    const second = ramp === 'candy_lemon' ? 'candy_pink' : 'candy_lemon';
    [0.74, 0.5, 0.27].forEach((k, i) => B.ell('Candy ring', x, y, R * k, R * k, { ramp: i % 2 ? ramp : i === 0 ? 'candy_icing' : second, tone: i % 2 ? 0.7 : 0.4, shade: 0.35, rim: 0.3, outline: false, clip: id }));
  } else if (kind === 'twirl') {
    const arms = 5;
    for (let i = 0; i < arms; i++) {
      const sp = spiral(x, y, 0.5, R * 1.05, 0.45, (i / arms) * 360, 8);
      B.path('Twirl', ribbonOf(sp, 0.6, R * 0.42), { ramp: 'candy_icing', tone: 0.3, shade: 0.2, outline: false, clip: id });
    }
  } else {
    const turns = kind === 'swirl' ? 2.6 : 1.6;
    B.line('Swirl', spiral(x, y, 0.6, R * 0.86, turns, r() * 360), { ramp: 'candy_icing', tone: 0.15, w: R * 0.2, clip: id });
    B.line('Swirl', spiral(x, y, 1.6, R * 0.95, turns, r() * 360 + 160), { ramp, tone: 2.1, w: R * 0.08, clip: id });
  }
  B.path('Glint', glint(x - R * 0.42, y - R * 0.45, R * 0.2), { color: '#ffffff', flat: true, outline: false });
  if (o.season === 'winter') B.path('Sugar snow', snowCap(arc(x, y - (kind === 'heart' ? R * 0.1 : 0), R * 0.96, R * 0.96, 205, 335, 10), R * 0.2, 7), { ramp: 'candy_icing', tone: 0.15, shade: 0.3, rim: 0.4 });
  return id;
}
// A gumdrop: a sugared dome. Returns its id. `full`: its shaded foot and a shine along its shoulder too.
function gumdrop(B, x, w, h, ramp, seed, o = {}) {
  const y = o.y ?? 0;
  const id = B.path('Gumdrop', dome(x, y, w, h, 0.4), { ramp, tone: 0.9, shade: 0.55, rim: 0.55, gloss: 0.45, texture: 'speckle', seed, cast: o.cast ?? 0.3 });
  if (o.full) {
    B.ell('Gumdrop foot', x, y + h * 0.06, w * 0.56, h * 0.2, { ramp, tone: 1.9, shade: 0.2, outline: false, clip: id, alpha: 0.7 });
    B.line('Shoulder shine', arc(x, y - h * 0.42, w * 0.36, h * 0.46, 205, 250, 5), { color: '#ffffff', w: max(0.8, w * 0.06), alpha: 0.55, clip: id });
  }
  return id;
}
// A jelly bean lying on the ground (a candy pebble).
function jellybean(B, x, y, L, ramp, a = 0) {
  B.path('Jelly bean', turn([[-L / 2, 0], [-L * 0.42, -L * 0.3], [-L * 0.05, -L * 0.36], [L * 0.1, -L * 0.24], [L * 0.42, -L * 0.34], [L / 2, -L * 0.06], [L * 0.3, L * 0.08], [-L * 0.3, L * 0.08]], a).map(([px, py]) => [px + x, py + y]), { ramp, tone: 0.75, shade: 0.5, rim: 0.5, gloss: 0.7, cast: 0.3 });
}

// ---------- the families ----------
const lollitree = propFamily({
  id: 'lollitree', name: 'Lollipop tree', cat: 'Lollipop trees', theme: T,
  spec: { head: ['swirl', 'rings', 'heart', 'star', 'twirl'], heads: [1, 3], stick: ['cane', 'twist', 'pretzel'], height: [58, 88], size: [14, 21], lean: [-5, 5], colour: HEADS },
  seasons: ['spring', 'autumn', 'winter'],
  tags: ['tree', 'lollipop', 'sweet'],
  make(B, q, r, o) {
    const n = round(q.heads) >= 2 ? 3 : 1;
    const R = n === 3 ? q.size * 0.92 : q.size;
    const hx = (q.lean / 60) * q.height;
    const hy = -q.height;
    const ramp = inSeason(q.colour, o);
    const sw = n === 3 ? 5.2 : 4.4;
    // side branches first (behind), then the trunk, the heads, the grass at its foot
    const side = [];
    if (n === 3) {
      for (const d of [-1, 1]) {
        const by = hy * (0.52 + r() * 0.1);
        const ex = d * (R * 1.25 + 4);
        const ey = by - R * 0.55;
        stick(B, d * 0.5 + hx * 0.5, by + 6, ex, ey, sw * 0.7, q.stick === 'pretzel' ? 'pretzel' : 'cane', 'candy_berry');
        side.push([ex, ey, d]);
      }
    }
    stick(B, 0, 0, hx, hy + R * 0.6, sw, q.stick, ramp === 'candy_berry' ? 'candy_grape' : 'candy_berry');
    side.forEach(([ex, ey, d], i) => lollyHead(B, ex, ey, R * 0.58, i ? q.head === 'heart' ? 'swirl' : 'heart' : 'swirl', inSeason(HEADS[(HEADS.indexOf(q.colour) + 1 + i) % HEADS.length], o), r, o));
    lollyHead(B, hx, hy, R, q.head, ramp, r, o);
    bow(B, hx * 0.92, hy + R + 3.2, 10, o.season === 'autumn' ? 'candy_caramel' : 'candy_berry', { cast: 0.25 });
    B.path('Candy grass', tuft(r, 0, 22, 7.5, 5, 0), { ramp: grassOf(o), tone: 1, shade: 0.5, rim: 0.35, gloss: 0.2 });
    if (o.season === 'spring') {
      blossom(B, -8, -4, 3.2, 'candy_pink');
      blossom(B, 6, -6, 2.8, 'candy_sky');
      blossom(B, hx - R * 0.6, hy + R * 0.55, 3.4, 'candy_lemon');
    }
    return { name: `${q.head === 'heart' ? 'Heart' : q.head === 'star' ? 'Star' : q.head === 'rings' ? 'Rainbow' : q.head === 'twirl' ? 'Pinwheel' : 'Swirl'} lollipop ${n === 3 ? 'tree' : 'tree'}`, cat: 'Lollipop trees', main: ramp, accent: 'candy_icing', contact: { w: 36, a: 0.28 }, moves: { kind: 'sway', pivot: [0, 0], amp: 1.2, period: 3.8 }, tags: ['tree', 'lollipop', q.head] };
  },
});

const gumdrops = propFamily({
  id: 'gumdrops', name: 'Gumdrop rocks', cat: 'Gumdrop rocks', theme: T,
  spec: { count: [1, 4], big: [18, 30], extra: ['crystals', 'mint', 'none', 'bite'] },
  seasons: ['winter'],
  tags: ['rock', 'gumdrop', 'sweet'],
  make(B, q, r, o) {
    const n = clamp(round(q.count), 1, 4);
    const cols = ['candy_pink', 'candy_mint', 'candy_lemon', 'candy_grape', 'candy_sky', 'candy_berry'];
    const k0 = r.int(0, cols.length - 1);
    const drops = [{ x: 0, w: q.big, h: q.big * 0.86 }];
    if (n >= 2) drops.push({ x: q.big * 0.62, w: q.big * 0.62, h: q.big * 0.52 });
    if (n >= 3) drops.push({ x: -q.big * 0.6, w: q.big * 0.55, h: q.big * 0.46 });
    if (n >= 4) drops.push({ x: q.big * 0.18, w: q.big * 0.42, h: q.big * 0.34, front: true });
    // (back to front: the biggest behind)
    const ids = [];
    drops.forEach((d, i) => {
      const ramp = cols[(k0 + i * 2) % cols.length];
      const id = gumdrop(B, d.x, d.w, d.h, ramp, 11 + i * 7, { cast: i ? 0.35 : 0, full: true });
      ids.push(id);
      B.path('Sugar glint', glint(d.x - d.w * 0.2, -d.h * 0.72, max(1.4, d.w * 0.07)), { color: '#ffffff', flat: true, outline: false });
      if (o.season === 'winter') B.path('Sugar snow', snowCap(arc(d.x, -d.h * 0.5, d.w * 0.42, d.h * 0.5, 210, 330, 8), max(1.6, d.h * 0.14), 3 + i), { ramp: 'candy_icing', tone: 0.15, shade: 0.3, rim: 0.4 });
    });
    if (q.extra === 'bite') {
      const d = drops[0];
      B.ell('Bite', d.x + d.w * 0.4, -d.h * 0.62, d.w * 0.16, d.h * 0.17, { ramp: cols[k0], tone: 0.15, shade: 0.2, outline: false, clip: ids[0] });
      B.ell('Bite', d.x + d.w * 0.36, -d.h * 0.4, d.w * 0.13, d.h * 0.13, { ramp: cols[k0], tone: 0.15, shade: 0.2, outline: false, clip: ids[0] });
    } else if (q.extra === 'crystals') {
      for (const [x, s] of [[-q.big * 0.85, 1], [q.big * 0.95, 0.8]]) {
        B.path('Sugar crystal', [[x - 2.4 * s, 0], [x - 2.6 * s, -4 * s], [x - 0.6 * s, -7.4 * s], [x + 1.6 * s, -4.6 * s], [x + 2 * s, 0]], { soft: false, ramp: 'candy_icing', tone: 0.2, shade: 0.4, rim: 0.6, gloss: 0.6, cast: 0.3 });
        B.line('Facet', [[x - 0.6 * s, -7], [x - 0.3 * s, -0.6]], { ramp: 'candy_icing', tone: 2, w: 0.5 });
      }
    } else if (q.extra === 'mint') {
      const x = -q.big * 0.15;
      const id = B.ell('Peppermint', x, -2.4, 7.4, 3, { ramp: 'candy_icing', tone: 0.35, shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.35 });
      for (let i = 0; i < 6; i += 2) B.path('Mint stripe', [[x, -2.4], ...arc(x, -2.4, 8, 3.3, i * 60, i * 60 + 38, 3)], { soft: false, ramp: 'candy_berry', tone: 1.1, shade: 0.2, outline: false, clip: id });
    }
    // a jelly bean or two dropped beside them
    jellybean(B, -q.big * 0.78, -1, 6.4, cols[(k0 + 1) % cols.length], -12);
    if (n < 3) jellybean(B, q.big * 0.95, -1, 5.6, cols[(k0 + 3) % cols.length], 18);
    return { name: n === 1 ? 'Big gumdrop' : `Gumdrop rocks (${n})`, cat: 'Gumdrop rocks', main: cols[k0], accent: 'candy_icing', contact: { w: q.big * 1.9, a: 0.26 }, tags: ['rock', 'gumdrop', 'stone', 'sweet'], ...(n === 1 ? { moves: { kind: 'breakable', pieces: 4 } } : {}) };
  },
});

const frostmound = propFamily({
  id: 'frostmound', name: 'Frosting hill', cat: 'Frosting hills', theme: T,
  spec: { w: [64, 92], h: [26, 38], shape: ['dome', 'twin', 'mesa'], sauce: ['cocoa', 'berry', 'caramel', 'none'], topper: ['cherry', 'twirl', 'gumdrop'], frost: ['candy_icing', 'candy_pink', 'candy_mint'] },
  seasons: ['spring', 'winter'],
  tags: ['hill', 'frosting', 'mound'],
  make(B, q, r, o) {
    const W = q.w;
    const H = q.h;
    let body;
    if (q.shape === 'twin') body = [[-W / 2, 0], [-W * 0.46, -H * 0.5], [-W * 0.3, -H * 0.86], [-W * 0.12, -H * 0.7], [0, -H * 0.58], [W * 0.14, -H * 0.86], [W * 0.32, -H], [W * 0.46, -H * 0.56], [W / 2, 0]];
    else if (q.shape === 'mesa') body = [[-W / 2, 0], [-W * 0.44, -H * 0.62], [-W * 0.32, -H * 0.92], [-W * 0.1, -H], [W * 0.18, -H * 0.98], [W * 0.36, -H * 0.9], [W * 0.46, -H * 0.58], [W / 2, 0]];
    else body = dome(0, 0, W, H, 0.15, 12);
    const frost = o.season === 'winter' ? 'candy_icing' : q.frost;
    const id = B.path('Frosting hill', body, { sharp: [0, body.length - 1], ramp: frost, tone: 0.8, shade: 0.55, rim: 0.5, gloss: 0.2, texture: 'folds', seed: 5 });
    // its piped ridges: soft swirls of frosting across it
    for (let i = 0; i < 3; i++) {
      const y = -H * (0.22 + i * 0.22);
      B.line('Piped ridge', [[-W * (0.42 - i * 0.08), y + 2], [-W * 0.15, y - 1.5], [W * 0.1, y + 1.2], [W * (0.4 - i * 0.07), y - 0.5]], { ramp: frost, tone: 2, w: 1.1, clip: id });
    }
    // the sauce over its top, dripping
    let topY = -H;
    let topX = 0;
    if (q.sauce !== 'none') {
      const ramp = `candy_${q.sauce}`;
      const top = body.filter(([, y]) => y < -H * 0.45);
      const ys = top.map(([, y]) => y);
      const x0 = top[0][0];
      const x1 = top[top.length - 1][0];
      const drips = Array.from({ length: 4 }, (_, i) => ({ x: lerp(x0 + 4, x1 - 4, (i + 0.3 + r() * 0.4) / 4), len: 3 + r() * H * 0.22, w: 4 + r() * 2.5 }));
      const sauce = B.path('Sauce', [...top.map(([x, y]) => [x, y - 0.8]), ...dripEdge(x0, x1, max(...ys) + 2, drips, 0.8)], { ramp, tone: 1, shade: 0.5, rim: 0.5, gloss: 0.6, cast: 0.3 });
      sprinkles(B, r, 0, -H * 0.82, W * 0.3, H * 0.12, 7, ['candy_lemon', 'candy_sky', 'candy_icing', 'candy_pink'], { clip: sauce, len: 1.7, w: 1.3 });
    } else {
      sprinkles(B, r, 0, -H * 0.6, W * 0.32, H * 0.25, 9, ['candy_berry', 'candy_sky', 'candy_lemon', 'candy_grape'], { clip: id, len: 1.7, w: 1.3 });
    }
    if (q.shape === 'twin') {
      topX = W * 0.3;
      topY = -H;
    } else if (q.shape === 'mesa') {
      topX = -W * 0.08;
      topY = -H;
    }
    if (q.topper === 'cherry') {
      B.line('Cherry stem', [[topX + 1, topY - 6], [topX + 2.5, topY - 11], [topX + 5.5, topY - 13.5]], { ramp: 'candy_apple', tone: 2.2, w: 1.1 });
      B.ell('Cherry', topX, topY - 4.6, 5, 4.6, { ramp: 'candy_berry', tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.8, cast: 0.35 });
    } else if (q.topper === 'twirl') {
      const c = o.season === 'winter' ? 'candy_icing' : 'candy_pink';
      [[9, 4.4, 0], [6.6, 3.8, -3.6], [4.2, 3.2, -6.8]].forEach(([w, h, dy], i) => B.ell('Piped twirl', topX + (i % 2 ? 0.8 : -0.4), topY - 2 + dy, w, h, { ramp: c, tone: 0.6 + i * 0.1, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 }));
      B.path('Twirl tip', [[topX - 2, topY - 11], [topX + 0.5, topY - 15.5], [topX + 2.2, topY - 11.2]], { ramp: c, tone: 0.6, shade: 0.4, rim: 0.4 });
    } else {
      gumdrop(B, topX, 11, 9.5, 'candy_grape', 21, { y: topY + 1.5, cast: 0.35 });
    }
    // a gumdrop or two at its foot, for scale
    gumdrop(B, W * 0.42, 9, 7.6, 'candy_lemon', 31, { cast: 0.35 });
    if (W > 76) gumdrop(B, -W * 0.38, 7.4, 6.2, 'candy_sky', 33, { cast: 0.35 });
    if (o.season === 'spring') {
      blossom(B, -W * 0.22, -H * 0.3, 3.3, 'candy_pink');
      blossom(B, W * 0.2, -H * 0.25, 2.9, 'candy_lemon');
    }
    if (o.season === 'winter') B.path('Sugar glint', glint(-W * 0.18, -H * 0.62, 2), { color: '#ffffff', flat: true, outline: false });
    return { name: q.shape === 'twin' ? 'Twin frosting hill' : q.shape === 'mesa' ? 'Frosting mesa' : 'Frosting hill', cat: 'Frosting hills', main: frost, accent: q.sauce !== 'none' ? `candy_${q.sauce}` : 'candy_pink', contact: { w: W * 0.95, a: 0.24 }, tags: ['hill', 'frosting', 'mound', 'ground'] };
  },
});

const canefence = propFamily({
  id: 'canefence', name: 'Candy-cane fence', cat: 'Candy-cane fences', theme: T,
  spec: { posts: [2, 4], h: [26, 38], rail: ['licorice', 'ribbon', 'wafer'], stripe: ['candy_berry', 'candy_mint', 'candy_grape'], hook: ['same', 'facing'] },
  seasons: ['winter'],
  tags: ['fence', 'candy cane', 'sweet'],
  make(B, q, r, o) {
    const n = clamp(round(q.posts), 2, 4);
    const gap = 21;
    const xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * gap);
    const H = q.h;
    // the rails behind the canes
    const railY = [-H * 0.36, -H * 0.66];
    if (q.rail === 'wafer') {
      for (const y of railY) B.path('Wafer rail', rrect(xs[0] - 3, y - 2.6, xs[n - 1] + 3, y + 2.6, 1.4), { soft: false, ramp: 'candy_caramel', tone: 0.7, shade: 0.5, rim: 0.45, texture: 'weave', seed: 2 });
    } else if (q.rail === 'ribbon') {
      for (let i = 0; i < n - 1; i++) {
        const a = xs[i];
        const b = xs[i + 1];
        const y = -H * 0.66;
        const sag = 5;
        const top = Array.from({ length: 9 }, (_, k) => [lerp(a, b, k / 8), y + sin((k / 8) * PI) * sag]);
        B.path('Ribbon swag', [...top, ...top.slice().reverse().map(([x, yy]) => [x, yy + 3.2])], { ramp: 'candy_pink', tone: 0.8, shade: 0.4, rim: 0.4, texture: 'folds', seed: 4 + i });
      }
    } else {
      for (const [k, y] of railY.entries()) {
        for (let i = 0; i < n - 1; i++) {
          const a = xs[i];
          const b = xs[i + 1];
          B.line('Licorice rope', Array.from({ length: 7 }, (_, j) => [lerp(a, b, j / 6), y + sin((j / 6) * PI) * (2.4 + k)]), { ramp: 'candy_grape', tone: 2.4, w: 2.3 });
          B.line('Licorice shine', Array.from({ length: 7 }, (_, j) => [lerp(a, b, j / 6), y - 0.5 + sin((j / 6) * PI) * (2.4 + k)]), { ramp: 'candy_grape', tone: 0.6, w: 0.6, alpha: 0.7 });
        }
      }
    }
    xs.forEach((x, i) => {
      const dir = q.hook === 'facing' ? (x < 0 ? 1 : -1) : 1;
      const hr = 4.6;
      // (the hook drawn curling right, then turned round for a cane that faces left)
      const sp = [[0, 0], [0, -H * 0.5], [0, -H + hr], ...arc(hr, -H + hr, hr, hr, 180, 360, 6).slice(1), [hr * 2, -H + hr + 3]].map(([px, py]) => [x + dir * px, py]);
      const id = B.path('Candy cane', ribbonOf(sp, 4.2, 4), { ramp: 'candy_icing', tone: 0.45, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.25 });
      stripesIn(B, id, [x - 8, -H - 4, x + 12, 2], { bw: 2.1, gap: 5.2, ang: dir > 0 ? -32 : 32, ramp: q.stripe, tone: 1.1 });
      B.path('Glint', glint(x - 0.6, -H * 0.5, 1.2), { color: '#ffffff', flat: true, outline: false });
      if (o.season === 'winter') B.path('Sugar snow', snowCap(arc(x + dir * hr, -H + hr, hr + 1.6, hr + 1.6, 215, 325, 6), 1.7, 5 + i), { ramp: 'candy_icing', tone: 0.12, shade: 0.3, rim: 0.4 });
    });
    if (q.rail === 'ribbon') xs.forEach((x) => bow(B, x, -H * 0.66, 7, 'candy_berry'));
    if (o.season === 'winter') B.path('Snow drift', [[xs[0] - 6, 0], [xs[0] - 2, -2.6], [0, -1.6], [xs[n - 1] + 2, -2.8], [xs[n - 1] + 6, 0]], { sharp: [0, 4], ramp: 'candy_icing', tone: 0.2, shade: 0.4, rim: 0.4 });
    return { name: `Candy-cane fence (${q.rail === 'licorice' ? 'licorice rope' : q.rail === 'ribbon' ? 'ribbon swags' : 'wafer rails'})`, cat: 'Candy-cane fences', main: 'candy_icing', accent: q.stripe, contact: { w: (n - 1) * gap + 12, a: 0.22 }, tags: ['fence', 'candy cane', 'border'] };
  },
});

const flosstree = propFamily({
  id: 'flosstree', name: 'Cotton-candy tree', cat: 'Cotton-candy trees', theme: T,
  spec: { kind: ['cone', 'stick', 'bush'], w: [34, 50], colour: ['candy_pink', 'candy_sky', 'candy_grape'], second: ['candy_sky', 'candy_pink', 'candy_lemon', 'none'] },
  seasons: ['spring', 'autumn', 'winter'],
  tags: ['tree', 'cotton candy', 'fluffy'],
  make(B, q, r, o) {
    const W = q.w;
    const c1 = inSeason(q.colour, o);
    const c2 = q.second === 'none' || q.second === q.colour ? null : inSeason(q.second, o);
    let cy;
    if (q.kind === 'bush') {
      cy = -W * 0.32;
    } else {
      const th = q.kind === 'cone' ? W * 1.05 : W * 1.2;
      cy = -th - W * 0.22;
      if (q.kind === 'cone') {
        const cone = [[-1.6, 0], [-W * 0.2, -th], [W * 0.2, -th], [1.6, 0]];
        const id = B.path('Wafer cone', cone, { sharp: [1, 2], ramp: 'candy_caramel', tone: 0.9, shade: 0.55, rim: 0.45, texture: 'weave', seed: 7 });
        B.path('Cone rim', rrect(-W * 0.23, -th - 2, W * 0.23, -th + 2.6, 1.6), { soft: false, ramp: 'candy_caramel', tone: 0.6, shade: 0.4, rim: 0.5, cast: 0.3 });
        void id;
      } else {
        stick(B, 0, 0, 0, -th, 4.4, 'cane', 'candy_sky');
      }
    }
    // the floss: a deeper puff behind, a big soft cloud of it, a second colour swirled in, a few wisps
    B.path('Floss behind', puffs(W * 0.1, cy - W * 0.06, W * 0.44, W * 0.34, 7, 0.28, { seed: 13, rot: 20 }), { ramp: c2 ?? c1, tone: 1.3, shade: 0.45, rim: 0.2, texture: 'folds', seed: 14 });
    const main = puffs(0, cy, W * 0.5, W * 0.4, 8, 0.26, { seed: 3, rot: r() * 40 });
    const fid = B.path('Cotton candy', main, { ramp: c1, tone: 0.5, shade: 0.5, rim: 0.5, texture: 'folds', seed: 6, cast: 0.3 });
    if (c2) B.path('Swirl of floss', puffs(W * 0.12, cy + W * 0.06, W * 0.3, W * 0.24, 6, 0.3, { seed: 5 }), { ramp: c2, tone: 0.45, shade: 0.4, rim: 0.4, texture: 'folds', seed: 8, clip: fid });
    for (let i = 0; i < 3; i++) {
      const a = (-150 + i * 50 + r() * 20) * DEG;
      B.line('Floss wisp', spiral(cos(a) * W * 0.2, cy + sin(a) * W * 0.16, 1, W * 0.12, 0.7, a / DEG, 8), { ramp: c1, tone: 0.1, w: 1.2, clip: fid, alpha: 0.8 });
    }
    B.path('Glint', glint(-W * 0.2, cy - W * 0.2, 2.2), { color: '#ffffff', flat: true, outline: false });
    B.path('Glint', glint(W * 0.26, cy + W * 0.02, 1.5), { color: '#ffffff', flat: true, outline: false });
    // small puffs in front, catching the light
    B.path('Front puff', puffs(-W * 0.22, cy + W * 0.26, W * 0.16, W * 0.12, 5, 0.3, { seed: 15 }), { ramp: c1, tone: 0.3, shade: 0.4, rim: 0.5, texture: 'folds', seed: 16, cast: 0.35 });
    B.path('Front puff', puffs(W * 0.2, cy + W * 0.3, W * 0.13, W * 0.1, 5, 0.3, { seed: 17 }), { ramp: c2 ?? c1, tone: 0.35, shade: 0.4, rim: 0.5, texture: 'folds', seed: 18, cast: 0.35 });
    if (q.kind === 'bush') {
      B.path('Small floss', puffs(-W * 0.42, -W * 0.14, W * 0.2, W * 0.16, 5, 0.3, { seed: 9 }), { ramp: c2 ?? c1, tone: 0.55, shade: 0.45, rim: 0.4, texture: 'folds', seed: 10, cast: 0.35 });
      B.path('Small floss', puffs(W * 0.44, -W * 0.12, W * 0.17, W * 0.13, 5, 0.3, { seed: 11 }), { ramp: c1, tone: 0.6, shade: 0.45, rim: 0.4, texture: 'folds', seed: 12, cast: 0.35 });
    }
    if (o.season === 'winter') B.path('Sugar snow', snowCap(arc(0, cy, W * 0.5, W * 0.42, 205, 335, 10), 2.6, 9), { ramp: 'candy_icing', tone: 0.1, shade: 0.3, rim: 0.4 });
    if (o.season === 'spring') {
      blossom(B, -W * 0.18, cy + W * 0.12, 3, 'candy_lemon');
      blossom(B, W * 0.24, cy - W * 0.1, 2.8, 'candy_icing');
      blossom(B, W * 0.02, cy - W * 0.3, 2.6, 'candy_lemon');
    }
    B.path('Candy grass', tuft(r, 0, q.kind === 'bush' ? W * 0.7 : 18, 6, q.kind === 'bush' ? 7 : 5, 0), { ramp: grassOf(o), tone: 1, shade: 0.5, rim: 0.3 });
    return { name: q.kind === 'bush' ? 'Cotton-candy bush' : q.kind === 'cone' ? 'Cotton-candy cone tree' : 'Cotton-candy tree', cat: 'Cotton-candy trees', main: c1, accent: c2 ?? 'candy_icing', contact: { w: W * 0.8, a: 0.24 }, moves: { kind: 'bend', amp: q.kind === 'bush' ? 3 : 2, stiff: 0.6 }, tags: ['tree', 'cotton candy', 'fluffy', q.kind === 'bush' ? 'bush' : 'tree'] };
  },
});

const candyflowers = propFamily({
  id: 'candyflowers', name: 'Candy flowers', cat: 'Candy flowers', theme: T,
  spec: { kind: ['daisy', 'tulip', 'lolly'], count: [2, 4], h: [16, 26] },
  seasons: ['autumn', 'winter'],
  tags: ['flowers', 'sweet', 'plant'],
  make(B, q, r, o) {
    const n = clamp(round(q.count), 2, 4);
    const cols = ['candy_pink', 'candy_lemon', 'candy_sky', 'candy_grape', 'candy_berry'];
    const k0 = r.int(0, 4);
    const heads = [];
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 8.5 + (r() - 0.5) * 3;
      const h = q.h * (i % 2 ? 0.78 : 1) * (0.9 + r() * 0.2);
      const lean = (x / 14) * 10 + (r() - 0.5) * 8;
      const sp = spine(x * 0.4, 0, h, -90 + lean, lean * 0.4, 5);
      B.line('Licorice stem', sp, { ramp: o.season === 'autumn' ? 'candy_caramel' : 'candy_apple', tone: 2.1, w: 1.5 });
      heads.push({ at: sp[sp.length - 1], ramp: inSeason(cols[(k0 + i) % 5], o), i, sp });
    }
    // jelly leaves on the stems
    heads.forEach(({ sp }, i) => {
      if (i % 2 && n > 2) return;
      const [lx, ly] = sp[2];
      const d = i % 2 ? -1 : 1;
      B.path('Jelly leaf', [[lx, ly], [lx + d * 4.5, ly - 3.6], [lx + d * 8.4, ly - 2.6], [lx + d * 4.8, ly + 0.8]], { sharp: [0, 2], ramp: o.season === 'autumn' ? 'candy_caramel' : 'candy_mint', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.55 });
    });
    for (const { at: [x, y], ramp, i } of heads) {
      if (q.kind === 'daisy') {
        const rot = r() * 60;
        const pid = B.path('Candy petals', rosette(x, y, 5.6, 2.2, 6 + (i % 2), rot, 1, 0.8), { ramp, tone: 0.7, shade: 0.4, rim: 0.45, gloss: 0.45, cast: 0.25 });
        B.path('Petal shine', rosette(x - 0.4, y - 0.4, 3.8, 1.6, 6 + (i % 2), rot, 1, 0.5), { ramp, tone: 0.15, shade: 0.2, outline: false, clip: pid, alpha: 0.8 });
        B.ell('Gumball heart', x, y, 2.2, 2.2, { ramp: ramp === 'candy_lemon' ? 'candy_berry' : 'candy_lemon', tone: 0.6, gloss: 0.6, shade: 0.4 });
        B.path('Glint', glint(x - 2.6, y - 2.6, 1.2), { color: '#ffffff', flat: true, outline: false });
      } else if (q.kind === 'tulip') {
        B.path('Gumdrop tulip', [[x - 4.6, y - 6.4], [x - 2.2, y - 3.6], [x, y - 7], [x + 2.2, y - 3.6], [x + 4.6, y - 6.4], [x + 4.2, y - 1], [x, y + 1.4], [x - 4.2, y - 1]], { sharp: [0, 2, 4], ramp, tone: 0.75, shade: 0.5, rim: 0.5, gloss: 0.5, texture: 'speckle', seed: 3 + i, cast: 0.25 });
      } else {
        const id = B.ell('Mini lolly', x, y - 2, 4.6, 4.6, { ramp, tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.55, cast: 0.25 });
        B.line('Swirl', spiral(x, y - 2, 0.4, 4, 1.8, i * 70), { ramp: 'candy_icing', tone: 0.1, w: 1, clip: id });
      }
      if (o.season === 'winter') B.path('Sugar snow', snowCap(arc(x, y - (q.kind === 'tulip' ? 4 : 2), 4.6, 3.6, 210, 330, 6), 1.2, 3 + i), { ramp: 'candy_icing', tone: 0.12, shade: 0.3, rim: 0.4 });
    }
    B.path('Candy grass', tuft(r, 0, n * 8 + 4, 5, n + 2, 0), { ramp: grassOf(o), tone: 1, shade: 0.5, rim: 0.3 });
    return { name: q.kind === 'daisy' ? 'Hard-candy daisies' : q.kind === 'tulip' ? 'Gumdrop tulips' : 'Lolly flowers', cat: 'Candy flowers', main: heads[0].ramp, accent: 'candy_apple', contact: { w: n * 9, a: 0.2 }, moves: { kind: 'bend', amp: 4, stiff: 0.5 }, tags: ['flowers', q.kind, 'plant'] };
  },
});

const candygrass = propFamily({
  id: 'candygrass', name: 'Candy grass', cat: 'Candy grass', theme: T,
  spec: { w: [30, 52], h: [9, 15], extra: ['hearts', 'swirls', 'none'] },
  seasons: ['spring', 'autumn', 'winter'],
  tags: ['grass', 'ground', 'plant'],
  make(B, q, r, o) {
    const W = q.w;
    const c = grassOf(o);
    B.path('Back grass', tuft(r, -W * 0.18, W * 0.6, q.h * 0.85, 5, -0.3), { ramp: c === 'candy_apple' ? 'candy_mint' : c, tone: 1.6, shade: 0.5, rim: 0.3 });
    if (q.extra === 'hearts') {
      for (const [x, y, ramp] of [[-W * 0.32, -q.h * 1.05, 'candy_pink'], [W * 0.26, -q.h * 1.2, 'candy_berry'], [W * 0.02, -q.h * 1.4, 'candy_grape']]) {
        B.line('Stem', [[x + 0.4, 0], [x, y + 3]], { ramp: 'candy_apple', tone: 2.2, w: 1 });
        B.path('Candy heart', heart(x, y, 5.6, 5), { ramp, tone: 0.7, shade: 0.4, rim: 0.5, gloss: 0.6 });
        B.path('Glint', glint(x - 1.4, y - 1, 0.9), { color: '#ffffff', flat: true, outline: false });
      }
    } else if (q.extra === 'swirls') {
      for (const [x, ramp, k] of [[-W * 0.3, 'candy_sky', 1], [W * 0.3, 'candy_lemon', 1], [W * 0.05, 'candy_pink', 1.25]]) {
        B.line('Stem', [[x, 0], [x + 0.5, -q.h * k - 2]], { ramp: 'candy_apple', tone: 2.2, w: 1 });
        const id = B.ell('Swirl bud', x + 0.5, -q.h * k - 4.6, 3.6, 3.6, { ramp, tone: 0.7, gloss: 0.5, rim: 0.4 });
        B.line('Swirl', spiral(x + 0.5, -q.h * k - 4.6, 0.3, 3.1, 1.6), { ramp: 'candy_icing', tone: 0.1, w: 0.9, clip: id });
      }
    }
    B.path('Candy grass', tuft(r, W * 0.12, W * 0.7, q.h, 6, 0.2), { ramp: c, tone: 0.9, shade: 0.5, rim: 0.4, gloss: 0.25, cast: 0.25 });
    B.path('Front grass', tuft(r, -W * 0.3, W * 0.36, q.h * 0.55, 4, 0.1), { ramp: c, tone: 0.5, shade: 0.45, rim: 0.4, cast: 0.3 });
    jellybean(B, W * 0.36, -0.6, 5.6, 'candy_grape', 14);
    jellybean(B, -W * 0.06, -0.4, 4.8, 'candy_lemon', -20);
    if (o.season === 'spring') {
      blossom(B, -W * 0.05, -q.h * 0.7, 2.8, 'candy_pink');
      blossom(B, W * 0.36, -q.h * 0.5, 2.4, 'candy_lemon');
    }
    if (o.season === 'winter') B.path('Sugar snow', [[-W * 0.5, 0], [-W * 0.3, -2.4], [0, -3.2], [W * 0.3, -2.2], [W * 0.5, 0]], { sharp: [0, 4], ramp: 'candy_icing', tone: 0.2, shade: 0.4, rim: 0.4 });
    return { name: q.extra === 'hearts' ? 'Candy grass with hearts' : q.extra === 'swirls' ? 'Candy grass with swirl buds' : 'Candy grass', cat: 'Candy grass', main: c, accent: 'candy_pink', contact: null, moves: { kind: 'bend', amp: 5, stiff: 0.5 }, tags: ['grass', 'ground', 'plant'] };
  },
});

const candymush = propFamily({
  id: 'candymush', name: 'Candy mushrooms', cat: 'Candy mushrooms', theme: T,
  spec: { cap: ['choc', 'berry', 'mallow'], count: [1, 3], h: [16, 26] },
  seasons: ['winter'],
  tags: ['mushroom', 'sweet'],
  make(B, q, r, o) {
    const n = clamp(round(q.count), 1, 3);
    const list = [{ x: 0, h: q.h, w: q.h * 1.15 }];
    if (n >= 2) list.push({ x: q.h * 0.78, h: q.h * 0.6, w: q.h * 0.72 });
    if (n >= 3) list.push({ x: -q.h * 0.72, h: q.h * 0.48, w: q.h * 0.6 });
    list.forEach((m, i) => {
      const sw = m.w * 0.36;
      B.path('Meringue stem', [[-sw / 2 + m.x, 0], [-sw * 0.42 + m.x, -m.h * 0.7], [sw * 0.42 + m.x, -m.h * 0.7], [sw / 2 + m.x, 0]], { ramp: 'candy_icing', tone: 0.5, shade: 0.55, rim: 0.4, texture: 'folds', seed: 4 + i, ...(i ? { cast: 0.3 } : {}) });
      B.path('Piped collar', [...scallops(m.x - sw * 0.62, m.x + sw * 0.62, -m.h * 0.34, 1, 3, 1, 4), [m.x + sw * 0.5, -m.h * 0.34 - 1.6], [m.x - sw * 0.5, -m.h * 0.34 - 1.6]], { ramp: 'candy_pink', tone: 0.6, shade: 0.4, rim: 0.4, cast: 0.3 });
      const cy = -m.h * 0.62;
      const capR = o.season === 'winter' && q.cap === 'mallow' ? 'candy_pink' : q.cap === 'choc' ? 'candy_cocoa' : q.cap === 'berry' ? 'candy_berry' : 'candy_icing';
      B.ell('Under the cap', m.x, cy + 1.4, m.w * 0.36, 1.8, { ramp: capR === 'candy_icing' ? 'candy_pink' : capR, tone: 2.2, shade: 0.2, cast: 0.3 });
      const cap = B.path('Cap', [...dome(m.x, cy, m.w, m.h * 0.48, 0.3, 12), [m.x + m.w * 0.36, cy + 2.2], [m.x - m.w * 0.36, cy + 2.2]], { ramp: capR, tone: 0.85, shade: 0.55, rim: 0.5, gloss: 0.5, cast: 0.35 });
      if (q.cap === 'choc') {
        const top = arc(m.x, cy, m.w * 0.44, m.h * 0.44, 200, 340, 10);
        const ice = B.path('Icing drip', [...top, ...dripEdge(top[0][0], top[top.length - 1][0], cy - m.h * 0.2, [{ x: m.x - m.w * 0.2, len: m.h * 0.14, w: 3.4 }, { x: m.x + m.w * 0.14, len: m.h * 0.2, w: 3.8 }], 0.4)], { ramp: 'candy_icing', tone: 0.3, shade: 0.4, rim: 0.4, gloss: 0.3, clip: cap });
        if (i === 0) sprinkles(B, r, m.x, cy - m.h * 0.34, m.w * 0.24, m.h * 0.07, 4, ['candy_pink', 'candy_sky', 'candy_lemon'], { clip: ice, len: 1.3, w: 1.1, gap: 3 });
      } else if (q.cap === 'berry') {
        B.line('Cream swirl', spiral(m.x, cy - m.h * 0.2, 0.5, m.w * 0.34, 1.6, 200, 0, 0.5), { ramp: 'candy_icing', tone: 0.1, w: max(1, m.w * 0.06), clip: cap });
      } else {
        stripesIn(B, cap, [m.x - m.w / 2, cy - m.h * 0.5, m.x + m.w / 2, cy + 3], { bw: m.w * 0.12, gap: m.w * 0.28, ang: 90, ramp: 'candy_pink', tone: 0.8 });
      }
      B.path('Glint', glint(m.x - m.w * 0.22, cy - m.h * 0.3, max(1.2, m.w * 0.07)), { color: '#ffffff', flat: true, outline: false });
      if (o.season === 'winter') B.path('Sugar snow', snowCap(arc(m.x, cy, m.w * 0.5, m.h * 0.47, 200, 340, 8), max(1.4, m.h * 0.1), 5 + i), { ramp: 'candy_icing', tone: 0.1, shade: 0.3, rim: 0.4 });
    });
    B.path('Candy grass', tuft(r, 0, q.h * 1.4, 4.5, 5, 0), { ramp: grassOf(o), tone: 1, shade: 0.5, rim: 0.3 });
    return { name: q.cap === 'choc' ? 'Choc-drip mushrooms' : q.cap === 'berry' ? 'Strawberry-cream mushrooms' : 'Marshmallow mushrooms', cat: 'Candy mushrooms', main: q.cap === 'choc' ? 'candy_cocoa' : q.cap === 'berry' ? 'candy_berry' : 'candy_icing', accent: 'candy_icing', contact: { w: q.h * 1.8, a: 0.24 }, tags: ['mushroom', q.cap, 'sweet'] };
  },
});

const gumballlamp = propFamily({
  id: 'gumballlamp', name: 'Gumball lamp', cat: 'Lamps', theme: T,
  spec: { h: [56, 74], globe: ['candy_sky', 'candy_pink', 'candy_lemon'], post: ['cane', 'twist'], top: ['heart', 'star', 'drop'] },
  night: true,
  seasons: ['winter'],
  tags: ['lamp', 'light'],
  make(B, q, r, o) {
    const H = q.h;
    const gy = -H - 9;
    gumdrop(B, 0, 17, 9.5, 'candy_grape', 5, { full: true });
    stick(B, 0, -6, 0, -H + 2, 4.6, q.post, 'candy_berry');
    B.ell('Candy ring', 0, -H * 0.45, 4.2, 1.9, { ramp: 'candy_lemon', tone: 0.6, gloss: 0.5, rim: 0.4, cast: 0.3 });
    B.path('Collar', rrect(-6.4, -H - 1.4, 6.4, -H + 2.8, 1.6), { soft: false, ramp: 'candy_grape', tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.4 });
    const lit = o.night;
    const g = B.ell('Glass globe', 0, gy, 10.4, 10, lit ? { color: '#fff1c8', shade: 0.2, rim: 0.6, gloss: 0.5 } : { ramp: q.globe, tone: 0.25, shade: 0.4, rim: 0.6, gloss: 0.9, alpha: 0.92 });
    B.ell('Candy flame', 0, gy + 1.8, 4.4, 5.6, lit ? { color: '#ffd46a', flat: true, outline: false, clip: g, blur: 0.6 } : { ramp: 'candy_lemon', tone: 0.6, shade: 0.3, outline: false, clip: g });
    B.line('Swirl', spiral(0, gy + 1.8, 0.4, 3.6, 1.5), { ramp: lit ? 'candy_lemon' : 'candy_caramel', tone: lit ? 0.1 : 1.4, w: 1, clip: g });
    B.line('Glass curve', arc(0, gy, 7.6, 7.4, 120, 170, 5), { color: '#ffffff', w: 1, alpha: 0.6, clip: g });
    B.path('Glass glint', glint(-4.2, gy - 4.4, 2.6), { color: '#ffffff', flat: true, outline: false });
    const cap = dome(0, gy - 7.4, 18, 7.6, 0.2, 10);
    B.path('Icing cap', [...cap, ...dripEdge(-9, 9, gy - 7.4, [{ x: -4.4, len: 3.2, w: 3 }, { x: 3.2, len: 4.2, w: 3.2 }], 0.3)], { ramp: 'candy_icing', tone: 0.3, shade: 0.45, rim: 0.5, gloss: 0.3, cast: 0.3 });
    if (q.top === 'heart') B.path('Heart', heart(0, gy - 18.4, 7.4, 6.6), { ramp: 'candy_berry', tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.6 });
    else if (q.top === 'star') B.path('Star', star(0, gy - 18.6, 5.2, 2.6, 5), { ramp: 'candy_lemon', tone: 0.6, shade: 0.4, rim: 0.5, gloss: 0.5 });
    else B.ell('Gumball', 0, gy - 17, 3.8, 3.8, { ramp: 'candy_pink', tone: 0.7, gloss: 0.7, rim: 0.4 });
    if (o.season === 'winter') B.path('Sugar snow', snowCap(arc(0, gy - 7.4, 9, 7.6, 205, 335, 8), 1.8, 4), { ramp: 'candy_icing', tone: 0.05, shade: 0.3, rim: 0.4 });
    return { name: 'Gumball lamp', cat: 'Lamps', main: q.globe, accent: 'candy_grape', contact: { w: 18, a: 0.28 }, ...(lit ? { glow: glowAt(0, gy, 76, '#ffe2a8', 0.55, 0.12), moves: { kind: 'flicker', at: [0, r1(gy)], amount: 0.12 } } : {}), tags: ['lamp', 'light', 'gumball'] };
  },
});

const chocobench = propFamily({
  id: 'chocobench', name: 'Chocolate bench', cat: 'Benches', theme: T,
  spec: { w: [44, 58], back: ['wafer', 'cookies', 'cane'], legs: ['sticks', 'mallows'] },
  seasons: ['winter'],
  tags: ['bench', 'sit'],
  make(B, q, r, o) {
    const W = q.w;
    const seatY = -12;
    // the back first (behind the seat)
    if (q.back === 'wafer') {
      B.path('Wafer back', rrect(-W / 2 + 3, -26.5, W / 2 - 3, -16.5, 2), { soft: false, ramp: 'candy_caramel', tone: 0.7, shade: 0.5, rim: 0.45, texture: 'weave', seed: 3 });
      B.path('Cream filling', rrect(-W / 2 + 3, -22.4, W / 2 - 3, -20.8, 0.6), { soft: false, ramp: 'candy_icing', tone: 0.3, shade: 0.2, outline: false });
    } else if (q.back === 'cookies') {
      const n = W > 50 ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * ((W - 10) / (n - 1));
        B.ell('Cookie', x, -23, 6.6, 6.6, { ramp: 'candy_caramel', tone: 0.8, shade: 0.5, rim: 0.45, texture: 'grain', seed: 4 + i, cast: 0.25 });
        B.ell('Jam heart', x, -23, 2.4, 2.4, { ramp: 'candy_berry', tone: 0.7, gloss: 0.6, outline: false });
      }
    } else {
      for (const x of [-W / 2 + 4, W / 2 - 4]) {
        const id = B.path('Cane post', rod(x, seatY, x, -29, 3.6), { ramp: 'candy_icing', tone: 0.5, shade: 0.5, rim: 0.5 });
        stripesIn(B, id, [x - 3, -31, x + 3, seatY], { bw: 1.8, gap: 4.4, ramp: 'candy_berry' });
      }
      B.path('Ribbon back', rrect(-W / 2 + 4, -28, W / 2 - 4, -19, 2.4), { soft: false, ramp: 'candy_pink', tone: 0.75, shade: 0.45, rim: 0.4, texture: 'stripes' });
    }
    // legs
    if (q.legs === 'sticks') {
      for (const x of [-W / 2 + 5, W / 2 - 5]) {
        const id = B.path('Candy leg', rod(x, 0, x, seatY + 2, 3.4), { ramp: 'candy_icing', tone: 0.5, shade: 0.5, rim: 0.4 });
        stripesIn(B, id, [x - 3, seatY, x + 3, 2], { bw: 1.6, gap: 4, ramp: 'candy_mint' });
      }
    } else {
      for (const x of [-W / 2 + 6, W / 2 - 6]) {
        B.path('Marshmallow foot', rrect(x - 5, -8.6, x + 5, 0, 3), { soft: false, ramp: 'candy_pink', tone: 0.45, shade: 0.55, rim: 0.5 });
        B.ell('Marshmallow top', x, -8.4, 4.6, 1.6, { ramp: 'candy_pink', tone: 0.15, shade: 0.2, outline: false });
      }
    }
    // the chocolate bar seat: its top, its front edge
    B.path('Chocolate bar', rrect(-W / 2, seatY - 4, W / 2, seatY + 1, 1.8), { soft: false, ramp: 'candy_cocoa', tone: 0.9, shade: 0.5, rim: 0.55, gloss: 0.3, texture: 'blocks', seed: 2, cast: 0.35 });
    const edge = B.path('Bar edge', rrect(-W / 2, seatY + 0.6, W / 2, seatY + 4, 1.4), { soft: false, ramp: 'candy_cocoa', tone: 1.8, shade: 0.4, rim: 0.2 });
    // melting a little at the front: two soft drips
    B.path('Chocolate drip', [[-W * 0.18 - 2, seatY + 3], [-W * 0.18 + 2, seatY + 3], [-W * 0.18 + 1.6, seatY + 6.6], [-W * 0.18, seatY + 7.6], [-W * 0.18 - 1.6, seatY + 6.6]], { ramp: 'candy_cocoa', tone: 1.5, shade: 0.4, gloss: 0.4 });
    B.path('Chocolate drip', [[W * 0.24 - 1.6, seatY + 3], [W * 0.24 + 1.6, seatY + 3], [W * 0.24 + 1.3, seatY + 5.6], [W * 0.24, seatY + 6.4], [W * 0.24 - 1.3, seatY + 5.6]], { ramp: 'candy_cocoa', tone: 1.5, shade: 0.4, gloss: 0.4 });
    B.line('Edge shine', [[-W / 2 + 3, seatY + 1.6], [W / 2 - 3, seatY + 1.6]], { ramp: 'candy_cocoa', tone: 0.4, w: 0.7, alpha: 0.7, clip: edge });
    for (const x of [-W / 2 - 1, W / 2 + 1]) gumdrop(B, x, 8, 7, x < 0 ? 'candy_mint' : 'candy_lemon', x < 0 ? 21 : 22, { y: seatY - 3, cast: 0.3 });
    if (o.season === 'winter') B.path('Sugar snow', snowCap([[-W / 2 + 2, seatY - 4], [-W / 4, seatY - 4.4], [0, seatY - 4.2], [W / 4, seatY - 4.5], [W / 2 - 2, seatY - 4]], 1.6, 3), { ramp: 'candy_icing', tone: 0.1, shade: 0.3, rim: 0.4 });
    return { name: `Chocolate bench (${q.back === 'wafer' ? 'wafer back' : q.back === 'cookies' ? 'cookie back' : 'ribbon back'})`, cat: 'Benches', main: 'candy_cocoa', accent: 'candy_caramel', contact: { w: W + 4, a: 0.3 }, tags: ['bench', 'sit', 'rest', 'chocolate'] };
  },
});

const sweets = propFamily({
  id: 'sweets', name: 'Wrapped sweets', cat: 'Sweets', theme: T,
  spec: { kind: ['bonbon', 'toffee', 'pile', 'mint'], size: [14, 22], colour: ['candy_pink', 'candy_sky', 'candy_grape', 'candy_lemon', 'candy_mint'] },
  tags: ['sweet', 'candy', 'decoration'],
  make(B, q, r) {
    const S = q.size;
    const wrapEnd = (x, y, d, h, ramp) => {
      const id = B.path('Wrapper twist', [[x, y - h * 0.18], [x + d * h * 0.75, y - h * 0.62], [x + d * h * 0.95, y - h * 0.3], [x + d * h * 1.02, y], [x + d * h * 0.95, y + h * 0.3], [x + d * h * 0.75, y + h * 0.62], [x, y + h * 0.18]], { ramp, tone: 0.4, shade: 0.4, rim: 0.5, texture: 'folds', seed: 3, gloss: 0.3 });
      B.line('Crinkle', [[x + d * h * 0.15, y - h * 0.08], [x + d * h * 0.6, y - h * 0.34], [x + d * h * 0.9, y - h * 0.2]], { ramp, tone: 2, w: 0.6, clip: id });
      B.line('Crinkle', [[x + d * h * 0.15, y + h * 0.1], [x + d * h * 0.62, y + h * 0.3], [x + d * h * 0.88, y + h * 0.42]], { ramp, tone: 2, w: 0.6, clip: id });
      B.ell('Twist knot', x + d * 0.6, y, h * 0.12, h * 0.22, { ramp, tone: 1.1, shade: 0.3 });
    };
    const one = (cx, cy, s, ramp, kind, tilt = 0) => {
      const h = s * 0.62;
      if (kind === 'toffee') {
        wrapEnd(cx - s * 0.5, cy, -1, h * 0.9, 'candy_icing');
        wrapEnd(cx + s * 0.5, cy, 1, h * 0.9, 'candy_icing');
        const id = B.path('Toffee', rrect(cx - s * 0.55, cy - h * 0.5, cx + s * 0.55, cy + h * 0.5, h * 0.3), { soft: false, ramp: 'candy_caramel', tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.6, cast: 0.3 });
        B.line('Caramel ripple', [[cx - s * 0.4, cy + h * 0.1], [cx - s * 0.15, cy - h * 0.12], [cx + s * 0.1, cy + h * 0.14], [cx + s * 0.38, cy - h * 0.06]], { ramp: 'candy_caramel', tone: 0.2, w: 1.1, clip: id });
        B.path('Clear wrap', rrect(cx - s * 0.55, cy - h * 0.5, cx + s * 0.55, cy - h * 0.1, h * 0.2), { soft: false, color: '#fffaf6', flat: true, outline: false, alpha: 0.35, clip: id });
        B.path('Glint', glint(cx - s * 0.3, cy - h * 0.28, max(1.2, s * 0.08)), { color: '#ffffff', flat: true, outline: false });
        return;
      }
      wrapEnd(cx - s * 0.48, cy, -1, h, ramp);
      wrapEnd(cx + s * 0.48, cy, 1, h, ramp);
      const id = B.ell('Bonbon', cx, cy, s * 0.55, h * 0.56, { ramp, tone: 0.75, shade: 0.5, rim: 0.5, gloss: 0.55, cast: 0.3, a: tilt });
      if (kind === 'mint') {
        for (let i = 0; i < 8; i += 2) B.path('Pinwheel', [[cx, cy], ...arc(cx, cy, s * 0.6, h * 0.6, i * 45 + 10, i * 45 + 48, 3)], { soft: false, ramp: 'candy_berry', tone: 1, shade: 0.2, outline: false, clip: id });
      } else {
        stripesIn(B, id, [cx - s * 0.6, cy - h * 0.6, cx + s * 0.6, cy + h * 0.6], { bw: s * 0.09, gap: s * 0.26, ang: -60, ramp: 'candy_icing', tone: 0.2 });
      }
      B.path('Glint', glint(cx - s * 0.22, cy - h * 0.24, max(1.2, s * 0.08)), { color: '#ffffff', flat: true, outline: false });
    };
    if (q.kind === 'pile') {
      one(-S * 0.42, -S * 0.32, S * 0.85, 'candy_sky', 'bonbon', -8);
      one(S * 0.5, -S * 0.3, S * 0.8, 'candy_lemon', 'mint', 6);
      one(0, -S * 0.72, S * 0.9, q.colour === 'candy_sky' ? 'candy_pink' : q.colour, 'bonbon', 4);
    } else {
      one(0, -S * 0.36, S, q.colour, q.kind === 'mint' ? 'mint' : q.kind);
    }
    return { name: q.kind === 'pile' ? 'Pile of sweets' : q.kind === 'toffee' ? 'Giant toffee' : q.kind === 'mint' ? 'Giant peppermint' : 'Giant bonbon', cat: 'Sweets', main: q.kind === 'toffee' ? 'candy_caramel' : q.colour, accent: 'candy_icing', contact: { w: S * 1.8, a: 0.24 }, tags: ['sweet', 'candy', 'wrapped', 'decoration'] };
  },
});

const rockcandy = propFamily({
  id: 'rockcandy', name: 'Rock-candy crystals', cat: 'Sugar crystals', theme: T,
  spec: { count: [4, 7], h: [18, 30], colour: ['candy_sky', 'candy_pink', 'candy_grape', 'candy_lemon'], base: ['sugar', 'stick'] },
  night: true,
  tags: ['crystal', 'sugar', 'rock'],
  make(B, q, r, o) {
    const n = clamp(round(q.count), 4, 7);
    const H = q.h;
    const list = [];
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0.5 : i / (n - 1);
      const x = (u - 0.5) * H * 1.1 + (r() - 0.5) * 3;
      const h = H * (1 - abs(u - 0.5) * 1.1) * (0.75 + r() * 0.3);
      list.push({ x, h, w: 4.2 + r() * 2.4, lean: (u - 0.5) * 40 + (r() - 0.5) * 12, front: i % 2 });
    }
    list.sort((a, b) => a.front - b.front || b.h - a.h);
    if (q.base === 'stick') stick(B, 0, 0, 0, -H - 3, 1.8, 'pretzel');
    const lit = o.night;
    list.forEach((c, i) => {
      const ramp = i % 3 === 2 ? 'candy_icing' : q.colour;
      const body = turn([[-c.w / 2, 0], [-c.w / 2, -c.h * 0.72], [0, -c.h], [c.w / 2, -c.h * 0.72], [c.w / 2, 0]], c.lean, c.x, 0).map(([x, y]) => [x, y]);
      const sh = shift(body, c.x, -2);
      const id = B.path('Sugar crystal', sh, { soft: false, ramp, tone: lit ? 0.2 : 0.55, shade: 0.5, rim: 0.6, gloss: 0.6, alpha: 0.94, cast: 0.3 });
      const face = turn([[0, 0], [0, -c.h * 0.98], [c.w / 2, -c.h * 0.72], [c.w / 2, 0]], c.lean, c.x, 0);
      B.path('Facet', shift(face, c.x, -2), { soft: false, ramp, tone: lit ? 0.6 : 1.4, shade: 0.3, outline: false, clip: id, alpha: 0.8 });
    });
    B.path('Sugar mound', [[-H * 0.75, 0], [-H * 0.5, -4.6], [0, -6], [H * 0.5, -4.4], [H * 0.75, 0]], { sharp: [0, 4], ramp: 'candy_icing', tone: 0.35, shade: 0.5, rim: 0.4, texture: 'speckle', seed: 2 });
    B.path('Glint', glint(list[0].x - 1, -list[0].h * 0.6, 2.4), { color: '#ffffff', flat: true, outline: false });
    B.path('Glint', glint(list[list.length - 1].x + 1, -list[list.length - 1].h * 0.5 - 2, 1.6), { color: '#ffffff', flat: true, outline: false });
    const glowC = { candy_sky: '#a8e4ff', candy_pink: '#ffc0e4', candy_grape: '#d4b8ff', candy_lemon: '#fff0a0' }[q.colour];
    return { name: q.base === 'stick' ? 'Rock candy on a stick' : 'Rock-candy crystals', cat: 'Sugar crystals', main: q.colour, accent: 'candy_icing', contact: { w: H * 1.4, a: 0.22 }, ...(lit ? { glow: glowAt(0, -H * 0.5, 56, glowC, 0.42, 0.06), moves: { kind: 'glow', at: [0, r1(-H * 0.5)], amount: 0.12 } } : {}), tags: ['crystal', 'sugar', 'rock', 'glow'] };
  },
});

const mallows = propFamily({
  id: 'mallows', name: 'Marshmallows', cat: 'Marshmallows', theme: T,
  spec: { kind: ['stack', 'steps', 'toasted'], s: [11, 16] },
  seasons: ['winter'],
  tags: ['marshmallow', 'soft'],
  make(B, q, r, o) {
    const s = q.s;
    const mallow = (x, y, w, h, ramp, top) => {
      const id = B.path('Marshmallow', rrect(x - w / 2, y - h, x + w / 2, y, min(w, h) * 0.32), { soft: false, ramp, tone: 0.45, shade: 0.55, rim: 0.5, cast: 0.3 });
      B.ell('Soft top', x, y - h + 1.2, w * 0.42, h * 0.13, { ramp: top ?? ramp, tone: top ? 0.9 : 0.1, shade: 0.2, outline: false, ...(top ? { texture: 'speckle', seed: 3 } : {}) });
      B.line('Soft crease', [[x - w * 0.3, y - h * 0.42], [x, y - h * 0.36], [x + w * 0.28, y - h * 0.44]], { ramp, tone: 1.6, w: 0.7, clip: id, alpha: 0.8 });
      B.line('Side light', [[x - w * 0.36, y - h * 0.72], [x - w * 0.38, y - h * 0.22]], { color: '#ffffff', w: 1, alpha: 0.6, clip: id });
    };
    if (q.kind === 'steps') {
      [[-s * 1.25, s * 0.42], [0, s * 0.62], [s * 1.25, s * 0.38]].forEach(([x, h], i) => mallow(x, 0, s * 1.05, h, i === 1 ? 'candy_pink' : 'candy_icing'));
      B.path('Candy grass', tuft(r, -s * 0.62, 10, 4.4, 4, 0), { ramp: grassOf(o), tone: 1, shade: 0.5, rim: 0.3 });
      B.path('Candy grass', tuft(r, s * 0.66, 9, 4, 4, 0), { ramp: grassOf(o), tone: 1.1, shade: 0.5, rim: 0.3 });
    } else {
      const n = 3;
      if (q.kind === 'toasted') stick(B, 0.4, 0, 0.6, -s * 0.72 * n - 9, 2.2, 'pretzel');
      for (let i = 0; i < n; i++) {
        const w = s * (1.15 - i * 0.14);
        const h = s * 0.72;
        mallow((i % 2 ? 1 : -0.5) * 0.8, -i * h, w, h, i % 2 ? 'candy_pink' : 'candy_icing', q.kind === 'toasted' && i === n - 1 ? 'candy_caramel' : null);
      }
      if (q.kind === 'toasted') B.line('Toasty edge', arc(0.8 - 0.5 * 0.8, -s * 0.72 * 2 - s * 0.6, s * 0.36, s * 0.1, 200, 340, 6), { ramp: 'candy_caramel', tone: 2, w: 0.8 });
      else bow(B, -0.2, -s * 0.72 * 3 - 0.6, 8, 'candy_berry', { cast: 0.3 });
    }
    if (o.season === 'winter') {
      const topY = q.kind === 'steps' ? -s * 0.62 : -s * 0.72 * 3;
      B.path('Sugar snow', snowCap([[-s * 0.45, topY + 0.6], [0, topY - 0.2], [s * 0.45, topY + 0.6]], 1.6, 6), { ramp: 'candy_icing', tone: 0.05, shade: 0.3, rim: 0.4 });
    }
    return { name: q.kind === 'steps' ? 'Marshmallow stepping stones' : q.kind === 'toasted' ? 'Toasted marshmallow stack' : 'Marshmallow stack', cat: 'Marshmallows', main: 'candy_icing', accent: 'candy_pink', contact: { w: q.kind === 'steps' ? s * 3.6 : s * 1.4, a: 0.24 }, tags: ['marshmallow', 'soft', q.kind === 'steps' ? 'stand on' : 'pillar'] };
  },
});

const swirlarch = propFamily({
  id: 'swirlarch', name: 'Barley-sugar arch', cat: 'Arches', theme: T,
  spec: { w: [56, 74], h: [52, 66], colour: ['candy_pink', 'candy_sky', 'candy_grape'], top: ['heart', 'star', 'bow'] },
  seasons: ['spring', 'winter'],
  tags: ['arch', 'gate', 'entrance'],
  make(B, q, r, o) {
    const W = q.w;
    const H = q.h;
    const R = W / 2;
    const sp = [[-R, 0], [-R, -(H - R) * 0.5], [-R, -(H - R)], ...arc(0, -(H - R), R, R * 0.95, 180, 360, 14).slice(1, -1), [R, -(H - R)], [R, -(H - R) * 0.5], [R, 0]];
    const id = B.path('Barley-sugar arch', ribbonOf(sp, 6.4, 6.4), { ramp: 'candy_icing', tone: 0.45, shade: 0.55, rim: 0.5, gloss: 0.3 });
    // its twist: bands across the band, bent with the arch
    for (let i = 1; i < sp.length - 1; i++) {
      const [x, y] = sp[i];
      const [px, py] = sp[i - 1];
      const a = Math.atan2(y - py, x - px) / DEG;
      B.path('Twist', turn([[-1.4, -4.2], [1.6, -4.2], [-0.4, 4.2], [-3.4, 4.2]], a, 0, 0).map(([dx, dy]) => [x + dx, y + dy]), { soft: false, ramp: q.colour, tone: 0.9, shade: 0.3, outline: false, clip: id });
    }
    for (const x of [-R, R]) gumdrop(B, x, 14, 11, x < 0 ? 'candy_mint' : 'candy_lemon', x < 0 ? 4 : 5, { cast: 0.35 });
    const ty = -H - 2.2;
    if (q.top === 'heart') B.path('Heart', heart(0, ty, 13, 11.6), { ramp: 'candy_berry', tone: 0.75, shade: 0.45, rim: 0.55, gloss: 0.6, cast: 0.3 });
    else if (q.top === 'star') B.path('Star', star(0, ty - 0.6, 8.4, 4.2, 5), { ramp: 'candy_lemon', tone: 0.6, shade: 0.45, rim: 0.55, gloss: 0.5, cast: 0.3 });
    else bow(B, 0, ty + 2, 15, 'candy_berry', { cast: 0.3 });
    if (o.season === 'spring') for (const [x, y, c] of [[-R + 2, -(H - R) - R * 0.55, 'candy_pink'], [R - 3, -(H - R) - R * 0.5, 'candy_lemon'], [-R * 0.2, -H + 1.6, 'candy_sky'], [-R - 1, -(H - R) * 0.4, 'candy_icing']]) blossom(B, x, y, 3.2, c);
    if (o.season === 'winter') B.path('Sugar snow', snowCap(arc(0, -(H - R), R + 3, R * 0.95 + 3, 200, 340, 12), 2.2, 8), { ramp: 'candy_icing', tone: 0.05, shade: 0.3, rim: 0.4 });
    return { name: 'Barley-sugar arch', cat: 'Arches', main: 'candy_icing', accent: q.colour, contact: { w: W + 14, a: 0.22 }, tags: ['arch', 'gate', 'entrance', 'walk through'] };
  },
});

const candysign = propFamily({
  id: 'candysign', name: 'Cookie signpost', cat: 'Signs', theme: T,
  spec: { board: ['wafer', 'cookie', 'choc'], post: ['pretzel', 'cane'], mark: ['arrow', 'swirl', 'heart'], h: [34, 44] },
  seasons: ['winter'],
  tags: ['sign', 'signpost', 'way'],
  make(B, q, r, o) {
    const H = q.h;
    stick(B, 0, 0, 0, -H + 2, 4, q.post, 'candy_mint');
    const by = -H + 9;
    const bw = 30;
    const bh = 14;
    const ramp = q.board === 'choc' ? 'candy_cocoa' : 'candy_caramel';
    const id = q.board === 'cookie'
      ? B.ell('Cookie board', 0, by - bh / 2, bw / 2 + 1, bh / 2 + 2, { ramp, tone: 0.75, shade: 0.5, rim: 0.5, texture: 'grain', seed: 6, cast: 0.3 })
      : B.path(q.board === 'wafer' ? 'Wafer board' : 'Chocolate board', [[-bw / 2, by - bh], [bw / 2 - 2, by - bh], [bw / 2 + 5, by - bh / 2], [bw / 2 - 2, by], [-bw / 2, by]], { soft: false, sharp: [2], ramp, tone: 0.75, shade: 0.5, rim: 0.5, texture: q.board === 'wafer' ? 'weave' : 'blocks', seed: 6, cast: 0.3 });
    B.path('Icing edge', rrect(-bw / 2 + 2.4, by - bh + 2.4, bw / 2 - 2.6, by - 2.4, 2), { soft: false, ramp: 'candy_icing', tone: 0.2, shade: 0.2, outline: false, alpha: 0.35, clip: id });
    if (q.mark === 'arrow') B.line('Icing arrow', [[-9, by - bh / 2], [7, by - bh / 2], [3, by - bh / 2 - 4], [7, by - bh / 2], [3, by - bh / 2 + 4]], { ramp: 'candy_icing', tone: 0.1, w: 1.8 });
    else if (q.mark === 'swirl') B.line('Icing swirl', spiral(0, by - bh / 2, 0.4, 5, 1.8), { ramp: 'candy_icing', tone: 0.1, w: 1.6 });
    else B.path('Icing heart', heart(0, by - bh / 2, 8, 7), { ramp: 'candy_pink', tone: 0.6, shade: 0.3, rim: 0.4, gloss: 0.5 });
    // a second, smaller board pointing the other way
    const b2y = by + 11;
    const id2 = B.path('Small board', [[bw * 0.36, b2y - 8.6], [-bw * 0.3, b2y - 8.6], [-bw * 0.42, b2y - 4.3], [-bw * 0.3, b2y], [bw * 0.36, b2y]], { soft: false, sharp: [2], ramp: q.board === 'choc' ? 'candy_caramel' : 'candy_pink', tone: 0.7, shade: 0.5, rim: 0.5, texture: q.board === 'wafer' ? 'weave' : 'grain', seed: 9, cast: 0.3 });
    B.line('Icing squiggle', wave(-bw * 0.24, bw * 0.28, b2y - 4.3, 1.2, 2), { ramp: 'candy_icing', tone: 0.1, w: 1.3, clip: id2 });
    bow(B, 0, by + 2.4, 7, 'candy_mint', { cast: 0.25 });
    gumdrop(B, 0, 8, 7, 'candy_pink', 9, { y: -H + 1, cast: 0.3 });
    B.path('Glint', glint(-1.6, -H - 3.4, 1.1), { color: '#ffffff', flat: true, outline: false });
    if (o.season === 'winter') B.path('Sugar snow', snowCap([[-bw / 2 + 1, by - bh - 0.3], [0, by - bh - 0.8], [bw / 2 - 2, by - bh - 0.3]], 1.8, 4), { ramp: 'candy_icing', tone: 0.05, shade: 0.3, rim: 0.4 });
    B.path('Candy grass', tuft(r, 0, 16, 5, 4, 0), { ramp: grassOf(o), tone: 1, shade: 0.5, rim: 0.3 });
    return { name: q.board === 'cookie' ? 'Cookie signpost' : q.board === 'wafer' ? 'Wafer signpost' : 'Chocolate signpost', cat: 'Signs', main: ramp, accent: 'candy_icing', contact: { w: 16, a: 0.24 }, moves: { kind: 'sway', pivot: [0, 0], amp: 0.8, period: 4 }, tags: ['sign', 'signpost', 'way', q.board] };
  },
});

const jellypool = propFamily({
  id: 'jellypool', name: 'Jelly pool', cat: 'Jelly pools', theme: T,
  spec: { w: [50, 72], colour: ['candy_grape', 'candy_sky', 'candy_pink', 'candy_mint'], float: ['mint', 'lemon', 'heart'] },
  seasons: ['winter'],
  tags: ['pool', 'jelly', 'water'],
  make(B, q, r, o) {
    const W = q.w;
    const h = W * 0.2;
    B.path('Sugar rim', blob(0, -h * 0.45, W / 2 + 3, h * 0.62 + 2, 3, 0.06, 18), { ramp: 'candy_icing', tone: 0.4, shade: 0.5, rim: 0.4, texture: 'speckle', seed: 3 });
    const id = B.ell('Jelly', 0, -h * 0.45, W / 2, h * 0.58, { ramp: o.season === 'winter' ? 'candy_icing' : q.colour, tone: o.season === 'winter' ? 0.5 : 0.8, shade: 0.55, rim: 0.4, gloss: 0.6, alpha: 0.92 });
    B.ell('Jelly deep', W * 0.06, -h * 0.35, W * 0.36, h * 0.34, { ramp: o.season === 'winter' ? 'candy_sky' : q.colour, tone: 1.7, shade: 0.3, outline: false, clip: id, alpha: 0.6 });
    B.line('Shine', arc(-W * 0.12, -h * 0.5, W * 0.26, h * 0.3, 200, 290, 6), { color: '#ffffff', w: 1.3, alpha: 0.75, clip: id });
    B.line('Shine', arc(W * 0.18, -h * 0.42, W * 0.12, h * 0.2, 210, 280, 4), { color: '#ffffff', w: 0.9, alpha: 0.6, clip: id });
    const fx0 = W * 0.18;
    const fy = -h * 0.5;
    if (q.float === 'lemon') {
      B.path('Lemon slice', [[fx0 - 6, fy + 0.6], ...arc(fx0, fy + 0.6, 6, 3.4, 180, 360, 8).slice(1, -1), [fx0 + 6, fy + 0.6]], { ramp: 'candy_lemon', tone: 0.6, shade: 0.4, rim: 0.5, cast: 0.35 });
      for (const a of [215, 270, 325]) B.line('Segment', [[fx0, fy + 0.2], [fx0 + cos(a * DEG) * 4.4, fy + sin(a * DEG) * 2.4]], { ramp: 'candy_lemon', tone: 0.05, w: 0.7 });
    } else if (q.float === 'heart') {
      B.path('Jelly heart', heart(fx0, fy - 1, 7, 5), { ramp: 'candy_berry', tone: 0.7, shade: 0.4, rim: 0.5, gloss: 0.6, cast: 0.35 });
    } else {
      const m = B.ell('Floating mint', fx0, fy, 5.4, 2.4, { ramp: 'candy_icing', tone: 0.3, shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.35 });
      for (let i = 0; i < 6; i += 2) B.path('Mint stripe', [[fx0, fy], ...arc(fx0, fy, 6, 2.8, i * 60, i * 60 + 36, 3)], { soft: false, ramp: 'candy_mint', tone: 1.1, shade: 0.2, outline: false, clip: m });
    }
    B.line('Ripple', arc(fx0, fy + 0.8, 9, 2.6, 0, 360, 16), { ramp: o.season === 'winter' ? 'candy_icing' : q.colour, tone: 0.2, w: 0.8, alpha: 0.7, clip: id });
    // the rim's sweets: a gumdrop and a lolly at the back, a jelly bean at the front
    gumdrop(B, -W * 0.44, 9, 7.4, 'candy_lemon', 13, { y: -h * 0.5, cast: 0.3 });
    B.line('Lolly stick', [[W * 0.42, -h * 0.55], [W * 0.43, -h * 0.55 - 12]], { ramp: 'candy_icing', tone: 0.6, w: 1.6 });
    const ll = B.ell('Lolly', W * 0.43, -h * 0.55 - 15, 4.4, 4.4, { ramp: 'candy_pink', tone: 0.8, gloss: 0.6, rim: 0.5 });
    B.line('Swirl', spiral(W * 0.43, -h * 0.55 - 15, 0.3, 3.8, 1.8), { ramp: 'candy_icing', tone: 0.1, w: 0.9, clip: ll });
    jellybean(B, -W * 0.22, 0.6, 5.6, 'candy_berry', 10);
    if (o.season === 'winter') B.path('Ice glint', glint(-W * 0.24, -h * 0.6, 2.4), { color: '#ffffff', flat: true, outline: false });
    return { name: o.season === 'winter' ? 'Frozen jelly pool' : 'Jelly pool', cat: 'Jelly pools', rests: 'floor', main: q.colour, accent: 'candy_icing', contact: null, moves: { kind: 'water', ripple: true }, tags: ['pool', 'jelly', 'water', 'wobbly'] };
  },
});

export const FAMILIES_PROPS = [lollitree, gumdrops, frostmound, canefence, flosstree, candyflowers, candygrass, candymush, gumballlamp, chocobench, sweets, rockcandy, mallows, swirlarch, candysign, jellypool];

// ---------- backgrounds ----------
const SKY = skyOf({
  dawn: ['#9a9ae0', '#ffb8d8', '#ffe4c8'],
  day: ['#8ad0ff', '#c4ecff', '#fff4f8'],
  golden: ['#a8a0e8', '#ffc0b0', '#ffe8a8'],
  dusk: ['#6a58b0', '#d880c0', '#ffb8a0'],
  night: ['#2a2860', '#4a3a88', '#8a5aa8'],
}, { moon: '#fff0fa' });
const LIGHTS = lightsOf({ dawn: '#ffc8d8', golden: '#ffd8a0', dusk: '#ff9ac8', night: '#7a6ad0', nightTint: '#4a4294' });

/// A far lollipop: a stick and a disc (and its swirl when it's near enough).
function farLolly(B, x, y, R, stickH, ramp, near = false) {
  B.path('Lolly stick', rod(x, y + 4, x, y - stickH, max(1.6, R * 0.22)), { ramp: 'candy_icing', tone: 0.6, shade: 0.4 });
  if (near) B.ell('Candy edge', x + R * 0.06, y - stickH - R * 0.8 + R * 0.1, R, R, { ramp, tone: 2, shade: 0.4 });
  const id = B.ell('Lolly', x, y - stickH - R * 0.8, R, R, { ramp, tone: near ? 0.9 : 0.8, shade: 0.45, rim: near ? 0.5 : 0.3, gloss: near ? 0.4 : 0 });
  if (near) B.line('Swirl', spiral(x, y - stickH - R * 0.8, 0.4, R * 0.8, 2, x * 7), { ramp: 'candy_icing', tone: 0.1, w: R * 0.18, clip: id });
}
// The candy frame along the bottom of the view: dark gumdrops and fat candy grass at one corner, a big lollipop
// (or a cane, or a floss tree) near the far end of a wide tile, so it passes now and then.
function candyFrame(kind, seed) {
  const r = rngOf(seed);
  const fg = builder();
  const C = { ramp: 'candy_cocoa', tone: 2.1, shade: 0.3 };
  fg.path('Gumdrop', dome(70, 30, 130, 96, 0.4), C);
  fg.path('Gumdrop', dome(165, 36, 84, 62, 0.4), { ...C, tone: 1.9 });
  fg.path('Candy grass', tuft(r, 250, 70, 26, 5, 0.1, 8), { ...C, tone: 2 });
  fg.path('Candy grass', tuft(r, 620, 90, 22, 6, -0.1, 8), { ...C, tone: 2 });
  if (kind === 'lolly') {
    fg.path('Lolly stick', rod(1000, 30, 1004, -150, 11), { ...C, tone: 1.9 });
    fg.ell('Big lolly', 1004, -184, 40, 40, C);
    fg.line('Swirl', spiral(1004, -184, 1, 33, 2.2, 30), { ramp: 'candy_cocoa', tone: 1.4, w: 4.4, alpha: 0.6 });
  } else if (kind === 'cane') {
    fg.path('Cane', ribbonOf([[990, 40], [990, -120], ...arc(1014, -120, 24, 24, 180, 360, 9).slice(1), [1038, -102]], 14, 14), C);
  } else {
    fg.path('Floss trunk', [[994, 40], [988, -90], [1020, -90], [1014, 40]], { ...C, tone: 1.9 });
    fg.path('Floss tree', puffs(1004, -130, 66, 52, 8, 0.28, { seed: 5 }), C);
  }
  fg.path('Gumdrop', dome(1080, 34, 70, 52, 0.4), { ...C, tone: 1.9 });
  return [{ id: 'frame', name: 'Candy frame', scroll: 1.35, y: 360, w: 1120, ink: 0.55, shapes: fg.shapes }];
}
function bgFrostingHills() {
  const W = 640;
  const c = builder();
  [[90, -150, 46, 14, 'candy_icing'], [300, -176, 38, 11, 'candy_pink'], [470, -140, 56, 15, 'candy_icing'], [590, -172, 30, 9, 'candy_sky']].forEach(([x, y, rx, ry, ramp], i) => cloudShape(c, x, y, rx, ry, 3 + i, { ramp, tone: ramp === 'candy_icing' ? 0.1 : 0.3, alpha: 0.92 }));
  // far sugar mountains with icing caps
  const m = builder();
  const peaks = [[70, 62, 90], [205, 88, 110], [330, 54, 80], [455, 96, 120], [575, 66, 85]];
  const mt = peaksTop(W, -40, peaks);
  m.path('Sugar mountains', stripUnder(mt), { ramp: 'candy_grape', tone: 0.7, shade: 0.35, rim: 0.3 });
  capsOf(mt, peaks, -40, 22, 5).forEach((cp) => m.path('Icing cap', cp, { ramp: 'candy_icing', tone: 0.1, shade: 0.3, rim: 0.3 }));
  // far frosting hills, pink, little lollipops on them
  const f = builder();
  const ft = ridgeTop(W, -40, [[2, 12, 0.6], [3, 8, 2.1], [5, 3, 0.4]]);
  wrapEach(W, placesAlong(W, 7, 64, 7, 12), 9, (x, i) => farLolly(f, x, topAt(ft, x) + 3, 6.5, 14, ['candy_sky', 'candy_lemon', 'candy_grape', 'candy_mint'][i % 4]));
  f.path('Pink hills', stripUnder(ft), { ramp: 'candy_pink', tone: 0.75, shade: 0.4, rim: 0.3 });
  f.path('Frosting', bandUnder(ft, 3.5, placesAlong(W, 8, 50, 6).map((x) => ({ x, len: 5 + (x % 5), w: 12 }))), { ramp: 'candy_icing', tone: 0.1, shade: 0.25 });
  // mid mint hills, chocolate drizzle, gumdrops and lollipops
  const h = builder();
  const ht = ridgeTop(W, -24, [[2, 10, 2.4], [3, 6, 0.9], [4, 3, 1.7]]);
  wrapEach(W, placesAlong(W, 5, 100, 9, 22), 14, (x, i) => farLolly(h, x, topAt(ht, x) + 3, 11, 26, HEADS[i % HEADS.length], true));
  h.path('Mint hills', stripUnder(ht), { ramp: 'candy_mint', tone: 1, shade: 0.45, rim: 0.45 });
  h.path('Chocolate drizzle', bandUnder(ht, 3.4, placesAlong(W, 9, 40, 8).map((x) => ({ x, len: 5 + (x % 7), w: 9 }))), { ramp: 'candy_cocoa', tone: 0.9, shade: 0.35, rim: 0.4, gloss: 0.4 });
  wrapEach(W, placesAlong(W, 6, 80, 10, 12), 9, (x, i) => h.path('Gumdrop', dome(x, topAt(ht, x) + 6, 17, 14, 0.4), { ramp: ['candy_lemon', 'candy_grape', 'candy_berry'][i % 3], tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.4, texture: 'speckle', seed: i }));
  // near ground: the candy meadow
  const g = builder();
  const gt = ridgeTop(W, -8, [[3, 3, 0.5], [5, 2, 1.1]]);
  g.path('Candy meadow', stripUnder(gt), { ramp: 'candy_apple', tone: 1.1, shade: 0.45, rim: 0.45 });
  wrapEach(W, placesAlong(W, 9, 52, 12, 16), 13, (x) => {
    const rr = rngOf(round(x * 10));
    g.path('Candy grass', tuft(rr, x, 24, 9, 5, 0, topAt(gt, x) + 1.5), { ramp: 'candy_apple', tone: 1.5, shade: 0.4, rim: 0.35 });
  });
  wrapEach(W, placesAlong(W, 4, 130, 13, 20), 8, (x, i) => g.path('Jelly bean', [[x - 6, topAt(gt, x) + 1], [x - 5, topAt(gt, x) - 3.4], [x + 1, topAt(gt, x) - 3.8], [x + 6, topAt(gt, x) - 2], [x + 4, topAt(gt, x) + 1.4]], { ramp: ['candy_berry', 'candy_sky', 'candy_lemon', 'candy_grape'][i % 4], tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.6 }));
  return {
    id: 'candy_frosting_hills', name: 'Frosting hills', theme: T, tags: ['hills', 'open', 'lollipops', 'gumdrops'], w: W, h: 360,
    sky: SKY,
    layers: [
      layerOf('clouds', 'Cotton-candy clouds', c, { depth: 0.05, scroll: 0.1, y: 230, haze: 0.1, ink: 0 }),
      layerOf('mountains', 'Sugar mountains', m, { depth: 0.2, scroll: 0.2, y: 236, haze: 0.42 }),
      layerOf('far_hills', 'Pink frosting hills', f, { depth: 0.45, scroll: 0.4, y: 272, haze: 0.2 }),
      layerOf('mid_hills', 'Mint hills', h, { depth: 0.7, scroll: 0.65, y: 314, haze: 0.04 }),
      layerOf('meadow', 'Candy meadow', g, { depth: 0.9, scroll: 0.85, y: 346, haze: 0 }),
    ],
    fog: [{ between: ['mountains', 'far_hills'], y: 240, h: 30, colour: '#fff0f8', alpha: 0.36 }, { between: ['far_hills', 'mid_hills'], y: 294, h: 22, colour: '#fff4fa', alpha: 0.16 }],
    foreground: candyFrame('lolly', 3),
    lights: LIGHTS,
    glows: [],
    seasons: {
      spring: { swap: { candy_mint: 'candy_apple' } },
      autumn: { swap: { candy_mint: 'candy_caramel', candy_apple: 'candy_caramel', candy_pink: 'candy_berry' } },
      winter: { swap: { candy_mint: 'candy_icing', candy_apple: 'candy_icing', candy_pink: 'candy_icing' }, sky: { day: { stops: ['#9ac8f0', '#d8ecff', '#fff8fc'], sun: { x: 0.24, y: 0.16, r: 22, c: '#fff8f0' } } } },
    },
  };
}
function bgLollipopForest() {
  const W = 640;
  const L = [];
  const rows = [
    { id: 'far', name: 'Far lollipop woods', depth: 0.25, scroll: 0.3, y: 252, R: 8, stick: 20, gap: 30, haze: 0.42, n: 18, hill: -10, tone: 0.7 },
    { id: 'mid', name: 'Lollipop woods', depth: 0.5, scroll: 0.5, y: 292, R: 13, stick: 34, gap: 52, haze: 0.18, n: 11, hill: -8, tone: 0.85 },
    { id: 'near', name: 'Near lollipops', depth: 0.75, scroll: 0.72, y: 336, R: 20, stick: 52, gap: 96, haze: 0.02, n: 6, hill: -6, tone: 1.05 },
  ];
  const c = builder();
  [[120, -160, 50, 12], [420, -186, 40, 10], [560, -150, 34, 9]].forEach(([x, y, rx, ry], i) => cloudShape(c, x, y, rx, ry, 7 + i, { ramp: 'candy_icing', tone: 0.1, alpha: 0.88 }));
  L.push(layerOf('clouds', 'Clouds', c, { depth: 0.05, scroll: 0.1, y: 230, haze: 0.1, ink: 0 }));
  rows.forEach((row, k) => {
    const B = builder();
    const top = ridgeTop(W, row.hill, [[2, 3 + k * 2, k], [3, 2 + k, 2 * k + 1]]);
    wrapEach(W, placesAlong(W, row.n, row.gap, 50 + k, row.R + 4), row.R + 2, (x, i) => {
      const rr = rngOf(round(x * 3) + k);
      farLolly(B, x, topAt(top, x) + 4, row.R * (0.82 + rr() * 0.3), row.stick * (0.78 + rr() * 0.35), HEADS[(i + k) % HEADS.length], k >= 1);
    });
    B.path('Ground', stripUnder(top), { ramp: k === 2 ? 'candy_apple' : 'candy_mint', tone: row.tone, shade: 0.4, rim: 0.35 });
    if (k === 2) {
      wrapEach(W, placesAlong(W, 7, 70, 77, 12), 9, (x, i) => B.path('Gumdrop', dome(x, topAt(top, x) + 4, 16, 13, 0.4), { ramp: ['candy_pink', 'candy_lemon', 'candy_grape'][i % 3], tone: 0.85, shade: 0.5, rim: 0.5, gloss: 0.4, texture: 'speckle', seed: i }));
      wrapEach(W, placesAlong(W, 8, 60, 78, 14), 12, (x) => B.path('Candy grass', tuft(rngOf(round(x)), x, 22, 8, 5, 0, topAt(top, x) + 1.5), { ramp: 'candy_apple', tone: 1.5, shade: 0.4, rim: 0.35 }));
    }
    L.push(layerOf(row.id, row.name, B, { depth: row.depth, scroll: row.scroll, y: row.y, haze: row.haze }));
  });
  return {
    id: 'candy_lollipop_forest', name: 'Lollipop forest', theme: T, tags: ['forest', 'lollipops', 'woods'], w: W, h: 360,
    sky: SKY,
    layers: L,
    fog: [{ between: ['far', 'mid'], y: 264, h: 28, colour: '#fff0f8', alpha: 0.3 }, { between: ['mid', 'near'], y: 306, h: 22, colour: '#fff4fa', alpha: 0.14 }],
    foreground: candyFrame('cane', 7),
    lights: LIGHTS,
    glows: [{ x: 120, y: 250, r: 10, c: '#ffd8f0' }, { x: 330, y: 270, r: 9, c: '#d8f0ff' }, { x: 520, y: 240, r: 10, c: '#fff0b0' }],
    seasons: {
      autumn: { swap: { candy_mint: 'candy_caramel', candy_apple: 'candy_caramel', candy_sky: 'candy_grape' } },
      winter: { swap: { candy_mint: 'candy_icing', candy_apple: 'candy_icing' } },
    },
  };
}
function bgChocolateRiver() {
  const W = 640;
  const c = builder();
  [[60, -150, 40, 11], [260, -172, 54, 13], [500, -158, 44, 12]].forEach(([x, y, rx, ry], i) => cloudShape(c, x, y, rx, ry, 21 + i, { ramp: i === 1 ? 'candy_pink' : 'candy_icing', tone: 0.15, alpha: 0.9 }));
  // far gumdrop mountains: the hills are gumdrops
  const f = builder();
  const ft = ridgeTop(W, -26, [[2, 6, 0.4], [3, 4, 1.9]]);
  const drops = [[60, 92, 70, 'candy_pink'], [175, 120, 92, 'candy_lemon'], [300, 84, 66, 'candy_sky'], [420, 132, 100, 'candy_grape'], [560, 100, 78, 'candy_mint']];
  drops.forEach(([x, w2, h2, ramp], i) => f.path('Gumdrop mountain', dome(x, topAt(ft, x) + 10, w2, h2, 0.4), { ramp, tone: 0.75, shade: 0.45, rim: 0.4, texture: 'speckle', seed: 30 + i }));
  f.path('Far meadow', stripUnder(ft), { ramp: 'candy_mint', tone: 0.7, shade: 0.35 });
  // the far bank: lollipops and candy canes
  const b = builder();
  const bt = ridgeTop(W, -18, [[2, 4, 0.7], [3, 3, 2.2]]);
  wrapEach(W, placesAlong(W, 6, 90, 72, 16), 12, (x, i) => farLolly(b, x, topAt(bt, x) + 3, 9, 22, HEADS[(i + 2) % HEADS.length], true));
  wrapEach(W, placesAlong(W, 5, 100, 73, 14), 10, (x) => {
    const y = topAt(bt, x) + 3;
    const id = b.path('Candy cane', ribbonOf([[x, y], [x, y - 30], ...arc(x + 6, y - 30, 6, 6, 180, 360, 6).slice(1), [x + 12, y - 26]], 4.4, 4.2), { ramp: 'candy_icing', tone: 0.4, shade: 0.4, rim: 0.4 });
    stripesIn(b, id, [x - 4, y - 40, x + 16, y + 2], { bw: 2.2, gap: 5.4, ramp: 'candy_berry' });
  });
  b.path('Far bank', stripUnder(bt), { ramp: 'candy_apple', tone: 0.9, shade: 0.4, rim: 0.35 });
  // the chocolate river: a wide band, milk swirls, marshmallows floating
  const rv = builder();
  const rt = ridgeTop(W, -12, [[2, 1.2, 0.4]]);
  rv.path('Chocolate river', stripUnder(rt, 60), { ramp: 'candy_cocoa', tone: 1.2, shade: 0.3, rim: 0.5, gloss: 0.4 });
  placesAlong(W, 6, 90, 81, 30).forEach((x, i) => rv.line('Milk swirl', [[x - 20, -4 + (i % 2) * 6], [x - 7, -6.4 + (i % 2) * 6], [x + 7, -3 + (i % 2) * 6], [x + 20, -5.4 + (i % 2) * 6]], { ramp: 'candy_cocoa', tone: 0.2, w: 1.8, alpha: 0.75 }));
  placesAlong(W, 3, 160, 82, 30).forEach((x, i) => {
    rv.path('Floating marshmallow', rrect(x - 6, 2 - 7, x + 6, 2, 2.6), { soft: false, ramp: i % 2 ? 'candy_pink' : 'candy_icing', tone: 0.35, shade: 0.5, rim: 0.5 });
    rv.line('Ripple', arc(x, 3.4, 11, 2.4, 0, 180, 8), { ramp: 'candy_cocoa', tone: 0.4, w: 1, alpha: 0.7 });
  });
  // the near bank: pink frosting with drips
  const g = builder();
  const gt = ridgeTop(W, -5, [[3, 3, 1.2], [5, 2, 0.3]]);
  g.path('Near bank', stripUnder(gt), { ramp: 'candy_pink', tone: 0.85, shade: 0.45, rim: 0.45 });
  g.path('Frosting edge', bandUnder(gt, 3.2, placesAlong(W, 10, 40, 91).map((x) => ({ x, len: 4 + (x % 4), w: 8 }))), { ramp: 'candy_icing', tone: 0.1, shade: 0.25, rim: 0.3 });
  wrapEach(W, placesAlong(W, 5, 110, 92, 14), 10, (x, i) => g.path('Gumdrop', dome(x, topAt(gt, x) + 4, 15, 12, 0.4), { ramp: ['candy_lemon', 'candy_sky', 'candy_grape'][i % 3], tone: 0.85, shade: 0.5, rim: 0.5, gloss: 0.4, texture: 'speckle', seed: 40 + i }));
  return {
    id: 'candy_chocolate_river', name: 'Chocolate river', theme: T, tags: ['river', 'gumdrops', 'candy canes'], w: W, h: 360,
    sky: SKY,
    layers: [
      layerOf('clouds', 'Clouds', c, { depth: 0.05, scroll: 0.1, y: 226, haze: 0.1, ink: 0 }),
      layerOf('gumdrop_hills', 'Gumdrop mountains', f, { depth: 0.3, scroll: 0.3, y: 268, haze: 0.3 }),
      layerOf('far_bank', 'Far bank', b, { depth: 0.55, scroll: 0.55, y: 302, haze: 0.08 }),
      layerOf('river', 'Chocolate river', rv, { depth: 0.7, scroll: 0.7, y: 324, haze: 0 }),
      layerOf('near_bank', 'Near bank', g, { depth: 0.9, scroll: 0.88, y: 352, haze: 0 }),
    ],
    fog: [{ between: ['gumdrop_hills', 'far_bank'], y: 280, h: 26, colour: '#fff0f6', alpha: 0.26 }],
    foreground: candyFrame('floss', 11),
    lights: LIGHTS,
    glows: [],
    seasons: {
      autumn: { swap: { candy_apple: 'candy_caramel', candy_mint: 'candy_caramel', candy_pink: 'candy_berry' } },
      winter: { swap: { candy_apple: 'candy_icing', candy_mint: 'candy_icing', candy_pink: 'candy_icing' } },
    },
  };
}
const bgFamily = (id, name, make) => ({ id, name, kind: 'background', cat: 'Backgrounds', draft: () => make() });
export const FAMILIES_BG = [bgFamily('bg_frosting_hills', 'Frosting hills', bgFrostingHills), bgFamily('bg_lollipop_forest', 'Lollipop forest', bgLollipopForest), bgFamily('bg_chocolate_river', 'Chocolate river', bgChocolateRiver)];
export const BACKGROUNDS = [bgFrostingHills, bgLollipopForest, bgChocolateRiver];

export const FAMILIES = [...FAMILIES_PROPS, ...FAMILIES_BG];

// ---------- effects ----------
const FXT = { theme: T };
const PASTEL = ['#ff9ac8', '#9ae0ff', '#fff28a', '#c8a8ff', '#a8f0d0'];
export const FX = [
  fx('candy_sprinkle_drift', 'Sprinkles on the breeze', { ...FXT, dur: 6, loop: true, cat: 'ambient', element: 'candy', size: 'big', tags: ['sprinkles', 'confetti', 'air'], layers: [
    drift(6, { name: 'Sprinkles', shape: 'confetti', colors: PASTEL, n: 14, w: 240, h: 150, y: -60, s0: 4.2, s1: 4.2, cycles: 1, xcycles: 1, sway: 10, swayK: 2, spin: 2, seed: 5 }),
    drift(6, { name: 'Far sprinkles', shape: 'confetti', colors: PASTEL, n: 9, w: 240, h: 150, y: -60, s0: 2.6, s1: 2.6, cycles: 1, xcycles: 1, sway: 6, swayK: 1, spin: 1, a0: 0.6, a1: 0.6, seed: 9 }),
  ] }),
  fx('candy_sugar_sparkle', 'Sugar sparkle in the air', { ...FXT, dur: 4, loop: true, cat: 'ambient', element: 'candy', size: 'big', tags: ['sparkles', 'sugar', 'shine'], layers: [
    drift(4, { name: 'Sugar sparkles', shape: 'sparkle', colors: ['#fff6fc', '#ffe0f0', '#e0f6ff'], n: 14, w: 220, h: 140, y: -56, s0: 4, s1: 4, cycles: -1, xcycles: 0, sway: 4, swayK: 1, twinkle: 0.8, twK: 3, seed: 3 }),
    drift(4, { name: 'Pink glints', shape: 'twinkle', colors: ['#ffc0e0', '#c0e4ff'], n: 7, w: 220, h: 140, y: -56, s0: 3, s1: 3, cycles: -1, xcycles: 0, sway: 3, swayK: 1, twinkle: 1, twK: 2, a0: 0.8, a1: 0.8, seed: 13 }),
  ] }),
  fx('candy_floss_drift', 'Drifting cotton candy', { ...FXT, dur: 8, loop: true, cat: 'ambient', element: 'candy', size: 'big', tags: ['cotton candy', 'fluff', 'wind'], layers: [
    drift(8, { name: 'Floss puffs', shape: 'cloud', colors: ['#ffc0e0', '#c0e4ff', '#e4d0ff'], n: 6, w: 260, h: 140, y: -60, s0: 8, s1: 8, cycles: 0, xcycles: 1, sway: 10, swayK: 2, a0: 0.85, a1: 0.85, seed: 7 }),
    drift(8, { name: 'Floss wisps', shape: 'fluff', colors: ['#ffd8ec', '#d8ecff'], n: 6, w: 260, h: 140, y: -60, s0: 5, s1: 5, cycles: 0, xcycles: 2, sway: 8, swayK: 2, seed: 17 }),
  ] }),
  fx('candy_lolly_swirl', 'Lollipop swirl', { ...FXT, dur: 1.2, cat: 'magic', element: 'candy', size: 'hit', tags: ['swirl', 'spell', 'lollipop'], layers: [
    glow({ t1: 0.9, s0: 6, s1: 30, color: '#ffb8dc', core: '#fff4fa', a0: 0.8 }),
    swirl({ t1: 1.1, s0: 6, s1: 28, n: 2, turns: 1.2, thick: 6, spin: 1, color: '#ff8cc6', core: '#ffffff', a0: 1, a1: 0, ease: 'out' }),
    swirl({ t1: 1.1, s0: 4, s1: 22, n: 2, turns: 1.2, thick: 3.6, spin: 1, color: '#fff4fa', core: '#ffffff', a0: 0.9, a1: 0, ease: 'out', r0: 90, r1: 90 }),
    sparkles({ t0: 0.2, t1: 1.1, n: 7, s0: 3.6, s1: 2.6, spread0: 10, spread1: 36, color: '#fff0a8', seed: 4 }),
  ] }),
  fx('candy_sweet_burst', 'Sweet burst', { ...FXT, dur: 0.9, cat: 'impact', element: 'candy', size: 'hit', tags: ['hit', 'candy', 'burst'], layers: [
    glow({ t1: 0.35, s0: 4, s1: 22, color: '#ffc8e4', core: '#ffffff', a0: 1 }),
    ring({ t1: 0.5, s0: 4, s1: 30, thick: 4, color: '#ff9ac8', core: '#fff4fa' }),
    burst({ t1: 0.9, n: 7, shape: ['candy', 'heart', 'star'], colors: ['#ff8cc6', '#7cc8ff', '#ffdc5a'], s0: 4.4, s1: 3.6, spread0: 6, spread1: 36, spin: 0.5, fall: 10, seed: 6 }),
  ] }),
  fx('candy_sugar_rush', 'Sugar rush', { ...FXT, dur: 2, loop: true, cat: 'buff', element: 'candy', size: 'hit', tags: ['buff', 'speed', 'sweet'], layers: [
    halo({ t1: 2, s0: 24, s1: 24, color: '#ffb0d8', core: '#fff4fa', squash: 0.32, y: 0, rim: true, pulse: 0.12, cycles: 2, a0: 0.7, a1: 0.7 }),
    emit(2, { name: 'Rising sweets', shape: ['candy', 'heart', 'sparkle'], colors: ['#ff8cc6', '#7cc8ff', '#ffdc5a'], n: 6, w: 34, h: 6, y: -4, s0: 2.6, s1: 3.6, rise: 40, sway: 4, cycles: 2, seed: 8 }),
  ] }),
  fx('candy_gumdrop_pickup', 'Gumdrop pickup', { ...FXT, dur: 0.8, cat: 'pickup', element: 'candy', size: 'tap', tags: ['pickup', 'gather', 'gumdrop'], layers: [
    glyph({ t1: 0.8, shape: 'candy', s0: 3, s1: 8, color: '#ff8cc6', core: '#fff4fa', bob: 2, bobK: 1, y: -10, rise: 0 }),
    sparkles({ t1: 0.7, n: 6, s0: 3, s1: 2, spread0: 4, spread1: 20, y: -10, color: '#fff0a8', seed: 2 }),
    ring({ t1: 0.45, s0: 3, s1: 18, y: -10, thick: 3, color: '#ffc8e4' }),
  ] }),
  fx('candy_heart_shower', 'Candy-heart shower', { ...FXT, dur: 1.6, cat: 'heal', element: 'candy', size: 'hit', tags: ['heal', 'hearts', 'sweet'], layers: [
    glow({ t1: 1.2, s0: 10, s1: 32, color: '#ffc0dc', core: '#fff8fc', a0: 0.6 }),
    emit(1.6, { name: 'Falling hearts', shape: 'heart', colors: ['#ff8cc6', '#ee4a78', '#ffc0dc'], n: 7, w: 50, h: 10, y: -46, s0: 3.6, s1: 3, rise: -40, sway: 5, cycles: 1, once: true, seed: 11 }),
    sparkles({ t0: 0.3, t1: 1.4, n: 6, s0: 3, s1: 2, spread0: 10, spread1: 30, color: '#ffffff', seed: 12 }),
  ] }),
];

// ---------- the saved picks ----------
// [family, seed, seasons, extra tags, night]: drafted with ../../../../tools/zz-lib-whimsy (looked at, then kept).
export const SAVED = [
  ['lollitree', 1, ['spring', 'autumn', 'winter']],
  ['lollitree', 2, ['winter']],
  ['lollitree', 3, []],
  ['lollitree', 4, ['autumn']],
  ['gumdrops', 1, ['winter']],
  ['gumdrops', 2, []],
  ['gumdrops', 3, ['winter']],
  ['frostmound', 1, ['spring', 'winter']],
  ['frostmound', 2, []],
  ['frostmound', 3, []],
  ['canefence', 1, ['winter']],
  ['canefence', 2, []],
  ['canefence', 3, ['winter']],
  ['flosstree', 1, ['spring', 'autumn', 'winter']],
  ['flosstree', 2, ['winter']],
  ['flosstree', 3, []],
  ['candyflowers', 1, ['autumn', 'winter']],
  ['candyflowers', 2, []],
  ['candyflowers', 3, []],
  ['candygrass', 1, ['spring', 'autumn', 'winter']],
  ['candygrass', 2, []],
  ['candymush', 1, ['winter']],
  ['candymush', 2, []],
  ['candymush', 3, []],
  ['gumballlamp', 1, ['winter'], [], true],
  ['gumballlamp', 2, [], [], true],
  ['chocobench', 1, ['winter']],
  ['chocobench', 2, []],
  ['sweets', 1, []],
  ['sweets', 2, []],
  ['sweets', 3, []],
  ['rockcandy', 1, [], [], true],
  ['rockcandy', 2, [], [], true],
  ['mallows', 1, ['winter']],
  ['mallows', 2, []],
  ['swirlarch', 1, ['spring', 'winter']],
  ['candysign', 1, ['winter']],
  ['candysign', 2, []],
  ['jellypool', 1, ['winter']],
  ['jellypool', 2, []],
];
