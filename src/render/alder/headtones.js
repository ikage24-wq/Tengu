// Mother Alder's head: its scale, line weight, how narrow it is drawn, and its colours, shared by head.js (her face) and
// hair.js (hair, braid, crown, ears).
export const G = 0.56;
// (fine lines: she is drawn BIGK times her base's size, so the head's lines are thinned to match)
const BIGK = 2.3;
export const LWD = 2 / (1.3 * G) / BIGK;
// (2026-11-30, the player: "alder needs a better head, seems too large and wide": her face and hair drawn this much
// narrower; index.js HS her whole head's size)
export const NX = 0.9;
export const T = {
  out: '#6a4a40',
  SK: { hi: '#fffcf4', base: '#fbefe2', sh1: '#eed2c2', sh2: '#dab0a2', deep: '#bc8c80', blush: '#f4a6ac', lip: '#e08088', lipDk: '#a04a54', mouth: '#5a2430' },
  // (a deep mossy teal-green, darker and cooler than her leaves, so hair and leaves read apart)
  HR: { hi: '#d8f0e0', lt: '#8cbc9a', base: '#4e8a6a', sh1: '#38684e', sh2: '#264c38', deep: '#183426', rim: '#c8ecd4', out: '#1c3628' },
  WOOD: { hi: '#e8c898', lt: '#b88a58', base: '#8a6038', sh: '#5e3e22', out: '#3e2614' },
  LEAF: ['#e4f6b0', '#a8d468', '#6aa840', '#447a2a'],
  BLOOM: ['#ffffff', '#ffe0ea', '#f6aac0', '#d8788e'],
  LICHEN: ['#f0f6e4', '#cfe0c0', '#a4bc98'],
  EY: { dk: '#123a2c', mid: '#2a7a5c', base: '#4ab088', lt: '#bff0d4', pupil: '#0a1c14', ring: '#0c2a20', amber: '#f0b040', gold: '#ffe8a0' },
  LASH: '#2a2a1e',
};
