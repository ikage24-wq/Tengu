// Mother Alder, Heart of the Hollow (Rootwood Hollow's last boss, 2026-11-30, in place of Gnarlroot; her look
// render/alder/). The ancient dryad of the Hollow's oldest tree, who dozed for a hundred years while the little
// ones sang to her: tall, slow, serene and motherly, the glowing Heart Seed in her hand. She keeps Mossback's
// story: the star went ding, the little ones ran away, all but Elder Yomogi, who stayed for the end; so she held on.
// Her fight is a lullaby in three seasons. Every cast is named on her cast bar and drawn in her own look
// (render/alder/looks.js: seeds and sprouts, falling leaves, bark and roots, rose and fresh green, the Heart
// Seed's warm light), and with each she sings the next line of her lullaby over her head (m.saying.line). The
// seasons go by her song (world/bossfight.js Acts): a season is a verse, sung through once; the last goes round.
//   Spring            There, There (she pats the tank's head: everyone else, step clear); Seed Sowing (seeds
//                     scattered on everyone's spot and a few more burst into bramble blooms one after another:
//                     step off them in turn); Falling Leaves (a big leaf drifts onto each of you: spread out);
//                     Sing Along (she hums a note to one of you: gather on them and sing it back together).
//   Summer            Growth Rings (a tree's rings, standing upright round her: out, in, out); Tuck In (her moss quilt
//                     tucks in one half of the room, then the other: move to the open side, then back across,
//                     or up onto a shelf); Undergrowth (brambles fill the floor for a few beats: up onto the
//                     root shelves); Sing Along.
//   Sing Her to Sleep  she clutches Elder Yomogi and her song falters: four note stones light up one after
//                     another, on the floor and up on the low shelves; someone stands on each as it chimes, singing
//                     a line back to her. Each line loosens her hold; after the fourth she lets him go. A stone
//                     nobody stands on: she holds on tighter (a soft hit on everyone) and it comes round again.
//                     She can't be beaten till he's free (a strong group would miss the heart of her story): the
//                     last tenth of her health waits for it, and if she's worn down to that early, she turns to him
//                     as soon as her cast is done. (Her own, 2026-11-30, in place of Gnarlroot's
//                     Root Tendrils: FFXIV's towers in her lullaby.)
//   Winter (the end)  Stay With Me (she reaches for one of you: that one stays in her arms to the song's last
//                     note; anyone else in reach is swept aside, and if the one she reached for walks away, the
//                     song breaks over everyone); The Last Leaves (a wave of falling leaves sweeps the room: follow
//                     on behind it); Hush (her softest note, over everyone); and the rest.
// Her state for her rig: m.cast / m.castPose ('pat', 'sow', 'leaves', 'hum', 'rings', 'tuck', 'bow', 'cradle',
// 'reach', 'release', 'hush'), m.mech.phase, m.phaseAt, m.holding (clutching Yomogi: { at, sung, lineAt, missAt },
// how many lines have been sung back and when, and when a stone was missed), m.letGo (when he went free), m.saying
// ({ line, at, dur }: her lullaby's line).

import { addZone, callout, hurtMember } from './dungeon.js';
import { navOf } from './nav.js';
import { runRotation, actDone, storyAt, footY, buster, stack, spread, tankOf, raidwide } from './bossfight.js';

export const ALDER_MECHS = new Set(['alder']);
const AL = { pat: 300, seed: 150, leaf: 130, note: 360, ring: 170, tuck: 200, bramble: 60, embrace: 240, broken: 260, last: 170, hush: 190, squeeze: 140 };
const floorOf = (w) => ({ x0: 60, x1: w.map.width - 60 });
// (a timed sequence, laid out all at once: the group dodges each piece only as it comes due, world/dungeon.js
// dodgeable, so a step out and then a step in reads as two moves, not as nowhere to stand)
const DUE = 1.3;

// Her lullaby, a line a cast, round and round (Mossback's sentence, sung: its last line, "thank you for staying",
// is the end of the fight, data/scenes.js hollow_sleep).
export const LULLABY = [
  'Hush now, little ones,',
  'the old tree hums for you.',
  'You sang to me so softly,',
  'and so I fell asleep.',
  'A hundred years of dreaming...',
  'then a star went ding,',
  'and all of you ran off,',
  'all but one small one,',
  'who stayed until the end.',
  'So I held on, so tight,',
  "and now you've come here too,",
  'so hush now, little ones...',
];

// ---------- Spring ----------
// There, There: the tank's marker, a pat on the head from her bark hand (a heavy one).
const PAT = { gap: 2.9, look: 'alPat', cast: 'There, There', dur: 2.6, pose: 'pat', sub: "She reaches to pat the tank's head: everyone else, step clear!", run: (w, m, up) => buster(w, m, tankOf(up), AL.pat, 2.6, 86) };

// Seed Sowing: seeds scattered on everyone's spot and a few more, nearest her first, each bursting into a bramble
// bloom a beat after the last.
function sow(w, m, up, dur) {
  const F = floorOf(w);
  const gy = w.map.groundY;
  // (on whatever each is standing on: a shelf is no way out of them)
  const spots = up.map((g) => [g.body.x, footY(w, g.body)]);
  for (let k = 0; k < 2; k++) spots.push([F.x0 + Math.random() * (F.x1 - F.x0), gy]);
  spots.sort((a, b) => Math.abs(a[0] - m.x) - Math.abs(b[0] - m.x));
  spots.forEach(([x, y], i) => addZone(w, { kind: 'circle', x, y, w: 72, warn: dur + i * 0.32, damage: AL.seed, from: m, noSprout: true, look: 'alSeed', seed: i, dodgeIn: DUE, call: 'seeds' }));
}
const SOW = { gap: 2.9, look: null, cast: 'Seed Sowing', dur: 2.5, pose: 'sow', sub: 'Seeds scattered all over: step off each one before it blooms!', run: (w, m, up) => sow(w, m, up, 2.5) };

// Falling Leaves: a big leaf drifting down onto each of you.
const LEAVES = { gap: 2.9, look: 'alLeaf', cast: 'Falling Leaves', dur: 2.4, pose: 'leaves', sub: 'A leaf drifts down onto each of you: spread out!', run: (w, m, up) => spread(w, m, up, AL.leaf, 2.4, 72) };

// Sing Along: a note hummed to one of you (never the tank): everyone gathers on them and sings it back.
function singAlong(w, m, up, dur) {
  const pool = up.filter((g) => g.role !== 'tank');
  const g = (pool.length ? pool : up)[Math.floor(Math.random() * (pool.length || up.length))];
  stack(w, m, g, AL.note, dur, Math.min(3, up.length), 112);
}
const SING = { gap: 2.9, look: 'alNote', cast: 'Sing Along', dur: 3, pose: 'hum', sub: 'She hums a note to one of you: everyone gather on them and sing it back!', run: (w, m, up) => singAlong(w, m, up, 3) };

// ---------- Summer ----------
// Growth Rings: the rings of a tree, seen from the side as you'd see them on a cut trunk, standing upright round her:
// the middle of it (out!), then all that's outside it, floor to roof (in!), then the middle again.
// (Each shows only as the one before it is landing, `showAt`, so there's never more than one to read.)
function rings(w, m, dur) {
  const gy = w.map.groundY;
  addZone(w, { kind: 'circle', round: true, x: m.x, y: gy, w: 280, warn: dur, damage: AL.ring, from: m, noSprout: true, look: 'alRing', ring: 0, dodgeIn: DUE });
  addZone(w, { kind: 'donut', tall: true, x: m.x, y: gy, w: w.map.width * 3, inner: 124, warn: dur + 1.7, damage: AL.ring, from: m, look: 'alRing', ring: 1, showAt: dur - 0.1, dodgeIn: DUE });
  addZone(w, { kind: 'circle', round: true, x: m.x, y: gy, w: 280, warn: dur + 3.3, damage: AL.ring, from: m, noSprout: true, look: 'alRing', ring: 2, showAt: dur + 1.6, dodgeIn: DUE });
}
const RINGS = { gap: 2.9, look: null, cast: 'Growth Rings', dur: 2.6, pose: 'rings', sub: 'Rings of new wood grow out from her: out, then in, then out again!', run: (w, m) => rings(w, m, 2.6) };

// Tuck In: her moss quilt pulled in from one wall right up to her, tucking that half of the room in; then the other
// half, from the other wall: move to the open side, then back across once the first is down. (The second shows
// only as the first is landing, `showAt`, and the group crosses back for it only then, `dodgeIn`.)
const TUCK_AFTER = 2.2;
function tuck(w, m, dur) {
  const W = w.map.width;
  const first = Math.random() < 0.5 ? -1 : 1;
  const over = 26;
  [first, -first].forEach((side, k) => {
    const [a, b] = side < 0 ? [0, m.x + over] : [m.x - over, W];
    addZone(w, { kind: 'band', x: a, w: b - a, warn: dur + k * TUCK_AFTER, damage: AL.tuck, from: m, look: 'alRoot', side, step: k, dir: -side, showAt: k ? dur - 0.5 : 0, dodgeIn: k ? TUCK_AFTER - 0.5 : undefined });
  });
}
const TUCK = { gap: 2.9, look: null, cast: 'Tuck In', dur: 2.6, pose: 'tuck', sub: 'Her quilt tucks in one half of the room, then the other: move to the open side, then back, or get up onto a shelf!', run: (w, m) => tuck(w, m, 2.6) };

// Undergrowth: brambles grow up over the whole floor and stay a few beats: up onto the root shelves. (The group
// head for the shelves while it's coming: alderUndergrowth, world/hollow.js floodComing.)
const BRAMBLE_BEATS = 6;
const BRAMBLE_EVERY = 0.75;
function undergrowth(w, m, dur) {
  const room = w.dungeon.room;
  room.undergrowth = { at: w.now, from: w.now + dur, until: w.now + dur + BRAMBLE_BEATS * BRAMBLE_EVERY + 0.4 };
  // (soft: no screen shake each beat; the first beat's landing holds the whole while, so its look draws one row
  // of brambles for all of it, render/alder/looks.js)
  const all = BRAMBLE_BEATS * BRAMBLE_EVERY + 0.4;
  for (let k = 0; k < BRAMBLE_BEATS; k++) addZone(w, { kind: 'floor', x: 0, w: w.map.width, warn: dur + k * BRAMBLE_EVERY, damage: AL.bramble, from: m, look: 'alBramble', tick: k, of: BRAMBLE_BEATS, every: BRAMBLE_EVERY, soft: true, noJump: true, call: 'brambles', hold: k === 0 ? all : undefined });
}
const UNDER = { gap: 2.9, look: null, cast: 'Undergrowth', dur: 3, pose: 'bow', sub: 'Brambles are growing over the floor: get up onto the root shelves!', run: (w, m) => undergrowth(w, m, 3) };
// Whether brambles are coming or here (world/hollow.js floodComing: the group take to the shelves).
export const alderUndergrowth = (world) => {
  const u = world.dungeon?.room?.undergrowth;
  return Boolean(u && world.now < u.until);
};

// ---------- Winter ----------
// Stay With Me: she reaches for one of you (never the tank): that one must stay in her arms to the song's end;
// anyone else in reach is swept gently aside, and if the one she reached for walks away, the song breaks over
// everyone.
const ARMS = 150;
function stayWithMe(w, m, up, dur) {
  const pool = up.filter((g) => g.role !== 'tank');
  const g = (pool.length ? pool : up)[Math.floor(Math.random() * (pool.length || up.length))];
  if (!g) return;
  m.mech.chosen = { id: g.id, until: w.now + dur };
  const near = (b) => Math.abs(b.x - m.x) < ARMS && Math.abs(b.y - m.y) < 70;
  addZone(w, {
    // (`chosen`, not `target`: a target's marker would follow them, and this stays on her; where they stand,
    // hx/hy, kept up to date by alderBoss for her look)
    kind: 'raid', x: m.x, y: w.map.groundY, w: ARMS * 2, warn: dur, damage: 0, from: m, look: 'alEmbrace', chosen: g.id, arms: ARMS, hx: g.body.x, hy: g.body.y,
    onLand: (world, z, members) => {
      const held = members.find((x) => x.id === g.id);
      const stayed = Boolean(held && near(held.body));
      for (const x of members) if (x.id !== g.id && near(x.body)) hurtMember(world, x, AL.embrace, m.x, { knock: true });
      if (stayed) {
        (world.dungeon.room.marks ??= []).push({ id: g.id, body: held.body, until: world.now + 1.6, kind: 'held' });
        z.stayed = true;
      } else {
        for (const x of members) hurtMember(world, x, AL.broken, m.x, { knock: false });
        z.broke = true;
        callout(world, 'The song broke off!', 'Whoever she reaches for must stay with her to the end');
      }
      m.mech.chosen = null;
    },
  });
}
const STAY = { gap: 2.9, look: null, cast: 'Stay With Me', dur: 3.4, pose: 'reach', sub: 'She reaches for one of you: that one, stay in her arms! Everyone else, keep out!', run: (w, m, up) => stayWithMe(w, m, up, 3.4) };
// Who she's reaching for now, for the group (world/dungeon.js roleThink): { id, x, r } or null.
export function stayWith(world) {
  const m = world.mobs?.find((o) => ALDER_MECHS.has(o.def.mech) && o.hp > 0 && o.mech?.chosen && world.now < o.mech.chosen.until);
  return m ? { id: m.mech.chosen.id, x: m.x, r: ARMS } : null;
}

// The Last Leaves: a wave of falling leaves, from the roof down, sweeps the room from one wall to the other: follow on
// behind it (no shelf is out of it).
function lastLeaves(w, m, dur) {
  const F = floorOf(w);
  const n = 5;
  const bw = (F.x1 - F.x0) / n;
  const dir = Math.random() < 0.5 ? 1 : -1;
  for (let k = 0; k < n; k++) {
    const x = dir > 0 ? F.x0 + k * bw : F.x1 - (k + 1) * bw;
    addZone(w, { kind: 'band', tall: true, x: x - 14, w: bw + 28, warn: dur + k * 0.6, damage: AL.last, from: m, look: 'alLast', dir, step: k, of: n, dodgeIn: DUE });
  }
}
const LAST = { gap: 2.9, look: null, cast: 'The Last Leaves', dur: 2.6, pose: 'release', sub: 'The last leaves sweep across the room: follow along behind the wave!', run: (w, m) => lastLeaves(w, m, 2.6) };

// Hush: her softest note, over everyone (a check on the healer).
const HUSH = { gap: 2.9, look: 'alHush', cast: 'Hush', dur: 3, pose: 'hush', sub: 'Hush... her softest note washes over everyone: heal up!', run: (w, m) => raidwide(w, m, AL.hush, 3) };

// While she holds on to Elder Yomogi: she keeps humming, cradling him (her casts drawn from her cradle).
const cradled = (step) => ({ ...step, pose: 'cradle' });

const SPRING = [PAT, SOW, LEAVES, SING];
const SUMMER = [RINGS, TUCK, UNDER, SING];
const HOLDING = [{ ...cradled(LEAVES), gap: 4.2 }];
const WINTER = [STAY, LAST, PAT, HUSH, LEAVES, RINGS, SING, TUCK];
// (for tests and the studio)
export const AL_ROTATIONS = { spring: SPRING, summer: SUMMER, holding: HOLDING, winter: WINTER };

// (how far her song has got, for her room: 0 spring, 1 summer, 2 holding on, 3 winter)
const SONG = [SPRING, SUMMER, HOLDING, WINTER];

// ---------- Sing Her to Sleep ----------
// Four note stones, one after another (two lit at most), each a line of her lullaby sung back to her by whoever
// stands on it as it chimes. A helper is picked for each as it lights (the nearest not already on one, the tank
// last: world/dungeon.js roleThink sends them); anyone standing on it sings it.
export const STONE_LINES = ['Hush now, Mother Alder,', 'the little ones are here,', 'we stayed until the end,', 'so you can let him go.'];
const STONE = { warn: 4.4, every: 2.8, r: 34, live: 2, need: 4 };
// Where they light, in order: the floor off to one side of her, a low shelf on her other side, a low shelf back on
// the first side, the floor out on the other side (a short hop up at most; the floor if a side has no low shelf).
function stoneSpots(world, m) {
  const map = world.map;
  const G = map.groundY;
  const W = map.width;
  // (her own room: the little ones' four singing seats, two on the floor and two up on the low balconies, one of
  // each either side of her: data/maps.js hollow6 alSeats, render/alderheart/)
  if (map.alSeats?.length === 4) {
    const mid = map.alSeats.reduce((s, [x]) => s + x, 0) / 4;
    const seat = (sd, up) => {
      const p = map.alSeats.find(([x, y]) => Math.sign(x - mid) === sd && (y < G - 4) === up) ?? map.alSeats[0];
      return { x: p[0], y: p[1] };
    };
    const a = Math.random() < 0.5 ? -1 : 1;
    return [seat(a, false), seat(-a, true), seat(a, true), seat(-a, false)];
  }
  const low = navOf(map).surfaces.filter((s) => !s.ground && G - s.y > 20 && G - s.y <= 110);
  const shelf = (sd) => {
    const c = low.map((s) => ({ x: (s.x1 + s.x2) / 2, y: s.y })).filter((p) => Math.sign(p.x - m.x) === sd && Math.abs(p.x - m.x) > 160).sort((p, q) => Math.abs(p.x - m.x) - Math.abs(q.x - m.x));
    return c[0] ?? floor(sd, 230);
  };
  const floor = (sd, d) => ({ x: Math.max(90, Math.min(W - 90, m.x + sd * d)), y: G });
  const a = Math.random() < 0.5 ? -1 : 1;
  return [floor(a, 380), shelf(-a), shelf(a), floor(-a, 380)];
}
// The stone a helper `id` has been picked for, if one is lit: { x, y } (world/dungeon.js roleThink).
export function alderStoneFor(world, id) {
  const z = world.dungeon?.zones.find((o) => o.look === 'alStone' && !o.hit && o.by === id);
  return z ? { x: z.x, y: z.y } : null;
}
function tickStones(world, m, s, up) {
  const ss = s.stones;
  const live = world.dungeon.zones.filter((z) => z.look === 'alStone' && !z.hit && z.from === m);
  if (world.now < ss.next || live.length >= STONE.live || !ss.queue.length) return;
  const spot = ss.queue.shift();
  ss.next = world.now + STONE.every;
  const taken = new Set(live.map((z) => z.by));
  const pick = up.filter((g) => g.bot && !taken.has(g.id)).sort((p, q) => Math.abs(p.body.x - spot.x) + (p.role === 'tank' ? 900 : 0) - Math.abs(q.body.x - spot.x) - (q.role === 'tank' ? 900 : 0))[0];
  addZone(world, {
    kind: 'circle', x: spot.x, y: spot.y, w: STONE.r * 2, warn: STONE.warn, damage: 0, from: m, look: 'alStone', soak: true, call: 'stone', by: pick?.id ?? null, shelf: spot.y < world.map.groundY,
    onLand: (w2, z, members) => {
      const on = members.filter((g) => Math.abs(g.body.x - z.x) < STONE.r + 4 && Math.abs(g.body.y - z.y) < 16);
      if (on.length) {
        // a line sung back to her: her hold loosens
        z.sung = true;
        z.text = STONE_LINES[Math.min(ss.sung, STONE_LINES.length - 1)];
        ss.sung++;
        if (m.holding) Object.assign(m.holding, { sung: ss.sung, lineAt: w2.now });
      } else {
        // missed: she holds on tighter, a soft hit on everyone, and that stone comes round again
        z.missed = true;
        ss.queue.push({ x: z.x, y: z.y });
        for (const g of members) hurtMember(w2, g, AL.squeeze, m.x, { knock: false });
        if (m.holding) m.holding.missAt = w2.now;
        callout(w2, 'She holds on tighter!', 'Stand on each note stone as it chimes to sing it back');
      }
    },
  });
}

// (a turn she takes mid-cast drops the cast: what it laid down still lands)
function endCast(m, s) {
  m.cast = null;
  m.castPose = null;
  m.windup = 0;
  if (s.rot) s.rot.end = null;
}

// Blows can't take the last tenth of her health till Yomogi is free (so she always gets to hold on to him first). (In
// whole points, the same ones her turn checks, so a blow stopped there turns her.)
const lastOf = (m) => Math.ceil(m.def.hp / 10);
export function alderDamage(m, damage) {
  if (!ALDER_MECHS.has(m.def.mech) || m.mech?.freed) return damage;
  return Math.max(0, Math.min(damage, m.hp - lastOf(m)));
}

export function alderBoss(world, m, up, dt) {
  const now = world.now;
  const room = world.dungeon.room;
  if (!m.mech && world.map) world.map.alSong = 0;
  const s = (m.mech ??= { phase: 1, line: 0 });
  // Sing Her to Sleep: summer sung through (or worn down to her last tenth before it, so nobody stands there hitting
  // her for nothing), she clutches Elder Yomogi, and the note stones begin.
  if (!s.held && !m.cast && ((s.phase === 2 && actDone(m, SUMMER)) || m.hp <= lastOf(m))) {
    s.held = true;
    s.phase = 3;
    endCast(m, s);
    m.holding = { at: now, sung: 0, lineAt: null, missAt: null };
    m.phaseAt = now;
    s.stones = { queue: stoneSpots(world, m), next: now + 1.9, sung: 0 };
    callout(world, "She's clutching Elder Yomogi!", 'Sing her lullaby back: stand on each note stone as it chimes');
  }
  if (s.held && !s.freed) tickStones(world, m, s, up);
  if (s.held && !s.freed && s.stones.sung >= STONE.need) {
    s.freed = true;
    s.phase = 4;
    endCast(m, s);
    m.holding = null;
    m.letGo = now;
    m.phaseAt = now;
    // (where he runs off to sit, safe: behind her, render/alder/index.js)
    m.yomogiX = Math.max(60, Math.min(world.map.width - 60, m.x - ((m.heading ?? m.dir ?? 1) < 0 ? -1 : 1) * 150));
    callout(world, 'Elder Yomogi is free!', 'Winter: she sings her lullaby to its end');
  }
  m.shield = Boolean(s.held && !s.freed);
  m.minHp = s.freed ? 0 : lastOf(m);
  // (spring sung through: Summer)
  if (s.phase === 1 && actDone(m, SPRING)) {
    s.phase = 2;
    m.phaseAt = now;
    callout(world, 'Summer!', 'The Hollow grows round her: watch the rings, the roots and the floor!');
  }
  if (s.chosen && now > s.chosen.until + 0.5) s.chosen = null;
  // (where the one she reaches for is, for her look's vine and heart)
  for (const z of world.dungeon.zones) {
    if (z.look !== 'alEmbrace' || z.hit || z.from !== m) continue;
    const g = up.find((o) => o.id === z.chosen);
    if (g) {
      z.hx = g.body.x;
      z.hy = g.body.y;
    }
  }
  if (room.undergrowth && now > room.undergrowth.until) room.undergrowth = null;
  // (a turn of the season: her own little moment before the next cast)
  if (m.phaseAt != null && now - m.phaseAt < 1.8) return true;
  if (world.map) world.map.alSong = (world.map.alSong ?? 0) + (storyAt(m, SONG, now) - (world.map.alSong ?? 0)) * Math.min(1, dt * 0.8);
  const list = SONG[s.phase - 1];
  const was = m.cast;
  const busy = runRotation(world, m, list, up, dt, { quicken: s.phase === 4 });
  // each new cast sings the next line of her lullaby over her head
  if (m.cast && m.cast !== was) {
    m.saying = { line: LULLABY[s.line % LULLABY.length], at: now, dur: m.cast.dur };
    s.line++;
  }
  return busy;
}
