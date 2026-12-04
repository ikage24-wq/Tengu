// The duel's fighters on screen (world/duel.js, 2026-12-03). The scene (render/scene.js drawWorld)
// draws the world it's given as always; in a duel it also draws the other fighter here, the way it
// draws its own hero, and either of them reeling from a blow the way a hit fighter should look:
// knocked back with a wince, tumbling through the air, lying where she fell and getting back up.

import { drawHero } from './hero.js';
import { HEAD_POSE } from './gacha.js';
import { createAnim, stepAnim } from './animator.js';
import { drawFallen, LIE } from './town.js';
import { KNOCKDOWN } from '../world/mobs.js';
import { snap, footShadow } from './pixel.js';
import { wornGear } from '../core/character.js';
import { lungeRoom } from '../world/melee.js';
import { dust, landing } from './particles.js';

// drawFallen's beats (render/town.js): up and back, then the bounce.
const FALL_UP = 0.34;
const FALL_BOUNCE = 0.2;
// Getting back up from the floor (render/moves.js getup), in seconds, and how long she lies still
// first at the least.
export const GETUP = 0.6;
const STILL = 0.12;
const getups = new WeakMap();
// When she starts getting up, after the knockdown began (`was`: what she was before it): once
// she's lain still a moment, and so as to be up as the knockdown ends if there's time.
export const getUpAfter = (was) => Math.max(FALL_UP + FALL_BOUNCE + STILL - (was === 'air' ? FALL_UP : 0), KNOCKDOWN.time - GETUP);
// Up off the floor, `p` 0-1: out of the floor pose (render/town.js LIE, turned about her feet)
// rocked back a little as her knees come in, then rocked up over her seat onto her feet leaning in,
// then up off the crouch with a hop, upright on guard. Her limbs, blade and face: moves.js getup.
const SEAT = 6;
function drawGetUp(ctx, look, gear, x, y, state, anim, p) {
  const f = state.facing ?? 1;
  const u = Math.min(1, Math.max(0, p));
  const turn = keyedTurn(u, [[0, -f * LIE.turn], [0.18, -f * (LIE.turn + 0.22)], [0.6, f * 0.2], [0.88, 0]]);
  // (Her seat: where she lies, then over to above her feet as she rocks up, rising last.)
  const s0 = [x + f * LIE.dx + SEAT * Math.sin(-f * LIE.turn), y + LIE.dy - SEAT * Math.cos(-f * LIE.turn)];
  const s1 = [x + SEAT * Math.sin(f * 0.2), y - SEAT * Math.cos(f * 0.2)];
  const b = ease(Math.min(1, Math.max(0, (u - 0.18) / 0.42)));
  let ox;
  let oy;
  if (u < 0.6) {
    const sx = s0[0] + (s1[0] - s0[0]) * b;
    const sy = s0[1] + (s1[1] - s0[1]) * b * b;
    ox = sx - SEAT * Math.sin(turn);
    oy = sy + SEAT * Math.cos(turn);
  } else {
    // (On her feet: turned about them, a little hop up out of the crouch.)
    ox = x;
    oy = y - 3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.76) / 0.16)));
  }
  ctx.save();
  ctx.translate(snap(ox), snap(oy));
  ctx.rotate(turn);
  drawHero(ctx, u < 0.58 ? { ...look, face: 'pout' } : look, gear, 0, 0, { ...state, pose: 'getup', progress: u, dur: GETUP, from: null, blend: 1, settle: null, ready: false, home: false, down: u < 0.58, hurt: false }, anim);
  ctx.restore();
}
function keyedTurn(p, keys) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [a, va] = keys[i - 1];
    const [b2, vb] = keys[i];
    if (p <= b2) return va + (vb - va) * ease((p - a) / (b2 - a));
  }
  return keys[keys.length - 1][1];
}
const ease = (t) => t * t * (3 - 2 * t);

// A knock-away's flip down to her feet: from the turn she has at the top of her arc on round
// backwards to the next whole turn, at least half a turn's worth, done as she reaches the floor.
// Too low an arc for a flip (under `FLIP_MIN` px) just eases her upright.
const FLIP_MIN = 36;
const flips = new WeakMap();
function flipDown(w, m, turn, facing) {
  const air = Math.max(0, m.air ?? 0);
  let f = flips.get(w);
  if (f && f.reel !== w.reel) f = null;
  if (!f || m.airV > 0) {
    // (Which way she's turning on the way up, if a blow set her spinning: the flip carries on that
    // way rather than turning back at the top.)
    const spin = f ? Math.sign(turn - f.top) : 0;
    flips.set(w, (f = { reel: w.reel, peak: Math.max(f?.peak ?? 0, air), top: turn, spin: spin || f?.spin || 0 }));
    return turn;
  }
  if (f.from == null) {
    // (The arc's top: where the flip starts from, and where it ends.)
    const back = (w.reel?.tumble ? f.spin : 0) || -facing || -1;
    const tau = Math.PI * 2;
    f.from = f.top;
    f.to = f.peak >= FLIP_MIN ? tau * (back > 0 ? Math.ceil((f.from + Math.PI) / tau) : Math.floor((f.from - Math.PI) / tau)) : tau * Math.round(f.from / tau);
  }
  const k = f.peak > 0 ? 1 - air / f.peak : 1;
  return f.from + (f.to - f.from) * ease(Math.min(1, Math.max(0, k)));
}

// Her stand-in in the other fighter's world, the one that takes the blows (its white flash on a hit).
const standInOf = (w) => w.duelFoe?.foeMob ?? null;

// The white touch on her for a blow her stand-in took (its `flash`, in seconds): light enough to
// read the hit and still see her, never a white silhouette, as a long combo would turn her into one.
// (render/pixel.js blit's `flash` is seconds too, laid on at flash * 8, so 0.04 is about a third.)
// (0.3 until 2026-12-03: on a pale-haired fighter it washed her outline out into a white fuzz.)
export const HIT_FLASH = 0.18;
// How long a hit reaction plays: snapped in, held about 0.3 s, eased back (render/moves.js REACT_HOLD).
export const REACT = 0.5;
// How long her drawing eases out of the pose a blow caught her in (s).
export const REEL_EASE = 0.08;
export const hitFlash = (f) => (f > 0 ? (Math.min(1, f / 0.12) * HIT_FLASH) / 8 : 0);

// Fighter `w` drawn at screen (`x`, `y`) in `state` (render/scene.js's hero state), reeling if she's
// been hit. Always true: a duel fighter is drawn here whatever she's doing.
//
// No teleports (2026-12-04, the player: "the teleport issue it's still there in some skills find out
// why so it doesn't happen again"; tools/popcheck.mjs finds them). Each way she's drawn reeling
// places her body its own way: upright on her feet, turned about her middle in the air, turned
// about her feet lying. Switching from one to the next (picked up off the floor, hit out of a
// tumble, landed on her back) jumped her body up to 20 px in one frame. Now each way names its
// placement (`P`: moved by tx, ty, turned by rot, drawn oy below that), and at a switch the
// difference from the last one drawn is kept and dies away over REEL_BLEND, so her body always
// carries on from where it was. A turn round (facing the other way) flips her over TURN, squashed
// thin through the middle of it, instead of mirroring her in one frame: a lean or a reach out in
// front swapped sides in a frame, a jump of 20-40 px.
export const REEL_BLEND = 0.1;
// A blow's squish on her (drawReel): how big, how fast it dies, how fast it wobbles (rad/s), how long.
export const HIT_WOBBLE = { size: 0.12, damp: 9, rate: 32, dur: 0.4 };
// (The turn redone 2026-12-04, the player: "when switching left to right the whole body flips": it
// went paper-thin, 0.2 wide, in 5 frames, a card flipping. Now a squash twirl: slower, never thinner
// than `thin`, turned about her own middle, not her feet (her chest's spot as last drawn, slid over to where the new way has it by the middle of the turn), so her body stays put and only her limbs and blade swap sides; what she loses in width she gains in height (`swell`, her volume kept) and she pops
// up off the floor a little (`hop` px), so it reads as a bouncy spin round, not a card.)
export const TURN = 0.12;
export const TWIRL = { thin: 0.55, swell: 0.12, hop: 3 };
const places = new WeakMap();
const PLAIN = { tx: 0, ty: 0, rot: 0, oy: 0 };
const wrap = (a) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));
const mixP = (a, b, k) => ({ tx: a.tx + (b.tx - a.tx) * k, ty: a.ty + (b.ty - a.ty) * k, rot: a.rot + wrap(b.rot - a.rot) * k, oy: a.oy + (b.oy - a.oy) * k });
const lyingP = (f) => ({ tx: f * LIE.dx, ty: LIE.dy, rot: -f * LIE.turn, oy: 0 });
export function drawReel(ctx, w, look, gear, x, y, state, anim) {
  const how = reelWay(w, look, gear, x, y, state);
  // (Which way she's drawn, and in what pose: a new pose is a switch too, so a move starting out of
  // another (an air jump into a grab) carries her chest on from where it was.)
  const key = how ? how.key + (how.move ? `:${how.move.kind}` : '') : `free:${state.pose ?? 'idle'}`;
  const P = how?.P ?? PLAIN;
  const now = w.now;
  let s = places.get(w);
  if (!s) places.set(w, (s = { key, P, d: null, at: -9, facing: state.facing, turnAt: -9, turnFrom: 1 }));
  // (What's left of an easing at `now`, 1 to 0.)
  const left = (at, dur) => 1 - ease(Math.min(1, Math.max(0, (now - at) / dur)));
  // A turn round: from her old facing (drawn mirrored, -1) through squashed thin to the new. (What
  // was kept of the last placement is mirrored with her, as the turn draws it.)
  if (state.facing !== s.facing) {
    const k = left(s.turnAt, TURN);
    s.turnFrom = -(1 + (s.turnFrom - 1) * k);
    s.turnAt = now;
    s.facing = state.facing;
    s.turnPivot = s.chest ? s.chest[0] : 0;
    s.P = { ...s.P, tx: -s.P.tx, rot: -s.P.rot };
    if (s.d) s.d = { ...s.d, tx: -s.d.tx, rot: -s.d.rot };
  }
  let switched = false;
  if (s.key !== key) {
    // A switch: the difference from where she was last drawn (eased already, maybe) is kept.
    const was = s.d ? { tx: s.P.tx + s.d.tx * left(s.at, REEL_BLEND), ty: s.P.ty + s.d.ty * left(s.at, REEL_BLEND), rot: s.P.rot + s.d.rot * left(s.at, REEL_BLEND), oy: s.P.oy + s.d.oy * left(s.at, REEL_BLEND) } : s.P;
    s.d = { tx: was.tx - P.tx, ty: was.ty - P.ty, rot: wrap(was.rot - P.rot), oy: was.oy - P.oy };
    s.at = now;
    s.key = key;
    switched = true;
  }
  s.P = P;
  // (A switch out of a hit reaction (a move) into a way drawn without one (the jump, the wince):
  // her body eases out of the reaction too, as a move cut short does. `extra`, for the drawing.)
  const extra = s.move && !how?.move && now - s.at < REEL_BLEND ? { from: { ...s.move, ready: true }, blend: (now - s.at) / REEL_BLEND } : null;
  if (how) s.move = how.move ?? (extra ? s.move : null);
  // Each blow that lands squishes her, and she wobbles back (HIT_WOBBLE): squashed into the hit,
  // springing up through a stretch, settling. About her feet on the floor, her middle in the air;
  // not lying (the floor pose bounces its own way). (2026-12-04, the player: "i like the squish and
  // bouncy animations and make it extremely fluid".)
  const fl = standInOf(w)?.flash ?? 0;
  if (fl > (s.flash ?? 0) + 1e-4) s.hitAt = now;
  s.flash = fl;
  const ht = now - (s.hitAt ?? -9);
  const wob = how && ht < HIT_WOBBLE.dur && key !== 'fallen' && key !== 'getup' ? HIT_WOBBLE.size * Math.exp(-ht * HIT_WOBBLE.damp) * Math.cos(ht * HIT_WOBBLE.rate) : 0;
  const wobAt = key === 'air' || key === 'flat' || key === 'splat' ? y - 14 : y;
  const flip = 1 + (s.turnFrom - 1) * left(s.turnAt, TURN);
  const turning = flip < 0.999;
  // (Not reeling, she's drawn here too, as the scene would: so her chest is always known, and a
  // switch into or out of a reel carries on from it.)
  if (!how) s.move = null;
  const way = how ?? { draw: (c, ex, an) => drawHero(c, look, gear, x, y, state, an) };
  // (Her outer placement for this frame: the turn, then the easing.)
  const wide = turning ? Math.max(TWIRL.thin, Math.abs(flip)) : 1;
  const fs = turning ? (Math.sign(flip) || 1) * wide : 1;
  // (How far through the squeeze: 1 at its thinnest.)
  const squeeze = turning ? (1 - wide) / (1 - TWIRL.thin) : 0;
  const pop = turning && w.body.onGround && key !== 'fallen' && key !== 'getup' ? TWIRL.hop * Math.sin(Math.PI * Math.min(1, Math.max(0, (now - s.turnAt) / TURN))) : 0;
  const lay = key === 'fallen' && w.reel?.kind === 'down' ? now - (w.reel.at ?? now) - (FALL_UP + FALL_BOUNCE) : -1;
  const rock = lay > 0 ? -state.facing * 0.045 * Math.min(1, lay / 0.25) * Math.sin(lay * 5.5) * Math.exp(-lay * 0.6) : 0;
  // (The pivot: from where her chest was as the turn began, 0 drawn mirrored, over to the new way's
  // chest, -turnPivot, by the middle; mirrored about it there, her chest never jumps.)
  // (Where this frame's pose, unturned, puts her chest: drawn once unseen, only while turning. A move
  // starting in a turn lunges on, and pivoted where the turn began, its chest jumped 25 px over.)
  let dn = 0;
  if (turning) {
    const pc0 = probe();
    if (pc0) {
      pc0.setTransform(1, 0, 0, 1, 0, 0);
      HEAD_POSE.body = null;
      way.draw(pc0, extra, null);
      const at = chestOf(null);
      dn = at ? at[0] - x : 0;
    }
  }
  // (Her chest's path: from where it was as the turn began over to the new pose's by the middle;
  // the pivot that puts it there, mirrored by fs.)
  const from0 = s.turnPivot ?? dn;
  const want = from0 + (dn - from0) * ease(Math.min(1, (now - s.turnAt) / (TURN / 2)));
  const pc = turning ? (1 - fs > 1e-3 ? (want - fs * dn) / (1 - fs) : dn) : 0;
  const place = (c) => {
    if (turning) {
      c.translate(x + pc, y - pop);
      c.scale(fs, 1 + TWIRL.swell * squeeze);
      c.translate(-(x + pc), -y);
    }
    if (wob) {
      c.translate(x, wobAt);
      c.scale(1 + 0.7 * wob, 1 - wob);
      c.translate(-x, -wobAt);
    }
    // Knocked down and lying there, dazed (not out cold): she rocks a little about her feet and
    // settles, never one held picture (polish 2026-12-04, the player: "a lot of stiff animations").
    if (rock) {
      c.translate(x, y);
      c.rotate(rock);
      c.translate(-x, -y);
    }
    const kk = s.d ? left(s.at, REEL_BLEND) : 0;
    if (kk > 0) {
      // Where the way she's drawn puts her (P), moved over to where the last way had her (Q).
      const Q = { tx: P.tx + s.d.tx * kk, ty: P.ty + s.d.ty * kk, rot: P.rot + s.d.rot * kk, oy: P.oy + s.d.oy * kk };
      c.translate(x + Q.tx, y + Q.ty);
      c.rotate(Q.rot);
      c.translate(0, Q.oy - P.oy);
      c.rotate(-P.rot);
      c.translate(-(x + P.tx), -(y + P.ty));
    }
  };
  // At a switch, the ways' own placements are only near each other (each pose stands her body a
  // little differently: the jump tucked, the wince bent back): drawn once unseen first, to see
  // where her chest would land, and what's left over is eased out too, so her chest carries on
  // from exactly where it was last drawn.
  if (switched && s.chest && now - s.chestAt < 0.05) {
    const c = probe();
    if (c) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      HEAD_POSE.body = null;
      place(c);
      way.draw(c, extra, null);
      const at = chestOf(null);
      // (Against where she stands, `x`, `y`: her body's own move this frame is hers to keep.)
      if (at) {
        s.d.tx += (s.chest[0] - (at[0] - x)) / fs;
        s.d.ty += s.chest[1] - (at[1] - y);
      }
    }
  }
  ctx.save();
  place(ctx);
  HEAD_POSE.body = null;
  way.draw(ctx, extra, anim);
  ctx.restore();
  // (Where her chest was drawn, in her own frame (the canvas as it was before her placement, so
  // as it is again now): for the next switch.)
  const ch = chestOf(ctx.getTransform?.());
  s.chest = ch && [ch[0] - x, ch[1] - y];
  s.chestAt = now;
  return true;
}
// Her chest as last drawn (render/gacha.js HEAD_POSE), in the frame `entry` stood for (screen
// space under it), or in the drawing's own when null.
function chestOf(entry) {
  if (!HEAD_POSE.body || !HEAD_POSE.outer) return null;
  const [bx, by] = HEAD_POSE.body(15.5, 32);
  let q = HEAD_POSE.outer.transformPoint({ x: bx, y: by });
  if (entry) q = entry.inverse().transformPoint(q);
  return [q.x, q.y];
}
// An unseen canvas to draw on once, for chestOf.
let probeCtx;
function probe() {
  if (probeCtx === undefined) {
    try {
      const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(4, 4) : document.createElement('canvas');
      probeCtx = cv.getContext('2d') ?? null;
    } catch {
      probeCtx = null;
    }
  }
  return probeCtx;
}
// How she's drawn reeling: which way (`key`), where it places her body (`P`), and the drawing.
// Null when she isn't reeling.
function reelWay(w, look, gear, x, y, state) {
  const r = w.reel;
  const m = standInOf(w);
  const flash = hitFlash(m?.flash);
  const f = state.facing ?? 1;
  // (Through a blow's freeze she shudders side to side, a pixel or two each drawing, as the hit
  // fighter does in every fighting game: the combat remake from the pro footage, 2026-12-03.)
  if (r && (w.hitstop ?? 0) > 0 && w.duel) x += (Math.floor(w.duel.t * 60) % 2 ? 1 : -1) * 1.5;
  if (!r) {
    // Still getting up as the floor lets her go (a short knockdown): played on to its end, unless
    // she's into something already (a blow, a dodge, her guard).
    const G = getups.get(w);
    const g = G?.at;
    const p = g != null && w.rose != null && w.rose >= g - 0.05 ? (w.now - g) / GETUP : 1;
    if (p >= 1 || w.pose || w.guard || w.dodge?.at > w.rose) {
      getups.delete(w);
      return null;
    }
    // (Getting up the way she lay, whichever way she's turned to since: the get-up starts from the
    // lying pose, turned about her feet, and a turn would flip it over.)
    const gf = G.facing ?? f;
    return { key: 'getup', P: mixP(lyingP(gf), PLAIN, ease(Math.min(1, Math.max(0, p / 0.6)))), draw: (c, extra, an) => drawGetUp(c, look, gear, x, y, { ...state, facing: gf, flash }, an, Math.max(0, p)) };
  }
  const since = w.now - (r.at ?? w.now);
  if (r.kind === 'down' || r.kind === 'ko') {
    // (Landed out of the air, she's already lying: straight to the bounce. Knocked down, never the
    // knocked-out ghost; that's for the round's last blow.)
    const from = r.was === 'air' ? FALL_UP : 0;
    // Getting up (`drawGetUp`) over the last of the time she lies there, once she's lain still a
    // moment; not with an arrow held, when she rolls up out of it instead (world/duel.js wakeRoll).
    if (r.kind === 'down' && !w.duelArrow) {
      const at = (r.at ?? w.now) + getUpAfter(r.was);
      getups.set(w, { at, facing: state.facing });
      if (w.now >= at) {
        const p = (w.now - at) / GETUP;
        return { key: 'getup', P: mixP(lyingP(f), PLAIN, ease(Math.min(1, Math.max(0, p / 0.6)))), draw: (c, extra, an) => drawGetUp(c, look, gear, x, y, { ...state, flash }, an, p) };
      }
    } else getups.delete(w);
    const t = r.kind === 'ko' ? from + since : Math.min(from + since, FALL_UP + FALL_BOUNCE + 0.2);
    // (Knocked down off her feet, drawFallen tips her over itself, from upright.)
    const P = from ? lyingP(f) : mixP(PLAIN, lyingP(f), ease(Math.min(1, t / FALL_UP)));
    return { key: 'fallen', P, draw: (c, extra, an) => drawFallen(c, look, gear, x, y, { ...state, flash }, t) };
  }
  // (Out of the pose she was hit in (world/duel.js carry keeps it), eased into her reaction over
  // `REEL_EASE`: snapped, a blow landing on her mid-lunge jumped her body back 20-30 px in one
  // frame, a teleport. tools/popcheck.mjs.)
  const eased = r.from && since < REEL_EASE ? { from: { ...r.from, ready: true }, blend: since / REEL_EASE } : { from: null, blend: 1 };
  // (`room`: her lunge as far as it was drawn, held short of the other fighter: without it, the pose
  // she was caught in lunged on through her, 20 px further out, the frame the blow landed.)
  const hurt = { ...state, ready: false, hurt: true, flash, ...eased, room: lungeRoom(w) };
  if (r.kind === 'air' && m?.flat && r.turn != null) {
    // Laid flat by the blow: turned as world/duel.js layTurn steers her, landing on her back exactly
    // as the floor pose (drawFallen) has her, her body slid over to its spot by the floor (`lay`),
    // and lying through the bounce.
    // (Turned about her middle in the air, about her feet lying (LIE); the world steers her to a
    // whole quarter turn, the floor pose lies a little short of one.)
    const u = r.lay ?? 0;
    flips.delete(w);
    const P = { tx: f * LIE.dx * u, ty: -12 + (12 + LIE.dy) * u, rot: r.turn + f * (Math.PI / 2 - LIE.turn) * u, oy: 12 * (1 - u) };
    return {
      key: 'flat', P,
      draw: (c, extra, an) => {
        c.save();
        c.translate(snap(x + P.tx), snap(y + P.ty));
        c.rotate(P.rot);
        if (r.laid) drawHero(c, { ...look, face: 'pout' }, gear, 0, P.oy, { ...state, pose: 'idle', ready: false, down: true, flash }, an);
        else drawHero(c, look, gear, 0, P.oy, { ...hurt, ...extra, pose: 'jump', vy: 30 }, an);
        c.restore();
      },
    };
  }
  if (r.kind === 'air' && m?.splatT > 0) {
    // Splatted on the wall (world/mobs.js WALL_SPLAT): flat against it, squashed into it a little
    // on the hit and easing out of that, her head knocked back, till she peels off.
    const k = Math.max(0, 1 - since / 0.16);
    const wall = -(m.splatDir ?? 1);
    return {
      key: 'splat', P: { tx: wall * 6, ty: 0, rot: 0, oy: 0 },
      draw: (c, extra, an) => {
        c.save();
        c.translate(snap(x + wall * 6), snap(y));
        c.scale(1 - 0.12 * k, 1 + 0.05 * k);
        drawHero(c, { ...look, face: 'pout' }, gear, 0, 0, { ...hurt, facing: -wall, pose: 'hurthigh', progress: 0.25, dur: REACT, from: null, blend: 1 }, an);
        c.restore();
      },
    };
  }
  if (r.kind === 'air') {
    // Thrown up: turned about her middle, all the way round if the blow spun her, otherwise leaning
    // back from it.
    let turn = r.tumble ? r.spin * (r.fallDir ?? 1) : -f * 0.45 * ease(Math.min(1, since / 0.12));
    // (Coming down not laid flat (world/mobs.js FEET): from the top of the arc she tucks and flips
    // back over, round to her feet by the floor, the fighting games' air recovery. The combat
    // remake from the pro footage, 2026-12-03.)
    if (m && !m.flat) turn = flipDown(w, m, turn, f);
    else flips.delete(w);
    return {
      key: 'air', P: { tx: 0, ty: -12, rot: turn, oy: 12 },
      draw: (c, extra, an) => {
        c.save();
        c.translate(snap(x), snap(y - 12));
        c.rotate(turn);
        drawHero(c, look, gear, 0, 12, { ...hurt, ...extra, pose: 'jump', vy: 30 }, an);
        c.restore();
      },
    };
  }
  // Landed on her feet off a knock-away: already back on guard, not wincing.
  if (r.kind === 'stun' && r.was === 'air' && m && !m.flat) return { key: 'landed', P: PLAIN, draw: (c, extra, an) => drawHero(c, look, gear, x, y, { ...state, pose: 'idle', ready: true, flash }, an) };
  // Staggered by a blow: her reaction to the way it took her (render/moves.js hurthigh, hurtlow,
  // hurtmid), held a beat, then easing back; a big blow holds it a little longer.
  const hk = m?.hitKind;
  if (r.kind === 'stun' && hk && w.duel) {
    const dur = REACT * (hk.big ? 1.3 : 1);
    const t = Math.max(0, w.duel.t - hk.at);
    const move = { kind: `hurt${hk.kind}`, progress: Math.min(1, t / dur), dur };
    return { key: 'hurt', P: PLAIN, move, draw: (c, extra, an) => drawHero(c, look, gear, x, y, { ...hurt, pose: move.kind, progress: move.progress, dur }, an) };
  }
  // Crumpling or held: the wince and the hit's knock back (render/hero.js's hurt recoil).
  return { key: 'hurt', P: PLAIN, draw: (c, extra, an) => drawHero(c, look, gear, x, y, { ...hurt, ...extra, pose: 'idle' }, an) };
}

// The other fighter, `foe`, in the scene of the world being shown. `poseOf` is render/scene.js's
// playerPose (passed in: the scene imports this file).
const anims = new WeakMap();
export function drawDuelFoe(ctx, foe, cam, time, poseOf, fx) {
  const b = foe.body;
  let anim = anims.get(foe);
  if (!anim) anims.set(foe, (anim = createAnim()));
  // (Her steps, landings and jumps kick up dust as the hero's do: render/scene.js drawWorld.)
  for (const e of stepAnim(anim, b, Math.min(0.1, Math.max(0, time - (anim.lastTime ?? time))))) {
    if (e === 'step') dust(fx, b.x - b.facing * 6, b.y, 1, -b.facing);
    if (e === 'land') landing(fx, b.x, b.y, (anim.land ?? 0) >= 0.14);
    if (e === 'jump') dust(fx, b.x, b.y, 3);
  }
  anim.lastTime = time;
  const x = snap(b.x - cam.x);
  const y = snap(b.y - cam.y);
  if (b.onGround && !(foe.reel && (foe.reel.kind === 'down' || foe.reel.kind === 'ko'))) footShadow(ctx, b.x - cam.x, b.y - cam.y, 13, 0);
  // (A face she's pulling, as the hero's emote shows on hers: a winner's grin.)
  const look = foe.emote ? { ...foe.char.appearance, face: foe.emote.face } : foe.char.appearance;
  const gear = wornGear(foe.char);
  const p = poseOf(foe);
  const blink = foe.invuln > 0 && !foe.pose && Math.floor(time * 16) % 2 === 0;
  const state = { ...p, time, facing: b.facing, alpha: blink ? 0.45 : 1, job: foe.char.job, ready: true, urgent: true, seed: 11 };
  if (!drawReel(ctx, foe, look, gear, x, y, state, anim)) drawHero(ctx, look, gear, x, y, state, anim);
}
