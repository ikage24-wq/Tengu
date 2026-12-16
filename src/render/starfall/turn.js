// The moon goes round. Somebody treads on the pedal (or the map's just been walked into, and it hasn't), and the whole
// ball rolls: first the dark comes all the way over it, then the light follows it round to full and stays there a while,
// and everything under it answers; then it rolls back to where the painter left it.
//   turnOf(map)  { t, on, lit, roll, full, speed }, on the map's own clock
//     lit   where the edge of the dark is: -1 all dark (new), 1 all light (full), LEFT where it was stuck
//     roll  how far round it has gone, in turns (a whole number when it's stopped)
//     full  how full the light over the whole sky is, 0..1
//     speed how fast it's rolling (turns a second), for the wheel and the chain
import { thrown } from '../livekit.js';
import { clamp, smoothU } from '../bossart/kit.js';

export const LEFT = 0.1; // where the painter's got to
export const TURN = { dark: 1.7, rise: 4.6, hold: 10.5, end: 15 };
const ramp = (a, b, t) => smoothU(clamp((t - a) / (b - a), 0, 1));
const rolled = (t) => ramp(0.1, TURN.rise + 0.4, t) + ramp(TURN.hold, TURN.end, t);
export function turnOf(map) {
  const t = thrown(map, 'pedal');
  if (t < 0 || t > TURN.end) return { t, on: false, lit: LEFT, roll: 0, full: 0, speed: 0 };
  const lit = t < TURN.dark ? LEFT + (-1 - LEFT) * ramp(0, TURN.dark, t) : t < TURN.hold ? -1 + 2 * ramp(TURN.dark, TURN.rise, t) : 1 + (LEFT - 1) * ramp(TURN.hold, TURN.end, t);
  const full = ramp(TURN.dark + 0.9, TURN.rise + 0.3, t) * (1 - ramp(TURN.hold, TURN.hold + 2.6, t));
  return { t, on: true, lit, roll: rolled(t), full, speed: (rolled(t + 0.02) - rolled(t - 0.02)) / 0.04 };
}
// The light reaching (x, y): out from the moon's middle, so near things answer first.
export function lightAt(map, L, x, y, T = turnOf(map)) {
  if (!T.on || !L.MOON) return 0;
  const wait = Math.max(0, Math.hypot(x - L.MOON.x, y - L.MOON.y) - L.MOON.r) / 900;
  return ramp(TURN.rise - 0.8 + wait, TURN.rise + wait, T.t) * (1 - ramp(TURN.hold + wait * 0.5, TURN.hold + 2 + wait * 0.5, T.t));
}
