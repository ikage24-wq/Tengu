// Warden Nightquill's colours (2026-12-15, split out of index.js as her body, coat, feathers and lantern were redrawn:
// index.js, limbs.js, coat.js, plumes.js). One warm dark ink round all of her now, the same as her hair's.
import { paintWith } from '../bossart/limbkit.js';

export { TAU, clamp, mix, lerp2, rgbaOf, flashed, curve, trace, soft, fine, crease, dot, glow, U, frameOf, widthAt, beside } from '../bossart/limbkit.js';

export const L = {
  ink: '#46291c',
  skin: ['#fffaf6', '#fbebe2', '#efccc2', '#d8a89e'],
  // (2026-11-29, the player: blue or purple "doesn't fit": a dark warm chocolate, darker than her hair)
  tunic: ['#8a5a42', '#5e3a2a', '#44281d', '#2a1711'],
  cream: ['#fffcf4', '#f8eedc', '#e8d6b8', '#c4a984'],
  tawny: ['#f0d4aa', '#cda276', '#9a7450', '#65462e'],
  feather: ['#f8e2bc', '#c4905a', '#8e5c34', '#623c22', '#3a2212'],
  leather: ['#d09c70', '#9a6a44', '#6c442a', '#402517'],
  brass: ['#fff2b8', '#f0c860', '#c8962c', '#7d5416'],
  wood: ['#d8ac78', '#a3744a', '#6e4828', '#3e2614'],
  lamp: ['#fffbe0', '#ffe48a', '#ffb648', '#e88a2a'],
  scale: ['#fae0a2', '#e2b66c', '#b4854a', '#7c5630'],
  claw: ['#a294a0', '#5b4b50', '#352a2e'],
};
export const INK = L.ink;
export const BIGK = 1.84;
export const LW = 2 / BIGK;
export const paint = paintWith(INK, LW);
