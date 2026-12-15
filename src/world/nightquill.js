// Warden Nightquill, the Canopy Watch (Rootwood Hollow's second boss, remade 2026-11-30 with her new look,
// render/nightquill/, in place of Tuskar). The owl who kept the watch when everyone else left: sleepy,
// dutiful, startled by every visitor, her crook staff in hand and its lantern swinging from the hook. Fought
// as one long night of her watch; every cast is named on her cast bar and drawn in her own look
// (render/nightquill/looks.js: lantern gold, midnight blue, owl umber and cream, soft feathers). Her night goes
// by her own clock (world/bossfight.js Acts; the owl clock on her wall ticks on with every cast): each watch is played
// through once, and the last goes round till she falls.
//   First Watch           Feather Flurry (her wings spread and feathers drift down on everyone's spot and a
//                         few more: step out); Crook Hook (the tank's marker); Lantern Sweep (an arc of
//                         lantern light over the side of the room most of you are on: get behind her); Who
//                         Goes There? (her head swivels right round, hooting; whoever is facing her when
//                         her eyes flash is startled stiff: turn your back).
//   Lights Out            Curfew! (she shutters her lantern and the room goes dark; she sets down pools of
//                         lantern light: the dark between them drains you, beat by beat, so stand in the
//                         light); Silent Swoop (out of the dark, a swoop low across the floor: jump; then
//                         one high over it: stay down); Night Rounds (her lantern climbs down and goes
//                         its rounds by itself, on foot, from one wall to the other: hop over it).
//   Dawn Watch (the end)  Forty Winks (she nods off on her feet: she takes more from every blow until she
//                         snaps awake with a HOO! that throws everyone back); Contagious Yawn (a yawn rolls
//                         over the room: anyone outside her lantern's glow is drowsy and slow for a while);
//                         Last Light (she plants her lantern in the middle of the room and the dark rolls
//                         in from both walls: everyone to the lantern); the rest, quicker.
// Her state for her rig: m.cast / m.castPose ('hook', 'sweep', 'gaze', 'wings', 'shutter', 'swoop',
// 'swoophi', 'rounds', 'doze', 'yawn', 'plant'), m.mech.phase, m.phaseAt, m.dozing (Forty Winks: her nap).

import { addZone, callout, hurtMember } from './dungeon.js';
import { runRotation, actDone, storyAt, footY, buster, tankOf } from './bossfight.js';

export const NIGHTQUILL_MECHS = new Set(['nightquill']);
const NQ = { hook: 300, sweep: 180, gaze: 90, feather: 130, dark: 32, swoop: 170, spot: 140, hoo: 110, yawn: 60, last: 320 };
const floorOf = (w) => ({ x0: 60, x1: w.map.width - 60 });
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Crook Hook: the tank's marker, her crook swung round with the lantern after it.
const HOOK = { gap: 2.9, look: 'nqHook', cast: 'Crook Hook', dur: 2.6, pose: 'hook', sub: 'She hooks her crook at the tank: everyone else, step clear!', run: (w, m, up) => buster(w, m, tankOf(up), NQ.hook, 2.6, 86) };

// Lantern Sweep: an arc of lantern light over the side of the room most of the group is on, from her to the
// wall, floor to rafters (no ledge is out of it); the other side, behind her, is safe.
function sweep(w, m, up, dur) {
  const F = floorOf(w);
  const right = up.filter((g) => g.body.x > m.x).length;
  const dir = right * 2 >= up.length ? 1 : -1;
  const x0 = m.x + dir * -12;
  const x1 = dir > 0 ? F.x1 + 40 : F.x0 - 40;
  m.dir = dir;
  addZone(w, { kind: 'band', tall: true, x: Math.min(x0, x1), w: Math.abs(x1 - x0), dir, warn: dur, damage: NQ.sweep, from: m, look: 'nqSweep', bossX: m.x });
}
const SWEEP = { gap: 2.9, look: null, cast: 'Lantern Sweep', dur: 2.8, pose: 'sweep', sub: 'Her lantern fills your whole side with light, ledge and all: get behind her!', run: (w, m, up) => sweep(w, m, up, 2.8) };

// Who Goes There?: her head swivels right round, hooting; whoever is facing her as her eyes flash is
// startled stiff for a moment (the group turn their backs: world/party.js, dungeon.js gazeNow).
function startle(world, g, secs) {
  g.body.frozenUntil = Math.max(g.body.frozenUntil ?? 0, world.now + secs);
  g.body.vx = 0;
  g.body.vy = 0;
}
const GAZE = {
  gap: 2.9, look: null, cast: 'Who Goes There?', dur: 2.6, pose: 'gaze', sub: 'Her head swivels round: turn your BACK on her before her eyes flash!',
  run: (w, m, up) => addZone(w, {
    kind: 'raid', gaze: true, x: m.x, y: m.y, w: 0, warn: 2.6, damage: 0, from: m, look: 'nqGaze',
    onLand: (world, z, members) => {
      for (const g of members) {
        const facing = Math.sign(m.x - g.body.x) === Math.sign(g.body.facing ?? 1);
        if (!facing) continue;
        startle(world, g, 1.6);
        hurtMember(world, g, NQ.gaze, m.x, { knock: false });
        (world.dungeon.room.marks ??= []).push({ id: g.id, body: g.body, until: world.now + 1.6, kind: 'startled' });
      }
    },
  }),
};

// Feather Flurry: her wings spread and feathers drift down on everyone's spot, and on a few more.
function feathers(w, m, up, dur) {
  const F = floorOf(w);
  const gy = w.map.groundY;
  const spots = up.map((g) => [g.body.x, footY(w, g.body)]);
  for (let k = 0; k < 3; k++) spots.push([F.x0 + Math.random() * (F.x1 - F.x0), gy]);
  spots.forEach(([x, y], i) => addZone(w, { kind: 'circle', x, y, w: 74, warn: dur + (i % 3) * 0.18, damage: NQ.feather, from: m, noSprout: true, look: 'nqFeather', seed: i }));
}
const FEATHERS = { gap: 2.9, look: null, cast: 'Feather Flurry', dur: 2.6, pose: 'wings', sub: 'Feathers drift down on everyone: step out from under them!', run: (w, m, up) => feathers(w, m, up, 2.6) };

// Curfew!: the room goes dark; three pools of lantern light on the floor are safe, and the dark between them
// drains whoever stands in it, beat by beat, till the lights come back.
const CURFEW_LONG = 13;
function curfew(w, m, dur) {
  const F = floorOf(w);
  const room = w.dungeon.room;
  room.darkUntil = w.now + dur + CURFEW_LONG;
  room.darkFrom = w.now + dur;
  const gy = w.map.groundY;
  const r = 62;
  const span = F.x1 - F.x0;
  // (in her Watch Loft, at its three lantern posts: map.nqPosts; anywhere else, spread across the floor)
  const posts = w.map.nqPosts;
  const pools = posts ?? [0.18, 0.5, 0.82].map((k) => F.x0 + span * k + (Math.random() - 0.5) * span * 0.08);
  pools.forEach((x, i) => addZone(w, { kind: 'raid', x, y: gy, w: r * 2, warn: dur + CURFEW_LONG, damage: 0, from: m, look: 'nqPool', light: true, seed: i, post: Boolean(posts) }));
  // the dark between them, a beat at a time
  const edges = [F.x0 - 60, ...pools.flatMap((x) => [x - r, x + r]), F.x1 + 60];
  for (let k = 0; k < Math.floor(CURFEW_LONG / 1.5); k++) {
    for (let j = 0; j < edges.length; j += 2) {
      const a = edges[j];
      const b = edges[j + 1];
      if (b - a < 8) continue;
      addZone(w, { kind: 'band', x: a, w: b - a, warn: dur + 1.2 + k * 1.5, damage: NQ.dark, from: m, look: 'nqDark', tick: k });
    }
  }
}
const CURFEW = { gap: 2.9, look: null, cast: 'Curfew!', dur: 2.4, pose: 'shutter', sub: 'Lights out! Stand in the pools of lantern light: the dark drains you!', run: (w, m) => curfew(w, m, 2.4) };

// Silent Swoop: out of the dark, she swoops across the room: low over the floor (jump it), or high
// overhead (stay on the floor).
const SWOOP_LOW = { gap: 2.2, look: 'nqSwoopLo', cast: 'Silent Swoop', dur: 2.4, pose: 'swoop', sub: 'A shadow skims the floor: JUMP!', run: (w, m) => addZone(w, { kind: 'floor', x: 0, w: w.map.width, warn: 2.4, damage: NQ.swoop, from: m, dir: Math.random() < 0.5 ? -1 : 1, look: 'nqSwoopLo' }) };
const SWOOP_HIGH = {
  gap: 2.2, look: null, cast: 'Silent Swoop', dur: 2.4, pose: 'swoophi', sub: 'Wings overhead: stay on the floor!',
  run: (w, m) => addZone(w, { kind: 'band', high: true, x: 0, w: w.map.width, warn: 2.4, damage: NQ.swoop, from: m, dir: Math.random() < 0.5 ? -1 : 1, look: 'nqSwoopHi' }),
};

// Night Rounds: her lantern goes its rounds by itself, along the floor from one wall to the other: hop over it as it
// comes by (or be up on a ledge).
function rounds(w, m, dur) {
  const F = floorOf(w);
  const dir = Math.random() < 0.5 ? 1 : -1;
  const speed = 300;
  const x0 = dir > 0 ? F.x0 - 20 : F.x1 + 20;
  const life = (F.x1 - F.x0 + 40) / speed;
  addZone(w, { kind: 'sweep', x: x0, x0, y: w.map.groundY, dir, speed, sw: 34, w: 34, warn: dur, damage: NQ.spot, from: m, look: 'nqBeam', life, hold: life + 0.5, call: 'low' });
}
const ROUNDS = { gap: 2.9, look: null, cast: 'Night Rounds', dur: 2.6, pose: 'rounds', sub: 'Her lantern goes its rounds along the floor: hop over it as it comes by!', run: (w, m) => rounds(w, m, 2.6) };

// Forty Winks: she nods off on her feet (every blow lands harder) until she snaps awake: HOO! throws
// everyone back.
const WINKS = {
  gap: 2.9, look: null, cast: 'Forty Winks', dur: 4.4, pose: 'doze', sub: 'She dozes off on her feet: hit her hard before she wakes!',
  run: (w, m) => {
    m.vulnUntil = w.now + 3.9;
    m.dozing = { at: w.now, until: w.now + 3.9 };
    addZone(w, {
      kind: 'raid', x: m.x, y: m.y, w: w.map.width, warn: 4.4, damage: 0, from: m, look: 'nqHoo',
      onLand: (world, z, members) => {
        for (const g of members) hurtMember(world, g, NQ.hoo, m.x, { knock: true });
      },
    });
  },
};

// Contagious Yawn: a yawn rolls over the room; anyone outside her lantern's glow is drowsy and slow.
const GLOW = 104;
const YAWN = {
  gap: 2.9, look: null, cast: 'Contagious Yawn', dur: 3, pose: 'yawn', sub: "She's yawning... get into her lantern's glow, or you'll catch it!",
  run: (w, m) => addZone(w, {
    kind: 'donut', x: m.x, y: w.map.groundY, w: w.map.width * 3, inner: GLOW, warn: 3, damage: NQ.yawn, from: m, look: 'nqYawn',
    onLand: (world, z, members) => {
      // (it rolls along the floor, like the clouds it's drawn as: up on a ledge is over it)
      for (const g of members) if (Math.abs(g.body.x - z.x) > z.inner - 4 && Math.abs(g.body.y - z.y) < 34) g.body.drowsyUntil = world.now + 5;
    },
  }),
};

// Last Light: she plants her lantern in the middle of the room, and the dark rolls in from both walls:
// everyone to the lantern.
function lastLight(w, m, dur) {
  const F = floorOf(w);
  const cx = (F.x0 + F.x1) / 2;
  m.mech.lantern = { x: cx, at: w.now, until: w.now + dur + 0.8 };
  addZone(w, { kind: 'donut', tall: true, x: cx, y: w.map.groundY, w: w.map.width * 3, inner: 86, warn: dur, damage: NQ.last, from: m, look: 'nqLast' });
}
const LAST = { gap: 2.9, look: null, cast: 'Last Light', dur: 4, pose: 'plant', sub: 'She plants her lantern and the dark closes in, floor to rafters: EVERYONE to the lantern!', run: (w, m) => lastLight(w, m, 4) };

const FIRST = [FEATHERS, HOOK, SWEEP, GAZE];
const LIGHTS_OUT = [CURFEW, SWOOP_LOW, SWOOP_HIGH, ROUNDS];
const DAWN = [WINKS, YAWN, SWEEP, LAST, ROUNDS, HOOK, FEATHERS, GAZE];
const NIGHT = [FIRST, LIGHTS_OUT, DAWN];

export function nightquillBoss(world, m, up, dt) {
  const now = world.now;
  if (!m.mech && world.map) Object.assign(world.map, { nqNight: 0, nqLit: 0 });
  const s = (m.mech ??= { phase: 1 });
  // (her Watch Loft's light moves on with her night, a little with every cast: moonlight, lights out, first
  // light; its lantern posts lit while Curfew's dark lasts: render/watchloft/)
  if (world.map) {
    const M = world.map;
    M.nqNight = (M.nqNight ?? 0) + (storyAt(m, NIGHT, now) - (M.nqNight ?? 0)) * Math.min(1, dt * 0.8);
    const dark = (world.dungeon?.room?.darkUntil ?? 0) > now ? 1 : 0;
    M.nqLit = (M.nqLit ?? 0) + (dark - (M.nqLit ?? 0)) * Math.min(1, dt * 4);
  }
  if (s.phase < NIGHT.length && actDone(m, NIGHT[s.phase - 1])) {
    s.phase++;
    m.phaseAt = now;
    if (s.phase === 2) callout(world, 'Lights Out!', 'She shutters her lantern: watch for the pools of light!');
    else callout(world, 'Dawn Watch!', "She's fighting sleep: hit her while she nods off!");
  }
  if (m.dozing && now > m.dozing.until) m.dozing = null;
  if (m.mech.lantern && now > m.mech.lantern.until) m.mech.lantern = null;
  // (a phase change: her own little moment before the next cast)
  if (m.phaseAt != null && now - m.phaseAt < 1.6) return true;
  return runRotation(world, m, NIGHT[s.phase - 1], up, dt, { quicken: s.phase === NIGHT.length });
}
// (for the tests)
export const NQ_DAMAGE = NQ;
export const NQ_ROTATIONS = { FIRST, LIGHTS_OUT, DAWN };
