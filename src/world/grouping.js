// Easy grouping: party pings, asking to join someone's party, party chat and quick emotes, and
// sharing quest progress with the party. Works the same with friends online (net/together.js
// carries it) and with the players you party with here (world/party.js): what they see, they
// act on, and what they say goes through the chat gate (world/chatlog.js).
//
// Pings: V (or the flag button on a phone) drops a marker that your party sees on the screen and
// the minimap for a few seconds. It picks itself: "Attack this!" on the monster you face, "Help!"
// when you're low or swarmed, "Here!" otherwise. Members act on it: they focus that monster, run
// over to help, or come to you.

import { partyMembers, joinParty, LEVEL_GAP, PARTY_MAX } from './party.js';
import { botChat } from './chatlog.js';
import { answerEmote } from './companions/life.js';
import { QUESTS } from '../data/quests.js';
import { MAPS } from '../data/maps.js';
import { ITEMS } from '../data/items.js';
import { countItem, addItem } from '../core/inventory.js';
import { partyFriends, warpTo, setGroupHandler } from '../net/together.js';

export const PINGS = {
  here: { label: 'Here!', color: '#5fb8ff', dark: '#2f78c0' },
  attack: { label: 'Attack this!', color: '#ff6b8a', dark: '#c23d5e' },
  help: { label: 'Help!', color: '#ffb347', dark: '#c97412' },
};
export const PING_LIFE = 6;
// One of your own pings at a time, and a beat between them, so the party isn't flooded.
export const PING_GAP = 1.2;
const PARTY_COLOR = '#9fe0b0';

const pick = (list, rng) => list[Math.floor(rng() * list.length)];
const rngOf = (world) => world.bots?.rng ?? Math.random;
const here = (world) => partyMembers(world.bots).filter((b) => b.map === world.map.id && b.body && !b.down && !b.away);
const mapName = (id) => MAPS[id]?.name ?? 'here';

// Whether you have anyone to ping or talk to: players with you, or friends online.
export function hasParty(world, friends = world.dungeon ? [] : partyFriends()) {
  return partyMembers(world.bots).length > 0 || friends.length > 0;
}

// The ping that fits right now: help when you're low or swarmed, the monster you face, or here.
export function pingFor(world) {
  const b = world.body;
  const live = world.mobs.filter((m) => m.hp > 0 && !m.dying);
  const close = live.filter((m) => Math.abs(m.x - b.x) < 110 && Math.abs(m.y - b.y) < 70);
  if (world.char.hp < world.stats.maxHp * 0.35 || close.length >= 3) return { kind: 'help' };
  let mob = null;
  let best = Infinity;
  for (const m of live) {
    const dx = (m.x - b.x) * b.facing;
    const dy = Math.abs(m.y - b.y);
    if (dx < -20 || dx > 240 || dy > 90) continue;
    const score = Math.abs(dx) + dy * 2 - (m.def.boss ? 200 : 0);
    if (score < best) {
      best = score;
      mob = m;
    }
  }
  return mob ? { kind: 'attack', mob } : { kind: 'here' };
}

// Drops a ping. Yours (no `from`) is shared with friends online and heard by the party here.
// Returns the ping, or null while the last one is still too fresh.
export function dropPing(world, kind, { mob = null, x, y, from = null, name = null, map = world.map.id } = {}) {
  const mine = !from;
  world.pings ??= [];
  if (mine && world.now - (world.pingAt ?? -99) < PING_GAP) return null;
  const b = world.body;
  const p = { kind, mob, x: x ?? mob?.x ?? b.x, y: y ?? mob?.y ?? b.y, from: from ?? 'you', name: name ?? world.char.name, map, at: world.now, until: world.now + PING_LIFE };
  world.pings = world.pings.filter((q) => q.from !== p.from);
  world.pings.push(p);
  if (!mine) return p;
  world.pingAt = world.now;
  world.net?.ping?.(world, p);
  if (hasParty(world)) world.log(`[Party] ${world.char.name}: ${PINGS[kind].label}${mob ? ` (${mob.def.name})` : ''}`, PINGS[kind].color);
  else world.log('Pinged! (Party members see your pings.)', '#d4cbe8');
  heardPing(world, p);
  return p;
}

export function smartPing(world) {
  if (world.dead) return null;
  const { kind, mob } = pingFor(world);
  return dropPing(world, kind, { mob });
}

// The party here acts on a ping: all of them, though only one or two say so.
export function heardPing(world, p) {
  const rng = rngOf(world);
  const members = here(world);
  if (!members.length || p.map !== world.map.id) return [];
  // (A friend's "Here!" or "Help!" is for them to answer: your party takes their monster calls.)
  if (p.from !== 'you' && p.kind !== 'attack') return [];
  for (const bot of members) {
    const br = (bot.brain ??= { think: 0, goal: null, target: null });
    if (p.kind === 'attack' && p.mob && p.mob.hp > 0) {
      bot.helping = null;
      br.skip = null;
      br.target = p.mob;
      br.goal = null;
      br.path = null;
      br.think = Math.min(br.think ?? 0, 0.15);
      bot.pingFocus = { mob: p.mob, until: p.until };
    } else {
      bot.helping = world.now + (p.kind === 'help' ? 14 : 9);
      bot.pingSpot = p.kind === 'here' ? { x: p.x, y: p.y, until: bot.helping } : null;
      br.target = null;
      br.goal = null;
      br.path = null;
      br.think = Math.min(br.think ?? 0, 0.15);
    }
  }
  // The nearest one or two answer, a moment later.
  const talkers = [...members].sort((a, c) => Math.abs(a.body.x - p.x) - Math.abs(c.body.x - p.x)).slice(0, rng() < 0.35 ? 2 : 1);
  // (in her own words, data/adventurer-lines.js)
  const say = { attack: 'orderFocus', help: 'helpComing', here: 'orderRegroup' }[p.kind];
  talkers.forEach((bot, i) => queueSay(world, bot, say, 0.4 + i * 0.7 + rng() * 0.5));
  return members;
}

// ---------- Party chat and quick emotes ----------

function queueSay(world, bot, key, delay, vars = {}) {
  (world.groupSay ??= []).push({ bot, key, vars, at: world.now + delay });
}

// A party member says something, always in her own words (world/adventurers/talk.js ownLine):
// someone with no words of her own for it says nothing.
function sayNow(world, bot, key, vars, { prefix = '[Party] ', color = PARTY_COLOR } = {}) {
  const text = world.bots?.advSay?.(bot, key, vars);
  if (text && botChat(world, bot, text, { prefix, color, important: true, voiced: true })) return text;
  return null;
}

// You played an emote for the party (the quick bar): it shows over your head, friends online see
// it, and a party member here may answer in character.
export function partyEmote(world, e) {
  if (world.dead || world.fishing) return false;
  if (world.now - (world.partyEmoteAt ?? -99) < 1.5) return false;
  world.partyEmoteAt = world.now;
  world.emote = { face: e.face, t: 3 };
  if (e.pose && world.body.onGround && !world.pose && !(world.attackTimer > 0)) world.pose = { kind: e.pose, t: e.dur, dur: e.dur, since: world.now };
  world.net?.partyEmote?.(world, e.id, e.label);
  if (hasParty(world)) world.log(`[Party] ${world.char.name} · ${e.label}`, PARTY_COLOR);
  // (one of your companions answers it in kind, with her own move: world/companions/life.js)
  const rng = rngOf(world);
  const members = here(world).filter((b) => b.twin);
  if (members.length && rng() < 0.75) answerEmote(pick(members, rng), world, e.id);
  return true;
}

const ASKS = [
  [/\b(ready|go+|lets go|gogo)\b/i, 'askReady'],
  [/\b(wait|brb|sec|hold on)\b/i, 'askWait'],
  [/\b(ty|thanks|thank you|thx)\b/i, 'askThanks'],
  [/\b(gg|nice|good job|gj)\b/i, 'askGg'],
  [/\b(where|which way|lost)\b/i, 'askWhere'],
  [/\b(heal|pots?|potion|hp)\b/i, 'askHeal'],
];

// You said something in party chat: it goes to the party only (friends online in your party
// get it too), and someone here answers when it's something to answer.
export function partySay(world, words) {
  if (!hasParty(world)) {
    world.log("You're not in a party. (Tab switches back to everyone.)", '#ffb3c6');
    return false;
  }
  world.log(`[Party] ${world.char.name}: ${words}`, PARTY_COLOR);
  (world.bubbles ??= {}).player = { text: words, t: 4.5 };
  world.net?.partyChat?.(world, words);
  const rng = rngOf(world);
  const members = here(world);
  const named = members.find((b) => words.toLowerCase().includes(b.name.toLowerCase()));
  const hit = ASKS.find(([re]) => re.test(words));
  if (members.length && (hit || named)) {
    const bot = named ?? pick(members, rng);
    queueSay(world, bot, hit ? hit[1] : 'askName', 0.7 + rng(), { map: mapName(world.map.id) });
  }
  return true;
}

// ---------- Shared quest progress ----------

// A party member here gathered something one of your quests wants: they pass you one for it (up
// to what you still need).
export function shareGather(world, itemId, qty, byName) {
  const char = world.char;
  let short = 0;
  let qid = null;
  for (const [id, rec] of Object.entries(char.quests)) {
    if (rec.state !== 'active' || !QUESTS[id]) continue;
    const goal = QUESTS[id].objectives.find((o) => o.type === 'collect' && o.item === itemId);
    if (!goal) continue;
    const need = goal.count - countItem(char.inventory, itemId);
    if (need > short) {
      short = need;
      qid = id;
    }
  }
  const n = Math.min(qty, short);
  if (n <= 0 || !ITEMS[itemId]) return 0;
  addItem(char.inventory, itemId, n);
  const goal = QUESTS[qid].objectives.find((o) => o.type === 'collect' && o.item === itemId);
  (world.partyCredit ??= {})[`${qid}|${itemId}`] = { name: byName, at: world.now };
  world.log(`[Party] ${byName} found ${ITEMS[itemId].name} for ${QUESTS[qid].name}: ${Math.min(goal.count, countItem(char.inventory, itemId))}/${goal.count}`, PARTY_COLOR);
  return n;
}

// For the players with you: a member who gathers on your map shares it this way.
export function partyGathered(world, bot, itemId, qty = 1) {
  if (!bot.party || bot.map !== world.map.id) return 0;
  return shareGather(world, itemId, qty, bot.name);
}

// ---------- Each frame ----------

export function updateGrouping(world, dt) {
  const bots = world.bots;
  // Pings fade; a monster's ping goes with it.
  if (world.pings?.length) world.pings = world.pings.filter((p) => world.now < p.until && (!p.mob || p.mob.hp > 0 || world.now - p.at < 0.6));
  if (world.groupSay?.length) {
    const due = world.groupSay.filter((s) => world.now >= s.at);
    world.groupSay = world.groupSay.filter((s) => world.now < s.at);
    for (const s of due) if (s.bot.party) sayNow(world, s.bot, s.key, s.vars);
  }
  if (!bots) return;
  // A focus call holds until that monster is down (or the ping fades).
  for (const bot of partyMembers(bots)) {
    const f = bot.pingFocus;
    if (!f) continue;
    if (f.mob.hp <= 0 || world.now > f.until + 6) bot.pingFocus = null;
    else if (bot.brain && bot.brain.target !== f.mob) bot.brain.target = f.mob;
  }
  // Your own gathers reach friends online in your party.
  const g = world.lastGathered;
  if (g && g.at !== world.sharedGatherAt) {
    world.sharedGatherAt = g.at;
    world.net?.gathered?.(world, g.items);
  }
}

// Friends online reach the same code: their pings show (and your party takes their monster
// calls), and what they gather here counts for your quests.
setGroupHandler({
  ping(world, kind, o) {
    if (!PINGS[kind]) return;
    const p = dropPing(world, kind, o);
    if (p) heardPing(world, p);
  },
  label: (kind) => PINGS[kind]?.label,
  color: (kind) => PINGS[kind]?.color,
  gathered: (world, id, qty, name) => shareGather(world, id, qty, name),
});
