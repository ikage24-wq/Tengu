// "Her Things at Night": the game's screen look (the player's pick, 2026-12-07, a mix of the
// Lights Out and Her Things sheets). Her own things in the colours of night: indigo felt and
// leather, moon-gold running stitches, cream paper tags. In play nothing has a panel: small
// things hang on gold threads over the world, and words wear a soft night halo instead of a box.
// Menus open as her satchel. Every screen draws its pieces from here so the whole game matches.

import { touchText } from './kit.js';

export const NIGHT = {
  felt: '#2f2768',
  felt2: '#3b3282',
  feltD: '#1c1544',
  leather: '#2a2358',
  leatherL: '#3d3486',
  seam: '#17123a',
  gold: '#ffd77a',
  gold2: 'rgba(255,215,122,0.55)',
  gold3: 'rgba(255,215,122,0.3)',
  brass: '#f2c45a',
  brassD: '#b88a2a',
  paper: '#fff7e2',
  ink: '#3a2f6e',
  inkMute: '#9a8fb8',
  text: '#f7f0ff',
  mute: '#b9aee0',
  pink: '#ff8fb8',
  blue: '#8fd0ff',
  life: '#ff7aa8',
  mana: '#7cc6ff',
  good: '#3f9d6c',
  bad: '#e0527f',
  shade: 'rgba(20,12,50,0.45)',
};
// Item tiers: plain, blue, purple, gold.
export const TIER = ['#a9a0c8', '#4fa8e8', '#a66bff', '#f0a020'];
export const SERIF = 'Fraunces';

export const rr = (g, x, y, w, h, r) => {
  g.beginPath();
  g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
};

const fontOf = (size, wt, fam, italic) => `${italic ? 'italic ' : ''}${wt} ${size}px "${fam}", Nunito, sans-serif`;
const sized = (size) => (touchText() ? Math.max(size, 7.5) : size);

// Words. Options: size, wt, fam, italic, color, align, stroke, sw, alpha, max (squeeze to fit).
// Returns the drawn width.
export function T(g, s, x, y, o = {}) {
  const { wt = 800, fam = 'Nunito', color = '#000', align = 'left', italic = false, stroke = null, sw = 2, alpha = 1, max = 0 } = o;
  let size = sized(o.size ?? 8);
  s = String(s);
  g.save();
  g.font = fontOf(size, wt, fam, italic);
  if (max > 0) {
    let w = g.measureText(s).width;
    while (w > max && size > 4.5) {
      size -= 0.4;
      g.font = fontOf(size, wt, fam, italic);
      w = g.measureText(s).width;
    }
  }
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  g.globalAlpha *= alpha;
  if (stroke) {
    g.lineJoin = 'round';
    g.lineWidth = sw;
    g.strokeStyle = stroke;
    g.strokeText(s, x, y);
  }
  g.fillStyle = color;
  g.fillText(s, x, y);
  const m = g.measureText(s).width;
  g.restore();
  return m;
}

export function TW(g, s, o = {}) {
  const { wt = 800, fam = 'Nunito', italic = false } = o;
  g.save();
  g.font = fontOf(sized(o.size ?? 8), wt, fam, italic);
  const m = g.measureText(String(s)).width;
  g.restore();
  return m;
}

// Words over the world: a soft night halo behind them so they read on any map, never a box.
export function TN(g, s, x, y, o = {}) {
  g.save();
  g.shadowColor = 'rgba(26,18,64,0.85)';
  g.shadowBlur = 3;
  T(g, s, x, y, { stroke: 'rgba(36,26,82,0.55)', sw: 2.2, ...o });
  g.restore();
  return T(g, s, x, y, o);
}

// The serif title voice.
export const serif = (size, color, extra = {}) => ({ size, fam: SERIF, italic: true, wt: 800, color, ...extra });

// A running stitch round a rounded box.
export function stitch(g, x, y, w, h, r, col = NIGHT.gold2, lw = 0.6, dash = [1.5, 1.4]) {
  g.save();
  rr(g, x, y, w, h, r);
  g.setLineDash(dash);
  g.strokeStyle = col;
  g.lineWidth = lw;
  g.lineCap = 'round';
  g.stroke();
  g.restore();
}

// A gold thread sagging between two pins. `sway` lifts the middle a touch (it breathes).
export function thread(g, x1, x2, y, sag, sway = 0) {
  g.strokeStyle = NIGHT.gold2;
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(x1, y);
  g.quadraticCurveTo((x1 + x2) / 2, y + (sag + sway) * 2, x2, y);
  g.stroke();
  for (const x of [x1, x2]) {
    g.beginPath();
    g.arc(x, y, 1.4, 0, 7);
    g.fillStyle = NIGHT.gold;
    g.fill();
  }
}
// Where the thread is at x.
export const sagY = (x1, x2, y, sag, x) => {
  const u = Math.max(0, Math.min(1, (x - x1) / (x2 - x1)));
  return y + 2 * u * (1 - u) * sag * 2;
};

// A felt patch (rounded square) with a soft drop shadow and a dark seam. `hangY` draws its loop.
export function patch(g, cx, top, size, hangY = null, { fill = NIGHT.felt, r = 4.5, lift = 1 } = {}) {
  if (hangY !== null) {
    g.strokeStyle = NIGHT.gold2;
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(cx, hangY);
    g.lineTo(cx, top);
    g.stroke();
  }
  g.save();
  g.shadowColor = NIGHT.shade;
  g.shadowBlur = 4 * lift;
  g.shadowOffsetY = 2 * lift;
  rr(g, cx - size / 2, top, size, size, r);
  g.fillStyle = fill;
  g.fill();
  g.restore();
  rr(g, cx - size / 2, top, size, size, r);
  g.strokeStyle = NIGHT.feltD;
  g.lineWidth = 0.9;
  g.stroke();
}

// A felt box (any size): night felt, seam, gold running stitch just inside.
export function felt(g, x, y, w, h, r = 5, { fill = NIGHT.felt, edge = NIGHT.seam, stitchCol = NIGHT.gold2, shadow = false } = {}) {
  if (shadow) {
    g.save();
    g.shadowColor = NIGHT.shade;
    g.shadowBlur = 4;
    g.shadowOffsetY = 2;
    rr(g, x, y, w, h, r);
    g.fillStyle = fill;
    g.fill();
    g.restore();
  }
  rr(g, x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = 0.8;
  g.stroke();
  if (stitchCol) stitch(g, x + 1.5, y + 1.5, w - 3, h - 3, Math.max(1, r - 1.5), stitchCol);
}

// A cream paper tag with a pointed left end and a punched hole.
export function tag(g, x, y, w, h, fill = NIGHT.paper, edge = NIGHT.ink) {
  const pt = Math.min(h * 0.45, 12);
  g.beginPath();
  g.moveTo(x + pt, y);
  g.lineTo(x + w - 3, y);
  g.quadraticCurveTo(x + w, y, x + w, y + 3);
  g.lineTo(x + w, y + h - 3);
  g.quadraticCurveTo(x + w, y + h, x + w - 3, y + h);
  g.lineTo(x + pt, y + h);
  g.lineTo(x, y + h / 2);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = 1.1;
  g.stroke();
  g.beginPath();
  g.arc(x + pt * 0.9, y + h / 2, Math.min(1.6, h * 0.12), 0, 7);
  g.fillStyle = edge;
  g.fill();
  return pt;
}

// A scatter of tiny stars, always the same for the same seed.
export function stars(g, x, y, w, h, n, seed = 3, a = 0.9, t = 0) {
  let s = seed;
  const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  g.save();
  for (let i = 0; i < n; i++) {
    const sx = x + rnd() * w, sy = y + rnd() * h, r = 0.3 + rnd() * 0.75, ph = rnd() * 6.28, base = 0.35 + rnd() * 0.65;
    const gold = rnd() < 0.2;
    g.globalAlpha = a * base * (t ? 0.7 + 0.3 * Math.sin(t * 1.6 + ph) : 1);
    g.fillStyle = gold ? NIGHT.gold : '#ffffff';
    g.beginPath();
    g.arc(sx, sy, r, 0, 7);
    g.fill();
  }
  g.restore();
}

// A four-point twinkle.
export function twinkle(g, cx, cy, r, col = NIGHT.gold) {
  g.fillStyle = col;
  g.beginPath();
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
    const r2 = k % 2 ? r * 0.28 : r;
    g.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
  }
  g.closePath();
  g.fill();
}

// A pie wedge from 12 o'clock (cooldowns).
export function pie(g, cx, cy, r, frac) {
  g.beginPath();
  g.moveTo(cx, cy);
  g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
  g.closePath();
}

// A rolled number's range: a small track with a dot where it landed (gold near the top).
export function rangeBar(g, x, y, w, pos, c = {}) {
  const { track = '#ece4f6', fill = '#ffc8da', dot = '#ff6f9e', high = '#f0a020', edge = NIGHT.ink, ew = 0.7, r = 2.2 } = c;
  pos = Math.max(0, Math.min(1, pos));
  rr(g, x, y - 1.2, w, 2.4, 1.2);
  g.fillStyle = track;
  g.fill();
  rr(g, x, y - 1.2, w * pos, 2.4, 1.2);
  g.fillStyle = fill;
  g.fill();
  g.beginPath();
  g.arc(x + w * pos, y, r, 0, 7);
  g.fillStyle = pos >= 0.9 ? high : dot;
  g.fill();
  if (edge) {
    g.strokeStyle = edge;
    g.lineWidth = ew;
    g.stroke();
  }
}

// A brass button with a moon cut out of it (buckles, clasps).
export function moonBuckle(g, cx, cy, r, cut = NIGHT.leatherL) {
  g.beginPath();
  g.arc(cx, cy, r, 0, 7);
  g.fillStyle = NIGHT.brass;
  g.fill();
  g.strokeStyle = NIGHT.brassD;
  g.lineWidth = 1;
  g.stroke();
  g.beginPath();
  g.arc(cx + r * 0.34, cy - r * 0.2, r * 0.72, 0, 7);
  g.fillStyle = cut;
  g.fill();
}

// A brass coin (gold).
export function coin(g, cx, cy, r = 3.4) {
  g.beginPath();
  g.arc(cx, cy, r, 0, 7);
  g.fillStyle = NIGHT.brass;
  g.fill();
  g.strokeStyle = NIGHT.brassD;
  g.lineWidth = 0.7;
  g.stroke();
  g.beginPath();
  g.arc(cx - r * 0.3, cy - r * 0.3, r * 0.3, 0, 7);
  g.fillStyle = 'rgba(255,255,255,0.6)';
  g.fill();
}

// A soft eased spring toward a target, kept on an object (fluid motion everywhere: no snaps).
export function ease(obj, key, target, dt, rate = 12) {
  const v = obj[key] ?? target;
  obj[key] = target + (v - target) * Math.exp(-dt * rate);
  if (Math.abs(obj[key] - target) < 0.001) obj[key] = target;
  return obj[key];
}

// A damped swing (charms, tags): kick it with `swing.v += …`, read `swing.a`.
export function swingStep(sw, dt, k = 60, damp = 5) {
  sw.a ??= 0;
  sw.v ??= 0;
  sw.v += (-k * sw.a - damp * sw.v) * dt;
  sw.a += sw.v * dt;
  return sw.a;
}

export const fontReady = () => {
  if (typeof document !== 'undefined' && document.fonts?.load) {
    for (const f of ['italic 800 10px Fraunces', '900 10px Nunito', '800 10px Nunito']) document.fonts.load(f).catch(() => {});
  }
};
fontReady();
