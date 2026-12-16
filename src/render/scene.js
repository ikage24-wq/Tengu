// Draws one frame of the world: scenery, NPCs, loot, monsters, the player, effects, and numbers.

import { drawGadgets } from './gadgets.js';
import { lapStart, lap } from '../core/frametimes.js';
import { WEATHER_WIND } from './terrain.js';
import { HALL, showShot } from '../world/mochi-show.js';
import { SUMO_HALL, sumoShot } from '../world/mochi-sumo.js';
import { drawSumoScreen } from './sumo.js';
import { drawShowScreen } from './show.js';
import { usingSkin } from '../data/cosmetics.js';
import { drawSkinTag } from './cosmetics.js';
import { awayNow } from '../world/nightmarket.js';
import { wornGear } from '../core/character.js';
import { lungeRoom } from '../world/melee.js';
import { tblinkHidden } from '../world/tblink.js';
import { wdanceSpinning } from '../world/whirldance.js';
import { drawWhirled } from './whirl-blur.js';
import { MOVES } from './moves.js';
import { wheelShape, wheelWisps } from '../world/foxwheel.js';
import { settings } from '../core/settings.js';
import { NPCS } from '../data/npcs.js';
import { drawSceneBack, drawSceneFront, fireflyLights, place, THEMES, setBumper, propsNear } from './scenery.js';
import { MAPS } from '../data/maps.js';
import { roomLightHoles } from './roomsheet.js';
import { moonTreeArt } from './townhouses.js';
import { drawLooseTrunkOver } from './loosespell/index.js';
import { drawFawnelle, keepFawnelle, talkWindowOn, forgetFawnelle } from './fawnelle/index.js';
import { trustOf } from '../world/fawnelle.js';
import { breezeFelt } from '../world/story.js';
import { SCENES } from '../data/story.js';
import { TYPE } from '../ui/cutscene.js';
import { drawCast } from './cast.js';
import { drawEscort } from './escort.js';
import { drawHero, setLight, rimLightOf, lastWaveAt, noticeWave } from './hero.js';
import { gameHour, isNight, indoors } from '../world/daytime.js';
import { drawMonster } from './monsters.js';
import { drawEffects, drawGroundFx, drawWarnings, drawNumbers, drawDrops } from './effects.js';
import { drawWarriorWake } from './warrior-blow-fx.js';
import { questMarker } from '../ui/npc.js';
import { nearbyNpc } from '../world/world.js';
import { groundAt, footingAt, npcFoot, surfacesOf } from '../world/physics.js';
import { text, box, COLORS } from '../ui/kit.js';
import { createAnim, stepAnim } from './animator.js';
import { createParticles, updateParticles, drawParticles, absorbJuice, shakeOffset, dust, elementStep, elementAura, landing, groundKick, joyBurst, rareLanding, bigLanding } from './particles.js';
import { TRY } from '../core/tryouts.js';
import { groundOf } from '../audio/listen.js';
import { ITEMS } from '../data/items.js';
import { joyOf, JOY_COLOR } from '../world/drops.js';
import { drawBubble, flushBubbles } from '../ui/chat.js';
import { skinFor, drawNameTag, themeOf, fontOf } from '../ui/talkskin.js';
import { drawLifeProp } from './lifeprops.js';
import { drawBuffEffects } from './buffs.js';
import { fxSprite } from './fx-sprites.js';
import { drawTinted } from './tint.js';
import { drawPets } from './pets.js';
import { drawMount } from './mounts.js';
import { drawWaterBack, drawWaterFront } from './water.js';
import { drawFurniture } from './furniture.js';
import { rideMotion } from '../world/mount.js';
import { drawStreet, drawTownsfolk, npcRoutine, drawParty, drawFallen, animFor } from './town.js';
import { botsIn, bodiedIn } from '../world/bots.js';
import { partyMembers } from '../world/party.js';
import { drawGhosts } from './ghosts.js';
import { drawFallWake, drawGroupHeal } from './general-fx.js';
import { INK } from './thief-blow-fx.js';
import { othersHere } from '../net/online.js';
import { selfOn } from '../world/gadgets.js';
import { drawReel, drawDuelFoe } from './duel.js';
import { drawTeamOverlay } from './team-fx.js';
import { drawSpots, drawFishing } from './fishing.js';
import { drawLanternOver } from './lanternlagoon/index.js';
import { unmirrored } from './unmirrored.js';
import { drawNodes, drawNodesFront } from './gathering.js';
import { lifePose, lifeFind, holdFind, lifeBeats, botLifeBeats, onRodTip, clearRodTip, LIFE_POSES } from './life.js';
import { drawSpirit, drawSoured } from './spirit.js';
import { nextStep } from '../world/routes.js';
import { drawZonesBack, drawZonesFront, drawCallout, drawTrialSet } from './trial.js';
import { drawBossPlaque, drawBossReacts } from './fightui.js';
import { drawHollowBack, drawHollowFront, drawDarkness, cheerSpot } from './hollow.js';
import { drawManorBack, drawManorFront, drawManorObject, MANOR_HINT } from './manor.js';
import { drawCanopyObject } from './canopydoor/index.js';
import { drawBrambleObject } from './brambletunnels/index.js';
import { drawAcornKey } from './rootgate/index.js';
import { twinsLate, drawTwinsUnder, drawTwinsOver } from './twins/fight.js';
import { drawAquaBack, drawAquaFront, drawAquaObject, AQUA_HINT } from './aquarium.js';
import { drawCarnivalBack, drawCarnivalFront, drawCarnivalObject, CARNIVAL_HINT } from './carnival.js';
import { drawObsBack, drawObsFront, drawObsObject, OBS_HINT } from './observatory.js';
import { castWarn, castHit, OWN_WARN } from './bossfx.js';
import { dreamShot, dreamBehind } from './dreamfx.js';
import { shotOrb, crashBurst } from './mobfx.js';
import { drawVolcanoBack, drawVolcanoFront, drawVolcanoObject, VOLCANO_HINT } from './volcano.js';
import { drawTheatreBack, drawTheatreFront, drawTheatreObject, drawTheatreSet, THEATRE_HINT } from './theatre.js';
import { drawWhaleBack, drawWhaleFront, drawWhaleObject, drawWhaleSet, WHALE_HINT } from './skywhale.js';
import { drawCoopBack, drawCoopFront, tagFade } from './coop.js';
import { drawGlowcap, drawCage, drawSeal, drawRootKey, drawZone, drawZoneHit } from './dungeon.js';
import { shock, starFlash, puff } from './fxkit.js';
import { snap, gfx, footShadow, slopeAt } from './pixel.js';
import { drawGlowing, drawLighting, drawNight, drawTimeTint } from './post.js';
import { coopBosses } from '../world/coopboss.js';
import { drawLurkBack, drawLurkFront, lurkLook } from './manorlurk.js';
import { drawHollowLurkBack, drawHollowLurkFront, hollowLurkLook } from './hollowlurk.js';
import { bossWaiting } from '../world/dungeon.js';

// Render-side state that persists between frames: the player's animation and the particles.
const feel = { anim: createAnim(), fx: createParticles(), last: null, world: null };

// The view's size: 640 x 360 on a 16:9 screen, wider or taller on other shapes (input.js setView, the engine check's
// upgrade 19): read live, the screen's shape can change (a phone turned, a window resized).
import { VW as VIEW_W, VH as VIEW_H } from '../input.js';
import { atFrame, drewAnything, hudBox, stepDown, FRAME as UI_FRAME } from '../ui/uisize.js';
import { placed } from '../ui/layout.js';
export { VIEW_W, VIEW_H };
const BAR_ROOM = 34;
// The least the camera zooms on a map: a room narrower or shorter than the view is filled by it rather than showing
// what's past its edges (a wide phone in a 640-wide room). 1 on every map the view fits in.
const zoomFloor = (map) => Math.max(1, VIEW_W / Math.max(1, map.width), (VIEW_H - BAR_ROOM) / Math.max(1, map.height));

export function createCamera() {
  return { x: 0, y: 0, ready: false };
}

// Follows the player smoothly and stays inside the map. It looks ahead the way you face (eased,
// so turning drifts the view over rather than snapping, and a quick turn back and forth doesn't
// swing it), leans toward a boss you're fighting, and only follows you up and down once you
// land, so jumps don't bob the view (unless you'd leave the screen).
const LOOKAHEAD = 44;

// The action camera (a try-out, 2026-12-12, the player: "can we try an action camera setup?"). The
// classic one above follows you at one fixed size; this one plays the shot like an action game's:
// - In a fight (any monster near you that's after you or you've hit, a boss that's begun) it eases
//   in a little to frame you and them together (at most AC.zoom), and widens again as you part,
//   the way a fighting game's camera frames both fighters. Out of the fight it eases back out.
//   It moves only with where everyone stands, slowly, on a spring: never a punch-in on a blow
//   (the rule: no camera punches, shakes or flashes in fights).
// - Running, it leads further the way you go, so you see what's coming.
// - Dropping, it looks down ahead of you, to where you'll land.
// `cam.style = 'classic'` puts the old camera back (window.__tengu.camera, to compare).
const AC = {
  zoom: 1.2, // the closest it comes, in a fight (the view 533 x 300 world pixels, not 640 x 360)
  near: 300, // how far aside a foe can be and still count as in your fight
  high: 170, // and how far up or down
  padX: 230, // the room kept around the fight, side to side (both ends' bodies and a step more)
  padY: 120, // and over the tallest head
  run: 0.42, // seconds of running it leads by
  runMax: 76,
  fallFrom: 140, // dropping faster than this (px/s), it starts to look down
  fall: 0.14,
  fallMax: 60,
};
// A critically damped spring: it starts from stillness and settles without overshoot. Sub-stepped,
// so a long frame can't throw it.
function spring(s, key, goal, w, dt) {
  const v = key + 'V';
  for (let left = Math.min(dt, 0.1); left > 1e-6; left -= 1 / 120) {
    const h = Math.min(left, 1 / 120);
    s[v] = (s[v] ?? 0) + (w * w * (goal - s[key]) - 2 * w * (s[v] ?? 0)) * h;
    s[key] += s[v] * h;
  }
}
// The monsters in your fight: near you, and after you (or hit by you) or a boss that's begun.
// (`leaving`: the way you've been walking for a moment, if you have: a fight you walk away from is
// behind you, and the view turns to where you're going, not back at it.)
function fightFoes(world, b, leaving) {
  const out = [];
  for (const m of world.mobs) {
    if (!(m.hp > 0) || Math.abs(m.x - b.x) > AC.near || Math.abs(m.y - b.y) > AC.high) continue;
    if (leaving && (m.x - b.x) * leaving < -40) continue;
    if (m.def.boss ? !bossWaiting(world, m) : world.now < m.aggroUntil) out.push(m);
  }
  return out;
}
function actionCamera(cam, world, dt, fresh) {
  const map = world.map;
  const b = world.body;
  // (Your speed, from how far you moved, steadied: a teleport or a door is one big step, so it's
  // capped before it counts.)
  const step = (d) => (fresh || !(dt > 0) ? 0 : Math.max(-420, Math.min(420, d / dt)));
  const vx = step(b.x - (cam.bx ?? b.x));
  const vy = step(b.y - (cam.by ?? b.y));
  cam.bx = b.x;
  cam.by = b.y;
  const s = fresh || !cam.ac ? (cam.ac = { off: (cam.face ?? 1) * LOOKAHEAD, zoom: 1, down: 0, vx: 0, vy: 0 }) : cam.ac;
  const ease = 1 - Math.exp(-dt * 6);
  s.vx += (vx - s.vx) * ease;
  s.vy += (vy - s.vy) * ease;
  // The fight's frame: from the leftmost to the rightmost of you and your foes, and from the tallest
  // head down to the lowest feet.
  // (Walking on for over a third of a second; a lunge in a combo is shorter.)
  s.walk = Math.abs(s.vx) > 90 ? (s.walk ?? 0) + dt : 0;
  const foes = fightFoes(world, b, s.walk > 0.35 ? Math.sign(s.vx) : 0);
  let zGoal = 1;
  let offGoal;
  if (foes.length) {
    let x0 = b.x;
    let x1 = b.x;
    let y0 = b.y - (b.h ?? 46);
    let y1 = b.y;
    for (const m of foes) {
      x0 = Math.min(x0, m.x);
      x1 = Math.max(x1, m.x);
      y0 = Math.min(y0, m.y - (m.def.h ?? 40));
      y1 = Math.max(y1, m.y);
    }
    zGoal = Math.max(1, Math.min(AC.zoom, VIEW_W / (x1 - x0 + AC.padX), VIEW_H / (y1 - y0 + AC.padY)));
    // (Centred on the fight, but never so far from you that you'd sit near the edge.)
    offGoal = Math.max(-110, Math.min(110, (x0 + x1) / 2 - b.x));
  } else offGoal = (cam.face ?? 1) * LOOKAHEAD + Math.max(-AC.runMax, Math.min(AC.runMax, s.vx * AC.run));
  const falling = !b.onGround && !b.rope && s.vy > AC.fallFrom;
  const downGoal = falling ? Math.min(AC.fallMax, (s.vy - AC.fallFrom) * AC.fall) : 0;
  // (A new map always opens unzoomed: through the door at the usual size, easing in if a fight's there.)
  if (fresh) Object.assign(s, { off: offGoal, zoom: 1, down: downGoal, offV: 0, zoomV: 0, downV: 0 });
  else {
    spring(s, 'off', offGoal, 2.6, dt);
    spring(s, 'zoom', zGoal, 2.2, dt);
    spring(s, 'down', downGoal, 3.2, dt);
  }
  const z = Math.max(zoomFloor(map), s.zoom);
  const vw = VIEW_W / z;
  const vh = VIEW_H / z;
  // Where the view's middle wants to be (side to side), and where your feet sit in it (up and down):
  // the view is zoomed about those, so a zoom never slides you across the screen.
  // Vertical follow happens on the ground (or a rope); in the air the camera holds, unless you
  // get near the top or bottom of the view.
  const footY = fresh || b.onGround || b.rope ? b.y : cam.footY;
  const screenY = b.y - cam.y;
  cam.footY = !fresh && (screenY < 70 / z || screenY > vh - 40 / z) ? b.y : footY;
  // (The try-out `climbLook`, core/tryouts.js: on a rope the view leans the way you climb, so you see the top
  // you're heading for (or the floor below), held while you pause on it and eased back once you're off.)
  if (TRY.climbLook) {
    if (!b.rope) s.climbAim = 0;
    else if (Math.abs(s.vy) > 25) s.climbAim = s.vy < 0 ? -58 : 46;
    s.climb ??= 0;
    if (fresh) Object.assign(s, { climb: 0, climbV: 0 });
    else spring(s, 'climb', s.climbAim ?? 0, 2.6, dt);
  }
  const cx = b.x + s.off;
  const fy = cam.footY + s.down + (TRY.climbLook ? s.climb ?? 0 : 0);
  // (Picked up from wherever the camera is, if something else moved it since: a cutscene, a race.)
  const moved = !s.at || Math.abs(s.at.x - cam.x) > 0.01 || Math.abs(s.at.y - cam.y) > 0.01 || s.at.map !== map.id;
  if (fresh) Object.assign(s, { cx, fy, fyV: 0 });
  else {
    if (moved) Object.assign(s, { cx: cam.x + vw / 2, fy: cam.y + vh * 0.6 });
    s.cx += (cx - s.cx) * (1 - Math.exp(-dt * 8));
    // (climbLook: up and down on a spring that starts from stillness, so the catch-up after a drop or a climb
    // eases in instead of starting at full speed the frame you land.)
    if (TRY.climbLook) {
      if (moved) s.fyV = 0;
      spring(s, 'fy', fy, b.onGround ? 7 : 10, dt);
    } else s.fy += (fy - s.fy) * (1 - Math.exp(-dt * (b.onGround ? 6 : 10)));
  }
  cam.zoom = z;
  cam.action = true;
  // (For the classic camera, if it's switched back: its lookahead carries on from here.)
  cam.look = s.off;
  // The camera can sit a bar's height below the map so the floor shows above the status bar.
  cam.x = Math.max(0, Math.min(map.width - vw, s.cx - vw / 2));
  cam.y = Math.max(0, Math.min(map.height - vh + BAR_ROOM / z, s.fy - vh * 0.6));
  s.at = { x: cam.x, y: cam.y, map: map.id };
  cam.ready = true;
  cam.mapId = map.id;
}

// The guard (the feel plan's item 8, 2026-12-13): a broken number anywhere in the camera's sums (a NaN from a
// spring that started undefined, a body thrown to Infinity, a frame time that came out NaN or negative) used to
// stick in its state for good: every frame after worked from it, the view never drew a real place again and the
// picture froze. Now a bad step counts as no time, and if the camera still comes out broken it starts over fresh
// where you stand (or, if where you stand is broken too, holds the last good view until you're back), so one bad
// number costs at most a frame.
const finite = (v) => typeof v === 'number' && Number.isFinite(v);
export function updateCamera(cam, world, dt) {
  if (!finite(dt) || dt < 0) dt = 0;
  if (!finite(cam.turned)) cam.turned = 0;
  // (Her position broken: nothing true to follow. Clamped to the map, Infinity would throw the view to the far edge.)
  const b = world.body;
  if (!world.show && !world.sumo && !world.race?.cam && !(finite(b?.x) && finite(b?.y))) {
    if (cam.good) Object.assign(cam, cam.good);
    return;
  }
  followCamera(cam, world, dt);
  if (finite(cam.x) && finite(cam.y) && finite(cam.zoom ?? 1)) {
    cam.good = { x: cam.x, y: cam.y, zoom: cam.zoom ?? 1 };
    return;
  }
  Object.assign(cam, { ready: false, ac: null, show: null, look: undefined, footY: undefined, bx: undefined, by: undefined, zoom: 1, turned: 0 });
  followCamera(cam, world, 0);
  if (finite(cam.x) && finite(cam.y) && finite(cam.zoom ?? 1)) {
    cam.good = { x: cam.x, y: cam.y, zoom: cam.zoom ?? 1 };
    return;
  }
  // (Still broken: the body itself is. Hold the last good view; the next frame tries afresh.)
  Object.assign(cam, { x: 0, y: 0, zoom: 1 }, cam.good, { ready: false, ac: null, quake: null });
}
function followCamera(cam, world, dt) {
  const map = world.map;
  const b = world.body;
  const fresh = !cam.ready || cam.mapId !== map.id;
  // (Set again below by the action camera, whose zoom drawWorld then draws.)
  cam.action = false;
  // A cutscene holding the camera (world/director.js): it centres where the scene points, with any
  // shake about that point. Otherwise the scene learns where the camera is, to pan from there.
  const cine = world.cine;
  if (cine && !fresh) {
    if (cine.cam) {
      const sh = cine.shake ? cine.shake.amp * (cine.shake.left / cine.shake.dur) : 0;
      const t = performance.now() / 1000;
      // (Its quake shakes the whole scene with drawWorld's shake, not just the camera the world's
      // own layers follow: 2026-11-22.)
      cam.quake = sh ? [Math.sin(t * 61) * sh, Math.cos(t * 53) * sh * 0.6] : null;
      // (`cine.zoom`: the scene's camera pushed in for a close shot; the view is that much smaller,
      // centred on the same point, and drawWorld scales it up to fill the screen.)
      const z = Math.max(zoomFloor(map), cine.zoom ?? 1);
      const vw = VIEW_W / z;
      const vh = VIEW_H / z;
      cam.zoom = z;
      cam.x = Math.max(0, Math.min(map.width - vw, cine.cam.x - vw / 2));
      cam.y = Math.max(0, Math.min(map.height - vh + BAR_ROOM / z, cine.cam.y - vh * 0.55));
      return;
    }
    cine.view = { x: cam.x + VIEW_W / 2, y: cam.y + VIEW_H * 0.55 };
  }
  cam.quake = null;
  // The Mochi Show (world/mochi-show.js): its shots, wide or close, the camera gliding from one to
  // the next - starting gently and settling gently (a critically damped spring) - and never past the
  // hall's edges. (The spring moves the view's edges and its width together, from one shot's frame -
  // kept inside the hall - toward the next's, so the frames between stay inside the hall too.)
  // (Mochi Sumo's hall the same way: world/mochi-sumo.js sumoShot, its own box SUMO_HALL.)
  if (world.show || world.sumo) {
    const goal = world.show ? showShot(world.show) : sumoShot(world.sumo);
    const HB = world.show ? HALL : SUMO_HALL;
    const gw = VIEW_W / goal.zoom;
    const gh = VIEW_H / goal.zoom;
    const to = {
      x: Math.max(HB.x0, Math.min(HB.x1 - gw, goal.x - gw / 2)),
      y: Math.max(HB.y0, Math.min(HB.y1 - gh, goal.y - gh / 2)),
      w: gw,
    };
    // (The spring chases the new frame as it eases in, rather than the frame itself, so a move starts
    // from stillness without a kick.)
    const sv = cam.show;
    if (fresh || !sv) cam.show = { ...to, vx: 0, vy: 0, vw: 0, to: { ...to } };
    else {
      const w = 3.4;
      for (let left = Math.min(dt, 0.1); left > 1e-6; left -= 1 / 120) {
        const h = Math.min(left, 1 / 120);
        for (const [p, v] of [['x', 'vx'], ['y', 'vy'], ['w', 'vw']]) {
          sv.to[p] += (to[p] - sv.to[p]) * (1 - Math.exp(-h * 5));
          sv[v] += (w * w * (sv.to[p] - sv[p]) - 2 * w * sv[v]) * h;
          sv[p] += sv[v] * h;
        }
      }
    }
    const s = cam.show;
    s.w = Math.min(s.w, HB.x1 - HB.x0);
    // (On a screen taller than 16:9 the shot's width would show past the hall's top and bottom: it zooms in to the
    // hall's height instead, the same middle, a little off the sides. The engine check's upgrade 19.)
    cam.zoom = Math.max(VIEW_W / s.w, VIEW_H / (HB.y1 - HB.y0));
    const vw = VIEW_W / cam.zoom;
    const vh = VIEW_H / cam.zoom;
    cam.x = Math.max(HB.x0, Math.min(HB.x1 - vw, s.x + (s.w - vw) / 2));
    cam.y = Math.max(HB.y0, Math.min(HB.y1 - vh, s.y));
    Object.assign(cam, { ready: true, mapId: map.id });
    return;
  }
  cam.show = null;
  // A Mochi race (world/mochi-race.js): the camera runs alongside your Mochi, closer in than usual
  // (`rc.zoom`: drawWorld scales the whole scene), easing in and out with the shot.
  const rc = world.race?.cam;
  if (rc) {
    const cut = fresh || rc.cut !== cam.raceCut;
    const zGoal = Math.max(zoomFloor(map), rc.zoom ?? 1);
    cam.zoom = cut || !cam.zoom ? zGoal : cam.zoom + (zGoal - cam.zoom) * (1 - Math.exp(-dt * 2.4));
    const vw = VIEW_W / cam.zoom;
    const vh = VIEW_H / cam.zoom;
    const rx = Math.max(0, Math.min(map.width - vw, rc.x - vw * 0.4));
    const ry = Math.max(0, Math.min(map.height - vh, rc.y - vh * 0.66));
    // (A cut, `rc.cut` changing: straight to the new shot.)
    if (cut) Object.assign(cam, { x: rx, y: ry, ready: true, mapId: map.id, raceCut: rc.cut });
    else {
      cam.x += (rx - cam.x) * (1 - Math.exp(-dt * 6));
      cam.y += (ry - cam.y) * (1 - Math.exp(-dt * 4));
    }
    return;
  }
  // The lookahead turns around once you've faced the other way for a moment.
  if (b.facing !== cam.face) {
    cam.turned = (cam.turned ?? 0) + dt;
    if (cam.turned > 0.25 || cam.face == null) {
      cam.face = b.facing;
      cam.turned = 0;
    }
  } else cam.turned = 0;
  if (cam.style !== 'classic' && !world.duel) {
    actionCamera(cam, world, dt, fresh);
    return;
  }
  // The classic camera (`cam.style` 'classic'): out of a race the view is never zoomed.
  cam.zoom = zoomFloor(map);
  const vw = VIEW_W / cam.zoom;
  const vh = VIEW_H / cam.zoom;
  const boss = world.mobs.find((m) => m.def.boss && m.hp > 0 && !bossWaiting(world, m) && Math.abs(m.x - b.x) < 300 && Math.abs(m.y - b.y) < 160);
  const lookTo = boss ? Math.max(-90, Math.min(90, (boss.x - b.x) * 0.3)) : (cam.face ?? 1) * LOOKAHEAD;
  cam.look = fresh ? lookTo : cam.look + (lookTo - cam.look) * (1 - Math.exp(-dt * 2.2));
  const tx = Math.max(0, Math.min(map.width - vw, b.x + cam.look - vw / 2));
  // Vertical follow happens on the ground (or a rope); in the air the camera holds, unless you
  // get near the top or bottom of the view.
  const footY = fresh || b.onGround || b.rope ? b.y : cam.footY;
  const screenY = b.y - cam.y;
  cam.footY = !fresh && (screenY < 70 || screenY > vh - 40) ? b.y : footY;
  // The camera can sit a bar's height below the map so the floor shows above the status bar.
  const ty = Math.max(0, Math.min(map.height - vh + BAR_ROOM / cam.zoom, cam.footY - vh * 0.6));
  if (fresh) {
    cam.x = tx;
    cam.y = ty;
    cam.ready = true;
    cam.mapId = map.id;
    return;
  }
  const k = 1 - Math.exp(-dt * 8);
  cam.x += (tx - cam.x) * k;
  cam.y += (ty - cam.y) * (1 - Math.exp(-dt * (b.onGround ? 6 : 10)));
}

// How long a new move takes to ease out of the one before it (a few frames; long enough to hide the
// snap, short enough that the wind-up still reads as instant).
const BLEND = 0.07;

// How long the hero takes to ease back to standing after a move ends (research/combat.md 22: a move
// that snaps straight to idle is where combat feels choppiest; 150-200 ms reads as recovering).
const SETTLE = 0.17;
// (Quicker walking or in the air, where her legs are wanted for the walk or the jump.)
const SETTLE_MOVING = 0.1;


// How far through its drawing a move is. A move with end lag (`lag`, the Warrior's kit) plays at
// its own speed, holds on its follow-through (drifting a touch, never frozen) through the end lag,
// so being open reads as her stuck out in the blow, then settles at its own speed. (Stretching the
// whole follow-through instead read as slow motion: "clunky and stiff", 2026-12-03.)
function poseProgress(p) {
  if (!p.lag) return 1 - p.t / p.dur;
  const e = p.dur + p.lag - p.t;
  const H = Math.min(0.72, (p.hit ?? 0.5) + 0.2);
  const D = p.dur;
  if (e <= H * D) return e / D;
  if (e <= H * D + p.lag) {
    const k = (e - H * D) / p.lag;
    return H + 0.03 * (0.5 - 0.5 * Math.cos(Math.PI * k));
  }
  return Math.min(1, H + 0.03 + (1 - H - 0.03) * ((e - H * D - p.lag) / ((1 - H) * D)));
}

// How near the ground (px) a move in the air starts keeping its weapon above it (playerPose).
const FLOOR_NEAR = 40;
// Her face acts (the feel switch `faceActs`, the feel list's item 9, 2026-12-13): the moment she's in, for her face
// (render/hero.js momentFace). Proud for a beat on a level up; startled when a boss's telegraph opens up round her (a
// dungeon boss's marked floor, a field boss's slam); a pout once the squeeze of being hit has passed. Each from the
// world's own time, never the real clock. { kind, age, side } or null.
function faceMoment(world) {
  const b = world.body;
  const now = world.now ?? 0;
  const f = (feel.face ??= {});
  if (f.world !== world) Object.assign(f, { world, level: world.char.level, proudAt: -9, startleAt: -9 });
  if (world.char.level > f.level) f.proudAt = now;
  f.level = world.char.level;
  // (A telegraph opening near her: only its first moment startles, and not again within a second and a half.)
  if (now - f.startleAt > 1.5) {
    for (const z of world.dungeon?.zones ?? []) {
      if (z.kind === 'raid' || z.t > 0.25 || z.hit) continue;
      const near = z.kind === 'floor' || (z.kind === 'band' ? b.x > z.x - 12 && b.x < z.x + z.w + 12 : Math.abs(z.x - b.x) < (z.w ?? 60) / 2 + 16);
      if (near) Object.assign(f, { startleAt: now, side: Math.sign((z.kind === 'band' ? z.x + z.w / 2 : z.x) - b.x) || b.facing });
    }
    for (const m of world.mobs) {
      const sp = m.special;
      if (!m.def.boss || !sp || !(sp.warn > 0) || sp.warn < (m.def.special.warn ?? 1) - 0.25) continue;
      if (Math.abs(m.x - b.x) < (m.def.special.range ?? 0) + 10) Object.assign(f, { startleAt: now, side: Math.sign(m.x - b.x) || b.facing });
    }
  }
  // (A pout only after a real hit's squeeze, not a move's own untouchable stretch.)
  f.hurt = world.invuln > 0.6 && !world.pose ? true : world.invuln > 0 ? f.hurt : false;
  // (A fright or a hit cuts a proud moment short.)
  if (now - f.startleAt < 0.8) return { kind: 'startled', age: now - f.startleAt, side: f.side };
  if (f.hurt && !world.pose && world.invuln > 0.12 && world.invuln <= 0.6) return { kind: 'pout', age: 0.6 - world.invuln };
  if (now - f.proudAt < 2.8 && !(world.invuln > 0)) return { kind: 'proud', age: now - f.proudAt };
  return null;
}

// Your Mochi copies you (the feel switch `mochiCopies`, the feel list's item 30, 2026-12-13): when she starts one of the
// place's idles, waves, sits down on a bench or pets a cat, the Mochi out with her does its
// own version a beat later (or once it's done fetching, if that's soon), from its own acts (render/mochi-anim.js): a shiver in the cold, flapping at the heat, a
// yawn at night, a "wow" at the sky, a wave, plopping down to sit, a curious sniff at the cat. Not while it's
// already busy. (The level up's cheer was there already: world/mochi.js.)
// (Her victory pose isn't copied: after a boss the Mochi is off fetching the drops, and twice the cheer never came; left
// out 2026-12-13 by the master's two-redo rule.)
const MOCHI_COPY = { shiver: 'brr', fan: 'flaps', yawn: 'yawn', lookup: 'wow', wave: 'wave', sit: 'plop', pet: 'sniff' };
const MOCHI_BEAT = 0.45;
const MOCHI_WAIT = 2.5;
function mochiCopies(world, state) {
  const p = world.mochi;
  if (!p?.m) return;
  const now = world.now ?? 0;
  const c = (feel.copy ??= { key: null, name: null, at: 0 });
  const idle = state.placeIdle;
  const kind = idle && !idle.rise && MOCHI_COPY[idle.kind] ? idle.kind : null;
  // (each start once: the kind and when it began)
  const key = kind ? `${kind}|${Math.round((now - (idle.s ?? 0)) * 4)}` : null;
  if (key && key !== c.key) Object.assign(c, { key, name: MOCHI_COPY[kind], at: now + MOCHI_BEAT });
  if (!kind) c.key = null;
  // (acting already, it does it once it's free, if that's soon; handed over while it fetches a drop, it plays as soon
  // as it stops (render/mochi-anim.js plays an action only standing), and is dropped if that isn't soon)
  if (c.name && now >= c.at) {
    if (!p.m.action) {
      p.m.action = { name: c.name, t0: null, hold: 0, copy: true };
      c.until = now + MOCHI_WAIT;
      c.name = null;
    } else if (now > c.at + MOCHI_WAIT) c.name = null;
  }
  if (p.m.action?.copy && p.m.action.t0 == null && now > (c.until ?? 0)) p.m.action = null;
}

// Waving back (the feel switch `waves`, the feel list's item 27, 2026-12-13): a beat after a townsperson waves at her,
// if she's standing, she waves back the same way (render/hero.js noticeWave, lastWaveAt).
function waveBack(time, pose) {
  if (!TRY.waves || pose.pose !== 'idle') return null;
  const s = time - lastWaveAt() - 0.4;
  return s >= 0 && s < 1.6 ? { kind: 'wave', u: s / 1.6, s, side: 1 } : null;
}

// Idles that fit the place (the feel switch `placeIdles`, the feel list's item 10, 2026-12-13): once she has stood
// still for a few seconds, now and then she does what the place asks for: shivers in the snow, fans herself in the
// heat of Ember Crag's forges and the hot springs (not Windy Canyon, which shares the crag look), yawns and stretches out under the night sky, looks up at the sky on an open
// day. Indoors she just stands. { kind, u } while an act plays (u its 0-1 progress), else null; on the world's time.
const smoothstep = (u) => u * u * (3 - 2 * u);
const PLACE_IDLE = { after: 4, every: 11, len: { shiver: 2.4, fan: 2.6, yawn: 2.8, lookup: 2.4 } };
function placeIdleOf(world, pose) {
  const b = world.body;
  const now = world.now ?? 0;
  const f = (feel.idle ??= { since: null });
  const still = pose.pose === 'idle' && b.onGround && !world.pose && !world.dead && Math.abs(b.vx) < 8 && !world.riding && !world.duel;
  if (!still || f.world !== world || f.map !== world.map.id) {
    // (getting up off a bench eases her hips up over a quarter second as she sets off, item 27)
    const rise = f.sat != null && f.world === world && f.map === world.map.id && now - f.sat < 0.25 && b.onGround && !world.dead ? { kind: 'sit', u: 1, s: 1, k: 1 - (now - f.sat) / 0.25, rise: true, seat: f.seat } : null;
    if (f.sitting) f.sat = now;
    if (!rise && f.sat != null && now - f.sat >= 0.25) f.sat = null;
    Object.assign(f, { since: still ? now : null, world, map: world.map.id, sitting: false });
    return rise;
  }
  f.since ??= now;
  const map = world.map;
  // A bench right where she stands: she sits down on it after a moment and stays sat until she moves; a cat beside
  // her, the way she faces, or asleep on the bench: she pets it now and then (the feel switch `benchPet`, the feel
  // list's item 27, 2026-12-13).
  if (TRY.benchPet) {
    const near = propsNear(map, b.x, b.y, 26, ['bench', 'cat']);
    const cat = near.find((p) => p.cat && Math.abs(p.wx - b.x) > 6 && Math.sign(p.wx - b.x) === b.facing);
    const bench = near.find((p) => p.kind === 'bench' && !p.cat && Math.abs(p.wx - b.x) < (p.seat > 8 ? 24 : 9));
    const t = now - f.since - 1;
    if (bench && t >= 0) {
      f.sitting = true;
      f.seat = bench.seat;
      return { kind: 'sit', u: Math.min(1, t / 0.6), s: t, k: smoothstep(Math.min(1, t / 0.6)), seat: bench.seat };
    }
    if (cat && t >= 0) {
      const s = t % 7;
      return s < 3.2 ? { kind: 'pet', u: s / 3.2, s, low: cat.kind === 'cat' } : null;
    }
  }
  if (map.indoor || indoors(map)) return null;
  const kind = groundOf(world) === 'snow' || map.theme === 'snow' || map.theme === 'ridge' ? 'shiver'
    : map.id === 'crag' || map.theme === 'springs' ? 'fan'
    : (map.night ?? 0) > 0.5 ? 'yawn'
    : 'lookup';
  const t = now - f.since - PLACE_IDLE.after;
  if (t < 0) return null;
  const s = t % PLACE_IDLE.every;
  const len = PLACE_IDLE.len[kind];
  return s < len ? { kind, u: s / len, s } : null;
}

// Footprints (the feel switch `footprints`, the feel list's item 11, 2026-12-13): her steps press little prints into
// snow and sand that slowly fill in, and for a few steps after she comes out of the water every step leaves a wet print
// that dries. Soft ovals on the floor at her feet, a landing two side by side. Kept per map, at most 48, on the world's
// own time; on any other ground (grass, wood, stone) dry feet leave nothing.
const PRINT = { snow: { c: 'rgba(120,140,190,', a: 0.34, life: 9 }, sand: { c: 'rgba(150,105,60,', a: 0.3, life: 7 }, wet: { c: 'rgba(70,90,120,', a: 0.3, life: 2.6 } };
function leavePrint(world, b, e, wet) {
  const ground = groundOf(world);
  const kind = wet ? null : feel.wetSteps > 0 ? 'wet' : ground === 'snow' || ground === 'sand' ? ground : null;
  if (feel.wetSteps > 0 && !wet && e === 'step') feel.wetSteps--;
  if (!kind) return;
  const list = feel.prints?.map === world.map.id ? feel.prints.list : ((feel.prints = { map: world.map.id, list: [] }).list);
  const at = world.now ?? 0;
  feel.printSide = -(feel.printSide || 1);
  const put = (x) => list.push({ x, y: b.y, at, kind, side: feel.printSide });
  if (e === 'land') {
    put(b.x - 3);
    put(b.x + 3);
  } else put(b.x - b.facing * 4);
  if (list.length > 48) list.splice(0, list.length - 48);
}
// Petals and snow that settle (the feel switch `settle`, the feel list's item 31, the cheap version, 2026-12-13): on a
// map whose air drifts with petals or snow, now and then one comes down in front of her through the view, swaying,
// and lands on the floor or a ledge, lies there a few seconds (a petal flat, a flake a little dot that melts) and
// fades. At most 36 at once, on the world's own time; outdoors only. (The drift in the air was already there,
// render/scenery.js drawDrift; it never came down.)
const SETTLING = {
  petal: { colors: ['#ff8fbb', '#ffa6c9', '#ffbcd6'], every: 0.3, fall: 22, lie: 4.5 },
  snow: { colors: ['#ffffff', '#f2f6ff', '#e8eeff'], every: 0.22, fall: 26, lie: 3 },
};
function drawSettling(ctx, world, cam) {
  const map = world.map;
  // (the snow maps are painted with their own blizzard and no drift of the theme's: the snow still settles there)
  // (`look.settle: false`: nothing falls here, the map has its own air)
  const kind = map.indoor || indoors(map) || map.look?.settle === false ? null : map.look?.drift || (map.theme === 'snow' ? 'snow' : THEMES[map.theme]?.drift);
  const S = SETTLING[kind];
  const now = world.now ?? 0;
  const st = (feel.settle ??= { map: null, list: [], next: 0, at: now, n: 0 });
  // (and afresh when the clock starts over, a new world: else the next one would wait for the old clock's time)
  if (st.map !== map.id || now < st.at - 0.5) Object.assign(st, { map: map.id, list: [], next: now + 1, at: now });
  const dt = Math.min(0.1, Math.max(0, now - st.at));
  st.at = now;
  if (!S) return;
  // (a new one now and then, somewhere across the view, landing on the first floor under it)
  if (now >= st.next && st.list.length < 48) {
    st.next = now + S.every * (0.6 + hash01(st.n) * 0.8);
    const x = cam.x + 20 + hash01(st.n + 0.5) * (VIEW_W - 40);
    const top = cam.y + 20;
    let floor = null;
    let on = null;
    for (const s of surfacesOf(map)) {
      if (x < s.x1 || x > s.x2) continue;
      const y = s.yAt(x);
      if (y > top + 60 && (floor == null || y < floor)) [floor, on] = [y, s];
    }
    // (snow only settles on snow: not in the Frozen Peak's warm summer room, say)
    const fits = kind !== 'snow' || groundOf({ map, body: { x, surface: on } }) === 'snow';
    if (floor != null && fits && floor - cam.y < 380) {
      const drop = 50 + hash01(st.n + 0.25) * 110;
      st.list.push({ x, y: floor - drop, land: floor, c: S.colors[st.n % S.colors.length], seed: hash01(st.n + 0.75) * 6.28, down: null });
    }
    st.n++;
  }
  ctx.save();
  for (let i = st.list.length - 1; i >= 0; i--) {
    const p = st.list[i];
    if (p.down == null) {
      p.y += S.fall * dt;
      if (p.y >= p.land) Object.assign(p, { y: p.land, down: now });
    } else if (now - p.down > S.lie + 1) {
      st.list.splice(i, 1);
      continue;
    }
    const x = p.x - cam.x + (p.down == null ? Math.sin(now * 2.2 + p.seed) * 4 : 0);
    if (x < -10 || x > VIEW_W + 10) continue;
    const y = p.y - cam.y;
    const lying = p.down == null ? 0 : now - p.down;
    // (eases in as it starts to fall; fades over its last second on the ground)
    const age = p.down == null ? (p.y - (p.land - 160)) / 30 : 9;
    ctx.globalAlpha = Math.max(0, Math.min(1, age, S.lie + 1 - lying)) * 0.9;
    ctx.fillStyle = p.c;
    ctx.beginPath();
    if (kind === 'petal') {
      // (tumbling as it falls, lying flat once down)
      const turn = p.down == null ? Math.sin(now * 3 + p.seed) : 0;
      ctx.ellipse(x, y - (p.down == null ? 0 : 1), 3.4, p.down == null ? 1.7 + Math.abs(turn) * 0.6 : 1.4, p.down == null ? now * 1.6 + p.seed : 0.15, 0, Math.PI * 2);
    } else {
      // (a flake: round as it falls, a little dot that melts away on the ground)
      const r = p.down == null ? 1.9 : 1.9 * Math.max(0.3, 1 - lying / (S.lie + 1));
      ctx.ellipse(x, y - 0.5, r * (p.down == null ? 1 : 1.3), r * (p.down == null ? 1 : 0.7), 0, 0, Math.PI * 2);
    }
    ctx.fill();
  }
  ctx.restore();
}
const hash01 = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function drawPrints(ctx, world, cam) {
  const P = feel.prints;
  if (!P || P.map !== world.map.id || !P.list.length) return;
  const now = world.now ?? 0;
  ctx.save();
  for (let i = P.list.length - 1; i >= 0; i--) {
    const p = P.list[i];
    const st = PRINT[p.kind];
    const u = (now - p.at) / st.life;
    if (u >= 1) {
      P.list.splice(i, 1);
      continue;
    }
    const x = p.x - cam.x;
    if (x < -10 || x > VIEW_W + 10) continue;
    // (full for most of its life, then filling in: a soft fade, never a pop)
    const a = st.a * (u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45);
    ctx.fillStyle = `${st.c}${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(x, p.y - cam.y + 0.6 + p.side * 0.4, 2.4, 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// A victory pose (the feel switch `victory`, the feel list's item 23, 2026-12-13; render/hero.js victoryPose): when a
// boss falls, the next time within five seconds that she stands still, her weapon's own pose plays once, 2.6 s; moving
// ends it. On the world's own time. { u, s } while it plays, else null.
const VICTORY = { len: 2.6, after: 0.6, wait: 5 };
function victoryOf(world, pose) {
  const now = world.now ?? 0;
  const v = (feel.victory ??= { seen: new WeakSet(), at: -99, start: null });
  for (const m of world.mobs) {
    if (!m.def.boss || m.hp > 0 || v.seen.has(m)) continue;
    v.seen.add(m);
    if (!world.dead) Object.assign(v, { at: now + VICTORY.after, start: null });
  }
  const still = pose.pose === 'idle' && world.body.onGround && !world.pose && !world.dead && !world.riding;
  if (v.start != null) {
    const s = now - v.start;
    if (still && s < VICTORY.len) return { u: s / VICTORY.len, s };
    Object.assign(v, { start: null, at: -99 });
    return null;
  }
  if (still && now >= v.at && now < v.at + VICTORY.wait) {
    v.start = now;
    return { u: 0, s: 0 };
  }
  return null;
}

// What she looks at (the feel switch `lookAt`, the feel list's item 22, 2026-12-13): a boss near her before all, then a
// chest she hasn't opened, then a friend or a party member beside her. Only her eyes move (render/hero.js liveFace):
// `glance` 1 toward the way she faces, -1 back over her shoulder; `up` when it's well above her.
function eyesOn(world) {
  const b = world.body;
  const at = (x, y) => ({ glance: Math.sign(x - b.x) === -b.facing ? -1 : 1, up: y < b.y - 60 });
  let best = null;
  let bestD = Infinity;
  const near = (x, y, r) => {
    const d = Math.abs(x - b.x);
    if (d > 8 && d < r && Math.abs(y - b.y) < 140 && d < bestD) {
      bestD = d;
      best = at(x, y - 20);
    }
  };
  for (const m of world.mobs) if (m.def.boss && m.hp > 0) near(m.x, m.y, 320);
  if (best) return best;
  for (const g of world.map.gadgets ?? []) if (g.kind === 'chest' && !selfOn(world, g.id, 'A')) near(g.x, g.y, 150);
  if (best) return best;
  for (const o of othersHere(world)) near(o.body.x, o.body.y, 140);
  for (const o of world.bots?.list ?? []) if (o.party && o.body && o.map === world.map.id) near(o.body.x, o.body.y, 140);
  return best;
}

// Her shadow in a jump (the feel list's item 20, 2026-12-13): on the first floor under her feet, smaller and fainter
// the higher she is, gone past 260 px. (Leaning with each map's sun was the other half of the item: where the sun sits
// is kept in render/post.js, another session's file, so that half waits.)
function airShadow(ctx, world, b, cam) {
  let floor = null;
  for (const s of surfacesOf(world.map)) {
    if (b.x < s.x1 || b.x > s.x2) continue;
    const y = s.yAt(b.x);
    if (y >= b.y - 2 && (!floor || y < floor.y)) floor = { s, y };
  }
  if (!floor) return;
  const h = floor.y - b.y;
  if (h > 260) return;
  const u = h / 260;
  footShadow(ctx, b.x - cam.x, floor.y - cam.y, 13 * (1 - 0.5 * u), slopeAt(floor.s, b.x), 1 - 0.8 * u);
}

// Joy moments (the feel switch `joyMoments`, item 12): a level up rains the place's own bits after its column of
// light, and a rare find (a unique piece, a Mochi egg: world/drops.js joyOf) twinkles as it lands.
const landedSeen = new WeakSet();
export function joyPlace(world) {
  const map = world.map;
  const theme = map.theme ?? '';
  if (map.town || map.indoor) return 'town';
  if (groundOf(world) === 'snow' || /snow|ridge|peak/.test(theme)) return 'snow';
  if (/cave|crystal|hollow|ruin/.test(theme) || map.underground) return 'cave';
  if (/crag|volcan|ember|springs|forge/.test(theme)) return 'fire';
  if (/beach|harbor|sea|coral|aquarium|dock/.test(theme) || (map.water ?? []).some((w) => w.kind === 'sea')) return 'sea';
  return 'meadow';
}
function joyMoments(world, b) {
  const lv = world.char?.level ?? 0;
  if (feel.joy?.world === world && lv > feel.joy.level && !world.dead) joyBurst(feel.fx, b.x, b.y, joyPlace(world));
  feel.joy = { world, level: lv };
  for (const d of world.drops ?? []) {
    if (!d.landed || landedSeen.has(d)) continue;
    landedSeen.add(d);
    const r = joyOf(d);
    // (not for a piece she dropped herself)
    if (r && !d.dropped) rareLanding(feel.fx, d.x, d.y, JOY_COLOR[r], r);
  }
}

export function playerPose(world) {
  const b = world.body;
  // At a spot or fishing, the life skill's own move plays (render/life.js).
  const life = lifePose(world);
  if (life) return life;
  const last = world.lastPose;
  // (Walked or jumped out of a move, she settles too, quicker: only standing still did before, and
  // a move walked or jumped out of snapped straight to the walk or the jump, a 10-15 px jump of her
  // body in one frame and back. 2026-12-04, the player: "the teleport issue it's still there in
  // some skills"; tools/popcheck.mjs.)
  const moving = !b.onGround || Math.abs(b.vx) > 8;
  const settle = moving ? SETTLE_MOVING : SETTLE;
  if (!world.pose && last && !b.rope && world.now - last.endedAt < settle && MOVES[last.kind]) {
    return { pose: last.kind, progress: last.progress ?? 1, dur: last.dur, settle: (world.now - last.endedAt) / settle, ready: true, hit: last.hit, last: last.last, fin: last.fin, home: last.home, aloft: !b.onGround, room: lungeRoom(world) };
  }
  const blend = BLEND;
  // (`aloft`: nothing under her feet, so the drawing doesn't keep the weapon above a floor that isn't there.)
  // (`room`: how far her drawing may lunge ahead of her body, world/melee.js lungeRoom.)
  // (Coming down within FLOOR_NEAR of the ground, though, the floor is there, `floorGap` under her:
  // a dive's blade skims it on the way down instead of being drawn through it and popping up as she
  // lands. tools/jumpcheck.mjs.)
  if (world.pose) {
    const gap = !b.onGround && !b.rope && world.map ? footingAt(world.map, b.x, b.y).y - b.y : null;
    const near = gap != null && gap >= 0 && gap < FLOOR_NEAR;
    return { pose: world.pose.kind, progress: poseProgress(world.pose), dur: world.pose.dur, from: world.pose.from, blend: (world.now - (world.pose.since ?? -9)) / blend, hit: world.pose.hit, last: world.pose.last, fin: world.pose.fin, home: world.pose.home, flow: world.pose.flow, strolling: b.onGround && Math.abs(b.vx) > 8, aloft: !b.onGround && !b.rope && !near, floorGap: near ? gap : 0, room: lungeRoom(world) };
  }
  // (On your island's zip line she hangs from its handle, back to you, like on a rope.)
  if (b.rope || b.zip) return { pose: 'climb' };
  if (!b.onGround) return { pose: 'jump', vy: b.vy };
  // (Behind a duel's guard, standing or crouched: world/guard.js. A switch eases from the other.)
  const g = world.guard;
  if (g) {
    const t = world.now - g.at;
    const pose = g.low ? 'wrguardlow' : 'wrguard';
    const since = world.now - (g.switchedAt ?? g.at);
    return { pose, progress: Math.min(1, t / 4), dur: 4, from: g.switchedAt != null && since < BLEND ? { kind: g.low ? 'wrguard' : 'wrguardlow', progress: Math.min(1, t / 4), dur: 4 } : null, blend: since / BLEND, aloft: false };
  }
  if (Math.abs(b.vx) > 8) return { pose: 'walk' };
  return { pose: 'idle' };
}

// How someone looks now: Yuzu has grown her second tail once her story is done (data/quests.js
// yuzu_loved).
export const lookOf = (world, npc) => (npc.id === 'yuzu' && world.char?.quests?.yuzu_loved?.state === 'done' ? { ...npc.look, tails: 2 } : npc.look);
// ---------- Night outfits (Kinako) ----------
// Someone with a night outfit wears it after dark. When the hour turns while you're there: a little
// hop, a puff of smoke, a quick spin (mirror flips only), and they come out in the other outfit.
// Arriving on the map, they're simply in the right one.
const SWAP = 0.9;
const swaps = new Map();
function nightSwap(world, n, npc, time) {
  if (!npc.nightGear) return null;
  const night = isNight(world);
  let s = swaps.get(n.id);
  if (!s || s.map !== world.map.id) swaps.set(n.id, (s = { night, at: -99, map: world.map.id }));
  else if (s.night !== night) Object.assign(s, { night, at: time });
  const k = (time - s.at) / SWAP;
  const on = k >= 0 && k < 1;
  return { k: on ? k : null, night: on && k < 0.5 ? !night : night, toNight: night };
}
const ease = (t) => t * t * (3 - 2 * t);
// The puff: soft round clouds swelling out from him and fading, a few sparkles drifting up.
function drawSwapPuff(ctx, x, y, k, toNight) {
  const smoke = toNight ? ['#4e3e62', '#6a5a82', '#8a7ab0'] : ['#ffd6e4', '#ffe9f0', '#fff6ec'];
  const swell = ease(Math.min(1, k / 0.45));
  const fade = k < 0.55 ? 1 : 1 - ease((k - 0.55) / 0.45);
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.4;
    const d = 6 + swell * (9 + (i % 3) * 2.5);
    const r = (5 + (i % 2) * 2.5) * (0.5 + swell * 0.7);
    ctx.globalAlpha = 0.85 * fade;
    ctx.fillStyle = smoke[i % 3];
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y - 20 + Math.sin(a) * d * 0.9 - k * 6, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.9 * fade;
  ctx.fillStyle = smoke[2];
  ctx.beginPath();
  ctx.arc(x, y - 20 - k * 6, 9 * swell, 0, Math.PI * 2);
  ctx.fill();
  // Sparkles: four-point stars rising and twinkling out.
  ctx.fillStyle = toNight ? '#ffd66b' : '#ff8fb0';
  for (let i = 0; i < 4; i++) {
    const t = Math.max(0, k - 0.2 - i * 0.08);
    if (t <= 0 || t > 0.6) continue;
    const s = 2.4 * Math.sin((t / 0.6) * Math.PI);
    const sx = x + (i % 2 ? 1 : -1) * (14 + i * 3);
    const sy = y - 30 - t * 28 + i * 4;
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.moveTo(sx, sy - s * 2); ctx.lineTo(sx + s * 0.5, sy - s * 0.5); ctx.lineTo(sx + s * 2, sy); ctx.lineTo(sx + s * 0.5, sy + s * 0.5);
    ctx.lineTo(sx, sy + s * 2); ctx.lineTo(sx - s * 0.5, sy + s * 0.5); ctx.lineTo(sx - s * 2, sy); ctx.lineTo(sx - s * 0.5, sy - s * 0.5);
    ctx.fill();
  }
  ctx.restore();
}

// Fawnelle is drawn all her own (render/fawnelle/): her picture from her painter, her feelings from
// world/fawnelle.js or from the scene she's in (her line's mood, or the expression it holds on her),
// talking while her line types out or her talk window's does. Where she stands behind the moon tree,
// its trunk is drawn back over her (clipped to the trunk's own shape, its ink line included). Her
// name tag, marker and prompts sit by her own height.
const MOOD_EMOTE = { happy: 'happy', sad: 'teary', surprised: 'wonder', shy: 'shy', nervous: 'flustered', angry: 'pout', sleepy: 'dreamy', love: 'dreamy' };
const FAWN = { name: null, seq: -1, at: 0, map: null };
// (The moon tree's trunk in its picture, render/townhouses.js moonTreeArt, a pixel and a half wider
// each side for its ink line.)
const TRUNK = [[108.5, 240], [112.5, 190], [106.5, 140], [118.5, 109], [141.5, 109], [153.5, 140], [147.5, 190], [153.5, 240]];
function fawnelleFeel(world, n, time) {
  let name = 'neutral';
  let talk = false;
  let restart = false;
  if (world.scene) {
    const sc = world.scene;
    const step = SCENES[sc.id]?.[sc.i];
    if (step?.who === 'fawnelle' && step.text) {
      name = MOOD_EMOTE[step.mood] ?? step.mood ?? 'neutral';
      talk = sc.t * TYPE < step.text.length;
    } else if (n.cine?.face) name = MOOD_EMOTE[n.cine.face] ?? n.cine.face;
  } else {
    const win = talkWindowOn(time);
    const e = world.fawnelle?.emote;
    if (win) {
      name = trustOf(world.char) >= 4 ? 'happy' : 'shy';
      talk = win.talking;
    } else if (e) {
      name = e.name;
      restart = e.seq !== FAWN.seq;
      FAWN.seq = e.seq;
    }
  }
  if (name !== FAWN.name || restart) {
    FAWN.name = name;
    FAWN.at = time;
  }
  // (her idles wait while a scene or a talk window is on; Moon gaze waits for the night)
  return { emote: name, emoteT: time - FAWN.at, talk, night: Boolean(world.fawnelle?.night), busy: Boolean(world.scene || talkWindowOn(time)) };
}
// (Drawn before the passers-by, so where the trunk is drawn back over her it covers only her: anyone
// walking past the tree is still in front of it. Her tags come with everyone's: drawNpcs.)
function drawFawnelleBody(ctx, world, cam, time) {
  const n = world.map.npcs.find((q) => NPCS[q.id]?.drawn === 'fawnelle');
  // (Off her map, her pictures go at once: leaving a map cleans up; unless she's out on a date at your
  // side, drawDateBuddy)
  if (!n) {
    if (FAWN.map && world.date?.id !== 'fawnelle') {
      FAWN.map = null;
      forgetFawnelle();
    }
    return;
  }
  if (awayNow(world, n)) return;
  // (On a date she's at your side; living with you, she's on your island, not in the Grove.)
  if (world.date?.id === 'fawnelle' || (!world.map.home && world.char.livingWith === 'fawnelle')) return;
  if (FAWN.map !== world.map) {
    FAWN.map = world.map;
    forgetFawnelle();
  }
  const c = n.cine;
  const facing = c?.facing ?? n.facing ?? 1;
  const gy = groundAt(world.map, n.x);
  const x = n.x - cam.x;
  const y = gy - cam.y;
  const feel = fawnelleFeel(world, n, time);
  // (Just off screen, her painter keeps her fresh, so she's ready as she comes into view.)
  if (x < -60 || x > VIEW_W + 60) {
    if (x > -360 && x < VIEW_W + 360) keepFawnelle(n.x, gy, facing, time, feel);
    return;
  }
  drawFawnelle(ctx, n.x, gy, facing, cam.x, cam.y, time, { ...feel, alpha: c?.alpha ?? 1, lift: c?.lift ?? 0 });
  // (the painted Grove's Moon Tree draws its own trunk over her as she hides behind it: render/loosespell/)
  if (drawLooseTrunkOver(ctx, world.map, cam, n.x)) return;
  const tree = world.map.townPieces?.find(([k]) => k === 'moontree')?.[1];
  if (tree != null && Math.abs(n.x - tree) < 44) {
    const tgy = groundAt(world.map, tree) - cam.y + 3;
    const ox = tree - cam.x - 130;
    const oy = tgy - 240;
    ctx.save();
    ctx.beginPath();
    TRUNK.forEach(([lx, ly], i) => (i ? ctx.lineTo(ox + lx, oy + ly) : ctx.moveTo(ox + lx, oy + ly)));
    ctx.closePath();
    ctx.clip();
    place(ctx, moonTreeArt(), snap(tree - cam.x), tgy);
    ctx.restore();
  }
}

// An NPC's name tag under their feet, the quest marker over their head and the prompts above it
// (`top`: how tall they stand; the hero's body is 52).
// The "talk" prompt over someone, in their own colours and lettering, sized to its words.
function talkPrompt(ctx, skin, x, y, words) {
  const th = themeOf(skin);
  ctx.save();
  ctx.font = fontOf(skin, 7.5, 'body');
  const w = Math.ceil(ctx.measureText(words).width + 12);
  unmirrored(x - w / 2, y, w, 12);
  box(ctx, x - w / 2, y, w, 12, { fill: '#fffdf8', edge: th.dark, r: 6 });
  ctx.fillStyle = th.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(words, x, y + 6.5);
  ctx.restore();
}
function npcTags(ctx, world, n, npc, x, y, near, time, top = 52) {
  const up = top - 52;
  const hovered = world.hoverNpc === n.id;
  // their own tag (ui/talkskin.js): Mira's luggage tag, Kestrel's carved plaque, Pip's receipt...
  drawNameTag(ctx, skinFor(n.id), x, y + 2, npc.name, { hot: hovered });
  if (hovered && near?.id !== n.id) {
    talkPrompt(ctx, skinFor(n.id), x, y - 70 - up, 'Click to talk');
  }
  const mark = questMarker(world.char, n.id);
  if (mark) {
    const bob = Math.sin(time * 4) * 2;
    text(ctx, mark, x, y - 54 - up + bob, { size: 16, bold: true, align: 'center', color: mark === '?' ? '#7ee081' : '#ffe36b', outline: '#8f5cc4' });
  }
  if (near?.id === n.id) {
    talkPrompt(ctx, skinFor(n.id), x, y - 70 - up, '▲ Talk');
  }
}

function drawNpcs(ctx, world, cam, time) {
  const near = nearbyNpc(world);
  for (const n of world.map.npcs) {
    // (Out on a date with you, they're at your side instead.)
    if (world.date?.id === n.id) continue;
    // (Living with you now, they're on your island, not in town.)
    if (!world.map.home && world.char.livingWith === n.id) continue;
    // (Someone who keeps to the dark isn't there by day: the Masked Moth, world/nightmarket.js.)
    if (awayNow(world, n)) continue;
    // (At home, or out of town for a while: world/townlife/brain.js.)
    if (n.inside) continue;
    if (NPCS[n.id]?.drawn) {
      // (Her body is drawn earlier, drawFawnelleBody; here only her tags, at her own height.)
      const x = n.x - cam.x;
      if (!world.scene && x > -60 && x < VIEW_W + 60) npcTags(ctx, world, n, NPCS[n.id], x, npcFoot(world.map, n) - cam.y, near, time, NPCS[n.id].tall ?? 52);
      continue;
    }
    const npc = NPCS[n.id];
    const x = n.x - cam.x;
    const y = npcFoot(world.map, n) - cam.y;
    if (x < -40 || x > VIEW_W + 40) continue;
    // An NPC acting in a cutscene walks, turns and hops as the scene directs (world/director.js).
    if (n.cine) {
      const c = n.cine;
      const facing = c.facing ?? (world.body.x < n.x ? -1 : 1);
      ctx.save();
      ctx.globalAlpha = c.alpha ?? 1;
      footShadow(ctx, x, y, 12 - Math.min(6, (c.lift ?? 0) * 0.3));
      // (Tripping, they tilt about their feet, drawn at their own size: world/director.js `trip`.)
      if (c.tilt) {
        ctx.translate(x, y);
        ctx.rotate(c.tilt * facing);
        ctx.translate(-x, -y);
      }
      // (Their legs step with the ground they cover, like yours: render/animator.js.)
      const anim = animFor(`npc|${world.map.id}|${n.id}`, n.x, facing, time);
      // (A move the scene gave them, `perform`, and a face it holds on them, `look`.)
      const look = c.face ? { ...lookOf(world, npc), face: c.face } : lookOf(world, npc);
      const pose = c.move && !c.walk ? { pose: c.move.kind, progress: c.move.p, dur: c.move.dur } : { pose: c.walk ? 'walk' : c.lift ? 'jump' : 'idle' };
      drawHero(ctx, look, npc.gear ?? null, x, y - (c.lift ?? 0), { ...pose, time, seed: n.x % 97, facing, job: npc.showJob }, c.move ? null : anim);
      ctx.restore();
      continue;
    }
    // Living their day (world/townlife/brain.js): walking somewhere, sat on a seat, at the stove, fishing, dancing,
    // carrying a loaf... (Stood idle at their own post, they run their own idle routine below instead.)
    const life = n.life;
    if (life && !(life.pose === 'idle' && !life.prop && n.post != null && Math.abs(n.x - n.post) < 4)) {
      const close = near?.id === n.id && !world.scene;
      const facing = close && life.pose !== 'walk' ? (world.body.x < n.x ? -1 : 1) : life.facing ?? 1;
      const lift = life.hop ? Math.abs(Math.sin(time * 7 + n.x)) * 5 : 0;
      footShadow(ctx, x, y, 12);
      ctx.save();
      if (life.lean) {
        ctx.translate(x, y);
        ctx.rotate(life.lean);
        ctx.translate(-x, -y);
      }
      const anim = animFor(`npc|${world.map.id}|${n.id}`, n.x, facing, time);
      const look = life.face ? { ...lookOf(world, npc), face: life.face } : lookOf(world, npc);
      const hands = life.prop ? (c, f) => drawLifeProp(c, life.prop, f[0], f[1], time) : null;
      // (stood empty-handed, they wave as you walk up: the feel list's item 24)
      const wave = noticeWave(`n|${n.id}`, close, 1, time);
      drawHero(ctx, look, npc.gear ?? null, x, y - lift, { pose: life.pose ?? 'idle', progress: life.progress ?? 0, dur: life.dur ?? 0.5, time, seed: n.x % 97, facing, job: npc.showJob, ready: life.ready ?? false, onHands: hands, placeIdle: (life.pose ?? 'idle') === 'idle' && !life.prop ? wave : null }, life.pose === 'walk' ? anim : null);
      ctx.restore();
      if (world.scene) continue;
      if (life.say) drawBubble(ctx, x, y - 64, life.say, 1, null, skinFor(n.id));
      npcTags(ctx, world, n, npc, x, y, near, time);
      continue;
    }
    // Each NPC runs their own idle routine, but turns to face you while you're close.
    const r = npcRoutine(n.id, time + (n.x % 97) * 0.1);
    const close = near?.id === n.id && !world.scene;
    const sw = nightSwap(world, n, npc, time);
    // (Mid-swap: a spin, flipping every tenth of a second while the smoke is thickest.)
    const spin = sw?.k != null && sw.k > 0.15 && sw.k < 0.8 ? (Math.floor((sw.k - 0.15) / 0.1) % 2 ? -1 : 1) : 1;
    const facing = (r.facing && !close ? r.facing : world.body.x < n.x ? -1 : 1) * spin;
    const busy = r.pose && !close && sw?.k == null;
    // (they wave as you walk up, stood idle with nothing in their hands: the feel list's item 24)
    const wave = noticeWave(`n|${n.id}`, close && !world.scene, 1, time);
    const base = sw?.night ? npc.nightLook ?? lookOf(world, npc) : lookOf(world, npc);
    const look = r.face && sw?.k == null ? { ...base, face: r.face } : sw?.k != null ? { ...base, face: 'excited' } : base;
    const gear = sw?.night ? npc.nightGear : npc.gear;
    const hop = sw?.k != null ? Math.sin(Math.min(1, sw.k / 0.6) * Math.PI) * 6 : 0;
    footShadow(ctx, x, y, 12);
    // (Something they carry behind them: Shelly's shell.)
    r.back?.(ctx, x, y - (r.lift ?? 0), time, facing);
    drawHero(ctx, look, gear ?? null, x, y - (r.lift ?? 0) - hop, { pose: hop > 0.5 ? 'jump' : busy ? r.pose : 'idle', vy: -40, progress: r.progress ?? 0, dur: 0.5, time, seed: n.x % 97, facing, job: npc.showJob, rig: r.rig, onHands: r.hands, placeIdle: hop <= 0.5 && !busy && !r.hands && !r.rig && sw?.k == null ? wave : null });
    if (r.extra && sw?.k == null) r.extra(ctx, x, y - (r.lift ?? 0), time, facing);
    if (sw?.k != null) drawSwapPuff(ctx, x, y, sw.k, sw.toNight);
    // (During a cutscene, no name tags, markers or prompts: the scene has the stage.)
    if (world.scene) continue;
    if (life?.say) drawBubble(ctx, x, y - 64, life.say, 1, null, skinFor(n.id));
    npcTags(ctx, world, n, npc, x, y, near, time);
  }
}

// (`late`: only the monsters drawn over everything else just now, the Mirror Twins while time is stopped:
// render/twins/fight.js; otherwise everyone but them.)
function drawMobs(ctx, world, cam, time, late = false) {
  // (the manor's residents' disguises behind them: render/manorlurk.js)
  if (!late && world.map.dungeon === 'manor') drawLurkBack(ctx, world, cam, time);
  // (and the Hollow's minions': render/hollowlurk.js)
  if (!late && world.map.dungeon === 'hollow') drawHollowLurkBack(ctx, world, cam, time);
  for (const m of world.mobs) {
    // (A duel's other fighter is drawn as herself, render/duel.js, not as the stand-in her blows land on.)
    if (m.duel) continue;
    if (twinsLate(world, m) !== late) continue;
    // (one still waiting in its disguise is only its prop; one coming out of it is drawn as it comes)
    const lurk = lurkLook(m) ?? hollowLurkLook(m);
    if (lurk?.hide) continue;
    // (a boss waiting for its entrance isn't there yet)
    if (bossWaiting(world, m)) continue;
    const x = m.x - cam.x;
    // A monster hopping in a cutscene (world/director.js) is lifted off its feet.
    const y = m.y - cam.y - (m.cine?.lift ?? 0);
    if (x < -80 || x > VIEW_W + 80) continue;
    // Nor one wholly above or below the view (2026-12-13). The tall maps drew 21 to 25 monsters a frame with about
    // 4 in view: every one in the columns of the map over and under the screen. The margin is three times its own
    // height and 90 px more, so a hop, a hover, its size beside the hero and a camera's next step never show one
    // arriving. Never a boss, an elite, or anyone in a cutscene. Only the drawing is skipped: it lives on as before.
    const tall = (m.def.h ?? 40) * 3 + 90;
    if ((y < -tall || y > VIEW_H + tall) && !m.def.boss && !m.def.elite && !m.cine && !world.scene && !world.cine) continue;
    // In a dungeon a swing winds back, then lunges.
    const lean = m.windup > 0 ? -m.dir * 2.5 : m.lunge > 0 ? m.dir * 6 * (m.lunge / 0.18) : 0;
    // During hit-stop the monster just struck shudders in place, harder than anyone else and
    // dying away as the stop runs out (Sakurai): sideways on the ground, every which way in the air.
    // (Never a boss: full super armor, a blow only lights it up; 2026-11-29, the player: "hitting her shakes
    // her a lot, all bosses should have super armor", "bosses should never stagger".)
    const struck = world.hitstop > 0 && m.flash > 0 && !(m.def.boss && m.hp > 0);
    if (struck && !(m.stopPeak >= world.hitstop)) m.stopPeak = world.hitstop;
    if (!struck) m.stopPeak = 0;
    const amp = struck ? Math.min(2.5, 0.8 + m.stopPeak * 18) * (world.hitstop / m.stopPeak) : 0;
    const sign = Math.floor(time * 60) % 2 ? 1 : -1;
    const ang = m.air > 0 ? Math.floor(time * 60) * 2.4 : 0;
    // A boss diving into the clouds (the Whale's Dream) sinks and fades, then breaches elsewhere.
    const dive = m.mech?.diving;
    const under = dive ? Math.max(0, Math.min(1, (dive.at - world.now - 1.2) / 0.8)) : 1;
    if (under < 1) ctx.globalAlpha = under * under * (3 - 2 * under);
    // (In a cutscene the world's clock stands still; its monsters act on the scene's own.)
    const now = world.scene ? world.now + (world.cine?.clock ?? 0) : world.now;
    // Lowering on a thread in a cutscene: the thread runs up out of sight.
    if (m.cine?.thread && m.cine.lift > 1) {
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(snap(x) - 0.5, -10, 1, y - m.def.h + 10);
    }
    // Sunk into the floor in a cutscene (to rise out of it): drawn lower, cut off at the floor.
    const sink = m.cine?.sink ?? 0;
    if (sink > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 200, y - 400, 400, 400);
      ctx.clip();
    }
    // A guild bounty's elite: an aura on the ground under it (red once enraged), drawn bigger,
    // a crown over its head, its name (world/bounties.js).
    const ek = m.def.elite ? m.def.scale ?? 1 : 1;
    if (m.def.elite && m.hp > 0) eliteAura(ctx, m, x, y, time);
    if (ek !== 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(ek, ek);
      ctx.translate(-x, -y);
    }
    if (lurk) {
      ctx.save();
      ctx.globalAlpha *= lurk.a;
      ctx.translate(x, y + lurk.dy);
      if (lurk.clipY != null) {
        ctx.beginPath();
        ctx.rect(-60, lurk.clipY - lurk.dy - 200, 120, 200);
        ctx.clip();
      }
      ctx.scale(lurk.s, lurk.s);
      ctx.translate(-x, -y);
    }
    drawMonster(ctx, m, x + lean + sign * amp * Math.cos(ang), y + sink + sign * amp * Math.sin(ang) + (1 - under) * 34, time, now);
    if (lurk) ctx.restore();
    if (ek !== 1) ctx.restore();
    if (m.def.elite && m.hp > 0) eliteCrown(ctx, m, x, y - m.def.h * ek * 0.86, time);
    if (sink > 0) ctx.restore();
    ctx.globalAlpha = 1;
    if (m.big > world.now && m.hp > 0) text(ctx, '!!', x, y - m.def.h - 14 + Math.sin(time * 30) * 1.5, { size: 16, bold: true, align: 'center', color: '#ff4d6d', outline: '#ffffff' });
    // (No health bar over everyday monsters (2026-12-03, the player: "seems cluttery"); bosses
    // and elites have the plaque at the top, drawn over the world: drawBossPlaque.)
  }
  if (!late && world.map.dungeon === 'manor') drawLurkFront(ctx, world, cam, time);
  if (!late && world.map.dungeon === 'hollow') drawHollowLurkFront(ctx, world, cam, time);
}

// An elite's aura: a soft ring of light on the ground under it, breathing; red once it's enraged.
function eliteAura(ctx, m, x, y, time) {
  const c = m.enraged ? '255,90,90' : '255,210,100';
  const r = m.def.w * (m.def.scale ?? 1) * 0.7;
  ctx.save();
  ctx.globalAlpha = 0.75 + 0.2 * Math.sin(time * 3);
  const g = ctx.createRadialGradient(x, y - 2, 0, x, y - 2, r);
  g.addColorStop(0, `rgba(${c},0.8)`);
  g.addColorStop(0.7, `rgba(${c},0.35)`);
  g.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y - 2, r, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  // A ring of light spreading out from it, over and over.
  const u = (time * 0.7) % 1;
  ctx.globalAlpha = (1 - u) * 0.8;
  ctx.strokeStyle = `rgb(${c})`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(x, y - 2, r * (0.5 + u * 0.7), r * 0.28 * (0.5 + u * 0.7), 0, 0, Math.PI * 2);
  ctx.stroke();
  // A glow up its body.
  ctx.globalAlpha = 0.25;
  const b = ctx.createRadialGradient(x, y - r * 0.5, 0, x, y - r * 0.5, r * 1.1);
  b.addColorStop(0, `rgba(${c},0.6)`);
  b.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = b;
  ctx.fillRect(x - r * 1.1, y - r * 1.6, r * 2.2, r * 1.7);
  // Motes rising off it.
  for (let k = 0; k < 4; k++) {
    const u = (time * 0.6 + k / 4) % 1;
    ctx.globalAlpha = (1 - u) * 0.8;
    ctx.fillStyle = `rgb(${c})`;
    ctx.fillRect(Math.round(x + Math.sin(k * 2.1 + time) * r * 0.6), Math.round(y - 4 - u * 30), 1.6, 1.6);
  }
  ctx.restore();
}
// The elite's crown, bobbing a little over its head.
function eliteCrown(ctx, m, x, y, time) {
  const b = Math.sin(time * 2.4) * 1.2;
  ctx.fillStyle = '#ffd36b';
  ctx.beginPath();
  ctx.moveTo(x - 7, y + b);
  for (const [dx, dy] of [[-7, -6], [-3.5, -2.5], [0, -8], [3.5, -2.5], [7, -6], [7, 0]]) ctx.lineTo(x + dx, y + dy + b);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = m.enraged ? '#ff5a5a' : '#ff8ac0';
  ctx.fillRect(Math.round(x - 1), Math.round(y - 4 + b), 2, 2);
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(Math.round(x - 6), Math.round(y - 1 + b), 12, 1);
}


export function drawWorld(ctx, world, viewCam, time) {
  const b = world.body;
  // (A windy day in the garden: the scene's one breeze blows harder there, nowhere else.)
  const gw = world.map?.garden && !world.map.indoor ? world.gardenWeather : null;
  WEATHER_WIND.boost = gw?.kind === 'wind' ? gw.k : 0;
  // The rim light on every figure takes the map's light and the hour (the hero redraw's light pass).
  setLight(rimLightOf(world.map, gameHour((world.dayClock ?? (() => new Date()))())));
  const dt = feel.last === null ? 0 : Math.min(0.1, Math.max(0, time - feel.last));
  feel.last = time;
  if (feel.world !== world || feel.mapId !== world.map.id) {
    feel.enteredAt = time;
    feel.fx = createParticles();
    if (feel.world !== world) feel.anim = createAnim();
    feel.world = world;
    feel.mapId = world.map.id;
    // (Through a doorway the wipe's cover goes up first, below.)
    feel.cover = world.doorWipe ? 3 : 0;
  }
  // A doorway's cover goes up before the new place is drawn (2026-12-13). A place's first drawing builds its
  // pictures, a quarter to a third of a second on a first visit: it used to happen with the old place still on
  // screen, frozen, and the wipe's clock ran through it, so the wipe was half open when it first showed. Now one
  // frame of the wipe's flat colour comes first, the building happens behind it, and the wipe's clock starts on the
  // first quick frame after: it always opens whole, from the start.
  if (feel.cover > 0) {
    if (!world.doorWipe) feel.cover = 0;
    else {
      feel.enteredAt = time;
      if (feel.cover-- === 3) {
        world.doorWipe.colors ??= wipeColors(world.map);
        ctx.fillStyle = world.doorWipe.colors[0];
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        return;
      }
    }
  }
  absorbJuice(feel.fx, world);
  // (In a duel, the other fighter's blows land on you: their sparks and kicks too, world/duel.js.)
  if (world.duelFoe) absorbJuice(feel.fx, world.duelFoe);
  // Endgame weapons leave elemental footsteps and wrap their wielder in sparkles.
  const element = settings.weaponEffects && world.char.equipment.weapon ? ITEMS[world.char.equipment.weapon.id].element : null;
  // (The try-out `groundSteps`, core/tryouts.js: what's underfoot kicks up its own puff and bits instead.)
  // (Wading counts as water: feet under a pond's surface, as in Petal Meadow's lily pond.)
  const wading = () => (world.map.water ?? []).some((w) => b.x >= w.x1 && b.x <= w.x2 && b.y >= w.y - 1);
  const kick = TRY.groundSteps && !world.riding ? (b.swimming || b.surface?.water || wading() ? 'water' : groundOf(world)) : null;
  // (Footprints: the feel switch `footprints`, item 11. Wet ones for a few steps after she leaves the water.)
  const wet = TRY.footprints && !world.riding && (b.swimming || b.surface?.water || wading());
  if (wet) feel.wetSteps = 6;
  for (const e of stepAnim(feel.anim, b, dt)) {
    if (TRY.footprints && !world.riding && e !== 'jump' && b.onGround) leavePrint(world, b, e, wet);
    if (e === 'land' && feel.anim.landBig && !world.riding) bigLanding(feel.fx, b.x, b.y, kick ?? groundOf(world));
    if (kick) {
      groundKick(feel.fx, kick, e === 'step' ? b.x - b.facing * 6 : b.x, b.y, e, e === 'step' ? -b.facing : 0, e === 'land' && (feel.anim.land ?? 0) >= 0.14);
      if (element && e === 'step') elementStep(feel.fx, b.x - b.facing * 4, b.y, element, b.facing);
      if (element && e === 'land') for (const dx of [-6, 0, 6]) elementStep(feel.fx, b.x + dx, b.y, element, Math.sign(dx) || 1);
      continue;
    }
    if (e === 'step') {
      dust(feel.fx, b.x - b.facing * 6, b.y, 1, -b.facing);
      if (element) elementStep(feel.fx, b.x - b.facing * 4, b.y, element, b.facing);
    }
    if (e === 'land') {
      landing(feel.fx, b.x, b.y, (feel.anim.land ?? 0) >= 0.14);
      if (element) for (const dx of [-6, 0, 6]) elementStep(feel.fx, b.x + dx, b.y, element, Math.sign(dx) || 1);
    }
    if (e === 'jump') dust(feel.fx, b.x, b.y, 3);
  }
  if (element && !world.dead) elementAura(feel.fx, b.x, b.y, element, dt);
  if (TRY.joyMoments) joyMoments(world, b);
  // (A duel's other fighter carries her weapon's sparkles too.)
  const foe = world.duelFoe;
  const foeEl = foe && settings.weaponEffects && foe.char.equipment.weapon ? ITEMS[foe.char.equipment.weapon.id].element : null;
  if (foeEl) elementAura(feel.fx, foe.body.x, foe.body.y, foeEl, dt);
  // The beats of a life skill: sparks off the rock, chips, leaves, fluff, steam, splashes.
  lifeBeats(feel.fx, world);
  // (And the other players' at theirs, the ones in view.)
  if (world.bots) botLifeBeats(feel.fx, world, [...botsIn(world.bots, world.map.id), ...bodiedIn(world.bots, world.map.id)].filter((x) => x.life && Math.abs((x.body?.x ?? x.x) - viewCam.x - VIEW_W / 2) < VIEW_W), time);
  updateParticles(feel.fx, dt, world, viewCam, VIEW_W, VIEW_H);
  // Screen shake (and a cutscene's quake, updateCamera's `quake`).
  // (Never in a duel, 2026-12-04, the player: "no screen shake slowdown or darkening the screen".)
  const [sx, sy] = world.duel ? [0, 0] : shakeOffset(feel.fx, time);
  const ox = sx + (viewCam.quake?.[0] ?? 0);
  const oy = sy + (viewCam.quake?.[1] ?? 0);
  // The camera sits on whole screen pixels: between them, every thin line (grass blades, the
  // spikes along a lip, outlines) was drawn half in two pixels and flickered as it slid across them
  // while you walked. On the pixel grid the whole scene steps together, crisp, every frame.
  // (In the Mochi Show's close shots, on the zoomed screen's pixels: render/show.js.)
  // (And a duel's camera, which pushes in on the pair: tools/zz-duel.html. And the action camera's.)
  const zs = world.show || world.sumo || world.cine || world.duel || viewCam.action ? (viewCam.zoom ?? 1) : 1;
  const cam = { x: snap(viewCam.x * zs) / zs, y: snap(viewCam.y * zs) / zs };
  // (For the stage pages' frame grabs: where the view sits this frame.)
  if (typeof window !== 'undefined') window.__sceneCam = { x: cam.x, y: cam.y, zoom: zs };
  // The shake moves the whole scene as one, its far backdrops too (2026-11-22). It used to be added
  // to the camera, which only the world's own layers follow: the stage, its props and everyone on it
  // rattled while a sky or backdrop fixed to the screen stood still behind them, and in every fight
  // the scenery seemed to flicker. The edge it uncovers is filled from the row beside it.
  const shx = snap(ox * zs) / zs;
  const shy = snap(oy * zs) / zs;
  feel.shake = [shx, shy];
  // A race's closer camera (updateCamera): the whole scene drawn larger. (Anything a race draws in
  // screen space finds the unzoomed screen in `world.race.screenT`.)
  const zoom = (world.race || world.show || world.sumo || world.cine || world.duel || viewCam.action) && (viewCam.zoom ?? 1) !== 1 ? viewCam.zoom : 1;
  if (world.race) world.race.screenT = ctx.getTransform();
  if (world.show) world.show.zoom = zoom;
  if (world.sumo) world.sumo.zoom = zoom;
  ctx.save();
  if (zoom !== 1) ctx.scale(zoom, zoom);
  if (shx || shy) ctx.translate(-shx, -shy);
  try {
    drawWorldLayers(ctx, world, cam, time, b, zoom);
  } finally {
    ctx.restore();
  }
  if (shx || shy) fillShakeEdges(ctx, shx * zoom, shy * zoom);
  // (The Mochi Show's words and confetti: on the screen itself, over everything, crisp.)
  if (world.show) drawShowScreen(ctx, world.show, cam, time);
  if (world.sumo) drawSumoScreen(ctx, world.sumo, cam, time);
  drawDoorWipe(ctx, world, cam, time);
}

// Through a painted doorway (a portal's `wipe`: the colours of where it leads), the new place opens up from
// where you stand: a soft circle widening out of a wash of the destination's colours, eased, about 0.7 s.
// (Since 2026-12-13, the feel plan's item 4, every exit wipes. One with no colours of its own takes the place's:
// the pair another doorway into it already wipes in (that place's approved colours), else its sky's middle and foot:
// the top of a night sky is a deep indigo, a heavy flat wash for a whole beat.)
const WIPE_SECS = 0.7;
const WIPE_INTO = new Map();
function wipeColors(map) {
  if (WIPE_INTO.has(map.id)) return WIPE_INTO.get(map.id);
  let pair = null;
  for (const m of Object.values(MAPS)) if ((pair = (m.portals ?? []).find((p) => p.to === map.id && p.wipe)?.wipe)) break;
  const sky = map.look?.sky ?? THEMES[map.theme]?.sky;
  pair ??= sky?.length ? [sky[Math.floor((sky.length - 1) / 2)], sky[sky.length - 1]] : ['#ffe4c8', '#fff6ea'];
  WIPE_INTO.set(map.id, pair);
  return pair;
}
function drawDoorWipe(ctx, world, cam, time) {
  const w = world.doorWipe;
  if (!w) return;
  w.colors ??= wipeColors(world.map);
  const u = (time - (feel.enteredAt ?? time)) / WIPE_SECS;
  if (u >= 1) {
    world.doorWipe = null;
    return;
  }
  const e = u * u * (3 - 2 * u);
  const px = world.body.x - cam.x;
  const py = world.body.y - 28 - cam.y;
  const R = Math.hypot(VIEW_W, VIEW_H) * 1.05;
  const r = e * R;
  const [c0, c1] = w.colors;
  ctx.save();
  const g = ctx.createRadialGradient(px, py, Math.max(0, r - 40), px, py, r + 2);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.6, c1);
  g.addColorStop(1, c0);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.rect(0, 0, VIEW_W, VIEW_H);
  ctx.arc(px, py, r, 0, Math.PI * 2, true);
  ctx.fill('evenodd');
  ctx.restore();
}

// The strip of screen a shake uncovers (the scene moved by (dx, dy) world pixels, drawn at the
// context's own scale), filled by stretching the row or column of pixels next to it, so the edge of
// the view never shows a gap or last frame's picture.
function fillShakeEdges(ctx, dx, dy) {
  const T = ctx.getTransform();
  const x0 = Math.round(T.e);
  const y0 = Math.round(T.f);
  const W = Math.round(VIEW_W * T.a);
  const H = Math.round(VIEW_H * T.d);
  const mx = Math.round(dx * T.a);
  const my = Math.round(dy * T.d);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  const c = ctx.canvas;
  // (The scene moved left by mx: the right edge is bare; moved right: the left edge.)
  if (mx > 0 && mx < W) ctx.drawImage(c, x0 + W - mx - 1, y0, 1, H, x0 + W - mx, y0, mx, H);
  else if (mx < 0 && -mx < W) ctx.drawImage(c, x0 - mx, y0, 1, H, x0, y0, -mx, H);
  if (my > 0 && my < H) ctx.drawImage(c, x0, y0 + H - my - 1, W, 1, x0, y0 + H - my, W, my);
  else if (my < 0 && -my < H) ctx.drawImage(c, x0, y0 - my, W, 1, x0, y0, W, -my);
  ctx.restore();
}
// Draws `fn` still on the screen while the scene shakes (a callout, a fade over the whole view).
function steady(ctx, fn) {
  const [x, y] = feel.shake ?? [0, 0];
  if (!x && !y) return fn();
  ctx.save();
  ctx.translate(x, y);
  try {
    fn();
  } finally {
    ctx.restore();
  }
}

// Everything in the world, back to front, at the camera `cam` (drawWorld).
// Never lose her behind scenery (the try-out `seeThrough`, core/tryouts.js; the feel plan's item 5, 2026-12-13): a tree's
// crown or a front bush that hides her shows her through it, softly, as a pale see-through of herself. She's drawn on a
// small layer of her own (`heroLayer`, the box round her), put on the screen as ever; then, after the scenery in front,
// that scenery is drawn again on a second small layer as a stencil, and only the part of her it covers comes through,
// at half strength. Where nothing hides her, nothing changes. (2026-12-13: no place in the game was found where scenery
// actually hides her; the front layers of the remade maps keep clear of the walkers. Kept off for the player's word.)
const PEEK = { w: 220, h: 200, up: 150, show: 0.5 };
const peekCanvases = [];
function peekCanvas(i, w, h) {
  let c = peekCanvases[i];
  if (!c) c = peekCanvases[i] = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  g.clearRect(0, 0, w, h);
  return g;
}
function heroLayer(ctx, hx, hy) {
  const T = ctx.getTransform();
  const k = Math.hypot(T.a, T.b);
  const x = hx - PEEK.w / 2;
  const y = hy - PEEK.up;
  const g = peekCanvas(0, Math.ceil(PEEK.w * k), Math.ceil(PEEK.h * k));
  g.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
  g.setTransform(k, 0, 0, k, -x * k, -y * k);
  return { canvas: g.canvas, ctx: g, x, y, k };
}
function drawPeek(ctx, world, cam, viewW, viewH, time, p) {
  const g = peekCanvas(1, p.canvas.width, p.canvas.height);
  g.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
  g.setTransform(p.k, 0, 0, p.k, -p.x * p.k, -p.y * p.k);
  drawSceneFront(g, world.map, cam, viewW, viewH, time);
  // (From her waist up only: water over her legs as she wades is meant to hide them.)
  g.clearRect(p.x, p.y + PEEK.up - 16, PEEK.w, PEEK.h);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.drawImage(p.canvas, 0, 0);
  g.globalCompositeOperation = 'source-over';
  ctx.save();
  ctx.globalAlpha *= PEEK.show;
  ctx.drawImage(g.canvas, 0, 0, g.canvas.width, g.canvas.height, p.x, p.y, PEEK.w, PEEK.h);
  ctx.restore();
}

function drawWorldLayers(ctx, world, cam, time, b, zoom = 1) {
  // (Zoomed in, the scenery is laid out for the smaller piece of the world in view, so its planes
  // sit where they would on a screen that size.)
  const viewW = VIEW_W / zoom;
  // (How wide the view is in the world, for a map's own art: the pond's moon sits under the sky's.)
  world.map.viewW = viewW;
  const viewH = VIEW_H / zoom;
  const nearPortal = world.map.portals.find((p) => !p.hidden && Math.abs(p.x - b.x) < 22 && Math.abs(p.y - b.y) < 6);
  // The portal on your guided route, if you're following one.
  const routePortal = world.route ? nextStep(world.map.id, world.route.to)?.portal : null;
  lapStart();
  setBumper(world.riding || world.dead ? null : world.body);
  drawSceneBack(ctx, world.map, cam, viewW, viewH, time, nearPortal?.id, () => drawStreet(ctx, world.map, cam, viewW, time, { wind: world.char.windBack && !world.windHold, name: world.char.name, hiding: world.escort?.phase === 'hiding' ? world.escort : null, x: world.body.x, y: world.body.y, rope: Boolean(world.body.rope), mobs: world.mobs, breezeBack: breezeFelt(world), gladeSings: world.char.quests?.story_3_2?.state === 'done', bowerOpen: Boolean(world.char.quests?.story_3_2), tailHome: world.char.quests?.yuzu_loved?.state === 'done', alderCalm: world.char.quests?.story_2_2?.state === 'done', shieldHung: world.char.quests?.brann_howl?.state === 'done', coresLit: world.char.quests?.tora_cores?.state === 'done', starHome: world.char.quests?.lumen_home?.state === 'done', capeHome: world.char.quests?.nim_cape?.state === 'done', shrineLit: world.char.quests?.story_4_2?.state === 'done', bellsHung: world.char.quests?.elowen_foxfire?.state === 'done', sanctumOpen: Boolean(world.char.quests?.story_4_3), kettleAwake: world.char.quests?.tea_grandkettle?.state === 'done', caveDark: Boolean(world.char.quests?.story_7_1) && world.char.quests?.story_7_2?.state !== 'done', nightLit: world.char.quests?.story_7_2?.state === 'done', springsCold: Boolean(world.char.quests?.story_5_1) && world.char.quests?.story_5_3?.state !== 'done', spaOpen: world.char.quests?.marlo_spa?.state === 'done', grottoOpen: Boolean(world.char.quests?.story_5_3), terraceOpen: Boolean(world.char.quests?.story_6_3), whaleAwake: world.char.quests?.story_whale?.state === 'done', whaleLamp: world.char.quests?.nimbus_voyage?.state === 'done', netHung: world.char.quests?.celeste_dreamer?.state === 'done', rowanDone: world.char.quests?.rowan_watch?.state === 'done' }), routePortal?.id);
  lap('back');
  // The Dream Theatre's set pieces, behind everyone (render/theatre.js).
  if (world.dungeon && !world.cine?.home) drawTheatreSet(ctx, world, cam, time);
  if (world.dungeon && !world.cine?.home) drawWhaleSet(ctx, world, cam, time);
  if (world.map.trial && !world.cine?.home) drawTrialSet(ctx, world, cam, time);
  // Water to wade into, behind everyone (render/water.js).
  drawWaterBack(ctx, world.map, cam, VIEW_W, time);
  // Your furniture (or the friend's whose island you're visiting: world/decor.js), behind everyone.
  if (world.map.home) {
    const owner = world.map.guestOf ?? world.char;
    drawFurniture(ctx, world.map, owner.home?.placed, cam, VIEW_W, time, owner);
  }
  // (And out in a Mochi Garden, the garden's own pieces - a friend's too, when you're visiting.)
  if (world.map.garden && !world.map.indoor) {
    const owner = world.map.guestOf ?? world.char;
    drawFurniture(ctx, world.map, owner.garden?.placed, cam, VIEW_W, time, owner);
  }
  // Levers, plates, signs and bridges made in the studio (render/gadgets.js): over the room's own art, under the people.
  drawGadgets(ctx, world, cam, time);
  drawFawnelleBody(ctx, world, cam, time);
  drawTownsfolk(ctx, world.map, cam, VIEW_W, time, botsIn(world.bots, world.map.id), world.hoverBot, world.body);
  drawNpcs(ctx, world, cam, time);
  // A cutscene's own cast: Hayate, the Mochi, a crown on its way (render/cast.js).
  drawCast(ctx, world, cam, time);
  // The little Mochi you're bringing home (render/escort.js).
  drawEscort(ctx, world, cam, time);
  lap('people');
  drawWarnings(ctx, world, cam, time);
  if (TRY.footprints) drawPrints(ctx, world, cam);
  drawGroundFx(ctx, world, cam, time);
  if (world.duelFoe) drawGroundFx(ctx, world.duelFoe, cam, time);
  // (Not while a scene has stepped over to a set, like the Queen's bedchamber: world/cast.js.)
  const inRun = world.dungeon && !world.cine?.home;
  if (inRun) drawDungeonBack(ctx, world, cam, time);
  if (inRun) drawHollowBack(ctx, world, cam, time);
  if (inRun) drawManorBack(ctx, world, cam, time);
  if (inRun) drawAquaBack(ctx, world, cam, time);
  if (inRun) drawCarnivalBack(ctx, world, cam, time);
  if (inRun) drawObsBack(ctx, world, cam, time);
  if (inRun) drawVolcanoBack(ctx, world, cam, time);
  if (inRun) drawTheatreBack(ctx, world, cam, time);
  if (inRun) drawWhaleBack(ctx, world, cam, time);
  // Two-person boss mechanics and a defend quest's calm stone (render/coop.js).
  drawCoopBack(ctx, world, cam, time);
  // Fishing spots by the water.
  drawSpots(ctx, world, cam, time);
  // Gathering and mining spots.
  drawNodes(ctx, world, cam, time);
  // A calm map's spirit (world/calm.js).
  drawSpirit(ctx, world, cam, time);
  // A queen's moves about to land.
  drawZonesBack(ctx, world, cam, time);
  drawDrops(ctx, world, cam, time);
  // A mount hiding on the map until it's found (its `finds`): it idles there, a sparkle over it.
  for (const f of world.map.finds ?? []) {
    if (!f.mount || world.char.mounts?.includes(f.mount)) continue;
    const fx = f.x - cam.x;
    if (fx < -60 || fx > VIEW_W + 60) continue;
    drawMount(ctx, f, f.mount, fx, f.y - cam.y, time, { facing: -1 });
    const tw = (Math.sin(time * 3 + f.x) + 1) / 2;
    ctx.save();
    ctx.globalAlpha = 0.5 + tw * 0.5;
    ctx.fillStyle = '#fff6c0';
    ctx.translate(fx + 6, f.y - cam.y - 34 - tw * 3);
    ctx.rotate(time);
    ctx.fillRect(-0.8, -3.5, 1.6, 7);
    ctx.fillRect(-3.5, -0.8, 7, 1.6);
    ctx.restore();
  }
  drawMobs(ctx, world, cam, time);
  lap('mobs');
  // A Beastmaster's wolf and bear walk behind her; her hawk flies over her (drawn after her).
  drawPets(ctx, world, cam, time, 'back');

  drawParty(ctx, bodiedIn(world.bots, world.map.id), cam, VIEW_W, time, world.hoverBot, drawFighter);
  // Friends in your online room.
  drawGhosts(ctx, world, cam, VIEW_W, time);
  // In a duel: the other fighter (render/duel.js).
  if (world.duelFoe) drawDuelFoe(ctx, world.duelFoe, cam, time, playerPose, feel.fx);
  lap('party');

  const p = playerPose(world);
  let peek = null;
  // Blink while recovering from a hit, but not through a move's own untouchable stretch (dashes,
  // dodges, finishers): that should read as power, not as being hurt.
  const blink = world.invuln > 0 && !world.pose && Math.floor(time * 16) % 2 === 0;
  if (b.onGround && !(world.reel && (world.reel.kind === 'down' || world.reel.kind === 'ko'))) footShadow(ctx, b.x - cam.x, b.y - cam.y, 13, slopeAt(b.surface, b.x));
  else if (TRY.airShadow && !b.onGround && !b.rope && !b.swimming && !world.riding && !world.dead) airShadow(ctx, world, b, cam);
  // A chat emoticon shows on the face for a few seconds.
  const look = world.emote ? { ...world.char.appearance, face: world.emote.face } : world.char.appearance;
  const hx = snap(b.x - cam.x);
  const hy = snap(b.y - cam.y);
  // After fighting (attacking or getting hit) the hero stays in a bouncy ready stance for a few
  // seconds before relaxing.
  // (In a duel always: a fighter stands on guard the whole fight, 2026-12-03.)
  const wasReady = Boolean(world.duel) || (!world.map.isTown && world.now - (feel.lastFight ?? -99) < 4);
  // A move remembers whether she was on guard as it began (`home`): it starts from, and ends on,
  // the guard if so, the shoulder if not (render/moves.js WR_W), so it flows on from the stance it
  // came out of and back into the one she's in. (Carried on to lastPose and the next move's `from`.)
  if (world.pose && world.pose.home == null) world.pose.home = wasReady;
  if ((world.pose && !LIFE_POSES.has(world.pose.kind)) || world.attackTimer > 0 || world.invuln > 0.6) feel.lastFight = world.now;
  const ready = Boolean(world.duel) || (!world.map.isTown && world.now - (feel.lastFight ?? -99) < 4);
  const low = !world.map.isTown && world.char.hp < (world.stats?.maxHp ?? 1) * 0.3;
  // (Hidden in her own smoke through Grand Illusion, between vanishing and coming back for her bow.)
  // (And through a stage vanish, the Trickster's Vanishing Act, from one puff of smoke to the next.)
  // (And a streak of lightning through the Mage's Thunder Blink, world/tblink.js.)
  const hidden = (world.illusion && world.now > world.illusion.since + 0.25 && world.now < world.illusion.until - 0.2) || (world.vanish && world.now > world.vanish.since && world.now < world.vanish.until) || tblinkHidden(world);
  const heroState = { ...p, noWeapon: Boolean(world.boomer?.away || world.twin?.away), time, facing: b.facing, hurt: world.invuln > 0.6 && !world.pose, alpha: world.dead ? 0.5 : hidden ? 0 : blink ? 0.45 : 1, job: world.char.job, ready, low, urgent: true, moment: TRY.faceActs ? faceMoment(world) : null, lookAt: TRY.lookAt ? eyesOn(world) : null, victory: TRY.victory ? victoryOf(world, p) : null, placeIdle: waveBack(time, p) ?? (TRY.placeIdles ? placeIdleOf(world, p) : null) };
  if (TRY.mochiCopies) mochiCopies(world, heroState);
  // At her life skills: the find held up in her hand, and where the rod's tip is for the line.
  if (LIFE_POSES.has(p.pose)) {
    heroState.onHands = holdFind(lifeFind(world));
    heroState.onTool = onRodTip;
  }
  clearRodTip();
  const buffs = world.dead ? {} : world.char.buffs;
  drawBuffEffects(ctx, buffs, 'back', hx, hy, time, world.now, b.facing);
  const gear = wornGear(world.char);
  drawBuffClones(ctx, buffs, look, gear, hx, hy, heroState, time);
  // A dash with a dagger or gloves leaves violet afterimages along the way, fading fast.
  drawAfterimages(ctx, world, look, gear, cam, heroState, time);
  // The Tempest's red afterimage: a copy of him a step behind, playing the swing again a beat
  // after he does, fading as it ends.
  // The Thief's shadows, called onto them by her Z string (world/melee.js callShadow).
  // (Seen while she herself is hidden: Flash Storm's shadows are all there is of her then.)
  if (world.shadows?.length) drawShadows(ctx, world, look, gear, cam, { ...heroState, alpha: world.dead ? 0.5 : 1 });
  // Knocked out: the same fall as a downed party member (up and back, a bounce, lying with a ghost).
  if (world.dead) {
    if (feel.fellAt === undefined) feel.fellAt = time;
    const since = time - feel.fellAt;
    if (since >= 0.34 && !feel.fellDust) {
      feel.fellDust = true;
      dust(feel.fx, b.x - b.facing * 7, b.y, 4);
    }
    drawFallen(ctx, look, gear, hx, hy, { ...heroState, alpha: 0.85 }, since);
  } else {
    feel.fellAt = undefined;
    feel.fellDust = false;
    drawFoxWheel(ctx, world, hx, hy, time, 'back');
    // On a date: your sweetheart beside you, walking (or on a Puff Bun on a ride) (world/dates.js).
    if (world.date) drawDateBuddy(ctx, world, cam, time);
    // Riding: the mount with the hero in its seat (render/mounts.js). On a rope the gecko clings
    // to it head up behind the climbing hero; the other mounts are stowed while you climb.
    const ride = world.riding;
    // (The try-out `seeThrough`: she's drawn on a layer of her own first, kept for after the scenery in front.)
    peek = TRY.seeThrough && !hidden ? heroLayer(ctx, hx, hy) : null;
    const hc = peek?.ctx ?? ctx;
    if (ride && !ride.stowed && !b.rope) drawMount(hc, world, ride.id, hx, hy, world.now, rideMotion(world), { look });
    else {
      if (ride && b.rope && !ride.stowed) {
        hc.save();
        hc.translate(hx, hy - 18);
        hc.rotate(-Math.PI / 2);
        drawMount(hc, world, ride.id, 0, 18, world.now, rideMotion(world));
        hc.restore();
      }
      // (Spinning so fast she's a blur, the Thief's Whirl Dance: render/whirl-blur.js smears her
      // last few frames behind her, as strong as she's fast, world/whirldance.js.)
      const whirl = wdanceSpinning(world);
      // (Reeling from a duel's blow: render/duel.js.)
      if (!(world.duel && drawReel(hc, world, look, gear, hx, hy, heroState, feel.anim))) {
        if (whirl > 0.15) drawWhirled(hc, hx, hy, whirl, world.now, (c) => drawHero(c, look, gear, hx, hy, heroState, feel.anim));
        else drawHero(hc, look, gear, hx, hy, heroState, feel.anim);
      }
    }
    if (peek) ctx.drawImage(peek.canvas, 0, 0, peek.canvas.width, peek.canvas.height, peek.x, peek.y, PEEK.w, PEEK.h);
    // A low plant she's kneeling at, in front of her hands.
    drawNodesFront(ctx, world, cam, time);
    drawFoxWheel(ctx, world, hx, hy, time, 'front');
    // The rod and line while you fish (and the Fish / Cook hints).
    drawFishing(ctx, world, cam, time, hx, hy);
    drawPets(ctx, world, cam, time, 'front');
  }
  drawBuffEffects(ctx, buffs, 'front', hx, hy, time, world.now, b.facing);
  drawSupport(ctx, buffs, hx, hy, time, world.now);
  // ...and its skin over the legs of anyone in it, with ripples round them.
  if (world.map.water) drawWaterFront(ctx, world.map, cam, VIEW_W, time, [b, ...bodiedIn(world.bots, world.map.id).map((x) => x.body).filter(Boolean)]);
  // Lantern Lagoon: the near side of the whale's ribs, and its still water's look at everybody (render/lanternlagoon/).
  drawLanternOver(ctx, world.map, cam, viewW, time);
  // Your own name tag, like everyone else's; click it (or you) to see your profile.
  // (Not on a duel's film, where the bars name them both: `noTag`, tools/zz-duel.html.)
  // (Gone with her while she's hidden: a vanish, a blink.)
  if (!world.dead && !world.noTag && !hidden) {
    ctx.font = '800 7px Nunito, "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    const label = world.char.name;
    const w = ctx.measureText(label).width + 10;
    const hot = world.hoverSelf;
    ctx.save();
    ctx.globalAlpha *= tagFade(hx, hy);
    // (A capsule name-tag skin dresses it: data/cosmetics.js.)
    const tagSkin = usingSkin(world.char, 'tag');
    if (tagSkin) drawSkinTag(ctx, tagSkin, hx, hy + 2, label, time, hot);
    else {
      box(ctx, hx - w / 2, hy + 2, w, 10, { fill: hot ? COLORS.accent : 'rgba(255,143,193,0.85)', edge: '#ffffff', r: 5, width: 1 });
      text(ctx, label, hx, hy + 9.5, { size: 7, bold: true, align: 'center', color: '#ffffff' });
    }
    // Your title under it, if you wear one (earned in the story: core/quests.js).
    if (world.char.title) text(ctx, world.char.title, hx, hy + 19, { size: 6, bold: true, align: 'center', color: '#ffe9a8', shadow: true });
    ctx.restore();
    // Your guild, like everyone else's, under that.
  }

  // HD: light and color over the world, then effects on a glowing layer.
  const hd = gfx.hd;
  // Light gathers around you and the portals.
  const lights = [{ x: hx, y: hy - 22, r: 96 }];
  // (In a duel round the other fighter too: the light falls on both alike.)
  if (world.duelFoe) lights.push({ x: world.duelFoe.body.x - cam.x, y: world.duelFoe.body.y - 22 - cam.y, r: 96 });
  for (const pt of world.map.portals) if (!pt.hidden) lights.push({ x: pt.x - cam.x, y: pt.y - 26 - cam.y, r: 56, k: 0.8, c: '#e6dcff' });
  // (a dressed room's own lamps and candles lift the shade round them too: render/roomsheet.js)
  lights.push(...roomLightHoles(world.map, cam));
  // A soured map's colours fade.
  lap('hero');
  drawSoured(ctx, world, VIEW_W, VIEW_H);
  if (hd && !gfx.noLight) drawLighting(ctx, world.map, cam, VIEW_W, VIEW_H, time, lights);
  // The hour's colour over everything outdoors: dawn, golden hour, dusk, night (render/post.js).
  if (!indoors(world.map) && !world.map.dusk) drawTimeTint(ctx, VIEW_W, VIEW_H, (world.map.clockMin ?? 720) / 60, world.map.night ?? 0);
  // Night: the map's lamps light up too.
  if (world.map.night > 0) {
    // (where a lamplighter does the rounds, only the lamps they've lit: world/townlife/brain.js)
    const lit = world.town?.lit;
    for (const l of world.map.lamps ?? []) if (!lit || l.always || world.town.lampsLit || [...lit].some((x) => Math.abs(x - l.x) < 30)) lights.push({ x: l.x - cam.x, y: l.y - cam.y, r: 80, c: l.c });
    // (Each monster on screen lifts a little of the dusk round itself, so a dark one still reads on
    // a dark map: 2026-11-19, the Kettle Tanuki, Moss Owlet and Root Imp vanished at night.)
    for (const m of world.mobs) {
      if (m.hp <= 0) continue;
      const mx = m.x - cam.x;
      const h = m.def.h ?? 40;
      if (mx < -h || mx > VIEW_W + h) continue;
      lights.push({ x: mx, y: m.y - (m.air ?? 0) - h * 0.5 - cam.y, r: Math.max(24, Math.min(80, h * 0.8)), hole: 0.55, glow: false });
    }
    lights.push(...fireflyLights(world.map, cam, VIEW_W, VIEW_H, time));
    // (a painted sky's own moon, in the view's coordinates: the shade is drawn over it, and dulled it to grey)
    if (world.map.skyLights) lights.push(...world.map.skyLights);
    drawNight(ctx, VIEW_W, VIEW_H, world.map.night, lights);
  }
  // The nearest drifting petals, in front of everyone (and of the light, being between it and the
  // camera), but under the effects.
  lap('light');
  drawSceneFront(ctx, world.map, cam, viewW, viewH, time);
  // (petals and snow settling, over the front layer: drawn with the people they were hidden under the ground's own
  // front edge)
  if (TRY.settle) drawSettling(ctx, world, cam);
  if (peek) drawPeek(ctx, world, cam, viewW, viewH, time, peek);
  lap('front');
  if (inRun) {
    drawHollowFront(ctx, world, cam, time, zoom);
    drawManorFront(ctx, world, cam, time);
    // (the Mirror Twins: the stopped world, then the twins over it in full colour, then their mirrors'
    // flash, the bond and the frozen marks)
    drawTwinsUnder(ctx, world, cam, time, VIEW_W, VIEW_H);
    drawMobs(ctx, world, cam, time, true);
    drawTwinsOver(ctx, world, cam, time);
    drawAquaFront(ctx, world, cam, time);
    drawCarnivalFront(ctx, world, cam, time);
    drawObsFront(ctx, world, cam, time);
    drawVolcanoFront(ctx, world, cam, time);
    drawTheatreFront(ctx, world, cam, time);
    drawWhaleFront(ctx, world, cam, time);
    // The dark rooms: light only where the group and the glowcaps are.
    drawDarkness(ctx, world, cam, time);
  }
  const drawFx = (g) => {
    drawTeamOverlay(g, world, cam, time);
    drawEffects(g, world, cam, time);
    if (world.duelFoe) drawEffects(g, world.duelFoe, cam, time);
    if (inRun) drawDungeonFront(g, world, cam, time);
    drawCoopFront(g, world, cam, time);
    drawZonesFront(g, world, cam, time);
    drawParticles(g, feel.fx, cam, time);
  };
  // (The glow pass only when something could glow: with no effects, sparks, dungeon, boss
  // mechanics, team link or zones on screen it drew nothing, read its pixels back and blurred them
  // anyway, every frame.)
  const glowy = world.fx.length || feel.fx.list.length || world.dungeon || world.team || world.zones?.length || coopBosses(world).length;
  if (hd && !gfx.noGlow && glowy) drawGlowing(ctx, drawFx);
  else drawFx(ctx);
  lap('fx');
  // (No damage numbers in a duel: the combat remake from the pro footage, 2026-12-03. Not one of the
  // four fighting games shows any; the hit itself, the freeze and the health bar tell it.)
  if (settings.damageNumbers && !world.duelFoe) drawNumbers(ctx, world, cam, { w: viewW, h: viewH });
  // (a boss's reaction to her dodge, over its head: world/bossreact.js, the feel list's item 29)
  if (TRY.bossReacts) drawBossReacts(ctx, world, cam);
  // (The boss plaque and a callout sit on the screen, not in the scene: they hold still through a
  // shake. The plaque: render/fightui.js.)
  // (Both laid out in the interface's 640 x 360 frame: drawn in it, so they line up with its middle at any screen
  // shape, ui/uisize.js. The plaque's box, for the HUD check: its name, bar and cast bar.)
  // (Under the HUD's pieces at the top, as the player's card and the clock beside it on a phone: where the layout
  // placed them, ui/layout.js, since the HUD is drawn after the world.)
  const plaque = { x: 176, y: 48, w: 310, h: 46 };
  const tops = [placed('player'), world.dungeon ? null : placed('clock')].filter(Boolean).map((b) => ({ ...b, x: b.x + UI_FRAME.ox, y: b.y + UI_FRAME.oy }));
  const down = stepDown(plaque, tops);
  steady(ctx, () => atFrame(ctx, () => {
    ctx.translate(0, down);
    if (drewAnything(ctx, () => drawBossPlaque(ctx, world, cam, time))) hudBox('boss', { ...plaque, y: plaque.y + down });
  }));
  steady(ctx, () => atFrame(ctx, () => drawCallout(ctx, world)));
  if (settings.chatBubbles) drawBubbles(ctx, world, cam);
  // Every bubble queued this frame (yours, NPCs', the crowd's, your party's), laid out together.
  flushBubbles(ctx, Boolean(world.scene));
  // HD: a new map fades in from a soft glow instead of cutting straight in.
  const enter = time - (feel.enteredAt ?? -9);
  if (gfx.hd && enter < 0.5) {
    steady(ctx, () => {
      ctx.save();
      ctx.globalAlpha = (1 - enter / 0.5) ** 2;
      ctx.fillStyle = '#fff6fb';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.restore();
    });
  }
}

// The Thief's darting moves (Shadow Step, her dashes and flash cuts, a blink, the finisher's
// blinks) leave afterimages: a copy of her every few pixels she covers, tinted violet, fading out
// over a quarter second (the speed reads as shadow, not as a smear).
const GHOST_MOVES = new Set(['dashstab', 'flashcut']);
const GHOST_LIFE = 0.24;
// The Blade Dancer's afterimages are rose gold, the Sky Dancer's sky blue.
const GHOST_TINT = { shadow: '#6a4ec8', rosegold: '#d26d6a', fox: '#3a6ee0', aerial: '#4e9fe6' };
// The endless barrages' speed blur: blue fox fire, the green of the wind.
const BLUR_TINT = { kitsune: '#3a6ee0', beastmaster: '#2fae7c' };
// Moves that leave afterimages while they rush, and over which part of the move: [from, to].
const RUSH_MOVES = { wrleapfall: [0, 1], wrrush: [0.02, 0.3], wrcrash: [0.36, 1], wrcrashair: [0.3, 1], wrplunge: [0.06, 1], wrbair: [0.15, 0.5], wrgrab: [0.14, 0.32], wrthrowf: [0.32, 0.5], wrslide: [0, 0.5], wrcomet: [0.15, 0.7] };
// A companion with a fighter of her own (world/companions/twin.js), drawn as you are: from her own
// moves (playerPose on her fighter world), on guard in a fight, gone while she blinks or vanishes,
// her thief's shadows round her, a blur when she whirls. `state` is the party's own (her fade in,
// her seed, her hurt flash).
function drawFighter(ctx, bot, look, gear, x, y, state, anim) {
  const fw = bot.twin;
  // (a companion's face for the moment: world/companions/life.js)
  if (fw.emote) look = { ...look, face: fw.emote.face };
  const p = playerPose(fw);
  const hidden = (fw.illusion && fw.now > fw.illusion.since + 0.25 && fw.now < fw.illusion.until - 0.2) || (fw.vanish && fw.now > fw.vanish.since && fw.now < fw.vanish.until) || tblinkHidden(fw);
  const fought = (fw.pose && !LIFE_POSES.has(fw.pose.kind)) || fw.attackTimer > 0 || bot.brain?.target;
  if (fought) bot.readyAt = fw.now;
  const ready = !fw.map.isTown && fw.now - (bot.readyAt ?? -99) < 4;
  if (fw.pose && fw.pose.home == null) fw.pose.home = ready;
  const st = { ...p, noWeapon: Boolean(fw.boomer?.away || fw.twin?.away), time: state.time, seed: state.seed, facing: fw.body.facing, hurt: state.hurt, alpha: hidden ? 0 : state.alpha, job: fw.char.job, ready, urgent: true };
  if (fw.shadows?.length) drawShadows(ctx, fw, look, gear, { x: fw.body.x - x, y: fw.body.y - y }, { ...st, alpha: state.alpha });
  const whirl = wdanceSpinning(fw);
  if (whirl > 0.15) drawWhirled(ctx, x, y, whirl, fw.now, (c) => drawHero(c, look, gear, x, y, st, anim), bot.id);
  else drawHero(ctx, look, gear, x, y, st, anim);
}

function drawAfterimages(ctx, world, look, gear, cam, state, time) {
  const g = (feel.ghosts ??= []);
  const b = world.body;
  const w = world.stats?.weaponType;
  const last = g.at(-1);
  // (In a duel, fewer and fainter: at the close camera a copy every few pixels piled into a white
  // fog over both fighters. Toned down 2026-12-03 with the rest of the duel's effects.)
  const gap = world.duel ? 2 : 1;
  // (A dagger dash and a dodge leave one see-through ribbon along the way now, violet for the dagger and
  // cool blue for the dodge, not tinted copies of her: render/general-fx.js drawFallWake, 2026-12-14.)
  const dashing = (w === 'dagger' || w === 'gauntlet') && GHOST_MOVES.has(world.pose?.kind);
  const dodging = (world.pose?.kind?.startsWith('dodge') || world.pose?.kind === 'wrdash') && world.now - world.pose.since < 0.22;
  const trail = (feel.trail ??= []);
  const lastT = trail.at(-1);
  if ((dashing || dodging) && (!lastT || Math.hypot(lastT.x - b.x, lastT.y - b.y) > 4)) trail.push({ x: b.x, y: b.y - b.h * 0.45, at: time, ink: dashing });
  while (trail.length && (time - trail[0].at > 0.24 || time < trail[0].at)) trail.shift();
  if (trail.length > 1) drawFallWake(ctx, trail, cam, time, 0.24, trail.at(-1).ink ? INK : undefined);
  // Her big rushing moves leave steel-grey copies too, while they're moving fast: the plunge's drop, the back-air's whip round, a grab's thrust, a fling, a fast fall.
  const rush = RUSH_MOVES[world.pose?.kind];
  const age = world.pose ? (world.now - world.pose.since) / world.pose.dur : 1;
  // (The Warrior's own rushes leave a wake of water instead: warrior-blow-fx.js drawWarriorWake. The
  // player, 2026-12-14: "make all new warrior effect transparent and fluid"; the grey copies piled
  // into a fog behind her slide and her plunge.)
  const rushing = rush && age >= rush[0] && age <= rush[1];
  const wake = (feel.wake ??= []);
  const lastW = wake.at(-1);
  if (rushing && (!lastW || Math.hypot(lastW.x - b.x, lastW.y - b.y) > 3)) wake.push({ x: b.x + b.facing * 6, y: b.y - b.h * 0.42, at: time });
  while (wake.length && (time - wake[0].at > 0.22 || time < wake[0].at)) wake.shift();
  if (wake.length > 1) drawWarriorWake(ctx, wake, cam, time, 0.22);
  // (A fast fall leaves one ribbon of air up along her drop, not grey copies of her: render/general-fx.js
  // drawFallWake, 2026-12-14.)
  const fall = (feel.fall ??= []);
  const lastF = fall.at(-1);
  if (!rush && b.fastFall && (!lastF || Math.hypot(lastF.x - b.x, lastF.y - b.y) > 4)) fall.push({ x: b.x, y: b.y - b.h * 0.7, at: time });
  while (fall.length && (time - fall[0].at > 0.2 || time < fall[0].at)) fall.shift();
  if (fall.length > 1) drawFallWake(ctx, fall, cam, time, 0.2);
  // Endless Fox-Fire blurs with speed: copies of the poses she just threw from linger in blue fox
  // fire on top of her, more often, longer and brighter the further the barrage has built, so flat
  // out her arms are a smear of hands and stars. They drift back off her a little as they fade.
  const heat = world.pose?.flow?.heat ?? 0;
  if (heat > 0.35 && (!last || time - last.at >= 0.075 - 0.03 * Math.min(1.6, heat) / 1.6)) g.push({ x: b.x, y: b.y, at: time, state, tint: BLUR_TINT[world.barrage?.kind] ?? GHOST_TINT.fox, blur: heat, dir: b.facing });
  while (g.length && (time - g[0].at > (g[0].blur ? 0.1 + 0.1 * g[0].blur : GHOST_LIFE) || time < g[0].at)) g.shift();
  for (const k of g) {
    const life = k.blur ? 0.1 + 0.1 * k.blur : GHOST_LIFE;
    const age = (time - k.at) / life;
    const gx = snap(k.x - cam.x - (k.blur ? k.dir * age * (3 + 3 * k.blur) : 0));
    const gy = snap(k.y - cam.y);
    const alpha = k.blur ? 0.18 + 0.17 * Math.min(1, k.blur) : world.duel ? 0.25 : 0.5;
    // (Each one is a frozen pose: drawn and tinted once, into a picture of its own, the first time
    // it's shown, then only placed and faded. Redrawing every afterimage every frame was most of a
    // frame through a flash jump's trail.)
    k.img ??= ghostImage(ctx, look, gear, k.state, k.tint ?? '#6a4ec8');
    if (!k.img) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha * (1 - age) ** 1.5);
    ctx.drawImage(k.img.canvas, gx - GHOST_BOX[0], gy - GHOST_BOX[1], k.img.w, k.img.h);
    ctx.restore();
  }
}

// An afterimage's picture: the hero in the pose, washed 70% toward its tint, at the screen's scale.
const GHOST_BOX = [80, 110, 80, 24];
function ghostImage(ctx, look, gear, state, tint) {
  if (typeof document === 'undefined') return null;
  const m = ctx.getTransform();
  const s = Math.hypot(m.a, m.b) || 1;
  const w = GHOST_BOX[0] + GHOST_BOX[2];
  const h = GHOST_BOX[1] + GHOST_BOX[3];
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * s);
  canvas.height = Math.ceil(h * s);
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.setTransform(s, 0, 0, s, 0, 0);
  drawHero(g, look, gear, GHOST_BOX[0], GHOST_BOX[1], { ...state, job: null, alpha: state.alpha ?? 1 });
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = 0.7;
  g.fillStyle = tint;
  g.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, w, h };
}

// The endless barrages' wheels round her: only the Beastmaster's gale of leaves now (the Kitsune's
// fox-fire wheel went with her).
function drawFoxWheel(ctx, world, hx, hy, time, layer) {
  const run = world.barrage ?? world.wheelGone;
  if (!run || run.heat == null || run.kind !== 'beastmaster') return;
  drawLeafWheel(ctx, world, run, hx, hy, time, layer);
}

// Wild Hunt's gale (the Beastmaster at full tilt, heat 1.25 on): leaves tumbling round her on the
// wind at chest height, on the same wheel as Endless Fox-Fire's (world/foxwheel.js, never rising),
// a whirl of wind turning at her feet; her arrows peel off the leaf swinging toward them. When
// she lets go the leaves scatter on the wind.
function drawLeafWheel(ctx, world, run, hx, hy, time, layer) {
  const on = Math.min(1, Math.max(0, (run.heat - 1.25) / 0.15));
  const fade = (world.barrage ? 1 : 1 - (world.now - run.goneAt) / 0.4) * on;
  if (fade <= 0) return;
  const t = (world.barrage ? world.now : run.goneAt) - run.since;
  const spread = 1 + (world.barrage ? 0 : (world.now - run.goneAt) * 5);
  const dir = world.body.facing;
  const shape = wheelShape(run.heat, t, false);
  if (layer === 'back') fxSprite(ctx, 'celwindspin', hx, hy - 4, { t: time * 1.6, scale: 0.5, sy: 0.3, alpha: 0.75 * fade });
  for (const w of wheelWisps(run.heat, t, dir, false)) {
    if (w.front !== (layer === 'front')) continue;
    for (let j = 3; j >= 0; j--) {
      const at = j ? wheelWisps(run.heat, t - j * 0.025, dir, false)[w.i] : w;
      fxSprite(ctx, 'celleafwisp', hx + at.x * spread * 1.15, hy + shape.cy + (at.y - shape.cy) * spread, { t: time * 1.2 + w.i * 0.23, flip: w.i % 2 === 1, scale: 0.34 * (1 - j * 0.16), alpha: fade * (j ? 0.35 * (1 - j / 4) : 1) });
    }
  }
}

// Buffs that copy you: Shadow Partner's dark clone just behind, and Mirage's golden decoys.
// (The copies, the phantom, the shadow and the clones all move with you, so they step on your
// stride, `feel.anim`: on a clock of their own their feet skated whenever you walked.)
// Copies of you in your own pose this frame (Shadow Partner, Mirage): the tinted pose is drawn once a frame, for each tint and facing, and stamped
// at every copy's place with its own fade. Drawing the whole hero again for each copy, each one
// tinted on its own, cost Stampede a whole fast-screen frame.
const copyMemo = { time: null, byKey: new Map(), canvases: new Map() };
function copyImage(ctx, look, gear, state, tint, k, time, anim) {
  if (copyMemo.time !== time) {
    copyMemo.time = time;
    copyMemo.byKey.clear();
  }
  const key = `${tint}|${k}|${state.facing}|${state.pose}|${state.progress}|${state.job}`;
  let img = copyMemo.byKey.get(key);
  if (img === undefined) {
    // (Each tint and facing draws into the same picture every frame, not a new one.)
    if (!copyMemo.canvases.has(key) && copyMemo.canvases.size > 24) copyMemo.canvases.clear();
    img = tintedHero(ctx, look, gear, { ...state, alpha: 1 }, tint, k, anim, copyMemo.canvases.get(key));
    if (img) copyMemo.canvases.set(key, img.canvas);
    copyMemo.byKey.set(key, img);
  }
  return img;
}
function tintedHero(ctx, look, gear, state, tint, k, anim, reuse = null) {
  if (typeof document === 'undefined') return null;
  const m = ctx.getTransform();
  const s = Math.hypot(m.a, m.b) || 1;
  const w = GHOST_BOX[0] + GHOST_BOX[2];
  const h = GHOST_BOX[1] + GHOST_BOX[3];
  const canvas = reuse ?? document.createElement('canvas');
  const cw = Math.ceil(w * s);
  const ch = Math.ceil(h * s);
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
  }
  const g = canvas.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  g.clearRect(0, 0, cw, ch);
  g.imageSmoothingEnabled = false;
  g.setTransform(s, 0, 0, s, 0, 0);
  drawHero(g, look, gear, GHOST_BOX[0], GHOST_BOX[1], state, anim);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = k;
  g.fillStyle = tint;
  g.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, w, h };
}
function stampCopy(ctx, x, y, alpha, img) {
  if (!img || alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.drawImage(img.canvas, x - GHOST_BOX[0], y - GHOST_BOX[1], img.w, img.h);
  ctx.restore();
}


// The two forms' looks: the glow round the hero, and the tint of the shadow (Demon Form only).
// The Thief's shadows: copies of her in deep shadow violet, each where it was called (behind them,
// or over them), facing its way, playing its own cut; each fades in out of its puff of smoke and
// back out into another.
// (Kept solid: a see-through copy was tried 2026-12-14 and the player said "Looks worse now".)
function drawShadows(ctx, world, look, gear, cam, state) {
  for (const sh of world.shadows) {
    if (world.now < sh.since || world.now >= sh.until) continue;
    const k = (world.now - sh.since) / (sh.until - sh.since);
    // (An after-image (`hold`, her dash's streak) is a still of her move where she passed, there at
    // once and fading away.)
    const still = sh.hold != null;
    const alpha = still ? 0.66 * (1 - k) ** 1.3 : Math.min(1, k / 0.14, (1 - k) / 0.2) * 0.8;
    if (alpha <= 0.02) continue;
    const sx = snap(sh.x - cam.x);
    // (One called up in the air drops as it cuts, landing as it melts away: never hanging there.)
    const sy = snap(sh.y - sh.lift * (1 - k * k) - cam.y);
    drawTinted(ctx, sx, sy, '#6650c0', 0.55, (c) => drawHero(c, look, gear, sx, sy, { ...state, pose: sh.move, progress: still ? sh.hold : k, dur: still ? sh.moveDur : sh.until - sh.since, facing: sh.facing, from: null, blend: 1, settle: null, room: null, hurt: false, job: null, alpha: state.alpha * alpha }, null));
  }
}


function drawBuffClones(ctx, buffs, look, gear, x, y, state, time) {
  const clone = (dx, alpha, tint, k) => stampCopy(ctx, x + dx, y, state.alpha * alpha, copyImage(ctx, look, gear, { ...state, job: null }, tint, k, time, feel.anim));
  if (buffs.shadowpartner) {
    clone(-state.facing * (12 + Math.sin(time * 2) * 2), 0.6, '#1e1650', 0.85);
  }
  if (buffs.mirage) {
    for (const side of [-1, 1]) {
      const flicker = 0.25 + 0.2 * Math.sin(time * 6 + side * 2);
      clone(side * (20 + Math.sin(time * 1.5 + side) * 4), flicker, '#ffd66b', 0.55);
    }
  }
}

// Speech bubbles over the player and NPCs; they fade out at the end.
function drawBubbles(ctx, world, cam) {
  // (A cutscene's own bubbles are the only ones while it plays.)
  if (world.scene) return;
  for (const [who, bubble] of Object.entries(world.bubbles ?? {})) {
    const npc = who === 'player' ? null : world.map.npcs.find((n) => n.id === who);
    if (who !== 'player' && !npc) continue;
    const x = who === 'player' ? world.body.x : npc.x;
    const y = who === 'player' ? world.body.y : groundAt(world.map, npc.x);
    // (Someone talking off the screen isn't shown: their bubble would hang at the edge with no one
    // under it.)
    if (who !== 'player' && (x - cam.x < -24 || x - cam.x > 664)) continue;
    drawBubble(ctx, snap(x - cam.x), snap(y - cam.y - 62), bubble.text, Math.min(1, bubble.t * 2), who === 'player' ? usingSkin(world.char, 'bubble') : null, who === 'player' ? null : skinFor(who));
  }
}

// ---------- Dungeons ----------

// The room's things on the floor: glowcaps, cages, keys, roots sealing the exit, and
// the warnings of boss moves about to go off.
// (who's walking about, the hero first, for a painted room to stir as they pass)
const moversOf = (world) => {
  const b = world.body;
  return [{ x: b.x, y: b.y, vx: b.vx, rope: b.rope }, ...world.mobs.filter((m) => m.hp > 0 && !(m.spawn?.lurk && !m.revealed)).map((m) => ({ x: m.x, y: m.y }))];
};
function drawDungeonBack(ctx, world, cam, time) {
  const run = world.dungeon;
  const room = run.room;
  const gy = world.map.groundY - cam.y;
  // (the Root Gate's heartwood door is its own seal, drawn with the room: render/rootgate/)
  if (world.map.id === 'hollow5') {
    world.map.rootKeys = room.keysGot;
    world.map.rgMovers = moversOf(world);
    const f = room.flood;
    world.map.sapRise = !f || f.state === 'calm' ? 0 : f.state === 'rising' ? f.since / world.map.flood.warn : Math.min(1, f.t);
    if (room.cleared && !world.map.rootGateOpen) world.map.rootGateAt = time;
    world.map.rootGateOpen = room.cleared;
  }
  for (const p of world.map.portals) {
    if (!p.sealed || p.bare) continue;
    const x = p.x - cam.x;
    if (x > -40 && x < VIEW_W + 40) drawSeal(ctx, x, p.y - cam.y, room.cleared, time, world.map.dungeon);
  }
  // (the Canopy Door knows who walks by, what's been heard and whether the way out is open: render/canopydoor/)
  if (world.map.id === 'hollow1') {
    const b = world.body;
    world.map.cdMovers = [{ x: b.x, y: b.y, vx: b.vx, rope: b.rope }, ...world.mobs.filter((m) => m.hp > 0 && !(m.spawn?.lurk && !m.revealed)).map((m) => ({ x: m.x, y: m.y }))];
    world.map.cdHeard = Object.fromEntries(room.objects.map((o) => [o.x, o.done ? 1 : (o.progress ?? 0) * 0.9]));
    if (room.cleared && !world.map.cdOpen) world.map.cdOpenAt = time;
    world.map.cdOpen = room.cleared;
  }
  // (the Kitchen Garden stirs as you pass, and its root door opens once she's beaten: render/kitchengarden/)
  if (world.map.id === 'hollow2') {
    world.map.kgMovers = moversOf(world);
    if (room.cleared && !world.map.kgOpen) world.map.kgOpenAt = time;
    world.map.kgOpen = room.cleared;
  }
  // (the Watch Loft's cadets know who walks by, and the owl on its door wakes once she's beaten: render/watchloft/)
  if (world.map.id === 'hollow6') {
    world.map.alMovers = moversOf(world);
    // (her humming, eased: it goes out through the rings behind her)
    const say = world.mobs.find((m) => m.def.mech === 'alder' && m.hp > 0)?.saying;
    const hum = say && world.now - say.at < say.dur ? 1 : 0;
    world.map.alHum = (world.map.alHum ?? 0) + (hum - (world.map.alHum ?? 0)) * 0.04;
  }
  if (world.map.id === 'hollow4') {
    world.map.nqMovers = moversOf(world);
    if (room.cleared && !world.map.nqOpen) world.map.nqOpenAt = time;
    world.map.nqOpen = room.cleared;
  }
  // (the Bramble Tunnels' stump house lights a window for each Sprout home: render/brambletunnels/)
  if (world.map.id === 'hollow3') {
    world.map.btMovers = moversOf(world);
    // (how long ago each was freed, the first first)
    world.map.btHome = room.objects.filter((o) => o.kind === 'cage' && o.done).map((o) => world.now - (o.doneAt ?? world.now - 99)).sort((p, q) => q - p);
    if (room.cleared && !world.map.btOpen) world.map.btOpenAt = time;
    world.map.btOpen = room.cleared;
  }
  for (const o of room.objects) {
    const x = o.x - cam.x;
    if (x < -40 || x > VIEW_W + 40) continue;
    const gy = (o.y ?? world.map.groundY) - cam.y;
    if (o.kind === 'glowcap') drawGlowcap(ctx, x, gy, o.done, time + o.id);
    // (the Canopy Door's Listening Trumpets, render/canopydoor/)
    else if (drawCanopyObject(ctx, o, x, gy, time)) {
      // (drawn)
    }
    else if (o.kind === 'cage' && world.map.id === 'hollow3') drawBrambleObject(ctx, o, x, gy, time, world.now, cheerSpot(world, cam, (run.cheer ?? 1) - 1));
    else if (o.kind === 'cage') drawCage(ctx, x, gy, o.done, o.done ? 1 : o.progress, time + o.id);
    else if (!drawManorObject(ctx, o, x, gy, time, world.now) && !drawAquaObject(ctx, o, x, gy, time, world.now) && !drawCarnivalObject(ctx, o, x, gy, time, world.now) && !drawObsObject(ctx, o, x, gy, time, world.now) && !drawVolcanoObject(ctx, o, x, gy, time, world.now) && !drawTheatreObject(ctx, o, x, gy, time, world.now)) drawWhaleObject(ctx, o, x, gy, time, world.now);
    // A hint over what you can use.
    const near = !o.done && Math.abs(o.x - world.body.x) < 26 && Math.abs((o.y ?? world.map.groundY) - world.body.y) <= 4 && world.body.onGround && !world.channel;
    if (near) {
      box(ctx, x - 24, gy - 62, 48, 12, { fill: '#ffffff', edge: COLORS.accent, r: 6 });
      text(ctx, o.kind === 'cage' ? '▲ Free' : o.kind === 'trumpet' ? '▲ Listen' : MANOR_HINT[o.kind] ?? AQUA_HINT[o.kind] ?? CARNIVAL_HINT[o.kind] ?? OBS_HINT[o.kind] ?? VOLCANO_HINT[o.kind] ?? THEATRE_HINT[o.kind] ?? WHALE_HINT[o.kind] ?? '▲ Light', x, gy - 53, { size: 8, bold: true, align: 'center', color: COLORS.accent });
    }
  }
  for (const k of room.keys) if (!k.got) (world.map.id === 'hollow5' ? drawAcornKey : drawRootKey)(ctx, k.x - cam.x, k.y - cam.y, time + k.t);
  // Saplings feeding the boss: a green ribbon of life.
  const boss = world.mobs.find((m) => m.def.mech === 'gnarl' && m.hp > 0);
  if (boss) {
    for (const a of room.adds) {
      if (a.hp <= 0 || !a.def.fight?.mender) continue;
      ctx.save();
      ctx.strokeStyle = '#9be08f';
      ctx.globalAlpha = 0.5 + 0.3 * Math.sin(time * 8);
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.lineDashOffset = -time * 30;
      ctx.beginPath();
      ctx.moveTo(a.x - cam.x, a.y - a.def.h * 0.5 - cam.y);
      ctx.quadraticCurveTo((a.x + boss.x) / 2 - cam.x, Math.min(a.y, boss.y) - 120 - cam.y, boss.x - cam.x, boss.y - boss.def.h * 0.5 - cam.y);
      ctx.stroke();
      ctx.restore();
    }
  }
  for (const z of run.zones) {
    if (z.hit) {
      if (z.look) dreamBehind(ctx, z, z.x - cam.x, z.y - cam.y, z.after / (z.hold ?? 0.6), time);
      continue;
    }
    const p = Math.min(1, z.t / z.warn);
    // Lanes run from the boss toward the wall it's charging at.
    if (z.kind === 'lane' && z.dir < 0) drawZone(ctx, 'lane', z.x + z.w - cam.x, z.y - cam.y, -z.w, p, time);
    else if (!(z.look && OWN_WARN.has(z.look))) drawZone(ctx, z.kind, (z.kind === 'circle' ? z.x : z.x) - cam.x, z.y - cam.y, z.w, p, time, z);
    if (z.look) castWarn(ctx, z, z.x - cam.x, z.y - cam.y, p, time);
  }
}

// Things that happen in the air: boss moves landing, spit, group heals, and the
// bar while you work on something.
function drawDungeonFront(ctx, world, cam, time) {
  const run = world.dungeon;
  for (const z of run.zones) {
    if (!z.hit || z.kind === 'lane') continue;
    if (z.look && castHit(ctx, z, z.x - cam.x, z.y - cam.y, z.after / (z.hold ?? 0.6), time)) continue;
    drawZoneHit(ctx, z.kind, z.x - cam.x, z.y - cam.y, z.w, Math.min(1, z.after / 0.5), time);
  }
  for (const v of run.vfx) {
    const p = v.t / v.dur;
    const x = v.x - cam.x;
    const y = v.y - cam.y;
    ctx.save();
    // (In the remade monsters' soft style: render/mobfx.js.)
    if (v.kind === 'groupheal') {
      drawGroupHeal(ctx, x, y, p);
    } else if (v.kind === 'spit') {
      const sx = x + (v.tx - v.x) * p;
      const sy = y + (v.ty - v.y) * p - Math.sin(p * Math.PI) * 18;
      if (!dreamShot(ctx, v.shot, sx, sy, p, Math.sign(v.tx - v.x) || 1)) shotOrb(ctx, sx, sy, p, Math.sign(v.tx - v.x) || 1);
    } else if (v.kind === 'crash') {
      crashBurst(ctx, x, y, p);
    }
    ctx.restore();
  }
  for (const bot of partyMembers(world.bots)) {
    if (bot.buffs && bot.body && bot.map === world.map.id && !bot.down) drawSupport(ctx, bot.buffs, bot.body.x - cam.x, bot.body.y - cam.y, time, world.now);
  }
  const ch = world.channel;
  if (ch) {
    const x = world.body.x - cam.x;
    const y = world.body.y - cam.y - 64;
    box(ctx, x - 22, y, 44, 7, { fill: 'rgba(58,45,79,0.6)', edge: '#ffffff', r: 3.5 });
    box(ctx, x - 21, y + 1, Math.max(3, 42 * ch.obj.progress), 5, { fill: ch.obj.kind === 'cage' ? '#9be08f' : '#ffd66b', edge: null, r: 2.5 });
  }
}

// A mage's support magic on someone: a shimmering bubble while their Arcane Barrier holds, and
// little green plus-sparkles rising while Renew heals them.
const STORM_SHIELDS = new Set(['overcast', 'fortress']);
function drawSupport(ctx, buffs, x, y, time, now) {
  let barrier = null;
  let renew = false;
  for (const [id, b] of Object.entries(buffs)) {
    if (b.until <= now) continue;
    if (b.shield > 0) barrier = { ...b, id };
    if (b.values?.regenPct) renew = true;
  }
  // (The Stormwall's shields are his own: static running over an unseen shell, not a bubble.)
  if (barrier && STORM_SHIELDS.has(barrier.id)) {
    fxSprite(ctx, 'celbwguardshell', x, y + 2, { frame: Math.floor(time * 24) % 24, scale: 0.5, alpha: 0.55 });
    barrier = null;
  }
  if (barrier) {
    const k = 1 + Math.sin(time * 4) * 0.03;
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#9fd8ff';
    ctx.beginPath();
    ctx.ellipse(x, y - 24, 18 * k, 29 * k, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = '#c9ecff';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, y - 24, 14 * k, 25 * k, 0, Math.PI * 1.15, Math.PI * 1.45);
    ctx.stroke();
    ctx.restore();
  }
  if (renew) {
    ctx.save();
    ctx.fillStyle = '#9be08f';
    for (let i = 0; i < 3; i++) {
      const p = (time * 0.7 + i / 3) % 1;
      const px = x + Math.sin(i * 2.4 + time) * 10;
      const py = y - 8 - p * 40;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.9;
      ctx.fillRect(px - 0.75, py - 2.5, 1.5, 5);
      ctx.fillRect(px - 2.5, py - 0.75, 5, 1.5);
    }
    ctx.restore();
  }
}

// Your date at your side: walking along (their walk cycle runs from how they move), or riding a Puff
// Bun beside your mount.
const buddyAnim = { anim: null, last: 0 };
function drawDateBuddy(ctx, world, cam, time) {
  const d = world.date;
  const npc = NPCS[d.id];
  const bd = d.buddy;
  const x = bd.x - cam.x;
  const y = bd.y - cam.y;
  // (Fawnelle walks beside you on her own painter; wide-eyed at each thing she spots)
  if (npc.drawn === 'fawnelle') {
    const sight = d.sights?.find((s) => s.got == null);
    const feel = sight ? { emote: 'wonder', emoteT: d.t - sight.t0 } : { emote: 'neutral', emoteT: 0 };
    // (her hooves on the ground under her own spot, not at your height: beside a step or a slope she
    // floated; eased so she walks down a rise rather than dropping)
    const gy = groundAt(world.map, bd.x);
    bd.gy = bd.gy == null || Math.abs(bd.gy - gy) > 60 ? gy : bd.gy + (gy - bd.gy) * 0.3;
    drawFawnelle(ctx, bd.x, bd.gy, bd.facing, cam.x, cam.y, time, { ...feel, talk: false, night: Boolean(world.fawnelle?.night), busy: false });
    return;
  }
  footShadow(ctx, x, y, 12);
  if (d.kind === 'ride' && world.riding) {
    drawMount(ctx, bd, 'bun', x, y, world.now, { facing: bd.facing, speed: Math.min(1, Math.abs(bd.vx) / 160) }, { look: npc.look });
    return;
  }
  const moving = Math.abs(bd.vx) > 10;
  // (Walking at your side, their legs step with the ground they cover.)
  const anim = animFor(`date|${d.id}`, bd.x, bd.facing, time);
  drawHero(ctx, d.kind === 'stars' || d.kind === 'dance' ? { ...npc.look, face: d.kind === 'dance' ? 'excited' : 'love' } : npc.look, npc.gear ?? null, x, y, { pose: d.kind === 'dance' ? 'emdance' : moving ? 'walk' : 'idle', progress: (time * 0.5) % 1, dur: 2, time, seed: 7, facing: bd.facing }, anim);
}
