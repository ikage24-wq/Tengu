// Block, parry: a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// block, seed 4) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_block_parry',
  name: 'Block, parry',
  dur: 0.43,
  theme: 'shared',
  group: 'combat',
  cat: 'shield',
  size: 'hit',
  loop: false,
  tags: ['combat', 'block', 'parry'],
  family: 'block',
  seed: 4,
  opts: { style: 'parry' },
  layers: [
    { id: 'l1', name: 'Blade 1', kind: 'thrust', t0: 0, t1: 0.24, x: 2, y: -22, r0: 40, s0: 20, s1: 21, a0: 1, a1: 1, fadeOut: 0.35, thick: 2.6, sweep: 2.2, len: 0.7, color: '#e2eaff', core: '#ffffff', ease: 'out' },
    { id: 'l2', name: 'Blade 2', kind: 'thrust', t0: 0, t1: 0.24, x: 2, y: -22, r0: -40, s0: 20, s1: 21, a0: 1, a1: 1, fadeOut: 0.35, thick: 2.6, sweep: 2.2, len: 0.7, color: '#e2eaff', core: '#ffffff', ease: 'out' },
    { id: 'l3', name: 'Clash', kind: 'star', t0: 0.03, t1: 0.22, x: 12, y: -22, n: 4, s0: 4, s1: 16, a0: 1, a1: 0, r1: 45, color: '#a8c8f8', core: '#ffffff' },
    { id: 'l4', name: 'Sparks', kind: 'needles', t0: 0.03, t1: 0.26, x: 12, y: -22, n: 7, s0: 8, s1: 4, a0: 1, a1: 0, spread0: 3, spread1: 22, thick: 1.8, color: '#ffe9a8', core: '#ffffff', seed: 95 },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.28, x: 12, y: -22, s0: 3, s1: 20, a0: 0.9, a1: 0, thick: 3.5, color: '#a8c8f8', core: '#ffffff' },
    { id: 'l6', name: 'Sparkles', kind: 'sparkles', t0: 0.03, t1: 0.43, x: 12, y: -22, n: 4, s0: 2.8, s1: 1.6, a0: 1, a1: 0.2, spread0: 4, spread1: 18, rise: 4, color: '#a8c8f8', core: '#ffffff', seed: 46 },
  ],
};
