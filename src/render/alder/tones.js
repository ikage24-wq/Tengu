// Mother Alder's colours (2026-12-15, split out of index.js as her body, robe, arms and Heart Seed were redrawn: index.js,
// limbs.js, robe.js, seed.js). One warm bark ink round all of her.
import { paintWith } from '../bossart/limbkit.js';

export { TAU, clamp, mix, lerp2, rgbaOf, flashed, curve, trace, soft, fine, crease, dot, glow, stamp, U, frameOf, widthAt, beside } from '../bossart/limbkit.js';

export const L = {
  ink: '#4c3a34',
  skin: ['#fffcf4', '#fbefe2', '#eed2c2', '#d0a294'],
  robe: ['#fffef8', '#faf3e4', '#ebddc6', '#c9b08e'],
  inside: ['#e8dac0', '#d2bf9f', '#b39b78', '#8a7254'],
  blouse: ['#ffffff', '#fbf6ec', '#e9dcc8', '#c8b294'],
  bark: ['#bfa285', '#8c6a50', '#614735', '#3c2a1f'],
  wood: ['#e8c08a', '#b88450', '#845630', '#4c2f18'],
  leaf: ['#ecf8b4', '#b4da66', '#7cb040', '#467426'],
  fresh: ['#f6ffd0', '#cdec8a', '#92c455', '#5a8a32'],
  sage: ['#e4ecd4', '#c4d4ac', '#93ab78'],
  gauze: ['#f0f7e2', '#d3e6bb', '#aecb92', '#76975a'],
  cape: ['#dcecc8', '#a6c48c', '#7c9e64', '#4e6e40'],
  rose: ['#ffdfe6', '#f49ab2', '#d66a8a', '#9c405e'],
  moss: ['#b4d07a', '#7a9e4c', '#4c6e30'],
  bloom: ['#ffffff', '#ffe0ea', '#f6aac0', '#cf7690'],
  seed: ['#fffbe0', '#eef4a0', '#c8e26a', '#7aa03a'],
  brass: ['#fff2b8', '#f0c860', '#c8962c', '#8a5e18'],
  leafInk: '#2e5420',
  barkInk: '#33241c',
};
export const INK = L.ink;
// (drawn BIGK times her base's size, the tallest of the Hollow's three; her lines thinned to match)
export const BIGK = 2.06;
export const LW = 2 / BIGK;
export const paint = paintWith(INK, LW);
