// The marks every one of the Warrior's blows leaves (world/melee.js, world/feel.js), made from
// scratch 2026-12-13 on the heat field (render/field-fx.js). Round and quick, nothing spiky.
// (2026-12-14, the player: "make all new warrior effect transparent and fluid": all of it is drawn as
// tinted water now (the field's 'glass' look), see-through, and it moves like water: a swell running
// back along the smear, a drop pinched off its tail, the hit's bead wobbling like jelly.)
//   wrhit      on what she hit: a bead of bright steel that pops and a fat crescent of light thrown
//              on the way the cut went;
//   wrhitbig   a heavy blow: the same in forge orange, bigger, a second crescent running on ahead
//              of the first;
//   the cut    the smear of light her blade leaves along the path it really took (drawWarriorCut);
//   wrdust     floor dust rolling out both ways as wide as the blow reaches, rounding up and gone;
//   wrthrust   the thrust: a lance of light run out along the blade from her hand, fat at its tip,
//              popping through a hoop on the way.
import { clamp01, lerp, seg, smooth, outCubic, outBack, rnd, STEEL, FORGE, DUST, FIRE, field, ring, pool, lick } from './field-fx.js';
import { onMob } from './fx-sprites.js';
import { SHOUT } from '../data/shout.js';

function hit(ctx, f, x, y, p, big) {
  const [mx, my] = onMob(f, x, y);
  const cy = my - (f.h ?? 40) * 0.55;
  const dir = f.dir < 0 ? -1 : 1;
  const seed = f.seed ?? 0.5;
  const E = big ? FORGE : STEEL;
  const s = big ? 1.3 : 1;
  // (over in a third of a second, however long the game keeps the mark)
  p = clamp01((p * (f.dur ?? 0.3)) / (big ? 0.34 : 0.3));
  if (p >= 1) return;
  const out = outCubic(p / 0.6);
  const fade = 1 - smooth(seg(p, 0.3, 1));
  // (each hit turned a little its own way, so a string of them never stamps the same mark)
  const mid = (dir > 0 ? 0 : Math.PI) + (seed - 0.5) * 0.9;
  const blobs = [];
  // The pop: a bead that swells, then shrinks away to nothing in the first third.
  const pop = (4 + 7 * outCubic(p / 0.16)) * (1 - smooth(seg(p, 0.14, 0.4)));
  // (a jelly wobble: wide then tall then round)
  const wob = 0.2 * Math.sin(p * 26) * (1 - smooth(p / 0.4));
  blobs.push([mx, cy, pop * s * (1 + wob), 0.8, pop * s * (1 - wob)]);
  // The splash: a fat crescent thrown on the way the cut went, thinning to its two ends, opening
  // and sliding out as it goes.
  const R = (9 + 9 * out) * s;
  const half = 0.75 + 0.35 * out;
  const cx = mx + Math.cos(mid) * 4 * out * s;
  const cyy = cy + Math.sin(mid) * 4 * out * s;
  const n = Math.ceil((R * half * 2) / 1.6);
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const a = mid + (k - 0.5) * 2 * half;
    // (a lip of water: a swell running along it, its two ends curling back in)
    const fat = Math.sin(k * Math.PI) ** 0.8 * (1 + 0.22 * Math.sin(k * 8 + p * 15 + seed * 6));
    const lip = R * (1 - 0.16 * (2 * k - 1) ** 2 * out);
    blobs.push([cx + Math.cos(a) * lip, cyy + Math.sin(a) * lip, (0.9 + 2.7 * fat * (1 - 0.5 * p)) * s, 0.2 + 0.32 * fat]);
  }
  // (a heavy blow: a second, wider crescent running on ahead of the first)
  if (big) {
    const R2 = (13 + 11 * out) * s;
    const n2 = Math.ceil((R2 * 1.3) / 1.6);
    for (let i = 0; i <= n2; i++) {
      const k = i / n2;
      const a = mid + (k - 0.5) * 1.3;
      const fat = Math.sin(k * Math.PI) ** 0.8 * (1 + 0.22 * Math.sin(k * 7 - p * 13 + seed * 9));
      const lip = R2 * (1 - 0.14 * (2 * k - 1) ** 2 * out);
      blobs.push([cx + Math.cos(a) * lip, cyy + Math.sin(a) * lip, (0.8 + 2.1 * fat * (1 - 0.6 * p)) * s, 0.16 + 0.3 * fat]);
    }
  }
  // (fading as a whole, its colours kept: let down by its heat it would darken to an outline)
  field(ctx, blobs, E, fade, 'glass');
}

// A cut's smear (render/effects.js bladeCut): light laid along the path her blade's tip really took
// (`path`: [{ tip, hand }] from her feet, oldest first), fat and bright at the blade, thinning back
// to nothing; it runs out with the cut, then its tail catches up and it is gone. Orange on a heavy blow.
export function drawWarriorCut(ctx, f, ox, oy, p, path) {
  const n = path.length - 1;
  if (n < 2) return;
  const E = f.big ? FORGE : STEEL;
  const big = f.big ? 1.2 : 1;
  // (The blade is already through its cut when this starts: the band is there whole at once, its
  // first stretch, where the blade was still turning out of the wind-up, left off; then the tail
  // runs up it.)
  const head = clamp01(0.7 + p / 0.1);
  const tail = 0.22 + 0.78 * smooth(seg(p, 0.12, 0.82)) ** 1.2;
  if (head - tail < 0.04) return;
  const fade = 1 - smooth(seg(p, 0.55, 1));
  const live = smooth((head - tail) / 0.5);
  // (The tip's path measured out, so the light is laid along it in even steps whatever the blade's
  // speed: laid by time, it piled up into a white knob wherever the blade slowed to a stop.)
  const fine = [];
  let total = 0;
  for (let i = 0; i <= n * 4; i++) {
    const x = (i / 4);
    const a = path[Math.min(n - 1, Math.floor(x))];
    const b = path[Math.min(n, Math.floor(x) + 1)];
    const k = x - Math.floor(x);
    const tip = [lerp(a.tip[0], b.tip[0], k), lerp(a.tip[1], b.tip[1], k)];
    const hand = [lerp(a.hand[0], b.hand[0], k), lerp(a.hand[1], b.hand[1], k)];
    if (fine.length) total += Math.hypot(tip[0] - fine[fine.length - 1].tip[0], tip[1] - fine[fine.length - 1].tip[1]);
    fine.push({ tip, hand, at: total });
  }
  // (Only the cut itself: where the tip's path turns sharply back on itself, the blade is turning
  // out of its wind-up (dropped, early on) or being carried back after the blow (dropped, later).
  // Laid over the fold, the light doubled up into a white knob at the band's end.)
  let from = 0;
  let to = fine.length - 1;
  for (let i = 0, j = 0, k = 0; i < fine.length; i++) {
    while (j < fine.length && fine[j].at < fine[i].at + 4) j++;
    while (k < fine.length && (k <= j || fine[k].at < fine[Math.min(j, fine.length - 1)].at + 4)) k++;
    if (k >= fine.length) break;
    const ax = fine[j].tip[0] - fine[i].tip[0];
    const ay = fine[j].tip[1] - fine[i].tip[1];
    const bx = fine[k].tip[0] - fine[j].tip[0];
    const by = fine[k].tip[1] - fine[j].tip[1];
    const la = Math.hypot(ax, ay);
    const lb = Math.hypot(bx, by);
    // (a real turn back, past a right angle: a rising cut's path has corners of its own, kept)
    if (la > 0.5 && lb > 0.5 && (ax * bx + ay * by) / (la * lb) > -0.15) continue;
    // (only near its two ends: a corner in the middle of a cut is the cut's own)
    if (fine[j].at < total * 0.25) from = j;
    else if (fine[j].at > total * 0.65) {
      to = j;
      break;
    }
  }
  if (from > 0 || to < fine.length - 1) {
    const base = fine[from].at;
    fine.splice(to + 1);
    fine.splice(0, from);
    for (const q of fine) q.at -= base;
    total = fine[fine.length - 1].at;
  }
  if (fine.length < 3) return;
  // (A stab, not a swing: the blade hardly turns and its tip hardly travels. A band across the blade
  // says nothing there; a lance of light up the blade does.)
  const first = fine[Math.round(fine.length * 0.3)];
  const last = fine[fine.length - 1];
  const turn = Math.abs(Math.atan2(last.tip[0] - last.hand[0], -(last.tip[1] - last.hand[1])) - Math.atan2(first.tip[0] - first.hand[0], -(first.tip[1] - first.hand[1])));
  const len = Math.hypot(last.tip[0] - last.hand[0], last.tip[1] - last.hand[1]);
  if (len > 4 && (f.move === 'wrpogo' || (turn < 0.6 && total < len * 2.2))) {
    lanceAt(ctx, ox + last.hand[0], oy + last.hand[1], (last.tip[0] - last.hand[0]) / len, (last.tip[1] - last.hand[1]) / len, len * 1.5, p, E);
    return;
  }
  if (total < 6) return;
  const blobs = [];
  const ph = ((f.bx ?? 0) * 0.37 + (f.at ?? 0) * 11) % 6.283;
  const count = Math.max(8, Math.round(total / 1.6));
  const gap = total / count;
  let at = 0;
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    if (u < tail || u > head) continue;
    while (at < fine.length - 2 && fine[at + 1].at < u * total) at++;
    const a = fine[at];
    const b = fine[at + 1];
    const k = clamp01((u * total - a.at) / Math.max(0.001, b.at - a.at));
    const tip = [lerp(a.tip[0], b.tip[0], k), lerp(a.tip[1], b.tip[1], k)];
    const hand = [lerp(a.hand[0], b.hand[0], k), lerp(a.hand[1], b.hand[1], k)];
    // (0 at the tail, 1 at the blade)
    const s = (u - tail) / Math.max(0.05, head - tail);
    // (a band a good third of the blade deep at the blade's end of it, drawn down to a point at
    // its tail; what is left of it thins away as the tail catches up, never a blob left hanging)
    const body = smooth(s / 0.6);
    // (and rounded off at the blade's end too)
    const nose = 1 - smooth(seg(s, 0.78, 1));
    // (a swell running back along it from the blade, like water flung off it)
    const swell = 1 + 0.2 * body * Math.sin(s * 6.5 + p * 16 + ph);
    const wide = (1.2 + 4.8 * body) * (0.5 + 0.5 * nose) * swell * big;
    const w = wide * live;
    // (how many of these overlap here: the closer they sit for their size, the less each carries)
    // (by its full width, and let down with it as the last of it thins away: by the thinned width,
    // each carried more the thinner it got, and the last of the band went out as a white-hot knob)
    const share = Math.min(1, Math.max(0.05, gap / wide)) * (0.35 + 0.65 * live);
    for (let j = 0; j < 4; j++) {
      const d = 0.03 + j * 0.1 * body;
      const hot = (0.2 + 0.36 * s * s) * (0.4 + 0.6 * nose) * (1 - 0.24 * j) * share;
      blobs.push([ox + lerp(tip[0], hand[0], d), oy + lerp(tip[1], hand[1], d), w * (1 - 0.1 * j), hot]);
    }
  }
  // (A round bead of it at the end of its tail as the tail runs up it (two on a heavy blow), sinking
  // a little and pinching off: a thread of water ends in a drop, never a point.)
  const run = smooth(seg(p, 0.14, 0.3)) * (1 - smooth(seg(p, 0.6, 0.82)));
  for (let d = 1; d <= (f.big ? 2 : 1) && run > 0.05; d++) {
    const u = tail - d * 0.035 * (0.5 + p);
    if (u < 0.03) continue;
    while (at > 0 && fine[at].at > u * total) at--;
    const a = fine[at];
    const b = fine[Math.min(fine.length - 1, at + 1)];
    const k = clamp01((u * total - a.at) / Math.max(0.001, b.at - a.at));
    blobs.push([ox + lerp(a.tip[0], b.tip[0], k), oy + lerp(a.tip[1], b.tip[1], k) + 7 * p * p * d, (5.4 - 1 * d) * big * run, 0.5]);
  }
  // (let go as a whole, its colours kept: let down by its heat, what was left darkened to an outline)
  field(ctx, blobs, E, fade * Math.min(1, live * 1.6), 'glass');
}

function dust(ctx, f, x, y, p) {
  const R = f.r ?? 90;
  const seed = f.seed ?? (Math.abs(x * 0.013) % 1);
  const out = outCubic(p * 1.15);
  const fade = smooth(p / 0.12) * (1 - smooth(seg(p, 0.4, 1)));
  const blobs = [];
  for (const sd of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) / 4;
      const r = (5 + 3.5 * rnd(seed, j + (sd > 0 ? 4 : 0))) * (0.6 + 0.7 * p) * Math.min(1.3, R / 70);
      // (rolling: each puff rides up and over as it goes)
      const roll = Math.sin(p * 5 + j * 1.4);
      blobs.push([x + sd * R * k * out, y - r * 0.6 - 3 * p - 1.5 * roll, r, 0.42 * fade * (1 - 0.35 * k), r * 0.74]);
    }
  }
  field(ctx, blobs, DUST, 0.7);
}

function lance(ctx, f, x, y, p) {
  const dir = f.dir < 0 ? -1 : 1;
  // (the blade's angle as drawn: 0 straight up, 90 level ahead)
  const a = ((f.ang ?? 90) * Math.PI) / 180;
  lanceAt(ctx, x, y, dir * Math.sin(a), -Math.cos(a), Math.max(30, f.r ?? 90), p, STEEL);
}

// A lance of light from (x, y) along (vx, vy), L long, with the hoop it pops through.
function lanceAt(ctx, x, y, vx, vy, L, p, E) {
  const head = L * outCubic(p / 0.3);
  const tail = L * 0.8 * smooth(seg(p, 0.25, 0.9));
  const fade = 1 - smooth(seg(p, 0.45, 1));
  const k = clamp01(L / 60);
  ctx.save();
  // (the hoop it pops through)
  const age = p - 0.14;
  if (age > 0) {
    const g = outCubic(age / 0.5);
    ring(ctx, x + vx * L * 0.62, y + vy * L * 0.62, (4 + 5 * g) * k, (12 + 16 * g) * k, 1.8 * (1 - g) + 0.4, 0.65 * (1 - smooth(age / 0.6)), E, Math.atan2(vy, vx));
  }
  const blobs = [];
  const n = Math.max(6, Math.round((head - tail) / 2.2));
  for (let i = 0; i <= n && head - tail > 3; i++) {
    const s = i / n;
    const d = lerp(tail, head, s);
    // (a swell running back down it)
    blobs.push([x + vx * d, y + vy * d, (4.2 + 8.5 * s * s) * (1 + 0.2 * Math.sin(s * 8 + p * 20)) * k, 0.28 * (0.3 + 0.7 * s)]);
  }
  blobs.push([x + vx * head, y + vy * head, 14.5 * (1 - 0.5 * p) * k, 0.62]);
  field(ctx, blobs, E, fade, 'glass');
  ctx.restore();
}

export function drawWarriorBlowFx(ctx, f, x, y, p) {
  switch (f.kind) {
    case 'wrhit':
      hit(ctx, f, x, y, p, false);
      return true;
    case 'wrhitbig':
      hit(ctx, f, x, y, p, true);
      return true;
    case 'wrdust':
      dust(ctx, f, x, y, p);
      return true;
    case 'wrthrust':
      lance(ctx, f, x, y, p);
      return true;
    case 'wrsplash':
      splash(ctx, f, x, y, p);
      return true;
    case 'wrsplitvent':
      vent(ctx, f, x, y, p);
      return true;
    case 'wrsplitboom':
      boom(ctx, f, x, y, p);
      return true;
    default:
      return false;
  }
}

// A splash of water (Bull Rush: kicked back by her scraping foot and her running feet, thrown ahead
// as she heaves the pile off, burst off a wall she runs into): a lip of water thrown the way `dir`
// from (x, y), one body as it leaves, pulling apart into round drops that arc over and fall, each
// shrinking away. `size` 1 for a big one; `wall` bursts both up and down off a wall's face.
function splash(ctx, f, x, y, p) {
  const dir = f.dir < 0 ? -1 : 1;
  const seed = f.seed ?? 0.5;
  const S = f.size ?? 1;
  const n = f.wall ? 9 : Math.round(3 + 2 * S);
  const blobs = [];
  const t = p * (f.dur ?? 0.5);
  for (let i = 0; i < n; i++) {
    const k = n > 1 ? i / (n - 1) : 0.5;
    const j = rnd(seed, i);
    // (thrown out and up, each its own way; off a wall, fanned up and down its face)
    const ang = f.wall ? (k - 0.5) * 2.6 : -(0.35 + 1.0 * k + 0.2 * (j - 0.5));
    const v = (95 + 120 * rnd(seed, i + 9)) * (0.55 + 0.45 * S);
    const vx = Math.cos(ang) * v * dir;
    const vy = Math.sin(ang) * v;
    const px = x + vx * t * (1 - 0.6 * p);
    const py = y + vy * t + (f.wall ? 60 : 260) * t * t;
    const r = (4.4 + 6.4 * S * (0.6 + 0.4 * rnd(seed, i + 20))) * (1 - smooth(seg(p, 0.45, 1))) * smooth(p / 0.08 + 0.3);
    blobs.push([px, Math.min(py, f.wall ? 1e9 : y + 1), r, 0.5, r * (1 + 0.25 * (1 - p))]);
  }
  // (the lip it leaves from: a low swell at its foot that sinks away at once)
  const foot = (6 + 8 * S) * (1 - smooth(p / 0.4));
  if (!f.wall) blobs.push([x + dir * 3 * S, y - foot * 0.3, foot * 1.5, 0.5, foot * 0.6]);
  else blobs.push([x, y, foot * 0.7, 0.5, foot * 2.2]);
  field(ctx, blobs, STEEL, 0.85, 'glass');
}

// The wake a rush leaves behind her (render/scene.js: the slide, the plunge, the back air's whip
// round, a grab's thrust): round drops of water strung out where her middle has just been (`pts`:
// [{ x, y, at }] in the world, oldest first), a fat one at her back and smaller ones behind; slow,
// they melt into one tail, fast, they pull apart into drops; gone a quarter second after she stops.
// Never a thread or a point. In place of the old grey copies of her.
export function drawWarriorWake(ctx, pts, cam, time, life) {
  const newest = pts[pts.length - 1];
  const left = 1 - clamp01((time - newest.at) / (life * 0.7));
  if (left <= 0.03) return;
  const blobs = [];
  // (Redone 2026-12-14, the weak-spots list: it read as a row of small bubbles. Now one ribbon of
  // water laid along her path in even steps, fat at her back and narrowing to a round end, a slow
  // swell running down it, and one drop let go behind it. Still never a thread or a point.)
  const L = 78 * left;
  const step = 3;
  let i = pts.length - 1;
  let walked = 0;
  let end = null;
  for (let want = 0; want <= L; want += step) {
    while (i > 0 && walked + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y) < want) {
      walked += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      i--;
    }
    if (i === 0) break;
    const a = pts[i];
    const b = pts[i - 1];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > 40) break;
    const k = clamp01((want - walked) / Math.max(0.001, d));
    const u = 1 - want / L;
    const r = (4.2 + 7 * u ** 1.2) * (1 + 0.14 * Math.sin(want * 0.2 - time * 18)) * (0.8 + 0.2 * left);
    end = [lerp(a.x, b.x, k) - cam.x, lerp(a.y, b.y, k) - cam.y, r];
    blobs.push([end[0], end[1], r, 0.46 * Math.min(1, step / r + 0.22), r * 1.1]);
  }
  if (end && blobs.length > 4) {
    const p0 = blobs[blobs.length - 4];
    blobs.push([end[0] + (end[0] - p0[0]) * 1.1, end[1] + (end[1] - p0[1]) * 1.1, 2.8 * left, 0.5]);
  }
  field(ctx, blobs, STEEL, 0.8 * Math.min(1, left * 2), 'glass');
}

// Whirligig's ribbon (render/effects.js drawSpinRibbon works out where: `pt(turns, r, y, depth)` a
// point on the blade's flat circle round her, `far(turns)` whether that is behind her; drawn twice,
// the far half under her and the near half over her). A ring of water flung off the blade: fat and
// round at the blade, thinning back round her with a swell running along it, its tail ending in
// two drops; a swirl of it round her feet, and a second, wider one round her middle once the spin
// has grown.
export function drawWarriorSpin(ctx, o) {
  const { pt, far, a, len, back, size, fade, go, ty, R, feetR, feetDepth, grown } = o;
  const blobs = [];
  const N = Math.max(16, Math.round((len * Math.PI * 2 * R) / 2));
  const fat = 0.6 + 0.4 * size;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const t = a - len * (1 - u);
    if (far(t) !== back) continue;
    const nose = 1 - smooth(seg(u, 0.86, 1));
    // (2026-12-14, "just spin improvments": a fatter, bolder head; and the water behind the blade is
    // flung, not painted on: it ripples along its length and sags as it falls away, more toward the
    // tail, while the head stays locked to the blade.)
    const wide = (2.5 + 10.5 * u ** 1.15 * fat) * (0.55 + 0.45 * nose) * (1 + 0.2 * Math.sin(u * 9 - a * 14));
    const loose = (1 - u) ** 1.4;
    const [x, y] = pt(t, R * (1 + 0.07 * loose), ty + (2.6 * Math.sin(u * 12 - a * 20) + 5 * loose) * loose * fat);
    // (seen edge on, the circle's two ends bunch up on the screen: each carries less there, or the
    // ends burn out to white)
    const [px, py] = pt(t - len / N);
    const step = Math.hypot(x - px, y - py);
    blobs.push([x, y, wide, (0.46 + 0.22 * u * u) * Math.min(1, step / wide + 0.12)]);
  }
  for (let d = 1; d <= 2; d++) {
    const t = a - len - d * 0.045;
    if (far(t) !== back) continue;
    const [x, y] = pt(t, R, ty + 2 * d);
    blobs.push([x, y, (3 - 0.7 * d) * fat, 0.5]);
  }
  field(ctx, blobs, STEEL, fade, 'glass');
  if (go <= 0.02) return;
  const swirl = [];
  const rings = [{ off: [0, 0.5], r: feetR, y: -3, k: 1 }];
  if (grown > 0.05) rings.push({ off: [0.25, 0.75], r: feetR * 1.3, y: ty * 0.5, k: grown });
  for (const ring of rings) {
    for (const off of ring.off) {
      // (close enough together to run into one stroke: twelve along the longer arc showed as a row of dots)
      for (let i = 0; i <= 30; i++) {
        const u = i / 30;
        const t = a + off - 0.34 * (1 - u);
        if (far(t) !== back) continue;
        const [x, y] = pt(t, ring.r, ring.y, feetDepth);
        swirl.push([x, y, (1.4 + 3.2 * u) * ring.k, 0.2 + 0.12 * u]);
      }
    }
  }
  field(ctx, swirl, STEEL, 0.75 * go, 'glass');
}

// ---- Earthsplitter (world/split.js; the player, 2026-12-14: "hold flame erupts a bit then explodes") ----
// The crack her blade leaves in the floor: a glow lying along it, brightening while she holds the
// blade in, flaring as it blows, then cooling away once the sword is out (`f.out`).
export function drawWarriorCrack(ctx, f, x, y) {
  const age = f.t ?? 0;
  const cool = f.out != null ? 1 - smooth((age - f.out) / 0.55) : 1;
  if (cool <= 0.02) return;
  const grow = smooth(age / 0.45);
  pool(ctx, x, y + 1, (26 + 30 * grow) * (0.9 + 0.1 * Math.sin(age * 9)), 0.5 * cool * (0.4 + 0.6 * grow), FIRE);
  const blobs = [];
  const half = 10 + 20 * grow;
  for (let i = -5; i <= 5; i++) {
    const k = i / 5;
    blobs.push([x + k * half, y + 1 + Math.sin(k * 5 + (f.seed ?? 0) * 9) * 1.2, 2.6 * (1 - 0.6 * k * k), 0.3, 1.6 * (1 - 0.5 * k * k)]);
  }
  field(ctx, blobs, FIRE, 0.8 * cool, 'glass');
}

// Flame coming up out of the crack while she holds the blade in: a few low licks, see-through, that
// stand a little taller and spread a little wider as it builds, with a round ember or two let go.
function vent(ctx, f, x, y, p) {
  const seed = f.seed ?? 0.5;
  const t = p * (f.dur ?? 0.5);
  const build = 0.25 + 0.75 * smooth(p / 0.9);
  const blobs = [];
  const n = 5;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1) - 0.5;
    const on = smooth((build - Math.abs(k) * 0.7) / 0.3);
    if (on <= 0.02) continue;
    const h = (16 + 58 * build * (1 - 1.1 * k * k)) * on;
    lick(blobs, x + k * (36 + 44 * build), y, h, (5 + 7 * build) * on, t * 1.6, rnd(seed, i), 5, 1.3);
  }
  for (let i = 0; i < 3; i++) {
    const q = (t * 1.1 + rnd(seed, i + 7)) % 1;
    const bx = x + (rnd(seed, i + 3) - 0.5) * 76 * build + Math.sin(q * 5 + i) * 3;
    blobs.push([bx, y - 12 - q * (30 + 34 * build), 3.4 * (1 - q) * build, 0.5]);
  }
  const fade = 1 - smooth(seg(p, 0.9, 1));
  field(ctx, blobs, FIRE, 0.9 * fade, 'glass');
}

// The floor blows: one round body of fire swelling up out of the crack with a pop, a ring of it
// rolling out along the floor as wide as the shockwave reaches, then the body pulling apart into
// round puffs that rise, shrink and are gone. Round all the way: no rays, no spikes.
function boom(ctx, f, x, y, p) {
  const seed = f.seed ?? 0.5;
  const R = f.r ?? 72;
  const pop = outBack(p / 0.22, 1.5);
  const split = smooth(seg(p, 0.26, 0.8));
  const gone = 1 - smooth(seg(p, 0.45, 0.95));
  const blobs = [];
  // (the body: fat at the floor, a taller head riding up on it)
  const body = 24 * pop * (1 - 0.75 * split);
  blobs.push([x, y - 12 * pop, body * 1.25, 0.34, body]);
  blobs.push([x, y - (30 + 26 * split) * pop, body * 0.95, 0.3]);
  // (the puffs it pulls apart into, each off on its own way up)
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i / 6 - 0.5) * 2.5 + (rnd(seed, i) - 0.5) * 0.3;
    const d = (14 + 46 * split * (0.6 + 0.4 * rnd(seed, i + 5))) * pop;
    const r = (11 + 5 * rnd(seed, i + 11)) * pop * (1 - 0.4 * smooth(seg(p, 0.4, 1)));
    blobs.push([x + Math.cos(a) * d, y - 20 * pop + Math.sin(a) * d - 22 * split, r, 0.34]);
  }
  // (rolling out along the floor both ways)
  for (const sd of [-1, 1]) {
    for (let j = 1; j <= 4; j++) {
      const k = j / 4;
      const out = outCubic(p / 0.5) * R * k;
      const r = (9 - 5 * k) * (1 - smooth(seg(p, 0.3 + 0.1 * k, 0.9))) * smooth(p / 0.1);
      blobs.push([x + sd * out, y - r * 0.6, r, 0.44, r * 0.8]);
    }
  }
  pool(ctx, x, y + 1, R * (0.5 + 0.7 * outCubic(p / 0.4)), 0.55 * gone, FIRE);
  field(ctx, blobs, FIRE, 0.92 * gone, 'glass');
  ring(ctx, x, y - 1, R * outCubic(p / 0.5), 5 * outCubic(p / 0.5), 1.6 * (1 - p) + 0.3, 0.5 * (1 - smooth(seg(p, 0.25, 0.7))), FIRE);
}

// ---- Battle Shout (world/shout.js) ----
// Her yell: three round ripples of it swelling out from her mouth one after another, warm and
// see-through, and under them a low wave of water rolling out along the floor both ways, reaching
// each monster as it turns on her (the same clock as the game's: data/shout.js `wave`), a round
// swell at its front and a few drops left behind it. In place of the old dust clouds and yell lines.
export function drawWarriorShout(ctx, f, x, y, p) {
  const seed = f.seed ?? 0.5;
  const sec = p * (f.dur ?? 0.87);
  const r = f.r ?? 220;
  const hy = y - 30;
  for (let i = 0; i < 3; i++) {
    const k = clamp01((sec - i * 0.09) / 0.42);
    if (k <= 0 || k >= 1) continue;
    const R = (12 + 74 * outCubic(k)) * (1 + 0.12 * i);
    ring(ctx, x, hy, R, R * 0.82, 3.2 * (1 - k) + 0.6, 0.8 * (1 - smooth(seg(k, 0.5, 1))), FORGE);
  }
  const blobs = [];
  const u = clamp01(sec / SHOUT.wave);
  const D = r * outCubic(u);
  const fade = 1 - clamp01((sec - SHOUT.wave) / 0.3);
  for (const side of [-1, 1]) {
    if (D > 8 && fade > 0) {
      // (the front: a round swell leaning the way it goes, a lower shoulder behind it)
      const big = (19 - 7 * u) * fade * (1 + 0.1 * Math.sin(sec * 22));
      blobs.push([x + side * D, y - big * 0.7, big, 0.5, big * 0.9]);
      blobs.push([x + side * (D - big * 1.1), y - big * 0.4, big * 0.75, 0.42, big * 0.55]);
      blobs.push([x + side * (D - big * 2.2), y - big * 0.25, big * 0.5, 0.36, big * 0.34]);
    }
    // (drops left behind it, hopping up once and sinking away)
    for (let d = 30, j = 0; d < r; d += 36 + 24 * rnd(seed, 40 + j++ + side * 9)) {
      const born = SHOUT.wave * (1 - Math.cbrt(1 - d / r));
      const age = sec - born;
      if (age <= 0) continue;
      const k = clamp01(age / 0.36);
      const rr = (5.2 + 2 * rnd(seed, d + side)) * (1 - k * k);
      blobs.push([x + side * d, y - 3 - 12 * Math.sin(k * Math.PI) * (1 - 0.4 * k), rr, 0.5]);
    }
  }
  field(ctx, blobs, STEEL, 0.85, 'glass');
}

// ---- Sword Boomerang (world/boomer.js, drawn by render/boomer-fx.js) ----
// Round the whirling sword: a tail of water along the way it came (`trail`: screen points, the
// newest first), fat behind the sword and thinning to a couple of drops, and two short lips of
// water chasing the blade round its spin (`spin` its angle, `turn` which way, `len` its length).
export function drawWarriorBoomer(ctx, trail, x, y, len, spin, turn) {
  const blobs = [];
  const n = trail.length;
  for (let i = 1; i < n; i++) {
    const [ax, ay] = trail[i - 1];
    const [bx, by] = trail[i];
    const d = Math.hypot(bx - ax, by - ay);
    const m = Math.max(1, Math.round(d / 2.5));
    for (let j = 0; j < m; j++) {
      const k = 1 - (i - 1 + j / m) / n;
      if (k < 0.3) continue;
      const r = (2 + 5 * ((k - 0.3) / 0.7) ** 1.2) * (1 + 0.16 * Math.sin(k * 10 + spin));
      blobs.push([lerp(ax, bx, j / m), lerp(ay, by, j / m), r, 0.42 * Math.min(1, 2.5 / r + 0.1) * (0.4 + 0.6 * k)]);
    }
  }
  if (n > 2) {
    const [tx, ty] = trail[n - 1];
    const [ux, uy] = trail[n - 2];
    blobs.push([tx, ty + 2, 2.2, 0.5]);
    blobs.push([(tx + ux) / 2 + (ux - tx) * 0.8, (ty + uy) / 2 + (uy - ty) * 0.8 + 1, 2.8, 0.5]);
  }
  const R = len * 0.44;
  for (const off of [0, Math.PI]) {
    const a0 = spin + off - Math.PI / 2;
    for (let i = 0; i <= 10; i++) {
      const k = i / 10;
      const a = a0 - turn * (1.5 - 1.35 * k);
      const r = 0.8 + 3.4 * k * (1 - 0.5 * smooth(seg(k, 0.8, 1)));
      blobs.push([x + Math.cos(a) * R, y + Math.sin(a) * R, r, 0.3 + 0.2 * k]);
    }
  }
  field(ctx, blobs, STEEL, 0.85, 'glass');
}

// ---- Leap Slam (world/leap.js) ----
// She comes down: the floor gives like a pond. A fat round swell jumps up where she lands and drops
// back, a low wave of water rolls out both ways as far as the slam reaches (`f.r`), and a crown of
// round drops is thrown up and out over it, falling back as it goes.
export function drawWarriorThud(ctx, f, x, y, p) {
  const seed = f.seed ?? 0.5;
  const R = f.r ?? 80;
  const out = outCubic(p / 0.6);
  const gone = 1 - smooth(seg(p, 0.7, 1));
  const blobs = [];
  const up = Math.sin(clamp01(p / 0.4) * Math.PI);
  blobs.push([x, y - 8 * up, 34 * (0.4 + 0.6 * up), 0.5 * up, 15 * up + 2]);
  for (const side of [-1, 1]) {
    const big = (17 - 8 * out) * smooth(p / 0.08);
    const D = R * out;
    blobs.push([x + side * D, y - big * 0.7, big, 0.5, big * 0.9]);
    blobs.push([x + side * (D - big * 1.2), y - big * 0.4, big * 0.8, 0.4, big * 0.5]);
    blobs.push([x + side * (D - big * 2.5), y - big * 0.2, big * 0.55, 0.34, big * 0.3]);
    for (let i = 0; i < 3; i++) {
      const k = (i + 0.5) / 3;
      const vx = side * R * (0.35 + 0.75 * k) * (0.9 + 0.2 * rnd(seed, i + side * 7));
      const h = 62 - 26 * k + 10 * rnd(seed, i + 20 + side);
      const q = clamp01(p / (0.55 + 0.2 * rnd(seed, i + 40)));
      const r = (10 - 4 * k) * (1 - 0.6 * q * q) * smooth(p / 0.06);
      if (q >= 1) continue;
      blobs.push([x + vx * outCubic(q), y - 4 - h * 4 * q * (1 - q), r, 0.56]);
    }
  }
  field(ctx, blobs, STEEL, 0.95 * gone, 'glass');
  ring(ctx, x, y, R * out, 8 * out, 2.6 * (1 - p) + 0.4, 0.5 * (1 - smooth(seg(p, 0.3, 0.8))), STEEL);
}
