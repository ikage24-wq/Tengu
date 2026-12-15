// Lady Chanterelle, the Prim Forager (Rootwood Hollow's first boss, remade 2026-11-29 with her new look,
// render/chanterelle/). A badger lady out foraging with her trug and trowel, fought as a day of her
// foraging: every cast is named on her cast bar and drawn in her own look (render/chanterelle/looks.js:
// golden chanterelles, red toadstools, willow and loam, her rust ribbon). Her day goes by her
// own work (world/bossfight.js Acts): each part of it is played through once, and the last goes round till she falls.
//   Morning Forage            Trowel Jab (the tank's marker); Tsk, Tsk! (everyone); Spore Shake (a spore
//                             cloud on each of you: spread out); Truffle Hunt (she sniffs along the floor
//                             and dirt mounds push up all over it; one glints gold where her truffle is:
//                             stand on the gold one, the rest burst into mushroom rings).
//   Afternoon Sorting         Good Mushroom, Bad Mushroom (a giant golden chanterelle and a giant red
//                             toadstool sprout either side of her; she points at the toadstool and it bursts
//                             over its whole side of the room, floor to roof, so no ledge is safe: go to the
//                             chanterelle's side); Basket Tip (a
//                             great trug tips over one of you: everyone in under it to share the load); a
//                             scolding.
//   Harvest Home (the end)    Bumper Crop (she stamps and the floor sprouts in rows running out from her
//                             feet both ways: step in behind each row as it pops); Good Mushroom, Bad
//                             Mushroom with a switch (her finger flicks and the two swap sides late);
//                             Tsk, Tsk, TSK! (three scoldings in a row); the rest, quicker.
// Her state for her rig: m.cast / m.castPose ('jab', 'tsk', 'shake', 'sniff', 'judge', 'tip', 'stamp'),
// m.mech.phase, m.phaseAt (a phase change: her own little moment before the next cast).

import { addZone, callout } from './dungeon.js';
import { runRotation, actDone, storyAt, raidwide, buster, stack, spread, tankOf } from './bossfight.js';

export const CHANTERELLE_MECHS = new Set(['chanterelle']);
const CH = { buster: 300, raid: 95, spread: 120, mound: 150, toad: 170, tip: 400, crop: 150, tsk3: 60 };
// (the room's floor, wall to wall, inside its walls)
const floorOf = (w) => ({ x0: 60, x1: w.map.width - 60 });
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const JAB = { gap: 2.4, look: 'chJab', cast: 'Trowel Jab', dur: 2.6, pose: 'jab', sub: 'She takes aim at the tank with her trowel: everyone else, step clear!', run: (w, m, up) => buster(w, m, tankOf(up), CH.buster, 2.6, 84) };
const TSK = { gap: 2.4, look: 'chTsk', cast: 'Tsk, Tsk!', dur: 2.8, pose: 'tsk', sub: 'A scolding nobody can step out of: healer, ready!', run: (w, m) => raidwide(w, m, CH.raid, 2.8) };
const SPORES = { gap: 2.4, look: 'chSpore', cast: 'Spore Shake', dur: 3, pose: 'shake', sub: 'A spore cloud settles on each of you: spread out!', run: (w, m, up) => spread(w, m, up, CH.spread, 3, 78) };

// Truffle Hunt: the floor cut into equal plots, two of them her truffles', one each side of her, a plot over
// (both in reach of a human on that side: the human dodge test, 2026-11-30, found one truffle anywhere in the
// room could be too far to get to in time); a dirt mound pushes up on every other plot. Each truffle's plot is
// marked by a harmless zone of its own (a 'raid' kind of no damage: nobody steps away from it, and it hurts no
// one) that draws the gold mound.
function truffleHunt(w, m, dur, plots) {
  const F = floorOf(w);
  const wd = (F.x1 - F.x0) / plots;
  const mine = Math.max(0, Math.min(plots - 1, Math.floor((m.x - F.x0) / wd)));
  // (a plot over on each side; at a wall, the next one in)
  const golds = new Set([mine - 1 >= 0 ? mine - 1 : mine + 2, mine + 1 < plots ? mine + 1 : mine - 2].filter((k) => k >= 0 && k < plots));
  const gy = w.map.groundY;
  for (let k = 0; k < plots; k++) {
    const x = F.x0 + wd * (k + 0.5);
    if (golds.has(k)) addZone(w, { kind: 'raid', x, y: gy, w: wd, warn: dur, damage: 0, from: m, look: 'chTruffle', plot: k });
    else addZone(w, { kind: 'circle', x, y: gy, w: wd + 14, warn: dur + (k % 2) * 0.12, damage: CH.mound, from: m, noSprout: true, look: 'chMound', plot: k });
  }
}
const TRUFFLE = (plots, dur) => ({ gap: 2.6, look: null, cast: 'Truffle Hunt', dur, pose: 'sniff', sub: 'Dirt mounds push up all over the floor: stand on a mound glinting gold!', run: (w, m) => truffleHunt(w, m, dur, plots) });

// Good Mushroom, Bad Mushroom: the toadstool's side of the room, from her to the wall, is hit. With a
// switch, the two swap sides late in the cast (`swapAt`, a fraction of it): the side that's hit is the
// one the toadstool ends on.
function judge(w, m, dur, swap) {
  const F = floorOf(w);
  const bad = Math.random() < 0.5 ? -1 : 1;
  const x0 = m.x + bad * -18;
  const x1 = bad < 0 ? F.x0 - 40 : F.x1 + 40;
  addZone(w, { kind: 'band', tall: true, x: Math.min(x0, x1), w: Math.abs(x1 - x0), dir: bad, warn: dur, damage: CH.toad, from: m, look: 'chJudge', bossX: m.x, bad, swapAt: swap ? 0.62 : null });
  m.mech.judge = { bad, swapAt: swap ? 0.62 : null, t0: w.now, dur };
}
const JUDGE = (swap, dur) => ({
  gap: 2.4, look: null, cast: 'Good Mushroom, Bad Mushroom', dur, pose: 'judge',
  sub: swap ? 'Watch her finger: the toadstool may switch sides! Go to the golden chanterelle' : 'The red toadstool bursts over its whole side, ledge and all: go to the golden chanterelle!',
  run: (w, m) => judge(w, m, dur, swap),
});

// Basket Tip: a great trug over one of you (not the tank), tipping out its whole load: three or more in
// under it to share the weight.
const TIP = {
  gap: 2.4, look: 'chTip', cast: 'Basket Tip', dur: 3.2, pose: 'tip', sub: 'Her trug tips over one of you: everyone in under it to share the load!',
  run: (w, m, up) => {
    const pool = up.filter((g) => g.role !== 'tank');
    const g = pool.length ? pick(pool) : up[0];
    stack(w, m, g, CH.tip, 3.2, Math.min(3, up.length), 104);
  },
};

// Bumper Crop: rows of mushrooms sprouting out from her feet both ways, each row a beat after the last,
// right to the walls: step in behind a row as soon as it has popped.
function bumper(w, m, dur) {
  const F = floorOf(w);
  const row = 150;
  const gap = 0.42;
  const gy = w.map.groundY;
  addZone(w, { kind: 'circle', x: m.x, y: gy, w: row, warn: dur, damage: CH.crop, from: m, noSprout: true, look: 'chCrop', row: 0 });
  for (const side of [-1, 1]) {
    for (let k = 1; ; k++) {
      const x = m.x + side * k * row;
      if (x < F.x0 - row * 0.4 || x > F.x1 + row * 0.4) break;
      addZone(w, { kind: 'circle', x, y: gy, w: row, warn: dur + k * gap, damage: CH.crop, from: m, noSprout: true, look: 'chCrop', row: k });
    }
  }
}
const CROP = { gap: 2.6, look: null, cast: 'Bumper Crop', dur: 2.4, pose: 'stamp', sub: 'Rows of mushrooms sprout out from her feet: hop over each row as it pops, or step in behind it!', run: (w, m) => bumper(w, m, 2.4) };

// Tsk, Tsk, TSK!: three scoldings, one after another, the last the loudest.
const TSK3 = {
  gap: 2.4, look: null, cast: 'Tsk, Tsk, TSK!', dur: 3, pose: 'tsk3', sub: 'Three scoldings in a row: healer, keep everyone up!',
  run: (w, m) => {
    for (let k = 0; k < 3; k++) addZone(w, { kind: 'raid', x: m.x, y: m.y, w: w.map.width, warn: 3 - 1.2 + k * 0.6, damage: k < 2 ? CH.tsk3 : CH.tsk3 * 1.6, from: m, look: 'chTsk', beat: k });
  },
};

const MORNING = [SPORES, JAB, TRUFFLE(5, 3.4)];
const AFTERNOON = [JUDGE(false, 3.2), TSK, TIP];
const HARVEST = [CROP, JUDGE(true, 3.2), TIP, JAB, TSK3, TRUFFLE(6, 3), SPORES];

const DAY = [MORNING, AFTERNOON, HARVEST];
// (for the tests)
export const CH_ROTATIONS = { MORNING, AFTERNOON, HARVEST };

export function chanterelleBoss(world, m, up, dt) {
  const now = world.now;
  if (!m.mech && world.map) world.map.kgDay = 0;
  const s = (m.mech ??= { phase: 1 });
  // (her Kitchen Garden's light moves on with her day, a little with every cast: render/kitchengarden/)
  if (world.map) world.map.kgDay = (world.map.kgDay ?? 0) + (storyAt(m, DAY, now) - (world.map.kgDay ?? 0)) * Math.min(1, dt * 0.8);
  if (s.phase < DAY.length && actDone(m, DAY[s.phase - 1])) {
    s.phase++;
    m.phaseAt = now;
    if (s.phase === 2) callout(world, 'Afternoon Sorting!', 'She sorts the good from the bad: mind which mushroom she points at!');
    else callout(world, 'Harvest Home!', 'She stamps her boot: the whole floor is about to sprout!');
  }
  // (a phase change: her own little moment before the next cast)
  if (m.phaseAt != null && now - m.phaseAt < 1.6) return true;
  // Good Mushroom, Bad Mushroom: she turns to point at the toadstool (with a switch, at the side it starts
  // on, then the side it swaps to)
  const j = s.judge;
  if (j && m.cast?.name === 'Good Mushroom, Bad Mushroom' && m.cast.t0 === j.t0) {
    const u = (now - j.t0) / j.dur;
    m.dir = j.swapAt != null && u < j.swapAt ? -j.bad : j.bad;
  }
  return runRotation(world, m, DAY[s.phase - 1], up, dt, { quicken: s.phase === DAY.length });
}
