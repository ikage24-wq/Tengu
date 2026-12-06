// A companion's fighter world (2026-12-06, the party remake: "the adventurers can become ur
// companions ... make it fully complex with a huge brain that can adapt and do everything").
//
// Each companion fights the way you do because she IS the way you do: a whole fighter of her own
// (world/world.js stepFighter, the same code your own keys run), with your body physics, your job's
// Z string, its command moves, its hotbar skills with their cooldowns and MP, the dodge and the jump
// cancels, all of it. Her brain (world/companions/brain.js) presses the keys, a player's keys and
// nothing else. The duel showed the way (world/duel.js: each fighter a world of her own).
//
// What she shares with yours: the map, the monsters, the effects and the numbers. What stays hers:
// her moves, her timers, her cooldowns, her MP. Her blows are handed to your world as they land
// (world/world.js allyLanded), so a kill of hers pays you a party share and drops for you, as a party
// member's always has. Her HP is her party member's (`bot.hp`): monsters hurt her through the party's
// own rules (world/party.js), and she goes down with it.
import { createWorld, stepFighter } from '../world.js';
import { createBody } from '../physics.js';
import { SKILLS } from '../../data/skills.js';
import { jobChain } from '../../data/jobs.js';
import { computeStats } from '../../core/stats.js';

// The keys her hotbar skills sit on, in her kit's order.
export const SKILL_KEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'];
const NONE = new Set();

// Her hotbar: every hotbar skill of her job line (not the duel's specials, not a GM's), at a level
// that fits hers (the same skills you'd have at her level, maxed by 50).
export function kitOf(char) {
  const chain = jobChain(char.job);
  return Object.values(SKILLS).filter((s) => chain.includes(s.job) && s.job !== 'novice' && !s.special && !['gamemaster'].includes(s.job) && ['attack', 'magic', 'buff', 'blink', 'heal'].includes(s.type));
}
const levelFor = (s, level) => Math.max(1, Math.min(s.maxLevel, Math.round((s.maxLevel * level) / 50)));

// Her fighter's character: a copy of her party member's (so nothing she does here touches the
// adventurer's own), with her hotbar learned and bound.
function fighterChar(src) {
  const char = structuredClone(src);
  char.skills = {};
  char.hotkeys = {};
  char.buffs = {};
  kitOf(char).forEach((s, i) => {
    char.skills[s.id] = levelFor(s, char.level);
    if (SKILL_KEYS[i]) char.hotkeys[SKILL_KEYS[i]] = { skill: s.id };
  });
  const st = computeStats(char, 0);
  char.hp = st.maxHp;
  char.mp = st.maxMp;
  return char;
}

// Her fighter world, made (or brought up to date: a new map, a new body, a level gained) as needed.
export function twinOf(host, bot) {
  let w = bot.twin;
  if (!w) {
    w = createWorld(fighterChar(bot.char), { noMap: true });
    w.src = bot.char;
    w.ally = { host, bot, id: bot.id };
    // (Her own lines never show in your log: what she says goes through the party's chat.)
    w.log = () => {};
    w.cooldowns = {};
    w.keys = new Set();
    bot.twin = w;
  } else if (w.src !== bot.char) {
    // (A level gained, new gear: her character brought up to date where she stands, mid-move and
    // all, so nothing she's doing snaps.)
    const mp = w.char.mp;
    w.char = fighterChar(bot.char);
    w.char.mp = Math.min(mp, w.char.mp);
    w.src = bot.char;
  }
  if (w.ally.host !== host) w.ally.host = host;
  // (Out hunting on her own, her kills are hers: nothing comes to you, world/world.js.)
  w.ally.stranger = !bot.party;
  bot.body ??= createBody(host.body.x, host.body.y);
  if (w.body !== bot.body || w.map !== host.map) {
    // (A new map, or a new body on this one: her moves start over from there.)
    w.body = bot.body;
    w.map = host.map;
    Object.assign(w, { pose: null, lastPose: null, strikes: [], pending: [], lunge: null, attackTimer: 0, lockTimer: 0, recoverAt: null, whirl: null, rush: null, wdance: null, blizz: null, meteor: null, leap: null, boomer: null, golf: null, bomb: null, arrowRain: null, grapple: null, balloonShot: null, ricochet: null, backflip: null, phantom: null, flash: null, twin: null, sdash: null, balloons: [], rod: null, tblink: null, hwave: null, fields: [], thunder: null, cloud: null, shoutWave: null, shadows: [] });
  }
  return w;
}

// One tick of her fighting: `keys`, the keys her brain holds down this tick (a Set of codes; a key
// held now and not last tick is a fresh press, as yours is).
export function stepTwin(host, bot, dt, keys) {
  const w = twinOf(host, bot);
  // (Your monsters, your effects and numbers, your room's goings-on: the same ones, every tick.)
  w.mobs = host.mobs;
  w.fx = host.fx;
  w.numbers = host.numbers;
  w.dungeon = host.dungeon;
  w.zones = host.zones;
  w.now = host.now;
  w.map.clock = host.now;
  const max = w.stats.maxHp;
  bot.hp ??= max;
  w.char.hp = Math.max(0, Math.min(max, bot.hp));
  w.dead = Boolean(bot.down);
  const pressed = new Set([...keys].filter((k) => !w.keys.has(k)));
  w.keys = new Set(keys);
  // (Her own blows' freeze holds her alone, as yours holds you.)
  if (w.hitstop > 0) {
    w.hitstop = Math.max(0, w.hitstop - dt);
    if (pressed.size) w.keysLate = new Set([...(w.keysLate ?? []), ...pressed]);
    return w;
  }
  const late = w.keysLate ?? NONE;
  w.keysLate = null;
  stepFighter(w, dt, { held: keys, pressed: late.size ? new Set([...pressed, ...late]) : pressed, locked: false });
  // MP comes back as she goes (yours by the regen tick: world/world.js).
  w.char.mp = Math.min(w.stats.maxMp, w.char.mp + w.stats.maxMp * 0.035 * dt);
  // (Anything her own skills healed her by.)
  bot.hp = Math.min(max, Math.max(bot.hp, w.char.hp));
  // (Her buffs (Battle Shout's guard) are her party member's, where the party's hits read them.)
  for (const k in w.char.buffs) (bot.buffs ??= {})[k] = w.char.buffs[k];
  // (Her screen cues go nowhere: your screen is yours.)
  w.juice.length = 0;
  w.messages.length = 0;
  bot.x = w.body.x;
  return w;
}

export { untouchable } from './touch.js';

// Her move right now, for the party's own checks: whether she's mid-move (busy), and her body.
export const twinBusy = (bot) => Boolean(bot.twin && (bot.twin.pose || bot.twin.attackTimer > 0 || bot.twin.lockTimer > 0));
