// The boss rig (2026-11-03, the boss reanimation): a cutout skeleton for the big dungeon bosses.
// Instead of a handful of whole-body frames, a rigged boss is a set of parts (body, head, arms,
// props...), each drawn once as its own crisp sprite in the same pixel style as every other
// monster, then placed and turned every frame by a skeleton. Keys are blended with eases, and the
// loose parts (caps, crowns, skirts, tails, ears) ride on springs, so they trail the body, overshoot
// and settle: weight and follow-through instead of snapping between drawings. Nothing is squashed
// or stretched; all motion is bones turning and moving.
//
// A rigged design (render/mobs/*.js) has `rig: { w, h, draw(ctx, m, a) }` beside its frames; the
// frames stay for anything that still wants a still sprite (portraits, galleries), and drawMonster
// (render/monsters.js) hands the live drawing to the rig.

import { sprite, blit } from '../pixel.js';
import { springStep } from '../animator.js';
import { limb } from './critter.js';
// (moves made in Tengu Studio's animation editor, data: data/moves/)
import { MOVES } from '../../data/moves/index.js';
// (how loose parts swing, set in Tengu Studio: a channel's spring over the rig's own)
import { SPRING_EDITS } from '../../data/moves/springs/index.js';

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (u) => {
  const k = clamp(u, 0, 1);
  return k * k * (3 - 2 * k);
};
export const easeOut = (u) => 1 - (1 - clamp(u, 0, 1)) ** 3;
export const easeIn = (u) => clamp(u, 0, 1) ** 3;

// One part's sprite: `shapes()` drawn in a w x h box (with `pad` room round it for anything that
// pokes out), cached like any sprite.
// (The box is rounded up to whole pixels: the rasterizer needs them.)
// (`padB`: room below as well, for a part that hangs down past its box, like a long coat's hem;
// left out, the bottom stays trimmed close, so feet stand flat on the floor.)
export function part(key, w, h, shapes, pad = 6, res = 2, padB = undefined) {
  return sprite(`rig|${key}`, () => ({ w: Math.ceil(w), h: Math.ceil(h), shapes: shapes(), res, soft: 'cel', crisp: true, selout: true, pad, ...(padB != null ? { padB } : {}) }));
}

// The same part with no outline at all, for the second pass of `outerOutline`.
export function partBare(key, w, h, shapes, pad = 6, res = 2, padB = undefined) {
  return sprite(`rig|${key}|bare`, () => ({ w: Math.ceil(w), h: Math.ceil(h), shapes: shapes(), res, soft: 'cel', crisp: true, bare: true, pad, ...(padB != null ? { padB } : {}) }));
}

// Outer outline only (2026-11-12, the look the player chose on the Red Panda): every part with a
// bare twin (`b`) is drawn twice, first outlined, then all of them again bare, in the same order,
// over the top. Outlines grow outward from each shape, so the bare pass covers every outline that
// falls inside the creature and only its outer edge keeps a line: one soft shape, not a stack of
// pieces. A part marked `top` (a face) is drawn only in the second pass, in its place.
export function outerOutline(parts) {
  const first = parts.filter((p) => !p.top);
  const second = parts.filter((p) => p.s && (p.top || p.b)).map((p) => (p.top ? p : { ...p, name: `${p.name}~bare`, s: p.b }));
  return [...first, ...second];
}

// Draws a part with its pivot (in its box) at (x, y), turned by `ang` radians.
export function put(ctx, s, pivot, x, y, ang, look) {
  ctx.save();
  ctx.translate(x, y);
  if (ang) ctx.rotate(ang);
  blit(ctx, s, -pivot[0], -pivot[1], look);
  ctx.restore();
}

// A named spring in a rig's state: eases `goal` in with overshoot (k stiffness, c damping), or
// critically when c is high. Returns the current value.
export function spring(st, name, goal, k, c, dt) {
  const v = st[name] ?? (st[name] = { x: goal, v: 0 });
  [v.x, v.v] = springStep(v.x, v.v, goal, k, c, dt);
  return v.x;
}
// A kick to a spring's speed (a hit knocking the head back).
export function kick(st, name, dv) {
  if (st[name]) st[name].v += dv;
}

// ---------- Moves made in the studio ----------
// A move made in Tengu Studio's animation editor (data/moves/): channel goals keyed in time, eased between
// keys (each key's `ease` is how it's reached). Played on a monster by m.dataMove = { name, at } (at: when it
// began, on the world's clock): its goals are laid over the rig's own pose, blended in and out, and still go
// through the rig's springs, so a made move keeps the rig's weight, overshoot and follow-through.
export const EASES = {
  smooth,
  linear: (u) => clamp(u, 0, 1),
  out: easeOut,
  in: easeIn,
  hold: (u) => (u < 1 ? 0 : 1),
  // (a little past and back: a light bounce into the key)
  back: (u) => {
    const v = clamp(u, 0, 1) - 1;
    return 1 + 2.6 * v ** 3 + 1.6 * v ** 2;
  },
};
// A move's channel goals and face at time t: { ch, face }.
export function sampleMove(mv, t) {
  const keys = mv.keys ?? [];
  if (!keys.length) return { ch: {}, face: null };
  if (mv.loop && mv.len > 0) t = ((t % mv.len) + mv.len) % mv.len;
  let i = keys.findIndex((k) => k.t > t);
  if (i < 0) i = keys.length;
  const k0 = keys[Math.max(0, i - 1)];
  const k1 = keys[Math.min(keys.length - 1, i)];
  const span = k1.t - k0.t;
  const u = span > 0 ? (EASES[k1.ease] ?? smooth)((t - k0.t) / span) : 1;
  const ch = {};
  for (const name of new Set([...Object.keys(k0.ch ?? {}), ...Object.keys(k1.ch ?? {})])) {
    const a = k0.ch?.[name];
    const b = k1.ch?.[name];
    ch[name] = a == null ? b : b == null ? a : a + (b - a) * u;
  }
  return { ch, face: (u < 0.5 ? k0.face ?? k1.face : k1.face ?? k0.face) ?? null };
}
// The rig's goals with a made move playing on it laid over them (the move dropped once it's over).
function withMove(m, a, goals) {
  const mv = m.dataMove ? m.dataMove.data ?? MOVES[m.def?.id]?.[m.dataMove.name] : null;
  if (!mv) return goals;
  const t = (a.now ?? 0) - (m.dataMove.at ?? 0);
  const out = mv.loop ? Infinity : (mv.len ?? 1) + 0.3;
  if (t > out) {
    m.dataMove = null;
    return goals;
  }
  if (t < 0) return goals;
  const { ch, face } = sampleMove(mv, t);
  const w = smooth(Math.min(t / 0.15, (out - t) / 0.3));
  const g = { ...goals };
  for (const [k, v] of Object.entries(ch)) g[k] = (g[k] ?? v) + (v - (g[k] ?? v)) * w;
  if (face && w > 0.5) a.face = face;
  return g;
}

// Blends pose objects of numbers: sum of pose * weight over the weights given.
export function blend(list) {
  const out = {};
  let total = 0;
  for (const [p, w] of list) {
    if (w <= 0) continue;
    total += w;
    for (const [k, v] of Object.entries(p)) out[k] = (out[k] ?? 0) + v * w;
  }
  if (total > 0) for (const k of Object.keys(out)) out[k] /= total;
  return out;
}

// Where an attack is, for any rigged boss: `antic` 0..1 through the wind-up, `strike` 0..1 into
// the blow and back out, `since` seconds since it landed, `atk` whether the face should be fierce.
export function attackPhase(m, now, recover = 0.55) {
  const wind = Math.max(m.special?.warn > 0 ? m.special.warn : 0, m.windup > 0 ? m.windup : 0);
  const total = Math.max(0.2, m.def.fight?.windup ?? 0.5);
  const since = now - (m.attackAt ?? -9);
  if (wind > 0) {
    const u = smooth(1 - wind / total);
    return { antic: u, strike: 0, since: -1, atk: u > 0.4 };
  }
  if (since >= 0 && since < 0.3 + recover) {
    const strike = since < 0.07 ? easeOut(since / 0.07) : since < 0.3 ? 1 : 1 - smooth((since - 0.3) / recover);
    return { antic: since < 0.07 ? 1 - strike : 0, strike, since, atk: since < 0.4 };
  }
  return { antic: 0, strike: 0, since: -1, atk: false };
}

// ---------- Soft layers ----------
// A part marked `soft` is a loose layer (a coat panel, a pocket flap, a collar, a petal, a lock of
// hair, a dangling leg) that swings on its own, physically, on top of whatever `rot` poses it to:
// its attach point is followed through the world every frame, and the push of that point's
// acceleration (the body bobbing, stepping, landing, being hit, walking off and stopping) and of
// its parent's turning swings it about its pivot on a damped spring, so every layer of an outfit
// trails, overshoots and settles by itself, with nothing written per move. `soft` holds:
//   dir      [x, y] from the pivot to the layer's middle, in its box (default straight down);
//            a layer hanging straight down only feels sideways pushes, one sticking out also
//            feels the bobbing (a flap pointing out bounces as she lands)
//   k, c     its spring (stiffness 140, damping 9): low k is floppy, low c wobbles longer
//   gain     how hard the body's moves push it (1)
//   turn     how much it lags its parent's turning (0..1, 0.8)
//   hang     how much it keeps hanging straight down as its parent tilts (0..1, 0)
//   max      the most it swings, degrees (32): eased into, never hit (a soft stop)
//   flutter  a slow drift of its own in the air, degrees (0), at `hz` (0.7)
// (Integrated once per frame per layer, in small steps; the outlined and bare twins of a layer
// share one swing.)
const softKey = (p) => p.soft.key ?? p.name.replace(/~.*$/, '');
const wrapAngle = (v) => Math.atan2(Math.sin(v), Math.cos(v));
function softSwing(p, base, x, y, pose, m, a, st, swung) {
  const key = softKey(p);
  if (key in swung) return swung[key];
  const o = p.soft;
  const s = ((st._soft ??= {})[key] ??= { th: 0, w: 0 });
  const dt = Math.min(0.05, Math.max(0, a.dt ?? 0));
  // Where the layer hangs from, in the world (the rig's space plus the monster's own travel).
  const sx = a.flip ? -1 : 1;
  const px = base[0] * x + base[2] * y + base[4] + sx * (m.x ?? 0);
  const py = base[1] * x + base[3] * y + base[5] + (m.y ?? 0);
  const pa = Math.atan2(base[1], base[0]);
  let ax = 0;
  let ay = 0;
  let aa = 0;
  const steady = s.px !== undefined && dt > 0 && s.flip === a.flip && Math.hypot(px - s.px, py - s.py) < 24;
  if (steady) {
    const vx = (px - s.px) / dt;
    const vy = (py - s.py) / dt;
    const pw = wrapAngle(pa - s.pa) / dt;
    if (s.vx !== undefined) {
      // (Smoothed over a few frames: a sharp bounce or a landing is a firm push, never a one-frame
      // spike that slams a small flap against its stop.)
      const f = Math.min(1, dt * 22);
      s.ax = lerp(s.ax ?? 0, clamp((vx - s.vx) / dt, -1600, 1600), f);
      s.ay = lerp(s.ay ?? 0, clamp((vy - s.vy) / dt, -1600, 1600), f);
      s.aa = lerp(s.aa ?? 0, clamp((pw - s.pw) / dt, -250, 250), f);
      ax = s.ax;
      ay = s.ay;
      aa = s.aa;
    }
    Object.assign(s, { vx, vy, pw });
  } else Object.assign(s, { vx: undefined, vy: undefined, pw: 0, ax: 0, ay: 0, aa: 0 });
  Object.assign(s, { px, py, pa, flip: a.flip });
  const [dx, dy] = o.dir ?? [0, 1];
  const len = Math.max(1, Math.hypot(dx, dy));
  const k = o.k ?? 140;
  const c = o.c ?? 9;
  const gain = o.gain ?? 1;
  const turn = o.turn ?? 0.8;
  const max = ((o.max ?? 32) * Math.PI) / 180;
  const flutter = (((o.flutter ?? 0) * Math.PI) / 180) * Math.sin((a.t ?? 0) * TAU * (o.hz ?? 0.7) + (key.length * 1.7) % TAU);
  // (The hang kept a little inside the limit, eased toward it, never past it: a layer whose hang
  // asked for more than its limit used to rest pressed on its stop and slam off it at every push,
  // 2026-11-26.)
  const goal = softGoal(-(o.hang ?? 0) * wrapAngle(pa + pose) + flutter, max);
  // Small steps, so a slow frame never throws a layer about.
  const n = Math.max(1, Math.ceil(dt / (1 / 240)));
  const h = dt / n;
  const z = max * SOFT_ZONE;
  for (let i = 0; i < n; i++) {
    const ang = pa + pose + softStop(s.th, max);
    const ux = (Math.cos(ang) * dx - Math.sin(ang) * dy) / len;
    const uy = (Math.sin(ang) * dx + Math.cos(ang) * dy) / len;
    // The body's push on the layer (it is left behind as its attach point speeds up), and its
    // parent turning under it.
    const push = (gain * (uy * ax - ux * ay)) / len;
    let acc = -k * (s.th - goal) - c * s.w + push - turn * aa;
    // A soft stop: in the zone near its limit a stiffening spring and extra damping ease the layer to
    // a halt, and the angle drawn eases toward the limit and never reaches it, so it never hits a
    // wall and bounces off (it used to be clamped there, its speed reversed: a snap every time).
    const over = Math.abs(s.th) - z;
    if (over > 0) acc -= Math.sign(s.th) * k * 4 * over + c * 8 * Math.min(1, over / (max - z)) * s.w;
    s.w += acc * h;
    s.th += s.w * h;
    // (a last guard far past the limit, where the angle drawn has long since eased to the limit)
    if (Math.abs(s.th) > max * 3) {
      s.th = Math.sign(s.th) * max * 3;
      s.w = 0;
    }
  }
  if (!Number.isFinite(s.th)) Object.assign(s, { th: 0, w: 0 });
  return (swung[key] = softStop(s.th, max));
}
// The soft stop's shape: the angle drawn follows the swing up to SOFT_ZONE of the limit, then eases
// toward the limit with no corner and never reaches it; a hang goal is kept a little inside it.
const SOFT_ZONE = 0.7;
function softStop(th, max) {
  const z = max * SOFT_ZONE;
  const a = Math.abs(th);
  return a <= z ? th : Math.sign(th) * (z + (max - z) * Math.tanh((a - z) / (max - z)));
}
function softGoal(g, max) {
  const m = max * 0.97;
  const z = m * SOFT_ZONE;
  const a = Math.abs(g);
  return a <= z ? g : Math.sign(g) * (z + (m - z) * Math.tanh((a - z) / (m - z)));
}

// ---------- A rig from a spec ----------
// Most bosses are built from this: `makeRig(spec)` returns the `{ w, h, draw }` a design hangs on
// its art. The spec gives:
//   parts     in drawing order: { name, s: (a, S) => sprite (none: a bare joint), pivot: [x, y]
//             in its box (or (a, S) => [x, y]), alpha: (a, S) => 0..1, clip: (a, S) => [x, y, w, h]
//             around the pivot, parent: name or
//             null (the feet), at: (S) => [x, y] in the parent's space, rot: (S) => radians,
//             when: (a, S) => bool to skip it }
//   pose      (m, a) => goals for the channels (numbers), from the boss's moves: a.t (clock),
//             a.wp (walk phase, radians), a.walkW (0..1 walking), a.ph (attack phase), a.mood
//   springs   { channel: [k, c] } (others: [220, 20]); during a strike `fast` channels stiffen
//   follow    (S, a) => goals for loose channels that trail the others (capes, ears, tails),
//             sprung with `springs` too (default loose: [90, 7])
//   kick      { channel: speed } given when a blow lands on it
//   walkStiff { channel: [k, c] } the spring a channel blends to as the walk takes over
//   fastNow   (m, a) => true while the rig plays a move of its own: its `fast` channels stiffen
//   stride    px walked per step cycle
//   (a part may also be `soft`: a loose layer swinging on its own physics; see Soft layers above,
//   and `paint: (ctx, a, S)` for live extras drawn on it in its own space)
//   turn      seconds it takes to turn round, through a front view (2026-12-09, the player: "don't make anything
//             insta turn"; then, of a squeeze-and-mirror turn: "horrible it just flips it"). `a.turnF` runs 0 (seen
//             from the side) to 1 (facing us) and back: the monster's own pose and painter bring it round to face us
//             by it (face, front edges, hands, feet, light), and the drawing's mirror changes only there, held at
//             full width, where the two sides look alike. Never squeezed narrow, never mirrored mid-pose.
//             Every monster made from then on sets it, and tests/turns.test.js holds it to it.
//   swapKick  { channel: speed } given the moment the mirror changes, so the loose parts swing on through it
//   fx        (ctx, m, a, S, mat) live extras over the parts (glows, rings, trails)
//   under     (ctx, m, a, S, mat) live extras under the parts
export function makeRig(spec) {
  const { w, h } = spec;
  return {
    w,
    h,
    draw(ctx, m, a) {
      const st = (a.mo.rig ??= {});
      const dt = a.dt;
      a.walkW = spring(st, '_walk', a.moving ? 1 : 0, 60, 16, dt);
      a.wp = ((m.odo ?? 0) / (spec.stride ?? 56)) * TAU;
      a.ph = attackPhase(m, a.now, spec.recover);
      a.face = m.hp <= 0 ? 'dead' : a.ph.atk ? 'angry' : a.mood;
      a.atk = a.ph.atk ? 1 : 0;
      // Calm: up and doing nothing (not walking, attacking, hurt in the last few seconds or beaten),
      // eased in and out, so an idle quirk such as a doze never plays in the middle of a fight.
      a.calm = spring(st, '_calm', !a.moving && !a.ph.atk && m.hp > 0 && (a.hurtAgo ?? 9) > 3 ? 1 : 0, 40, 13, dt);
      // (Turning round: the moment it flips, a little lean and dip, so the loose bits swing on.)
      if (st._flip !== undefined && st._flip !== a.flip && m.hp > 0) for (const [k, v] of Object.entries(spec.turnKick ?? { tilt: 160, lift: -40 })) kick(st, k, v);
      st._flip = a.flip;
      // (Turning round over spec.turn seconds: `_tu` runs 0 (facing right) to 1 (facing left) at an even pace; the
      // front view `turnF` comes up early and is held round the middle, where the mirror changes, at full width.)
      if (spec.turn > 0) {
        const goal = a.flip ? 1 : 0;
        st._tu ??= goal;
        const stp = (dt > 0 ? dt : 0) / spec.turn;
        st._tu = goal > st._tu ? Math.min(goal, st._tu + stp) : Math.max(goal, st._tu - stp);
        const e = st._tu * st._tu * (3 - 2 * st._tu);
        const sx = e > 0.5 || (e === 0.5 && goal === 1) ? -1 : 1;
        const f = Math.min(1, 1.3 * Math.sin(Math.PI * e));
        a.turnF = f * f * (3 - 2 * f);
        if (st._sx !== undefined && st._sx !== sx && m.hp > 0) for (const [k, v] of Object.entries(spec.swapKick ?? {})) kick(st, k, v);
        st._sx = sx;
        a.turnSx = sx;
        // (the side it is drawn from, for the game: a monster waits there till its drawing has come round,
        // world/mobs.js turnAndEase, so it never walks backwards)
        m.faceDrawn = sx;
      } else {
        a.turnF = 0;
        a.turnSx = a.flip ? -1 : 1;
      }
      if (a.mo.hitT !== st._hit) {
        st._hit = a.mo.hitT;
        if (m.hp > 0) for (const [k, v] of Object.entries(spec.kick ?? { tilt: -2 })) kick(st, k, v);
      }
      // (Landing from a knock into the air (render/monsters.js mo.landT): the same jolt as a hit,
      // a little harder, so a rig lands with its loose parts thrown about too.)
      if (a.mo.landT !== st._land) {
        st._land = a.mo.landT;
        if (m.hp > 0) for (const [k, v] of Object.entries(spec.landKick ?? spec.kick ?? { tilt: -2 })) kick(st, k, v * 1.3);
      }
      // (`fastNow(m, a)`: the rig's own moves outside an attack, a jump or a dodge, snap as hard.)
      const fast = a.ph.strike > 0 || a.ph.antic > 0.8 || Boolean(spec.fastNow?.(m, a));
      const S = {};
      const edits = SPRING_EDITS[m.def?.id];
      const sp = (name, goal, def) => {
        let [k, c] = edits?.[name] ?? spec.springs?.[name] ?? def;
        // (`walkStiff`: a walk's beats come quicker than a soft idle spring can follow, which
        // flattened every bounce and arm swing; those channels stiffen as the walk takes over.)
        const ws = spec.walkStiff?.[name];
        if (ws && a.walkW > 0) {
          k += (ws[0] - k) * a.walkW;
          c += (ws[1] - c) * a.walkW;
        }
        const f = fast && spec.fast?.includes(name);
        S[name] = spring(st, name, goal, f ? Math.max(k, 800) : k, f ? Math.max(c, 44) : c, dt);
      };
      // (Tengu Studio's animation editor, dev only, for the monsters it's working on: its own goals over the
      // pose (still sprung, as the game would move it), channels set outright after the springs (onion skins,
      // stills), and every part's place told back. Nothing for any other monster.)
      const H = globalThis.__tenguRig?.get(m);
      let goals = withMove(m, a, spec.pose(m, a));
      if (H?.goals) goals = H.goals(goals, m, a) ?? goals;
      for (const [name, goal] of Object.entries(goals)) sp(name, goal, [220, 20]);
      if (spec.follow) for (const [name, goal] of Object.entries(spec.follow(S, a))) sp(name, goal, [90, 7]);
      if (H?.exact) Object.assign(S, H.exact(S, m, a) ?? {});
      // Each part's place: its parent's, then moved to `at` and turned by `rot` (and, for a soft
      // layer, by its own swing).
      const mats = {};
      const swung = {};
      const matOf = (p) => {
        if (typeof p === 'string') p = spec.byName[p];
        if (mats[p.name]) return mats[p.name];
        const base = p.parent ? matOf(spec.byName[p.parent]) : [1, 0, 0, 1, 0, 0];
        const [x, y] = p.at ? p.at(S, a) : [0, 0];
        let r = p.rot ? p.rot(S, a) : 0;
        if (p.soft) r += softSwing(p, base, x, y, r, m, a, st, swung);
        const c = Math.cos(r);
        const s = Math.sin(r);
        const [A, B, C, D, E, F] = base;
        const tx = A * x + C * y + E;
        const ty = B * x + D * y + F;
        return (mats[p.name] = [A * c + C * s, B * c + D * s, -A * s + C * c, -B * s + D * c, tx, ty]);
      };
      spec.byName ??= Object.fromEntries(spec.parts.map((p) => [p.name, p]));
      // (`soft` in the spec: its parts filtered smoothly, so turning them never stair-steps.)
      const look = { flash: a.flash, alpha: a.alpha, soft: Boolean(spec.soft) };
      ctx.save();
      if (a.turnSx !== 1) ctx.scale(a.turnSx, 1);
      if (H?.seen) H.seen({ spec, S, matOf, a, base: ctx.getTransform() });
      // (The live extras under and over the parts fade with the body, as it dies or appears.)
      const fade = clamp(look.alpha ?? 1, 0, 1);
      if (spec.under) {
        ctx.save();
        ctx.globalAlpha *= fade;
        spec.under(ctx, m, a, S, matOf);
        ctx.restore();
      }
      for (const p of spec.parts) {
        // (A part with no picture is just a joint for others to hang from.)
        if (!p.s || (p.when && !p.when(a, S))) continue;
        // (A part may fade in and out (`alpha`), and may show only a window of itself (`clip`, a
        // rect around its pivot): one drawing cut in two at a seam a sash or a belt hides.)
        const lk = p.alpha ? { ...look, alpha: look.alpha * clamp(p.alpha(a, S), 0, 1) } : look;
        if (lk.alpha <= 0.01) continue;
        const M = matOf(p);
        const s = p.s(a, S);
        const pv = typeof p.pivot === 'function' ? p.pivot(a, S) : p.pivot;
        ctx.save();
        ctx.transform(...M);
        if (p.clip) {
          const [cx, cy, cw, ch] = p.clip(a, S);
          ctx.beginPath();
          ctx.rect(cx, cy, cw, ch);
          ctx.clip();
        }
        blit(ctx, s, -pv[0], -pv[1], lk);
        // (`paint`: live extras drawn on the part about its joint, under every part after it.)
        if (p.paint) {
          ctx.globalAlpha = lk.alpha ?? 1;
          p.paint(ctx, a, S);
        }
        ctx.restore();
      }
      if (spec.fx) {
        ctx.save();
        ctx.globalAlpha *= fade;
        spec.fx(ctx, m, a, S, matOf);
        ctx.restore();
      }
      ctx.restore();
    },
  };
}

// Common motion: a breath (-1..1), a walk's step (sin, cos), and the poses blended for the boss's
// state. `poses` holds idle, walk, antic, strike (any can be functions of the clock).
export function stateBlend(a, idle, walk, antic, strike) {
  const rest = Math.max(0, 1 - a.ph.antic - a.ph.strike);
  const base = blend([[idle, 1 - a.walkW], [walk, a.walkW]]);
  return blend([[base, rest], [antic, a.ph.antic], [strike, a.ph.strike]]);
}

// Draws something in a part's space, by its name (a glow on a staff's crystal...).
export function inPart(ctx, matOf, part, fn) {
  ctx.save();
  ctx.transform(...matOf(part));
  fn();
  ctx.restore();
}

// ---------- Chains ----------
// Bendy things (necks, tails, tentacles, locks of hair) as a chain of tapered segments, each
// hung from the end of the one before and turned by its own channel, so a wave runs down them and
// the tips trail. `segs` is [[length, width at the root, width at the tip], ...]; `shape(i, len,
// w0, w1)` draws segment i along +x from (w0 / 2 + 2, h / 2) (default: a plain tapered limb in
// `color`); `rot(S, a, i)` turns it (the first one relative to the parent, the rest relative to
// the segment before). Returns parts named `${name}0`, `${name}1`...
export function chainParts(name, { parent, at, segs, key, color, shape, rot, when }) {
  return segs.map(([len, w0, w1], i) => {
    const h = Math.ceil(Math.max(w0, w1) + 4);
    const x0 = w0 / 2 + 2;
    const s = () => part(`${key}|seg${i}`, Math.ceil(len + w0 / 2 + w1 / 2 + 4), h, () => (shape ? shape(i, len, w0, w1, x0, h / 2) : limb([x0, h / 2], [x0 + len, h / 2], w0, w1, color)));
    return { name: `${name}${i}`, parent: i ? `${name}${i - 1}` : parent, pivot: [x0, h / 2], at: i ? () => [segs[i - 1][0], 0] : at, rot: (S, a) => rot(S, a, i), s, when };
  });
}
