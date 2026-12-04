// Whirligig, the Warrior's spin (2026-12-04, the player: "I want a crazy spin skill", then picked:
// hold the key to keep spinning, a slow drift with the arrows, a clean stop). A hotbar skill with a
// cooldown (data/skills.js whirligig); its clock is data/whirl.js, shared with the drawing
// (render/moves.js wrwhirl2) and its ribbon (render/effects.js), so the blows land where the blade is.
//
// Each half turn the blade sweeps past one side of her, ahead then behind: everything on that side
// in reach takes a cut and is tugged a little in toward her (no stun: only a short flinch, as any
// blow gives), so a pack she drifts into keeps getting caught. Let go (or after WHIRL.most) and the
// last turn whips round and stops dead out in front: one big cut all round her that knocks them all
// away. Then she's straight back on her guard.
import { WHIRL, WHIRL_TAP, whirlTurns, whirlDur, whirlSize } from '../data/whirl.js';
import { physicalRange, rollHit } from '../core/formulas.js';
import { outgoing } from './melee.js';

// How far the blade reaches either side of her, and how much of her height it sweeps (px, feet up).
export const WHIRL_REACH = { side: 96, up: 74, down: 18 };
// Her pace drifting while she spins (a share of her walk), and how the blows push.
export const WHIRL_FEEL = { walk: 0.42, tug: 70, close: 26, hs: 26, finKnock: 330, finLaunch: 200, finStop: 0.05 };

// Starts the spin (from combat.js cast: the cooldown and MP are already taken).
export function startWhirl(world, skillId, params) {
  const dur = whirlDur(WHIRL_TAP);
  const w = { skillId, params, dir: world.body.facing < 0 ? -1 : 1, half: Math.floor(2 * WHIRL.back), letGo: false, fin: false, drift: true };
  world.whirl = w;
  world.pose = { from: outgoing(world), kind: 'wrwhirl2', t: dur, dur, since: world.now, whirl: w };
  world.strikes = [];
  world.lunge = null;
  world.recoverAt = null;
  world.attackTimer = 0;
  world.lockTimer = dur - WHIRL.end;
  // Its ribbon: the far half drawn behind her, the near half in front (render/effects.js).
  for (const kind of ['wrspinback', 'wrspin']) world.fx.push({ kind, spin: w, owner: world, x: world.body.x, y: world.body.y, t: 0, dur: 60 });
}

// Whether a hotkey bound to the spin is held down.
const keyHeld = (world, held, skillId) => Object.entries(world.char.hotkeys).some(([code, b]) => b?.skill === skillId && held.has(code));

// Every frame (world/world.js): keeps a held spin going, lands its blows, ends it.
export function tickWhirl(world, held, intent = null) {
  const w = world.whirl;
  if (!w) return;
  const pose = world.pose;
  // (Cut short: a jump, a dodge, a blow taken. Nothing more lands.)
  if (!pose || pose.whirl !== w) {
    endWhirl(world);
    return;
  }
  const e = pose.dur - pose.t;
  // Held, the spin runs on ahead of the clock; let go, its last turn is set from there.
  const stretch = (spun) => {
    const need = whirlDur(Math.max(WHIRL_TAP, spun));
    if (need > pose.dur) {
      pose.t += need - pose.dur;
      pose.dur = need;
    }
  };
  if (!w.letGo) {
    if (keyHeld(world, held, w.skillId) && e < WHIRL.most) stretch(e + 0.05);
    else w.letGo = true;
  }
  world.lockTimer = Math.max(0, pose.t - WHIRL.end);
  // From the clean stop on, walking or jumping ends the settle at once (eased out of, as walking out
  // of any move is): played on under a walk, she slid along standing still. The player, 2026-12-04:
  // "holding q after skill finishes makes character slides".
  if (world.lockTimer <= 0 && intent && (intent.left || intent.right || intent.jump)) {
    world.lastPose = { ...pose, progress: 1 - pose.t / pose.dur, then: null, endedAt: world.now };
    world.pose = null;
    endWhirl(world);
    return;
  }
  const ts = pose.dur - WHIRL.fin - WHIRL.hold - WHIRL.end;
  w.drift = e < ts + WHIRL.fin * 0.5;
  const a = whirlTurns(e, pose.dur);
  // A half turn past: the side the blade just swept (ahead on whole turns, behind on halves).
  if (e > WHIRL.wind && e < ts + WHIRL.fin * 0.8) {
    const k = Math.floor(a * 2);
    while (w.half < k) {
      w.half++;
      sweep(world, w, ((w.half % 2) + 2) % 2 === 0 ? w.dir : -w.dir, whirlSize(e, pose.dur));
    }
  } else if (!w.fin && e >= ts + WHIRL.fin * 0.9) {
    w.fin = true;
    finale(world, w, whirlSize(e, pose.dur));
  }
  if (pose.t <= 1 / 120) endWhirl(world);
}

export function endWhirl(world) {
  const w = world.whirl;
  if (!w) return;
  world.whirl = null;
  for (const f of world.fx) if (f.spin === w) f.t = f.dur;
}

// The monsters in the blade's reach on one side (`side` -1/1), or both (0), nearest first.
function inReach(world, side, reach) {
  const { body } = world;
  const out = [];
  for (const m of world.mobs) {
    if (m.hp <= 0 || m.held || m.dying) continue;
    const half = (m.def.w ?? 30) / 2;
    const dx = m.x - body.x;
    if (Math.abs(dx) > reach + half) continue;
    if (side && dx * side < -half) continue;
    const feet = m.y - (m.air ?? 0);
    const top = feet - (m.def.h ?? 30);
    if (top > body.y + WHIRL_REACH.down || feet < body.y - WHIRL_REACH.up) continue;
    out.push(m);
  }
  return out.sort((p, q) => Math.abs(p.x - body.x) - Math.abs(q.x - body.x));
}

function blow(world, m, pct, extra) {
  const roll = rollHit(physicalRange(world.stats, world.stats.weaponType, pct), world.stats, m.def, world.char.level);
  world.pending.push({ at: world.now, mob: m, miss: false, damage: roll.damage, crit: roll.crit, via: 'blade', weapon: world.stats.weaponType, nochain: true, ...extra });
}

// A half turn's cut on one side: a short flinch and a tug in toward her.
// (`size`: how big the spin has grown, held on: data/whirl.js whirlSize.)
function sweep(world, w, side, size = 1) {
  for (const m of inReach(world, side, WHIRL_REACH.side * size).slice(0, w.params.targets ?? 8)) {
    // (Tugged in only from out at the blade's end: one already close stays where it is, or the pack
    // piled up on top of her.)
    const near = Math.abs(m.x - world.body.x) - (m.def.w ?? 30) / 2 < WHIRL_FEEL.close;
    blow(world, m, w.params.pct, { fromX: m.x + side * 14, knock: near ? 0 : WHIRL_FEEL.tug, hs: WHIRL_FEEL.hs, stop: 0 });
    world.fx.push({ kind: 'wrhit', x: m.x, y: m.y - (m.air ?? 0) - (m.def.h ?? 30) / 2, dir: -side, t: 0, dur: 0.25, seed: Math.random() });
  }
}

// The last turn's big cut, all round her: knocked away and up.
function finale(world, w, size = 1) {
  const { body } = world;
  for (const m of inReach(world, 0, (WHIRL_REACH.side + 14) * size).slice(0, w.params.targets ?? 8)) {
    blow(world, m, w.params.finPct ?? w.params.pct, { fromX: body.x, knock: WHIRL_FEEL.finKnock, launch: m.def.boss ? 0 : WHIRL_FEEL.finLaunch, big: true, stop: WHIRL_FEEL.finStop });
    world.fx.push({ kind: 'wrhitbig', x: m.x, y: m.y - (m.air ?? 0) - (m.def.h ?? 30) / 2, dir: Math.sign(m.x - body.x) || w.dir, t: 0, dur: 0.3, seed: Math.random() });
  }
}
