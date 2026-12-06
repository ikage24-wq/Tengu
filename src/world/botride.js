// The other players ride too (data/mounts.js): about half of those past level 15 have a mount of
// their own (the common ones more often: the Puff Bun from Clover's quest, the crafted Kettle
// Racer), and they ride it to get about: on when they've been on the move a moment with nothing to
// fight, off (with the same poof as yours) to fight, gather, fish, climb a rope or stand about.
// Never in a dungeon run. `bot.riding` is the mount they're on (render/town.js draws it).


const POOL = ['bun', 'bun', 'bun', 'kettle', 'kettle', 'nimbus', 'turtle', 'crane', 'gecko'];
const hash = (s) => {
  let h = 2166136261;
  for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) / 4294967296;
};

// The mount a bot owns (decided once, from who they are), or null.
export function botMount(bot) {
  if (bot.mountId === undefined) {
    const k = hash(`${bot.id}|${bot.name}`);
    bot.mountId = (bot.level ?? 1) >= 15 && k < 0.5 ? POOL[Math.floor((k / 0.5) * POOL.length) % POOL.length] : null;
  }
  return bot.mountId;
}

// Each tick, before her fighter world steps (world/party.js liveTwin): gets on or off as it suits
// her, by pressing H the way you do, so it's your own riding she does (world/mount.js: the hop,
// the poof, the mount's speed and jump, an attack hopping her off). `keys` is her brain's keys
// for this tick; returns them, with H added when she gets on or off. `bot.riding` mirrors her ride
// for the drawing (render/town.js).
export function rideKeys(bot, world, w, keys, intent, dt, { fighting = false, busy = false } = {}) {
  const id = botMount(bot);
  const body = bot.body;
  if (!id || !body || !w) {
    bot.riding = null;
    return keys;
  }
  if (!w.char.mounts?.includes(id)) Object.assign(w.char, { mounts: [id], mount: id });
  // (on the move: really going somewhere along the ground, not a step or two)
  const moving = (intent.left || intent.right || Math.abs(body.vx) > 60) && !intent.up && !intent.down && Math.abs(body.vx) > 30;
  // (a short stop beside you, keeping pace, doesn't start it over: it runs down twice as fast)
  bot.rideMoving = moving ? (bot.rideMoving ?? 0) + dt : Math.max(0, (bot.rideMoving ?? 0) - dt * 2);
  bot.rideStill = !moving && body.onGround ? (bot.rideStill ?? 0) + dt : 0;
  const off = Boolean(world.dungeon) || bot.down || fighting || busy || Boolean(bot.life) || Boolean(bot.lifeHelp) || Boolean(body.rope) || Boolean(world.scene);
  // (A monster about: she's on foot for it, at once; she rides only through quiet stretches.)
  const near = world.mobs.some((m) => m.hp > 0 && !m.dying && Math.abs(m.x - body.x) < 320 && Math.abs(m.y - body.y) < 140);
  const on = Boolean(w.riding);
  // (a moment after getting off before she gets on again, so she never flickers)
  const settled = world.now - (bot.rideAt ?? -99) > 1;
  if ((on && (off || near || (settled && bot.rideStill > 1.5))) || (!on && settled && !off && !near && bot.rideMoving > 1.2 && body.onGround && !w.pose)) {
    bot.rideAt = world.now;
    return new Set([...keys, 'KeyH']);
  }
  return keys;
}
