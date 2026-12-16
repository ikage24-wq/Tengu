// The day that was stopped (data/maps/peak.js): when it runs, and what each thing does with it.
//   dayOn(map, time)          once a frame: notices the hatch being jumped on (the map's `hatch` spring) and lets the day
//                             run RUN seconds; jumped on again, it runs on from there
//   runAt(map, x, y, time)    0 stopped .. 1 running at (x, y): the warmth goes out from the hatch and ebbs back to it
//   warm(map, x, y, time)     the same, and a little when you stand by it yourself: your own warmth
//   beat(map, name, x, y, per, time)  a thing's own clock, in turns of `per` seconds: it goes on while it's warm, and
//                             stopped again it first finishes its turn, so it always stops on the moment it was stopped
//                             at (turn 0), never halfway through
import { clamp, smoothU } from '../bossart/kit.js';
import { live, toward } from '../livekit.js';

export const RUN = 20;
const OUT = 620; // px a second the warmth goes out
const BACK = 900; // and ebbs back
const ramp = (u) => smoothU(clamp(u, 0, 1));

export function dayOn(map, time) {
  const sp = (map.springs ?? []).find((s) => s.art === 'hatch');
  if (!sp) return null;
  const v = live(map, time).v;
  const d = v.day ?? (v.day = { x: sp.x, y: sp.y, fired: sp.firedAt ?? null, from: -99, until: -99 });
  if (sp.firedAt != null && sp.firedAt !== d.fired) {
    if (time > d.until + 1.5) d.from = time;
    d.until = time + RUN;
  }
  d.fired = sp.firedAt ?? null;
  // (the clock went back: another look at the map from the start)
  if (time < d.from - 1) d.from = d.until = -99;
  return d;
}
export function runAt(map, x, y, time) {
  const d = map.live?.v.day;
  if (!d || d.until < 0) return 0;
  const far = Math.hypot(x - d.x, y - d.y);
  return ramp((time - d.from - far / OUT) / 0.7) * (1 - ramp((time - d.until - far / BACK) / 1.4));
}
export function warm(map, x, y, time, r = 84) {
  const you = map.live?.you;
  const near = you && Math.abs(you.y - y) < 70 ? ramp((r - Math.abs(you.x - x)) / (r * 0.55)) : 0;
  return Math.max(runAt(map, x, y, time), near * 0.85);
}
export function beat(map, name, x, y, per, time, r = 84) {
  const v = live(map, time).v;
  const q = v[`d:${name}`] ?? (v[`d:${name}`] = { p: 0, t: time });
  const dt = clamp(time - q.t, 0, 0.1);
  q.t = time;
  const w = toward(map, `w:${name}`, warm(map, x, y, time, r) > 0.3 ? 1 : 0, time, 2.2);
  const u = q.p - Math.floor(q.p);
  if (w > 0.02 && warm(map, x, y, time, r) > 0.02) q.p += (dt / per) * w;
  else if (u > 1e-3) {
    // (finishing its turn, easing in to the moment it was stopped at)
    const left = 1 - u;
    const step = (dt / per) * clamp(left * per * 1.6, 0.12, 1);
    q.p = step >= left ? Math.floor(q.p) + 1 : q.p + step;
  }
  return { p: q.p, u: q.p - Math.floor(q.p), n: Math.floor(q.p), w };
}
