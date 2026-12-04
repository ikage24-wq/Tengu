// The duel's fighters on screen (world/duel.js, 2026-12-03). The scene (render/scene.js drawWorld)
// draws the world it's given as always; in a duel it also draws the other fighter here, the way it
// draws its own hero, and either of them reeling from a blow the way a hit fighter should look:
// knocked back with a wince, tumbling through the air, lying where she fell and getting back up.

import { drawHero } from './hero.js';
import { createAnim, stepAnim } from './animator.js';
import { drawFallen, LIE } from './town.js';
import { KNOCKDOWN } from '../world/mobs.js';
import { snap, footShadow } from './pixel.js';
import { wornGear } from '../core/character.js';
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
export const hitFlash = (f) => (f > 0 ? (Math.min(1, f / 0.12) * HIT_FLASH) / 8 : 0);

// Fighter `w` drawn at screen (`x`, `y`) in `state` (render/scene.js's hero state), reeling if she's
// been hit. False when she isn't reeling (the scene draws her as always).
export function drawReel(ctx, w, look, gear, x, y, state, anim) {
  const r = w.reel;
  const m = standInOf(w);
  const flash = hitFlash(m?.flash);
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
      return false;
    }
    // (Getting up the way she lay, whichever way she's turned to since: the get-up starts from the
    // lying pose, turned about her feet, and a turn would flip it over.)
    drawGetUp(ctx, look, gear, x, y, { ...state, facing: G.facing ?? state.facing, flash }, anim, Math.max(0, p));
    return true;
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
        drawGetUp(ctx, look, gear, x, y, { ...state, flash }, anim, (w.now - at) / GETUP);
        return true;
      }
    } else getups.delete(w);
    const t = r.kind === 'ko' ? from + since : Math.min(from + since, FALL_UP + FALL_BOUNCE + 0.2);
    drawFallen(ctx, look, gear, x, y, { ...state, flash }, t);
    return true;
  }
  const hurt = { ...state, ready: false, hurt: true, flash };
  if (r.kind === 'air' && m?.flat && r.turn != null) {
    // Laid flat by the blow: turned as world/duel.js layTurn steers her, landing on her back exactly
    // as the floor pose (drawFallen) has her, her body slid over to its spot by the floor (`lay`),
    // and lying through the bounce.
    // (Turned about her middle in the air, about her feet lying (LIE); the world steers her to a
    // whole quarter turn, the floor pose lies a little short of one.)
    const u = r.lay ?? 0;
    const f = state.facing ?? 1;
    flips.delete(w);
    ctx.save();
    ctx.translate(snap(x + f * LIE.dx * u), snap(y - 12 + (12 + LIE.dy) * u));
    ctx.rotate(r.turn + f * (Math.PI / 2 - LIE.turn) * u);
    if (r.laid) drawHero(ctx, { ...look, face: 'pout' }, gear, 0, 12 * (1 - u), { ...state, pose: 'idle', ready: false, down: true, flash }, anim);
    else drawHero(ctx, look, gear, 0, 12 * (1 - u), { ...hurt, pose: 'jump', vy: 30 }, anim);
    ctx.restore();
    return true;
  }
  if (r.kind === 'air' && m?.splatT > 0) {
    // Splatted on the wall (world/mobs.js WALL_SPLAT): flat against it, squashed into it a little
    // on the hit and easing out of that, her head knocked back, till she peels off.
    const k = Math.max(0, 1 - since / 0.16);
    const wall = -(m.splatDir ?? 1);
    ctx.save();
    ctx.translate(snap(x + wall * 6), snap(y));
    ctx.scale(1 - 0.12 * k, 1 + 0.05 * k);
    drawHero(ctx, { ...look, face: 'pout' }, gear, 0, 0, { ...hurt, facing: -wall, pose: 'hurthigh', progress: 0.25, dur: REACT, from: null, blend: 1 }, anim);
    ctx.restore();
    return true;
  }
  if (r.kind === 'air') {
    // Thrown up: turned about her middle, all the way round if the blow spun her, otherwise leaning
    // back from it.
    let turn = r.tumble ? r.spin * (r.fallDir ?? 1) : -state.facing * 0.45 * ease(Math.min(1, since / 0.12));
    // (Coming down not laid flat (world/mobs.js FEET): from the top of the arc she tucks and flips
    // back over, round to her feet by the floor, the fighting games' air recovery. The combat
    // remake from the pro footage, 2026-12-03.)
    if (m && !m.flat) turn = flipDown(w, m, turn, state.facing);
    else flips.delete(w);
    ctx.save();
    ctx.translate(snap(x), snap(y - 12));
    ctx.rotate(turn);
    drawHero(ctx, look, gear, 0, 12, { ...hurt, pose: 'jump', vy: 30 }, anim);
    ctx.restore();
    return true;
  }
  // Landed on her feet off a knock-away: already back on guard, not wincing.
  if (r.kind === 'stun' && r.was === 'air' && m && !m.flat) {
    drawHero(ctx, look, gear, x, y, { ...state, pose: 'idle', ready: true, flash }, anim);
    return true;
  }
  // Staggered by a blow: her reaction to the way it took her (render/moves.js hurthigh, hurtlow,
  // hurtmid), held a beat, then easing back; a big blow holds it a little longer.
  const hk = m?.hitKind;
  if (r.kind === 'stun' && hk && w.duel) {
    const dur = REACT * (hk.big ? 1.3 : 1);
    const t = Math.max(0, w.duel.t - hk.at);
    drawHero(ctx, look, gear, x, y, { ...hurt, pose: `hurt${hk.kind}`, progress: Math.min(1, t / dur), dur, from: null, blend: 1 }, anim);
    return true;
  }
  // Crumpling or held: the wince and the hit's knock back (render/hero.js's hurt recoil).
  drawHero(ctx, look, gear, x, y, { ...hurt, pose: 'idle' }, anim);
  return true;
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
