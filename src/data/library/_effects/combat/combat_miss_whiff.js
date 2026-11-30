// Miss: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// miss, seed 6) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_miss_whiff',
  name: 'Miss',
  dur: 0.66,
  theme: 'shared',
  group: 'combat',
  cat: 'feedback',
  loop: false,
  tags: ['combat', 'miss', 'whiff'],
  family: 'miss',
  seed: 6,
  opts: { style: 'whiff' },
  layers: [
    { id: 'l1', name: 'Swish', kind: 'slash', t0: 0, t1: 0.36, x: 6, y: -20, s0: 20, s1: 21, a0: 0.55, a1: 0.55, fadeOut: 0.4, from: -62, to: 52, thick: 2.6, sweep: 2, len: 0.75, color: '#e8e4f4', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Puff', kind: 'icons', shape: 'cloud', color: '#e6e0f0', core: '#fffaf2', a0: 0.95, a1: 0.7, stagger: 0.15, t0: 0.1, t1: 0.66, x: 20, y: -20, n: 2, s0: 2.8, s1: 3.8, spread0: 2, spread1: 8, rise: 6, seed: 50 },
    { id: 'l3', name: 'Word', kind: 'text', t0: 0.07, t1: 0.66, x: 4, y: -44, dy: -10, s0: 5, s1: 8, a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', text: 'miss', color: '#c8b8e8', core: '#ffffff' },
  ],
};
