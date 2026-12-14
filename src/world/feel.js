// Modern action feel (2026-12-02; the player: combat should feel like the newest Devil May Cry and
// Smash Ultimate, only a little Bayonetta; "ignore my rules for this"). Shared by every job:
//
//   dodge         Shift: a quick dash in the way you hold (a backstep with nothing held), untouchable
//                 for most of it, cancelling whatever move you were in; one air dodge per jump, any of
//                 eight ways (Smash Ultimate); down into the floor it carries on as a slide.
//   just dodge    dodge right as something would hit you: a split-second freeze and flash, the
//                 monster that whiffed reels (Smash's parry advantage), and your next blow is a sure
//                 crit that launches harder (DMC's just-frame reward). The world never slows.
//   jump cancel   Jump cuts any move short, wind-up and all (DMC).
//   hit weight    every blow pauses the world in proportion to how hard it hits, and the monster it
//                 hit shakes in place through the pause (Smash's hitlag).
//   juggles       blows in the air hold a monster up, less and less the longer it stays up; a spike
//                 drives it into the floor, and it bounces (world/mobs.js hitMob, tickAir).
//   landing lag   an air move cut short by the floor leaves her crouched a beat (LAND_LAG).
//   short hop     let go of Jump early and the jump is cut short (Smash's short hop, for quick
//                 air blows); fast fall: Down in the air at the top of a jump or falling drops her
//                 fast (Smash).
//   enemy step    Jump in the air right next to a monster kicks off it: a fresh jump, and the air
//                 dodge, air string and air launcher are hers again (DMC).

import { outgoing, LAND_LAG, wrCommitted, SPECIAL_FALL, isWarrior } from './melee.js';
import { airBox } from './combat.js';
import { JUMP_SPEED, DUEL_AIR } from './physics.js';
import { bossReact } from './bossreact.js';

// The air dodge up or down covers less than one to the side (it would fly her off the screen),
// and a diagonal splits it.
const AIR_VERT = 76;
const AIR_DIAG = 0.75;
// (A landed air blow's landing lag, a share of its own: above.)
export const AIR_HIT_LAND = 0.4;
export const DODGE = { dur: 0.3, dist: 92, iframes: 0.26, perfect: 0.16, gap: 0.4, attackAfter: 0.14 };
// The just dodge: how long the monster reels, how long the reward waits for your next blow.
export const JUST = { reel: 0.9, reward: 1.6 };

// Cuts the move you're in short: its blows that haven't landed never will, the pose lets go (the
// drawing blends out of it), and you're free to act at once.
export function cancelMove(world) {
  // (A move whose blows landed leaves her free to attack at once too: a jump out of a landed
  // uppercut goes straight into an air move, as the hit-confirm would have.)
  if (world.confirmStep != null && world.confirmStep === world.stepSerial && world.recoverAt != null && world.now >= world.recoverAt) world.basicReadyAt = Math.min(world.basicReadyAt ?? 0, world.now);
  world.strikes = [];
  world.attackTimer = 0;
  world.lockTimer = 0;
  world.recoverAt = null;
  world.lunge = null;
  world.dive = null;
  // (A rise still to come, Skylark's spring off the floor: world/melee.js riseAt.)
  world.riseAt = null;
  world.hangUntil = 0;
  // (The pose it cut, kept where it was cut, so whatever comes next eases out of it (melee.js
  // outgoing). Cleared without it, a move cut short left nothing to ease from and the next pose
  // snapped in: a blow, a dodge or a hit landing on her mid-lunge jumped her drawn body 20-30 px in
  // one frame. 2026-12-04, the player: "the teleport issue it's still there in some skills";
  // tools/popcheck.mjs.)
  if (world.pose) world.lastPose = { ...world.pose, progress: 1 - world.pose.t / world.pose.dur, then: null, endedAt: world.now };
  world.pose = null;
  // (A grab lets go: world/grab.js.)
  if (world.grab?.mob) world.grab.mob.held = false;
  world.grab = null;
}

export const dodging = (world) => Boolean(world.dodge) && world.now < world.dodge.at + DODGE.dur;
export const perfectWindow = (world) => Boolean(world.dodge) && world.now - world.dodge.at < DODGE.perfect && !world.dodge.used;
// (Kept for the world loop: monsters always run at full speed now.)
export const witchOn = () => false;
export const mobRate = () => 1;

// Shift pressed: the dodge. Returns true when one starts.
export function tryDodge(world, intent, pressed) {
  const b = world.body;
  if (!pressed.has('ShiftLeft') && !pressed.has('ShiftRight')) return false;
  if (world.dead || b.rope || world.riding || world.now < (world.dodgeReadyAt ?? 0)) return false;
  // (A Warrior move commits her till its blow is out: world/melee.js wrCommitted.)
  if (wrCommitted(world, 'dodge')) return false;
  const air = !b.onGround;
  if (air && (world.airDodged || world.spent)) return false;
  const held = intent.left !== intent.right ? (intent.left ? -1 : 1) : 0;
  // (In the air the dash goes the way the stick points, eight ways (Smash Ultimate): Up or Down
  // held send it up or down, with a side held too on the diagonal.)
  const vert = air && intent.up !== intent.down ? (intent.up ? -1 : 1) : 0;
  // (Nothing held: a backstep on the ground, a dash ahead in the air. An air dash always faces
  // the way it goes, so she leans into it.)
  const dir = held || (air ? b.facing : -b.facing);
  if (air && (held || !vert)) b.facing = dir;
  const back = dir !== b.facing;
  const from = outgoing(world);
  cancelMove(world);
  // (A dodge goes through them, as a roll does in Smash: the Warrior's step-in rule (stop against what's in front)
  // is for her blows, and it was left on after one, so a dodge after a blow stopped dead at the monster. 2026-12-14.)
  world.wrStep = false;
  world.dodge = { at: world.now, dir, back, air };
  world.dodgeReadyAt = world.now + DODGE.gap;
  world.invuln = Math.max(world.invuln ?? 0, DODGE.iframes);
  // A dash over the ground (or a short air dash that holds her up).
  const t = DODGE.dur * 0.72;
  const side = vert && !held ? 0 : vert ? AIR_DIAG : 1;
  world.lunge = { v: (dir * side * DODGE.dist) / t, dist: dir * side * DODGE.dist, since: world.now, until: world.now + t, air: true };
  if (vert) world.lunge.vdist = vert * (held ? AIR_DIAG : 1) * AIR_VERT;
  if (air) {
    world.airDodged = true;
    b.fastFall = false;
    if (!vert) {
      b.vy = Math.min(b.vy, -60);
      world.hangUntil = world.now + t;
    } else world.hangUntil = 0;
  }
  world.pose = { from, kind: air ? 'dodgeair' : back ? 'dodgeback' : 'dodgestep', t: DODGE.dur, dur: DODGE.dur, since: world.now };
  world.basicReadyAt = world.now + DODGE.attackAfter;
  world.skillReadyAt = Math.min(world.skillReadyAt ?? 0, world.now + DODGE.attackAfter);
  world.juice.push({ type: 'dodge', x: b.x, y: b.y, dir });
  return true;
}

// A blow that would have landed inside a dodge's first moments: the just dodge. (`from`: the
// monster, or where the blow came from.)
export function justDodge(world, from = null) {
  if (!world.dodge || world.dodge.used) return false;
  world.dodge.used = true;
  world.justUntil = world.now + JUST.reward;
  world.invuln = Math.max(world.invuln ?? 0, 0.3);
  world.hitstop = Math.max(world.hitstop ?? 0, 0.07);
  if (from?.def && !from.def.boss) from.stagger = Math.max(from.stagger ?? 0, JUST.reel);
  // (a boss that opts in is flustered by it: world/bossreact.js)
  bossReact(world, from, 'flustered');
  world.fx.push({ kind: 'justflash', x: world.body.x, y: world.body.y, t: 0, dur: 0.35 });
  world.juice.push({ type: 'just', x: world.body.x, y: world.body.y - world.body.h / 2 });
  return true;
}
// The just dodge's reward, spent on the next blow that lands.
export function takeJust(world) {
  if (!(world.now < (world.justUntil ?? 0))) return false;
  world.justUntil = 0;
  return true;
}


// How long a blow freezes the world, from how hard it hits (Smash's hitlag grows with damage):
// `pct` its share of a basic hit; a heavy blow and a finisher weigh more. Never past `max`.
export function hitPause(pct, { big = false, finisher = false, max = 0.12 } = {}) {
  return Math.min(max, 0.028 + (pct / 100) * 0.018 + (big ? 0.015 : 0) + (finisher ? 0.012 : 0));
}

// Enemy Step (DMC): Jump in the air while touching a monster kicks off it, a fresh jump with the air
// dodge, the air string and the air launcher given back. The monster flinches; a short gap stops
// one monster from being climbed like a ladder.
export const ENEMY_STEP = { reach: 14, over: 36, up: 0.85, gap: 0.25, rising: 220, afterLaunch: 0.4 };
export function enemyStep(world) {
  const { body } = world;
  if (body.onGround || body.rope || world.dead || world.now < (world.enemyStepAt ?? -9) + ENEMY_STEP.gap) return false;
  // (Not while still flying up off the floor or a launcher's hop: Jump pressed just after a launcher
  // kicked her far over the monster she'd just sent up.)
  if (body.vy < -ENEMY_STEP.rising || world.now - (world.launchHopAt ?? -9) < ENEMY_STEP.afterLaunch) return false;
  // (Beside it, or just over it: her feet up to `over` above its top.)
  const me = { x: body.x - body.w / 2 - ENEMY_STEP.reach, y: body.y - body.h - ENEMY_STEP.reach, w: body.w + ENEMY_STEP.reach * 2, h: body.h + ENEMY_STEP.reach + ENEMY_STEP.over };
  const m = world.mobs.find((m) => {
    if (!(m.hp > 0)) return false;
    // (Where it really is: up in the air with it, if it's been knocked up.)
    const r = airBox(m);
    return me.x < r.x + r.w && r.x < me.x + me.w && me.y < r.y + r.h && r.y < me.y + me.h;
  });
  if (!m) return false;
  cancelMove(world);
  body.vy = -JUMP_SPEED * ENEMY_STEP.up;
  world.enemyStepAt = world.now;
  world.hopRising = true;
  world.hopV = -world.body.vy;
  body.fastFall = false;
  world.airDodged = false;
  world.airCombo = 0;
  m.shakeT = Math.max(m.shakeT ?? 0, 0.12);
  world.fx.push({ kind: 'wrdust', x: body.x, y: body.y + 4, r: 60, t: 0, dur: 0.35 });
  return true;
}

// Short hop and fast fall (Smash): a jump let go of early is cut short (down to `SHORT_HOP` of the full
// jump's speed, about a third of its height); Down pressed in the air once she's near the top or
// falling drops her fast to the floor (`FAST_FALL`), until she lands.
export const SHORT_HOP = 0.45;
// How long after leaving the floor she can still turn round in the air.
export const AIR_TURN = 0.12;
// Coyote time (a jump just after walking off a ledge) and a jump pressed just before landing.
export const COYOTE = 0.1;
export const JUMP_BUFFER = 0.12;
function jumpNow(world) {
  const { body } = world;
  body.vy = -JUMP_SPEED * Math.sqrt((world.stats?.jump ?? 100) / 100);
  body.onGround = false;
  body.surface = null;
  world.hopRising = true;
  world.hopV = -body.vy;
}
export const FAST_FALL = { speed: 820, max: 1000, after: -160 };
// The double jump (the combat remake from the pro footage, 2026-12-03, the player's pick): one more
// jump in the air, a tucked forward flip with a ring of air under her feet, given back by the floor
// (and by a rope). `up`: its speed against a jump's from the floor; let go early, it's cut short
// too. `on`: where it's allowed: the duel for now; the world once its maps are checked for the
// shortcuts it opens (a second jump reaches ledges the maps were laid out without).
export const DOUBLE_JUMP = { up: 0.86, flip: 0.36, world: false };
export const canDoubleJump = (world) => Boolean(world.duel) || DOUBLE_JUMP.world;
function airJump(world) {
  const { body } = world;
  const from = outgoing(world);
  cancelMove(world);
  world.basicReadyAt = Math.min(world.basicReadyAt ?? 0, world.now);
  body.vy = -JUMP_SPEED * DOUBLE_JUMP.up * (world.duel ? DUEL_AIR.jump : 1) * Math.sqrt((world.stats?.jump ?? 100) / 100);
  body.fastFall = false;
  world.airJumped = true;
  // (Her air moves come back with it: a second air string, still capped by the juggle's own limit,
  // world/mobs.js JUGGLE.)
  world.airUsed = null;
  world.airMove = false;
  world.hopRising = true;
  world.hopV = -body.vy;
  world.hangUntil = 0;
  // (A flip, only the look: she can attack out of it at once.)
  world.pose = { from, kind: 'wrairjump', t: DOUBLE_JUMP.flip, dur: DOUBLE_JUMP.flip, since: world.now, look: true };
  world.fx.push({ kind: 'airring', x: body.x, y: body.y + 2, side: world.duel ? (world === world.duel.a ? 0 : 1) : 0, t: 0, dur: 0.42, seed: Math.random() });
}
export function airFeel(world, intent, pressed, wasAloft, faced = world.body.facing) {
  const { body } = world;
  // (In the air she keeps facing the way she was (Smash), so Back + attack is a back-air; only
  // just off the floor can she still turn. A fresh tap the way she faces is the forward-air's.)
  // (2026-12-13, the player, on the Mage: "bug found i cant look left or right when jumping". Only
  // the Warrior has a back-air to hold her facing for; the others shoot the way they face, so they
  // turn freely in the air between moves, and keep their facing through a move itself. A helper's
  // own fighter world keeps the old way: her hops about after you were tuned on it.)
  const turns = !world.ally && !isWarrior(world.char) && (!world.pose || world.pose.look);
  if (!body.onGround && !body.rope) {
    if (!wasAloft) world.leftFloorAt = world.now;
    else if (!turns && world.now - (world.leftFloorAt ?? -9) > AIR_TURN) body.facing = faced;
  }
  const jumpPress = pressed.has('Space') || pressed.has('AltLeft') || pressed.has('AltRight');
  if (body.onGround || body.rope) {
    if (body.fastFall && body.onGround) world.fx.push({ kind: 'wrdust', x: body.x, y: body.y + 4, r: 50, t: 0, dur: 0.3 });
    // An air move cut short by landing: a beat crouched on the touchdown (a platform fighter's
    // landing lag), so a careless aerial costs and a well-timed one flows on. (The plunge lands its
    // own way: world/melee.js dive.)
    // (Spent after a missed Skylark, the special's way back up: she lands in a crouch, short if it hit,
    // long if it missed, whatever she was still in. world/melee.js wrskylark, SPECIAL_FALL.)
    // (Not through Skylark's crouch before it springs, world/melee.js riseAt: she hasn't left the floor yet.)
    if (body.onGround && world.spent && !world.riseAt) {
      const lag = world.confirmStep === world.spent.serial ? SPECIAL_FALL.hit : SPECIAL_FALL.miss;
      world.spent = null;
      if (wasAloft) {
        const from = outgoing(world);
        cancelMove(world);
        world.lockTimer = lag;
        world.attackTimer = lag;
        world.basicReadyAt = world.now + lag;
        world.pose = { from, kind: 'wrland', t: lag, dur: lag, since: world.now };
        world.landLagAt = world.now;
      }
    } else if (body.onGround && wasAloft && world.airMove && world.pose && world.now < (world.stepEndAt ?? -9) && !world.dive) {
      // (Comet Dive with nothing hit yet lands in its long crouch; its last blow, landing on the
      // touchdown, cuts it back to the short one: world/world.js.)
      const comet = world.stepKey === 'wrcomet' && world.confirmStep !== world.stepSerial ? world.missLag : null;
      // (An air blow that landed lands quicker in a duel (AIR_HIT_LAND), the way Melee's landing
      // cancel did: a jump-in that hits flows on into a blow on the floor. Before, a landed jump-in
      // led to nothing, its landing as long as a miss's. 2026-12-04, the player: "fix all".)
      const hitLand = world.duel && !comet && world.confirmStep === world.stepSerial ? AIR_HIT_LAND : 1;
      const lag = comet ?? (world.landLag ?? LAND_LAG) * hitLand;
      world.cometLag = comet ? { serial: world.stepSerial, at: world.now, short: world.landLag ?? LAND_LAG } : null;
      // (Comet Dive's blade is out till she lands: a blow of it still to come lands as she touches
      // down, instead of being lost with the move. world/melee.js wrcomet.)
      const keep = world.stepKey === 'wrcomet' ? world.strikes.filter((st) => st.serial === world.stepSerial).slice(-1).map((st) => ({ ...st, due: world.now })) : [];
      // (The landing eases out of the air move it cut short, from where it was: without it the
      // sword snapped from the aerial's pose into the crouch, up to 49 px in a frame. tools/jumpcheck.mjs.)
      const from = outgoing(world);
      cancelMove(world);
      world.strikes.push(...keep);
      world.lockTimer = lag;
      world.attackTimer = lag;
      world.basicReadyAt = world.now + lag;
      world.pose = { from, kind: 'wrland', t: lag, dur: lag, since: world.now };
      world.landLagAt = world.now;
    }
    world.airJumped = false;
    if (body.onGround) {
      world.airMove = false;
      // (Each air move once per jump: the floor gives them all back.)
      world.airUsed = null;
      world.airSpecials = null;
    }
    body.fastFall = false;
    world.hopRising = false;
    // A jump pressed just before landing goes off as she lands (a buffered jump).
    if (body.onGround && wasAloft && world.now < (world.jumpBufferUntil ?? -9) && !intent.down && !world.grab && !(world.attackTimer > 0.15)) {
      world.jumpBufferUntil = -9;
      jumpNow(world);
    }
    // Skidding round at a run: dust kicked up at her feet.
    if (body.skid && world.now >= (world.skidDustAt ?? -9)) {
      world.skidDustAt = world.now + 0.07;
      world.fx.push({ kind: 'wrdust', x: body.x - body.facing * 6, y: body.y + 3, r: 34, t: 0, dur: 0.3 });
    }
    return;
  }
  // Walked off a ledge: a moment's grace to still jump (coyote time). Pressed in the air with
  // nothing to use it on: remembered for the landing.
  if (!wasAloft && !intent.jump && body.vy >= 0) world.coyoteUntil = world.now + COYOTE;
  if (jumpPress && wasAloft) {
    if (world.now < (world.coyoteUntil ?? -9) && !world.grab) {
      world.coyoteUntil = -9;
      world.coyoteAt = world.now;
      jumpNow(world);
      return;
    }
    // (The second jump, if she has it and isn't tied up in a move: its blow out, she may.)
    // (An air blow that's landed can be cut into it at once, as a landed blow can be cut into the
    // next: the fighting games' jump cancel.)
    const landed = world.confirmStep != null && world.confirmStep === world.stepSerial;
    const tied = world.grab || ((world.attackTimer > 0 || world.lockTimer > 0) && !landed && !(world.recoverAt != null && world.now >= world.recoverAt));
    if (canDoubleJump(world) && !world.airJumped && !world.spent && !tied && !(world.lunge && world.now < world.lunge.until)) {
      airJump(world);
      return;
    }
    world.jumpBufferUntil = world.now + JUMP_BUFFER;
  }
  // (Leaving the floor on a jump of her own, not a launcher's hop: only that can be cut short.)
  // (Cut to a share of that jump's own speed, so a mount's higher or lower jump shortens alike.)
  if (!wasAloft && intent.jump && body.vy < -100) {
    world.hopRising = true;
    world.hopV = -body.vy;
  }
  if (world.hopRising) {
    const cut = (world.hopV ?? JUMP_SPEED) * SHORT_HOP;
    if (body.vy >= 0) world.hopRising = false;
    else if (!intent.jump && body.vy < -cut) {
      body.vy = -cut;
      world.hopRising = false;
    }
  }
  if (pressed.has('ArrowDown') && !body.fastFall && body.vy > FAST_FALL.after && !world.grab && !(world.lunge && world.now < world.lunge.until)) {
    body.fastFall = true;
    body.vy = Math.max(body.vy, FAST_FALL.speed);
    world.hangUntil = 0;
  }
}
