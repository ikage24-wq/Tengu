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
};
export const SIZES = {
  tap: { name: 'A tap', dur: 0.36, k: 0.6, n: 0.6 },
  hit: { name: 'A hit', dur: 0.56, k: 1, n: 1 },
  big: { name: 'A big moment', dur: 1.05, k: 1.7, n: 1.6 },
};
export const SHAPES = { burst: 'A burst', ring: 'A ring', rise: 'A rise', slash: 'A slash' };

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
