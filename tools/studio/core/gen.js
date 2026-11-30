// The studio's generators' shared kit (docs/studio.md, "Generators"): everything a generator in any tool leans on.
//   rngOf(seed)            a seeded random: the same seed, the same result, every time
//   search(n, make, score) make n options from n seeds, score each, keep the best (the generators' heart: many
//                          options, judged by the studio's own checks, the best few shown)
//   anneal(...)            polish one option: small changes kept when they score better (and now and then when
//                          they don't, early on, so it doesn't settle for the first good-enough)
//   spread(...)            places along a line or over an area that keep apart (Poisson discs): nothing crowded,
//                          nothing stamped in a row
//   noise1(seed)           a soft wavy line (value noise), for ground lines, ridges, cloud edges
//   grow(...)              shapes grown by rules (L-systems): vines, branches, coral, roots
//   pickW(r, list, w)      one of a list by weights
export function rngOf(seed) {
  let s = (Math.floor(Number(seed) * 2654435761) ^ 0x9e3779b9) >>> 0 || 1;
  const r = () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
  r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.range = (a, b) => a + r() * (b - a);
  r.pick = (list) => list[Math.floor(r() * list.length)];
  r.chance = (p) => r() < p;
  r.jitter = (v, k) => v * (1 + (r() * 2 - 1) * k);
  return r;
}

export function pickW(r, list, weights) {
  const total = weights.reduce((a, w) => a + Math.max(0, w), 0);
  let x = r() * total;
  for (let i = 0; i < list.length; i++) {
    x -= Math.max(0, weights[i]);
    if (x <= 0) return list[i];
  }
  return list[list.length - 1];
}

// n options from seeds seed0, seed0 + 1..., each scored; the best `keep` (highest score first): [{ o, score, seed }].
export function search(n, make, score, { keep = 3, seed0 = 1 } = {}) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const seed = seed0 + i;
    let o = null;
    try {
      o = make(seed);
    } catch {
      o = null;
    }
    if (o == null) continue;
    const s = score(o);
    if (Number.isFinite(s)) out.push({ o, score: s, seed });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, keep);
}

// Polishes `state`: `mutate(state, r)` returns a changed copy; better scores are kept, worse ones now and then
// while it's still warm. Returns the best seen: { o, score }.
export function anneal(state, mutate, score, { steps = 400, seed = 1, warm = 0.6 } = {}) {
  const r = rngOf(seed);
  let cur = state;
  let cs = score(cur);
  let best = { o: cur, score: cs };
  for (let i = 0; i < steps; i++) {
    const temp = warm * (1 - i / steps);
    const next = mutate(cur, r);
    if (!next) continue;
    const ns = score(next);
    if (!Number.isFinite(ns)) continue;
    if (ns >= cs || r() < Math.exp((ns - cs) / Math.max(1e-6, temp * 10))) {
      cur = next;
      cs = ns;
      if (cs > best.score) best = { o: cur, score: cs };
    }
  }
  return best;
}

// Spots that keep `gap` apart: along x from x0 to x1 (a line: returns [x]), or over a box (returns [[x, y]]),
// `ok(x, y)` saying where one may go.
export function spread(r, { x0, x1, y0 = null, y1 = null, gap, ok = () => true, tries = 30, max = 999 }) {
  const out = [];
  if (y0 == null) {
    const xs = [];
    for (let t = 0; t < tries * 8 && xs.length < max; t++) {
      const x = r.range(x0, x1);
      if (ok(x) && xs.every((q) => Math.abs(q - x) >= gap)) xs.push(x);
    }
    return xs.sort((a, b) => a - b);
  }
  for (let t = 0; t < tries * 20 && out.length < max; t++) {
    const x = r.range(x0, x1);
    const y = r.range(y0, y1);
    if (ok(x, y) && out.every(([px, py]) => Math.hypot(px - x, py - y) >= gap)) out.push([x, y]);
  }
  return out;
}

// A soft wavy line: f(x) in about -1..1, smooth, with `scale` px between its swells.
export function noise1(seed, scale = 120) {
  const r = rngOf(seed);
  const knots = Array.from({ length: 256 }, () => r() * 2 - 1);
  const at = (i) => knots[((i % 256) + 256) % 256];
  return (x) => {
    const u = x / scale;
    const i = Math.floor(u);
    const f = u - i;
    const s = f * f * (3 - 2 * f);
    return at(i) + (at(i + 1) - at(i)) * s;
  };
}

// Grows a string by rules (an L-system): `rules` { F: 'F[+F]F' } or { F: [['F[+F]', 0.6], ['F[-F]', 0.4]] }
// (choices by weight, from the seed).
export function grow(axiom, rules, n, seed = 1) {
  const r = rngOf(seed);
  let s = axiom;
  for (let k = 0; k < n; k++) {
    let next = '';
    for (const ch of s) {
      const rule = rules[ch];
      if (rule == null) next += ch;
      else if (typeof rule === 'string') next += rule;
      else next += pickW(r, rule.map((q) => q[0]), rule.map((q) => q[1]));
    }
    s = next;
    if (s.length > 20000) break;
  }
  return s;
}

// Draws a grown string as lines: F forward (a segment), + and - turn, [ ] branch; returns segments
// [{ x0, y0, x1, y1, depth }] from (x, y) heading `angle` (degrees, -90 is up).
export function turtle(s, { x = 0, y = 0, angle = -90, step = 8, turn = 25, shrink = 0.86, seed = 1, wobble = 6 } = {}) {
  const r = rngOf(seed);
  const segs = [];
  const stack = [];
  let st = { x, y, a: angle, len: step, d: 0 };
  for (const ch of s) {
    if (ch === 'F') {
      const a = ((st.a + (r() * 2 - 1) * wobble) * Math.PI) / 180;
      const nx = st.x + Math.cos(a) * st.len;
      const ny = st.y + Math.sin(a) * st.len;
      segs.push({ x0: st.x, y0: st.y, x1: nx, y1: ny, depth: st.d });
      st = { ...st, x: nx, y: ny };
    } else if (ch === '+') st = { ...st, a: st.a + turn * (0.7 + r() * 0.6) };
    else if (ch === '-') st = { ...st, a: st.a - turn * (0.7 + r() * 0.6) };
    else if (ch === '[') {
      stack.push(st);
      st = { ...st, len: st.len * shrink, d: st.d + 1 };
    } else if (ch === ']') st = stack.pop() ?? st;
  }
  return segs;
}
