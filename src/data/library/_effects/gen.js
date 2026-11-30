// The art library's shared effects (docs/library.md "Effects"): seeded generators, a family for each kind of effect
// the game shares, drafting endless variants (every seed its own): combat (slashes and trails for every weapon,
// projectiles, hits by size, crits, blocks, misses, knockback, landing dust, dashes), magic in 16 elements (a cast, a
// projectile, a burst in three sizes, a ring, a rise, a field, an aura and a beam each), status and buffs, feedback
// and pickups, ambient life and weather.
//   FAMILIES   [{ id, name, group, cat, opts: { <option>: [choices] }, draft(seed, opts) }]: a draft is an effect in
//              the studio's effect format (layers on a timeline; render/madefx.js paints them) with the library's
//              fields (theme, group, cat, element, size, loop, tags) and where it came from (family, seed, opts)
//   SAVED      [[id, family, seed, opts]]: the drafts saved in this folder, a file each (<group>/<id>.js), as first drafted
// Pure functions of the seed: never an unseeded random. The player's rules hold in every draft: cute, never gross (no eye-like
// spots, no clusters of tiny dots, sparkles not specks), soft colours (the painter adds soft ink), smooth eased motion
// with a little bounce, and big moments never simple.

export const GROUPS = {
  combat: 'Combat',
  magic: 'Magic by element',
  status: 'Status and buffs',
  feedback: 'Feedback and pickups',
  ambient: 'Ambient and weather',
};

const R2 = (v) => Math.round(v * 100) / 100;
const N = (v) => Math.max(1, Math.round(v));
const DEG = Math.PI / 180;
// The same seeded random as the studio's generators (tools/studio/core/gen.js rngOf).
export function rngOf(seed) {
  let s = (Math.floor(Number(seed) * 2654435761) ^ 0x9e3779b9) >>> 0 || 1;
  const r = () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
  r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.range = (a, b) => a + r() * (b - a);
  r.pick = (list) => list[Math.floor(r() * list.length)];
  return r;
}
const choose = (r, v, list) => (list.includes(v) ? v : r.pick(list));

// An effect being drafted: its layers in order (numbers to hundredths, nothing left undefined, every layer inside the
// effect's time); `loop` adds a layer spanning the whole loop at a steady strength.
function fxDraft(name, dur, meta) {
  const D = R2(dur);
  const layers = [];
  const f = {
    D,
    at: (u) => R2(D * u),
    add(lname, kind, o) {
      const L = { id: `l${layers.length + 1}`, name: lname, kind };
      for (const [k, v] of Object.entries(o)) {
        if (v === undefined || v === null || v === false) continue;
        L[k] = typeof v === 'number' ? R2(v) : v;
      }
      L.t0 = R2(Math.max(0, L.t0 ?? 0));
      L.t1 = R2(Math.min(D, L.t1 ?? D));
      if (L.t1 - L.t0 < 0.04) {
        L.t1 = R2(Math.min(D, L.t0 + 0.08));
        L.t0 = R2(Math.min(L.t0, L.t1 - 0.04));
      }
      layers.push(L);
      return L;
    },
    loop(lname, kind, o) {
      const a = o.a ?? 1;
      const { a: _a, ...rest } = o;
      return f.add(lname, kind, { t0: 0, t1: D, ease: 'linear', a0: a, a1: a, ...rest });
    },
    done: (extra = {}) => ({ name, dur: D, theme: 'shared', ...meta, ...extra, layers }),
  };
  return f;
}
const meta = (family, seed, opts, o) => ({ group: o.group, cat: o.cat, ...(o.element ? { element: o.element } : {}), ...(o.size ? { size: o.size } : {}), loop: !!o.loop, tags: o.tags, family, seed, ...(opts && Object.keys(opts).length ? { opts } : {}) });

// =====================================================================================================================
// Magic by element
// =====================================================================================================================
// Each element's colours (main, light heart, accent, a third), its bits (what flies out), its head (what a shot
// carries), its mark (its own icon), its circle's figure, what rises from it, and how its bits move.
export const ELEMENTS = {
  fire: { name: 'Fire', col: '#ff9e6b', core: '#fff2c4', acc: '#ffd36b', alt: '#ff8fa0', bits: ['flame', 'ember'], head: 'flame', mark: 'flame', fig: 'star', rise: 'flame', motion: 'rise' },
  ice: { name: 'Ice', col: '#9fdcf5', core: '#ffffff', acc: '#d4f2ff', alt: '#b8c8ff', bits: ['crystal', 'flake'], head: 'crystal', mark: 'flake', fig: 'hex', rise: 'flake', motion: 'fall' },
  water: { name: 'Water', col: '#7fc0f0', core: '#ffffff', acc: '#b8e6ff', alt: '#8ee0e0', bits: ['drop', 'bubble'], head: 'drop', mark: 'drop', fig: 'flower', rise: 'bubble', motion: 'arc' },
  wind: { name: 'Wind', col: '#a8ecd2', core: '#ffffff', acc: '#dcfff0', alt: '#c8f0ff', bits: ['leaf', 'feather'], head: 'swirl', mark: 'swirl', fig: 'tri', rise: 'leaf', motion: 'swirl' },
  earth: { name: 'Earth', col: '#d8b088', core: '#fff0d8', acc: '#b8d88a', alt: '#e8c8a0', bits: ['rock'], head: 'rock', mark: 'rock', fig: 'square', rise: 'rock', motion: 'fall' },
  thunder: { name: 'Thunder', col: '#ffe066', core: '#ffffff', acc: '#c9b2ff', alt: '#fff3a8', bits: ['zap', 'sparkle'], head: 'orb', mark: 'zap', fig: 'star', rise: 'zap', motion: 'out' },
  nature: { name: 'Nature', col: '#9edc84', core: '#f4ffe8', acc: '#f6a8c0', alt: '#ffe48a', bits: ['leaf', 'petal', 'flower'], head: 'flower', mark: 'leaf', fig: 'flower', rise: 'petal', motion: 'fall' },
  holy: { name: 'Holy', col: '#ffe08a', core: '#fffbe8', acc: '#fff2c0', alt: '#ffd0e0', bits: ['twinkle', 'sparkle'], head: 'twinkle', mark: 'sun', fig: 'flower', rise: 'twinkle', motion: 'rise' },
  shadow: { name: 'Shadow', col: '#a68ae0', core: '#f0e6ff', acc: '#c8a8ff', alt: '#8fa0f0', bits: ['wisp', 'moon'], head: 'moon', mark: 'moon', fig: 'star', rise: 'wisp', motion: 'rise' },
  stars: { name: 'Stars', col: '#b8b8f4', core: '#ffffff', acc: '#ffe9a8', alt: '#ffc8e8', bits: ['star', 'twinkle'], head: 'star', mark: 'star', fig: 'star', rise: 'star', motion: 'out' },
  candy: { name: 'Candy', col: '#ffa8d0', core: '#fff4fa', acc: '#a8e8f0', alt: '#ffe08a', bits: ['candy', 'heart'], head: 'candy', mark: 'candy', fig: 'flower', rise: 'heart', motion: 'arc' },
  music: { name: 'Music', col: '#c0a8ff', core: '#ffffff', acc: '#ffb8d8', alt: '#a8e0ff', bits: ['note', 'notes'], head: 'note', mark: 'notes', fig: 'flower', rise: 'note', motion: 'rise' },
  dream: { name: 'Dream', col: '#e0b8ff', core: '#fff8ff', acc: '#b8d8ff', alt: '#ffc8e0', bits: ['bubble', 'moon', 'star'], head: 'moon', mark: 'moon', fig: 'flower', rise: 'bubble', motion: 'rise' },
  time: { name: 'Time', col: '#f0d090', core: '#fffbe8', acc: '#a8d8e8', alt: '#e8c0a0', bits: ['clock', 'sparkle'], head: 'clock', mark: 'hourglass', fig: 'square', rise: 'sparkle', motion: 'out' },
  metal: { name: 'Metal', col: '#c8d0e0', core: '#ffffff', acc: '#f0d890', alt: '#b8c8d8', bits: ['gear', 'sparkle'], head: 'gear', mark: 'gear', fig: 'hex', rise: 'gear', motion: 'fall' },
  poison: { name: 'Poison', col: '#b6a0e8', core: '#f6fff0', acc: '#a8e8b0', alt: '#d0f0a0', bits: ['bubble', 'drop'], head: 'drop', mark: 'drop', fig: 'flower', rise: 'bubble', motion: 'rise' },
};
const EL_IDS = Object.keys(ELEMENTS);
// How a shot's head turns: tips trail behind (flames, drops), crystals lead, round things spin, notes stay upright.
const HEADS = { flame: { aimed: -90 }, crystal: { aimed: 90 }, drop: { aimed: -90 }, swirl: { spin: 2 }, rock: { spin: 1 }, orb: { upright: true }, flower: { spin: 1.5 }, twinkle: { spin: 1 }, moon: { spin: 0.6 }, star: { spin: 1.5 }, candy: { spin: 2 }, note: { upright: true }, clock: { spin: 0.5 }, gear: { spin: 2 } };
// How an element's bits move as they fly out: flames and light rise, rocks and ice fall, water arcs.
const MOTION = { rise: (k) => ({ rise: 16 * k }), fall: (k) => ({ rise: 6 * k, fall: 30 * k }), arc: (k) => ({ rise: 18 * k, fall: 34 * k }), out: () => ({}), swirl: () => ({ sway: 5 }) };
const TRAIL_MOVE = { rise: { rise: 8 }, fall: { fall: 14 }, arc: { fall: 10 }, out: {}, swirl: { rise: 3 } };
const SIZES = { tap: { k: 0.62, d: 0.42, n: 0.6, name: 'tap' }, hit: { k: 1, d: 0.62, n: 1, name: 'hit' }, big: { k: 1.6, d: 1.02, n: 1.5, name: 'big' } };
const bitsLayer = (el) => ({ shape: el.bits, colors: [el.col, el.acc], core: el.core, alt: el.alt });

// Each element's own shape in a burst (k its size, at y, n its count scale).
function signature(f, e, el, r, { k, y, n, x = 0 }) {
  const at = f.at;
  const D = f.D;
  const sd = () => r.int(1, 99);
  switch (e) {
    case 'fire':
      f.add('Flare', 'star', { t0: 0, t1: at(0.32), x, y, n: 8, s0: 6 * k, s1: 26 * k, a0: 1, a1: 0, r1: 20, color: el.acc, core: el.core });
      f.add('Flames', 'icons', { t0: at(0.04), t1: D, x, y, n: N(5 * n), s0: 4 * k, s1: 3 * k, spread0: 4, spread1: 22 * k, rise: 18 * k, shape: 'flame', colors: [el.col, el.alt], core: el.core, seed: sd(), stagger: 0.2, tilt: 10 });
      break;
    case 'ice':
      f.add('Shards', 'shards', { t0: 0, t1: at(0.55), x, y, n: 9, s0: 6 * k, s1: 30 * k, a0: 1, a1: 0, thick: 4 * k, color: el.acc, seed: sd() });
      f.add('Crystals', 'icons', { t0: at(0.02), t1: at(0.92), x, y, n: N(6 * n), s0: 4.2 * k, s1: 3.4 * k, spread0: 3, spread1: 24 * k, aimed: 90, shape: 'crystal', colors: [el.col, el.acc], core: el.core, seed: sd(), stagger: 0.1 });
      break;
    case 'water':
      f.add('Splash', 'icons', { t0: 0, t1: D, x, y, n: N(8 * n), s0: 3.6 * k, s1: 3 * k, cone: 150, aim: -90, spread0: 3, spread1: 26 * k, rise: 10 * k, fall: 40 * k, aimed: -90, shape: 'drop', colors: [el.col, el.acc], core: el.core, seed: sd(), stagger: 0.12 });
      f.add('Bubbles', 'bubbles', { t0: at(0.05), t1: D, x, y, n: N(5 * n), s0: 2.6 * k, s1: 3.6 * k, a0: 1, a1: 0.7, spread0: 2, spread1: 16 * k, rise: 22 * k, sway: 3, color: el.col, core: el.core, seed: sd() });
      break;
    case 'wind':
      f.add('Whirl', 'swirl', { t0: 0, t1: at(0.85), x, y, n: 3, s0: 6 * k, s1: 22 * k, a0: 0.95, a1: 0, turns: 0.8, thick: 4 * k, spin: 0.9, color: el.col, core: el.core });
      f.add('Leaves', 'icons', { t0: at(0.05), t1: D, x, y, n: N(5 * n), s0: 3.8 * k, s1: 3.4 * k, spread0: 4, spread1: 30 * k, sway: 6, spin: 1.2, shape: ['leaf', 'feather'], colors: [el.col, '#c8e8a8'], core: el.core, seed: sd() });
      break;
    case 'earth':
      f.add('Rocks', 'icons', { t0: 0, t1: D, x, y, n: N(5 * n), s0: Math.max(3, 4.6 * k), s1: Math.max(2.8, 4 * k), cone: 140, aim: -90, spread0: 3, spread1: 24 * k, rise: 8 * k, fall: 44 * k, spin: 0.8, shape: 'rock', colors: [el.col, el.alt], core: el.core, seed: sd() });
      f.add('Dust', 'puffs', { t0: 0, t1: at(0.8), x, y: y + 4 * k, n: 5, s0: 5 * k, s1: 8 * k, a0: 0.9, a1: 0, spread0: 3, spread1: 20 * k, rise: 6, color: '#f6ecdc', core: '#e0c8a8', seed: sd() });
      break;
    case 'thunder':
      f.add('Bolts', 'bolt', { t0: 0, t1: at(0.55), x, y, n: 4, s0: 8 * k, s1: 26 * k, a0: 1, a1: 0, thick: 2.2 * Math.sqrt(k), segs: 4, fork: 0, flick: 4, r0: r.int(0, 40), color: el.col, core: el.core, seed: sd() });
      f.add('Flash star', 'star', { t0: 0, t1: at(0.25), x, y, n: 4, s0: 6 * k, s1: 22 * k, a0: 1, a1: 0, color: el.acc, core: el.core });
      break;
    case 'nature':
      f.add('Bloom', 'bloom', { t0: 0, t1: at(0.55), x, y, n: r.pick([5, 6]), s0: 5 * k, s1: 20 * k, a0: 1, a1: 0, open: 0.7, r1: 40, color: el.acc, core: el.core });
      f.add('Leaves', 'icons', { t0: at(0.05), t1: D, x, y, n: N(6 * n), s0: 3.6 * k, s1: 3.2 * k, spread0: 3, spread1: 26 * k, fall: 16 * k, sway: 4, spin: 0.6, shape: ['leaf', 'petal', 'leaf', 'flower'], colors: [el.col, el.acc, el.col, '#fff2b8'], core: el.core, alt: el.alt, seed: sd() });
      break;
    case 'holy':
      f.add('Cross glint', 'glyph', { t0: 0, t1: at(0.55), x, y, s0: 4 * k, s1: 15 * k, a0: 1, a1: 0, shape: 'twinkle', r1: 45, color: el.col, core: el.core });
      f.add('Light star', 'star', { t0: 0, t1: at(0.3), x, y, n: 8, s0: 6 * k, s1: 24 * k, a0: 0.9, a1: 0, color: el.acc, core: el.core });
      break;
    case 'shadow':
      f.add('Swirl', 'swirl', { t0: 0, t1: at(0.8), x, y, n: 2, s0: 5 * k, s1: 20 * k, a0: 0.9, a1: 0, turns: 1.1, thick: 4.5 * k, spin: -0.8, color: el.col, core: el.core });
      f.add('Moon', 'glyph', { t0: at(0.05), t1: at(0.7), x, y, s0: 2 * k, s1: 9 * k, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'moon', color: el.acc, core: el.core });
      break;
    case 'stars':
      f.add('Star burst', 'icons', { t0: 0, t1: D, x, y, n: N(6 * n), s0: 4 * k, s1: 3 * k, spread0: 3, spread1: 28 * k, spin: 1, shape: 'star', colors: [el.acc, el.alt, el.col], core: el.core, seed: sd(), stagger: 0.12 });
      f.add('Shine', 'star', { t0: 0, t1: at(0.3), x, y, n: 5, s0: 6 * k, s1: 22 * k, a0: 1, a1: 0, r1: 30, color: el.col, core: el.core });
      break;
    case 'candy':
      f.add('Sweets', 'icons', { t0: 0, t1: D, x, y, n: N(6 * n), s0: 4 * k, s1: 3.4 * k, cone: 160, aim: -90, spread0: 3, spread1: 24 * k, rise: 14 * k, fall: 36 * k, spin: 1, shape: ['candy', 'heart', 'candy', 'star'], colors: [el.col, el.alt, el.acc, el.alt], core: el.core, alt: el.acc, seed: sd() });
      f.add('Confetti', 'icons', { t0: at(0.05), t1: D, x, y, n: N(5 * n), s0: 2.4 * k, s1: 2.2 * k, spread0: 4, spread1: 26 * k, fall: 26 * k, sway: 4, flip: 3, shape: 'confetti', colors: [el.acc, el.alt, el.col], core: el.core, seed: sd() });
      break;
    case 'music':
      f.add('Notes', 'icons', { t0: 0, t1: D, x, y, n: N(6 * n), s0: 4 * k, s1: 3.6 * k, spread0: 4, spread1: 26 * k, rise: 12 * k, sway: 4, tilt: 18, shape: ['note', 'notes'], colors: [el.col, el.acc, el.alt], core: el.core, seed: sd() });
      f.add('Sound ring', 'ring', { t0: at(0.12), t1: at(0.75), x, y, s0: 6 * k, s1: 26 * k, a0: 0.7, a1: 0, thick: 3 * k, color: el.acc, core: el.core });
      break;
    case 'dream':
      f.add('Bubbles', 'icons', { t0: 0, t1: D, x, y, n: N(6 * n), s0: 3.4 * k, s1: 4.2 * k, spread0: 3, spread1: 24 * k, rise: 16 * k, sway: 4, shape: 'bubble', colors: [el.col, el.acc, el.alt], core: el.core, seed: sd() });
      f.add('Moon', 'glyph', { t0: 0, t1: at(0.75), x, y, s0: 3 * k, s1: 10 * k, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'moon', r0: -20, r1: 10, color: '#fff2c0', core: el.core });
      break;
    case 'time':
      f.add('Clockwork', 'rune', { t0: 0, t1: at(0.85), x, y, s0: 5 * k, s1: 20 * k, a0: 0.9, a1: 0.9, fadeOut: 0.4, spin: 0.25, spin2: 0.25, figure: 'square', n: 12, color: el.col, core: el.core });
      f.add('Clock', 'glyph', { t0: at(0.04), t1: at(0.7), x, y, s0: 2 * k, s1: 8 * k, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'clock', turn: 2, color: el.col, core: el.core });
      break;
    case 'metal':
      f.add('Cogs', 'icons', { t0: 0, t1: D, x, y, n: N(5 * n), s0: 4.2 * k, s1: 3.6 * k, spread0: 3, spread1: 24 * k, fall: 22 * k, spin: 1.2, shape: 'gear', colors: [el.col, el.acc], core: el.core, seed: sd() });
      f.add('Sparks', 'needles', { t0: 0, t1: at(0.5), x, y, n: 7, s0: 10 * k, s1: 5 * k, a0: 1, a1: 0, spread0: 4, spread1: 28 * k, thick: 2 * k, color: el.acc, core: el.core, seed: sd() });
      break;
    default:
      f.add('Bubbles', 'icons', { t0: 0, t1: D, x, y, n: N(6 * n), s0: 3.2 * k, s1: 4 * k, spread0: 3, spread1: 22 * k, rise: 18 * k, sway: 3, shape: 'bubble', colors: [el.col, el.acc], core: el.core, seed: sd() });
      f.add('Drops', 'icons', { t0: at(0.04), t1: D, x, y, n: N(5 * n), s0: 3.2 * k, s1: 2.8 * k, cone: 150, aim: -90, spread0: 3, spread1: 22 * k, rise: 8 * k, fall: 34 * k, aimed: -90, shape: 'drop', colors: [el.acc, el.col], core: el.core, seed: sd() });
  }
}

// One more layer in an element's own way, for ground rings, rises, fields (loops) and auras (loops).
const FLAVOUR = { fire: 'flames', ice: 'spikes', water: 'ripples', wind: 'swirl', earth: 'spikes', thunder: 'bolts', nature: 'petals', holy: 'rays', shadow: 'wisps', stars: 'twinkles', candy: 'hearts', music: 'notes', dream: 'bubbles', time: 'clockwork', metal: 'cogs', poison: 'bubbles' };
function flavour(f, e, el, form, r) {
  const D = f.D;
  const loop = form === 'field' || form === 'aura';
  const aura = form === 'aura';
  const t = loop ? { t0: 0, t1: D, ease: 'linear' } : { t0: f.at(0.05), t1: D };
  const w = form === 'field' ? 66 : aura ? 26 : form === 'ring' ? 54 : 26;
  const y = aura ? -12 : -2;
  const h = aura ? 26 : 8;
  const sd = r.int(1, 99);
  const emit = (name, shape, o) => f.add(name, 'emit', { ...t, y, w, h, a0: 1, a1: 1, cycles: loop ? 2 : 1, once: !loop, stop: loop ? undefined : 0.5, shape, core: el.core, seed: sd, ease: 'linear', ...o });
  switch (FLAVOUR[e]) {
    case 'flames':
      emit('Flames', 'flame', { n: 6, s0: 4.4, s1: 2.2, rise: aura ? 30 : 20, sway: 2, cycles: loop ? 3 : 2, fin: 0.1, fout: 0.5, tilt: 8, colors: [el.col, el.alt, el.acc] });
      break;
    case 'spikes':
      if (aura) f.add('Circling', 'orbit', { ...t, y: -10, n: 3, s0: 3, s1: 3, a0: 1, a1: 1, spread1: 18, squash: 0.3, spin: 1, bob: 2, shape: el.bits[0], color: el.col, core: el.core });
      else f.add('Spikes', 'spikes', { ...t, ...(loop ? { a0: 0.85, a1: 0.85, s0: 9, s1: 9 } : { a0: 1, a1: 0, s0: 2, s1: form === 'rise' ? 16 : 12, ease: 'out', t1: f.at(0.7) }), y: 0, n: 7, w: form === 'rise' ? 18 : 30, color: e === 'ice' ? el.acc : '#e8cca4', core: el.core });
      break;
    case 'ripples':
      f.add('Ripples', 'ripples', { ...t, y: aura ? 0 : 0, n: loop ? 5 : 3, s0: aura ? 16 : 18, s1: aura ? 16 : 18, a0: 0.9, a1: 0.9, w: aura ? 10 : 60, squash: 0.3, thick: 1.8, cycles: loop ? 2 : undefined, stagger: 0.25, color: el.col, core: el.core, seed: sd });
      break;
    case 'swirl':
      f.add('Whirl', 'swirl', { ...t, y: aura ? -18 : -2, n: 3, s0: aura ? 20 : 24, s1: aura ? 20 : loop ? 24 : 30, a0: 0.55, a1: loop ? 0.55 : 0, squash: aura ? 0.42 : 0.3, turns: 0.7, thick: 3.4, spin: loop ? 1 : 0.8, color: el.col, core: el.core });
      if (e === 'shadow') emit('Wisps', 'wisp', { n: 4, s0: 4.4, s1: 3.2, rise: 24, sway: 3, colors: [el.col, el.acc] });
      break;
    case 'wisps':
      emit('Wisps', 'wisp', { n: 5, s0: 4.6, s1: 3.4, rise: 26, sway: 3, colors: [el.col, el.acc] });
      break;
    case 'bolts':
      if (aura) emit('Zaps', 'zap', { n: 4, s0: 3.2, s1: 2.6, rise: 24, sway: 2, colors: [el.col, el.acc] });
      else f.add('Sparks', 'bolt', { ...t, y: -2, n: 3, s0: 12, s1: form === 'ring' ? 22 : loop ? 12 : 16, a0: 0.9, a1: loop ? 0.9 : 0, thick: 1.8, segs: 4, fork: 0, flick: loop ? 6 : 4, cone: 60, r0: -90, color: el.col, core: el.core, seed: sd });
      break;
    case 'petals':
      emit('Petals', 'petal', { n: 6, s0: 3.6, s1: 3, rise: 22, fall: 18, sway: 6, colors: [el.acc, '#ffe4ec', el.col] });
      break;
    case 'rays':
      f.add('Light', 'rays', { ...t, y: aura ? -40 : -40, n: 3, s0: aura ? 12 : 16, s1: aura ? 12 : 16, a0: 0.8, a1: loop ? 0.8 : 0, w: aura ? 30 : 60, h: 80, angle: 84, cycles: 1, color: el.col, core: el.core, add: true, seed: sd });
      break;
    case 'twinkles':
      f.add('Twinkles', 'drift', { ...t, y: aura ? -20 : -8, n: 5, s0: 2.6, s1: 2.6, a0: 1, a1: loop ? 1 : 0, w: aura ? 40 : 70, h: aura ? 44 : 22, cycles: 0, twinkle: 1, twK: 3, shape: 'twinkle', colors: [el.acc, el.col], core: el.core, seed: sd });
      break;
    case 'hearts':
      emit('Hearts', 'heart', { n: 5, s0: 2.4, s1: 3.4, rise: 26, sway: 4, colors: [el.col, el.alt] });
      break;
    case 'notes':
      emit('Notes', 'note', { n: 5, s0: 3.2, s1: 3.6, rise: 26, sway: 6, tilt: 20, colors: [el.col, el.acc, el.alt], shape: ['note', 'notes'] });
      break;
    case 'bubbles':
      emit('Bubbles', 'bubble', { n: 6, s0: 2.4, s1: 3.6, rise: 26, sway: 3, fout: 0.25, colors: [el.col, el.acc] });
      break;
    case 'clockwork':
      f.add('Clockwork', 'rune', { ...t, y: aura ? 0 : 0, squash: 0.3, s0: aura ? 14 : 22, s1: aura ? 14 : 22, a0: 0.8, a1: loop ? 0.8 : 0, spin: -0.25, spin2: 0.25, figure: 'square', n: 12, color: el.acc, core: el.core });
      break;
    case 'cogs':
      emit('Cogs', 'gear', { n: 5, s0: 3.6, s1: 3, rise: 20, fall: 8, spin: 1, colors: [el.col, el.acc] });
      break;
    default:
      break;
  }
}

function pickEl(seed, o) {
  const r = rngOf(seed);
  const e = ELEMENTS[o.element] ? o.element : r.pick(EL_IDS);
  return { r, e, el: ELEMENTS[e] };
}
const magicMeta = (fam, seed, o, e, form, extra = {}) => meta(fam, seed, o, { group: 'magic', cat: extra.cat ?? 'magic', element: e, size: extra.size, loop: extra.loop, tags: ['magic', e, form] });

const MAGIC = [
  {
    id: 'magic_cast',
    name: 'Spell cast',
    group: 'magic',
    cat: 'magic',
    opts: { element: EL_IDS },
    draft(seed, o = {}) {
      const { r, e, el } = pickEl(seed, o);
      const f = fxDraft(`${el.name} cast`, r.range(0.82, 0.95), magicMeta('magic_cast', seed, o, e, 'cast'));
      const { at, D } = f;
      const x = 11;
      const y = -24;
      f.add('Gathering', 'icons', { t0: 0, t1: at(0.62), x, y, n: 7, s0: 2.8, s1: 2, a0: 0.95, a1: 0.95, spread0: r.range(24, 30), spread1: 2, glide: 'in', stagger: 0.4, ...bitsLayer(el), seed: r.int(1, 99), spin: 0.4 });
      f.add('Circle', 'rune', { t0: at(0.06), t1: at(0.9), x, y, s0: 3, s1: r.range(12, 14), a0: 0.95, a1: 0.95, fadeIn: 0.1, fadeOut: 0.3, ease: 'pop', spin: 0.3, spin2: 0.2, figure: el.fig, n: 10, color: el.col, core: el.core });
      f.add('Heart', 'halo', { t0: at(0.1), t1: at(0.82), x, y, s0: 4, s1: 11, a0: 1, a1: 1, fadeOut: 0.25, pulse: 0.14, cycles: 3, color: el.col, core: el.core, add: true });
      f.add('Circling', 'orbit', { t0: at(0.12), t1: at(0.76), x, y, n: 3, s0: 2.6, s1: 3.2, a0: 1, a1: 1, fadeIn: 0.2, fadeOut: 0.3, spread1: 15, squash: 0.45, spin: 1, ease: 'linear', shape: el.mark, color: el.col, core: el.core, alt: el.alt });
      f.add('Release', 'star', { t0: at(0.7), t1: D, x, y, n: r.pick([4, 6]), s0: 4, s1: 20, a0: 1, a1: 0, r1: r.int(15, 35), color: el.acc, core: el.core });
      f.add('Release ring', 'ring', { t0: at(0.72), t1: D, x, y, s0: 4, s1: 24, a0: 0.9, a1: 0, thick: 4, color: el.col, core: el.core });
      f.add('Sparkles', 'sparkles', { t0: at(0.7), t1: D, x, y, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 24, rise: 4, color: el.acc, core: el.core, seed: r.int(1, 99) });
      return f.done();
    },
  },
  {
    id: 'magic_projectile',
    name: 'Spell shot',
    group: 'magic',
    cat: 'projectile',
    opts: { element: EL_IDS },
    draft(seed, o = {}) {
      const { r, e, el } = pickEl(seed, o);
      const f = fxDraft(`${el.name} shot`, r.range(0.62, 0.72), magicMeta('magic_projectile', seed, o, e, 'projectile', { cat: 'projectile' }));
      const { at, D } = f;
      const go = 0.84;
      const dx = r.int(140, 165);
      const lob = { earth: 24, candy: 18, water: 10 }[e] ?? 0;
      const x = 12;
      const y = -24;
      const path = { x, y, dx, lob, go, ease: 'linear' };
      f.add('Launch', 'star', { t0: 0, t1: at(0.22), x, y, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, color: el.acc, core: el.core });
      f.add('Trail', 'trail', { t0: 0, t1: D, ...path, n: 9, life: 0.34, s0: 2.8, s1: 2.8, a0: 1, a1: 1, spread1: 7, ...TRAIL_MOVE[el.motion], ...bitsLayer(el), seed: r.int(1, 99), spin: 0.5 });
      f.add('Glints', 'trail', { t0: 0, t1: D, ...path, n: 6, life: 0.28, s0: 2.4, s1: 2.4, a0: 1, a1: 1, spread1: 9, rise: 4, shape: 'sparkle', color: el.acc, core: el.core, seed: r.int(1, 99) });
      if (e === 'thunder') f.add('Crackle', 'bolt', { t0: 0, t1: at(go), x, y, dx, ease: 'linear', n: 3, s0: 8, s1: 9, a0: 0.9, a1: 0.9, thick: 1.4, segs: 3, fork: 0, flick: 8, color: el.col, core: el.core, seed: r.int(1, 99) });
      f.add('Shot', 'comet', { t0: 0, t1: D, ...path, s0: 4.4, s1: 4.4, a0: 1, a1: 1, fadeOut: 0.14, len: r.int(24, 32), shape: el.head, head: 1.15, ...(HEADS[el.head] ?? {}), color: el.col, core: el.core, alt: el.alt });
      f.add('Arrival', 'glow', { t0: at(go - 0.02), t1: D, x: x + dx, y, s0: 4, s1: 15, a0: 0.9, a1: 0, color: el.col, core: el.core, add: true });
      f.add('Arrival sparkles', 'sparkles', { t0: at(go - 0.02), t1: D, x: x + dx, y, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: el.acc, core: el.core, seed: r.int(1, 99) });
      return f.done();
    },
  },
  {
    id: 'magic_burst',
    name: 'Spell burst',
    group: 'magic',
    cat: 'impact',
    opts: { element: EL_IDS, size: ['tap', 'hit', 'big'] },
    draft(seed, o = {}) {
      const { r, e, el } = pickEl(seed, o);
      const size = choose(r, o.size, ['tap', 'hit', 'big']);
      const z = SIZES[size];
      const k = z.k * r.range(0.94, 1.06);
      const f = fxDraft(`${el.name} burst (${z.name})`, z.d * r.range(0.96, 1.08), magicMeta('magic_burst', seed, o, e, 'burst', { cat: 'impact', size }));
      const { at, D } = f;
      const y = -22;
      f.add('Core', 'glow', { t0: 0, t1: at(0.35), y, s0: 4 * k, s1: 22 * k, a0: 0.85, a1: 0, color: el.col, core: el.col });
      f.add('Pop', 'star', { t0: 0, t1: at(0.28), y, n: 6, s0: 4 * k, s1: 16 * k, a0: 1, a1: 0, r1: 18, color: el.col, core: el.core });
      signature(f, e, el, r, { k, y, n: z.n });
      f.add('Ring', 'ring', { t0: at(0.04), t1: at(0.62), y, s0: 4 * k, s1: 30 * k, a0: 1, a1: 0, thick: 6.5 * k, color: el.col, core: el.core });
      f.add('Bits', 'icons', { t0: at(0.05), t1: D, y, n: N(6 * z.n), s0: Math.max(2.3, 3.6 * k), s1: Math.max(2, 2.8 * k), a0: 1, a1: 0.6, spread0: 3, spread1: 30 * k, ...MOTION[el.motion](k), ...bitsLayer(el), seed: r.int(1, 99), spin: 0.6 });
      f.add('Sparkles', 'sparkles', { t0: at(0.1), t1: D, y, n: N(5 * z.n), s0: Math.max(2, 3 * k), s1: 1.8 * k, a0: 1, a1: 0.3, spread0: 4, spread1: 26 * k, rise: 6, color: el.acc, core: el.core, seed: r.int(1, 99) });
      if (size === 'big') {
        f.add('Flash', 'flash', { t0: 0, t1: at(0.2), s0: 1, s1: 1, a0: 0.16, a1: 0, color: el.core });
        f.add('Second ring', 'ring', { t0: at(0.15), t1: at(0.85), y, s0: 6 * k, s1: 38 * k, a0: 0.7, a1: 0, thick: 4 * k, color: el.acc, core: el.core });
        f.add('Mark', 'glyph', { t0: at(0.02), t1: at(0.62), y, s0: 3, s1: 11, a0: 1, a1: 1, fadeOut: 0.45, ease: 'pop', shape: el.mark, color: el.col, core: el.core, alt: el.alt, turn: 1 });
      }
      return f.done();
    },
  },
  {
    id: 'magic_ring',
    name: 'Spell ring',
    group: 'magic',
    cat: 'magic',
    opts: { element: EL_IDS },
    draft(seed, o = {}) {
      const { r, e, el } = pickEl(seed, o);
      const f = fxDraft(`${el.name} ring`, r.range(0.9, 1.02), magicMeta('magic_ring', seed, o, e, 'ring'));
      const { at, D } = f;
      const sq = 0.32;
      f.add('Floor glow', 'halo', { t0: 0, t1: at(0.7), y: 0, squash: sq, s0: 10, s1: 36, a0: 0.75, a1: 0, color: el.col, core: el.core, add: true });
      f.add('Circle', 'rune', { t0: at(0.02), t1: at(0.92), y: 0, squash: sq, s0: 6, s1: r.range(26, 30), a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.2, spin2: 0.15, figure: el.fig, n: 12, slots: 4, shape: el.mark, color: el.col, core: el.core, alt: el.alt });
      f.add('Ring', 'ring', { t0: 0, t1: at(0.7), y: 0, squash: sq, s0: 6, s1: 44, a0: 0.95, a1: 0, thick: 6, color: el.col, core: el.core });
      f.add('Second ring', 'ring', { t0: at(0.18), t1: at(0.86), y: 0, squash: sq, s0: 4, s1: 32, a0: 0.7, a1: 0, thick: 4, color: el.acc, core: el.core });
      flavour(f, e, el, 'ring', r);
      f.add('Rising', 'icons', { t0: at(0.1), t1: D, y: -2, n: 8, s0: 3, s1: 2.4, a0: 1, a1: 0.6, spread0: 22, spread1: 34, squash: sq, rise: 26, stagger: 0.4, shape: el.rise, colors: [el.col, el.acc], core: el.core, alt: el.alt, seed: r.int(1, 99) });
      return f.done();
    },
  },
  {
    id: 'magic_rise',
    name: 'Spell rise',
    group: 'magic',
    cat: 'magic',
    opts: { element: EL_IDS },
    draft(seed, o = {}) {
      const { r, e, el } = pickEl(seed, o);
      const f = fxDraft(`${el.name} rise`, r.range(1.02, 1.15), magicMeta('magic_rise', seed, o, e, 'rise'));
      const { at, D } = f;
      f.add('Base glow', 'halo', { t0: 0, t1: D, y: 0, squash: 0.35, s0: 12, s1: 26, a0: 0.8, a1: 0, fadeIn: 0.1, ease: 'smooth', color: el.col, core: el.core, add: true });
      f.add('Pillar', 'beam', { t0: 0, t1: at(0.86), y: 0, r0: -90, s0: 10, s1: r.range(70, 82), a0: 0.9, a1: 0.9, thick: 9, taper: 0.4, twist: 3, wave: 0.12, speed: 4, pulse: 6, color: el.col, core: el.core });
      f.add('Spiral', 'orbit', { t0: at(0.05), t1: at(0.9), y: -6, dy: -58, n: 3, s0: 3.6, s1: 2.8, a0: 1, a1: 1, fadeIn: 0.12, fadeOut: 0.3, spread1: 11, squash: 0.4, spin: 2, ease: 'linear', shape: el.rise, colors: [el.col, el.acc], core: el.core, alt: el.alt });
      f.add('Ring', 'ring', { t0: 0, t1: at(0.6), y: 0, squash: 0.3, s0: 6, s1: 30, a0: 0.9, a1: 0, thick: 5, color: el.col, core: el.core });
      flavour(f, e, el, 'rise', r);
      f.add('Rising', 'icons', { t0: 0, t1: D, y: -4, n: 8, s0: 3.9, s1: 3.1, a0: 1, a1: 0.5, cone: 70, aim: -90, spread0: 2, spread1: 16, rise: 52, sway: 4, stagger: 0.5, shape: el.rise, colors: [el.col, el.acc], core: el.core, alt: el.alt, seed: r.int(1, 99) });
      f.add('Sparkles', 'sparkles', { t0: at(0.15), t1: D, y: -10, n: 6, s0: 3, s1: 1.8, a0: 1, a1: 0.3, spread0: 4, spread1: 16, rise: 40, color: el.acc, core: el.core, seed: r.int(1, 99) });
      return f.done();
    },
  },
  {
    id: 'magic_field',
    name: 'Spell field',
    group: 'magic',
    cat: 'magic',
    opts: { element: EL_IDS },
    draft(seed, o = {}) {
      const { r, e, el } = pickEl(seed, o);
      const f = fxDraft(`${el.name} field`, r.pick([2.4, 2.6]), magicMeta('magic_field', seed, o, e, 'field', { loop: true }));
      const sq = 0.28;
      // (a loop: every circle turns whole dashes, slots and petals over it, so the last frame meets the first)
      const fig = ['flower', 'star', 'hex'].includes(el.fig) ? el.fig : 'hex';
      f.loop('Area', 'halo', { a: 0.7, y: 0, squash: sq, s0: 50, s1: 50, pulse: 0.05, cycles: 2, color: el.col, core: el.core, add: true });
      f.loop('Circle', 'rune', { a: 0.75, y: 0, squash: sq, s0: 38, s1: 38, steps: 1, steps2: 1, figure: fig, n: 12, slots: 6, shape: el.mark, color: el.col, core: el.core, alt: el.alt });
      flavour(f, e, el, 'field', r);
      f.loop('Rising', 'emit', { y: -2, n: 8, w: 76, h: 14, s0: 3, s1: 2.2, rise: 26, sway: 3, cycles: 2, shape: el.rise, colors: [el.col, el.acc], core: el.core, alt: el.alt, seed: r.int(1, 99) });
      f.loop('Sparkles', 'emit', { y: -4, n: 4, w: 70, h: 10, s0: 2.6, s1: 1.6, rise: 34, cycles: 2, shape: 'sparkle', color: el.acc, core: el.core, seed: r.int(1, 99) });
      return f.done();
    },
  },
  {
    id: 'magic_aura',
    name: 'Spell aura',
    group: 'magic',
    cat: 'buff',
    opts: { element: EL_IDS },
    draft(seed, o = {}) {
      const { r, e, el } = pickEl(seed, o);
      const f = fxDraft(`${el.name} aura`, r.pick([1.6, 1.8]), magicMeta('magic_aura', seed, o, e, 'aura', { cat: 'buff', loop: true }));
      f.loop('Glow', 'halo', { a: 0.65, y: -20, squash: 1.3, s0: 22, s1: 22, rim: 'soft', pulse: 0.08, cycles: 2, color: el.col, core: el.core });
      f.loop('Feet ring', 'halo', { a: 0.8, y: 0, squash: 0.3, s0: 22, s1: 22, rim: true, pulse: 0.06, cycles: 2, color: el.col, core: el.core });
      flavour(f, e, el, 'aura', r);
      f.loop('Rising', 'emit', { y: -8, n: 7, w: 30, h: 24, s0: 2.8, s1: 2, rise: 30, sway: 3, cycles: 2, shape: el.rise, colors: [el.col, el.acc], core: el.core, alt: el.alt, seed: r.int(1, 99) });
      f.loop('Circling', 'orbit', { y: -14, n: 3, s0: 2.6, s1: 2.6, spread1: 18, squash: 0.3, spin: 1, bob: 2, shape: el.mark, color: el.col, core: el.core, alt: el.alt });
      f.loop('Sparkles', 'emit', { y: -14, n: 4, w: 34, h: 30, s0: 2.4, s1: 1.4, rise: 16, cycles: 2, shape: 'sparkle', color: el.acc, core: el.core, seed: r.int(1, 99) });
      return f.done();
    },
  },
  {
    id: 'magic_beam',
    name: 'Spell beam',
    group: 'magic',
    cat: 'magic',
    opts: { element: EL_IDS },
    draft(seed, o = {}) {
      const { r, e, el } = pickEl(seed, o);
      const f = fxDraft(`${el.name} beam`, r.range(0.95, 1.08), magicMeta('magic_beam', seed, o, e, 'beam'));
      const { at, D } = f;
      const x = 10;
      const y = -24;
      const L = r.int(160, 180);
      const t0 = at(0.16);
      f.add('Gather', 'halo', { t0: 0, t1: at(0.22), x, y, s0: 2, s1: 10, a0: 0.9, a1: 0.9, color: el.col, core: el.core, add: true });
      f.add('Gathering', 'icons', { t0: 0, t1: at(0.2), x, y, n: 5, s0: 2.4, s1: 1.8, a0: 0.9, a1: 0.9, spread0: 18, spread1: 2, glide: 'in', stagger: 0.3, shape: 'sparkle', color: el.acc, core: el.core, seed: r.int(1, 99) });
      f.add('Beam', 'beam', { t0, t1: D, x, y, r0: 0, s0: 8, s1: L, a0: 1, a1: 1, thick: r.range(6, 7.5), wave: 0.14, speed: 5, pulse: 8, color: el.col, core: el.core });
      if (e === 'thunder') f.add('Zigzag', 'bolt', { t0, t1: at(0.85), x, y, r0: 0, s0: 8, s1: L, a0: 1, a1: 1, fadeOut: 0.3, w: 6, segs: 9, fork: 1, thick: 1.6, flick: 8, color: el.acc, core: el.core, seed: r.int(1, 99) });
      f.add('Muzzle', 'halo', { t0, t1: D, x, y, s0: 10, s1: 10, a0: 0.9, a1: 0.9, fadeOut: 0.3, pulse: 0.15, cycles: 6, ease: 'linear', color: el.col, core: el.core, add: true });
      f.add('Recoil ring', 'ring', { t0, t1: at(0.5), x, y, s0: 4, s1: 18, a0: 0.9, a1: 0, thick: 3.5, squash: 1.3, color: el.acc, core: el.core });
      f.add('Along', 'trail', { t0, t1: D, x, y, dx: L, go: 0.35, n: 10, life: 0.5, s0: 2.6, s1: 2.6, a0: 1, a1: 1, spread1: 12, ...TRAIL_MOVE[el.motion], ...bitsLayer(el), seed: r.int(1, 99), spin: 0.5 });
      f.add('Tip', 'glow', { t0, t1: D, x: x + 8, y, dx: L - 8, tease: 'out', s0: 10, s1: 14, a0: 0.9, a1: 0.9, fadeOut: 0.3, color: el.col, core: el.core, add: true });
      f.add('Tip sparkles', 'sparkles', { t0: at(0.3), t1: D, x: x + 8, y, dx: L - 8, tease: 'out', go: 0.4, n: 6, s0: 2.8, s1: 1.8, a0: 1, a1: 0.3, spread0: 3, spread1: 16, color: el.acc, core: el.core, seed: r.int(1, 99) });
      return f.done();
    },
  },
];

// =====================================================================================================================
// Combat
// =====================================================================================================================
// Each weapon's colours: soft steel and pastel trails (the painter inks them in their own deeper colour).
export const WEAPONS = {
  sword: { name: 'Sword', col: '#c8d6ff', core: '#ffffff', acc: '#d8c0ff', styles: ['sweep', 'overhead', 'rising', 'finisher'] },
  dagger: { name: 'Dagger', col: '#ffbede', core: '#ffffff', acc: '#ffa0c8', styles: ['flick', 'cross', 'flurry'] },
  spear: { name: 'Spear', col: '#b4dcff', core: '#ffffff', acc: '#88c4f4', styles: ['thrust', 'sweep', 'charge'] },
  axe: { name: 'Axe', col: '#ffcf9c', core: '#fffbf0', acc: '#ffb070', styles: ['chop', 'cleave', 'spin'] },
  hammer: { name: 'Hammer', col: '#d4c4ff', core: '#ffffff', acc: '#ffd66b', styles: ['smash', 'swing', 'quake'] },
  staff: { name: 'Staff', col: '#a4e6c8', core: '#ffffff', acc: '#ffe08a', styles: ['bonk', 'twirl', 'poke'] },
  bow: { name: 'Bow', col: '#ffe4a0', core: '#ffffff', acc: '#ffcc60', styles: ['release', 'charged', 'volley'] },
  gun: { name: 'Gun', col: '#ffd870', core: '#ffffff', acc: '#ffa890', styles: ['pop', 'tracer', 'scatter'] },
  fist: { name: 'Fist', col: '#ffb898', core: '#ffffff', acc: '#ffe08a', styles: ['jab', 'straight', 'uppercut', 'smash'] },
  claw: { name: 'Claws', col: '#ffa4ce', core: '#ffffff', acc: '#d4b4ff', styles: ['swipe', 'double', 'pounce'] },
  bite: { name: 'Bite', col: '#ffb4c8', core: '#ffffff', acc: '#ffe08a', styles: ['chomp', 'big', 'nibble'] },
};
const DUST = { col: '#efe2d2', core: '#fffaf2', ink: '#e0d0bc' };
const ARROW = { color: '#fff8e0', core: '#ffffff', tint: '#c8d8f0', alt: '#e8c8a0' };

// A swing's arc, with its glint and a few sparkles where it ends (every swung weapon's base).
function swing(f, w, r, o) {
  const { t0 = 0, t1 = f.D, x = 6, y = -20, s = 24, sq = 1, from = -70, to = 70, n = 1, thick = 6, gap, sweep = 1.9, len = 0.72, soft = 0.22, tilt = 0, glint = true, bits = 4 } = o;
  f.add(o.name ?? 'Swing', 'slash', { t0, t1, x, y, s0: s, s1: s * 1.06, a0: 1, a1: 1, fadeOut: 0.3, squash: sq, from, to, n, thick: thick * 1.45, gap: (gap ?? thick * 0.9) * 1.3, sweep, len, soft: soft && soft + 0.06, marks: o.marks, r0: tilt, r1: tilt, color: o.col ?? w.col, core: w.core, ease: 'out' });
  const pEnd = 1 - Math.cbrt(1 - 1 / sweep);
  const tEnd = t0 + (t1 - t0) * pEnd;
  const a = (to + tilt) * DEG;
  const gx = x + Math.cos(a) * s;
  const gy = y + Math.sin(a) * s * sq;
  if (glint) f.add('Glint', 'star', { t0: tEnd - 0.02, t1: tEnd + 0.18, x: gx, y: gy, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, r1: 30, color: w.acc, core: w.core });
  if (bits) f.add('Sparkles', 'sparkles', { t0: tEnd - 0.04, t1: tEnd + 0.3, x: gx, y: gy, n: bits, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, rise: 3, color: w.acc, core: w.core, seed: r.int(1, 99) });
  return { tEnd, gx, gy };
}
const pop = (f, name, shape, o) => f.add(name, 'glyph', { a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape, ...o });
const dust = (f, name, o) => f.add(name, 'icons', { shape: 'cloud', color: DUST.col, core: DUST.core, a0: 0.95, a1: 0.7, stagger: 0.15, ...o });

function weaponDraft(wid, seed, o = {}) {
  const r = rngOf(seed);
  const w = WEAPONS[wid];
  const style = choose(r, o.style, w.styles);
  const big = ['finisher', 'charge', 'quake', 'smash', 'pounce', 'big', 'volley'].includes(style) && !(wid === 'hammer' && style === 'smash');
  const D = {
    sword: { sweep: 0.44, overhead: 0.5, rising: 0.46, finisher: 0.9 },
    dagger: { flick: 0.32, cross: 0.44, flurry: 0.52 },
    spear: { thrust: 0.42, sweep: 0.5, charge: 0.66 },
    axe: { chop: 0.56, cleave: 0.52, spin: 0.64 },
    hammer: { smash: 0.72, swing: 0.5, quake: 1.05 },
    staff: { bonk: 0.52, twirl: 0.62, poke: 0.42 },
    bow: { release: 0.66, charged: 1.0, volley: 0.92 },
    gun: { pop: 0.38, tracer: 0.44, scatter: 0.52 },
    fist: { jab: 0.34, straight: 0.44, uppercut: 0.52, smash: 0.74 },
    claw: { swipe: 0.42, double: 0.58, pounce: 0.74 },
    bite: { chomp: 0.52, big: 0.72, nibble: 0.62 },
  }[wid][style] * r.range(0.96, 1.06);
  const cat = ['bow', 'gun'].includes(wid) && style !== 'pop' ? 'projectile' : ['fist', 'bite'].includes(wid) ? 'impact' : 'slash';
  const f = fxDraft(`${w.name} ${style}`, D, meta(`weapon_${wid}`, seed, o, { group: 'combat', cat, size: big ? 'big' : 'hit', tags: ['combat', wid, style] }));
  const { at } = f;
  const sd = () => r.int(1, 99);
  const jit = (v, k = 0.06) => v * r.range(1 - k, 1 + k);
  switch (`${wid}:${style}`) {
    case 'sword:sweep':
      swing(f, w, r, { s: jit(24), sq: 0.85, from: -78, to: 66, n: 2, thick: 7, gap: 5 });
      f.add('Swish', 'slash', { t0: at(0.05), t1: f.D, x: 6, y: -20, s0: 31, s1: 32, a0: 0.5, a1: 0.5, fadeOut: 0.35, squash: 0.85, from: -60, to: 56, thick: 2.4, sweep: 1.8, len: 0.6, color: w.acc, core: w.core, ease: 'out' });
      break;
    case 'sword:overhead': {
      const g = swing(f, w, r, { s: jit(26), from: -128, to: 72, n: 2, thick: 8, gap: 5.5, soft: 0.25 });
      dust(f, 'Dust', { t0: g.tEnd, t1: f.D, x: 30, y: -2, n: 3, s0: 3, s1: 4.4, cone: 120, aim: -90, spread0: 2, spread1: 12, rise: 4, seed: sd() });
      break;
    }
    case 'sword:rising':
      swing(f, w, r, { s: jit(24), sq: 0.9, from: 82, to: -96, n: 2, thick: 7, gap: 5 });
      f.add('Lift', 'sparkles', { t0: at(0.1), t1: f.D, x: 18, y: -26, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 14, rise: 18, color: w.acc, core: w.core, seed: sd() });
      break;
    case 'sword:finisher': {
      swing(f, w, r, { t0: 0, t1: at(0.55), s: 27, from: -130, to: 72, n: 3, thick: 8.5, gap: 5, soft: 0.28, bits: 0 });
      const g = swing(f, w, r, { name: 'Cross swing', t0: at(0.18), t1: at(0.72), s: 25, sq: 0.9, from: 84, to: -98, n: 2, thick: 8, gap: 5, tilt: 20, glint: false, bits: 0 });
      f.add('Flash', 'flash', { t0: g.tEnd, t1: g.tEnd + 0.14, s0: 1, s1: 1, a0: 0.14, a1: 0, color: '#ffffff' });
      f.add('Impact', 'star', { t0: g.tEnd - 0.04, t1: g.tEnd + 0.3, x: 24, y: -22, n: 8, s0: 6, s1: 30, a0: 1, a1: 0, r1: 25, color: w.acc, core: w.core });
      f.add('Ring', 'ring', { t0: g.tEnd - 0.02, t1: g.tEnd + 0.42, x: 24, y: -22, s0: 5, s1: 36, a0: 0.9, a1: 0, thick: 5, color: w.col, core: w.core });
      f.add('Shards', 'shards', { t0: g.tEnd, t1: g.tEnd + 0.36, x: 24, y: -22, n: 10, s0: 8, s1: 34, a0: 1, a1: 0, thick: 4, color: w.acc, seed: sd() });
      f.add('Stars', 'icons', { t0: g.tEnd, t1: f.D, x: 24, y: -22, n: 6, s0: 3.6, s1: 3, a0: 1, a1: 0.5, spread0: 4, spread1: 34, spin: 1, shape: 'star', colors: ['#ffe9a8', w.acc, '#ffd0e0'], core: w.core, seed: sd() });
      f.add('Sparkles', 'sparkles', { t0: g.tEnd + 0.04, t1: f.D, x: 24, y: -22, n: 7, s0: 3, s1: 1.8, a0: 1, a1: 0.2, spread0: 6, spread1: 30, rise: 6, color: '#ffe9a8', core: w.core, seed: sd() });
      break;
    }
    case 'dagger:flick':
      swing(f, w, r, { s: jit(16), sq: 0.9, from: -62, to: 54, thick: 4.6, sweep: 2.2, len: 0.7, soft: 0.18, bits: 3 });
      break;
    case 'dagger:cross':
      swing(f, w, r, { t1: at(0.7), s: 17, from: -58, to: 58, tilt: 32, thick: 4.4, glint: false, bits: 0 });
      swing(f, w, r, { name: 'Second cut', t0: at(0.22), t1: f.D, s: 17, from: -58, to: 58, tilt: -32, thick: 4.4, bits: 3 });
      f.add('Cross glint', 'star', { t0: at(0.3), t1: at(0.75), x: 22, y: -20, n: 4, s0: 3, s1: 12, a0: 1, a1: 0, r1: 45, color: w.acc, core: w.core });
      break;
    case 'dagger:flurry':
      [-25, 30, 2].forEach((tilt, i) => swing(f, w, r, { name: `Cut ${i + 1}`, t0: at(i * 0.2), t1: at(0.48 + i * 0.2), x: 6 + i * 2, s: 14 + i, from: -55, to: 52, tilt, thick: 4, sweep: 2.3, glint: i === 2, bits: i === 2 ? 4 : 0 }));
      break;
    case 'spear:thrust':
      f.add('Thrust', 'thrust', { t0: 0, t1: at(0.86), x: 4, y: -20, s0: jit(44), s1: 46, a0: 1, a1: 1, fadeOut: 0.2, n: 1, thick: 7, sweep: 1.7, len: 0.6, color: w.col, core: w.core, ease: 'out' });
      f.add('Speed lines', 'thrust', { t0: 0, t1: at(0.82), x: 0, y: -20, s0: 34, s1: 36, a0: 0.85, a1: 0.85, fadeOut: 0.2, n: 3, gap: 7, thick: 2, sweep: 1.5, len: 0.7, color: w.acc, core: w.core, seed: sd(), ease: 'out' });
      f.add('Tip', 'star', { t0: at(0.2), t1: at(0.7), x: 50, y: -20, n: 4, s0: 3, s1: 13, a0: 1, a1: 0, color: w.acc, core: w.core });
      f.add('Tip ring', 'ring', { t0: at(0.22), t1: at(0.85), x: 50, y: -20, s0: 2, s1: 12, a0: 0.9, a1: 0, thick: 3, squash: 1.5, color: w.col, core: w.core });
      f.add('Sparkles', 'sparkles', { t0: at(0.25), t1: f.D, x: 50, y: -20, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, color: w.acc, core: w.core, seed: sd() });
      break;
    case 'spear:sweep':
      swing(f, w, r, { x: 4, y: -16, s: jit(34), sq: 0.42, from: -60, to: 80, thick: 5, sweep: 1.7, len: 0.8, soft: 0.2 });
      f.add('Echo', 'slash', { t0: at(0.08), t1: f.D, x: 4, y: -16, s0: 40, s1: 41, a0: 0.45, a1: 0.45, fadeOut: 0.35, squash: 0.42, from: -50, to: 70, thick: 2, sweep: 1.7, len: 0.6, color: w.acc, core: w.core, ease: 'out' });
      break;
    case 'spear:charge':
      dust(f, 'Kick dust', { t0: 0, t1: at(0.7), x: -6, y: -2, n: 4, s0: 3.4, s1: 5, cone: 50, aim: 180, spread0: 2, spread1: 20, rise: 4, seed: sd() });
      f.add('Thrust', 'thrust', { t0: 0, t1: at(0.8), x: 4, y: -20, s0: jit(62), s1: 66, a0: 1, a1: 1, fadeOut: 0.2, n: 1, thick: 10, sweep: 1.6, len: 0.58, color: w.col, core: w.core, ease: 'out' });
      f.add('Speed lines', 'thrust', { t0: 0, t1: at(0.8), x: -4, y: -20, s0: 46, s1: 48, a0: 0.85, a1: 0.85, fadeOut: 0.2, n: 5, gap: 6, thick: 2.4, sweep: 1.4, len: 0.7, color: w.acc, core: w.core, seed: sd(), ease: 'out' });
      f.add('Tip burst', 'star', { t0: at(0.22), t1: at(0.62), x: 68, y: -20, n: 6, s0: 4, s1: 20, a0: 1, a1: 0, r1: 20, color: w.acc, core: w.core });
      f.add('Tip ring', 'ring', { t0: at(0.24), t1: at(0.8), x: 68, y: -20, s0: 4, s1: 24, a0: 0.9, a1: 0, thick: 4, color: w.col, core: w.core });
      f.add('Sparkles', 'sparkles', { t0: at(0.26), t1: f.D, x: 68, y: -20, n: 7, s0: 3, s1: 1.8, a0: 1, a1: 0.2, spread0: 4, spread1: 24, color: w.acc, core: w.core, seed: sd() });
      break;
    case 'axe:chop': {
      const g = swing(f, w, r, { s: jit(26), from: -122, to: 76, thick: 10.5, soft: 0.3, sweep: 2.1, len: 0.68, bits: 0 });
      f.add('Chips', 'icons', { t0: g.tEnd, t1: f.D, x: g.gx, y: g.gy, n: 3, s0: 4, s1: 3.6, a0: 1, a1: 0.6, cone: 140, aim: -90, spread0: 2, spread1: 18, rise: 8, fall: 30, spin: 1, shape: 'rock', colors: ['#f6dcb8', '#f0cca0'], core: '#fff6e8', seed: sd() });
      dust(f, 'Thud', { t0: g.tEnd, t1: f.D, x: 30, y: -2, n: 3, s0: 3, s1: 4.6, cone: 130, aim: -90, spread0: 2, spread1: 13, rise: 4, seed: sd() });
      break;
    }
    case 'axe:cleave': {
      const g = swing(f, w, r, { s: jit(30), sq: 0.62, from: -72, to: 72, n: 2, thick: 9, gap: 6, soft: 0.25 });
      f.add('Shards', 'shards', { t0: g.tEnd, t1: g.tEnd + 0.3, x: g.gx, y: g.gy, n: 8, s0: 4, s1: 20, a0: 1, a1: 0, thick: 3, color: w.acc, seed: sd() });
      break;
    }
    case 'axe:spin':
      swing(f, w, r, { y: -14, s: jit(28), sq: 0.32, from: -180, to: 190, n: 2, thick: 7, gap: 5, sweep: 1.5, len: 0.82, soft: 0.25, glint: false, bits: 0 });
      dust(f, 'Dust ring', { t0: at(0.15), t1: f.D, y: -2, n: 6, s0: 3, s1: 4.6, squash: 0.3, spread0: 10, spread1: 30, rise: 4, seed: sd() });
      f.add('Sparkles', 'sparkles', { t0: at(0.3), t1: f.D, y: -14, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 18, spread1: 32, squash: 0.35, color: w.acc, core: w.core, seed: sd() });
      break;
    case 'hammer:smash':
    case 'hammer:quake': {
      const q = style === 'quake';
      const g = swing(f, w, r, { t1: at(q ? 0.42 : 0.55), s: jit(q ? 27 : 24), from: -132, to: 78, thick: q ? 10.5 : 9, sweep: 2.4, len: 0.66, soft: 0.28, glint: false, bits: 0 });
      const hx = q ? 30 : 28;
      const T = g.tEnd;
      if (q) f.add('Flash', 'flash', { t0: T, t1: T + 0.14, s0: 1, s1: 1, a0: 0.14, a1: 0, color: '#fffbe8' });
      f.add('Ground ring', 'ring', { t0: T, t1: T + (q ? 0.6 : 0.42), x: hx, y: 0, squash: 0.3, s0: 4, s1: q ? 52 : 30, a0: 0.95, a1: 0, thick: q ? 6 : 5, color: w.col, core: w.core });
      if (q) f.add('Second ring', 'ring', { t0: T + 0.1, t1: f.D, x: hx, y: 0, squash: 0.3, s0: 4, s1: 40, a0: 0.75, a1: 0, thick: 4, color: w.acc, core: w.core });
      f.add('Spikes', 'spikes', { t0: T, t1: T + (q ? 0.55 : 0.4), x: hx, y: 0, n: q ? 7 : 5, s0: 2, s1: q ? 18 : 13, w: q ? 26 : 16, a0: 1, a1: 0, color: '#ecd4b4', core: '#fff6e8' });
      pop(f, 'Pow', 'pow', { t0: T - 0.02, t1: T + 0.36, x: hx, y: -9, s0: 3, s1: q ? 15 : 11, color: w.acc, core: w.core });
      dust(f, 'Dust', { t0: T, t1: f.D, x: hx, y: -2, n: q ? 7 : 4, s0: 3.4, s1: 5.4, cone: 160, aim: -90, spread0: 3, spread1: q ? 34 : 20, rise: 6, seed: sd() });
      f.add('Pebbles', 'icons', { t0: T, t1: f.D, x: hx, y: -4, n: q ? 5 : 3, s0: 3.8, s1: 3.4, a0: 1, a1: 0.6, cone: 120, aim: -90, spread0: 2, spread1: q ? 26 : 20, rise: 14, fall: 40, spin: 1, shape: 'rock', colors: ['#f2dcc0', '#ead0b0'], core: '#fff6e8', seed: sd() });
      if (q) f.add('Shards', 'shards', { t0: T, t1: T + 0.4, x: hx, y: -10, n: 10, s0: 6, s1: 32, a0: 1, a1: 0, thick: 4, color: w.acc, seed: sd() });
      break;
    }
    case 'hammer:swing': {
      const g = swing(f, w, r, { s: jit(26), sq: 0.9, from: -82, to: 62, thick: 9.5, soft: 0.28, glint: false, bits: 0 });
      pop(f, 'Pow', 'pow', { t0: g.tEnd - 0.02, t1: g.tEnd + 0.3, x: g.gx, y: g.gy, s0: 3, s1: 11, color: w.acc, core: w.core });
      f.add('Ring', 'ring', { t0: g.tEnd, t1: g.tEnd + 0.3, x: g.gx, y: g.gy, s0: 3, s1: 20, a0: 0.9, a1: 0, thick: 4, color: w.col, core: w.core });
      break;
    }
    case 'staff:bonk': {
      const g = swing(f, w, r, { s: jit(22), from: -112, to: 28, thick: 5, glint: false, bits: 0 });
      pop(f, 'Bonk', 'star', { t0: g.tEnd - 0.02, t1: g.tEnd + 0.36, x: g.gx, y: g.gy, s0: 3, s1: 9, wobble: 12, color: '#ffe08a', core: w.core });
      f.add('Little stars', 'icons', { t0: g.tEnd, t1: f.D, x: g.gx, y: g.gy, n: 3, s0: 2.6, s1: 2.2, a0: 1, a1: 0.5, cone: 120, aim: -90, spread0: 3, spread1: 14, rise: 8, fall: 14, spin: 1, shape: 'star', colors: ['#ffe9a8', '#ffc8e0'], core: w.core, seed: sd() });
      break;
    }
    case 'staff:twirl':
      swing(f, w, r, { x: 6, y: -24, s: jit(16), from: -90, to: 630, n: 2, thick: 4, gap: 4, sweep: 1.2, len: 0.35, soft: 0.2, glint: false, bits: 0 });
      f.add('Motes', 'motes', { t0: at(0.1), t1: f.D, x: 6, y: -24, n: 6, s0: 3.4, s1: 2.6, a0: 0.9, a1: 0.4, spread0: 10, spread1: 24, rise: 6, sway: 3, color: w.acc, core: w.core, seed: sd() });
      f.add('Sparkles', 'sparkles', { t0: at(0.2), t1: f.D, x: 6, y: -24, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 12, spread1: 24, color: w.acc, core: w.core, seed: sd() });
      break;
    case 'staff:poke':
      f.add('Poke', 'thrust', { t0: 0, t1: at(0.8), x: 4, y: -22, s0: jit(26), s1: 28, a0: 1, a1: 1, fadeOut: 0.25, thick: 5, sweep: 1.8, len: 0.55, color: w.col, core: w.core, ease: 'out' });
      f.add('Bloom', 'bloom', { t0: at(0.2), t1: f.D, x: 32, y: -22, n: 5, s0: 3, s1: 11, a0: 1, a1: 0, open: 0.6, color: w.acc, core: w.core });
      f.add('Sparkles', 'sparkles', { t0: at(0.22), t1: f.D, x: 32, y: -22, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, color: w.acc, core: w.core, seed: sd() });
      break;
    case 'bow:release':
    case 'bow:charged': {
      const c = style === 'charged';
      const t0 = c ? at(0.42) : 0;
      if (c) {
        f.add('Gathering', 'icons', { t0: 0, t1: at(0.45), x: 6, y: -22, n: 6, s0: 2.6, s1: 1.8, a0: 0.95, a1: 0.95, spread0: 24, spread1: 2, glide: 'in', stagger: 0.4, shape: 'sparkle', color: w.acc, core: w.core, seed: sd() });
        f.add('Circle', 'rune', { t0: at(0.04), t1: at(0.55), x: 6, y: -22, s0: 3, s1: 11, a0: 0.9, a1: 0.9, fadeOut: 0.35, ease: 'pop', spin: 0.3, spin2: 0.2, figure: 'star', n: 10, color: w.acc, core: w.core });
        f.add('Charge glow', 'halo', { t0: at(0.08), t1: at(0.5), x: 6, y: -22, s0: 3, s1: 10, a0: 1, a1: 1, fadeOut: 0.3, pulse: 0.14, cycles: 3, color: w.acc, core: w.core, add: true });
      }
      f.add('Twang', 'ring', { t0, t1: t0 + 0.2, x: 4, y: -22, s0: 2, s1: 9, a0: 0.9, a1: 0, thick: 2, squash: 1.8, color: w.acc, core: w.core });
      const dx = c ? 200 : 170;
      const path = { x: 8, y: -22, dx, go: 0.7, ease: 'linear' };
      f.add('Glints', 'trail', { t0, t1: f.D, ...path, n: c ? 10 : 5, life: 0.3, s0: 2.4, s1: 2.4, a0: 1, a1: 1, spread1: 6, shape: 'sparkle', color: w.acc, core: w.core, seed: sd() });
      f.add('Arrow', 'comet', { t0, t1: f.D, ...path, s0: c ? 2.8 : 2.4, s1: c ? 2.8 : 2.4, a0: 1, a1: 1, fadeOut: 0.12, len: c ? 32 : 22, glow: c ? 1.6 : 1.1, shape: 'arrow', head: 2.6, ...ARROW, color: c ? w.acc : ARROW.color });
      const tHit = t0 + (f.D - t0) * 0.7;
      f.add('Hit spark', 'star', { t0: tHit - 0.02, t1: tHit + 0.18, x: 8 + dx, y: -22, n: 4, s0: 3, s1: c ? 14 : 10, a0: 1, a1: 0, color: w.acc, core: w.core });
      break;
    }
    case 'bow:volley':
      [[120, 30, 0], [150, 36, 0.09], [180, 40, 0.18]].forEach(([dx, lob, t0], i) => {
        const t1 = t0 + 0.62;
        f.add(`Arrow ${i + 1}`, 'comet', { t0, t1, x: 8, y: -24, dx, dy: 24, lob, go: 0.9, ease: 'linear', s0: 2.2, s1: 2.2, a0: 1, a1: 1, fadeOut: 0.1, len: 16, glow: 1, shape: 'arrow', head: 2.8, ...ARROW });
        f.add(`Landing ${i + 1}`, 'star', { t0: t0 + 0.54, t1: t0 + 0.72, x: 8 + dx, y: 0, n: 4, s0: 2, s1: 8, a0: 1, a1: 0, color: w.acc, core: w.core });
      });
      f.add('Glints', 'trail', { t0: 0.09, t1: 0.71, x: 8, y: -24, dx: 150, dy: 24, lob: 36, go: 0.9, n: 6, life: 0.3, s0: 2.2, s1: 2.2, a0: 1, a1: 1, spread1: 6, shape: 'sparkle', color: w.acc, core: w.core, seed: sd() });
      break;
    case 'gun:pop':
    case 'gun:tracer':
    case 'gun:scatter': {
      const sc = style === 'scatter';
      f.add('Muzzle', 'star', { t0: 0, t1: at(sc ? 0.45 : 0.4), x: 14, y: -22, n: 5, s0: 3, s1: sc ? 16 : 12, a0: 1, a1: 0, r1: 20, color: w.col, core: w.core });
      pop(f, 'Pop', 'pow', { t0: 0, t1: at(0.5), x: 15, y: -22, s0: 2, s1: sc ? 8 : 6, color: w.acc, core: w.core });
      dust(f, 'Smoke', { t0: at(0.05), t1: f.D, x: 16, y: -22, n: sc ? 4 : 3, s0: 3, s1: 4.4, cone: 50, aim: -15, spread0: 2, spread1: 12, rise: 6, color: '#e8e0f2', seed: sd() });
      if (style === 'pop') f.add('Sparkles', 'sparkles', { t0: at(0.05), t1: f.D, x: 16, y: -22, n: 4, s0: 2.4, s1: 1.6, a0: 1, a1: 0.2, spread0: 2, spread1: 14, color: w.acc, core: w.core, seed: sd() });
      const shots = style === 'tracer' ? [[230, 0]] : sc ? [[150, -24], [160, 0], [150, 24]] : [];
      shots.forEach(([dx, dy], i) => {
        const path = { x: 16, y: -22, dx, dy, go: 0.55, ease: 'linear' };
        f.add(`Shot ${i + 1}`, 'comet', { t0: 0, t1: f.D, ...path, s0: 2.2, s1: 2.2, a0: 1, a1: 1, fadeOut: 0.15, len: 30, glow: 1.4, shape: 'pellet', head: 1.4, color: '#fff2c0', core: w.core, tint: w.col });
        f.add(`Spark ${i + 1}`, 'star', { t0: f.D * 0.53, t1: f.D * 0.53 + 0.16, x: 16 + dx, y: -22 + dy, n: 4, s0: 2, s1: 9, a0: 1, a1: 0, color: w.acc, core: w.core });
      });
      if (style === 'tracer') f.add('Glints', 'trail', { t0: 0, t1: f.D, x: 16, y: -22, dx: 230, go: 0.55, n: 4, life: 0.3, s0: 2.2, s1: 2.2, a0: 1, a1: 1, spread1: 5, shape: 'sparkle', color: w.acc, core: w.core, seed: sd() });
      break;
    }
    case 'fist:jab':
    case 'fist:straight':
    case 'fist:smash': {
      const k = { jab: 0.8, straight: 1.1, smash: 1.6 }[style];
      const x = 18;
      if (style === 'smash') f.add('Flash', 'flash', { t0: 0, t1: at(0.18), s0: 1, s1: 1, a0: 0.12, a1: 0, color: '#ffffff' });
      f.add('Lines', 'thrust', { t0: 0, t1: at(0.6), x: 0, y: -22, s0: 22 * k, s1: 24 * k, a0: 0.85, a1: 0.85, fadeOut: 0.3, n: style === 'smash' ? 5 : 3, gap: 6, thick: 2, sweep: 1.6, len: 0.7, color: w.acc, core: w.core, seed: sd(), ease: 'out' });
      pop(f, 'Pow', 'pow', { t0: at(0.06), t1: at(0.75), x, y: -22, s0: 3, s1: 10 * k, color: w.col, core: w.core });
      f.add('Ring', 'ring', { t0: at(0.08), t1: at(0.7), x, y: -22, s0: 3, s1: 18 * k, a0: 0.9, a1: 0, thick: 3.5 * k, color: w.acc, core: w.core });
      if (style !== 'jab') f.add('Sparks', 'needles', { t0: at(0.08), t1: at(0.6), x, y: -22, n: 6, s0: 8 * k, s1: 4, a0: 1, a1: 0, spread0: 4, spread1: 20 * k, thick: 2, color: w.acc, core: w.core, seed: sd() });
      if (style === 'smash') {
        f.add('Second ring', 'ring', { t0: at(0.18), t1: at(0.9), x, y: -22, s0: 4, s1: 34, a0: 0.7, a1: 0, thick: 4, color: w.col, core: w.core });
        f.add('Stars', 'icons', { t0: at(0.1), t1: f.D, x, y: -22, n: 6, s0: 3.6, s1: 3, a0: 1, a1: 0.5, spread0: 4, spread1: 32, spin: 1, shape: 'star', colors: ['#ffe9a8', '#ffc8e0', '#ffd8b8'], core: w.core, seed: sd() });
      }
      f.add('Sparkles', 'sparkles', { t0: at(0.12), t1: f.D, x, y: -22, n: style === 'jab' ? 3 : 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 4, spread1: 18 * k, color: w.acc, core: w.core, seed: sd() });
      break;
    }
    case 'fist:uppercut': {
      const g = swing(f, w, r, { x: 8, y: -20, s: jit(18), sq: 0.7, from: 100, to: -95, thick: 6, sweep: 2.2, glint: false, bits: 0 });
      pop(f, 'Pow', 'pow', { t0: g.tEnd - 0.02, t1: g.tEnd + 0.32, x: 12, y: -40, s0: 3, s1: 11, color: w.col, core: w.core });
      f.add('Star', 'star', { t0: g.tEnd, t1: g.tEnd + 0.24, x: 12, y: -40, n: 6, s0: 3, s1: 16, a0: 1, a1: 0, color: w.acc, core: w.core });
      f.add('Sparkles', 'sparkles', { t0: g.tEnd, t1: f.D, x: 12, y: -40, n: 5, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 16, rise: 10, color: w.acc, core: w.core, seed: sd() });
      break;
    }
    case 'claw:swipe':
      swing(f, w, r, { s: jit(20), from: -52, to: 58, tilt: 18, n: 3, gap: 4.6, thick: 2.6, soft: 0, marks: true, sweep: 2.1, len: 0.66 });
      break;
    case 'claw:double':
      swing(f, w, r, { t1: at(0.72), s: 20, from: -52, to: 58, tilt: 30, n: 3, gap: 4.6, thick: 2.6, soft: 0, marks: true, sweep: 2.1, glint: false, bits: 0 });
      swing(f, w, r, { name: 'Second swipe', t0: at(0.26), t1: f.D, s: 20, from: -52, to: 58, tilt: -30, n: 3, gap: 4.6, thick: 2.6, soft: 0, marks: true, sweep: 2.1 });
      f.add('Cross star', 'star', { t0: at(0.3), t1: at(0.75), x: 24, y: -20, n: 4, s0: 3, s1: 12, a0: 1, a1: 0, r1: 45, color: w.acc, core: w.core });
      break;
    case 'claw:pounce': {
      const g = swing(f, w, r, { s: jit(30), from: -70, to: 64, tilt: 14, n: 3, gap: 6, thick: 3.4, soft: 0.12, marks: true, sweep: 2, glint: false, bits: 0 });
      f.add('Flash', 'flash', { t0: g.tEnd, t1: g.tEnd + 0.12, s0: 1, s1: 1, a0: 0.12, a1: 0, color: '#ffffff' });
      f.add('Star', 'star', { t0: g.tEnd - 0.02, t1: g.tEnd + 0.3, x: 26, y: -20, n: 6, s0: 4, s1: 22, a0: 1, a1: 0, color: w.acc, core: w.core });
      f.add('Ring', 'ring', { t0: g.tEnd, t1: g.tEnd + 0.4, x: 26, y: -20, s0: 4, s1: 30, a0: 0.9, a1: 0, thick: 4.5, color: w.col, core: w.core });
      f.add('Shards', 'shards', { t0: g.tEnd, t1: g.tEnd + 0.34, x: 26, y: -20, n: 9, s0: 6, s1: 28, a0: 1, a1: 0, thick: 3.5, color: w.acc, seed: sd() });
      f.add('Sparkles', 'sparkles', { t0: g.tEnd, t1: f.D, x: 26, y: -20, n: 6, s0: 2.8, s1: 1.6, a0: 1, a1: 0.2, spread0: 4, spread1: 26, color: w.acc, core: w.core, seed: sd() });
      break;
    }
    case 'bite:chomp':
    case 'bite:big': {
      const b = style === 'big';
      const s = b ? 18 : 12;
      const x = b ? 20 : 16;
      const T = f.D * 0.4 * 0.86;
      f.add('Jaws', 'chomp', { t0: 0, t1: at(0.86), x, y: -20, s0: s, s1: s, a0: 1, a1: 1, fadeOut: 0.3, bite: 0.4, n: b ? 4 : 3, ease: 'linear', color: w.col, core: w.core });
      f.add('Snap', 'star', { t0: T - 0.02, t1: T + 0.22, x, y: -20, n: 6, s0: 3, s1: b ? 22 : 14, a0: 1, a1: 0, color: w.acc, core: w.core });
      f.add('Little stars', 'icons', { t0: T, t1: f.D, x, y: -20, n: b ? 5 : 3, s0: 2.6, s1: 2.2, a0: 1, a1: 0.5, spread0: 4, spread1: b ? 26 : 16, spin: 1, shape: 'star', colors: ['#ffe9a8', '#ffd0e0'], core: w.core, seed: sd() });
      if (b) {
        f.add('Ring', 'ring', { t0: T, t1: T + 0.4, x, y: -20, s0: 4, s1: 30, a0: 0.9, a1: 0, thick: 4.5, color: w.col, core: w.core });
        f.add('Shards', 'shards', { t0: T, t1: T + 0.34, x, y: -20, n: 8, s0: 6, s1: 26, a0: 1, a1: 0, thick: 3.5, color: w.acc, seed: sd() });
      } else dust(f, 'Puff', { t0: T, t1: f.D, x, y: -20, n: 3, s0: 2.6, s1: 3.6, spread0: 4, spread1: 14, rise: 4, seed: sd() });
      break;
    }
    case 'bite:nibble':
      [[14, -22, 0], [19, -18, 0.42]].forEach(([x, y, t], i) => {
        f.add(`Nibble ${i + 1}`, 'chomp', { t0: at(t), t1: at(t + 0.5), x, y, s0: 8, s1: 8, a0: 1, a1: 1, fadeOut: 0.3, bite: 0.42, n: 3, ease: 'linear', color: w.col, core: w.core });
        f.add(`Snap ${i + 1}`, 'star', { t0: at(t + 0.2), t1: at(t + 0.44), x, y, n: 4, s0: 2, s1: 9, a0: 1, a1: 0, color: w.acc, core: w.core });
      });
      break;
    default:
      break;
  }
  return f.done();
}

// Weapon trails: the softer ribbon that follows a blade or a head through a swing, lingering a little.
const TRAILS = {
  sword: { s: 24, from: -110, to: 84, thick: 3.2, wash: 12 },
  dagger: { s: 17, from: -64, to: 60, thick: 2.6, wash: 8 },
  spear: { s: 36, sq: 0.42, from: -64, to: 84, thick: 2.6, wash: 9 },
  axe: { s: 27, from: -126, to: 80, thick: 4, wash: 15 },
  hammer: { s: 25, from: -134, to: 82, thick: 4.4, wash: 16 },
  staff: { s: 18, from: -90, to: 450, thick: 2.8, wash: 10, sweep: 1.3, len: 0.5 },
};

// Projectiles: what flies (a comet with an icon at its head) and what it does when it lands.
export const SHOTS = {
  arrow: { name: 'Arrow', shape: 'arrow', ...ARROW, head: 2.6, s: 2.4, len: 22, glow: 1.1, lob: 6, acc: '#ffd66b' },
  knife: { name: 'Thrown knife', shape: 'blade', color: '#f0f4ff', core: '#ffffff', tint: '#dce6f8', alt: '#ffb8d0', head: 2.2, s: 2.6, len: 16, spinT: 3, acc: '#ffb8d0' },
  pellet: { name: 'Pellet', shape: 'pellet', color: '#fff2c0', core: '#ffffff', tint: '#ffd66b', head: 1.4, s: 2.4, len: 30, acc: '#ffb8a0' },
  rock: { name: 'Thrown stone', shape: 'rock', color: '#f2e4cc', core: '#fff6e8', tint: '#dcb890', head: 1.4, s: 3, len: 10, lob: 30, spinT: 1.5, acc: '#e8cca4' },
  orb: { name: 'Magic orb', shape: 'orb', color: '#d8c8ff', core: '#ffffff', tint: '#c8b0ff', head: 1, s: 4, len: 26, upright: true, acc: '#ffc8e8' },
  star: { name: 'Throwing star', shape: 'star', color: '#ffe9a8', core: '#ffffff', tint: '#ffd66b', head: 1.3, s: 3.4, len: 18, spinT: 2.5, acc: '#ffc8e0' },
};

// Hits, crits, blocks, misses, knockback, landing and dashes: their colours.
const HITS = {
  spark: { col: '#ffe6a0', core: '#ffffff', acc: '#ffc0dc' },
  pop: { col: '#ffb8d0', core: '#ffffff', acc: '#ffe9a8' },
  bonk: { col: '#ffe08a', core: '#ffffff', acc: '#ffc0d8' },
};
const GOLD = { col: '#ffd66b', core: '#fffbe8', acc: '#ffb8d0' };

const COMBAT = [
  ...Object.keys(WEAPONS).map((wid) => ({ id: `weapon_${wid}`, name: `${WEAPONS[wid].name} attacks`, group: 'combat', cat: 'slash', opts: { style: WEAPONS[wid].styles }, draft: (seed, o) => weaponDraft(wid, seed, o) })),
  {
    id: 'weapon_trail',
    name: 'Weapon trail',
    group: 'combat',
    cat: 'slash',
    opts: { weapon: Object.keys(TRAILS) },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const wid = choose(r, o.weapon, Object.keys(TRAILS));
      const w = WEAPONS[wid];
      const T = TRAILS[wid];
      const f = fxDraft(`${w.name} trail`, r.range(0.5, 0.58), meta('weapon_trail', seed, o, { group: 'combat', cat: 'slash', tags: ['combat', wid, 'trail'] }));
      const base = { x: 6, y: -20, squash: T.sq ?? 1, from: T.from, to: T.to, sweep: T.sweep ?? 1.45, ease: 'out', color: w.col, core: w.core };
      f.add('Wash', 'slash', { ...base, s0: T.s, s1: T.s, a0: 0.38, a1: 0.38, fadeOut: 0.4, thick: T.wash, len: (T.len ?? 0.9) + 0.05, soft: 0, color: w.acc });
      f.add('Edge', 'slash', { ...base, s0: T.s + T.wash * 0.32, s1: T.s + T.wash * 0.32, a0: 1, a1: 1, fadeOut: 0.35, thick: T.thick, len: T.len ?? 0.9, n: 2, gap: T.wash * 0.55, soft: 0.12 });
      f.add('Glitter', 'sparkles', { t0: f.at(0.3), t1: f.D, x: 6 + Math.cos(T.to * DEG) * T.s, y: -20 + Math.sin(T.to * DEG) * T.s * (T.sq ?? 1), n: 4, s0: 2.4, s1: 1.4, a0: 1, a1: 0.2, spread0: 3, spread1: 14, rise: 3, color: w.acc, core: w.core, seed: r.int(1, 99) });
      return f.done();
    },
  },
  {
    id: 'projectile',
    name: 'Projectile',
    group: 'combat',
    cat: 'projectile',
    opts: { kind: Object.keys(SHOTS), phase: ['flight', 'hit'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const kid = choose(r, o.kind, Object.keys(SHOTS));
      const phase = choose(r, o.phase, ['flight', 'hit']);
      const S = SHOTS[kid];
      const sd = () => r.int(1, 99);
      if (phase === 'flight') {
        const f = fxDraft(`${S.name} flight`, r.range(0.6, 0.68), meta('projectile', seed, o, { group: 'combat', cat: 'projectile', tags: ['combat', 'projectile', kid, 'flight'] }));
        const dx = r.int(150, 175);
        const path = { x: 10, y: -22, dx, lob: S.lob ?? 0, go: 0.85, ease: 'linear' };
        f.add('Launch', 'star', { t0: 0, t1: f.at(0.2), x: 10, y: -22, n: 4, s0: 2, s1: 9, a0: 1, a1: 0, color: S.acc, core: S.core });
        f.add('Glints', 'trail', { t0: 0, t1: f.D, ...path, n: 6, life: 0.3, s0: 2.2, s1: 2.2, a0: 1, a1: 1, spread1: 6, shape: 'sparkle', color: S.acc, core: S.core, seed: sd() });
        f.add('Shot', 'comet', { t0: 0, t1: f.D, ...path, s0: S.s, s1: S.s, a0: 1, a1: 1, fadeOut: 0.12, len: S.len, glow: S.glow ?? 1.4, shape: S.shape, head: S.head, spin: S.spinT, upright: S.upright, color: S.color, core: S.core, tint: S.tint, alt: S.alt });
        return f.done();
      }
      const f = fxDraft(`${S.name} hit`, r.range(0.44, 0.5), meta('projectile', seed, o, { group: 'combat', cat: 'impact', tags: ['combat', 'projectile', kid, 'hit'] }));
      const y = -22;
      const at = f.at;
      if (kid === 'arrow') {
        f.add('Spark', 'star', { t0: 0, t1: at(0.4), y, n: 4, s0: 3, s1: 12, a0: 1, a1: 0, color: S.acc, core: S.core });
        f.add('Feathers', 'icons', { t0: 0, t1: f.D, y, n: 3, s0: 3, s1: 3, a0: 1, a1: 0.6, spread0: 2, spread1: 14, fall: 16, sway: 5, shape: 'feather', colors: ['#fffaf2', '#ffe4ec'], core: '#d8cfe6', seed: sd() });
      } else if (kid === 'knife') {
        f.add('Spark', 'star', { t0: 0, t1: at(0.35), y, n: 4, s0: 3, s1: 12, a0: 1, a1: 0, r1: 45, color: S.acc, core: S.core });
        f.add('Sparks', 'needles', { t0: 0, t1: at(0.5), y, n: 6, s0: 8, s1: 4, a0: 1, a1: 0, spread0: 3, spread1: 18, thick: 1.8, color: '#e8f0ff', core: S.core, seed: sd() });
      } else if (kid === 'pellet') {
        pop(f, 'Pop', 'pow', { t0: 0, t1: at(0.6), y, s0: 2, s1: 8, color: S.tint, core: S.core });
        dust(f, 'Puff', { t0: at(0.05), t1: f.D, y, n: 3, s0: 2.6, s1: 3.8, spread0: 3, spread1: 12, rise: 4, seed: sd() });
      } else if (kid === 'rock') {
        dust(f, 'Dust', { t0: 0, t1: f.D, y: y + 2, n: 4, s0: 3, s1: 4.6, spread0: 3, spread1: 16, rise: 5, seed: sd() });
        f.add('Chips', 'icons', { t0: 0, t1: f.D, y, n: 3, s0: 3.6, s1: 3.2, a0: 1, a1: 0.6, cone: 140, aim: -90, spread0: 2, spread1: 16, rise: 8, fall: 30, spin: 1, shape: 'rock', colors: [S.tint, S.acc], core: S.core, seed: sd() });
        f.add('Star', 'star', { t0: 0, t1: at(0.3), y, n: 4, s0: 2, s1: 10, a0: 1, a1: 0, color: '#fff2c0', core: S.core });
      } else if (kid === 'orb') {
        f.add('Glow', 'glow', { t0: 0, t1: at(0.45), y, s0: 4, s1: 18, a0: 1, a1: 0, color: S.color, core: S.core, add: true });
        f.add('Twinkles', 'icons', { t0: 0, t1: f.D, y, n: 4, s0: 3, s1: 2.6, a0: 1, a1: 0.5, spread0: 3, spread1: 20, spin: 1, shape: 'twinkle', colors: [S.tint, S.acc], core: S.core, seed: sd() });
      } else {
        f.add('Star burst', 'icons', { t0: 0, t1: f.D, y, n: 5, s0: 3, s1: 2.6, a0: 1, a1: 0.5, spread0: 3, spread1: 22, spin: 1.5, shape: 'star', colors: [S.color, S.acc], core: S.core, seed: sd() });
        f.add('Shine', 'star', { t0: 0, t1: at(0.3), y, n: 5, s0: 3, s1: 13, a0: 1, a1: 0, color: S.tint, core: S.core });
      }
      f.add('Ring', 'ring', { t0: at(0.04), t1: at(0.6), y, s0: 3, s1: 18, a0: 0.9, a1: 0, thick: 3.5, color: S.acc, core: S.core });
      f.add('Sparkles', 'sparkles', { t0: at(0.06), t1: f.D, y, n: 4, s0: 2.6, s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 16, color: S.acc, core: S.core, seed: sd() });
      return f.done();
    },
  },
  {
    id: 'hit',
    name: 'Hit',
    group: 'combat',
    cat: 'impact',
    opts: { size: ['tap', 'hit', 'big'], style: Object.keys(HITS) },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const size = choose(r, o.size, ['tap', 'hit', 'big']);
      const style = choose(r, o.style, Object.keys(HITS));
      const z = SIZES[size];
      const c = HITS[style];
      const k = z.k * r.range(0.94, 1.06);
      const f = fxDraft(`Hit, ${style} (${z.name})`, z.d * 0.85 * r.range(0.95, 1.08), meta('hit', seed, o, { group: 'combat', cat: 'impact', size, tags: ['combat', 'hit', style, size] }));
      const { at, D } = f;
      const y = -22;
      const sd = () => r.int(1, 99);
      if (size === 'big') f.add('Flash', 'flash', { t0: 0, t1: at(0.18), s0: 1, s1: 1, a0: 0.12, a1: 0, color: '#ffffff' });
      if (style === 'spark') {
        f.add('Core', 'glow', { t0: 0, t1: at(0.3), y, s0: 4 * k, s1: 18 * k, a0: 0.9, a1: 0, color: c.col, core: c.core, add: true });
        f.add('Flash star', 'star', { t0: 0, t1: at(0.42), y, n: size === 'tap' ? 4 : size === 'hit' ? 6 : 8, s0: 5 * k, s1: 26 * k, a0: 1, a1: 0, r1: 20, color: c.col, core: c.core });
        f.add('Sparks', 'needles', { t0: 0, t1: at(0.55), y, n: N(7 * z.n), s0: 11 * k, s1: 5, a0: 1, a1: 0, spread0: 4, spread1: 26 * k, thick: 2.7 * Math.sqrt(k), color: c.acc, core: c.core, seed: sd() });
      } else if (style === 'pop') {
        pop(f, 'Pow', 'pow', { t0: 0, t1: at(0.75), y, s0: 3 * k, s1: 12 * k, color: c.col, core: c.core });
        f.add('Puffs', 'puffs', { t0: at(0.05), t1: D, y, n: N(5 * z.n), s0: 4 * k, s1: 6 * k, a0: 0.9, a1: 0, spread0: 3, spread1: 18 * k, rise: 4, color: '#fff4f8', core: '#f0c8d8', seed: sd() });
      } else {
        pop(f, 'Star', 'star', { t0: 0, t1: at(0.75), y, s0: 3 * k, s1: 11 * k, wobble: 12, color: c.col, core: c.core });
        f.add('Little stars', 'icons', { t0: at(0.04), t1: D, y, n: N(5 * z.n), s0: 3 * k, s1: 2.6 * k, a0: 1, a1: 0.5, cone: 160, aim: -90, spread0: 3, spread1: 20 * k, rise: 10 * k, fall: 22 * k, spin: 1, shape: 'star', colors: [c.col, c.acc], core: c.core, seed: sd() });
      }
      f.add('Ring', 'ring', { t0: at(0.04), t1: at(0.62), y, s0: 3 * k, s1: 22 * k, a0: 0.9, a1: 0, thick: 4 * k, color: c.acc, core: c.core });
      f.add('Sparkles', 'sparkles', { t0: at(0.08), t1: D, y, n: N(4 * z.n), s0: Math.max(2, 2.8 * k), s1: 1.6, a0: 1, a1: 0.2, spread0: 3, spread1: 20 * k, color: c.acc, core: c.core, seed: sd() });
      if (size === 'big') {
        f.add('Second ring', 'ring', { t0: at(0.15), t1: at(0.85), y, s0: 4 * k, s1: 32 * k, a0: 0.7, a1: 0, thick: 3 * k, color: c.col, core: c.core });
        f.add('Shards', 'shards', { t0: 0, t1: at(0.5), y, n: 9, s0: 6 * k, s1: 26 * k, a0: 1, a1: 0, thick: 3 * k, color: c.acc, seed: sd() });
      }
      return f.done();
    },
  },
  {
    id: 'crit',
    name: 'Critical hit',
    group: 'combat',
    cat: 'impact',
    opts: { size: ['hit', 'big', 'super'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const size = choose(r, o.size, ['hit', 'big', 'super']);
      const k = { hit: 1, big: 1.35, super: 1.7 }[size];
      const f = fxDraft(`Critical hit (${size})`, { hit: 0.7, big: 0.9, super: 1.15 }[size] * r.range(0.96, 1.06), meta('crit', seed, o, { group: 'combat', cat: 'impact', size: size === 'hit' ? 'hit' : 'big', tags: ['combat', 'crit', size] }));
      const { at, D } = f;
      const y = -22;
      const c = GOLD;
      const sd = () => r.int(1, 99);
      f.add('Flash', 'flash', { t0: 0, t1: at(0.16), s0: 1, s1: 1, a0: size === 'hit' ? 0.1 : 0.16, a1: 0, color: '#fffbe8' });
      if (size === 'super') f.add('Sunburst', 'star', { t0: 0, t1: D, y, n: 10, s0: 18, s1: 40, a0: 0.5, a1: 0, r0: 0, r1: 40, ease: 'smooth', color: '#fff2c0', core: '#ffffff' });
      f.add('Burst', 'star', { t0: 0, t1: at(0.42), y, n: 8, s0: 6 * k, s1: 30 * k, a0: 1, a1: 0, r1: 15, color: c.col, core: c.core });
      [35, -35].forEach((tilt, i) => f.add(`Cut ${i + 1}`, 'thrust', { t0: at(i * 0.06), t1: at(0.42 + i * 0.06), x: -18 * k, y, r0: tilt, s0: 36 * k, s1: 38 * k, a0: 1, a1: 1, fadeOut: 0.3, thick: 4 * k, sweep: 1.8, len: 0.7, color: c.acc, core: c.core, ease: 'out' }));
      f.add('Ring', 'ring', { t0: at(0.04), t1: at(0.6), y, s0: 4 * k, s1: 30 * k, a0: 0.95, a1: 0, thick: 5 * k, color: c.col, core: c.core });
      f.add('Shards', 'shards', { t0: at(0.02), t1: at(0.55), y, n: 10, s0: 6 * k, s1: 30 * k, a0: 1, a1: 0, thick: 3.5 * k, color: c.acc, seed: sd() });
      f.add('Stars', 'icons', { t0: at(0.06), t1: D, y, n: N(5 * k), s0: 3.6, s1: 3, a0: 1, a1: 0.5, spread0: 4, spread1: 32 * k, spin: 1, shape: 'star', colors: [c.col, c.acc, '#fff2c0'], core: c.core, seed: sd() });
      f.add('Word', 'text', { t0: at(0.04), t1: D, y: y - 26 * k, dy: -8, s0: 6, s1: 9 + k * 2, a0: 1, a1: 1, fadeOut: 0.3, ease: 'pop', text: 'CRIT!', wave: size === 'hit' ? 0 : 2, waveK: 2, color: '#ff9eb8', core: '#fff4f8' });
      if (size !== 'hit') f.add('Second ring', 'ring', { t0: at(0.16), t1: at(0.85), y, s0: 6 * k, s1: 40 * k, a0: 0.75, a1: 0, thick: 4 * k, color: c.acc, core: c.core });
      if (size === 'super') {
        f.add('Circle', 'rune', { t0: at(0.04), t1: at(0.85), y, s0: 8, s1: 26, a0: 0.8, a1: 0.8, fadeOut: 0.4, ease: 'pop', spin: 0.3, spin2: 0.2, figure: 'star', n: 12, slots: 6, shape: 'star', color: c.col, core: c.core });
        f.add('Confetti', 'icons', { t0: at(0.1), t1: D, y, n: 8, s0: 2.6, s1: 2.4, a0: 1, a1: 0.6, spread0: 6, spread1: 40, fall: 30, sway: 4, flip: 3, shape: 'confetti', colors: ['#ffb8d0', '#ffe08a', '#a8e8f0', '#c8b8ff'], core: '#ffffff', seed: sd() });
      }
      f.add('Sparkles', 'sparkles', { t0: at(0.1), t1: D, y, n: 7, s0: 3, s1: 1.8, a0: 1, a1: 0.2, spread0: 6, spread1: 30 * k, rise: 6, color: '#fff2c0', core: '#ffffff', seed: sd() });
      return f.done();
    },
  },
  {
    id: 'block',
    name: 'Block',
    group: 'combat',
    cat: 'shield',
    opts: { style: ['parry', 'shield', 'perfect'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['parry', 'shield', 'perfect']);
      const f = fxDraft(`Block, ${style}`, { parry: 0.44, shield: 0.58, perfect: 0.9 }[style] * r.range(0.96, 1.06), meta('block', seed, o, { group: 'combat', cat: 'shield', size: style === 'perfect' ? 'big' : 'hit', tags: ['combat', 'block', style] }));
      const { at, D } = f;
      const x = 12;
      const y = -22;
      const sd = () => r.int(1, 99);
      const steel = { col: '#e2eaff', core: '#ffffff', acc: '#a8c8f8' };
      if (style === 'parry') {
        [40, -40].forEach((tilt, i) => f.add(`Blade ${i + 1}`, 'thrust', { t0: 0, t1: at(0.55), x: x - 10, y, r0: tilt, s0: 20, s1: 21, a0: 1, a1: 1, fadeOut: 0.35, thick: 2.6, sweep: 2.2, len: 0.7, color: steel.col, core: steel.core, ease: 'out' }));
        f.add('Clash', 'star', { t0: at(0.06), t1: at(0.5), x, y, n: 4, s0: 4, s1: 16, a0: 1, a1: 0, r1: 45, color: steel.acc, core: steel.core });
        f.add('Sparks', 'needles', { t0: at(0.06), t1: at(0.6), x, y, n: 7, s0: 8, s1: 4, a0: 1, a1: 0, spread0: 3, spread1: 22, thick: 1.8, color: '#ffe9a8', core: '#ffffff', seed: sd() });
      } else {
        const p = style === 'perfect';
        const c = p ? GOLD : { col: '#a8c8f8', core: '#ffffff', acc: '#ffd0e0' };
        if (p) f.add('Flash', 'flash', { t0: 0, t1: at(0.16), s0: 1, s1: 1, a0: 0.1, a1: 0, color: '#fffbe8' });
        f.add('Bubble', 'dome', { t0: 0, t1: at(0.6), x, y, s0: 13, s1: 18, a0: 0.85, a1: 0, squash: 1.1, color: c.col, core: c.core });
        pop(f, 'Shield', 'shield', { t0: 0, t1: at(0.8), x, y, s0: 2, s1: p ? 13 : 10, color: c.col, core: c.core, alt: c.acc });
        f.add('Tink', 'star', { t0: at(0.04), t1: at(0.4), x: x + 6, y: y - 6, n: 4, s0: 2, s1: 10, a0: 1, a1: 0, color: '#fff2c0', core: '#ffffff' });
        if (p) {
          f.add('Ring', 'ring', { t0: at(0.04), t1: at(0.55), x, y, s0: 4, s1: 30, a0: 0.95, a1: 0, thick: 5, color: c.col, core: c.core });
          f.add('Second ring', 'ring', { t0: at(0.18), t1: at(0.8), x, y, s0: 4, s1: 40, a0: 0.7, a1: 0, thick: 4, color: c.acc, core: c.core });
          f.add('Star', 'star', { t0: 0, t1: at(0.35), x, y, n: 8, s0: 6, s1: 26, a0: 1, a1: 0, color: c.col, core: c.core });
          f.add('Word', 'text', { t0: at(0.08), t1: D, x, y: y - 26, dy: -8, s0: 6, s1: 10, a0: 1, a1: 1, fadeOut: 0.3, ease: 'pop', text: 'Perfect!', wave: 2, waveK: 2, color: '#ffc04a', core: '#fffbe8' });
        }
      }
      f.add('Ring', 'ring', { t0: at(0.06), t1: at(0.66), x, y, s0: 3, s1: 20, a0: 0.9, a1: 0, thick: 3.5, color: steel.acc, core: steel.core });
      f.add('Sparkles', 'sparkles', { t0: at(0.08), t1: D, x, y, n: style === 'perfect' ? 8 : 4, s0: 2.8, s1: 1.6, a0: 1, a1: 0.2, spread0: 4, spread1: style === 'perfect' ? 30 : 18, rise: 4, color: style === 'perfect' ? '#fff2c0' : steel.acc, core: '#ffffff', seed: sd() });
      return f.done();
    },
  },
  {
    id: 'miss',
    name: 'Miss',
    group: 'combat',
    cat: 'feedback',
    opts: { style: ['whiff', 'dodge'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['whiff', 'dodge']);
      const f = fxDraft(style === 'whiff' ? 'Miss' : 'Dodge', r.range(0.6, 0.68), meta('miss', seed, o, { group: 'combat', cat: 'feedback', tags: ['combat', 'miss', style] }));
      const { at, D } = f;
      const sd = () => r.int(1, 99);
      if (style === 'whiff') {
        f.add('Swish', 'slash', { t0: 0, t1: at(0.55), x: 6, y: -20, s0: 20, s1: 21, a0: 0.55, a1: 0.55, fadeOut: 0.4, from: -62, to: 52, thick: 2.6, sweep: 2, len: 0.75, color: '#e8e4f4', core: '#ffffff', ease: 'out' });
        dust(f, 'Puff', { t0: at(0.15), t1: D, x: 20, y: -20, n: 2, s0: 2.8, s1: 3.8, spread0: 2, spread1: 8, rise: 6, color: '#e6e0f0', seed: sd() });
        f.add('Word', 'text', { t0: at(0.1), t1: D, x: 4, y: -44, dy: -10, s0: 5, s1: 8, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', text: 'miss', color: '#c8b8e8', core: '#ffffff' });
      } else {
        f.add('Afterimage', 'thrust', { t0: 0, t1: at(0.7), x: -2, y: -20, r0: 180, s0: 28, s1: 30, a0: 0.8, a1: 0.8, fadeOut: 0.3, n: 4, gap: 7, thick: 2.4, sweep: 1.5, len: 0.7, color: '#e8f0ff', core: '#ffffff', seed: sd(), ease: 'out' });
        dust(f, 'Kick dust', { t0: 0, t1: D, x: -4, y: -2, n: 3, s0: 3, s1: 4.4, cone: 50, aim: 180, spread0: 2, spread1: 16, rise: 4, seed: sd() });
        f.add('Swish', 'slash', { t0: 0, t1: at(0.5), x: -6, y: -22, s0: 16, s1: 17, a0: 0.5, a1: 0.5, fadeOut: 0.4, from: -100, to: 100, thick: 2.2, sweep: 2, len: 0.7, color: '#dce8ff', core: '#ffffff', ease: 'out' });
        f.add('Sparkles', 'sparkles', { t0: at(0.1), t1: D, x: -10, y: -24, n: 3, s0: 2.4, s1: 1.4, a0: 1, a1: 0.2, spread0: 3, spread1: 14, color: '#c8e0ff', core: '#ffffff', seed: sd() });
      }
      return f.done();
    },
  },
  {
    id: 'knockback',
    name: 'Knockback puffs',
    group: 'combat',
    cat: 'impact',
    opts: { size: ['tap', 'hit', 'big'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const size = choose(r, o.size, ['tap', 'hit', 'big']);
      const z = SIZES[size];
      const k = z.k;
      const f = fxDraft(`Knockback puffs (${z.name})`, (0.5 + 0.3 * k) * r.range(0.95, 1.06), meta('knockback', seed, o, { group: 'combat', cat: 'impact', size, tags: ['combat', 'knockback', size] }));
      const { at, D } = f;
      const sd = () => r.int(1, 99);
      dust(f, 'Puffs', { t0: 0, t1: D, x: -4, y: -6, n: N(4 * z.n), s0: 3.4 * k, s1: 5.4 * k, cone: 50, aim: 195, spread0: 3, spread1: 24 * k, rise: 5, seed: sd() });
      dust(f, 'Ground puffs', { t0: at(0.1), t1: D, x: -2, y: -2, n: N(3 * z.n), s0: 2.8 * k, s1: 4.4 * k, cone: 40, aim: 180, spread0: 2, spread1: 18 * k, rise: 3, seed: sd() });
      f.add('Lines', 'thrust', { t0: 0, t1: at(0.65), x: 0, y: -18, r0: 180, s0: 22 * k, s1: 24 * k, a0: 0.75, a1: 0.75, fadeOut: 0.3, n: size === 'tap' ? 2 : 3, gap: 7, thick: 2, sweep: 1.6, len: 0.7, color: '#f0ece6', core: '#ffffff', seed: sd(), ease: 'out' });
      f.add('Skid ring', 'ring', { t0: 0, t1: at(0.6), x: -4, y: 0, squash: 0.28, s0: 3, s1: 18 * k, a0: 0.8, a1: 0, thick: 2.6 * k, color: DUST.ink, core: '#ffffff' });
      if (size === 'big') f.add('Star', 'star', { t0: 0, t1: at(0.3), x: 8, y: -22, n: 6, s0: 4, s1: 18, a0: 1, a1: 0, color: '#fff2c0', core: '#ffffff' });
      return f.done();
    },
  },
  {
    id: 'landing',
    name: 'Landing dust',
    group: 'combat',
    cat: 'impact',
    opts: { size: ['tap', 'hit', 'big'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const size = choose(r, o.size, ['tap', 'hit', 'big']);
      const z = SIZES[size];
      const k = z.k;
      const f = fxDraft(`Landing dust (${z.name})`, (0.42 + 0.22 * k) * r.range(0.95, 1.06), meta('landing', seed, o, { group: 'combat', cat: 'impact', size, tags: ['combat', 'landing', size] }));
      const { at, D } = f;
      const sd = () => r.int(1, 99);
      for (const [name, aim] of [['Dust left', 180], ['Dust right', 0]]) dust(f, name, { t0: 0, t1: D, y: -2, n: N(3 * z.n), s0: 3 * k, s1: 4.8 * k, cone: 26, aim, spread0: 3, spread1: 18 * k, rise: 3, seed: sd() });
      f.add('Ring', 'ring', { t0: 0, t1: at(0.65), y: 0, squash: 0.24, s0: 3, s1: 22 * k, a0: 0.85, a1: 0, thick: 2.5 * k, color: DUST.ink, core: '#ffffff' });
      if (size === 'big') {
        f.add('Second ring', 'ring', { t0: at(0.12), t1: at(0.85), y: 0, squash: 0.24, s0: 4, s1: 34, a0: 0.6, a1: 0, thick: 3, color: DUST.ink, core: '#ffffff' });
        f.add('Pebbles', 'icons', { t0: 0, t1: D, y: -3, n: 3, s0: 3.4, s1: 3, a0: 1, a1: 0.6, cone: 150, aim: -90, spread0: 3, spread1: 24, rise: 10, fall: 26, spin: 1, shape: 'rock', colors: ['#f2e2cc', '#ead6bc'], core: '#fff6e8', seed: sd() });
      }
      return f.done();
    },
  },
  {
    id: 'dash',
    name: 'Dash streaks',
    group: 'combat',
    cat: 'feedback',
    opts: { style: ['dash', 'air', 'double'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['dash', 'air', 'double']);
      const f = fxDraft({ dash: 'Dash streaks', air: 'Air dash', double: 'Double dash' }[style], { dash: 0.46, air: 0.5, double: 0.66 }[style] * r.range(0.96, 1.06), meta('dash', seed, o, { group: 'combat', cat: 'feedback', tags: ['combat', 'dash', style] }));
      const { at, D } = f;
      const sd = () => r.int(1, 99);
      const col = '#e2eeff';
      const sets = style === 'double' ? [0, 0.32] : [0];
      sets.forEach((t, i) => f.add(sets.length > 1 ? `Streaks ${i + 1}` : 'Streaks', 'thrust', { t0: at(t), t1: at(t + 0.68), x: -4 - i * 6, y: -20, r0: 180, s0: 34, s1: 36, a0: 0.9, a1: 0.9, fadeOut: 0.3, n: 5, gap: 6, thick: 2.6, sweep: 1.4, len: 0.7, color: col, core: '#ffffff', seed: sd(), ease: 'out' }));
      if (style === 'air') f.add('Air ring', 'ring', { t0: 0, t1: at(0.6), x: -8, y: -20, squash: 2.2, s0: 3, s1: 11, a0: 0.9, a1: 0, thick: 2.6, color: '#c8e0ff', core: '#ffffff' });
      else dust(f, 'Kick dust', { t0: 0, t1: D, x: -6, y: -2, n: 3, s0: 3, s1: 4.6, cone: 40, aim: 180, spread0: 2, spread1: 16, rise: 4, seed: sd() });
      f.add('Sparkles', 'sparkles', { t0: at(0.1), t1: D, x: -14, y: -22, n: 4, s0: 2.4, s1: 1.4, a0: 1, a1: 0.2, spread0: 3, spread1: 14, color: '#c8e0ff', core: '#ffffff', seed: sd() });
      return f.done();
    },
  },
];

// =====================================================================================================================
// Status and buffs
// =====================================================================================================================
export const STATUS = {
  heal: { name: 'Heal', col: '#9ee8b0', core: '#f4fff4', acc: '#ffc0d8' },
  regen: { name: 'Regen', col: '#a8ecc8', core: '#f6fff8', acc: '#ffe9a8' },
  shield: { name: 'Shield', col: '#9fd0f5', core: '#ffffff', acc: '#ffe9a8' },
  power: { name: 'Power up', col: '#ff9e8a', core: '#fff4e8', acc: '#ffd36b', icon: 'sword', alt: '#ffd66b' },
  speed: { name: 'Speed up', col: '#8ee8c4', core: '#ffffff', acc: '#c8f0ff', icon: 'wing' },
  defence: { name: 'Defence up', col: '#a8c8f8', core: '#ffffff', acc: '#ffe9a8', icon: 'shield', alt: '#ffd0e0' },
  slow: { name: 'Slow', col: '#b8c4e0', core: '#f8faff', acc: '#d8c8ff', icon: 'hourglass', alt: '#f0d090' },
  weaken: { name: 'Weaken', col: '#c8b4e4', core: '#fbf6ff', acc: '#e0c8f0', icon: 'sword', alt: '#d8c8e8' },
  burn: { name: 'Burn', col: '#ff9e6b', core: '#fff2c4', acc: '#ffd36b', icon: 'flame' },
  freeze: { name: 'Freeze', col: '#9fdcf5', core: '#ffffff', acc: '#d4f2ff', icon: 'crystal' },
  wet: { name: 'Wet', col: '#7fc0f0', core: '#ffffff', acc: '#b8e6ff', icon: 'drop' },
  poisoned: { name: 'Poisoned', col: '#b6a0e8', core: '#f6fff0', acc: '#a8e8b0', icon: 'bubble' },
  stunned: { name: 'Stunned', col: '#ffe08a', core: '#ffffff', acc: '#ffc0d8', icon: 'star' },
  sleep: { name: 'Sleep', col: '#b8c0f8', core: '#ffffff', acc: '#e8d8ff', icon: 'zz' },
  confused: { name: 'Confused', col: '#c8b0f4', core: '#ffffff', acc: '#ffc8e0', icon: 'question' },
  charmed: { name: 'Charmed', col: '#ffa8c8', core: '#fff4f8', acc: '#ffd0e4', icon: 'heart' },
  silenced: { name: 'Silenced', col: '#ff9aa8', core: '#ffffff', acc: '#d8d0e8', icon: 'mute' },
  cursed: { name: 'Cursed', col: '#a68ae0', core: '#f0e6ff', acc: '#c8a8ff', icon: 'wisp' },
  cleanse: { name: 'Cleanse', col: '#a8eef0', core: '#ffffff', acc: '#fff2c0' },
};
const BUFFS = ['power', 'speed', 'defence'];
const DEBUFFS = ['slow', 'weaken', 'burn', 'freeze', 'wet', 'poisoned', 'stunned', 'sleep', 'confused', 'charmed', 'silenced', 'cursed'];
const HEAD = -42;

// A status put on (a one-shot) or lingering (a loop), each in its own way.
function statusDraft(id, seed, o) {
  const r = rngOf(seed);
  const s = STATUS[id];
  const mode = choose(r, o.mode, ['on', 'loop']);
  const loop = mode === 'loop';
  const buff = BUFFS.includes(id);
  const cat = buff ? 'buff' : 'debuff';
  const D = loop ? r.pick([1.6, 1.8, 2]) : r.range(0.85, 1);
  const f = fxDraft(`${s.name}${loop ? '' : ', put on'}`, D, meta(buff ? 'buff' : 'debuff', seed, o, { group: 'status', cat, loop, tags: ['status', cat, id, mode] }));
  const { at } = f;
  const sd = () => r.int(1, 99);
  const c = { color: s.col, core: s.core };
  if (!loop) {
    // (put on: a ring at the feet, a glow, the status's own icon popping above the head, its bits)
    f.add('Glow', 'glow', { t0: 0, t1: at(0.5), y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: s.col, core: s.col });
    f.add('Feet ring', 'ring', { t0: 0, t1: at(0.6), y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, ...c });
    pop(f, 'Sign', s.icon, { t0: at(0.05), t1: D, y: HEAD - 4, dy: -6, s0: 2, s1: 8, ...c, alt: s.alt ?? s.acc, turn: id === 'slow' ? 0 : 1, ...(id === 'weaken' ? { r0: 0, r1: -40 } : {}) });
  }
  const L = (name, kind, opt) => (loop ? f.loop(name, kind, opt) : f.add(name, kind, { t0: at(0.08), t1: D, a0: 1, a1: 1, fadeOut: 0.35, ...opt }));
  const em = (name, shape, opt) => L(name, 'emit', { cycles: 2, once: !loop, shape, ...c, seed: sd(), ...opt });
  switch (id) {
    case 'power':
      if (!loop) f.add('Pillar', 'beam', { t0: 0, t1: at(0.8), y: 0, r0: -90, s0: 10, s1: 60, a0: 0.8, a1: 0.8, thick: 6, ...c });
      em('Arrows', 'up', { y: -10, n: 4, w: 30, h: 24, s0: 3.2, s1: 3.8, rise: 28, colors: [s.col, s.acc] });
      if (loop) L('Glow', 'halo', { a: 0.6, y: -20, squash: 1.3, rim: 'soft', s0: 22, s1: 22, pulse: 0.1, cycles: 2, ...c });
      break;
    case 'speed':
      if (!loop) f.add('Wind', 'thrust', { t0: 0, t1: at(0.7), x: 8, y: -20, r0: 180, s0: 30, s1: 32, a0: 0.85, a1: 0.85, fadeOut: 0.3, n: 4, gap: 7, thick: 2.2, sweep: 1.5, len: 0.7, color: s.acc, core: s.core, seed: sd(), ease: 'out' });
      em('Arrows', 'up', { y: -10, n: 3, w: 28, h: 24, s0: 2.4, s1: 3, rise: 26, colors: [s.col, s.acc] });
      if (loop) {
        L('Wings', 'orbit', { y: -18, n: 2, s0: 3.6, s1: 3.6, spread1: 16, squash: 0.3, spin: 1, ...c });
        em('Breeze', 'feather', { y: -18, n: 4, w: 10, h: 30, s0: 3, s1: 2.6, rise: 4, drift: -26, cycles: 3, colors: ['#ffffff', s.acc] });
      }
      break;
    case 'defence':
      em('Arrows', 'up', { y: -10, n: 3, w: 28, h: 24, s0: 2.4, s1: 3, rise: 26, colors: [s.col, s.acc] });
      if (loop) {
        L('Shields', 'orbit', { y: -16, n: 3, s0: 3.4, s1: 3.4, spread1: 18, squash: 0.3, spin: 1, shape: 'shield', ...c, alt: s.alt });
        L('Feet ring', 'halo', { a: 0.8, y: 0, squash: 0.3, s0: 22, s1: 22, rim: true, pulse: 0.06, cycles: 2, ...c });
      } else f.add('Bubble', 'dome', { t0: at(0.05), t1: D, y: -20, s0: 14, s1: 22, a0: 0.7, a1: 0, squash: 1.15, ease: 'pop', ...c });
      break;
    case 'slow':
      em('Sinking', 'down', { y: -18, n: 3, w: 26, h: 20, s0: 3.4, s1: 3, rise: -16, colors: [s.col, s.acc] });
      if (loop) {
        L('Hourglass', 'glyph', { y: HEAD - 2, s0: 6, s1: 6, shape: 'hourglass', bob: 1.5, bobK: 2, wobble: 10, wobK: 1, ...c, alt: s.alt });
        L('Haze', 'halo', { a: 0.6, y: -20, squash: 1.3, rim: 'soft', s0: 22, s1: 22, pulse: 0.05, cycles: 1, ...c });
      } else f.add('Slow ring', 'ring', { t0: at(0.1), t1: D, y: -20, s0: 30, s1: 8, a0: 0, a1: 0.8, fadeOut: 0.25, thick: 3, ease: 'smooth', ...c });
      break;
    case 'weaken':
      em('Sinking', 'down', { y: -16, n: 4, w: 28, h: 24, s0: 3.4, s1: 3, rise: -18, colors: [s.col, s.acc] });
      if (loop) L('Haze', 'halo', { a: 0.6, y: -20, squash: 1.3, rim: 'soft', s0: 22, s1: 22, pulse: 0.06, cycles: 2, ...c });
      else dust(f, 'Puff', { t0: at(0.1), t1: D, y: -22, n: 3, s0: 3, s1: 4.4, spread0: 4, spread1: 14, rise: -6, color: '#e6dcf0', seed: sd() });
      break;
    case 'burn':
      em('Flames', 'flame', { y: -18, n: 6, w: 24, h: 22, s0: 5, s1: 2.8, rise: 22, sway: 2, fout: 0.5, cycles: 3, colors: [s.col, '#ff8fa0', s.acc], tilt: 8 });
      em('Embers', 'ember', { y: -18, n: 4, w: 26, h: 26, s0: 1.8, s1: 1.4, rise: 30, sway: 4, colors: [s.acc] });
      if (!loop) f.add('Flare', 'star', { t0: 0, t1: at(0.3), y: -22, n: 8, s0: 4, s1: 20, a0: 1, a1: 0, color: s.acc, core: s.core });
      break;
    case 'freeze':
      L('Frost', 'spikes', { y: 0, n: 7, s0: 9, s1: 9, w: 16, ...(loop ? { a: 0.9 } : {}), color: s.acc, core: s.core });
      em('Flakes', 'flake', { y: -20, n: 4, w: 30, h: 34, s0: 3, s1: 2.6, rise: -10, sway: 3, spin: 0.3, colors: [s.col, s.acc] });
      if (loop) L('Chill', 'halo', { a: 0.6, y: -20, squash: 1.3, rim: 'soft', s0: 22, s1: 22, pulse: 0.05, cycles: 1, ...c });
      else {
        f.add('Crystals', 'icons', { t0: 0, t1: D, y: -22, n: 6, s0: 4, s1: 3.4, a0: 1, a1: 0.5, spread0: 4, spread1: 22, aimed: 90, shape: 'crystal', colors: [s.col, s.acc], core: s.core, seed: sd() });
        f.add('Shards', 'shards', { t0: 0, t1: at(0.5), y: -22, n: 9, s0: 6, s1: 26, a0: 1, a1: 0, thick: 3.5, color: s.acc, seed: sd() });
      }
      break;
    case 'wet':
      em('Drips', 'drop', { y: -36, n: 4, w: 22, h: 6, s0: 2.8, s1: 2.4, rise: 0, fall: 34, fin: 0.1, fout: 0.25, colors: [s.col, s.acc] });
      L('Puddle', 'ripples', { y: 0, n: 3, s0: 14, s1: 14, w: 14, squash: 0.3, thick: 1.6, ...(loop ? { cycles: 2, a: 0.9 } : { stagger: 0.25 }), ...c, seed: sd() });
      if (!loop) f.add('Splash', 'icons', { t0: 0, t1: D, y: -26, n: 7, s0: 3.4, s1: 3, a0: 1, a1: 0.5, cone: 150, aim: -90, spread0: 3, spread1: 20, rise: 10, fall: 34, aimed: -90, shape: 'drop', colors: [s.col, s.acc], core: s.core, seed: sd() });
      break;
    case 'poisoned':
      em('Bubbles', 'bubble', { y: -16, n: 5, w: 26, h: 26, s0: 3, s1: 4.6, rise: 24, sway: 3, fout: 0.2, cycles: 3, colors: [s.col, s.acc] });
      em('Drips', 'drop', { y: -24, n: 3, w: 22, h: 10, s0: 3.2, s1: 2.8, rise: 0, fall: 26, colors: [s.acc, s.col] });
      if (!loop) dust(f, 'Puff', { t0: 0, t1: D, y: -22, n: 4, s0: 3.4, s1: 5, spread0: 4, spread1: 18, rise: 6, color: '#e4dcf4', seed: sd() });
      break;
    case 'stunned':
      L('Stars', 'orbit', { y: HEAD, n: 3, s0: 3.4, s1: 3.4, spread1: 12, squash: 0.35, spin: loop ? 2 : 1.5, bob: 1, ...c, colors: [s.col, s.acc, s.col] });
      L('Daze', 'swirl', { y: HEAD, n: 2, s0: 8, s1: 8, squash: 0.35, turns: 0.8, thick: 2, spin: loop ? 1 : 0.8, ...(loop ? { a: 0.45 } : { a0: 0.45, a1: 0.45 }), color: s.acc, core: s.core });
      break;
    case 'sleep':
      em('Zs', 'zz', { x: 6, y: HEAD + 2, n: 3, w: 4, h: 2, s0: 2.4, s1: 4.2, rise: 22, drift: 10, sway: 3, fout: 0.35, colors: [s.col, s.acc] });
      if (loop) L('Dream glow', 'halo', { a: 0.55, y: -20, squash: 1.3, rim: 'soft', s0: 20, s1: 20, pulse: 0.08, cycles: 1, ...c });
      break;
    case 'confused':
      L('Circling', 'orbit', { y: HEAD, n: 3, s0: 3.2, s1: 3.2, spread1: 12, squash: 0.35, spin: 1, bob: 1.5, shape: ['question', 'swirl', 'question'], ...c, colors: [s.col, s.acc, s.col] });
      L('Swirl', 'swirl', { y: HEAD - 1, n: 1, s0: 7, s1: 7, turns: 1.2, thick: 2.2, spin: loop ? 1 : 0.8, ...(loop ? { a: 0.6 } : { a0: 0.6, a1: 0.6 }), color: s.acc, core: s.core });
      break;
    case 'charmed':
      em('Hearts', 'heart', { y: -26, n: 4, w: 22, h: 14, s0: 3.2, s1: 4.4, rise: 26, sway: 4, colors: [s.col, s.acc, '#ff9ec0'] });
      if (loop) L('Circling hearts', 'orbit', { y: HEAD, n: 3, s0: 2.6, s1: 2.6, spread1: 12, squash: 0.35, spin: 1, bob: 1, shape: 'heart', ...c });
      else f.add('Burst', 'icons', { t0: 0, t1: D, y: -24, n: 6, s0: 3.4, s1: 3, a0: 1, a1: 0.5, spread0: 4, spread1: 22, rise: 8, shape: 'heart', colors: [s.col, s.acc, '#ff9ec0'], core: s.core, seed: sd() });
      break;
    case 'silenced':
      if (loop) L('Hush', 'glyph', { y: HEAD - 4, s0: 6, s1: 6, shape: 'mute', bob: 1.2, bobK: 2, ...c });
      else dust(f, 'Puff', { t0: 0, t1: D, y: HEAD + 2, n: 3, s0: 2.8, s1: 3.8, spread0: 3, spread1: 12, rise: 4, color: '#e8e2f2', seed: sd() });
      em('Hush bits', 'cross', { y: HEAD + 6, n: 2, w: 20, h: 6, s0: 1.8, s1: 2.2, rise: 10, colors: [s.acc] });
      break;
    case 'cursed':
      em('Wisps', 'wisp', { y: -14, n: 4, w: 26, h: 24, s0: 4.4, s1: 3.4, rise: 26, sway: 3, colors: [s.col, s.acc] });
      L('Circle', 'rune', { y: 0, squash: 0.3, s0: 18, s1: 18, ...(loop ? { a: 0.75, steps: 1, steps2: 1 } : { a0: 0.8, a1: 0.8, ease: 'pop', spin: 0.2, spin2: 0.15 }), figure: 'star', n: 12, ...c });
      if (loop) L('Gloom', 'halo', { a: 0.6, y: -20, squash: 1.3, rim: 'soft', s0: 22, s1: 22, pulse: 0.08, cycles: 2, ...c });
      break;
    default:
      break;
  }
  return f.done();
}

const STATUSES = [
  {
    id: 'heal',
    name: 'Heal',
    group: 'status',
    cat: 'heal',
    opts: { size: ['tap', 'hit', 'big'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const size = choose(r, o.size, ['tap', 'hit', 'big']);
      const z = SIZES[size];
      const k = z.k;
      const s = STATUS.heal;
      const f = fxDraft(`Heal (${z.name})`, (0.7 + 0.45 * k) * r.range(0.95, 1.06), meta('heal', seed, o, { group: 'status', cat: 'heal', size, tags: ['status', 'heal', size] }));
      const { at, D } = f;
      const sd = () => r.int(1, 99);
      f.add('Glow', 'halo', { t0: 0, t1: D, y: -20, squash: 1.2, s0: 10 * k, s1: 22 * k, a0: 0.5, a1: 0, color: s.col, core: s.col });
      f.add('Feet ring', 'ring', { t0: 0, t1: at(0.6), y: 0, squash: 0.3, s0: 6, s1: 26 * k, a0: 0.9, a1: 0, thick: 4, color: s.col, core: s.core });
      f.add('Bloom', 'bloom', { t0: at(0.05), t1: at(0.6), y: -22, n: 5, s0: 4 * k, s1: 15 * k, a0: 1, a1: 0, open: 0.6, r1: 30, color: s.acc, core: s.core });
      f.add('Pluses', 'icons', { t0: at(0.05), t1: D, y: -18, n: N(5 * z.n), s0: 3.2 * Math.sqrt(k), s1: 2.8 * Math.sqrt(k), a0: 1, a1: 0.4, cone: 110, aim: -90, spread0: 4, spread1: 14 * k, rise: 30 * k, sway: 3, stagger: 0.4, shape: 'plus', colors: [s.col, s.acc], core: s.core, seed: sd() });
      f.add('Sparkles', 'sparkles', { t0: at(0.1), t1: D, y: -20, n: N(5 * z.n), s0: 2.8, s1: 1.6, a0: 1, a1: 0.2, spread0: 4, spread1: 18 * k, rise: 22 * k, color: '#fff2c0', core: '#ffffff', seed: sd() });
      if (size === 'big') {
        f.add('Light', 'beam', { t0: 0, t1: at(0.8), y: 0, r0: -90, s0: 10, s1: 66, a0: 0.75, a1: 0.75, thick: 7, wave: 0.12, color: s.col, core: s.core });
        f.add('Petals', 'petals', { t0: at(0.1), t1: D, y: -44, n: 7, s0: 3.2, s1: 2.8, a0: 1, a1: 0.8, spread0: 4, spread1: 24, rise: 4, fall: 34, sway: 6, spin: 1.5, color: '#ffc8d8', core: '#ffeef4', seed: sd() });
        f.add('Flash', 'flash', { t0: 0, t1: at(0.2), s0: 1, s1: 1, a0: 0.1, a1: 0, color: '#f4fff4' });
      }
      return f.done();
    },
  },
  {
    id: 'regen',
    name: 'Regen',
    group: 'status',
    cat: 'heal',
    opts: {},
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const s = STATUS.regen;
      const f = fxDraft('Regen', r.pick([2, 2.2]), meta('regen', seed, o, { group: 'status', cat: 'heal', loop: true, tags: ['status', 'heal', 'regen', 'loop'] }));
      f.loop('Glow', 'halo', { a: 0.6, y: -20, squash: 1.3, s0: 20, s1: 20, rim: 'soft', pulse: 0.1, cycles: 2, color: s.col, core: s.core });
      f.loop('Feet ring', 'halo', { a: 0.75, y: 0, squash: 0.3, s0: 20, s1: 20, rim: true, pulse: 0.06, cycles: 2, color: s.col, core: s.core });
      f.loop('Pluses', 'emit', { y: -12, n: 4, w: 28, h: 26, s0: 2.4, s1: 3, rise: 24, sway: 3, cycles: 2, shape: 'plus', colors: [s.col, '#ffc0d8'], core: s.core, seed: r.int(1, 99) });
      f.loop('Leaves', 'emit', { y: -10, n: 3, w: 30, h: 24, s0: 2.8, s1: 2.6, rise: 18, sway: 5, spin: 0.4, cycles: 2, shape: 'leaf', colors: ['#9edc84', '#b8ec9c'], core: '#f4ffe8', seed: r.int(1, 99) });
      f.loop('Sparkles', 'emit', { y: -14, n: 3, w: 30, h: 30, s0: 2.4, s1: 1.4, rise: 18, cycles: 2, shape: 'sparkle', color: s.acc, core: '#ffffff', seed: r.int(1, 99) });
      return f.done();
    },
  },
  {
    id: 'group_heal',
    name: 'Group heal',
    group: 'status',
    cat: 'heal',
    opts: {},
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const s = STATUS.heal;
      const f = fxDraft('Group heal', r.range(1.2, 1.35), meta('group_heal', seed, o, { group: 'status', cat: 'heal', size: 'big', tags: ['status', 'heal', 'group'] }));
      const { at, D } = f;
      f.add('Floor glow', 'halo', { t0: 0, t1: D, y: 0, squash: 0.3, s0: 20, s1: 70, a0: 0.6, a1: 0, color: s.col, core: s.core, add: true });
      f.add('Circle', 'rune', { t0: 0, t1: D, y: 0, squash: 0.3, s0: 12, s1: 52, a0: 0.85, a1: 0.85, fadeOut: 0.3, ease: 'pop', spin: 0.15, spin2: 0.1, figure: 'flower', n: 16, slots: 6, shape: 'plus', colors: [s.col, s.acc], color: s.col, core: s.core });
      f.add('Ring', 'ring', { t0: 0, t1: at(0.7), y: 0, squash: 0.3, s0: 10, s1: 76, a0: 0.9, a1: 0, thick: 6, color: s.col, core: s.core });
      f.add('Pluses', 'icons', { t0: at(0.1), t1: D, y: -4, n: 12, s0: 3.4, s1: 2.8, a0: 1, a1: 0.4, spread0: 20, spread1: 64, squash: 0.3, rise: 40, sway: 3, stagger: 0.5, shape: 'plus', colors: [s.col, s.acc], core: s.core, seed: r.int(1, 99) });
      f.add('Petals', 'petals', { t0: at(0.2), t1: D, y: -60, n: 9, s0: 3.2, s1: 2.8, a0: 1, a1: 0.8, spread0: 10, spread1: 60, rise: 0, fall: 40, sway: 6, spin: 1.5, color: '#ffc8d8', core: '#ffeef4', seed: r.int(1, 99) });
      f.add('Sparkles', 'sparkles', { t0: at(0.15), t1: D, y: -20, n: 9, s0: 3, s1: 1.6, a0: 1, a1: 0.2, spread0: 20, spread1: 60, squash: 0.5, rise: 26, color: '#fff2c0', core: '#ffffff', seed: r.int(1, 99) });
      return f.done();
    },
  },
  {
    id: 'shield',
    name: 'Shield',
    group: 'status',
    cat: 'shield',
    opts: { mode: ['on', 'loop', 'break'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const mode = choose(r, o.mode, ['on', 'loop', 'break']);
      const s = STATUS.shield;
      const loop = mode === 'loop';
      const f = fxDraft({ on: 'Shield, put on', loop: 'Shield', break: 'Shield breaks' }[mode], loop ? 2 : r.range(0.8, 0.95), meta('shield', seed, o, { group: 'status', cat: 'shield', loop, tags: ['status', 'shield', mode] }));
      const { at, D } = f;
      const c = { color: s.col, core: s.core };
      const sd = () => r.int(1, 99);
      if (mode === 'on') {
        f.add('Bubble', 'dome', { t0: 0, t1: D, y: -20, s0: 4, s1: 24, a0: 0.95, a1: 0.95, fadeOut: 0.3, squash: 1.15, ease: 'pop', ...c });
        f.add('Ring', 'ring', { t0: at(0.1), t1: at(0.6), y: -20, s0: 10, s1: 34, a0: 0.9, a1: 0, thick: 4, ...c });
        pop(f, 'Sign', 'shield', { t0: at(0.05), t1: D, y: HEAD - 6, s0: 2, s1: 7, ...c, alt: '#ffd0e0' });
        f.add('Sparkles', 'sparkles', { t0: at(0.15), t1: D, y: -20, n: 7, s0: 2.8, s1: 1.6, a0: 1, a1: 0.2, spread0: 18, spread1: 30, color: s.acc, core: s.core, seed: sd() });
      } else if (loop) {
        f.loop('Bubble', 'dome', { a: 0.9, y: -20, s0: 24, s1: 24, squash: 1.15, wobble: 0.03, wobK: 2, ...c });
        f.loop('Feet ring', 'halo', { a: 0.75, y: 0, squash: 0.3, s0: 22, s1: 22, rim: true, pulse: 0.05, cycles: 2, ...c });
        f.loop('Glints', 'orbit', { y: -20, n: 3, s0: 2.4, s1: 2.4, spread1: 22, squash: 0.35, spin: 1, shape: 'twinkle', color: s.acc, core: s.core });
      } else {
        f.add('Bubble', 'dome', { t0: 0, t1: at(0.45), y: -20, s0: 24, s1: 30, a0: 0.9, a1: 0, squash: 1.15, ...c });
        f.add('Shards', 'shards', { t0: 0, t1: at(0.6), y: -20, n: 11, s0: 14, s1: 38, a0: 1, a1: 0, thick: 4, color: s.col, seed: sd() });
        f.add('Pieces', 'icons', { t0: 0, t1: D, y: -20, n: 7, s0: 3.4, s1: 3, a0: 1, a1: 0.5, spread0: 16, spread1: 36, fall: 24, aimed: 90, spin: 0.5, shape: 'crystal', colors: [s.col, '#d4f2ff'], core: s.core, seed: sd() });
        f.add('Star', 'star', { t0: 0, t1: at(0.3), y: -20, n: 6, s0: 6, s1: 22, a0: 1, a1: 0, color: '#ffffff', core: s.core });
      }
      return f.done();
    },
  },
  {
    id: 'buff',
    name: 'Buff',
    group: 'status',
    cat: 'buff',
    opts: { kind: BUFFS, mode: ['on', 'loop'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      return statusDraft(choose(r, o.kind, BUFFS), seed, o);
    },
  },
  {
    id: 'debuff',
    name: 'Debuff',
    group: 'status',
    cat: 'debuff',
    opts: { kind: DEBUFFS, mode: ['on', 'loop'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      return statusDraft(choose(r, o.kind, DEBUFFS), seed, o);
    },
  },
  {
    id: 'cleanse',
    name: 'Cleanse',
    group: 'status',
    cat: 'heal',
    opts: { size: ['hit', 'big'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const size = choose(r, o.size, ['hit', 'big']);
      const s = STATUS.cleanse;
      const b = size === 'big';
      const f = fxDraft(`Cleanse${b ? ' (big)' : ''}`, (b ? 1.2 : 0.8) * r.range(0.96, 1.06), meta('cleanse', seed, o, { group: 'status', cat: 'heal', size, tags: ['status', 'cleanse', size] }));
      const { at, D } = f;
      const c = { color: s.col, core: s.core };
      const sd = () => r.int(1, 99);
      f.add('Wash', 'glow', { t0: 0, t1: at(0.5), y: -20, s0: 8, s1: b ? 34 : 24, a0: 0.6, a1: 0, color: s.col, core: s.col });
      f.add('Ring', 'ring', { t0: 0, t1: at(0.6), y: -20, s0: 6, s1: b ? 40 : 28, a0: 0.9, a1: 0, thick: 4, ...c });
      f.add('Bubbles', 'icons', { t0: at(0.05), t1: D, y: -20, n: b ? 8 : 5, s0: 2.6, s1: 3.6, a0: 1, a1: 0.5, spread0: 6, spread1: b ? 28 : 20, rise: 22, sway: 3, shape: 'bubble', colors: [s.col, '#d8f4ff'], core: s.core, seed: sd() });
      pop(f, 'Glint', 'twinkle', { t0: at(0.05), t1: at(0.7), y: -24, s0: 3, s1: b ? 12 : 9, r1: 45, color: s.acc, core: s.core });
      f.add('Sparkles', 'sparkles', { t0: at(0.1), t1: D, y: -20, n: b ? 9 : 6, s0: 3, s1: 1.6, a0: 1, a1: 0.2, spread0: 6, spread1: b ? 30 : 22, rise: 16, color: s.acc, core: s.core, seed: sd() });
      if (b) {
        f.add('Light', 'beam', { t0: 0, t1: at(0.8), y: 0, r0: -90, s0: 10, s1: 70, a0: 0.75, a1: 0.75, thick: 7, ...c });
        f.add('Feet ring', 'ring', { t0: 0, t1: at(0.7), y: 0, squash: 0.3, s0: 6, s1: 34, a0: 0.9, a1: 0, thick: 4, ...c });
        f.add('Petals', 'petals', { t0: at(0.15), t1: D, y: -48, n: 7, s0: 3, s1: 2.6, a0: 1, a1: 0.8, spread0: 4, spread1: 26, fall: 34, sway: 6, spin: 1.5, color: '#fff6f8', core: '#ffe4ec', seed: sd() });
      }
      return f.done();
    },
  },
];

// =====================================================================================================================
// Feedback and pickups
// =====================================================================================================================
const CONFETTI = ['#ffb8d0', '#ffe08a', '#a8e8f0', '#c8b8ff', '#b8ecb0'];
const confetti = (f, name, o) => f.add(name, 'icons', { shape: 'confetti', colors: CONFETTI, core: '#ffffff', a0: 1, a1: 0.7, flip: 3, sway: 4, ...o });
const sparkles = (f, name, o) => f.add(name, 'sparkles', { a0: 1, a1: 0.2, color: '#fff2c0', core: '#ffffff', ...o });

const FEEDBACK = [
  {
    id: 'coins',
    name: 'Coins',
    group: 'feedback',
    cat: 'pickup',
    opts: { style: ['single', 'few', 'shower'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['single', 'few', 'shower']);
      const f = fxDraft({ single: 'A coin', few: 'A few coins', shower: 'A shower of coins' }[style], { single: 0.75, few: 0.9, shower: 1.25 }[style] * r.range(0.96, 1.05), meta('coins', seed, o, { group: 'feedback', cat: 'pickup', tags: ['feedback', 'pickup', 'coins', style] }));
      const { at, D } = f;
      const c = { color: GOLD.col, core: GOLD.core };
      const sd = () => r.int(1, 99);
      if (style === 'single') {
        f.add('Coin', 'glyph', { t0: 0, t1: D, y: -12, lob: 26, tease: 'linear', s0: 4.6, s1: 4.6, a0: 1, a1: 1, fadeOut: 0.2, shape: 'coin', flip: 3, ...c });
        sparkles(f, 'Sparkle', { t0: at(0.35), t1: at(0.8), y: -38, n: 3, s0: 2.6, s1: 1.6, spread0: 2, spread1: 10 });
        f.add('Ring', 'ring', { t0: at(0.85), t1: D, y: -10, s0: 2, s1: 10, a0: 0.8, a1: 0, thick: 2, squash: 0.5, ...c });
      } else {
        const sh = style === 'shower';
        if (sh) f.add('Glow', 'glow', { t0: 0, t1: at(0.5), y: -16, s0: 6, s1: 30, a0: 0.7, a1: 0, ...c, add: true });
        f.add('Coins', 'icons', { t0: 0, t1: D, y: -10, n: sh ? 12 : 5, s0: 4, s1: 4, a0: 1, a1: 0.9, cone: sh ? 120 : 80, aim: -90, spread0: 3, spread1: sh ? 26 : 16, rise: sh ? 52 : 40, fall: sh ? 64 : 52, flip: 3, stagger: sh ? 0.4 : 0.25, shape: 'coin', ...c, seed: sd() });
        if (sh) f.add('More coins', 'icons', { t0: at(0.15), t1: D, y: -10, n: 7, s0: 3.4, s1: 3.4, a0: 1, a1: 0.9, cone: 150, aim: -90, spread0: 3, spread1: 34, rise: 40, fall: 60, flip: 2, stagger: 0.4, shape: 'coin', ...c, seed: sd() });
        sparkles(f, 'Sparkles', { t0: at(0.1), t1: D, y: -24, n: sh ? 8 : 4, s0: 2.8, s1: 1.6, spread0: 4, spread1: sh ? 30 : 18, rise: 10, seed: sd() });
      }
      return f.done();
    },
  },
  {
    id: 'item',
    name: 'Item',
    group: 'feedback',
    cat: 'pickup',
    opts: { style: ['pickup', 'drop'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['pickup', 'drop']);
      const f = fxDraft(style === 'pickup' ? 'Item picked up' : 'Item dropped', r.range(0.8, 0.9), meta('item', seed, o, { group: 'feedback', cat: 'pickup', tags: ['feedback', 'pickup', 'item', style] }));
      const { at, D } = f;
      const bag = { color: '#e8c8a0', core: '#fff6e8', alt: '#ff9eb8' };
      const sd = () => r.int(1, 99);
      if (style === 'pickup') {
        f.add('Glow', 'glow', { t0: 0, t1: at(0.6), y: -30, s0: 4, s1: 18, a0: 0.8, a1: 0, color: '#fff2c0', core: '#ffffff', add: true });
        f.add('Bag', 'glyph', { t0: 0, t1: D, y: -30, dy: -10, s0: 2, s1: 7, a0: 1, a1: 1, fadeOut: 0.3, ease: 'pop', shape: 'bag', ...bag });
        f.add('Ring', 'ring', { t0: at(0.05), t1: at(0.6), y: -30, s0: 3, s1: 18, a0: 0.9, a1: 0, thick: 3, color: '#ffe9a8', core: '#ffffff' });
        sparkles(f, 'Sparkles', { t0: at(0.1), t1: D, y: -30, n: 6, s0: 2.8, s1: 1.6, spread0: 4, spread1: 18, rise: 6, seed: sd() });
      } else {
        f.add('Glints', 'trail', { t0: 0, t1: D, x: 0, y: -20, dx: 22, dy: 18, lob: 20, go: 0.7, n: 5, life: 0.3, s0: 2.2, s1: 2.2, a0: 1, a1: 1, spread1: 5, shape: 'sparkle', color: '#fff2c0', core: '#ffffff', seed: sd() });
        f.add('Bag', 'glyph', { t0: 0, t1: D, x: 0, y: -20, dx: 22, dy: 18, lob: 20, go: 0.7, s0: 6, s1: 6, a0: 1, a1: 1, fadeOut: 0.15, wobble: 15, wobK: 2, ease: 'linear', shape: 'bag', ...bag });
        dust(f, 'Landing puff', { t0: at(0.68), t1: D, x: 22, y: -1, n: 3, s0: 2.4, s1: 3.6, cone: 120, aim: -90, spread0: 2, spread1: 10, rise: 3, seed: sd() });
        f.add('Ring', 'ring', { t0: at(0.68), t1: D, x: 22, y: 0, squash: 0.3, s0: 2, s1: 14, a0: 0.8, a1: 0, thick: 2.4, color: '#ffe9a8', core: '#ffffff' });
      }
      return f.done();
    },
  },
  {
    id: 'rare_item',
    name: 'Rare item',
    group: 'feedback',
    cat: 'pickup',
    opts: { style: ['rare', 'legendary'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['rare', 'legendary']);
      const lg = style === 'legendary';
      const f = fxDraft(lg ? 'Legendary item' : 'Rare item', (lg ? 1.6 : 1.1) * r.range(0.96, 1.05), meta('rare_item', seed, o, { group: 'feedback', cat: 'pickup', size: lg ? 'big' : 'hit', tags: ['feedback', 'pickup', 'rare', style] }));
      const { at, D } = f;
      const gem = lg ? { color: '#ffb8e0', core: '#ffffff' } : { color: '#a8d8ff', core: '#ffffff' };
      const sd = () => r.int(1, 99);
      const y = -32;
      if (lg) f.add('Flash', 'flash', { t0: 0, t1: at(0.12), s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#fffbe8' });
      f.add('Sunburst', 'star', { t0: 0, t1: D, y, n: lg ? 12 : 8, s0: 10, s1: lg ? 40 : 28, a0: 0.55, a1: 0, r0: 0, r1: lg ? 60 : 40, ease: 'smooth', color: '#fff2c0', core: '#ffffff' });
      f.add('Glow', 'halo', { t0: 0, t1: D, y, s0: 10, s1: lg ? 26 : 18, a0: 0.8, a1: 0, fadeIn: 0.1, color: gem.color, core: gem.core, add: true });
      f.add('Gem', 'glyph', { t0: 0, t1: D, y, s0: 2, s1: lg ? 10 : 8, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', shape: 'gem', bob: 1.5, bobK: 2, ...gem });
      f.add('Glints', 'orbit', { t0: at(0.1), t1: D, y, n: lg ? 4 : 3, s0: 2.6, s1: 2.6, a0: 1, a1: 1, fadeIn: 0.15, fadeOut: 0.3, spread1: lg ? 20 : 15, squash: 0.4, spin: 1, ease: 'linear', shape: 'twinkle', color: '#fff2c0', core: '#ffffff' });
      sparkles(f, 'Sparkles', { t0: at(0.08), t1: D, y, n: lg ? 10 : 6, s0: 3, s1: 1.6, spread0: 6, spread1: lg ? 34 : 24, rise: 8, seed: sd() });
      if (lg) {
        f.add('Circle', 'rune', { t0: at(0.05), t1: D, y, s0: 6, s1: 30, a0: 0.75, a1: 0.75, fadeOut: 0.3, ease: 'pop', spin: 0.2, spin2: 0.15, figure: 'star', n: 16, slots: 6, shape: 'twinkle', color: '#ffe08a', core: '#fffbe8' });
        f.add('Ring', 'ring', { t0: at(0.05), t1: at(0.6), y, s0: 6, s1: 44, a0: 0.9, a1: 0, thick: 5, color: '#ffd66b', core: '#fffbe8' });
        confetti(f, 'Confetti', { t0: at(0.1), t1: D, y, n: 10, s0: 2.6, s1: 2.4, spread0: 6, spread1: 44, fall: 36, seed: sd() });
      }
      return f.done();
    },
  },
  {
    id: 'level_up',
    name: 'Level up',
    group: 'feedback',
    cat: 'feedback',
    opts: { style: ['big', 'small'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['big', 'small']);
      const b = style === 'big';
      const f = fxDraft(b ? 'Level up' : 'Level up (small)', (b ? 1.9 : 1.1) * r.range(0.97, 1.04), meta('level_up', seed, o, { group: 'feedback', cat: 'feedback', size: b ? 'big' : 'hit', tags: ['feedback', 'level up', style] }));
      const { at, D } = f;
      const c = { color: GOLD.col, core: GOLD.core };
      const sd = () => r.int(1, 99);
      f.add('Feet ring', 'ring', { t0: 0, t1: at(0.55), y: 0, squash: 0.3, s0: 6, s1: b ? 44 : 30, a0: 0.95, a1: 0, thick: 5, ...c });
      f.add('Arrows', 'icons', { t0: at(0.05), t1: D, y: -8, n: b ? 6 : 4, s0: 3.4, s1: 3, a0: 1, a1: 0.4, cone: 90, aim: -90, spread0: 4, spread1: 18, rise: b ? 50 : 36, stagger: 0.4, shape: 'up', colors: [GOLD.col, '#ffb8d0', '#a8e8f0'], core: '#ffffff', seed: sd() });
      sparkles(f, 'Sparkles', { t0: at(0.1), t1: D, y: -20, n: b ? 10 : 6, s0: 3, s1: 1.6, spread0: 6, spread1: b ? 30 : 20, rise: b ? 40 : 26, seed: sd() });
      f.add('Word', 'text', { t0: at(0.12), t1: D, y: b ? -66 : -52, dy: -6, s0: 6, s1: b ? 12 : 8, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', text: b ? 'LEVEL UP!' : 'Level up', wave: b ? 2.5 : 1.5, waveK: 2, color: '#ffc04a', core: '#fffbe8' });
      if (b) {
        f.add('Flash', 'flash', { t0: 0, t1: at(0.12), s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#fffbe8' });
        f.add('Pillar', 'beam', { t0: 0, t1: at(0.75), y: 0, r0: -90, s0: 10, s1: 96, a0: 0.85, a1: 0.85, thick: 9, wave: 0.14, speed: 4, pulse: 6, ...c });
        f.add('Floor glow', 'halo', { t0: 0, t1: D, y: 0, squash: 0.3, s0: 14, s1: 40, a0: 0.7, a1: 0, fadeIn: 0.05, ...c, add: true });
        f.add('Circle', 'rune', { t0: 0, t1: at(0.85), y: 0, squash: 0.3, s0: 8, s1: 34, a0: 0.85, a1: 0.85, fadeOut: 0.3, ease: 'pop', spin: 0.25, spin2: 0.15, figure: 'star', n: 16, slots: 6, shape: 'star', ...c });
        f.add('Second ring', 'ring', { t0: at(0.12), t1: at(0.7), y: 0, squash: 0.3, s0: 6, s1: 56, a0: 0.75, a1: 0, thick: 4, color: '#ffb8d0', core: '#ffffff' });
        f.add('Stars', 'icons', { t0: at(0.1), t1: D, y: -30, n: 7, s0: 3.6, s1: 3, a0: 1, a1: 0.5, spread0: 6, spread1: 40, rise: 10, fall: 20, spin: 1, shape: 'star', colors: [GOLD.col, '#ffc8e0', '#c8e0ff'], core: '#ffffff', seed: sd() });
        confetti(f, 'Confetti', { t0: at(0.15), t1: D, y: -50, n: 12, s0: 2.6, s1: 2.4, spread0: 8, spread1: 50, fall: 44, seed: sd() });
      }
      return f.done();
    },
  },
  {
    id: 'skill_learned',
    name: 'Skill learned',
    group: 'feedback',
    cat: 'feedback',
    opts: {},
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const f = fxDraft('Skill learned', r.range(1.25, 1.4), meta('skill_learned', seed, o, { group: 'feedback', cat: 'feedback', tags: ['feedback', 'skill'] }));
      const { at, D } = f;
      const y = -34;
      f.add('Circle', 'rune', { t0: 0, t1: D, y, s0: 4, s1: 18, a0: 0.85, a1: 0.85, fadeOut: 0.3, ease: 'pop', spin: 0.3, spin2: 0.2, figure: 'flower', n: 12, slots: 4, shape: 'sparkle', color: '#c8b8ff', core: '#ffffff' });
      f.add('Glow', 'halo', { t0: 0, t1: D, y, s0: 6, s1: 16, a0: 0.8, a1: 0, fadeIn: 0.1, color: '#e0d4ff', core: '#ffffff', add: true });
      f.add('Scroll', 'glyph', { t0: at(0.05), t1: D, y, s0: 2, s1: 8, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', shape: 'scroll', bob: 1.2, bobK: 2, color: '#c8a8f0', core: '#fffaf0' });
      f.add('Ring', 'ring', { t0: at(0.08), t1: at(0.6), y, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 3.5, color: '#c8b8ff', core: '#ffffff' });
      sparkles(f, 'Sparkles', { t0: at(0.1), t1: D, y, n: 8, s0: 2.8, s1: 1.6, spread0: 6, spread1: 26, rise: 10, color: '#e0d4ff', seed: r.int(1, 99) });
      f.add('Word', 'text', { t0: at(0.2), t1: D, y: y - 22, dy: -5, s0: 5, s1: 8, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', text: 'New skill!', wave: 1.5, waveK: 2, color: '#b49ae8', core: '#ffffff' });
      return f.done();
    },
  },
  {
    id: 'quest',
    name: 'Quest',
    group: 'feedback',
    cat: 'feedback',
    opts: { style: ['accepted', 'complete'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['accepted', 'complete']);
      const done = style === 'complete';
      const f = fxDraft(done ? 'Quest complete' : 'Quest accepted', (done ? 1.45 : 1.05) * r.range(0.97, 1.04), meta('quest', seed, o, { group: 'feedback', cat: 'feedback', size: done ? 'big' : 'hit', tags: ['feedback', 'quest', style] }));
      const { at, D } = f;
      const y = HEAD - 8;
      const sd = () => r.int(1, 99);
      f.add('Glow', 'halo', { t0: 0, t1: D, y, s0: 4, s1: 14, a0: 0.8, a1: 0, fadeIn: 0.1, color: '#ffe9a8', core: '#ffffff', add: true });
      f.add('Sign', 'glyph', { t0: 0, t1: D, y, s0: 2, s1: done ? 8 : 7, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', shape: done ? 'check' : 'exclaim', bob: done ? 0 : 1.5, bobK: 3, color: done ? '#8ee0a0' : GOLD.col, core: '#ffffff' });
      f.add('Ring', 'ring', { t0: at(0.05), t1: at(0.55), y, s0: 3, s1: 20, a0: 0.9, a1: 0, thick: 3, color: '#ffe9a8', core: '#ffffff' });
      sparkles(f, 'Sparkles', { t0: at(0.08), t1: D, y, n: done ? 8 : 5, s0: 2.8, s1: 1.6, spread0: 4, spread1: done ? 26 : 18, rise: 6, seed: sd() });
      if (done) {
        f.add('Star', 'star', { t0: 0, t1: at(0.3), y, n: 8, s0: 4, s1: 22, a0: 1, a1: 0, color: '#ffe9a8', core: '#ffffff' });
        confetti(f, 'Confetti', { t0: at(0.08), t1: D, y, n: 12, s0: 2.6, s1: 2.4, spread0: 6, spread1: 40, fall: 40, seed: sd() });
        f.add('Word', 'text', { t0: at(0.15), t1: D, y: y - 18, dy: -5, s0: 5, s1: 9, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', text: 'Complete!', wave: 2, waveK: 2, color: '#6ccf8a', core: '#f4fff4' });
      }
      return f.done();
    },
  },
  {
    id: 'achievement',
    name: 'Achievement',
    group: 'feedback',
    cat: 'feedback',
    opts: { style: ['big', 'small'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['big', 'small']);
      const b = style === 'big';
      const f = fxDraft(b ? 'Achievement' : 'Achievement (small)', (b ? 1.6 : 1) * r.range(0.97, 1.04), meta('achievement', seed, o, { group: 'feedback', cat: 'feedback', size: b ? 'big' : 'hit', tags: ['feedback', 'achievement', style] }));
      const { at, D } = f;
      const y = -36;
      const sd = () => r.int(1, 99);
      f.add('Sunburst', 'star', { t0: 0, t1: D, y, n: 10, s0: 8, s1: b ? 34 : 22, a0: 0.5, a1: 0, r0: 0, r1: 45, ease: 'smooth', color: '#fff2c0', core: '#ffffff' });
      f.add('Medal', 'glyph', { t0: 0, t1: D, y, s0: 2, s1: b ? 10 : 8, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', shape: 'medal', wobble: 8, wobK: 2, color: GOLD.col, core: '#ffffff', alt: '#ff9ec0' });
      sparkles(f, 'Sparkles', { t0: at(0.08), t1: D, y, n: b ? 9 : 5, s0: 2.8, s1: 1.6, spread0: 6, spread1: b ? 30 : 20, rise: 6, seed: sd() });
      if (b) {
        f.add('Ring', 'ring', { t0: at(0.04), t1: at(0.55), y, s0: 4, s1: 34, a0: 0.9, a1: 0, thick: 4, color: GOLD.col, core: '#ffffff' });
        confetti(f, 'Confetti', { t0: at(0.08), t1: D, y, n: 14, s0: 2.6, s1: 2.4, spread0: 6, spread1: 46, fall: 44, seed: sd() });
        f.add('Word', 'text', { t0: at(0.18), t1: D, y: y - 24, dy: -5, s0: 5, s1: 9, a0: 1, a1: 1, fadeOut: 0.25, ease: 'pop', text: 'Achievement!', wave: 2, waveK: 2, color: '#ffc04a', core: '#fffbe8' });
      }
      return f.done();
    },
  },
  {
    id: 'teleport',
    name: 'Teleport',
    group: 'feedback',
    cat: 'portal',
    opts: { style: ['out', 'in'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['out', 'in']);
      const out = style === 'out';
      const f = fxDraft(out ? 'Teleport away' : 'Teleport in', r.range(0.95, 1.05), meta('teleport', seed, o, { group: 'feedback', cat: 'portal', tags: ['feedback', 'teleport', style] }));
      const { at, D } = f;
      const c = { color: '#a8d8ff', core: '#ffffff' };
      const sd = () => r.int(1, 99);
      f.add('Floor', 'halo', { t0: 0, t1: D, y: 0, squash: 0.3, s0: out ? 12 : 26, s1: out ? 26 : 12, a0: 0.8, a1: 0, ...c, add: true });
      f.add('Swirl', 'swirl', { t0: 0, t1: D, y: 0, squash: 0.3, n: 3, s0: out ? 10 : 26, s1: out ? 26 : 8, a0: 0.8, a1: 0, turns: 0.8, thick: 4, spin: out ? 1.5 : -1.5, ...c });
      f.add('Column', 'beam', { t0: out ? at(0.1) : 0, t1: out ? D : at(0.85), y: out ? 0 : -90, r0: out ? -90 : 90, s0: 10, s1: 90, a0: 0.8, a1: 0.8, thick: 8, wave: 0.15, speed: 5, ...c });
      if (out) sparkles(f, 'Rising', { t0: at(0.1), t1: D, y: -10, n: 9, s0: 3, s1: 1.8, spread0: 4, spread1: 14, rise: 70, color: '#c8e8ff', seed: sd() });
      else f.add('Gathering', 'icons', { t0: 0, t1: at(0.8), y: -24, n: 8, s0: 3, s1: 2, a0: 0.9, a1: 0.9, spread0: 34, spread1: 2, glide: 'in', stagger: 0.4, shape: 'twinkle', colors: ['#c8e8ff', '#e0d4ff'], core: '#ffffff', seed: sd() });
      f.add('Ring', 'ring', { t0: out ? 0 : at(0.6), t1: out ? at(0.5) : D, y: 0, squash: 0.3, s0: 6, s1: 34, a0: 0.9, a1: 0, thick: 4, ...c });
      if (!out) f.add('Arrival', 'star', { t0: at(0.62), t1: D, y: -24, n: 6, s0: 4, s1: 22, a0: 1, a1: 0, color: '#e0d4ff', core: '#ffffff' });
      return f.done();
    },
  },
  {
    id: 'portal',
    name: 'Portal',
    group: 'feedback',
    cat: 'portal',
    opts: { style: ['open', 'idle', 'close'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['open', 'idle', 'close']);
      const loop = style === 'idle';
      const f = fxDraft({ open: 'Portal opens', idle: 'Portal', close: 'Portal closes' }[style], loop ? 2 : r.range(0.9, 1.05), meta('portal', seed, o, { group: 'feedback', cat: 'portal', loop, tags: ['feedback', 'portal', style] }));
      const { at, D } = f;
      const c = { color: '#c8a8ff', core: '#ffffff' };
      const sd = () => r.int(1, 99);
      const y = -26;
      const sq = 1.35;
      if (loop) {
        f.loop('Glow', 'halo', { a: 0.7, y, squash: sq, s0: 24, s1: 24, pulse: 0.06, cycles: 2, ...c, add: true });
        f.loop('Swirl', 'swirl', { a: 0.95, y, squash: sq, n: 3, s0: 20, s1: 20, turns: 0.9, thick: 5, spin: 1, ...c });
        f.loop('Rim', 'halo', { a: 0.9, y, squash: sq, s0: 22, s1: 22, rim: true, pulse: 0.04, cycles: 2, color: '#a8d8ff', core: '#ffffff' });
        f.loop('Glints', 'orbit', { y, n: 6, s0: 2.2, s1: 2.2, spread1: 24, squash: sq, spin: 1, shape: 'sparkle', color: '#e8d8ff', core: '#ffffff' });
        f.loop('Motes', 'emit', { y, n: 5, w: 30, h: 40, s0: 2.6, s1: 1.8, rise: 10, sway: 4, cycles: 2, shape: 'mote', color: '#e0d0ff', core: '#ffffff', seed: sd() });
      } else {
        const op = style === 'open';
        f.add('Glow', 'halo', { t0: 0, t1: D, y, squash: sq, s0: op ? 4 : 24, s1: op ? 24 : 2, a0: 0.8, a1: op ? 0.8 : 0, ease: op ? 'pop' : 'in', ...c, add: true });
        f.add('Swirl', 'swirl', { t0: 0, t1: D, y, squash: sq, n: 3, s0: op ? 2 : 20, s1: op ? 20 : 1, a0: 0.95, a1: op ? 0.95 : 0.6, turns: 0.9, thick: 5, spin: 1.5, ease: op ? 'pop' : 'in', ...c });
        f.add('Ring', 'ring', { t0: op ? at(0.3) : at(0.7), t1: D, y, squash: sq, s0: op ? 10 : 4, s1: op ? 30 : 26, a0: 0.9, a1: 0, thick: 4, color: '#a8d8ff', core: '#ffffff' });
        if (op) f.add('Gathering', 'icons', { t0: 0, t1: at(0.7), y, n: 8, s0: 2.8, s1: 2, a0: 0.9, a1: 0.9, spread0: 40, spread1: 4, glide: 'in', stagger: 0.4, shape: 'sparkle', color: '#e8d8ff', core: '#ffffff', seed: sd() });
        else f.add('Pop', 'star', { t0: at(0.7), t1: D, y, n: 6, s0: 3, s1: 20, a0: 1, a1: 0, color: '#e8d8ff', core: '#ffffff' });
        sparkles(f, 'Sparkles', { t0: op ? at(0.4) : at(0.72), t1: D, y, n: 7, s0: 2.8, s1: 1.6, spread0: 8, spread1: 30, color: '#e8d8ff', seed: sd() });
      }
      return f.done();
    },
  },
  {
    id: 'summon',
    name: 'Summon',
    group: 'feedback',
    cat: 'summon',
    opts: { style: ['circle', 'pop'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['circle', 'pop']);
      const f = fxDraft(style === 'circle' ? 'Summoning circle' : 'Summon pop', (style === 'circle' ? 1.5 : 0.9) * r.range(0.96, 1.05), meta('summon', seed, o, { group: 'feedback', cat: 'summon', size: 'big', tags: ['feedback', 'summon', style] }));
      const { at, D } = f;
      const c = { color: '#ffc8e0', core: '#ffffff' };
      const sd = () => r.int(1, 99);
      if (style === 'circle') {
        f.add('Circle', 'rune', { t0: 0, t1: D, y: 0, squash: 0.3, s0: 8, s1: 40, a0: 0.9, a1: 0.9, fadeOut: 0.3, ease: 'pop', spin: 0.25, spin2: 0.2, figure: 'star', n: 16, slots: 6, shape: 'heart', colors: ['#ffc8e0', '#ffe08a'], ...c });
        f.add('Floor glow', 'halo', { t0: 0, t1: D, y: 0, squash: 0.3, s0: 14, s1: 44, a0: 0.7, a1: 0, fadeIn: 0.1, ...c, add: true });
        f.add('Light', 'beam', { t0: at(0.3), t1: D, y: 0, r0: -90, s0: 10, s1: 80, a0: 0.8, a1: 0.8, thick: 10, wave: 0.15, ...c });
        f.add('Flash', 'flash', { t0: at(0.55), t1: at(0.68), s0: 1, s1: 1, a0: 0.12, a1: 0, color: '#fff4fa' });
        dust(f, 'Puffs', { t0: at(0.55), t1: D, y: -6, n: 7, s0: 4, s1: 6.4, spread0: 6, spread1: 30, squash: 0.5, rise: 8, color: '#f8e4ee', seed: sd() });
        f.add('Star', 'star', { t0: at(0.56), t1: at(0.85), y: -24, n: 8, s0: 6, s1: 26, a0: 1, a1: 0, color: '#ffe9a8', core: '#ffffff' });
      } else {
        dust(f, 'Puffs', { t0: 0, t1: D, y: -16, n: 7, s0: 5, s1: 7.4, spread0: 4, spread1: 26, rise: 8, color: '#f8e4ee', seed: sd() });
        f.add('Star', 'star', { t0: 0, t1: at(0.35), y: -18, n: 6, s0: 5, s1: 22, a0: 1, a1: 0, ...c });
        confetti(f, 'Confetti', { t0: at(0.05), t1: D, y: -18, n: 9, s0: 2.6, s1: 2.4, spread0: 6, spread1: 34, fall: 30, seed: sd() });
      }
      sparkles(f, 'Sparkles', { t0: at(0.1), t1: D, y: -20, n: 8, s0: 2.8, s1: 1.6, spread0: 6, spread1: 30, rise: 10, color: '#ffe0f0', seed: sd() });
      return f.done();
    },
  },
  {
    id: 'respawn',
    name: 'Respawn',
    group: 'feedback',
    cat: 'feedback',
    opts: {},
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const f = fxDraft('Respawn', r.range(1.4, 1.55), meta('respawn', seed, o, { group: 'feedback', cat: 'feedback', size: 'big', tags: ['feedback', 'respawn'] }));
      const { at, D } = f;
      const c = { color: '#fff2c0', core: '#ffffff' };
      f.add('Light', 'beam', { t0: 0, t1: at(0.8), y: -100, r0: 90, s0: 20, s1: 100, a0: 0.85, a1: 0.85, thick: 10, wave: 0.1, ...c });
      f.add('Floor glow', 'halo', { t0: 0, t1: D, y: 0, squash: 0.3, s0: 10, s1: 34, a0: 0.75, a1: 0, fadeIn: 0.1, ...c, add: true });
      f.add('Feathers', 'feathers', { t0: at(0.1), t1: D, y: -60, n: 6, s0: 3.6, s1: 3.2, a0: 1, a1: 0.9, spread0: 4, spread1: 22, rise: 2, fall: 44, sway: 9, color: '#fffaf2', core: '#d8cfe6', seed: r.int(1, 99) });
      f.add('Ring', 'ring', { t0: at(0.5), t1: D, y: 0, squash: 0.3, s0: 6, s1: 34, a0: 0.9, a1: 0, thick: 4, ...c });
      f.add('Glow', 'halo', { t0: at(0.45), t1: D, y: -22, squash: 1.3, s0: 10, s1: 24, a0: 0.7, a1: 0, ...c, add: true });
      sparkles(f, 'Sparkles', { t0: at(0.45), t1: D, y: -22, n: 9, s0: 2.8, s1: 1.6, spread0: 6, spread1: 28, rise: 14, seed: r.int(1, 99) });
      return f.done();
    },
  },
  {
    id: 'save_point',
    name: 'Save point',
    group: 'feedback',
    cat: 'feedback',
    opts: { style: ['idle', 'activate'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['idle', 'activate']);
      const loop = style === 'idle';
      const f = fxDraft(loop ? 'Save point' : 'Saved', loop ? 2.4 : r.range(1.2, 1.35), meta('save_point', seed, o, { group: 'feedback', cat: 'feedback', loop, tags: ['feedback', 'save', style] }));
      const { at, D } = f;
      const c = { color: '#a8e0ff', core: '#ffffff' };
      const sd = () => r.int(1, 99);
      if (loop) {
        f.loop('Circle', 'rune', { a: 0.75, y: 0, squash: 0.3, s0: 22, s1: 22, steps: 1, steps2: -1, figure: 'flower', n: 12, slots: 6, shape: 'twinkle', ...c });
        f.loop('Floor glow', 'halo', { a: 0.7, y: 0, squash: 0.3, s0: 28, s1: 28, pulse: 0.06, cycles: 2, ...c, add: true });
        f.loop('Crystal', 'glyph', { y: -30, s0: 7, s1: 7, shape: 'crystal', bob: 2.5, bobK: 1, wobble: 4, wobK: 2, ...c });
        f.loop('Crystal glow', 'halo', { a: 0.6, y: -30, squash: 1.2, s0: 14, s1: 14, pulse: 0.1, cycles: 2, ...c, add: true });
        f.loop('Rising', 'emit', { y: -2, n: 6, w: 34, h: 6, s0: 2.6, s1: 1.8, rise: 40, sway: 3, cycles: 2, shape: 'sparkle', color: '#e0f4ff', core: '#ffffff', seed: sd() });
      } else {
        f.add('Ring', 'ring', { t0: 0, t1: at(0.55), y: -30, s0: 4, s1: 34, a0: 0.9, a1: 0, thick: 4, ...c });
        f.add('Star', 'star', { t0: 0, t1: at(0.35), y: -30, n: 8, s0: 4, s1: 22, a0: 1, a1: 0, color: '#e0f4ff', core: '#ffffff' });
        f.add('Crystal', 'glyph', { t0: 0, t1: D, y: -30, s0: 9, s1: 7, a0: 1, a1: 1, fadeOut: 0.3, ease: 'pop', shape: 'crystal', ...c });
        sparkles(f, 'Sparkles', { t0: at(0.05), t1: D, y: -30, n: 9, s0: 2.8, s1: 1.6, spread0: 6, spread1: 30, rise: 6, color: '#e0f4ff', seed: sd() });
        f.add('Word', 'text', { t0: at(0.15), t1: D, y: -54, dy: -5, s0: 5, s1: 8, a0: 1, a1: 1, fadeOut: 0.3, ease: 'pop', text: 'Saved', wave: 1.5, waveK: 2, color: '#7cc0ec', core: '#ffffff' });
      }
      return f.done();
    },
  },
  {
    id: 'gather',
    name: 'Gathering sparkles',
    group: 'feedback',
    cat: 'pickup',
    opts: { style: ['plant', 'ore', 'wood', 'spot'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['plant', 'ore', 'wood', 'spot']);
      const loop = style === 'spot';
      const f = fxDraft({ plant: 'Gathered a plant', ore: 'Gathered ore', wood: 'Gathered wood', spot: 'Gathering spot' }[style], loop ? 2 : r.range(0.75, 0.85), meta('gather', seed, o, { group: 'feedback', cat: 'pickup', loop, tags: ['feedback', 'gathering', style] }));
      const { at, D } = f;
      const sd = () => r.int(1, 99);
      if (loop) {
        f.loop('Glints', 'drift', { y: -12, n: 5, w: 34, h: 22, s0: 3, s1: 3, cycles: 0, twinkle: 1, twK: 2, shape: 'twinkle', colors: ['#fff2c0', '#ffffff'], core: '#ffffff', seed: sd() });
        f.loop('Rising', 'emit', { y: -4, n: 3, w: 26, h: 6, s0: 2.4, s1: 1.6, rise: 20, cycles: 2, shape: 'sparkle', color: '#fff2c0', core: '#ffffff', seed: sd() });
        f.loop('Glow', 'halo', { a: 0.35, y: -6, squash: 0.5, s0: 16, s1: 16, pulse: 0.1, cycles: 2, color: '#fff2c0', core: '#fff2c0' });
        return f.done();
      }
      const bits = { plant: { shape: ['leaf', 'flower', 'leaf'], colors: ['#9edc84', '#ffc0d8', '#b8ec9c'], alt: '#ffe08a' }, ore: { shape: ['gem', 'twinkle', 'rock'], colors: ['#a8d8ff', '#fff2c0', '#c8c8d8'] }, wood: { shape: ['leaf', 'rock', 'leaf'], colors: ['#9edc84', '#e8c8a0', '#c8e89a'] } }[style];
      f.add('Glint', 'star', { t0: 0, t1: at(0.35), y: -12, n: 4, s0: 3, s1: 14, a0: 1, a1: 0, r1: 45, color: '#fff2c0', core: '#ffffff' });
      f.add('Bits', 'icons', { t0: 0, t1: D, y: -10, n: 5, s0: 3.2, s1: 2.8, a0: 1, a1: 0.5, cone: 130, aim: -90, spread0: 3, spread1: 16, rise: 16, fall: 22, spin: 0.8, ...bits, core: '#ffffff', seed: sd() });
      if (style === 'ore') f.add('Sparks', 'needles', { t0: 0, t1: at(0.5), y: -10, n: 5, s0: 7, s1: 3, a0: 1, a1: 0, spread0: 3, spread1: 16, thick: 1.6, color: '#ffe9a8', core: '#ffffff', seed: sd() });
      sparkles(f, 'Sparkles', { t0: at(0.08), t1: D, y: -12, n: 6, s0: 2.8, s1: 1.6, spread0: 4, spread1: 18, rise: 14, seed: sd() });
      return f.done();
    },
  },
  {
    id: 'fishing',
    name: 'Fishing splash',
    group: 'feedback',
    cat: 'feedback',
    opts: { style: ['plop', 'bite', 'catch'] },
    draft(seed, o = {}) {
      const r = rngOf(seed);
      const style = choose(r, o.style, ['plop', 'bite', 'catch']);
      const f = fxDraft({ plop: 'Line plops in', bite: 'A bite!', catch: 'Caught one' }[style], { plop: 0.8, bite: 0.9, catch: 1.15 }[style] * r.range(0.96, 1.05), meta('fishing', seed, o, { group: 'feedback', cat: 'feedback', size: style === 'catch' ? 'big' : style === 'plop' ? 'tap' : 'hit', tags: ['feedback', 'fishing', style] }));
      const { at, D } = f;
      const c = { color: '#8ec8f0', core: '#ffffff' };
      const sd = () => r.int(1, 99);
      const k = { plop: 0.7, bite: 1, catch: 1.5 }[style];
      f.add('Ripples', 'ripples', { t0: 0, t1: D, y: 0, n: style === 'plop' ? 2 : 3, s0: 18 * k, s1: 18 * k, a0: 0.95, a1: 0.95, squash: 0.3, thick: 2, stagger: 0.22, ...c, seed: sd() });
      pop(f, 'Splash', 'splash', { t0: 0, t1: at(0.6), y: -3 * k, s0: 2, s1: 7 * k, ...c });
      f.add('Drops', 'icons', { t0: 0, t1: D, y: -4, n: N(5 * k), s0: 2.8, s1: 2.4, a0: 1, a1: 0.6, cone: 120, aim: -90, spread0: 2, spread1: 12 * k, rise: 16 * k, fall: 30 * k, aimed: -90, shape: 'drop', colors: [c.color, '#b8e6ff'], core: c.core, seed: sd() });
      if (style === 'bite') pop(f, 'Alert', 'exclaim', { t0: at(0.05), t1: D, y: -26, s0: 2, s1: 7, bob: 1, bobK: 3, color: '#ffd66b', core: '#ffffff' });
      if (style === 'catch') {
        f.add('Big splash', 'icons', { t0: 0, t1: D, y: -6, n: 6, s0: 3.4, s1: 3, a0: 1, a1: 0.6, cone: 70, aim: -90, spread0: 2, spread1: 10, rise: 34, fall: 46, aimed: -90, shape: 'drop', colors: ['#b8e6ff', c.color], core: c.core, seed: sd() });
        sparkles(f, 'Sparkles', { t0: at(0.1), t1: D, y: -20, n: 7, s0: 2.8, s1: 1.6, spread0: 4, spread1: 22, rise: 10, seed: sd() });
      }
      return f.done();
    },
  },
];

// =====================================================================================================================
// Ambient and weather (loops; areas the size of the game's view, 640 x 360, or a patch of it)
// =====================================================================================================================
const VIEW = { w: 700, h: 420 };
const amb = (id, name, styles, draftFn, cat = 'ambient') => ({
  id,
  name,
  group: 'ambient',
  cat,
  opts: styles ? { style: styles } : {},
  draft(seed, o = {}) {
    const r = rngOf(seed);
    const style = styles ? choose(r, o.style, styles) : undefined;
    return draftFn(r, style, (title, dur, tags, extra = {}) => fxDraft(title, dur, meta(id, seed, o, { group: 'ambient', cat, loop: true, tags: ['ambient', ...tags], ...extra })));
  },
});

const AMBIENT = [
  amb('rain', 'Rain', ['light', 'heavy', 'storm'], (r, style, mk) => {
    const heavy = style !== 'light';
    const f = mk({ light: 'Light rain', heavy: 'Heavy rain', storm: 'Storm' }[style], style === 'storm' ? 4 : 2, ['weather', 'rain', style]);
    const sd = () => r.int(1, 99);
    const c = { color: '#8fb4e8', core: '#eaf4ff' };
    f.loop('Far rain', 'streaks', { a: 0.6, n: heavy ? 80 : 34, w: VIEW.w, h: VIEW.h + 40, len: heavy ? 11 : 9, thick: 1.4, angle: 102, cycles: heavy ? 6 : 4, ...c, seed: sd() });
    f.loop('Rain', 'streaks', { a: 0.9, n: heavy ? 96 : 40, w: VIEW.w, h: VIEW.h + 40, len: heavy ? 18 : 13, thick: heavy ? 2.2 : 1.8, angle: 102, cycles: heavy ? 8 : 5, ...c, seed: sd() });
    f.loop('Splashes', 'emit', { y: VIEW.h / 2 - 20, n: heavy ? 16 : 8, w: VIEW.w - 40, h: 8, s0: 2.6, s1: 3.6, rise: 2, cycles: heavy ? 6 : 4, fin: 0.1, fout: 0.6, shape: 'splash', ...c, seed: sd() });
    f.loop('Puddle rings', 'ripples', { a: 0.8, y: VIEW.h / 2 - 16, n: heavy ? 8 : 5, s0: 10, s1: 10, w: VIEW.w - 60, squash: 0.25, thick: 1.4, cycles: 2, ...c, seed: sd() });
    if (heavy) f.loop('Haze', 'wisps', { a: 0.35, y: VIEW.h / 2 - 40, n: 5, w: VIEW.w, h: 40, s0: 40, s1: 40, stretch: 3, xcycles: 1, color: '#dce6f4', core: '#ffffff', seed: sd() });
    if (style === 'storm') {
      [[-120, 1.1], [170, 2.75]].forEach(([x, t], i) => {
        f.add(`Lightning ${i + 1}`, 'bolt', { t0: t, t1: t + 0.32, x, y: -VIEW.h / 2 + 10, r0: 90 + (i ? -6 : 8), s0: 230, s1: 240, a0: 1, a1: 0.6, w: 26, segs: 8, fork: 2, thick: 3.4, flick: 4, ease: 'linear', color: '#fff2a8', core: '#ffffff', seed: sd() });
        f.add(`Flash ${i + 1}`, 'flash', { t0: t, t1: t + 0.34, s0: 1, s1: 1, a0: 0.28, a1: 0, ease: 'out', color: '#f4f0ff' });
      });
    }
    return f.done();
  }, 'weather'),
  amb('snow', 'Snow', ['light', 'heavy'], (r, style, mk) => {
    const heavy = style === 'heavy';
    const f = mk(heavy ? 'Heavy snow' : 'Light snow', 4, ['weather', 'snow', style]);
    const sd = () => r.int(1, 99);
    f.loop('Far snow', 'drift', { a: 0.8, ...VIEW, n: heavy ? 30 : 18, s0: 2.8, s1: 2.8, cycles: 1, xcycles: 0, sway: 10, swayK: 2, shape: 'flake', color: '#f4f8ff', core: '#ffffff', seed: sd() });
    f.loop('Snow', 'drift', { ...VIEW, n: heavy ? 32 : 18, s0: 4.2, s1: 4.2, cycles: 2, xcycles: 0, sway: 16, swayK: 2, spin: 1, shape: 'flake', color: '#e4eeff', core: '#ffffff', seed: sd() });
    if (heavy) f.loop('Near snow', 'drift', { ...VIEW, n: 12, s0: 5, s1: 5, cycles: 3, xcycles: 1, sway: 20, swayK: 3, spin: 1, shape: 'flake', color: '#e8f0ff', core: '#ffffff', seed: sd() });
    return f.done();
  }, 'weather'),
  amb('sleet', 'Sleet', null, (r, _s, mk) => {
    const f = mk('Sleet', 2, ['weather', 'sleet']);
    f.loop('Sleet', 'streaks', { a: 0.8, n: 56, w: VIEW.w, h: VIEW.h + 40, len: 10, thick: 1.5, angle: 106, cycles: 5, color: '#a4c2ea', core: '#ffffff', seed: r.int(1, 99) });
    f.loop('Ice bits', 'drift', { ...VIEW, n: 22, s0: 2.6, s1: 2.6, cycles: 4, xcycles: -1, sway: 4, swayK: 2, shape: 'orb', color: '#d8ecff', core: '#ffffff', seed: r.int(1, 99) });
    return f.done();
  }, 'weather'),
  amb('hail', 'Hail', null, (r, _s, mk) => {
    const f = mk('Hail (cute)', 2, ['weather', 'hail']);
    f.loop('Hail', 'drift', { ...VIEW, n: 26, s0: 3.4, s1: 3.4, cycles: 4, xcycles: 0, sway: 3, swayK: 2, shape: 'orb', color: '#e4f2ff', core: '#ffffff', seed: r.int(1, 99) });
    f.loop('Hops', 'emit', { y: VIEW.h / 2 - 22, n: 6, w: VIEW.w - 60, h: 4, s0: 2.8, s1: 2.6, rise: 18, fall: 22, cycles: 4, fin: 0.05, fout: 0.3, shape: 'orb', color: '#e4f2ff', core: '#ffffff', seed: r.int(1, 99) });
    f.loop('Glints', 'emit', { y: VIEW.h / 2 - 26, n: 4, w: VIEW.w - 60, h: 6, s0: 2.4, s1: 1.4, rise: 6, cycles: 4, shape: 'sparkle', color: '#e0f0ff', core: '#ffffff', seed: r.int(1, 99) });
    return f.done();
  }, 'weather'),
  amb('wind', 'Wind', ['breeze', 'gale'], (r, style, mk) => {
    const gale = style === 'gale';
    const f = mk(gale ? 'Gale' : 'Breeze', gale ? 2 : 3, ['weather', 'wind', style]);
    f.loop('Wind lines', 'streaks', { a: 0.95, n: gale ? 26 : 14, w: VIEW.h, h: VIEW.w + 120, len: gale ? 60 : 44, thick: 2.2, angle: 0, cycles: gale ? 3 : 2, curl: 1, color: '#c8eedc', core: '#ffffff', seed: r.int(1, 99) });
    f.loop('Leaves', 'drift', { ...VIEW, n: gale ? 14 : 8, s0: 5.4, s1: 5.4, cycles: 0, xcycles: gale ? 3 : 2, sway: 14, swayK: 3, spin: 2, flip: 2, shape: 'leaf', colors: ['#9edc84', '#c8e89a', '#f0c070'], core: '#f4ffe8', seed: r.int(1, 99) });
    if (gale) f.loop('Gusts', 'wisps', { a: 0.4, n: 5, w: VIEW.w, h: 200, s0: 30, s1: 30, stretch: 4, xcycles: 2, color: '#eef6f4', core: '#ffffff', seed: r.int(1, 99) });
    return f.done();
  }, 'weather'),
  amb('fog', 'Fog wisps', null, (r, _s, mk) => {
    const f = mk('Fog wisps', 6, ['weather', 'fog']);
    f.loop('Low fog', 'wisps', { a: 1, y: 120, n: 7, w: VIEW.w + 60, h: 90, s0: 42, s1: 42, stretch: 3, xcycles: 1, color: '#e2e6f2', core: '#ffffff', seed: r.int(1, 99) });
    f.loop('High wisps', 'wisps', { a: 0.5, y: -40, n: 5, w: VIEW.w + 60, h: 160, s0: 30, s1: 30, stretch: 3.4, xcycles: 1, color: '#e8ecf6', core: '#ffffff', seed: r.int(1, 99) });
    return f.done();
  }, 'weather'),
  amb('mist', 'Mist', null, (r, _s, mk) => {
    const f = mk('Mist', 5, ['weather', 'mist']);
    f.loop('Mist', 'wisps', { a: 0.75, n: 9, w: VIEW.w, h: 300, s0: 52, s1: 52, stretch: 2.2, xcycles: 0, k: 1, bob: 6, color: '#eef2f8', core: '#ffffff', seed: r.int(1, 99) });
    f.loop('Motes', 'drift', { a: 0.8, ...VIEW, n: 9, s0: 3, s1: 3, cycles: -1, xcycles: 0, sway: 10, swayK: 1, twinkle: 0.4, twK: 2, shape: 'mote', color: '#f4f6ff', core: '#ffffff', seed: r.int(1, 99) });
    return f.done();
  }, 'weather'),
  amb('petals', 'Petals', ['cherry', 'rose'], (r, style, mk) => {
    const f = mk(style === 'cherry' ? 'Cherry petals' : 'Rose petals', 4, ['nature', 'petals', style]);
    const colors = style === 'cherry' ? ['#ffc8d8', '#ffe0ea', '#f4a3c2'] : ['#fff6f8', '#ffc0d0', '#f08aa8', '#ffe0b8'];
    f.loop('Far petals', 'drift', { a: 0.75, ...VIEW, n: 22, s0: 4, s1: 4, cycles: 1, xcycles: 1, sway: 16, swayK: 2, shape: 'petal', colors, core: '#ffffff', seed: r.int(1, 99) });
    f.loop('Petals', 'drift', { ...VIEW, n: 22, s0: 5.6, s1: 5.6, cycles: 2, xcycles: 1, sway: 22, swayK: 2, shape: 'petal', colors, core: '#ffffff', seed: r.int(1, 99) });
    return f.done();
  }),
  amb('leaves', 'Leaves', ['autumn', 'green'], (r, style, mk) => {
    const f = mk(style === 'autumn' ? 'Autumn leaves' : 'Green leaves', 4, ['nature', 'leaves', style]);
    const colors = style === 'autumn' ? ['#f0a060', '#e87a5a', '#ffc860', '#d89a58'] : ['#9edc84', '#b8ec9c', '#7ccc78', '#c8e89a'];
    f.loop('Far leaves', 'drift', { a: 0.8, ...VIEW, n: 14, s0: 4.6, s1: 4.6, cycles: 1, xcycles: 1, sway: 18, swayK: 2, spin: 1, flip: 1, shape: 'leaf', colors, core: '#fff8e8', seed: r.int(1, 99) });
    f.loop('Leaves', 'drift', { ...VIEW, n: 16, s0: 6.4, s1: 6.4, cycles: 2, xcycles: 1, sway: 24, swayK: 2, spin: 1, flip: 2, shape: 'leaf', colors, core: '#fff8e8', seed: r.int(1, 99) });
    return f.done();
  }),
  amb('seeds', 'Seeds', null, (r, _s, mk) => {
    const f = mk('Dandelion seeds', 6, ['nature', 'seeds']);
    f.loop('Seeds', 'drift', { ...VIEW, n: 14, s0: 7, s1: 7, cycles: -1, xcycles: 1, sway: 18, swayK: 2, shape: 'fluff', color: '#d4c6ae', core: '#fffaf0', seed: r.int(1, 99) });
    f.loop('Far seeds', 'drift', { a: 0.7, ...VIEW, n: 10, s0: 5, s1: 5, cycles: -1, xcycles: 1, sway: 12, swayK: 1, shape: 'fluff', color: '#d4c6ae', core: '#fffaf0', seed: r.int(1, 99) });
    return f.done();
  }),
  amb('fireflies', 'Fireflies', null, (r, _s, mk) => {
    // (glowing lights in pairs, a big and a small one circling each other and blinking out of step: never side by side
    // like eyes, never a bug drawn)
    const f = mk('Fireflies', 4, ['nature', 'fireflies', 'night']);
    f.loop('Fireflies', 'drift', { w: 520, h: 260, n: 8, s0: 1.8, s1: 1.8, cycles: 0, xcycles: 0, wander: 22, wanderK: 1, pair: 9, pairK: 2, twinkle: 0.85, twK: 2, shape: 'firefly', color: '#e8ff9a', core: '#fffff0', seed: r.int(1, 99), add: true });
    f.loop('Far fireflies', 'drift', { a: 0.6, y: -30, w: 600, h: 200, n: 5, s0: 1.5, s1: 1.5, cycles: 0, xcycles: 0, wander: 14, wanderK: 1, pair: 7, pairK: 1, twinkle: 0.85, twK: 3, shape: 'firefly', color: '#d8f0a8', core: '#fffff0', seed: r.int(1, 99), add: true });
    return f.done();
  }),
  amb('spores', 'Spores', null, (r, _s, mk) => {
    const f = mk('Glowing spores', 6, ['nature', 'spores', 'night']);
    f.loop('Spores', 'drift', { ...VIEW, n: 10, s0: 3.6, s1: 3.6, cycles: -1, xcycles: 0, sway: 12, swayK: 1, twinkle: 0.4, twK: 2, shape: 'spore', colors: ['#d8c8ff', '#c8f0d8', '#ffd8f0'], core: '#ffffff', seed: r.int(1, 99), add: true });
    f.loop('Near spores', 'drift', { a: 0.8, ...VIEW, n: 4, s0: 5.4, s1: 5.4, cycles: -1, xcycles: 0, sway: 18, swayK: 1, twinkle: 0.3, twK: 1, shape: 'spore', colors: ['#e0d4ff', '#d4f4e0'], core: '#ffffff', seed: r.int(1, 99), add: true });
    return f.done();
  }),
  amb('embers', 'Embers', null, (r, _s, mk) => {
    const f = mk('Embers', 3, ['fire', 'embers', 'night']);
    f.loop('Embers', 'drift', { ...VIEW, n: 14, s0: 2.2, s1: 2.2, cycles: -2, xcycles: 0, sway: 12, swayK: 2, twinkle: 0.5, twK: 3, shape: 'ember', colors: ['#ffb070', '#ffd66b', '#ff9a8a'], core: '#fff4c8', seed: r.int(1, 99), add: true });
    f.loop('Near embers', 'drift', { ...VIEW, n: 5, s0: 3.2, s1: 3.2, cycles: -3, xcycles: 0, sway: 16, swayK: 2, twinkle: 0.5, twK: 4, shape: 'ember', colors: ['#ffc080', '#ffd66b'], core: '#fff4c8', seed: r.int(1, 99), add: true });
    return f.done();
  }),
  amb('ash', 'Ash', null, (r, _s, mk) => {
    const f = mk('Ash', 5, ['fire', 'ash']);
    f.loop('Ash', 'drift', { a: 0.95, ...VIEW, n: 20, s0: 5.2, s1: 5.2, cycles: 1, xcycles: 0, sway: 14, swayK: 2, spin: 1, flip: 1, shape: 'ash', colors: ['#b8b0c8', '#c8c0d6', '#aea6c2'], core: '#ffffff', seed: r.int(1, 99) });
    f.loop('Far ash', 'drift', { a: 0.6, ...VIEW, n: 10, s0: 2.8, s1: 2.8, cycles: 1, xcycles: 0, sway: 10, swayK: 1, spin: 1, flip: 1, shape: 'ash', colors: ['#d6cee2', '#e0d8ea'], core: '#ffffff', seed: r.int(1, 99) });
    return f.done();
  }),
  amb('bubbles', 'Bubbles', null, (r, _s, mk) => {
    const f = mk('Bubbles', 4, ['water', 'bubbles']);
    f.loop('Bubbles', 'drift', { ...VIEW, n: 16, s0: 5.6, s1: 5.6, cycles: -2, xcycles: 0, sway: 10, swayK: 2, shape: 'bubble', colors: ['#8ec8f4', '#b8a4ec', '#8edcc8'], core: '#ffffff', seed: r.int(1, 99) });
    f.loop('Far bubbles', 'drift', { a: 0.7, ...VIEW, n: 9, s0: 3.4, s1: 3.4, cycles: -1, xcycles: 0, sway: 8, swayK: 1, shape: 'bubble', colors: ['#a8d8f8', '#c8b8f0'], core: '#ffffff', seed: r.int(1, 99) });
    return f.done();
  }),
  amb('sunbeams', 'Sunbeams and dust', null, (r, _s, mk) => {
    const f = mk('Dust motes in sunbeams', 6, ['light', 'sunbeams', 'dust']);
    f.loop('Sunbeams', 'rays', { a: 0.8, n: 4, w: 420, h: 380, s0: 46, s1: 46, angle: 72, cycles: 1, color: '#fff2c0', core: '#fffbe8', seed: r.int(1, 99) });
    f.loop('Dust motes', 'drift', { w: 380, h: 300, n: 12, s0: 2.6, s1: 2.6, cycles: -1, xcycles: 0, wander: 10, wanderK: 1, twinkle: 0.5, twK: 2, shape: 'mote', color: '#fff2c0', core: '#fffbe8', seed: r.int(1, 99) });
    return f.done();
  }),
  amb('sand', 'Sand drift', null, (r, _s, mk) => {
    const f = mk('Sand drift', 2, ['weather', 'sand', 'desert']);
    f.loop('Sand', 'streaks', { a: 0.9, y: 80, n: 22, w: 240, h: VIEW.w + 120, len: 28, thick: 2, angle: 4, cycles: 3, color: '#e8c890', core: '#fff6e0', seed: r.int(1, 99) });
    f.loop('Dust clouds', 'wisps', { a: 0.8, y: 130, n: 6, w: VIEW.w + 60, h: 60, s0: 30, s1: 30, stretch: 3, xcycles: 2, color: '#efdab0', core: '#fffaf0', seed: r.int(1, 99) });
    return f.done();
  }, 'weather'),
  amb('steam', 'Steam', null, (r, _s, mk) => {
    const f = mk('Steam', 3, ['water', 'steam']);
    f.loop('Steam', 'emit', { n: 6, w: 26, h: 4, s0: 9, s1: 24, rise: 80, drift: 6, sway: 6, cycles: 2, fin: 0.2, fout: 0.6, shape: 'mist', color: '#f4f4fa', core: '#ffffff', seed: r.int(1, 99) });
    f.loop('Wisps', 'emit', { y: -10, n: 4, w: 20, h: 6, s0: 6, s1: 15, rise: 56, drift: -6, sway: 4, cycles: 3, fin: 0.2, fout: 0.6, shape: 'mist', color: '#eef2f8', core: '#ffffff', seed: r.int(1, 99) });
    return f.done();
  }),
  amb('smoke', 'Smoke', null, (r, _s, mk) => {
    const f = mk('Smoke', 3, ['fire', 'smoke']);
    f.loop('Smoke', 'emit', { n: 6, w: 16, h: 4, s0: 8, s1: 24, rise: 90, drift: 18, sway: 8, cycles: 2, fin: 0.2, fout: 0.6, shape: 'mist', colors: ['#cfc6dc', '#dad2e6'], core: '#f2eef8', seed: r.int(1, 99) });
    f.loop('Wisps', 'emit', { y: -30, n: 3, w: 18, h: 10, s0: 5, s1: 12, rise: 70, drift: 26, sway: 10, cycles: 3, fin: 0.25, fout: 0.6, shape: 'mist', color: '#dcd4e8', core: '#f6f2fa', seed: r.int(1, 99) });
    return f.done();
  }),
  amb('sparkles', 'Sparkles', null, (r, _s, mk) => {
    const f = mk('Sparkles in the air', 3, ['light', 'sparkles']);
    f.loop('Sparkles', 'drift', { w: 420, h: 260, n: 14, s0: 5.4, s1: 5.4, cycles: 0, xcycles: 0, wander: 6, twinkle: 1, twK: 2, shape: 'sparkle', colors: ['#fff2c0', '#ffc8e6', '#c2e4fa'], core: '#ffffff', seed: r.int(1, 99) });
    f.loop('Glints', 'drift', { w: 420, h: 260, n: 5, s0: 4.6, s1: 4.6, cycles: 0, xcycles: 0, twinkle: 1, twK: 3, shape: 'twinkle', color: '#fff2c0', core: '#ffffff', seed: r.int(1, 99) });
    return f.done();
  }),
  amb('stardust', 'Stardust', null, (r, _s, mk) => {
    const f = mk('Stardust', 6, ['sky', 'stardust', 'night']);
    f.loop('Stardust', 'drift', { ...VIEW, n: 24, s0: 3.2, s1: 3.2, cycles: 1, xcycles: -1, sway: 6, swayK: 1, twinkle: 0.7, twK: 3, shape: ['twinkle', 'sparkle', 'star'], colors: ['#fff2c0', '#e0d8ff', '#ffd8f0'], core: '#ffffff', seed: r.int(1, 99), add: true });
    f.loop('Bright glints', 'drift', { w: 600, h: 320, n: 4, s0: 4.6, s1: 4.6, cycles: 0, xcycles: 0, twinkle: 1, twK: 2, shape: 'twinkle', color: '#fff8e0', core: '#ffffff', seed: r.int(1, 99), add: true });
    return f.done();
  }),
  amb('aurora', 'Aurora ribbons', null, (r, _s, mk) => {
    const f = mk('Aurora ribbons', 6, ['sky', 'aurora', 'night']);
    f.loop('Far ribbon', 'ribbon', { a: 0.55, y: -40, w: 640, s0: 90, s1: 90, amp: 12, waves: 1.1, cycles: 1, curtain: true, color: '#c8a8ff', colors: ['#c8a8ff', '#ffb8e0'], core: '#ffffff', add: true });
    f.loop('Ribbon', 'ribbon', { a: 0.8, y: 10, w: 600, s0: 110, s1: 110, amp: 16, waves: 1.3, cycles: 1, curtain: true, color: '#8ef0c8', colors: ['#8ef0c8', '#a8c8ff'], core: '#ffffff', add: true });
    f.loop('Stars', 'drift', { w: 600, h: 260, n: 8, s0: 2.4, s1: 2.4, cycles: 0, xcycles: 0, twinkle: 0.8, twK: 2, shape: 'twinkle', color: '#fff8e0', core: '#ffffff', seed: r.int(1, 99) });
    return f.done();
  }, 'weather'),
  amb('spray', 'Waterfall spray', null, (r, _s, mk) => {
    const f = mk('Waterfall spray', 3, ['water', 'waterfall', 'spray']);
    f.loop('Mist', 'emit', { n: 6, w: 80, h: 6, s0: 14, s1: 28, rise: 44, sway: 8, cycles: 2, fin: 0.2, fout: 0.6, shape: 'mist', color: '#f0f8ff', core: '#ffffff', seed: r.int(1, 99) });
    f.loop('Drops', 'emit', { y: -4, n: 8, w: 70, h: 4, s0: 2.6, s1: 2.2, rise: 30, fall: 40, jit: 40, cycles: 3, fout: 0.3, shape: 'drop', colors: ['#a8d8f8', '#d8f0ff'], core: '#ffffff', seed: r.int(1, 99) });
    f.loop('Foam rings', 'ripples', { a: 0.85, y: 6, n: 5, s0: 20, s1: 20, w: 70, squash: 0.28, thick: 1.6, cycles: 2, color: '#c8e8ff', core: '#ffffff', seed: r.int(1, 99) });
    f.loop('Glints', 'emit', { y: -10, n: 4, w: 70, h: 20, s0: 2.6, s1: 1.6, rise: 20, cycles: 2, shape: 'sparkle', color: '#fff8e0', core: '#ffffff', seed: r.int(1, 99) });
    return f.done();
  }),
  amb('ripples', 'Ripples', null, (r, _s, mk) => {
    const f = mk('Ripples', 3, ['water', 'ripples']);
    f.loop('Ripples', 'ripples', { a: 0.9, n: 6, s0: 24, s1: 24, w: 200, squash: 0.3, thick: 1.6, cycles: 2, color: '#a8d8f8', core: '#ffffff', seed: r.int(1, 99) });
    f.loop('Glints', 'drift', { w: 200, h: 40, n: 4, s0: 2.6, s1: 2.6, cycles: 0, xcycles: 0, twinkle: 1, twK: 2, shape: 'sparkle', color: '#ffffff', core: '#ffffff', seed: r.int(1, 99) });
    return f.done();
  }),
  amb('falling_stars', 'Falling stars', null, (r, _s, mk) => {
    const f = mk('Falling stars', 4, ['sky', 'falling stars', 'night']);
    f.loop('Starry sky', 'drift', { w: 600, h: 300, n: 9, s0: 2.4, s1: 2.4, cycles: 0, xcycles: 0, twinkle: 0.8, twK: 2, shape: 'twinkle', color: '#fff8e0', core: '#ffffff', seed: r.int(1, 99) });
    [[-200, -130, 0.3], [-40, -150, 1.7], [90, -110, 2.9]].forEach(([x, y, t], i) => {
      const path = { x, y, dx: 200, dy: 110, go: 1, ease: 'linear' };
      f.add(`Star ${i + 1}`, 'comet', { t0: t, t1: t + 0.8, ...path, s0: 2.6, s1: 2.6, a0: 1, a1: 1, fadeIn: 0.15, fadeOut: 0.3, len: 46, glow: 1.6, shape: 'star', head: 1.2, spin: 1, color: '#fff2c0', core: '#ffffff', add: true });
      f.add(`Dust ${i + 1}`, 'trail', { t0: t, t1: t + 1.05, ...path, go: 0.76, n: 6, life: 0.4, s0: 2.2, s1: 2.2, a0: 1, a1: 1, spread1: 6, fall: 4, shape: 'sparkle', color: '#fff2c0', core: '#ffffff', seed: r.int(1, 99) });
    });
    return f.done();
  }),
];

export const FAMILIES = [...COMBAT, ...MAGIC, ...STATUSES, ...FEEDBACK, ...AMBIENT];

// The saved drafts: [id, family, seed, opts] (written to <group>/<id>.js; tools may redraft them, the player edits them).
const S = [];
for (const wid of Object.keys(WEAPONS)) WEAPONS[wid].styles.forEach((style, i) => S.push([`combat_${wid}_${style}`, `weapon_${wid}`, 11 + i, { style }]));
for (const weapon of Object.keys(TRAILS)) S.push([`combat_${weapon}_trail`, 'weapon_trail', 3, { weapon }]);
for (const kind of Object.keys(SHOTS)) for (const phase of ['flight', 'hit']) S.push([`combat_${kind}_${phase}`, 'projectile', 5, { kind, phase }]);
for (const style of Object.keys(HITS)) for (const size of ['tap', 'hit', 'big']) S.push([`combat_hit_${style}_${size}`, 'hit', 7, { size, style }]);
for (const size of ['hit', 'big', 'super']) S.push([`combat_crit_${size}`, 'crit', 2, { size }]);
for (const style of ['parry', 'shield', 'perfect']) S.push([`combat_block_${style}`, 'block', 4, { style }]);
for (const style of ['whiff', 'dodge']) S.push([`combat_miss_${style}`, 'miss', 6, { style }]);
for (const size of ['tap', 'hit', 'big']) S.push([`combat_knockback_${size}`, 'knockback', 8, { size }]);
for (const size of ['tap', 'hit', 'big']) S.push([`combat_landing_${size}`, 'landing', 9, { size }]);
for (const style of ['dash', 'air', 'double']) S.push([`combat_dash_${style}`, 'dash', 10, { style }]);
EL_IDS.forEach((element, i) => {
  S.push([`magic_${element}_cast`, 'magic_cast', 21 + i, { element }]);
  S.push([`magic_${element}_shot`, 'magic_projectile', 41 + i, { element }]);
  for (const size of ['tap', 'hit', 'big']) S.push([`magic_${element}_burst_${size}`, 'magic_burst', 61 + i, { element, size }]);
  S.push([`magic_${element}_ring`, 'magic_ring', 81 + i, { element }]);
  S.push([`magic_${element}_rise`, 'magic_rise', 101 + i, { element }]);
  S.push([`magic_${element}_field`, 'magic_field', 121 + i, { element }]);
  S.push([`magic_${element}_aura`, 'magic_aura', 141 + i, { element }]);
  S.push([`magic_${element}_beam`, 'magic_beam', 161 + i, { element }]);
});
for (const size of ['tap', 'hit', 'big']) S.push([`status_heal_${size}`, 'heal', 12, { size }]);
S.push(['status_regen', 'regen', 13, {}], ['status_group_heal', 'group_heal', 14, {}]);
for (const mode of ['on', 'loop', 'break']) S.push([`status_shield_${mode}`, 'shield', 15, { mode }]);
for (const kind of BUFFS) for (const mode of ['on', 'loop']) S.push([`status_${kind}_${mode}`, 'buff', 16, { kind, mode }]);
for (const kind of DEBUFFS) for (const mode of ['on', 'loop']) S.push([`status_${kind}_${mode}`, 'debuff', 17, { kind, mode }]);
for (const size of ['hit', 'big']) S.push([`status_cleanse_${size}`, 'cleanse', 18, { size }]);
for (const style of ['single', 'few', 'shower']) S.push([`pickup_coins_${style}`, 'coins', 19, { style }]);
for (const style of ['pickup', 'drop']) S.push([`pickup_item_${style}`, 'item', 20, { style }]);
for (const style of ['rare', 'legendary']) S.push([`pickup_${style}_item`, 'rare_item', 21, { style }]);
for (const style of ['big', 'small']) S.push([`feedback_level_up_${style}`, 'level_up', 22, { style }]);
S.push(['feedback_skill_learned', 'skill_learned', 23, {}]);
for (const style of ['accepted', 'complete']) S.push([`feedback_quest_${style}`, 'quest', 24, { style }]);
for (const style of ['big', 'small']) S.push([`feedback_achievement_${style}`, 'achievement', 25, { style }]);
for (const style of ['out', 'in']) S.push([`feedback_teleport_${style}`, 'teleport', 26, { style }]);
for (const style of ['open', 'idle', 'close']) S.push([`feedback_portal_${style}`, 'portal', 27, { style }]);
for (const style of ['circle', 'pop']) S.push([`feedback_summon_${style}`, 'summon', 28, { style }]);
S.push(['feedback_respawn', 'respawn', 29, {}]);
for (const style of ['idle', 'activate']) S.push([`feedback_save_point_${style}`, 'save_point', 30, { style }]);
for (const style of ['plant', 'ore', 'wood', 'spot']) S.push([`pickup_gather_${style}`, 'gather', 31, { style }]);
for (const style of ['plop', 'bite', 'catch']) S.push([`feedback_fishing_${style}`, 'fishing', 32, { style }]);
for (const fam of AMBIENT) {
  const styles = fam.opts.style;
  if (styles) for (const style of styles) S.push([`ambient_${fam.id}_${style}`, fam.id, 33, { style }]);
  else S.push([`ambient_${fam.id}`, fam.id, 33, {}]);
}
export const SAVED = S;

// One saved draft by its entry (the writer and the checks use this).
export function draftOf([id, family, seed, opts]) {
  const fam = FAMILIES.find((f) => f.id === family);
  return { id, ...fam.draft(seed, opts) };
}
