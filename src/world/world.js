// The running game: one character in one map. Owns physics, monsters, loot, combat, and events.
// Rendering and UI read this state; they never change it except through the action functions below.

import { tickWhirl, WHIRL_FEEL } from './whirl.js';
import { tickRush, rushAfter, rushSpeed } from './rush.js';
import { tickSplit, splitArmored } from './split.js';
import { tickShout } from './shout.js';
import { tickBoomer, catchWalk } from './boomer.js';
import { tickLeap, landWalk, leaping as leapAir } from './leap.js';
import { tickMeteor } from './meteor.js';
import { tickGolf } from './golf.js';
import { tickBomb } from './bomb.js';
import { tickRain } from './rain.js';
import { tickGrapple } from './grapple.js';
import { tickBalloon } from './balloon.js';
import { tickRicochet } from './ricochet.js';
import { tickBackflip } from './backflip.js';
import { tickPhantom } from './phantom.js';
import { tickFlash } from './flashstorm.js';
import { tickTwin } from './twinboom.js';
import { tickSdash } from './sdash.js';
import { tickWdance } from './whirldance.js';
import { tickRod } from './rod.js';
import { tickBlizzard, BLIZZ_FEEL } from './blizzard.js';
import { tickTblink } from './tblink.js';
import { tickHwave } from './hwave.js';
import { LEAP } from '../data/leap.js';
import { guardBlow } from './guard.js';
import { escortInteract, updateEscort } from './escort.js';
import { awayNow } from './nightmarket.js';
import { tickStall } from './stall.js';
import { tickBounties, eliteSlain } from './bounties.js';
import { tickCine } from './director.js';
import { tickMochi } from './mochi.js';
import { ISLAND_LESSONS, tickTutorial } from './tutorial.js';
import { getMap, MAPS } from '../data/maps.js';
import { MOBS } from '../data/mobs.js';
import { levelRange } from './routes.js';
import { ITEMS, RARITIES } from '../data/items.js';
import { itemName, itemColors } from '../core/items.js';
import { QUESTS } from '../data/quests.js';
import { SKILLS } from '../data/skills.js';
import { computeStats } from '../core/stats.js';
import { gainExp, usePotion, applyDeath, autoAssignAp } from '../core/character.js';
import { restedBonus } from './inn.js';
import { tickAuction } from './auction.js';
import { settings } from '../core/settings.js';
import { addItem, countItem, removeItem } from '../core/inventory.js';
import { recordKill } from '../core/quests.js';
import { avoid, mobHitChance, damageTaken } from '../core/formulas.js';
import { createBody, stepBody, knockBack, groundAt, DUEL_AIR, WALK_SPEED as RUSH_WALK } from './physics.js';
import { createSpawner, tickSpawner, updateMob, tickStandIn, hitMob, mobBox, MOB_ATTACK_GAP, keepApart, KNOCKDOWN } from './mobs.js';
import { duelGrow, DUEL_LIFT } from './brawl.js';
import { rollLoot, spawnDrops, updateDrops, dropInReach, dropFromHero } from './drops.js';
import { cast, castBlocker, weaponElement, hurtProcs, tickLater } from './combat.js';
import { wrCommitted, comboLive, isWrSkill, specialOf, SPECIALS, sweepGround } from './melee.js';
import { tryDodge, cancelMove, dodging, perfectWindow, justDodge, witchOn, mobRate, enemyStep, airFeel, FAST_FALL, JUMP_BUFFER } from './feel.js';
import { grabPress, grabPummel, tickGrab, sendFlying } from './grab.js';
import { SKILL_GAP, tickMelee, gaugeGuard, addAim, hasVolt, isWarrior, overcharged, eyeOfStorm, hasBulwark, barrageRelease, BARRAGE_WALK, THIEF_FEET } from './melee.js';
import { healAround, hasTide, hasDepth, hasMoon, springDrop, hasGale, hasMoth, hasUmbra, addMark, flutterJump, veilDodge, veilMissed, blinded, lured, addThread, hasSpool, daybreakHurt, sunLine, thiefLine, stickSmoulder, kindleBite, chorusMend } from './melee.js';
import { JOBS, nextJobs } from '../data/jobs.js';
import { celebrateLevels } from './levelup.js';
import { DUNGEONS } from '../data/dungeons.js';
import { onMapLoaded, tickDungeon, noteHit, onMobKilled, dungeonInteract, portalSealed, absorb, cutOf } from './dungeon.js';
import { SETS, SET_SLOTS, setPieceId } from '../data/sets.js';
import { makeEquip } from '../core/items.js';
import { recordBook } from '../core/collection.js';
import { spotHere, startFishing, tickFishing } from './fishing.js';
import { nodeHere, startGathering, tickGathering } from './gathering.js';
import { benchHere, tickCrafting } from './crafting.js';
import { tickDaytime } from './daytime.js';
import { tickVoyage, setSail } from './voyage.js';
import { rideStep, rideAfter, dismount, toggleMount, giveMount, ownsMount } from './mount.js';
import { WADE, MOUNTS } from '../data/mounts.js';
import { refreshHome, tendPlot, crateHere, trunkHere, bedHere, scopeHere, stargaze, homeTick, collectFarm, G as HOME_BEACH } from './home.js';
import { refreshGarden, grantGarden } from './garden.js';
import { restoreCarried } from './decor.js';
import { tickShow, showTentUp } from './mochi-show.js';
import { tickSumo, sumoHallUp } from './mochi-sumo.js';
import { festStallUp } from './garden-festival.js';
import { enterGarden, tickGarden, rockEgg, finishHatch, harvestCrops, tossBall, mochiNear, eggStallUp, wearStallUp, stallClothes, gardenGateUp, shakeTree, wakeUp, openMail } from './garden-life.js';
import './stadium.js';
import './market.js';
import { tickRace } from './mochi-race.js';
import { tickDate, DATES } from './dates.js';
import { movedAway, welcomeHome } from './sweethearts.js';
import { settleSweethearts, tickGoingHome } from './goinghome.js';
import { NPCS } from '../data/npcs.js';
import { startTownLife, tickTownLife, stopTownLife, ringBell, townYouDid } from './townlife/brain.js';
import { tickDerby } from './derby.js';
import { tickFawnelle } from './fawnelle.js';
import { calmKill, tickCalm, isCalm, soothes, CALM_EXP } from './calm.js';
import { tickHabits, napping } from './habits.js';
import { teamHit, teamLanded, tickTeam } from './teamwork.js';
import { nestKill } from './nest.js';
import { tickCoop, coopHit, pqKill } from './coop.js';
import { DISH_BY_ID } from '../data/cooking.js';
import { serveFeast } from './coop-life.js';
import { onStoryMap, tickStory, storyLock, spawnAllowed } from './story.js';
import { tickStorySpots } from './storyspots.js';
import { tickGadgets, useGadget } from './gadgets.js';
import { madeFxSounds } from './madefx.js';

const INVULN = 1.2;
const REGEN_EVERY = 1;
// Out of a fight (nothing hit or hurt for OUT_OF_FIGHT seconds), HP and MP come back REST_PCT of
// their max a second (twice that in town); in a fight only a trickle of MP.
const OUT_OF_FIGHT = 4;
const REST_PCT = 0.02;
const TALK_RANGE = 34;
const PORTAL_RANGE = 22;
// (Your own character runs a little quicker than the shared walking pace everyone else keeps:
// 2026-12-04, the player: "need to speed up the character a bit". Yours only, in the game and the
// duel, on the floor; your mount gets it too, so every mount stays faster than walking.)
export const HERO_FEET = 1.12;

// `noMap`: no map loaded (a companion's fighter world: its map is yours, world/companions/twin.js).
export function createWorld(char, { noMap = false } = {}) {
  // (A piece of furniture a save was made carrying in Decorate: back where it was.)
  restoreCarried(char);
  const world = {
    char,
    map: null,
    body: null,
    spawner: null,
    mobs: [],
    drops: [],
    pending: [],
    strikes: [],
    // The job gauges (see melee.js): a Warrior's Valor, an Archer's Momentum, a Berserker's Rage,
    // a Paladin's Faith.
    valor: 0,
    momentum: 0,
    shadow: 0,
    spirit: 0,
    ki: 0,
    tails: 0,
    rage: 0,
    faith: 0,
    fx: [],
    numbers: [],
    messages: [],
    events: [],
    // Game-feel cues for the renderer (dust, sparks, screen shake). Purely visual.
    juice: [],
    hitstop: 0,
    attackTimer: 0,
    lockTimer: 0,
    pose: null,
    invuln: 0,
    now: 0,
    stats: computeStats(char, 0),
    dead: false,
    regenTimer: REGEN_EVERY,
    stillTime: 0,
    lootTimer: 0,
    warnTimer: 0,
    log(text, color = '#fff9ee') {
      world.messages.push({ text, color, t: 6 });
      if (world.messages.length > 7) world.messages.shift();
      // The party's own lines are kept apart too, for the chat's Party tab.
      if (text.startsWith('[Party]')) {
        (world.partyLog ??= []).push({ text, color, at: world.now });
        if (world.partyLog.length > 7) world.partyLog.shift();
      }
    },
  };
  if (!noMap) loadMap(world, char.mapId, char.portal ?? 'start');
  return world;
}

function findPortal(map, id) {
  return map.portals.find((p) => p.id === id) ?? map.portals.find((p) => p.id === 'start') ?? map.portals[0];
}

// A door into a place whose weakest regular monster is 10 or more levels above you.
export function tooStrong(world, portal) {
  const to = MAPS[portal.to];
  if (!to || to.dungeon || to.isTown) return false;
  const levels = (to.spawns ?? []).filter((x) => !MOBS[x.mob]?.boss).map((x) => MOBS[x.mob].level);
  return levels.length > 0 && Math.min(...levels) >= world.char.level + 10;
}

export function loadMap(world, mapId, portalId) {
  // (A race course is only for a race: back at the stadium otherwise, say from a save.)
  if (MAPS[mapId]?.mochiRace && MAPS[mapId].race && !world.race) [mapId, portalId] = ['mochi_stadium', 'board'];
  // (Likewise the Mochi Show's hall: back out in the Mochi Market.)
  if (MAPS[mapId]?.mochiShow && !world.show) [mapId, portalId] = ['mochi_market', 'start'];
  if (MAPS[mapId]?.mochiSumo && !world.sumo) [mapId, portalId] = ['mochi_market', 'start'];
  // Your island is built fresh from how far Shelly has got (world/home.js).
  if (mapId === 'home' || mapId === 'home_in') refreshHome(world.char, world.visiting ?? null);
  // (Leaving a friend's island ends the visit: net/visit.js.)
  else world.visiting = null;
  // So is your Mochi Garden (world/garden.js); the first time you walk in, it's yours, with two eggs
  // waiting and a Mochi Bell to ring you back here from anywhere.
  if (mapId === 'garden' || mapId === 'garden_in') {
    if (!world.char.garden && !world.gardenVisit && grantGarden(world.char)) {
      addItem(world.char.inventory, 'mochi_bell', 1);
      // (Kinako's welcome: a little gold and two sweets, so the first Mochi can be fed straight away.)
      addItem(world.char.inventory, 'msweet_kinakomochi', 2);
      world.char.gold += 500;
      world.log('This little valley is your Mochi Garden! Two eggs are waiting in the nest by the gate: walk up and press Up to rock them. (You got a Mochi Bell: ring it to come back from anywhere.)', '#ffc2d4');
      world.log("Kinako, the Garden Keeper, gives you 500 gold and two Kinako Mochi to welcome you. His shop is in the Mochi Market, just outside the gate: talk to him (Up) if you're not sure what to do!", '#ffe36b');
    }
    refreshGarden(world.char, world.gardenVisit ?? null);
    enterGarden(world, world.gardenVisit ?? world.char);
  } else {
    // (The Mochi Market keeps just enough of the garden's life to show what you pay for changing
    // hands over its counters: handOver.)
    world.gardenLife = MAPS[mapId]?.mochiTown ? { owner: world.char, market: true, mochi: [], hatching: null, arrivals: new Map(), handoffs: [], drops: [] } : null;
    world.gardenVisit = null;
  }
  const map = getMap(mapId);
  const portal = findPortal(map, portalId);
  // (the townspeople's brain lets go of the map you leave: render/world townlife/brain.js)
  if (world.map && world.map !== map) stopTownLife(world, world.map);
  world.map = map;
  // (Which of the Queen's elders have come home, for her bedchamber to show: render/prologue.js.)
  map.elders = world.char.elders ?? null;
  // The Sweethearts are in town by day and at home in their rooms at night (world/goinghome.js).
  settleSweethearts(world);
  // Everyone in town where they'd be by now, living their day (world/townlife/brain.js).
  startTownLife(world);
  world.char.mapId = map.id;
  world.char.portal = portal.id;
  world.body = createBody(portal.x, portal.y);
  world.spawner = createSpawner(map);
  world.mobs = tickSpawner(world.spawner, map, world.now, [], (sp) => spawnAllowed(world, sp));
  world.trial = null;
  world.drops = [];
  world.pending = [];
  world.strikes = [];
  world.lunge = null;
  world.dash = null;
  world.flash = null;
  world.owed = 0;
  world.fishing = null;
  world.fx = [];
  // (A sword boomerang out flying is simply back in her hand on the new map: world/boomer.js.)
  world.boomer = null;
  world.shoutWave = null;
  world.leap = null;
  world.meteor = null;
  world.golf = null;
  world.bomb = null;
  world.arrowRain = null;
  world.grapple = null;
  world.balloonShot = null;
  world.ricochet = null;
  world.backflip = null;
  world.phantom = null;
  world.flash = null;
  // (Twin daggers out flying are simply back in her hands on the new map: world/twinboom.js.)
  world.twin = null;
  world.sdash = null;
  world.wdance = null;
  world.balloons = [];
  world.rod = null;
  world.blizz = null;
  world.tblink = null;
  world.hwave = null;
  world.fields = [];
  world.thunder = null;
  world.cloud = null;
  world.numbers = [];
  world.channel = null;
  world.events.push({ type: 'map', mapId: map.id });
  // Home to whoever lives with you: a welcome, and some mornings a dish (world/sweethearts.js).
  if (map.id === 'home') welcomeHome(world);
  // (The island rebuilt tall, 2026-11-21: where your outdoor furniture went, said once.)
  if (map.home && world.char.homeNews) {
    world.log(world.char.homeNews, '#ffd6a0');
    delete world.char.homeNews;
  }
  onMapLoaded(world);
  onStoryMap(world);
}

// (Dawnlight Isle, where a new hero learns the ropes: fainting there before the boat leaves wakes you
// on the beach, not stranded on the mainland mid-lesson with Kuro across the sea.)
const ISLE = new Set(['dawnbeach', 'trainfield', 'dock']);
function townOf(world) {
  const t = world.char.tutorial;
  if (ISLE.has(world.map.id) && t && t.step < ISLAND_LESSONS) return 'dawnbeach';
  return world.map.town ?? 'sprout';
}

export function returnToTown(world) {
  loadMap(world, townOf(world), 'start');
}

// ---------- Fast travel between towns ----------

// Steps between two maps along the portal roads.
export function hops(from, to) {
  const seen = new Set([from]);
  let frontier = [from];
  for (let d = 0; frontier.length; d++) {
    if (frontier.includes(to)) return d;
    const next = [];
    for (const id of frontier) {
      for (const p of getMap(id).portals) {
        if (!p.to || seen.has(p.to)) continue;
        seen.add(p.to);
        next.push(p.to);
      }
    }
    frontier = next;
  }
  return Infinity;
}

// Flying between towns is free.
export function travelCost() {
  return 0;
}

// Fast travel leaves from a town and flies to any place on the world map (a town, a field, a
// dungeon's gate). It lands on the place's arrival spot (a town's square or a gate's start), else
// its first portal. Returns a reason string when it can't happen.
export function travelTo(world, mapId) {
  if (!world.map.isTown) return 'Fast travel leaves from towns.';
  if (world.map.id === mapId) return 'You are already here.';
  const map = getMap(mapId);
  if (!map?.world || map.trial || map.dungeon) return "You can't fly there.";
  const land = map.portals.find((p) => p.id === 'start') ?? map.portals[0];
  loadMap(world, mapId, land.id);
  world.log(`You fly to ${map.name}!`, '#bff0dc');
  return null;
}

// ---------- Actions the UI can trigger ----------

// Drops `qty` of the bag item in cell `index` of a tab onto the ground in front of the hero, where
// it lies like any loot (and vanishes the same way if left). Cash items are bound to you and
// can't be dropped. Returns true when something dropped.
export function dropItem(world, tab, index, qty = Infinity) {
  const char = world.char;
  const list = char.inventory[tab];
  const entry = list?.[index];
  if (!entry || world.dead) return false;
  if (tab === 'cash') {
    world.log("Cash items are yours to keep: they can't be dropped.", '#ffb3c6');
    return false;
  }
  if (ITEMS[entry.id]?.quest) {
    world.log('You need that for a quest.', '#ffb3c6');
    return false;
  }
  if (ITEMS[entry.id]?.keep) {
    world.log("That's your Mochi Garden's own: set it out again with Decorate (Y).", '#ffb3c6');
    return false;
  }
  let item;
  if (entry.uid != null) {
    list.splice(index, 1);
    item = { inst: entry };
  } else {
    const n = Math.max(1, Math.min(entry.qty, Math.floor(qty)));
    entry.qty -= n;
    if (entry.qty <= 0) list.splice(index, 1);
    item = { id: entry.id, qty: n };
  }
  const b = world.body;
  world.drops.push(dropFromHero(item, b.x, b.y, b.facing ?? 1));
  world.log(`Dropped ${itemName(item.inst ?? item.id)}${item.qty > 1 ? ` x${item.qty}` : ''}.`, '#d4cbe8');
  return true;
}

// A potion takes a moment to drink: another can't follow straight away, so they can't be chugged
// by mashing the key.
export const ITEM_DELAY = 0.4;

export function useItem(world, id) {
  const def = ITEMS[id];
  if (!def) return false;
  if (def.effect && !def.effect.returnTown && world.now < (world.itemReadyAt ?? 0)) return false;
  if (def.effect?.returnTown) {
    if (removeItem(world.char.inventory, id, 1) < 1) return false;
    world.log(`Returning to ${getMap(townOf(world)).name}.`, '#bff0dc');
    returnToTown(world);
    return true;
  }
  // A party feast: served to everyone in the party here (world/coop-life.js).
  if (def.effect?.feast) {
    if (!serveFeast(world, id)) {
      world.log(`No ${def.name} left.`, '#ffb3c6');
      return false;
    }
    world.itemReadyAt = world.now + ITEM_DELAY;
    world.fx.push({ kind: 'potion', x: world.body.x, y: world.body.y, t: 0, dur: 0.5, color: def.color });
    return true;
  }
  // The Home Shell: home to your island, and back where you were (world/home.js).
  if (def.effect?.home) {
    const char = world.char;
    if (!char.home && world.visiting) {
      const back = world.visitBack;
      world.visiting = null;
      if (back && MAPS[back.map]) loadMap(world, back.map, 'start');
      else loadMap(world, 'harbor', 'ferry');
      return true;
    }
    if (!char.home) {
      world.log('The shell hums... but you have no island to go home to yet. Captain Rook in Pastel Harbor might know of one.', '#ffb3c6');
      return false;
    }
    if (world.dungeon || world.trial || world.map.voyage || world.scene) {
      world.log("The shell's song is too faint here. Try again outside.", '#ffb3c6');
      return false;
    }
    world.fx.push({ kind: 'mountpoof', on: false, x: world.body.x, y: world.body.y, t: 0, dur: 0.45 });
    if (world.map.home) {
      const back = char.home.back;
      if (back && MAPS[back.map] && !MAPS[back.map].home) {
        loadMap(world, back.map, 'start');
        Object.assign(world.body, { x: Math.max(20, Math.min(world.map.width - 20, back.x)), y: groundAt(world.map, back.x) });
      } else loadMap(world, 'harbor', 'ferry');
      world.log(`Back to ${world.map.name}.`, '#cfe8ff');
    } else {
      char.home.back = { map: world.map.id, x: Math.round(world.body.x) };
      loadMap(world, 'home', 'dock');
      world.log('You hold the shell to your ear... and you hear your island\'s waves. Home!', '#ffc2d4');
    }
    world.fx.push({ kind: 'mountpoof', on: true, x: world.body.x, y: world.body.y, t: 0, dur: 0.45 });
    return true;
  }
  // The Mochi Bell: to your Mochi Garden, and back where you were (world/garden.js).
  if (def.effect?.garden) {
    const char = world.char;
    if (world.dungeon || world.trial || world.map.voyage || world.scene) {
      world.log("The bell's chime is too faint here. Try again outside.", '#ffb3c6');
      return false;
    }
    world.fx.push({ kind: 'mountpoof', on: false, x: world.body.x, y: world.body.y, t: 0, dur: 0.45 });
    if (world.map.garden) {
      // (Visiting a friend's: back where you were before.)
      const back = world.gardenVisit ? world.gardenVisitBack : char.garden?.back;
      world.gardenVisit = null;
      if (back && MAPS[back.map] && !MAPS[back.map].garden) {
        loadMap(world, back.map, 'start');
        Object.assign(world.body, { x: Math.max(20, Math.min(world.map.width - 20, back.x)), y: groundAt(world.map, back.x) });
      } else loadMap(world, 'sprout', 'garden');
      world.log(`Back to ${world.map.name}.`, '#cfe8ff');
    } else {
      if (char.garden) char.garden.back = { map: world.map.id, x: Math.round(world.body.x) };
      world.gardenVisit = null;
      loadMap(world, 'garden', 'start');
      world.log('You ring the little bell... and hear your Mochi chirping back. To the garden!', '#ffc2d4');
    }
    world.fx.push({ kind: 'mountpoof', on: true, x: world.body.x, y: world.body.y, t: 0, dur: 0.45 });
    return true;
  }
  // A mount's key or whistle: the mount is yours (world/mount.js).
  if (def.effect?.mount) {
    if (ownsMount(world.char, def.effect.mount)) {
      world.log(`You already have ${MOUNTS[def.effect.mount].name}.`, '#ffb3c6');
      return false;
    }
    if (removeItem(world.char.inventory, id, 1) < 1) return false;
    giveMount(world, def.effect.mount);
    return true;
  }
  // Lantern bait: the next casts bite sooner (world/fishing.js).
  if (def.effect?.bait) {
    if (removeItem(world.char.inventory, id, 1) < 1) return false;
    world.char.bait = (world.char.bait ?? 0) + def.effect.bait;
    world.log(`Baited! Fish bite twice as fast for your next ${world.char.bait} casts.`, '#ffd27a');
    world.itemReadyAt = world.now + ITEM_DELAY;
    return true;
  }
  // A dish: eaten for a little HP and its bonus for a while (different dishes add up; the same
  // dish again starts its time over).
  if (def.effect?.food) {
    const dish = DISH_BY_ID[def.effect.food];
    if (removeItem(world.char.inventory, id, 1) < 1) {
      world.log(`No ${def.name} left.`, '#ffb3c6');
      return false;
    }
    const s = world.stats;
    world.char.hp = Math.min(s.maxHp, world.char.hp + dish.heal);
    delete world.char.buffs.food;
    world.char.buffs[`food:${dish.id}`] = { name: dish.name, since: world.now, until: world.now + dish.secs, values: { ...dish.values }, food: dish.id };
    world.log(`Yum! ${dish.name}: ${dish.about} for ${Math.round(dish.secs / 60)} minutes.`, '#ffd6a0');
    world.itemReadyAt = world.now + ITEM_DELAY;
    world.fx.push({ kind: 'potion', x: world.body.x, y: world.body.y, t: 0, dur: 0.5, color: def.color });
    return true;
  }
  if (!usePotion(world.char, id, world.now)) {
    world.log(`No ${def.name} left.`, '#ffb3c6');
    return false;
  }
  world.itemReadyAt = world.now + ITEM_DELAY;
  world.fx.push({ kind: 'potion', x: world.body.x, y: world.body.y, t: 0, dur: 0.5, color: def.color });
  return true;
}

export function respawn(world) {
  const loss = applyDeath(world.char);
  world.dead = false;
  world.invuln = 3;
  returnToTown(world);
  world.log(loss > 0 ? `You wake up in town. Lost ${loss} EXP.` : 'You wake up in town.', '#ffb3c6');
}

function pickUp(world, manual = true) {
  const d = dropInReach(world.drops, world.body, manual);
  if (!d) return false;
  return collectDrop(world, d);
}

// Puts one drop in the bag (or the purse): yours, or one your Mochi fetched.
export function collectDrop(world, d) {
  const char = world.char;
  if (d.kind === 'gold') {
    char.gold += d.amount;
    world.numbers.push({ x: d.x, y: d.y - 14, text: `+${d.amount}g`, color: '#ffd66b', t: 0 });
  } else {
    const ok = d.inst ? addItem(char.inventory, d.inst) : addItem(char.inventory, d.id, d.qty);
    if (!ok) {
      world.log('Your bag is full.', '#ffb3c6');
      return false;
    }
    const def = ITEMS[d.inst ? d.inst.id : d.id];
    // The HUD flies the item's icon from here into the Bag button.
    world.pickups = (world.pickups ?? []).filter((f) => world.now - f.at < 2);
    world.pickups.push({ id: def.id, variant: d.inst?.variant ?? null, x: d.x, y: d.y - 8, at: world.now });
    const rarity = d.inst?.rarity ? RARITIES[d.inst.rarity] : null;
    const name = itemName(d.inst ?? d.id);
    if (rarity) world.log(`Picked up a ${rarity.name} ${name}!`, rarity.color);
    // (The players around see it too: world/social.js.)
    if (d.inst) world.onLoot?.(d.inst);
    else world.log(`Picked up ${name}${d.qty > 1 ? ` x${d.qty}` : ''}.`, d.inst ? itemColors(d.inst).main : def.color);
    if (rarity || def.unique) world.juice.push({ type: 'loot', x: d.x, y: d.y, color: rarity?.color ?? '#ff9ec0' });
    // Show progress for any active quest that collects this item.
    for (const [qid, rec] of Object.entries(char.quests)) {
      if (rec.state !== 'active') continue;
      const goal = QUESTS[qid].objectives.find((o) => o.type === 'collect' && o.item === def.id);
      if (goal) world.log(`${QUESTS[qid].name}: ${Math.min(goal.count, countItem(char.inventory, def.id))}/${goal.count} ${def.name}`, '#bff0dc');
    }
  }
  world.drops = world.drops.filter((x) => x !== d);
  return true;
}

// Up near a portal travels; Up near an NPC starts a conversation.
export function interact(world) {
  const b = world.body;
  if (!b.onGround) return false;
  if (world.dungeon && dungeonInteract(world)) return true;
  // (a lever or a sign in the room: world/gadgets.js)
  if (useGadget(world)) return true;
  const portal = world.map.portals.find((p) => !p.hidden && Math.abs(p.x - b.x) < PORTAL_RANGE && Math.abs(p.y - b.y) < 6);
  // A dungeon door sends you to its warden to form a group; a sealed exit waits for the room.
  if (portal?.dungeon && !world.dungeon) {
    world.events.push({ type: 'talk', npc: DUNGEONS[portal.dungeon].warden });
    return true;
  }
  const locked = portal && storyLock(world, world.map, portal);
  if (locked) {
    if (world.warnTimer <= 0) world.log(locked, '#ffb3c6');
    world.warnTimer = 1;
    return true;
  }
  if (portal && portalSealed(world, portal)) {
    if (world.warnTimer <= 0) world.log('Roots seal the way. Clear the room first!', '#ffb3c6');
    world.warnTimer = 1;
    return true;
  }
  // (The way to the Mochi Garden asks whose, with friends online who have one: world/garden-life.js.)
  if (portal && gardenGateUp(world, portal)) return true;
  // (A door into a place far above your level asks first: a second Up within a few seconds goes in.)
  if (portal && tooStrong(world, portal)) {
    const ask = world.doorAsk;
    if (!ask || ask.id !== `${world.map.id}.${portal.id}` || world.now - ask.at > 4) {
      world.doorAsk = { id: `${world.map.id}.${portal.id}`, at: world.now };
      world.log(`${MAPS[portal.to].name}: monsters ${levelRange(MAPS[portal.to])}. Careful! Press Up again to go in.`, '#ffb3c6');
      return true;
    }
    world.doorAsk = null;
  }
  if (portal) {
    // (a painted doorway's own wipe, in the colours of where it leads: render/scene.js)
    world.doorWipe = portal.wipe ? { colors: portal.wipe, x: world.body.x - portal.x } : null;
    loadMap(world, portal.to, portal.toPortal);
    world.log(`Entered ${world.map.name}.`, '#cfe8ff');
    return true;
  }
  // An egg in your garden: Up beside it to rock it, and it hatches (world/garden-life.js).
  // (A Mochi right at your feet comes first: you meant it, not the stall or the tree behind it.)
  const close = world.map.garden && !world.map.indoor ? mochiNear(world, 14) : null;
  if (close) {
    world.gardenLife.caring = close;
    wakeUp(world, close);
    world.events.push({ type: 'mochi' });
    return true;
  }
  if (world.map.garden && (openMail(world) || rockEgg(world) || harvestCrops(world) || tossBall(world) || shakeTree(world))) return true;
  // (The egg and clothes stalls, wherever they stand: the Mochi Market.)
  if (eggStallUp(world) || wearStallUp(world) || showTentUp(world) || sumoHallUp(world) || festStallUp(world)) return true;
  // Your skiff at your island's dock: Up to sail back to Pastel Harbor (world/voyage.js).
  if (world.map.id === 'home' && b.x < 150 && b.y <= HOME_BEACH - 10) {
    setSail(world);
    world.log('You cast off in your skiff, back toward Pastel Harbor.', '#9fe8ff');
    return true;
  }
  // Your island's own (world/home.js): the garden plots, the sell crate on the beach, and in your
  // hut the trunk (your storage) and the bed.
  if (world.map.home && tendPlot(world)) return true;
  // The farm's buildings: collect the eggs, wool and milk waiting there.
  if (world.map.home && collectFarm(world)) return true;
  if (crateHere(world)) {
    world.events.push({ type: 'sellcrate' });
    return true;
  }
  if (trunkHere(world)) {
    world.events.push({ type: 'trunk' });
    return true;
  }
  if (bedHere(world)) {
    world.log(bedHere(world) === 'bedroom'
      ? 'Your own bedroom. Log off in your hut tonight and you\'ll wake up well rested (three quarters of the inn\'s rest).'
      : 'A cosy bed by the wall. Log off in your hut tonight and you\'ll wake up rested (double EXP for a while).', '#ffe9a6');
    return true;
  }
  // The observatory's telescope: what's still out there to find after dark.
  if (scopeHere(world)) {
    for (const line of stargaze(world.char)) world.log(line, '#c8d8ff');
    return true;
  }
  // The little Mochi hiding in the meadow (world/escort.js): Up beside it and it follows you.
  if (escortInteract(world)) return true;
  // A mount hiding on this map (its `finds`: data/mounts.js): Up beside it and it's yours.
  const find = (world.map.finds ?? []).find((f) => f.mount && !ownsMount(world.char, f.mount) && Math.abs(f.x - b.x) < 30 && Math.abs(f.y - b.y) < 8);
  if (find) {
    giveMount(world, find.mount, find.say ?? null);
    world.fx.push({ kind: 'mountpoof', on: true, mount: find.mount, x: find.x, y: find.y, t: 0, dur: 0.45 });
    return true;
  }
  const npc = world.map.npcs.find((n) => Math.abs(n.x - b.x) < TALK_RANGE && Math.abs(groundAt(world.map, n.x) - b.y) < 6 && !(movedAway(world.char, n.id) && !world.map.home) && world.date?.id !== n.id && !n.going && !n.inside && !awayNow(world, n));
  // (In your garden, a Mochi right beside you comes before the keeper, if it's the nearer.)
  const pal = npc && world.map.garden ? mochiNear(world) : null;
  if (pal && Math.abs(pal.x - b.x) < Math.abs(npc.x - b.x)) {
    world.gardenLife.caring = pal;
    wakeUp(world, pal);
    world.events.push({ type: 'mochi' });
    return true;
  }
  if (npc) {
    world.events.push({ type: 'talk', npc: npc.id });
    townYouDid(world, 'talk', { id: npc.id });
    return true;
  }
  // A keeper's post while they're off (at lunch, out, asleep): the bell. Ring it and they come hurrying, and the
  // shop is open at once (world/townlife/brain.js).
  const post = world.map.npcs.find((n) => n.post != null && Math.abs(n.post - b.x) < TALK_RANGE && Math.abs(groundAt(world.map, n.post) - b.y) < 6 && (NPCS[n.id]?.shop || NPCS[n.id]?.role) && !(movedAway(world.char, n.id) && !world.map.home));
  if (post) {
    ringBell(world, post.id);
    world.events.push({ type: 'talk', npc: post.id });
    return true;
  }
  // A fishing spot: cast your line.
  if (spotHere(world)) {
    const why = startFishing(world);
    if (why) world.log(why, '#ffb3c6');
    return true;
  }
  // A gathering or mining spot: work it.
  if (nodeHere(world)) {
    const why = startGathering(world);
    if (why) world.log(why, '#ffb3c6');
    return true;
  }
  // A town's capsule machine.
  if (world.map.gacha != null && Math.abs(world.map.gacha - b.x) < 24 && Math.abs(groundAt(world.map, world.map.gacha) - b.y) < 6) {
    world.events.push({ type: 'gacha' });
    return true;
  }
  // A town's craft bench: craft (ui/crafting.js).
  if (benchHere(world)) {
    world.events.push({ type: 'craft' });
    return true;
  }
  // The Race Stadium's board: race one of your Mochi (ui/mochi-race.js).
  if (world.map.raceBoard != null && Math.abs(world.map.raceBoard - b.x) < 40) {
    world.events.push({ type: 'race' });
    return true;
  }
  // A town's stove: cook.
  if (world.map.stove != null && Math.abs(world.map.stove - b.x) < 30 && Math.abs(groundAt(world.map, world.map.stove) - b.y) < 6) {
    world.events.push({ type: 'cook' });
    return true;
  }
  // One of your Mochi beside you in your garden: its care panel (ui/mochi-care.js).
  const mochi = world.map.garden ? mochiNear(world) : null;
  if (mochi) {
    world.gardenLife.caring = mochi;
    wakeUp(world, mochi);
    world.events.push({ type: 'mochi' });
    return true;
  }
  return false;
}

export function nearbyNpc(world) {
  const b = world.body;
  return world.map.npcs.find((n) => Math.abs(n.x - b.x) < TALK_RANGE && Math.abs(groundAt(world.map, n.x) - b.y) < 6 && !(movedAway(world.char, n.id) && !world.map.home) && world.date?.id !== n.id && !n.going && !n.inside && !awayNow(world, n)) ?? null;
}

// The hit counter: every hit you land within this many seconds of the last adds one; a pause
// lets it drop (it's for show and for Links; finishers need a full path gauge instead).
export const HITS_WINDOW = 3;

const BLOCKER_TEXT = {
  mp: 'Not enough MP.',
  busy: null,
  weapon: "That skill needs a different weapon.",
  noone: 'No fallen party member nearby.',
  rage: 'Not enough Rage. Land some blows first!',
  'gauge:valor': 'A finisher needs full Valor. Keep fighting, the more at once the better!',
  'gauge:momentum': 'A finisher needs full Momentum. Land your shots and keep out of harm!',
  'gauge:shadow': 'A finisher needs full Shadow. Keep your hits coming fast!',
  'gauge:spirit': 'A finisher needs full Spirit. Land your spells and heal!',
  'gauge:ki': 'A finisher needs full Ki. Land hits and dodge blows!',
  'gauge:tails': 'A finisher needs all nine Tails. Keep your fox-fire stars landing!',
  'gauge:rage': 'A finisher needs full Rage. Keep swinging!',
  'gauge:faith': 'A finisher needs full Faith. Keep fighting!',
  'gauge:bond': "Your Illusion isn't full yet. Keep fighting!",
  'gauge:charge': 'Not Supercharged yet: land more bolts!',
  unlearned: null,
  passive: null,
};

const REPEAT_AFTER = 0.4; // seconds a skill key is held before it starts repeating

function useHotkey(world, binding, fresh = true) {
  if (binding.skill) {
    const r = cast(world, binding.skill);
    // Pressed mid-swing: it goes off as soon as the swing allows. Only a fresh press is
    // remembered; holding the key just keeps trying, so one press never fires twice.
    if (r.reason === 'busy' && fresh) world.skillBuffer = { binding, until: world.now + 0.3 };
    else if (r.ok) world.skillBuffer = null;
    if (!r.ok && BLOCKER_TEXT[r.reason] && world.warnTimer <= 0) {
      world.log(BLOCKER_TEXT[r.reason], '#ffb3c6');
      world.juice.push({ type: 'denied' });
      world.warnTimer = 1.5;
    }
  } else if (binding.item) {
    useItem(world, binding.item);
  }
}

// ---------- Kills, damage, and events ----------

// `byParty` is a kill by a party member: you get a share of the EXP. Your own kills get a bonus for
// each party member with you.
// Gear the hero's job can wear (level aside): its own job set, and weapons it can use.
function fitsJob(char, def) {
  const job = JOBS[char.job];
  if (def.family) return def.family === job.family || (def.starter && char.job === 'novice');
  return def.slot !== 'weapon' || job.weapons.includes(def.weaponType);
}

// The live monster nearest you.
function nearestMob(world) {
  let best = null;
  let d = Infinity;
  for (const m of world.mobs) {
    if (m.hp <= 0) continue;
    const e = Math.abs(m.x - world.body.x) + Math.abs(m.y - world.body.y) * 2;
    if (e < d) {
      d = e;
      best = m;
    }
  }
  return best;
}

export function killMob(world, m, byParty = false) {
  // (A duel's stand-in brought to nothing is a round won, not a kill: world/duel.js.)
  if (m.duel) return;
  const char = world.char;
  // (A guild bounty's elite: its bounty is ready to bring in.)
  if (m.bounty) eliteSlain(world, m);
  // Online, everyone else on the map gets their share too (see net/online.js).
  m.credited = true;
  world.net?.killed(world, m);
  // (A dish can add to it.)
  const food = Object.values(char.buffs).reduce((k, b) => k + (b.until > world.now ? b.values?.expPct ?? 0 : 0), 0);
  // (A GM's Double EXP counts too: world/events.js.)
  // (A calm map pays a little more: world/calm.js.)
  const calm = soothes(world.map) && isCalm(world, world.map.id) ? CALM_EXP : 0;
  const exp = Math.round(m.def.exp * (byParty ? 0.6 : 1 + 0.1 * (world.partySize ?? 0)) * (1 + food + calm) * (world.expEvent ?? 1));
  // (Well rested from a night at the inn: double, while it lasts: world/inn.js.)
  const rest = restedBonus(world, exp);
  const levels = gainExp(char, exp + rest);
  world.numbers.push({ x: m.x, y: m.y - m.def.h - 18, text: `+${exp + rest} EXP${byParty ? ' (party)' : rest ? ' (rested)' : ''}`, color: '#ffe36b', t: 0, small: true });
  world.onKill?.(m);
  calmKill(world);
  nestKill(world, m);
  // (A party quest's shared count: world/partyquest.js.)
  pqKill(world, m);
  if (m.def.boss) world.onBossDown?.(m);
  onMobKilled(world, m);
  // The Monster Book.
  const card = recordBook(char, m.def.id);
  if (card === 'card') world.log(`New Monster Book card: ${m.def.name}!`, '#c9a6ff');
  if (card === 'master') world.log(`${m.def.name} card mastered!`, '#ffe36b');
  // (A party member's kill counts for your quests too, and the tracker shows whose it was.)
  const by = byParty ? world.bots?.list.find((b) => b.id === m.killedBy && b.party)?.name ?? m.killedByName ?? null : null;
  for (const qid of recordKill(char, m.def.id)) {
    const goal = QUESTS[qid].objectives.find((o) => o.type === 'kill' && o.mob === m.def.id);
    world.log(`${QUESTS[qid].name}: ${char.quests[qid].kills[m.def.id]}/${goal.count} ${m.def.name}${by ? ` (${by})` : ''}`, '#bff0dc');
    if (by) (world.partyCredit ??= {})[`${qid}|${m.def.id}`] = { name: by, at: world.now };
  }
  // (`m.dropX`: a big boss's loot lands beside him, not on top of his farewell.)
  world.drops.push(...spawnDrops(rollLoot(m.def, Math.random, (d) => fitsJob(char, d)), m.dropX ?? m.x, m.y));
  // A queen (or the Crystal King) drops a piece of her set for your job: always from her trial,
  // sometimes from a rematch.
  const story = m.def.id === 'crystalking' && char.quests.story_7_2?.state === 'active';
  const piece = setDropFor(char, m.def.setOf ?? m.def.id, m.trialOf || story ? 1 : 0.35);
  if (piece) world.drops.push(...spawnDrops([{ kind: 'item', inst: makeEquip(piece, { rarity: 1, variant: 'roll' }) }], m.dropX ?? m.x, m.y));
  world.juice.push({ type: 'kill', x: m.x, y: m.y, w: m.def.w, h: m.def.h, boss: Boolean(m.def.boss), mob: m.def.id, leaf: Boolean(m.def.leafPoof) });
  // A boss falls with a short stop; its weight comes from the slow motion and flash after (see
  // render/particles.js).
  // (A companion's everyday kill doesn't stop your screen: only yours do, and any boss falling.)
  if (!byParty || m.def.boss) world.hitstop = Math.max(world.hitstop, m.def.boss ? 0.12 : 0.045);
  celebrateLevels(world, levels);
  if (m.def.boss) world.log(`${m.def.name} has been defeated!`, '#ffe36b');
  // (the guild hears of it: world/adventurers/bodies.js)
  if (m.def.boss) world.onBossKill?.(m);
}

// The set piece a boss drops for this hero (a slot they don't have yet, if any), or null.
export function setDropFor(char, bossId, chance, rng = Math.random) {
  const family = JOBS[char.job]?.family;
  if (!SETS[bossId] || !SET_SLOTS.length || rng() >= chance || !['warrior', 'archer', 'mage', 'thief'].includes(family)) return null;
  const owned = new Set([...Object.values(char.equipment), ...char.inventory.equip].filter(Boolean).map((e) => e.id));
  const missing = SET_SLOTS.filter((s) => !owned.has(setPieceId(bossId, family, s)));
  const slots = missing.length ? missing : SET_SLOTS;
  return setPieceId(bossId, family, slots[Math.floor(rng() * slots.length)]);
}

export function hurtPlayer(world, rawAtk, fromX) {
  if (world.god) return;
  // Inside a dodge nothing lands; right at its start, it's a just dodge (world/feel.js).
  if (perfectWindow(world)) {
    justDodge(world, { x: fromX });
    return;
  }
  if (dodging(world) && world.invuln > 0) return;
  const char = world.char;
  const s = world.stats;
  let dmg = absorb(world, world.body, char.buffs, Math.round(damageTaken(rawAtk, s.wdef) * (s.guard ?? 1) * (1 - cutOf(char.buffs, world.now)) * (1 - gaugeGuard(world, fromX))));
  if (s.manaShield > 0) {
    const toMp = Math.min(char.mp, Math.floor(dmg * s.manaShield));
    char.mp -= toMp;
    dmg -= toMp;
  }
  char.hp = Math.max(0, char.hp - dmg);
  world.numbers.push({ x: world.body.x, y: world.body.y - world.body.h - 6, text: `${dmg}`, color: '#ff6b8a', t: 0 });
  world.invuln = INVULN;
  world.hurtAt = world.now;
  world.spent = null;
  world.juice.push({ type: 'hurt', x: world.body.x, y: world.body.y - world.body.h / 2 });
  // (A hit halves the Sunfeather's Daybreak.)
  daybreakHurt(world);
  // Overcharge (a full Charge) or Static Guard, nothing knocks the Thunderguard back.
  // (Nor the Stormwall in the Eye of the Storm, nor the Warrior winding up her Earthsplitter.)
  if (!overcharged(world) && !eyeOfStorm(world) && !splitArmored(world) && !(char.buffs.staticguard?.until > world.now)) knockBack(world.body, fromX);
  if (char.hp <= 0 && !world.dead) {
    world.dead = true;
    dismount(world, { quiet: true, hop: false });
    world.events.push({ type: 'death' });
    world.log('You fainted...', '#ff6b8a');
  }
  hurtProcs(world, dmg);
}

function playerBox(b) {
  return { x: b.x - b.w / 2, y: b.y - b.h, w: b.w, h: b.h };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
// (A monster's box reaching a few pixels further: one that's a step from touching her counts for a
// just dodge, so stepping back from it at the last moment is one too.)
const nearBox = (r) => ({ x: r.x - 8, y: r.y, w: r.w + 16, h: r.h });

// ---------- Main update ----------

// input: { held: Set<code>, pressed: Set<code>, locked: bool } (locked while a menu has focus)
// A whiff's opening: for `open` seconds after her swing caught nothing, a monster in reach attacks
// after `gap` of its usual wait, reaching a little further for it (nearBox).
export const WHIFF = { open: 0.35, gap: 0.3 };

export function updateWorld(world, dt, input) {
  const char = world.char;
  // A cutscene holds the world still until it's over; only its staging moves (world/director.js).
  if (world.scene) {
    world.scene.t += dt;
    tickCine(world, dt);
    return;
  }
  // Without a renderer draining it (tests, background tabs), keep the cue queue short.
  if (world.juice.length > 200) world.juice.length = 0;
  world.now += dt;
  // The map's moving parts run on the world's clock; its light follows the real one.
  world.map.clock = world.now;
  // The Mochi Show, likewise (world/mochi-show.js).
  if (world.show) {
    world.map.night = 0;
    tickShow(world, dt, input);
    return;
  }
  // And Mochi Sumo (world/mochi-sumo.js).
  if (world.sumo) {
    world.map.night = 0;
    tickSumo(world, dt, input);
    return;
  }
  // A Mochi race holds everything else still while it runs (world/mochi-race.js).
  if (world.race) {
    // (A course set at dusk is lit that way whatever the clock: the Grand Mochi Course's festival.)
    if (world.map.dusk) world.map.night = Math.max(world.map.night ?? 0, world.map.dusk);
    tickRace(world, dt, input);
    return;
  }
  tickDaytime(world, dt);
  // Auctions end and listings sell while you play (world/auction.js), checked once a second.
  world.auctionT = (world.auctionT ?? 0) + dt;
  if (world.auctionT >= 1) {
    world.auctionT = 0;
    tickAuction(world);
    tickStall(world);
  }
  // The clothes stall's four for today, wherever it stands (world/garden-life.js).
  if (world.map.wearStall != null && !world.gardenVisit && world.char.garden) stallClothes(world.char);
  // Rain on your island: the pond fills, the garden's watered (world/home.js).
  if (world.map.home) homeTick(world, dt);
  tickGoingHome(world, dt);
  tickTownLife(world, dt);
  // Your Mochi going about their day in the garden (world/garden-life.js).
  if (world.gardenLife) {
    tickGarden(world, dt);
    finishHatch(world);
  }
  tickCalm(world);
  // On the Sea Biscuit, the trip's clock (world/voyage.js).
  tickVoyage(world, dt);
  // The Fishing Derby at Lantern Lagoon, on the hour (world/derby.js).
  tickDerby(world);
  // Fawnelle under Moonleaf Grove's moon tree, hiding or out (world/fawnelle.js).
  tickFawnelle(world, dt);
  // Story spots: a scene plays when you walk into its spot (world/storyspots.js, made in the studio).
  tickStorySpots(world);
  // Gadgets and room rules: plates, a room cleared, "when this, then that" (world/gadgets.js, made in the studio).
  tickGadgets(world);
  // Her own fighting: timers, buffs, the keys, her moves and skills, her blows landing (stepFighter,
  // also what a companion runs in a world of its own, world/companions/).
  stepFighter(world, dt, input);

  // Poison (green) and bleeding (red) tick once a second, and can finish a monster off.
  for (const m of world.mobs) {
    if (!m.poison || m.hp <= 0) continue;
    if (m.poison.until <= world.now) {
      m.poison = null;
      continue;
    }
    m.poison.tick -= dt;
    if (m.poison.tick > 0) continue;
    m.poison.tick = 1;
    m.hp = Math.max(m.minHp ?? 0, m.hp - m.poison.dmg);
    const bleed = m.poison.kind === 'bleed';
    const burn = m.poison.kind === 'burn';
    world.fx.push({ kind: burn ? (m.poison.look ? `${m.poison.look}burn` : 'foxburn') : 'poisonpuff', bleed, mob: m, x: m.x, y: m.y, h: m.def.h, t: 0, dur: 0.6, seed: Math.random() });
    if (m.hp <= 0) killMob(world, m);
  }

  // ----- Monsters -----
  // In a dungeon they fight the whole group (see dungeon.js); elsewhere they hurt you on touch.
  const pbox = playerBox(world.body);
  tickTutorial(world);
  updateEscort(world, dt);
  tickMochi(world, dt, { collect: (d) => collectDrop(world, d), useItem: (id) => useItem(world, id) });
  if (world.dungeon) tickDungeon(world, dt);
  // Two-person boss mechanics and party quests (world/coop.js).
  tickCoop(world, dt);
  // Online, the monsters on a map another player got to first are run by their game; this one
  // shows them where it says they are. Monsters chase whichever player is nearest.
  const mirrored = Boolean(world.net?.mirrored(world));
  tickHabits(world, dt);
  // Guild bounties: an elite turns up on its map, and elites use their moves (world/bounties.js).
  tickBounties(world, dt);
  // (monsters on a floor give each other room: world/mobs.js keepApart)
  if (!world.dungeon && !mirrored) keepApart(world.mobs, world.now);
  if (!world.dungeon) for (const m of world.mobs) {
    // (A duel's stand-in for the other fighter only reels from blows: world/duel.js.)
    if (m.duel) {
      tickStandIn(m, dt, world.now);
      // (Slammed into the arena's edge, she bounces off it: a ring where she struck it, a freeze
      // like a solid blow's and a small jolt. The combat remake from the pro footage, 2026-12-03.)
      if ((m.wallHit ?? 0) !== (m.wallSeen ?? 0)) {
        m.wallSeen = m.wallHit;
        const left = m.x < world.map.width / 2;
        world.hitstop = Math.max(world.hitstop, 6 / 60);
        world.juice.push({ type: 'shake', mag: 2, dur: 0.16 });
        world.fx.push({ kind: 'wallring', x: left ? (m.x1 ?? m.x) - 12 : (m.x2 ?? m.x) + 12, y: m.y - (m.air ?? 0) - 24, dir: left ? 1 : -1, side: world.duel && world === world.duel.a ? 0 : 1, t: 0, dur: 0.5, seed: Math.random() });
      }
      continue;
    }
    // (A monster another player hunting here just hit goes after them, not you.)
    const foe = m.foe && world.now < m.foeUntil && !m.def.boss ? m.foe : null;
    const mdt = dt * mobRate(world);
    const event = mirrored ? world.net.step(m, mdt) : updateMob(m, foe ?? (world.net ? world.net.target(world, m) : world.body), mdt, world.now);
    // Thrown into a wall, it bounced off it: a thud, dust off the wall.
    if ((m.wallHit ?? 0) !== (m.wallSeen ?? 0)) {
      m.wallSeen = m.wallHit;
      // (Back off the wall it comes, bowling over anything on its way, the ones it hit going in too.)
      // (A wall bounce counts as one more step down the chain: softer each time.)
      const gen = (m.bowl?.gen ?? m.pingGen ?? -1) + 1;
      m.bowl = null;
      sendFlying(world, m, null, gen);
      m.shakeT = Math.max(m.shakeT ?? 0, 0.14);
      world.hitstop = Math.max(world.hitstop, 0.05);
      world.juice.push({ type: 'shake', mag: 2, dur: 0.18 });
      world.fx.push({ kind: 'wrdust', x: m.x, y: m.y - (m.air ?? 0) - (m.def.h ?? 30) / 2, r: 70, t: 0, dur: 0.4 });
    }
    // Spiked into the floor: it bounces and the view jolts (world/mobs.js tickAir). (No dust cloud:
    // the player had the ground smash effects taken out, 2026-12-03.)
    if (m.splatAt != null && m.splatSeen !== m.splatAt) {
      m.splatSeen = m.splatAt;
      world.juice.push({ type: 'shake', mag: 3, dur: 0.2 });
    }
    if (event === 'slam') {
      m.attackAt = world.now;
      world.fx.push({ kind: 'slam', x: m.x, y: m.def.fly ? m.spawn.y : m.y, t: 0, dur: 0.6, range: m.def.special.range });
      world.juice.push({ type: 'shake', mag: 6, dur: 0.5 }, { type: 'slam', x: m.x, y: m.y, range: m.def.special.range, mob: true });
      // It hits anyone standing on its floor near it (a flyer's floor is the one it hovers over).
      const onFloor = world.body.onGround && Math.abs(world.body.y - (m.def.fly ? m.spawn.y : m.y)) < 8;
      if (onFloor && Math.abs(world.body.x - m.x) < m.def.special.range && !world.dead && perfectWindow(world)) justDodge(world, m);
      else if (onFloor && Math.abs(world.body.x - m.x) < m.def.special.range && !world.dead && !dodging(world)) {
        hurtPlayer(world, m.def.special.damage, m.x);
        m.gloatAt = world.now;
      }
    }
    // (A napping monster is harmless: world/habits.js.)
    // A monster about to run into her as she dodges: the just dodge (world/feel.js).
    // (Only a monster that would really have hit her: stirred up, awake, free, past its attack gap
    // and coming at her. Dodging through one that's only standing there is no just dodge.)
    if (m.hp > 0 && !world.dead && perfectWindow(world) && (m.def.aggro || world.now < m.aggroUntil) && !(m.frozenUntil > world.now) && !napping(m, world.now) && !lured(world.now, m) && world.now - (m.attackAt ?? -9) >= MOB_ATTACK_GAP && Math.sign(world.body.x - m.x) === Math.sign(m.heading ?? m.dir ?? 0) && overlaps(pbox, nearBox(mobBox(m)))) justDodge(world, m);
    if (witchOn(world)) continue;
    if (m.hp <= 0 || m.held || m.bowl || m.downT > 0 || m.crumpleT > 0 || world.dead || world.invuln > 0 || m.frozenUntil > world.now || napping(m, world.now)) continue;
    // (Talking to someone, or in a menu that holds your controls: a harmless monster wandering into
    // you doesn't hurt. One you've stirred up, or one that hunts, still does. A new hero once fainted
    // reading Kuro's practice quest among the Blossom Kits.)
    if (input?.locked && !m.def.aggro && !(world.now < m.aggroUntil)) continue;
    // (Platform-fighter balance, 2026-12-02, the player: "balanced and fun". Reeling from a blow it
    // can't hit back (hitstun); right after she swings at nothing close by, it can at once.)
    if (m.stagger > 0 && !m.def.boss) continue;
    const open = world.now - (world.whiffAt ?? -9) < WHIFF.open;
    if (world.now - (m.attackAt ?? -9) < MOB_ATTACK_GAP * (open ? WHIFF.gap : 1)) continue;
    if (!overlaps(pbox, open ? nearBox(mobBox(m)) : mobBox(m))) continue;
    // (Gathered under a Moonlure, gazing up at it, it pays her no mind.)
    if (lured(world.now, m)) continue;
    m.attackAt = world.now;
    // (A Moth Veil takes some blows outright; a dazzled monster can't land one at all.)
    if (veilDodge(world, m)) continue;
    if (!blinded(world.now, m) && Math.random() < mobHitChance(m.def.acc, avoid(world.stats))) {
      hurtPlayer(world, m.def.atk, m.x);
      m.gloatAt = world.now;
    } else {
      world.numbers.push({ x: world.body.x, y: world.body.y - world.body.h - 6, text: 'MISS', color: '#d4cbe8', t: 0 });
      world.invuln = 0.5;
      veilMissed(world, m);
    }
  }
  // Team moves: revives and the side-by-side link (world/teamwork.js).
  tickTeam(world, dt);
  // Monsters don't pop up right on top of you or your party.
  const near = [world.body, ...(world.bots?.list ?? []).filter((b) => b.party && b.body && b.map === world.map.id).map((b) => b.body)];
  if (world.net) near.push(...world.net.bodies(world));
  if (!mirrored) world.mobs.push(...tickSpawner(world.spawner, world.map, world.now, near, (sp) => spawnAllowed(world, sp)));
  // The queens' moves, and their warnings going off.
  tickStory(world, dt, hurtPlayer);
  world.mobs = world.mobs.filter((m) => m.hp > 0 || m.dying < 0.5);

  world.drops = updateDrops(world.drops, world.map, dt);

  // ----- Regeneration -----
  world.regenTimer -= dt;
  if (world.regenTimer <= 0 && !world.dead) {
    world.regenTimer = REGEN_EVERY;
    const s = world.stats;
    const calm = world.now - Math.max(world.hurtAt ?? -99, world.hitsAt ?? -99) >= OUT_OF_FIGHT;
    const k = REST_PCT * (world.map.isTown ? 2 : 1);
    if (calm) {
      char.hp = Math.min(s.maxHp, char.hp + Math.max(1, Math.round(s.maxHp * k)));
      char.mp = Math.min(s.maxMp, char.mp + Math.max(1, Math.round(s.maxMp * k)));
    } else char.mp = Math.min(s.maxMp, char.mp + Math.max(1, Math.round((2 + Math.floor(s.int / 20) + s.mpRegen) / 5)));
  }
  // Stat points go straight where the job needs them (Options: Auto stats).
  if (char.ap > 0 && settings.autoStats !== false) autoAssignAp(char);

  // ----- Visual timers -----
  for (const f of world.fx) {
    const was = f.t;
    f.t += dt;
    // (an effect made in Tengu Studio: its sounds on their frames)
    if (f.kind === 'made') madeFxSounds(world, f, was, f.t);
    // An effect carried along with the hero (the Paladin's wall of light as she rushes).
    if (f.follow) {
      f.dir = world.body.facing;
      f.x = world.body.x + f.dir * (f.ahead ?? 0);
      f.y = world.body.y;
    }
  }
  // Arrows and bolts track the monster they were loosed at (knocked back, launched, walking): a
  // shot heads for where it is now; a piercing one keeps its line through it out to its reach.
  for (const f of world.fx) {
    // (The Blade Dancer's ring flying home finds her hand wherever she has moved to.)
    if (f.kind === 'projectile' && f.home && f.t < f.dur) {
      f.tx = world.body.x + world.body.facing * 10;
      f.ty = world.body.y - 15;
    }
    const m = f.mob;
    if (f.kind !== 'projectile' || !m || m.hp <= 0 || f.t >= f.dur) continue;
    const mx = m.x;
    const my = m.y - (m.air ?? 0) - m.def.h / 2;
    if (!f.reach) {
      f.tx = mx;
      f.ty = my;
    } else {
      const d = Math.hypot(mx - f.x, my - f.y) || 1;
      f.tx = f.x + ((mx - f.x) / d) * f.reach;
      f.ty = f.y + ((my - f.y) / d) * f.reach;
    }
  }
  // (A ground slash hits what it really meets: world/melee.js sweepGround.)
  sweepGround(world);
  world.fx = world.fx.filter((f) => f.t < f.dur);
  for (const n of world.numbers) n.t += dt;
  world.numbers = world.numbers.filter((n) => n.t < 1.1);
  for (const msg of world.messages) msg.t -= dt;
  world.messages = world.messages.filter((msg) => msg.t > 0);
}

// Her own fighting, one tick: her timers and buffs, the keys (walking, jumping, the dodge, her moves,
// her skills), and her blows landing on what they reach. Part of updateWorld for you; a companion
// runs it alone in a world of its own (world/companions/twin.js), on the monsters of yours.
export function stepFighter(world, dt, input) {
  const char = world.char;
  world.attackTimer = Math.max(0, world.attackTimer - dt);
  world.lockTimer = Math.max(0, (world.lockTimer ?? 0) - dt);
  world.invuln = Math.max(0, world.invuln - dt);
  world.warnTimer = Math.max(0, world.warnTimer - dt);
  world.lootTimer = Math.max(0, world.lootTimer - dt);
  // The window runs from your last hit, but never drops the count mid-move (long finishers).
  if (world.hits && !world.pose && world.now - world.hitsAt > HITS_WINDOW) world.hits = 0;
  // (Someone at the stove: the pot boils up while she cooks, render/town.js.)
  if (world.map.stove != null) world.map.stoveBusy = world.pose?.kind === 'cook';
  if (world.pose) {
    world.pose.t -= dt;
    if (world.pose.t <= 0) {
      const then = world.pose.then;
      world.lastPose = { ...world.pose, then: null, endedAt: world.now };
      world.pose = null;
      // (Work that pays off as the move ends, like a dish coming out of the pot: world/lifepose.js.
      // A move cut short never gets here, so nothing is used up or made.)
      then?.();
    }
  }

  // Buffs: drop expired ones with a note.
  for (const [id, b] of Object.entries(char.buffs)) {
    if (b.until <= world.now) {
      delete char.buffs[id];
      world.log(`${SKILLS[id]?.name ?? b.name ?? 'Buff'} wore off.`, '#d4cbe8');
    }
  }
  // Renew: a share of max HP back every second.
  for (const b of Object.values(char.buffs)) {
    if (!b.values?.regenPct || world.dead) continue;
    b.tick = (b.tick ?? 1) - dt;
    if (b.tick > 0) continue;
    b.tick = 1;
    const add = Math.min(world.stats.maxHp - char.hp, Math.round(world.stats.maxHp * b.values.regenPct));
    if (add <= 0) continue;
    char.hp += add;
    world.numbers.push({ x: world.body.x, y: world.body.y - world.body.h - 10, text: `+${add}`, color: '#9be08f', t: 0, small: true });
  }
  world.stats = computeStats(char, world.now);
  char.hp = Math.min(char.hp, world.stats.maxHp);
  char.mp = Math.min(char.mp, world.stats.maxMp);

  // ----- Player control -----
  // While you fish, the line has the controls.
  // (Gathering and crafting work the same way.)
  const fishing = !input.locked && (tickFishing(world, dt, input.held, input.pressed) || tickGathering(world, dt, input.held, input.pressed) || tickCrafting(world, dt, input.held, input.pressed));
  // (Decorating your island: only walking and jumping; the keys belong to the furniture.)
  const MOVE = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'AltLeft', 'AltRight'];
  // (On a date's moment, stargazing or dancing, the keys are the moment's: world/dates.js.)
  if (world.date) tickDate(world, dt, input.locked ? new Set() : input.pressed);
  const moment = Boolean(world.date && DATES[world.date.kind].moment);
  const only = (set) => (moment ? new Set() : world.decorating ? new Set([...set].filter((k) => MOVE.includes(k))) : set);
  // (Frozen in time, world/twins.js: no keys, no moving, held right where you are, even mid-jump.)
  const iced = world.body.frozenUntil > world.now;
  // (A key pressed since the last tick counts as held for it, even if let go already: an arrow tapped
  // with attack during a hit's freeze still picks the move.)
  const held = input.locked || world.dead || fishing || iced ? new Set() : only(new Set([...input.held, ...input.pressed]));
  const pressed = input.locked || world.dead || fishing || iced ? new Set() : only(input.pressed);
  const intent = {
    left: held.has('ArrowLeft'),
    right: held.has('ArrowRight'),
    up: held.has('ArrowUp'),
    down: held.has('ArrowDown'),
    jump: held.has('Space') || held.has('AltLeft') || held.has('AltRight'),
  };
  // Attacking roots you on the ground, like the classics.
  // After a move's blows land, walking or jumping cuts its follow-through short; but while the
  // attack key (or a repeating attack skill's key) is held, you stay planted and keep attacking (a
  // held direction only turns the next attack round), so holding one with a direction doesn't
  // stutter between each attack and a run. Jumping still cuts in, for the air attacks.
  const attackKeys = ['KeyZ', 'ControlLeft', 'ControlRight'];
  const basicHeld = attackKeys.some((k) => held.has(k)) && !world.body.rope;
  // (Not a held skill, the spin: held, it goes on instead, world/whirl.js.)
  const repeats = (b) => Boolean(b?.skill) && ['attack', 'magic'].includes(SKILLS[b.skill]?.type) && !SKILLS[b.skill]?.hold;
  const skillHeld = Object.entries(char.hotkeys).some(([code, b]) => repeats(b) && held.has(code)) && !world.body.rope;
  const attackHeld = basicHeld || skillHeld;
  // (Whether attack is held: world/melee.js, the flurry's mash.)
  world.basicHeld = basicHeld;
  // (The spin held on, its blows, its end: world/whirl.js.)
  tickWhirl(world, held, intent);
  // (The Mage's Blizzard, held on: world/blizzard.js.)
  tickBlizzard(world, held, intent);
  // (The Thief's Whirl Dance, held on: world/whirldance.js.)
  tickWdance(world, held, intent);
  // (The Warrior's charge: its hold and its clock, world/rush.js.)
  tickRush(world, held, intent);
  tickSplit(world, intent);
  tickShout(world, intent);
  tickBoomer(world, intent);
  catchWalk(world, intent);
  tickLeap(world, intent, dt);
  landWalk(world, intent);
  tickMeteor(world, intent, held, dt);
  tickGolf(world, intent);
  tickBomb(world, intent);
  tickRain(world, intent);
  tickGrapple(world, intent);
  tickBalloon(world, intent);
  tickRicochet(world, intent);
  tickBackflip(world, intent);
  tickPhantom(world, intent);
  tickFlash(world, intent);
  tickTwin(world, intent);
  tickSdash(world, intent);
  tickRod(world, intent);
  tickTblink(world, intent);
  tickHwave(world, intent);
  // (Since when, for the held-Z plant: world/melee.js HOLD_PLANT.)
  // (A fresh press restarts it: mashing Z steps as tapping does; only a real hold plants her.)
  world.zDownAt = !basicHeld ? null : attackKeys.some((k) => pressed.has(k)) ? world.now : world.zDownAt ?? world.now;
  const acting = world.attackTimer > 0 || world.lockTimer > 0;
  // (Nor with an attack tapped a moment ago still waiting to go off: forward is the thrust's arrow
  // too, so holding it with a tapped Z walked her out of the landed jab instead of into the thrust.
  // 2026-12-03.)
  const walkAway = (intent.left || intent.right) && !attackHeld && !(world.attackBuffer > world.now);
  // An attack about to start faces the way you're holding (planted, you turn on the spot).
  const faceHeld = (skillId) => {
    if (intent.left !== intent.right && world.body.onGround && !castBlocker(world, skillId)) world.body.facing = intent.left ? -1 : 1;
  };
  // The dodge (Shift) and the jump cancel any move outright, wind-up and all (world/feel.js).
  if (world.body.onGround || world.body.rope) world.airDodged = false;
  const dodged = !fishing && tryDodge(world, intent, pressed);
  // (A jump pressed while a Warrior move still commits her is remembered a moment and goes off the
  // instant she's free, so a jump pressed a hair early after a launcher isn't lost.)
  const jumpKey = pressed.has('Space') || pressed.has('AltLeft') || pressed.has('AltRight');
  if (jumpKey && world.body.onGround && wrCommitted(world, 'jump')) world.wrJumpUntil = world.now + JUMP_BUFFER;
  const jumpHeldOver = !jumpKey && world.now < (world.wrJumpUntil ?? -9);
  const jumpCancel = !dodged && (jumpKey || jumpHeldOver) && world.body.onGround && !world.body.rope && (acting || Boolean(world.pose)) && !wrCommitted(world, 'jump');
  if (jumpCancel) {
    cancelMove(world);
    world.wrJumpUntil = -9;
    // (Let go already: it still jumps, a short hop.)
    intent.jump = true;
  }
  if (acting && (walkAway || intent.jump) && world.recoverAt != null && world.now >= world.recoverAt && !wrCommitted(world, 'walk') && !(world.wrStep && !world.body.onGround)) {
    // (Not the Warrior's kit: walking out of a move never skips its end lag there.)
    if (world.confirmStep === world.stepSerial && !world.wrStep) world.basicReadyAt = Math.min(world.basicReadyAt ?? 0, world.now);
    world.attackTimer = 0;
    world.lockTimer = 0;
    // (Kept to ease out of, as feel.js cancelMove does.)
    if (world.pose) world.lastPose = { ...world.pose, progress: 1 - world.pose.t / world.pose.dur, then: null, endedAt: world.now };
    world.pose = null;
    // (The Warrior keeps her landed blow's confirm as she walks out of it, so a move pressed a moment
    // later still cuts in as it would have (each once per string, her own chain's next blow still at
    // its link frame). Dropped, the press was locked out until the whole move's length had passed:
    // a beat of nothing, mashing. 2026-12-03.)
    if (!world.wrStep) world.recoverAt = null;
    world.lunge = null;
  }
  // Endless Fox-Fire's barrage doesn't root her: she walks slowly through it (and can jump into the
  // air barrage). Its finisher roots her as any move does.
  const streaming = basicHeld && Boolean(world.barrage) && world.recoverKind === 'basic' && !world.pose?.fin;
  // (Spinning, she drifts slowly with the arrows, still facing the way she started: world/whirl.js.)
  const whirling = Boolean(world.whirl?.drift);
  // (Casting a Blizzard, she strolls slowly along, no jumping: world/blizzard.js.)
  const blizzHeld = Boolean(world.blizz?.drift);
  // (Charging, she runs flat out the way she started, on her own feet: world/rush.js.)
  const rushing = Boolean(world.rush?.run);
  // (Up on her leap, the arc carries her: world/leap.js.)
  const leapingNow = leapAir(world);
  const rooted = !streaming && !whirling && !blizzHeld && !rushing && !jumpCancel && !dodging(world) && (world.attackTimer > 0.15 || world.lockTimer > 0 || attackHeld) && world.body.onGround;
  // Riding (world/mount.js): H gets on and off; an attack or a skill hops you off and goes off at
  // once; fishing, gathering and crafting put the mount away.
  if (pressed.has('KeyH')) toggleMount(world);
  if (world.riding && (fishing || world.fishing || world.gathering || world.crafting)) dismount(world, { quiet: true, hop: false });
  if (world.riding && (attackKeys.some((k) => pressed.has(k) || held.has(k)) || Object.entries(char.hotkeys).some(([code, b]) => (b?.skill || b?.special) && pressed.has(code)))) dismount(world, { hop: false });
  const bodyIntent = leapingNow ? { ...intent, left: false, right: false, jump: false, down: false } : rushing ? { ...intent, left: world.rush.dir < 0, right: world.rush.dir > 0, jump: false, up: false, down: false } : blizzHeld ? { ...intent, jump: false } : rooted ? { ...intent, left: false, right: false, jump: false } : intent;
  const wasX = world.body.x;
  // (In the air already before this step: a fresh Jump there is a thief's flutter jump.)
  const aloft = !world.body.onGround && !world.body.rope;
  const faced = world.body.facing;
  // Riding: the mount's own trick.
  const ride = rideStep(world, bodyIntent, pressed, dt);
  if (iced) {
    world.body.vx = 0;
    world.body.vy = 0;
  } else if (!(pressed.has('ArrowUp') && interact(world))) {
    // (A thief is light on her feet: she runs THIEF_FEET faster. Yours only: the crowd's thieves walk
    // with their groups.)
    // (drowsy from a boss's yawn: slow for a while, world/nightquill.js)
    // (Her quicker feet count on the floor only: the air drift the duel and the combos were timed on
    // stays as it was, and a running jump still carries her run's speed into the air.)
    const quick = world.body.onGround ? HERO_FEET : 1;
    const feet = quick * (JOBS[char.job]?.family === 'thief' ? THIEF_FEET : 1) * (world.body.drowsyUntil > world.now ? 0.55 : 1);
    stepBody(world.body, world.map, bodyIntent, dt, { ...world.stats, speed: world.stats.speed * feet, wade: WADE, ...(streaming ? { speed: world.stats.speed * BARRAGE_WALK * feet } : null), ...(whirling ? { speed: world.stats.speed * WHIRL_FEEL.walk * feet } : null), ...(blizzHeld ? { speed: world.stats.speed * BLIZZ_FEEL.walk * feet } : null), ...(rushing ? { speed: (100 * rushSpeed(world)) / RUSH_WALK } : null), ...(ride ? { ...ride, speed: ride.speed * quick } : null), rider: true, momentum: true, ...(world.duel ? { gravity: DUEL_AIR.gravity, fallGravity: DUEL_AIR.fallGravity, hang: DUEL_AIR.hang, takeoff: DUEL_AIR.jump, fall: DUEL_AIR.fall } : null), ...(world.body.fastFall ? { fall: FAST_FALL.max } : null), ...(leapingNow ? { carry: true, fall: LEAP.most } : null) });
  }
  // Short hops and fast falls, the facing held in the air, fresh taps forward (world/feel.js).
  if (!world.riding && !leapingNow) airFeel(world, intent, pressed, aloft, faced);
  // (The spin is drawn round the way she faced as it started, whichever way she drifts.)
  if (world.whirl) world.body.facing = world.whirl.dir;
  if (world.wdance) world.body.facing = world.wdance.dir;
  // (The charge: what she ran into, and the pile carried along on her blade.)
  rushAfter(world, wasX, dt);
  if (aloft && world.coyoteAt !== world.now && !world.riding && !rooted && !leapingNow && (pressed.has('Space') || pressed.has('AltLeft') || pressed.has('AltRight')) && !enemyStep(world)) flutterJump(world, intent);
  rideAfter(world);
  world.stillTime = Math.abs(world.body.x - wasX) < 0.01 && world.body.onGround ? world.stillTime + dt : 0;
  // What the controls ask for (attacks read Up for a launcher), and how long you've been running
  // (an attack after a short run becomes a dash attack).
  world.intent = intent;
  // Pressing attack mid-run plants you, but the run still counts for the swing it starts.
  const running = (intent.left || intent.right) && world.body.onGround && !acting;
  world.runFor = running && Math.abs(world.body.x - wasX) > 0.5 ? (world.runFor ?? 0) + dt : running && attackHeld ? world.runFor ?? 0 : 0;

  // Grabs (world/grab.js): C grabs or throws; Z while holding one knees it.
  // (Grabs only in the duel test bed since 2026-12-04, the player: "need to remove grab".)
  const grabbing = world.duel && pressed.has('KeyC') && !world.decorating && grabPress(world, intent);
  if (world.grab && attackKeys.some((k) => pressed.has(k))) grabPummel(world);
  if (!world.body.rope && !world.grab && !grabbing) {
    // Attacks fire on a fresh press too, so a tap shorter than a frame still counts.
    // A tap during a swing is remembered for a moment, so combos chain on time.
    // (It keeps the direction it was pressed with, so a launcher or a thrust tapped mid-swing is
    // still that move when it goes off, even with the arrow already let go.)
    if (attackKeys.some((k) => pressed.has(k))) {
      world.attackBuffer = world.now + 0.3;
      world.attackAim = { up: intent.up, down: intent.down, left: intent.left, right: intent.right };
    }
    // (swinging away in a town: whoever is close steps back, world/townlife/brain.js)
    if (world.town && world.map.isTown && attackKeys.some((k) => pressed.has(k))) townYouDid(world, 'swing');
    if (basicHeld || world.attackBuffer > world.now) {
      faceHeld(null);
      const aim = world.attackBuffer > world.now ? world.attackAim : null;
      if (aim && !intent.up && !intent.down && !intent.left && !intent.right) world.intent = { ...intent, ...aim };
      else if (aim && !intent.up && !intent.down) world.intent = { ...intent, up: aim.up, down: aim.down };
      const ok = cast(world, null).ok;
      world.intent = intent;
      if (ok) world.attackBuffer = 0;
    }
    // Letting go ends an Endless Fox-Fire barrage (with its finisher, if held long enough).
    if (world.barrage && !basicHeld) barrageRelease(world);
    const buffered = world.skillBuffer;
    if (buffered && buffered.until > world.now && ((world.attackTimer <= 0 && world.lockTimer <= 0) || (world.recoverAt != null && world.now >= world.recoverAt))) useHotkey(world, buffered.binding, false);
    world.heldSince ??= {};
    for (const [code, bound] of Object.entries(char.hotkeys)) {
      if (!bound) continue;
      // (The Special key, Smash style: the arrow held as it's pressed picks which of the four,
      // world/melee.js specialOf. A side special turns her the way it's held first, in the air too.)
      let binding = bound;
      if (bound.special && pressed.has(code)) {
        binding = { skill: specialOf(intent) };
        if (binding.skill === SPECIALS.side && intent.left !== intent.right && !castBlocker(world, binding.skill)) world.body.facing = intent.left ? -1 : 1;
      }
      if (!held.has(code)) delete world.heldSince[code];
      else world.heldSince[code] ??= world.now;
      // Attack skills repeat once held a moment (like a key repeating); everything else fires
      // once per press.
      const repeat = repeats(binding) && world.now - world.heldSince[code] >= REPEAT_AFTER;
      if (binding.skill && (pressed.has(code) || (repeat && held.has(code)))) faceHeld(binding.skill);
      if (pressed.has(code)) useHotkey(world, binding);
      else if (repeat && held.has(code) && world.skillBuffer?.binding !== binding) useHotkey(world, binding, false);
    }
  } else {
    for (const [code, binding] of Object.entries(char.hotkeys)) {
      if (binding?.item && pressed.has(code)) useHotkey(world, binding);
    }
  }
  // Auto-loot (a setting, passed in as world.settings) picks things up without holding X.
  if ((held.has('KeyX') || (world.settings?.autoLoot && !world.decorating)) && world.lootTimer <= 0 && pickUp(world, held.has('KeyX'))) world.lootTimer = 0.12;

  // ----- Melee strikes landing, then queued hits -----
  tickMelee(world, dt);
  tickGrab(world, dt);
  tickLater(world);
  const due = world.pending.filter((h) => h.at <= world.now);
  world.pending = world.pending.filter((h) => h.at > world.now);
  // Your hits on monsters other than the one you're on (the nearest) land at your job's `spread`
  // (data/jobs.js): how much of its damage carries to a crowd.
  const spread = world.stats.spread ?? 1;
  const focus = spread !== 1 && due.length ? nearestMob(world) : null;
  for (const h of due) {
    const m = h.mob;
    if (m.hp <= 0) continue;
    // (A companion's blow: noted for her own combo, then handed to your world to land as a party
    // member's, world/companions/twin.js.)
    if (world.ally) {
      allyLanded(world, h);
      continue;
    }
    // (A duel's fighter who's dodged since the blow was aimed (a shot in flight): it passes through
    // her, world/duel.js.)
    if (m.duel && m.ghost) {
      m.ghostHit = m.duel.world.now;
      continue;
    }
    // (Or one who's put her guard up since: it stops on her bubble, world/guard.js.)
    if (m.duel && !h.miss && !h.guardChecked && guardBlow(world, h, m)) continue;
    if (focus && m !== focus && !h.party) h.damage = Math.max(1, Math.round(h.damage * spread));
    // (What you're fighting: your party focuses it, world/botfight.js.)
    if (!h.party && !h.miss) world.youHit = { mob: m, at: world.now };
    // Team moves: side by side, and catching a partymate's launch (world/teamwork.js).
    teamHit(world, m, h);
    if (world.dungeon) h.damage = noteHit(world, m, h);
    // (A boss's guard or armour: world/coopboss.js.)
    if (m.coop) h.damage = coopHit(world, m, h);
    // Another player hunting here never lands a boss's last blow: that one's yours.
    if (h.stranger && m.def.boss) h.damage = Math.max(0, Math.min(h.damage, m.hp - 1));
    // (A monster a player hits goes after them, your party members too: it fights back.)
    if (h.party && !world.dungeon) {
      m.foe = world.bots?.list.find((b) => b.id === h.party)?.body ?? null;
      m.foeUntil = world.now + 6;
    }
    const top = m.y - (m.air ?? 0) - m.def.h - 8 - (h.stack ?? 0) * 15;
    if (h.miss) {
      world.numbers.push({ x: m.x, y: top, text: 'MISS', color: '#d4cbe8', t: 0, mob: m.uid });
      continue;
    }
    world.numbers.push({ x: m.x, y: top, text: `${h.damage}`, color: h.crit ? '#ffb347' : '#fff6fb', t: 0, crit: h.crit, small: h.small && !h.crit, weight: h.damage / m.def.hp, party: Boolean(h.party), mob: m.uid });
    // Your own hits keep the hit counter going (see HITS_WINDOW).
    if (!h.party) {
      world.hits = world.now - (world.hitsAt ?? -9) <= HITS_WINDOW ? (world.hits ?? 0) + 1 : 1;
      // (A blow after a gap starts a new combo, from the move that landed it: each Warrior skill once a
      // combo, world/melee.js wrSkillBlock.)
      if (!comboLive(world)) world.comboSince = Math.min(world.now, world.moveAt ?? world.now);
      world.hitsAt = world.now;
      // (A shot of the move she's in that lands confirms it, as a blow does: world/melee.js land.)
      if (h.serial != null && h.serial === world.stepSerial) world.confirmStep = h.serial;
      // (A Z blow landing opens the way to the next skill: world/melee.js skillChained.)
      if (!isWrSkill(world.stepKey) && !String(world.stepKey ?? '').startsWith('wrcrash')) world.zHitAt = world.now;
      // (Comet Dive's last blow landing on the touchdown: back to its short crouch. world/feel.js.)
      const cl = world.cometLag;
      if (cl && h.serial === cl.serial) {
        const left = Math.max(0, cl.at + cl.short - world.now);
        world.lockTimer = Math.min(world.lockTimer, left);
        world.attackTimer = Math.min(world.attackTimer, left);
        world.basicReadyAt = Math.min(world.basicReadyAt ?? 0, world.now + left);
        world.cometLag = null;
      }
      if (h.gauge) addAim(world, h.gauge, m, h.el);
      // (Spring Tide: the Tidecaller's basic shots drop healing on the party.)
      if (h.basic) springDrop(world);
      // (The Songbird's Chorus: her basic shots mend the party round her a little.)
      if (h.basic) chorusMend(world);
      // The Cleric's heal bombs mend the party round where they burst, carrying their element.
      if (h.mend) healAround(world, m.x, m.y, h.mend, 220, true, h.el);
      // (The Eclipse's Eye of the Night marks what it lands on.)
      if (h.mark) addMark(world, m, h.mark);
      // (The Silkweaver's threads, off her shots.)
      if (h.thread) addThread(world, m, h.thread);
      // (The Phoenix's Smoulder: a bolt stuck in it, bursting a moment later.)
      if (h.smoulder) stickSmoulder(world, m, h);
    }
    if (!isWarrior(world.char) && !hasTide(world.char) && !hasDepth(world.char) && !hasMoon(world.char) && !hasVolt(world.char) && !hasGale(world.char) && !hasBulwark(world.char) && !hasMoth(world.char) && !hasUmbra(world.char) && !hasSpool(world.char) && !sunLine(world.char) && !thiefLine(world.char)) world.fx.push({ kind: 'spark', via: h.via, weapon: world.stats.weaponType, path: hasVolt(world.char) ? 'thunder' : null, dir: world.body.facing, x: m.x, y: m.y - (m.air ?? 0) - m.def.h / 2, t: 0, dur: h.big ? 0.32 : 0.25, crit: h.crit || h.big, seed: Math.random() });
    world.juice.push({ type: 'hit', x: m.x, y: m.y - m.def.h / 2, crit: h.crit, big: h.big, party: Boolean(h.party), element: h.party ? null : h.element ?? weaponElement(char), dir: Math.sign(m.x - h.fromX) || 1, via: h.via, school: h.school, weapon: h.weapon, mob: m.def.id, boss: Boolean(m.def.boss) });
    // Endgame weapons add an elemental impact on every hit.
    const element = h.party ? null : h.element ?? weaponElement(char);
    if (element) world.fx.push({ kind: 'impact', element, x: m.x, y: m.y, h: m.def.h, t: 0, dur: 0.4, seed: Math.random() });
    // Spell shots burst where they land.
    if (h.burst === 'fire' || h.burst === 'holy') world.fx.push({ kind: 'impact', element: h.burst, x: m.x, y: m.y, h: m.def.h, t: 0, dur: 0.45, seed: Math.random() });
    else if (h.burst) world.fx.push({ kind: h.burst, x: m.x, y: m.y - (m.air ?? 0), h: m.def.h, mob: m, big: h.big, crit: h.crit, rank: h.rank, dir: h.dir ?? (Math.sign(m.x - h.fromX) || 1), t: 0, dur: h.hitDur ?? 0.45, seed: Math.random() });
    // (Other people's hits never shake or stop your screen: world/party.js land.)
    // (A stream of thrown daggers never stops the game, `nostop`: a freeze on every one of them
    // reads as lag, the player 2026-12-05 of Whirl Dance: "looks laggy".)
    if (h.crit && !h.party && !h.bowledBy && !h.nostop) world.hitstop = Math.max(world.hitstop, 0.03);
    // Heavy shots land with their own weight.
    if (h.stop && !h.party && !h.nostop) world.hitstop = Math.max(world.hitstop, h.stop);
    if (h.shake) world.juice.push({ type: 'shake', mag: h.shake, dur: 0.2 });
    // Online, a monster another player's game runs takes the real hit there.
    world.net?.hit(world, m, h);
    // (In a duel the last blow decides how she comes down: an ender, a slam, a sweep or a knockdown
    // blow lays her flat; anything else and she flips back onto her feet, world/mobs.js tickAir.)
    if (m.duel) m.flat = Boolean(h.big || h.spike || h.down || h.trip);
    // (A duel: the more she's been hurt, the further it sends her, world/brawl.js duelGrow.)
    // (Not on a linking blow that carries her up with the hero, `ride`: it has to keep pace.)
    const grow = m.duel && !h.ride ? duelGrow(m) : 1;
    // (Growth sends her further, never much higher: a launch grows at most to DUEL_LIFT. 2026-12-04, late in
    // a round launches threw her off the top of the screen and both stood waiting for her to come down.)
    const lift = (h.launch ?? 0) * grow;
    if (hitMob(m, h.damage, h.fromX, world.now, { knock: (h.knock ?? 90) * grow, launch: grow > 1 ? Math.min(lift, Math.max(h.launch ?? 0, DUEL_LIFT)) : lift, spike: h.spike, hold: h.hold, hs: h.hs, fly: h.fly, chain: !h.nochain })) {
      // Their own kill: it falls, and nothing comes to you.
      if (h.stranger) {
        m.credited = true;
        world.juice.push({ type: 'kill', x: m.x, y: m.y, w: m.def.w, h: m.def.h, boss: false, party: true, mob: m.def.id, leaf: Boolean(m.def.leafPoof) });
        world.onStrangerKill?.(h.party, m);
      } else {
        if (h.party) m.killedBy = h.party;
        killMob(world, m, Boolean(h.party));
      }
      continue;
    }
    teamLanded(world, m, h);
    // Sent flying hard by her own blow: it bowls over whatever it runs into (world/grab.js).
    // (Not a crumpling blow: that one leaves it reeling on its feet.)
    if (!h.party && !h.stranger && !m.bowl && !h.crumple) sendFlying(world, m, h.bowledBy, h.gen ?? 0, h.bowlSet);
    // A crumpling blow (`crumple`): it sinks reeling where it stands (world/mobs.js).
    if (h.crumple && !m.def.boss && !m.held) m.crumpleT = Math.max(m.crumpleT ?? 0, h.crumple);
    // Tripped (the low sweep): knocked flat where it stands, in front of her (world/mobs.js KNOCKDOWN).
    if (h.trip && !m.def.boss && !m.held && !(m.air > 0) && !m.def.fly) {
      m.downT = KNOCKDOWN.time;
      m.fallDir = Math.sign(m.x - h.fromX) || 1;
      m.knockVx = 0;
    }
    // A knockdown ender (`down`: px it slides off along the floor): flat on its back a short step
    // away, where a hit on the floor pops it back up once (world/mobs.js KNOCKDOWN).
    if (h.down && !m.def.boss && !m.held && !(m.air > 0) && !m.def.fly) {
      m.downT = KNOCKDOWN.time;
      m.fallDir = Math.sign(m.x - h.fromX) || 1;
      // (Sliding to a stop: 0.8 of its speed kept a frame, so it covers speed / 12 px.)
      m.knockVx = m.fallDir * h.down * 12;
      m.bowl = null;
    }
    // Ice freezes and stuns daze monsters in place (bosses shrug them off twice as fast);
    // venom and bleeding keep biting every second.
    // (Never in a duel (the player, 2026-12-04: "no skill should crowd control, it's very unskilled,
    // hitstun is normal and normal fighting game mechanics just not hard crowd control"): no stun,
    // freeze, pin or sleep there; hitstun, launches, knockdowns, bounces and throws are its control.)
    const hold = m.duel ? 0 : h.freeze || h.stun || h.pin || h.sleep;
    if (hold) {
      const secs = m.def.boss ? hold / 2 : hold;
      if (h.freeze && !(m.frozenUntil > world.now)) world.fx.push({ kind: 'freeze', x: m.x, y: m.y, h: m.def.h, w: m.def.w, t: 0, dur: 0.5 });
      if (h.stun && !h.freeze && !(m.frozenUntil > world.now)) world.juice.push({ type: 'stun', x: m.x, y: m.y });
      if (!(m.frozenUntil > world.now)) m.hold = h.freeze ? 'ice' : h.pin ? 'pin' : h.sleep ? 'sleep' : 'stun';
      if (h.pin) m.pinLook = h.pinLook ?? 'sf';
      m.frozenUntil = Math.max(m.frozenUntil ?? 0, world.now + secs);
    }
    // (Burns bite the same way, in blue flame.)
    const dot = h.poison ?? h.bleed ?? h.burn;
    if (dot) {
      // (The Phoenix's burns bite harder the fuller her Kindling, and burn in her own flames.)
      const bite = h.burnLook === 'ph' ? kindleBite(world) : 1;
      m.poison = { until: world.now + dot.secs, dmg: Math.max(1, Math.round(h.damage * dot.pct * bite)), tick: m.poison?.tick ?? 1, kind: h.bleed ? 'bleed' : h.burn ? 'burn' : 'poison', look: h.burnLook };
    }
  }
}

// A companion's blow, due in her own fighter world (world/companions/twin.js): her own combo's
// bookkeeping (the hit count, a landed step's confirm, a Z blow opening the next skill), as yours
// is kept, then the blow itself handed to your world, where it lands as her party's: its number,
// what it does to the monster, the kill and what it pays all go through yours.
function allyLanded(world, h) {
  const m = h.mob;
  if (!h.miss) {
    world.hits = world.now - (world.hitsAt ?? -9) <= HITS_WINDOW ? (world.hits ?? 0) + 1 : 1;
    if (!comboLive(world)) world.comboSince = Math.min(world.now, world.moveAt ?? world.now);
    world.hitsAt = world.now;
    if (h.serial != null && h.serial === world.stepSerial) world.confirmStep = h.serial;
    if (!isWrSkill(world.stepKey) && !String(world.stepKey ?? '').startsWith('wrcrash')) world.zHitAt = world.now;
    const cl = world.cometLag;
    if (cl && h.serial === cl.serial) {
      const left = Math.max(0, cl.at + cl.short - world.now);
      world.lockTimer = Math.min(world.lockTimer, left);
      world.attackTimer = Math.min(world.attackTimer, left);
      world.basicReadyAt = Math.min(world.basicReadyAt ?? 0, world.now + left);
      world.cometLag = null;
    }
    world.youHit = { mob: m, at: world.now };
  }
  // (Her damage, counted for what's worked for her: world/companions/lessons.js.)
  if (!h.miss) world.ally.dealt = (world.ally.dealt ?? 0) + (h.damage ?? 0);
  const host = world.ally.host;
  host.pending.push({ ...h, at: host.now, party: world.ally.id, stranger: world.ally.stranger || undefined });
}

