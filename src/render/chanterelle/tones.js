// Lady Chanterelle's colours and the small painting tools her body, clothes and props share (index.js, limbs.js,
// trug.js; 2026-12-15, split out of index.js as her limbs and trug were redrawn).
import { paintWith } from '../bossart/limbkit.js';

export { TAU, clamp, mix, lerp2, rgbaOf, flashed, curve, trace, soft, fine, crease, dot, glow, U, frameOf, widthAt } from '../bossart/limbkit.js';

export const L = {
  ink: '#86584a',
  skin: ['#fffaf4', '#fdede0', '#f2d0c0', '#dcac9a'],
  apron: ['#fffef8', '#fcf4e4', '#eedfc4', '#d2bc9c'],
  rust: ['#f08a6a', '#cc5a40', '#9a3a26'],
  glove: ['#6a6476', '#453f50', '#302b38', '#1e1a24'],
  stock: ['#5a5466', '#3a3544', '#26222e'],
  boot: ['#c48a58', '#9a6438', '#6a4024', '#3e2414'],
  willow: ['#f0cc8a', '#d4a462', '#a8743e', '#6e4622'],
  steel: ['#ffffff', '#e2e6f0', '#a8b0c4', '#6e768c'],
  cap: ['#fff0b8', '#ffd270', '#f4aa3e', '#c87a26'],
  // (2026-11-29: her forager's dungarees, moss green, so her gold hair stands out)
  moss: ['#c8d8a0', '#94ae66', '#6a8446', '#485e2e', '#2e3e1c'],
  brass: ['#fff2b8', '#f0c860', '#c8962c', '#7a5214'],
};
export const INK = L.ink;
// (drawn BIGK times her base's size; her lines thinned to match, so they're as fine on screen as the
// other bosses')
// (2026-11-29: a little smaller than the others, short and stocky; her legs 7 shorter in body.js, the rig
// drawn DROP lower so her feet stay on the ground)
export const BIGK = 1.66;
export const LW = 2 / BIGK;
export const paint = paintWith(INK, LW);
