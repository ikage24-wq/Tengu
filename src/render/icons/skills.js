// Hand-drawn 16x16 skill icons, one per skill. Each is a framed, rounded tile: a bevelled rim
// (pearl for actives, gold for buffs, silver with studs for passives), a banded gradient in the
// colors of the skill's job, spell school, or role (heals blue, wards green, blessings rose), so
// no two in a book share a hue, and a bold central motif lit from the top left, inked, and
// glinting. Built with the item icons' kit so both share one look. `SKILL_ART[id]()` returns the
// shapes; icons.js draws them at res 3.

import { shade, mix } from '../pixel.js';
import { hi, lt, sh, dk, ink, S, oval, arcPts, bez, bez3, rect, clip, cut, ball, tube, line, bevel, twinkle, glint, leaf, turn, W, GOLD, D2R } from './items.js';
import { SKILLS } from '../../data/skills.js';

// ---------- The tile ----------

// Background bands, top to bottom: [light, deep].
const BG = {
  sakura: ['#ffc4dc', '#d94f8c'],
  stormbg: ['#8fb8ff', '#18226a'],
  // The Warrior's own skills (2026-12-03): plain polished steel, pale silver down into slate.
  steelbg: ['#eef4ff', '#4c5a86'],
  redbg: ['#ff9aa8', '#3a0a24'],
  royal: ['#8a78e0', '#1a1440'],
  indigo: ['#b8bcff', '#1e1a5e'],
  // The Tide Mage's: pale sea foam to the deep sea.
  tidebg: ['#c8f4ff', '#0c4a80'],
  // The Maelstrom's: glowing aqua down into the midnight deep.
  deepbg: ['#8ff3e8', '#070d33'],
  moonbg: ['#c8f7e4', '#1d4a52'],
  // The Moon Moth's: pale moonlit lilac down into the night.
  mothbg: ['#e6dcff', '#24184e'],
  // The Eclipse's: a gold dawn edge down into the dark of totality.
  eclipsebg: ['#ffe4a0', '#140a2e'],
  // The Silkweaver's: warm pearl down into soft plum.
  silkbg: ['#fff3e2', '#5a3a62'],
  // The Sunfeather's: morning cream down into a warm sunrise orange.
  sunbg: ['#fff4d2', '#c8643a'],
  // The Phoenix's: a hot gold down into deep crimson.
  firebg: ['#ffc070', '#7a0e14'],
  // The Songbird's: a sunny yellow up top into a deep sky blue.
  songbg: ['#fff3b0', '#2a6ab0'],
  // The Mage's own (2026-12-04): pale starlit lilac down into a deep violet night sky.
  magebg: ['#f3eaff', '#3a2470'],
  // The Thief's own (2026-12-05): a pale lilac dusk down into deep shadow violet.
  shadowbg: ['#ece4ff', '#2a1c5a'],
};

const FRAME = { active: '#fff0f6', buff: '#ffd25a', passive: '#d4cdee' };

function rrect(x, y, w, h, r, n = 6) {
  const cs = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
  return cs.flatMap(([cx, cy, a]) => arcPts(cx, cy, r, r, a, a + 90, n));
}
const OUTER = rrect(0, 0, 16, 16, 3.4);
const INNER = rrect(0.95, 0.95, 14.1, 14.1, 2.5);
// (The icon redraw: the frame's shape says what kind of skill it is, readable at a glance. Attacks
// keep the rounded square, passives are round, buffs have their corners cut like a gem.)
const circle = (cx, cy, r, n = 28) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2 - Math.PI / 2) * r, cy + Math.sin((i / n) * Math.PI * 2 - Math.PI / 2) * r]);
const chamfer = (x, y, w, h, c) => [[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]];
const SHAPES = {
  active: [OUTER, INNER],
  passive: [circle(8, 8, 8), circle(8, 8, 7.05)],
  buff: [chamfer(0, 0, 16, 16, 3.6), chamfer(0.95, 0.95, 14.1, 14.1, 3.1)],
};
let curOuter = OUTER;
let curInner = INNER;
const inTile = (pts) => clip(pts, curInner);

// The tile being drawn: its tones, for glows and drop shadows.
let cur = null;

function tile(bg, kind) {
  const [top, deep] = BG[bg];
  cur = { top, deep, mid: mix(top, deep, 0.5), shadow: mix(deep, '#1c1230', 0.3), kind };
  [curOuter, curInner] = SHAPES[kind] ?? SHAPES.active;
  // The rim takes a little of the job's own colour (the tile's deep tone), so a bar of one job's
  // skills reads as a set.
  const out = bevel(curOuter, curInner, mix(FRAME[kind], deep, 0.3));
  const n = 10;
  for (let i = 0; i < n; i++) {
    const y = 0.9 + (i * 14.2) / n;
    out.push(S(inTile(rect(-1, y, 18, 14.2 / n + 0.06)), mix(top, deep, Math.pow(i / (n - 1), 1.15))));
  }
  // A soft sheen across the upper left, and a darker floor.
  out.push(S(inTile([[0, 0], [9.5, 0], [0, 9.5]]), mix(top, '#ffffff', 0.18)));
  out.push(S(inTile([[0, 0], [5, 0], [0, 5]]), mix(top, '#ffffff', 0.3)));
  out.push(S(inTile(rect(-1, 13.6, 18, 4)), mix(deep, '#1c1230', 0.12)));
  if (kind === 'passive') {
    // Four studs round the ring.
    for (const [x, y] of [[8, 0.5], [15.5, 8], [8, 15.5], [0.5, 8]]) out.push(S(oval(x, y, 0.85, 0.85, 0, 12), '#8f86b8'), S(oval(x - 0.15, y - 0.15, 0.55, 0.55, 0, 12), '#f4f0ff'));
  }
  if (kind === 'buff') {
    // Gold caps on the cut corners.
    for (const [x, y] of [[1.8, 1.8], [14.2, 1.8], [14.2, 14.2], [1.8, 14.2]]) out.push(S(oval(x, y, 0.9, 0.9, 0, 12), '#ffe9a0'));
  }
  return out;
}

// A radial glow behind the motif, blending from the tile toward `c`.
function aura(cx, cy, r, c, k = 1, rings = 4) {
  return Array.from({ length: rings }, (_, i) => {
    const f = 1 - i / rings;
    return S(inTile(oval(cx, cy, r * f, r * f, 0, 28)), mix(cur.mid, c, Math.min(1, (0.22 + 0.2 * i) * k)));
  });
}

// ---------- Drawing kit ----------

const N = (a, b) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
};
const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
const along = (o, u, n) => (a, b = 0) => [o[0] + u[0] * a + n[0] * b, o[1] + u[1] * a + n[1] * b];
const move = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);

// Inked edge: the silhouette stamped around itself in the outline color.
const RING = Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)]);
const edge = (pts, c, d = 0.5) => RING.map(([dx, dy]) => S(move(pts, dx * d, dy * d), c));
const drop = (pts, k = 1) => S(move(pts, 0.7 * k, 0.9 * k), cur.shadow);

// A solid part: drop shadow on the tile, an inked edge, and a lit rounded fill.
function solid(pts, c, o = {}) {
  return [o.shadow === false ? null : drop(pts, o.drop ?? 1), ...edge(pts, o.ink ?? ink(c), o.d ?? 0.5), ...(o.flat ? [S(pts, c)] : ball(pts, c, { k: o.k ?? 1, glow: o.glow ?? 1, light: o.light ?? lt(c) }))];
}
// A blob of overlapping discs, inked and shaded as one mass (clouds, smoke).
function puffs(list, c, o = {}) {
  const out = [];
  if (o.shadow !== false) out.push(...list.map(([x, y, r]) => drop(oval(x, y, r, r, 0, 20))));
  out.push(...list.flatMap(([x, y, r]) => edge(oval(x, y, r, r, 0, 20), o.ink ?? ink(c), 0.5)));
  out.push(...list.map(([x, y, r]) => S(oval(x, y, r, r, 0, 20), o.dark ?? sh(c))));
  out.push(...list.map(([x, y, r]) => S(oval(x - r * 0.18, y - r * 0.22, r * 0.82, r * 0.78, 0, 20), c)));
  out.push(...list.map(([x, y, r]) => S(oval(x - r * 0.36, y - r * 0.42, r * 0.42, r * 0.36, 0, 14), o.light ?? lt(c))));
  return out;
}

function starPts(cx, cy, R, r, n = 5, rot = -90) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = (rot + (i * 180) / n) * D2R;
    const k = i % 2 ? r : R;
    return [cx + Math.cos(a) * k, cy + Math.sin(a) * k];
  });
}
function polyPts(cx, cy, r, n, rot = -90, sy = 1) {
  return Array.from({ length: n }, (_, i) => {
    const a = (rot + (i * 360) / n) * D2R;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * sy];
  });
}

// A tapered streak from a (thin) to b (thick): motion lines, trails.
const streak = (a, b, w, c) => S(tube([a, b], 0.12, w), c);
// A crescent swoosh along an arc, fat in the middle, with a white edge on its leading side.
function swoosh(cx, cy, rx, ry, a0, a1, w, c, o = {}) {
  const pts = arcPts(cx, cy, rx, ry, a0, a1, 22).map(([x, y]) => turn([[x, y]], o.rot ?? 0, cx, cy)[0]);
  const fat = (t) => w * Math.pow(Math.sin(Math.PI * Math.pow(t, o.skew ?? 1)), 0.75);
  const body = tube(pts, fat);
  const core = tube(arcPts(cx, cy, rx + w * 0.22, ry + w * 0.22, a0 + (a1 - a0) * 0.12, a1 - (a1 - a0) * 0.04, 20).map(([x, y]) => turn([[x, y]], o.rot ?? 0, cx, cy)[0]), (t) => fat(0.12 + t * 0.84) * 0.42);
  return [...(o.ink === false ? [] : edge(body, o.ink ?? ink(c), 0.4)), S(body, c), S(core, o.core ?? W)];
}

// A sword from the guard (base) to the tip.
function sword(base, tip, o = {}) {
  const { w = 2.2, metal = '#e8eefa', guard = GOLD, grip = '#6a4a8a', glen = 2.8, gw = 3.6, gem = '#ff6b8a' } = o;
  const u = N(base, tip);
  const n = [-u[1], u[0]];
  const p = along(base, u, n);
  const len = Math.hypot(tip[0] - base[0], tip[1] - base[1]);
  const sl = len - w * 1.1;
  const blade = [p(0, w / 2), p(sl, w / 2), p(len, 0), p(sl, -w / 2), p(0, -w / 2)];
  const litSide = n[0] * -0.6 + n[1] * -0.8 > 0 ? 1 : -1;
  const lit = [p(0, 0), p(0, (litSide * w) / 2), p(sl, (litSide * w) / 2), p(len, 0)];
  const out = [];
  if (o.shadow !== false) out.push(drop(blade), drop(tube([p(-glen - 0.6), p(0)], 1.2)));
  const gripPts = tube([p(-glen), p(0)], 1.15);
  out.push(...edge(gripPts, ink(grip), 0.45), S(gripPts, grip));
  for (let k = 0.7; k < glen; k += 0.9) out.push(line([p(-k, -0.55), p(-k - 0.45, 0.55)], 0.3, lt(grip)));
  const pom = oval(...p(-glen - 0.35), 0.95, 0.95, 0, 14);
  out.push(...edge(pom, ink(guard), 0.45), ...ball(pom, guard));
  out.push(...edge(blade, ink(metal), 0.5), S(blade, sh(metal)), S(lit, lt(metal)));
  out.push(S(tube([p(0.6, litSide * w * 0.28), p(sl - 0.2, litSide * w * 0.14), p(len - 0.5, 0)], 0.32, 0.1), W));
  out.push(S(tube([p(0.4, 0), p(sl * 0.8, 0)], 0.25), shade(sh(metal), -8)));
  const g = tube([p(0, gw / 2), p(-0.2, 0), p(0, -gw / 2)], 1.25);
  out.push(...edge(g, ink(guard), 0.45), ...ball(g, guard), S(oval(...p(-0.15, 0), 0.6, 0.6, 0, 12), gem));
  return out;
}

// An arrow from the tail (fletching) to the tip.
function arrow(tail, tip, o = {}) {
  const { shaft = '#f6e2c0', head = '#eef3ff', fl = '#ff8fb0', hw = 1.45, hl = 2.3, sw = 0.62, shadow = true } = o;
  const u = N(tail, tip);
  const n = [-u[1], u[0]];
  const len = Math.hypot(tip[0] - tail[0], tip[1] - tail[1]);
  const p = along(tail, u, n);
  const sh0 = tube([p(0.2), p(len - hl + 0.3)], sw);
  const hd = [p(len, 0), p(len - hl, hw), p(len - hl + 0.55, 0), p(len - hl, -hw)];
  const f1 = [p(2.4, 0), p(1, 1.35), p(-0.3, 1.35), p(0.6, 0)];
  const f2 = [p(2.4, 0), p(1, -1.35), p(-0.3, -1.35), p(0.6, 0)];
  const out = [];
  if (shadow) out.push(drop(sh0), drop(hd), drop(f1), drop(f2));
  for (const f of [f1, f2]) out.push(...edge(f, ink(fl), 0.4));
  out.push(...edge(sh0, ink(shaft), 0.4), ...edge(hd, ink(head), 0.45));
  out.push(S(sh0, shaft), S(tube([p(0.4, -0.12), p(len - hl, -0.12)], 0.22), lt(shaft)));
  out.push(S(f1, fl), S(f2, sh(fl)), line([p(2.2, 0), p(0, 0)], 0.25, lt(fl)));
  out.push(S(hd, sh(head)), S([p(len, 0), p(len - hl, n[0] * -0.6 + n[1] * -0.8 > 0 ? hw : -hw), p(len - hl + 0.55, 0)], hi(head)));
  return out;
}

// A jagged bolt along a zigzag, fat at the top and thin at the strike.
function bolt(zig, w, c = '#ffe86b', o = {}) {
  const body = tube(zig, (t) => w * (1 - 0.75 * t));
  const core = tube(zig, (t) => w * 0.4 * (1 - 0.8 * t));
  return [o.shadow === false ? null : drop(body), ...edge(body, o.ink ?? ink(c), o.d ?? 0.5), S(body, c), S(move(core, -0.15, -0.1), o.core ?? W)];
}

// A teardrop flame standing on (cx, by), `h` tall, leaning its tip by `lean`.
function flamePts(cx, by, w, h, lean = 0) {
  const r = w / 2;
  const cy = by - r;
  const bottom = arcPts(cx, cy, r, r, 0, 180, 12);
  const left = bez3([cx - r, cy], [cx - r * 1.1, cy - h * 0.38], [cx + lean - r * 0.55, by - h * 0.72], [cx + lean, by - h], 12);
  const right = bez3([cx + lean, by - h], [cx + lean + r * 0.25, by - h * 0.6], [cx + r * 1.15, cy - h * 0.32], [cx + r, cy], 12);
  return [...bottom, ...left.slice(1), ...right.slice(1, -1)];
}
function flame(cx, by, w, h, cols = ['#ff5a3a', '#ffa23c', '#ffe9a0'], o = {}) {
  const lean = o.lean ?? 0;
  const outer = flamePts(cx, by, w, h, lean);
  const out = [o.shadow === false ? null : drop(outer), ...edge(outer, o.ink ?? ink(cols[0]), o.d ?? 0.5), S(outer, cols[0])];
  out.push(S(flamePts(cx + w * 0.04, by - w * 0.06, w * 0.68, h * 0.72, lean * 0.7), cols[1]));
  out.push(S(flamePts(cx + w * 0.06, by - w * 0.1, w * 0.36, h * 0.42, lean * 0.4), cols[2]));
  return out;
}

// A soft white star sparkle with a tiny edge so it reads on light tiles too.
const spark = (x, y, r, c = W) => [twinkle(x + 0.25, y + 0.3, r, mix(cur.mid, cur.deep, 0.5)), twinkle(x, y, r, c)];

// ---------- Novice ----------

function pebble() {
  return [
    ...tile('sakura', 'active'),
    ...aura(10, 7.4, 5.6, '#fff4fa'),
    streak([1.6, 12.6], [7.4, 9], 1.5, '#fff6fb'),
    streak([3, 14.4], [7.6, 10.8], 1, '#ffd6ea'),
    streak([1.4, 9.6], [6.8, 7.8], 0.9, '#ffd6ea'),
    ...solid(oval(10.2, 7.4, 3.9, 3.4, -20, 30), '#6f5cc4', { glow: 1.1, ink: '#2a1a5a' }),
    S(starPts(10.5, 7.7, 2.3, 0.9), '#b8661a'),
    S(starPts(10.3, 7.5, 2, 0.8), '#ffe36b'),
    ...glint(8.4, 5.4, 0.7),
    ...spark(13.8, 2.8, 1.7),
    ...spark(4.4, 3.4, 1.1, '#fff3a6'),
    ...spark(13.4, 12.8, 1),
  ];
}


function quickstep() {
  const boot = '#7fc8ff';
  const shoe = [[5, 2.8], [9.8, 2.8], [9.8, 7.4], ...bez3([9.8, 7.4], [12.4, 7.8], [14.8, 9], [14.6, 11.6], 10).slice(1), [14, 13.4], [4.8, 13.4], [4.4, 11.4], [5, 8]];
  return [
    ...tile('sakura', 'buff'),
    ...aura(9, 8, 6.4, '#fff4fa'),
    streak([0.9, 9.4], [4.6, 9.4], 1.1, '#fff0f8'),
    streak([1.4, 12], [4.6, 12], 1, '#fff0f8'),
    streak([1.6, 6.8], [4.4, 6.8], 0.7, '#ffe0ef'),
    // A little wing at the heel.
    ...solid([...leaf([5.8, 6.4], [1.4, 1.8], 3, W, { bend: 0.6 }).A, ...leaf([5.8, 6.4], [1.4, 1.8], 3, W, { bend: 0.6 }).B.reverse()], W, { light: W, ink: '#a03a6a', d: 0.4 }),
    ...solid([...leaf([5.8, 7.4], [1.2, 4.6], 2.4, W, { bend: 0.4 }).A, ...leaf([5.8, 7.4], [1.2, 4.6], 2.4, W, { bend: 0.4 }).B.reverse()], '#ffe8f2', { ink: '#a03a6a', d: 0.4 }),
    ...solid(shoe, boot, { k: 0.9 }),
    S(clip(shoe, rect(0, 12.1, 16, 2)), '#ff6b9a'),
    S(clip(shoe, rect(0, 12.1, 16, 0.45)), '#ffb0cc'),
    S(clip(shoe, oval(12.6, 10.4, 2.2, 1.6)), lt(boot)),
    line([[6.6, 5.8], [9.2, 6.6]], 0.4, '#3f86c8'), line([[6.6, 7.6], [9.6, 8.4]], 0.4, '#3f86c8'),
    ...puffs([[5.6, 3, 1.15], [7.4, 2.7, 1.2], [9.2, 3, 1.15]], '#fff8fb', { shadow: false, ink: '#a03a6a' }),
    ...glint(6.2, 9.6, 0.55),
    ...spark(13.4, 3.6, 1.4, '#fff3a6'),
  ];
}

// ---------- The Warrior's skills (2026-12-03): plain steel, like her moves ----------
const STEEL = '#dfe8f8';
const SLATE = '#2c3460';
// A soft steel streak (speed lines, smears), inked thin.
const steelLine = (pts, w = 0.5) => [S(tube(pts, w + 0.3, w + 0.3), SLATE), S(tube(pts, w, w * 0.6), '#ffffff')];
// Rush: a blade held level low, driving in from the left, speed lines streaming behind it and a puff
// of dust kicked up at the heel.
function wrrush() {
  const out = [...tile('steelbg', 'active'), ...aura(10.4, 9, 5.6, '#ffffff')];
  for (const [y, x0] of [[5.4, 0.8], [8, 0.4], [12.6, 1.6]]) out.push(...steelLine([[x0, y], [x0 + 4.4, y]], 0.35));
  out.push(...puffs([[2.6, 13.4, 1.4], [4.4, 13.8, 1]], '#e9e0f4'));
  out.push(...sword([4.2, 10.2], [15, 8.4], { w: 2, gem: '#7fd8ff' }), ...spark(14.6, 8.4, 1.4));
  return out;
}
// Rising Edge: the blade swept up from low to high, a rising smear behind it, sparks thrown up.
function wrrising() {
  const out = [...tile('steelbg', 'active'), ...aura(9, 6, 6, '#ffffff')];
  out.push(...solid([...arcPts(3, 14, 12, 12, -78, -8, 14), ...arcPts(2.4, 14.6, 10.8, 10.8, -12, -74, 14)], mix(STEEL, '#9fb4e6', 0.3), { ink: SLATE, d: 0.35 }), S(arcPts(3, 14, 11.7, 11.7, -70, -14, 12).concat(arcPts(3, 14, 11.2, 11.2, -16, -68, 12)), '#ffffff'));
  out.push(...sword([5, 14.4], [11.2, 1.6], { w: 2, gem: '#7fd8ff' }));
  for (const [x, y] of [[13.4, 4.4], [12.6, 7.6]]) out.push(...steelLine([[x, y + 2.4], [x, y]], 0.3));
  out.push(...spark(11.2, 1.8, 1.4));
  return out;
}
// Whirlwind: a blade held flat, two rings of steel smear whirling round it.
function wrwhirl() {
  const out = [...tile('steelbg', 'active'), ...aura(8, 8.6, 6.4, '#ffffff')];
  for (const [y, r, a0, a1] of [[10.6, 6.6, 200, 500], [7, 5.2, 20, 320]]) out.push(S(arcPts(8, y, r, r * 0.34, a0, a1, 24), SLATE), S(arcPts(8, y, r - 0.3, r * 0.3, a0 + 8, a1 - 8, 22), mix(STEEL, '#ffffff', 0.5)));
  out.push(...sword([1.6, 9], [14.6, 8.4], { w: 1.8, gem: '#7fd8ff' }), ...spark(2.4, 4, 1.1), ...spark(13.6, 13, 1));
  return out;
}
// Sword Wave: a crescent of steel flying ahead, the hilt that threw it just at the edge.
function wrwave() {
  const out = [...tile('steelbg', 'active'), ...aura(10, 8, 6, '#ffffff')];
  for (const y of [5.2, 10.8]) out.push(...steelLine([[1.2, y], [5.6, y]], 0.3));
  out.push(...solid([...arcPts(5.4, 8, 8.4, 6.6, -62, 62, 16), ...arcPts(1.8, 8, 9.4, 6.2, 54, -54, 16)], STEEL, { ink: SLATE, d: 0.4 }));
  out.push(S(arcPts(5.4, 8, 8.2, 6.4, -48, 48, 12), '#ffffff'), ...spark(13.8, 8, 1.4));
  return out;
}
// Crash Down: the blade driven point-down into the floor, cracks running out, dust and chips bouncing up.
function wrcrash() {
  const out = [...tile('steelbg', 'active'), ...aura(8, 11, 6.4, '#ffffff')];
  out.push(S(rect(0, 13, 16, 3), mix(cur.deep, '#1c1230', 0.2)));
  for (const pts of [[[8, 13.2], [5.6, 14], [3.4, 13.4], [1, 14.4]], [[8, 13.2], [10.6, 14.2], [12.4, 13.4], [15, 14.2]]]) out.push(S(tube(pts, 0.35, 0.2), SLATE));
  out.push(...puffs([[3.4, 12, 1.5], [12.6, 12, 1.5]], '#e9e0f4'));
  out.push(...sword([8, 2], [8, 13.6], { w: 2, gem: '#7fd8ff' }));
  out.push(...steelLine([[4, 9], [3.2, 6.4]], 0.3), ...steelLine([[12, 9], [12.8, 6.4]], 0.3), ...spark(13.6, 3.4, 1.1));
  return out;
}

// Crescent Rise: a great crescent of steel swept up over the top, the blade at its high end
// pointing at the sky, sparks thrown up off it.
function wrcrescent() {
  const out = [...tile('steelbg', 'active'), ...aura(8, 8, 6.4, '#ffffff')];
  out.push(...solid([...arcPts(8, 10.4, 6.8, 7.4, 24, -204, 22), ...arcPts(8, 10.8, 5, 5.6, -196, 16, 22)], mix(STEEL, '#9fb4e6', 0.3), { ink: SLATE, d: 0.35 }));
  out.push(S(arcPts(8, 10.6, 6.1, 6.6, 6, -186, 20), '#ffffff'));
  out.push(...sword([10.6, 14.6], [6.4, 1.8], { w: 2, gem: '#7fd8ff' }), ...spark(6.4, 2, 1.4), ...spark(13.4, 4.6, 0.9));
  return out;
}
// Petal Flip: a loop over backwards, petals thrown off it, the blade cut up at its start.
function wrpetal() {
  const out = [...tile('steelbg', 'active'), ...aura(7.6, 8, 6, '#ffffff')];
  out.push(S(tube(arcPts(7, 8.6, 4.8, 4.8, 70, -230, 18), 0.95, 0.35), SLATE), S(tube(arcPts(7, 8.6, 4.8, 4.8, 66, -224, 18), 0.6, 0.2), '#ffffff'));
  out.push(...puffs([[2.2, 4.4, 0.9], [3.6, 13.2, 0.8], [12.2, 2.6, 0.75]], '#ffd6ea', { ink: '#a03a6a' }));
  out.push(...sword([10.4, 14.4], [13.8, 3.6], { w: 1.8, gem: '#7fd8ff' }), ...spark(13.8, 3.6, 1.2));
  return out;
}
// ---- The specials, Smash style (2026-12-04): one Special key and a direction ----
// Steel Wave: a long, flat crescent of steel skimming low along the floor, little splashes kicked
// up under it like a skipped stone, speed lines behind.
function wrsteel() {
  const out = [...tile('steelbg', 'active'), ...aura(9.4, 10, 6, '#ffffff')];
  for (const [y, x0] of [[7.6, 0.8], [12.6, 1.4]]) out.push(...steelLine([[x0, y], [x0 + 3.8, y]], 0.3));
  out.push(...solid([...arcPts(4.6, 10.2, 10.4, 3.6, -72, 72, 18), ...arcPts(1.6, 10.2, 11.2, 2.8, 62, -62, 18)], STEEL, { ink: SLATE, d: 0.4 }));
  out.push(S(arcPts(4.6, 10.2, 10.2, 3.3, -56, 56, 14), '#ffffff'));
  out.push(...puffs([[7, 14.2, 0.9], [11.2, 14.4, 1.1]], '#e9e0f4'), ...spark(14.6, 10.2, 1.3));
  return out;
}
// Lunge: the blade driven in point first along a run of speed lines, ripping up at the end in a
// rising smear.
function wrlunge() {
  const out = [...tile('steelbg', 'active'), ...aura(10, 8, 6, '#ffffff')];
  for (const [y, x0] of [[9.8, 0.6], [12.4, 1.2], [14.6, 2.2]]) out.push(...steelLine([[x0, y], [x0 + 4.6, y]], 0.35));
  out.push(...solid([...arcPts(6, 15, 9.6, 9.6, -16, -66, 12), ...arcPts(6, 15, 8, 8, -62, -20, 12)], mix(STEEL, '#9fb4e6', 0.3), { ink: SLATE, d: 0.35 }));
  out.push(...sword([3.2, 13.8], [12.4, 6], { w: 2, gem: '#7fd8ff' }), ...spark(12.8, 5.6, 1.4));
  return out;
}
// Skylark (2026-12-04): one big circle of steel nearly closed round a blade sweeping up and
// ahead, the somersault's path, with two soft wing curves lifting off its top.
function wrskylark() {
  const out = [...tile('steelbg', 'active'), ...aura(8, 8, 6.4, '#ffffff')];
  out.push(S(tube(arcPts(8, 8.6, 5.8, 5.8, 120, 400, 22), 0.85, 0.3), SLATE), S(tube(arcPts(8, 8.6, 5.8, 5.8, 126, 394, 20), 0.45, 0.15), '#ffffff'));
  for (const k of [-1, 1]) out.push(S(tube([[8, 3.2], [8 + 1.6 * k, 2.2], [8 + 3 * k, 2.6]], 0.6, 0.2), mix(STEEL, '#9fb4e6', 0.3)));
  out.push(...sword([4.4, 13.6], [11.8, 3.4], { w: 2, gem: '#7fd8ff' }), ...spark(12, 3.2, 1.4));
  return out;
}
// Reel Cut (2026-12-04): a blade reaching low along the floor, its point hooked down, and a curved
// line looping back from the point toward the hilt: reeled in.
function wrhook() {
  const out = [...tile('steelbg', 'active'), ...aura(8, 10, 6.4, '#ffffff')];
  out.push(...steelLine([[1, 14.6], [15, 14.6]], 0.3));
  out.push(S(tube(arcPts(8.6, 9.4, 5.4, 3.6, 10, 170, 16), 0.8, 0.25), SLATE), S(tube(arcPts(8.6, 9.4, 5.4, 3.6, 16, 164, 14), 0.4, 0.12), '#ffffff'));
  out.push(...sword([3, 8.6], [14.2, 12.6], { w: 2, gem: '#7fd8ff' }), ...spark(14, 12.8, 1.4));
  return out;
}
// Whirligig (2026-12-04, the spin): a level blade inside the flat oval of its spin seen a little
// from above, the far side of the ring faint behind it, the near side bright across it.
function whirligig() {
  const out = [...tile('steelbg', 'active'), ...aura(8, 9.6, 6.4, '#ffffff')];
  out.push(S(tube(arcPts(8, 10, 6.6, 2.8, 180, 360, 18), 0.5, 0.2), mix(STEEL, '#9fb4e6', 0.45)));
  out.push(...sword([2.2, 11], [13.6, 9.2], { w: 2, gem: '#7fd8ff' }));
  out.push(S(tube(arcPts(8, 10, 6.6, 2.8, 0, 180, 18), 0.9, 0.3), SLATE), S(tube(arcPts(8, 10, 6.6, 2.8, 8, 172, 16), 0.45, 0.15), '#ffffff'));
  out.push(...spark(14, 9, 1.4));
  return out;
}
// Bull Rush: the blade levelled like a horn, charging, a pile of little monsters bouncing on it,
// dust kicked up behind.
function bullrush() {
  const out = [...tile('steelbg', 'active'), ...aura(9.6, 9.6, 6, '#ffffff')];
  for (const [y, x0] of [[4.6, 0.6], [7.4, 0.2]]) out.push(...steelLine([[x0, y], [x0 + 3.6, y]], 0.35));
  out.push(...puffs([[2.2, 13.6, 1.6], [4.2, 14, 1.1], [1.2, 11.6, 0.9]], '#e9e0f4'));
  out.push(...sword([3.4, 12.2], [15.2, 11.2], { w: 2, gem: '#7fd8ff' }));
  // The pile: three round little monsters stacked on the blade, the top one tipping back.
  for (const [x, y, r, c] of [[11.6, 9, 1.9, '#ffb3c7'], [11.2, 5.6, 1.7, '#ffd98a'], [10.2, 2.6, 1.5, '#a8e6b8']]) out.push(...solid(arcPts(x, y, r, r * 0.92, 0, 360, 14), c, { ink: SLATE, d: 0.3 }));
  return out;
}
// Battle Shout: a round little face mid-yell, steam puffs either side, rings of sound rolling out.
function swordboomerang() {
  const out = [...tile('steelbg', 'active'), ...aura(8, 8, 6.4, '#ffffff')];
  // Its spin: two soft sweeps round it, and a curl of wind looping back the way it came.
  for (const [a0, a1] of [[200, 300], [20, 120]]) out.push(S(tube(arcPts(8, 8, 6.4, 6.4, a0, a1, 12), 0.9, 0.3), '#ffd0e2'));
  out.push(S(tube(arcPts(3.6, 11.4, 2.6, 1.6, 90, 300, 12), 0.6, 0.2), '#ffffff'));
  // The sword, flung end over end on the slant.
  out.push(...sword([3.4, 12.4], [12.8, 3.2], { w: 2, gem: '#7fd8ff' }));
  out.push(...spark(12.6, 3.4, 1.2));
  return out;
}
function leapslam() {
  const out = [...tile('steelbg', 'active'), ...aura(8, 9, 6.2, '#ffffff')];
  // Her arc up and over, a dotted soft trail, and the thud of dust where she comes down.
  out.push(S(tube(arcPts(7, 12, 5.6, 8.4, 180, 330, 14), 0.8, 0.3), '#ffd0e2'));
  out.push(...puffs([[9.8, 13.2, 1.3], [13.2, 13.2, 1.3], [11.5, 12.4, 1.5]], '#f8f3fc'));
  out.push(...sword([11.5, 3.2], [11.5, 12.6], { w: 2, gem: '#7fd8ff' }));
  out.push(...spark(4.2, 4.4, 1.1));
  return out;
}
// Fireball Golf: a fireball arcing off in three bounces from a little tee, its flame streaming back,
// the giant staff's head swung through low on the left, a splash where it lands.
function fireballgolf() {
  const out = [...tile('magebg', 'active'), ...aura(10, 7, 6, '#ffd25a')];
  // The bounces: a soft dotted arc of three hops.
  for (const [cx, cy, rx, ry] of [[6.6, 12.4, 2.6, 4], [10.6, 12.4, 1.8, 2.8], [13.6, 12.4, 1.2, 1.8]]) out.push(S(tube(arcPts(cx, cy, rx, ry, 180, 360, 12), 0.35, 0.2), '#ffe2a8'));
  // The staff's head swung through low, and the little tee.
  out.push(S(tube([[1.2, 6.4], [3.6, 13.2]], 0.8, 0.8), '#6a4a8a'));
  out.push(...solid(arcPts(3.8, 13.4, 1.3, 1.1, 0, 360, 12), '#ffd25a', { ink: SLATE, d: 0.3 }));
  // The fireball at the top of its first hop, its flame streaming back.
  out.push(...puffs([[5.4, 9.6, 0.8], [6.4, 8.8, 1.1]], '#ff9a3c'));
  out.push(...solid(arcPts(8, 8.2, 1.9, 1.9, 0, 360, 16), '#ff9a3c', { ink: SLATE, d: 0.3 }));
  out.push(...solid(arcPts(8.3, 7.9, 1, 1, 0, 360, 12), '#fff4cf'));
  // The splash where it lands.
  out.push(...puffs([[14.2, 13.4, 0.9], [15.2, 13.6, 0.6], [13.2, 13.6, 0.6]], '#ffd25a'));
  out.push(...spark(12.2, 3.6, 1));
  return out;
}
// Bomb Arrow: the trick arrow flying up and to the right, a round plum bomb on its head, its curly
// fuse fizzing gold, pink fletching at the tail.
function bombarrow() {
  const out = [...tile('sunbg', 'active'), ...aura(10, 7, 6, '#ffd27a')];
  // The shaft and its fletching.
  out.push(S(tube([[2.6, 13.4], [8.6, 7.6]], 0.55, 0.55), '#fff3e0'));
  out.push(...solid([[2, 12.2], [3.6, 12.6], [3.4, 14.2], [1.6, 13.4]], '#ff8fb0', { ink: SLATE, d: 0.3 }));
  // The bomb: plum, a cream shine, a gold cap, a curly fuse and its spark.
  out.push(...solid(arcPts(10, 6.4, 3.4, 3.4, 0, 360, 18), '#6a58a3', { ink: SLATE, d: 0.3 }));
  out.push(...solid(arcPts(8.9, 5.3, 1.1, 0.7, 0, 360, 10), '#fffaf0'));
  out.push(...solid([[10.6, 2.6], [12.2, 2.9], [12, 3.9], [10.4, 3.6]], '#f2c46a', { ink: SLATE, d: 0.2 }));
  out.push(S(tube([[11.6, 2.8], [12.6, 1.8], [13.6, 2.2]], 0.3, 0.3), '#b98a62'));
  out.push(...spark(14, 1.8, 1.2, '#ffd27a'));
  out.push(...spark(4, 4, 0.8));
  return out;
}
// Arrow Rain: a soft little cloud up top, a fan of arrows raining down out of it, a puff where one
// lands.
function arrowrain() {
  const out = [...tile('sunbg', 'active'), ...aura(8, 6, 6, '#ffd2e0')];
  out.push(...puffs([[4.8, 4, 1.8], [8, 3.2, 2.3], [11.2, 4, 1.9], [8, 4.8, 1.8]], '#fff4f8'));
  out.push(...puffs([[7.2, 2.6, 1.1], [10.2, 3.2, 0.9]], '#ffffff'));
  for (const [x0, y0, x1, y1] of [[4.6, 6.4, 3.6, 12.4], [8, 6.8, 7.6, 14], [11.4, 6.4, 12.4, 11.6], [6.4, 7.6, 5.8, 10.4], [9.8, 8, 10.2, 11.2]]) {
    out.push(S(tube([[x0, y0], [x1, y1]], 0.35, 0.35), '#fff3e0'));
    out.push(...solid([[x1 - 0.7, y1 - 0.4], [x1 + 0.7, y1 - 0.4], [x1 + (x1 - x0) * 0.12, y1 + 1.1]], '#eef2fb', { ink: SLATE, d: 0.2 }));
    out.push(...solid([[x0 - 0.6, y0 - 0.5], [x0 + 0.6, y0 - 0.5], [x0, y0 + 0.6]], '#ff8fb0'));
  }
  out.push(...puffs([[7.6, 14.4, 0.8], [6.6, 14.6, 0.5], [8.6, 14.6, 0.5]], '#ffe0ea'));
  return out;
}
// Grapple Arrow: a rope arrow bitten in up in the top right corner, its rope curving down to the
// bottom left, a little gold ring where it ties on, a puff where it bit.
function grapplearrow() {
  const out = [...tile('sunbg', 'active'), ...aura(11, 5, 5.6, '#ffe9cf')];
  out.push(S(tube(arcPts(14, 15, 11.4, 9.6, 180, 270, 14), 0.55, 0.55), '#c48a5a'));
  out.push(S(tube(arcPts(14, 15, 11.4, 9.6, 180, 270, 14), 0.2, 0.2), '#ffe9cf'));
  out.push(S(tube([[9.4, 6.6], [12.6, 3.4]], 0.45, 0.45), '#fff3e0'));
  out.push(...solid([[12, 2.6], [14.2, 1.8], [13.4, 4]], '#eef2fb', { ink: SLATE, d: 0.2 }));
  out.push(...solid([[8.8, 6], [9.8, 6.2], [9.4, 7.4], [8.4, 7]], '#ff8fb0'));
  out.push(...solid(arcPts(9.2, 6.8, 0.9, 0.9, 0, 360, 10), '#f2c46a', { ink: SLATE, d: 0.2 }));
  out.push(...puffs([[13.8, 4.4, 0.8], [14.8, 3.2, 0.6]], '#fffaf0'));
  out.push(...spark(3.6, 4, 0.9));
  return out;
}
// Balloon Arrow: a round pink balloon floating up top, its curly string down to an arrow below,
// a little shine on it.
function balloonarrow() {
  const out = [...tile('sunbg', 'active'), ...aura(9, 6, 6, '#ffd3e4')];
  out.push(S(tube([[9, 10.6], [8.2, 11.8], [9.2, 12.8], [8.4, 13.8]], 0.25, 0.25), '#c99aa6'));
  out.push(S(tube([[3.4, 14], [12.6, 14]], 0.45, 0.45), '#fff3e0'));
  out.push(...solid([[12.4, 13.2], [14.4, 14], [12.4, 14.8]], '#eef2fb', { ink: SLATE, d: 0.2 }));
  out.push(...solid([[2.6, 13.2], [3.8, 13.4], [3.8, 14.6], [2.6, 14.8]], '#ff8fb0'));
  out.push(...solid(arcPts(9.2, 6.4, 4, 4.4, 0, 360, 20), '#ff9ec4', { ink: SLATE, d: 0.3 }));
  out.push(...solid([[8.4, 11], [10, 11], [9.2, 10.2]], '#e56f9c'));
  out.push(...solid(arcPts(7.6, 4.6, 1.1, 1.6, 0, 360, 10), '#ffffff'));
  out.push(...spark(14, 3, 0.9));
  return out;
}
// Ricochet Arrow: two soft hop arcs bouncing across the bottom, a little gold star at each bonk, and
// the arrow springing up off the last one, its round pink rubber ball for a tip.
function ricochetarrow() {
  const out = [...tile('sunbg', 'active'), ...aura(9, 10, 6, '#ffe2c2')];
  out.push(S(tube(arcPts(4.2, 12.6, 2.6, 4.4, 180, 360, 12), 0.3, 0.3), '#ffc6d8'));
  out.push(S(tube(arcPts(9.6, 12.6, 2.8, 5.6, 180, 360, 12), 0.3, 0.3), '#ffc6d8'));
  out.push(...solid(arcPts(6.8, 12.6, 1.1, 1.1, 0, 360, 10), '#ffd36e', { ink: SLATE, d: 0.2 }));
  out.push(...solid(arcPts(12.4, 12.6, 1.1, 1.1, 0, 360, 10), '#ffd36e', { ink: SLATE, d: 0.2 }));
  out.push(S(tube([[10.8, 11], [13.2, 6]], 0.45, 0.45), '#fff3e0'));
  out.push(...solid([[10.2, 11.2], [11, 10.2], [11.6, 11.8]], '#ff8fb0'));
  out.push(...solid(arcPts(13.5, 5.2, 1.6, 1.6, 0, 360, 14), '#ff8fb0', { ink: SLATE, d: 0.25 }));
  out.push(...solid(arcPts(13.1, 4.7, 0.5, 0.35, 0, 360, 8), '#ffffff'));
  out.push(...spark(3.4, 4, 0.9));
  return out;
}
// Backflip Shot: a looping curl of motion swooping up and back over the tile, and three little
// arrows fanned down out of the top of it toward the bottom right.
function backflipshot() {
  const out = [...tile('sunbg', 'active'), ...aura(8, 8, 6, '#ffe2c2')];
  out.push(S(tube(arcPts(6.4, 8, 4, 4.6, 20, 330, 18), 0.55, 0.15), '#ffc6d8'));
  out.push(S(tube(arcPts(6.4, 8, 4, 4.6, 20, 330, 18), 0.2, 0.05), '#fff4f8'));
  for (const [x1, y1, x2, y2] of [[8.6, 4.4, 13.6, 6.6], [8.6, 4.6, 13, 9.6], [8.4, 4.8, 11.4, 12.6]]) {
    out.push(S(tube([[x1, y1], [x2, y2]], 0.35, 0.35), '#fff3e0'));
    const a = Math.atan2(y2 - y1, x2 - x1);
    const c = Math.cos(a);
    const sn = Math.sin(a);
    out.push(...solid([[x2 - sn * 0.8, y2 + c * 0.8], [x2 + c * 1.6, y2 + sn * 1.6], [x2 + sn * 0.8, y2 - c * 0.8]], '#eef2fb', { ink: SLATE, d: 0.2 }));
  }
  out.push(...spark(3, 13, 0.9));
  return out;
}
// Phantom Rush: her path zig-zagging back and forth across the tile, a soft lilac ribbon fading
// toward its start, two pale after-image dashes behind it, and her dagger cutting on the slant.
function phantomrush() {
  const out = [...tile('shadowbg', 'active'), ...aura(8, 8, 6.4, '#cdbaff')];
  out.push(S(tube([[2.4, 4.4], [13, 6.2], [3, 9.4], [13.4, 11.6]], 0.25, 1.1), '#c9b6ff'));
  out.push(S(tube([[2.4, 4.4], [13, 6.2], [3, 9.4], [13.4, 11.6]], 0.08, 0.4), '#ffffff'));
  out.push(S(tube([[3.4, 2.6], [7, 3.1]], 0.4, 0.15), '#f4efff'), S(tube([[3, 13.2], [6.4, 13.6]], 0.4, 0.15), '#f4efff'));
  out.push(...sword([7.6, 10.8], [13.4, 3.4], { w: 1.9, glen: 2, gw: 3, metal: '#ebe4ff', gem: '#b9a2f0' }));
  out.push(...spark(13.2, 3.6, 1));
  return out;
}
// Whirl Dance: a lilac swirl of ribbon spinning round the middle of the tile, a dagger flashing at
// either end of it, and little sparkles flung off as it turns.
function whirldance() {
  const out = [...tile('shadowbg', 'active'), ...aura(8, 8, 6.4, '#cdbaff')];
  const loop = arcPts(8, 8.6, 5, 2.4, 200, 520, 22);
  out.push(S(tube(loop, 0.2, 1), '#c9b6ff'), S(tube(loop, 0.06, 0.36), '#ffffff'));
  out.push(...sword([4.4, 10.2], [1.4, 5.8], { w: 1.6, glen: 1.6, gw: 2.4, metal: '#ebe4ff', gem: '#b9a2f0' }));
  out.push(...sword([11.6, 7], [14.6, 11.4], { w: 1.6, glen: 1.6, gw: 2.4, metal: '#ebe4ff', gem: '#b9a2f0' }));
  out.push(...spark(8, 3.6, 0.9), ...spark(3.2, 13, 0.7), ...spark(13.4, 4.6, 0.7));
  return out;
}
// Shadow Dash: a row of three round shadow puffs fading away behind, soft speed lines through them,
// and her dagger out ahead zipping up on a slant.
function shadowdash() {
  const out = [...tile('shadowbg', 'active'), ...aura(8, 8, 6.4, '#cdbaff')];
  out.push(...puffs([[3, 12, 1.3]], '#6f5bb8'), ...puffs([[5.6, 10.2, 1.7]], '#8b74d6'), ...puffs([[8.4, 8.2, 2.1]], '#b39cf2'));
  for (const [x1, y1, x2, y2] of [[1.4, 10.4, 7.4, 6.4], [2.6, 13.6, 9.2, 9]]) out.push(S(tube([[x1, y1], [x2, y2]], 0.1, 0.45), '#ffffff'));
  out.push(...sword([9.6, 9.4], [14, 3.4], { w: 1.8, glen: 1.8, gw: 2.8, metal: '#ebe4ff', gem: '#b9a2f0' }));
  out.push(...spark(14, 3.4, 1));
  return out;
}
// Twin Boomerang: two lilac loops out of the left, one arching high and one skimming low, crossing
// at the far end, and a dagger whirling on each, one on the way out, one on the way home.
function twinboomerang() {
  const out = [...tile('shadowbg', 'active'), ...aura(8, 8, 6.4, '#cdbaff')];
  const hi = [[2.2, 9], [5, 4.6], [9.4, 3.8], [13.6, 7.2], [13.8, 9]];
  const lo = [[2.2, 9], [5.4, 12.2], [9.6, 12.6], [13.4, 10.6], [13.8, 9]];
  for (const path of [hi, lo]) {
    out.push(S(tube(path, 0.2, 0.9), '#c9b6ff'));
    out.push(S(tube(path, 0.06, 0.32), '#ffffff'));
  }
  out.push(...sword([7, 6.2], [10.4, 2.2], { w: 1.6, glen: 1.6, gw: 2.4, metal: '#ebe4ff', gem: '#b9a2f0' }));
  out.push(...sword([11.4, 10.4], [7.6, 13.6], { w: 1.6, glen: 1.6, gw: 2.4, metal: '#ebe4ff', gem: '#b9a2f0' }));
  out.push(...spark(13.6, 9, 0.9));
  return out;
}
// Flash Storm: a soft ring of her smoke in the middle of the tile, and quick thin cut-lines
// flashing in on it from every side, a tiny star where each one meets the middle.
function flashstorm() {
  const out = [...tile('shadowbg', 'active'), ...aura(8, 8.4, 6.4, '#d6c6ff')];
  out.push(...puffs([[8, 9.4, 2.2], [5.8, 8.8, 1.4], [10.2, 8.8, 1.4]], '#b9a2f0'));
  out.push(...puffs([[7.4, 8.4, 1], [9.4, 8.6, 0.8]], '#f4efff'));
  for (const [x1, y1, x2, y2] of [[1.8, 3.2, 6, 6.6], [14.2, 3, 10.2, 6.4], [1.6, 13.4, 5.6, 10.8], [14.4, 13.2, 10.4, 10.6], [8, 1.4, 8, 5]]) out.push(S(tube([[x1, y1], [x2, y2]], 0.12, 0.55), '#ffffff'));
  out.push(...spark(6.2, 6.6, 0.8), ...spark(10.4, 6.4, 0.7), ...spark(8, 5.2, 0.9));
  return out;
}
// Lightning Rod: a little gold rod standing in the floor, its glass ball lit, a round storm cloud
// over it striking down onto it, and a bolt jumping off it to the side.
function lightningrod() {
  const out = [...tile('magebg', 'active'), ...aura(8, 9, 6.2, '#9fdcff')];
  // The cloud: round slate-blue puffs, white on top.
  out.push(...puffs([[4.6, 4.4, 2], [7.6, 3.4, 2.5], [10.8, 4.2, 2.2], [8, 5.2, 2.2]], '#a9b8e8'));
  out.push(...puffs([[7.2, 2.8, 1.3], [10.2, 3.4, 1.1]], '#f4f7ff'));
  // The strike down onto the ball, and the jump off it.
  out.push(...bolt([[7.8, 6.4], [8.8, 7.6], [7.6, 8.4], [8.2, 9.2]], 1.1, '#8fd4ff', { ink: '#2f4fd0', d: 0.3 }));
  out.push(...bolt([[9, 9.8], [11, 9.2], [12.2, 10.6], [14.2, 10.2]], 0.8, '#8fd4ff', { ink: '#2f4fd0', d: 0.3 }));
  // The rod: its gold shaft, its stone foot, its glass ball.
  out.push(S(tube([[8.2, 10.6], [8.2, 14]], 0.7, 0.7), '#f2cf6a'));
  out.push(...solid(arcPts(8.2, 14.2, 1.8, 1, 180, 360, 10), '#c9bfe0', { ink: SLATE, d: 0.3 }));
  out.push(...solid(arcPts(8.2, 10, 1.3, 1.3, 0, 360, 14), '#fffbe0', { ink: SLATE, d: 0.3 }));
  out.push(...spark(3.4, 9.6, 0.9));
  return out;
}
// Blizzard: the giant staff held up, its crystal blazing, snow driven sideways on wavy gusts of icy
// wind right across the tile.
function blizzard() {
  const out = [...tile('magebg', 'active'), ...aura(8, 8, 6.2, '#c4f0ff')];
  // The gusts, streaking across.
  out.push(S(tube([[1.4, 4.6], [5, 4], [8.4, 4.8], [12.6, 4.2]], 0.25, 0.7), '#a8dcf6'));
  out.push(S(tube([[2.2, 10.4], [6.4, 9.8], [10.2, 10.8], [14.6, 10.2]], 0.3, 0.8), '#f2fbff'));
  // The staff held up, its crystal lit.
  out.push(S(tube([[8.4, 6.2], [7.8, 15]], 0.8, 0.8), '#6a4a8a'));
  out.push(...solid(arcPts(8.5, 5.4, 1.5, 1.5, 0, 360, 14), '#c4f0ff', { ink: SLATE, d: 0.3 }));
  out.push(...spark(8.5, 5.4, 1.1, '#ffffff'));
  // The snow, flying.
  for (const [x, y, r] of [[3, 2.6, 0.8], [12.6, 2, 0.9], [4.2, 7.4, 0.9], [13.2, 7, 0.8], [2.6, 12.8, 0.7], [11.6, 13.2, 0.9], [5.6, 14.6, 0.6]]) out.push(...spark(x, y, r, '#ffffff'));
  return out;
}
// Healing Wave: the staff held up, its crystal glowing minty, two rings of healing water rolling
// out round its foot, bubbles rising off them and a sparkle over it.
function healingwave() {
  const out = [...tile('magebg', 'buff'), ...aura(8, 8, 6.2, '#9ff0dc')];
  // The rings rolling out.
  out.push(S(tube(arcPts(8, 12.6, 6.4, 2, 0, 360, 24), 0.55, 0.55), '#5fd8c4'));
  out.push(S(tube(arcPts(8, 12.6, 3.8, 1.2, 0, 360, 18), 0.45, 0.45), '#d8fff3'));
  // The staff, held up.
  out.push(S(tube([[8, 4.4], [8, 13]], 0.8, 0.8), '#6a4a8a'));
  out.push(...solid(arcPts(8, 3.6, 1.6, 1.6, 0, 360, 14), '#d8fff3', { ink: SLATE, d: 0.3 }));
  out.push(...spark(8, 3.6, 1, '#ffffff'));
  // Bubbles and a sparkle.
  for (const [x, y, r] of [[3.2, 9.4, 0.65], [4.2, 6.8, 0.5], [12.6, 9, 0.6], [12, 6.2, 0.45]]) out.push(...solid(arcPts(x, y, r, r, 0, 360, 10), '#ffffff', { ink: '#2e9aa6', d: 0.2 }));
  out.push(...spark(12.8, 2.8, 1, '#ffffff'));
  return out;
}
// Thunder Blink: a zig-zag streak of blue lightning racing up across the tile from a pop of sparks
// where she was, a bright ball of light (her) at its head, and a burst of sparks where she lands.
function thunderblink() {
  const out = [...tile('magebg', 'active'), ...aura(10, 6, 6.2, '#9fdcff')];
  // Where she was: a little ring of spark puffs.
  out.push(...puffs([[2.6, 12.6, 0.9], [4.6, 13.8, 0.8], [2.4, 14.6, 0.6], [5, 12, 0.6]], '#c6ecff'));
  // The streak, glow then bolt.
  const path = [[3.6, 13], [6.2, 10.6], [5.4, 9.4], [8.4, 7.6], [7.8, 6.6], [10.6, 5.4]];
  out.push(S(tube(path, 1.4, 1.6), '#5c9cff'));
  out.push(...bolt(path, 1.0, '#8fd4ff', { ink: '#2f4fd0', d: 0.3 }));
  // Her, as a ball of light, and the sparks popping out round her.
  out.push(...solid(arcPts(11.4, 4.8, 1.9, 1.9, 0, 360, 14), '#e2f6ff', { ink: '#2f4fd0', d: 0.3 }));
  out.push(...spark(11.4, 4.8, 1.2, '#ffffff'));
  for (const [x, y, r] of [[14, 2.6, 0.8], [14.4, 6.6, 0.7], [9, 2.2, 0.7]]) out.push(...spark(x, y, r, '#ffffff'));
  return out;
}
// Meteor Bonk: a ring of fire open in the night sky, the meteor dropping out of it on a slant with
// a tail of round flames, and the boom where it lands.
function meteorbonk() {
  const out = [...tile('magebg', 'active'), ...aura(9, 10, 6.2, '#ffd25a')];
  // The ring up top left.
  out.push(S(tube(arcPts(4.6, 3.6, 3.4, 1.2, 0, 360, 20), 0.55, 0.55), '#ff9a3c'));
  out.push(S(tube(arcPts(4.6, 3.6, 3.4, 1.2, 0, 360, 20), 0.25, 0.25), '#fff4cf'));
  // The flame tail down to the meteor.
  out.push(...puffs([[6.2, 5.6, 0.9], [7.4, 7, 1.2], [8.6, 8.4, 1.5]], '#ff9a3c'));
  out.push(...puffs([[7.4, 7, 0.6], [8.6, 8.4, 0.8]], '#ffd25a'));
  // The meteor: a round rock with a molten crack.
  out.push(...solid(arcPts(10.2, 10.2, 2.4, 2.4, 0, 360, 16), '#b8607a', { ink: SLATE, d: 0.3 }));
  out.push(S(tube([[9.2, 10.4], [10.2, 10.8], [11.2, 9.8]], 0.4, 0.3), '#ffd25a'));
  // The boom on the floor.
  out.push(...puffs([[12.4, 13.4, 1.2], [14.2, 13.6, 0.9], [8.2, 13.6, 0.9]], '#ffd25a'));
  out.push(...spark(13.6, 6.2, 1));
  return out;
}
function battleshout() {
  const out = [...tile('steelbg', 'buff'), ...aura(7, 8.6, 6, '#ffffff')];
  for (const r of [7.4, 5.6]) out.push(S(tube(arcPts(7, 8.6, r, r * 0.86, -60, 60, 14), 0.5, 0.5), r > 6 ? '#ffd0e2' : '#ffffff'));
  out.push(...solid(arcPts(6, 8.8, 3.6, 3.4, 0, 360, 18), '#ffe2cf', { ink: SLATE, d: 0.3 }));
  // (Squeezed-shut eyes, a wide yelling mouth.)
  for (const x of [4.8, 7.2]) out.push(S(tube([[x - 0.7, 7.6], [x, 7.9], [x + 0.7, 7.6]], 0.3, 0.3), SLATE));
  out.push(...solid(arcPts(6.2, 10, 1.3, 1, 0, 360, 12), '#e0558d', { ink: SLATE, d: 0.2 }));
  out.push(...puffs([[1.6, 5.4, 1.1], [10.6, 4.6, 1.1]], '#f8f3fc'));
  return out;
}
// Earthsplitter: the sword stuck point-down in a crater, the ground dented round it, clods hopping
// out and a glint on the pommel end.
function earthsplitter() {
  const out = [...tile('steelbg', 'active'), ...aura(8, 11, 6.2, '#ffffff')];
  // The crater: a soft dent with a raised lip either side.
  out.push(...solid(arcPts(8, 12.6, 6.2, 2, 0, 360, 22), '#b8a4d6', { ink: SLATE, d: 0.3 }), ...solid(arcPts(8, 12.9, 4.4, 1.2, 0, 360, 18), '#6e5a96'));
  for (const s of [-1, 1]) out.push(...solid(arcPts(8 + s * 5.8, 11.8, 1.6, 0.9, 180, 360, 10), '#e9e0f4', { ink: SLATE, d: 0.25 }));
  out.push(...sword([8, 1.4], [8, 12.6], { w: 2.2, gem: '#7fd8ff' }));
  for (const [x, y, r] of [[3, 8.6, 0.8], [13.2, 7.8, 0.9], [4.6, 6, 0.6], [11.6, 5.4, 0.6]]) out.push(...solid(arcPts(x, y, r, r, 0, 360, 10), '#d8c8ec', { ink: SLATE, d: 0.25 }));
  out.push(...spark(8, 1.6, 1.4));
  return out;
}
// Guard Breaker: the blade brought straight down on a bubble, which bursts into pieces.
function wrbreaker() {
  const out = [...tile('steelbg', 'active'), ...aura(8, 10, 6.4, '#ffffff')];
  for (const [a0, a1] of [[-60, 40], [70, 160], [190, 236]]) out.push(S(tube(arcPts(8, 10.6, 4.8, 4.6, a0, a1, 10), 0.75, 0.75), '#9fd6ff'), S(tube(arcPts(8, 10.6, 4.8, 4.6, a0 + 6, a1 - 6, 8), 0.3, 0.3), '#ffffff'));
  for (const [x, y, k] of [[3, 4.6, 1], [13.2, 5.2, -1], [2.2, 9.4, 1], [13.8, 11, -1]]) out.push(...solid([[x, y], [x + 1.4 * k, y - 0.6], [x + 0.8 * k, y + 0.9]], '#bfe6ff', { ink: SLATE, d: 0.25 }));
  out.push(...sword([8, 0.6], [8, 8.6], { w: 2.2, gem: '#7fd8ff' }), ...spark(8, 6.4, 1.6));
  return out;
}
// Comet Dive: the blade driving down on a slant, point first, a comet's tail of steel streaming
// back up behind it.
function wrcomet() {
  const out = [...tile('steelbg', 'active'), ...aura(10.6, 10.6, 5.6, '#ffffff')];
  for (const [x, y] of [[1, 3.4], [3.2, 1.2], [1.4, 6.6]]) out.push(...steelLine([[x, y], [x + 3.6, y + 3.6]], 0.35));
  out.push(...puffs([[5.4, 5.6, 1.3], [3.8, 4, 1]], '#e9e0f4'));
  out.push(...sword([4.6, 4.6], [14, 14], { w: 2, gem: '#7fd8ff' }), ...spark(14, 14, 1.5));
  return out;
}

// ---------- Thunderguard (the Warrior remade: storm blue, white-gold lightning) ----------
const TGBLUE = '#4a78ff';
const TGINK = '#18226a';
const TGGOLD = '#ffd84a';
// A forked bolt from p0 to p1 through the tile: inked, banded, a white core.
function stormBolt(pts, w = 1) {
  return [S(tube(pts, 1.7 * w, 1.7 * w), TGINK), S(tube(pts, 1.3 * w, 1.3 * w), TGBLUE), S(tube(pts, 0.9 * w, 0.9 * w), TGGOLD), S(tube(pts, 0.4 * w, 0.4 * w), '#ffffff')];
}
// Thunderclap: a blade slammed flat on the ground, a ring of thunder bursting out.
function thunderclap() {
  const out = [...tile('stormbg', 'buff'), ...aura(8, 10, 6.6, TGGOLD, 1.2, 5)];
  for (const r of [6.6, 4.6]) out.push(S(arcPts(8, 11.6, r, r * 0.34, 0, 360, 26), r > 5 ? mix(TGBLUE, '#ffffff', 0.3) : TGGOLD));
  out.push(...sword([2.6, 10.8], [13.4, 10.8], { w: 1.6, gem: '#7fd8ff' }));
  for (const [x0, y0, x1, y1] of [[5, 8.6, 3.4, 4.4], [8, 8, 8.6, 3], [11, 8.6, 12.8, 4.6]]) out.push(...stormBolt([[x0, y0], [(x0 + x1) / 2 + 0.8, (y0 + y1) / 2], [x1, y1]], 0.6));
  return out;
}
// Static Guard: a shield outline of crackling static round a blade standing upright.
function staticguard() {
  const out = [...tile('stormbg', 'buff'), ...aura(8, 8, 6.4, TGGOLD)];
  out.push(...sword([8, 14.4], [8, 3.4], { w: 1.6, gem: '#7fd8ff' }));
  out.push(...stormBolt([[3, 13], [2.4, 9], [3.2, 6.4], [5.4, 3], [8, 2.2], [10.6, 3], [12.8, 6.4], [13.6, 9], [13, 13]], 0.7));
  return out;
}
// Storm Steel: a blade with lightning running down it.
function stormsteel() {
  const out = [...tile('stormbg', 'passive'), ...aura(8, 8, 6, TGGOLD)];
  out.push(...sword([12.6, 13], [3.2, 3], { w: 2, gem: '#7fd8ff' }));
  out.push(...stormBolt([[3.6, 6.2], [6.4, 6.6], [7, 9.4], [9.8, 9.8]], 0.7), ...glint(5, 4.6, 0.5));
  return out;
}
// Storm Body: a chest plate crackling with static.
function stormbody() {
  const out = [...tile('stormbg', 'passive'), ...aura(8, 8, 6, TGGOLD)];
  out.push(...solid([[3.6, 4], [12.4, 4], [13.4, 8], [11.6, 13.6], [4.4, 13.6], [2.6, 8]], mix(TGBLUE, '#ffffff', 0.25), { ink: TGINK, d: 0.35 }));
  out.push(S(tube([[8, 4.6], [8, 13]], 0.25, 0.25), TGINK), ...stormBolt([[4.6, 7], [6.4, 8.6], [5.6, 10.4], [7.4, 12]], 0.6), ...stormBolt([[11.4, 7], [9.6, 8.6], [10.4, 10.4], [8.6, 12]], 0.6));
  return out;
}

// ---------- Tempest (the Thunderguard's damage path: red lightning, speed) ----------
const TPRED = '#ff4a5e';
const TPINK = '#3a0a24';
const TPROSE = '#ffd2da';
function redBolt(pts, w = 1) {
  return [S(tube(pts, 1.7 * w, 1.7 * w), TPINK), S(tube(pts, 1.3 * w, 1.3 * w), '#d61f45'), S(tube(pts, 0.9 * w, 0.9 * w), TPRED), S(tube(pts, 0.4 * w, 0.4 * w), '#ffffff')];
}
// A streak: a long tapered ribbon of red light.
const redStreak = (a, b, w) => [S(tube([a, b], 0.1, w + 0.5), TPINK), S(tube([a, b], 0.05, w), TPRED), S(tube([a, b], 0.03, w * 0.45), TPROSE)];
// Flash Step: a bolt across the tile from a fading afterimage to a flash.
function flashstep() {
  const out = [...tile('redbg', 'active'), ...aura(11, 8, 6, TPRED)];
  out.push(S(oval(4, 8.4, 2.4, 3.4, 0, 18), mix(TPRED, cur.mid, 0.6)));
  out.push(...redBolt([[3, 9], [6.6, 7.2], [8.6, 9.4], [13.2, 7.6]], 0.9), ...spark(13.2, 7.6, 1.8, '#fff3f5'));
  return out;
}
// Thousand Cuts: red streaks crossing every way.
function thousandcuts() {
  const out = [...tile('redbg', 'active'), ...aura(8, 8, 6.4, TPRED)];
  for (const [a, b, w] of [[[2.6, 4], [13, 11.4], 1.1], [[3, 12.6], [12.6, 3.6], 1.1], [[1.8, 8.4], [14.2, 7.4], 0.9], [[6, 2.4], [9.6, 13.8], 0.8], [[4, 6.2], [12, 13], 0.7]]) out.push(...redStreak(a, b, w));
  out.push(...spark(8, 8, 1.6, '#fff3f5'));
  return out;
}
// Crimson Arc: two thin red crescents flung one after the other.
function crimsonarc() {
  const out = [...tile('redbg', 'active'), ...aura(9, 8, 6.4, TPRED)];
  for (const [x, k] of [[6.4, 0.9], [10.4, 1]]) out.push(...solid([...arcPts(x, 8, 5.6 * k, 5.6 * k, -70, 70, 14), ...arcPts(x - 1.4, 8, 5.2 * k, 5.4 * k, 70, -70, 14)], TPRED, { ink: TPINK, d: 0.3 }), S(arcPts(x, 8, 5.6 * k, 5.6 * k, -50, 50, 10), TPROSE));
  return out;
}
// Afterimage: the hero's red silhouette doubled behind a bright one.
function afterimage() {
  const out = [...tile('redbg', 'buff'), ...aura(9, 8, 6, TPRED)];
  for (const [x, c] of [[5.2, mix(TPRED, cur.mid, 0.5)], [7.4, TPRED]]) out.push(S(oval(x, 5.4, 2.2, 2.2, 0, 16), c), S(oval(x, 10.4, 2.4, 3.4, 0, 16), c));
  out.push(S(oval(10.2, 5.4, 2.2, 2.2, 0, 16), TPROSE), S(oval(10.2, 10.4, 2.4, 3.4, 0, 16), TPROSE), ...spark(13.4, 3.4, 1.2, '#fff3f5'));
  return out;
}
// Storm Blade: a blade with red lightning streaming off it.
function stormblade() {
  const out = [...tile('redbg', 'passive'), ...aura(8, 8, 6, TPRED)];
  out.push(...sword([12.6, 13], [3.2, 3], { w: 2, gem: '#ff9aa8' }));
  out.push(...redBolt([[3.8, 6.4], [6.2, 7.2], [6.8, 9.6], [9.4, 10.4]], 0.6), ...redStreak([1.4, 3.6], [5.6, 5], 0.6));
  return out;
}
// Red Thunder: a red bolt falling through a scatter of streaks.
function redthunder() {
  const out = [...tile('redbg', 'active'), ...aura(8, 9, 7, TPRED, 1.2, 5)];
  for (const [a, b] of [[[1.6, 5], [5.4, 3.4]], [[10.6, 3.6], [14.4, 5.6]], [[1.8, 12.4], [5.6, 10.8]], [[10.4, 11], [14.2, 12.8]]]) out.push(...redStreak(a, b, 0.6));
  out.push(...redBolt([[8.6, 1], [6.8, 6], [9.2, 7.4], [7.4, 14.2]], 1.3), ...spark(7.4, 13.6, 1.8, '#fff3f5'));
  return out;
}

// ---------- Stormwall (the Thunderguard's tank path: the storm as a fortress) ----------
const BWIND = '#4a4fb0';
const BWINK = '#141433';
const BWGOLD = '#ffcf5a';
function wallBolt(pts, w = 1) {
  return [S(tube(pts, 1.7 * w, 1.7 * w), BWINK), S(tube(pts, 1.3 * w, 1.3 * w), BWIND), S(tube(pts, 0.9 * w, 0.9 * w), BWGOLD), S(tube(pts, 0.4 * w, 0.4 * w), '#ffffff')];
}
// A storm cloud: one inked mass of lobes, darker underneath.
function stormCloud(bits, c = '#5c5a9c') {
  const out = bits.map(([x, y, r]) => S(oval(x, y, r + 0.45, r * 0.8 + 0.45, 0, 18), BWINK));
  out.push(...bits.map(([x, y, r]) => S(oval(x, y, r, r * 0.8, 0, 18), shade(c, -14))));
  out.push(...bits.map(([x, y, r]) => S(oval(x - r * 0.15, y - r * 0.2, r * 0.75, r * 0.58, 0, 18), c)));
  out.push(...bits.slice(0, 2).map(([x, y, r]) => S(oval(x - r * 0.3, y - r * 0.35, r * 0.32, r * 0.24, 0, 12), '#a4a4d8')));
  return out;
}
const rainLine = (x, y, l = 2.4) => [S(tube([[x, y], [x - l * 0.25, y + l]], 0.35, 0.35), '#d8dcff')];
// Lightning Cage: bars of lightning curving up into a dome, a crown of light at the top.
function lightningcage() {
  const out = [...tile('indigo', 'active'), ...aura(8, 9, 6.6, BWGOLD)];
  out.push(S(oval(8, 13, 6, 1.6, 0, 22), mix(BWIND, cur.mid, 0.4)));
  for (const [x0, w] of [[2.4, 0.55], [5, 0.7], [8, 0.75], [11, 0.7], [13.6, 0.55]]) out.push(...wallBolt([[x0, 13.2], [lerpN(x0, 8, 0.25), 7], [lerpN(x0, 8, 0.75), 3.6], [8, 3]], w));
  out.push(...spark(8, 3, 1.8, '#fff6d8'));
  return out;
}
const lerpN = (a, b, t) => a + (b - a) * t;
// Storm Wall: a sheet of driving rain under its cloud, bolts down both edges.
function stormbarrier() {
  const out = [...tile('indigo', 'buff'), ...aura(8, 9, 6.4, BWGOLD)];
  for (let j = 0; j < 9; j++) out.push(...rainLine(4.6 + (j % 3) * 2.4 + (j > 5 ? 1 : 0), 6.2 + Math.floor(j / 3) * 2.6));
  out.push(...wallBolt([[3.4, 14], [4, 10.6], [3.2, 8], [3.8, 5.6]], 0.6), ...wallBolt([[12.6, 14], [12, 10.6], [12.8, 8], [12.2, 5.6]], 0.6));
  out.push(...stormCloud([[5.4, 4, 2.4], [8.4, 3.2, 2.8], [11.2, 4.2, 2.2]]));
  return out;
}
// Magnetize: a lightning tendril hooked onto a far spark and hauling it in, motes streaming with it.
function magnetize() {
  const out = [...tile('indigo', 'active'), ...aura(7, 8, 6.4, BWGOLD)];
  out.push(...wallBolt([[2.4, 9], [5, 7.4], [7.4, 9.2], [10.2, 7.2], [13, 8]], 0.85));
  out.push(...wallBolt([[13, 8], [13.8, 10], [12.4, 11]], 0.5), ...spark(13, 8, 1.6, '#fff6d8'));
  for (const [x, y] of [[5, 12], [8.4, 12.8], [11, 11.6], [6.4, 4.6], [10, 4.8]]) out.push(S(tube([[x, y], [x + 1.6, y]], 0.2, 0.5), BWGOLD));
  out.push(...spark(2.4, 9, 1.1));
  return out;
}
// Overcast: a broad thundercloud spread wide, soft rain and flakes of gold light falling from it.
function overcast() {
  const out = [...tile('indigo', 'buff'), ...aura(8, 8, 6.4, BWGOLD)];
  out.push(...stormCloud([[3.6, 5.6, 2.4], [6.8, 4.4, 3], [10.2, 4.6, 2.8], [12.8, 5.8, 2.2]]));
  for (const [x, y] of [[4, 9.6], [7, 10.4], [10, 9.8], [12.4, 10.8], [5.4, 12.8], [9, 13]]) out.push(...rainLine(x, y, 2));
  out.push(...spark(8, 12.4, 1.1, BWGOLD), ...spark(11.4, 13.2, 0.8, BWGOLD), ...spark(3.6, 13.2, 0.8, BWGOLD));
  return out;
}
// Bedrock: a block of storm-dark stone, a gold vein of lightning frozen through it.
function bedrock() {
  const out = [...tile('indigo', 'passive'), ...aura(8, 8, 6, BWGOLD)];
  out.push(...solid([[3, 6], [7, 3.4], [12.6, 4.6], [13.6, 10], [10.4, 13.6], [4, 13], [2.4, 9.4]], '#6c6aac', { ink: BWINK, d: 0.4 }));
  out.push(S(clip([[3, 6], [7, 3.4], [12.6, 4.6], [13.6, 10], [10.4, 13.6], [4, 13], [2.4, 9.4]], rect(0, 10.4, 16, 6)), '#3e3c78'));
  out.push(...wallBolt([[6.4, 4], [7.6, 7], [6.4, 8.6], [9, 10.6], [8.4, 13.2]], 0.55), ...glint(5, 6, 0.5));
  return out;
}
// Fortress: a blade planted upright under the whole storm, lightning pillars either side.
function fortress() {
  const out = [...tile('indigo', 'active'), ...aura(8, 9, 7, BWGOLD, 1.2, 5)];
  out.push(...wallBolt([[2.6, 14.4], [3.2, 11], [2.4, 8.4], [3, 6]], 0.75), ...wallBolt([[13.4, 14.4], [12.8, 11], [13.6, 8.4], [13, 6]], 0.75));
  out.push(...sword([8, 14.6], [8, 5.6], { w: 1.8, gem: '#ffcf5a' }));
  out.push(...stormCloud([[4.4, 3.4, 2.4], [8, 2.6, 2.8], [11.6, 3.4, 2.4]]));
  out.push(...spark(8, 14, 1.8, '#fff6d8'));
  return out;
}







// ---------- Archer paths ----------

// A longbow from the lower tip to the upper, bowed toward `side`, with its string.
function longbow(lo, hi0, bow = 3, o = {}) {
  const { wood = '#c88a5a', grip = '#2f9468', string = '#fff6e0' } = o;
  const m = [(lo[0] + hi0[0]) / 2, (lo[1] + hi0[1]) / 2];
  const u = N(lo, hi0);
  const n = [-u[1], u[0]];
  const pts = bez(lo, add(m, n, bow * 2), hi0, 18);
  const limb = tube(pts, (t) => 0.55 + 0.6 * Math.sin(Math.PI * t));
  const g = tube([add(add(m, n, bow), u, -0.9), add(add(m, n, bow), u, 0.9)], 0.95);
  return [drop(limb), line([lo, hi0], 0.28, string), ...edge(limb, ink(wood), 0.45), S(limb, wood), S(tube(pts.slice(2, 10), 0.22), lt(wood)), ...edge(g, ink(grip), 0.35), S(g, grip)];
}

// A curl of wind: a swoosh with a hooked end.
const curl = (cx, cy, r, a0, c = '#e8fff4') => swoosh(cx, cy, r, r * 0.7, a0, a0 + 250, 1.1, c, { ink: '#1a6a5a' });














// ---------- Thief ----------







// ---------- Tide Mage (sea teal and foam) ----------
const SEA = '#46c4e4';
const SEADEEP = '#1787bb';
const SEAINK = '#0c4a80';
const FOAMC = '#f3fdff';
// A curling wave rising from the floor of the tile to a crest at (cx, cy) tipping right.
function waveIcon(cx, cy, s = 1) {
  const P = (x, y) => [cx + x * s, cy + y * s];
  const out = [];
  out.push(...solid([P(-6.5, 5), P(-4, 2), P(-1.6, -1.8), P(0.6, -4), P(2.6, -4.4), P(4.2, -3.2), P(4.4, -1.6), P(2.8, -1.6), P(1.6, -0.4), P(1.6, 2.2), P(2.6, 5)], SEA, { d: 0.35, ink: SEAINK }));
  out.push(S([P(-4.6, 4), P(-2, 0.6), P(0.4, -2.4), P(1, -1.6), P(-1.4, 1.4), P(-3.4, 4.4)], lt(SEA)));
  out.push(...puffs([[cx + 3.4 * s, cy - 3.6 * s, 1.3 * s], [cx + 1.6 * s, cy - 4.4 * s, 1 * s]], FOAMC, { ink: SEAINK, shadow: false }));
  out.push(...puffs([[cx + 2.6 * s, cy + 4.6 * s, 1.1 * s]], FOAMC, { ink: SEAINK, shadow: false }));
  return out;
}
// A round bubble: a ring of water, a clear middle, a white glint.
function bubbleIcon(x, y, r) {
  return [S(oval(x, y, r + 0.45, r + 0.45, 0, 24), SEAINK), S(oval(x, y, r, r, 0, 24), SEADEEP), S(oval(x, y, r - 0.6, r - 0.6, 0, 24), mix(SEA, '#ffffff', 0.55)), S(oval(x - r * 0.4, y - r * 0.42, r * 0.3, r * 0.2, -40, 12), '#ffffff')];
}
// Bubble Shield: a big bubble round a little figure's silhouette, small bubbles rising.
function bubbleshield() {
  const out = [...tile('tidebg', 'buff'), ...aura(8, 8.4, 6.4, '#c8f4ff')];
  out.push(...bubbleIcon(8, 8.6, 5.4));
  out.push(...solid([[6.6, 12.4], [6.9, 9.6], [7.4, 8.8], [8.6, 8.8], [9.1, 9.6], [9.4, 12.4]], SEADEEP, { d: 0.25, ink: SEAINK }), S(oval(8, 7.6, 1.3, 1.3, 0, 14), SEADEEP));
  out.push(...bubbleIcon(13.2, 3.6, 1.2), ...bubbleIcon(2.8, 4.4, 0.9), ...spark(12.6, 12.4, 1, FOAMC));
  return out;
}
// Tide Pool: a pool on the floor with ripples, a heart-shaped drop welling up out of it.
function tidepool() {
  const out = [...tile('tidebg', 'buff'), ...aura(8, 9, 6, '#c8f4ff')];
  out.push(S(oval(8, 12, 6.4, 2.2, 0, 26), SEAINK), S(oval(8, 12, 5.8, 1.8, 0, 26), SEA), S(oval(8, 11.8, 4, 1.1, 0, 22), lt(SEA)), S(oval(8, 11.8, 2.2, 0.6, 0, 18), FOAMC));
  out.push(...solid([[8, 9.6], [5.4, 6.4], [5.6, 4.4], [7, 3.8], [8, 4.8], [9, 3.8], [10.4, 4.4], [10.6, 6.4]], SEA, { d: 0.3, ink: SEAINK }));
  out.push(S(oval(6.8, 5.2, 0.8, 0.5, -30, 12), '#ffffff'), ...bubbleIcon(12.6, 8.4, 0.9), ...bubbleIcon(3.4, 9, 0.7));
  return out;
}
// Riptide: a whirl of current, three arcs turning in to the middle.
function riptide() {
  const out = [...tile('tidebg', 'active'), ...aura(8, 8, 6.4, '#c8f4ff')];
  for (let k = 0; k < 3; k++) {
    const a0 = k * 120;
    const pts = arcPts(8, 8, 5.8 - k * 0.2, 5.2 - k * 0.2, a0, a0 + 150, 10);
    out.push(S(tube(pts, 0.4, 1.4), SEAINK), S(tube(pts, 0.25, 0.9), k === 1 ? FOAMC : SEA));
  }
  out.push(...bubbleIcon(8, 8, 1.4), ...spark(12.8, 3.4, 1, FOAMC));
  return out;
}
// Tidal Wave: one great curl rearing up.
function tidalwave() {
  const out = [...tile('tidebg', 'active'), ...aura(7, 7, 6, '#c8f4ff')];
  out.push(...waveIcon(7.2, 8, 1.15), ...spark(13.4, 4, 1, FOAMC));
  return out;
}
// Flow: a ribbon of water curling round a staff head.
function flow() {
  const out = [...tile('tidebg', 'buff'), ...aura(8, 8, 6, '#c8f4ff')];
  const pts = [[2.6, 12], [5, 9.6], [8.6, 10.4], [10.8, 7.6], [9, 5], [6.4, 5.8], [7.4, 3.4], [11, 2.6], [13.4, 4.4]];
  out.push(S(tube(pts, 0.5, 1.6), SEAINK), S(tube(pts, 0.3, 1.1), SEA), S(tube(pts.slice(2, 6), 0.2, 0.45), FOAMC));
  out.push(...bubbleIcon(4.4, 4.4, 1.1), ...bubbleIcon(12.2, 11.2, 0.9));
  return out;
}
// Wave Rider: a small wave with a staff laid along its top like a board, spray off the back.
function waverider() {
  const out = [...tile('tidebg', 'active'), ...aura(8, 9, 6, '#c8f4ff')];
  out.push(...waveIcon(8.2, 10.4, 0.85));
  out.push(S(tube([[3, 6.4], [12.6, 4.8]], 0.5, 0.9), SEAINK), S(tube([[3.2, 6.3], [12.4, 4.9]], 0.3, 0.5), '#ffe9a0'));
  out.push(...puffs([[2.4, 9.6, 1], [3.6, 11, 0.8]], FOAMC, { ink: SEAINK, shadow: false }));
  return out;
}
// Ocean Heart: a heart of sea water with a glint.
function oceanheart() {
  const out = [...tile('tidebg', 'passive'), ...aura(8, 8, 6, '#c8f4ff')];
  out.push(...solid([[8, 13], [3.4, 8.4], [3.2, 5.4], [5.4, 3.6], [8, 5.4], [10.6, 3.6], [12.8, 5.4], [12.6, 8.4]], SEA, { d: 0.35, ink: SEAINK }));
  out.push(S([[8, 11.4], [4.6, 8.2], [4.6, 6], [6, 5.2]], lt(SEA)), S(oval(5.8, 6.2, 0.9, 0.6, -30, 12), '#ffffff'), ...bubbleIcon(10.4, 8.6, 1));
  return out;
}
// Great Wave: the giant wave, towering, with its curl of foam over the top.
function greatwave() {
  const out = [...tile('tidebg', 'active'), ...aura(7, 6, 6.6, '#c8f4ff', 1.2, 5)];
  out.push(...waveIcon(7, 9.2, 1.35), ...spark(13.6, 3, 1.2, FOAMC), ...spark(2.6, 3.4, 0.9, FOAMC));
  return out;
}

// ---------- Moon Moth (lilac and moon silver, little gold crescents) ----------
const MOTHC = '#b9a2ff';
const MOTHINK = '#2e1f5e';
const MOTHGOLD = '#ffd36a';
const MOTHSIL = '#f4f2ff';
// A spirit moth seen from above with its wings spread, centred at (cx, cy), `r` its half wingspan:
// round fore wings glowing pale at the middle, the hind wings a shade deeper, a small round body.
// (No eye spots: they read as gross, 2026-11-16.)
function mothIcon(cx, cy, r, c = MOTHC) {
  const out = [];
  for (const side of [-1, 1]) out.push(...solid(oval(cx + side * r * 0.36, cy + r * 0.38, r * 0.36, r * 0.3, side * 35, 16), sh(c), { d: 0.35, ink: MOTHINK, shadow: false }));
  for (const side of [-1, 1]) {
    out.push(...solid(oval(cx + side * r * 0.5, cy - r * 0.16, r * 0.54, r * 0.4, side * -28, 18), c, { d: 0.35, ink: MOTHINK, shadow: false }));
    if (r > 2.4) out.push(S(oval(cx + side * r * 0.5, cy - r * 0.18, r * 0.26, r * 0.18, side * -28, 12), mix(c, '#ffffff', 0.6)));
  }
  out.push(...solid(oval(cx, cy + r * 0.08, r * 0.15, r * 0.32, 0, 14), MOTHSIL, { d: 0.3, ink: MOTHINK, shadow: false }));
  return out;
}
// A dagger laid along (x0, y0) to (x1, y1), point at the far end: a silver blade, a lilac grip.
function daggerIcon(x0, y0, x1, y1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const l = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / l, dy / l];
  const [nx, ny] = [-uy, ux];
  const at = (k, w) => [x0 + dx * k + nx * w, y0 + dy * k + ny * w];
  const blade = [at(0.36, 0.9), at(0.8, 0.7), at(1, 0), at(0.8, -0.7), at(0.36, -0.9)];
  return [
    S(tube([[x0, y0], at(0.34, 0)], 0.5, 0.9), MOTHINK), S(tube([[x0, y0], at(0.32, 0)], 0.3, 0.55), MOTHC),
    ...solid(blade, MOTHSIL, { d: 0.3, ink: MOTHINK, shadow: false }),
    S(tube([at(0.34, 1.4), at(0.34, -1.4)], 0.4, 0.5), MOTHGOLD),
  ];
}
// Moth Step: three moths streaming off a dash, a dagger leading the way.
function mothstep() {
  const out = [...tile('mothbg', 'active'), ...aura(8, 8, 6.4, '#e6dcff')];
  out.push(S(tube([[1.6, 11.6], [6, 9.8], [10.8, 7.6]], 0.3, 1.2), mix(MOTHC, cur.deep, 0.4)));
  out.push(...mothIcon(3.6, 11.4, 2.2), ...mothIcon(6.8, 9.4, 2.7));
  out.push(...daggerIcon(9.2, 9, 14.2, 3.8), ...spark(12.8, 12.2, 1, MOTHSIL), ...spark(3.2, 3.6, 0.9, MOTHGOLD));
  return out;
}
// Wing Flurry: two daggers crossed, crescents of cuts whirling round them.
function wingflurry() {
  const out = [...tile('mothbg', 'active'), ...aura(8, 8, 6.4, '#e6dcff')];
  for (const [a0, a1] of [[200, 320], [20, 140]]) {
    const pts = arcPts(8, 8, 6, 5.4, a0, a1, 10);
    out.push(S(tube(pts, 0.3, 1.2), MOTHINK), S(tube(pts, 0.2, 0.7), MOTHC));
  }
  out.push(...daggerIcon(3.4, 12.6, 12.4, 3.6), ...daggerIcon(12.6, 12.6, 3.6, 3.6));
  out.push(...spark(13.4, 8.4, 1, MOTHSIL), ...spark(2.6, 8, 0.8, MOTHSIL));
  return out;
}
// Moth Swarm: a cloud of moths, big and small, flying out together.
function mothswarm() {
  const out = [...tile('mothbg', 'active'), ...aura(8, 8, 6.6, '#e6dcff')];
  out.push(...mothIcon(4, 4.6, 2.2), ...mothIcon(4.4, 11.4, 2.4), ...mothIcon(9.4, 8.2, 3.8), ...mothIcon(13.2, 4, 1.9), ...mothIcon(13, 12.4, 1.8));
  out.push(...spark(1.8, 8.2, 0.8, MOTHSIL));
  return out;
}
// Night Eyes: a gold crescent moon, a little moth resting on its tip. (A gold eye spot till
// 2026-11-16: it read as gross.)
function nighteyes() {
  const out = [...tile('mothbg', 'passive'), ...aura(8, 8, 6, '#e6dcff')];
  out.push(...solid([...arcPts(7.2, 8.6, 5.4, 5.4, 60, 300, 16), ...arcPts(9.2, 7.6, 4.3, 4.3, 300, 60, 16)], MOTHGOLD, { d: 0.35, ink: '#8e5228' }));
  out.push(...mothIcon(10.8, 6.4, 3.6, '#9a7ae8'), ...spark(3.4, 3.2, 1, MOTHSIL));
  return out;
}
// Moth Veil: three moths circling on a soft ring of light, a glow in the middle where she'd stand.
function mothveil() {
  const out = [...tile('mothbg', 'active'), ...aura(8, 8, 6.4, '#f4f2ff', 1.1, 5)];
  out.push(S(tube(arcPts(8, 9, 6.2, 2.6, 180, 360, 14), 0.25, 0.7), mix(MOTHC, cur.deep, 0.35)));
  out.push(S(tube(arcPts(8, 9, 6.2, 2.6, 0, 180, 14), 0.3, 0.9), mix(MOTHC, '#ffffff', 0.55)));
  out.push(...mothIcon(3, 9.6, 2.2), ...mothIcon(12.6, 7.6, 2.4), ...mothIcon(8.2, 12.6, 2));
  out.push(...spark(12.8, 3, 1, MOTHGOLD), ...spark(3.6, 3.8, 0.8, MOTHSIL));
  return out;
}
// Dazzle Dust: a puff of glittering dust blown off an open hand, big sparkles in it.
function dazzledust() {
  const out = [...tile('mothbg', 'active'), ...aura(8, 8, 6.4, '#f4f2ff')];
  out.push(...solid(oval(10.2, 7, 4.6, 3.4, -10, 22), mix(MOTHC, '#ffffff', 0.55), { d: 0.3, ink: mix(MOTHC, cur.deep, 0.35), shadow: false }));
  // (The hand, palm up, at the bottom left.)
  out.push(...solid([[1.6, 12.2], [4.2, 10.6], [6.8, 10.4], [7.2, 11.4], [5, 12.4], [3.6, 14]], '#f6d2bc', { d: 0.3, ink: '#7a4a52', shadow: false }));
  out.push(...spark(9.2, 6.4, 1.6, '#ffffff'), ...spark(12.4, 8.6, 1.1, MOTHGOLD), ...spark(11.6, 4.4, 0.9, MOTHSIL), ...spark(6.6, 8, 0.8, MOTHSIL));
  return out;
}
// Moonlure: a little round paper lantern glowing on the floor, a gold crescent on it, a moth drawn
// to it.
function moonlure() {
  const out = [...tile('mothbg', 'active'), ...aura(8, 9, 6.4, '#fff3c8')];
  out.push(S(oval(7.6, 14, 5.4, 1.2, 0, 20), mix(MOTHC, '#ffffff', 0.5)));
  out.push(...solid(oval(7.6, 9.6, 3.8, 4, 0, 24), '#f4f2ff', { d: 0.3, ink: MOTHINK, shadow: false }));
  out.push(S(tube(arcPts(7.6, 9.6, 1.8, 3.8, 250, 470, 10), 0.12, 0.3), mix(MOTHC, '#ffffff', 0.2)));
  out.push(...solid([...arcPts(7, 9.8, 1.5, 1.5, 60, 300, 10), ...arcPts(7.8, 9.4, 1.2, 1.2, 300, 60, 10)], MOTHGOLD, { d: 0.3, ink: '#8e5228', shadow: false }));
  out.push(S(oval(7.6, 5.4, 1.8, 0.7, 0, 12), MOTHGOLD), S(oval(7.6, 13.6, 1.6, 0.6, 0, 12), MOTHGOLD));
  out.push(...mothIcon(12.6, 4.2, 2.2), ...spark(3, 3.6, 0.9, MOTHSIL));
  return out;
}
// Wing Feint: a dagger held back low one way, three moths flicked off the other way.
function wingfeint() {
  const out = [...tile('mothbg', 'active'), ...aura(8, 8, 6.4, '#e6dcff')];
  out.push(S(tube([[6.4, 9.6], [9.6, 7.2], [13.2, 5.6]], 0.2, 0.9), mix(MOTHC, cur.deep, 0.4)));
  out.push(...mothIcon(9.4, 7.4, 2), ...mothIcon(12.4, 4.4, 2.4), ...mothIcon(13.6, 9, 1.7));
  out.push(...daggerIcon(5.6, 6, 2.2, 13.2), ...spark(3.6, 3, 1, MOTHGOLD));
  return out;
}
// Midnight Swarm: a full moon with moths across its face.
function midnightswarm() {
  const out = [...tile('mothbg', 'active'), ...aura(8, 7, 6.6, '#f4f2ff', 1.2, 5)];
  out.push(...solid(oval(8.4, 7.4, 5.2, 5.2, 0, 28), MOTHSIL, { d: 0.4, ink: '#5c5690' }));
  out.push(S(oval(6.6, 6.4, 1.2, 1, 20, 12), '#dedcf2'), S(oval(10.2, 9.2, 1.5, 1.2, 0, 12), '#dedcf2'));
  out.push(...mothIcon(5.2, 10.6, 2.6), ...mothIcon(11.2, 4.8, 2), ...mothIcon(11.8, 11.8, 1.8));
  out.push(...spark(2.4, 3, 1, MOTHGOLD));
  return out;
}

// ---------- Eclipse (eclipse violet and corona gold) ----------
const ECDARK = '#24164e';
const ECINK = '#0e0820';
const ECGOLDC = '#ffd36a';
// The eclipse: a ring of gold corona rays round a dark disc.
function eclipseIcon(cx, cy, r) {
  return [
    ...solid(starPts(cx, cy, r * 1.55, r * 1.05, 12, -90), ECGOLDC, { d: 0.3, ink: '#8e5a14', shadow: false }),
    ...solid(oval(cx, cy, r, r, 0, 22), ECDARK, { d: 0.35, ink: ECINK, shadow: false }),
    S(oval(cx + r * 0.12, cy + r * 0.12, r * 0.72, r * 0.72, 0, 18), ECINK),
  ];
}
// Her sign, a little eclipse: a gold sun with the dark moon over it, `dx` how far the moon has still
// to slide (0 = all the way over, a ring of fire). (Gold eyeballs till 2026-11-16.)
const signIcon = (x, y, r, dx = 0) => [...solid(oval(x, y, r, r, 0, 18), ECGOLDC, { d: 0.3, ink: '#8e5a14', shadow: false }), S(oval(x + dx * r, y, r * 0.66, r * 0.66, 0, 16), ECINK)];
// Shadow Step: a dark disc of shadow on the floor, a dagger stabbing out of the far side of it.
function shadowstep() {
  const out = [...tile('eclipsebg', 'active'), ...aura(8, 8, 6.4, '#ffe4a0')];
  out.push(...solid(oval(6.4, 12, 5, 1.8, 0, 22), ECDARK, { d: 0.3, ink: ECINK, shadow: false }), S(tube(arcPts(6.4, 12, 4.8, 1.6, 190, 350, 8), 0.3, 0.5), ECGOLDC));
  out.push(...daggerIcon(7.6, 10.2, 13.6, 4.2), ...spark(3, 4, 1, ECGOLDC));
  return out;
}
// Eye of the Night: her little eclipse flying, a gold streak behind it.
function nighteye() {
  const out = [...tile('eclipsebg', 'active'), ...aura(8, 8, 6.4, '#ffe4a0')];
  out.push(S(tube([[1.4, 13.2], [8, 8.4]], 0.2, 1.3), mix(ECGOLDC, cur.deep, 0.35)), S(tube([[3.4, 12.2], [8, 8.6]], 0.1, 0.6), '#fff3c8'));
  out.push(...eclipseIcon(10.2, 6.4, 3), ...spark(4, 4.4, 1, ECGOLDC));
  return out;
}
// Umbral Edge: one dagger driven deep, a dark crescent behind it, gold flaring at the point.
function umbraledge() {
  const out = [...tile('eclipsebg', 'active'), ...aura(8, 8, 6.4, '#ffe4a0')];
  const pts = arcPts(11, 8, 6.4, 6.4, 150, 250, 10);
  out.push(S(tube(pts, 0.3, 1.6), ECINK), S(tube(pts, 0.2, 1.1), ECDARK), S(tube(pts.slice(2, 8), 0.15, 0.4), ECGOLDC));
  out.push(...daggerIcon(2.6, 13.4, 11.4, 4.6), ...spark(12.2, 3.8, 1.5, ECGOLDC));
  return out;
}
// Corona: a ring of gold fire round a dark middle.
function corona() {
  const out = [...tile('eclipsebg', 'active'), ...aura(8, 8, 6.8, '#ffe4a0')];
  out.push(...solid(starPts(8, 8, 7, 5.2, 14, -90), ECGOLDC, { d: 0.3, ink: '#8e5a14', shadow: false }), S(oval(8, 8, 4.6, 4.6, 0, 22), '#fff3c8'), S(oval(8, 8, 3.6, 3.6, 0, 20), ECDARK));
  out.push(...spark(13.6, 2.6, 1, '#ffffff'));
  return out;
}
// Umbral Mastery: the dark moon sliding over a gold sun, the eclipse on its way.
function umbralmastery() {
  const out = [...tile('eclipsebg', 'passive'), ...aura(8, 8, 6, '#ffe4a0')];
  out.push(...solid(starPts(8, 8.2, 6.6, 4.6, 12, -90), ECGOLDC, { d: 0.3, ink: '#8e5a14', shadow: false }));
  out.push(...signIcon(8, 8.2, 3.8, 0.36), ...spark(13.4, 3, 1, '#ffffff'));
  return out;
}
// Total Eclipse: the eclipse itself, the diamond ring flashing on its rim.
function totaleclipse() {
  const out = [...tile('eclipsebg', 'active'), ...aura(8, 8, 6.8, '#ffe4a0', 1.2, 5)];
  out.push(...eclipseIcon(8, 8.4, 4.2), ...spark(4.6, 4.8, 1.6, '#ffffff'), ...spark(13.4, 13, 0.9, ECGOLDC));
  return out;
}

// ---------- Sunfeather (sunrise gold and peach, warm rose-brown ink) ----------
const SFGOLD = '#ffd36a';
const SFCREAM = '#fff3d6';
const SFPEACH = '#ff9f6a';
const SFINK = '#8a4436';
// A feather of light from (x0, y0) to (x1, y1): a soft vane round a white quill.
function featherIcon(x0, y0, x1, y1, w = 1.2) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const l = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [-dy / l, dx / l];
  const at = (k, o) => [x0 + dx * k + nx * o, y0 + dy * k + ny * o];
  const vane = [at(0.12, 0), at(0.3, w * 0.75), at(0.62, w), at(0.9, w * 0.45), at(1, 0.1), at(0.7, -w * 0.55), at(0.32, -w * 0.6)];
  return [S(tube([at(-0.08, 0), at(0.2, 0)], 0.22, 0.28), SFINK), ...solid(vane, SFGOLD, { d: 0.3, ink: SFINK, shadow: false }), S(tube([at(0.14, 0.05), at(0.94, 0.15)], 0.14, 0.14), SFCREAM)];
}
// A light arrow from (x0, y0) to (x1, y1), its point at the far end.
function lightArrowIcon(x0, y0, x1, y1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const l = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / l, dy / l];
  const [nx, ny] = [-uy, ux];
  return [
    S(tube([[x0, y0], [x1 - ux, y1 - uy]], 0.5, 0.7), SFPEACH), S(tube([[x0, y0], [x1 - ux, y1 - uy]], 0.2, 0.35), SFCREAM),
    ...solid([[x1 + ux * 0.6, y1 + uy * 0.6], [x1 - ux * 1.2 + nx, y1 - uy * 1.2 + ny], [x1 - ux * 1.2 - nx, y1 - uy * 1.2 - ny]], '#ffffff', { d: 0.3, ink: SFINK, shadow: false }),
    S(tube([[x0 + nx * 0.9, y0 + ny * 0.9], [x0 + ux * 1.4, y0 + uy * 1.4]], 0.2, 0.3), SFGOLD), S(tube([[x0 - nx * 0.9, y0 - ny * 0.9], [x0 + ux * 1.4, y0 + uy * 1.4]], 0.2, 0.3), SFGOLD),
  ];
}
// A sunbird at (x, y), `r` round, facing right (or left, `f` -1).
function sunbirdIcon(x, y, r, f = 1) {
  return [
    ...solid(oval(x, y, r, r * 0.88, 0, 18), '#ffd896', { d: 0.3, ink: SFINK, shadow: false }),
    S(oval(x + f * r * 0.15, y + r * 0.3, r * 0.58, r * 0.42, 0, 14), '#fffaf0'),
    S(oval(x - f * r * 0.3, y, r * 0.4, r * 0.24, f * -30, 12), '#ffb870'),
    ...solid([[x + f * r * 0.85, y - r * 0.2], [x + f * r * 1.35, y - r * 0.05], [x + f * r * 0.85, y + r * 0.1]], '#f4a24a', { d: 0.3, ink: SFINK, shadow: false }),
    S(oval(x + f * r * 0.5, y - r * 0.25, Math.max(0.3, r * 0.11), Math.max(0.3, r * 0.12), 0, 8), SFINK),
  ];
}
// The sun at (x, y), `r` round, its rays out to `R`.
const sunIcon = (x, y, r, R = r * 1.5) => [...solid(starPts(x, y, R, r * 1.05, 12, -90), SFGOLD, { d: 0.3, ink: '#c06a2a', shadow: false }), ...solid(oval(x, y, r, r, 0, 20), SFCREAM, { d: 0.3, ink: SFINK, shadow: false }), S(oval(x - r * 0.25, y - r * 0.25, r * 0.4, r * 0.4, 0, 12), '#ffffff')];

// ---------- Phoenix (flame orange, crimson and gold) ----------
const PHORANGE = '#ff8a3a';
const PHRED = '#e8452a';
const PHGOLD = '#ffd36a';
const PHINK = '#7a1e14';
// A tongue of flame standing at (x, y), `h` tall.
const flameIcon = (x, y, h, w = h * 0.55) => [
  ...solid([[x - w * 0.5, y], [x - w * 0.6, y - h * 0.45], [x - w * 0.1, y - h * 0.75], [x + w * 0.05, y - h], [x + w * 0.45, y - h * 0.6], [x + w * 0.55, y - h * 0.2], [x + w * 0.4, y]], PHRED, { d: 0.3, ink: PHINK, shadow: false }),
  ...solid([[x - w * 0.28, y], [x - w * 0.3, y - h * 0.35], [x + w * 0.02, y - h * 0.68], [x + w * 0.3, y - h * 0.3], [x + w * 0.24, y]], PHORANGE, { d: 0.3, ink: null, shadow: false }),
  S([[x - w * 0.12, y], [x - w * 0.1, y - h * 0.28], [x + w * 0.05, y - h * 0.45], [x + w * 0.15, y - h * 0.22], [x + w * 0.1, y]], PHGOLD),
];
// A crossbow bolt from (x0, y0) to (x1, y1), point at the far end.
function boltIcon(x0, y0, x1, y1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const l = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / l, dy / l];
  const [nx, ny] = [-uy, ux];
  return [
    S(tube([[x0, y0], [x1 - ux, y1 - uy]], 0.35, 0.35), '#6a3a2a'),
    ...solid([[x1 + ux * 0.8, y1 + uy * 0.8], [x1 - ux * 0.9 + nx * 1.1, y1 - uy * 0.9 + ny * 1.1], [x1 - ux * 0.9 - nx * 1.1, y1 - uy * 0.9 - ny * 1.1]], '#fff0d0', { d: 0.3, ink: PHINK, shadow: false }),
    ...solid([[x0, y0], [x0 + nx * 1.2 - ux * 0.6, y0 + ny * 1.2 - uy * 0.6], [x0 + ux * 1.2, y0 + uy * 1.2]], PHRED, { d: 0.3, ink: PHINK, shadow: false }),
    ...solid([[x0, y0], [x0 - nx * 1.2 - ux * 0.6, y0 - ny * 1.2 - uy * 0.6], [x0 + ux * 1.2, y0 + uy * 1.2]], PHRED, { d: 0.3, ink: PHINK, shadow: false }),
  ];
}

// ---------- Songbird (sky blue, sunny yellow and white, navy ink) ----------
const SBYEL = '#ffd84a';
const SBBLUE = '#5ab4f0';
const SBINK = '#1e3a6a';
// A musical note at (x, y) (its head), `r` big; `two`: two heads beamed together.
function noteIcon(x, y, r, two = false) {
  const head = (hx) => [...solid(oval(hx, y, r, r * 0.78, -25, 14), SBYEL, { d: 0.3, ink: SBINK, shadow: false }), S(oval(hx - r * 0.3, y - r * 0.25, r * 0.3, r * 0.2, -25, 8), '#ffffff')];
  const stem = (hx) => S(tube([[hx + r * 0.8, y - r * 0.1], [hx + r * 0.8, y - r * 2.6]], 0.22, 0.22), SBINK);
  if (two) return [...head(x), ...head(x + r * 2.4), stem(x), stem(x + r * 2.4), S(tube([[x + r * 0.8, y - r * 2.6], [x + r * 3.2, y - r * 2.9]], 0.4, 0.4), SBBLUE)];
  return [...head(x), stem(x), S(tube([[x + r * 0.8, y - r * 2.6], [x + r * 1.7, y - r * 1.9], [x + r * 1.5, y - r * 1.2]], 0.3, 0.2), SBBLUE)];
}
// A bluebird at (x, y), `r` round.
function bluebirdIcon(x, y, r, f = 1) {
  return [
    ...solid(oval(x, y, r, r * 0.88, 0, 18), '#7cc8ff', { d: 0.3, ink: SBINK, shadow: false }),
    S(oval(x + f * r * 0.15, y + r * 0.3, r * 0.58, r * 0.42, 0, 14), '#ffffff'),
    S(oval(x - f * r * 0.3, y, r * 0.4, r * 0.24, f * -30, 12), '#4a9ae8'),
    ...solid([[x + f * r * 0.85, y - r * 0.2], [x + f * r * 1.35, y - r * 0.05], [x + f * r * 0.85, y + r * 0.1]], SBYEL, { d: 0.3, ink: SBINK, shadow: false }),
    S(oval(x + f * r * 0.5, y - r * 0.25, Math.max(0.3, r * 0.11), Math.max(0.3, r * 0.12), 0, 8), SBINK),
  ];
}
// Stave lines along a gentle wave from (x0, y0) to (x1, y1).
function staveIcon(x0, y0, x1, y1, w = 2.4) {
  const out = [];
  for (let l = 0; l < 3; l++) {
    const pts = [];
    for (let j = 0; j <= 8; j++) {
      const t = j / 8;
      pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * 5) * 0.8 + (l - 1) * (w / 2)]);
    }
    out.push(S(tube(pts, 0.14, 0.14), l === 1 ? SBYEL : '#ffffff'));
  }
  return out;
}

// ---------- Silkweaver (pearl silk, gold thread, soft plum) ----------
const SVPEARL = '#fdf8f0';
const SVCREAM = '#efe4d6';
const SVMAUVE = '#cbb2c6';
const SVINK = '#563a62';
const SVGOLDC = '#ffe08a';
// A thread along `pts`: a plum edge and a pearl core.
const thread = (pts, w = 0.5) => [S(tube(pts, w * 0.9, w * 0.9), SVINK), S(tube(pts, w * 0.45, w * 0.45), SVPEARL)];
// A little gold bow at (x, y), `r` across.
const bowIcon = (x, y, r) => [
  ...solid(oval(x - r * 0.55, y, r * 0.55, r * 0.4, -20, 12), SVGOLDC, { d: 0.3, ink: '#7a5222', shadow: false }),
  ...solid(oval(x + r * 0.55, y, r * 0.55, r * 0.4, 20, 12), SVGOLDC, { d: 0.3, ink: '#7a5222', shadow: false }),
  S(oval(x, y, r * 0.2, r * 0.2, 0, 8), '#e2ab52'),
];
// A cocoon at (x, y): a pearl oval wound with silk, a gold bow on top.
function cocoonIcon(x, y, rx, ry) {
  const out = [...solid(oval(x, y, rx, ry, 0, 22), SVCREAM, { d: 0.35, ink: SVINK, shadow: false })];
  for (let j = -1; j <= 1; j++) out.push(S(tube(arcPts(x, y + j * ry * 0.42 - ry * 0.35, rx * 0.95, ry * 0.3, 20, 160, 8), 0.2, 0.2), j % 2 ? SVMAUVE : '#ffffff'));
  out.push(...bowIcon(x, y - ry + 0.1, rx * 0.5));
  return out;
}
// Silk Swing: a thread from a gold glint high up, a dagger swinging on its end along a soft arc.
function silkswing() {
  const out = [...tile('silkbg', 'active'), ...aura(8, 8, 6.4, '#fff3e2')];
  out.push(S(tube(arcPts(9, 2.6, 7.4, 9, 115, 60, 10), 0.3, 0.9), mix(SVMAUVE, cur.deep, 0.3)));
  out.push(...thread([[11.4, 2.6], [6.4, 11.2]]));
  out.push(...daggerIcon(4.6, 12.6, 8.8, 9), ...spark(11.4, 2.6, 1.3, SVGOLDC), ...spark(3, 4, 0.8, SVPEARL));
  return out;
}
// Binding Thread: three threads fanning out from her fingers, a pearl bead on each.
function bindingthread() {
  const out = [...tile('silkbg', 'active'), ...aura(8, 8, 6.4, '#fff3e2')];
  for (const [ex, ey] of [[13.4, 3.6], [14, 8.6], [11.6, 13]]) {
    out.push(...thread([[2.6, 10.6], [(2.6 + ex) / 2, (10.6 + ey) / 2 - 1], [ex, ey]]));
    out.push(...solid(oval(ex, ey, 1.2, 1.2, 0, 12), SVPEARL, { d: 0.3, ink: SVINK, shadow: false }));
  }
  out.push(...spark(5, 4, 1, SVGOLDC));
  return out;
}
// Reel In: a spool wound with silk, its thread pulled in from a loop off to the right.
function reelin() {
  const out = [...tile('silkbg', 'active'), ...aura(8, 8, 6.4, '#fff3e2')];
  out.push(...solid(oval(6.4, 4.4, 4, 1.3, 0, 16), SVGOLDC, { d: 0.3, ink: '#7a5222', shadow: false }));
  out.push(...solid([[3.4, 4.6], [9.4, 4.6], [9.4, 11.4], [3.4, 11.4]], SVCREAM, { d: 0.3, ink: SVINK, shadow: false }));
  for (let j = 0; j < 4; j++) out.push(S(tube([[3.6, 5.8 + j * 1.5], [9.2, 6.4 + j * 1.5]], 0.25, 0.25), j % 2 ? SVMAUVE : '#ffffff'));
  out.push(...solid(oval(6.4, 11.6, 4, 1.3, 0, 16), SVGOLDC, { d: 0.3, ink: '#7a5222', shadow: false }));
  out.push(...thread([[9.2, 8], [11.6, 8.6], [13.6, 7.2]]), S(tube(arcPts(13.4, 9.6, 1.5, 2.2, 250, 600, 16), 0.3, 0.3), SVPEARL));
  out.push(...spark(13, 3.2, 1, SVGOLDC));
  return out;
}
// Spindle: a dagger point-down at the middle, silk whirling round it on three flat rings.
function spindle() {
  const out = [...tile('silkbg', 'active'), ...aura(8, 8, 6.6, '#fff3e2')];
  for (const [y, rx] of [[11.6, 6.2], [8.4, 5.4], [5.2, 4.4]]) out.push(S(tube(arcPts(8, y, rx, 1.4, 190, 350, 10), 0.2, 0.2), mix(SVMAUVE, cur.deep, 0.3)));
  out.push(...daggerIcon(8, 1.8, 8, 14.2));
  for (const [y, rx] of [[11.6, 6.2], [8.4, 5.4], [5.2, 4.4]]) out.push(...thread(arcPts(8, y, rx, 1.4, 10, 170, 10)));
  out.push(...spark(13.4, 3, 1, SVGOLDC));
  return out;
}
// Weaver's Mastery: a cocoon wound in pearl silk with its gold bow, a sparkle by it.
function weavermastery() {
  const out = [...tile('silkbg', 'passive'), ...aura(8, 8.4, 6, '#fff3e2')];
  out.push(...cocoonIcon(8, 8.8, 3.3, 5.2), ...spark(13, 4, 1, SVGOLDC), ...spark(3.2, 12.4, 0.8, SVPEARL));
  return out;
}
// Moonspun Cocoon: a great pearl moon wound like a spool, threads streaming off it to two little
// cocoons below.
function moonspun() {
  const out = [...tile('silkbg', 'active'), ...aura(8, 7, 6.8, '#fff3e2', 1.2, 5)];
  out.push(...solid(oval(8, 6.2, 4.6, 4.6, 0, 26), SVPEARL, { d: 0.4, ink: SVINK }));
  for (let j = -2; j <= 2; j++) out.push(S(tube(arcPts(8, 6.2 + j * 1.6 - 1.2, 4.2, 1.2, 20, 160, 8), 0.18, 0.18), j % 2 ? SVMAUVE : '#ffffff'));
  out.push(...thread([[5, 9.6], [3.6, 11.4]], 0.4), ...thread([[11, 9.6], [12.4, 11.4]], 0.4));
  out.push(...cocoonIcon(3.4, 13, 1.6, 2), ...cocoonIcon(12.6, 13, 1.6, 2));
  out.push(...spark(13.2, 2.6, 1.3, SVGOLDC));
  return out;
}

// ---------- Maelstrom (the deep: midnight water lit by glowing aqua, a magenta accent) ----------
const DEEPC = '#1f4fa0';
const DEEPINK = '#070d33';
const GLOWC = '#8ff3e8';
const PINKC = '#ff7ad8';
const glowDot = (x, y, r, c = GLOWC) => [S(oval(x, y, r * 1.5, r * 1.5, 0, 14), mix(c, cur.mid, 0.6)), S(oval(x, y, r, r, 0, 14), c), S(oval(x, y, r * 0.45, r * 0.45, 0, 10), '#ffffff')];
// A spiral of water arms turning into a glowing eye.
function vortexIcon(cx, cy, r) {
  const out = [];
  for (let k = 0; k < 3; k++) {
    const a0 = k * 120;
    const pts = Array.from({ length: 12 }, (_, i) => {
      const u = i / 11;
      const a = (a0 + u * 200) * D2R;
      const rr = r * (0.25 + 0.75 * u);
      return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
    });
    out.push(S(tube(pts, 0.3, 1.4), DEEPINK), S(tube(pts, 0.2, 0.9), k === 1 ? GLOWC : DEEPC));
  }
  out.push(...glowDot(cx, cy, 1.4));
  return out;
}
// Tidal Lance: a great spear of water through the tile, a ring of pressure off its head.
function tidallance() {
  const out = [...tile('deepbg', 'active'), ...aura(11, 5, 5, GLOWC)];
  out.push(...solid([[1.6, 13.6], [2.8, 14.4], [13.6, 3.6], [14.6, 1.4], [12.4, 2.4]], DEEPC, { d: 0.35, ink: DEEPINK }));
  out.push(S(tube([[3, 13], [13, 3]], 0.2, 0.5), '#ffffff'));
  out.push(S(arcPts(11.4, 4.6, 2.6, 1.2, 0, 360, 16), GLOWC), ...glowDot(13.8, 2.2, 1.1), ...glowDot(4.4, 9.4, 0.6, PINKC));
  return out;
}
// Undertow: a vortex dragging, current lines pulled into it.
function undertow() {
  const out = [...tile('deepbg', 'active'), ...aura(8, 8, 6.4, GLOWC)];
  out.push(...vortexIcon(8, 8, 6), ...glowDot(2.6, 3.2, 0.6), ...glowDot(13.4, 12.6, 0.6, PINKC));
  return out;
}
// Hydro Cannon: a thick beam tearing out of the left edge, rings round it.
function hydrocannon() {
  const out = [...tile('deepbg', 'active'), ...aura(9, 8, 6, GLOWC)];
  out.push(...solid([[0.8, 6], [15.2, 6.6], [15.2, 9.4], [0.8, 10]], DEEPC, { d: 0.35, ink: DEEPINK }));
  out.push(S(rect(1, 7.6, 14, 0.8), '#ffffff'), S(rect(1, 7.2, 14, 0.4), GLOWC));
  for (const x of [4, 8, 12]) out.push(S(arcPts(x, 8, 0.9, 3, 0, 360, 14), GLOWC));
  out.push(...glowDot(14.2, 8, 1.4));
  return out;
}
// Depth Charge: three glowing bubbles, one going off.
function depthcharge() {
  const out = [...tile('deepbg', 'active'), ...aura(8, 8, 6, GLOWC)];
  for (const [x, y, r] of [[4.4, 10.6, 2.2], [8.2, 6.4, 2.4]]) out.push(S(oval(x, y, r + 0.4, r + 0.4, 0, 20), DEEPINK), S(oval(x, y, r, r, 0, 20), mix(DEEPC, GLOWC, 0.35)), ...glowDot(x, y, r * 0.45));
  out.push(...spark(12, 10.6, 2.4, GLOWC), ...glowDot(12, 10.6, 1.2, PINKC));
  return out;
}
// Deep Sea Mastery: the staff's head over a swirl of the deep.
function deepmastery() {
  const out = [...tile('deepbg', 'passive'), ...aura(8, 8, 6, GLOWC)];
  out.push(...vortexIcon(8, 9, 5));
  out.push(S(tube([[8, 14], [8, 3.6]], 0.5, 0.9), DEEPINK), S(tube([[8, 13.8], [8, 3.8]], 0.3, 0.5), '#ffe9a0'), ...glowDot(8, 3.2, 1.3));
  return out;
}
// Maelstrom: a giant whirlpool seen from above it, everything turning into it.
function abyssmaelstrom() {
  const out = [...tile('deepbg', 'active'), ...aura(8, 8, 7, GLOWC, 1.2, 5)];
  for (const r of [6.6, 4.4]) out.push(S(arcPts(8, 8, r, r * 0.9, 0, 360, 28), mix(DEEPC, GLOWC, r > 5 ? 0.2 : 0.5)));
  out.push(...vortexIcon(8, 8, 6.2), ...glowDot(2.8, 12.6, 0.7, PINKC), ...glowDot(13, 3.4, 0.7));
  return out;
}

// ---------- Tidecaller (the moon's tide: seafoam water, pearl white, pale moon gold) ----------
const MOONC = '#5fd0b4';
const MOONINK = '#1d4a52';
const PEARLC = '#fff6e4';
const GOLDC = '#ffe08a';
// A crescent moon standing upright, belly to +x.
function moonIcon(cx, cy, r, th, c = GOLDC) {
  const outer = arcPts(cx, cy, r, r, -72, 72, 14);
  const inner = arcPts(cx - th, cy, r * 0.92, r * 0.86, 72, -72, 14);
  return solid([...outer, ...inner], c, { ink: '#8a6420', d: 0.3 });
}
const pearlDot = (x, y, r) => [S(oval(x, y, r + 0.35, r + 0.35, 0, 16), '#7d6a54'), S(oval(x, y, r, r, 0, 16), PEARLC), S(oval(x - r * 0.3, y - r * 0.32, r * 0.3, r * 0.2, -40, 10), '#ffffff')];
// Healing Rain: a soft cloud with drops falling from it.
function healingrain() {
  const out = [...tile('moonbg', 'active'), ...aura(8, 6, 6, GOLDC)];
  for (const [x, y, r] of [[4.6, 5.4, 2.4], [8, 4.4, 3], [11.4, 5.4, 2.4], [8, 6.6, 2.6]]) out.push(S(oval(x, y, r + 0.4, r * 0.8 + 0.4, 0, 18), MOONINK), S(oval(x, y, r, r * 0.8, 0, 18), mix(MOONC, '#ffffff', 0.55)));
  for (const [x, y] of [[4.4, 10.4], [8, 12.2], [11.4, 10.6], [6.2, 14], [10, 14.2]]) out.push(S(tube([[x + 0.3, y - 1.6], [x, y]], 0.2, 0.55), MOONC), S(oval(x, y, 0.55, 0.7, 0, 10), '#e4fff4'));
  out.push(...spark(12.8, 2.6, 1, GOLDC));
  return out;
}
// Spring Surge: water leaping up round a burst of gold light.
function springsurge() {
  const out = [...tile('moonbg', 'active'), ...aura(8, 9, 6.4, GOLDC, 1.2, 5)];
  out.push(S(arcPts(8, 13, 6.4, 1.8, 0, 360, 24), mix(GOLDC, cur.mid, 0.3)));
  for (const s of [-1, 1]) for (const [dx, h] of [[2.2, 7], [4.6, 5]]) out.push(...solid(tube([[8 + s * dx, 13.4], [8 + s * (dx + 0.8), 13.4 - h * 0.6], [8 + s * (dx + 0.2), 13.4 - h]], 0.9, 0.2), MOONC, { ink: MOONINK, d: 0.3 }));
  out.push(...spark(8, 7.6, 2.6, GOLDC), ...pearlDot(3.4, 4, 0.7), ...pearlDot(12.6, 3.4, 0.6));
  return out;
}
// Moon Blessing: a crescent over flakes of moonlight drifting down.
function moonblessing() {
  const out = [...tile('moonbg', 'buff'), ...aura(8, 6, 6, GOLDC)];
  out.push(...moonIcon(8.6, 6, 4.4, 2.2));
  for (const [x, y, r] of [[3.6, 11, 1], [7.4, 13.2, 1.2], [11.6, 11.6, 1], [5.4, 8.6, 0.7], [12.4, 8.2, 0.7]]) out.push(...spark(x, y, r, GOLDC));
  return out;
}
// Tide's Return: a column of light rising out of a ring of water, a crescent over it.
function tidesreturn() {
  const out = [...tile('moonbg', 'active'), ...aura(8, 8, 6.4, GOLDC)];
  out.push(S(arcPts(8, 13.2, 5.2, 1.5, 0, 360, 24), MOONC), S(arcPts(8, 13.2, 3.6, 1, 0, 360, 20), mix(GOLDC, '#ffffff', 0.4)));
  out.push(S(rect(6.6, 4.6, 2.8, 8.6), mix(GOLDC, '#ffffff', 0.55)), S(rect(7.4, 4.6, 1.2, 8.6), '#ffffff'));
  for (const [x, y] of [[4.6, 9.6], [11.2, 8.4], [5.8, 6.4]]) out.push(S(oval(x, y, 0.55, 0.75, 0, 10), MOONC));
  out.push(...moonIcon(8.6, 3.2, 2.2, 1.1));
  return out;
}
// Moonfall: a great crescent of water falling onto a splash.
function moonfall() {
  const out = [...tile('moonbg', 'active'), ...aura(8, 7, 6, GOLDC)];
  out.push(...solid([...arcPts(7, 6.6, 5.2, 5.2, -70, 70, 14), ...arcPts(4.6, 6.6, 4.6, 4.4, 70, -70, 14)], MOONC, { ink: MOONINK, d: 0.35 }));
  out.push(S(arcPts(7, 6.6, 5.2, 5.2, -50, 50, 10), GOLDC));
  out.push(...solid([[2.6, 14.6], [4, 11.6], [5.4, 13.4], [7.6, 10.6], [9.6, 13.2], [11.8, 11.4], [13.4, 14.6]], MOONC, { ink: MOONINK, d: 0.3 }));
  for (const [x, y] of [[3, 3], [13, 9]]) out.push(...spark(x, y, 0.9, GOLDC));
  return out;
}
// Tidesong: the staff's head over a pearl and a crescent.
function tidesong() {
  const out = [...tile('moonbg', 'passive'), ...aura(8, 8, 6, GOLDC)];
  out.push(...moonIcon(9.4, 8.4, 4.8, 2.4, mix(GOLDC, '#ffffff', 0.2)));
  out.push(S(tube([[6.4, 14.4], [6.4, 4.6]], 0.5, 0.9), MOONINK), S(tube([[6.4, 14.2], [6.4, 4.8]], 0.3, 0.5), '#ffe9a0'), ...pearlDot(6.4, 3.8, 1.3));
  return out;
}
// Moon Tide: a great moon over a flood of water across the tile.
function moontide() {
  const out = [...tile('moonbg', 'active'), ...aura(8, 6, 7, GOLDC, 1.2, 5)];
  out.push(S(oval(8, 5.4, 4.2, 4.2, 0, 28), mix(GOLDC, '#ffffff', 0.5)), ...moonIcon(9.4, 5.4, 4, 2));
  out.push(...solid([[0.6, 15.4], [0.6, 10.8], [3, 10], [5.4, 11], [8, 9.8], [10.6, 11], [13, 10], [15.4, 10.8], [15.4, 15.4]], MOONC, { ink: MOONINK, d: 0.35 }));
  out.push(S(tube([[1.2, 11.6], [5, 12], [8, 10.8], [11, 12], [14.8, 11.6]], 0.3, 0.3), '#e4fff4'));
  for (const x of [3.2, 8, 12.8]) out.push(...pearlDot(x, 13.4, 0.6));
  return out;
}













const WPEACH = '#ff9d88';
const WCREAM = '#fff1e6';
const WINK = '#8a2c48';
// A spiral of `turns` from radius r0 out to r1 round (cx, cy), starting at angle a0 (degrees).
const spiral = (cx, cy, r0, r1, a0, turns, sy = 1, n = 40) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n;
  const a = (a0 + t * turns * 360) * D2R;
  const r = r0 + (r1 - r0) * t;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * sy];
});
// A satin ballet slipper at (x, y), tilted `deg`: a long rounded sole, the opening near its heel.
function slipper(x, y, deg, c = WPEACH) {
  const body = oval(x, y, 2.1, 4.4, deg, 28);
  const open = oval(...turn([[x, y - 1.3]], deg, x, y)[0], 1.3, 2.4, deg, 20);
  return [...solid(body, c, { d: 0.45, ink: WINK }), S(open, mix(c, '#a8385a', 0.5)), S(oval(...turn([[x - 0.8, y + 1.6]], deg, x, y)[0], 0.5, 1.4, deg, 12), mix(c, W, 0.6)),
    S(oval(...turn([[x, y + 3.4]], deg, x, y)[0], 1.2, 0.7, deg, 12), WCREAM)];
}

// A wisp of spirit light: a bright round head, a soft tail behind it.
function wisp(x, y, r, ang = 0) {
  const c = Math.cos(ang * D2R);
  const sn = Math.sin(ang * D2R);
  const tail = [[x - c * r * 2.6, y - sn * r * 2.6], [x - c * r * 1.2, y - sn * r * 1.2], [x, y]];
  return [S(tube(tail, 0.2, r * 1.4), '#e6dcff'), S(tube(tail.slice(1), 0.2, r * 0.9), W), ...solid(oval(x, y, r, r, 0, 16), W, { d: 0.35, ink: '#7a6cb8' }), S(oval(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.4, 0, 10), '#fff3c4')];
}

// ---------- Game master ----------

function gmsmite() {
  const gold = '#ffd25a';
  const out = [...tile('royal', 'active'), ...aura(9, 6, 7, '#fff3a0', 1.1, 5)];
  for (let i = 0; i < 10; i++) {
    const a = (i * 36 + 10) * D2R;
    out.push(S([[9 + Math.cos(a - 0.1) * 3, 6 + Math.sin(a - 0.1) * 3], [9 + Math.cos(a) * 9, 6 + Math.sin(a) * 9], [9 + Math.cos(a + 0.1) * 3, 6 + Math.sin(a + 0.1) * 3]], '#fff6c8'));
  }
  // A great golden gavel, slamming down.
  out.push(...solid(tube([[3, 14.6], [8.2, 8.4]], 1.4), '#b87adf'));
  out.push(...solid(oval(2.8, 14.8, 1, 1, 0, 12), gold, { shadow: false }));
  const headPts = turn(rect(5.6, 3.6, 8.4, 4.6), 40, 9.8, 5.9);
  out.push(...solid(headPts, gold, { k: 0.85 }));
  for (const t of [0.12, 0.88]) {
    const [a, b, c, d] = headPts;
    const q = (p0, p1) => [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t];
    out.push(S(tube([q(a, b), q(d, c)], 0.9), '#ff6b8a'));
  }
  out.push(S(starPts(9.8, 5.9, 1.6, 0.6, 5, -50), W));
  out.push(...glint(8.2, 3.6, 0.6));
  out.push(...bolt([[12.4, 9.2], [11.2, 11.4], [12.8, 11.6], [11.4, 14.6]], 1.4, '#fff36b', { ink: '#1a1440' }));
  return out;
}

function gmhaste() {
  const out = [...tile('royal', 'buff')];
  const bands = ['#ff6b8a', '#ffb347', '#fff36b', '#7fe87a', '#6fc8ff', '#b48aff'];
  bands.forEach((c, i) => out.push(S(tube(bez([0.6, 13.8 - i * 0.95 + 1.6], [5, 13.6 - i * 0.95], [10, 7.8 - i * 0.95 + 0.6], 14), (t) => 0.2 + 1.05 * t), c)));
  out.push(...aura(10.8, 6.2, 4.6, '#fff6c8', 1.2));
  for (const s of [1, -1]) {
    const wing = turn([[10.8, 6.2], [10.8 + s * 4, 2.4], [10.8 + s * 4.6, 4], [10.8 + s * 4, 6.2], [10.8 + s * 3, 7.8]], -10, 10.8, 6.2);
    out.push(...solid(wing.map(([x, y]) => [Math.min(15, x), y]), W, { d: 0.35, ink: '#5a4aa0', light: W }));
  }
  out.push(...solid(starPts(10.8, 6.4, 3.4, 1.4), '#ffe36b', { d: 0.45, ink: '#7a4a10' }));
  out.push(...glint(9.8, 5.4, 0.45), ...spark(3, 3, 1.1), ...spark(14, 13.6, 1));
  return out;
}

function gmblessing() {
  const gold = '#ffd25a';
  const out = [...tile('royal', 'passive'), ...aura(8, 9, 7, '#fff3a0', 1.1)];
  const crown = [[2.2, 5.4], [5, 8.2], [8, 3.4], [11, 8.2], [13.8, 5.4], [12.8, 12.6], [3.2, 12.6]];
  out.push(...solid(crown, gold, { k: 0.85 }));
  out.push(S(clip(crown, rect(0, 10.6, 16, 2.2)), shade(gold, -10)), S(clip(crown, rect(0, 10.6, 16, 0.5)), '#fff3c0'));
  out.push(...[[2.2, 5.4], [8, 3.4], [13.8, 5.4]].flatMap(([x, y]) => solid(oval(x, y - 0.6, 1.1, 1.1, 0, 14), '#fff3c0', { shadow: false, d: 0.35, ink: '#7a4a10' })));
  out.push(...solid(polyPts(8, 9, 1.5, 4, -90, 1.2), '#ff6b8a', { shadow: false, d: 0.35 }), ...solid(oval(5, 11.6, 0.8, 0.7, 0, 12), '#6fc8ff', { shadow: false, d: 0.3 }), ...solid(oval(11, 11.6, 0.8, 0.7, 0, 12), '#7fe87a', { shadow: false, d: 0.3 }));
  out.push(...glint(4.6, 7.6, 0.5), ...spark(13.6, 13.8, 1.2), ...spark(2.4, 13.6, 0.9), ...spark(13.4, 1.8, 1));
  return out;
}

const ART = {
  pebble, quickstep,
  wrrush, wrrising, wrwhirl, wrwave, wrcrash, wrcrescent, wrpetal, wrbreaker, wrcomet, wrsteel, wrlunge, wrskylark, wrhook, whirligig, bullrush, earthsplitter, battleshout, swordboomerang, leapslam, thunderclap, staticguard, stormsteel, stormbody,
  meteorbonk, fireballgolf, lightningrod, blizzard, thunderblink, healingwave,
  bombarrow, arrowrain, grapplearrow, balloonarrow, ricochetarrow, backflipshot,
  phantomrush, flashstorm, twinboomerang, shadowdash, whirldance,
  flashstep, thousandcuts, crimsonarc, afterimage, stormblade, redthunder,
  lightningcage, stormbarrier, magnetize, overcast, bedrock, fortress,
  gmsmite, gmhaste, gmblessing,
  bubbleshield, tidepool, riptide, tidalwave, flow, waverider, oceanheart, greatwave,
  mothstep, wingflurry, mothswarm, nighteyes, midnightswarm, mothveil, dazzledust, moonlure, wingfeint,
  shadowstep, nighteye, umbraledge, corona, umbralmastery, totaleclipse,
  silkswing, bindingthread, reelin, spindle, weavermastery, moonspun,
  tidallance, undertow, hydrocannon, depthcharge, deepmastery, abyssmaelstrom,
  healingrain, springsurge, moonblessing, tidesreturn, moonfall, tidesong, moontide,
};

// Each skill's background tones [light, deep], noted as its tile is built, so windows can tint
// the plate behind an icon to match it.
const TONES = {};

// Every design is clipped to the tile, so nothing spills past the frame's own outline.
// Finishers (the ones that spend a full gauge) wear a gold rim and a little gold star on top.
export const SKILL_ART = Object.fromEntries(Object.entries(ART).map(([id, draw]) => [id, () => {
  const shapes = draw().filter(Boolean);
  TONES[id] = [cur.top, cur.deep];
  const outer = curOuter;
  const out = shapes.map((s) => ({ ...s, pts: clip(s.pts, outer) })).filter((s) => s.pts.length > 2);
  if (SKILLS[id]?.fullGauge) {
    out.push(...bevel(outer, curInner, '#ffd25a').slice(1, -1));
    out.push(S([[8, -0.6], [8.9, 1.5], [11, 1.7], [9.4, 3], [9.9, 5], [8, 3.9], [6.1, 5], [6.6, 3], [5, 1.7], [7.1, 1.5]], '#ffe36b'), twinkle(8, 2.1, 0.9));
  }
  return out;
}]));

export function skillTone(id) {
  if (!TONES[id] && SKILL_ART[id]) SKILL_ART[id]();
  return TONES[id] ?? null;
}
