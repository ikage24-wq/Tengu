// The face kit (2026-12-09, the player: helpers, so a monster or boss at the high standard doesn't take forever).
// Shared MECHANICS only. Every character's eyes, irises, glints, lashes, brows and mouths stay its own (the player,
// "stop giving everything the same eyes and face", 2026-11-20; "bosses and monsters shouldn't share same eyes",
// 2026-11-25): here are the shapes to start an eye from, the layer order, the blink and the switch between faces
// (the swap rule), brows that slant the right way, and mouths whose tongue can't hang out.
//
// Using it (a face painted with the bosses' kit, bossart/kit.js):
//   geometry   eyeGeom(family, x, y, w, h, o, sp): an eye's corners and lids (o: +1 the eye on the outward side
//              to the right). Families: round, almond, tsurime (upturned), tareme (downturned), halfmoon, sleepy,
//              wide. sp: lid (top lid down, share of h), cross (inner ends down: cross), lift (outer corner up), bot
//              (bottom lid up). Change the family's numbers freely: it's a start, never the look.
//   paint      eyeWhite(geom) the white's path and lid lines; lidFrame(lid, i, o) the frame along a lid, for
//              lashes, creases and washes; irisAt(geom, w, h, o, sp) where the iris sits (look moves both irises
//              the same screen way, never mirrored per eye).
//   blink      blinker(st, a): how shut its eyes are from blinks, 0..1, eased (close fast, hold, open slower), every
//              2.5 to 6 s, now and then a double.
//   lids       closeLids(top, bot, close, h): an open eye's lids closing (a blink, or on the way to a shut face):
//              both eased onto the shut eye's soft curve between the corners, so it really shuts. Its lashes must
//              fold down with it (the Snow Girl's upperLash takes `close`): a closing lid with its wing still up
//              reads as an angry squint.
//   faces      faceSwitch(st, want, dt, table): the face to draw now and how. Its rule (2026-11-29, "save it in the
//              rules it should always be done"): never a fade between two drawings. Open eyes going to a shut-eyed
//              face first close their lids almost wholly on the open eye; then in one frame the shut eye replaces it,
//              growing from a flat line to its curve; opening reverses it. Returns { name, lid, grow }: draw face
//              `name`, its lids `lid` (0..1) further down if open, or if its eyes are shut, squashed to `grow`
//              (0.25 a line .. 1 its full curve) about the eye line (shutScale).
//   brows      browLine(x, y, len, o, slant, arch): a brow's points; slant + is cross (inner end down), - worried
//              (inner end up), so it can't come out backwards.
//   mouths     MOUTHS[kind](x, y, s): an outline (points) for the common kinds, to paint in its own colours;
//              tongueLen(len, mood): a tongue only shows as far as its mood allows (the Snow Girl's tongue hung out,
//              2026-12-09: "her tongue is out a lot how are you missing this").
import { clamp, lerp } from './kit.js';

// ---------- eyes ----------
// Each family: the top lid's five points and the bottom's (outer corner to inner), from the eye's middle, its width
// and height, o (which way is outward). In units of w and h.
const FAM = {
  // (a big soft circle-ish eye: the round-eyed kids)
  round: { inner: [-0.48, 0.06], outer: [0.48, -0.02], top: [[-0.3, -0.42], [0.02, -0.52], [0.32, -0.44]], bot: [[0.36, 0.36], [0.02, 0.52], [-0.32, 0.42]] },
  // (pointed at both ends, the top fuller)
  almond: { inner: [-0.5, 0.1], outer: [0.52, -0.08], top: [[-0.3, -0.3], [0.04, -0.42], [0.36, -0.32]], bot: [[0.34, 0.2], [0.02, 0.32], [-0.3, 0.26]] },
  // (upturned: the outer corner lifted, a sharp look)
  tsurime: { inner: [-0.5, 0.14], outer: [0.54, -0.24], top: [[-0.3, -0.22], [0.06, -0.38], [0.38, -0.38]], bot: [[0.36, 0.08], [0.02, 0.28], [-0.3, 0.28]] },
  // (downturned: the outer corner low, gentle and sleepy-sweet)
  tareme: { inner: [-0.5, -0.06], outer: [0.52, 0.16], top: [[-0.3, -0.38], [0.04, -0.44], [0.36, -0.24]], bot: [[0.34, 0.4], [0.02, 0.44], [-0.32, 0.3]] },
  // (a half-moon: flat top lid, round bottom, content)
  halfmoon: { inner: [-0.5, -0.04], outer: [0.5, -0.04], top: [[-0.3, -0.16], [0.0, -0.2], [0.3, -0.16]], bot: [[0.34, 0.36], [0.0, 0.5], [-0.34, 0.36]] },
  // (heavy-lidded: the lid well down, the bottom round)
  sleepy: { inner: [-0.5, 0.06], outer: [0.5, 0.02], top: [[-0.3, -0.08], [0.02, -0.14], [0.34, -0.1]], bot: [[0.34, 0.34], [0.02, 0.44], [-0.32, 0.34]] },
  // (wide open, tall: surprise, a scared or huge-eyed creature)
  wide: { inner: [-0.46, 0.04], outer: [0.46, -0.02], top: [[-0.32, -0.5], [0.02, -0.6], [0.34, -0.52]], bot: [[0.36, 0.42], [0.02, 0.58], [-0.32, 0.46]] },
};
export const EYE_FAMILIES = Object.keys(FAM);

export function eyeGeom(family, x, y, w, h, o = 1, sp = {}) {
  const F = typeof family === 'object' ? family : FAM[family] ?? FAM.almond;
  const L = (sp.lid ?? 0) * h;
  const cross = (sp.cross ?? 0) * h;
  const lift = (sp.lift ?? 0) * h;
  const B = (sp.bot ?? 0) * h;
  const at = ([u, v]) => [x + o * u * w, y + v * h];
  const inner = at(F.inner);
  inner[1] += cross * 0.4;
  const outer = at(F.outer);
  outer[1] -= lift;
  // (the lid comes down most in the middle; cross pulls the inner half down most)
  const top = [inner, ...F.top.map((p, i) => {
    const q = at(p);
    return [q[0], q[1] + L * [0.8, 1, 0.9][i] + cross * [1, 0.45, 0][i]];
  }), outer];
  const bot = [outer, ...F.bot.map((p, i) => {
    const q = at(p);
    return [q[0], q[1] - B * [0.8, 1, 0.8][i]];
  }), inner];
  const C = closeLids(top, bot, sp.close ?? 0, h);
  top.splice(0, top.length, ...C.top);
  bot.splice(0, bot.length, ...C.bot);
  // (a lid can't pass the bottom one: shut is a line, never crossed)
  for (let i = 1; i < 4; i++) {
    const b = bot[4 - i];
    if (top[i][1] > b[1] - 0.05) top[i][1] = b[1] - 0.05;
  }
  return { inner, outer, top, bot, x, y, w, h, o };
}

// An eye closing, `close` 0..1 (a blink): both lids eased onto the shut eye's soft curve from corner to corner
// (sagging `sag` of h at the middle, as a shut eye's gentle U), the top lid most of the way, the bottom rising late
// to meet it, so it really shuts, as a real lid does: never slid straight down between corners that stay put (the
// Snow Girl's first blink: a U with horns, 2026-12-09). top: inner corner .. outer; bot: outer .. inner.
export function closeLids(top, bot, close, h, sag = 0.2) {
  if (!(close > 0)) return { top, bot };
  const a = top[0];
  const b = top[top.length - 1];
  const curveAt = (x) => {
    const u = clamp((x - a[0]) / (b[0] - a[0] || 1), 0, 1);
    return a[1] + (b[1] - a[1]) * u + sag * h * Math.sin(Math.PI * u);
  };
  const ease = (k) => {
    const v = clamp(k, 0, 1);
    return v * v * (3 - 2 * v);
  };
  const N = top.length - 1;
  const t2 = top.map((p, i) => [p[0], p[1] + (curveAt(p[0]) - p[1]) * ease(close * (1 + 0.2 * Math.sin((Math.PI * i) / N)))]);
  const b2 = bot.map((p) => [p[0], p[1] + (curveAt(p[0]) - p[1]) * ease(close * close)]);
  return { top: t2, bot: b2 };
}
// The white: the eye's whole opening, as points (top lid inner to outer, then the bottom back).
export function eyeWhite(geom, curve) {
  const top = curve ? curve(geom.top) : geom.top;
  const bot = curve ? curve(geom.bot) : geom.bot;
  return { top, bot, pts: [...top, ...bot.slice(1, -1)] };
}

// The frame along a lid (points inner to outer): its tangent and its outward normal (away from the eye).
export function lidFrame(lid, i, o) {
  const N = lid.length;
  const a = lid[Math.max(0, i - 1)];
  const b = lid[Math.min(N - 1, i + 1)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { t, n: [o * t[1], -o * t[0]] };
}

// Where the iris sits: a touch toward the outer side, looked about by `look` ([x, y] share of the eye, the same
// screen way for both eyes), scaled by `ik`.
export function irisAt(geom, sp = {}, { r = [0.42, 0.47], drop = 0.05 } = {}) {
  const { x, y, w, h, o } = geom;
  const look = sp.look ?? [0, 0];
  const ik = sp.ik ?? 1;
  return { x: x + o * w * 0.02 + look[0] * w, y: y + h * drop + look[1] * h, rx: w * r[0] * ik, ry: h * r[1] * ik };
}

// ---------- the blink ----------
// How shut its eyes are from blinking, 0..1: shut in 0.06 s, held 0.04, open in 0.1; every 2.5 to 6 s, one in five a
// double. Its own clock in st (carried, never a time times a changing speed).
export function blinker(st, a, { every = [2.5, 6], close = 0.06, hold = 0.04, open = 0.1, double = 0.2 } = {}) {
  const now = a.now ?? a.t ?? 0;
  if (st.bkNext == null || now < (st.bkAt ?? -1) - 1) {
    st.bkAt = -9;
    st.bkNext = now + lerp(every[0], every[1], rnd(st));
  }
  if (now >= st.bkNext) {
    st.bkAt = st.bkNext;
    const twice = rnd(st) < double;
    st.bkTwice = twice;
    st.bkNext = st.bkAt + lerp(every[0], every[1], rnd(st));
  }
  const len = close + hold + open;
  const one = (u) => (u < 0 || u > len ? 0 : u < close ? smoothU(u / close) : u < close + hold ? 1 : 1 - smoothU((u - close - hold) / open));
  const u = now - (st.bkAt ?? -9);
  return Math.max(one(u), st.bkTwice ? one(u - len - 0.08) : 0);
}
const smoothU = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
function rnd(st) {
  st.bkSeed = ((st.bkSeed ?? 12345) * 16807) % 2147483647;
  return st.bkSeed / 2147483647;
}

// ---------- switching faces: the swap rule ----------
// One number says how shut the eyes are, 0 open .. 1 a shut-eyed face at its full curve: below LIDS the open face
// is drawn with its lids that far down; past it the shut-eyed face, squashed from a flat line (0.25) up to its curve.
// So one drawing at a time, swapped where they look alike (the Chanterelle way, chanterelle/head.js).
//   table[name].closed: that face has its eyes shut (a shut-eye drawing). `blink` (0..1, blinker's) closes an open
//   face's eyes and swaps in `blinkFace` (its own shut-eyed blink face) at the bottom; with no blinkFace the lids just
//   close all the way (a face with live lids).
// Returns { name, lid, grow, shut }: draw face `name`; open, its lids `lid` (0..1) further down; shut, squashed to
// `grow` about its eye line (shutScale). Going to or from a shut face takes about `secs`.
const LIDS = 0.92;
export function faceSwitch(st, want, dt, table, { blink = 0, blinkFace = 'blink', secs = 0.18 } = {}) {
  const shutOf = (n) => Boolean(table[n]?.closed);
  if (shutOf(want)) st.fsShut = want;
  else st.fsOpen = want;
  st.fsOpen ??= want;
  const goal = shutOf(want) ? 1 : 0;
  const step = (dt > 0 ? dt : 0) / secs;
  st.fsS = goal > (st.fsS ?? goal) ? Math.min(goal, st.fsS + step) : Math.max(goal, (st.fsS ?? goal) - step);
  // (the mood's half its time closing the lids, half growing the shut eye: never a step skipped in one frame)
  const byMood = st.fsS < 0.5 ? (st.fsS / 0.5) * LIDS : LIDS + ((st.fsS - 0.5) / 0.5) * (1 - LIDS);
  const c = Math.max(byMood, shutOf(st.fsOpen) ? 0 : blink);
  if (c < LIDS) return { name: st.fsOpen, lid: smoothU(c / LIDS) * LIDS, grow: 1, shut: false };
  // (past the lids: the shut face; a blink's own, unless the mood is the one shutting them)
  const name = byMood >= blink && st.fsShut ? st.fsShut : table[blinkFace] ? blinkFace : null;
  if (!name) return { name: st.fsOpen, lid: 1, grow: 1, shut: false };
  return { name, lid: 0, grow: 0.25 + 0.75 * smoothU((c - LIDS) / (1 - LIDS)), shut: true };
}
// A shut eye drawn squashed to `grow` about its eye line y (ctx is about to draw it).
export function shutScale(ctx, y, grow) {
  ctx.translate(0, y);
  ctx.scale(1, grow);
  ctx.translate(0, -y);
}

// ---------- brows ----------
// A brow's points, inner end to outer: centred at x, y, `len` long, o which way is outward; slant + cross (inner end
// down), - worried (inner end up); arch + rounds it up in the middle.
export function browLine(x, y, len, o = 1, slant = 0, arch = 0.2, n = 5) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const px = x + o * (u - 0.5) * len;
    const py = y + (0.5 - u) * slant * len * 0.35 - Math.sin(Math.PI * u) * arch * len * 0.25;
    pts.push([px, py]);
  }
  return pts;
}

// ---------- mouths ----------
// Outlines for the usual kinds, about (x, y), s its width; open 0..1 where it opens. Each character paints its own:
// lip colour, inside, teeth, fangs, a beak instead. Points go round (closed shapes) or along (lines: `line: true`).
export const MOUTHS = {
  line: (x, y, s) => ({ line: true, pts: [[x - s / 2, y], [x, y + s * 0.04], [x + s / 2, y]] }),
  cat: (x, y, s) => ({ line: true, pts: [[x - s / 2, y - s * 0.08], [x - s / 4, y + s * 0.14], [x, y], [x + s / 4, y + s * 0.14], [x + s / 2, y - s * 0.08]] }),
  smile: (x, y, s) => ({ line: true, pts: [[x - s / 2, y - s * 0.1], [x, y + s * 0.18], [x + s / 2, y - s * 0.1]] }),
  frown: (x, y, s) => ({ line: true, pts: [[x - s / 2, y + s * 0.12], [x, y - s * 0.1], [x + s / 2, y + s * 0.12]] }),
  grin: (x, y, s, open = 1) => ({ pts: [[x - s / 2, y - s * 0.08], [x, y - s * 0.02], [x + s / 2, y - s * 0.08], [x + s * 0.3, y + s * 0.3 * open], [x, y + s * 0.42 * open], [x - s * 0.3, y + s * 0.3 * open]] }),
  o: (x, y, s, open = 1) => ({ pts: [[x - s * 0.22, y], [x, y - s * 0.22 * open], [x + s * 0.22, y], [x, y + s * 0.26 * open]] }),
  wail: (x, y, s, open = 1) => ({ pts: [[x - s / 2, y + s * 0.06], [x, y - s * 0.12 * open], [x + s / 2, y + s * 0.06], [x + s * 0.28, y + s * 0.4 * open], [x - s * 0.28, y + s * 0.4 * open]] }),
  pout: (x, y, s) => ({ pts: [[x - s * 0.3, y], [x, y - s * 0.06], [x + s * 0.3, y], [x, y + s * 0.16]] }),
  smirk: (x, y, s, open = 1, o = 1) => ({ line: true, pts: [[x - o * s / 2, y + s * 0.02], [x, y + s * 0.06], [x + o * s / 2, y - s * 0.14]] }),
};
// How far a tongue may show, by mood: by default only a lick or a cheeky face shows it, and then not far.
export const TONGUE = { lick: 1, cheeky: 0.6, taste: 0.8 };
export function tongueLen(len, mood, allow = TONGUE) {
  return len * clamp(allow[mood] ?? 0, 0, 1);
}
