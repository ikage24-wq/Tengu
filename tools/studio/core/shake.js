// Shaken replays (docs/studio.md, "Generators"; the Playtests tool's Shake it, runner.cjs fuzz): a recorded
// playtest's keys changed a little, the ways real players differ from each other. Pure data (frames in, frames out).
// How a shaken replay differs from the recording (`fuzz`): keys a frame or two early or late, a hesitation
// before starting, a stray jump or swing now and then, other random numbers, or all of those.
export const SHAKES = [
  { id: 'timing', say: 'keys a frame or two off' },
  { id: 'hesitate', say: 'a moment’s hesitation' },
  { id: 'stray', say: 'stray jumps and swings' },
  { id: 'luck', say: 'other random numbers' },
  { id: 'all', say: 'all of those' },
];
export const MOVE = new Set(['ArrowLeft', 'ArrowRight']);
export const SWING = new Set(['KeyZ', 'ControlLeft', 'ControlRight']);

// The recording's frames shaken one way (`kind`), from `r` (a seeded random).
export function shakeFrames(frames, kind, r) {
  let out = frames.map((f) => ({ h: [...f.h], p: [...f.p], ...(f.t ? { t: [...f.t] } : {}) }));
  if (kind === 'timing' || kind === 'all') {
    // each held stretch of each key starts and ends up to two frames off (still at least a frame long); a press
    // moves with the stretch it starts
    const n = out.length;
    const runs = [];
    const keys = new Set(out.flatMap((f) => f.h));
    for (const k of keys) {
      let start = -1;
      for (let i = 0; i <= n; i++) {
        const on = i < n && out[i].h.includes(k);
        if (on && start < 0) start = i;
        if (!on && start >= 0) {
          runs.push({ k, a: start, b: i });
          start = -1;
        }
      }
    }
    const moved = out.map((f) => ({ h: [], p: f.p.filter((k) => !keys.has(k)), ...(f.t ? { t: f.t } : {}) }));
    for (const run of runs) {
      const a = Math.max(0, Math.min(n - 1, run.a + r.int(-2, 2)));
      const b = Math.max(a + 1, Math.min(n, run.b + r.int(-2, 2)));
      for (let i = a; i < b; i++) moved[i].h.push(run.k);
      if (out[run.a].p.includes(run.k)) moved[a].p.push(run.k);
    }
    // (presses of keys never held: tapped in a frame, moved a frame or two too)
    out.forEach((f, i) => {
      for (const k of f.p) {
        if (!keys.has(k)) continue;
        if (runs.some((q) => q.k === k && q.a === i)) continue;
        const j = Math.max(0, Math.min(n - 1, i + r.int(-2, 2)));
        if (!moved[j].p.includes(k)) moved[j].p.push(k);
      }
    });
    out = moved;
  }
  if (kind === 'hesitate' || kind === 'all') {
    const wait = r.int(20, 90);
    out = [...Array.from({ length: wait }, () => ({ h: [], p: [] })), ...out];
  }
  if (kind === 'stray' || kind === 'all') {
    // about one every four seconds: a jump, a swing, or a short step either way
    for (let i = r.int(30, 240); i < out.length; i += r.int(120, 360)) {
      const what = r.pick(['Space', 'KeyZ', 'step']);
      if (what === 'step') {
        const k = r.pick(['ArrowLeft', 'ArrowRight']);
        const len = r.int(3, 9);
        for (let j = i; j < Math.min(out.length, i + len); j++) if (!out[j].h.includes(k)) out[j].h.push(k);
        if (out[i] && !out[i].p.includes(k)) out[i].p.push(k);
      } else {
        for (let j = i; j < Math.min(out.length, i + 3); j++) if (!out[j].h.includes(what)) out[j].h.push(what);
        if (out[i] && !out[i].p.includes(what)) out[i].p.push(what);
      }
    }
  }
  return out;
}
const START_NOW = 1000;
const blank = () => ({ x: -1, y: -1, down: false, clicked: false, double: false, released: false, right: false, wheel: 0 });
