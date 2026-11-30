// Effect recipes and particle presets (docs/studio.md, "Generators"): an effect drafted from three picks, an
// element (nature, water, holy, shadow, stars, fire, ice, wind, thunder), a size (a tap, a hit, a big moment) and
// a shape (a burst, a ring, a rise, a slash); or a particle preset (sparkles, petals, embers, bubbles, motes,
// feathers). Written as the Effects tool writes effects (layers on a timeline, render/madefx.js), soft and cute:
// glows, soft rings, sparkles never specks, shadow a soft violet (never grim). The same seed, the same effect;
// another seed, a variation.
import { rngOf } from './gen.js';

export const ELEMENTS = {
  nature: { name: 'Nature', col: '#9ee08a', core: '#f4ffe8', accent: '#f4a8bc', parts: 'petals', flash: 'bloom' },
  water: { name: 'Water', col: '#8ec6ee', core: '#ffffff', accent: '#c2e4fa', parts: 'bubbles', flash: 'glow' },
  holy: { name: 'Holy', col: '#ffe08a', core: '#fffbe8', accent: '#fff2c0', parts: 'sparkles', flash: 'star' },
  shadow: { name: 'Shadow', col: '#a488dc', core: '#efe4ff', accent: '#7c62b4', parts: 'motes', flash: 'star' },
  stars: { name: 'Stars', col: '#b8b8f0', core: '#ffffff', accent: '#ffe9a8', parts: 'sparkles', flash: 'star' },
  fire: { name: 'Fire', col: '#ffb070', core: '#fff4c8', accent: '#ff9a8a', parts: 'embers', flash: 'glow' },
  ice: { name: 'Ice', col: '#aee6f4', core: '#ffffff', accent: '#d8f4ff', parts: 'shards', flash: 'star' },
  wind: { name: 'Wind', col: '#bff0dc', core: '#ffffff', accent: '#e8fff6', parts: 'feathers', flash: 'glow' },
  thunder: { name: 'Thunder', col: '#ffe36b', core: '#ffffff', accent: '#c8b0f4', parts: 'needles', flash: 'star' },
  // (the art library's elements, 2026-11-30: their bits are the painter's icons, 'icons:<shape>')
  earth: { name: 'Earth', col: '#d8b088', core: '#fff0d8', accent: '#b8d88a', parts: 'icons:rock', flash: 'star' },
  candy: { name: 'Candy', col: '#ffa8d0', core: '#fff4fa', accent: '#a8e8f0', parts: 'icons:candy', flash: 'bloom' },
  music: { name: 'Music', col: '#c0a8ff', core: '#ffffff', accent: '#ffb8d8', parts: 'icons:note', flash: 'glow' },
  dream: { name: 'Dream', col: '#e0b8ff', core: '#fff8ff', accent: '#b8d8ff', parts: 'bubbles', flash: 'bloom' },
  time: { name: 'Time', col: '#f0d090', core: '#fffbe8', accent: '#a8d8e8', parts: 'icons:clock', flash: 'star' },
  metal: { name: 'Metal', col: '#c8d0e0', core: '#ffffff', accent: '#f0d890', parts: 'icons:gear', flash: 'star' },
  poison: { name: 'Poison', col: '#b6a0e8', core: '#f6fff0', accent: '#a8e8b0', parts: 'bubbles', flash: 'glow' },
};
// Each element's own icon (render/madefx.js FX_SHAPES), for the library's shapes: casts, shots, beams, strikes.
const ICON_OF = { nature: 'leaf', water: 'drop', holy: 'twinkle', shadow: 'moon', stars: 'star', fire: 'flame', ice: 'flake', wind: 'leaf', thunder: 'zap', earth: 'rock', candy: 'candy', music: 'note', dream: 'bubble', time: 'clock', metal: 'gear', poison: 'bubble' };
export const SIZES = {
  tap: { name: 'A tap', dur: 0.36, k: 0.6, n: 0.6 },
  hit: { name: 'A hit', dur: 0.56, k: 1, n: 1 },
  big: { name: 'A big moment', dur: 1.05, k: 1.7, n: 1.6 },
};
export const SHAPES = { burst: 'A burst', ring: 'A ring', rise: 'A rise', slash: 'A slash', cast: 'A cast', shot: 'A shot', beam: 'A beam', bolt: 'A lightning strike' };

const R2 = (v) => Math.round(v * 100) / 100;
// One element's particles as a layer: what flies out, sized and spread for the effect.
function partsLayer(el, kind, { t0, t1, y, k, n, spread, rise = 0, fall = 0, seed, sway = 0 }) {
  const base = { kind, t0: R2(t0), t1: R2(t1), y, seed, color: el.col, core: el.core, a0: 1, a1: 0 };
  if (kind === 'petals') return { ...base, color: el.accent, n: Math.round(7 * n), s0: R2(4.6 * k), s1: R2(4 * k), a1: 0.9, spread0: 2, spread1: Math.round(spread), rise: Math.round(rise * 0.4), fall: Math.round(24 * k + fall), sway: 6, spin: 1.6 };
  if (kind === 'bubbles') return { ...base, n: Math.round(7 * n), s0: R2(3 * k), s1: R2(4.2 * k), a1: 0.85, spread0: 2, spread1: Math.round(spread * 0.6), rise: Math.round(30 * k + rise), sway: 4 };
  if (kind === 'embers') return { ...base, n: Math.round(9 * n), s0: R2(2.4 * k), s1: R2(1.6 * k), a1: 0.8, spread0: 2, spread1: Math.round(spread * 0.6), rise: Math.round(36 * k + rise), sway: 3 };
  if (kind === 'motes') return { ...base, n: Math.round(8 * n), s0: R2(4.6 * k), s1: R2(3.8 * k), a0: 1, a1: 0.75, spread0: 4, spread1: Math.round(spread), rise: Math.round(12 * k + rise), sway: 5 };
  if (kind === 'feathers') return { ...base, n: Math.round(4 * n), s0: R2(4.8 * k), s1: R2(4.4 * k), a1: 0.9, spread0: 2, spread1: Math.round(spread * 0.8), rise: 2, fall: Math.round(26 * k + fall), sway: 9 };
  if (kind === 'shards') return { ...base, n: Math.round(9 * n), s0: R2(6 * k), s1: R2(spread), thick: R2(4 * k) };
  if (kind === 'needles') return { ...base, n: Math.round(7 * n), s0: R2(12 * k), s1: R2(6 * k), spread0: 4, spread1: Math.round(spread), thick: R2(2.2 * k) };
  // (the library's icons, 'icons:<shape>': hearts, notes, stars, leaves, coins... rising, or falling if they fall)
  if (kind.startsWith('icons:')) {
    const shape = kind.slice(6);
    const falls = ['leaf', 'flake', 'confetti', 'petal', 'coin', 'feather', 'rock', 'drop'].includes(shape);
    const turns = shape === 'coin' || shape === 'confetti';
    return { ...base, kind: 'icons', shape, colors: [el.col, el.accent], n: Math.round(6 * n), s0: R2(3.6 * k), s1: R2(3 * k), a1: 0.6, spread0: 3, spread1: Math.round(spread), rise: Math.round(falls ? 6 * k : 10 * k + rise), fall: Math.round(falls ? 26 * k + fall : fall), sway: shape === 'leaf' || shape === 'confetti' ? 5 : 0, spin: turns ? 0 : 0.6, flip: turns ? 2 : 0 };
  }
  return { ...base, kind: 'sparkles', n: Math.round(7 * n), s0: R2(3.6 * k), s1: R2(2.2 * k), a1: 0.35, spread0: 4, spread1: Math.round(spread), rise: Math.round(6 + rise) };
}

// An effect from an element, a size and a shape (and a seed for its variation).
export function fxRecipe(element, size, shape, seed = 1) {
  const r = rngOf(seed);
  const el = ELEMENTS[element] ?? ELEMENTS.holy;
  const sz = SIZES[size] ?? SIZES.hit;
  const k = sz.k * r.range(0.9, 1.1);
  const n = sz.n;
  const D = R2(sz.dur * r.range(0.92, 1.1));
  const at = (u) => R2(D * u);
  const y = shape === 'ring' || shape === 'rise' ? 0 : -24;
  const L = [];
  const add = (name, o) => L.push({ id: `l${L.length + 1}`, name, ...o });
  const flashKind = el.flash;
  if (shape === 'burst') {
    add('Core', { kind: 'glow', t0: 0, t1: at(0.38), y, s0: R2(5 * k), s1: R2(26 * k), a0: 1, a1: 0, color: el.col, core: el.core, add: true });
    if (flashKind === 'bloom') add('Bloom', { kind: 'bloom', t0: 0, t1: at(0.5), y, n: r.pick([5, 6]), s0: R2(6 * k), s1: R2(22 * k), a0: 1, a1: 0, open: 0.6, color: el.col, r0: r.int(0, 40), r1: r.int(40, 90) });
    else if (flashKind === 'star') add('Star', { kind: 'star', t0: 0, t1: at(0.3), y, n: r.pick([4, 6, 8]), s0: R2(6 * k), s1: R2(26 * k), a0: 1, a1: 0, color: el.accent, r0: 0, r1: r.int(10, 35) });
    add('Ring', { kind: 'ring', t0: at(0.03), t1: at(0.62), y, s0: R2(4 * k), s1: R2(32 * k), a0: 0.95, a1: 0, thick: R2(5.5 * k), color: el.col, core: el.core });
    add(el.parts === 'sparkles' ? 'Sparkles' : 'Flying out', partsLayer(el, el.parts, { t0: at(0.04), t1: D, y, k, n, spread: 34 * k, seed: r.int(1, 99) }));
    if (el.parts !== 'sparkles') add('Sparkles', partsLayer(el, 'sparkles', { t0: at(0.1), t1: D, y, k: k * 0.8, n: n * 0.7, spread: 30 * k, rise: 4, seed: r.int(1, 99) }));
  } else if (shape === 'ring') {
    add('Floor glow', { kind: 'glow', t0: 0, t1: at(0.6), y, squash: 0.35, s0: R2(8 * k), s1: R2(34 * k), a0: 0.6, a1: 0, color: el.col, core: el.core, add: true });
    add('Ring', { kind: 'ring', t0: 0, t1: at(0.7), y, squash: 0.35, s0: R2(6 * k), s1: R2(42 * k), a0: 0.95, a1: 0, thick: R2(6 * k), color: el.col, core: el.core });
    add('Second ring', { kind: 'ring', t0: at(0.18), t1: at(0.85), y, squash: 0.35, s0: R2(4 * k), s1: R2(30 * k), a0: 0.7, a1: 0, thick: R2(4 * k), color: el.accent, core: el.core });
    add('Rising', partsLayer(el, el.parts === 'shards' || el.parts === 'needles' ? 'sparkles' : el.parts, { t0: at(0.1), t1: D, y: -4, k, n, spread: 36 * k, rise: 24 * k, seed: r.int(1, 99) }));
  } else if (shape === 'rise') {
    add('Base glow', { kind: 'glow', t0: 0, t1: D, y, squash: 0.4, s0: R2(10 * k), s1: R2(22 * k), a0: 0.7, a1: 0, ease: 'smooth', color: el.col, core: el.core, add: true });
    add('Column', { kind: 'glow', t0: 0, t1: at(0.8), y: R2(-22 * k), squash: 2.4, s0: R2(8 * k), s1: R2(13 * k), a0: 0.45, a1: 0, ease: 'smooth', color: el.col, core: el.core, add: true });
    add('Rising', partsLayer(el, el.parts === 'shards' || el.parts === 'needles' ? 'sparkles' : el.parts, { t0: 0, t1: D, y: -6, k, n: n * 1.2, spread: 16 * k, rise: 44 * k, seed: r.int(1, 99) }));
    add('Sparkles', partsLayer(el, 'sparkles', { t0: at(0.2), t1: D, y: -10, k: k * 0.8, n: n * 0.7, spread: 18 * k, rise: 36 * k, seed: r.int(1, 99) }));
  } else if (shape === 'cast') {
    // (the library's shapes, on the painter's new kinds: bits gathering into a magic circle, then a release)
    add('Gathering', { kind: 'icons', t0: 0, t1: at(0.6), x: 10, y, n: Math.round(6 * n), s0: R2(2.6 * Math.sqrt(k)), s1: R2(2 * Math.sqrt(k)), a0: 0.95, a1: 0.95, spread0: Math.round(26 * k), spread1: 2, glide: 'in', stagger: 0.4, shape: ICON_OF[element] ?? 'sparkle', colors: [el.col, el.accent], core: el.core, seed: r.int(1, 99), spin: 0.4 });
    add('Circle', { kind: 'rune', t0: at(0.05), t1: at(0.9), x: 10, y, s0: 3, s1: R2(12 * k), a0: 0.95, a1: 0.95, fadeOut: 0.3, ease: 'pop', spin: 0.3, spin2: 0.2, figure: r.pick(['flower', 'star', 'hex']), n: 10, color: el.col, core: el.core });
    add('Heart', { kind: 'halo', t0: at(0.1), t1: at(0.85), x: 10, y, s0: R2(3 * k), s1: R2(9 * k), a0: 1, a1: 1, fadeOut: 0.25, pulse: 0.14, cycles: 3, color: el.col, core: el.core, add: true });
    add('Release', { kind: 'star', t0: at(0.7), t1: D, x: 10, y, n: r.pick([4, 6]), s0: R2(4 * k), s1: R2(18 * k), a0: 1, a1: 0, color: el.accent, core: el.core });
  } else if (shape === 'shot') {
    const dx = Math.round(120 + 30 * k);
    add('Launch', { kind: 'star', t0: 0, t1: at(0.22), x: 12, y, n: 4, s0: 3, s1: R2(12 * k), a0: 1, a1: 0, color: el.accent, core: el.core });
    add('Trail', { kind: 'trail', t0: 0, t1: D, x: 12, y, dx, go: 0.85, ease: 'linear', n: Math.round(8 * n), life: 0.34, s0: R2(2.6 * k), s1: R2(2.6 * k), a0: 1, a1: 1, spread1: 7, shape: ICON_OF[element] ?? 'sparkle', colors: [el.col, el.accent], core: el.core, seed: r.int(1, 99) });
    add('Shot', { kind: 'comet', t0: 0, t1: D, x: 12, y, dx, go: 0.85, ease: 'linear', s0: R2(4 * k), s1: R2(4 * k), a0: 1, a1: 1, fadeOut: 0.14, len: Math.round(26 * k), shape: ICON_OF[element] ?? 'orb', head: 1.1, spin: 1, color: el.col, core: el.core });
    add('Arrival', { kind: 'glow', t0: at(0.82), t1: D, x: 12 + dx, y, s0: 4, s1: R2(14 * k), a0: 0.9, a1: 0, color: el.col, core: el.core, add: true });
  } else if (shape === 'beam') {
    const len = Math.round(110 + 50 * k);
    add('Charge', { kind: 'glow', t0: 0, t1: at(0.22), x: 10, y, s0: R2(3 * k), s1: R2(10 * k), a0: 0.9, a1: 0.4, color: el.col, core: el.core, add: true });
    add('Beam', { kind: 'beam', t0: at(0.12), t1: D, x: 10, y, r0: 0, s0: 8, s1: len, a0: 1, a1: 1, thick: R2(5 * k), wave: 0.14, speed: 5, pulse: 8, color: el.col, core: el.core });
    add('Muzzle', { kind: 'halo', t0: at(0.12), t1: D, x: 10, y, s0: R2(8 * k), s1: R2(8 * k), a0: 0.9, a1: 0.9, fadeOut: 0.3, pulse: 0.15, cycles: 6, ease: 'linear', color: el.col, core: el.core, add: true });
    add('Along', { kind: 'trail', t0: at(0.12), t1: D, x: 10, y, dx: len, go: 0.35, n: Math.round(8 * n), life: 0.5, s0: R2(2.6 * k), s1: R2(2.6 * k), a0: 1, a1: 1, spread1: 10, shape: ICON_OF[element] ?? 'sparkle', colors: [el.col, el.accent], core: el.core, seed: r.int(1, 99) });
    add('Tip', { kind: 'glow', t0: at(0.12), t1: D, x: 18, y, dx: len - 8, tease: 'out', s0: R2(8 * k), s1: R2(11 * k), a0: 0.9, a1: 0.9, fadeOut: 0.3, color: el.col, core: el.core, add: true });
  } else if (shape === 'bolt') {
    add('Strike', { kind: 'bolt', t0: 0, t1: at(0.55), y: -110, r0: 90, s0: 104, s1: 110, a0: 1, a1: 0.5, w: 14, segs: 7, fork: 2, thick: R2(2.4 * k), flick: 4, color: el.col, core: el.core, seed: r.int(1, 99) });
    add('Impact', { kind: 'star', t0: at(0.05), t1: at(0.45), y: 0, n: 6, s0: R2(4 * k), s1: R2(20 * k), a0: 1, a1: 0, color: el.accent, core: el.core });
    add('Ground ring', { kind: 'ring', t0: at(0.05), t1: at(0.7), y: 0, squash: 0.32, s0: 4, s1: R2(30 * k), a0: 0.95, a1: 0, thick: R2(5 * k), color: el.col, core: el.core });
    add('Sparks', partsLayer(el, el.parts === 'motes' ? 'sparkles' : el.parts, { t0: at(0.05), t1: D, y: -4, k, n, spread: 26 * k, rise: 10, seed: r.int(1, 99) }));
  } else {
    const from = r.int(-85, -55);
    add('Slash', { kind: 'smear', t0: 0, t1: at(0.45), y, s0: R2(22 * k), s1: R2(28 * k), a0: 1, a1: 0, from, to: -from + r.int(-10, 10), thick: R2(8 * k), color: el.col, core: el.core });
    add('Glint', { kind: 'star', t0: at(0.12), t1: at(0.4), x: R2(18 * k), y: y - R2(6 * k), n: 4, s0: R2(4 * k), s1: R2(16 * k), a0: 1, a1: 0, color: el.accent });
    add('Flung', partsLayer(el, el.parts === 'motes' ? 'sparkles' : el.parts, { t0: at(0.08), t1: D, y, k, n, spread: 32 * k, seed: r.int(1, 99) }));
  }
  if (size === 'big') add('Flash', { kind: 'flash', t0: 0, t1: at(0.22), s0: 1, s1: 1, a0: el === ELEMENTS.shadow ? 0.12 : 0.18, a1: 0, color: el.core });
  return { name: `${el.name} ${SHAPES[shape].toLowerCase().replace(/^a /, '')} (${sz.name.toLowerCase().replace(/^an? /, '')})`, dur: D, layers: L };
}

// The particle presets: each kind's colourways, drafted with its own scatter (two layers, for depth).
export const PARTICLES = {
  sparkles: { name: 'Sparkles', ways: [['#fff2c0', '#ffffff'], ['#ffc8e6', '#ffffff'], ['#c2e4fa', '#ffffff'], ['#e4d4ff', '#ffffff']] },
  petals: { name: 'Petals', ways: [['#f4a8bc', '#ffe4ec'], ['#fffaf2', '#ffe9f0'], ['#c8b0f4', '#f0e8ff'], ['#ffcaaa', '#fff0e4']] },
  embers: { name: 'Embers', ways: [['#ffb070', '#fff4c8'], ['#ffd66b', '#fffbe8'], ['#ff9a8a', '#fff0e8']] },
  bubbles: { name: 'Bubbles', ways: [['#8ec6ee', '#ffffff'], ['#9ee8c8', '#ffffff'], ['#c8b0f4', '#ffffff']] },
  motes: { name: 'Motes', ways: [['#ffe9a8', '#fffbe8'], ['#c2e4fa', '#f4fbff'], ['#c8f0b0', '#f6ffee']] },
  feathers: { name: 'Feathers', ways: [['#fffaf2', '#d8cfe6'], ['#ffe4ec', '#e8b8c8'], ['#e8f6ff', '#b8cce0']] },
  // (the library's icons as particles, 2026-11-30)
  'icons:heart': { name: 'Hearts', ways: [['#ffa8c8', '#fff4f8'], ['#ffb8d0', '#ffffff'], ['#f4a3c2', '#fff0f6']] },
  'icons:note': { name: 'Music notes', ways: [['#c0a8ff', '#ffffff'], ['#ffb8d8', '#ffffff'], ['#a8e0ff', '#ffffff']] },
  'icons:star': { name: 'Little stars', ways: [['#ffe08a', '#ffffff'], ['#c8c0f4', '#ffffff'], ['#ffc8e0', '#ffffff']] },
  'icons:flake': { name: 'Snowflakes', ways: [['#d4ecff', '#ffffff'], ['#e8e4ff', '#ffffff']] },
  'icons:leaf': { name: 'Leaves', ways: [['#9edc84', '#f4ffe8'], ['#f0a060', '#fff4e0'], ['#ffc860', '#fffbe8']] },
  'icons:confetti': { name: 'Confetti', ways: [['#ffb8d0', '#ffffff'], ['#a8e8f0', '#ffffff'], ['#ffe08a', '#ffffff']] },
  'icons:coin': { name: 'Coins', ways: [['#ffd66b', '#fffbe8']] },
  'icons:zz': { name: 'Sleepy Zs', ways: [['#b8c0f8', '#ffffff'], ['#e0d4ff', '#ffffff']] },
};
export function particlePreset(kind, seed = 1) {
  const r = rngOf(seed);
  const P = PARTICLES[kind] ?? PARTICLES.sparkles;
  const [col, core] = P.ways[(seed - 1) % P.ways.length];
  const el = { col, core, accent: col };
  const D = R2(r.range(1.4, 2.2));
  const k = r.range(0.9, 1.2);
  const falls = kind === 'petals' || kind === 'feathers';
  const one = (t0, t1, y, kk, nn) => partsLayer(el, kind, { t0, t1, y, k: kk, n: nn, spread: r.range(26, 40), rise: falls ? 0 : r.range(4, 14), fall: falls ? r.range(0, 10) : 0, seed: r.int(1, 99) });
  const layers = [
    { id: 'l1', name: P.name, ...one(0, D, falls ? -40 : -12, k, r.range(1, 1.4)) },
    { id: 'l2', name: `${P.name}, further back`, ...one(R2(D * 0.3), D, falls ? -46 : -18, k * 0.7, r.range(0.6, 0.9)) },
  ];
  // (far ones a little fainter)
  layers[1].a0 = 0.7;
  return { name: `${P.name} (${['first', 'second', 'third', 'fourth'][(seed - 1) % P.ways.length]} colours)`, dur: D, layers };
}

// The painter's new kinds (render/madefx.js, the art library's, 2026-11-30): each one's name in the Effects tool and a
// layer to start from (soft colours, cute icons), as KIND_NAMES and NEW_LAYER give the first sixteen.
export const NEW_KINDS = {
  glyph: { name: 'Icon', layer: { shape: 'heart', s0: 2, s1: 8, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', color: '#ffb8d0', core: '#ffffff' } },
  icons: { name: 'Burst of icons', layer: { shape: 'star', n: 6, s0: 3.4, s1: 3, a0: 1, a1: 0.6, spread0: 3, spread1: 26, rise: 8, spin: 0.6, colors: ['#ffe08a', '#ffc0d8'], core: '#ffffff', seed: 1 } },
  emit: { name: 'Rising icons (loops)', layer: { shape: 'heart', n: 5, w: 24, h: 10, s0: 2.6, s1: 3.6, a0: 1, a1: 1, rise: 26, sway: 4, cycles: 2, ease: 'linear', color: '#ffa8c8', core: '#ffffff', seed: 1 } },
  drift: { name: 'Drifting field (weather)', layer: { shape: 'petal', n: 14, w: 320, h: 180, s0: 4.6, s1: 4.6, a0: 1, a1: 1, cycles: 1, xcycles: 1, sway: 16, swayK: 2, ease: 'linear', colors: ['#ffc8d8', '#ffe0ea'], core: '#ffffff', seed: 1 } },
  orbit: { name: 'Circling icons', layer: { shape: 'star', n: 3, s0: 3.4, s1: 3.4, a0: 1, a1: 1, spread1: 12, squash: 0.35, spin: 2, ease: 'linear', color: '#ffe08a', core: '#ffffff' } },
  trail: { name: 'Trail of icons', layer: { shape: 'sparkle', n: 8, dx: 140, go: 0.85, life: 0.35, s0: 2.6, s1: 2.6, a0: 1, a1: 1, spread1: 7, ease: 'linear', color: '#fff2c0', core: '#ffffff', seed: 1 } },
  comet: { name: 'Shot (comet)', layer: { shape: 'star', dx: 140, go: 0.85, s0: 4, s1: 4, a0: 1, a1: 1, fadeOut: 0.14, len: 26, head: 1.1, spin: 1.5, ease: 'linear', color: '#c8b8ff', core: '#ffffff' } },
  bolt: { name: 'Lightning', layer: { r0: 90, s0: 60, s1: 66, a0: 1, a1: 0.4, w: 10, segs: 6, fork: 1, thick: 2.4, flick: 4, color: '#ffe066', core: '#ffffff', seed: 1 } },
  beam: { name: 'Beam', layer: { r0: 0, s0: 8, s1: 160, a0: 1, a1: 1, thick: 6.5, wave: 0.14, speed: 5, pulse: 8, color: '#9fdcf5', core: '#ffffff' } },
  slash: { name: 'Weapon slash', layer: { s0: 24, s1: 25, a0: 1, a1: 1, fadeOut: 0.3, from: -78, to: 66, n: 2, thick: 10, gap: 7, sweep: 1.9, len: 0.72, soft: 0.28, ease: 'out', color: '#c8d6ff', core: '#ffffff' } },
  thrust: { name: 'Jab or speed lines', layer: { r0: 0, s0: 40, s1: 42, a0: 1, a1: 1, fadeOut: 0.2, n: 1, thick: 7, sweep: 1.7, len: 0.6, ease: 'out', color: '#b4dcff', core: '#ffffff', seed: 1 } },
  streaks: { name: 'Rain or wind streaks', layer: { n: 24, w: 320, h: 200, len: 13, thick: 1.8, angle: 102, cycles: 4, a0: 0.9, a1: 0.9, ease: 'linear', color: '#8fb4e8', core: '#eaf4ff', seed: 1 } },
  ribbon: { name: 'Ribbon (aurora)', layer: { w: 260, s0: 70, s1: 70, a0: 0.8, a1: 0.8, amp: 12, waves: 1.2, cycles: 1, curtain: true, ease: 'linear', color: '#8ef0c8', colors: ['#8ef0c8', '#a8c8ff'], core: '#ffffff', add: true } },
  rune: { name: 'Magic circle', layer: { s0: 4, s1: 20, a0: 0.9, a1: 0.9, fadeOut: 0.3, ease: 'pop', squash: 0.32, spin: 0.2, spin2: 0.15, figure: 'flower', n: 12, slots: 4, shape: 'sparkle', color: '#c8b8ff', core: '#ffffff' } },
  ripples: { name: 'Ripples', layer: { n: 3, s0: 18, s1: 18, a0: 0.9, a1: 0.9, squash: 0.3, thick: 2, stagger: 0.22, color: '#8ec8f0', core: '#ffffff', seed: 1 } },
  chomp: { name: 'Bite', layer: { s0: 12, s1: 12, a0: 1, a1: 1, fadeOut: 0.3, bite: 0.4, n: 3, ease: 'linear', color: '#ffb4c8', core: '#ffffff' } },
  swirl: { name: 'Swirl', layer: { n: 3, s0: 4, s1: 20, a0: 0.9, a1: 0.9, fadeOut: 0.3, turns: 0.9, thick: 5, spin: 1, color: '#c8a8ff', core: '#ffffff' } },
  dome: { name: 'Shield bubble', layer: { s0: 4, s1: 24, a0: 0.95, a1: 0.95, fadeOut: 0.3, squash: 1.15, ease: 'pop', color: '#9fd0f5', core: '#ffffff' } },
  halo: { name: 'Breathing glow', layer: { s0: 20, s1: 20, a0: 0.6, a1: 0.6, pulse: 0.08, cycles: 2, ease: 'linear', color: '#fff2c0', core: '#ffffff' } },
  wisps: { name: 'Mist', layer: { n: 6, w: 320, h: 60, s0: 36, s1: 36, a0: 0.8, a1: 0.8, stretch: 3, xcycles: 1, ease: 'linear', color: '#e2e6f2', core: '#ffffff', seed: 1 } },
  rays: { name: 'Light shafts', layer: { n: 3, w: 200, h: 160, s0: 36, s1: 36, a0: 0.6, a1: 0.6, angle: 72, cycles: 1, ease: 'linear', color: '#fff2c0', core: '#fffbe8', seed: 1 } },
  text: { name: 'Words', layer: { text: 'Hooray!', s0: 5, s1: 9, a0: 1, a1: 1, fadeOut: 0.3, ease: 'pop', wave: 2, waveK: 2, color: '#ffc04a', core: '#fffbe8' } },
};
