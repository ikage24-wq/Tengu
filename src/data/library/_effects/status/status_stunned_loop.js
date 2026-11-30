// Stunned: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// debuff, seed 17) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'status_stunned_loop',
  name: 'Stunned',
  dur: 1.6,
  theme: 'shared',
  group: 'status',
  cat: 'debuff',
  loop: true,
  tags: ['status', 'debuff', 'stunned', 'loop'],
  family: 'debuff',
  seed: 17,
  opts: { kind: 'stunned', mode: 'loop' },
  layers: [
    { id: 'l1', name: 'Stars', kind: 'orbit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, y: -42, n: 3, s0: 3.4, s1: 3.4, spread1: 12, squash: 0.35, spin: 2, bob: 1, color: '#ffe08a', core: '#ffffff', colors: ['#ffe08a', '#ffc0d8', '#ffe08a'] },
    { id: 'l2', name: 'Daze', kind: 'swirl', t0: 0, t1: 1.6, ease: 'linear', a0: 0.45, a1: 0.45, y: -42, n: 2, s0: 8, s1: 8, squash: 0.35, turns: 0.8, thick: 2, spin: 1, color: '#ffc0d8', core: '#ffffff' },
  ],
};
