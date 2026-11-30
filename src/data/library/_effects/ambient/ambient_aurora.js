// Aurora ribbons: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// aurora, seed 33) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'ambient_aurora',
  name: 'Aurora ribbons',
  dur: 6,
  theme: 'shared',
  group: 'ambient',
  cat: 'weather',
  loop: true,
  tags: ['ambient', 'sky', 'aurora', 'night'],
  family: 'aurora',
  seed: 33,
  layers: [
    { id: 'l1', name: 'Far ribbon', kind: 'ribbon', t0: 0, t1: 6, ease: 'linear', a0: 0.55, a1: 0.55, y: -40, w: 640, s0: 90, s1: 90, amp: 12, waves: 1.1, cycles: 1, curtain: true, color: '#c8a8ff', colors: ['#c8a8ff', '#ffb8e0'], core: '#ffffff', add: true },
    { id: 'l2', name: 'Ribbon', kind: 'ribbon', t0: 0, t1: 6, ease: 'linear', a0: 0.8, a1: 0.8, y: 10, w: 600, s0: 110, s1: 110, amp: 16, waves: 1.3, cycles: 1, curtain: true, color: '#8ef0c8', colors: ['#8ef0c8', '#a8c8ff'], core: '#ffffff', add: true },
    { id: 'l3', name: 'Stars', kind: 'drift', t0: 0, t1: 6, ease: 'linear', a0: 1, a1: 1, w: 600, h: 260, n: 8, s0: 2.4, s1: 2.4, cycles: 0, xcycles: 0, twinkle: 0.8, twK: 2, shape: 'twinkle', color: '#fff8e0', core: '#ffffff', seed: 97 },
  ],
};
