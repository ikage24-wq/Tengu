// What a companion learns, and keeps (2026-12-06, the party remake: "a huge brain that can adapt").
// It all lives on the adventurer herself (world/adventurers: her `know`, saved with the guild), so
// what she learns beside you she still knows next run, next week; she learns her own way (her
// traits, data/adventurers.js), and what she knows is hers, not the party's.
//
//   A boss's moves, one by one: every one she sees land teaches her a little, one that hits her
//     teaches her more. A move she knows she sees coming the moment it's cast; one she's new to she
//     may miss till it's nearly on her (or misread it and be late). Her overall feel for a boss (its
//     mastery, world/adventurers/learn.js, which her life off the screen grows too) helps with every
//     one of its moves, and every fight she sees out, won or wiped, adds to it.
//   You: whether you catch the monsters she sends up for you (she passes more to someone who
//     catches, less to someone who never does), and how much you get hurt (a healer who's seen you
//     take a beating keeps you topped up sooner).
//   What works: each hotbar skill, by what it was used on (a boss, a pack, one monster), scored by
//     the damage it did; she reaches for what's worked for her.
//   In a fight going badly: hit again and again in a few seconds, she gets careful (eyes up, nothing
//     long and committed) till she's been left alone a while.
import { ADVENTURER_BY_ID } from '../../data/adventurers.js';
import { bossKnow, learnBoss } from '../adventurers/learn.js';
import { react, shared } from './life.js';

const between = (a, b, rng) => a + rng() * (b - a);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const traitsOf = (bot) => ADVENTURER_BY_ID[bot.adv]?.traits ?? { bravery: 0.5, drive: 0.5, patience: 0.5, pride: 0.5, warmth: 0.5, curiosity: 0.5 };

// Her mind: the adventurer's own (the guild's, saved), or one of her own when there's no guild
// (a test room).
export function mindOf(bot, world) {
  const s = world.guild?.adv?.[bot.adv] ?? world.bots?.guild?.adv?.[bot.adv];
  if (s) return s;
  return (bot.mind ??= { id: bot.adv, know: { boss: {}, value: {}, map: {}, tactics: 0, taught: 0 } });
}
const youOf = (s) => (s.know.you ??= { catches: 0.5, passes: 0, hurt: 0.2 });
const stateOf = (bot) => (bot.lessons ??= { zones: new WeakMap(), hits: [], hpWas: null, youWas: null, fight: null, trial: null, pass: null, youLost: 0, youT: 0 });

// The boss behind a warning, and the move's own name (the cast's, world/bossfight.js; a field
// boss's warnings by their look).
const bossOf = (z) => (z.from?.def?.boss ? z.from : null);
export const moveOf = (z) => z.cast ?? z.look ?? z.fx ?? z.kind;

// How well she knows this warning's move (0..1): her feel for its boss and her times seeing it.
export function moveKnow(bot, world, z) {
  const m = bossOf(z);
  if (!m) return 1;
  const k = bossKnow(mindOf(bot, world), m.def.id);
  const c = k.casts?.[moveOf(z)];
  const seen = c ? c.seen + c.hit * 2 : 0;
  return clamp(k.mastery * 0.45 + (1 - Math.exp(-seen / 2)) * 0.8);
}

// How well she reads what's coming (0.6-0.95), her own eye: patient ones watch, driven ones keep
// their eyes up.
export function readOf(bot) {
  const t = ADVENTURER_BY_ID[bot.adv]?.traits;
  if (!t) return 0.8;
  return Math.min(0.95, 0.6 + t.patience * 0.22 + t.drive * 0.13);
}

// Whether she's getting careful (hit again and again just now): a few seconds of eyes up.
export function careful(bot, world) {
  const L = bot.lessons;
  return Boolean(L && L.carefulTill > world.now);
}

// How likely she reads a warning right: her own eye, made better by knowing the move, and by being
// careful.
export function readFor(bot, world, z) {
  const fresh = readOf(bot) * 0.6;
  return Math.min(0.97, fresh + (0.97 - fresh) * moveKnow(bot, world, z) + (careful(bot, world) ? 0.1 : 0));
}

// Whether she's noticed a dungeon warning yet. Read, she sees it a human beat after it's cast (a
// longer beat for a move she's new to); misread, only when it's nearly on her. A pool still lying
// there she can always see.
export function sees(bot, world, z, rng = Math.random) {
  if (z.hit || !bossOf(z)) return true;
  const L = stateOf(bot);
  let at = L.zones.get(z);
  if (at == null) {
    // (Timed from when it was cast, whenever she first looks: a warning she's not in yet is one she's
    // watching too, so she won't walk into one she's read.)
    const know = moveKnow(bot, world, z);
    const born = world.now - z.t;
    at = rng() < readFor(bot, world, z)
      ? born + Math.min(z.warn * 0.6, between(0.18, 0.35, rng) + (1 - know) * between(0.15, 0.6, rng))
      : born + Math.max(0, z.warn - between(-0.05, 0.2, rng));
    L.zones.set(z, at);
  }
  return world.now >= at;
}

// A boss's move landing with her in the room (world/dungeon.js and the field bosses' zones): seen,
// and if it caught her, felt.
// (Only what can be got out of: not a marker on someone, a shared hit or one on everyone. A move that lays
// several at once is one sighting, `castAt`.)
const MARKED = new Set(['raid', 'spread', 'stack', 'buster', 'tower', 'lane', 'mark']);
export function landed(bot, world, z, onHer) {
  const m = bossOf(z);
  if (!m || bot.down || z.target || MARKED.has(z.kind)) return;
  const s = mindOf(bot, world);
  const k = bossKnow(s, m.def.id);
  const c = ((k.casts ??= {})[moveOf(z)] ??= { seen: 0, hit: 0 });
  const L = stateOf(bot);
  const once = `${moveOf(z)}@${z.castAt ?? world.now.toFixed(2)}`;
  const was = (L.seenCasts ??= new Map()).get(once);
  if (!was) {
    // (The last time it came: got out of clean or not. A move that's caught her twice, now cleared
    // three times running, is one she's learned, and hers to tell you about.)
    const last = (L.lastCast ??= {})[moveOf(z)];
    if (last) {
      c.clean = last.hit ? 0 : (c.clean ?? 0) + 1;
      if (!c.told && c.hit >= 2 && c.clean >= 3) {
        c.told = true;
        shared(bot, world, 'learned', { move: moveOf(z), boss: m.def.name }, { feel: 0.5, sal: 0.5 });
      }
    }
    c.seen += 1;
    L.seenCasts.set(once, { hit: false });
    L.lastCast[moveOf(z)] = L.seenCasts.get(once);
    if (L.seenCasts.size > 40) L.seenCasts.delete(L.seenCasts.keys().next().value);
  }
  const it = L.seenCasts.get(once);
  if (onHer && !it.hit) {
    c.hit += 1;
    it.hit = true;
  }
  if (!L.fight || L.fight.m !== m) L.fight = { m, wipes: world.dungeon?.wipes ?? 0 };
}

// Each tick, the lessons that come with time: a boss fight seen out, a pass to you caught or not,
// how much you got hurt in a fight, her own hits (careful), a skill's damage counted up.
export function tickLessons(bot, world, w, dt) {
  const L = stateOf(bot);
  const s = mindOf(bot, world);
  const now = world.now;
  // A boss fight over: won (the boss down) or wiped. Either way she knows it better.
  if (L.fight) {
    const { m, wipes } = L.fight;
    const wiped = (world.dungeon?.wipes ?? 0) > wipes;
    if (m.hp <= 0 || wiped) {
      const roles = Object.values(world.dungeon?.roles ?? {});
      if (bot.adv) learnBoss(s, m.def.id, { won: !wiped, healer: roles.includes('healer'), tank: roles.includes('tank'), withYou: Boolean(bot.party) });
      // (won with you: joy on her face, and a cheer once she's free)
      if (!wiped) react(bot, world, 'win');
      L.fight = null;
    } else if (!world.mobs.includes(m)) L.fight = null;
  }
  // Her own hits: three in a few seconds, or a big piece of her HP, and she gets careful.
  const hp = bot.hp ?? 0;
  if (L.hpWas != null && hp < L.hpWas && !bot.down) L.hits.push({ at: now, lost: (L.hpWas - hp) / Math.max(1, bot.stats?.maxHp ?? 1) });
  L.hpWas = hp;
  L.hits = L.hits.filter((h) => now - h.at < 8);
  if (L.hits.length >= 3 || L.hits.reduce((a, h) => a + h.lost, 0) >= 0.4) {
    // (A patient one stays careful longer; a brave one shakes it off sooner.)
    const t = traitsOf(bot);
    L.carefulTill = now + 5 + t.patience * 4 - t.bravery * 2;
  }
  // A pass to you: caught (you hit it while it's up there) or let fall.
  if (L.pass) {
    const lift = L.pass.m.lift;
    const caught = lift && lift.by === 'you' && lift.chain >= 1;
    if (caught || now - L.pass.at > 1.4 || L.pass.m.hp <= 0) {
      const y = youOf(s);
      if (L.pass.m.hp > 0 || caught) {
        y.catches += ((caught ? 1 : 0) - y.catches) * 0.3;
        y.passes += 1;
      }
      L.pass = null;
    }
  }
  // How much you get hurt in a fight, folded in every ten seconds of fighting beside her.
  if (bot.party && world.char && !world.dead) {
    const yhp = world.char.hp;
    const fight = world.mobs.some((m) => m.hp > 0 && Math.abs(m.x - world.body.x) < 260 && Math.abs(m.y - world.body.y) < 120);
    if (fight) {
      if (L.youWas != null && yhp < L.youWas) L.youLost += (L.youWas - yhp) / Math.max(1, world.stats?.maxHp ?? 1);
      L.youT += dt;
      if (L.youT >= 10) {
        const y = youOf(s);
        y.hurt += (L.youLost - y.hurt) * 0.35;
        L.youLost = 0;
        L.youT = 0;
      }
    }
    L.youWas = yhp;
  }
  // A skill's try, scored once its damage is in.
  const T = L.trial;
  if (T && now - T.at > T.span) {
    const dealt = (w?.ally?.dealt ?? 0) - T.dealt0;
    const sk = (s.know.skill ??= {});
    const was = sk[T.key];
    sk[T.key] = was == null ? dealt : was + (dealt - was) * 0.3;
    L.trial = null;
  }
}

// A pass she's just sent up for you (world/companions/brain.js): watched for a catch.
export function passed(bot, m, now) {
  stateOf(bot).pass = { m, at: now };
}
// How often she passes to you: more to someone who catches them.
export function passOdds(bot, world) {
  const y = youOf(mindOf(bot, world));
  return clamp(0.35 + y.catches * 1.3, 0.15, 1.6);
}
// How hurt you have to be before her heal is for you: sooner for someone who's often in trouble.
export function healYouAt(bot, world, base) {
  const y = youOf(mindOf(bot, world));
  return Math.min(0.8, base + clamp(y.hurt / 0.5) * 0.2);
}

// What a skill's used on, for what's worked where.
export const useOn = (f) => (f.boss ? 'boss' : f.pack >= 3 ? 'pack' : 'one');
// A skill pressed: its damage counted over the next while (`span`, s).
export function tried(bot, w, id, f, span) {
  stateOf(bot).trial = { key: `${id}:${useOn(f)}`, at: w.now, span: span + 1.2, dealt0: w.ally?.dealt ?? 0 };
}
// How much she likes a skill for this (0.6-1.4): its damage there against her other skills'.
export function worked(bot, world, id, f) {
  const sk = mindOf(bot, world).know.skill;
  if (!sk) return 1;
  const v = sk[`${id}:${useOn(f)}`];
  if (v == null) return 1;
  const all = Object.entries(sk).filter(([k]) => k.endsWith(`:${useOn(f)}`)).map(([, x]) => x);
  const mean = all.reduce((a, x) => a + x, 0) / all.length;
  return mean > 0 ? clamp(0.6 + 0.4 * (v / mean), 0.6, 1.4) : 1;
}
