// How people move about town (world/bots.js behave): walks that ease in and out, a pause now and
// then to look around, and a little hop for the fun of it. (What was left of the made-up players'
// "souls", 2026-12-06: their moods, goals, crews, AFKs and outfit swaps went with them; the
// adventurers have minds of their own, world/adventurers/.)

const between = (a, b, rng) => a + rng() * (b - a);

// Eases a town walker's speed toward what they want: starts and stops ease in and out, a stroll
// slows before it ends, and a pause to look around holds them still.
export function walkSpeed(bot, d, dt, base, now) {
  const paused = bot.pause && now < bot.pause.until;
  const want = paused ? 0 : base * Math.min(1, Math.abs(d) / 30 + 0.2);
  const v = bot.speed ?? 0;
  const rate = base * (want > v ? 3 : 5);
  bot.speed = want > v ? Math.min(want, v + rate * dt) : Math.max(want, v - rate * dt);
  bot.moving = bot.speed > 4;
  return bot.speed;
}

// How high a town walker's hop is right now (pixels), for drawing.
export function hopLift(bot) {
  const h = bot.hop;
  if (!h) return 0;
  return 13 * Math.sin(Math.PI * Math.min(1, h.t / h.dur));
}

function townMoment(bot, world, dt, rng) {
  if (bot.hop && (bot.hop.t += dt) >= bot.hop.dur) bot.hop = null;
  if (bot.pause && world.now >= bot.pause.until) bot.pause = null;
  if (bot.pause && !bot.pause.turned && world.now > bot.pause.turnAt) {
    bot.pause.turned = true;
    bot.facing = -bot.facing;
  }
  bot.momentIn = (bot.momentIn ?? between(3, 8, rng)) - dt;
  if (bot.momentIn > 0 || bot.state !== 'walk') return;
  bot.momentIn = between(4, 9, rng);
  // Mid-stroll: a look around, or a hop for the fun of it.
  const r = rng();
  if (r < 0.18) {
    bot.pause = { until: world.now + between(1.6, 2.6, rng), turnAt: world.now + 0.8, turned: rng() < 0.5 };
    bot.emote = { pose: 'lookaround', t: 0, dur: 1.4 };
  } else if (r < 0.3) bot.hop = { t: 0, dur: 0.55 };
}

// Every frame (world/bots.js): the town walkers on your map.
export function updateTownMoves(bots, world, dt) {
  if (!world.map.isTown) return;
  for (const b of bots.list) if (!b.party && !b.hunter && !b.body && b.map === world.map.id && b.state !== 'transit') townMoment(b, world, dt, bots.rng);
}
