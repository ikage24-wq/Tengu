// Where a monster's body truly is, as drawn, and how it lies down (2026-12-12, the player on a knocked-down Marimo
// lying a body's width away from its own shadow: "find others who do it like that and fix it", "make a check so it
// doesnt happen again").
//
// The old measure took the top of whatever was drawn: the Marimo's little bubble drifting up 79 px over its 25 px
// body counted as its head, so it tipped over about a point far above it and landed beside its shadow, with its
// dizzy stars and marks floating high over it. And it lay down by its box's width, not the width it's drawn: a long
// tail or a held lantern sank into the floor, a slim one floated over it.
//
// So a body is the biggest drawn shape, with every piece near it (a few px) or big in its own right (a tail or a
// held lantern its soft edges keep apart from it): a small bubble, sparkle or note drifting free over it, a petal or
// a drip on the floor apart from it, are left out. It lies down over the
// corner of that body on the side it falls to, and slides back to lie centred over its feet, where its shadow is.
// Checked on every monster from real pixels: tests/knockdown.test.js (tools/knockdown-check.html).

// The body in a picture read back from a canvas (`data`, `W` x `H` pixels, `k` pixels a world px), its feet's middle
// at pixel (`ox`, `oy`): -> { L, R, T, B, hc, hx, mx, mB } in world px from its feet, or null if nothing's drawn.
//   L, R: its left and right edges; T: its top's height over its feet; B: how high its lowest point is (0 standing
//   on them, below 0 drawn a little into the floor); hc: its head's middle (x) and hx a mark's spot over it (a
//   little toward the way it faces), from the top quarter of the body; mx: the middle of its weight (x), and mB how
//   high its broad bottom is (what it rests on), for lying it down on its shadow.
// (A pixel counts at over 55% strength: a glow or a soft shadow doesn't. Pieces are found on a grid of world
// pixels, a cell drawn if any of its pixels is; joined if they touch, corners too, or a cell apart. Then the body
// takes in every piece within NEAR cells of it, or at least a quarter the size of the biggest, till none is left.)
export function bodyFromPixels(data, W, H, ox, oy, k = 1) {
  const kk = Math.max(1, Math.round(k));
  const GW = Math.ceil(W / kk);
  const GH = Math.ceil(H / kk);
  const cell = new Uint8Array(GW * GH);
  for (let y = 0; y < H; y++) {
    const gy = ((y / kk) | 0) * GW;
    for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 140) cell[gy + ((x / kk) | 0)] = 1;
  }
  // (each piece: its cells and its box, on the grid)
  const lab = new Int32Array(GW * GH).fill(-1);
  const pieces = [];
  const stack = [];
  for (let i = 0; i < cell.length; i++) {
    if (!cell[i] || lab[i] >= 0) continue;
    const p = { n: 0, x0: GW, y0: GH, x1: -1, y1: -1, id: pieces.length };
    lab[i] = p.id;
    stack.push(i);
    while (stack.length) {
      const j = stack.pop();
      const cx = j % GW;
      const cy = (j / GW) | 0;
      p.n++;
      if (cx < p.x0) p.x0 = cx;
      if (cx > p.x1) p.x1 = cx;
      if (cy < p.y0) p.y0 = cy;
      if (cy > p.y1) p.y1 = cy;
      for (let dy = -2; dy <= 2; dy++) {
        const ny = cy + dy;
        if (ny < 0 || ny >= GH) continue;
        for (let dx = -2; dx <= 2; dx++) {
          const nx = cx + dx;
          if (nx < 0 || nx >= GW) continue;
          const q = ny * GW + nx;
          if (cell[q] && lab[q] < 0) {
            lab[q] = p.id;
            stack.push(q);
          }
        }
      }
    }
    pieces.push(p);
  }
  if (!pieces.length) return null;
  let main = pieces[0];
  for (const p of pieces) if (p.n > main.n) main = p;
  const keep = new Uint8Array(pieces.length);
  keep[main.id] = 1;
  const NEAR = 4;
  const box = { x0: main.x0, y0: main.y0, x1: main.x1, y1: main.y1 };
  for (let grew = true; grew; ) {
    grew = false;
    for (const p of pieces) {
      if (keep[p.id]) continue;
      const near = p.x0 <= box.x1 + NEAR && box.x0 <= p.x1 + NEAR && p.y0 <= box.y1 + NEAR && box.y0 <= p.y1 + NEAR;
      if (!near && p.n < main.n * 0.25) continue;
      keep[p.id] = 1;
      box.x0 = Math.min(box.x0, p.x0);
      box.y0 = Math.min(box.y0, p.y0);
      box.x1 = Math.max(box.x1, p.x1);
      box.y1 = Math.max(box.y1, p.y1);
      grew = true;
    }
  }
  // (the exact edges, from the pixels of its cells; and its weight: how many pixels each row, and where)
  let L = W;
  let R = -1;
  let top = H;
  let bottom = -1;
  const rowN = new Uint32Array(H);
  let n = 0;
  let sumX = 0;
  for (let y = 0; y < H; y++) {
    const gy = ((y / kk) | 0) * GW;
    for (let x = 0; x < W; x++) {
      if (data[(y * W + x) * 4 + 3] <= 140 || !keep[lab[gy + ((x / kk) | 0)]]) continue;
      if (x < L) L = x;
      if (x + 1 > R) R = x + 1;
      if (y < top) top = y;
      bottom = y;
      rowN[y]++;
      n++;
      sumX += x;
    }
  }
  if (R < 0) return null;
  // (its broad bottom: the lowest row at least a quarter as full as its fullest, so a paw, a wing tip or a tail
  // hanging under it isn't what it rests on)
  let most = 0;
  for (let y = top; y <= bottom; y++) if (rowN[y] > most) most = rowN[y];
  let base = bottom;
  while (base > top && rowN[base] < most * 0.25) base--;
  // (the head: the top quarter of the body)
  const cut = top + (bottom + 1 - top) * 0.25;
  let lo = W;
  let hi = -1;
  for (let y = top; y < cut; y++) {
    const gy = ((y / kk) | 0) * GW;
    for (let x = 0; x < W; x++) {
      if (data[(y * W + x) * 4 + 3] <= 140 || !keep[lab[gy + ((x / kk) | 0)]]) continue;
      if (x < lo) lo = x;
      if (x + 1 > hi) hi = x + 1;
    }
  }
  const X = (px) => (px - ox) / k;
  return {
    L: X(L),
    R: X(R),
    T: (oy - top) / k,
    B: (oy - (bottom + 1)) / k,
    hc: (X(lo) + X(hi)) / 2,
    hx: (X(lo) + X(hi)) / 2 + (X(hi) - X(lo)) * 0.2,
    mx: X(sumX / n + 0.5),
    mB: (oy - (base + 1)) / k,
  };
}

// How far a body lying as read (bodyFromPixels, in world px about its feet) must slide to lie right: its weight's
// middle over its feet (`x`), and down (`y`, up if less than 0) till its broad bottom rests on the floor, unless that
// would sink some part of it (a long tail, an arm under it) more than DIP into the floor: then it rests on that part.
// `h`: how high it then lies. (The dip a paw or a wing tip may sink in: a few px, more on a big body.)
export const dipOf = (b) => Math.max(3, 0.08 * (b.T - b.B));
export function lieFix(b) {
  const y = Math.min(b.mB, b.B + dipOf(b));
  return { x: -b.mx, y, h: b.T - y };
}

// The body as it's drawn this frame: facing left (`flip`) mirrors it; squashed or stretched (`sx`, `sy`) with it.
export function bodyAs(box, flip, sx = 1, sy = 1) {
  const L = flip ? -box.R : box.L;
  const R = flip ? -box.L : box.R;
  return { L: L * sx, R: R * sx, T: box.T * sy, B: box.B * sy };
}

// Lying down `k` of the way (0 standing, 1 down), falling the way `d` (+1: its top toward +x): rolled over the
// bottom corner of its body on that side, so it lies on the floor (never through it, never over it), and slid
// back to lie centred over its feet, where its shadow is.
//   -> [shiftX, angle, pivotX]: ctx.translate(shiftX, 0); ctx.rotate(angle); ctx.translate(-pivotX, 0)
// Down, it lies from x = -(T - B) / 2 to (T - B) / 2, as high as it was wide (R - L).
export function lieDown(box, d, k) {
  const pivot = d > 0 ? box.R : box.L;
  const slide = -(pivot + (d * (box.T + box.B)) / 2) * k;
  return [slide + pivot, d * (Math.PI / 2) * k, pivot];
}
