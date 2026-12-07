// Shapes that don't sit right in painted art. The player, 2026-12-06, sent two close-ups from the Glade: the royal
// box's two boughs crossing in an X over the trunk instead of growing out of it, and the stage's foot running out in a
// thin flat point over the pit's bank stone, the stone poking out from under it. "I dont want stuff to happen like
// this, make a check for this, so it pops out like this", and "I also mean props that looks unmerged and out of place".
//
// What's judged is what's left SHOWING of each shape once everything drawn after it is on top: inside a painted piece
// (src/render/bossart/kit.js) each outlined shape under the shapes after it, and on the map each placed piece under the
// pieces drawn after it. Along what shows of each one, how much of a small square round every edge point is inside it:
//   a thin point   almost nothing inside: a sliver, a spike, a pointed tail, the cut-off end of something crossed
//   a pinch        almost all inside: a deep V, two limbs crossing, two parts squeezed together
//   half buried    a prop (on the map) mostly hidden under another one, a scrap of it poking out: it looks stuck there
//   a seam         (on the map) two pieces of the same stuff laid one over the other, each with its own outline: not merged
// Measured at two sizes, so a small leaf's round tip isn't a spike and a wide soft dip isn't a pinch. Each one found
// comes back with a close-up, ringed, at 4x: it "pops out" like the player's own pictures.
//   tipsOf(pc)                 inside one piece:  [{ key, kind, x, y (the piece's units), f, crop }]
//   placedTips(log, W, H)      on the map (kit.js PIECE_LOG while drawing it): [{ key, kind, x, y (world), f, crop }]
//   tipsSheet(found)           one picture of every close-up, numbered
// Used by the studio's check (core/checks.js, 'tips') and the field stage (tools/field-stage.html tipProbe).
import { Painter, pieceArt, PIECE_LOG } from '../../../src/render/bossart/kit.js';
import { drawSceneBack, drawSceneFront } from '../../../src/render/scenery.js';
import { drawStreet } from '../../../src/render/town.js';
import { surfacesOf } from '../../../src/world/physics.js';

const R0 = 1.5; // the tiny square's half size (units): a blunt end of a thin rail is half full there, a point isn't
const R1 = 5; // the small square's half size (units)
const R2 = 11; // the wide one
const TIP = [0.12, 0.2, 0.34]; // at most this much inside (small, wide, tiny): a thin point
const PINCH = [0.9, 0.82]; // at least this much inside: a V cut in
const MIN_AREA = 120; // what shows of a shape must be at least this big (units²) to be judged
const BURIED = 0.45; // a placed prop with less than this much of it showing, and more than a scrap
const ZOOM = 4;
const CROP = 26; // units either side of the spot in its close-up

const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
};
// labels as colours: every channel 8 mod 16, so a blend at an anti-aliased edge (no label) is told apart
const colourOf = (i) => `rgb(${(i & 15) * 16 + 8},${((i >> 4) & 15) * 16 + 8},${((i >> 8) & 15) * 16 + 8})`;
function labelsOf(g, W, H, at = null) {
  if (at) [W, H] = [at.w, at.h];
  const d = g.getImageData(at?.x ?? 0, at?.y ?? 0, W, H).data;
  const lab = new Int32Array(W * H);
  for (let i = 0, j = 0; i < lab.length; i++, j += 4) {
    if (d[j + 3] < 250) continue;
    const r = d[j], gg = d[j + 1], b = d[j + 2];
    if ((r & 15) !== 8 || (gg & 15) !== 8 || (b & 15) !== 8) continue;
    lab[i] = (r >> 4) | ((gg >> 4) << 4) | ((b >> 4) << 8);
  }
  return lab;
}

// Every label's showing parts judged (each separate visible piece of it on its own; scraps too small to see
// skipped): thin points and pinches along its edge. `K` pixels to a unit. `boxes`: each label's whole showing area.
function judge(lab, W, H, K, { max = 6, skip = () => false } = {}) {
  const comp = new Int32Array(W * H);
  const parts = [];
  const boxes = new Map();
  const stack = new Int32Array(W * H);
  for (let s0 = 0; s0 < lab.length; s0++) {
    const l = lab[s0];
    if (!l || comp[s0]) continue;
    const id = parts.length + 1;
    const p = { l, id, x0: W, y0: H, x1: 0, y1: 0, n: 0 };
    let top = 0;
    stack[top++] = s0;
    comp[s0] = id;
    while (top) {
      const i = stack[--top];
      const x = i % W, y = (i - x) / W;
      p.n++;
      if (x < p.x0) p.x0 = x;
      if (x > p.x1) p.x1 = x;
      if (y < p.y0) p.y0 = y;
      if (y > p.y1) p.y1 = y;
      if (x > 0 && !comp[i - 1] && lab[i - 1] === l) (comp[i - 1] = id), (stack[top++] = i - 1);
      if (x < W - 1 && !comp[i + 1] && lab[i + 1] === l) (comp[i + 1] = id), (stack[top++] = i + 1);
      if (y > 0 && !comp[i - W] && lab[i - W] === l) (comp[i - W] = id), (stack[top++] = i - W);
      if (y < H - 1 && !comp[i + W] && lab[i + W] === l) (comp[i + W] = id), (stack[top++] = i + W);
    }
    parts.push(p);
    const b = boxes.get(l);
    if (!b) boxes.set(l, { x0: p.x0, y0: p.y0, x1: p.x1, y1: p.y1, n: p.n });
    else Object.assign(b, { x0: Math.min(b.x0, p.x0), y0: Math.min(b.y0, p.y0), x1: Math.max(b.x1, p.x1), y1: Math.max(b.y1, p.y1), n: b.n + p.n });
  }
  const r0 = Math.max(1, Math.round(R0 * K));
  const r1 = Math.round(R1 * K);
  const r2 = Math.round(R2 * K);
  const hits = [];
  for (const p of parts) {
    if (p.n < MIN_AREA * K * K || skip(p.l)) continue;
    // its own little mask (with room round it), a summed-area table over it
    const ox = p.x0 - r2 - 1, oy = p.y0 - r2 - 1;
    const w = p.x1 - p.x0 + 2 * r2 + 3, h = p.y1 - p.y0 + 2 * r2 + 3;
    const S = new Int32Array((w + 1) * (h + 1));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      let row = 0;
      const gy = y + oy;
      for (let x = 0; x < w; x++) {
        const gx = x + ox;
        const v = gx >= 0 && gy >= 0 && gx < W && gy < H && comp[gy * W + gx] === p.id ? 1 : 0;
        m[y * w + x] = v;
        row += v;
        S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + row;
      }
    }
    const frac = (x, y, r) => {
      const a = Math.max(0, x - r), bb = Math.max(0, y - r), c = Math.min(w, x + r + 1), d = Math.min(h, y + r + 1);
      return (S[d * (w + 1) + c] - S[bb * (w + 1) + c] - S[d * (w + 1) + a] + S[bb * (w + 1) + a]) / ((2 * r + 1) * (2 * r + 1));
    };
    // (a pinch is only counted where the part, with hairline cuts through it closed up, still pinches: a thread or a
    // thin stick lying over a shape isn't two shapes squeezed together)
    const closed = closeUp1(m, w, h, Math.max(1, Math.round(K * 1.5)));
    for (let y = r2 + 1; y < h - r2 - 1; y++) for (let x = r2 + 1; x < w - r2 - 1; x++) {
      const i = y * w + x;
      if (!m[i] || (m[i - 1] && m[i + 1] && m[i - w] && m[i + w])) continue;
      const f1 = frac(x, y, r1);
      if (f1 > TIP[0] && f1 < PINCH[0]) continue;
      if (f1 >= PINCH[0] && !closed.edge(x, y)) continue;
      const f2 = frac(x, y, r2);
      if (f1 <= TIP[0] && f2 <= TIP[1] && frac(x, y, r0) <= TIP[2]) hits.push({ l: p.l, x: x + ox, y: y + oy, kind: 'tip', f: f1, bad: TIP[0] - f1 });
      else if (f1 >= PINCH[0] && f2 >= PINCH[1]) hits.push({ l: p.l, x: x + ox, y: y + oy, kind: 'pinch', f: f1, bad: f1 - PINCH[0] });
    }
  }
  return { hits: worst(hits, 12 * K, max), boxes };
}
// The mask closed (grown by `r` then shrunk by `r`), looked at only where asked: `edge(x, y)` is whether (x, y) is
// still on its edge then.
function closeUp1(m, w, h, r) {
  const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x];
  const grown = (x, y) => {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (at(x + dx, y + dy)) return true;
    return false;
  };
  const closed = (x, y) => {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (!grown(x + dx, y + dy)) return false;
    return true;
  };
  return { edge: (x, y) => closed(x, y) && !(closed(x - 1, y) && closed(x + 1, y) && closed(x, y - 1) && closed(x, y + 1)) };
}
// the worst of each spot (nothing else close to it)
function worst(hits, gap, max) {
  hits.sort((a, b) => b.bad - a.bad);
  const keep = [];
  for (const h of hits) {
    if (keep.length >= max) break;
    if (keep.some((k) => Math.hypot(k.x - h.x, k.y - h.y) < gap)) continue;
    keep.push(h);
  }
  return keep;
}

// ---------- inside one piece ----------
export function tipsOf(pc, { max = 6, K = 3 } = {}) {
  const P = new Painter({ out: pc.out, lw: pc.lw });
  pc.build(P);
  const M = R2 + 2;
  // (a piece drawn at a `scale` is looked at in its own built units; where a tip is, is told at the drawn size)
  const sc = pc.scale ?? 1;
  const [x0, y0, x1, y1] = [pc.box[0] / sc - M, pc.box[1] / sc - M, pc.box[2] / sc + M, pc.box[3] / sc + M];
  const W = Math.ceil((x1 - x0) * K);
  const H = Math.ceil((y1 - y0) * K);
  if (W < 8 || H < 8 || W * H > 16e6) return [];
  const shapes = P.items.filter((it) => it.line && it.path);
  if (!shapes.length || shapes.length > 4000) return [];
  // the fills in drawing order, each in its own label (what shows of each one; the outlines are only its edge)
  const c = canvas(W, H);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.setTransform(K, 0, 0, K, -x0 * K, -y0 * K);
  // (shapes painted with the very same paint are one shape to the eye: a trunk and the boughs grown out of it)
  const paints = new Map();
  shapes.forEach((it, i) => {
    const id = paints.get(it.fill) ?? paints.size + 1;
    paints.set(it.fill, id);
    g.save();
    if (it.clip) for (const cl of [].concat(it.clip)) g.clip(cl);
    g.fillStyle = colourOf(id);
    g.fill(it.path, it.rule ?? 'nonzero');
    g.restore();
  });
  const { hits } = judge(labelsOf(g, W, H), W, H, K, { max });
  return hits.map((h) => {
    const x = x0 + h.x / K;
    const y = y0 + h.y / K;
    return { key: pc.key, kind: h.kind, x: Math.round(x * sc), y: Math.round(y * sc), f: +h.f.toFixed(2), crop: closeUp((g2) => P.paint(g2, ZOOM, 'both'), x, y) };
  });
}

// ---------- on the map: each placed piece under the ones drawn after it ----------
// The whole map drawn in one frame (so everything's in its true drawing order), every piece noted with where it went.
// `hero`: what the street pass is told (the story's state). { log, W, H }
export function logMap(map, t, hero = {}) {
  const W = Math.ceil(map.width ?? 640);
  const H = Math.ceil((map.height ?? (map.groundY ?? 360) + 120) + 160);
  const c = canvas(W, H);
  const g = c.getContext('2d');
  const cam = { x: 0, y: 0 };
  PIECE_LOG.list = [];
  PIECE_LOG.on = true;
  try {
    drawSceneBack(g, map, cam, W, H, t, null, () => drawStreet(g, map, cam, W, t, hero), null);
    drawSceneFront(g, map, cam, W, H, t);
  } finally {
    PIECE_LOG.on = false;
  }
  const log = PIECE_LOG.list;
  PIECE_LOG.list = [];
  return { log, W, H };
}
// (left out by default: far views and the views through doorways, drawn clipped)
export const NOT_PLACED = /:(far|mid|near|back|peek)\b/; // (whole words: a farmgate is no far view)
// `log`: kit.js PIECE_LOG.list from drawing the map's art once at a 1:1 world transform (`W` × `H` units);
// `ignore(pc)`: pieces left out (the ground itself, far views).
export function placedTips(log, W, H, { max = 30, ignore = (pc) => NOT_PLACED.test(pc.key) } = {}) {
  const K = 1;
  // (the same piece at the same place once: drawn again for another tile of the picture)
  const seen = new Set();
  const list = [];
  for (const e of log) {
    if (ignore(e.pc) || e.a < 0.5) continue;
    const m = e.m;
    const id = `${e.pc.key}|${m.a.toFixed(3)},${m.b.toFixed(3)},${m.e.toFixed(1)},${m.f.toFixed(1)}`;
    if (seen.has(id)) continue;
    seen.add(id);
    list.push(e);
  }
  if (!list.length || list.length > 4000) return [];
  const c = canvas(W * K, H * K);
  const g = c.getContext('2d', { willReadFrequently: true });
  const tmp = canvas(8, 8);
  const stuck = [];
  const seams = [];
  const one = canvas(8, 8);
  // (and what's drawn so far in its own colours, for the seams)
  const cc = canvas(W * K, H * K);
  const cg = cc.getContext('2d', { willReadFrequently: true });
  const oc = canvas(8, 8);
  const putArt = (gg, e, dx, dy) => {
    const a = pieceArt(e.pc, 1.5);
    gg.save();
    gg.setTransform(e.m.a * K, e.m.b * K, e.m.c * K, e.m.d * K, e.m.e * K - dx, e.m.f * K - dy);
    if (e.rows) {
      gg.beginPath();
      gg.rect(-1e5, Math.min(...e.rows), 2e5, Math.abs(e.rows[1] - e.rows[0]));
      gg.clip();
    }
    if (a.line) gg.drawImage(a.line, a.x, a.y, a.w, a.h);
    if (a.fill) gg.drawImage(a.fill, a.x, a.y, a.w, a.h);
    gg.restore();
  };
  list.forEach((e, i) => {
    const art = pieceArt(e.pc, 1.5);
    // each piece as one solid shape in its own label colour, where it was drawn
    const src = art.fill;
    if (!src) return;
    tmp.width = src.width;
    tmp.height = src.height;
    const t = tmp.getContext('2d');
    t.drawImage(src, 0, 0);
    t.globalCompositeOperation = 'source-in';
    t.fillStyle = colourOf(i + 1);
    t.fillRect(0, 0, tmp.width, tmp.height);
    const put = (gg, dx, dy) => {
      gg.save();
      gg.setTransform(e.m.a * K, e.m.b * K, e.m.c * K, e.m.d * K, e.m.e * K - dx, e.m.f * K - dy);
      if (e.rows) {
        gg.beginPath();
        gg.rect(-1e5, Math.min(...e.rows), 2e5, Math.abs(e.rows[1] - e.rows[0]));
        gg.clip();
      }
      gg.drawImage(tmp, art.x, art.y, art.w, art.h);
      gg.restore();
    };
    // stuck on: what it lies over, looked at before it's drawn (its box on the map)
    const corners = [[art.x, art.y], [art.x + art.w, art.y], [art.x, art.y + art.h], [art.x + art.w, art.y + art.h]].map(([x, y]) => [e.m.a * x + e.m.c * y + e.m.e, e.m.b * x + e.m.d * y + e.m.f]);
    const bx0 = Math.max(0, Math.floor(Math.min(...corners.map((q) => q[0])) * K));
    const by0 = Math.max(0, Math.floor(Math.min(...corners.map((q) => q[1])) * K));
    const bx1 = Math.min(W * K, Math.ceil(Math.max(...corners.map((q) => q[0])) * K));
    const by1 = Math.min(H * K, Math.ceil(Math.max(...corners.map((q) => q[1])) * K));
    if (bx1 - bx0 > 2 && by1 - by0 > 2 && (bx1 - bx0) * (by1 - by0) < 4e6) {
      const under = labelsOf(g, 0, 0, { x: bx0, y: by0, w: bx1 - bx0, h: by1 - by0 });
      one.width = bx1 - bx0;
      one.height = by1 - by0;
      const og = one.getContext('2d');
      put(og, bx0, by0);
      const od = og.getImageData(0, 0, one.width, one.height).data;
      const f = stuckOn(under, od, one.width, one.height, K, (l) => family(list[l - 1].pc) === family(e.pc), (l) => family(list[l - 1].pc));
      if (f) stuck.push({ l: i + 1, over: f.over, x: bx0 + f.x, y: by0 + f.y, kind: 'stuck', f: f.depth, bad: f.len, edge: f.edge.map((q) => [bx0 + (q % one.width), by0 + Math.floor(q / one.width)]) });
      // a seam: the same stuff each side of its edge where it lies over another
      const ucol = cg.getImageData(bx0, by0, one.width, one.height).data;
      oc.width = one.width;
      oc.height = one.height;
      const ocg = oc.getContext('2d', { willReadFrequently: true });
      putArt(ocg, e, bx0, by0);
      const ocol = ocg.getImageData(0, 0, oc.width, oc.height).data;
      const sm = seamOf(under, od, ucol, ocol, one.width, one.height, (l) => family(list[l - 1].pc) === family(e.pc));
      if (sm) seams.push({ l: i + 1, over: sm.over, x: bx0 + sm.x, y: by0 + sm.y, kind: 'seam', f: sm.f, bad: sm.like, edge: sm.edge.map((q) => [bx0 + (q % one.width), by0 + Math.floor(q / one.width)]) });
    }
    put(g, 0, 0);
    putArt(cg, e, 0, 0);
  });
  const lab = labelsOf(g, W * K, H * K);
  // (a stuck-on end that the pieces after it cover up doesn't show: a bough's end tucked under the box it holds)
  // (an edge pixel is soft, so it counts as showing when its piece's own solid colour is within two pixels of it)
  const near = (x, y, l) => {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < W * K && yy < H * K && lab[yy * W * K + xx] === l) return true;
    }
    return false;
  };
  const seenStuck = stuck.filter((s) => s.edge.filter(([x, y]) => near(x, y, s.l)).length >= s.edge.length * STUCK.shows);
  // (a seam counts where it still shows once everything after it is drawn: one between two pieces both behind a third
  // doesn't)
  const seenSeams = seams.filter((s) => s.edge.filter(([x, y]) => near(x, y, s.l)).length >= SEAM_EDGE * K);
  const judged = judge(lab, W * K, H * K, K, { max: max * 2 });
  const boxes = judged.boxes;
  // (a point counts only on the piece's own outlined shapes: its plain strokes, grass blades, reeds, threads, are
  // drawn thin on purpose)
  const shapes = new Map();
  const probe = canvas(1, 1).getContext('2d');
  probe.lineWidth = 3;
  const onShape = (e, x, y) => {
    let P = shapes.get(e.pc);
    if (!P) {
      P = new Painter({ out: e.pc.out, lw: e.pc.lw });
      e.pc.build(P);
      shapes.set(e.pc, P);
    }
    const m = e.m;
    const det = m.a * m.d - m.b * m.c || 1;
    const dx = x - m.e;
    const dy = y - m.f;
    const lx = (m.d * dx - m.c * dy) / det;
    const ly = (-m.b * dx + m.a * dy) / det;
    return P.items.some((it) => it.line && it.path && (probe.isPointInPath(it.path, lx, ly) || probe.isPointInStroke(it.path, lx, ly)));
  };
  // (and never along a planted piece's cut: that straight edge goes into its floor, it isn't one of its own)
  const atCut = (e, y) => e.rows && Math.abs(e.m.d * Math.max(...e.rows) + e.m.f - y) < 3;
  const hits = judged.hits.filter((h) => !atCut(list[h.l - 1], h.y / K) && (h.kind !== 'tip' || onShape(list[h.l - 1], h.x / K, h.y / K))).slice(0, max);
  // half buried: a prop that would show much more of itself on its own than it does under the ones after it
  const buried = [];
  const whole = new Map();
  list.forEach((e, i) => {
    const b = boxes.get(i + 1);
    if (!b || b.n < MIN_AREA) return;
    const art = pieceArt(e.pc, 1.5);
    const own = whole.get(e.pc) ?? alphaArea(art);
    whole.set(e.pc, own);
    const scale = Math.abs(e.m.a * e.m.d - e.m.b * e.m.c);
    const share = b.n / Math.max(1, own * scale);
    // (only props: something small enough to be a thing set down, not a wall, a strip of ground or a tree)
    const fill = own / Math.max(1, art.w * art.h);
    if (own * scale < 9000 && fill > 0.25 && share < BURIED && share > 0.08) buried.push({ l: i + 1, x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, kind: 'buried', f: share, bad: BURIED - share });
  });
  const art = (g2) => {
    for (const e of list) {
      const a = pieceArt(e.pc, 3);
      g2.save();
      g2.transform(e.m.a, e.m.b, e.m.c, e.m.d, e.m.e, e.m.f);
      // (planted ones cut where they were cut)
      if (e.rows) {
        g2.beginPath();
        g2.rect(-1e5, Math.min(...e.rows), 2e5, Math.abs(e.rows[1] - e.rows[0]));
        g2.clip();
      }
      if (a.line) g2.drawImage(a.line, a.x, a.y, a.w, a.h);
      if (a.fill) g2.drawImage(a.fill, a.x, a.y, a.w, a.h);
      g2.restore();
    }
  };
  return [...worst(seenStuck, 30, 12), ...worst(seenSeams, 30, 12), ...hits, ...worst(buried, 30, 12)].map((h) => ({ key: list[h.l - 1].pc.key + (h.over ? ' on ' + list[h.over - 1].pc.key : ''), kind: h.kind, x: Math.round(h.x / K), y: Math.round(h.y / K), f: +h.f.toFixed(2), crop: closeUp(art, h.x / K, h.y / K) }));
}
// ---------- set down, not planted ----------
// The player, 2026-12-06, a close-up of the Glade's box office: "stuff just seems placed there like this with its down
// outline looks out of place". A prop standing on a floor whose own bottom outline shows along that floor looks pasted
// on, like a cut-out set down on the grass. Planted, it's cut at the floor line (kit.js drawPieceRows, the painters'
// plant()), its body running on below it: no bottom outline, it stands in its floor. Every outlined piece whose lowest
// drawn edge, wider than a stem, lies along a floor (the ground or a platform) and isn't cut there is one.
const SIT_BAND = [-1.5, 5]; // its bottom this far above .. below a floor's line (units)
const SIT_WIDE = 6; // a bottom at least this wide (units): a thin stem's or a rope's end is not a bottom
const SUNK_DEPTH = 40; // its end down to this far into the ground's earth (units), drawn over it: sunk, not planted
const GROUNDISH = /:(ground|earth|soil|land|lane|floor)\b/; // (the ground's own strips: a lane of cobbles is the floor)
const SUNK_RISE = 6; // its top at least this far above the floor's line (units): it stands up out of the floor (a mat or a
// puddle lying flat on the floor's lip is a mark on it, not a thing standing in it)
const SUNK_PROP = 60000; // units² of box, at most: a prop, not a wall or a tile of a face that runs on behind the ground
const bottoms = new WeakMap();
// the lowest drawn row of a piece's outline art and how wide it runs there: { y (units), x0, x1 }
function bottomOf(pc) {
  let b = bottoms.get(pc);
  if (b !== undefined) return b;
  const art = pieceArt(pc, 1.5);
  b = null;
  if (art.line && art.line.width && art.line.height) {
    const c = art.line;
    const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data;
    const low = new Int32Array(c.width).fill(-1);
    for (let x = 0; x < c.width; x++) for (let y = c.height - 1; y >= 0; y--) if (d[(y * c.width + x) * 4 + 3] > 60) { low[x] = y; break; }
    const most = Math.max(...low);
    const k = c.height / art.h;
    if (most >= 0) {
      let x0 = c.width;
      let x1 = -1;
      for (let x = 0; x < c.width; x++) if (low[x] >= most - 2 * k) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
      // (and its top over those columns: how far it stands up; and the columns its bottom is drawn in: an arch's two
      // feet, not the gap between them)
      let top = c.height;
      const cols = [];
      for (let x = x0; x <= x1; x++) {
        if (low[x] >= most - 2 * k) cols.push(art.x + (x + 0.5) / k);
        for (let y = 0; y < c.height; y++) if (d[(y * c.width + x) * 4 + 3] > 60) { top = Math.min(top, y); break; }
      }
      b = { y: art.y + (most + 1) / k, x0: art.x + x0 / k, x1: art.x + (x1 + 1) / k, top: art.y + top / k, cols };
    }
  }
  bottoms.set(pc, b);
  return b;
}
// Does the world point (x, y) still show once everything drawn after log entry `i` is laid over it? (Each later piece's
// own art at that point, its cut if it's planted, its alpha: what's left of the view through them all.)
const artPixels = new WeakMap();
function alphaIn(c, px, py) {
  if (!c || px < 0 || py < 0 || px >= c.width || py >= c.height) return 0;
  let d = artPixels.get(c);
  if (!d) {
    d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data;
    artPixels.set(c, d);
  }
  return d[(py * c.width + px) * 4 + 3] / 255;
}
function showsAt(log, i, x, y) {
  let see = 1;
  for (let j = i + 1; j < log.length && see > 0.15; j++) {
    const e = log[j];
    if (e.a < 0.05) continue;
    const m = e.m;
    const det = m.a * m.d - m.b * m.c;
    if (!det) continue;
    const dx = x - m.e;
    const dy = y - m.f;
    const lx = (m.d * dx - m.c * dy) / det;
    const ly = (-m.b * dx + m.a * dy) / det;
    const [x0, y0, x1, y1] = e.pc.box;
    if (lx < x0 - 4 || lx > x1 + 4 || ly < y0 - 4 || ly > y1 + 4) continue;
    if (e.rows && (ly < Math.min(...e.rows) || ly > Math.max(...e.rows))) continue;
    const a = pieceArt(e.pc, 1.5);
    const c = a.fill ?? a.line;
    if (!c) continue;
    const px = Math.floor(((lx - a.x) / a.w) * c.width);
    const py = Math.floor(((ly - a.y) / a.h) * c.height);
    const o = Math.max(alphaIn(a.fill, px, py), alphaIn(a.line, px, py)) * Math.min(1, e.a);
    see *= 1 - o;
  }
  return see > 0.15;
}
export function sitsOn(log, map, { max = 24, ignore = (pc) => NOT_PLACED.test(pc.key) } = {}) {
  const floors = surfacesOf(map);
  const seen = new Set();
  const out = [];
  for (let i = 0; i < log.length; i++) {
    const e = log[i];
    if (ignore(e.pc) || e.a < 0.5 || !(e.pc.lw > 0)) continue;
    const m = e.m;
    // (upright only: a thing swung or turned over isn't standing on anything)
    if (Math.abs(m.b) > 0.25 || m.d <= 0) continue;
    const b = bottomOf(e.pc);
    if (!b || (b.x1 - b.x0) * Math.abs(m.a) < SIT_WIDE) continue;
    // planted: by its painter (drawn cut off above its own bottom) or by the kit on its own (kit.js GROUND)
    if (e.planted || (e.rows && Math.max(...e.rows) < b.y - 0.5)) continue;
    const lx = (b.x0 + b.x1) / 2;
    const x = m.a * lx + m.c * b.y + m.e;
    const y = m.b * lx + m.d * b.y + m.f;
    const on = floors.find((f) => x >= f.x1 && x <= f.x2 && y - f.yAt(x) >= SIT_BAND[0] && y - f.yAt(x) <= SIT_BAND[1]);
    // sunk: its end pushed down into the earth but drawn whole over it, so the end shows on the ground's face (the
    // player 2026-12-07, the Tea Terraces' straw standing on the iced pond's bed, its flat end over the bed's pebbles:
    // "not merged"; water over it is no excuse). Only the ground's earth (a ledge has air under it: a lantern hangs
    // there) and only props (a wall or a tile of the mountain's face runs on behind the ground).
    const sunk = !on && floors.find((f) => f.ground && x >= f.x1 && x <= f.x2 && y - f.yAt(x) > SIT_BAND[1] && y - f.yAt(x) <= SUNK_DEPTH);
    if (sunk) {
      // (the ground's own strips aren't things standing on it)
      if (GROUNDISH.test(e.pc.key)) continue;
      if (sunk.yAt(x) - (m.b * lx + m.d * b.top + m.f) < SUNK_RISE) continue;
      const art = pieceArt(e.pc, 1.5);
      if (art.w * art.h * Math.abs(m.a * m.d) > SUNK_PROP) continue;
      // (and only where its end still shows once everything after it is drawn: a house's foot behind the kerb or the
      // grass drawn in front of it is hidden, fine; see-through water over it hides nothing)
      const pts = [0.1, 0.3, 0.5, 0.7, 0.9].map((u) => {
        const px = b.cols[Math.min(b.cols.length - 1, Math.floor(u * b.cols.length))];
        const py = b.y - 1.5;
        return [m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f];
      });
      if (pts.filter(([px, py]) => showsAt(log, i, px, py)).length < 2) continue;
    }
    if (!on && !sunk) continue;
    const id = `${e.pc.key}|${Math.round(x)},${Math.round(y)}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ key: e.pc.key, kind: on ? 'sits' : 'sunk', x: Math.round(x), y: Math.round(y), f: +((b.x1 - b.x0) * Math.abs(m.a)).toFixed(1) });
    if (out.length >= max) break;
  }
  // each with its close-up, everything drawn as it was
  const art = (g2) => {
    for (const e of log) {
      const a = pieceArt(e.pc, 3);
      g2.save();
      g2.transform(e.m.a, e.m.b, e.m.c, e.m.d, e.m.e, e.m.f);
      if (e.rows) {
        g2.beginPath();
        g2.rect(-1e5, Math.min(...e.rows), 2e5, Math.abs(e.rows[1] - e.rows[0]));
        g2.clip();
      }
      if (a.line) g2.drawImage(a.line, a.x, a.y, a.w, a.h);
      if (a.fill) g2.drawImage(a.fill, a.x, a.y, a.w, a.h);
      g2.restore();
    }
  };
  if (typeof document !== 'undefined') for (const f of out) f.crop = closeUp(art, f.x, f.y);
  return out;
}

// A piece (its mask `od`, RGBA) set over what's drawn already (`under`, labels), in the same box: is it stuck onto one
// of them, not grown out of it? It is when it lies over that one by a thick end (not a thin stem or a thread, not a
// sliver along a floor) with its own edge showing across it, while most of it is outside that one (a door set into a
// trunk or a sign on a wall is inside what it's on: fine). The bough's end sitting on the trunk's top, the stage's
// foot lying over the pit's bank stone.
const STUCK_DEPTH = 5; // units it reaches into the other, at least (thicker than this all the way)
const STUCK_EDGE = 10; // units of its own edge showing over the other, at least
// (how far past the overlap's box the other must show, and on how much of that side)
// (and how much of its edge over the other must still show once everything after it is drawn); tunable live
export const STUCK = { past: 4, side: 0.3, shows: 0.5, sides: 3 };
// (`same(l)`: what's under is of its own kind, a strip of the same ground; `fam(l)`: the kind, so a thing lying over
// two strips of one ground is over one ground)
// (a piece may name its own family: a tree's trunk and its crown are one tree, its boughs in front of its own leaves)
const family = (pc) => pc.family ?? pc.key.split(':').slice(0, 2).join(':');
function stuckOn(under, od, w, h, K, same = () => false, fam = (l) => l) {
  const mine = (x, y) => x >= 0 && y >= 0 && x < w && y < h && od[(y * w + x) * 4 + 3] > 127;
  const byLabel = new Map();
  let n = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!mine(x, y)) continue;
    n++;
    const l = under[y * w + x];
    if (l && !same(l)) byLabel.set(l, (byLabel.get(l) ?? 0) + 1);
  }
  const byFam = new Map();
  for (const [l, a] of byLabel) byFam.set(fam(l), (byFam.get(fam(l)) ?? 0) + a);
  const r = Math.round((STUCK_DEPTH / 2) * K);
  let best = null;
  for (const [l, area] of byLabel) {
    if (area < 40 * K * K || n - byFam.get(fam(l)) < n * 0.5) continue;
    const both = (x, y) => mine(x, y) && under[y * w + x] === l;
    // thick enough: pixels of the overlap whose whole square of half size r is overlap
    let thick = 0, sx = 0, sy = 0;
    for (let y = r; y < h - r; y += 2) for (let x = r; x < w - r; x += 2) {
      if (!both(x, y) || !both(x - r, y - r) || !both(x + r, y - r) || !both(x - r, y + r) || !both(x + r, y + r) || !both(x, y - r) || !both(x, y + r) || !both(x - r, y) || !both(x + r, y)) continue;
      thick++;
      sx += x;
      sy += y;
    }
    if (thick < 4) continue;
    // its own edge across the other: its edge pixels lying over the other, with the other on their far side
    // (and an END in it: its edge over the other faces at least three ways, a cap, not one long side lying along it as
    // a post stands in front of a curtain)
    let len = 0;
    const edge = [];
    const ways = [0, 0, 0, 0];
    const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      if (!both(x, y)) continue;
      let on = false;
      DIRS.forEach(([dx, dy], k) => {
        if (!mine(x + dx, y + dy) && under[(y + dy) * w + x + dx] === l) {
          ways[k]++;
          on = true;
        }
      });
      if (on) {
        len++;
        edge.push(y * w + x);
      }
    }
    if (len < STUCK_EDGE * K || ways.filter((v) => v >= 3 * K).length < 3) continue;
    // and the other really round it: showing past the overlap on three sides at least (a bough's end sitting on a
    // trunk), not hung from under it (a curtain whose top tucks behind its valance, a post in front of it)
    let bx0 = w, by0 = h, bx1 = -1, by1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (both(x, y)) {
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    }
    const past = STUCK.past * K;
    const shows = (x, y) => x >= 0 && y >= 0 && x < w && y < h && !mine(x, y) && under[y * w + x] === l;
    const share = (pts) => pts.filter(([x, y]) => shows(x, y)).length / Math.max(1, pts.length);
    const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
    const sides = [
      share(span(by0, by1).map((y) => [bx0 - past, y])),
      share(span(by0, by1).map((y) => [bx1 + past, y])),
      share(span(bx0, bx1).map((x) => [x, by0 - past])),
      share(span(bx0, bx1).map((x) => [x, by1 + past])),
    ].filter((f) => f >= STUCK.side).length;
    if (sides < STUCK.sides) continue;
    if (!best || len > best.len) best = { over: l, x: Math.round(sx / thick), y: Math.round(sy / thick), depth: +(thick / Math.max(1, area / 4)).toFixed(2), len: len / K, edge };
  }
  return best;
}
// ---------- two of the same stuff, an outline between ----------
// The player, 2026-12-07, a close-up of the Fox Shrine's stair top lying over the summit wall's west end, the wall's
// corner poking out under it: "Not merged". Two pieces of the same stuff (stone on stone, plank on plank) laid one
// over the other, each with its own outline, read as two cut-outs stuck together. One build is drawn as one (kit.js
// drawMerged, or all their lines first, then all their fills) and names one family (pc.family) so the checks know.
// Along the later one's edge where the earlier one shows just past it, its colour a few units in against the earlier
// one's a few units out: much the same along a good stretch of it, the later one a build itself (a stair, a wall, a
// bridge: a stone lantern standing in front of a stone wall is a thing in front of it, not part of it) and mostly
// outside the earlier, it's a seam.
const SEAM_IN = 4; // units in from its edge, and out past it, where the two colours are taken
const SEAM_DIFF = 30; // at most this far apart (RGB) to be the same stuff
const SEAM_EDGE = 16; // units of same-stuff edge, at least
const SEAM_SHARE = 0.5; // of its edge over that one, at least
const SEAM_OUT = 0.4; // of it outside that one, at least
const SEAM_BIG = 9000; // units² of it, at least: a build, not a thing set down
function seamOf(under, od, ucol, ocol, w, h, same) {
  const mine = (x, y) => x >= 0 && y >= 0 && x < w && y < h && od[(y * w + x) * 4 + 3] > 127;
  let n = 0;
  const over = new Map();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mine(x, y)) {
    n++;
    const l = under[y * w + x];
    if (l) over.set(l, (over.get(l) ?? 0) + 1);
  }
  if (n < SEAM_BIG) return null;
  const per = new Map();
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    if (!mine(x, y)) continue;
    for (const [dx, dy] of DIRS) {
      if (mine(x + dx, y + dy)) continue;
      const l = under[(y + dy) * w + x + dx];
      if (!l || same(l)) continue;
      const [ix, iy, ox, oy] = [x - dx * SEAM_IN, y - dy * SEAM_IN, x + dx * SEAM_IN, y + dy * SEAM_IN];
      if (!mine(ix, iy) || ox < 0 || oy < 0 || ox >= w || oy >= h || mine(ox, oy) || under[oy * w + ox] !== l) break;
      const i = (iy * w + ix) * 4;
      const o = (oy * w + ox) * 4;
      if (ocol[i + 3] < 200 || ucol[o + 3] < 200) break;
      const s = per.get(l) ?? { n: 0, like: 0, sx: 0, sy: 0, edge: [] };
      s.n++;
      if (Math.hypot(ocol[i] - ucol[o], ocol[i + 1] - ucol[o + 1], ocol[i + 2] - ucol[o + 2]) < SEAM_DIFF) {
        s.like++;
        s.sx += x;
        s.sy += y;
        s.edge.push(y * w + x);
      }
      per.set(l, s);
      break;
    }
  }
  let best = null;
  for (const [l, s] of per) {
    if (s.like < SEAM_EDGE || s.like / s.n < SEAM_SHARE || n - (over.get(l) ?? 0) < n * SEAM_OUT) continue;
    if (!best || s.like > best.like) best = { over: l, x: Math.round(s.sx / s.like), y: Math.round(s.sy / s.like), like: s.like, f: +(s.like / s.n).toFixed(2), edge: s.edge };
  }
  return best;
}
function alphaArea(art) {
  const src = art.fill ?? art.line;
  if (!src) return 1;
  const d = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
  let n = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 127) n++;
  return n * (art.w / src.width) * (art.h / src.height);
}

// The art round (x, y), painted at 4x, the spot ringed. `paint(g)` paints it in its own units.
function closeUp(paint, x, y) {
  const s = CROP * 2 * ZOOM;
  const c = canvas(s, s);
  const g = c.getContext('2d');
  g.fillStyle = '#f4f0f8';
  g.fillRect(0, 0, s, s);
  g.setTransform(ZOOM, 0, 0, ZOOM, (CROP - x) * ZOOM, (CROP - y) * ZOOM);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  paint(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.strokeStyle = '#ff3f8e';
  g.lineWidth = 3;
  g.setLineDash([8, 5]);
  g.beginPath();
  g.arc(s / 2, s / 2, 9 * ZOOM, 0, Math.PI * 2);
  g.stroke();
  return c;
}

const SAYS = { tip: 'a thin point', pinch: 'a pinch (things crossing)', buried: 'half buried (out of place)', stuck: 'stuck on, not merged', seam: 'a seam: same stuff, two outlines', sits: 'set down on its floor, its bottom outline showing (plant it)', sunk: 'sunk into its floor but drawn over it, its end showing on the earth (plant it)' };
export const tipWords = (f) => SAYS[f.kind];
// Every close-up on one sheet, numbered, its piece and what's wrong under it.
export function tipsSheet(found, { cols = 4 } = {}) {
  if (!found.length) return null;
  const s = CROP * 2 * ZOOM;
  const cap = 30;
  const rows = Math.ceil(found.length / cols);
  const c = canvas(Math.min(cols, found.length) * (s + 8) + 8, rows * (s + cap + 8) + 8);
  const g = c.getContext('2d');
  g.fillStyle = '#2a2034';
  g.fillRect(0, 0, c.width, c.height);
  found.forEach((f, i) => {
    const x = 8 + (i % cols) * (s + 8);
    const y = 8 + Math.floor(i / cols) * (s + cap + 8);
    g.drawImage(f.crop, x, y);
    g.fillStyle = '#fff6ff';
    g.font = '800 12px Nunito, sans-serif';
    g.fillText(`${i + 1}. ${SAYS[f.kind]}`, x + 2, y + s + 13);
    g.fillStyle = '#c8b8dc';
    g.font = '500 10px Nunito, sans-serif';
    g.fillText(`${f.key.slice(0, 34)} @ ${f.x},${f.y}`, x + 2, y + s + 26);
  });
  return c;
}
