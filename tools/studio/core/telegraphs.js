// Telegraph patterns (docs/studio.md, "Generators"): sheets of attack patterns laid across a boss floor with their
// timing, for brainstorming a boss's mechanics. Made of the game's own telegraph kinds (world/bossfight.js): a
// circle round the boss (get out), a donut (get in), bands swept across the floor, stack markers (together),
// spread markers (apart), a buster on the tank, a raid-wide (everyone, healed through). Each pattern is a few such
// hits in order with their times, and where it's safe; a pattern reads as one idea (a sweep, a closing door, a
// dance between in and out). Pure data, and a drawing of a sheet.
import { rngOf } from './gen.js';

const IDEAS = [
  // a sweep: bands one after another across the floor, the safe side moving
  (r, W) => {
    const n = r.int(3, 5);
    const dir = r() < 0.5 ? 1 : -1;
    const w = W / (n + 1);
    const gap = r.range(0.6, 0.9);
    return { name: 'The sweep', say: `${n} bands sweep ${dir > 0 ? 'left to right' : 'right to left'}, ${gap.toFixed(1)} s apart: follow the last one in`, hits: Array.from({ length: n }, (_, i) => ({ kind: 'band', x0: dir > 0 ? i * w : W - (i + 1) * w - w * 0.2, x1: dir > 0 ? (i + 1) * w + w * 0.2 : W - i * w, t: i * gap, warn: 1.4 })) };
  },
  // in and out: a circle, then a donut (or the other way), the safe place flipping
  (r, W) => {
    const first = r() < 0.5 ? 'circle' : 'donut';
    const R = r.range(0.16, 0.22) * W;
    return { name: 'In and out', say: `${first === 'circle' ? 'out, then in' : 'in, then out'}: read the first, then flip`, hits: [{ kind: first, x: W / 2, r: R, inner: R * 0.45, t: 0, warn: 1.8 }, { kind: first === 'circle' ? 'donut' : 'circle', x: W / 2, r: R, inner: R * 0.45, t: 1.9, warn: 1.2 }] };
  },
  // the closing door: bands from both ends inward, the middle last
  (r, W) => {
    const steps = r.int(2, 3);
    const w = (W / 2) / (steps + 1);
    return { name: 'The closing door', say: `bands close in from both walls in ${steps} steps: the middle is safe to the end`, hits: Array.from({ length: steps }, (_, i) => [{ kind: 'band', x0: i * w, x1: (i + 1) * w, t: i * 0.8, warn: 1.3 }, { kind: 'band', x0: W - (i + 1) * w, x1: W - i * w, t: i * 0.8, warn: 1.3 }]).flat() };
  },
  // stack then spread: everyone together, then everyone apart
  (r) => {
    const sf = r() < 0.5;
    return { name: sf ? 'Together, then apart' : 'Apart, then together', say: `${sf ? 'a stack on one, then spread markers on all' : 'spread markers on all, then a stack on one'}: two places to be, one after the other`, hits: sf ? [{ kind: 'stack', who: 1, t: 0, warn: 2 }, { kind: 'spread', t: 2.3, warn: 1.6 }] : [{ kind: 'spread', t: 0, warn: 1.8 }, { kind: 'stack', who: 2, t: 2.1, warn: 1.8 }] };
  },
  // the dance: circles under the group in a row, then a raid-wide
  (r, W) => {
    const n = r.int(3, 4);
    const xs = Array.from({ length: n }, (_, i) => W * (0.15 + (0.7 * i) / (n - 1)) + r.range(-30, 30));
    return { name: 'Puddles, then the big one', say: `${n} circles drop in turn, then a raid-wide: dodge, then be healed`, hits: [...xs.map((x, i) => ({ kind: 'circle', x, r: r.range(36, 54), t: i * 0.55, warn: 1.1 })), { kind: 'raid', t: n * 0.55 + 0.8, warn: 2 }] };
  },
  // the tank's moment: a buster with a band behind it
  (r, W) => {
    const left = r() < 0.5;
    return { name: 'The tank’s turn', say: 'a buster on the tank while a band covers the far side: the tank takes it, the others move in', hits: [{ kind: 'buster', who: 0, t: 0, warn: 1.6 }, { kind: 'band', x0: left ? 0 : W * 0.6, x1: left ? W * 0.4 : W, t: 0.4, warn: 1.6 }] };
  },
];

export function telegraphSheet(seed = 1, { width = 900, n = 6 } = {}) {
  const r = rngOf(seed);
  const order = IDEAS.map((f, i) => ({ f, k: r() + (i < n ? 0 : 1) })).sort((a, b) => a.k - b.k);
  return order.slice(0, n).map(({ f }) => f(r, width));
}

const COL = { band: '#ff7d8d', circle: '#ff9a6a', donut: '#c58bff', stack: '#7fd8ff', spread: '#ffd66b', buster: '#ff5a8a', raid: '#ffb3c0' };
// (words wrapped to a width, at most `lines` lines)
function wrap(g, text, w, lines = 2) {
  const out = [];
  let line = '';
  for (const word of text.split(' ')) {
    const t = line ? `${line} ${word}` : word;
    if (g.measureText(t).width > w && line) {
      out.push(line);
      line = word;
    } else line = t;
  }
  if (line) out.push(line);
  if (out.length > lines) out[lines - 1] = `${out[lines - 1]}…`;
  return out.slice(0, lines);
}
// A pattern drawn as a panel: the floor seen from the side, the boss in the middle and the group, each hit's area
// soft and see-through with its number, the numbers and times in a row above in the order they land.
export function drawPattern(g, p, x0, y0, W, H) {
  g.save();
  g.translate(x0, y0);
  g.beginPath();
  g.rect(0, 0, W, H);
  g.clip();
  g.fillStyle = '#1e1628';
  g.fillRect(0, 0, W, H);
  const top = 46;
  const floor = H - 44;
  g.fillStyle = '#3a2c4c';
  g.fillRect(0, floor, W, 6);
  const group = [W * 0.3, W * 0.4, W * 0.6, W * 0.7];
  const sx = (x) => (x / 900) * W;
  const areaOf = (h) => {
    if (h.kind === 'band') return [[sx(h.x0), top, sx(h.x1) - sx(h.x0), floor - top]];
    if (h.kind === 'circle') return [[sx(h.x - h.r), floor - 34, sx(h.r * 2), 34]];
    if (h.kind === 'donut') return [[sx(h.x - h.r), floor - 34, sx(h.r - h.inner), 34], [sx(h.x + h.inner), floor - 34, sx(h.r - h.inner), 34]];
    if (h.kind === 'raid') return [[0, top, W, floor - top]];
    return null;
  };
  const centreOf = (h) => {
    const a = areaOf(h);
    if (a) return a[0][0] + (a.length > 1 ? (a[1][0] + a[1][2] - a[0][0]) / 2 : a[0][2] / 2);
    return h.kind === 'spread' ? W / 2 : group[h.who ?? 0];
  };
  // the areas, soft, outlined, the later ones dashed
  p.hits.forEach((h, i) => {
    const c = COL[h.kind] ?? '#ffffff';
    const a = areaOf(h);
    g.fillStyle = c;
    g.strokeStyle = c;
    g.lineWidth = 1.2;
    g.setLineDash(i ? [4, 3] : []);
    if (a) {
      for (const [x, y, w, hh] of a) {
        g.globalAlpha = 0.22;
        g.fillRect(x, y, w, hh);
        g.globalAlpha = 0.85;
        g.strokeRect(x + 0.5, y + 0.5, w - 1, hh - 1);
      }
    } else {
      const who = h.kind === 'spread' ? group : [group[h.who ?? 0]];
      for (const gx of who) {
        g.globalAlpha = 0.2;
        g.beginPath();
        g.arc(gx, floor - 8, h.kind === 'stack' ? 30 : 15, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 0.85;
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  });
  g.setLineDash([]);
  // the boss and the group, small
  g.fillStyle = '#c8b0f4';
  g.beginPath();
  g.ellipse(W / 2, floor - 16, 9, 16, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#9fd88a';
  for (const gx of group) {
    g.beginPath();
    g.arc(gx, floor - 5, 4.5, 0, Math.PI * 2);
    g.fill();
  }
  // the row of numbers and times, each over its area
  g.font = '800 10px Nunito, sans-serif';
  g.textBaseline = 'middle';
  const placed = [];
  p.hits.forEach((h, i) => {
    const c = COL[h.kind] ?? '#ffffff';
    const x = Math.max(12, Math.min(W - 40, centreOf(h)));
    // (a marker that would sit on another goes a row down)
    let row = 0;
    while (placed.some((q) => q.row === row && Math.abs(q.x - x) < 48)) row++;
    placed.push({ x, row });
    const y = top - 12 + row * 18;
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, 8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1e1628';
    g.textAlign = 'center';
    g.fillText(String(i + 1), x, y + 0.5);
    g.fillStyle = '#e8ddf6';
    g.textAlign = 'left';
    g.font = '700 9px Nunito, sans-serif';
    g.fillText(`${h.t.toFixed(1)}s`, x + 10, y);
    g.font = '800 10px Nunito, sans-serif';
  });
  // the name, and what to do
  g.fillStyle = '#ffe9a8';
  g.font = '800 12px Nunito, sans-serif';
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.fillText(p.name, 8, 6);
  g.fillStyle = '#d8cfe6';
  g.font = '600 10px Nunito, sans-serif';
  wrap(g, `${p.say[0].toUpperCase()}${p.say.slice(1)}.`, W - 16).forEach((line, i) => g.fillText(line, 8, floor + 12 + i * 12));
  g.restore();
}
