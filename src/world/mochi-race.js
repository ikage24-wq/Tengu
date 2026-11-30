// A Mochi race (docs/design/mochi.md step 5; the stages and ranks in data/mochi-race.js). From the
// Race Stadium's board you send one of your Mochi to a stage; the race plays on that stage's own
// course, your Mochi against five rivals, and you watch from the finish line with the crowd while
// the camera runs alongside your Mochi. Cheering (Up, or the Cheer button) gives it a burst of speed
// that costs it some of its stamina, so cheering all the way tires it out before the end.
//
// A course is a row of legs (world/stadium.js `race.legs`): along the ground, across water, up a
// climbing wall, and off an edge in a glide. Each racer goes on its own stats: Run points set its
// running speed (and its running style, so a baby who can't walk yet crawls), Swim its swimming (one
// who can't yet flails), Power its climbing, Fly how fast and how far it glides (one who can't yet
// drops); its Stamina how fast running tires it (the same tiring as in the Garden: render/mochi-
// anim.js STAMINAS, handed to the drawing as `m.tired`, so what you see is what is slowing it down),
// uphill tiring it more; tired, it runs slower, but it never stops. Hills slow it going up and
// speed it coming down; cloud fluff (`race.slow`) slows anyone wading through it. Its personality
// sets its pace through the race (data/mochi-race.js paceOf). The rivals are rolled from the stage,
// the rank and the hour, so everyone racing that stage that hour meets the same field.
//
// Racing with your party (net/mochi-race.js): the host's game runs the race, its friends' Mochi in
// the lanes after its own, and sends where everyone is a few times a second; each friend's game
// draws the race from that (easing the racers smoothly along), sends its cheers to the host, and at
// the end gives its own Mochi its own prize and medal.
//
// While a race is on (world.race), the world holds still around it (world/world.js updateWorld).
//   world.race = { stageId, rank, phase ('ready' | 'run' | 'done'), t (seconds in this phase),
//     clock (seconds since Go), racers: [{ rec, name, owner, you, lane, leg, x, y, climbed, m, ... }],
//     me (which racer is yours), party (the host's: its friends' ids), remote (a friend's: the
//     host's id), back (a friend's: where it was before), first, finished, results, prize, cam }

import { learn } from './mochi-brain.js';
import { MAPS } from '../data/maps.js';
import { rollMochi, seededRandom, STATS } from '../data/mochi-genes.js';
import { wearFor, tierForPoints } from '../data/mochi-wardrobe.js';
import { newRecord, evolve, styleOf, STYLE_POINTS, CANT_POINTS as CANT } from '../data/mochi-raise.js';
import { RACE_STAGES, RACE_RANKS, RANK_ORDER, RIVAL_NAMES, paceOf, CHEER, RACE_TAIL, RACE_MAX, prizeOf, MEDALS, medalKey, rankOpen, STACK_L, STACK_GRAB, STACK_REL, BELL_L, BELL_AT, CART_BEAT } from '../data/mochi-race.js';
import { groundAt, waterAt } from './physics.js';
import { addItem } from '../core/inventory.js';
import { mochiVoice, voiceAction } from './mochi-voice.js';
import { DRESS, dressFor } from '../data/mochi-dress.js';
import { loadMap } from './world.js';
import { noteDaily } from './garden-life.js';

// Its styles' speeds (render/mochi-anim.js GAITS, SWIMS, CLIMBS, FLIES); between two styles, its
// speed climbs with its points. One who can't yet: crawls, flails, drops.
const GAIT_SPEED = [34, 60, 80, 104, 136, 168];
const SWIM_SPEED = [26, 44, 64, 88, 112, 140];
const CLIMB_SPEED = [8, 16, 26, 40, 56, 74];
const FLY_SPEED = [30, 52, 60, 92, 128, 160];
const SCOOT = 10;
const FLAIL = 18;
const FLOP = 40;
// How steeply it glides down, by its Fly style (one who can't fly yet just drops).
const GLIDE_SLOPE = [1.5, 1.2, 0.95, 0.75, 0.6, 0.5];
const DROP = 3;
// Its Stamina style: how fast running tires it, and how tired it can get (render/mochi-anim.js
// STAMINAS). Tired, it runs slower; it never stops for a rest (2026-11-13: stopping mid-race to
// catch its breath wasn't fun). What's left of its stamina bar above the most running can tire it
// is what it has for cheering, so even the least stamina-ed has a little.
const STAMINA = [[1 / 5, 0.8], [1 / 8, 0.68], [1 / 12, 0.54], [1 / 18, 0.4], [1 / 30, 0.25], [0, 0]];
// How far before a fork you can still choose your way.
export const FORK_NEAR = 700;
// How much slower it runs, all tired out (more on a course that's hard going, `course.drag`); how
// much a hill slows it going up (and speeds it coming
// down), and how much more going up tires it. Wading through cloud fluff, everyone goes at much the
// same slow pace (a quick runner only a little quicker): the further a glide carries it, the less of
// it there is.
// Tired, it's pulled down toward a plod (`PLOD`, the same for everyone, so a worn-out sprinter is
// no quicker than a worn-out slowpoke): `TIRED_SLOW` of the way at its most tired, never more than
// `TIRED_MAX` however hard the going.
const TIRED_SLOW = 0.4;
const TIRED_MAX = 0.9;
const PLOD = 26;
const HILL_SPEED = 1.4;
const HILL_TIRE = 3;
const WADE = 22;
// At a climbing wall each lane takes its own spot along the wall's foot; at the top it steps this
// far onto the ledge.
const WALL_GAP = 8;
const WALL_LANE = 6;
const LIP = 8;
// A boulder to smash (`{ kind: 'smash', x, hp }`): one in each lane, a little further back the further
// out the lane, and the racer stands this far short of its middle. It hits once a swing of the smash
// move (render/mochi-anim.js 'smash': SMASH_HIT long, landing SMASH_AT in), each hit worth more the
// stronger it is (and a cheer behind it), until the boulder bursts and it runs on.
export const SMASH_LANE = 30;
const SMASH_REACH = 30;
const SMASH_HIT = 0.8;
// (A frame after the fists land at 0.55, so the flash and the chips follow the blow, never lead it.)
const SMASH_AT = 0.57;
export const boulderX = (leg, r) => leg.x - r.lane * SMASH_LANE;
// (Its boulder burst, or its mochi pounded smooth: a quick "Yes!" this long before it runs on.)
export const WIN_BEAT = 0.5;
// A snowball to roll (`{ kind: 'roll', x, to }`, Mochitsuki Mountain, 2026-11-16): one in each lane at
// the foot of the slope (staggered like the boulders), small. The racer puts its paws to it and
// pushes it up to `to`, the snow it gathers making it bigger and bigger (ROLL_R, radius in px), as
// fast as its Power pushes (ROLL_V, by range; a cheer behind it helps) - in shoves for the strong
// ones, each a surge (ROLL_PULSE: how hard, and where in its move's beat, ROLL_BEAT). A weak one
// can't always hold it: now and then it slips back a little and digs in again (ROLL_SLIP, by its
// seed, the same on every screen; never while it's being cheered). At the top it gives it a last
// shove into the drift there, where it stays, a "Yes!", and it runs on.
export const ROLL_R = [9, 23];
export const ROLL_V = [21, 28, 36, 45, 55, 66];
export const ROLL_BEAT = [1.0, 0.9, 0.8, 0.8, 0.7, 0.7];
// (Each peak is where its move's shove lands in the beat, counted from the move's start: roll3's at
// 0.54 s of its 0.8 s beat, roll4's hop at 0.48 of 0.7.)
const ROLL_PULSE = [[0.3, 0.45], [0.3, 0.47], [0.35, 0.5], [0.85, 0.675], [0.95, 0.686], [0.25, 0.53]];
export const ROLL_SLIP = { secs: 0.7, back: 14, gap: [2.6, 4.4] };
// (Where a lane's snowball starts and ends, its middle; how big it is there; how far behind it the
// racer stands to have its paws on it - at chest height, ROLL_PAW up, on the ball's curve.)
export const ballStart = (leg, r) => leg.x - r.lane * SMASH_LANE;
export const ballEnd = (leg, r) => leg.to - r.lane * SMASH_LANE;
export const ballRadius = (leg, r, x) => ROLL_R[0] + (ROLL_R[1] - ROLL_R[0]) * Math.max(0, Math.min(1, (x - ballStart(leg, r)) / Math.max(1, ballEnd(leg, r) - ballStart(leg, r))));
// A kagami-mochi to stack (`{ kind: 'stack', x }`, Mochitsuki Mountain, 2026-11-16): in each lane a
// little wooden offering stand (staggered like the boulders) and, at the racer's feet, a tub with the
// three pieces waiting in it - a big round mochi, a smaller one, the bitter orange for the top. The
// racer lifts each out and sets it on the stand, one a lift (STACK_L long, by range: a weak one slow
// and straining, a strong one hoisting it up in a moment, the strongest two tossing it on): out of
// the tub at STACK_GRAB of the lift, out of its paws at STACK_REL, and down on the stack STACK_FLY
// later. A weak one's stack wobbles as the small one lands and it has to steady it (STACK_STEADY)
// before the orange goes on - every time for the weakest, by its seed for the next (the same on every
// screen), never while it's being cheered. Crowned, a "Yes!", and on.
export const STACK_FLY = [0.24, 0.22, 0.2, 0.2, 0.32, 0.34];
export const STACK_STEADY = 1.0;
// (The stand's middle, this far ahead of the racer; its tub, just in front of its feet; each lane's
// a little further back than the boulders', so every racer's tub and stand are its own to see.)
export const STACK_REACH = 18;
export const STACK_TUB = 6;
export const STACK_LANE = 40;
export const standX = (leg, r) => leg.x - r.lane * STACK_LANE;
// A temple bell to ring (`{ kind: 'bell', x, need }`, Mochitsuki Mountain, 2026-11-16 - the New Year's
// Eve bells, rung before the mochi-making): in each lane a little bell tower, its striker log hung
// beside the bell on two ropes and a pull-rope from its end. The racer pulls it back and drives it
// into the bell, one strike a pull (BELL_L long by range, the log meeting the bell at BELL_AT of it),
// each counting 1 + power/700 (a cheer adds to it) towards `need`: the weakest four strikes, the
// strongest one mighty gong. Rung, a "Yes!", and on.
export const BELL_REACH = 34;
export const BELL_LANE = 54;
export const bellX = (leg, r) => leg.x - r.lane * BELL_LANE;
// A cart of rice to haul (`{ kind: 'cart', x, to }`, Mochitsuki Mountain, 2026-11-16 - the rice for the
// mochi, up to the top where it's made): in each lane a big wooden cart loaded with straw rice bales,
// waiting on the upper slope, nose to tail with the next lane's (staggered like the snowballs). The
// racer steps in between its shafts and hauls it up to `to`, as fast as its Power lets it (CART_V,
// by range; a cheer behind it helps), in tugs for the strong ones (CART_PULSE, in step with its move's
// beat, CART_BEAT), and leaves it parked there. A weak one's wheel can sink in a rut once on the way
// (by its seed, the same on every screen; never while it's being cheered) and it has to heave it free
// (CART_STUCK). Parked, a "Yes!", and on.
export const CART_V = [22, 28, 36, 45, 55, 66];
const CART_PULSE = [[0.3, 0.45], [0.3, 0.47], [0.35, 0.5], [0.85, 0.675], [0.95, 0.686], [0.25, 0.53]];
export const CART_STUCK = 0.9;
export const cartStart = (leg, r) => leg.x - r.lane * SMASH_LANE;
export const cartEnd = (leg, r) => leg.to - r.lane * SMASH_LANE;
const ROLL_PAW = 9;
const ROLL_REACH = 3;
export const behindBall = (R0) => Math.sqrt(Math.max(0, R0 * R0 - (R0 - Math.min(ROLL_PAW, 2 * R0 - 1)) ** 2)) + ROLL_REACH;
// Hurdles (`{ kind: 'hurdle', x, h }`, Tanabata Hurdles): a bamboo bar `h` px high across the track
// at x, the same one for everyone. Each racer leaps it as it comes: as high as its Fly takes it
// (JUMP_H, by its range; its own way of jumping too, render/mochi-anim.js hurdle0-5), as far as its
// Run carries it (on through the air at the speed it came in), and a cheer just before gives it a
// lift. Clear, and it's away; a little short, a toe catches the bar - a stumble as it lands; well
// short, and it goes over in a heap (down on its face, sat up dizzy, back up; a cheer while it's
// down gets it up quicker). A little luck in every jump, from its seed, the same on every screen.
export const JUMP_H = [12, 16, 20, 25, 29, 34];
export const JUMP_T = [0.4, 0.45, 0.5, 0.55, 0.6, 0.66];
const JUMP_LUCK = 3.5;
const JUMP_CHEER = 5;
// (Every jump: a crouch on the ground first, `pre`; then the air; then the landing - a dip of the
// knees and a little spring back up, on at nearly full speed, `land`; a clipped one stumbles on
// instead, slowing, for `stumble`.)
export const JUMP_PHASE = { pre: 0.08, land: 0.12, stumble: 0.42 };
// (A fall: it meets the bar at `hit`, is face down on the far side by `down`, back on its feet at
// `up`, all from the start of its jump; cheered while it's down, the getting up goes `quick` times
// as fast. Back up, still a little dizzy, it shakes it off and gets going again from a standstill,
// `shake` of its speed back a second: a fall costs it, so a Mochi that jumps higher is the quicker.)
export const FALL = { hit: 0.3, down: 0.54, up: 1.83, quick: 1.8, shake: 0.45 };
// (How fast it gets back up to speed after a trip: its speed's share back a second. After a toe
// caught on a bar it's slowed right down and finds its stride again more slowly, `CLIP`: a clipped
// bar costs a little, so even a master's last few points of Fly count.)
const RAMP_RATE = 1.8;
const CLIP = { from: 0.2, rate: 1.2 };
// A hurdle's bar in a race at `rank` (data/mochi-race.js RACE_RANKS `bars`): the course's own height, set
// for the rank's jumpers. The drawing stands it at this height too (render/race.js).
export const barOf = (leg, rank) => Math.round(leg.h * (RACE_RANKS[rank]?.bars ?? 1));
// Its jump at hurdle `leg`: how high (world px), how it goes, and how far it takes off before it.
function jumpOf(R, r, leg, course) {
  const s = r.rec.stats;
  const tier = styleOf(s.fly.points);
  const idx = course.legs.indexOf(leg);
  const rng = seededRandom(Math.floor(r.seed * 1000) + idx * 131 + 7);
  const cheered = R.clock < (r.cheerUntil ?? 0);
  const H = JUMP_H[tier] * (r.m.size === 'baby' ? 0.85 : 1) + (rng() * 2 - 1) * JUMP_LUCK + (cheered ? JUMP_CHEER : 0);
  const margin = H - barOf(leg, R.rank);
  // (Short by a little, a toe catches; by more, over it goes. The first two, the low ones, never knock anyone
  // down: a weak jumper is safe there, whatever its luck.)
  const first = course.legs.slice(0, idx).filter((l) => l.kind === 'hurdle').length < 2;
  const outcome = margin >= 3 ? 'clear' : margin >= -2 || first ? 'clip' : 'fall';
  return { tier, H, outcome, cheered, idx, T: JUMP_T[tier] };
}
const takeoffOf = (r) => Math.max(30, r.m.speed || runSpeed(r.rec.stats.run.points)) * (JUMP_PHASE.pre + JUMP_T[styleOf(r.rec.stats.fly.points)] / 2);

// The mochi pounding at the top (`{ kind: 'pound', x, need }`): a wooden mortar of mochi in each
// lane, staggered like the boulders. One pound a swing of the 'pound' move (POUND_HIT long, the
// mallet landing POUND_AT in), each worth more the stronger it is; when the mochi is smooth
// (`need` worth of pounding) it's off to the line.
const POUND_REACH = 22;
const POUND_HIT = 0.8;
// (Likewise a frame after the mallet lands at 0.5.)
const POUND_AT = 0.52;
// Off the mark: from a standing start to full speed over the first moments after Go.
const GETAWAY = [0.35, 1.3];
// Off the launch: a little hop up before the glide takes it down (px high, over how far along).
const HOP = [10, 70];
// Up a launch ramp: on a course with one drawn (render/courseart.js, Cloud Glide's), the run that
// ends at a glide climbs the ramp's last stretch, so the racers run up it and leap off its top.
// [where it starts before the edge, where its top starts, how high it rises] (px).
const RAMP = [60, 4, 13];
export function rampLift(map, course, r) {
  if (!map.look?.launchArt) return 0;
  const leg = legOf(course, r);
  const next = course.legs[r.leg + 1];
  if (leg?.kind !== 'run' || next?.kind !== 'glide') return 0;
  const u = (r.x - (leg.to - RAMP[0])) / (RAMP[0] - RAMP[1]);
  return u <= 0 ? 0 : RAMP[2] * Math.min(1, u);
}
// The countdown before Go; and how long the results show before Up can take you back.
export const COUNTDOWN = 3;
const LEAVE_AFTER = 1;
// Before the countdown, the race's opening (a cutscene; Up skips it): the camera sweeps along the
// course from the finish back to the start (`sweep` s), then each racer on the line gets its card
// (`card` s each). `introLen`: how long all of it takes; the countdown follows.
export const INTRO = { sweep: 2.6, card: 0.7 };
export const introLen = (R) => INTRO.sweep + INTRO.card * R.racers.length;
// The finish: as the first one crosses, a moment in slow motion (`secs` real seconds at `rate`).
export const SLOW_MO = { secs: 1.4, rate: 0.3 };
// After the race, the podium (render/race.js): the top three hop up onto it (`hop` s each, a beat
// apart) and cheer, confetti flying, for `secs` seconds (Up skips it once it's begun); then the
// results. It stands in front of the stands, `x` past the finish; each place's block, how far
// across from its middle and how tall.
// (Long Hill Run's hilltop picnics sit back on the flat top; the top's edge, where yours tips over
// and runs down, is this far on.)
export const CREST_AHEAD = 50;
export const PODIUM = { secs: 5, x: 150, skipAfter: 1.2, hop: 0.6, blocks: [[0, 26], [-36, 18], [36, 12]] };
export const podiumSpot = (course, place) => ({ x: course.finish + PODIUM.x + PODIUM.blocks[place - 1][0], h: PODIUM.blocks[place - 1][1] });
// On the line before Go each lane stands a little apart (so each can be seen), closing up over the
// first moments of the race (only how they're drawn: everyone runs the same course).
const LINEUP = { gap: 19, close: 1.2 };
export function lineupOffset(R, r) {
  const at = (r.lane - (R.racers.length - 1) / 2) * LINEUP.gap;
  return R.phase === 'ready' ? at : R.phase === 'run' ? at * Math.max(0, 1 - R.clock / LINEUP.close) : 0;
}

function speedOf(table, points, cantBelow, cantSpeed) {
  if (points < cantBelow) return cantSpeed;
  const i = styleOf(points);
  if (i >= table.length - 1) return Math.min(table[i] * 1.2, table[i] + (points - STYLE_POINTS[i]) * 0.02);
  const k = (points - STYLE_POINTS[i]) / (STYLE_POINTS[i + 1] - STYLE_POINTS[i]);
  return table[i] + (table[i + 1] - table[i]) * k;
}
export const runSpeed = (points) => speedOf(GAIT_SPEED, points, CANT.run, SCOOT);

const hashStr = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
export const raceHour = (now = Date.now()) => Math.floor(now / 3.6e6);

// The five rivals for a stage and rank this hour: rolled Mochi with stats in the rank's range
// (mostly toward its low end), some of them grown (more, the higher the rank), each with a name.
export function rivalsFor(stageId, rank, hour) {
  const rng = seededRandom(hashStr(`${stageId}|${rank}|${hour}`));
  const [lo, hi] = RACE_RANKS[rank].rivals;
  const names = [...RIVAL_NAMES];
  const out = [];
  for (let k = 0; k < 5; k++) {
    const rec = newRecord(rollMochi(Math.floor(rng() * 1e9)));
    for (const st of STATS) {
      // (A rival can always walk: a Hatchling field rolled under that only crawled, 2026-11-13.)
      const floor = st === 'run' ? Math.max(lo, CANT.run) : lo;
      const p = Math.round(floor + (hi - floor) * rng() ** 1.4);
      Object.assign(rec.stats[st], { points: p, level: Math.max(1, Math.min(99, Math.round(p / 16))) });
    }
    if (rng() < RACE_RANKS[rank].grown) {
      Object.assign(rec, { age: 99999, mood: 80 });
      evolve(rec, rng);
    }
    // Dressed for its standing (data/mochi-wardrobe.js): a Hatchling field is in plain cloth and a
    // Master field in gold, so you can see what you are up against from the start line.
    const level = STATS.reduce((sum, st) => sum + rec.stats[st].points, 0) / STATS.length;
    rec.wear = wearFor(Math.floor(rng() * 1e9), tierForPoints(level));
    out.push({ rec, name: names.splice(Math.floor(rng() * names.length), 1)[0] });
  }
  return out;
}

// How far along the course a racer is (along the ground and water, and up the walls).
export const progressOf = (course, r) => r.x - course.start + r.climbed;

// Sends `rec` (one of your Mochi) to race stage `stageId` at `rank`. Returns false if it can't.
// A party race (net/mochi-race.js) hands over its `field` ([{ rec, name, owner }]) and which of it
// is yours (`me`); the host its friends' ids (`party`), a friend the host's (`remote`) and where to
// go back to after (`back`).
export function startRace(world, rec, stageId, rank = 'beginner', opts = {}) {
  const stage = RACE_STAGES[stageId];
  // (A friend's party race is open to you whatever you've won: it's raced from their board.)
  const open = Boolean(opts.remote) || rankOpen(world.char, stageId, rank);
  if (!stage || !RACE_RANKS[rank] || !open || world.race || world.dungeon || world.trial || world.scene || !rec || rec.stage === 'egg') return false;
  const map = MAPS[stage.map];
  const course = map.race;
  // (`opts.hour`: a fixed hour's field and luck, for a test that must not change with the clock.)
  const hour = opts.hour ?? raceHour();
  const wobble = seededRandom(hashStr(`${stageId}|${rank}|${hour}|pace`));
  const me = opts.me ?? 0;
  // (Racing a friend's ghost: their Mochi in the next lane, the hour's rivals in the rest.)
  const ghost = opts.ghost ? [{ rec: opts.ghost.best.rec, name: `${opts.ghost.name}'s ghost`, ghost: opts.ghost.best.track }] : [];
  const field = (opts.field ?? [{ rec, name: null }, ...ghost, ...rivalsFor(stageId, rank, hour)]).slice(0, 6);
  // (Your own lane is your own Mochi: what the race gives it stays with it.)
  field[me] = { ...field[me], rec, name: null };
  const y0 = groundAt(map, course.start);
  world.race = {
    stageId, rank, phase: 'ready', t: 0, clock: 0, first: null, finished: 0, results: null, prize: 0, cheerAsk: false,
    me, party: opts.party ?? null, remote: opts.remote ?? null, back: opts.back ?? null, heard: Date.now() / 1000, sendIn: 0,
    racers: field.map((f, lane) => ({
      ...f, you: lane === me, lane, leg: 0, x: course.start, y: y0, climbed: 0, glide: null, seed: wobble() * 100, pace: paceOf(f.rec.personality),
      runFor: 0, cheerUntil: -1, cheerReady: CHEER.first, cheers: 0, perfects: 0, done: null, place: 0, reacted: false,
      // (At each fork, the way it would rather go: you can change yours on the way, ArrowDown.)
      alt: Object.fromEntries(course.legs.map((l, i) => [i, Boolean(l.alt && preferAlt(f.rec, l))]).filter(([, v]) => v)),
      m: { genes: f.rec, dir: 1, speed: 0, dist: course.start, size: f.rec.stage === 'mochiko' ? 'baby' : 'grown', mode: 'run', tired: 0, rest: false },
    })),
    cam: null,
  };
  loadMap(world, stage.map, 'start');
  // You watch from the finish, by the crowd at the near end of the stands, facing the runners (past
  // the podium, which stands on the grass between the finish arch and the stands).
  const at = course.finish + 280;
  Object.assign(world.body, { x: at, y: groundAt(world.map, at), vx: 0, vy: 0, facing: -1 });
  // (Your Mochi out with you is the one racing: it leaves your side till the race is over.)
  world.mochi = null;
  world.race.cam = { x: course.start, y: y0 };
  world.log(`${stage.name} (${RACE_RANKS[rank].name}): on your marks...`, '#ffc2d4');
  return true;
}

// What one cheer costs this Mochi, out of its stamina bar (0 to 1), and how fast it gets it back.
export const cheerCost = (rec) => CHEER.cost[0] - styleOf(rec.stats.stamina.points) * CHEER.cost[1];
const cheerBack = (rec) => CHEER.back[0] + styleOf(rec.stats.stamina.points) * CHEER.back[1];
// Whether it has the stamina left for a cheer now.
export const canAffordCheer = (r) => (r.m.tired ?? 0) + cheerCost(r.rec) <= 1.001;
// How a cheer now would land (data/mochi-race.js CHEER): 'perfect' the moment the button's full,
// and again on each beat after while it waits (every `CHEER.every`, like a metronome, so one too
// tired to cheer on the first beat can catch the next); 'good' between beats; 'soon' while it's
// still refilling. (A press just after a cheer, a double tap, isn't held against it.)
export const DOUBLE_TAP = 0.25;
export const beatOf = (R, r) => ((R.clock - r.cheerReady) % CHEER.every + CHEER.every) % CHEER.every;
export function cheerTiming(R, r, slack = 0) {
  if (R.clock + slack < r.cheerReady) return 'soon';
  const b = beatOf(R, r);
  return !r.fumbled && (b < CHEER.window + slack || b > CHEER.every - slack) ? 'perfect' : 'good';
}
// Cheers `r` on, as `kind` ('perfect' or 'good'; worked out here unless a friend's game sends it).
// Returns how it went ('perfect' or 'good') or false. (`slack`: a friend's cheer, sent
// from their game, may arrive a moment before the host's clock has it ready.)
export function cheer(R, r, kind = null, slack = 0) {
  if (R.phase !== 'run' || r.done != null) return false;
  const when = cheerTiming(R, r, slack);
  if (when === 'soon') {
    if (R.clock - (r.cheerAt ?? -9) > DOUBLE_TAP) Object.assign(r, { fumbled: true, soonAt: R.clock });
    return false;
  }
  if (!canAffordCheer(r)) return false;
  const how = kind ?? when;
  const p = how === 'perfect' ? CHEER.perfect : CHEER;
  Object.assign(r, { cheerUntil: R.clock + p.secs, cheerBoost: p.boost, cheerKind: how, cheerAt: R.clock, cheerReady: R.clock + CHEER.every, fumbled: false });
  r.spent = Math.min(1, (r.spent ?? 0) + cheerCost(r.rec) * (how === 'perfect' ? CHEER.perfect.cost : 1));
  r.cheers += 1;
  if (how === 'perfect') r.perfects += 1;
  return how;
}

// A fork: a leg with another way round (`alt`, say a boardwalk over a river beside the swim), and
// which way this racer takes it (`r.alt[leg]`: true for the other way).
export const legOf = (course, r) => {
  const l = course.legs[r.leg];
  return l?.alt && r.alt?.[r.leg] ? l.alt : l;
};
// The next fork ahead of this racer: { leg, at (where it starts) }, or null.
export function forkAhead(course, r) {
  for (let i = r.leg + 1; i < course.legs.length; i++) {
    if (course.legs[i].alt) return { leg: i, at: course.legs[i - 1].to ?? course.legs[i - 1].x };
  }
  return null;
}
// Which way a racer would rather go at a fork, by its stats: the other way if it's quicker there.
function preferAlt(rec, leg) {
  const s = rec.stats;
  const main = leg.kind === 'swim' ? speedOf(SWIM_SPEED, s.swim.points, CANT.swim, FLAIL) : runSpeed(s.run.points);
  const alt = (leg.alt.kind === 'run' ? runSpeed(s.run.points) : speedOf(SWIM_SPEED, s.swim.points, CANT.swim, FLAIL)) * (leg.alt.slow ?? 1);
  return alt > main;
}

// Where a run leg ends for this racer: at a climbing wall, each lane at its own spot along its foot.
function runEnd(course, r) {
  const next = course.legs[r.leg + 1];
  if (next?.kind === 'smash') return boulderX(next, r) - SMASH_REACH;
  if (next?.kind === 'pound') return boulderX(next, r) - POUND_REACH;
  if (next?.kind === 'roll') return ballStart(next, r) - behindBall(ROLL_R[0]);
  if (next?.kind === 'stack') return standX(next, r) - STACK_REACH;
  if (next?.kind === 'bell') return bellX(next, r) - BELL_REACH;
  if (next?.kind === 'cart') return cartStart(next, r);
  if (next?.kind === 'hurdle') return next.x - takeoffOf(r);
  return next?.kind === 'climb' ? next.x - WALL_GAP - r.lane * WALL_LANE : legOf(course, r).to;
}
const nextLeg = (course, r) => {
  if (r.leg < course.legs.length - 1) r.leg += 1;
  r.glide = null;
};

// Off the edge in a glide: how fast and how steeply by its Fly (one who can't fly yet drops), on
// down until it meets the ground.
function glideStep(course, r, dt, map, boost) {
  const s = r.rec.stats;
  const can = s.fly.points >= CANT.fly;
  r.glide ??= { x0: r.x, y0: r.y, slope: can ? GLIDE_SLOPE[styleOf(s.fly.points)] : DROP };
  const v = speedOf(FLY_SPEED, s.fly.points, CANT.fly, FLOP) * boost;
  r.x += v * dt;
  const d = r.x - r.glide.x0;
  r.y = r.glide.y0 + r.glide.slope * d - (can ? HOP[0] * Math.sin(Math.PI * Math.min(1, d / HOP[1])) : 0);
  Object.assign(r.m, { mode: 'fly', inWater: false, speed: v, tired: 0, noShadow: true });
  // (Still over the lip it left from, it's on it, not in it; it comes down only on the ground below.)
  const ground = groundAt(map, r.x);
  if (ground <= r.glide.y0 + 2) r.y = Math.min(r.y, ground);
  else if (r.y >= ground) {
    r.y = ground;
    r.m.noShadow = false;
    nextLeg(course, r);
  }
}

// One racer's step along its leg; or, once past the line (or once the race is over), easing to a
// stop (one still gliding comes down first) and cheering or sulking as its place deserves.
// Luck, lightly: now and then a racer trips on the run (a stumble, a moment stopped) or catches a
// tailwind (a moment quicker). Most get one moment a race or none, never more than two, never in
// the last stretch; drawn from its own seed, so a party race has the same luck on every screen.
const LUCK = { trip: 0.9, wind: 1.6, windBoost: 1.25, none: 0.45, two: 0.15, last: 0.9 };
function luckOf(r) {
  const rng = seededRandom(Math.floor(r.seed * 1000) + 77);
  const n = rng() < LUCK.none ? 0 : rng() < LUCK.two / (1 - LUCK.none) ? 2 : 1;
  return Array.from({ length: n }, () => ({ at: 0.12 + rng() * (LUCK.last - 0.12), kind: rng() < 0.6 ? 'trip' : 'wind', done: false })).sort((a, b) => a.at - b.at);
}
function stepLuck(R, r, course, leg) {
  if (R.phase !== 'run' || r.done != null) return;
  r.luck ??= luckOf(r);
  const k = progressOf(course, r) / course.total;
  const next = r.luck.find((l) => !l.done);
  if (!next || k < next.at) return;
  // (A trip only on the run; a tailwind running or gliding; otherwise it waits for the next run.)
  if (leg.kind !== 'run' && !(next.kind === 'wind' && leg.kind === 'glide')) return;
  next.done = true;
  r.luckAt = R.clock;
  r.luckKind = next.kind;
  if (next.kind === 'trip') {
    r.stunUntil = R.clock + LUCK.trip;
    Object.assign(r, { rampAt: r.stunUntil, rampFrom: 0.2, rampRate: RAMP_RATE });
    r.m.action = { name: 'sig_clumsy', t0: null };
  } else r.windUntil = R.clock + LUCK.wind;
}

// Keeping the race together (2026-11-13): a rival far behind the nearest of the field's own Mochi
// (yours, or a friend's) finds a second wind, and one far ahead eases off, so the pack stays in
// sight and there are passes to watch. Both fade over the last stretch, where it's up to the
// racers, and ease in and out over a second or so, never a jolt. (Distances are along the course.)
const BAND = { behind: 70, catchUp: 0.3, catchOver: 400, ahead: 150, easeOff: 0.2, easeOver: 450, last: [0.8, 0.95], lastKeep: 0.35, ease: 1.2 };
function bandOf(R, r, course) {
  if (r.you || r.owner || r.ghost || r.done != null || R.phase !== 'run') return 1;
  const p = progressOf(course, r);
  let g = null;
  for (const o of R.racers) {
    if (!(o.you || o.owner) || o.done != null) continue;
    const d = p - progressOf(course, o);
    if (g == null || Math.abs(d) < Math.abs(g)) g = d;
  }
  if (g == null) return 1;
  const k = Math.max(0, Math.min(1, (p / course.total - BAND.last[0]) / (BAND.last[1] - BAND.last[0])));
  const keep = 1 - (1 - BAND.lastKeep) * k * k * (3 - 2 * k);
  if (g < -BAND.behind) return 1 + keep * BAND.catchUp * Math.min(1, (-g - BAND.behind) / BAND.catchOver);
  if (g > BAND.ahead) return 1 - keep * BAND.easeOff * Math.min(1, (g - BAND.ahead) / BAND.easeOver);
  return 1;
}
// The rivals' own trainers cheer them on too, about as often as a player does (the same Good burst
// and the same cost as yours; drawn from its own seed, so a party race sees the same). So cheering keeps yours level with the field, and cheering on the
// beat, Perfect, is what gets it ahead.
const RIVAL_CHEER = { first: [1.4, 3], every: [2.8, 5], under: 0.85 };
function rivalCheer(R, r, leg) {
  if (r.you || r.owner || r.ghost || r.done != null || R.phase !== 'run' || leg.kind === 'glide') return;
  r.cheerRng ??= seededRandom(Math.floor(r.seed * 1000) + 91);
  const span = (a) => a[0] + (a[1] - a[0]) * r.cheerRng();
  r.nextCheer ??= span(RIVAL_CHEER.first);
  if (R.clock < r.nextCheer) return;
  r.nextCheer = R.clock + span(RIVAL_CHEER.every);
  if ((r.m.tired ?? 0) + cheerCost(r.rec) > RIVAL_CHEER.under) return;
  Object.assign(r, { cheerUntil: R.clock + CHEER.secs, cheerBoost: CHEER.boost, cheerKind: 'good', cheerAt: R.clock });
  r.spent = Math.min(1, (r.spent ?? 0) + cheerCost(r.rec));
}

function stepRacer(R, r, dt, course, map) {
  const m = r.m;
  const s = r.rec.stats;
  const leg = legOf(course, r);
  const [px, py] = [r.x, r.y];
  const C = R.clock;
  const over = r.done != null || R.phase === 'done';
  if (r.ghost && R.phase === 'run') {
    stepGhost(R, r, course);
    m.dist += Math.hypot(r.x - px, r.y - py);
    return;
  }
  if (!r.ghost) stepLuck(R, r, course, leg);
  rivalCheer(R, r, leg);
  r.band = (r.band ?? 1) + (bandOf(R, r, course) - (r.band ?? 1)) * (1 - Math.exp(-dt / BAND.ease));
  // (Tripped: a moment stopped where it is, picking itself up.)
  if (!over && C < (r.stunUntil ?? 0)) {
    m.speed = 0;
    return;
  }
  // (A Hatchling race: little legs, so everyone goes at `speedUp` times their pace, or nobody would get home.)
  const boost = (!over && C < r.cheerUntil ? r.cheerBoost ?? CHEER.boost : 1) * (!over && C < (r.windUntil ?? 0) ? LUCK.windBoost : 1) * (RACE_RANKS[R.rank]?.speedUp ?? 1) * (over ? 1 : r.band);
  const k = progressOf(course, r) / course.total;
  const pace = k < 1 / 3 ? r.pace.early : k > 2 / 3 ? r.pace.late : 1;
  const wob = 1 + r.pace.wobble * (0.6 * Math.sin(C * 0.9 + r.seed) + 0.4 * Math.sin(C * 2.3 + r.seed * 1.7));
  const [tire, most] = STAMINA[styleOf(s.stamina.points)];
  m.rest = false;
  if (leg.kind === 'glide') glideStep(course, r, dt, map, boost);
  else if (over) {
    // (Caught mid-jump, mid-fall or mid-swing as the race ends - its move timed by the race's clock,
    // which stops - it would have hung there frozen, in the air: down on its feet instead.)
    if (r.jump || leg.kind === 'hurdle') {
      r.jump = null;
      m.action = null;
      r.y = groundAt(map, r.x);
      if (leg.kind === 'hurdle') nextLeg(course, r);
    } else if (/^(smash|pound|power_|hurdle|roll|stack|bell|cart)/.test(m.action?.name ?? '')) m.action = null;
    m.speed = Math.max(0, m.speed - 70 * dt);
    m.tired = Math.max(0, (m.tired ?? 0) - dt * 0.4);
    if (leg.kind === 'run') {
      r.x = Math.min(r.done != null ? Infinity : runEnd(course, r), r.x + m.speed * dt);
      r.y = groundAt(map, r.x);
      if (m.speed === 0 && !r.reacted && r.place) {
        r.reacted = true;
        const last = r.place === R.racers.length;
        if (r.place <= 3 || last) m.action = { name: last ? 'sulk' : 'cheer', t0: null, hold: 2 };
      }
    } else m.speed = 0;
  } else {
    // (What cheering spent comes back slowly, whatever it's doing.)
    r.spent = Math.max(0, (r.spent ?? 0) - dt * cheerBack(r.rec));
    if (leg.kind === 'run') {
      // Running: tiring (more uphill), slower up a hill and quicker down one, slow in the fluff.
      // (A boardwalk, `leg.y`, is flat and a little slower going, `leg.slow`.)
      const sl = leg.y != null ? 0 : (groundAt(map, r.x + 6) - groundAt(map, r.x - 6)) / 12;
      r.runFor += dt * (1 + Math.max(0, -sl) * HILL_TIRE);
      // (A long hard course tires it faster: `course.tire`.)
      const f = Math.min(most, r.runFor * tire * r.pace.tire * (course.tire ?? 1));
      // (Its stamina bar: tired from running, plus what cheering has spent; the emptier, the slower,
      // and slower still on a hard-going course, `course.drag`. Never to a stop.)
      const bar = Math.min(1, f + (r.spent ?? 0));
      const hill = Math.max(0.55, Math.min(1.3, 1 + sl * HILL_SPEED));
      const wading = (course.slow ?? []).some(([a, b]) => r.x >= a && r.x < b);
      const run = (wading ? WADE + runSpeed(s.run.points) * 0.05 : runSpeed(s.run.points) * hill) * (leg.slow ?? 1);
      const worn = Math.min(TIRED_MAX, TIRED_SLOW * (course.drag ?? 1) * bar);
      // (Picking itself up after a fall, a stumble or a trip, it gets back up to speed over a moment.)
      const ramp = r.rampAt != null && C > r.rampAt ? Math.min(1, r.rampFrom + (C - r.rampAt) * (r.rampRate ?? RAMP_RATE)) : 1;
      const v = (run * (1 - worn) + Math.min(run, PLOD) * worn) * pace * wob * boost * ramp * Math.min(1, GETAWAY[0] + C * GETAWAY[1]);
      const end = runEnd(course, r);
      r.x = Math.min(end, r.x + v * dt);
      r.y = (leg.y ?? groundAt(map, r.x)) - rampLift(map, course, r);
      Object.assign(m, { mode: 'run', inWater: false, speed: v, tired: bar });
      if (r.x >= end && r.leg < course.legs.length - 1) {
        nextLeg(course, r);
        // (Onto a boardwalk, or off one: its height at once, a little step.)
        const nl = legOf(course, r);
        if (nl.kind === 'run') r.y = nl.y ?? groundAt(map, r.x);
      }
    } else {
      // Swimming and climbing don't tire it; it gets its breath back a little.
      r.runFor = Math.max(0, r.runFor - dt * 0.5);
      if (leg.kind === 'smash') {
        // Smashing its boulder: a big wind-up and a slam, again and again, each hit taking off more
        // the stronger it is; cracks spread, then it bursts and it's off up the mountain.
        // (Its own way of smashing for its range of Power: render/mochi-anim.js smash0-5.)
        const rock = (r.rock ??= { hp: leg.hp, max: leg.hp, from: C, done: 0, hits: [], tier: styleOf(s.power.points) });
        Object.assign(m, { mode: 'run', inWater: false, speed: 0, tired: r.spent ?? 0 });
        if (rock.broke == null) {
          if (m.action?.name !== `smash${rock.tier}`) m.action = { name: `smash${rock.tier}`, t0: null, hold: 120 };
          const due = Math.floor((C - rock.from - SMASH_AT) / SMASH_HIT) + 1;
          while (rock.done < due && rock.hp > 0) {
            rock.done += 1;
            rock.hp = Math.max(0, rock.hp - (8 + s.power.points / 120) * boost);
            rock.hits.push(C);
            if (rock.hits.length > 4) rock.hits.shift();
          }
          if (rock.hp <= 0) {
            rock.broke = C;
            m.action = { name: rock.tier ? 'power_win' : 'power_phew', t0: null };
          }
        } else if (C - rock.broke >= WIN_BEAT) {
          m.action = null;
          nextLeg(course, r);
        }
      } else if (leg.kind === 'roll') {
        // Rolling its snowball up the slope, paws to it, the ball growing as it goes; a weak one
        // slipping back now and then and digging in; at the top, into the drift, "Yes!", and on.
        // (Its own way of pushing for its range of Power: render/mochi-roll-acts.js roll0-5.)
        const tier = styleOf(s.power.points);
        const rnd = (r.rollRng ??= seededRandom(Math.floor((r.rec?.seed ?? r.lane * 977) * 31 + 7) % 1e9));
        const b = (r.ball ??= { x: ballStart(leg, r), from: C, act: C, tier, spin: 0, slip: null, next: C + ROLL_SLIP.gap[0] + rnd() * (ROLL_SLIP.gap[1] - ROLL_SLIP.gap[0]), parked: null, v: 0 });
        const end = ballEnd(leg, r);
        Object.assign(m, { mode: 'run', inWater: false, speed: 0, tired: r.spent ?? 0 });
        const was = b.x;
        if (b.parked == null) {
          if (b.slip != null) {
            // Slipping back, scrabbling, and dug in again.
            const u = (C - b.slip) / ROLL_SLIP.secs;
            if (u >= 1) {
              b.slip = null;
              b.next = C + ROLL_SLIP.gap[0] + rnd() * (ROLL_SLIP.gap[1] - ROLL_SLIP.gap[0]);
              b.act = C;
              m.action = { name: `roll${tier}`, t0: null, hold: 120 };
            } else b.x = b.slipFrom - ROLL_SLIP.back * (1 - (1 - Math.min(1, u * 1.6)) ** 2);
          } else if (tier <= 1 && C >= b.next && C >= (r.cheerUntil ?? 0) && b.x < end - 30) {
            b.slip = C;
            b.slipFrom = b.x;
            m.action = { name: 'roll_slip', t0: null };
          } else {
            if (m.action?.name !== `roll${tier}`) {
              b.act = C;
              m.action = { name: `roll${tier}`, t0: null, hold: 120 };
            }
            // (In shoves for the strong: a surge on each, easing between.)
            const [amp, peak] = ROLL_PULSE[tier];
            const beat = ROLL_BEAT[tier];
            const u = (((C - b.act) / beat) % 1 + 1) % 1;
            b.v = ROLL_V[tier] * boost * (1 + amp * Math.cos(2 * Math.PI * (u - peak)));
            b.x = Math.min(end, b.x + b.v * dt);
          }
          if (b.x >= end) {
            b.parked = C;
            m.action = { name: tier ? 'power_win' : 'power_phew', t0: null };
          }
        } else if (C - b.parked >= WIN_BEAT) {
          m.action = null;
          nextLeg(course, r);
        }
        // (It turns as it goes, by the ground it covers over its size.)
        const R0 = ballRadius(leg, r, b.x);
        b.spin += (b.x - was) / R0;
        r.x = b.x - behindBall(R0);
        r.y = groundAt(map, r.x);
      } else if (leg.kind === 'cart') {
        // Hauling its rice cart up the slope between the shafts, in tugs; a weak one's wheel stuck in
        // a rut once and heaved free; parked at the top, "Yes!", and on.
        // (Its own way of hauling for its range of Power: render/mochi-cart-acts.js cart0-5.)
        const tier = styleOf(s.power.points);
        const start = cartStart(leg, r);
        const end = cartEnd(leg, r);
        // (Where a weak one's wheel sinks, by its seed: somewhere in the middle of the haul.)
        const c = (r.cart ??= { x: start, from: C, act: C, tier, v: 0, stuck: null, stuckAt: tier <= 1 ? start + (end - start) * (0.3 + 0.4 * seededRandom(Math.floor(r.seed * 1000) + 131)()) : null, parked: null, turn: 0 });
        Object.assign(m, { mode: 'run', inWater: false, speed: 0, tired: r.spent ?? 0 });
        const was = c.x;
        if (c.parked == null) {
          if (c.stuck != null) {
            // Stuck in a rut: a heave back and a heave forward, and it's free.
            if (C - c.stuck >= CART_STUCK) {
              c.stuck = null;
              c.act = C;
              m.action = { name: `cart${tier}`, t0: null, hold: 120 };
            }
            c.v = 0;
          } else if (c.stuckAt != null && c.x >= c.stuckAt && C >= (r.cheerUntil ?? 0)) {
            c.stuck = C;
            c.stuckAt = null;
            m.action = { name: 'cart_stuck', t0: null };
          } else {
            if (c.stuckAt != null && c.x >= c.stuckAt) c.stuckAt = null;
            if (m.action?.name !== `cart${tier}`) {
              c.act = C;
              m.action = { name: `cart${tier}`, t0: null, hold: 120 };
            }
            // (In tugs for the strong: a surge on each, easing between.)
            const [amp, peak] = CART_PULSE[tier];
            const u = (((C - c.act) / CART_BEAT[tier]) % 1 + 1) % 1;
            c.v = CART_V[tier] * boost * (1 + amp * Math.cos(2 * Math.PI * (u - peak)));
            c.x = Math.min(end, c.x + c.v * dt);
          }
          if (c.x >= end) {
            c.parked = C;
            c.v = 0;
            m.action = { name: tier ? 'power_win' : 'power_phew', t0: null };
          }
        } else if (C - c.parked >= WIN_BEAT) {
          m.action = null;
          nextLeg(course, r);
        }
        // (Its wheels turn by the ground they cover.)
        c.turn += c.x - was;
        r.x = c.x;
        r.y = groundAt(map, r.x);
      } else if (leg.kind === 'bell') {
        // Ringing its bell: the rope pulled back and the log driven into the bell, again and again,
        // the bell booming louder for the stronger; rung, it's off to its boulder.
        // (Its own way of ringing for its range of Power: render/mochi-bell-acts.js bell0-5.)
        const tier = styleOf(s.power.points);
        const b = (r.bell ??= { got: 0, need: leg.need, from: C, done: 0, hits: [], tier, rung: null });
        Object.assign(m, { mode: 'run', inWater: false, speed: 0, tired: r.spent ?? 0 });
        const L = BELL_L[tier];
        if (b.rung == null) {
          if (m.action?.name !== `bell${tier}`) m.action = { name: `bell${tier}`, t0: null, hold: 120 };
          const due = Math.floor((C - b.from - BELL_AT[tier] * L) / L) + 1;
          while (b.done < due && b.got < b.need) {
            b.done += 1;
            b.prev = b.got;
            b.got = Math.min(b.need, b.got + (1 + s.power.points / 700) * boost);
            b.hits.push(C);
            if (b.hits.length > 4) b.hits.shift();
          }
          if (b.got >= b.need) {
            b.rung = C;
            m.action = { name: tier ? 'power_win' : 'power_phew', t0: null };
          }
        } else if (C - b.rung >= WIN_BEAT) {
          m.action = null;
          nextLeg(course, r);
        }
        r.x = bellX(leg, r) - BELL_REACH;
        r.y = groundAt(map, r.x);
      } else if (leg.kind === 'stack') {
        // Stacking its kagami-mochi: each piece lifted out of the tub and set on the stand, the big
        // one, the small one, the orange on top; a weak one steadying it when it wobbles.
        // (Its own way of lifting for its range of Power: render/mochi-stack-acts.js stack0-5.)
        const tier = styleOf(s.power.points);
        const st = (r.stack ??= { tier, k: 0, cycleFrom: C, actFrom: C, released: [], landed: [], steadyAt: null, done: null,
          wobbly: tier === 0 || (tier === 1 && seededRandom(Math.floor(r.seed * 1000) + 113)() < 0.5) });
        Object.assign(m, { mode: 'run', inWater: false, speed: 0, tired: r.spent ?? 0 });
        const L = STACK_L[tier];
        let held = null;
        if (st.done == null) {
          if (st.steadyAt != null) {
            // (Steadied: on to the orange.)
            if (C - st.steadyAt >= STACK_STEADY) {
              st.steadyAt = null;
              st.cycleFrom = st.actFrom = C;
              m.action = { name: `stack${tier}`, t0: null, hold: 120 };
            }
          } else {
            if (m.action?.name !== `stack${tier}`) {
              st.actFrom = st.cycleFrom;
              m.action = { name: `stack${tier}`, t0: null, hold: 120 };
            }
            const e = C - st.cycleFrom;
            if (st.released.length === st.k && e >= STACK_GRAB * L) held = st.k;
            // (Out of its paws, and onto the stack a moment later.)
            if (st.released.length === st.k && e >= STACK_REL[tier] * L) {
              st.released.push(C);
              held = null;
            }
          }
          if (st.released.length > st.landed.length && C - st.released[st.landed.length] >= STACK_FLY[tier]) {
            st.landed.push(C);
            // (A weak one's stack wobbles as the small one goes on: steady it first.)
            if (st.landed.length === 2 && st.wobbly && C >= (r.cheerUntil ?? 0)) {
              st.steadyAt = C;
              m.action = { name: 'stack_steady', t0: null };
            }
          }
          if (st.landed.length >= 3) {
            st.done = C;
            m.action = { name: tier ? 'power_win' : 'power_phew', t0: null };
          } else if (st.steadyAt == null && st.landed.length > st.k && C - st.cycleFrom >= L) {
            st.k += 1;
            st.cycleFrom += L;
          } else if (st.steadyAt != null) st.k = 2;
        } else if (C - st.done >= WIN_BEAT) {
          m.action = null;
          m.stackHeld = null;
          nextLeg(course, r);
        }
        // (Which piece is in its paws: render/mochi-anim.js draws it there.)
        m.stackHeld = held;
        r.x = standX(leg, r) - STACK_REACH;
        r.y = groundAt(map, r.x);
      } else if (leg.kind === 'pound') {
        // Pounding its mochi: the mallet swung up and brought down, again and again, the mochi in
        // the mortar smoother each time; done, it's off to the line.
        // (Its own way of pounding for its range of Power: render/mochi-anim.js pound0-5.)
        const mo = (r.pound ??= { got: 0, need: leg.need, from: C, done: 0, hits: [], tier: styleOf(s.power.points) });
        Object.assign(m, { mode: 'run', inWater: false, speed: 0, tired: r.spent ?? 0 });
        if (mo.finished == null) {
          if (m.action?.name !== `pound${mo.tier}`) m.action = { name: `pound${mo.tier}`, t0: null, hold: 120 };
          const due = Math.floor((C - mo.from - POUND_AT) / POUND_HIT) + 1;
          while (mo.done < due && mo.got < mo.need) {
            mo.done += 1;
            mo.got = Math.min(mo.need, mo.got + (1 + s.power.points / 1200) * boost);
            mo.hits.push(C);
            if (mo.hits.length > 4) mo.hits.shift();
          }
          // (The last pound lands, and it lets the mallet down against the mortar: render/race.js.)
          if (mo.got >= mo.need) {
            mo.finished = C;
            m.action = { name: mo.tier ? 'power_win' : 'power_phew', t0: null };
          }
        } else if (C - mo.finished >= WIN_BEAT) {
          m.action = null;
          nextLeg(course, r);
        }
      } else if (leg.kind === 'hurdle') {
        // Over a hurdle: up and on through the air at the speed it came in, and down beyond it - or,
        // too low, caught on the bar and down in a heap on the far side, and up again.
        if (!r.jump) {
          const j = jumpOf(R, r, leg, course);
          r.jump = { ...j, from: C, x0: r.x, v: Math.max(30, m.speed || runSpeed(s.run.points)), gain: 0 };
          m.action = { name: j.outcome === 'fall' ? 'hurdle_fall' : `hurdle${j.tier}`, t0: null };
          // (The bar shakes as a toe catches it, and rocks hard as one goes over it.)
          if (j.outcome !== 'clear') {
            const bars = ((R.bars ??= {})[j.idx] ??= []);
            bars.push({ at: C + (j.outcome === 'fall' ? FALL.hit : JUMP_PHASE.pre + j.T / 2), k: j.outcome === 'fall' ? 2 : 1 });
            if (bars.length > 4) bars.shift();
          }
        }
        const j = r.jump;
        Object.assign(m, { mode: 'run', inWater: false, speed: 0, tired: r.spent ?? 0 });
        if (j.outcome !== 'fall') {
          // The crouch and the leap at the speed it came in; down, and on at nearly that speed while
          // its knees take the landing - or, its toe caught, stumbling on, slowing, a few steps.
          const e = C - j.from;
          const air = JUMP_PHASE.pre + j.T;
          if (e >= air && j.landAt == null) {
            j.landAt = C;
            r.landed = { at: C, x: r.x, k: j.tier };
            if (j.outcome === 'clip') m.action = { name: 'hurdle_stumble', t0: null };
          }
          const u = Math.max(0, e - air);
          const after = j.outcome === 'clip' ? JUMP_PHASE.stumble : JUMP_PHASE.land;
          const q = Math.min(u, after);
          const on = j.outcome === 'clip' ? 0.8 * q - (0.45 * q * q) / (2 * after) : 0.85 * q;
          r.x = j.x0 + j.v * (Math.min(e, air) + on);
          r.y = groundAt(map, r.x);
          if (u >= after) {
            r.jump = null;
            m.action = null;
            // (Back up to speed smoothly, not all at once.)
            Object.assign(r, { rampAt: C, rampFrom: j.outcome === 'clip' ? CLIP.from : 0.85, rampRate: j.outcome === 'clip' ? CLIP.rate : RAMP_RATE });
            nextLeg(course, r);
          }
        } else {
          // (Cheered while it's down: up quicker.)
          const e = C - j.from + j.gain;
          if (e > FALL.down && C < (r.cheerUntil ?? 0)) j.gain += dt * (FALL.quick - 1);
          // (On through the air to the bar, then pitched over it to land well clear of the far post.)
          const hit = j.x0 + j.v * FALL.hit;
          const k = Math.min(1, Math.max(0, (e - FALL.hit) / (FALL.down - FALL.hit)));
          r.x = e < FALL.hit ? j.x0 + j.v * e : hit + (Math.max(hit, leg.x + 24) - hit) * (1 - (1 - k) * (1 - k));
          r.y = groundAt(map, r.x);
          if (e >= FALL.up) {
            r.jump = null;
            m.action = null;
            Object.assign(r, { rampAt: C, rampFrom: 0, rampRate: FALL.shake });
            nextLeg(course, r);
          }
        }
      } else if (leg.kind === 'swim') {
        const v = speedOf(SWIM_SPEED, s.swim.points, CANT.swim, FLAIL) * pace * wob * boost;
        r.x = Math.min(leg.to, r.x + v * dt);
        r.y = leg.y;
        Object.assign(m, { mode: 'swim', inWater: true, speed: v, tired: r.spent ?? 0 });
        if (r.x >= leg.to) nextLeg(course, r);
      } else if (r.y > leg.to) {
        // Up the wall, hand over hand...
        const v = speedOf(CLIMB_SPEED, s.power.points, 0, 0) * pace * wob * boost;
        const ny = Math.max(leg.to, r.y - v * dt);
        r.climbed += r.y - ny;
        r.y = ny;
        Object.assign(m, { mode: 'climb', inWater: false, speed: v, tired: r.spent ?? 0 });
      } else {
        // ...and over the top onto the ledge.
        const v = Math.max(20, runSpeed(s.run.points) * 0.6);
        r.x = Math.min(leg.x + LIP, r.x + v * dt);
        r.y = leg.to;
        Object.assign(m, { mode: 'run', inWater: false, speed: v, tired: r.spent ?? 0 });
        if (r.x >= leg.x + LIP) nextLeg(course, r);
      }
    }
  }
  m.dist += Math.hypot(r.x - px, r.y - py);
  m.dir = 1;
}

// Each frame of the race: the countdown, the running, the finish; Up cheers (and once it's over,
// takes you back to the stadium).
// On the line: as the line-up comes to each racer it does its personality's signature move and
// says something; then for the first second of the countdown everyone's nervous (or pumped, by
// personality), and for 2, 1 they crouch at the line.
// (Which kind of nerves: render/mochi-anim.js race_nerves or race_pumped.)
const PUMPED = new Set(['brave', 'bossy', 'proud', 'sporty', 'hyper', 'cool', 'showoff', 'sassy', 'stoic', 'cheeky', 'mischief', 'dramatic']);
const lineNerves = (personality) => (PUMPED.has(personality) ? 'race_pumped' : 'race_nerves');
function lineActs(world, R) {
  const il = introLen(R);
  const put = (r, name) => {
    if (r.m.action?.name !== name) r.m.action = { name, t0: null, hold: 30 };
  };
  if (R.t >= INTRO.sweep && R.t < il) {
    const i = Math.min(R.racers.length - 1, Math.floor((R.t - INTRO.sweep) / INTRO.card));
    if (R.spot !== i) {
      R.spot = i;
      const r = R.racers[i];
      r.m.action = { name: `sig_${r.rec.personality}`, t0: null };
      mochiVoice(world, r.rec, r.you ? 'happy' : 'call', world.body.x);
    }
  } else if (R.t >= il) {
    for (const r of R.racers) put(r, R.t < il + 1 ? lineNerves(r.rec.personality) : 'race_crouch');
  }
}
const AFTER_YOU = 5;
export function tickRace(world, dt, input) {
  const R = world.race;
  const course = world.map.race;
  const you = R.racers[R.me];
  // (Up cheers; so does Space, the key you'd reach for.)
  const up = Boolean(input?.pressed?.has('ArrowUp') || input?.pressed?.has('Space')) || R.cheerAsk;
  R.cheerAsk = false;
  if (R.remote) {
    tickRemote(world, R, dt, up, you, input);
    return;
  }
  R.t += dt;
  if (R.phase === 'ready') {
    if (up && R.t < introLen(R)) R.t = introLen(R);
    lineActs(world, R);
    if (R.t >= introLen(R) + COUNTDOWN) {
      Object.assign(R, { phase: 'run', t: 0 });
      for (const r of R.racers) r.m.action = null;
    }
  } else if (R.phase === 'run') {
    // (The first across the line: a moment in slow motion.)
    const sdt = R.slowLeft > 0 ? dt * SLOW_MO.rate : dt;
    R.slowLeft = Math.max(0, (R.slowLeft ?? 0) - dt);
    R.clock += sdt;
    // (Cheered on, it squeaks back.)
    if (up && cheer(R, you)) mochiVoice(world, you.rec, 'happy', world.body.x);
    // (A fork coming up: Down switches which way yours takes it.)
    const fk = forkAhead(course, you);
    if (fk && input?.pressed?.has('ArrowDown') && fk.at - you.x < FORK_NEAR && you.done == null) {
      you.alt = { ...(you.alt ?? {}), [fk.leg]: !you.alt?.[fk.leg] };
      R.forkFlip = R.clock;
    }
    for (const r of R.racers) stepRacer(R, r, sdt, course, world.map);
    // (Your run, a few times a second: your best becomes a ghost others can race.)
    if (you.done == null && R.clock >= (R.trackAt ?? 0)) {
      R.trackAt = (R.trackAt ?? 0) + GHOST_STEP;
      (R.track ??= []).push([Math.round(you.x), Math.round(you.y), MODES.indexOf(you.m.mode), you.leg]);
    }
    const last = course.legs.length - 1;
    for (const r of R.racers) {
      if (r.done != null || r.leg < last || r.x < course.finish) continue;
      r.done = R.clock;
      r.place = ++R.finished;
      if (R.first == null) R.slowLeft = SLOW_MO.secs;
      R.first ??= R.clock;
    }
    // (Once yours is home, no long wait for the stragglers: a few seconds to see who else gets in,
    // or straight on with Up; the rest get the time they're on course for. Not when friends are
    // still running theirs. A race on your own runs till yours is home, however long that takes,
    // up to the course's limit; with friends, it ends `tail` after the first one home.)
    const friendsOut = R.racers.some((r, i) => i !== R.me && r.owner && r.done == null);
    const yoursHome = you.done != null && !friendsOut && (R.clock >= you.done + AFTER_YOU || (up && R.clock > you.done + 0.5));
    const tail = R.party?.length && R.first != null && R.clock >= R.first + (RACE_RANKS[R.rank].tail ?? RACE_TAIL);
    if (yoursHome || R.finished === R.racers.length || tail || R.clock >= (course.maxTime ?? RACE_MAX)) endOfRace(world, R);
  } else {
    for (const r of R.racers) stepRacer(R, r, dt, course, world.map);
    podiumStep(world, R);
    // (Yours cheers or sulks at the end, and says so: world/mochi-voice.js.)
    voiceAction(world, you.rec, you.m, world.body.x);
    // (Up: past the podium to the results, then back. Not straight away: someone still cheering as
    // it ends shouldn't skip it all.)
    if (up && podiumUp(world, R)) return;
  }
  // (Hosting a party race: where everyone is, to the friends, a few times a second; and a little
  // while after the end, so they see the racers come to a stop.)
  R.sendIn -= dt;
  if (R.party?.length && R.sendIn <= 0 && (R.phase !== 'done' || R.t < 4)) {
    R.sendIn = SEND_EVERY;
    raceNet.state?.(world, R);
  }
  aimCamera(world, R);
}

// After the race, Up skips the podium to the results (once it's begun), and from the results takes
// you back. Returns true if it took you back.
function podiumUp(world, R) {
  if (R.t < PODIUM.secs) {
    if (R.t > PODIUM.skipAfter) R.t = PODIUM.secs;
    return false;
  }
  if (R.t < PODIUM.secs + LEAVE_AFTER) return false;
  leaveRace(world);
  return true;
}
// The podium: the top three, from wherever they came to a stop, hop up onto their blocks (3rd, then
// 2nd, then the winner) and cheer. (Worked out from the places alone, so a friend's game puts them
// there the same.)
function podiumStep(world, R) {
  const map = world.map;
  const course = map.race;
  for (const r of R.racers) {
    if (!(r.place >= 1 && r.place <= 3)) continue;
    const s = podiumSpot(course, r.place);
    // (From wherever it coasted to past the line, just short of the podium, it hops up.)
    r.pod ??= { x: r.x, y: r.y };
    // (The podium stands level on the ground at its middle, so every block's top is measured from there.)
    const top = groundAt(map, course.finish + PODIUM.x) - s.h;
    const k = Math.max(0, Math.min(1, (R.t - 0.8 - (3 - r.place) * 0.35) / PODIUM.hop));
    const e = k * k * (3 - 2 * k);
    r.x = r.pod.x + (s.x - r.pod.x) * e;
    r.y = r.pod.y + (top - r.pod.y) * e - Math.sin(Math.PI * k) * 26;
    // (A plain jump up, standing tall: not its flying style, which for a great flyer is a whole loop.)
    const air = k > 0 && k < 1;
    Object.assign(r.m, { mode: 'run', speed: 0, noShadow: air, inWater: false, dir: 1, tired: 0, rest: false });
    if (k >= 1 && !r.podCheer) {
      r.podCheer = true;
      r.m.action = { name: 'podium_cheer', t0: null, hold: 30 };
    }
  }
}

// ---------- Ghosts ----------
// A friend's best run (their `raceBests`, sent over: net/mochi-race.js), raced as a ghost: their
// Mochi, see-through, going exactly where it went, a few points a second, eased between.
export const GHOST_STEP = 0.25;
function stepGhost(R, r, course) {
  const t = R.clock / GHOST_STEP;
  const tr = r.ghost;
  const i = Math.min(tr.length - 1, Math.floor(t));
  const j = Math.min(tr.length - 1, i + 1);
  const k = t - Math.floor(t);
  const [x0, y0, mode, leg] = tr[i];
  const [x1, y1] = tr[j];
  const px = r.x;
  r.x = x0 + (x1 - x0) * k;
  r.y = y0 + (y1 - y0) * k;
  r.leg = Math.min(leg, course.legs.length - 1);
  Object.assign(r.m, { mode: MODES[mode] ?? 'run', inWater: MODES[mode] === 'swim', speed: Math.abs(r.x - px) / (1 / 60), tired: 0, rest: false, noShadow: MODES[mode] === 'fly' });
  if (i >= tr.length - 1) r.x = Math.max(r.x, course.finish);
}

// ---------- The camera ----------
// Where the race camera looks (`R.cam`: render/scene.js eases to it, or cuts straight there when
// `cut` changes), by what's happening: the opening sweep from the finish back to the start; along
// the line-up as each card shows; the start for the countdown; then running with your Mochi, a
// little ahead of it the faster it goes; between it and a rival when they're neck and neck; at the
// line as the first comes in (and as yours does); and at the podium.
const CUT_SHOTS = new Set(['sweep', 'finish', 'podium']);
// How close each shot comes in (render/scene.js draws the race this much larger): the opening sweep
// at the usual size so the whole course shows, the line-up and the running close enough to see
// faces and styles, and while running it pulls back just enough to keep the nearest rival in
// frame (`PACK`), so a race is never one Mochi alone on an empty field.
const ZOOM = { sweep: 1, line: 1.6, follow: 1.7, duel: 1.65, finish: 1.3, podium: 1.5 };
const PACK = { near: 320, room: 120, min: 1.05 };
const CLIMB_LOOK = 50;
const GLIDE_LOOK = 35;
const VW = 640; // (the screen's width, render/scene.js VIEW_W)
function shotOf(world, R) {
  const map = world.map;
  const course = map.race;
  const you = R.racers[R.me];
  const g = (x) => groundAt(map, x);
  if (R.phase === 'ready') {
    if (R.t < INTRO.sweep) {
      const k = R.t / INTRO.sweep;
      const e = k * k * (3 - 2 * k);
      // (From the finish back to the start; on a long course, from a stretch along it.)
      const from = Math.min(course.finish + 160, course.start + 1700);
      const x = from + (course.start + 80 - from) * e;
      return { shot: 'sweep', x, y: g(x) };
    }
    const i = Math.floor((R.t - INTRO.sweep) / INTRO.card);
    const r = R.racers[Math.min(R.racers.length - 1, i)];
    if (i < R.racers.length) return { shot: 'line', x: course.start + lineupOffset(R, r) + 40, y: r.y };
    return { shot: 'line', x: course.start + 50, y: g(course.start) };
  }
  if (R.phase === 'done') {
    const x = course.finish + PODIUM.x;
    return { shot: 'podium', x, y: g(x) - 8 };
  }
  const last = course.legs.length - 1;
  const coming = (r) => r.done == null && r.leg === last && course.finish - r.x < 200;
  if (R.slowLeft > 0 || (coming(you) && R.clock > 2)) return { shot: 'finish', x: course.finish + 30, y: g(course.finish) };
  const ahead = Math.min(60, (you.m.speed ?? 0) * 0.35);
  // (Up a wall, it looks up the way it's going; off in a glide, down toward where it'll land.)
  const lift = you.m.mode === 'climb' ? CLIMB_LOOK : you.m.mode === 'fly' ? -GLIDE_LOOK : 0;
  if (you.done == null) {
    const p = progressOf(course, you);
    const rival = R.racers.find((r) => r !== you && r.done == null && Math.abs(progressOf(course, r) - p) < 22);
    if (rival) return { shot: 'duel', x: (you.x + rival.x) / 2 + ahead * 0.5, y: (you.y + rival.y) / 2 - lift };
    // The nearest rival, ahead or behind, if it's close enough to share the screen: framed together.
    let near = null;
    for (const r of R.racers) {
      if (r === you || r.done != null) continue;
      const d = Math.abs(progressOf(course, r) - p);
      if (d < PACK.near && (!near || d < near.d)) near = { r, d };
    }
    if (near) {
      const dx = Math.abs(near.r.x - you.x);
      const zoom = Math.max(PACK.min, Math.min(ZOOM.follow, (VW * 0.8) / (dx + PACK.room)));
      return { shot: 'follow', x: you.x * 0.6 + near.r.x * 0.4 + ahead * 0.5, y: you.y * 0.6 + near.r.y * 0.4 - lift, zoom };
    }
  }
  return { shot: 'follow', x: you.x + ahead, y: you.y - lift };
}
function aimCamera(world, R) {
  const s = shotOf(world, R);
  if (s.shot !== R.shot && (CUT_SHOTS.has(s.shot) || CUT_SHOTS.has(R.shot))) R.cut = (R.cut ?? 0) + 1;
  R.shot = s.shot;
  R.cam = { x: s.x, y: s.y, cut: R.cut ?? 0, zoom: s.zoom ?? ZOOM[s.shot] ?? 1 };
}

// ---------- A friend's party race ----------
// The ways a racer moves, as the host sends them.
const MODES = ['run', 'swim', 'climb', 'fly'];
const SEND_EVERY = 0.12;
// The host gone quiet this long: the race ends where it stands.
const HOST_QUIET = 6;
// The network side (net/mochi-race.js) plugs in here: { state, end, cheer }.
let raceNet = {};
export const setRaceNet = (fns) => {
  raceNet = fns;
};
// Where everyone is now, as the host sends it: [x, y, mode, speed, tiredness, resting, cheer left,
// done, place, leg] each.
// (Each racer: where, how, and its last bit of luck, so a friend's screen shows the trips and tailwinds too.)
const LUCKS = [null, 'trip', 'wind'];
export const raceState = (R) => R.racers.map((r) => [Math.round(r.x * 10) / 10, Math.round(r.y * 10) / 10, MODES.indexOf(r.m.mode), Math.round(r.m.speed ?? 0), Math.round((r.m.tired ?? 0) * 100), r.m.rest ? 1 : 0, Math.max(0, Math.round((r.cheerUntil - R.clock) * 10)), r.done, r.place, r.leg, LUCKS.indexOf(r.luckKind ?? null), r.luckAt != null ? Math.round(r.luckAt * 10) : -1]);
// A friend's game: the host's latest word on where everyone is.
export function applyRaceState(world, msg) {
  const R = world.race;
  if (!R?.remote || R.remote !== msg.id) return;
  R.heard = Date.now() / 1000;
  // (Over on this screen already: the podium's own, the host's later positions aren't wanted.)
  if (R.phase === 'done') return;
  if (msg.phase !== 'done' && msg.phase !== R.phase) Object.assign(R, { phase: msg.phase, t: msg.pt ?? 0 });
  if (R.phase !== 'done') R.clock = msg.clock;
  msg.rs.forEach(([x, y, mode, speed, tired, rest, cheerLeft, done, place, leg, luck = 0, luckAt = -1], i) => {
    const r = R.racers[i];
    if (!r) return;
    // (A trip or a tailwind on the host's screen: here too, with its stumble.)
    if (luckAt >= 0 && r.luckAt !== luckAt / 10) {
      r.luckAt = luckAt / 10;
      r.luckKind = LUCKS[luck];
      if (r.luckKind === 'trip') r.m.action = { name: 'sig_clumsy', t0: null };
    }
    const mv = MODES[mode] ?? 'run';
    // (How fast it's been going since the host's last word, so between words it carries on at that
    // pace instead of easing to a stop and lurching on: smooth on a friend's screen.)
    if (r.heardAt != null && msg.clock > r.heardAt) {
      const span = msg.clock - r.heardAt;
      r.vx = (x - r.hx) / span;
      r.vy = (y - r.hy) / span;
    }
    Object.assign(r, { hx: x, hy: y, heardAt: msg.clock, ahead: 0 });
    Object.assign(r, { tx: x, ty: y, leg, cheerUntil: R.clock + cheerLeft / 10 });
    if (R.phase !== 'done') Object.assign(r, { done, place });
    Object.assign(r.m, { mode: mv, speed, tired: tired / 100, rest: Boolean(rest), inWater: mv === 'swim', noShadow: mv === 'fly' });
  });
}
// A friend's game, each frame: the racers eased along to where the host last had them; Up cheers
// (sent to the host); once it's over, Up takes you back.
function tickRemote(world, R, dt, up, you, input = null) {
  R.t += dt;
  if (R.phase === 'run') R.clock += dt;
  // (A fork coming up: Down switches your way, and tells the host, whose game runs the race.)
  const fk = R.phase === 'run' && you.done == null ? forkAhead(world.map.race, you) : null;
  if (fk && input?.pressed?.has('ArrowDown') && fk.at - you.x < FORK_NEAR) {
    you.alt = { ...(you.alt ?? {}), [fk.leg]: !you.alt?.[fk.leg] };
    R.forkFlip = R.clock;
    raceNet.fork?.(world, R, fk.leg, you.alt[fk.leg]);
  }
  // (Cheering: how it lands is judged here, on your own screen, and sent; the host's game runs it.)
  if (up && R.phase === 'run' && you.done == null) {
    const when = cheerTiming(R, you);
    if (when === 'soon') {
      if (R.clock - (you.cheerAt ?? -9) > DOUBLE_TAP) Object.assign(you, { fumbled: true, soonAt: R.clock });
    } else if (canAffordCheer(you)) {
      Object.assign(you, { cheerReady: R.clock + CHEER.every, cheerKind: when, cheerAt: R.clock, fumbled: false });
      you.cheers += 1;
      if (when === 'perfect') you.perfects += 1;
      raceNet.cheer?.(world, R, when);
    }
  }
  const k = 1 - Math.exp(-dt * 12);
  const map = world.map;
  for (const r of R.racers) {
    if (r.tx == null) continue;
    // (Between the host's words: on at its last pace, for a little while at most.)
    if (R.phase === 'run' && r.done == null && r.vx != null && r.ahead < 0.35) {
      r.tx += r.vx * dt;
      r.ty += r.vy * dt;
      r.ahead += dt;
    }
    const [px, py] = [r.x, r.y];
    r.x += (r.tx - r.x) * k;
    // (On the ground, or in the water, exactly where it is now, never a step behind it in the air;
    // up a wall or in a glide, eased along with it.)
    const mode = r.m.mode;
    if (mode === 'run' && map.race && legOf(map.race, r)?.kind === 'run') r.y = (legOf(map.race, r).y ?? groundAt(map, r.x)) - rampLift(map, map.race, r);
    else if (mode === 'swim') r.y = waterAt(map, r.x) ?? r.ty;
    else r.y = Math.min(groundAt(map, r.x), r.y + (r.ty - r.y) * k);
    r.m.dist += Math.hypot(r.x - px, r.y - py);
    r.m.dir = 1;
  }
  // (Yours home: as on the host's screen, a few seconds to see who else gets in, or on at once with
  // Up. Your own place is the host's word already; anyone still running is ranked by how far along.)
  if (R.phase === 'run' && you.done != null && you.place && (R.clock >= you.done + AFTER_YOU || (up && R.clock > you.done + 0.5))) {
    let n = Math.max(0, ...R.racers.map((r) => r.place ?? 0));
    for (const r of standings(R, world.map.race)) if (!r.place) r.place = ++n;
    Object.assign(R, { phase: 'done', t: 0, finished: R.racers.length });
    R.results = standings(R, world.map.race);
    award(world, R);
  }
  if (R.phase !== 'done' && Date.now() / 1000 - R.heard > HOST_QUIET) {
    // (Lost touch with the host: it ends here, nobody's prize.)
    Object.assign(R, { phase: 'done', t: 0, lost: true });
    for (const r of standings(R, world.map.race)) if (!r.place) r.place = ++R.finished;
    R.results = standings(R, world.map.race);
    world.log('Lost touch with the race...', '#ffb3c6');
  }
  if (R.phase === 'done') podiumStep(world, R);
  if (R.phase === 'done' && up && podiumUp(world, R)) return;
  aimCamera(world, R);
}
// A friend's game: the host's race is over; where everyone came, and your own Mochi's prize.
export function applyRaceEnd(world, msg) {
  const R = world.race;
  if (!R?.remote || R.remote !== msg.id || R.phase === 'done') return;
  msg.places.forEach(([place, done], i) => {
    if (R.racers[i]) Object.assign(R.racers[i], { place, done });
  });
  Object.assign(R, { phase: 'done', t: 0, finished: R.racers.length });
  R.results = standings(R, world.map.race);
  outTimes(R, world.map.race);
  award(world, R);
}
// The ones still out when it ends get the time they were on course for (`est`), from their pace so
// far: so the results read as a race, everyone with a time, never one ahead of a racer it finished
// behind. (2026-11-13: it said "not home" for most of the field.)
function outTimes(R, course) {
  let last = 0;
  for (const r of R.results) {
    if (r.done != null) {
      last = Math.max(last, r.done);
      continue;
    }
    const p = Math.max(1, progressOf(course, r));
    r.est = Math.max(R.clock, last + 0.1, (R.clock * course.total) / p);
    last = r.est;
  }
}
// The host's game: a friend cheered their Mochi on.
// The host's game: a friend switched their Mochi's way at a fork.
export function applyFork(world, ownerId, leg, alt) {
  const R = world.race;
  const r = R && !R.remote ? R.racers.find((x) => x.owner === ownerId) : null;
  if (!r || r.leg >= leg || !world.map.race?.legs[leg]?.alt) return false;
  r.alt = { ...(r.alt ?? {}), [leg]: Boolean(alt) };
  return true;
}
const FRIEND_SLACK = 0.4;
export function applyCheer(world, ownerId, kind = null) {
  const R = world.race;
  const r = R && !R.remote ? R.racers.find((x) => x.owner === ownerId) : null;
  return r ? cheer(R, r, kind === 'perfect' || kind === 'good' ? kind : null, FRIEND_SLACK) : false;
}

// Where everyone is now: the ones home in the order they finished, then the rest by how far along.
export function standings(R, course) {
  const p = (r) => progressOf(course, r);
  return [...R.racers].sort((a, b) => (a.place && b.place ? a.place - b.place : a.place ? -1 : b.place ? 1 : p(b) - p(a)));
}

// The race is over: the ones still out are placed by how far they got; the prize; a medal for your
// Mochi if it came in the top three (kept if it's its best there); a win opens the next rank (and the
// first Master win on each stage brings a Star Egg); your Mochi is happier for the race (a win most
// of all) and a little closer to you.
function endOfRace(world, R) {
  Object.assign(R, { phase: 'done', t: 0 });
  for (const r of standings(R, world.map.race)) if (!r.place) r.place = ++R.finished;
  R.results = standings(R, world.map.race);
  outTimes(R, world.map.race);
  award(world, R);
  if (R.party?.length) raceNet.end?.(world, R);
}
function award(world, R) {
  const you = R.racers[R.me];
  // (Home in time: its place's prize. Not home: still a little something for running.)
  R.prize = you.done != null ? prizeOf(R.stageId, R.rank, you.place) : Math.round(RACE_RANKS[R.rank].rest / 2);
  world.char.gold += R.prize;
  const key = medalKey(R.stageId, R.rank);
  const medal = you.done != null ? MEDALS[you.place - 1] ?? null : null;
  if (medal) {
    you.rec.medals ??= {};
    const had = you.rec.medals[key];
    if (!had || MEDALS.indexOf(medal) < MEDALS.indexOf(had)) you.rec.medals[key] = medal;
    R.medal = { medal, best: !had || MEDALS.indexOf(medal) < MEDALS.indexOf(had) };
  }
  // (What a win opens: the next rank here, and the Grand course once enough Beginner races are won.)
  // (A race run well teaches a Mochi to love running: world/mochi-brain.js, part 3.)
  if (you.rec && you.done != null) learn(you.rec, 'run', you.place === 1 ? 2 : you.place <= 3 ? 1.7 : 1.4, 0.12);
  if (you.place === 1 && you.done != null) {
    const char = world.char;
    const before = Object.keys(RACE_STAGES).flatMap((id) => RANK_ORDER.filter((rk) => rankOpen(char, id, rk)).map((rk) => medalKey(id, rk)));
    char.raceWins ??= {};
    // (A first Beginner win on a stage: its costume, data/mochi-dress.js.)
    const dress = dressFor(R.stageId);
    if (R.rank === 'beginner' && dress && !char.raceWins[key]) {
      R.dressWon = DRESS[dress].name;
      world.log(`A costume for your Mochi: the ${R.dressWon}! (Dress them up from their page.)`, '#ffc2d4');
    }
    if (R.rank === 'master' && !char.raceWins[key]) {
      addItem(char.inventory, 'mochi_egg_star', 1);
      R.starEgg = true;
      world.log('A Star Egg for your first Master win here! Take it to your Garden.', '#ffe08a');
    }
    char.raceWins[key] = true;
    R.opened = Object.keys(RACE_STAGES).flatMap((id) => RANK_ORDER.filter((rk) => rankOpen(char, id, rk) && !before.includes(medalKey(id, rk))).map((rk) => `${RACE_STAGES[id].name} (${RACE_RANKS[rk].name})`));
  }
  noteDaily(world, 'race');
  // (Your best time on this course and rank, with the run itself: your ghost.)
  if (you.done != null && R.track?.length && !you.ghost) {
    const bests = (world.char.raceBests ??= {});
    if (!bests[key] || you.done < bests[key].time) {
      bests[key] = { time: Math.round(you.done * 100) / 100, rec: JSON.parse(JSON.stringify(you.rec)), track: [...R.track, [Math.round(you.x), Math.round(you.y), MODES.indexOf(you.m.mode), you.leg]] };
      R.newBest = true;
      world.log(`A new best time: ${you.done.toFixed(1)}s! Friends in your room can race your ghost.`, '#ffe08a');
    }
  }
  you.rec.mood = Math.min(100, (you.rec.mood ?? 60) + (you.place === 1 ? 15 : 8));
  you.rec.bond = Math.min(1000, (you.rec.bond ?? 0) + 4);
  const nth = ['1st', '2nd', '3rd', '4th', '5th', '6th'][you.place - 1];
  world.log(you.place === 1 ? `Your Mochi won! +${R.prize} gold.` : you.done != null ? `Your Mochi came ${nth}. +${R.prize} gold.` : 'Your Mochi didn\'t make it home in time... it had fun anyway!', '#ffc2d4');
}

// Back to the stadium, by the board (a friend who came to your race: back where they were).
export function leaveRace(world) {
  if (!world.race || world.race.phase !== 'done') return false;
  const back = world.race.back;
  world.race = null;
  if (back && MAPS[back.map] && !MAPS[back.map].race) {
    loadMap(world, back.map, 'start');
    Object.assign(world.body, { x: Math.max(20, Math.min(world.map.width - 20, back.x)), y: groundAt(world.map, back.x) });
  } else loadMap(world, 'mochi_stadium', 'board');
  return true;
}
