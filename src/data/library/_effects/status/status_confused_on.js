// Confused, put on: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_confused_on',
  name: 'Confused, put on',
  dur: 0.9,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: false,
  tags: ['status', 'debuff', 'confused', 'on'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'confused', mode: 'on' },
  layers: [
    { id: 'l1', name: 'Glow', kind: 'glow', t0: 0, t1: 0.45, y: -22, s0: 6, s1: 22, a0: 0.5, a1: 0, color: '#c8b0f4', core: '#c8b0f4' },
    { id: 'l2', name: 'Feet ring', kind: 'ring', t0: 0, t1: 0.54, y: 0, squash: 0.3, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#c8b0f4', core: '#ffffff' },
    { id: 'l3', name: 'Sign', kind: 'glyph', a0: 1, a1: 1, fadeOut: 0.4, ease: 'pop', shape: 'question', t0: 0.05, t1: 0.9, y: -46, dy: -6, s0: 2, s1: 8, color: '#c8b0f4', core: '#ffffff', alt: '#ffc8e0', turn: 1 },
    { id: 'l4', name: 'Circling', kind: 'orbit', t0: 0.07, t1: 0.9, a0: 1, a1: 1, fadeOut: 0.35, y: -42, n: 3, s0: 3.2, s1: 3.2, spread1: 12, squash: 0.35, spin: 1, bob: 1.5, shape: ['question', 'swirl', 'question'], color: '#c8b0f4', core: '#ffffff', colors: ['#c8b0f4', '#ffc8e0', '#c8b0f4'] },
    { id: 'l5', name: 'Swirl', kind: 'swirl', t0: 0.07, t1: 0.9, a0: 0.6, a1: 0.6, fadeOut: 0.35, y: -43, n: 1, s0: 7, s1: 7, turns: 1.2, thick: 2.2, spin: 0.8, color: '#ffc8e0', core: '#ffffff' },
  ],
};
