// The townspeople's brain (docs/design/town-life.md; data/townlife/). Every person in a town lives their own day:
// needs that drift with the game's hours (energy, hunger, company, fun, comfort, wanting to work), a personality and
// likes, bonds with each other, a memory of you; every time they finish something they weigh everything they could
// do right now and pick what suits them, and walk there along the lane at their own pace. Anyone can do anything.
//
//   startTownLife(world)          on arriving on a map (sets everyone where they'd be by now)
//   tickTownLife(world, dt)       each tick, on the map you're on (paused while a scene plays)
//   ringBell(world, id)           you rang a keeper's bell at their post: they come
//   townYouDid(world, kind)       something you did that they see (a level, an outfit, swinging a weapon)
//   LIVE                          the residents' state for their renderer (render/townlife.js act 'life')
//
// Named townsfolk (data/npcs.js) are moved by their map entry (`n.x`, `n.life`, `n.inside`, `n.away`), so talking,
// quest markers and scenes follow them without knowing about it. Runs only when `world.lifeOn` (the game and the
// stage pages set it): tests stay still unless they ask for it, with their own clock (`world.lifeClock`).
import { TOWN_LIFE } from '../../data/townlife/sprout.js';
import { TOPICS, PAIRS, MUTTER, TO_YOU, pairKey } from '../../data/townlife/lines.js';
import { VOICES, GOSSIP, MORE_TOPICS } from '../../data/townlife/voices.js';
import { NPCS } from '../../data/npcs.js';
import { groundAt } from '../physics.js';
import { gameHour, DAY_MINUTES } from '../daytime.js';
import { easedPace } from '../pace.js';

// Game hours that pass in a real second.
export const HOUR_PER_SEC = 24 / (DAY_MINUTES * 60);
// What a resident's renderer reads (render/townlife.js), by brain id.
export const LIVE = new Map();
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (u) => u * u * (3 - 2 * u);

function rngOf(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (list, r) => list[Math.floor(r() * list.length) % list.length];
// A line nobody has said lately: each person remembers their last fifty, the town its last two hundred, and a line is
// only picked again once both have moved on (so you hear something new for a long, long while).
function fresh(L, P, list) {
  if (!list?.length) return null;
  const mine = (P.recent ??= []);
  const town = (L.recent ??= []);
  const ok = list.filter((l) => !mine.includes(l) && !town.includes(l));
  const pool = ok.length ? ok : list.filter((l) => !mine.includes(l));
  const line = pick(pool.length ? pool : list, L.r);
  mine.push(line);
  town.push(line);
  if (mine.length > 50) mine.shift();
  if (town.length > 200) town.shift();
  return line;
}
const hourNow = (world) => (world.lifeClock ? world.lifeClock() : gameHour((world.dayClock ?? (() => new Date()))()));
// Within an hour window [a, b) that may wrap past midnight.
const within = (h, a, b) => (a <= b ? h >= a && h < b : h >= a || h < b);
const timeWord = (h) => (h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 17 ? 'afternoon' : h >= 17 && h < 22 ? 'evening' : 'night');

// ---------- Setting up ----------
function newPerson(id, def, r) {
  return {
    id, def, x: 0, facing: 1, speed: 0, walkTo: null, inside: false, away: false,
    act: { kind: 'idle', until: 0, t: 0 },
    // (each starts the day a little different)
    needs: { energy: 0.2 + r() * 0.2, hunger: 0.2 + r() * 0.3, social: 0.3 + r() * 0.3, fun: 0.3 + r() * 0.3, comfort: 0.2 + r() * 0.2, duty: 0.4 },
    mood: 0.6, say: null, saidAt: -99, muttered: -99,
    mem: { youMet: false, greetedAt: -999, youTalks: 0, lastWith: null, outfit: null },
  };
}
export function startTownLife(world) {
  const map = world.map;
  const data = TOWN_LIFE[map?.id];
  if (!data || !world.lifeOn) {
    world.town = null;
    return;
  }
  // (the map's own entries start from their posts: a world before this one may have left them anywhere)
  for (const n of map.npcs ?? []) if (n.post != null) n.x = n.post;
  const all = (world.towns ??= {});
  let L = all[map.id];
  if (!L) {
    const r = rngOf(map.id.length * 7919 + 17);
    L = all[map.id] = { id: map.id, data, r, people: {}, convos: [], lastHour: null };
    for (const [id, def] of Object.entries(data.people)) {
      const P = (L.people[id] = newPerson(id, def, r));
      P.x = map.npcs.find((n) => n.id === id)?.x ?? def.job?.at ?? def.home?.door ?? def.home?.road ?? map.width / 2;
      if (def.who === 'npc') P.post = P.x;
    }
  }
  world.town = L;
  // Everyone where they'd be by now: their choice at this hour, already there.
  const h = hourNow(world);
  for (const P of Object.values(L.people)) {
    P.walkTo = null;
    P.speed = 0;
    P.partner = null;
    decide(world, L, P, h, { settle: true });
    bind(world, L, P);
  }
  L.lastHour = h;
}

// ---------- Each tick ----------
export function tickTownLife(world, dt) {
  // (switched on after the map loaded, as the game does: start now)
  if (world.lifeOn && TOWN_LIFE[world.map?.id] && world.town?.id !== world.map.id) startTownLife(world);
  const L = world.town;
  if (!L || !world.lifeOn || L.id !== world.map.id) return;
  // (A scene has the stage: the brain waits.)
  if (world.scene) return;
  const h = hourNow(world);
  const dh = dt * HOUR_PER_SEC;
  const now = world.now;
  const rain = world.weather === 'rain' || world.weather === 'snow';
  if (rain && !L.wasRain) for (const P of Object.values(L.people)) if (!P.inside && !P.away && !sheltered(L, P)) interrupt(world, L, P, 'shelter');
  L.wasRain = rain;
  for (const P of Object.values(L.people)) {
    P.moved = 0;
    drift(P, dh, h);
    // (Bound to the post until a story says otherwise: Pip.)
    if (P.inside || P.away) {
      // asleep: up when their night is over and they're rested (or past their hour anyway); out of the door with a
      // stretch and a yawn
      if (P.act.kind === 'sleep' ? bedtime(P.def.traits, h, P.def.kid) === 0 && (P.needs.energy < 0.35 || bedtime(P.def.traits, (h + 22) % 24, P.def.kid) === 0) : now >= P.act.until) {
        const wasSleep = P.act.kind === 'sleep';
        decide(world, L, P, h);
        if (wasSleep && !P.inside && !P.away) {
          P.act.gesture = { pose: 'afkwake', t: now, dur: 1.2 };
          if (L.r() < 0.6) say(world, P, pick(MUTTER.wake, L.r), 2.4);
        }
      }
    } else if (P.walkTo != null) walk(world, L, P, dt);
    else if (P.act.kind === 'chat') tickChat(world, L, P, now);
    else if (now >= P.act.until) decide(world, L, P, h);
    else tickAct(world, L, P, now, h);
    noticeYou(world, L, P, now, h);
    greetAdventurers(world, L, P, now);
    if (P.say && now > P.say.until) P.say = null;
    bind(world, L, P);
  }
  // The windmill rope: who's on it, pulling (the sails turn with them: render/sproutvillage/, map.svHeave).
  const rope = L.data.places.windmillRope;
  if (rope) {
    const on = Object.values(L.people).filter((P) => !P.inside && !P.away && P.walkTo == null && (P.act.kind === 'heave' || P.act.kind === 'help') && Math.abs(P.x - rope.x) < 40);
    const c = ((now % 2.6) + 2.6) % 2.6;
    const st = (world.map.svHeave ??= { angle: 0, count: 0, lead: null });
    st.count = on.length;
    st.lead = on.length ? Math.min(...on.map((P) => P.x)) : null;
    st.pulling = on.length > 0 && c < 1;
    // (each heave turns the sails a notch, eased in and out over the pull; a bigger team, a bigger notch)
    if (st.pulling) st.angle += dt * 0.24 * Math.sin(Math.min(1, c) * Math.PI) * (Math.PI / 2) * Math.min(1.4, 0.6 + on.length * 0.25);
  }
  L.lastHour = h;
}

// Needs drift by the game hour, by who they are.
function drift(P, dh, h) {
  const n = P.needs;
  const t = P.def.traits;
  const k = P.act.kind;
  const at = P.walkTo == null;
  // (what they're doing meets its need quickly: a meal of half a minute or so fills them; the rest creeps up by
  // the hour, by who they are)
  const FUN = ['play', 'dance', 'fish', 'gacha', 'watch', 'trip', 'shop', 'archery', 'read', 'feed', 'help', 'visit', 'cook'];
  n.energy = clamp01(n.energy + (k === 'sleep' ? -0.32 : k === 'nap' && at ? -2.4 : k === 'sit' && at ? -0.4 : 0.055) * dh);
  n.hunger = clamp01(n.hunger + (k === 'eat' && at ? -7 : k === 'cook' && at ? -4 : k === 'sleep' ? 0.015 : 0.085 * (0.6 + t.appetite * 0.8)) * dh);
  n.social = clamp01(n.social + (k === 'chat' || k === 'visit' ? -5 : k === 'dance' && at ? -2 : k === 'sleep' ? 0 : 0.05 * (0.4 + t.social)) * dh);
  n.fun = clamp01(n.fun + (FUN.includes(k) && at ? -4.5 : k === 'work' || k === 'heave' ? 0.1 : 0.045) * dh);
  n.comfort = clamp01(n.comfort + ((k === 'sit' || k === 'nap' || k === 'eat') && at ? -4 : k === 'sleep' ? -0.3 : P.walkTo != null ? 0.07 : 0.04) * dh);
  const job = P.def.job;
  const onShift = job && job.from != null && within(h, job.from, job.to);
  const working = ['work', 'heave', 'mail', 'lamps'].includes(k);
  n.duty = clamp01(n.duty + (working ? -2 : onShift ? 0.3 * (0.4 + t.diligence) : -0.1) * dh);
  P.mood = clamp01(0.75 - (n.hunger + n.energy + n.social + n.comfort) * 0.12 + t.cheer * 0.25);
}

// ---------- Choosing ----------
// How sleepy the hour makes them, by their rhythm: an early bird is in bed by nine and up at five, a night owl up
// past one and abed till nine.
function bedtime(t, h, kid = false) {
  const sleepAt = kid ? 19.5 + t.rhythm * 1.2 : 21 + t.rhythm * 4.5;
  const wakeAt = 5 + t.rhythm * 4;
  const hh = h < 12 ? h + 24 : h;
  if (hh >= sleepAt && hh < wakeAt + 24) return 1;
  if (hh >= sleepAt - 1.5 && hh < sleepAt) return (hh - (sleepAt - 1.5)) / 1.5;
  return 0;
}
const placeOf = (L, id) => L.data.places[id];
const freeSeat = (L, P, place) => {
  const pl = typeof place === 'string' ? placeOf(L, place) : place;
  const taken = Object.values(L.people).filter((q) => q !== P && !q.inside && !q.away).map((q) => q.walkTo ?? q.x);
  return (pl.seats ?? pl.spots ?? [pl.x]).find((x) => taken.every((t) => Math.abs(t - x) > 16)) ?? null;
};
const near = (a, b, d) => Math.abs(a - b) < d;
const awake = (q) => !q.inside && !q.away && q.act.kind !== 'sleep';

// Every option they have now, scored.
function options(world, L, P, h) {
  const t = P.def.traits;
  const n = P.needs;
  const likes = P.def.likes ?? {};
  const like = (k) => (likes.acts ?? []).includes(k) ? 0.45 : 0;
  const job = P.def.job;
  const wind = Boolean(world.char?.windBack);
  const day = h >= 7 && h < 19;
  const evening = h >= 17 && h < 23;
  const out = [];
  const add = (kind, score, opts = {}) => score > 0 && out.push({ kind, score, ...opts });
  const sleepy = bedtime(t, h, P.def.kid);
  add('sleep', sleepy * 3 + n.energy * n.energy * 2.2 - (job && job.from != null && within(h, job.from, job.to) ? 1.2 : 0));
  // work: their post, or their moving job
  if (job) {
    const shift = job.from != null ? within(h, job.from, job.to) : false;
    if (job.kind === 'lamps') add('lamps', (within(h, 18, 19.5) && !L.lampsLit) || (within(h, 5.5, 7) && L.lampsLit) ? 6 : 0);
    else if (job.kind === 'mail') add('mail', shift && !L.mailDone ? 2 + n.duty : 0);
    else if (job.kind === 'heave') add(wind ? 'help' : 'heave', shift && !wind ? 1.4 + n.duty * 1.5 * t.diligence : 0);
    else add('work', shift ? 1.3 + n.duty * 1.6 * t.diligence : 0);
  }
  add('eat', n.hunger * n.hunger * 3.2 + (h >= 11.5 && h < 13.5 ? 0.5 : 0));
  add('cook', n.hunger * 1.2 * (like('cook') ? 1.4 : 0.6) * (day ? 1 : 0.3));
  // (on shift, they keep their chats for their breaks)
  const busy = job && job.from != null && within(h, job.from, job.to) ? 0.4 : 1;
  // company: a friend who's out and about
  const friends = Object.values(L.people).filter((q) => q !== P && awake(q) && q.walkTo == null && q.act.kind !== 'chat' && !q.partner && (P.def.bonds?.[q.id] ?? 0) > 0.25);
  if (friends.length) {
    const f = friends.sort((a, b) => (P.def.bonds?.[b.id] ?? 0) - (P.def.bonds?.[a.id] ?? 0) + (Math.abs(a.x - P.x) - Math.abs(b.x - P.x)) * 0.0004)[0];
    add('chat', (Math.pow(n.social, 1.3) * 2.2 * (0.4 + t.social) + (P.def.bonds?.[f.id] ?? 0) * 0.5 + like('chat')) * busy, { with: f.id });
  }
  // a friend already chatting with someone: wander over and join in (a little group)
  const talking = Object.values(L.people).find((q) => q !== P && awake(q) && q.act.kind === 'chat' && q.act.convo && (P.def.bonds?.[q.id] ?? 0) > 0.3 && Math.abs(q.x - P.x) < 500);
  if (talking) add('join', (n.social * 1.6 * (0.3 + t.social) + like('chat') * 0.5) * busy, { with: talking.id });
  // a friend at home, awake: knock on their door
  const home = Object.values(L.people).find((q) => q !== P && q.inside && q.act.kind !== 'sleep' && q.def.home?.door != null && (P.def.bonds?.[q.id] ?? 0) > 0.4);
  if (home) add('visit', n.social * 0.9 * t.social, { with: home.id });
  add('sit', n.comfort * n.comfort * 1.8 + n.energy * 0.6 + like('sit'));
  add('nap', day && h >= 12 && h < 17 ? n.energy * 1.4 * (like('nap') ? 1.5 : 0.6) * (0.5 + t.outdoorsy) : 0);
  add('shop', n.fun * 0.6 * (0.4 + t.curiosity) + like('shop') + like('style') * 0.5);
  add('gacha', n.fun * 0.4 + like('gacha'));
  add('read', n.fun * 0.4 * (0.5 + t.curiosity) + like('read'));
  add('play', P.def.kid ? n.fun * 2 + 0.6 : n.fun * 0.25 * t.cheer);
  add('fish', n.fun * (like('fish') ? 1.4 : 0.25) * (day ? 1 : 0.4));
  add('watch', n.fun * 0.6 * (0.3 + t.curiosity) + like('watch'));
  add('archery', n.fun * (like('archery') ? 1.3 : 0.12) * (day ? 1 : 0));
  add('feed', (like('feed') || like('animals') ? 0.8 : 0.1) * n.fun * (day ? 1 : 0));
  add('help', !wind && day ? (like('help') ? 0.7 : 0.15) * (0.3 + t.brave) : 0);
  add('dance', evening && P.mood > 0.55 ? n.fun * 1.2 * t.cheer + like('dance') : 0);
  // (no strolling about for nothing, 2026-12-02, the player: "they shouldnt roam without reason ... let them go shop
  // etc": every walk is for something)
  add('shop', 0.18 + n.hunger * 0.25 + like('shop') * 0.4, { errand: true });
  add('trip', day && !P.def.kid ? n.fun * 0.5 * t.outdoorsy * (1 - t.homebody) + like('trip') : 0);
  add('home', evening ? t.homebody * 0.6 + sleepy * 0.5 : 0);
  return out;
}

// The important people (the named townsfolk: Mira, the shopkeepers, the teachers) live their whole day on their own
// spot, so you always find them where you expect (2026-12-02, the player: "important npcs shouldn't move, they should
// do ur life on ur own spot"): they eat there, sit down, read, doze off on their stool at night, chat with whoever
// comes by, and greet you, but never walk away. The residents roam the town.
const IN_PLACE = new Set(['work', 'eat', 'sit', 'nap', 'sleep', 'read', 'chat', 'idle']);
const staysPut = (P) => P.def.who === 'npc';
export function decide(world, L, P, h = hourNow(world), { settle = false } = {}) {
  const def = P.def;
  P.partner = null;
  if (staysPut(P)) return decideInPlace(world, L, P, h, settle);
  // Away on her rounds (Malvina): out along a road and back when they're done.
  const round = (def.away ?? []).find(([a, b]) => within(h, a, b));
  if (round) return go(world, L, P, 'away', { road: round[2], until: hoursUntil(h, round[1]) }, settle);
  // Bound to the shop until her story frees her (Pip): she works, or sleeps.
  const bound = def.bound && world.char?.quests?.[def.bound.quest]?.state !== def.bound.until;
  let list = options(world, L, P, h);
  if (bound) list = list.filter((o) => ['work', 'sleep', 'eat', 'chat'].includes(o.kind)).map((o) => (o.kind === 'eat' || o.kind === 'chat' ? { ...o, atPost: true } : o));
  // the best few, picked with a little weight (so nobody is a clock)
  list.sort((a, b) => b.score - a.score);
  const top = list.slice(0, 3).map((o) => ({ ...o, w: o.score * (0.75 + L.r() * 0.5) }));
  top.sort((a, b) => b.w - a.w);
  for (const o of top) if (go(world, L, P, o.kind, o, settle)) return true;
  // nothing they can do just now: they stay where they are a moment and look about, then think again
  P.act = { kind: 'idle', t: world.now, until: world.now + 4 + L.r() * 6, pose: 'idle', gesture: { pose: 'lookaround', t: world.now, dur: 1.4 } };
  return true;
}
function decideInPlace(world, L, P, h, settle) {
  const list = options(world, L, P, h)
    .filter((o) => IN_PLACE.has(o.kind))
    // (a chat only with a friend who has come close: they never go to anyone)
    .filter((o) => o.kind !== 'chat' || (L.people[o.with] && Math.abs(L.people[o.with].x - P.x) < 70));
  // (Pip, bound to her counter until her quest, still eats and dozes there; nobody else's rules change)
  list.sort((a, b) => b.score - a.score);
  const top = list.slice(0, 3).map((o) => ({ ...o, w: o.score * (0.75 + L.r() * 0.5) }));
  top.sort((a, b) => b.w - a.w);
  const now = world.now;
  const o = top[0] ?? { kind: 'work' };
  P.x = P.post ?? P.x;
  P.walkTo = null;
  P.inside = false;
  P.away = false;
  if (o.kind === 'chat') {
    const q = L.people[o.with];
    if (q && awake(q) && !q.partner) {
      q.walkTo = null;
      startChat(world, L, P, q);
      return true;
    }
  }
  const POSE = { work: 'idle', eat: 'idle', sit: 'sit', nap: 'nap', sleep: 'nap', read: 'read', idle: 'idle' };
  const kind = o.kind === 'chat' ? 'work' : o.kind;
  P.act = { kind, t: now, until: now + (kind === 'sleep' ? 40 + L.r() * 40 : secs(L, kind === 'sleep' ? 'nap' : kind)), pose: POSE[kind] ?? 'idle', prop: kind === 'eat' ? 'bread' : kind === 'read' ? 'book' : null, job: P.def.job?.kind };
  P.mutterKey = MUTTER_OF[kind] ?? kind;
  if (L.r() < 0.06 && !settle) mutter(world, L, P, now, true);
  return true;
}
const hoursUntil = (h, end) => {
  let d = end - h;
  if (d <= 0) d += 24;
  return d;
};

// ---------- Doing ----------
// How long things take, in real seconds.
const SECS = { work: [60, 140], eat: [25, 45], cook: [30, 50], chat: [14, 28], sit: [30, 80], nap: [60, 140], shop: [12, 24], gacha: [8, 14], read: [12, 24], play: [30, 60], fish: [40, 90], watch: [18, 40], archery: [30, 70], feed: [25, 45], help: [30, 60], heave: [60, 140], dance: [18, 34], stroll: [6, 12], shelter: [30, 60], home: [8, 14], visit: [20, 34] };
const secs = (L, k) => {
  const [a, b] = SECS[k] ?? [10, 20];
  return a + L.r() * (b - a);
};

// Starts an activity: where to go, then what to do there. Returns false if it can't (no seat free, say).
function go(world, L, P, kind, o, settle) {
  const pl = (id) => placeOf(L, id);
  const r = L.r;
  const now = world.now;
  const def = P.def;
  const homeX = def.home?.door ?? def.home?.road ?? P.x;
  let x = P.x;
  const act = { kind, t: 0, until: now + secs(L, kind), face: null, pose: 'idle', prop: null };
  switch (kind) {
    case 'sleep':
    case 'home':
      x = homeX;
      act.then = 'inside';
      act.until = now + 999999;
      break;
    case 'away':
      x = o.road;
      act.then = 'away';
      act.until = now + o.until / HOUR_PER_SEC;
      break;
    case 'trip': {
      const road = pick([pl('roadEast').x, pl('roadWest').x], r);
      x = road;
      act.then = 'away';
      act.until = now + (0.5 + r() * 1.2) / HOUR_PER_SEC;
      act.bring = road === pl('roadEast').x ? 'flowers' : 'parcel';
      break;
    }
    case 'work': {
      const job = def.job;
      x = job.at ?? freeSeat(L, P, job.place) ?? pl(job.place).x;
      act.pose = { guide: 'idle', shop: 'idle', board: 'idle', teach: 'idle', villain: 'idle', animals: 'gather', archery: 'draw', play: 'emcheer' }[job.kind] ?? 'idle';
      act.job = job.kind;
      // (a shift lasts till its end, with the odd break)
      act.until = now + Math.min(secs(L, 'work') * 1.6, hoursUntil(hourNow(world), job.to) / HOUR_PER_SEC);
      break;
    }
    case 'heave': {
      x = freeSeat(L, P, 'windmillRope');
      if (x == null) return false;
      act.pose = 'heave';
      act.until = now + secs(L, 'heave');
      act.facing = -1;
      break;
    }
    case 'lamps':
      // (a lamp that's a fire burning day and night, `fire`, a hearth or a forge's mouth, has nothing to light: skipped)
      act.route = (world.map.lamps ?? []).filter((l) => !l.fire).map((l) => l.x).sort((a, b) => Math.abs(a - P.x) - Math.abs(b - P.x));
      x = act.route.shift() ?? P.x;
      act.pose = 'reach';
      act.prop = 'pole';
      act.until = now + 999;
      break;
    case 'mail':
      act.route = Object.values(L.data.places).filter((q) => q.tags.includes('door')).map((q) => q.x).sort((a, b) => Math.abs(a - P.x) - Math.abs(b - P.x));
      x = act.route.shift();
      act.prop = 'letter';
      act.until = now + 999;
      break;
    case 'eat': {
      if (o.atPost) {
        act.pose = 'idle';
        act.prop = 'bread';
        break;
      }
      // buy at the bakery while Poppy's in, else a lunch from home on a seat
      const open = world.map.npcs?.some((n) => n.id === 'poppy');
      if (open && r() < 0.65) {
        x = pl('bakery').x + (r() - 0.5) * 20;
        act.pose = 'idle';
        act.next = 'sitEat';
      } else {
        const seatPl = pick(['fountain', 'farmBench', 'squareStep', 'blossomTree'].map(pl), r);
        const s = freeSeat(L, P, seatPl);
        if (s == null) return false;
        x = s;
        act.pose = 'sit';
        act.prop = 'bread';
      }
      break;
    }
    case 'cook': {
      if (Object.values(L.people).some((q) => q !== P && q.act.kind === 'cook')) return false;
      x = pl('stove').x;
      act.pose = 'cook';
      act.facing = 1;
      break;
    }
    case 'chat': {
      const q = L.people[o.with];
      if (!q || !awake(q) || q.partner || staysPut(P)) return false;
      const side = P.x < q.x ? -1 : 1;
      x = q.x + side * 26;
      act.with = q.id;
      act.until = now + 40;
      q.partner = P.id;
      q.waitFor = { id: P.id, until: now + 20 };
      P.partner = q.id;
      break;
    }
    case 'join': {
      const q = L.people[o.with];
      if (!q || q.act.kind !== 'chat' || !q.act.convo) return false;
      const other = L.people[q.act.with];
      const lo = Math.min(q.x, other?.x ?? q.x);
      const hi = Math.max(q.x, other?.x ?? q.x);
      // (at the open end of the little group, facing in)
      x = P.x < lo ? lo - 24 : hi + 24;
      act.with = q.id;
      act.pose = 'listen';
      act.until = now + 24;
      break;
    }
    case 'visit': {
      const q = L.people[o.with];
      if (!q?.inside) return false;
      x = q.def.home.door + 16;
      act.with = q.id;
      act.pose = 'knock';
      break;
    }
    case 'sit': {
      const opts = ['fountain', 'farmBench', 'squareStep', 'blossomTree', 'gateTree'].filter((id) => pl(id));
      const fav = (def.likes?.places ?? []).filter((id) => opts.includes(id));
      const choice = fav.length && r() < 0.7 ? pick(fav, r) : pick(opts, r);
      const s = freeSeat(L, P, choice);
      if (s == null) return false;
      x = s;
      act.pose = 'sit';
      break;
    }
    case 'nap': {
      const s = freeSeat(L, P, pick(['blossomTree', 'gateTree'], r));
      if (s == null) return false;
      x = s;
      act.pose = 'nap';
      break;
    }
    case 'shop': {
      // a shop for what they're after: bread when peckish, Lulu's for the stylish, Pip's for the rest, the capsule
      // machine for a gamble
      const lk = def.likes ?? {};
      const want = P.needs.hunger > 0.4 ? 'bakery' : (lk.acts ?? []).includes('style') && r() < 0.6 ? 'salon' : (lk.acts ?? []).includes('gacha') && r() < 0.5 ? 'capsule' : r() < 0.5 ? 'goods' : 'bakery';
      const shop = pl(want);
      if (want === 'bakery' && !world.map.npcs?.some((n) => n.id === 'poppy')) return false;
      x = shop.x + (r() - 0.5) * 24;
      act.pose = want === 'capsule' ? 'gacha' : 'browse';
      act.buys = shop.sells ?? (want === 'capsule' ? 'capsule' : null);
      // and after: home with it, or round to a friend with it as a present
      const friend = Object.keys(def.bonds ?? {}).filter((id) => (def.bonds[id] ?? 0) > 0.5 && L.people[id]).sort(() => r() - 0.5)[0];
      act.after = friend && r() < 0.45 ? { give: friend } : def.home?.door != null && r() < 0.7 ? { home: true } : null;
      break;
    }
    case 'gacha':
      x = pl('capsule').x + 18;
      act.pose = 'gacha';
      act.facing = -1;
      break;
    case 'read':
      x = pl('board').x + (r() - 0.5) * 30;
      act.pose = 'read';
      break;
    case 'play':
      x = pl('hopscotch').x + (r() - 0.5) * 50;
      act.pose = 'play';
      break;
    case 'fish': {
      x = pl('bridge').x + (r() - 0.5) * 60;
      act.pose = 'fish';
      act.facing = r() < 0.5 ? -1 : 1;
      break;
    }
    case 'watch': {
      const what = pick(['windmillRope', 'range', 'bridge', 'fountain', 'meadowGate'].map(pl), r);
      x = what.x + (r() < 0.5 ? -1 : 1) * (40 + r() * 30);
      act.look = what.x;
      act.pose = 'watch';
      break;
    }
    case 'archery': {
      const s = freeSeat(L, P, 'range');
      if (s == null) return false;
      x = s;
      act.pose = 'draw';
      act.facing = 1;
      break;
    }
    case 'feed':
      x = pl('chickens').x + (r() - 0.5) * 40;
      act.pose = 'gather';
      break;
    case 'help': {
      if (world.char?.windBack) return false;
      const s = freeSeat(L, P, 'windmillRope');
      if (s == null) return false;
      x = s;
      act.pose = 'heave';
      act.facing = -1;
      break;
    }
    case 'dance':
      x = pl('square').x + (r() - 0.5) * 220;
      act.pose = 'dance';
      break;
    case 'shelter': {
      const covers = Object.values(L.data.places).filter((q) => q.shelter || q.tags.includes('shelter'));
      const c = covers.sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0];
      x = c ? c.x + (r() - 0.5) * 24 : homeX;
      act.pose = 'shelter';
      act.until = now + secs(L, 'shelter');
      break;
    }
    default: {
      // (nothing to go anywhere for: they stay put and look about)
      act.kind = 'idle';
      act.pose = 'idle';
      act.until = now + 4 + r() * 6;
    }
  }
  P.act = act;
  P.mutterKey = MUTTER_OF[kind] ?? kind;
  if (settle) {
    // arriving later: already there (or already in, or already away)
    P.x = x;
    P.walkTo = null;
    if (act.then === 'inside') {
      P.inside = true;
      act.kind = kind === 'home' ? 'home' : 'sleep';
    } else if (act.then === 'away') P.away = true;
    else arrive(world, L, P);
    return true;
  }
  P.inside = false;
  if (P.away) {
    // back from away: in along the road they left by
    P.away = false;
    P.x = def.home?.road ?? P.x;
  }
  P.walkTo = Math.abs(x - P.x) < 3 ? null : x;
  if (P.walkTo == null) arrive(world, L, P);
  return true;
}
const MUTTER_OF = { work: 'work', sit: 'sit', nap: 'nap', eat: 'eat', cook: 'cook', fish: 'fish', heave: 'heave', help: 'help', archery: 'archery', play: 'play', read: 'read', watch: 'watch', lamps: 'lamps', mail: 'mail', feed: 'feed', shelter: 'shelter', dance: 'dance', shop: 'shopping', gacha: 'gacha', stroll: 'stroll', trip: 'trip', home: 'home', sleep: 'home', away: 'trip' };

// Called away from what they're doing (rain, you, a friend).
export function interrupt(world, L, P, kind, o = {}) {
  if (P.partner) {
    const q = L.people[P.partner];
    if (q && q.partner === P.id) {
      q.partner = null;
      if (q.act.kind === 'chat') q.act.until = world.now;
    }
  }
  go(world, L, P, kind, o, false);
}
const staysPutTarget = (q) => q.def.who === 'npc';
const sheltered = (L, P) => Object.values(L.data.places).some((q) => (q.shelter || q.tags.includes('shelter')) && Math.abs(q.x - P.x) < 40);

// Walking there, eased, at their own pace (kids quicker, the old slower).
function walk(world, L, P, dt) {
  const d = P.walkTo - P.x;
  const top = P.def.kid ? 70 : P.def.old ? 34 : 46 + P.def.traits.diligence * 8 + (P.hurry ? 40 : 0);
  P.speed = easedPace(P.speed, top, Math.abs(d) * 0.5, dt);
  const step = Math.min(Math.abs(d), P.speed * dt);
  P.x += Math.sign(d) * step;
  // (the walking pose goes with the steps actually taken: never a step on the spot as they set off, never a slide
  // into place as they arrive; 2026-12-02, the player saw walks "bug out")
  P.moved = step;
  P.stepFacing = Math.sign(d) || P.facing;
  P.facing = Math.sign(d) || P.facing;
  if (Math.abs(P.walkTo - P.x) < 0.5) {
    P.x = P.walkTo;
    P.walkTo = null;
    P.speed = 0;
    P.hurry = false;
    arrive(world, L, P);
  }
}

// Got there: what happens now.
function arrive(world, L, P) {
  const a = P.act;
  const now = world.now;
  a.t = now;
  if (a.facing) P.facing = a.facing;
  if (a.look != null) P.facing = a.look < P.x ? -1 : 1;
  if (a.then === 'inside') {
    P.inside = true;
    a.kind = a.kind === 'home' ? 'home' : 'sleep';
    // home to read for a bit, or straight to bed
    a.until = a.kind === 'home' ? now + secs(L, 'home') * (a.short ? 2 : 6) : now + 999999;
    a.prop = null;
    return;
  }
  if (a.then === 'away') {
    P.away = true;
    return;
  }
  if (a.kind === 'chat') {
    const q = L.people[a.with];
    if (!q || q.partner !== P.id || q.inside || q.away) {
      a.until = now;
      return;
    }
    const gift = a.gift;
    startChat(world, L, P, q);
    if (gift) {
      const what = { bread: 'a loaf', ribbon: 'a ribbon', potion: 'a potion', capsule: 'a capsule', parcel: 'a little something' }[gift] ?? 'a little something';
      P.act.convo.lines = [`I got you ${what}!`, pick(['For me? Oh, you shouldn\'t have!', 'Aww! Thank you!', 'You remembered!'], L.r), ...P.act.convo.lines.slice(0, 1)];
      q.mood = clamp01(q.mood + 0.2);
    }
    return;
  }
  if (a.kind === 'join') {
    // listening in: facing the group, a laugh now and then, a line of their own when the talk allows
    const q = L.people[a.with];
    if (!q || q.act.kind !== 'chat') {
      a.until = now;
      return;
    }
    P.facing = q.x < P.x ? -1 : 1;
    const c = q.act.convo;
    if (c) {
      const T = TOPICS.small;
      c.lines.push(fillIn(world, L, pick(L.r() < 0.5 ? T.reply : ['Ooh, what are we talking about?', 'Can I join?', 'Did I miss anything?', 'Room for one more?'], L.r), P, q, q.id));
      c.joiner = P.id;
      q.act.until = Math.max(q.act.until, now + 6);
      const other = L.people[q.act.with];
      if (other) other.act.until = Math.max(other.act.until, now + 6);
    }
    a.until = Math.max(a.until, now + 8);
    return;
  }
  if (a.kind === 'give') {
    const q = L.people[a.with];
    if (!q) {
      a.until = now;
      return;
    }
    P.facing = q.x < P.x ? -1 : 1;
    const what = { bread: 'a loaf', ribbon: 'a ribbon', potion: 'a potion', capsule: 'a capsule', parcel: 'a little something' }[a.prop] ?? 'a little something';
    const c = { a: P.id, b: q.id, lines: [`I got you ${what}!`, pick(['For me? Oh, you shouldn\'t have!', 'Aww! Thank you!', 'You remembered!', 'That\'s so sweet of you.'], L.r)], i: 0, next: now + 0.3 };
    P.act = { kind: 'chat', with: q.id, t: now, until: now + 9, pose: 'idle', convo: c };
    if (q.act.kind !== 'chat') q.act = { ...q.act, kind: 'chat', with: P.id, convo: c, until: now + 9 };
    P.partner = q.id;
    q.partner = P.id;
    q.mood = clamp01(q.mood + 0.2);
    P.def.bonds && (P.def.bonds[q.id] = Math.min(1, (P.def.bonds[q.id] ?? 0) + 0.02));
    return;
  }
  if (a.kind === 'visit') {
    // a knock; they come out and talk on the doorstep
    const q = L.people[a.with];
    if (q?.inside) {
      q.inside = false;
      q.x = q.def.home.door;
      q.act = { kind: 'idle', t: now, until: now + 1, pose: 'idle' };
      q.partner = P.id;
      P.partner = q.id;
      startChat(world, L, P, q);
    } else a.until = now;
    return;
  }
  if (a.kind === 'eat' && a.next === 'sitEat') {
    // bought: a loaf, off to a seat with it
    a.next = null;
    a.prop = 'bread';
    if (L.r() < 0.25) say(world, P, pick(['One loaf, please!', 'Smells amazing in here.', 'Two buns. No, three.'], L.r), 2.4);
    const s = freeSeat(L, P, pick(['fountain', 'farmBench', 'blossomTree'].map((id) => placeOf(L, id)), L.r));
    if (s != null) {
      a.pose = 'sit';
      P.walkTo = s;
      a.until = now + secs(L, 'eat') + Math.abs(s - P.x) / 40;
    }
    return;
  }
  if (a.kind === 'shop') {
    if (L.r() < 0.2) say(world, P, pick(MUTTER.shopping, L.r), 2.6);
    a.prop = { ribbon: 'ribbon', potion: 'potion', bread: 'bread', capsule: 'capsule' }[a.buys] ?? 'parcel';
    a.until = now + secs(L, 'shop');
  }
  if (a.kind === 'mail' || a.kind === 'lamps') {
    a.stop = now;
    a.until = now + 999;
    return;
  }
  // (now and then, a word as they settle in to what they came for)
  if (L.r() < 0.08 + P.def.traits.chatter * 0.06) mutter(world, L, P, now, true);
}

// What they do while they're at it: rounds move on, a hobby has its beats, now and then they mutter.
function tickAct(world, L, P, now, h) {
  const a = P.act;
  if (a.kind === 'mail' || a.kind === 'lamps') {
    // a stop at each door or lamp, then on to the next
    if (now - a.stop > (a.kind === 'lamps' ? 2.4 : 3)) {
      if (a.kind === 'lamps') (L.lit ??= new Set()).add(P.x);
      if (a.kind === 'mail' && L.r() < 0.15) say(world, P, pick(MUTTER.mail, L.r), 2.4);
      const next = a.route.shift();
      if (next == null) {
        if (a.kind === 'lamps') {
          L.lampsLit = !L.lampsLit;
          if (!L.lampsLit) L.lit = new Set();
        } else L.mailDone = true;
        a.until = now;
        return;
      }
      P.walkTo = next;
    }
    return;
  }
  // the shopping done: off home with it, or round to a friend with it as a present
  if (a.kind === 'shop' && a.after && now >= a.until - 0.1) {
    const after = a.after;
    const prop = a.prop;
    a.after = null;
    if (after.give) {
      const q = L.people[after.give];
      if (q && awake(q) && !q.partner && !staysPutTarget(q)) {
        go(world, L, P, 'chat', { with: q.id }, false);
        P.act.gift = prop;
        P.act.prop = prop;
        return;
      }
      if (q && awake(q) && staysPutTarget(q)) {
        // (an important person doesn't come to you: you go to them)
        P.walkTo = q.x + (P.x < q.x ? -26 : 26);
        P.act = { kind: 'give', with: q.id, t: now, until: now + 30, pose: 'idle', prop };
        return;
      }
    }
    if (after.home && P.def.home?.door != null) {
      go(world, L, P, 'home', {}, false);
      P.act.prop = prop;
      P.act.until = now + 999;
      P.act.short = true;
      return;
    }
  }
  // a fresh day: the post goes out again
  if (h < 6 && L.mailDone) L.mailDone = false;
  // how they feel shows: a yawn when they're tired, a rumbling tummy when they're hungry
  if (!a.gesture || now - a.gesture.t > 8) {
    if (P.needs.energy > 0.75 && L.r() < 0.004) {
      a.gesture = { pose: 'emsleepy', t: now, dur: 2.2 };
      if (L.r() < 0.15) say(world, P, pick(['*yaaawn*', 'So sleepy...', 'I need a nap.'], L.r), 2.2);
    } else if (P.needs.hunger > 0.85 && L.r() < 0.0008) say(world, P, pick(['My tummy\'s rumbling...', 'Is it lunch yet?'], L.r), 2.4);
  }
}
function mutter(world, L, P, now, force = false) {
  P.muttered = now;
  const key = P.act.kind === 'work' ? (P.def.job?.kind ?? 'work') : P.mutterKey;
  const own = VOICES[P.id]?.self ?? [];
  const lines = [...(MUTTER[key] ?? MUTTER[P.act.kind] ?? []), ...own, ...own];
  if (!lines.length || (!force && L.r() > 0.5 + P.def.traits.chatter * 0.4)) return;
  say(world, P, fillIn(world, L, fresh(L, P, lines), P, P, P.id), 2.6);
}
// (No chatter clutter, 2026-12-02, the player: "the spam chatting is so clutter needs to also have purpose no
// spamming". A bubble only near you, never while another one is up close by, and a person's own lines are rare: a
// greeting now and then, a word when something happens. Conversations show one at a time; the rest talk quietly, with
// gestures.)
const HEAR = 320;
function say(world, P, text, secsUp = 2.8, { convo = null } = {}) {
  if (!text) return false;
  const L = world.town;
  if (world.body && Math.abs(world.body.x - P.x) > HEAR) return false;
  if (L) {
    const crowd = Object.values(L.people).some((q) => q !== P && q.say && world.now < q.say.until && Math.abs(q.x - P.x) < 200 && (!convo || q.say.convo !== convo));
    if (crowd) return false;
  }
  P.say = { text, until: world.now + secsUp, convo };
  P.saidAt = world.now;
  return true;
}

// ---------- Talking to each other ----------
function startChat(world, L, P, q) {
  const r = L.r;
  P.facing = q.x < P.x ? -1 : 1;
  q.facing = -P.facing;
  q.walkTo = null;
  // a running joke if they have one, else a topic that fits
  const pair = PAIRS[pairKey(P.id, q.id)];
  let lines;
  if (pair && r() < 0.6) lines = pick(pair, r).slice();
  else {
    const ctx = { weather: world.weather, wind: Boolean(world.char?.windBack), you: world.char?.name };
    const advs = adventurersHere(world);
    ctx.hour = hourNow(world);
    const all = { ...TOPICS, ...MORE_TOPICS };
    const topics = Object.entries(all).filter(([k, T]) => (!T.when || T.when(ctx)) && (!T.needsYou || P.mem.youMet) && (!T.needsAdv || advs.length));
    L.advName = advs.length ? pick(advs, r).name : null;
    const [, T] = pick(topics, r);
    const third = pick(Object.keys(L.people).filter((id) => id !== P.id && id !== q.id), r);
    const fill = (s) => fillIn(world, L, s, P, q, third);
    const vp = VOICES[P.id];
    const vq = VOICES[q.id];
    if (r() < 0.25) {
      // gossip, made fresh: someone, did something, somewhere
      const name = NPCS[third]?.name ?? cap(third);
      lines = [{ by: 'a', text: `${fresh(L, P, GOSSIP.starts)} ${name} ${fresh(L, P, GOSSIP.did)} ${fresh(L, P, GOSSIP.where)}.` }, { by: 'b', text: fresh(L, q, GOSSIP.replies) }];
    } else {
      const open = world.weather === 'rain' && T.rain ? T.rain : T.open;
      // a greeting in their own voice first now and then, then the topic, answered in the other's own voice or the
      // topic's
      lines = [];
      if (vp?.open && r() < 0.35) lines.push({ by: 'a', text: fill(fresh(L, P, vp.open)) });
      lines.push({ by: 'a', text: fill(fresh(L, P, open)) });
      lines.push({ by: 'b', text: fill(fresh(L, q, vq?.reply && r() < 0.45 ? vq.reply : T.reply)) });
      if (r() < 0.4) lines.push({ by: 'a', text: fill(fresh(L, P, vp?.reply && r() < 0.5 ? vp.reply : T.reply)) });
    }
  }
  const convo = { a: P.id, b: q.id, lines, i: 0, next: world.now + 0.4 };
  P.act = { kind: 'chat', with: q.id, t: world.now, until: world.now + lines.length * 3 + 2, pose: 'idle', convo };
  q.act = { kind: 'chat', with: P.id, t: world.now, until: world.now + lines.length * 3 + 2, pose: 'idle', convo };
  P.partner = q.id;
  q.partner = P.id;
  P.mem.lastWith = q.id;
  q.mem.lastWith = P.id;
}
function tickChat(world, L, P, now) {
  const c = P.act.convo;
  const q = L.people[P.act.with];
  if (!c || !q || q.partner !== P.id || now >= P.act.until) {
    endChat(world, L, P);
    return;
  }
  // (one of the two runs the conversation)
  if (c.a !== P.id) return;
  if (now >= c.next && c.i < c.lines.length) {
    const line = c.lines[c.i];
    const text = typeof line === 'string' ? line : line.text;
    const who = c.joiner && c.i === c.lines.length - 1 && c.i >= 2 ? L.people[c.joiner] ?? P : typeof line === 'object' ? (line.by === 'a' ? P : q) : c.i % 2 === 0 ? P : q;
    // (the conversation you're nearest is the one you hear; one at a time)
    const heard = !L.heard || L.heard === c || world.now > (L.heardUntil ?? 0);
    if (heard && say(world, who, text, 2.8, { convo: c })) {
      L.heard = c;
      L.heardUntil = world.now + 3.5;
    }
    // a gesture with the line now and then: a laugh, a shrug, a little bow
    who.act.gesture = { pose: pick(['emcheer', 'lookaround', 'embow', 'emlove', 'emflex'], L.r), t: now, dur: 1.2 };
    if (L.r() < 0.45) who.act.gesture = null;
    c.i++;
    c.next = now + 3;
  }
  if (c.i >= c.lines.length && now >= c.next) {
    // a nicer mood for a good chat with a friend; they part
    const bond = P.def.bonds?.[q.id] ?? 0;
    P.mood = clamp01(P.mood + 0.1 + bond * 0.1);
    q.mood = clamp01(q.mood + 0.1 + bond * 0.1);
    endChat(world, L, P);
    endChat(world, L, q);
  }
}
function endChat(world, L, P) {
  P.partner = null;
  // (done talking: a breath, then on with their day)
  P.act = { kind: 'idle', t: world.now, until: world.now + 0.6 + L.r() * 1.2, pose: 'idle' };
}
function fillIn(world, L, s, P, q, third) {
  const h = hourNow(world);
  const name = (id) => NPCS[id]?.name ?? cap(id);
  return s
    .replaceAll('{you}', world.char?.name ?? 'the new one')
    .replaceAll('{a}', name(P.id))
    .replaceAll('{b}', name(q.id))
    .replaceAll('{c}', name(third))
    // (something to eat, never a drink: nobody eats a whole tea)
    .replaceAll('{food}', pick((P.def.likes?.food ?? []).filter((f) => !DRINKS.has(f)).concat(P.def.likes?.food?.some((f) => !DRINKS.has(f)) ? [] : ['bread']), L.r))
    .replaceAll('{time}', timeWord(h))
    .replaceAll('{d}', L.advName ?? 'that adventurer');
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const DRINKS = new Set(['tea', 'cocoa', 'milk', 'juice']);

// The adventurers about on this map (world/adventurers/: their bodies walk the town like anyone).
function adventurersHere(world) {
  return (world.bots?.list ?? []).filter((b) => b.adv && b.map === world.map.id && b.state !== 'transit' && b.x != null).map((b) => ({ name: b.char?.name ?? b.name ?? 'someone', x: b.x }));
}
// An adventurer walking past a townsperson: a hello, now and then (they know the regulars).
function greetAdventurers(world, L, P, now) {
  if (P.inside || P.away || P.act.kind === 'chat' || now - (P.mem.advGreet ?? -99) < 90) return;
  const a = adventurersHere(world).find((q) => Math.abs(q.x - P.x) < 40);
  if (!a || L.r() > 0.006) return;
  P.mem.advGreet = now;
  L.advName = a.name;
  say(world, P, fillIn(world, L, pick(TO_YOU.adventurer, L.r), P, P, P.id), 2.6);
  P.act.gesture = { pose: 'emcheer', t: now, dur: 1.2 };
}

// ---------- You ----------
// Seeing you: a hello the first time in a while (by the hour, how well they know you), turning to watch you go by.
function noticeYou(world, L, P, now, h) {
  if (P.inside || P.away || !world.body || P.act.kind === 'chat') return;
  const d = Math.abs(world.body.x - P.x);
  if (d > 70 || Math.abs(groundAt(world.map, P.x) - world.body.y) > 30) return;
  if (now - P.mem.greetedAt > 900 && now - (L.greetAt ?? -99) > 12) {
    P.mem.greetedAt = now;
    L.greetAt = now;
    const met = P.mem.youMet;
    P.mem.youMet = true;
    const own = met && VOICES[P.id]?.open && L.r() < 0.55 ? VOICES[P.id].open.map((l) => l.replaceAll('{b}', '{you}')) : null;
    const lines = own ?? (!met ? TO_YOU.stranger : P.mem.youTalks > 3 ? TO_YOU.friend : TO_YOU.hello[timeWord(h)]);
    say(world, P, fillIn(world, L, fresh(L, P, lines), P, P, P.id), 2.6);
    P.act.gesture = { pose: L.r() < 0.5 ? 'emcheer' : 'embow', t: now, dur: 1.2 };
    if (P.walkTo == null) P.facing = world.body.x < P.x ? -1 : 1;
  }
  // you hanging about by them: after a while, a friendly word
  if (d < 40 && P.act.kind !== 'work') {
    P.mem.nearSince ??= now;
    if (now - P.mem.nearSince > 20 && now - P.saidAt > 30 && now - (P.mem.nearSaid ?? -999) > 300) {
      say(world, P, fillIn(world, L, fresh(L, P, TO_YOU.near), P, P, P.id), 2.6);
      P.mem.nearSince = now;
      P.mem.nearSaid = now;
    }
  } else P.mem.nearSince = null;
  // a new outfit: someone notices
  const outfit = JSON.stringify(world.char?.equipment ?? {});
  if (P.mem.outfit && P.mem.outfit !== outfit && d < 60 && L.r() < 0.4) say(world, P, fillIn(world, L, pick(TO_YOU.outfit, L.r), P, P, P.id), 2.6);
  P.mem.outfit = outfit;
}
// Something you did that they'd see: 'level' (they cheer), 'swing' (those close step back), 'talk' (they know you
// a little better).
export function townYouDid(world, kind, data = {}) {
  const L = world.town;
  if (!L) return;
  for (const P of Object.values(L.people)) {
    if (P.inside || P.away) continue;
    const d = Math.abs((world.body?.x ?? 0) - P.x);
    if (kind === 'level' && d < 160) {
      say(world, P, fillIn(world, L, pick(TO_YOU.levelUp, L.r), P, P, P.id), 2.6);
      P.act.gesture = { pose: 'emcheer', t: world.now, dur: 1.2 };
    }
    if (kind === 'swing' && d < 50 && P.act.kind !== 'work' && P.walkTo == null) {
      say(world, P, pick(TO_YOU.swing, L.r), 2);
      P.walkTo = P.x + (P.x < world.body.x ? -40 : 40);
    }
    if (kind === 'talk' && P.id === data.id) {
      P.mem.youTalks++;
      P.mem.youMet = true;
      // (dozing on their spot: they wake up for you, a bit bleary)
      if (P.act.kind === 'sleep' || P.act.kind === 'nap' || P.act.pose === 'sit') {
        const late = P.act.kind === 'sleep';
        P.act = { kind: 'work', t: world.now, until: world.now + 40, pose: 'idle', job: P.def.job?.kind };
        P.act.gesture = { pose: 'afkwake', t: world.now, dur: 1.2 };
        say(world, P, pick(late ? TO_YOU.bellNight : TO_YOU.bell, L.r), 2.6);
        bind(world, L, P);
      }
    }
  }
}
// You rang the bell at a keeper's post: they hurry back (out of their door in their nightcap, or back in off the
// road), and the shop is open as soon as you ring.
export function ringBell(world, id) {
  const L = world.town;
  const P = L?.people[id];
  if (!P || !P.def.job?.at) return;
  const late = (P.inside || P.act.pose === 'nap') && P.act.kind === 'sleep';
  if (P.away) {
    P.away = false;
    P.x = P.def.home?.road ?? P.def.job.at;
  }
  P.inside = false;
  P.act = { kind: 'work', t: world.now, until: world.now + 60, pose: 'idle', job: P.def.job.kind };
  P.walkTo = Math.abs(P.def.job.at - P.x) < 3 ? null : P.def.job.at;
  P.hurry = true;
  say(world, P, pick(late ? TO_YOU.bellNight : TO_YOU.bell, L.r), 2.6);
  bind(world, L, P);
}

// ---------- What the renderer sees ----------
// The pose they're in now (their activity's, a gesture for a moment, walking), their face, what they carry.
function lookNow(world, P) {
  const a = P.act;
  const now = world.now;
  if (P.moved > 0.01 || (P.walkTo != null && P.speed > 1)) return { pose: 'walk', face: P.hurry ? 'excited' : null };
  const g = a.gesture;
  if (g && now - g.t < g.dur) return { pose: g.pose, progress: (now - g.t) / g.dur, dur: g.dur, face: 'grin' };
  const since = now - (a.t || now);
  switch (a.pose) {
    case 'sit':
      return { pose: 'afk', progress: Math.min(since, 3.5) / 3.5, dur: 3.5, face: 'smile', sit: true };
    case 'nap':
      return { pose: 'afk', progress: since / 6, dur: 6, face: null, sit: true };
    case 'cook':
      return { pose: 'cook', progress: (since % 2) / 2, dur: 2, face: 'excited' };
    case 'gather':
      return { pose: 'gather', progress: (since % 1.6) / 1.6, dur: 1.6, face: 'smile' };
    case 'draw':
      return { pose: (since % 3.6) < 1.1 ? 'draw' : 'idle', progress: ((since % 3.6) / 1.1), dur: 1.1, face: 'cool', ready: true };
    case 'heave': {
      const c = ((now % 2.6) + 2.6) % 2.6;
      const u = Math.min(1, c);
      return { pose: c < 1 ? 'draw' : 'idle', progress: Math.sin(u * Math.PI) * 0.9, dur: 1, face: c < 1 ? 'excited' : 'smile', lean: c < 1 ? -P.facing * 0.16 * Math.sin(u * Math.PI) : 0 };
    }
    case 'fish':
      return { pose: since < 0.45 ? 'fishcast' : 'fishwait', progress: since < 0.45 ? since / 0.45 : (since % 1) / 1, dur: since < 0.45 ? 0.45 : 1, face: 'cool' };
    case 'play':
      return { pose: (since % 2.2) < 0.8 ? 'emcheer' : 'idle', progress: (since % 2.2) / 0.8, dur: 0.8, face: 'excited', hop: (since % 2.2) < 0.8 };
    case 'dance':
      return { pose: 'emdance', progress: (since % 2) / 2, dur: 2, face: 'excited' };
    case 'gacha':
      return { pose: since < 1.2 ? 'idle' : since < 2.4 ? 'emcheer' : 'idle', progress: (since - 1.2) / 1.2, dur: 1.2, face: since > 1.2 ? 'excited' : 'cool' };
    case 'read':
      return { pose: 'idle', face: 'shy' };
    case 'browse':
      return { pose: (since % 5) < 1.4 ? 'lookaround' : 'idle', progress: (since % 5) / 1.4, dur: 1.4, face: 'smile' };
    case 'watch':
      return { pose: 'idle', face: 'smile' };
    case 'shelter':
      return { pose: (since % 7) < 2.2 ? 'emsleepy' : 'idle', progress: (since % 7) / 2.2, dur: 2.2, face: 'shy' };
    case 'reach':
      return { pose: 'castup', progress: Math.min(1, (now - (a.stop ?? now)) / 0.8), dur: 0.8, face: 'smile' };
    case 'knock':
      return { pose: 'idle', face: 'smile' };
    case 'listen':
      return (since % 6) < 1.2 ? { pose: 'emcheer', progress: (since % 6) / 1.2, dur: 1.2, face: 'grin' } : { pose: 'idle', face: 'smile' };
    default:
      // at work: a little bit of business now and then
      if (a.kind === 'work' && (since % 9) < 1.4) return { pose: a.job === 'villain' ? 'vscheme' : a.job === 'teach' ? 'salute' : 'lookaround', progress: (since % 9) / 1.4, dur: 1.4, face: a.job === 'villain' ? 'scheme' : 'smile' };
      return { pose: 'idle', face: null };
  }
}
// Puts the state where the game and the renderer find it.
function bind(world, L, P) {
  const look = lookNow(world, P);
  const wet = world.weather === 'rain' && !P.inside && !P.away && !sheltered(L, P);
  // (mid-step they face the way they're going; they turn once the step is done)
  const out = { x: P.x, facing: look.pose === 'walk' && P.moved > 0.01 ? P.stepFacing : P.facing, ...look, prop: wet && (P.walkTo != null || look.pose === 'idle') ? 'umbrella' : P.act.prop ?? null, say: P.say?.text ?? null, inside: P.inside || P.away };
  if (P.def.who === 'npc') {
    const n = world.map.npcs.find((q) => q.id === P.id);
    if (!n) return;
    n.post ??= n.x;
    if (n.cine) return;
    n.x = P.x;
    n.life = out;
    n.inside = P.inside || P.away;
  } else LIVE.set(P.id, out);
}

// Forgets the brain's hold on a map's people (leaving the map, or the brain off): the named ones back at their posts.
export function stopTownLife(world, map = world.map) {
  for (const n of map?.npcs ?? []) {
    if (n.post != null) n.x = n.post;
    delete n.life;
    delete n.inside;
  }
  LIVE.clear();
}
