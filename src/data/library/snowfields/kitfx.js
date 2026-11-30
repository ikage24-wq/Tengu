// The Cold, sky and night pack's effects (docs/library.md, "A library effect"): ambient loops (snow, frost sparkles,
// aurora ribbons, cloud wisps, falling stars, moon dust...) and a few themed moments, in the studio's effect format
// (layers on a timeline, drawn by the game's own effect painter, render/madefx.js: only its kinds). Soft and cute:
// glows, soft rings, sparkles never specks; a loop's last frame meets its first (every repeat inside a layer a whole
// number of times a loop). Shared by the pack's nine themes.
const R2 = (v) => Math.round(v * 100) / 100;

// The area an ambient effect fills round its anchor (a screen's worth).
export const VIEW = { w: 700, h: 420 };
// An effect under way: `add` a layer on its timeline, `loop` a layer that runs the whole loop at a steady strength,
// `done` the effect.
export function fxOf(id, name, { dur, theme, tags = [], cat = 'ambient', element, size = 'big', loop = false }) {
  const D = R2(dur);
  const layers = [];
  const f = {
    D,
    add(lname, kind, o = {}) {
      const L = { id: `l${layers.length + 1}`, name: lname, kind };
      for (const [k, v] of Object.entries(o)) {
        if (v === undefined || v === null || v === false) continue;
        L[k] = typeof v === 'number' ? R2(v) : v;
      }
      L.t0 = R2(Math.max(0, L.t0 ?? 0));
      L.t1 = R2(Math.min(D, L.t1 ?? D));
      layers.push(L);
      return f;
    },
    loop(lname, kind, o = {}) {
      const a = o.a ?? 1;
      const { a: _a, ...rest } = o;
      return f.add(lname, kind, { t0: 0, t1: D, ease: 'linear', a0: a, a1: a, ...rest });
    },
    done: () => ({ id, name, dur: D, theme, tags, cat, ...(element ? { element } : {}), size, loop, layers }),
  };
  return f;
}
