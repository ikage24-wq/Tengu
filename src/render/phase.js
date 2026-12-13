// A phase carried forward, for anything drawn whose speed changes (the clock-speed rule, 2026-12-02: never
// `time * (changing speed)`: the clock is a big number, so any change in the speed moves the thing a long way at once,
// and it jumps). `phase(owner, site, time, speed)` stands in for `time * speed`:
// - it starts exactly where `time * speed` would be, and at a steady speed it stays exactly there, so a drawing whose
//   speed doesn't change draws the very same picture as before;
// - when the speed changes it only changes how fast the phase moves on from where it is, so nothing jumps.
// `owner` keeps one thing's phases apart from another's (a boss, a monster, a state object; null for one of a kind);
// `site` names the place in the drawing, with an index when a loop draws several at different speeds.
// The clock going backwards (a new run, a test) starts the phase again; a long gap (a pause) carries on from where it
// was, at most a quarter second on.
const owned = new WeakMap();
const loose = new Map();

function slot(owner, site) {
  if (owner == null || typeof owner !== 'object') return { map: loose, key: `${owner ?? ''}|${site}` };
  let m = owned.get(owner);
  if (!m) owned.set(owner, (m = new Map()));
  return { map: m, key: site };
}

export function phase(owner, site, time, speed) {
  const { map, key } = slot(owner, site);
  let s = map.get(key);
  if (!s || time < s.t) {
    s = { t: time, p: time * speed };
    map.set(key, s);
    return s.p;
  }
  s.p += Math.min(0.25, time - s.t) * speed;
  s.t = time;
  return s.p;
}

// (tests: how many loose phases are kept, and forgetting them all)
export const phaseCount = () => loose.size;
export function resetPhases() {
  loose.clear();
}
