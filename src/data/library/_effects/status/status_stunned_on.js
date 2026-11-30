// Stunned, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_stunned_on',
  name: 'Stunned, put on',
  dur: 0.9,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: false,
  tags: ['status', 'debuff', 'stunned', 'on'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'stunned', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#ffe08a', core: '#ffe08a' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.54, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#ffe08a', core: '#ffffff' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'star', t0: 0.05, t1: 0.9, y: -46, dy: -6, s0: 2, s1: 8, color: '#ffe08a', core: '#ffffff', alt: '#ffc0d8', turn: 1 },
    { id: 'l4', name: 'Stars', kind: 'orbit', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, y: -42, n: 3, s0: 3.4, s1: 3.4, spread1: 12, squash: 0.35, spin: 1.5, bob: 1, color: '#ffe08a', core: '#ffffff', colors: ['#ffe08a', '#ffc0d8', '#ffe08a'] },
    { id: 'l5', name: 'Daze', kind: 'swirl', t0: 0.07, t1: 0.9, a0: 0.45, a1: 0.45, fadeOut: 0.35, y: -42, n: 2, s0: 8, s1: 8, squash: 0.35, turns: 0.8, thick: 2, spin: 0.8, color: '#ffc0d8', core: '#ffffff' },
  ],
};
