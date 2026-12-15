// Lady Chanterelle's head: its colours and line weight, shared by her face (head.js) and her hair (hair.js).
export const G = 0.56;
// (fine lines: she is drawn BIGK times her base's size, so the head's lines are thinned to match)
const BIGK = 1.66;
export const LWD = 2 / (1.3 * G) / BIGK;

export const T = {
  out: '#7a5a4c',
  hairOut: '#7a4424',
  charOut: '#2c2632',
  SK: { hi: '#fffaf4', base: '#fdede0', sh1: '#f2d0c0', sh2: '#e2b2a0', deep: '#c88e7c', blush: '#f49a9a', lip: '#de7682', lipDk: '#9c3e4c', mouth: '#5a1e2a' },
  // (painted the way Lady Marigold's hair is, the player: "i meant marigold art style": a golden blonde close
  // to the cream she picked, with Marigold's rich range: shades deepening and warming toward rose-brown, a
  // pale gold highlight and rim)
  HR: { hi: '#fff6d4', lt: '#f8dc98', base: '#e8b860', sh1: '#c2803a', sh2: '#8e5426', deep: '#5e3018', rim: '#ffe8b8', out: '#7a4424' },
  HC: { hi: '#b6b0c6', lt: '#7c7690', base: '#565064', sh1: '#3e3948', sh2: '#2c2834', deep: '#1c1922', rim: '#a8a2bc', out: '#2a2430' },
  EY: { dk: '#4a2810', mid: '#8c5420', base: '#c8883a', lt: '#f6d08a', pupil: '#2a1206', ring: '#3a1e0a', gold: '#ffd66a' },
  LASH: '#3a2826',
  SHADOW: '#eaa492',
};
