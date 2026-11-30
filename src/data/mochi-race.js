// Mochi racing (docs/design/mochi.md step 5): the stages, the ranks, the rivals' names, how each
// personality runs a race, and the prizes. The race itself runs in world/mochi-race.js; the stadium
// and the courses are in world/stadium.js.
//
// You watch and cheer: your Mochi runs on its own stats and personality against five rivals, and a
// cheer gives it a burst of speed that costs it stamina.

// The stages: one per stat, then the Grand course. Each is its own course map (world/stadium.js);
// `stat` is the one it tests (null: all of them), `tab` its name on the race board's tabs.
export const RACE_STAGES = {
  sprint: { name: 'Sakura Sprint', tab: 'Sprint', stat: 'run', map: 'mrace_sprint', about: 'A dash down a blossom meadow, over little hills. All about Run, and a little Stamina.' },
  swim: { name: 'Lily Lake Swim', tab: 'Swim', stat: 'swim', map: 'mrace_swim', about: 'A dash to the shore, then right across a lily lake. All about Swim.' },
  climb: { name: 'Mortar Cliff Climb', tab: 'Climb', stat: 'power', map: 'mrace_climb', about: 'Up three climbing walls, a ledge run between each and a sprint along the top. All about Power.' },
  glide: { name: 'Cloud Glide', tab: 'Glide', stat: 'fly', map: 'mrace_glide', about: 'Off a high cliff and down over the cloud fluff: the further it glides, the less fluff to wade. All about Fly.' },
  hills: { name: 'Long Hill Run', tab: 'Hills', stat: 'stamina', map: 'mrace_hills', about: 'A long way over big hills: uphill slows and tires it. All about Stamina.' },
  // (2026-11-15: a strength course - obstacles only Power gets you through. The first look: one
  // huge boulder to smash, then the climb to the mortar.)
  power: { name: 'Mochitsuki Mountain', tab: 'Power', stat: 'power', map: 'mrace_power', about: 'Up a snowy mountain for the New Year mochi pounding: smash right through a huge boulder, then on up to the giant mortar at the top. All about Power.' },
  // (2026-11-15: hurdles to leap, by Fly, at the speed Run brings it: `stat2`, the second stat it tests.)
  hurdles: { name: 'Tanabata Hurdles', tab: 'Hurdles', stat: 'fly', stat2: 'run', map: 'mrace_hurdles', about: 'The star festival on a summer night: eight bamboo hurdles to leap, low ones first and the tallest last, set higher at each rank. Fly sets how high it jumps, Run how fast it comes at them; too low and it trips. Cheer just before a jump for a lift.' },
  grand: { name: 'Grand Mochi Course', tab: 'Grand', stat: null, map: 'mrace_grand', about: 'The meadow, the lake, a wall, a glide over the clouds and home over the hills. Everything.', prizeMul: 1.5, needs: 3 },
  tour: { name: 'Mochi Grand Tour', tab: 'Tour', stat: null, map: 'mrace_tour', about: 'A whole day: meadow, river, cliffs, a sunset glide and the lantern hills home. Stamina most of all.', prizeMul: 2.5, needs: 6 },
};

// The ranks, in order: how strong the rivals are (stat points, from and to; how many of them are
// grown) and the prizes for 1st, 2nd and 3rd (gold: the money scale), with a little something for
// everyone else who finishes. The Grand course pays half again (`prizeMul`).
// Unlocking: a stage's Beginner race is open from the start (the Grand course's once you've won
// `needs` Beginner races); winning a rank opens the next rank of that stage.
// (`bars`: a hurdles course's bars for the rank, a share of their own heights (world/stadium.js: the Master
// bars), set for the rank's jumpers so each rank meets bars that test its Fly; 2026-11-30.)
export const RACE_RANKS = {
  // (For a Mochi just hatched: rivals that can only just walk, a small purse for everyone who runs.)
  hatchling: { name: 'Hatchling', rivals: [30, 100], grown: 0, prize: [300, 150, 80], rest: 40, tail: 45, speedUp: 1.6, bars: 0.55 },
  beginner: { name: 'Beginner', rivals: [120, 620], grown: 0.45, prize: [500, 250, 100], rest: 20, bars: 0.7 },
  challenge: { name: 'Challenge', rivals: [650, 1400], grown: 0.8, prize: [2000, 1000, 400], rest: 80, bars: 0.9 },
  master: { name: 'Master', rivals: [1300, 2100], grown: 1, prize: [8000, 4000, 1500], rest: 300, bars: 1 },
};
export const RANK_ORDER = Object.keys(RACE_RANKS);
export const prizeOf = (stageId, rank, place) => {
  const r = RACE_RANKS[rank];
  return Math.round((r.prize[place - 1] ?? r.rest) * (RACE_STAGES[stageId]?.prizeMul ?? 1));
};
// Medals: a top-three finish wins one, kept on the Mochi that won it (its best for each stage and
// rank); `MEDAL_COLOR` for drawing them.
export const MEDALS = ['gold', 'silver', 'bronze'];
export const MEDAL_COLOR = { gold: '#f2c94c', silver: '#c8d0dc', bronze: '#d89060' };
export const medalKey = (stageId, rank) => `${stageId}|${rank}`;

// Whether `char` can race `stageId` at `rank` (its race wins: char.raceWins, keyed like medals).
export function rankOpen(char, stageId, rank) {
  const wins = char.raceWins ?? {};
  const i = RANK_ORDER.indexOf(rank);
  if (i < 0 || !RACE_STAGES[stageId]) return false;
  // (Hatchling and Beginner are open from the start; each rank after, by winning the one before.)
  if (i > 1) return Boolean(wins[medalKey(stageId, RANK_ORDER[i - 1])]);
  const needs = RACE_STAGES[stageId].needs ?? 0;
  return Object.keys(RACE_STAGES).filter((id) => id !== stageId && wins[medalKey(id, 'beginner')]).length >= needs;
}
// What's still needed to open it, in words (null if it's open).
export function rankNeeds(char, stageId, rank) {
  if (rankOpen(char, stageId, rank)) return null;
  const i = RANK_ORDER.indexOf(rank);
  if (i > 1) return `Win ${RACE_STAGES[stageId].name} (${RACE_RANKS[RANK_ORDER[i - 1]].name}) to open it.`;
  return `Win ${RACE_STAGES[stageId].needs} Beginner races to open it.`;
}

// Rivals' names (Mochi don't have names of their own yet: step 7).
export const RIVAL_NAMES = ['Momo', 'Kinu', 'Azuki', 'Yuzu', 'Tofu', 'Sumi', 'Hana', 'Kiri', 'Mugi', 'Ume', 'Pom', 'Natsu', 'Koko', 'Rin',
  'Sora', 'Taro', 'Fuku', 'Chibi', 'Kuri', 'Nana', 'Biscuit', 'Hoshi', 'Puff', 'Dumpling'];

// How each personality runs: `early` and `late` (its pace in the first and last third), `tire` (how
// fast it wears out) and `wobble` (how much its pace wanders). A hyper one bolts and fades; a stoic
// one keeps an even pace; a lazy one starts slow and finds its feet.
const PACE = {
  hyper: { early: 1.12, late: 0.9, tire: 1.3, wobble: 0.08 },
  showoff: { early: 1.08, late: 0.95 },
  proud: { early: 1.06, late: 0.97 },
  bossy: { early: 1.05 },
  sporty: { early: 1.03, late: 1.03, tire: 0.85 },
  brave: { late: 1.06 },
  stoic: { wobble: 0.01 },
  cool: { wobble: 0.02, late: 1.02 },
  lazy: { early: 0.88, late: 1.06 },
  sleepy: { early: 0.9, wobble: 0.08 },
  timid: { early: 0.94, late: 1.05 },
  shy: { early: 0.96, late: 1.03 },
  dreamy: { wobble: 0.11 },
  clumsy: { wobble: 0.13 },
  foodie: { tire: 1.15 },
  dramatic: { early: 1.04, late: 1.04, tire: 1.1, wobble: 0.09 },
};
export const paceOf = (personality) => ({ early: 1, late: 1, tire: 1, wobble: 0.05, ...PACE[personality] });

// Cheering: a burst of speed (`boost` for `secs`, at most every `every` seconds) paid for out of its
// stamina: each cheer spends `cost[0]` of the stamina bar, less by `cost[1]` for each Stamina style
// (so a tireless Mochi cheers cheaper, never free); what's spent comes back `back[0]` a second,
// plus `back[1]` for each style. What's spent slows it, like being tired, till it comes back.
// On the beat (2026-11-13): the Cheer button refills over `every`; pressed within `window` of it
// filling, it's a Perfect cheer (`perfect`: a bigger, longer burst for `perfect.cost` of the
// stamina); any time after, a Good one. Pressed while it's refilling, too soon: nothing, and the
// next can only be Good, so mashing never lands a Perfect. (The first fills `first` after Go.)
// (Tuned on a few hundred races run headless, with nobody ever stopping for breath: not cheering
// at all falls behind the rivals, whose trainers cheer; cheering any time, even mashing, about 6%
// quicker; on the beat, 11%. "Too tired" shows a sixth of the time at most.)
export const CHEER = { boost: 1.18, secs: 1.2, every: 2.5, window: 0.45, first: 1.2, perfect: { boost: 1.26, secs: 1.3, cost: 0.6 }, cost: [0.16, 0.016], back: [0.06, 0.008] };
// The race ends this long after the first one home (the rest are placed by how far they got), or
// at this time at the latest.
export const RACE_TAIL = 15;
export const RACE_MAX = 120;
// The kagami-mochi stack's lifts (world/mochi-race.js 'stack'), here so its moves keep the same time
// (render/mochi-stack-acts.js): how long a lift takes by range of Power; when the piece comes out of
// the tub, and when it leaves its paws (parts of the lift).
export const STACK_L = [2.4, 2.0, 1.6, 1.3, 1.15, 1.0];
export const STACK_GRAB = 0.26;
export const STACK_REL = [0.74, 0.72, 0.7, 0.68, 0.6, 0.58];
// The temple bell's strikes (world/mochi-race.js 'bell'), the same for its moves and its striker log
// (render/mochi-bell-acts.js): how long a pull-and-strike takes by range of Power; where in it the
// rope is pulled all the way back, where it's let go, and where the log meets the bell.
export const BELL_L = [2.0, 1.8, 1.6, 1.4, 1.3, 1.2];
export const BELL_PULL = [0.45, 0.42, 0.4, 0.38, 0.36, 0.32];
export const BELL_GO = [0.52, 0.5, 0.48, 0.46, 0.46, 0.44];
export const BELL_AT = [0.66, 0.64, 0.62, 0.6, 0.6, 0.58];
// The rice cart's hauling (world/mochi-race.js 'cart'), the same for its moves (render/mochi-cart-acts.js):
// one step-and-tug of the haul, by range of Power.
export const CART_BEAT = [1.0, 0.9, 0.8, 0.8, 0.7, 0.7];
