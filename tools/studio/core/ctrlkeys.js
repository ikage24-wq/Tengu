// Tengu Studio's control rigs (docs/rigging.md section 20): keys on controls, and the bake the game plays. A move made
// on a control rig, as the studio saves it in src/data/moves/<monster>.js:
//   { len, loop, rig: 'biped',
//     ctl:  [{ t, ease, face, c: { control: value } }]   the keys, on the controls only (never the bones); a key may
//                                                       hold any of them (the first holds them all)
//     keys: [{ t, face }]                                the faces, as the game's own key list has them
//     bake: { fps, n, ch: { channel: [values] | value } } the controls worked out into the rig's channels every 1/fps s,
//                                                       played by the game exactly (rig2/makerig.js: a move with a bake)
//   }
// Each control has its own curve through the keys that hold it, eased into each key by that key's ease (the game's
// eases: smooth, linear, out, in, hold, back = a light bounce past the key and back). A turn is keyed the short way
// round from the key before. A control that changes space on a key carries `from` there: where that key's place
// lies in the space before, so its curve runs on in the old space right up to the switch and on from there in the
// new one, never jumping (Rigify's parent switch, keyed on the frame). Key times sit on frames (1/60 s).
import { EASES } from '../../../src/render/mobs/rig.js';
import { lit } from './jsfile.js';
import { R2D, nearDeg, toFrame, fromFrame } from './ctrlmath.js';

export const KEY_STEP = 1 / 60;
export const snapT = (t) => Math.max(0, Math.round(t / KEY_STEP) * KEY_STEP);
const copy = (v) => structuredClone(v);
const ease = (name) => EASES[name] ?? EASES.smooth;

// A new control move: its first key holds every control (so every control has a curve from the start).
export function newCtlMove(C, { len = 1.2, loop = false } = {}) {
  const mv = { len, loop, rig: C.type.id, ctl: [], keys: [] };
  keyPose(C, mv, 0, C.values, C.defs.map((d) => d.id));
  return mv;
}
export const isCtlMove = (mv) => Boolean(mv && Array.isArray(mv.ctl));
// the keys holding one control, in time
export const curveOf = (mv, id) => (mv.ctl ?? []).filter((k) => k.c?.[id]).sort((p, q) => p.t - q.t);

function blend(a, b, u) {
  const out = { ...a };
  delete out.from;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (k === 's' || k === 'from') continue;
    const x = a[k];
    const y = b[k];
    if (Number.isFinite(x) && Number.isFinite(y)) out[k] = x + (y - x) * u;
    else if (Number.isFinite(y) && !Number.isFinite(x)) out[k] = y;
  }
  return out;
}
// ---------- curves ----------
// A key may give a control its own curve into it: `cv: { control: { ease } | { bz: [x1, y1, x2, y2] } }`. `ease` is
// one of CURVE_EASES (the game's eases, plus 'flow': on through the key without stopping, a spline through the keys
// either side); `bz` a cubic bezier ease as CSS writes one (time 0..1; amount may run a little past 0..1 for a
// bounce). With neither, the control eases in by the key's own `ease`.
export const CURVE_PRESETS = [
  ['smooth', 'Smooth'],
  ['linear', 'Linear'],
  ['in', 'Ease in'],
  ['out', 'Ease out'],
  ['back', 'Light bounce'],
  ['flow', 'Flow through'],
  ['hold', 'Stepped'],
];
export const CURVE_EASES = [...Object.keys(EASES), 'flow'];
export function cubicBezier(x1, y1, x2, y2) {
  const cx = (s) => 3 * x1 * s * (1 - s) ** 2 + 3 * x2 * s * s * (1 - s) + s ** 3;
  const cy = (s) => 3 * y1 * s * (1 - s) ** 2 + 3 * y2 * s * s * (1 - s) + s ** 3;
  return (u) => {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    // (x is monotonic for x1, x2 in 0..1: halve the range to the time, then read the amount)
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      if (cx(mid) < u) lo = mid;
      else hi = mid;
    }
    return cy((lo + hi) / 2);
  };
}
// The curve into key k for a control: { name } or { fn } (a bezier).
export function curveInto(k, id) {
  const c = k.cv?.[id];
  if (Array.isArray(c?.bz) && c.bz.length === 4) return { name: 'bezier', fn: cubicBezier(...c.bz.map((v, i) => (i % 2 ? v : Math.max(0, Math.min(1, v))))) };
  const name = c?.ease ?? k.ease ?? 'smooth';
  return { name, fn: name === 'flow' ? null : ease(name) };
}
// Give the controls `ids` a curve into the key at time t (null: back to the key's own ease).
export function setCurve(mv, t, ids, curve) {
  const k = (mv.ctl ?? []).find((x) => Math.abs(x.t - snapT(t)) < 1e-6);
  if (!k) return false;
  for (const id of ids) {
    if (!k.c?.[id]) continue;
    if (curve) (k.cv ??= {})[id] = copy(curve);
    else if (k.cv) delete k.cv[id];
  }
  if (k.cv && !Object.keys(k.cv).length) delete k.cv;
  return true;
}
// A cubic through four values (Hermite with Catmull-Rom slopes, for keys at uneven times): a's value at u 0, b's at 1.
function flowOne(p0, p1, p2, p3, t0, t1, t2, t3, u) {
  const span = t2 - t1;
  const m1 = t2 > t0 ? ((p2 - p0) / (t2 - t0)) * span : p2 - p1;
  const m2 = t3 > t1 ? ((p3 - p1) / (t3 - t1)) * span : p2 - p1;
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
}

// One control's value at time t (`fallback` when no key holds it).
export function valueAt(mv, id, t, fallback) {
  const K = curveOf(mv, id);
  if (!K.length) return fallback;
  const len = mv.len ?? 1;
  if (mv.loop && len > 0) t = ((t % len) + len) % len;
  const plain = (k) => {
    const v = copy(k.c[id]);
    delete v.from;
    return v;
  };
  const first = K[0];
  const last = K[K.length - 1];
  if (K.length === 1) return plain(first);
  // (a loop runs from its last key back round into its first)
  if (mv.loop && len > 0 && (t < first.t || t > last.t)) {
    const t0 = last.t;
    const t1 = first.t + len;
    const tt = t < first.t ? t + len : t;
    const cv = curveInto(first, id);
    const u = t1 > t0 ? (cv.fn ?? EASES.smooth)((tt - t0) / (t1 - t0)) : 1;
    return blend(plain(last), plain(first), u);
  }
  if (t <= first.t) return plain(first);
  if (t >= last.t) return plain(last);
  let i = 0;
  while (i < K.length - 2 && K[i + 1].t <= t) i++;
  const a = K[i].c[id];
  const b = K[i + 1].c[id];
  const span = K[i + 1].t - K[i].t;
  const cv = curveInto(K[i + 1], id);
  const lin = span > 0 ? Math.max(0, Math.min(1, (t - K[i].t) / span)) : 1;
  const u = span > 0 ? (cv.fn ?? ((x) => x))(lin) : 1;
  // (a space switch at the next key: the curve stays in this key's space up to it)
  const switching = (a.s ?? null) !== (b.s ?? null);
  const to = switching && b.from ? { ...b, ...b.from, s: a.s } : b;
  const out = switching || cv.name !== 'flow' ? blend(a, switching ? to : b, switching && cv.name === 'flow' ? EASES.smooth(lin) : u) : blend(a, b, lin);
  if (!switching && cv.name === 'flow') {
    // (flowing on through the keys: each number on a spline through the keys either side, in the same space)
    const same = (k) => k && (k.c[id].s ?? null) === (a.s ?? null);
    const P = same(K[i - 1]) ? K[i - 1] : null;
    const N = same(K[i + 2]) ? K[i + 2] : null;
    for (const ch of Object.keys(out)) {
      if (ch === 's' || !Number.isFinite(a[ch]) || !Number.isFinite(b[ch])) continue;
      const p0 = Number.isFinite(P?.c[id][ch]) ? P.c[id][ch] : a[ch];
      const p3 = Number.isFinite(N?.c[id][ch]) ? N.c[id][ch] : b[ch];
      out[ch] = flowOne(p0, a[ch], b[ch], p3, P ? P.t : K[i].t, K[i].t, K[i + 1].t, N ? N.t : K[i + 1].t, lin);
    }
  }
  out.s = a.s;
  if (out.s === undefined) delete out.s;
  return out;
}
// Every control's value at time t; controls no key holds keep `base`'s.
export function poseAt(C, mv, t, base = C.values) {
  const V = {};
  for (const d of C.defs) V[d.id] = valueAt(mv, d.id, t, copy(base[d.id]));
  return V;
}
// Key the controls `ids` with their values in `values` at time t (onto the frame); a key there already gets them
// added. Turns are unwrapped toward the key before, so the curve never spins the long way round.
export function keyPose(C, mv, t, values, ids, { ease: e = 'smooth' } = {}) {
  t = snapT(t);
  mv.ctl ??= [];
  let k = mv.ctl.find((x) => Math.abs(x.t - t) < 1e-6);
  if (!k) {
    k = { t, ease: e, c: {} };
    mv.ctl.push(k);
    mv.ctl.sort((p, q) => p.t - q.t);
  }
  for (const id of ids) {
    if (!values[id]) continue;
    const v = copy(values[id]);
    delete v.from;
    const prev = curveOf(mv, id).filter((x) => x.t < t - 1e-6).pop();
    if (prev && Number.isFinite(v.r) && Number.isFinite(prev.c[id].r) && (prev.c[id].s ?? null) === (v.s ?? null)) v.r = nearDeg(v.r, prev.c[id].r);
    k.c[id] = v;
  }
  fixSwitches(C, mv);
  return k;
}
// Each key where a control changes space gets its `from` worked out afresh: its place there as seen from the space
// before (the pose at that moment solved for the frames). Latest first, so a later switch never leans on a stale one.
export function fixSwitches(C, mv) {
  const sw = [];
  for (const d of C.defs) {
    const K = curveOf(mv, d.id);
    for (let i = 1; i < K.length; i++) {
      const a = K[i - 1].c[d.id];
      const b = K[i].c[d.id];
      if ((a.s ?? null) === (b.s ?? null)) delete b.from;
      else sw.push({ id: d.id, k: K[i], a, b });
    }
  }
  sw.sort((p, q) => q.k.t - p.k.t);
  for (const { id, k, a, b } of sw) {
    const sol = C.sv.solve(poseAt(C, mv, k.t));
    const F1 = C.sv.frameFor(id, b.s, sol);
    const F0 = C.sv.frameFor(id, a.s, sol);
    const from = {};
    if (Number.isFinite(b.x)) {
      const q = fromFrame(F0, toFrame(F1, [b.x, b.y]));
      from.x = q[0];
      from.y = q[1];
    }
    if (Number.isFinite(b.r)) from.r = nearDeg(b.r + (F1.r - F0.r) * R2D, a.r ?? 0);
    b.from = from;
  }
}
// A space switched on the frame at time t: the control's value now in the new space, keyed there (with `from`), so
// the curve before is untouched and nothing jumps.
export function keySwitch(C, mv, t, id) {
  keyPose(C, mv, t, C.values, [id]);
}
export function deleteKeyAt(C, mv, t, ids = null) {
  t = snapT(t);
  const k = mv.ctl.find((x) => Math.abs(x.t - t) < 1e-6);
  if (!k) return false;
  if (ids) for (const id of ids) delete k.c[id];
  if (!ids || !Object.keys(k.c).length) mv.ctl.splice(mv.ctl.indexOf(k), 1);
  fixSwitches(C, mv);
  return true;
}

// ---------- the bake (what the game plays) ----------
// (channels that aren't turns: never unwrapped)
const PLAIN = /^(x|lift|hop|reach[NF]|turn[CP]|gaze|eyeBall|jaw|tailW|f[xy][NF])/;
export function bakeMove(C, mv, { fps = 60, base = null } = {}) {
  const len = Math.max(KEY_STEP, mv.len ?? 1);
  const n = Math.round(len * fps) + 1;
  const series = {};
  const B = base ?? C.sv.rest();
  for (let i = 0; i < n; i++) {
    const t = Math.min(len, i / fps);
    const ch = C.sv.solve(poseAt(C, mv, mv.loop && i === n - 1 ? 0 : t, B)).ch;
    for (const [k, v] of Object.entries(ch)) {
      if (!Number.isFinite(v)) continue;
      const arr = (series[k] ??= []);
      arr.push(arr.length && !PLAIN.test(k) ? nearDeg(v, arr[arr.length - 1]) : v);
    }
  }
  const ch = {};
  for (const [k, arr] of Object.entries(series)) {
    const r = arr.map((x) => Math.round(x * 100) / 100);
    ch[k] = r.every((x) => x === r[0]) ? r[0] : r;
  }
  return { fps, n, ch };
}
// The move ready for the game: its faces in the game's key list, its bake fresh.
export function withBake(C, mv) {
  return { ...mv, keys: (mv.ctl ?? []).filter((k) => k.face).map((k) => ({ t: k.t, face: k.face })), bake: bakeMove(C, mv) };
}
// The move as it's written in the moves file: its keys one to a line, its bake one channel to a line.
export function moveText(name, mv) {
  const key = /^[A-Za-z_$][\w$]*$/.test(name) ? name : JSON.stringify(name);
  const out = [`  ${key}: {`, `    len: ${lit(mv.len ?? 1)},`, `    loop: ${Boolean(mv.loop)},`, `    rig: ${JSON.stringify(mv.rig ?? 'biped')},`];
  out.push('    ctl: [', ...(mv.ctl ?? []).map((k) => `      ${lit(k)},`), '    ],');
  out.push(`    keys: ${lit(mv.keys ?? [])},`);
  if (mv.bake) {
    out.push(`    bake: { fps: ${mv.bake.fps}, n: ${mv.bake.n}, ch: {`);
    for (const [k, v] of Object.entries(mv.bake.ch)) out.push(`      ${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${lit(v)},`);
    out.push('    } },');
  }
  out.push('  },');
  return out.join('\n');
}
