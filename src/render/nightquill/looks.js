// Warden Nightquill's cast looks (2026-11-30, world/nightquill.js): each telegraph drawn whole in her own look (no plain
// floor marker under it: render/bossfx.js OWN_WARN) while its cast winds up (`warn`, p 0..1 through the warning), and in
// place of the plain flash as it lands (`hit`, u 0..1 over its hold).
// Redrawn from nothing 2026-12-15 (the player: "heavily polished art effects and animations fitting their own unique
// style"): her watch is one long bedtime. Each cast is one small joke of hers, made of painted bedtime things (bedtime.js),
// in lantern gold, midnight blue and lilac; all of it round, soft and eased, nothing spiked, no rays, no specks in rings.
//   nqHook     Crook Hook (the tank): her crook let down over you like a hook from the wings of a stage; it nods off
//              halfway, catches itself; landing, yoink! it goes back up with a nightcap on it
//   nqSweep    Lantern Sweep (a side): her light rolled out over the floor, every moth in the place after it; landing,
//              a great soft wave of it goes by with the moths tumbling along in it
//   nqGaze     Who Goes There? (everyone): her great wooden glasses over the room, two heavy lids in them that droop, start
//              open, look one way, then the other; landing they flash, then her eyes close and the glasses slide off
//   nqFeather  Feather Flurry (spots): a pillow fight: a feather rocks down onto the spot, then the pillow it fell out of
//   nqPool     Curfew's pools of light (safe): a braided bedside rug, a night light on it, her slippers by it; after, the
//              rug rolls itself up
//   nqDark     Curfew's dark (between the pools): a night blanket pulled over the floor, somebody wriggling about under it
//   nqSwoopLo  Silent Swoop, low (jump), nqSwoopHi, high (stay down): her shadow on the wing, all in midnight blue, in her
//              nightcap, on a long ribbon of night air
//   nqBeam     Night Rounds (the beam): her lantern going its rounds on its own, owl footprints pattering along under it
//   nqHoo      Forty Winks (everyone): she counts sheep over her crook, 37, 38, 39, 40... HOO! and they all scatter
//   nqYawn     Contagious Yawn (outside her glow): a row of drowsy little clouds, each catching the yawn off the last
//   nqLast     Last Light (all but the lantern): velvet bed curtains drawn from both walls, right up to her lantern
// (Everything moves on its own eased clock from p, u or plain time; nothing is rounded to a pixel.)
import { glow, ell, hash, clamp, TAU, mix } from '../marigold/fx.js';
import { W, S, band, twang, ease, easeIn, sinp, springy, rgbaH, brush, arcPts, cloud, dust, shock, letters } from '../softfx.js';
import { at } from '../canopydoor/paint.js';
import { cr, poly, drawPiece } from '../bossart/kit.js';
import { litLantern, crookPiece, HOOK } from './plumes.js';
import * as B from './bedtime.js';

const { NAVY, LILA, WARM, DOWN } = B;
const FACE = '"Cherry Swash", "Trebuchet MS", serif';
const loop = (v) => ((v % 1) + 1) % 1;
const FLUFF = [DOWN[0], DOWN[1], DOWN[2]];
const MIST = [LILA[0], LILA[1], LILA[2]];
// draw at a share of full strength
const faded = (ctx, al, fn) => {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  fn();
  ctx.restore();
};
const headOf = (z, x, y) => [x, y - (z.from?.def?.h ?? 112) * 0.95];

// Beside her, over her shoulder, where her great glasses and her dreams hang (straight up over her head is her health
// bar's place): on the side she had her back to as the cast began, and kept there however she turns.
const SIDE = new WeakMap();
const besideHer = (z, hx, hy) => {
  if (!SIDE.has(z)) SIDE.set(z, -(z.from?.dir ?? 1) || -1);
  return [hx + SIDE.get(z) * 112, hy + 16, SIDE.get(z)];
};

// ---------- Shared bits ----------
// A ring laid on the floor round (x, y): one brush stroke drawn from its back both ways to the front as g goes 0..1, broad
// where it comes toward you; a pale light along it.
function floorRing(ctx, x, y, r, g, al, [hi, mid, lo], w = 4) {
  if (al <= 0.01 || g <= 0.01) return;
  faded(ctx, al, () => {
    for (const [k, c, dy] of [[1.5, lo, 0.5], [1, mid, 0], [0.38, hi, -0.7]]) for (const sd of [-1, 1]) {
      const pts = arcPts(x, y + dy, r, r * 0.24, -Math.PI / 2, -Math.PI / 2 + sd * Math.PI * g, 24);
      brush(ctx, pts, (u) => {
        const a = -Math.PI / 2 + sd * Math.PI * g * u;
        return w * k * (0.4 + 0.42 * Math.abs(Math.sin(a)) + (Math.sin(a) > 0 ? 0.28 : 0));
      }, c);
    }
  });
}
// a soft round of colour lying on the floor
function floorPool(ctx, x, y, r, al, c0, c1, ky = 0.24) {
  faded(ctx, al, () => {
    ctx.translate(x, y);
    ctx.scale(1, ky);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, c0);
    g.addColorStop(0.75, c1);
    g.addColorStop(1, c1.replace(/[\d.]+\)$/, '0)'));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
  });
}
// the dome of warm light over a pool of it
function dome(ctx, x, y, r, al) {
  faded(ctx, al, () => {
    const g = ctx.createRadialGradient(x, y - r * 0.16, 0, x, y - r * 0.16, r * 1.12);
    g.addColorStop(0, 'rgba(255,226,150,0.62)');
    g.addColorStop(0.55, 'rgba(255,206,120,0.24)');
    g.addColorStop(1, 'rgba(255,196,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.2, r * 1.3, 0, Math.PI, TAU);
    ctx.ellipse(x, y, r * 1.2, r * 0.26, 0, 0, Math.PI);
    ctx.fill();
  });
}
// her lantern, hanging from (x, y), swung by `swing`
function hangLantern(ctx, x, y, s, swing, lit, time, al = 1) {
  faded(ctx, al, () => {
    ctx.translate(x, y);
    ctx.rotate(swing);
    ctx.scale(s, s);
    const a = { t: time, flash: 0, parts: { glow: lit, lamp: swing } };
    litLantern(ctx, a, 'line');
    litLantern(ctx, a, 'fill');
  });
}
// a moth flying, `lean` the way it goes
function moth(ctx, x, y, s, time, i, al = 1, lean = 0) {
  faded(ctx, al, () => {
    ctx.translate(x, y);
    ctx.rotate(lean);
    ctx.scale(s, s);
    const f = 0.74 + 0.26 * Math.sin(time * 17 + i * 2.1);
    for (const sd of [-1, 1]) at(ctx, B.mothWingPiece(), sd * 1.6, -0.6, sd * (0.12 - f * 0.1), sd * f, 1);
    at(ctx, B.mothPiece(), 0, 0);
  });
}
// a feather rocking down through the air: v its life, (dx) how wide it rocks
const rock = (v, wide, seed) => {
  const a = v * 9.5 + seed * 6.3;
  return [Math.sin(a) * wide, -Math.abs(Math.cos(a)) * wide * 0.22, Math.cos(a) * 0.85];
};
const down = (ctx, x, y, s, rot, al, i = 0) => faded(ctx, al, () => at(ctx, B.downPiece(i % 2), x, y, rot, s));
const plumeAt = (ctx, x, y, s, rot, al, v = 0) => faded(ctx, al, () => at(ctx, B.featherPiece(v), x, y, rot, s));
// her nightcap: (x, y) the middle of its cuff; `flop` swings its end (0: hanging to its own right)
function nightcap(ctx, x, y, s, rot, flop, al = 1) {
  faded(ctx, al, () => {
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(s, s);
    at(ctx, B.capTailPiece(), ...B.CAPTOP, flop - rot);
    at(ctx, B.capPiece(), 0, 0);
  });
}
// a thread of smoke going up from (x, y), h tall, wavering and thinning out
function smoke(ctx, x, y, h, al, ph, col) {
  faded(ctx, al, () => brush(ctx, Array.from({ length: 23 }, (_, i) => {
    const q = i / 22;
    return [x + Math.sin(q * 6.2 - ph) * h * 0.13 * q ** 0.7, y - q * h];
  }), (q) => h * 0.13 * Math.sin(Math.PI * q ** 0.75) + 0.2, col));
}
// a breath of air going along and rolling up at its end: a long fine tail at (x, y), the way it goes, its roll s across
function roll(ctx, x, y, s, dir, v, al, col) {
  const pts = [];
  for (let i = 0; i <= 12; i++) pts.push([x + dir * (i / 12) * s * 2.6, y - Math.sin((i / 12) * Math.PI) * s * 0.16]);
  const [cx, cy] = [x + dir * s * 2.6, y - s * 0.62];
  for (let i = 1; i <= 20; i++) {
    const a = Math.PI / 2 - (i / 20) * (3.4 + v * 2);
    const r = s * 0.62 * (1 - (i / 20) * 0.72);
    pts.push([cx + dir * Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  faded(ctx, al, () => brush(ctx, pts, (q) => s * 0.3 * Math.sin(Math.PI * (0.02 + q * 0.94)) ** 0.8, col));
}
// a floaty Z
const zed = (ctx, x, y, size, rot, al, col = LILA[4]) => letters(ctx, 'z', x, y, size, col, LILA[0], () => ({ rot, al }), FACE);

// ---------- Crook Hook (the tank) ----------
const HS = 5;
// her crook turned upside down, the bottom of its curl at (x, y)
function hookAt(ctx, x, y, rot, al, cap = 0, flop = 0) {
  faded(ctx, al, () => {
    ctx.translate(x, y - 130);
    ctx.rotate(rot);
    ctx.translate(0, 130);
    ctx.save();
    ctx.rotate(Math.PI);
    ctx.scale(HS, HS);
    ctx.translate(-4.4, 35.6);
    drawPiece(ctx, crookPiece(), 'line');
    drawPiece(ctx, crookPiece(), 'fill');
    ctx.restore();
    // (what it caught sits on its tip, like a hat on a peg)
    if (cap > 0.01) nightcap(ctx, -12, -45, 1.02 * cap, -0.12 + flop * 0.3, -1.05 + flop, 1);
  });
}
function hookWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const g = S(p, 0, 0.35);
  const last = S(p, 0.84, 1);
  floorPool(ctx, x, y, r, g, 'rgba(76,71,142,0.75)', 'rgba(51,47,106,0.5)');
  floorRing(ctx, x, y, r * (1 - 0.05 * last + 0.02 * Math.sin(time * 5)), g, 1, [LILA[0], LILA[2], NAVY[3]], 3.6);
  // the crook comes down from above, swinging; its nod: lower and lower, then up with a start; then drawn up to strike
  const drop = springy(W(p, 0.04, 0.34));
  const nod = S(p, 0.4, 0.62) * (1 - S(p, 0.63, 0.67));
  const start = twang((p - 0.63) * (z.warn ?? 2.6), 15, 4);
  const h = 78 + (1 - drop) * 150 - nod * 20 + start * 9 + last * 24;
  const rot = Math.sin(time * 2.3) * 0.12 * (1 - nod) * (1 - last) + nod * 0.2 - last * 0.16;
  hookAt(ctx, x, y - h, rot, S(p, 0.03, 0.15));
  for (let i = 0; i < 2; i++) {
    const v = W(p, 0.44 + i * 0.08, 0.64 + i * 0.08);
    if (v > 0 && v < 1) zed(ctx, x + 34 + v * 12 + Math.sin(v * 6) * 3, y - h - 6 - v * 24, 11 + v * 6, 0.2 - v * 0.3, sinp(v));
  }
}
function hookHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  const dn = easeIn(W(u, 0, 0.07));
  const up = springy(W(u, 0.16, 0.62));
  const h = mix(102, 12, dn) + up * 84;
  const go = 1 - S(u, 0.8, 1);
  floorPool(ctx, x, y, r, 1 - S(u, 0.1, 0.5), 'rgba(76,71,142,0.7)', 'rgba(51,47,106,0.45)');
  const v = W(u, 0.05, 0.6);
  if (v > 0 && v < 1) shock(ctx, x, y, r * (0.5 + ease(v) * 1), (1 - v) ** 1.3, 3, LILA[2], LILA[0]);
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
    const vv = W(u, 0.05 + i * 0.02, 0.5 + i * 0.1);
    if (vv > 0 && vv < 1) dust(ctx, x + sd * (12 + ease(vv) * (24 + i * 13)), y - 3 - ease(vv) * (9 - i * 3), 8 - i * 1.4, 1 - vv, LILA[0], LILA[2]);
  }
  // the sweep of its way up
  const sw = band(u, 0.17, 0.26, 0.34, 0.55);
  if (sw > 0.01) {
    const pts = arcPts(x - 26, y - 46, 40, 46, 1.35, -0.7, 20);
    faded(ctx, sw, () => {
      brush(ctx, pts, (q) => 15 * Math.sin(Math.PI * q ** 0.7), LILA[2]);
      brush(ctx, pts, (q) => 8 * Math.sin(Math.PI * q ** 0.7), LILA[0]);
    });
  }
  const swing = twang((u - 0.2) * 1.1, 9, 3.2) * 0.5;
  hookAt(ctx, x, y - h, swing * 0.6, go, springy(W(u, 0.15, 0.42)), -swing * 2.6);
  for (let i = 0; i < 5; i++) {
    const vv = W(u, 0.14 + hash(i) * 0.08, 1);
    if (vv <= 0) continue;
    const [dx, dy, rot] = rock(vv, 10, hash(i * 3.1));
    down(ctx, x + (i - 2) * (9 + ease(vv * 2) * 12) + dx, y - 22 - sinp(Math.min(1, vv * 1.4) * 0.5) * (30 + hash(i * 4.7) * 34) + easeIn(vv) * 58 + dy, 0.72, rot, 1 - S(vv, 0.75, 1), i);
  }
  const wa = springy(W(u, 0.18, 0.5));
  if (wa > 0.02) letters(ctx, 'yoink!', x + ((z.from?.x ?? x - 1) > x ? -50 : 50), y - 70 - ease(W(u, 0.18, 1)) * 14, 19 * clamp(wa, 0, 1.2), NAVY[3], LILA[0], (j) => ({ dy: -Math.sin(clamp(u * 9 - 1.7 - j * 0.35, 0, Math.PI)) * 8, rot: (j - 2.5) * 0.05, al: 1 - S(u, 0.74, 0.94) }), FACE);
}

// ---------- Lantern Sweep (a side) ----------
// Where the moths are, after the front of the light: i-th of them, its front at k (0..1 along the side)
const TALL = 330; // how far up her light is drawn (the hit is floor to rafters: `tall`, world/nightquill.js)
function moths(ctx, at0, y, k, time, n, al, hurry) {
  for (let i = 0; i < n; i++) {
    const kx = k - 0.02 - i * 0.075 - hash(i * 2.7) * 0.04 + Math.sin(time * 1.7 + i * 1.9) * 0.018;
    const my = y - 20 - loop(i * 0.382 + 0.2) * 128 + Math.sin(time * 4.2 + i * 2.4) * 7;
    const a = al * S(kx, -0.02, 0.05);
    moth(ctx, at0(kx), my, 0.95 + hash(i * 7.7) * 0.4, time, i, a, Math.sin(time * 3.1 + i) * 0.22 + hurry * 0.5);
  }
}
function sweepWarn(ctx, z, x, y, p, time) {
  const dir = z.dir ?? 1;
  const x0 = dir > 0 ? x : x + z.w;
  const at0 = (k) => x0 + dir * k * z.w;
  const last = S(p, 0.82, 1);
  // her light rolled out over the floor, as far as it will go
  const out = ease(W(p, 0, 0.4));
  faded(ctx, 0.75 + 0.25 * last, () => {
    const g = ctx.createLinearGradient(at0(0), 0, at0(1), 0);
    g.addColorStop(0, 'rgba(255,224,140,0.62)');
    g.addColorStop(0.6, 'rgba(255,206,120,0.34)');
    g.addColorStop(1, 'rgba(255,196,106,0.2)');
    ctx.fillStyle = g;
    const e = out;
    // (up to the rafters, thinning as it goes: the whole side is hers, ledge and all)
    const rows = 14;
    const base = ctx.globalAlpha;
    for (let i = 0; i < rows; i++) {
      const [v0, v1] = [i / rows, (i + 1) / rows];
      ctx.globalAlpha = base * mix(0.95, 0.26, ease(v0));
      const ex = (v) => at0(e * (1 - 0.05 * v));
      ctx.beginPath();
      ctx.moveTo(at0(0), y - v0 * TALL);
      ctx.lineTo(ex(v0), y - v0 * TALL);
      ctx.lineTo(ex(v1), y - v1 * TALL);
      ctx.lineTo(at0(0), y - v1 * TALL);
      ctx.fill();
    }
  });
  // where it stops, close by her: a soft bright edge, the height of it
  faded(ctx, S(p, 0, 0.3) * (0.6 + 0.4 * last), () => {
    const g = ctx.createLinearGradient(0, y - TALL, 0, y);
    g.addColorStop(0, 'rgba(255,233,166,0)');
    g.addColorStop(0.45, 'rgba(255,233,166,0.5)');
    g.addColorStop(1, 'rgba(255,251,230,0.95)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(at0(0) - 1, y);
    ctx.quadraticCurveTo(at0(0) - 1.6, y - TALL * 0.5, at0(0), y - TALL);
    ctx.quadraticCurveTo(at0(0) + 1.6, y - TALL * 0.5, at0(0) + 1, y);
    ctx.fill();
  });
  // its edge on the floor, a brushed gold line the whole length of it
  const line = (w, c, dy) => brush(ctx, Array.from({ length: 25 }, (_, i) => [at0((out * i) / 24), y + dy]), (q) => w * Math.sin(Math.PI * (0.06 + q * 0.88)) ** 0.5, c);
  line(5.4, WARM[3], 0.6);
  line(3.2, WARM[1], 0);
  // the light's bright front, going over it and over it, quicker each time
  const ph = p * 1.6 + p * p * 1.4;
  const k = loop(ph) * out;
  const fa = sinp(loop(ph)) ** 0.5 * (1 - last * 0.4);
  front(ctx, at0, y, k, 190, fa * 0.6, dir, 66);
  moths(ctx, at0, y, out * (0.56 + 0.4 * (0.5 - 0.5 * Math.cos(time * 1.3))), time, 9, S(p, 0.1, 0.4), 0);
}
// the rounded front of a wave of light, bowed the way it goes, at k along; h high, as thick as one w high would be
function front(ctx, at0, y, k, h, al, dir, w) {
  if (al <= 0.01) return;
  const px = at0(k);
  const pts = (bow, lean) => Array.from({ length: 19 }, (_, i) => {
    const q = i / 18;
    return [px + dir * (Math.sin(Math.PI * (0.15 + q * 0.7)) * bow - bow - lean * q * q), y - 1 - q * h];
  });
  faded(ctx, al, () => {
    brush(ctx, pts(20, 16), (q) => w * 0.5 * Math.sin(Math.PI * (0.16 + q * 0.8)) ** 1.1, rgbaH(WARM[2], 0.55));
    brush(ctx, pts(22, 14).map(([a, b]) => [a + dir * w * 0.07, b]), (q) => w * 0.28 * Math.sin(Math.PI * (0.14 + q * 0.82)), WARM[1]);
    brush(ctx, pts(24, 12).map(([a, b]) => [a + dir * w * 0.13, b]), (q) => w * 0.12 * Math.sin(Math.PI * (0.1 + q * 0.86)), WARM[0]);
  });
}
function sweepHit(ctx, z, x, y, u, e, fade, time) {
  const dir = z.dir ?? 1;
  const x0 = dir > 0 ? x : x + z.w;
  const at0 = (k) => x0 + dir * k * z.w;
  const k = W(u, 0, 0.56);
  const kk = k * (1.6 - 0.6 * k);
  // what it has washed over, dying down
  const wash = 1 - S(u, 0.3, 0.85);
  faded(ctx, wash * 0.24, () => {
    const g = ctx.createLinearGradient(0, y - TALL, 0, y);
    g.addColorStop(0, 'rgba(255,214,130,0)');
    g.addColorStop(1, 'rgba(255,220,140,0.8)');
    ctx.fillStyle = g;
    ctx.beginPath();
    const e1 = Math.min(1, kk);
    ctx.moveTo(at0(0), y);
    ctx.lineTo(at0(0), y - TALL);
    ctx.lineTo(at0(e1 * 0.95), y - TALL);
    ctx.quadraticCurveTo(at0(e1 + 0.01), y - TALL * 0.5, at0(e1), y);
    ctx.closePath();
    ctx.fill();
  });
  // long soft strokes of it drawn out behind the wave
  for (let i = 0; i < 7; i++) {
    const yy = y - 12 - i * 31;
    const a = Math.max(0, kk - 0.2 - hash(i) * 0.24);
    const b = kk - 0.05;
    if (b - a < 0.02) continue;
    faded(ctx, (1 - S(u, 0.4, 0.7)) * 0.85, () => brush(ctx, Array.from({ length: 15 }, (_, j) => [at0(mix(a, b, j / 14)), yy + Math.sin(j * 0.5 + i + u * 6) * 3]), (q) => 5 * Math.sin(Math.PI * q ** 1.3), i % 2 ? WARM[0] : WARM[2]));
  }
  front(ctx, at0, y, kk, 250, (1 - S(kk, 0.86, 1.02)) * S(u, 0, 0.04), dir, 92);
  // every moth in the place, head over heels in it; left behind, they flutter up after it
  for (let i = 0; i < 9; i++) {
    const mine = 0.14 + loop(i * 0.618) * 0.8;
    const held = Math.min(kk - 0.02 - i * 0.014, mine);
    if (held <= 0) continue;
    const loose = W(u, 0, 1) * S(kk - mine, 0, 0.3);
    const spin = (1 - loose) * (kk * 16 + i);
    moth(ctx, at0(held), y - 18 - loop(i * 0.382) * 140 - loose * 26 + Math.sin(time * 6 + i) * 5, 1 + hash(i * 7) * 0.4, time, i, 1 - S(u, 0.75, 1), (1 - loose) * spin * dir + loose * Math.sin(time * 4 + i) * 0.3);
  }
  for (let i = 0; i < 6; i++) {
    const t0 = (i + 0.5) / 6;
    const vv = W(u, t0 * 0.46, t0 * 0.46 + 0.4);
    if (vv > 0 && vv < 1) dust(ctx, at0(t0), y - 3 - ease(vv) * 7, 5 + ease(vv) * 5, 1 - vv, WARM[0], WARM[2]);
  }
}

// ---------- Who Goes There? (everyone) ----------
// Her two great eyes in her glasses: open (0 shut, 1 wide), look (-1..1), their size, the light in them
function greatEyes(ctx, x, y, s, rot, open, look, pupil, flash, al, discs = 1) {
  faded(ctx, al, () => {
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(s, s);
    for (const sd of [-1, 1]) faded(ctx, discs, () => at(ctx, B.discPiece(), sd * B.GLASS_X, 2, sd * 0.12, 0.94));
    for (const sd of [-1, 1]) {
      const ex = sd * B.GLASS_X;
      ctx.save();
      ell(ctx, ex, 0, B.GLASS_R, B.GLASS_R);
      ctx.clip();
      ctx.fillStyle = DOWN[1];
      ctx.fillRect(ex - 34, -34, 68, 68);
      const lx = ex + look * 9;
      at(ctx, B.irisPiece(), lx, 1, 0, 1.32);
      ctx.fillStyle = '#2a1420';
      ell(ctx, lx, 1, 12 * pupil, 12.6 * pupil);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ell(ctx, lx - 6, -7, 4.6, 5.6, -0.3);
      ctx.fill();
      ell(ctx, lx + 6, 8, 2.2, 2.4);
      ctx.fill();
      // her lids, upper one heavy; a lash line along it
      const ly = mix(27, -37, clamp(open, 0, 1));
      const sag = mix(9, -5, clamp(open, 0, 1));
      for (const [dy, c] of [[0, '#4a2a1c'], [-3.4, '#d9a878']]) {
        ctx.beginPath();
        ctx.moveTo(ex - 36, -40);
        ctx.lineTo(ex + 36, -40);
        ctx.lineTo(ex + 36, ly + dy - sag * 0.6);
        ctx.quadraticCurveTo(ex, ly + dy + sag, ex - 36, ly + dy - sag * 0.6);
        ctx.closePath();
        ctx.fillStyle = c;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.ellipse(ex, ly - 13, 21, 5, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.strokeStyle = 'rgba(122,74,44,0.5)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.stroke();
      if (flash > 0.01) {
        ctx.fillStyle = `rgba(255,244,196,${clamp(flash, 0, 1)})`;
        ctx.fillRect(ex - 34, -34, 68, 68);
      }
      // the shine on the glass
      faded(ctx, 0.5, () => brush(ctx, arcPts(ex, 0, 23, 23, 3.5, 4.5, 10), (q) => 5 * Math.sin(Math.PI * q) + 0.2, '#ffffff'));
      ctx.restore();
    }
    at(ctx, B.specsPiece(), 0, 0);
  });
}
function gazeWarn(ctx, z, x, y, p, time) {
  const [hx, hy] = headOf(z, x, y);
  const sec = p * (z.warn ?? 2.6);
  const inn = springy(W(p, 0, 0.24));
  const last = S(p, 0.82, 0.96);
  // asleep on their feet; a start; left; right; straight at you
  const wake = S(p, 0.3, 0.36);
  const open = mix(0.36 - 0.26 * S(p, 0.1, 0.28), 0.74 + 0.26 * last + twang(sec - 0.8, 16, 5) * 0.14, wake) - 0.8 * band(p, 0.585, 0.605, 0.615, 0.64);
  const look = mix(0, -1, S(p, 0.4, 0.48)) + 2 * S(p, 0.6, 0.69) - S(p, 0.8, 0.88);
  const droop = S(p, 0.1, 0.28) * (1 - wake);
  const [gx, g0] = besideHer(z, hx, hy);
  const gy = g0 - (1 - Math.min(1.05, inn)) * 60 + droop * 9 + Math.sin(time * 1.9) * 2;
  glow(ctx, gx, gy, 130, WARM[2], 0.24 * S(p, 0.3, 0.5) + 0.22 * last);
  greatEyes(ctx, gx, gy, 0.82 + 0.1 * last, 0.07 * droop + look * 0.04 + twang(sec - 0.8, 14, 5) * 0.05, open, look, mix(1, 0.62, last), 0, S(p, 0, 0.1));
  for (let i = 0; i < 2; i++) {
    const v = W(p, 0.08 + i * 0.08, 0.28 + i * 0.07);
    if (v > 0 && v < 1) zed(ctx, gx + 66 + v * 12, gy - 24 - v * 20, 12 + i * 4, 0.2 - v * 0.3, sinp(v));
  }
  const wa = S(p, 0.4, 0.44);
  if (wa > 0.01) letters(ctx, 'Hoo goes there?', gx, gy + 58, 17, NAVY[3], LILA[0], (j) => {
    const v = W(p, 0.4 + j * 0.016, 0.5 + j * 0.016);
    return { al: S(v, 0, 0.3), dy: (1 - springy(v)) * 12 + Math.sin(time * 3 + j * 0.6) * 1.2, rot: Math.sin(time * 2.2 + j) * 0.04 };
  }, FACE);
}
function gazeHit(ctx, z, x, y, u, e, fade, time) {
  const [hx, hy] = headOf(z, x, y);
  const [gx, gy] = besideHer(z, hx, hy);
  const fl = band(u, 0, 0.04, 0.12, 0.4);
  // two rounds of lantern light swelling out of the lenses over the room, one inside the other
  for (const sd of [-1, 1]) for (const [d, c, k] of [[0, WARM[2], 0.2], [0.06, WARM[1], 0.22], [0.12, WARM[0], 0.24]]) {
    const v = W(u, d, d + 0.5);
    if (v <= 0 || v >= 1) continue;
    const r = 28 + ease(v) * 190;
    const wd = r * 0.22 * (1 - v);
    faded(ctx, (1 - v) * k, () => {
      ctx.beginPath();
      ctx.arc(gx + sd * 31, gy, r, 0, TAU);
      ctx.arc(gx + sd * 31, gy, Math.max(0.1, r - wd), 0, TAU);
      ctx.fillStyle = c;
      ctx.fill('evenodd');
    });
  }
  glow(ctx, gx, gy, 120, WARM[1], 0.4 * fl);
  // then that was quite enough: her lids come down, the glasses slide off her nose
  const shut = S(u, 0.36, 0.6);
  const slide = easeIn(W(u, 0.62, 1));
  greatEyes(ctx, gx + slide * 14, gy + twang(u * 1.3, 18, 6) * 5 + slide * 46, 0.92 - 0.08 * shut, slide * 0.42, 1 - 0.96 * shut, 0, mix(0.5, 0.95, S(u, 0.15, 0.5)), fl, 1 - S(u, 0.78, 1), 1 - S(u, 0.6, 0.8));
  for (let i = 0; i < 3; i++) {
    const v = W(u, 0.52 + i * 0.1, 0.8 + i * 0.1);
    if (v > 0 && v < 1) zed(ctx, gx + 60 + v * 14 + i * 5, gy - 22 - v * 26, 13 + i * 4, 0.2 - v * 0.35, sinp(v));
  }
}

// ---------- Feather Flurry (spots) ----------
function featherWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const seed = z.seed ?? 0;
  const near = S(p, 0.2, 1);
  floorPool(ctx, x, y, r * (0.55 + 0.45 * near), 0.45 + 0.55 * near, 'rgba(51,47,106,0.7)', 'rgba(76,71,142,0.4)');
  floorRing(ctx, x, y, r, S(p, 0, 0.4), 1, [DOWN[0], DOWN[2], DOWN[4]], 3);
  // one feather, rocking all the way down from somewhere up there
  const v = W(p, 0, 0.8);
  const [dx, dy, rot] = rock(v * 0.95, 24 * (1 - v * 0.5), hash(seed * 3.3));
  const fx = x + dx;
  const fy = y - 168 + ease(v * 0.82) * 162 + dy;
  if (v < 1) plumeAt(ctx, fx, fy - 12, 0.86, rot + 0.5, S(p, 0, 0.08) * (1 - S(v, 0.95, 1)), seed % 3 === 2 ? 1 : 0);
  for (let i = 0; i < 3; i++) {
    const vv = loop(p * 1.4 + hash(i * 2.9 + seed));
    const [ax, ay, ar] = rock(vv, 9, hash(i + seed));
    down(ctx, x + (i - 1) * r * 0.62 + ax, y - 110 + vv * 106 + ay, 0.66, ar, sinp(vv) * S(p, 0.15, 0.35), i + seed);
  }
  // and the pillow it came out of: peeping over, hauled up, held there wobbling
  const pin = W(p, 0.56, 0.78);
  if (pin > 0) {
    const up = S(p, 0.84, 1);
    const wob = Math.sin(time * 15 + seed) * 0.05 * up;
    const sq = twang((p - 0.6) * 2.6, 12, 4) * 0.12;
    faded(ctx, S(pin, 0, 0.25), () => at(ctx, B.pillowPiece(), x + Math.sin(time * 2.4 + seed) * 3 * (1 - up), y - 200 + springy(pin) * 92 - up * 20, (seed % 2 ? -1 : 1) * 0.16 + wob, 0.8 * (1 + sq), 0.8 * (1 - sq + up * 0.08)));
  }
}
function featherHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  const seed = z.seed ?? 0;
  const dn = easeIn(W(u, 0, 0.08));
  const t = Math.max(0, u - 0.08);
  const flat = u < 0.08 ? 0 : 0.52 * Math.exp(-t * 9) * Math.cos(t * 21);
  const al = 1 - S(u, 0.86, 0.96);
  const limp = S(u, 0.5, 0.88); // (no feathers left in it: it goes flat)
  floorPool(ctx, x, y, r, 1 - S(u, 0.2, 0.6), 'rgba(51,47,106,0.6)', 'rgba(76,71,142,0.35)');
  const v = W(u, 0.07, 0.6);
  if (v > 0 && v < 1) shock(ctx, x, y, r * (0.7 + ease(v) * 0.75), (1 - v) ** 1.4, 2.4, DOWN[2], DOWN[0]);
  // down knocked out of it both ways along the floor
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
    const vv = W(u, 0.07 + i * 0.02, 0.62 + i * 0.1);
    if (vv > 0 && vv < 1) cloud(ctx, x + sd * (20 + ease(vv) * (18 + i * 14)), y - 6 - ease(vv) * (16 - i * 5), 12 - i * 1.6, 1 - vv, FLUFF);
  }
  const ph = 22 * (1 - flat) * 0.8 * (1 - limp * 0.76);
  faded(ctx, al, () => at(ctx, B.pillowPiece(), x, mix(y - 128, y - ph, dn), (seed % 2 ? -1 : 1) * mix(0.16, 0.03, dn) + twang(t, 16, 6) * 0.08, 0.8 * (1 + flat * 0.6 + limp * 0.12), 0.8 * (1 - flat) * (1 - limp * 0.76)));
  // its feathers up in the air, then rocking down, each in its own time
  for (let i = 0; i < 8; i++) {
    const vv = W(u, 0.08 + hash(i * 1.3 + seed) * 0.05, 1);
    if (vv <= 0) continue;
    const a = -Math.PI / 2 + (i - 3.5) * 0.36;
    const far = ease(Math.min(1, vv * 2.2)) * (34 + hash(i * 3 + seed) * 24);
    const [dx, dy, rot] = rock(vv * 0.8, 8 * S(vv, 0.2, 0.5), hash(i * 5 + seed));
    const px = x + Math.cos(a) * far + dx;
    const py = y - 18 + Math.sin(a) * far + easeIn(W(vv, 0.25, 1)) * 34 + dy;
    const q = 1 - S(vv, 0.72, 1);
    if (i % 3 === 1) plumeAt(ctx, px, py, 0.42, rot + a * 0.4, q, i % 2);
    else down(ctx, px, py, 0.8, rot, q, i);
  }
}

// ---------- Curfew: pools of lantern light (safe) ----------
const pair = (ctx, x, y, s, al) => faded(ctx, al, () => {
  at(ctx, B.slipperPiece(), x + 4, y - 4, 0, s);
  at(ctx, B.slipperPiece(), x, y, 0, s);
});
// the rug rolling itself up from its near side (k 0..1): what's left of it, and the roll lying right across it, as deep as
// the rug is there, its end toward you
function rugAway(ctx, x, y, r, k, al) {
  const ex = x + r * mix(1, -0.9, k);
  faded(ctx, al, () => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - r * 1.2, y - 40, ex - (x - r * 1.2), 80);
    ctx.clip();
    at(ctx, B.rugPiece(), x, y, 0, r / 102);
    ctx.restore();
    const deep = r * B.RUGK * Math.sqrt(Math.max(0, 1 - ((ex - x) / r) ** 2));
    const w = 11 + k * 9;
    const ln = [[ex, y - deep - w * 0.3], [ex, y], [ex, y + deep - w * 0.3]];
    for (const [q, c, dx] of [[1.18, WARM[4], 0], [1, WARM[3], 0], [0.7, WARM[2], -0.1], [0.24, WARM[0], -0.2]]) brush(ctx, ln.map(([a, b]) => [a + dx * w, b]), () => w * q, c);
    at(ctx, B.rollPiece(), ex, y + deep + w * 0.16, 0, w / 21);
  });
}
function poolWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const seed = z.seed ?? 0;
  const tt = p * (z.warn ?? 15);
  const lay = ease(W(tt, 0.1, 0.9));
  // (her last beat of dark is over a good second before this ends: that long to put the light out and roll up the rug,
  // here, where it's still under your feet)
  const bye = tt - ((z.warn ?? 15) - 1.15);
  const lit = S(tt, 0.7, 1.5) * (1 - 0.35 * band(bye, -1.2, -0.8, -0.2, 0) * (0.5 + 0.5 * Math.sin(time * 9 + seed))) * (1 - S(bye, 0, 0.25));
  const rolled = S(bye, 0.25, 1.05);
  const end = 1 - S(bye, 1.02, 1.15);
  // the rug unrolled out of its middle, then everything set down on it
  const k = r / 102;
  if (rolled > 0.005) rugAway(ctx, x, y, r, rolled, end);
  else if (lay > 0.01) {
    at(ctx, B.rugPiece(), x, y, 0, k * lay, k);
    if (lay < 0.99) for (const sd of [-1, 1]) at(ctx, B.rollPiece(), x + sd * r * lay * 0.98, y + 5, sd * lay * 7, 0.9 * (1 - lay * 0.4));
  }
  floorPool(ctx, x, y, r * 1.06, lit * 0.8, 'rgba(255,236,170,0.6)', 'rgba(255,214,130,0.22)', 0.26);
  dome(ctx, x, y, r * 1.05, lit * (0.9 + 0.06 * Math.sin(time * 2.6 + seed)));
  const shoe = springy(W(tt, 1, 1.5));
  if (shoe > 0.01) pair(ctx, x + r * 0.4, y + 5 - (1 - Math.min(1, shoe)) * 16 - sinp(W(bye, 0.1, 0.4)) * 14, 1, S(tt, 1, 1.15) * (1 - S(bye, 0.25, 0.4)));
  if (z.post) {
    // (in her Watch Loft the post's own lantern lights instead, z.post: render/watchloft/: its light falls to the rug)
    faded(ctx, lit * 0.55, () => {
      const g = ctx.createLinearGradient(0, y - 104, 0, y);
      g.addColorStop(0, 'rgba(255,236,180,0.75)');
      g.addColorStop(1, 'rgba(255,220,150,0.08)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - 8, y - 104);
      ctx.quadraticCurveTo(x, y - 108, x + 8, y - 104);
      ctx.quadraticCurveTo(x + r * 0.4, y - 40, x + r * 0.9, y);
      ctx.lineTo(x - r * 0.9, y);
      ctx.quadraticCurveTo(x - r * 0.4, y - 40, x - 8, y - 104);
      ctx.fill();
    });
  } else {
    const drop = springy(W(tt, 0.6, 1.2));
    hangLantern(ctx, x - r * 0.1, y - 27 - (1 - Math.min(1, drop)) * 30, 2.6, 0, bye > 0 ? lit : Math.max(0.2, lit), time + seed, S(tt, 0.6, 0.8) * (1 - S(bye, 0.4, 0.6)));
  }
  // two moths going round the light
  const ly = z.post ? y - 62 : y - 22;
  for (let i = 0; i < 2; i++) {
    const a = time * (1.5 + i * 0.4) + i * 2.6 + seed * 1.7;
    moth(ctx, x + Math.cos(a) * r * (0.42 + i * 0.12), ly - 4 + Math.sin(a * 1.7) * 12, 0.85, time, i + seed, lit, -Math.sin(a) * 0.35);
  }
}
function poolHit(ctx, z, x, y, u, e, fade, time) {
  // lights up: only the smoke of it left
  const r = z.w / 2;
  const v = W(u, 0, 0.9);
  if (v > 0 && v < 1) smoke(ctx, x - r * 0.1, (z.post ? y - 92 : y - 28) - ease(v) * 14, 20 + ease(v) * 26, sinp(v) * 0.85, v * 7, '#e8def0');
}

// ---------- Curfew: the dark between them ----------
const TICK = 1.5;
const TICKS = 8;
// The night blanket over [x, x + w]: `up` how far it's pulled on, `heave` a breath going through it
function blanket(ctx, x, y, w, up, heave, time, al) {
  if (al <= 0.01 || up <= 0.01) return;
  const n = Math.max(6, Math.round(w / 12));
  // somebody under it, going from end to end and back
  const g = 0.5 - 0.5 * Math.cos(time * 0.9 + x * 0.013);
  const hx = mix(0.14, 0.86, g) * w;
  const hw = Math.min(24, w * 0.22);
  const top = (px) => {
    const e = Math.min(1, px / 16, (w - px) / 16);
    const s = Math.sin((Math.max(0, e) * Math.PI) / 2);
    const lump = Math.exp(-(((px - hx) / hw) ** 2)) * (13 + Math.sin(time * 7) * 1.4) * (w > 60 ? 1 : 0.4);
    return s * up * (15 + Math.sin(px * 0.045 + time * 1.3) * 2.6 + Math.sin(px * 0.021 - time * 0.8) * 2.4 + lump + heave * (9 + 5 * Math.sin(px * 0.05 + time * 5)));
  };
  const line = cr(Array.from({ length: n + 1 }, (_, i) => [x + (i / n) * w, y + 1 - top((i / n) * w)]), false, 4);
  const hem = cr(Array.from({ length: n + 1 }, (_, i) => [x + w - (i / n) * w, y + 5 + Math.sin(i * 1.9 + x) * 1.2]), false, 3);
  const shape = poly([...line, ...hem]);
  faded(ctx, al, () => {
    ctx.lineJoin = 'round';
    ctx.strokeStyle = NAVY[4];
    ctx.lineWidth = 2.6;
    ctx.stroke(shape);
    const f = ctx.createLinearGradient(0, y - 34, 0, y + 6);
    f.addColorStop(0, NAVY[1]);
    f.addColorStop(0.45, NAVY[2]);
    f.addColorStop(1, NAVY[3]);
    ctx.fillStyle = f;
    ctx.fill(shape);
    ctx.save();
    ctx.clip(shape);
    // the light along its back, quilting lines that ride over whatever is under it, sewn on moons
    brush(ctx, line.map(([a, b]) => [a, b + 2.6]), () => 2.6, rgbaH(NAVY[0], 0.75));
    for (const k of [0.4, 0.74]) brush(ctx, line.map(([a, b]) => [a, mix(b, y + 5, k)]), () => 1, rgbaH(NAVY[4], 0.55));
    const m = Math.max(1, Math.round(w / 46));
    for (let i = 0; i < m; i++) {
      const px = ((i + 0.5) / m) * w;
      const ty = y + 1 - top(px);
      const sl = Math.atan2(top(px - 5) - top(px + 5), 10);
      ctx.save();
      ctx.translate(x + px, mix(ty, y + 4, 0.56));
      ctx.rotate(sl * 0.7);
      ctx.scale(0.78, 0.78 * clamp((y + 4 - ty) / 18, 0.4, 1.2));
      drawPiece(ctx, B.patchPiece(i % 2), 'line');
      drawPiece(ctx, B.patchPiece(i % 2), 'fill');
      ctx.restore();
      const qx = (i / m) * w;
      brush(ctx, [[x + qx, y + 1 - top(qx)], [x + qx + 1.4, y - 5], [x + qx, y + 6]], () => 1, rgbaH(NAVY[4], 0.45));
    }
    ctx.restore();
    // its turned-down edge, lilac
    brush(ctx, hem.map(([a, b]) => [a, b - 1]), (q) => 4.6 * Math.sin(Math.PI * (0.05 + q * 0.9)) ** 0.4, LILA[3]);
    brush(ctx, hem.map(([a, b]) => [a, b - 1.8]), (q) => 2.6 * Math.sin(Math.PI * (0.05 + q * 0.9)) ** 0.4, LILA[1]);
    // now and then they look out
    const peep = band(loop(time * 0.23 + x * 0.003), 0.3, 0.36, 0.56, 0.62);
    if (peep > 0.02 && w > 60) for (const sd of [-1, 1]) {
      const ex = x + hx + sd * 5;
      const ey = y - 3.6;
      ctx.fillStyle = NAVY[4];
      ell(ctx, ex, ey, 4.4, 4.4 * peep);
      ctx.fill();
      ctx.fillStyle = WARM[1];
      ell(ctx, ex, ey, 3.2, 3.3 * peep);
      ctx.fill();
      ctx.fillStyle = '#2a1420';
      ell(ctx, ex + Math.sin(time * 2) * 0.9, ey, 1.4, 1.7 * peep);
      ctx.fill();
    }
  });
}
function darkWarn(ctx, z, x, y, p, time) {
  // (every beat of it is its own zone, all winding up at once: only the one whose turn is next draws the blanket)
  const left = (1 - p) * (z.warn ?? 3.6);
  const k = z.tick ?? 0;
  if (k > 0 && left > TICK) return;
  const tt = p * (z.warn ?? 3.6);
  const up = k ? 1 : springy(W(tt, 0.4, 2.2));
  const since = TICK - left;
  const heave = (k ? Math.exp(-since * 3.2) * Math.cos(since * 6) : 0) - 0.5 * S(left, 0.45, 0.05);
  blanket(ctx, x, y, z.w, up, heave, time, k ? 1 : S(tt, 0.2, 0.6));
}
function darkHit(ctx, z, x, y, u, e, fade, time) {
  // a breath goes through it, and takes some of yours: sleepy little puffs and a z
  if ((z.tick ?? 0) >= TICKS - 1) blanket(ctx, x + z.w * 0.5 * S(u, 0.2, 1), y, z.w * (1 - 0.5 * S(u, 0.2, 1)), 1 - S(u, 0.35, 1), 1 - u, time, 1 - S(u, 0.7, 1));
  const n = Math.max(1, Math.round(z.w / 64));
  for (let i = 0; i < n; i++) {
    const v = W(u, hash(i * 2.3 + (z.tick ?? 0)) * 0.2, 0.95);
    if (v <= 0 || v >= 1) continue;
    const px = x + ((i + 0.5) / n) * z.w + Math.sin(v * 5 + i) * 4;
    cloud(ctx, px, y - 16 - hash(i * 5.3) * 9 - ease(v) * 18, 6.5 + hash(i * 3.1) * 3.5 + ease(v) * 3, sinp(v * 0.5 + 0.5), MIST);
    if (i % 2 === (z.tick ?? 0) % 2) zed(ctx, px + 9, y - 28 - ease(v) * 26, 13, 0.25 - v * 0.4, sinp(v));
  }
}

// ---------- Silent Swoop ----------
// Her shadow on the wing at (x, y), flying `dir`; flap -1 (down) .. 1 (up)
function nightOwl(ctx, x, y, s, dir, flap, tilt, time, al, talk = 1) {
  faded(ctx, al, () => {
    ctx.translate(x, y);
    ctx.scale(dir * s, s);
    ctx.rotate(tilt);
    const wing = (far) => {
      ctx.save();
      ctx.translate(far ? 8 : 1, far ? -7 : -2);
      // (a wing's lift folds its feathers back on the way up and spreads them on the way down)
      const base = mix(0.35, Math.PI - 0.35, (flap + 1) / 2);
      const spread = mix(0.2, 0.135, (flap + 1) / 2);
      ctx.scale(far ? 0.9 : 1, 1);
      for (let i = 6; i >= 0; i--) at(ctx, B.owlQuillPiece(i, far), -i * 1.2 * Math.cos(base), Math.cos(base) * -2 + i * 0.4, base + (i - 2) * spread, 1);
      at(ctx, B.owlArmPiece(far), 0, 0, base, 1, 1);
      ctx.restore();
    };
    wing(true);
    at(ctx, B.owlBodyPiece(), 0, 0);
    wing(false);
    // her nightcap, its end streaming out behind
    const st = Math.PI * 0.62 + Math.sin(time * 9) * 0.16;
    nightcap(ctx, 21, -17, 0.8, -0.22, st, talk);
    glow(ctx, 25, -2, 30, WARM[1], 0.42);
  });
}
// a ribbon of night air along the way she flies, from a to b
function air(ctx, a, b, y, wd, amp, ph, c, al) {
  if (al <= 0.01 || Math.abs(b - a) < 4) return;
  faded(ctx, al, () => brush(ctx, Array.from({ length: 29 }, (_, i) => [mix(a, b, i / 28), y + Math.sin(i * 0.36 + ph) * amp]), (q) => wd * Math.sin(Math.PI * q) ** 0.9, c));
}
function swoopWarn(ctx, z, x, y, p, time, high) {
  const dir = z.dir ?? 1;
  const ww = z.w ?? 1400;
  const at0 = (k) => (dir > 0 ? x + k * ww : x + (1 - k) * ww);
  const hy = high ? y - 74 : y - 13;
  const last = S(p, 0.78, 1);
  // the road she will take, all its length: one deep soft band of night at that height, its edge lit
  const open = S(p, 0, 0.35);
  faded(ctx, (0.4 + 0.3 * last) * open, () => {
    const h = high ? 26 : 17;
    const g = ctx.createLinearGradient(0, hy - h, 0, hy + h);
    g.addColorStop(0, rgbaH(NAVY[2], 0));
    g.addColorStop(0.5, rgbaH(NAVY[2], 0.95));
    g.addColorStop(1, rgbaH(NAVY[2], 0));
    ctx.fillStyle = g;
    ctx.fillRect(x, hy - h, ww, high ? h * 2 : h + 14);
  });
  for (let i = 0; i < 9; i++) {
    const v = loop(time * 0.34 + i / 9);
    const a = at0(v * 1.3 - 0.3);
    const b = at0(v * 1.3 - 0.3 + 0.16);
    air(ctx, a, b, hy + ((i % 3) - 1) * (high ? 13 : 7), 3 + (i % 3) + last * 1.6, 3.6, time * 2 + i, i % 2 ? LILA[1] : NAVY[0], sinp(v) * (0.4 + 0.5 * p));
  }
  for (let i = 0; i < 5; i++) {
    const v = loop(time * 0.3 + hash(i * 3.1));
    down(ctx, at0(v), hy + Math.sin(time * 2.4 + i * 2) * 8, 0.72, time * 1.4 + i, sinp(v) * S(p, 0.1, 0.4), i);
  }
  // she goes over it once, far off and pale, to show you; her shadow runs under her
  const v = W(p, 0.08, 0.74);
  if (v > 0 && v < 1) {
    const sx = at0(mix(-0.08, 1.08, v));
    if (high) floorPool(ctx, sx, y, 46, 0.6 * sinp(v), 'rgba(31,27,72,0.6)', 'rgba(31,27,72,0.35)');
    nightOwl(ctx, sx, hy - (high ? 4 : 16), 0.62, dir, Math.sin(time * 6.5), 0.04, time, 0.62 * sinp(v) ** 0.5);
  }
}
function swoopHit(ctx, z, x, y, u, e, fade, time, high) {
  const dir = z.dir ?? 1;
  const ww = z.w ?? 1400;
  const at0 = (k) => (dir > 0 ? x + k * ww : x + (1 - k) * ww);
  const hy = high ? y - 76 : y - 24;
  const pos = (q) => mix(-0.14, 1.16, W(q, 0, 0.5) ** 0.9);
  const k = pos(u);
  // the air she leaves: long ribbons drawn out behind her that curl as they go
  const wa = 1 - S(u, 0.42, 0.85);
  for (let i = 0; i < 5; i++) {
    const yy = hy + (i - 2) * (high ? 13 : 8);
    air(ctx, at0(Math.max(0, k - 0.34 - hash(i) * 0.14)), at0(Math.min(1, k - 0.04)), yy, 8 - Math.abs(i - 2) * 1.6, 4 + u * 8, i * 1.7 + u * 7, [NAVY[1], LILA[1], NAVY[0], LILA[2], NAVY[1]][i], wa * 0.9);
  }
  for (let i = 0; i < 7; i++) {
    const t0 = (i + 0.5) / 7;
    const v = W(u, t0 * 0.48, t0 * 0.48 + 0.5);
    if (v <= 0 || v >= 1) continue;
    const px = at0(t0) + dir * ease(v) * 26;
    if (i % 2) roll(ctx, px - dir * 20, hy + 6, 17 + ease(v) * 5, dir, v, sinp(v) * 0.9, LILA[1]);
    const [dx, dy, rot] = rock(v * 0.8, 12, hash(i));
    if (i % 3 === 0) plumeAt(ctx, px + dx, hy - 12 + v * (high ? 44 : 14) + dy, 0.5, rot, sinp(v), 0);
    else down(ctx, px + dx, hy - 6 + v * (high ? 40 : 10) + dy, 0.9, rot, sinp(v), i);
    if (!high) dust(ctx, at0(t0), y - 3 - ease(v) * 6, 6 + ease(v) * 5, 1 - v, LILA[0], LILA[2]);
  }
  if (u < 0.56) {
    const sx = at0(k);
    floorPool(ctx, sx, y, 70, high ? 0.7 : 1, 'rgba(31,27,72,0.65)', 'rgba(31,27,72,0.35)');
    const flap = high ? Math.sin(u * 26) : 0.25 + 0.3 * Math.sin(u * 16);
    nightOwl(ctx, at0(pos(u - 0.035)), hy + 2, 1.3, dir, flap, 0.05, time, 0.28);
    nightOwl(ctx, sx, hy, 1.36, dir, flap, high ? 0.03 : 0.07, time, 1);
  }
}

// ---------- Night Rounds (her lantern, on foot) ----------
// The lantern has climbed down off her crook and goes the rounds by itself, on its own two owl feet, from one wall to
// the other, its pool of light hurrying along the floor with it: low, so you hop over it.
const PACE = 3.1; // strides a second
// one print of its feet on the floor at x, the i-th along
function print(ctx, x, y, i, dir, al, pop = 1) {
  if (al <= 0.01) return;
  faded(ctx, al, () => {
    ctx.translate(x, y + (i % 2 ? 4.6 : -3.4));
    ctx.scale(1.1 * pop, 0.6 * pop);
    at(ctx, B.printPiece(), 0, 0, (dir * Math.PI) / 2);
  });
}
// the light it throws on the floor: gold, then cream inside it, flat and clear-edged (as wide as it catches you)
function pool(ctx, x, y, r, al) {
  faded(ctx, al, () => {
    for (const [k, c, a] of [[1, WARM[3], 0.75], [0.9, WARM[2], 0.9], [0.66, WARM[1], 1], [0.36, WARM[0], 1]]) {
      ctx.fillStyle = rgbaH(c, a);
      ell(ctx, x, y + (1 - k) * -0.8, r * k, r * k * 0.24);
      ctx.fill();
    }
  });
}
// the lantern itself walking at x: `g` its stride (in steps), `tip` how far it leans, `look` its glow
function walker(ctx, x, y, dir, g, tip, time, al, walk = 1) {
  if (al <= 0.01) return;
  const st = (o) => {
    const q = loop((g + o) / 2);
    // (planted and passing under it for half of its stride, then up and over to the next)
    const on = q < 0.5;
    const v = on ? q * 2 : (q - 0.5) * 2;
    return [walk * (on ? mix(10, -10, v) : mix(-10, 10, ease(v))), on ? 0 : -Math.sin(Math.PI * v) * 8 * walk, on ? 0 : (v < 0.5 ? 0.5 : -0.3) * sinp(v) * walk];
  };
  const bob = Math.abs(Math.sin(g * Math.PI)) * 3.6 * walk;
  const hy = y - 13 - bob;
  const SZ = 2.75;
  faded(ctx, al, () => {
    for (const [o, sh] of [[1, 4], [0, -4]]) {
      const [fx, fy, rot] = st(o);
      const px = x + dir * (fx * 0.8 + sh * 0.5);
      const [ax, ay] = [x + dir * sh * 0.6, hy - 2];
      // (a short leg in fluffy feather trousers, like hers)
      const leg = Array.from({ length: 9 }, (_, i) => {
        const q = i / 8;
        return [mix(ax, px, q) + dir * Math.sin(Math.PI * q) * 1.8, mix(ay, y + fy - 2.4, q)];
      });
      brush(ctx, leg, (q) => 8.6 - q * 3.4, B.DOWN[4]);
      brush(ctx, leg, (q) => 6.6 - q * 3.2, o ? B.DOWN[3] : B.DOWN[1]);
      ctx.save();
      ctx.translate(px, y + fy);
      ctx.scale(dir, 1);
      at(ctx, B.footPiece(o), 0, 0, rot, 0.92);
      ctx.restore();
    }
  });
  // (it leans from the hips: hung from its ring, so the ring goes over and its foot stays on its legs)
  const tall = 12.6 * SZ;
  hangLantern(ctx, x - Math.sin(tip) * -tall, hy - Math.cos(tip) * tall + 1, SZ, tip, 1.2, time, al);
}
function beamWarn(ctx, z, x, y, p, time) {
  const dir = z.dir ?? 1;
  const len = z.speed * z.life;
  const left = (1 - p) * (z.warn ?? 2.6);
  // the way it will go: a line of warm light drawn out along the floor, its prints to come glowing faintly in it
  const out = ease(W(p, 0.05, 0.5));
  const ln = Array.from({ length: 33 }, (_, i) => [x + (dir * len * out * i) / 32, y + 1]);
  if (out > 0.02) {
    faded(ctx, 0.5 + 0.3 * p, () => {
      brush(ctx, ln, (q) => 13 * Math.sin(Math.PI * (0.05 + q * 0.9)) ** 0.4, rgbaH(WARM[3], 0.34));
      brush(ctx, ln, (q) => 7 * Math.sin(Math.PI * (0.05 + q * 0.9)) ** 0.4, rgbaH(WARM[2], 0.5));
    });
    const n = Math.floor(len / 46);
    for (let i = 0; i < n; i++) {
      const v = S(out - (i + 0.5) / n, 0, 0.06);
      const run = band(loop(time * 0.8 - i / n), 0, 0.06, 0.1, 0.22);
      print(ctx, x + dir * (i + 0.5) * 46, y, i, dir, v * (0.4 + 0.5 * run));
    }
  }
  // and the lantern, down off its hook: it drops in, shakes itself, jogs on the spot, and leans to go
  const inn = W(p, 0.1, 0.3);
  if (inn > 0) {
    const go = S(0.45 - left, 0, 0.45);
    const jog = S(p, 0.42, 0.6);
    const wob = twang((p - 0.3) * (z.warn ?? 2.6), 13, 4) * 0.2 * (inn >= 1 ? 1 : 0);
    const lx = x + dir * 30 - dir * 10 * go;
    pool(ctx, lx, y, (z.sw / 2 + 6) * springy(inn), 0.8 * S(inn, 0.5, 1));
    walker(ctx, lx, y - (1 - Math.min(1, springy(inn))) * 90, dir, jog * time * PACE * 1.3, wob + dir * 0.2 * go, time, S(inn, 0, 0.2), jog * 0.5);
  }
}
function beamHit(ctx, z, x, y, u, e, fade, time) {
  const dir = z.dir ?? 1;
  const sec = z.after ?? u * (z.hold ?? 4.8);
  const go = Math.min(sec, z.life);
  const lx = x + dir * z.speed * go;
  const bye = S(sec, z.life, z.hold ?? z.life + 0.5);
  // its prints left behind it, cooling
  const i1 = Math.floor((z.speed * go) / 46);
  for (let i = Math.max(0, i1 - 9); i < i1; i++) {
    const ago = (z.speed * go - (i + 0.5) * 46) / z.speed;
    print(ctx, x + dir * (i + 0.5) * 46, y, i, dir, (1 - S(ago, 0.2, 1.3)) * (1 - bye), 1 + 0.3 * (1 - S(ago, 0, 0.25)));
  }
  // what's still ahead of it
  const n = Math.floor((z.speed * z.life) / 46);
  for (let i = i1 + 1; i < Math.min(n, i1 + 8); i++) print(ctx, x + dir * (i + 0.5) * 46, y, i, dir, 0.45 * (1 - (i - i1) / 8));
  for (let i = 0; i < 4; i++) {
    const vv = loop(sec * PACE * 0.5 + i / 4);
    dust(ctx, lx - dir * (16 + vv * 34 + i * 3), y - 3 - ease(vv) * 7, 4 + vv * 4, (1 - vv) * 0.8 * (1 - bye), WARM[0], WARM[2]);
  }
  // a soft streak of its light trailing after it
  for (const [h, w, c] of [[16, 7, WARM[2]], [30, 5, WARM[1]], [46, 4, WARM[2]]]) {
    const ln = Array.from({ length: 11 }, (_, i) => [lx - dir * (20 + i * 7), y - h - Math.sin(i * 0.5 + sec * 9 + h) * 2.4]);
    faded(ctx, 0.5 * S(sec, 0, 0.2) * (1 - bye), () => brush(ctx, ln, (q) => w * 0.8 * Math.sin(Math.PI * q ** 0.6), c));
  }
  pool(ctx, lx, y, z.sw / 2 + 6, 1 - bye);
  walker(ctx, lx, y - ease(bye) * 22, dir, sec * PACE * 2, dir * 0.16 + Math.sin(sec * PACE * TAU) * 0.07, time, 1 - bye);
}

// ---------- Forty Winks: HOO! (everyone) ----------
function sheep(ctx, x, y, s, dir, rot, legs, al) {
  faded(ctx, al, () => {
    ctx.translate(x, y);
    ctx.scale(dir * s, s);
    ctx.translate(0, -12);
    ctx.rotate(rot);
    ctx.translate(0, 12);
    for (const [lx, k] of [[-8, 1], [-4, -1], [3, 1], [7, -1]]) at(ctx, B.sheepLegPiece(), lx, -6.4, legs * k);
    at(ctx, B.sheepPiece(), 0, 0);
  });
}
function hooWarn(ctx, z, x, y, p, time) {
  const [hx, hy] = headOf(z, x, y);
  const sec = p * (z.warn ?? 4.4);
  const up = springy(W(sec, 0.25, 1));
  const gone = S(p, 0.955, 1);
  if (up <= 0.01) return;
  const [bx, b0, sd] = besideHer(z, hx, hy);
  const by = b0 + 9 + Math.sin(time * 1.6) * 2.4;
  const k = up * (1 - gone * 0.1) * (1 + 0.018 * Math.sin(time * 2.2));
  // the thought, coming up out of her in three bubbles
  for (let i = 0; i < 3; i++) {
    const v = springy(W(sec, 0.1 + i * 0.12, 0.5 + i * 0.12));
    if (v > 0.02) cloud(ctx, hx + sd * (18 + i * 10), hy + 2 + i * 4, (2.6 + i * 1.5) * v, 1, MIST);
  }
  ctx.save();
  ctx.translate(bx, by);
  ctx.scale(k, k);
  const rim = [];
  for (let i = 0; i < 80; i++) {
    const a = (i / 80) * TAU;
    const b = 1 + 0.075 * Math.abs(Math.sin(a * 5 + 0.5));
    rim.push([Math.cos(a) * 66 * b, Math.sin(a) * 40 * b]);
  }
  const shape = poly(rim);
  ctx.strokeStyle = LILA[4];
  ctx.lineWidth = 9;
  ctx.lineJoin = 'round';
  ctx.stroke(shape);
  ctx.strokeStyle = LILA[0];
  ctx.lineWidth = 6;
  ctx.stroke(shape);
  ctx.clip(shape);
  // inside it: a night, a moon, a hill, and her crook laid across two posts for them to jump
  const sky = ctx.createLinearGradient(0, -44, 0, 30);
  sky.addColorStop(0, NAVY[3]);
  sky.addColorStop(1, LILA[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(-80, -50, 160, 100);
  glow(ctx, 42, -24, 26, WARM[1], 0.5);
  ctx.fillStyle = WARM[0];
  ctx.beginPath();
  ctx.arc(42, -24, 9, 0.7, TAU - 0.9);
  ctx.arc(45.4, -26, 6.8, TAU - 1.1, 0.95, true);
  ctx.fill();
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = rgbaH(WARM[0], 0.5 + 0.4 * Math.sin(time * 2 + i * 2));
    ell(ctx, -58 + i * 15 + hash(i) * 8, -36 + hash(i * 3) * 20, 1.3, 1.3);
    ctx.fill();
  }
  ctx.fillStyle = '#7a86c8';
  ell(ctx, 6, 52, 92, 34);
  ctx.fill();
  ctx.fillStyle = '#95a4dc';
  ell(ctx, 0, 54, 88, 32);
  ctx.fill();
  const ground = 22;
  for (const sx of [-9, 9]) brush(ctx, [[sx, ground + 3], [sx, ground - 7], [sx, ground - 17]], () => 4, '#6e4828');
  brush(ctx, [[-17, ground - 11], [0, ground - 12], [17, ground - 11]], () => 4, '#a3744a');
  brush(ctx, [[-16, ground - 12], [0, ground - 13], [16, ground - 12]], () => 1.2, '#e8c492');
  // 37, 38, 39, 40, each one slower than the last
  const jump = (i) => [0.9 + i * 0.78 + i * i * 0.03, 1];
  for (let i = 0; i < 4; i++) {
    const [t0, d] = jump(i);
    const v = (sec - t0) / d;
    if (v < -0.2 || v > 1.4) continue;
    const q = clamp(v, 0, 1);
    const hop = Math.sin(Math.PI * clamp((q - 0.22) / 0.56, 0, 1));
    const run = q < 0.22 || q > 0.78;
    sheep(ctx, mix(-78, 78, v), ground + 2 - hop * 26 - (run ? Math.abs(Math.sin(v * 30)) * 2 : 0), 0.86, 1, mix(-0.3, 0.3, clamp((q - 0.2) / 0.6, 0, 1)) * (hop > 0 ? 1 : 0), run ? Math.sin(v * 34) * 0.5 : hop * 0.75, 1);
  }
  ctx.restore();
  for (let i = 0; i < 4; i++) {
    const [t0] = jump(i);
    const v = W(sec, t0 + 0.34, t0 + 1.12);
    if (v > 0 && v < 1) letters(ctx, String(37 + i), bx + 2, by - 18 - ease(v) * 11, 15 + (i === 3 ? 5 : 0), LILA[4], LILA[0], (j) => ({ rot: (j - 0.5) * 0.1, al: sinp(v) ** 0.5 }), FACE);
  }
}
function hooHit(ctx, z, x, y, u, e, fade, time) {
  const [hx, hy] = headOf(z, x, y);
  const [bx, b0] = besideHer(z, hx, hy);
  const by = b0 + 9;
  // the thought bursts into puffs
  for (let i = 0; i < 9; i++) {
    const v = W(u, 0, 0.4 + hash(i) * 0.14);
    if (v >= 1) continue;
    const a = (i / 9) * TAU;
    cloud(ctx, bx + Math.cos(a) * (46 + ease(v) * 46), by + Math.sin(a) * (26 + ease(v) * 30), 17, 1 - v, MIST);
  }
  // the hoot goes out both ways: big soft mouthfuls of air, one behind the other, rolling along the floor
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) {
    const v = W(u, i * 0.06, i * 0.06 + 0.62);
    if (v <= 0 || v >= 1) continue;
    const px = x + sd * (26 + ease(v) * (560 - i * 70));
    const h = (74 - i * 9) * (0.6 + 0.5 * ease(v));
    const pts = Array.from({ length: 17 }, (_, j) => [px + sd * (Math.sin((Math.PI * j) / 16) * h * 0.42 - h * 0.2), y - 6 - (j / 16) * h * 1.5]);
    faded(ctx, (1 - v) ** 0.8, () => {
      brush(ctx, pts, (q) => h * 0.3 * Math.sin(Math.PI * q) ** 1.1, i % 2 ? LILA[2] : NAVY[1]);
      brush(ctx, pts.map(([a, b]) => [a + sd * 3, b]), (q) => h * 0.14 * Math.sin(Math.PI * q) ** 1.1, LILA[0]);
    });
    dust(ctx, px - sd * 12, y - 4, 10 - i, (1 - v) * 0.9, LILA[0], LILA[2]);
  }
  // and every sheep she had counted goes with it
  for (let i = 0; i < 6; i++) {
    const sd = i % 2 ? 1 : -1;
    const v = W(u, 0.02 + i * 0.025, 1);
    if (v <= 0) continue;
    const far = ease(v) * (150 + hash(i * 3) * 190) + 14;
    const fall = W(v, 0, 0.4);
    const b1 = Math.abs(Math.cos(v * 13)) * Math.exp(-v * 4.2) * 60;
    const py = v < 0.4 ? mix(by, y - 2, easeIn(fall)) - sinp(fall) * 20 : y - 2 - b1;
    sheep(ctx, bx + sd * far, py, 1.05, sd, (1 - S(v, 0.55, 0.75)) * v * 15, Math.sin(v * 40) * 0.5, 1 - S(v, 0.8, 1));
  }
  const pop = springy(W(u, 0, 0.32));
  letters(ctx, 'HOO!', bx, by + 4 - ease(u) * 10, 46 * clamp(pop, 0.01, 1.3), NAVY[3], LILA[0], (j) => ({ dx: (j - 1.5) * ease(W(u, 0, 0.5)) * 5, dy: -Math.sin(clamp(u * 10 - j * 0.5, 0, Math.PI)) * 12 + easeIn(W(u, 0.6, 1)) * 8, rot: (j - 1.5) * 0.06 + Math.sin(u * 30 + j) * 0.05 * (1 - u), al: 1 - S(u, 0.72, 0.95) }), FACE);
}

// ---------- Contagious Yawn (outside her glow) ----------
// her lantern's light round (x, y), r across: the one safe place
// (`fill`: how strong the light itself is; thin once it lands, since a landing is drawn in front of everybody)
function herGlow(ctx, x, y, r, al, time, fill = 1) {
  floorPool(ctx, x, y, r, al * fill, 'rgba(255,238,176,0.75)', 'rgba(255,212,124,0.45)');
  dome(ctx, x, y, r * 0.92, al * 0.8 * fill);
  floorRing(ctx, x, y, r * (1 + 0.008 * Math.sin(time * 2.6)), 1, al, [WARM[0], WARM[2], WARM[3]], 4.4);
}
// a drowsy little cloud: yawn 0..1 how wide its mouth is, stretch it takes with it
function cloudlet(ctx, x, y, s, yawn, sway, v, al) {
  faded(ctx, al, () => {
    ctx.translate(x, y);
    ctx.rotate(sway);
    ctx.scale(s * (1 - 0.06 * yawn), s * (1 + 0.16 * yawn));
    at(ctx, B.cloudletPiece(v), 0, 0);
    ctx.lineCap = 'round';
    ctx.strokeStyle = LILA[4];
    ctx.lineWidth = 2;
    for (const sd of [-1, 1]) {
      // (shut eyes, squeezed up as the yawn takes it)
      ctx.beginPath();
      if (yawn > 0.35) ctx.arc(sd * 10, 1 - yawn * 2, 3.8, Math.PI * 1.12, Math.PI * 1.88);
      else ctx.arc(sd * 10, -2.4, 3.8, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();
    }
    const my = 4.6 + yawn * 2;
    ctx.fillStyle = LILA[4];
    ell(ctx, 0, my, 1.8 + yawn * 4.4, 1.1 + yawn * 6);
    ctx.fill();
    if (yawn > 0.2) {
      ctx.fillStyle = '#f49ab8';
      ell(ctx, 0, my + yawn * 3.4, 3 * yawn, 2.2 * yawn);
      ctx.fill();
    }
    if (yawn > 0.6) {
      ctx.fillStyle = '#d8f2ff';
      ell(ctx, 16, 4.4, 1.5, 2.1, 0.2);
      ctx.fill();
    }
  });
}
const CLN = 8;
const cloudAt = (x, inner, sd, i) => x + sd * (inner + 30 + i * 58);
function mist(ctx, x, y, inner, al) {
  for (const sd of [-1, 1]) faded(ctx, al, () => {
    const g = ctx.createLinearGradient(0, y - 44, 0, y + 4);
    g.addColorStop(0, rgbaH(LILA[2], 0));
    g.addColorStop(1, rgbaH(LILA[2], 0.85));
    ctx.fillStyle = g;
    const a = x + sd * inner;
    const b = x + sd * (inner + CLN * 58 + 400);
    ctx.beginPath();
    ctx.moveTo(a, y + 4);
    ctx.quadraticCurveTo(a + sd * 6, y - 30, a + sd * 60, y - 46);
    ctx.lineTo(b, y - 46);
    ctx.lineTo(b, y + 4);
    ctx.closePath();
    ctx.fill();
  });
}
function yawnWarn(ctx, z, x, y, p, time) {
  const inner = z.inner ?? 104;
  mist(ctx, x, y, inner, 0.65 * S(p, 0.1, 0.7));
  herGlow(ctx, x, y, inner, S(p, 0, 0.25), time);
  for (const sd of [-1, 1]) for (let i = CLN - 1; i >= 0; i--) {
    const v = springy(W(p, 0.14 + i * 0.05, 0.42 + i * 0.05));
    if (v <= 0.01) continue;
    // (the first in the row is already going)
    const first = i === 0 ? S(p, 0.86, 1) * 0.4 : 0;
    cloudlet(ctx, cloudAt(x, inner, sd, i), y - 22 * Math.min(1.1, v) - Math.sin(time * 1.6 - i * 0.7) * 2.4, (0.86 + hash(i * 3 + sd) * 0.2) * Math.min(1.06, v), first, Math.sin(time * 1.1 + i + sd) * 0.05, (i + (sd > 0 ? 1 : 0)) % 2, 1);
  }
}
function yawnHit(ctx, z, x, y, u, e, fade, time) {
  const inner = z.inner ?? 104;
  const bye = S(u, 0.78, 1);
  mist(ctx, x, y, inner, (0.65 + 0.35 * band(u, 0, 0.2, 0.5, 0.8)) * (1 - bye));
  herGlow(ctx, x, y, inner, 1 - bye, time, 0.1);
  for (const sd of [-1, 1]) for (let i = CLN - 1; i >= 0; i--) {
    const t0 = i * 0.062;
    const yw = Math.max(i === 0 ? 0.4 * (1 - S(u, 0, 0.1)) : 0, band(u, t0, t0 + 0.12, t0 + 0.26, t0 + 0.4));
    const cx = cloudAt(x, inner, sd, i);
    const cy = y - 22 - yw * 9 - Math.sin(time * 1.6 - i * 0.7) * 2.4;
    cloudlet(ctx, cx, cy + bye * 12, (0.86 + hash(i * 3 + sd) * 0.2) * (1 + yw * 0.16), yw, Math.sin(time * 1.1 + i + sd) * 0.05 - sd * yw * 0.1, (i + (sd > 0 ? 1 : 0)) % 2, 1 - bye);
    // what comes out of it drifts on to the next
    const v = W(u, t0 + 0.2, t0 + 0.62);
    if (v > 0 && v < 1) {
      roll(ctx, cx + sd * (4 + v * 16), cy - 22 - v * 6, 12, sd, v, sinp(v) * 0.95, LILA[0]);
      if (i % 2 === 0) zed(ctx, cx + sd * 8, cy - 30 - v * 24, 16, sd * (0.2 - v * 0.3), sinp(v));
    }
  }
}

// ---------- Last Light (everyone to the lantern) ----------
// One bed curtain, its leading edge at `edge`, out to the wall (sd the side it hangs on); `bunch` how gathered it is,
// `sway` its folds swinging from the rail
function drape(ctx, y, edge, wall, sd, bunch, sway, time, al) {
  if (al <= 0.01 || (wall - edge) * sd < 4) return;
  const h = B.FOLD.h;
  const top = y - h - 12;
  const step = mix(34, 24, bunch);
  const n = Math.min(26, Math.ceil(((wall - edge) * sd) / step) + 1);
  faded(ctx, al, () => {
    for (let i = n - 1; i >= 0; i--) {
      const lag = Math.exp(-i * 0.22);
      const fx = edge + sd * (i * step + B.FOLD.w * 0.4);
      const sk = sway * lag + Math.sin(time * 1.5 - i * 0.6) * 0.012;
      ctx.save();
      ctx.translate(fx, top);
      ctx.transform(1, 0, sk, 1, 0, 0);
      ctx.scale((step / 34) * (1 + 0.08 * Math.sin(time * 1.3 + i * 1.7)) * sd, 1);
      drawPiece(ctx, B.foldPiece(i % 3), 'line');
      drawPiece(ctx, B.foldPiece(i % 3), 'fill');
      ctx.restore();
    }
    // her tassel on its leading edge
    at(ctx, B.tasselPiece(), edge + sd * 7 + sway * h * 0.52, top + h * 0.52, -sway * 1.4 + Math.sin(time * 2.3) * 0.06, 1.15);
  });
}
function rail(ctx, x, y, half, al) {
  faded(ctx, al, () => {
    const ry = y - B.FOLD.h - 14;
    for (const [w, c, dy] of [[8, WARM[4], 0], [5.4, WARM[3], 0], [1.8, WARM[0], -1.4]]) brush(ctx, [[x - half, ry + dy], [x, ry + dy], [x + half, ry + dy]], () => w, c);
  });
}
// her crook stood in the floor, its lantern hanging from it
function standing(ctx, x, y, s, swing, lit, time, al) {
  faded(ctx, al, () => {
    ctx.save();
    ctx.translate(x - HOOK[0] * s, y - 7.4 * s);
    ctx.scale(s, s);
    drawPiece(ctx, crookPiece(), 'line');
    drawPiece(ctx, crookPiece(), 'fill');
    ctx.restore();
    hangLantern(ctx, x, y - 7.4 * s + HOOK[1] * s, s * 1.45, swing, lit, time);
  });
}
const CS = 2.3;
function lastWarn(ctx, z, x, y, p, time) {
  const inner = z.inner ?? 86;
  const half = 700;
  const sec = p * (z.warn ?? 4);
  // drawn a tug at a time, the way curtains are: four good pulls
  const pull = (q) => {
    const n = 4;
    const i = Math.min(n - 1, Math.floor(q * n));
    return (i + ease(clamp((q * n - i) * 1.5, 0, 1))) / n;
  };
  const q = W(p, 0.06, 0.98);
  const pos = pull(q) * 0.86;
  const tug = Math.sin(Math.PI * clamp(loop(q * 4) * 1.5, 0, 1)) * (q > 0 && q < 1 ? 1 : 0);
  herGlow(ctx, x, y, inner, S(p, 0, 0.2), time);
  const dr = springy(W(sec, 0, 0.6));
  standing(ctx, x, y - (1 - Math.min(1, dr)) * 50, CS, twang(sec - 0.35, 7, 1.6) * 0.5 + Math.sin(time * 1.8) * 0.05, 1.2, time, S(sec, 0, 0.2));
  if (sec > 0.28 && sec < 0.9) for (const sd of [-1, 1]) dust(ctx, x - 12 + sd * (8 + (sec - 0.28) * 34), y - 3, 7, 1 - (sec - 0.28) / 0.62, WARM[0], WARM[2]);
  rail(ctx, x, y, half + 30, S(p, 0, 0.12));
  for (const sd of [-1, 1]) drape(ctx, y, x + sd * mix(half, inner + 8, pos), x + sd * (half + 20), sd, 0, sd * 0.16 * tug, time, 0.95);
  for (let i = 0; i < 2; i++) {
    const a = time * (1.4 + i * 0.5) + i * 3;
    moth(ctx, x + Math.cos(a) * 46, y - 56 + Math.sin(a * 1.6) * 20, 0.95, time, i, S(p, 0.1, 0.25), -Math.sin(a) * 0.35);
  }
}
function lastHit(ctx, z, x, y, u, e, fade, time) {
  const inner = z.inner ?? 86;
  const half = 700;
  // shut with a swish, right up to the light, which will not have it; then thrown open on the morning
  const shut = ease(W(u, 0, 0.09));
  const bump = twang((u - 0.09) * 1.5, 11, 4.4);
  const open = S(u, 0.42, 0.86);
  const gone = 1 - S(u, 0.8, 1);
  const start = mix(inner + 8 + (half - inner - 8) * 0.14, inner + 5, shut) + Math.max(0, bump) * 30;
  herGlow(ctx, x, y, inner * (1 + 0.06 * Math.max(0, bump)), gone, time, 0.1);
  const v = W(u, 0.08, 0.55);
  // the light swelling up against them: three flat rounds of it
  if (v > 0 && v < 1) for (const [k, c] of [[1, WARM[2]], [0.78, WARM[1]], [0.54, WARM[0]]]) faded(ctx, (1 - v) ** 1.2 * 0.13, () => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(x, y, inner * k * (0.75 + 0.3 * ease(v)), inner * k * (0.8 + 0.5 * ease(v)), 0, Math.PI, TAU);
    ctx.ellipse(x, y, inner * k * (0.75 + 0.3 * ease(v)), inner * k * 0.24, 0, 0, Math.PI);
    ctx.fill();
  });
  standing(ctx, x, y, CS, bump * 0.4, 1.5 - S(u, 0.5, 1) * 0.5, time, gone);
  rail(ctx, x, y, half + 30, gone);
  for (const sd of [-1, 1]) {
    drape(ctx, y, x + sd * mix(start, half, open), x + sd * (half + 20), sd, open * 0.6, sd * (-0.12 * Math.max(-0.6, bump) - 0.22 * sinp(open)), time, 0.97 * gone);
    for (let i = 0; i < 4; i++) {
      const vv = W(u, 0.07 + i * 0.025, 0.5 + i * 0.05);
      if (vv > 0 && vv < 1) cloud(ctx, x + sd * (inner + 10 + i * 24 + ease(vv) * 12), y - 7 - ease(vv) * (12 - i * 2), 13 - i * 1.5, 1 - vv, MIST);
    }
  }
}

export const NQ_FX = {
  nqHook: { warn: hookWarn, hit: hookHit },
  nqSweep: { warn: sweepWarn, hit: sweepHit },
  nqGaze: { warn: gazeWarn, hit: gazeHit },
  nqFeather: { warn: featherWarn, hit: featherHit },
  nqPool: { warn: poolWarn, hit: poolHit },
  nqDark: { warn: darkWarn, hit: darkHit },
  nqSwoopLo: { warn: (c, z, x, y, p, t) => swoopWarn(c, z, x, y, p, t, false), hit: (c, z, x, y, u, e, f, t) => swoopHit(c, z, x, y, u, e, f, t, false) },
  nqSwoopHi: { warn: (c, z, x, y, p, t) => swoopWarn(c, z, x, y, p, t, true), hit: (c, z, x, y, u, e, f, t) => swoopHit(c, z, x, y, u, e, f, t, true) },
  nqBeam: { warn: beamWarn, hit: beamHit },
  nqHoo: { warn: hooWarn, hit: hooHit },
  nqYawn: { warn: yawnWarn, hit: yawnHit },
  nqLast: { warn: lastWarn, hit: lastHit },
};
// How long each landing plays (s): world/bossfight.js LOOK_HOLD has the same.
export const NQ_HOLD = { nqHook: 1.1, nqSweep: 1.2, nqGaze: 1.3, nqFeather: 1, nqPool: 0.8, nqDark: 0.6, nqSwoopLo: 1.2, nqSwoopHi: 1.2, nqBeam: 0.9, nqHoo: 1.4, nqYawn: 1.4, nqLast: 1.5 };
export const NQ_OWN_WARN = Object.keys(NQ_FX);
