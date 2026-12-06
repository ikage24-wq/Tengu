// A companion's life with you (2026-12-06, the party remake): not just a fighter at your side.
//   - She comes along: her hunting stays round you (world/party.js), and with nothing to fight she
//     walks with you, on your floor, her own spot by your side.
//   - When you stop a while (no monster near, you standing still), she does what she would: turns to
//     you or a friend, stretches, dances, shows off, nods off a little, by her traits and her mood;
//     a friend beside her may join in.
//   - Your emotes get answered the way a person would: she cheers back, dances along, bows back,
//     comforts you when you're sad (her own move and face, not a line).
//   - Her face shows what's happening: delight at a long juggle, worry when you're low, joy when a
//     boss falls.
//   - What really happens with you she keeps (on the adventurer, saved with the guild) and brings up
//     later in party chat in her own words (world/adventurers/talk.js): you got her up, she got you up,
//     a long juggle together, a boss move she's finally learned, working a spot with you.
import { ADVENTURER_BY_ID } from '../../data/adventurers.js';
import { MAPS } from '../../data/maps.js';
import { goalAt } from '../dungeon.js';

const between = (a, b, rng) => a + rng() * (b - a);
const traitsOf = (bot) => ADVENTURER_BY_ID[bot.adv]?.traits ?? { bravery: 0.5, drive: 0.5, patience: 0.5, pride: 0.5, warmth: 0.5, curiosity: 0.5 };
const placeOf = (world) => MAPS[world.map.id]?.name ?? world.map.name ?? 'here';

// Her spot by you: her own side and distance (her party slot), on your floor, a clear step apart
// (never standing in you: 2026-12-06 film).
export function byYou(bot, world) {
  const you = world.body;
  const side = bot.slot % 2 ? 1 : -1;
  const off = 48 + Math.floor(bot.slot / 2) * 40 + (bot.slot % 2) * 6;
  let x = you.x + side * off;
  if (x < 30 || x > world.map.width - 30) x = you.x - side * off;
  return goalAt(world, x, you.y, 'follow');
}

// The emotes she has (your emote wheel's moves, ui/emotes.js), with the face that goes with each.
const MOVES = {
  cheer: { pose: 'emcheer', face: 'excited', dur: 1.2 },
  dance: { pose: 'emdance', face: 'giggle', dur: 2 },
  love: { pose: 'emlove', face: 'love', dur: 1.6 },
  bow: { pose: 'embow', face: 'shy', dur: 1.4 },
  flex: { pose: 'emflex', face: 'determined', dur: 1.4 },
  sleepy: { pose: 'emsleepy', face: 'sleepy', dur: 2.2 },
};

// Plays one of her moves (on her own fighter, as yours plays on you), if she's free for it.
export function act(bot, world, kind) {
  const w = bot.twin;
  const m = MOVES[kind];
  if (!w || !m || bot.down || w.riding || !w.body.onGround || w.pose || w.attackTimer > 0 || bot.brain?.target || bot.lifeHelp) return false;
  w.pose = { kind: m.pose, t: m.dur, dur: m.dur, since: w.now };
  face(bot, m.face, m.dur + 0.6);
  bot.lastAct = { kind, at: world.now };
  return true;
}

// A face for a moment, on her own fighter (render/scene.js drawFighter shows it).
export function face(bot, look, secs = 1.5) {
  if (bot.twin) bot.twin.emote = { face: look, t: secs };
}

// What she does by you while you've stopped: one thing every so often, her own pick.
function idleAct(bot, world, rng) {
  const t = traitsOf(bot);
  const s = world.guild?.adv?.[bot.adv];
  const mood = s?.mood?.v ?? 0.2;
  const tired = (s?.needs?.energy ?? 0.7) < 0.35;
  // (a friend beside her who's just started something: she may join in)
  const mate = (world.bots?.list ?? []).find((o) => o !== bot && o.party && o.lastAct && world.now - o.lastAct.at < 1 && o.body && Math.abs(o.body.x - bot.body.x) < 90);
  if (mate && ['dance', 'cheer'].includes(mate.lastAct.kind) && rng() < 0.35 + t.warmth * 0.5) return mate.lastAct.kind;
  const w = [
    ['sleepy', (tired ? 2 : 0.3) + t.patience * 0.6 - t.drive * 0.3],
    ['dance', 0.2 + Math.max(0, mood) * 0.8 + t.curiosity * 0.4],
    ['cheer', 0.2 + t.drive * 0.6 + Math.max(0, mood) * 0.4],
    ['flex', t.pride * 0.9],
    ['love', t.warmth * 0.5 * Math.max(0, mood)],
  ].filter(([, v]) => v > 0);
  const total = w.reduce((a, [, v]) => a + v, 0);
  let x = rng() * total;
  for (const [k, v] of w) if ((x -= v) <= 0) return k;
  return w.at(-1)[0];
}

// Each tick, for a companion of yours out of a dungeon: her face's moment wearing off, turning to you
// when you've stopped, and now and then a move of her own.
export function tickWithYou(bot, world, dt, rng) {
  const w = bot.twin;
  if (w?.emote) {
    w.emote.t -= dt;
    if (w.emote.t <= 0) w.emote = null;
  }
  if (!w || bot.down || !bot.party || world.scene) return;
  const you = world.body;
  // (you in trouble: it shows on her face)
  const low = !world.dead && world.char.hp < (world.stats?.maxHp ?? 1) * 0.3;
  if (low && !bot.sawYouLow) react(bot, world, 'youLow');
  bot.sawYouLow = low;
  if (world.dungeon) return;
  const quiet = !world.mobs.some((m) => m.hp > 0 && Math.abs(m.x - you.x) < 320 && Math.abs(m.y - you.y) < 140);
  const still = quiet && you.onGround && Math.abs(you.vx) < 5 && !world.pose && !world.dead;
  world.youStill = still ? (world.youStill ?? 0) + dt / Math.max(1, world.bots?.list?.filter((b) => b.party).length ?? 1) : 0;
  const near = Math.abs(bot.body.x - you.x) < 140 && Math.abs(bot.body.y - you.y) < 40;
  if (!still || !near || world.youStill < 4) {
    bot.idleIn = null;
    return;
  }
  // (turned to you while she stands about: a person looks at who they're with)
  if (!w.pose && Math.abs(w.body.vx) < 5 && Math.abs(you.x - bot.body.x) > 8) w.body.facing = you.x < bot.body.x ? -1 : 1;
  bot.idleIn ??= between(2, 7, rng);
  bot.idleIn -= dt;
  if (bot.idleIn > 0) return;
  bot.idleIn = between(7, 16, rng);
  act(bot, world, idleAct(bot, world, rng));
}

// You played an emote: one of them answers it in kind.
const ANSWER = { cheer: 'cheer', dance: 'dance', flip: 'cheer', love: 'love', pray: 'bow', flex: 'cheer', sleepy: 'sleepy', sad: 'love' };
export function answerEmote(bot, world, id) {
  const kind = ANSWER[id];
  return kind ? act(bot, world, kind) : false;
}

// Something happening, on her face: 'chain' (a long juggle), 'youLow' (you're in trouble), 'win'
// (a boss down).
export function react(bot, world, kind) {
  if (!bot.party || bot.down) return;
  if (kind === 'chain') face(bot, 'excited', 1.4);
  else if (kind === 'youLow') face(bot, 'sad', 1.6);
  else if (kind === 'win') {
    face(bot, 'excited', 2.5);
    bot.cheerAt = world.now + 0.3 + (bot.slot ?? 0) * 0.25;
  }
}
// (a boss down: once she's free a moment later, a cheer)
export function tickCheer(bot, world) {
  if (bot.cheerAt && world.now >= bot.cheerAt) {
    if (act(bot, world, 'cheer') || world.now - bot.cheerAt > 3) bot.cheerAt = null;
  }
}

// Something that really happened with you, kept on the adventurer (her own words for it later).
export function shared(bot, world, kind, about = {}, opts) {
  if (!bot.party || !bot.adv) return;
  const a = { where: placeOf(world), ...about };
  world.bots?.advShared?.(bot, kind, `${kind}:${a.where}:${a.move ?? a.what ?? ''}`, a, opts);
}
