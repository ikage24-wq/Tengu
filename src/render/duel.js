// The duel's fighters on screen (world/duel.js, 2026-12-03). The scene (render/scene.js drawWorld)
// draws the world it's given as always; in a duel it also draws the other fighter here, the way it
// draws its own hero, and either of them reeling from a blow the way a hit fighter should look:
// knocked back with a wince, tumbling through the air, lying where she fell and getting back up.

import { drawHero } from './hero.js';
import { createAnim, stepAnim } from './animator.js';
import { drawFallen } from './town.js';
import { snap, footShadow } from './pixel.js';
import { wornGear } from '../core/character.js';
import { dust, landing } from './particles.js';

// drawFallen's beats (render/town.js): up and back, then the bounce.
const FALL_UP = 0.34;
const FALL_BOUNCE = 0.2;
// Getting back up from the floor, in seconds (a tucked roll, then up).
const RISE = 0.26;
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
    // Up off the floor: from lying on her back to standing, swung up about her feet.
    // (A quick roll back over her shoulder, tucked, popping up onto her feet: the fighting games'
    // wake-up, the combat remake from the pro footage, 2026-12-03. She swung straight up before.)
    const k = w.rose != null ? (w.now - w.rose) / RISE : 1;
    // (Cut short by anything she does: a blow, a dodge or a guard she's already into.)
    if (k >= 1 || w.pose || w.guard || w.dodge?.at > w.rose) return false;
    const u = Math.max(0, k);
    ctx.save();
    if (u < 0.7) {
      // (From lying on her back on round the same way, all the way over, tucked into a ball.)
      const e = ease(u / 0.7);
      ctx.translate(snap(x - state.facing * 6 * Math.sin(Math.PI * e)), snap(y - 11));
      ctx.rotate(-state.facing * (Math.PI / 2 + (Math.PI * 3) / 2 * e));
      drawHero(ctx, look, gear, 0, 11, { ...state, pose: 'jump', vy: 30, ready: false, flash }, anim);
    } else {
      ctx.translate(snap(x), snap(y));
      drawHero(ctx, look, gear, 0, 0, { ...state, pose: 'idle', ready: true, flash }, anim);
    }
    ctx.restore();
    return true;
  }
  const since = w.now - (r.at ?? w.now);
  if (r.kind === 'down' || r.kind === 'ko') {
    // (Landed out of the air, she's already lying: straight to the bounce. Knocked down, never the
    // knocked-out ghost; that's for the round's last blow.)
    const from = r.was === 'air' ? FALL_UP : 0;
    const t = r.kind === 'ko' ? from + since : Math.min(from + since, FALL_UP + FALL_BOUNCE + 0.2);
    drawFallen(ctx, look, gear, x, y, { ...state, flash }, t);
    return true;
  }
  const hurt = { ...state, ready: false, hurt: true, flash };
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
