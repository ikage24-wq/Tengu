// Server events and celebrations: the big shared moments that come round now and then.
//
//   - GM events: a Game Master (GM Momo) runs Double EXP for a while.
//   - Festivals: by the real calendar (Spooky Night in October, the Snow Festival in December...),
//     towns celebrate: people dress in the festival's colour, dance, and fireworks go up.
//   (Everyone in town is an adventurer or one of your own heroes: nobody here says a made-up line,
//   2026-12-06; the wandering merchant, a made-up player, went with the rest.)

import { dateOf, holidayOn } from './calendar.js';

const pick = (list, rng) => list[Math.floor(rng() * list.length)];
const between = (a, b, rng) => a + rng() * (b - a);

// Town folk free to be pulled into something.
const free = (b, world) => b.map === world.map.id && b.state === 'idle' && !b.party && !b.hunter && !b.life;

const GM = 'GM Momo';

// ---------- GM events ----------

function gmSays(world, text) {
  world.log?.(`[GM] ${GM}: ${text}`, '#ffd24f');
}

function doubleExp(ev, bots, world) {
  const mins = 5;
  ev.gm = { kind: 'exp', until: world.now + mins * 60 };
  world.expEvent = 2;
  gmSays(world, `DOUBLE EXP for the next ${mins} minutes! Go go go!`);
  world.callout = { title: 'Double EXP!', sub: `${mins} minutes, everyone on the server`, color: '#ffd24f', at: world.now };
}

function endGm(ev, bots, world) {
  const g = ev.gm;
  ev.gm = null;
  if (g.kind === 'exp') {
    world.expEvent = 1;
    gmSays(world, 'Double EXP is over. Thanks for playing!');
  }
}

// ---------- Festivals ----------

// (On the game's calendar, each on its own days: world/calendar.js HOLIDAYS.)
const FESTIVALS = {
  newyear: { name: 'New Year Festival', color: 'gilded', fireworks: ['#ffd24f', '#ff6b6b', '#ffffff'] },
  sweet: { name: 'Sweet Day', color: 'crimson', fireworks: ['#ff8fc1', '#ff6b8a'] },
  blossom: { name: 'Blossom Festival', color: 'white', fireworks: ['#ffc2d6', '#ffffff'] },
  beach: { name: 'Summer Beach Day', color: 'azure', fireworks: ['#8fd3ff', '#ffe36b'] },
  spooky: { name: 'Spooky Night', color: 'dark', fireworks: ['#ff9b3a', '#9b6cff', '#7ee081'] },
  snow: { name: 'Snow Festival', color: 'white', fireworks: ['#bfe0ff', '#ffffff'] },
};

export const festivalOn = (date) => FESTIVALS[holidayOn(dateOf(date.getTime()))?.id] ?? null;

function festivalTick(ev, bots, world, dt, hooks) {
  const f = festivalOn(bots.clock());
  if (!f || !world.map.isTown) return;
  const rng = bots.rng;
  // (On arriving in town, or when a new festival begins while you're there.)
  if (ev.festivalMap !== world.map.id || ev.festivalName !== f.name) {
    ev.festivalMap = world.map.id;
    ev.festivalName = f.name;
    world.log?.(`${world.map.name} is celebrating the ${f.name}!`, '#ffe36b');
    ev.fireAt = world.now + 2;
  }
  // Everyone in town dresses for it, and some dance.
  for (const b of bots.list) {
    if (b.map !== world.map.id || b.festive === f.name) continue;
    b.festive = f.name;
    if (rng() < 0.6) hooks.dress(b, f.color);
  }
  ev.danceAt = (ev.danceAt ?? 0) - dt;
  if (ev.danceAt <= 0) {
    ev.danceAt = between(3, 7, rng);
    const b = pick(bots.list.filter((x) => free(x, world)), rng);
    if (b) {
      b.emote = { pose: pick(['emdance', 'cheer', 'flip'], rng), t: 0, dur: 1.2 };
    }
  }
  if (world.now >= ev.fireAt) {
    ev.fireAt = world.now + between(4, 10, rng);
    for (let i = 0; i < 1 + Math.floor(rng() * 3); i++) {
      world.juice.push({ type: 'firework', x: world.body.x + between(-260, 260, rng), y: world.body.y - 60, rise: between(90, 150, rng), color: pick(f.fireworks, rng), delay: i * 0.35 });
    }
  }
}

// ---------- Each frame ----------

// `hooks` (from world/bots.js): dress(bot, colour).
export function updateEvents(bots, world, dt, hooks) {
  const rng = bots.rng;
  const ev = (bots.events ??= { gmIn: between(240, 480, rng) });
  world.expEvent ??= 1;
  const tick = (key, lo, hi, ok, fn) => {
    ev[key] -= dt;
    if (ev[key] > 0 || !ok) return;
    ev[key] = between(lo, hi, rng);
    fn();
  };
  // GM events.
  if (ev.gm) {
    if (world.now >= ev.gm.until) endGm(ev, bots, world);
  } else tick('gmIn', 900, 1800, !world.dungeon, () => doubleExp(ev, bots, world));
  festivalTick(ev, bots, world, dt, hooks);
}
