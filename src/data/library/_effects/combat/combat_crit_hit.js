// Critical hit (hit): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// crit, seed 2) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_crit_hit',
  name: 'Critical hit (hit)',
  dur: 0.74,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'hit',
  loop: false,
  tags: ['combat', 'crit', 'hit'],
  family: 'crit',
  seed: 2,
  opts: { size: 'hit' },
  layers: [
    { id: 'l1', name: 'Flash', kind: 'flash', t0: 0, t1: 0.12, s0: 1, s1: 1, a0: 0.1, a1: 0, color: '#fffbe8' },
    { id: 'l2', name: 'Burst', kind: 'star', t0: 0, t1: 0.31, y: -22, n: 8, s0: 6, s1: 30, a0: 1, a1: 0, r1: 15, color: '#ffd66b', core: '#fffbe8' },
    { id: 'l3', name: 'Cut 1', kind: 'thrust', t0: 0, t1: 0.31, x: -18, y: -22, r0: 35, s0: 36, s1: 38, a0: 1, a1: 1, fadeOut: 0.3, thick: 4, sweep: 1.8, len: 0.7, color: '#ffb8d0', core: '#fffbe8', ease: 'out' },
    { id: 'l4', name: 'Cut 2', kind: 'thrust', t0: 0.04, t1: 0.36, x: -18, y: -22, r0: -35, s0: 36, s1: 38, a0: 1, a1: 1, fadeOut: 0.3, thick: 4, sweep: 1.8, len: 0.7, color: '#ffb8d0', core: '#fffbe8', ease: 'out' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.03, t1: 0.44, y: -22, s0: 4, s1: 30, a0: 0.95, a1: 0, thick: 5, color: '#ffd66b', core: '#fffbe8' },
    { id: 'l6', name: 'Shards', kind: 'shards', t0: 0.01, t1: 0.41, y: -22, n: 10, s0: 6, s1: 30, a0: 1, a1: 0, thick: 3.5, color: '#ffb8d0', seed: 38 },
    { id: 'l7', name: 'Stars', kind: 'icons', t0: 0.04, t1: 0.74, y: -22, n: 5, s0: 3.6, s1: 3, a0: 1, a1: 0.5, spread0: 4, spread1: 32, spin: 1, shape: 'star', colors: ['#ffd66b', '#ffb8d0', '#fff2c0'], core: '#fffbe8', seed: 34 },
    { id: 'l8', name: 'Word', kind: 'text', t0: 0.03, t1: 0.74, y: -48, dy: -8, s0: 6, s1: 11, a0: 1, a1: 1, fadeOut: 0.3, ease: 'pop', text: 'CRIT!', wave: 0, waveK: 2, color: '#ff9eb8', core: '#fff4f8' },
    { id: 'l9', name: 'Sparkles', kind: 'sparkles', t0: 0.07, t1: 0.74, y: -22, n: 7, s0: 3, s1: 1.8, a0: 1, a1: 0.2, spread0: 6, spread1: 30, rise: 6, color: '#fff2c0', core: '#ffffff', seed: 82 },
  ],
};
