// A companion's eyes for what's coming at her (2026-12-06, the party remake): the moment to press her
// dodge (Shift), as a good player of the game presses it, with your dodge's own rules (world/feel.js
// tryDodge) and nothing more.
//
// What she watches, and what the dodge does against it (the same as yours):
//   - a field boss's warning on the floor under her (world/story.js zones): the dodge's i-frames take
//     it, so she presses it a beat before it lands (yours: world/world.js hurtPlayer);
//   - a dungeon boss's warning under her (world/dungeon.js zones) she can't walk out of in time: no
//     i-frames count there (not for you either), so the dodge is her dash out of it, toward the nearest
//     safe floor; and once out, she doesn't step back in till it's gone off;
//   - a dungeon monster's big swing winding up at her: the dash back out of its reach as it comes.
// She's a person, not a machine: each one she reads or misreads (her patience and drive, data/
// adventurers.js traits), and her timing is her own, a little early or late. A dodge she presses while
// a move still holds her (world/melee.js wrCommitted) doesn't come out, as yours wouldn't; she
// presses again, as you would, till it does or it's too late.
import { readOf, readFor } from './lessons.js';
import { inZone } from '../story.js';
import { dangerFor, safeX } from '../dungeon.js';
import { DODGE } from '../feel.js';
import { WALK_SPEED } from '../physics.js';

const between = (a, b, rng) => a + rng() * (b - a);
const heavy = (m) => m.def.boss || (m.swingMul ?? 1) > 1 || m.big > 0;

export { readOf };

const stateOf = (bot) => (bot.sense ??= { calls: new WeakMap() });

// Her call on one thing coming, made once when she first sees it: whether she reads it, and how far
// ahead of it she means to press (`early`, seconds). Misread, she presses too soon or not at all.
function callOn(bot, world, key, rng, early) {
  const S = stateOf(bot);
  let c = S.calls.get(key);
  if (!c) {
    const reads = rng() < (key.from ? readFor(bot, world, key) : readOf(bot));
    c = { since: world.now, at: reads ? between(early[0], early[1], rng) : rng() < 0.5 ? between(DODGE.iframes + 0.1, DODGE.iframes + 0.35, rng) : -1 };
    S.calls.set(key, c);
  }
  return c;
}

// Pressing Shift with the arrow of the way out, a fresh press each time (let go a tick between, so a
// press that didn't come out can come again).
function press(w, way) {
  const arrow = way < 0 ? 'ArrowLeft' : 'ArrowRight';
  return w.keys?.has('ShiftLeft') ? new Set([arrow]) : new Set(['ShiftLeft', arrow]);
}
const started = (w, c) => Boolean(w.dodge) && w.dodge.at >= c.since;

// The keys for a dodge now, or null.
export function dodgeKeys(bot, world, w, rng) {
  if (!w || w.dead || bot.down) return null;
  const body = bot.body;
  // A field boss's warning under her: the i-frames take it.
  for (const z of world.zones ?? []) {
    if (z.hit || !z.damage || z.stack || !inZone(world, z, body)) continue;
    const left = z.warn - z.t;
    const c = callOn(bot, world, z, rng, [0.05, DODGE.iframes - 0.06]);
    if (c.at < 0 || left > c.at || left < 0 || started(w, c)) continue;
    return press(w, Math.sign(body.x - (z.x + (z.kind === 'lane' ? z.w / 2 : 0))) || 1);
  }
  if (!world.dungeon) return null;
  // A dungeon warning she can't walk out of in time: the dash out, toward the nearest safe floor.
  // (Only one she's noticed: world/companions/lessons.js sees. Noticed, she's read it.)
  const z = dangerFor(world, body, bot);
  if (z && !z.hit) {
    const to = safeX(world, body);
    const far = Math.abs(to - body.x);
    const left = z.warn - z.t;
    const S = stateOf(bot);
    let c = S.calls.get(z);
    if (!c) S.calls.set(z, (c = { since: world.now, at: 9 }));
    if (!started(w, c) && far > 2 && far <= DODGE.dist + 10 && left < far / (WALK_SPEED * 0.9) + 0.1 && left > DODGE.dur * 0.5) return press(w, Math.sign(to - body.x) || 1);
  }
  // A big swing winding up at her: the dash back out of its reach as it comes.
  for (const m of world.mobs) {
    if (m.hp <= 0 || !(m.windup > 0) || m.swingAt !== bot.id || !heavy(m) || m.def.fight?.range) continue;
    // (Each wind-up its own: keyed by when it started.)
    const S = stateOf(bot);
    const was = (S.swings ??= new WeakMap()).get(m);
    const c = was && world.now - was.since < 1.5 && m.windup <= was.windup ? was : null;
    if (!c) {
      S.swings.set(m, { since: world.now, windup: m.windup, at: rng() < readOf(bot) ? between(0.08, 0.22, rng) : -1 });
      continue;
    }
    c.windup = m.windup;
    if (c.at < 0 || m.windup > c.at || started(w, c)) continue;
    return press(w, Math.sign(body.x - m.x) || 1);
  }
  return null;
}

// Whether something she's read is about to land on her (a field warning under her, a big swing at
// her): she starts nothing that would hold her through it, and keeps her dodge for it.
export function bracing(bot, world, w) {
  if (!w || !bot.sense) return false;
  for (const z of world.zones ?? []) {
    if (z.hit || !z.damage || z.stack || z.warn - z.t > 0.75 || !inZone(world, z, bot.body)) continue;
    const c = bot.sense.calls.get(z);
    if (c && c.at >= 0 && !started(w, c)) return true;
  }
  for (const m of world.mobs) {
    if (!(m.windup > 0) || m.swingAt !== bot.id || m.windup > 0.6) continue;
    const c = bot.sense.swings?.get(m);
    if (c && c.at >= 0 && !started(w, c)) return true;
  }
  return false;
}

// Whether she'd be stepping into a dungeon warning about to go off (or a pool still lying there) by
// heading `way` (-1/1) from where she stands: she waits it out at its edge instead.
// (Only of warnings she's noticed, `bot`.)
export function intoDanger(world, body, way, bot) {
  if (!world.dungeon || !way) return false;
  return !dangerFor(world, body, bot) && Boolean(dangerFor(world, { x: body.x + way * 22, y: body.y, onGround: true }, bot));
}
