// How a blow lands in a duel (the combat remake from the pro footage, 2026-12-03: DNF Duel,
// Granblue, Street Fighter 6 and Guilty Gear, 32 clips studied frame by frame; tv/combat-study).
// All four agree on the same few beats, and this is them:
// - The freeze. Every blow stops both fighters for a moment while its effect keeps moving; the
//   heavier the blow, the longer (light about 4 frames, a solid hit 6, an ender 10, the round's
//   last blow 20 with slow motion after). Not one blow of a string flows through without it.
// - The burst. Where the blade meets her: a white-hot core for a frame or two, then a cone of
//   spikes in the striker's colour flung the way the blow goes, then the spikes splitting into
//   shards that fly on out past her, the core opening into a broken ring. It breaks up, never just
//   fades. A thrust is a sharp four-point star along its line; a launcher throws streaks up, a
//   spike throws them down. Size climbs with weight: a jab's is small and quick, an ender's
//   about half her height (toned down 2026-12-03).
// What's drawn: render/blow-fx.js. The duel's own last-blow freeze: world/duel.js endRound.
import { airBox } from './combat.js';

// Seconds of freeze for each weight, and how long its burst lasts and how big (px, its spikes'
// reach at full size).
// (Freezes shortened 2026-12-03, the player: "there is to much slow down". They were 3/4/6/10.)
export const BLOW = {
  flurry: { stop: 2 / 60, dur: 0.26, size: 8 },
  light: { stop: 3 / 60, dur: 0.3, size: 10 },
  solid: { stop: 4 / 60, dur: 0.36, size: 13 },
  heavy: { stop: 6 / 60, dur: 0.5, size: 18 },
};
export const KO_STOP = 14 / 60;

// How heavy a strike `s` is.
export function weightClass(s) {
  if (s.big || s.finisher) return 'heavy';
  if ((s.stop ?? 0) >= 0.04 || (s.pct ?? 0) >= 40 || s.launch || s.spike || s.trip || s.down) return 'solid';
  if (s.of > 2 && s.n > 0 && s.n < s.of - 1) return 'flurry';
  return 'light';
}

// The kind of mark: a cut, a thrust's star, a launch (streaks up) or a spike (streaks down).
const shapeOf = (s) => (s.pierce ? 'thrust' : s.spike ? 'spike' : s.launch >= 300 ? 'launch' : 'cut');

// Strike `s` of the duel fighter in `world` landed on `targets`: freeze both fighters and lay the
// burst where her blade met the first one. Returns the freeze.
export function landBlow(world, s, targets) {
  const cls = weightClass(s);
  const w = BLOW[cls];
  const m = targets[0];
  const box = airBox(m);
  const dir = s.dir || 1;
  // (On her near side, about her chest; a low blow lower, one aimed up higher.)
  const lowK = (s.dy ?? 0) > 4 ? 0.62 : (s.dy ?? 0) < -20 ? 0.3 : 0.42;
  const x = box.x + box.w * (dir > 0 ? 0.32 : 0.68) + (s.launch >= 300 ? dir * box.w * 0.4 : 0);
  const y = box.y + box.h * lowK;
  // (The blade's own sweep tilts the cone: a rising cut throws its spikes up and away, a chop down.)
  const arc = s.arc ? Math.sign(s.arc[1]) * Math.min(0.5, Math.abs(s.arc[1]) / 600) : 0;
  const side = world.duel ? (world === world.duel.a ? 0 : 1) : 0;
  world.fx.push({ kind: 'blow', cls, shape: shapeOf(s), x, y, dir, tilt: arc, side, size: w.size, t: 0, dur: w.dur, seed: Math.random() });
  world.hitstop = Math.max(world.hitstop ?? 0, w.stop);
  return w.stop;
}
