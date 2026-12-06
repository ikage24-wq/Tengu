// Orders for your companions (2026-12-06, the party remake: "light orders via the ping key").
// Tap V for a ping as ever (world/grouping.js: "Attack this!", "Help!", "Here!"); hold V and an arrow
// for an order (the wheel round your hero, ui/orders.js):
//   → Focus!     everyone on the monster you face (or the one you're fighting), till it's down;
//   ← Regroup!   everyone drops what they're doing and comes back to you;
//   ↓ Stay back  (holds till you say otherwise) they stay by you, fighting only what comes at you or
//                at them, nothing long or committed, no running off after a launch;
//   ↑ All out!   (holds till you say otherwise) every skill they have, held full, each on her own
//                monster, ranged ones in close, never careful.
// The same order again sets them back to their own way. Your companions answer in their own words
// (data/adventurer-lines.js). Friends online play themselves: orders are for your companions.
import { partyMembers } from './party.js';
import { dropPing, pingFor } from './grouping.js';
import { focusOf, callout } from './botfight.js';

export const ORDERS = {
  allout: { label: 'All out!', color: '#ffa04d', dark: '#c9621a', icon: 'flame', key: 'ArrowUp', stance: true },
  back: { label: 'Stay back', color: '#5fb8ff', dark: '#2f78c0', icon: 'shield', key: 'ArrowDown', stance: true },
  regroup: { label: 'Regroup!', color: '#7ed6a0', dark: '#2f9a5e', icon: 'friends', key: 'ArrowLeft' },
  focus: { label: 'Focus!', color: '#ff6b8a', dark: '#c23d5e', icon: 'sight', key: 'ArrowRight' },
};
export const ORDER_BY_KEY = Object.fromEntries(Object.entries(ORDERS).map(([k, o]) => [o.key, k]));
const REGROUP_FOR = 6;

// The stance your companions hold now ('allout', 'back'), or null (their own way).
export const stanceOf = (world) => world.order?.kind ?? null;
// The one a companion of yours is under (only yours: someone out hunting on her own isn't).
export const stanceFor = (bot, world) => (bot.party ? stanceOf(world) : null);
// Whether she's on her way back to you after a Regroup!
export const regrouping = (bot, world) => Boolean(bot.party && bot.regroup && world.now < bot.regroup.until);

// One of them says so, in her own words.
function answer(world, kind) {
  const here = partyMembers(world.bots).filter((b) => b.map === world.map.id && b.body && !b.down);
  const rng = world.bots?.rng ?? Math.random;
  const who = here[Math.floor(rng() * here.length)];
  if (who) callout(world, who, kind);
}

// Gives an order. Returns what was given (the order's key), or null if there was nothing to give it to.
export function giveOrder(world, kind) {
  if (world.dead || !ORDERS[kind]) return null;
  const here = partyMembers(world.bots).filter((b) => b.map === world.map.id && b.body && !b.away);
  if (!here.length) {
    world.log('Orders are for your companions: there are none with you.', '#d4cbe8');
    return null;
  }
  const o = ORDERS[kind];
  world.orderPop = { kind, at: world.now, off: false };
  if (kind === 'focus') {
    const mob = pingFor(world).mob ?? focusOf(world) ?? nearestTo(world);
    if (!mob) {
      world.log('Nothing to focus on here.', '#d4cbe8');
      return null;
    }
    // (A ping on it, the way "Attack this!" always was: your friends online see it too.)
    world.pingAt = -99;
    dropPing(world, 'attack', { mob });
    answer(world, 'orderFocus');
    return kind;
  }
  if (kind === 'regroup') {
    for (const b of here) {
      b.regroup = { until: world.now + REGROUP_FOR };
      b.pingFocus = null;
      if (b.brain) Object.assign(b.brain, { target: null, goal: null, path: null, think: 0 });
    }
    world.log(`[Party] ${world.char.name}: ${o.label}`, o.color);
    answer(world, 'orderRegroup');
    return kind;
  }
  // A stance: on, or (the same again) off.
  const off = world.order?.kind === kind;
  world.order = off ? null : { kind, at: world.now };
  world.orderPop.off = off;
  world.log(`[Party] ${world.char.name}: ${off ? 'As you were.' : o.label}`, o.color);
  answer(world, off ? 'orderEasy' : kind === 'allout' ? 'orderAll' : 'orderBack');
  return kind;
}

function nearestTo(world) {
  const b = world.body;
  return world.mobs.filter((m) => m.hp > 0 && !m.dying && Math.abs(m.x - b.x) < 320 && Math.abs(m.y - b.y) < 120).sort((a, c) => Math.abs(a.x - b.x) - Math.abs(c.x - b.x))[0] ?? null;
}

// Under Stay back: whether a monster is hers to fight: it's at you, or it's after her (swinging at
// her, chasing her, her the one it hates most), not just one she happens to be standing by.
export function closeIn(world, bot, m) {
  const you = world.body;
  if (Math.abs(m.x - you.x) < 150 && Math.abs(m.y - you.y) < 90) return true;
  const near = Math.abs(m.x - bot.body.x) < 90 && Math.abs(m.y - bot.body.y) < 60;
  return near && (m.swingAt === bot.id || m.target === bot.id || topOf(m, world.now) === bot.id);
}
function topOf(m, now) {
  if (m.taunt && m.taunt.until > now && m.taunt.id) return m.taunt.id;
  let best = null;
  for (const [id, v] of Object.entries(m.threat ?? {})) if (!best || v > best.v) best = { id, v };
  return best?.id ?? null;
}
