// Claws pounce: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// weapon_claw, seed 13) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_claw_pounce',
  name: 'Claws pounce',
  dur: 0.77,
  theme: 'shared',
  group: 'combat',
  cat: 'slash',
  size: 'big',
  loop: false,
  tags: ['combat', 'claw', 'pounce'],
  family: 'weapon_claw',
  seed: 13,
  opts: { style: 'pounce' },
  layers: [
    { id: 'l1', name: 'Swing', kind: 'slash', t0: 0, t1: 0.77, x: 6, y: -20, s0: 28.22, s1: 29.91, a0: 1, a1: 1, fadeOut: 0.3, squash: 1, from: -70, to: 64, n: 3, thick: 4.93, gap: 7.8, sweep: 2, len: 0.72, soft: 0.18, marks: true, r0: 14, r1: 14, color: '#ffa4ce', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Flash', kind: 'flash', t0: 0.16, t1: 0.28, s0: 1, s1: 1, a0: 0.12, a1: 0, color: '#ffffff' },
    { id: 'l3', name: 'Star', kind: 'star', t0: 0.14, t1: 0.46, x: 26, y: -20, n: 6, s0: 4, s1: 22, a0: 1, a1: 0, color: '#d4b4ff', core: '#ffffff' },
    { id: 'l4', name: 'Ring', kind: 'ring', t0: 0.16, t1: 0.56, x: 26, y: -20, s0: 4, s1: 30, a0: 0.9, a1: 0, thick: 4.5, color: '#ffa4ce', core: '#ffffff' },
    { id: 'l5', name: 'Shards', kind: 'shards', t0: 0.16, t1: 0.5, x: 26, y: -20, n: 9, s0: 6, s1: 28, a0: 1, a1: 0, thick: 3.5, color: '#d4b4ff', seed: 59 },
    { id: 'l6', name: 'Sparkles', kind: 'sparkles', t0: 0.16, t1: 0.77, x: 26, y: -20, n: 6, s0: 2.8, s1: 1.6, a0: 1, a1: 0.2, spread0: 4, spread1: 26, color: '#d4b4ff', core: '#ffffff', seed: 86 },
  ],
};
