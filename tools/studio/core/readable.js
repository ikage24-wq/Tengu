// The readability check (docs/studio.md, "Generators"): a piece drawn at the size the game shows it (HD, two
// canvas pixels a game pixel, ink and all) and judged by what a player can read of it there. Blobs never reach
// the player: a generator's drafts that score low aren't shown.
//   tiny      too small to read as anything
//   stringy   more holes than piece (scribbles)
//   wiry      mostly thin strokes (they shimmer as it moves)
//   flat      one tone: no light side and shade side
//   blob      a plain lump: nothing in its outline says what it is
//   melts     its colours lost against a light wall or a dark room
// Returns { score (0-100), notes: [plain words], w, h } (w, h on screen).
import { madePiece } from '../../../src/render/roompieces/made.js';
import { paramsOf } from '../../../src/render/roompieces/index.js';
import { piece, drawPiece, forgetPieces } from '../../../src/render/bossart/kit.js';

const K = 2;
let n = 0;

// The piece drawn alone at the game's size: { canvas, x, y } (its box's corner).
export function pictureOf(data, k = K) {
  const def = madePiece({ ...data, id: 'read' });
  const p = paramsOf(def, {});
  const [a, b, c, d] = def.box(p);
  const key = `read:${++n}`;
  const pc = piece(key, [a, b, c, d], (P) => def.build(P, p), { out: def.ink(p), lw: def.lw });
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.ceil((c - a) * k) + 4);
  cv.height = Math.max(1, Math.ceil((d - b) * k) + 4);
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.setTransform(k, 0, 0, k, 2 - a * k, 2 - b * k);
  drawPiece(g, pc, 'line');
  drawPiece(g, pc, 'fill');
  forgetPieces(key);
  return { canvas: cv, box: [a, b, c, d] };
}

export function readability(data) {
  // (a sky's sparkles and clouds are meant to be sparse and soft: only their size is judged)
  const sky = data.cat === 'Sky';
  const { canvas } = pictureOf(data);
  const W = canvas.width;
  const H = canvas.height;
  const px = canvas.getContext('2d').getImageData(0, 0, W, H).data;
  const mask = new Uint8Array(W * H);
  let x0 = W;
  let y0 = H;
  let x1 = -1;
  let y1 = -1;
  let count = 0;
  const lum = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (px[i + 3] < 128) continue;
      mask[y * W + x] = 1;
      count++;
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
      lum.push((0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255);
    }
  }
  const notes = [];
  let score = 100;
  if (!count) return { score: 0, notes: ['nothing shows'], w: 0, h: 0 };
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  if (Math.max(w, h) < 16) {
    score -= 25;
    notes.push('tiny: reads as a dot');
  }
  const cover = count / (w * h);
  if (cover < 0.2 && !sky) {
    score -= 20;
    notes.push('stringy: more gaps than piece');
  }
  // (what's left after a pixel is shaved off all round: thin strokes vanish)
  let inner = 0;
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (mask[i] && mask[i - 1] && mask[i + 1] && mask[i - W] && mask[i + W] && mask[i - W - 1] && mask[i - W + 1] && mask[i + W - 1] && mask[i + W + 1]) inner++;
    }
  }
  if (inner / count < 0.35 && !sky) {
    score -= 15;
    notes.push('wiry: mostly thin strokes');
  }
  const bins = [0, 0, 0, 0, 0];
  for (const v of lum) bins[Math.min(4, Math.floor(v * 5))]++;
  const groups = bins.filter((b2) => b2 / lum.length >= 0.06).length;
  if (groups <= 1 && !sky) {
    score -= 20;
    notes.push('flat: one tone, no light and shade');
  }
  if (cover > 0.86 && w / h > 0.7 && w / h < 1.4 && groups <= 2) {
    score -= 15;
    notes.push('a plain lump: give its outline something');
  }
  const mean = lum.reduce((a, v) => a + v, 0) / lum.length;
  if (Math.abs(mean - 0.84) < 0.08) {
    score -= 6;
    notes.push('pale: melts into a light wall');
  }
  if (Math.abs(mean - 0.2) < 0.08) {
    score -= 6;
    notes.push('dark: melts into a dark room');
  }
  return { score: Math.max(0, score), notes, w, h };
}
