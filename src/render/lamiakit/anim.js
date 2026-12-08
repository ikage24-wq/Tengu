// The Lamia clan's animation tools (2026-12-08; the player after the Staff: "make the next ones faster"). Only the
// machinery is shared here: key tracks, beats, easing. Every lamia's poses, moves, faces and effects are her own
// (each in her own folder's moves.js), never taken from another.
import { clamp } from '../bossart/kit.js';

export const TAU = Math.PI * 2;
export const sm = (u) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
// (a little hash: the same 0..1 for the same numbers)
export const hash = (a, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// ---------- tracks ----------
// keys [[t, pose, 'h'?]]: each channel passes through its keys on a smooth curve (its speed carried through a key,
// none at a held one, at the first or at the last). A key that leaves a channel out keeps it where the key before
// had it; an empty key ({}) is her rest pose, every channel back to the rig's own.
export function chans(keys) {
  if (!keys.ch) {
    const names = new Set();
    for (const [, p] of keys) for (const k of Object.keys(p)) names.add(k);
    keys.ch = {};
    for (const k of names) {
      const vals = [];
      keys.forEach(([, p], j) => {
        const empty = Object.keys(p).length === 0;
        vals.push(empty ? null : k in p ? p[k] : j ? vals[j - 1] : null);
      });
      keys.ch[k] = vals;
    }
  }
  return keys.ch;
}
export function track(keys, T, rest) {
  const n = keys.length;
  const res = {};
  let i = 0;
  while (i < n - 2 && keys[i + 1][0] <= T) i++;
  for (const [k, vals] of Object.entries(chans(keys))) {
    const v = (j) => vals[j] ?? rest[k] ?? 0;
    if (n === 1 || T <= keys[0][0]) {
      res[k] = v(0);
      continue;
    }
    if (T >= keys[n - 1][0]) {
      res[k] = v(n - 1);
      continue;
    }
    const t0 = keys[i][0];
    const h = keys[i + 1][0] - t0;
    const u = clamp((T - t0) / h, 0, 1);
    const tan = (j) => (j <= 0 || j >= n - 1 || keys[j][2] === 'h' ? 0 : (v(j + 1) - v(j - 1)) / (keys[j + 1][0] - keys[j - 1][0]));
    const m0 = tan(i) * h;
    const m1 = tan(i + 1) * h;
    const u2 = u * u;
    const u3 = u2 * u;
    res[k] = (2 * u3 - 3 * u2 + 1) * v(i) + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * v(i + 1) + (u3 - u2) * m1;
  }
  return res;
}
// beats [[t, {...}]]: everything set by the beats up to T
export function beatAt(beats, T) {
  const b = {};
  for (const [t, v] of beats) if (t <= T) Object.assign(b, v);
  return b;
}
// a quick wobble that dies away: `f` its rate, `k` how fast it dies, from time T on
export const shake = (T, f, k) => (T < 0 ? 0 : Math.sin(T * f * TAU) * Math.exp(-T * k));
// a plain smooth curve through [[t, v]]
export function curve(pts, T) {
  if (T <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (T <= pts[i][0]) {
      const [t0, v0] = pts[i - 1];
      const [t1, v1] = pts[i];
      return v0 + (v1 - v0) * sm((T - t0) / (t1 - t0));
    }
  }
  return pts[pts.length - 1][1];
}

// ---------- weight ----------
// a soft spring kept in S[key] ({v, d}): eases toward `to`, `k` how stiff, `z` how quickly it stops (under 1 it
// passes the mark and settles back), so a body that starts or stops overshoots and comes to rest instead of snapping
export function spring(S, key, to, dt, k = 60, z = 0.5) {
  const s = (S[key] ??= { v: to, d: 0 });
  const h = clamp(dt ?? 0, 0, 0.05);
  // (in small steps, so a long frame never kicks it)
  for (let n = Math.max(1, Math.ceil(h / 0.0167)), i = 0; i < n; i++) {
    const q = h / n;
    s.d += (k * (to - s.v) - 2 * z * Math.sqrt(k) * s.d) * q;
    s.v += s.d * q;
  }
  return s.v;
}
// how fast her feet-point goes along the floor, px/s, from where it was last frame (smoothed; 0 the first frame)
export function speedOf(S, x, dt) {
  const h = clamp(dt ?? 0, 0, 0.1);
  // (a jump in place, a teleport or a page setting her down somewhere new, isn't speed: it's skipped)
  const v = S.spX == null || h <= 0 || Math.abs(x - S.spX) > 12 ? (S.sp ?? 0) : clamp((x - S.spX) / h, -400, 400);
  S.spX = x;
  S.sp = (S.sp ?? 0) + (v - (S.sp ?? 0)) * (1 - Math.exp(-h * 12));
  return S.sp;
}
