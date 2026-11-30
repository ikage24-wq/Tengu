// Confused: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_confused_loop',
  name: 'Confused',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: true,
  tags: ['status', 'debuff', 'confused', 'loop'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'confused', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Circling', kind: 'orbit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -42, n: 3, s0: 3.2, s1: 3.2, spread1: 12, squash: 0.35, spin: 1, bob: 1.5, shape: ['question', 'swirl', 'question'], color: '#c8b0f4', core: '#ffffff', colors: ['#c8b0f4', '#ffc8e0', '#c8b0f4'] },
    { id: 'l2', name: 'Swirl', kind: 'swirl', t0: 0, t1: 1.6, ease: 'linear', a0: 0.6, a1: 0.6, y: -43, n: 1, s0: 7, s1: 7, turns: 1.2, thick: 2.2, spin: 1, color: '#ffc8e0', core: '#ffffff' },
  ],
};
