// Critical hit (big): a shared effect in the art library (docs/library.md "Effects"), first drafted by ./gen.js (family
// crit, seed 2) and saved; painted by render/madefx.js. Nothing plays it until the player adds it.
export default {
  id: 'combat_crit_big',
  name: 'Critical hit (big)',
  dur: 0.95,
  theme: 'shared',
  group: 'combat',
  cat: 'impact',
  size: 'big',
  loop: false,
  tags: ['combat', 'crit', 'big'],
  family: 'crit',
  seed: 2,
  opts: { size: 'big' },
  layers: [
    { id: 'l1', name: 'Flash', kind: 'flash', t0: 0, t1: 0.15, s0: 1, s1: 1, a0: 0.16, a1: 0, color: '#fffbe8' },
    { id: 'l2', name: 'Burst', kind: 'star', t0: 0, t1: 0.4, y: -22, n: 8, s0: 8.1, s1: 40.5, a0: 1, a1: 0, r1: 15, color: '#ffd66b', core: '#fffbe8' },
    { id: 'l3', name: 'Cut 1', kind: 'thrust', t0: 0, t1: 0.4, x: -24.3, y: -22, r0: 35, s0: 48.6, s1: 51.3, a0: 1, a1: 1, fadeOut: 0.3, thick: 5.4, sweep: 1.8, len: 0.7, color: '#ffb8d0', core: '#fffbe8', ease: 'out' },
    { id: 'l4', name: 'Cut 2', kind: 'thrust', t0: 0.06, t1: 0.46, x: -24.3, y: -22, r0: -35, s0: 48.6, s1: 51.3, a0: 1, a1: 1, fadeOut: 0.3, thick: 5.4, sweep: 1.8, len: 0.7, color: '#ffb8d0', core: '#fffbe8', ease: 'out' },
    { id: 'l5', name: 'Ring', kind: 'ring', t0: 0.04, t1: 0.57, y: -22, s0: 5.4, s1: 40.5, a0: 0.95, a1: 0, thick: 6.75, color: '#ffd66b', core: '#fffbe8' },
    { id: 'l6', name: 'Shards', kind: 'shards', t0: 0.02, t1: 0.52, y: -22, n: 10, s0: 8.1, s1: 40.5, a0: 1, a1: 0, thick: 4.73, color: '#ffb8d0', seed: 38 },
    { id: 'l7', name: 'Stars', kind: 'icons', t0: 0.06, t1: 0.95, y: -22, n: 7, s0: 3.6, s1: 3, a0: 1, a1: 0.5, spread0: 4, spread1: 43.2, spin: 1, shape: 'star', colors: ['#ffd66b', '#ffb8d0', '#fff2c0'], core: '#fffbe8', seed: 34 },
    { id: 'l8', name: 'Word', kind: 'text', t0: 0.04, t1: 0.95, y: -57.1, dy: -8, s0: 6, s1: 11.7, a0: 1, a1: 1, fadeOut: 0.3, ease: 'pop', text: 'CRIT!', wave: 2, waveK: 2, color: '#ff9eb8', core: '#fff4f8' },
    { id: 'l9', name: 'Second ring', kind: 'ring', t0: 0.15, t1: 0.81, y: -22, s0: 8.1, s1: 54, a0: 0.75, a1: 0, thick: 5.4, color: '#ffb8d0', core: '#fffbe8' },
    { id: 'l10', name: 'Sparkles', kind: 'sparkles', t0: 0.1, t1: 0.95, y: -22, n: 7, s0: 3, s1: 1.8, a0: 1, a1: 0.2, spread0: 6, spread1: 40.5, rise: 6, color: '#fff2c0', core: '#ffffff', seed: 82 },
  ],
};
