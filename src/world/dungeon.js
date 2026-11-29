// Dungeon runs: a group of four (you, your party, and players the group finder brings in) going
// room by room through an instance. While a run is on (world.dungeon):
//   - everyone in the group has HP; monsters swing at whoever they're angriest at (threat, which
//     damage builds, a tank's five times over; healing builds a little too) instead of hurting on
//     touch, and packs fight together;
//   - bosses have moves the group has to answer (seed patches to step out of, a charge to dodge,
//     a slam to jump over, adds to kill), telegraphed on the floor first;
//   - a room's exit stays sealed until its monsters are down and its task is done;
//   - fallen members get back up once the fight is over; if everyone falls, the room resets and
//     the group regroups at its entrance.

import { gaugeGuard, pathSchool, cloudBolt, veilDodge, veilMissed, blinded, lured } from './melee.js';
import { hurtProcs } from './combat.js';
import { DUNGEONS, GROUP, ROLES, roleOf, PROVOKE, TANK_THREAT } from '../data/dungeons.js';
import { JOBS } from '../data/jobs.js';
import { ITEMS, GEAR_FAMILIES } from '../data/items.js';
import { computeStats } from '../core/stats.js';
import { gainExp } from '../core/character.js';
import { addItem } from '../core/inventory.js';
import { makeEquip, itemName, makeCash } from '../core/items.js';
import { avoid, mobHitChance, damageTaken } from '../core/formulas.js';
import { knockBack } from './physics.js';
import { spawnMob, yank, tickYank, tickAir, speedOf } from './mobs.js';
import { navOf, surfaceBelow } from './nav.js';
import { partyMembers, joinParty, dismiss, makeAI } from './party.js';
import { giveMount } from './mount.js';
import { recruitBot } from './bots.js';
import { SKILLS } from '../data/skills.js';
import { speak, contextOf } from './chatter.js';
import { botChat, sayOneOf } from './chatlog.js';
import { placeInGroup, focusOf, behindSide, shared, callout as callOut } from './botfight.js';
import { loadMap, killMob } from './world.js';
import { radio, roomSetup, tickRoom, cheerOf, capperPhases, sporeSprout, pillarHit, boarPhases, gnarlPhases, GNARL_WORDS, hollowCalmed, floodComing, onFloor } from './hollow.js';
import { CHANTERELLE_MECHS, chanterelleBoss } from './chanterelle.js';
import { MANOR_MECHS, MANOR_CHANNEL, manorSetup, tickManor, manorBoss, manorHitMul, manorKilled, turnPortrait, checkPortraits, portraitWant, CREST, FAMILY, shelveBook, carrying, BOOK_SIGNS } from './manor.js';
import { AQUA_MECHS, AQUA_CHANNEL, aquaSetup, tickAqua, aquaBoss, aquaHitMul, aquaKilled, openClam, bellWords } from './aquarium.js';
import { CARNIVAL_MECHS, CARNIVAL_CHANNEL, carnivalSetup, tickCarnival, carnivalBoss, carnivalHitMul, carnivalKilled } from './carnival.js';
import { OBS_MECHS, OBS_CHANNEL, obsSetup, tickObs, obsBoss, obsHitMul, obsKilled, pressLamp, lampsLit } from './observatory.js';
import { LOOK_HOLD } from './bossfight.js';
import { VOLCANO_MECHS, VOLCANO_CHANNEL, volcanoSetup, tickVolcano, volcanoBoss, volcanoHitMul, volcanoKilled, addCandy, recipeWords, recipeCount, wantCandy } from './volcano.js';
import { THEATRE_MECHS, THEATRE_CHANNEL, theatreSetup, tickTheatre, theatreBoss, theatreHitMul, theatreKilled, pressCue, cueCount, nextCue } from './theatre.js';
import { WHALE_MECHS, WHALE_CHANNEL, whaleSetup, tickWhale, whaleBoss, whaleHitMul, whaleKilled, tendBloom, bloomOpen } from './skywhale.js';
import { playScene } from './story.js';
import { SCENES } from '../data/story.js';
import { SETS, SET_SLOTS, setPieceId } from '../data/sets.js';
import { today } from '../core/quests.js';
import { HARD_PARTY, CLEAR_TOKENS } from '../data/coop.js';

const between = (a, b, rng = Math.random) => a + rng() * (b - a);
const pick = (list, rng = Math.random) => list[Math.floor(rng() * list.length)];

const AGGRO = 110; // how close you can get to a pack before it notices you
const BOSS_AGGRO = 190;
// How long each disguise takes to give itself away (render/manorlurk.js plays it).
export const LURK_TIME = { hedge: 1.1, lamp: 1.2, frame: 1.3, alcove: 1.5, sewing: 1.1, cup: 1.0, dust: 1.2 };
const LEASH = 50; // how far an idle monster strays from its spot
const STAND_UP = 4; // seconds after a fight before the fallen get back up on their own
const WIPE_DELAY = 2.5;

// ---------- Hard mode ----------
// A Hard run: monsters have more than twice the health and hit half again as hard, and the
// rewards grow to match.
export const HARD = { hp: 2.2, hurt: 1.5, reward: 2 };
const hardDefs = new Map();
function hardOf(def) {
  if (!hardDefs.has(def)) hardDefs.set(def, { ...def, hp: Math.round(def.hp * HARD.hp), exp: Math.round(def.exp * 1.5), name: def.name });
  return hardDefs.get(def);
}
function toughen(world, m) {
  if (!world.dungeon?.hard || m.hard) return;
  m.hard = true;
  m.def = hardOf(m.def);
  m.hp = m.def.hp;
}

// ---------- The group ----------

// Everyone in the group on this map: { id, name, role, body, bot } (bot is null for you).
export function groupOf(world) {
  const roles = world.dungeon?.roles ?? {};
  const out = [{ id: 'you', name: world.char.name, role: roles.you ?? 'dps', body: world.body, bot: null }];
  for (const bot of partyMembers(world.bots)) {
    if (bot.body && bot.map === world.map.id) out.push({ id: bot.id, name: bot.name, role: roles[bot.id] ?? 'dps', body: bot.body, bot });
  }
  // Friends in a shared online run (net/dungeonrun.js).
  if (world.net?.runMembers) out.push(...world.net.runMembers(world));
  return out;
}

export const isUp = (world, g) => (g.remote ? !g.remote.dead : g.bot ? !g.bot.down : !world.dead);
export const hpOf = (world, g) => (g.remote ? g.remote.hp ?? 0 : g.bot ? g.bot.hp ?? 0 : world.char.hp);
export const maxHpOf = (world, g) => (g.remote ? g.remote.maxHp ?? 1 : g.bot ? g.bot.stats.maxHp : world.stats.maxHp);
// Shared online runs: the leader runs the rooms, the others follow.
const leading = (world) => Boolean(world.net?.isLeader?.(world));
const following = (world) => Boolean(world.net?.isFollower?.(world));

// Who would fill each role: you, then your party members, and the finder for any open spot.
// Returns { slots: [{ role, who }] } (who is 'you', a party member, or null for a recruit), or
// { why } when the group can't be made.
export function planGroup(world, id = 'hollow') {
  const def = DUNGEONS[id];
  const char = world.char;
  const mine = roleOf(char.job, JOBS[char.job].family);
  if (!mine) return { why: 'Get your first job before you take on a dungeon.' };
  if (char.level < def.minLevel) return { why: `You need to be level ${def.minLevel} to enter.` };
  const party = partyMembers(world.bots);
  if (party.length > GROUP.length - 1) return { why: `A dungeon group is ${GROUP.length} players, and your party is too big.` };
  const open = [...GROUP];
  const slots = [];
  const take = (role, who) => {
    const i = open.indexOf(role);
    if (i < 0) return false;
    open.splice(i, 1);
    slots.push({ role, who });
    return true;
  };
  // Real players always get a seat in their own role, even a second Warrior: the seat
  // they push out is the one the finder would have filled (a DPS seat first, the tank's last).
  const seat = (role, who) => {
    if (take(role, who)) return true;
    if (!open.length) return false;
    for (const give of ['dps', 'healer', 'tank']) {
      const i = open.indexOf(give);
      if (i >= 0) {
        open.splice(i, 1);
        break;
      }
    }
    slots.push({ role, who });
    return true;
  };
  seat(mine, 'you');
  // Friends online at the gate come along first (a group holds four: any past that stay behind).
  for (const g of world.net?.friendsAtGate?.(world) ?? []) seat(roleOf(g.job, JOBS[g.job].family), { friend: g });
  for (const bot of party) {
    const role = roleOf(bot.char.job, JOBS[bot.char.job].family);
    if (!role) return { why: `${bot.name} needs a job before they can come.` };
    if (!take(role, bot)) return { why: `Your group already has its ${ROLES[role].label}${role === 'dps' ? 's' : ''}, so ${bot.name} doesn't fit. A group is 1 Tank, 1 Healer, and 2 DPS.` };
  }
  for (const role of open) slots.push({ role, who: null });
  const order = ['tank', 'healer', 'dps'];
  slots.sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role));
  return { slots };
}

// The finder brings in a player for a role.
function recruit(world, def, role) {
  const rng = world.bots.rng;
  const [lo, hi] = def.recruit[role];
  const level = Math.floor(between(lo, hi + 1, rng));
  // (A healer comes as a Tidecaller past level 30, the party's healer; before, while no first job
  // heals, a sturdy Warrior fills the seat.)
  const jobs = role === 'tank' ? ['warrior'] : role === 'healer' ? (level >= 30 ? pick([['tidemage', 'tidecaller'], ['sunfeather', 'songbird']], rng) : ['warrior']) : level >= 30 ? pick([['warrior', 'tempest'], ['tidemage', 'maelstrom'], ['moonmoth', 'eclipse'], ['moonmoth', 'silkweaver'], ['sunfeather', 'phoenix']], rng) : [pick(['warrior', 'tidemage', 'moonmoth', 'sunfeather'], rng)];
  const bot = recruitBot(world.bots, world, { level, jobs, role, lo, hi });
  joinParty(world.bots, bot, world);
  const ranged = bot.ai.weapon.ranged;
  bot.ai = makeAI(bot, rng, role === 'tank' ? 'guardian' : role === 'healer' ? 'healer' : ranged ? 'sniper' : 'rusher');
  bot.finder = def.id;
  groupSay(world, bot, 'dgHello');
  return bot;
}

// A recruit says something about the run, in their own voice, through the same chat as everyone
// else (no repeats, paced, in your log as party chat). `kind` is a dungeon template in chatter.js.
export function groupSay(world, bot, kind, extra = {}) {
  const bots = world.bots;
  if (!bots || !bot) return false;
  // (an adventurer in their own words)
  if (bot.adv && bots.advFight) {
    const own = bots.advFight(bot, kind, extra);
    return own ? botChat(world, bot, own, { prefix: '[Party] ', color: '#9fe0b0', voiced: true }) : false;
  }
  const line = speak((bots.memory ??= new Set()), kind, { ...contextOf(bot, bots, world), ...extra }, bot.style ?? {}, bots.rng ?? Math.random);
  return line ? botChat(world, bot, line, { prefix: '[Party] ', color: '#9fe0b0' }) : false;
}

function prep(bot) {
  bot.stats = computeStats(bot.char);
  bot.hp = bot.stats.maxHp;
  bot.down = false;
  bot.inDungeon = true;
  bot.session = Math.max(bot.session ?? 0, 1800);
}

// Hard mode is for parties: you and at least one member (a party member, or a friend online in
// your party), and only after a first clear. Returns why not, or null.
export function partySize(world) {
  return 1 + partyMembers(world.bots).filter((b) => !b.finder).length + (world.net?.partyFriendCount?.(world) ?? 0);
}
const HARD_SOLO = 'Hard mode is party-only: bring at least one party member.';
export function hardBlocker(world, id = 'hollow') {
  if (!world.char.dungeons?.[id]?.clears) return `Clear ${DUNGEONS[id].name} once to open Hard mode.`;
  return partySize(world) < HARD_PARTY ? HARD_SOLO : null;
}

// Forms the group and goes in. Returns a reason string when it can't.
export function startRun(world, id = 'hollow', { hard = false } = {}) {
  const plan = planGroup(world, id);
  if (plan.why) return plan.why;
  if (hard && partySize(world) < HARD_PARTY) return HARD_SOLO;
  if (!world.bots) return 'No one else is online.';
  const def = DUNGEONS[id];
  const roles = {};
  for (const s of plan.slots) {
    if (s.who?.friend) {
      roles[s.who.friend.id] = s.role;
      continue;
    }
    const bot = s.who === 'you' ? null : s.who ?? recruit(world, def, s.role);
    roles[bot ? bot.id : 'you'] = s.role;
  }
  world.dungeon = { id, roles, rooms: {}, start: world.now, wipes: 0, downs: 0, cheer: 0, hard, zones: [], shots: [], vfx: [], callout: null, done: false };
  for (const bot of partyMembers(world.bots)) prep(bot);
  // Friends in the group go in with you, your game leading the run.
  if (plan.slots.some((s) => s.who?.friend)) world.net.startShared(world, roles, hard);
  loadMap(world, def.rooms[0], 'start');
  world.log(`Your group enters ${def.name}${hard ? ' (Hard)' : ''}! You are the ${ROLES[roles.you].label}.`, '#ffe36b');
  if (roles.you === 'tank') world.log('Tanks: as your Valor fills, War Cry turns everything nearby onto you and guards the group.', '#bff0dc');
  return null;
}

// The run is over: you left (or finished). Finder recruits say goodbye and go.
function endRun(world) {
  const run = world.dungeon;
  if (!run.paid && roomCleared(world) && DUNGEONS[run.id].rooms.at(-1) === world.map.id) clearRewards(world);
  world.dungeon = null;
  world.channel = null;
  for (const bot of partyMembers(world.bots)) {
    bot.down = false;
    bot.inDungeon = false;
    bot.hp = null;
    if (bot.finder) {
      const where = DUNGEONS[run.id]?.name;
      sayOneOf(world, bot, run.done ? ['gg!', 'ty for the run!', 'gg wp <3', where && `${where} cleared, ty all`, 'that was fun'] : ['gl!', 'cya', 'oh ok bye', 'brb food'], Math.random, { important: true, t: 4 });
      dismiss(world.bots, bot, world, { quiet: true });
    }
  }
  if (run.done) world.log(`${DUNGEONS[run.id].name} complete! Time ${clock(world.now - run.start)}, wipes: ${run.wipes}.`, '#ffe36b');
}

export function clock(secs) {
  const s = Math.max(0, Math.floor(secs));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ---------- Rooms ----------

// Called after every map load: picks a room's state back up, ends the run when you walk out,
// and sends you to the gate if you somehow arrive without one (like loading a save inside).
export function onMapLoaded(world) {
  const map = world.map;
  const run = world.dungeon;
  if (!map.dungeon) {
    if (run) endRun(world);
    return;
  }
  if (!run || run.id !== map.dungeon) {
    loadMap(world, DUNGEONS[map.dungeon].gate, 'start');
    world.log('Your group scattered. Talk to the warden to go back in.', '#d4cbe8');
    return;
  }
  let room = run.rooms[map.id];
  if (!room) {
    room = run.rooms[map.id] = {
      spawner: world.spawner, adds: [], keys: [], keysGot: 0, cleared: false,
      // Things in the room stand on the floor unless they're given a height (`y`, on a ledge).
      objects: (map.objects ?? []).map((o, i) => ({ y: map.groundY, ...o, id: i, done: false, progress: 0 })),
    };
    roomSetup(world, room);
    manorSetup(world, room);
    aquaSetup(world, room);
    carnivalSetup(world, room);
    obsSetup(world, room);
    volcanoSetup(world, room);
    theatreSetup(world, room);
    whaleSetup(world, room);
    radio(world, `enter:${map.id}`);
    if (room.crest) callout(world, 'The Family Portrait', 'Set each portrait to the keepsake they hold in the great portrait');
    if (room.bell) callout(world, 'Ding... ding...', bellWords(room));
    if (room.recipe) callout(world, 'The cauldron bubbles', recipeWords(room));
    for (const m of world.mobs) {
      toughen(world, m);
      settle(m);
    }
  } else {
    world.spawner = room.spawner;
    world.mobs = [...room.spawner.slots.map((s) => s.mob), ...room.adds].filter((m) => m && m.hp > 0);
  }
  // Walking out of a fight calms it down.
  for (const m of world.mobs) if (m.engaged) reset(m);
  room.adds = room.adds.filter((m) => m.hp > 0 && world.mobs.includes(m));
  run.room = room;
  run.callout = null;
  run.zones = [];
  run.shots = [];
  run.wipeIn = 0;
  run.standIn = 0;
}

// Keeps a monster near its spot until something picks a fight.
function settle(m) {
  m.home ??= m.x;
  m.fx1 ??= m.x1;
  m.fx2 ??= m.x2;
  m.x1 = Math.max(m.fx1, m.home - LEASH);
  m.x2 = Math.min(m.fx2, m.home + LEASH);
}

function reset(m) {
  Object.assign(m, {
    hp: m.def.hp, engaged: false, threat: {}, taunt: null, windup: 0, mech: null, shield: false, vulnUntil: 0,
    frozenUntil: 0, poison: null, x: m.home ?? m.x, state: 'idle', stagger: 0, knockVx: 0, aggroUntil: 0, charging: null,
    cast: null, castPose: null, castEnd: null, goto: null, fly: null, lift: null, swoop: null, skim: null, hang: false, ringsAt: null, alone: false, back: false,
  });
  settle(m);
}

export function roomCleared(world) {
  return Boolean(world.dungeon?.room?.cleared);
}

// The room's task, as { label, have, need }, or null.
export function taskProgress(world) {
  const run = world.dungeon;
  const task = world.map.task;
  if (!run?.room || !task) return null;
  if (task.kind === 'keys') return { label: task.label, have: run.room.keysGot, need: task.count };
  const kind = task.object ?? (task.kind === 'light' ? 'glowcap' : 'cage');
  const list = run.room.objects.filter((o) => o.kind === kind);
  if (kind === 'starlamp') return { label: task.label, have: lampsLit(run.room), need: list.length };
  if (kind === 'cue' && run.room.cues) return { label: task.label, ...cueCount(run.room) };
  if (kind === 'dispenser') return { label: task.label, ...recipeCount(run.room) };
  return { label: task.label, have: list.filter((o) => o.done).length, need: list.length };
}

function mobsLeft(world) {
  const room = world.dungeon.room;
  return room.spawner.slots.filter((s) => s.mob && s.mob.hp > 0).length + room.adds.filter((m) => m.hp > 0).length;
}

function checkClear(world) {
  const run = world.dungeon;
  const room = run.room;
  if (room.cleared || mobsLeft(world)) return;
  const task = taskProgress(world);
  if (task && task.have < task.need) return;
  room.cleared = true;
  const last = DUNGEONS[run.id].rooms.at(-1) === world.map.id;
  if (last) {
    run.done = true;
    callout(world, `${DUNGEONS[run.id].name} cleared!`, 'Your rewards are on their way');
  } else {
    callout(world, 'Room cleared!', 'The way ahead is open');
    radio(world, `clear:${world.map.id}`);
  }
  world.juice.push({ type: 'shake', mag: 2, dur: 0.4 });
  for (const g of groupOf(world)) {
    if (g.bot && !g.bot.down && Math.random() < 0.5) groupSay(world, g.bot, last ? 'dgDone' : world.mobs.some((m) => m.def.boss) ? 'dgBoss' : 'dgClear', { boss: world.mobs.find((m) => m.def.boss)?.def.name ?? null });
  }
}

// A sealed exit stays shut until the room is cleared.
export function portalSealed(world, portal) {
  return Boolean(portal.sealed && world.dungeon && !roomCleared(world));
}

// ---------- Talking to the room: glowcaps, cages ----------

// (the Canopy Door's trumpets, render/canopydoor/: his words come slowly, so you wait and listen)
const CHANNEL = { glowcap: 1, cage: 1.5, trumpet: 4.5, ...MANOR_CHANNEL, ...AQUA_CHANNEL, ...CARNIVAL_CHANNEL, ...OBS_CHANNEL, ...VOLCANO_CHANNEL, ...THEATRE_CHANNEL, ...WHALE_CHANNEL };
// What the log says when someone finishes one (the cages and portraits have their own).
const DONE_LINE = { glowcap: ['lit a glowcap', '#ffe9a0'], trumpet: ['heard a word from the old tree', '#ffe9a0'], lantern: ['lit a garden lantern', '#ffe9a0'], book: ['shelved a lost book', '#c9b6ff'], lever: ['pulled a door lever', '#ffd66b'], coral: ['lit a lantern coral', '#9fe8ff'], clam: ['opened a giant clam', '#ffe6f2'], fishtank: ['let the fish out of a tank', '#9fe6f6'], windbox: ['wound a music box', '#ffd36b'], prize: ['popped a prize balloon', '#ff9ab8'], starlamp: ['lit the last star lamp', '#fff3a6'], starlamp1: ['lit a star lamp', '#fff3a6'], crystal: ['gathered a sugar crystal', '#ff9ad8'], dispenser: ['finished the recipe', '#ffd36b'], ticket: ['found a lost ticket', '#ffd0e4'], cue: ['hit the last cue', '#ffe08a'], mooring: ['tied down a mooring', '#c8a070'], airbloom: ['tended an air-bloom', '#9fe8ff'] };

function objectNear(world, body, reach = 26) {
  const room = world.dungeon?.room;
  if (!room || !body.onGround) return null;
  return room.objects.find((o) => !o.done && Math.abs(o.x - body.x) < reach && Math.abs(body.y - o.y) <= 4) ?? null;
}

// Up near something usable: start lighting or freeing it.
export function dungeonInteract(world) {
  const o = objectNear(world, world.body);
  if (!o) return false;
  if (o.kind === 'book' && !bookFor(world.dungeon.room, o, 'you')) return false;
  if (world.dungeon.room.objects.some((x) => x.engagedBy && x !== o)) return true;
  world.channel = { obj: o, t: o.progress * CHANNEL[o.kind], dur: CHANNEL[o.kind], x: world.body.x };
  return true;
}

// Whether member `id` can use book `o`: their own (at its gap), or a flying one while carrying nothing.
function bookFor(room, o, id) {
  return o.carrier ? o.carrier === id : !carrying(room, id);
}

function finish(world, o, who, id = 'you') {
  // A candy goes in the pot; the room is done once the recipe is exact.
  if (o.kind === 'dispenser' && !addCandy(world, o)) {
    world.juice.push({ type: 'loot', x: o.x, y: o.y - 30, color: '#ffd36b' });
    return;
  }
  // An air-bloom opens only on the lungs' breath out.
  if (o.kind === 'airbloom' && !tendBloom(world, o)) return;
  // A cue lamp counts only in the sequence it flashed; a wrong one plays the sequence again.
  if (o.kind === 'cue' && !pressCue(world, o)) {
    world.juice.push({ type: 'loot', x: o.x, y: o.y - 30, color: '#ffe08a' });
    return;
  }
  // A star lamp flips with its neighbours; the hall is done once all of them shine.
  if (o.kind === 'starlamp' && !pressLamp(world, o)) {
    world.juice.push({ type: 'loot', x: o.x, y: o.y - 30, color: '#fff3a6' });
    return;
  }
  // A clam opens only in the bell's order.
  if (o.kind === 'clam' && !openClam(world, o)) return;
  // Queen Coralie's fish tanks: when they were let out (render/aquarium.js swirls them away).
  if (o.kind === 'fishtank') o.openAt = world.now;
  // A lost book: caught (it follows its carrier), or shelved by its carrier at its gap.
  if (o.kind === 'book' && !shelveBook(world, o, id, who)) {
    world.juice.push({ type: 'loot', x: o.fx ?? o.x, y: (o.fy ?? o.y) - 30, color: '#c9b6ff' });
    return;
  }
  // A portrait turns to its next picture; it checks itself a moment later (checkPortraits), which
  // comes back here with `checked` to lock it.
  if (o.kind === 'portrait' && !o.checked) {
    turnPortrait(world, o);
    o.progress = 0;
    world.juice.push({ type: 'loot', x: o.x, y: o.y - 30, color: '#c9b6ff' });
    return;
  }
  o.done = true;
  o.progress = 1;
  o.doneAt = world.now;
  if (following(world)) world.net.runLeader(world, { op: 'obj', map: world.map.id, i: o.id });
  const task = taskProgress(world);
  const count = task ? ` (${task.have}/${task.need})` : '';
  if (DONE_LINE[o.kind]) world.log(`${who} ${DONE_LINE[o.kind][0]}${count}.`, DONE_LINE[o.kind][1]);
  if (o.kind === 'portrait') {
    world.log(`${FAMILY[o.slot]} smiles: the ${CREST[o.face]}${count}. The portrait clicks into place!`, '#c9b6ff');
    if (task && task.have >= task.need) callout(world, 'The whole family smiles!', 'The door to the ballroom swings open');
  }
  // (his whole sentence heard: the root door at the bottom of the trunk opens with the room)
  if (o.kind === 'trumpet' && task && task.have >= task.need) callout(world, '"...you... came... back..."', 'The old tree remembers you');
  if (o.kind === 'cage') {
    world.log(`${who} freed a Sprout${count}!`, '#bff0dc');
    // Every Sprout freed follows the group and cheers it on for the rest of the run.
    world.dungeon.cheer = (world.dungeon.cheer ?? 0) + 1;
    callout(world, 'A Sprout cheers you on!', `Sprout Cheer x${world.dungeon.cheer}: +${world.dungeon.cheer * 4}% damage`);
    radio(world, 'cheer');
    world.numbers.push({ x: o.x, y: o.y - 44, text: 'Thank you!', color: '#9be08f', t: 0, small: true });
  }
  world.juice.push({ type: 'loot', x: o.x, y: o.y - 16, color: o.kind === 'cage' ? '#9be08f' : '#ffd66b' });
}

function tickChannels(world, dt, group) {
  const run = world.dungeon;
  // (the gallery's portraits check themselves a moment after they're last turned: world/manor.js)
  if (run.room?.crest) checkPortraits(world, run.room, (o) => {
    o.checked = true;
    finish(world, o, 'The portrait');
  });
  const ch = world.channel;
  if (ch) {
    const b = world.body;
    if (world.dead || ch.obj.done || Math.abs(b.x - ch.x) > 4 || world.attackTimer > 0) world.channel = null;
    else {
      ch.t += dt;
      ch.obj.progress = Math.min(1, ch.t / ch.dur);
      if (ch.t >= ch.dur) {
        finish(world, ch.obj, 'You');
        world.channel = null;
      }
    }
  }
  // Party members work on their own tasks.
  for (const g of group) {
    const br = g.bot?.brain;
    if (!br?.task || g.bot.down) continue;
    const o = br.task;
    // (Mid-fight they only work things a fight needs worked, like Queen Coralie's fish tanks.)
    if (o.done || (run.combat && o.kind !== 'fishtank') || Math.abs(o.x - g.body.x) > 20 || Math.abs(o.y - g.body.y) > 6 || !g.body.onGround) {
      br.taskT = 0;
      continue;
    }
    br.taskT = (br.taskT ?? 0) + dt;
    o.progress = Math.max(o.progress, Math.min(1, br.taskT / CHANNEL[o.kind]));
    if (!g.bot.attack) g.bot.attack = { pose: 'pray', t: 0, dur: 0.6 };
    if (br.taskT >= CHANNEL[o.kind]) {
      finish(world, o, g.name, g.id);
      br.task = null;
      br.taskT = 0;
    }
  }
  // Root keys on the floor go to whoever walks over them.
  const room = run.room;
  for (const k of room.keys) {
    if (k.got) continue;
    k.t += dt;
    const g = group.find((m) => isUp(world, m) && Math.abs(m.body.x - k.x) < 18 && Math.abs(m.body.y - k.y) < 30);
    if (!g) continue;
    k.got = true;
    room.keysGot++;
    const task = taskProgress(world);
    world.log(`${g.bot ? g.name : 'You'} found an acorn key (${task.have}/${task.need}). It flies up to the heartwood door!`, '#ffd66b');
    // (it flies to its keyhole in the door: render/rootgate/ fills one more)
    world.juice.push({ type: 'loot', x: 800 + (task.have - 2) * 66, y: 356, color: '#ffe68c' });
    world.juice.push({ type: 'loot', x: k.x, y: k.y - 10, color: '#ffd66b' });
    if (task.have >= task.need) callout(world, 'The heartwood door unlocks!', 'Clear the rest and head through');
  }
}

// ---------- The end of a run: grade and rewards ----------

// The run's grade: S for a quick clean run, down to C. `secs` is how long it took.
export function gradeOf(secs, wipes, downs) {
  if (wipes === 0 && downs <= 2 && secs <= 12 * 60) return 'S';
  if (wipes === 0 && secs <= 16 * 60) return 'A';
  if (wipes <= 1) return 'B';
  return 'C';
}
const GRADE_BONUS = { S: 1.5, A: 1.25, B: 1.1, C: 1 };
const GRADE_ORDER = ['C', 'B', 'A', 'S'];

// The set piece for this hero's job from a dungeon's set (one they're missing first), or null.
function setPieceFor(char, set) {
  const family = JOBS[char.job]?.family;
  if (!SETS[set] || !GEAR_FAMILIES.includes(family)) return null;
  const owned = new Set([...Object.values(char.equipment), ...char.inventory.equip].filter(Boolean).map((e) => e.id));
  const missing = SET_SLOTS.filter((s) => !owned.has(setPieceId(set, family, s)));
  return setPieceId(set, family, pick(missing.length ? missing : SET_SLOTS));
}

// The rewards for clearing a dungeon. Nothing to open: they land in your bag a moment after the
// last room is cleared (tickDungeon), once the boss's own scene has played.
function clearRewards(world) {
  const run = world.dungeon;
  const def = DUNGEONS[run.id];
  const reward = def.reward;
  const char = world.char;
  run.paid = true;
  const o = world.body;
  const secs = world.now - run.start;
  const grade = gradeOf(secs, run.wipes, run.downs);
  // The first clear of the day brings a bonus; Hard doubles everything.
  const rec = ((char.dungeons ??= {})[run.id] ??= { clears: 0, hardClears: 0, best: null, bestTime: null, day: null });
  const daily = rec.day !== today();
  const k = GRADE_BONUS[grade] * (run.hard ? HARD.reward : 1);
  const exp = Math.round(reward.exp * k);
  const gold = Math.round(reward.gold * k);
  const cash = reward.cash + (daily ? 500 : 0);
  const levels = gainExp(char, exp);
  char.gold += gold;
  char.cash = (char.cash ?? 0) + cash;
  world.log(`Dungeon cleared! +${exp} EXP, +${gold} gold, +${cash} Cash`, '#ffe36b');
  const give = (inst) => {
    if (addItem(char.inventory, inst)) world.log(`Received ${itemName(inst)}!`, '#ffd66b');
    else world.log(`Your bag is full, so the ${itemName(inst)} is left behind...`, '#ffb3c6');
  };
  // (A piece of job gear came with every clear until the gear was retired, 2026-11-16; new gear
  // will bring its own.)
  // A piece of the dungeon's own set: sure on Hard or the day's first clear, half the time otherwise.
  if (def.set && (run.hard || daily || Math.random() < 0.5)) {
    const piece = setPieceFor(char, def.set);
    if (piece) give(makeEquip(piece, { rarity: run.hard ? 2 : 1, variant: 'roll' }));
  }
  // A capsule ticket for the day's first clear, and one more on Hard.
  const tickets = (daily ? 1 : 0) + (run.hard ? 1 : 0);
  if (tickets && addItem(char.inventory, 'gacha_ticket', tickets)) world.log(`Received Capsule Ticket x${tickets}.`, ITEMS.gacha_ticket.color);
  for (const it of reward.items) {
    const qty = it.qty * (run.hard ? 2 : 1) + (daily && it.id === (def.token ?? 'hollow_acorn') ? 5 : 0);
    if (addItem(char.inventory, it.id, qty)) world.log(`Received ${ITEMS[it.id].name} x${qty}.`, ITEMS[it.id].color);
  }
  // Party Tokens (data/coop.js): three times as many on Hard, and Hard's own crown, sure on the
  // first Hard clear and now and then after.
  const tokens = run.hard ? CLEAR_TOKENS.hard : CLEAR_TOKENS.normal;
  if (addItem(char.inventory, 'party_token', tokens)) world.log(`Received Party Token x${tokens}.`, ITEMS.party_token.color);
  if (run.hard && (!rec.hardClears || Math.random() < 0.15) && addItem(char.inventory, makeCash('cash_rootwood_crown'))) {
    world.log(`Hard clear! Received ${ITEMS.cash_rootwood_crown.name}, only found on Hard.`, '#7fd1a0');
  }
  // Your first Hard clear anywhere: a Paper Crane folds itself from the boss's crown (data/mounts.js).
  if (run.hard) giveMount(world, 'crane', "It folded itself out of the boss's crown.");
  // The records: clears, best grade and time, Hard unlocked.
  rec.clears += 1;
  if (run.hard) rec.hardClears += 1;
  if (!rec.best || GRADE_ORDER.indexOf(grade) > GRADE_ORDER.indexOf(rec.best)) rec.best = grade;
  if (rec.bestTime == null || secs < rec.bestTime) rec.bestTime = Math.round(secs);
  rec.day = today();
  if (rec.clears === 1) world.log(`Hard mode for ${def.name} is open! Ask ${def.warden[0].toUpperCase()}${def.warden.slice(1)} at the gate.`, '#ffe36b');
  world.juice.push({ type: 'loot', x: o.x, y: o.y - 20, color: '#ffd66b' }, { type: 'shake', mag: 2, dur: 0.3 });
  world.fx.push({ kind: 'levelup', x: o.x, y: o.y, t: 0, dur: 1.6 });
  if (levels > 0) {
    world.events.push({ type: 'levelup', level: char.level });
    world.log(`Level up! You are now level ${char.level}.`, '#ffe36b');
  }
  // The run's result card.
  const notes = [run.hard ? 'Hard' : 'Normal', `${run.wipes} wipe${run.wipes === 1 ? '' : 's'}`, `${run.downs} down${run.downs === 1 ? '' : 's'}`, daily ? 'daily bonus!' : null].filter(Boolean).join(' · ');
  playScene(world, `${run.id}_results`, { grade, time: clock(secs), notes, bonus: `${Math.round((GRADE_BONUS[grade] - 1) * 100)}%` });
}

// ---------- Threat ----------

// Wakes a monster and its whole pack up.
function engage(world, m, by = null) {
  if (!m.engaged) {
    const pack = m.spawn?.pack;
    const list = pack ? world.mobs.filter((o) => o.spawn?.pack === pack && o.hp > 0 && !o.engaged) : [m];
    list.forEach((o, k) => {
      // (One waiting disguised as part of the room gives itself away first, its pack a beat apart:
      // the Moonlit Manor's residents, data/maps.js lurkAt, render/manorlurk.js.)
      if (o.spawn?.lurk && !o.revealed) {
        o.revealed = true;
        o.appear = { t: 0, delay: k * 0.18, dur: LURK_TIME[o.spawn.lurk] ?? 1.2 };
      }
      o.engaged = true;
      o.threat ??= {};
      o.x1 = o.fx1 ?? o.x1;
      o.x2 = o.fx2 ?? o.x2;
      o.atkT = between(0.5, 1.1);
      if (by) o.threat[by] = Math.max(o.threat[by] ?? 0, 1);
    });
    if (m.def.boss) {
      callout(world, m.def.name, BOSS_LINES[m.def.mech] ?? '');
      // Each boss meets the group with a scene, once a run.
      const run = world.dungeon;
      run.met ??= {};
      if (!run.met[m.def.mech]) {
        run.met[m.def.mech] = true;
        // The whole group is set down at once on a safe spot to watch it together (the player,
        // 2026-11-28: "Players need to instantly teleport and stop on a safe spot to watch the
        // entrance"), turned to face the boss, the helpers' plans dropped.
        // (Or, for a scene that opens with the group walking in, set down a little way back and
        // walked in together: the scene's `walkin`, world/director.js.)
        const id = `${run.id}_${m.def.mech}`;
        const walk = Boolean(SCENES[id]?.slice(0, 3).some((st) => st.walkin));
        haltForScene(world, m, walk);
        playScene(world, id);
        // (dark from the very first frame, so nobody is seen stepping back)
        if (walk && world.cine) world.cine.fade = { a: 1, color: '#140a1c' };
      }
    }
  }
  if (by) m.threat[by] = Math.max(m.threat[by] ?? 0, 1);
}

// Where the group watches a boss's entrance from: on the boss's own floor, a fair way back from it on
// the side the group came from (the map can name its own, `watchSpot: { x }`), clear of furniture and
// ledges. Each member stands a step behind the one before.
const WATCH_BACK = 230;
const WATCH_GAP = 30;
// A boss not yet met, whose entrance scene is still to come: out of sight until it plays (the player,
// 2026-11-29: "bosses shouldn't show before entrance"); its scene brings it on.
export function bossWaiting(world, m) {
  const run = world.dungeon;
  return Boolean(run && m.def.boss && !m.engaged && !run.met?.[m.def.mech] && SCENES[`${run.id}_${m.def.mech}`]);
}

function haltForScene(world, m, walkIn = false) {
  const nav = navOf(world.map);
  const run = world.dungeon;
  const floor = nav.surfaces[surfaceBelow(nav, m.x, m.y - 4)] ?? nav.surfaces[nav.ground];
  const group = groupOf(world).filter((g) => g.body);
  const you = group.find((g) => g.id === 'you');
  const side = Math.sign((you?.body.x ?? m.x - 1) - m.x) || -1;
  const clampX = (x) => Math.max(floor.x1 + 16, Math.min(floor.x2 - 16, x));
  const spot = clampX(world.map.watchSpot?.x ?? m.x + side * WATCH_BACK);
  // the player in front, the helpers lined up behind (further from the boss)
  const order = [...group].sort((p, q) => (p.id === 'you' ? -1 : q.id === 'you' ? 1 : 0));
  if (walkIn) world.walkIn = { side, bossX: m.x, clamp: clampX, floorY: (x) => floor.yAt(x), members: [] };
  order.forEach((g, i) => {
    const b = g.body;
    const x = clampX(spot + side * WATCH_GAP * i);
    if (walkIn) world.walkIn.members.push({ body: b, to: x });
    else if (Math.abs(b.x - x) > 4 || Math.abs(b.y - floor.yAt(x)) > 2) {
      world.juice.push({ type: 'loot', x: b.x, y: b.y - 24, color: '#f4eaff' });
      world.juice.push({ type: 'loot', x, y: floor.yAt(x) - 24, color: '#f4eaff' });
    }
    b.x = x;
    b.y = floor.yAt(x);
    b.vx = 0;
    b.vy = 0;
    b.rope = null;
    b.onGround = true;
    b.dropTimer = 0;
    b.facing = Math.sign(m.x - x) || b.facing;
    const br = g.bot?.brain;
    if (br) {
      br.goal = null;
      br.path = null;
    }
  });
  // nothing left waiting to go off on them
  if (run) run.zones = run.zones.filter((z) => z.from === m);
  world.channel = null;
}

const BOSS_LINES = {
  capper: '"Who is trampling my garden?! Those seeds are COUNTED!"',
  chanterelle: '"Boots OFF my mushroom beds! Honestly, the manners these days."',
  boar: '"HALT! Who goes there?! ...You smell like acorns."',
  gnarl: '"Hrrmm... too noisy... far too noisy..."',
  twins: '"Guests, Minuet." "Ooh, LOVELY! One, two... BOO!"',
  moray: '"Sister, guests! Shall we share them?"',
  abyssia: '"Down here, darlings, the light is MINE."',
  coralie: '"Who disturbs the drowned court?"',
  leonie: '"Ladies and gentlemen... the main event!"',
  marionetta: '"Such lovely limbs. They need strings."',
  gearheart: '"Tick. Tock. The show must go on."',
  folio: '"SHHH! This is a library!"',
  eclipse: '"Light and dark, sister. Shall we?"',
  astraea: '"Nothing will fall. Nothing will ever fall again."',
  toffee: '"Hold still! This hammer needs testing!"',
  gretel: '"Halt! None shall pass the gingerbread wall!"',
  bonbon: '"Nobody leaves before dessert!"',
  velvet: '"Shoes OFF in my hallway!"',
  marigold: '"Oh! More guests! Do stay. Stay forever."',
  mugboss: '"Got a minute? Just one more thing..."',
  noodledragon: '"SLUUURP. Three minutes. Then dinner."',
  monday: '"Good MORNING. It is Monday. It is ALWAYS Monday."',
  gale: '"Stowaways! Lovely. Everyone off at the next cloud!"',
  matriarch: '"This whale is OURS now. Every last inch of it."',
  whaledream: '"...mmh... five more minutes... five more centuries..."',
  whalestorm: '"Go AWAY! Everybody goes away anyway!"',
};

// A queued hit landing on a monster: wakes it, and adds threat for whoever hit it. Returns the
// damage to deal (dazed monsters take more; a shielded boss takes less).
export function noteHit(world, m, h) {
  const run = world.dungeon;
  const who = h.party ?? 'you';
  let damage = h.miss ? 0 : h.damage;
  if (m.vulnUntil > world.now) damage = Math.round(damage * 1.5);
  if (m.shield) damage = Math.round(damage * 0.5);
  // The Sprouts' cheering.
  const body = groupOf(world).find((g) => g.id === who)?.body;
  damage = Math.round(damage * cheerOf(run) * manorHitMul(world, m) * aquaHitMul(world, m) * carnivalHitMul(world, m) * obsHitMul(world, m) * volcanoHitMul(world, m, body) * theatreHitMul(world, m) * whaleHitMul(world, m));
  // (Gnarlroot can't be beaten, only calmed: blows bring him down to a third, no further, until the
  // tendrils holding Yomogi are cut.)
  if (m.def.mech === 'gnarl' && !m.mech?.freed) damage = Math.max(0, Math.min(damage, Math.ceil(m.hp - m.def.hp * 0.3)));
  engage(world, m, who);
  m.threat[who] = (m.threat[who] ?? 0) + Math.max(1, damage) * (run.roles[who] === 'tank' ? TANK_THREAT : 1);
  return damage;
}

// Healing makes every monster in the fight a little angry at the healer.
function healThreat(world, who, amount) {
  for (const m of world.mobs) if (m.engaged && m.hp > 0) m.threat[who] = (m.threat[who] ?? 0) + amount * 0.5;
}

// A monster turns on `who` and sticks with them for `hold` seconds.
function taunt(world, m, who, hold) {
  engage(world, m, who);
  const top = Math.max(0, ...Object.values(m.threat));
  m.threat[who] = top * 1.2 + 50;
  m.taunt = { id: who, until: world.now + hold };
}

// Every monster within `range` turns on `who` (a Warrior's War Cry or taunting blow), in the colour of the path
// that cried it (`school`; yours by default).
export function provoke(world, who, body, range = PROVOKE.range, hold = PROVOKE.hold, school = who === 'you' ? pathSchool(world.char) : 'steel') {
  if (who === 'you' && following(world)) world.net.runLeader(world, { op: 'provoke', map: world.map.id, range, hold });
  let n = 0;
  for (const m of world.mobs) {
    if (m.hp <= 0 || m.def.fight?.mender || Math.abs(m.x - body.x) > range || Math.abs(m.y - body.y) > 120) continue;
    taunt(world, m, who, hold);
    n++;
  }
  world.fx.push({ kind: 'roar', school, x: body.x, y: body.y, r: range, t: 0, dur: 0.6 });
  return n;
}

// The warrior's Chain Hook in a dungeon: the monsters it catches turn on `who` and get dragged
// over, lined up in front of them for the group (bosses are too heavy to move).
export function hookMobs(world, who, body, mobs, dir) {
  if (who === 'you' && following(world)) world.net.runLeader(world, { op: 'hook', map: world.map.id, mobs: mobs.map((m) => m.net).filter(Boolean), dir });
  mobs.forEach((m, i) => {
    taunt(world, m, who, 2);
    if (!m.def.boss) yank(m, body.x + dir * (m.def.w / 2 + 14 + i * 14));
  });
}

// ---------- Hurting and healing the group ----------

export function hurtMember(world, g, raw, fromX, { knock = false, pierce = false } = {}) {
  if (!isUp(world, g)) return 0;
  // A friend online takes the hit in their own game.
  if (g.remote) {
    world.net.runTo(world, g.id, { op: 'hurt', raw, fromX, knock, pierce });
    return raw;
  }
  if (world.dungeon?.hard) raw *= HARD.hurt;
  const body = g.body;
  if (g.bot) {
    const bot = g.bot;
    // (The Stormwall's thunderhead answers a blow on a friend near him too.)
    if (Math.abs(body.x - world.body.x) < 400) cloudBolt(world, fromX, body.y);
    const dmg = absorb(world, body, bot.buffs, Math.round((pierce ? raw : damageTaken(raw, bot.stats.wdef)) * (bot.stats.guard ?? 1) * (1 - cutOf(bot.buffs, world.now))));
    bot.hp = Math.max(0, bot.hp - dmg);
    bot.hurt = 0.3;
    world.numbers.push({ x: body.x, y: body.y - body.h - 6, text: `${dmg}`, color: '#ff8fa8', t: 0, small: true });
    if (knock) knockBack(body, fromX);
    if (bot.hp <= 0) {
      bot.down = true;
      if (world.dungeon) world.dungeon.downs += 1;
      bot.attack = null;
      bot.brain.target = null;
      bot.brain.task = null;
      groupSay(world, bot, 'dgDown');
      world.log(`${bot.name} is down!`, '#ff8fa8');
    }
    return dmg;
  }
  if (world.god) return 0;
  const char = world.char;
  const s = world.stats;
  let dmg = absorb(world, body, char.buffs, Math.round((pierce ? raw : damageTaken(raw, s.wdef)) * (s.guard ?? 1) * (1 - cutOf(char.buffs, world.now)) * (1 - gaugeGuard(world, fromX))));
  if (s.manaShield > 0) {
    const toMp = Math.min(char.mp, Math.floor(dmg * s.manaShield));
    char.mp -= toMp;
    dmg -= toMp;
  }
  char.hp = Math.max(0, char.hp - dmg);
  world.numbers.push({ x: body.x, y: body.y - body.h - 6, text: `${dmg}`, color: '#ff6b8a', t: 0 });
  world.invuln = Math.max(world.invuln, 0.7);
  world.juice.push({ type: 'hurt', x: body.x, y: body.y - body.h / 2 });
  world.channel = null;
  if (knock) knockBack(body, fromX);
  if (char.hp <= 0) {
    world.dead = true;
    if (world.dungeon) world.dungeon.downs += 1;
    world.events.push({ type: 'death' });
    world.log('You fainted! Your group can get you back up after the fight.', '#ff6b8a');
  }
  hurtProcs(world, dmg);
  return dmg;
}

function healMember(world, g, amount, by) {
  if (!isUp(world, g)) return 0;
  if (g.remote) {
    world.net.runTo(world, g.id, { op: 'heal', amount: Math.round(amount) });
    world.numbers.push({ x: g.body.x, y: g.body.y - g.body.h - 10, text: `+${Math.round(amount)}`, color: '#7ee081', t: 0, small: true });
    return Math.round(amount);
  }
  const max = maxHpOf(world, g);
  const before = hpOf(world, g);
  const after = Math.min(max, before + Math.round(amount));
  if (g.bot) g.bot.hp = after;
  else world.char.hp = after;
  world.numbers.push({ x: g.body.x, y: g.body.y - g.body.h - 10, text: `+${after - before}`, color: '#7ee081', t: 0, small: Boolean(g.bot) });
  world.fx.push({ kind: 'heal', x: g.body.x, y: g.body.y, t: 0, dur: 0.8 });
  healThreat(world, by, after - before);
  return after - before;
}

// Your heal spells also heal party members they reach.
export function healMembers(world, pct, box) {
  // Following a friend's run, the leader's game heals the bots there.
  if (following(world)) world.net.runLeader(world, { op: 'groupheal', map: world.map.id, pct, box });
  for (const g of groupOf(world)) {
    if (g.id === 'you' || !isUp(world, g)) continue;
    const b = g.body;
    if (b.x < box.x || b.x > box.x + box.w || b.y - b.h > box.y + box.h || b.y < box.y) continue;
    healMember(world, g, maxHpOf(world, g) * pct, 'you');
  }
}

// ---------- Support magic ----------

// Shield Wall and Rally Cry take a share off every hit (never more than 60%).
export function cutOf(buffs, now) {
  let cut = 0;
  for (const b of Object.values(buffs ?? {})) if (b.until > now && b.values?.dmgCut) cut += b.values.dmgCut;
  return Math.min(0.6, cut);
}

// A barrier soaks up damage before HP; it pops when used up. Returns the damage left over.
export function absorb(world, body, buffs, dmg) {
  for (const b of Object.values(buffs ?? {})) {
    if (!(b.shield > 0) || b.until <= world.now || dmg <= 0) continue;
    const take = Math.min(b.shield, dmg);
    b.shield -= take;
    dmg -= take;
    world.numbers.push({ x: body.x + 10, y: body.y - body.h - 2, text: `(${take})`, color: '#9fd8ff', t: 0, small: true });
    if (b.shield <= 0) {
      b.until = world.now;
    }
  }
  return dmg;
}

// A support buff on one member of the group: yours lands in your buffs, a party member's in theirs.
export function giveBuff(world, g, id, name, values, duration) {
  const max = maxHpOf(world, g);
  const b = { until: world.now + duration, since: world.now, values, name };
  if (values.barrier) b.shield = Math.round(max * values.barrier);
  if (g.remote) world.net.runTo(world, g.id, { op: 'buff', id, name, values, duration, shield: b.shield });
  else if (g.bot) (g.bot.buffs ??= {})[id] = b;
  else world.char.buffs[id] = b;
}

// A party buff spell reaching the members in `box` (you got yours already).
export function buffMembers(world, id, name, params, box) {
  if (following(world)) world.net.runLeader(world, { op: 'groupbuff', map: world.map.id, id, name, params, box });
  for (const g of groupOf(world)) {
    if (g.id === 'you' || !isUp(world, g) || !inBox(g.body, box)) continue;
    giveBuff(world, g, id, name, params.buff, params.duration);
    world.fx.push({ kind: 'buffcast', skill: id, name, x: g.body.x, y: g.body.y, t: 0, dur: 1.1 });
  }
}

const inBox = (b, box) => b.x >= box.x && b.x <= box.x + box.w && b.y - b.h <= box.y + box.h && b.y >= box.y;

// The fallen party member a Revive in `box` would reach.
export function reviveTarget(world, box) {
  if (!world.dungeon) return null;
  return groupOf(world).find((g) => g.id !== 'you' && !isUp(world, g) && inBox(g.body, box)) ?? null;
}

export function reviveMember(world, g, pct) {
  revive(world, g, pct);
}

// Party members' buffs: Renew heals every second; they run out.
function tickBuffs(world, group, dt) {
  for (const g of group) {
    const buffs = g.bot?.buffs;
    if (!buffs) continue;
    for (const [id, b] of Object.entries(buffs)) {
      if (b.until <= world.now || g.bot.down) {
        delete buffs[id];
        continue;
      }
      if (!b.values.regenPct) continue;
      b.tick = (b.tick ?? 1) - dt;
      if (b.tick > 0) continue;
      b.tick = 1;
      const max = maxHpOf(world, g);
      if (g.bot.hp < max) {
        const add = Math.min(max - g.bot.hp, Math.round(max * b.values.regenPct));
        g.bot.hp += add;
        world.numbers.push({ x: g.body.x, y: g.body.y - g.body.h - 10, text: `+${add}`, color: '#9be08f', t: 0, small: true });
      }
    }
  }
}

function revive(world, g, pct) {
  if (g.remote) {
    world.net.runTo(world, g.id, { op: 'revive', pct });
    return;
  }
  if (g.bot) {
    g.bot.down = false;
    g.bot.hp = Math.round(g.bot.stats.maxHp * pct);
    groupSay(world, g.bot, 'dgUp');
  } else {
    world.dead = false;
    world.char.hp = Math.max(1, Math.round(world.stats.maxHp * pct));
    world.invuln = 2;
  }
  world.fx.push({ kind: 'levelup', x: g.body.x, y: g.body.y, t: 0, dur: 1.2 });
  world.log(`${g.bot ? g.name : 'You'} ${g.bot ? 'is' : 'are'} back on ${g.bot ? 'their' : 'your'} feet!`, '#bff0dc');
}

// ---------- Monsters ----------

function pickTarget(world, m, up) {
  if (!up.length) return null;
  if (m.taunt && m.taunt.until > world.now) {
    const t = up.find((g) => g.id === m.taunt.id);
    if (t) return t;
  }
  let best = null;
  let top = 0;
  for (const g of up) {
    const v = m.threat[g.id] ?? 0;
    if (v > top) {
      top = v;
      best = g;
    }
  }
  return best ?? up.reduce((a, b) => (Math.abs(a.body.x - m.x) <= Math.abs(b.body.x - m.x) ? a : b));
}

const reachOf = (m) => (m.def.fight.range ?? m.def.fight.reach) + m.def.w / 2;

// A monster chasing someone on a floor below hops off its ledge after them: a short eased arc
// down onto whatever is under the edge, and from then on it walks that floor. (Rooms are tall now,
// so a pack woken on a ledge mustn't stand stuck at the edge while the group fights below.)
function startHop(world, m, dir) {
  const nav = navOf(world.map);
  const nx = (dir > 0 ? m.x2 : m.x1) + dir * (m.def.w / 2 + 10);
  if (nx < 20 || nx > world.map.width - 20) return false;
  const k = surfaceBelow(nav, nx, m.y + 4);
  const surf = nav.surfaces[k];
  if (!surf || surf.yAt(nx) <= m.y + 8) return false;
  m.hop = { x0: m.x, y0: m.y, x1: nx, y1: surf.yAt(nx), t: 0, dur: 0.35 + Math.min(0.35, (surf.yAt(nx) - m.y) / 900), surf };
  m.state = 'walk';
  return true;
}
function tickHop(m, dt) {
  const h = m.hop;
  if (!h) return false;
  h.t += dt;
  const u = Math.min(1, h.t / h.dur);
  m.x = h.x0 + (h.x1 - h.x0) * u;
  // Up a little first, then down: a hop, not a slide.
  m.y = h.y0 + (h.y1 - h.y0) * u * u - 18 * Math.sin(Math.PI * u) * (1 - u);
  if (u < 1) return true;
  const s = h.surf;
  m.hop = null;
  m.yAt = s.yAt;
  m.y = s.yAt(m.x);
  m.baseY = m.y;
  m.fx1 = s.x1 + m.def.w / 2;
  m.fx2 = s.x2 - m.def.w / 2;
  m.x1 = m.fx1;
  m.x2 = m.fx2;
  m.home = m.x;
  return true;
}

// One engaged monster's turn: step toward its target, wind up, swing.
function fight(world, m, up, dt) {
  const now = world.now;
  m.flash = Math.max(0, m.flash - dt);
  m.age += dt;
  m.lunge = Math.max(0, (m.lunge ?? 0) - dt);
  // (Giving itself away, out of its disguise: it acts once it's out.)
  if (m.appear) {
    m.appear.t += dt;
    m.phase += dt;
    if (m.appear.t < m.appear.delay + m.appear.dur) {
      m.state = 'idle';
      return;
    }
    m.appear = null;
  }
  // (Knocked up or pulled out of the floor mid-burrow: dug up, the burrow's over.)
  if (m.move?.kind === 'burrow' && (m.air > 0 || m.airV > 0 || m.yank)) m.move = null;
  if (tickYank(m, dt) || tickAir(m, dt) || tickHop(m, dt)) return;
  if (m.frozenUntil > now) {
    m.stagger = 0;
    return;
  }
  // (Held where it is by a boss's cast, awake and drawn as itself, not frozen: Lady Abyssia's darlings
  // holding their lanterns up in her Lights Out!, world/aquarium.js.)
  if (m.heldUntil > now) {
    m.state = 'idle';
    m.windup = 0;
    return;
  }
  m.phase += dt;
  m.aggroUntil = now + 1;
  // (Drawn to a Moonlure: over to the lantern, gazing up, no fighting.)
  if (lured(now, m) && m.lureX != null && !m.windup) {
    const dx = m.lureX - m.x;
    m.state = Math.abs(dx) > 3 ? 'walk' : 'idle';
    if (Math.abs(dx) > 3) m.dir = Math.sign(dx);
    m.x = Math.max(m.x1, Math.min(m.x2, m.x + Math.sign(dx) * Math.min(Math.abs(dx), speedOf(m, true) * 1.2 * dt)));
    return;
  }
  if (m.stagger > 0 && !m.def.boss) {
    m.stagger -= dt;
    m.x = Math.max(m.x1, Math.min(m.x2, m.x + m.knockVx * dt));
    m.knockVx *= 0.85;
    return;
  }
  if (m.def.mech && bossMove(world, m, up, dt)) return;
  const f = m.def.fight;
  const target = pickTarget(world, m, up);
  m.target = target?.id ?? null;
  if (!target || f.mender) {
    m.state = 'idle';
    return;
  }
  // (A monster's own move now and then, instead of a swing: see mobMove.)
  if (f.move && !m.windup && mobMove(world, m, target, up, dt)) return;
  const dx = target.body.x - m.x;
  const reach = reachOf(m);
  if (!m.windup) {
    if (Math.abs(dx) > 4) m.dir = Math.sign(dx);
    const stop = f.range ? f.range * 0.8 : reach * 0.7;
    if (Math.abs(dx) > stop) {
      m.state = 'walk';
      m.x += m.dir * speedOf(m, true) * 1.3 * (m.speedK ?? 1) * (m.threadUntil > now ? m.threadSlow ?? 1 : 1) * dt;
    } else m.state = 'idle';
    m.x = Math.max(m.x1, Math.min(m.x2, m.x));
    // Stopped at the edge with its target on a floor below: hop down after them.
    const atEdge = (m.dir < 0 && m.x <= m.x1 + 0.5) || (m.dir > 0 && m.x >= m.x2 - 0.5);
    if (atEdge && !m.def.boss && !m.def.fly && target.body.y > m.y + 30 && Math.abs(dx) > reach * 0.7 && startHop(world, m, m.dir)) return;
  }
  m.atkT -= dt;
  if (m.windup > 0) {
    m.windup -= dt;
    if (m.windup <= 0) {
      m.windup = 0;
      m.lunge = 0.18;
      swing(world, m, up);
    }
  } else if (m.atkT <= 0 && Math.abs(dx) <= reach + 6 && Math.abs(target.body.y - m.y) < (f.range ? 140 : 50)) {
    m.windup = f.windup;
    m.atkT = f.every;
    m.swingAt = target.id;
    // (whether this one will be a shot from afar, as swing() decides it: so the rig winds up the
    // right move)
    m.swingFar = Boolean(f.range) && Math.abs(dx) > reach - f.range + f.reach + 10;
    m.swingMul = 1;
  }
}

// A dungeon monster's own move (`fight.move`), every so often instead of a swing (Chapter 3's
// Hollow, 2026-11-18). Each warns with a zone on the floor first, so the party can step out of it:
//   burrow  (Root Imp) dives into the floor, tunnels over under its target and bursts up there.
//   cloud   (Myconid Shaman) something drowsy gathers on its target's spot, then lands there (its
//           look its own: `move.look`, the Shaman's 'feathers').
//   roll    (Bramble Bear) curls into a bramble ball, revs, then rolls along the floor, bowling
//           over whoever is still in its path.
// Returns true while the monster is busy with it.
function mobMove(world, m, target, up, dt) {
  const mv = m.def.fight.move;
  const cur = m.move;
  if (cur) {
    cur.t += dt;
    if (cur.t > 6) m.move = null;
    else if (cur.kind === 'burrow') tickBurrow(world, m, cur, mv, dt);
    else if (cur.kind === 'cloud') {
      m.state = 'idle';
      if (cur.zone.hit && cur.zone.after > 0.25) m.move = null;
    } else if (cur.kind === 'roll') tickRoll(world, m, cur, mv, up, dt);
    if (!m.move) m.atkT = Math.max(m.atkT, 0.8);
    return true;
  }
  // (Each monster on its own clock, so a pack doesn't all dig in at the same instant.)
  m.moveT = (m.moveT ?? (mv.first ?? mv.every) + (m.uid % 5) * 0.7) - dt;
  if (m.moveT > 0) return false;
  const dx = target.body.x - m.x;
  const sameFloor = Math.abs(target.body.y - m.y) < 20 && target.body.x >= m.x1 - 4 && target.body.x <= m.x2 + 4;
  const later = () => {
    m.moveT = 1.5;
    return false;
  };
  if (mv.kind === 'burrow') {
    if (!sameFloor || Math.abs(dx) < 60 || Math.abs(dx) > 280) return later();
    m.move = { kind: 'burrow', t: 0, at: world.now, phase: 'dig', tx: Math.max(m.x1, Math.min(m.x2, target.body.x)) };
  } else if (mv.kind === 'cloud') {
    if (Math.abs(dx) > 230 || Math.abs(target.body.y - m.y) > 140) return later();
    const nav = navOf(world.map);
    const surf = nav.surfaces[Math.max(0, surfaceBelow(nav, target.body.x, target.body.y))];
    const zone = { kind: 'circle', x: target.body.x, y: surf?.yAt ? surf.yAt(target.body.x) : target.body.y, w: mv.w, warn: mv.warn, damage: Math.round(m.def.atk * mv.mul), from: m, noSprout: true, ...(mv.look ? { look: mv.look } : {}) };
    addZone(world, zone);
    m.dir = Math.sign(dx) || m.dir;
    m.move = { kind: 'cloud', t: 0, at: world.now, zone };
  } else if (mv.kind === 'roll') {
    if (!sameFloor || Math.abs(dx) < 50 || Math.abs(dx) > mv.dist + 40) return later();
    const dir = Math.sign(dx) || 1;
    const end = Math.max(m.x1, Math.min(m.x2, m.x + dir * mv.dist));
    if (Math.abs(end - m.x) < 70) return later();
    const zone = { kind: 'circle', x: (m.x + end) / 2, y: m.y, w: Math.abs(end - m.x) + m.def.w, warn: mv.warn, damage: 0, from: m, tele: true };
    addZone(world, zone);
    m.dir = dir;
    m.move = { kind: 'roll', t: 0, at: world.now, phase: 'rev', dir, end, hit: new Set(), zone };
  }
  m.moveT = mv.every;
  m.state = 'idle';
  return true;
}
function tickBurrow(world, m, cur, mv, dt) {
  if (cur.phase === 'dig') {
    m.state = 'idle';
    if (cur.t > 0.45) cur.phase = 'under';
    return;
  }
  if (cur.phase === 'under') {
    const d = cur.tx - m.x;
    if (Math.abs(d) > 2) {
      m.state = 'walk';
      m.dir = Math.sign(d);
      m.x += Math.sign(d) * Math.min(Math.abs(d), 170 * dt);
      return;
    }
    m.state = 'idle';
    if (!cur.zone) {
      cur.zone = { kind: 'circle', x: m.x, y: m.y, w: mv.w, warn: mv.warn, damage: Math.round(m.def.atk * mv.mul), from: m, noSprout: true };
      addZone(world, cur.zone);
    } else if (cur.zone.hit) {
      cur.phase = 'pop';
      cur.popAt = world.now;
    }
    return;
  }
  m.state = 'idle';
  if (world.now - cur.popAt > 0.7) m.move = null;
}
function tickRoll(world, m, cur, mv, up, dt) {
  if (cur.phase === 'rev') {
    m.state = 'idle';
    if (cur.zone.hit) cur.phase = 'roll';
    return;
  }
  m.state = 'walk';
  m.dir = cur.dir;
  m.x += cur.dir * mv.speed * dt;
  for (const g of up) {
    if (cur.hit.has(g.id) || Math.abs(g.body.x - m.x) > m.def.w / 2 + 8 || Math.abs(g.body.y - m.y) > 30) continue;
    cur.hit.add(g.id);
    hurtMember(world, g, Math.round(m.def.atk * mv.mul), m.x - cur.dir * 20, { knock: true });
  }
  if ((cur.dir > 0 && m.x >= cur.end) || (cur.dir < 0 && m.x <= cur.end)) {
    m.x = cur.end;
    m.move = null;
  }
}

// The swing lands on whoever it was aimed at, if they're still in reach (stepping back dodges a
// melee swing; spit flies to its target).
function swing(world, m, up) {
  const g = up.find((o) => o.id === m.swingAt);
  m.attackAt = world.now;
  if (!g) return;
  const f = m.def.fight;
  const mul = m.swingMul ?? 1;
  m.swingMul = 1;
  if (f.range && Math.abs(g.body.x - m.x) > reachOf(m) - f.range + f.reach + 10) {
    const travel = Math.abs(g.body.x - m.x) / 360;
    world.dungeon.shots.push({ at: world.now + travel, id: g.id, raw: m.def.atk * mul, acc: m.def.acc, fromX: m.x });
    // (`shot`: what it throws, if it has a look of its own: render/dreamfx.js dreamShot.)
    world.dungeon.vfx.push({ kind: 'spit', x: m.x + m.dir * m.def.w * 0.3, y: m.y - m.def.h * 0.6, tx: g.body.x, ty: g.body.y - g.body.h / 2, t: 0, dur: travel, shot: f.shot ?? null });
    return;
  }
  if (Math.abs(g.body.x - m.x) > reachOf(m) + 16 || Math.abs(g.body.y - m.y) > 60 || blinded(world.now, m)) {
    world.numbers.push({ x: g.body.x, y: g.body.y - g.body.h - 6, text: 'MISS', color: '#d4cbe8', t: 0, small: true });
    if (g.id === 'you') veilMissed(world, m);
    return;
  }
  // (a swing with a look of its own, def.fight.look: drawn where it lands, render/dreamfx.js; the Mirror
  // Twins' silver note and ghost puffs)
  if (f.look) world.dungeon.zones.push({ kind: 'circle', look: f.look, x: g.body.x, y: g.body.y, w: 50, warn: 0, t: 0, hit: true, after: 0, hold: LOOK_HOLD[f.look] ?? 0.5 });
  land(world, g, m.def.atk * mul, m.def.acc, m.x, mul > 1);
}

function land(world, g, raw, acc, fromX, heavy = false) {
  const stats = g.bot ? g.bot.stats : world.stats;
  // (Your Moth Veil takes some blows outright, and sends a moth back at whoever missed.)
  if (g.id === 'you' && !heavy && veilDodge(world, null, fromX)) return;
  if (!heavy && Math.random() >= mobHitChance(acc, avoid(stats))) {
    world.numbers.push({ x: g.body.x, y: g.body.y - g.body.h - 6, text: 'MISS', color: '#d4cbe8', t: 0, small: true });
    if (g.id === 'you') veilMissed(world, null, fromX);
    return;
  }
  hurtMember(world, g, raw, fromX, { knock: heavy });
  if (heavy) world.juice.push({ type: 'shake', mag: 3, dur: 0.25 });
}

// ---------- Boss moves ----------

export function addZone(world, z) {
  // (A cast's look, world/bossfight.js: one for every zone it lays, or one each in turn.)
  const nl = world.dungeon.nextLook;
  if (nl && !z.look) z = { ...z, look: Array.isArray(nl) ? nl[Math.min(nl.length - 1, world.dungeon.lookI++)] : nl };
  if (z.look && z.hold == null) z = { ...z, hold: LOOK_HOLD[z.look] ?? 0.6 };
  world.dungeon.zones.push({ t: 0, hit: false, after: 0, y: world.map.groundY, ...z });
  if (leading(world)) world.net.runAll(world, { op: 'zone', z: { ...z, from: z.from ? z.from.net ?? null : null } });
}

export function adds(world, boss, mob, xs, threatOn, y = world.map.groundY) {
  const room = world.dungeon.room;
  for (const x of xs) {
    const m = spawnMob(world.map, { mob, x: Math.max(40, Math.min(world.map.width - 40, x)), y });
    m.home = m.x;
    m.fx1 = m.x1;
    m.fx2 = m.x2;
    m.engaged = true;
    m.threat = threatOn ? { [threatOn]: 30 } : {};
    m.atkT = between(0.6, 1.2);
    m.add = true;
    toughen(world, m);
    world.mobs.push(m);
    room.adds.push(m);
  }
}

// Returns true while the boss is busy with a move of its own (it skips its normal turn).
function bossMove(world, m, up, dt) {
  const run = world.dungeon;
  const map = world.map;
  const frac = m.hp / m.def.hp;
  const nonTanks = up.filter((g) => g.role !== 'tank');
  if (CHANTERELLE_MECHS.has(m.def.mech)) return chanterelleBoss(world, m, up, dt);
  if (MANOR_MECHS.has(m.def.mech)) return manorBoss(world, m, up, dt);
  if (AQUA_MECHS.has(m.def.mech)) return aquaBoss(world, m, up, dt);
  if (CARNIVAL_MECHS.has(m.def.mech)) return carnivalBoss(world, m, up, dt);
  if (OBS_MECHS.has(m.def.mech)) return obsBoss(world, m, up, dt);
  if (VOLCANO_MECHS.has(m.def.mech)) return volcanoBoss(world, m, up, dt);
  if (THEATRE_MECHS.has(m.def.mech)) return theatreBoss(world, m, up, dt);
  if (WHALE_MECHS.has(m.def.mech)) return whaleBoss(world, m, up, dt);
  if (m.def.mech === 'capper') {
    // (The Myconid Queen, Hazel Hoardwell the Pantry Hamster: render/mothercapper/. Each named move
    // shows on the cast bar while it gathers; its zones carry her own looks, render/mothercapper/fx.js.)
    const s = (m.mech ??= { rain: 7, adds: [0.85, 0.5], twirl: 5 });
    capperPhases(world, m, dt);
    m.hideUntil = world.dungeon.room.darkUntil ?? 0;
    if (m.cast && world.now > m.cast.t0 + m.cast.dur) m.cast = null;
    // Hoarder's Whirl: she curls up into a ball and whirls on the spot (turning to face one way,
    // then the other), flinging seeds off all round her.
    if (m.move?.kind === 'spin') {
      const mv = m.move;
      mv.t += dt;
      m.state = 'idle';
      m.dir = mv.dir0 * (Math.floor(Math.max(0, mv.t - 0.25) / 0.16) % 2 ? -1 : 1);
      if (mv.t > mv.warn + 0.45) {
        m.dir = mv.dir0;
        m.move = null;
      }
      return true;
    }
    s.twirl = (s.twirl ?? 5) - dt;
    if (s.twirl <= 0 && !m.windup && up.length) {
      s.twirl = 15;
      addZone(world, { kind: 'circle', x: m.x, y: m.y, w: 190, warn: 1.5, damage: 150, from: m, noSprout: true, look: 'whirl' });
      m.move = { kind: 'spin', t: 0, at: world.now, warn: 1.5, dir0: m.dir || 1 };
      m.cast = { name: "Hoarder's Whirl", t0: world.now, dur: 1.5 };
      callout(world, "Hoarder's Whirl!", 'Step away from the Queen!');
      return true;
    }
    s.rain -= dt;
    if (s.rain <= 0 && up.length) {
      s.rain = 10;
      m.castAt = world.now;
      // (after the lights first go out, the seeds sprout where they land: world/hollow.js sporeSprout)
      const look = (m.mech.phase ?? 1) >= 2 ? 'seedsprout' : 'seedspit';
      const victims = [...(nonTanks.length ? nonTanks : up)].sort(() => Math.random() - 0.5).slice(0, 3);
      for (const g of victims) {
        const surf = navOf(map).surfaces[Math.max(0, surfaceBelow(navOf(map), g.body.x, g.body.y))];
        addZone(world, { kind: 'circle', x: g.body.x, y: surf.y, w: 66, warn: 1.7, damage: 135, from: m, look });
      }
      if (!m.cast) m.cast = { name: 'Seed Spit', t0: world.now, dur: 1.7 };
      callout(world, 'Seed Spit!', 'Step out of the patches before the seeds come down');
    }
    if (s.adds.length && frac <= s.adds[0]) {
      s.adds.shift();
      const healer = up.find((g) => g.role === 'healer') ?? pick(nonTanks.length ? nonTanks : up);
      adds(world, m, 'sporeling', [m.x - 90, m.x + 90, m.x - 150], healer?.id);
      m.callAt = world.now;
      callout(world, 'Pocket Pests!', 'Spore Mites tumble out of her pocket and swarm the healer: Tank, War Cry! DPS, kill them!');
    }
    return false;
  }
  if (m.def.mech === 'boar') {
    // (Tuskar the Behemoth, the woolly mammoth calf: render/tuskar/. Each named move shows on the cast
    // bar while it gathers; its zones carry his own looks, render/tuskar/fx.js.)
    const s = (m.mech ??= { charge: 8, gore: 5, flop: 4 });
    boarPhases(world, m);
    if (m.cast && world.now > m.cast.t0 + m.cast.dur) m.cast = null;
    // Belly Flop: a wiggle, a starfish leap, and down on his belly, the floor shaking round him.
    if (m.move?.kind === 'flop') {
      const mv = m.move;
      const was = mv.t;
      mv.t += dt;
      m.state = 'idle';
      if (was < mv.warn && mv.t >= mv.warn) world.juice.push({ type: 'shake', mag: 6, dur: 0.5 });
      if (mv.t > mv.warn + 0.7) m.move = null;
      return true;
    }
    if (m.charging) {
      const c = m.charging;
      m.state = 'walk';
      m.dir = c.dir;
      // A stone pillar in the way stops him cold: dazed, and the pillar comes down.
      const next = m.x + c.dir * 520 * dt;
      const pillar = pillarHit(world, m, next);
      if (pillar) {
        m.x = pillar.x - c.dir * (m.def.w / 2 + 12);
        m.charging = null;
        m.frozenUntil = world.now + 4;
        m.hold = 'stun';
        m.vulnUntil = world.now + 4;
        world.juice.push({ type: 'shake', mag: 8, dur: 0.6 });
        run.vfx.push({ kind: 'crash', x: pillar.x, y: m.y, t: 0, dur: 0.6 });
        callout(world, 'CLONK! Tuskar hit a pillar!', "He's seeing stars: hit him hard!");
        radio(world, 'pillar');
        return true;
      }
      m.x = next;
      for (const g of up) {
        if (c.hit.has(g.id) || Math.abs(g.body.x - m.x) > m.def.w / 2 + 8 || Math.abs(g.body.y - m.y) > 50) continue;
        c.hit.add(g.id);
        hurtMember(world, g, 190, m.x - c.dir * 40, { knock: true });
      }
      const wall = c.dir > 0 ? m.fx2 : m.fx1;
      if ((c.dir > 0 && m.x >= wall) || (c.dir < 0 && m.x <= wall)) {
        m.x = wall;
        m.charging = null;
        // Stampeding, he turns and charges straight back the other way once.
        if (s.stampede && !c.back) {
          m.charging = { dir: -c.dir, hit: new Set(), back: true };
          world.juice.push({ type: 'shake', mag: 5, dur: 0.4 });
          return true;
        }
        m.frozenUntil = world.now + 3;
        m.hold = 'stun';
        m.vulnUntil = world.now + 3;
        world.juice.push({ type: 'shake', mag: 6, dur: 0.5 });
        run.vfx.push({ kind: 'crash', x: m.x + c.dir * m.def.w / 2, y: m.y, t: 0, dur: 0.6 });
        callout(world, 'CLONK! Tuskar hit the wall!', "He's dazed: hit him hard!");
      }
      return true;
    }
    if (m.aim) return true;
    s.charge -= dt;
    s.gore -= dt;
    s.flop = (s.flop ?? 4) - dt;
    if (s.flop <= 0 && s.charge > 2.5 && !m.windup && up.length) {
      s.flop = 17;
      addZone(world, { kind: 'circle', x: m.x, y: m.y, w: 210, warn: 1.4, damage: 160, from: m, noSprout: true, look: 'bellyflop' });
      m.move = { kind: 'flop', t: 0, at: world.now, warn: 1.4 };
      m.cast = { name: 'Belly Flop', t0: world.now, dur: 1.4 };
      callout(world, 'Belly Flop!', 'Get clear of Tuskar!');
      return true;
    }
    if (s.charge <= 0 && !m.windup && up.length) {
      s.charge = 13;
      const victim = pick(nonTanks.length ? nonTanks : up);
      const dir = Math.sign(victim.body.x - m.x) || 1;
      const x = dir > 0 ? m.x : m.fx1 - m.def.w / 2;
      const w = dir > 0 ? m.fx2 + m.def.w / 2 - m.x : m.x - x;
      m.aim = { dir };
      m.dir = dir;
      m.state = 'idle';
      addZone(world, { kind: 'lane', x, w, warn: 1.6, from: m, dir, look: 'tuskcharge' });
      m.cast = { name: s.stampede ? 'Stampede' : 'Tusk Charge', t0: world.now, dur: 1.6 };
      callout(world, `Tuskar lowers his tusks at ${victim.bot ? victim.name : 'you'}!`, 'Get out of the lane!');
      return true;
    }
    if (s.gore <= 0 && !m.windup && m.target) {
      const g = up.find((o) => o.id === m.target);
      if (g && Math.abs(g.body.x - m.x) <= reachOf(m) + 6) {
        s.gore = 7;
        m.windup = 0.9;
        m.atkT = m.def.fight.every;
        m.swingAt = g.id;
        m.swingMul = 2.3;
        m.big = world.now + 0.9;
        m.cast = { name: 'Gore', t0: world.now, dur: 0.9 };
      }
    }
    return false;
  }
  if (m.def.mech === 'gnarl') {
    // Gnarlroot says one word a day. Each of his moves comes with the next word of his sentence,
    // crawling out over his head (render/hollow.js); when the word is done, the move lands.
    const s = (m.mech ??= { next: 5, word: 0, turn: 0, said: [], taught: {} });
    gnarlPhases(world, m);
    // (Calmed, not beaten: no blow, poison or burn takes him below a third until Yomogi is free.)
    m.minHp = s.freed ? 0 : Math.ceil(m.def.hp * 0.3);
    const now = world.now;
    const say = m.saying;
    const busy = say && now < say.at + say.dur;
    if (!busy && !s.freed) {
      s.next -= dt;
      const pending = run.zones.some((z) => !z.hit);
      if (s.next <= 0 && !pending && up.length) {
        const kinds = s.hugs ? ['slam', 'thorns', 'hug'] : ['slam', 'thorns'];
        const kind = kinds[s.turn++ % kinds.length];
        const word = GNARL_WORDS[s.word++ % GNARL_WORDS.length];
        const dur = { slam: 2.6, thorns: 2.2, hug: 3 }[kind];
        m.saying = { kind, word, at: now, dur, prev: s.said.slice(-2) };
        s.said.push(word);
        s.next = s.untangle ? 7 : 5;
        if (kind === 'slam') {
          addZone(world, { kind: 'floor', x: 0, w: map.width, warn: dur, damage: 240, from: m });
          m.slamming = now + dur;
        } else if (kind === 'thorns') {
          const n = 8;
          const w = map.width / n;
          for (let k = s.turn % 2; k < n; k += 2) addZone(world, { kind: 'thorns', x: k * w, w, warn: dur, damage: 170, from: m });
        } else {
          // The hug: his roots sweep in from both walls and meet, all but one gap.
          const gap = 150;
          const c = Math.max(140, Math.min(map.width - 140, m.x + (Math.random() < 0.5 ? -1 : 1) * (160 + Math.random() * 200)));
          const [l, r] = [c - gap / 2, c + gap / 2];
          addZone(world, { kind: 'thorns', x: 0, w: l, warn: dur, damage: 200, from: m });
          addZone(world, { kind: 'thorns', x: r, w: map.width - r, warn: dur, damage: 200, from: m });
          run.room.hug = { l, r, at: now, warn: dur };
        }
        // (The first time each comes, the group is told what his words mean.)
        if (!s.taught[kind]) {
          s.taught[kind] = true;
          const [title, sub] = { slam: ['Root Slam!', 'When his word is done: jump, or get up on a ledge'], thorns: ['Thorns!', 'When his word is done, stand where the floor is safe'], hug: ['Big Hug!', 'Get to the gap before his word is done'] }[kind];
          callout(world, title, sub);
        }
      }
    }
    // Holding on to Yomogi at the last: the Root Tendrils cut, he lets go.
    if (s.untangle && !s.freed && s.tendrils && !run.room.adds.some((a) => a.def.id === 'sapling' && a.hp > 0)) {
      s.freed = true;
      m.minHp = 0;
      m.yomogiFree = true;
      // (His acorns roll out behind him, away from Yomogi and the group, for his farewell.)
      m.dropX = m.x - ((m.heading ?? m.dir) < 0 ? -1 : 1) * 100;
      m.swaying = false;
      m.saying = null;
      run.zones = [];
      m.hp = 0;
      killMob(world, m, true);
      return true;
    }
    m.shield = Boolean(s.untangle && !s.freed);
    return Boolean(m.saying && now < m.saying.at + m.saying.dur);
  }
  return false;
}

// A zone going off: whoever is standing in it gets hit.
function inZone(world, z, body) {
  if (z.kind === 'circle') return Math.abs(body.x - z.x) < z.w / 2 + 6 && Math.abs(body.y - z.y) < 16;
  if (z.kind === 'floor') return body.onGround && Math.abs(body.y - world.map.groundY) < 2;
  // (world/bossfight.js's patterns: a hit on everyone; markers round a member; a ring with a safe middle.)
  if (z.kind === 'raid') return true;
  if (z.kind === 'buster' || z.kind === 'stack' || z.kind === 'spread') return Math.abs(body.x - z.x) < z.w / 2 + 4 && Math.abs(body.y - z.y) < 30;
  if (z.kind === 'donut') return Math.abs(body.x - z.x) > z.inner - 4 && Math.abs(body.x - z.x) < z.w / 2 + 6 && Math.abs(body.y - z.y) < 34;
  // (A band up in the air, the Ballroom bat's swoop: anyone well off the floor in it, on a balcony,
  // a landing or mid-jump; the floor under it is safe.)
  if (z.high) return body.x >= z.x - 6 && body.x <= z.x + z.w + 6 && body.y < world.map.groundY - 36;
  return body.x >= z.x - 6 && body.x <= z.x + z.w + 6 && Math.abs(body.y - world.map.groundY) < 34;
}

function tickZones(world, up, dt) {
  const run = world.dungeon;
  for (const z of run.zones) {
    z.t += dt;
    if (z.hit) {
      z.after += dt;
      continue;
    }
    // A marker follows its member until a beat before it lands.
    if (z.target && z.t < z.warn - (z.lock ?? 0.5)) {
      const g = up.find((o) => o.id === z.target);
      if (g) {
        z.x = g.body.x;
        z.y = g.body.y;
      }
    }
    if (z.t < z.warn) continue;
    z.hit = true;
    if (z.from?.hp <= 0 || z.tele) continue;
    // (a zone that does something as it lands: the Mirror Twins' stopped time, gaze, rewind, bond:
    // world/twins.js; one of no damage hurts nobody)
    if (z.onLand) z.onLand(world, z, up);
    if (!z.damage && z.kind !== 'lane') continue;
    // A stack: the hit shared by everyone in it (too few in it, and it lands harder).
    if (shared(z)) {
      const inside = up.filter((g) => inZone(world, z, g.body));
      const n = Math.max(1, inside.length);
      const each = Math.round((z.damage / n) * (n >= (z.need ?? 2) ? 1 : 1.5));
      run.vfx.push({ kind: 'zonehit', zone: z.kind, x: z.x, y: z.y, w: z.w, t: 0, dur: 0.5 });
      for (const g of inside) if (!g.remote) hurtMember(world, g, each, z.x, { knock: false });
      continue;
    }
    if (z.kind === 'lane') {
      z.from.aim = null;
      z.from.charging = { dir: z.dir, hit: new Set() };
      continue;
    }
    run.vfx.push({ kind: 'zonehit', zone: z.kind, root: z.root, x: z.x, y: z.y, w: z.w, t: 0, dur: 0.5 });
    if (z.kind === 'circle' && !z.noSprout) sporeSprout(world, z);
    if (z.kind === 'floor') world.juice.push({ type: 'shake', mag: 7, dur: 0.6 });
    // (Friends online step out of these in their own games.)
    if (z.kind === 'raid') world.juice.push({ type: 'shake', mag: 4, dur: 0.4 });
    for (const g of up) if (!g.remote && inZone(world, z, g.body)) hurtMember(world, g, z.damage, z.from?.x ?? z.x, { knock: z.kind !== 'circle' && z.kind !== 'raid' && z.kind !== 'spread' && z.kind !== 'stack' });
  }
  run.zones = run.zones.filter((z) => !z.hit || z.after < (z.hold ?? 0.5));
  for (const s of run.shots) {
    if (s.at > world.now) continue;
    const g = up.find((o) => o.id === s.id);
    if (g) land(world, g, s.raw, s.acc, s.fromX);
  }
  run.shots = run.shots.filter((s) => s.at > world.now);
}

// Is (body) standing somewhere about to go off? Party members use it to dodge.
// (Not a hit on everyone, which can't be dodged, nor the marker on yourself, which follows you.)
const dodgeable = (world, z, body) => !z.hit && z.kind !== 'floor' && z.kind !== 'raid' && !shared(z) && !(z.target && groupOf(world).find((g) => g.body === body)?.id === z.target);
export function dangerFor(world, body) {
  return world.dungeon?.zones.find((z) => dodgeable(world, z, body) && inZone(world, z, body)) ?? null;
}

// The closest safe x on the floor from (body), out of every zone about to go off.
export function safeX(world, body) {
  const zones = world.dungeon.zones.filter((z) => dodgeable(world, z, body));
  const bad = (x) => zones.some((z) => inZone(world, z, { x, y: body.y, onGround: true }));
  for (let d = 0; d < world.map.width; d += 12) {
    for (const x of [body.x - d, body.x + d]) if (x > 24 && x < world.map.width - 24 && !bad(x)) return x;
  }
  return body.x;
}

// Party members jump the Root Slam at the last moment.
export function jumpNow(world, body) {
  return Boolean(world.dungeon?.zones.some((z) => !z.hit && z.kind === 'floor' && z.warn - z.t < 0.32) && body.onGround && Math.abs(body.y - world.map.groundY) < 2);
}

// ---------- The whole run, every tick ----------

export function tickDungeon(world, dt) {
  const run = world.dungeon;
  // The clear's rewards: a beat after the last room is cleared, and never over a scene.
  if (!run.paid && roomCleared(world) && DUNGEONS[run.id].rooms.at(-1) === world.map.id && !world.scene && (run.payAt ??= world.now + 1.5) <= world.now) clearRewards(world);
  // Following a friend's run: their game runs the room; yours keeps your own side of it.
  if (following(world)) return followRoom(world, dt);
  const group = groupOf(world);
  const up = group.filter((g) => isUp(world, g));
  // Packs notice anyone who gets close.
  for (const m of world.mobs) {
    if (m.hp <= 0 || m.engaged || m.add) continue;
    const range = m.def.boss ? BOSS_AGGRO : AGGRO;
    const near = up.find((g) => Math.abs(g.body.x - m.x) < range && Math.abs(g.body.y - m.y) < 60);
    if (near) engage(world, m, near.id);
  }
  for (const m of world.mobs) {
    if (m.hp <= 0) {
      m.dying += dt;
      continue;
    }
    if (m.engaged) fight(world, m, up, dt);
    else idle(m, dt, world.now);
  }
  run.combat = world.mobs.some((m) => m.hp > 0 && m.engaged && !m.def.fight?.mender);
  tickZones(world, up, dt);
  tickRoom(world, dt, group, up);
  tickManor(world, dt, group, up);
  tickAqua(world, dt, group, up);
  tickCarnival(world, dt, group, up);
  tickObs(world, dt, group, up);
  tickVolcano(world, dt, group, up);
  tickTheatre(world, dt, group, up);
  tickWhale(world, dt, group, up);
  tickChannels(world, dt, group);
  tickBuffs(world, group, dt);
  for (const v of run.vfx) v.t += dt;
  run.vfx = run.vfx.filter((v) => v.t < v.dur);
  for (const g of group) if (g.bot?.hurt) g.bot.hurt = Math.max(0, g.bot.hurt - dt);
  if (run.callout) {
    run.callout.t -= dt;
    if (run.callout.t <= 0) run.callout = null;
  }
  // Everyone down: the room resets and the group starts it over.
  if (!up.length) {
    run.wipeIn = run.wipeIn || WIPE_DELAY;
    run.wipeIn -= dt;
    if (run.wipeIn <= 0) wipe(world, group);
    return;
  }
  // After a fight: party members patch up, and the fallen get back up.
  if (!run.combat) {
    for (const g of up) if (g.bot) g.bot.hp = Math.min(g.bot.stats.maxHp, g.bot.hp + g.bot.stats.maxHp * 0.04 * dt);
    const fallen = group.filter((g) => !isUp(world, g));
    if (fallen.length) {
      run.standIn = (run.standIn || STAND_UP) - dt;
      if (run.standIn <= 0) {
        for (const g of fallen) revive(world, g, 0.4);
        run.standIn = 0;
      }
    } else run.standIn = 0;
    // Stragglers catch up.
    for (const g of up) {
      if (!g.bot || Math.abs(g.body.x - world.body.x) < 700) continue;
      Object.assign(g.body, { x: world.body.x - 30, y: world.body.y, vx: 0, vy: 0, rope: null, onGround: world.body.onGround, surface: world.body.surface });
      g.bot.appear = 1;
      g.bot.brain.path = null;
    }
  }
  checkClear(world);
}

// A friend's run, in your game: the monsters are theirs (shown where they say), but the moves
// heading for you, your room tasks, your buffs and the root radio are yours.
function followRoom(world, dt) {
  const run = world.dungeon;
  const me = groupOf(world).filter((g) => g.id === 'you' && isUp(world, g));
  for (const m of world.mobs) world.net.step(m, dt);
  tickZones(world, me, dt);
  tickRoom(world, dt, groupOf(world).filter((g) => g.id === 'you'), me);
  tickChannels(world, dt, []);
  tickBuffs(world, [], dt);
  for (const v of run.vfx) v.t += dt;
  run.vfx = run.vfx.filter((v) => v.t < v.dur);
  if (run.callout) {
    run.callout.t -= dt;
    if (run.callout.t <= 0) run.callout = null;
  }
}

// ---------- A shared run's messages, in the game they reach (net/dungeonrun.js) ----------

// A monster in the leader's game hit you.
export function followerHurt(world, msg) {
  const me = groupOf(world).find((g) => g.id === 'you');
  hurtMember(world, me, msg.raw, msg.fromX, { knock: msg.knock, pierce: msg.pierce });
}

// A friend's heal reaching you.
export function runHeal(world, msg) {
  const me = groupOf(world).find((g) => g.id === 'you');
  healMember(world, me, msg.amount, 'you');
}

export function followerRevive(world, pct) {
  if (world.dead) revive(world, groupOf(world).find((g) => g.id === 'you'), pct);
}

// The leader's group wiped: back to the room's entrance, up and full.
export function followerWiped(world) {
  const entry = world.map.portals.find((p) => p.id === 'start') ?? world.map.portals.find((p) => p.id === 'west') ?? world.map.portals[0];
  Object.assign(world.body, { x: entry.x + 50, y: entry.y ?? world.map.groundY, vx: 0, vy: 0, rope: null, onGround: true });
  world.dead = false;
  world.char.hp = world.stats.maxHp;
  world.char.mp = world.stats.maxMp;
  world.invuln = 2;
  world.channel = null;
  world.dungeon.zones = [];
  callout(world, 'Your group wiped!', 'Regroup and try again');
}

// In the leader's game: a friend's taunt, hook, group heal or buff, or room task.
export function leaderAct(world, msg, id) {
  const me = groupOf(world).find((g) => g.id === id);
  if (!me) return;
  if (msg.op === 'provoke') provoke(world, id, me.body, msg.range, msg.hold);
  else if (msg.op === 'hook') hookMobs(world, id, me.body, world.mobs.filter((m) => msg.mobs.includes(m.net)), msg.dir);
  else if (msg.op === 'groupheal') {
    for (const g of groupOf(world)) if (g.id !== id && isUp(world, g) && inBox(g.body, msg.box)) healMember(world, g, maxHpOf(world, g) * msg.pct, id);
  } else if (msg.op === 'groupbuff') {
    for (const g of groupOf(world)) if (g.id !== id && isUp(world, g) && inBox(g.body, msg.box)) giveBuff(world, g, msg.id, msg.name, msg.params.buff, msg.params.duration);
  } else if (msg.op === 'obj') {
    const o = world.dungeon.room.objects.find((x) => x.id === msg.i);
    if (o && !o.done) finish(world, o, me.name, id);
  }
}

// A friend formed a group with you in it: in you go, following their run.
export function joinRun(world, msg) {
  const def = DUNGEONS[msg.dungeon];
  for (const bot of partyMembers(world.bots)) dismiss(world.bots, bot, world, { quiet: true });
  world.dungeon = { id: def.id, roles: msg.roles, rooms: {}, start: world.now, wipes: 0, downs: 0, cheer: 0, hard: msg.hard, zones: [], shots: [], vfx: [], callout: null, done: false, shared: { leader: msg.leader } };
  loadMap(world, def.rooms[0], 'start');
}

// Waiting about: a little patrol near home.
function idle(m, dt, now) {
  m.flash = Math.max(0, m.flash - dt);
  m.age += dt;
  // (still in its disguise: it keeps its place, part of the room, until someone comes near)
  if (m.spawn?.lurk && !m.revealed) {
    m.phase += dt;
    m.state = 'idle';
    return;
  }
  if (tickYank(m, dt) || tickAir(m, dt)) return;
  m.phase += dt;
  if (m.def.speed <= 0) return;
  m.timer -= dt;
  if (m.timer <= 0) {
    m.state = m.state === 'walk' ? 'idle' : 'walk';
    m.timer = m.state === 'walk' ? between(1, 2.5) : between(1.5, 3);
    if (m.state === 'walk' && Math.random() < 0.5) m.dir *= -1;
  }
  if (m.state === 'walk') m.x += m.dir * speedOf(m, false) * 0.6 * dt;
  if (m.x <= m.x1) {
    m.x = m.x1;
    m.dir = 1;
  }
  if (m.x >= m.x2) {
    m.x = m.x2;
    m.dir = -1;
  }
}

function wipe(world, group) {
  const run = world.dungeon;
  run.wipes++;
  run.wipeIn = 0;
  run.zones = [];
  run.shots = [];
  const room = run.room;
  for (const m of room.adds) m.hp = 0;
  world.mobs = world.mobs.filter((m) => !m.add && m.hp > 0);
  room.adds = [];
  for (const m of world.mobs) reset(m);
  const entry = world.map.portals.find((p) => p.id === 'start') ?? world.map.portals.find((p) => p.id === 'west') ?? world.map.portals[0];
  group.forEach((g, i) => {
    Object.assign(g.body, { x: entry.x + 30 + i * 22, y: entry.y ?? world.map.groundY, vx: 0, vy: 0, rope: null, onGround: true });
    if (g.bot) {
      g.bot.down = false;
      g.bot.hp = g.bot.stats.maxHp;
      g.bot.appear = 1;
      g.bot.brain.path = null;
      g.bot.brain.target = null;
    }
  });
  world.dead = false;
  world.char.hp = world.stats.maxHp;
  world.char.mp = world.stats.maxMp;
  world.invuln = 2;
  world.channel = null;
  callout(world, 'Your group wiped!', 'Regroup and try again');
  radio(world, 'wipe');
  if (leading(world)) world.net.runAll(world, { op: 'wipe' });
  world.log('Your group wiped. Everyone regroups at the start of the room.', '#ffb3c6');
}

// A monster down: thornbacks in the Root Gate drop their keys.
export function onMobKilled(world, m) {
  const run = world.dungeon;
  if (!run) return;
  if (m.spawn?.key) run.room.keys.push({ x: m.x, y: m.y, t: 0, got: false });
  if (m.def.mech === 'gnarl') {
    run.room.walls = null;
    run.room.hug = null;
    hollowCalmed(world);
  }
  manorKilled(world, m);
  aquaKilled(world, m);
  carnivalKilled(world, m);
  obsKilled(world, m);
  volcanoKilled(world, m);
  theatreKilled(world, m);
  whaleKilled(world, m);
  if (m.def.boss) {
    run.zones = [];
    for (const a of run.room.adds) if (a.hp > 0) {
      a.hp = 0;
      a.dying = 0;
    }
  }
}

// Leaving from the faint screen: back to the gate, no EXP lost.
export function leaveDungeon(world) {
  const gate = DUNGEONS[world.dungeon?.id ?? 'hollow'].gate;
  world.dead = false;
  world.char.hp = Math.max(1, Math.round(world.stats.maxHp * 0.5));
  world.invuln = 2;
  loadMap(world, gate, 'start');
}

// A big line across the middle of the screen for boss moves and milestones.
export function callout(world, title, sub = '') {
  if (world.dungeon) world.dungeon.callout = { title, sub, t: 2.6 };
}

// ---------- Party members' minds in a dungeon ----------

function goalAt(world, x, y, mode) {
  const nav = navOf(world.map);
  const s = surfaceBelow(nav, x, y - 4);
  const surf = nav.surfaces[s];
  return { x: Math.max(surf.x1 + 8, Math.min(surf.x2 - 8, x)), y: surf.y, mode, surface: s };
}

// What a party member does next, by role. Sets brain.goal (where to be), brain.target (what to
// hit), and brain.task (a glowcap or cage to work on). The room can change where they stand: up on
// a ledge when the sap is coming, and (for those who fight) up near Gnarlroot's open heart.
export function roleThink(bot, world, rng) {
  thinkRole(bot, world, rng);
  const br = bot.brain;
  if (bot.down || !br.goal) return;
  const role = world.dungeon.roles[bot.id] ?? 'dps';
  // Where they stand in the fight, as a group: world/botfight.js.
  if (!dangerFor(world, bot.body)) placeInGroup(bot, world, role, navOf(world.map));
  if (floodComing(world)) br.goal = ledgeGoal(world, br.goal.x, 'fight');
}

// A spot near x on the same surface as the monster m (so a pack on a short ledge is approached on
// that ledge, not from the floor below where it can't be reached).
function goalOn(world, m, x, mode) {
  const nav = navOf(world.map);
  const s = surfaceBelow(nav, m.x, m.y - 4);
  const surf = nav.surfaces[s];
  return { x: Math.max(surf.x1 + 8, Math.min(surf.x2 - 8, x)), y: surf.y, mode, surface: s };
}

// The nearest ledge (not the floor) to x, as a goal.
function ledgeGoal(world, x, mode) {
  const nav = navOf(world.map);
  let best = null;
  nav.surfaces.forEach((s, i) => {
    if (s.ground) return;
    const cx = Math.max(s.x1 + 8, Math.min(s.x2 - 8, x));
    const d = Math.abs(cx - x) + (world.map.groundY - s.y) * 0.2;
    if (!best || d < best.d) best = { d, goal: { x: cx, y: s.y, mode, surface: i } };
  });
  return best?.goal ?? goalAt(world, x, world.map.groundY, mode);
}

// (Party members open the vault's clams only in the bell's order.)
// (and the constellation's lamps only the ones its solution still needs).
const nextClam = (room, o, now, world) => (o.kind !== 'clam' || room.bell?.order[room.bell.next] === o.id) && (o.kind !== 'starlamp' || room.lamps?.press.has(o.id)) && (o.kind !== 'dispenser' || wantCandy(room, o)) && nextCue(room, o, now) && (!world || bloomOpen(world, o));

function thinkRole(bot, world, rng) {
  const run = world.dungeon;
  const br = bot.brain;
  const body = bot.body;
  br.task = null;
  if (bot.down) {
    br.goal = null;
    br.target = null;
    return;
  }
  const role = run.roles[bot.id] ?? 'dps';
  const group = groupOf(world);
  const up = group.filter((g) => isUp(world, g));
  const me = group.find((g) => g.bot === bot);
  const fights = world.mobs.filter((m) => m.hp > 0 && m.engaged);
  const tank = up.find((g) => g.role === 'tank');
  const lead = tank ?? up.find((g) => !g.bot) ?? me;
  const st = bot.ai.weapon;
  // Out of anything about to go off, first.
  if (dangerFor(world, body)) {
    if (bot.attack?.pose === 'pray') bot.attack = null;
    br.goal = goalAt(world, safeX(world, body), body.y, 'fight');
    br.settled = false;
    return;
  }
  const spot = (m, side) => {
    const off = st.ranged ? st.reach * (role === 'healer' ? 0.85 : 0.7) : m.def.w / 2 + 16;
    let x = m.x + side * off;
    if (x < 30 || x > world.map.width - 30) x = m.x - side * off;
    return goalAt(world, x, m.y, 'fight');
  };
  const sideOf = (m) => Math.sign(body.x - m.x) || -1;
  if (fights.length) {
    const tankTarget = tank && (tank.bot ? tank.bot.brain.target : fights.find((m) => m.target === 'you' || m.threat?.you > 0));
    if (role === 'tank') {
      const loose = fights.filter((m) => m.target && m.target !== bot.id && !m.def.fight?.mender);
      // A Warrior holds monsters with War Cry, which goes off as their Valor fills in a fight.
      if (warCry(world, bot, loose)) {
        bot.attack = { pose: 'roar', t: 0, dur: 0.5 };
        if (rng() < 0.25) groupSay(world, bot, 'dgTaunt');
      }
      const boss = fights.find((m) => m.def.boss);
      const target = boss ?? loose.sort((a, b) => Math.abs(a.x - body.x) - Math.abs(b.x - body.x))[0] ?? nearest(fights.filter((m) => !m.def.fight?.mender), body);
      br.target = target ?? null;
      if (target) br.goal = spot(target, sideOf(target));
      return;
    }
    // (Queen Coralie hugging her treasures: the damage dealers let the fish out of her tanks.)
    if (role === 'dps') {
      const busyTanks = new Set(group.filter((g) => g.bot && g.bot !== bot).map((g) => g.bot.brain?.task));
      const fishtank = nearest(run.room.objects.filter((o) => o.kind === 'fishtank' && !o.done && !busyTanks.has(o) && world.channel?.obj !== o), body);
      if (fishtank) {
        br.task = fishtank;
        br.target = null;
        br.goal = goalAt(world, fishtank.x, fishtank.y, 'fight');
        return;
      }
    }
    // Damage: saplings and adds first, then whatever the tank is fighting.
    const menders = fights.filter((m) => m.def.fight?.mender);
    const addsUp = fights.filter((m) => m.add && !m.def.fight?.mender);
    // (Your target, or your ping, comes right after the saplings.)
    const focus = focusOf(world);
    const yours = focus && fights.includes(focus) ? focus : null;
    const target = role === 'dps' ? nearest(menders, body) ?? yours ?? nearest(addsUp, body) ?? (tankTarget?.hp > 0 ? tankTarget : null) ?? nearest(fights, body) : tankTarget?.hp > 0 ? tankTarget : nearest(fights, body);
    br.target = target ?? null;
    if (!target) return;
    if (role === 'healer') {
      // Healers hang back behind the monster, out of its way, at the back of the group.
      const side = tank && tank.bot !== bot ? behindSide(tank.body, target, -1) : Math.sign(body.x - target.x) || -1;
      br.goal = goalAt(world, Math.max(30, Math.min(world.map.width - 30, target.x + side * 140)), target.y, 'fight');
      const low = up.some((g) => hpOf(world, g) / maxHpOf(world, g) < 0.85);
      if (low) br.target = null;
      return;
    }
    // Damage dealers flank it: behind the monster, the far side from the tank it's facing.
    br.goal = spot(target, tank && tank.bot !== bot ? behindSide(tank.body, target, sideOf(target)) : sideOf(target));
    return;
  }
  br.target = null;
  // Between fights. Healers pick up the fallen.
  const fallen = group.find((g) => !isUp(world, g));
  if (role === 'healer' && fallen) {
    br.goal = goalAt(world, fallen.body.x - 20, fallen.body.y, 'follow');
    return;
  }
  const room = run.room;
  const asleep = world.mobs.filter((m) => m.hp > 0 && !m.engaged);
  const safe = (x) => !asleep.some((m) => Math.abs(m.x - x) < (m.def.boss ? BOSS_AGGRO : AGGRO) + 50);
  if (role === 'tank' && run.roles.you !== 'tank') {
    // The tank leads: wait for the group to be ready, then pull the next pack.
    const next = nearest(asleep, body);
    if (next) {
      const ready = up.length === group.length && up.every((g) => hpOf(world, g) / maxHpOf(world, g) > 0.7) && Math.abs(world.body.x - body.x) < 420;
      // Ready: walk in and open on the pack with their own blows (that wakes it, and it comes
      // for them); not ready: wait a little way short of it.
      if (ready) {
        br.target = next;
        br.goal = goalOn(world, next, next.x - Math.sign(next.x - body.x || 1) * Math.max(20, bot.ai.weapon.reach * 0.6), 'fight');
        if (!br.pulling) {
          br.pulling = true;
          if (rng() < 0.5) groupSay(world, bot, 'dgPull');
        }
        return;
      }
      br.pulling = false;
      br.goal = goalOn(world, next, next.x - Math.sign(next.x - body.x || 1) * 190, 'follow');
      return;
    }
  }
  if (role !== 'tank') {
    // Damage dealers help with the room's task when it's safe, and grab keys.
    const key = room.keys.find((k) => !k.got && safe(k.x));
    if (key) {
      br.goal = goalAt(world, key.x, key.y, 'follow');
      return;
    }
    const busy = new Set(group.filter((g) => g.bot && g.bot !== bot).map((g) => g.bot.brain?.task));
    const todo = room.objects.filter((o) => !o.done && !busy.has(o) && safe(o.x) && world.channel?.obj !== o && nextClam(room, o, world.now, world) && !(o.kind === 'portrait' && o.face === portraitWant(room, o)) && (o.kind !== 'book' || bookFor(room, o, me.id)));
    // (a book they carry first: off to its gap)
    const o = carrying(room, me.id) ?? (role === 'dps' ? nearest(todo, body) : null);
    if (o) {
      br.task = o;
      br.goal = goalAt(world, o.x, o.y, 'fight');
      return;
    }
  }
  // Otherwise stay with the group, a step behind the leader.
  const follow = lead === me ? group.find((g) => !g.bot) : lead;
  const k = 1 + (bot.slot ?? 0);
  br.goal = goalAt(world, Math.max(30, follow.body.x - 34 * k), follow.body.y, 'follow');
}

// A helper tank's Thunderclap, the same skill the player's Thunderguard has: it charges over the
// fight (faster with monsters loose on the others), and once it's ready it goes off as soon as
// something needs grabbing: the monsters around turn on them for its taunt time and the group near
// them is guarded, by the skill's own numbers at their level. Returns whether it went off.
function warCry(world, bot, loose) {
  const br = bot.brain;
  const dt = Math.min(1, world.now - (br.valorAt ?? world.now));
  br.valorAt = world.now;
  br.valor = Math.min(100, (br.valor ?? 0) + dt * (12 + 8 * loose.length));
  if (br.valor < 100 || !loose.length) return false;
  const S = SKILLS.thunderclap;
  const lv = Math.max(1, Math.min(S.maxLevel, Math.round(S.maxLevel * Math.min(1, (bot.char.level - 8) / 40))));
  const p = S.at(lv, S.maxLevel);
  br.valor = 0;
  provoke(world, bot.id, bot.body, p.range.w / 2, p.taunt, pathSchool(bot.char));
  world.fx.push({ kind: 'tgclapbig', x: bot.body.x, y: bot.body.y, r: p.range.w / 2, t: 0, dur: 0.7 });
  bot.attack = { pose: 'tgthunderclap', t: 0, dur: 0.85 };
  for (const g of groupOf(world)) {
    if (isUp(world, g) && Math.abs(g.body.x - bot.body.x) < p.range.w / 2 && Math.abs(g.body.y - bot.body.y) < p.range.h) giveBuff(world, g, 'thunderclap', 'Thunderclap', p.buff, p.duration);
  }
  return true;
}

function nearest(list, body) {
  let best = null;
  for (const m of list) if (!best || Math.abs(m.x - body.x) < Math.abs(best.x - body.x)) best = m;
  return best;
}

// The healer's hands: heals for whoever is hurt, a group heal when several are, and getting the
// fallen back up between fights. Returns how long until they check again.
export function healerTurn(bot, world, rng) {
  if (bot.down) return 0.5;
  const run = world.dungeon;
  const group = groupOf(world);
  const up = group.filter((g) => isUp(world, g));
  const me = group.find((g) => g.bot === bot);
  const hurt = up.map((g) => ({ g, f: hpOf(world, g) / maxHpOf(world, g) })).sort((a, b) => a.f - b.f);
  const low = hurt.filter((h) => h.f < (h.g.role === 'tank' ? 0.9 : 0.8));
  // (The healer's own look: a Tidecaller heals with her own moves and water, a Tide Mage with hers;
  // anyone else filling the seat prays.)
  const job = bot.char?.job;
  const tc = job === 'tidecaller';
  const tm = job === 'tidemage';
  const looks = tc ? { heal: 'tcsurge', ward: 'tcpearlshell', renew: 'tcrain', up: 'tcreturn' } : tm ? { heal: 'tmpool', ward: 'tmshield', renew: 'tmpool', up: 'tmpool' } : { heal: 'pray', ward: 'pray', renew: 'pray', up: 'pray' };
  const mark = (kind, g, dur) => {
    if (tc || tm) world.fx.push({ kind, x: g.body.x, y: g.body.y, h: g.body.h, t: 0, dur });
  };
  const cast = () => {
    bot.attack = { pose: looks.heal, t: 0, dur: 0.7 };
  };
  const barrier = { id: 'healerward', name: 'Ward', pose: looks.ward, dur: 0.8 };
  const renew = { id: 'healerrenew', name: 'Renew', pose: looks.renew, dur: 0.8 };
  if (low.length >= 2 && low[1].f < 0.7) {
    for (const h of hurt) {
      if (h.f >= 0.95) continue;
      healMember(world, h.g, maxHpOf(world, h.g) * 0.2 + bot.stats.int * 0.5, bot.id);
    }
    if (tc || tm) mark(tc ? 'tcsurge' : 'tmsplash', me, 0.85);
    else run.vfx.push({ kind: 'groupheal', x: bot.body.x, y: bot.body.y, t: 0, dur: 0.8 });
    cast();
    if (rng() < 0.2) groupSay(world, bot, 'dgHeal');
    return between(1.5, 1.9, rng);
  }
  if (low.length) {
    healMember(world, low[0].g, maxHpOf(world, low[0].g) * between(0.22, 0.3, rng) + bot.stats.int * 0.6, bot.id);
    mark(tc ? 'tcdrop' : 'tmhit', low[0].g, 0.7);
    if (low[0].g.id === 'you' && low[0].f < 0.5) callOut(world, bot, 'heal');
    else if (low[0].g.bot === bot && low[0].f < 0.5) callOut(world, bot, 'healSelf');
    cast();
    return between(1.1, 1.5, rng);
  }
  // In a fight: keep a barrier on the tank, and a Renew on the group when it's taking damage.
  const tank = up.find((g) => g.role === 'tank');
  const buffsOf = (g) => (g.bot ? g.bot.buffs : world.char.buffs) ?? {};
  if (run.combat && tank && !(buffsOf(tank)[barrier.id]?.shield > 0)) {
    giveBuff(world, tank, barrier.id, barrier.name, { barrier: 0.22 }, 20);
    world.fx.push({ kind: 'buffcast', skill: barrier.id, name: barrier.name, x: tank.body.x, y: tank.body.y, t: 0, dur: 1.1 });
    bot.attack = { pose: barrier.pose, t: 0, dur: barrier.dur };
    return between(1.2, 1.6, rng);
  }
  if (run.combat && hurt.filter((h) => h.f < 0.92).length >= 2 && !up.some((g) => buffsOf(g)[renew.id])) {
    for (const g of up) {
      if (Math.abs(g.body.x - me.body.x) >= 320) continue;
      giveBuff(world, g, renew.id, renew.name, { regenPct: 0.025 }, 20);
    }
    run.vfx.push({ kind: 'groupheal', x: bot.body.x, y: bot.body.y, t: 0, dur: 0.8 });
    bot.attack = { pose: renew.pose, t: 0, dur: renew.dur };
    return between(1.2, 1.6, rng);
  }
  if (!run.combat) {
    const fallen = group.find((g) => !isUp(world, g) && Math.abs(g.body.x - me.body.x) < 44);
    if (fallen) {
      revive(world, fallen, 0.5);
      mark(tc ? 'tcrevive' : 'tmsplash', fallen, 1.2);
      bot.attack = { pose: looks.up, t: 0, dur: 1 };
      return 1.2;
    }
  }
  return 0.4;
}
