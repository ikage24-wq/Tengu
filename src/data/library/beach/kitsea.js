// The water pack's underwater kit (docs/library.md, pack 4): corals, anemones, sponges, sea grass and kelp, giant
// clams, urchins and glowing deep-sea plants, for the reef, the kelp forest, the deep sea and the sunken ship (the
// shapes in the studio's piece format, painted by the game's own painter). Soft and round, cute never gross: an
// anemone is a soft puff of round tips (no eye-like dots), an opening is a lighter colour (never a dark hole), a
// cluster is a few big round lumps (never a scatter of little dots). Pure functions of the random they're given.
import { lumpPts, unionPts, leafPts } from '../../../render/roompieces/nature.js';
import { spine, ribbonOf, ovalPts, arcPts, sym, starPts, rrect, turn, lerp, line, wavePts } from './kit.js';

const { sin, cos, abs, min, max, PI, round, hypot } = Math;
const DEG = PI / 180;
const sd = (r) => r.int(1, 99);

// ---------- corals ----------
// Branching coral: round-tipped branches forking up from a foot (branch), antlers spreading wide (staghorn), or
// upright fingers (pillar).
export function branchCoral(add, r, { x = 0, y = 0, s = 1, kind = 'branch', ramp = 'coral', tone = 1, name } = {}) {
  const tips = [];
  const lite = s < 0.6;
  const grow = (x0, y0, len, ang, w, depth) => {
    const sp = spine(x0, y0, len, ang, r.range(-25, 25), 4);
    const [tx, ty] = sp[sp.length - 1];
    add({ name: 'Branch', type: 'path', pts: ribbonOf(sp, w, w * 0.78), ramp, tone: tone + depth * 0.12, shade: 0.5, rim: 0.45, gloss: 0.15, cast: depth ? 0.35 : 0 });
    if (depth < (kind === 'pillar' ? 0 : lite ? 1 : 2)) {
      const n = kind === 'staghorn' ? 2 : r.chance(0.6) ? 2 : 1;
      for (let i = 0; i < n; i++) grow(tx, ty + 1, len * r.range(0.6, 0.8), ang + (i ? 1 : -1) * r.range(18, kind === 'staghorn' ? 40 : 30), w * 0.8, depth + 1);
    } else tips.push([tx, ty, w]);
  };
  if (kind === 'pillar') {
    const n = r.int(4, 6);
    for (let i = 0; i < n; i++) grow(x + (i - (n - 1) / 2) * 6.5 * s, y + 0.5, (16 + (1 - abs(i - (n - 1) / 2) / n) * 20) * s * r.range(0.8, 1.15), -90 + (i - (n - 1) / 2) * 6, 6.4 * s, 0);
  } else {
    const n = kind === 'staghorn' ? 3 : 2;
    for (let i = 0; i < n; i++) grow(x + (i - (n - 1) / 2) * 5 * s, y + 0.5, (kind === 'staghorn' ? 14 : 16) * s, -90 + (i - (n - 1) / 2) * (kind === 'staghorn' ? 34 : 24), 6 * s, 0);
  }
  // round, lighter tips (growing ends), a soft foot
  if (!lite) for (const [tx, ty, w] of tips) add({ name: 'Tip', type: 'ellipse', e: { cx: tx, cy: ty, rx: w * 0.55, ry: w * 0.55 }, ramp, tone: tone - 0.55, shade: 0.3, rim: 0.4, outline: false });
  add({ name: name ?? 'Coral foot', type: 'path', pts: lumpPts(r, x, y - 2.5 * s, 9 * s, 3.5 * s, 0.1, 10, y + 0.4), ramp, tone: tone + 0.4, shade: 0.5, rim: 0.3 });
  return tips;
}
// A round coral head: a brain coral's dome with its winding grooves, a bubble coral's few big soft lumps, or a
// mushroom coral's disc with ridges from its middle.
export function domeCoral(add, r, { x = 0, y = 0, s = 1, kind = 'brain', ramp = 'sun', tone = 1 } = {}) {
  if (kind === 'bubble') {
    const lumps = [[-7, -6, 6.4], [3, -7.4, 7.2], [10, -5, 5.2], [-1, -13, 6.2], [7, -14, 5], [-9, -12.5, 4.6]];
    for (const [dx, dy, rr] of lumps) add({ name: 'Bubble', type: 'ellipse', e: { cx: x + dx * s, cy: y + dy * s, rx: rr * s, ry: rr * s * 0.94 }, ramp, tone: tone - 0.2 + (dy > -8 ? 0.25 : 0), shade: 0.45, rim: 0.55, gloss: 0.55, cast: 0.3 });
    return;
  }
  if (kind === 'mushroom') {
    const d = add({ name: 'Mushroom coral', type: 'ellipse', e: { cx: x, cy: y - 4 * s, rx: 15 * s, ry: 5.4 * s }, ramp, tone, shade: 0.5, rim: 0.5, gloss: 0.2 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 360 * DEG;
      line(add, [[x + cos(a) * 3 * s, y - 4 * s + sin(a) * 1.1 * s], [x + cos(a) * 14 * s, y - 4 * s + sin(a) * 5 * s]], ramp, { name: 'Ridge', tone: tone + 0.8, w: 0.7, taper: true, clip: d.id });
    }
    add({ name: 'Middle', type: 'ellipse', e: { cx: x, cy: y - 4.2 * s, rx: 3.6 * s, ry: 1.4 * s }, ramp, tone: tone - 0.5, shade: 0.2, outline: false, clip: d.id });
    return;
  }
  const b = add({ name: 'Brain coral', type: 'path', pts: lumpPts(r, x, y - 9 * s, 15 * s, 10 * s, 0.06, 16, y + 0.4), ramp, tone, shade: 0.55, rim: 0.5, gloss: 0.15 });
  for (let k = 0; k < 4; k++) {
    const yy = y - (4 + k * 4) * s;
    const L = (13 - abs(k - 1.5) * 3) * s;
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      pts.push([x - L + 2 * L * t, yy + sin(t * PI * 4 + k * 1.3) * 1.4 * s]);
    }
    line(add, pts, ramp, { name: 'Groove', tone: tone + 1.1, w: 0.9, clip: b.id });
  }
}
// A sea fan: a lacy fan on a short stalk (fan), a few long wavy whips (whip), or a feathery plume (plume).
export function seaFan(add, r, { x = 0, y = 0, s = 1, kind = 'fan', ramp = 'rose', tone = 1 } = {}) {
  if (kind === 'whip') {
    const n = r.int(4, 6);
    for (let i = 0; i < n; i++) {
      const sp = spine(x + (i - (n - 1) / 2) * 3 * s, y, r.range(26, 40) * s, -90 + (i - (n - 1) / 2) * 12, r.range(-30, 30), 7);
      add({ name: 'Whip', type: 'path', pts: ribbonOf(sp, 2.8 * s, 1.6 * s), ramp, tone: tone + (i % 2) * 0.25, shade: 0.45, rim: 0.4, cast: 0.25 });
      const [tx, ty] = sp[sp.length - 1];
      if (s >= 0.6) add({ name: 'Whip tip', type: 'ellipse', e: { cx: tx, cy: ty, rx: 1.3 * s, ry: 1.3 * s }, ramp, tone: tone - 0.5, shade: 0.2, outline: false });
    }
    return;
  }
  if (kind === 'plume') {
    for (let i = 0; i < 3; i++) {
      const ang = -90 + (i - 1) * 22;
      const L = (30 - abs(i - 1) * 6) * s;
      const sp = spine(x + (i - 1) * 2 * s, y, L, ang, (i - 1) * 16, 6);
      add({ name: 'Plume stem', type: 'path', pts: ribbonOf(sp, 2 * s, 1.2 * s), ramp, tone: tone + 0.6, shade: 0.4 });
      const [tx, ty] = sp[sp.length - 1];
      add({ name: 'Plume', type: 'path', pts: leafPts(sp[2][0], sp[2][1], hypot(tx - sp[2][0], ty - sp[2][1]) + 3 * s, 4.4 * s, (Math.atan2(ty - sp[2][1], tx - sp[2][0]) / DEG), 0.3), sharp: [0], ramp, tone: tone - 0.1, shade: 0.45, rim: 0.5, texture: 'leaves', seed: sd(r), cast: 0.3 });
    }
    return;
  }
  const W = 26 * s;
  const H = 30 * s;
  add({ name: 'Stalk', type: 'path', pts: ribbonOf([[x, y + 0.5], [x + 0.6, y - H * 0.25]], 3.4 * s, 2.4 * s), ramp, tone: tone + 0.6, shade: 0.4, rim: 0.3 });
  const fan = [[x - 2 * s, y - H * 0.2]];
  for (let i = 0; i <= 10; i++) {
    const a = (200 + i * 14) * DEG;
    fan.push([x + cos(a) * W * 0.52 * r.range(0.92, 1.05), y - H * 0.45 + sin(a) * H * 0.56 * r.range(0.94, 1.04)]);
  }
  fan.push([x + 2 * s, y - H * 0.2]);
  const f = add({ name: 'Sea fan', type: 'path', pts: fan, ramp, tone, shade: 0.5, rim: 0.45, texture: 'weave', seed: sd(r), cast: 0.3 });
  for (let i = 0; i < 6; i++) {
    const a = 205 + i * 26 + r.range(-5, 5);
    const sp = spine(x, y - H * 0.22, H * 0.55, a, r.range(-18, 18), 4);
    line(add, sp, ramp, { name: 'Vein', tone: tone - 0.4, w: 1, taper: true, clip: f.id });
  }
}
// Tubes: organ-pipe coral (a cluster of tubes, their open tops a lighter colour), a vase sponge or a barrel sponge.
export function tubes(add, r, { x = 0, y = 0, s = 1, kind = 'organ', ramp = 'lavender', tone = 1, inner = null } = {}) {
  const lip = (cx, top, rx, rr = ramp) => add({ name: 'Open top', type: 'ellipse', e: { cx, cy: top, rx, ry: rx * 0.36 }, ramp: inner ?? rr, tone: tone - 0.7, shade: 0.25, rim: 0.4, outline: true });
  if (kind === 'organ') {
    const n = r.int(4, 6);
    const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => abs(b - (n - 1) / 2) - abs(a - (n - 1) / 2));
    for (const i of order) {
      const cx = x + (i - (n - 1) / 2) * 6.4 * s;
      const h = (14 + (1 - abs(i - (n - 1) / 2) / n) * 24) * s * r.range(0.8, 1.1);
      add({ name: 'Tube', type: 'path', pts: rrect(cx - 3 * s, y - h, cx + 3 * s, y + 0.4, 2.4 * s), soft: false, ramp, tone: tone + 0.1, shade: 0.55, rim: 0.45, gloss: 0.15, cast: 0.3 });
      lip(cx, y - h + 0.6, 3.1 * s);
      if (s >= 0.6) for (const k of [0.35, 0.65]) line(add, [[cx - 3 * s, y - h * k], [cx + 3 * s, y - h * k + 0.6]], ramp, { name: 'Ring', tone: tone + 0.8, w: 0.7 });
    }
    return;
  }
  const H = (kind === 'vase' ? 34 : 24) * s;
  const W = (kind === 'vase' ? 20 : 26) * s;
  const half = kind === 'vase' ? [[x, y + 0.5], [x - W * 0.2, y + 0.3], [x - W * 0.26, y - H * 0.35], [x - W * 0.42, y - H * 0.8], [x - W * 0.5, y - H], [x, y - H]] : [[x, y + 0.5], [x - W * 0.42, y + 0.3], [x - W * 0.5, y - H * 0.5], [x - W * 0.44, y - H], [x, y - H]];
  const b = add({ name: kind === 'vase' ? 'Vase sponge' : 'Barrel sponge', type: 'path', pts: sym(half, x), ramp, tone, shade: 0.55, rim: 0.45, texture: 'speckle', seed: sd(r), cast: 0.3 });
  for (let i = 0; i < 4; i++) line(add, [[x - W * 0.5 + i * W * 0.33, y - H], [x - W * 0.3 + i * W * 0.2, y - H * 0.4], [x - W * 0.15 + i * W * 0.1, y]], ramp, { name: 'Ridge', tone: tone + 0.9, w: 0.8, taper: true, clip: b.id });
  lip(x, y - H + 0.5, W * 0.5);
}
// A table coral: a broad flat plate on a short stalk (table), stacked plates (plates), or a ruffled leafy head (ruffle).
export function tableCoral(add, r, { x = 0, y = 0, s = 1, kind = 'table', ramp = 'sage', tone = 1 } = {}) {
  if (kind === 'ruffle') {
    const lobes = [];
    for (let i = 0; i < 7; i++) {
      const a = (180 + i * 30) * DEG;
      lobes.push({ x: x + cos(a) * 11 * s, y: y - 9 * s + sin(a) * 9 * s, r: 6 * s * r.range(0.85, 1.1) });
    }
    lobes.push({ x, y: y - 8 * s, r: 9 * s });
    const b = add({ name: 'Ruffle coral', type: 'path', pts: unionPts(lobes, 40, y + 0.4), ramp, tone, shade: 0.5, rim: 0.5, texture: 'folds', seed: sd(r), cast: 0.3 });
    for (let i = 0; i < 5; i++) line(add, arcPts(x + (i - 2) * 6 * s, y - 4 * s, 5 * s, 6 * s, 190, 350, 6), ramp, { name: 'Frill', tone: tone - 0.5, w: 0.9, clip: b.id });
    return;
  }
  const plates = kind === 'plates' ? [[0, -10, 18], [-5, -20, 14], [6, -28, 10]] : [[0, -16, 24]];
  add({ name: 'Stalk', type: 'path', pts: sym([[x, y + 0.5], [x - 5 * s, y + 0.3], [x - 3.4 * s, y - 8 * s], [x - 5 * s, y - 14 * s], [x, y - 14 * s]], x), ramp, tone: tone + 0.5, shade: 0.5, rim: 0.3 });
  for (const [dx, dy, w] of plates) {
    const cx = x + dx * s;
    const cy = y + dy * s;
    const p = add({ name: 'Plate', type: 'path', pts: [[cx - w * s, cy + 1.2 * s], [cx - w * 0.8 * s, cy - 2.6 * s], [cx, cy - 4 * s], [cx + w * 0.8 * s, cy - 2.6 * s], [cx + w * s, cy + 1.2 * s], [cx, cy + 3.4 * s]], ramp, tone, shade: 0.5, rim: 0.5, cast: 0.4 });
    for (let i = 0; i < (kind === 'plates' ? 3 : 6); i++) line(add, [[cx + (i - (kind === 'plates' ? 1 : 2.5)) * w * 0.3 * s, cy + 2 * s], [cx + (i - (kind === 'plates' ? 1 : 2.5)) * w * 0.33 * s, cy - 1.6 * s]], ramp, { name: 'Plate ridge', tone: tone + 0.7, w: 0.6, clip: p.id });
  }
}
// An anemone: a soft striped column and a bouquet of fat, round-tipped tentacles curling out from its top: the back
// ones deeper, the front ones in its lighter tip colour (two tones, never dots); `tall`: a taller column.
export function anemone(add, r, { x = 0, y = 0, s = 1, ramp = 'rose', tip = null, tone = 1, tall = false, open = 1 } = {}) {
  const colH = (tall ? 12 : 5) * s;
  add({ name: 'Column', type: 'path', pts: sym([[x, y + 0.5], [x - 7 * s, y + 0.3], [x - 6 * s, y - colH], [x, y - colH - 1]], x), ramp, tone: tone + 0.4, shade: 0.5, rim: 0.3, texture: 'stripes', seed: 3 });
  const cy = y - colH - 1.5 * s;
  const n = s < 0.6 ? 6 : 9;
  const L = (tall ? 12 : 15) * s * open;
  const tents = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const a = -168 + t * 156 + r.range(-6, 6);
    const out = a < -90 ? -1 : 1;
    tents.push({ a, out, len: L * r.range(0.85, 1.1) * (0.85 + 0.15 * Math.sin(PI * t)), back: i % 2 === 1, x0: x + (t - 0.5) * 9 * s });
  }
  add({ name: 'Disc', type: 'ellipse', e: { cx: x, cy: cy - 1 * s, rx: 7.4 * s, ry: 3 * s }, ramp: tip ?? ramp, tone: tone - 0.3, shade: 0.3, rim: 0.3, outline: true });
  let last = null;
  for (const back of [true, false]) {
    for (const tt of tents.filter((q) => q.back === back)) {
      const sp = spine(tt.x0, cy, tt.len, tt.a, tt.out * r.range(20, 45), 4);
      last = add({ name: back ? 'Tentacle' : 'Front tentacle', type: 'path', pts: ribbonOf(sp, 4.4 * s, 3.4 * s, 0.6 * s), ramp: back ? ramp : tip ?? ramp, tone: back ? tone + 0.3 : tone - 0.15, shade: 0.45, rim: 0.5, gloss: back ? 0.1 : 0.3, cast: back ? 0 : 0.25 });
    }
  }
  return { crown: last, cy: cy - L * 0.5, R: L };
}
// A giant clam: two wavy-lipped shells gaping, its soft mantle (a lighter colour) inside, a pearl if asked.
export function giantClam(add, r, { x = 0, y = 0, s = 1, ramp = 'sage', mantle = 'sky', open = 1, pearl = null } = {}) {
  const W = 26 * s;
  const gap = 6 * s * open;
  const lip = (yy, dir) => {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      pts.push([x - W / 2 + W * t, yy + dir * (i % 2 ? 1.6 : -0.4) * s]);
    }
    return pts;
  };
  const back = add({ name: 'Upper shell', type: 'path', pts: [...lip(y - 10 * s - gap, 1), [x + W / 2 + 1, y - 12 * s - gap], [x + W * 0.3, y - 20 * s - gap], [x, y - 22 * s - gap], [x - W * 0.3, y - 20 * s - gap], [x - W / 2 - 1, y - 12 * s - gap]].reverse(), ramp, tone: 1.2, shade: 0.5, rim: 0.5, texture: 'stripes', seed: 4 });
  void back;
  if (open > 0.2) {
    add({ name: 'Mantle', type: 'path', pts: [[x - W / 2 + 2, y - 9 * s], [x - W * 0.3, y - 11 * s - gap], [x, y - 12 * s - gap], [x + W * 0.3, y - 11 * s - gap], [x + W / 2 - 2, y - 9 * s], [x, y - 7 * s]], ramp: mantle, tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.5, outline: false });
    if (pearl) add({ name: 'Pearl', type: 'ellipse', e: { cx: x, cy: y - 10 * s - gap * 0.3, rx: 3.4 * s, ry: 3.2 * s }, ramp: pearl, tone: 0.2, shade: 0.4, rim: 0.6, gloss: 0.9, cast: 0.4 });
  }
  const front = add({ name: 'Lower shell', type: 'path', pts: [...lip(y - 9 * s, -1), [x + W / 2 + 1, y - 6 * s], [x + W * 0.32, y + 0.4], [x - W * 0.32, y + 0.4], [x - W / 2 - 1, y - 6 * s]], ramp, tone: 1, shade: 0.55, rim: 0.5, cast: 0.45 });
  for (let i = 1; i < 5; i++) line(add, [[x - W / 2 + (W * i) / 5, y - 9 * s], [x - W * 0.3 + (W * 0.6 * i) / 5, y]], ramp, { name: 'Shell rib', tone: 1.9, w: 0.8, taper: true, clip: front.id });
}
// A sea urchin made cute: a soft round body under a crown of short, round-ended spines (one shape), a lit top.
export function urchin(add, r, { x = 0, y = 0, s = 1, ramp = 'lavender', tone = 1 } = {}) {
  const R = 9 * s;
  const pts = starPts(x, y - R, R * 1.45, 0.72, 16, -90).map(([px, py]) => [px, min(py, y + 0.4)]);
  const u = add({ name: 'Urchin', type: 'path', pts, ramp, tone, shade: 0.55, rim: 0.5, gloss: 0.3 });
  add({ name: 'Lit top', type: 'ellipse', e: { cx: x - R * 0.3, cy: y - R * 1.35, rx: R * 0.5, ry: R * 0.3 }, ramp, tone: tone - 0.6, shade: 0.1, outline: false, clip: u.id });
  return u;
}

// ---------- plants of the sea ----------
// Sea grass: long soft ribbons swaying up from the sand.
export function seaGrass(add, r, { x = 0, y = 0, n = 6, h = 30, w = 3.2, spread = 18, ramp = 'leaf', tone = 1, lean = 0 } = {}) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const sp = spine(x + (t - 0.5) * spread, y + 0.5, h * r.range(0.6, 1.05) * (0.7 + 0.3 * sin(PI * t)), -90 + (t - 0.5) * 30 + lean, r.range(-40, 40) + lean, 7);
    ids.push(add({ name: 'Blade', type: 'path', pts: ribbonOf(sp, w, w * 0.4, 0.6), sharp: [7], ramp, tone: tone + (i % 3) * 0.2, shade: 0.45, rim: 0.4, gloss: 0.1, cast: 0.25 }).id);
  }
  return ids;
}
// A kelp stalk: a long wavy stem, broad crinkled blades along it, round floats where blades meet the stem.
export function kelpStalk(add, r, { x = 0, y = 0, h = 80, ramp = 'leaf', float = 'sun', tone = 1, blades = 6, lean = 0, holdfast = true } = {}) {
  const sp = spine(x, y + 0.5, h, -90 + lean, r.range(-20, 20), 10);
  const ids = [];
  ids.push(add({ name: 'Stipe', type: 'path', pts: ribbonOf(sp, 3, 1.8), ramp, tone: tone + 0.5, shade: 0.45, rim: 0.3 }).id);
  for (let i = 0; i < blades; i++) {
    const k = 2 + Math.floor((i * (sp.length - 3)) / blades);
    const [bx, by] = sp[k];
    const side = i % 2 ? 1 : -1;
    const L = h * r.range(0.22, 0.3) * (1 - i * 0.04);
    ids.push(add({ name: 'Blade', type: 'path', pts: leafPts(bx, by, L, L * 0.24, side > 0 ? -40 + r.range(-10, 10) : -140 + r.range(-10, 10), side * 0.6), sharp: [0, 4], ramp, tone: tone + (i % 2) * 0.2, shade: 0.5, rim: 0.4, gloss: 0.15, texture: 'folds', seed: sd(r), cast: 0.3 }).id);
    if (i % 2 === 0) ids.push(add({ name: 'Float', type: 'ellipse', e: { cx: bx + side * 1.5, cy: by - 1, rx: 2.4, ry: 2.4 }, ramp: float, tone: 0.9, shade: 0.4, rim: 0.4, gloss: 0.5 }).id);
  }
  const [tx, ty] = sp[sp.length - 1];
  ids.push(add({ name: 'Top blade', type: 'path', pts: leafPts(tx, ty + 2, h * 0.2, h * 0.05, -90 + lean + r.range(-15, 15), 0.4), sharp: [0, 4], ramp, tone, shade: 0.4, rim: 0.4 }).id);
  if (holdfast) add({ name: 'Holdfast', type: 'path', pts: lumpPts(r, x, y - 2, 6, 3, 0.2, 10, y + 0.4), ramp, tone: tone + 0.9, shade: 0.5, rim: 0.3 });
  return ids;
}
// A glowing deep-sea plant: soft stems ending in round glowing bulbs (a glow list for the night look).
export function glowStalks(add, r, { x = 0, y = 0, n = 4, h = 26, stem = 'night', bulb = 'sky', tone = 1, lit = false } = {}) {
  const glow = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const sp = spine(x + (t - 0.5) * 10, y + 0.5, h * (0.6 + 0.4 * sin(PI * t)) * r.range(0.85, 1.1), -90 + (t - 0.5) * 50, r.range(-30, 30), 5);
    add({ name: 'Glow stem', type: 'path', pts: ribbonOf(sp, 2.2, 1.2), ramp: stem, tone: tone + 0.4, shade: 0.4, rim: 0.4 });
    const [bx, by] = sp[sp.length - 1];
    const R = r.range(3, 4.4);
    add({ name: 'Glow bulb', type: 'ellipse', e: { cx: bx, cy: by - R * 0.6, rx: R, ry: R * 1.1 }, ramp: bulb, tone: lit ? 0.1 : 0.8, shade: lit ? 0.15 : 0.4, rim: 0.6, gloss: lit ? 0.9 : 0.5 });
    glow.push({ x: bx, y: by - R * 0.6, r: 30, c: '#8ff4ff', k: 0.4 });
  }
  return glow;
}
export { lumpPts, unionPts, leafPts };
