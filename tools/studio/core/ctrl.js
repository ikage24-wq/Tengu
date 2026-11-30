// Tengu Studio's control rigs (docs/rigging.md section 20, 2026-11-30): the layer an animator poses with, drawn over a
// rig's bones in the Animation tool (plugins/anim.js), dev only, never in the game. Grab a control and the rig
// follows; the keys go on the controls (never on the bones underneath) and are saved as the studio's moves
// (src/data/moves), baked for the game so it plays them exactly as the tool shows them.
//
// ---------------------------------------------------------------------------------------------------------------
// ADDING A RIG TYPE (four legs, birds, many legs, splines, faces, props: the sessions after this one)
// ---------------------------------------------------------------------------------------------------------------
// A rig type is data plus its maths; everything else (drawing, picking, dragging, selection sets, layers, IK/FK
// switching with snap, space switching that keeps the place, mirror and reset, keys, baking, the panel) is this
// core's and works for any rig type that follows this shape. core/ctrlbiped.js is the worked example.
//
//   export const MYRIG = {
//     id: 'quad', name: 'Four legs', hint: '...',
//     fits(info) -> bool          which rigs it attaches to (`info` is the art's r2 info: ARTS[art].r2)
//     layers: [{ id, name }]      groups of controls shown or hidden together (a control's `layer`)
//     limbs(defs) -> [{ id, name, switch, ik: [ids], fk: [ids] }]   the limbs with an IK/FK switch: `switch` is
//                                 the control whose `ikfk` attribute (0 FK .. 1 IK) eases between the two
//     sets(defs) -> { name: [ids] }  the selection sets it starts with (the animator adds more)
//     make({ info, spec }) -> solver   its maths for one rig (spec: the rig's own spec, rig2/makerig.js rig.spec)
//   }
//   add it to RIG_TYPES below.
//
// A control (an entry of solver.defs, plain data):
//   { id, name,
//     kind: 'root' | 'body' | 'ik' | 'fk' | 'pole' | 'aim' | 'master' | 'jaw',   (IK boxes move, FK circles turn,
//           poles pick the side a joint folds to, masters are gears with sliders, aims are look targets)
//     side: 'C' | 'N' | 'F',      centre, near side (in front), far side (behind): its colour family
//     shape: 'root' | 'diamond' | 'box' | 'foot' | 'hips' | 'circle' | 'halo' | 'dot' | 'sphere' | 'arrow' |
//            'gear' | 'cla' | 'eyes' | 'ring' | 'jaw'   (core/ctrldraw.js draws each)
//     layer, size (a part of the body's height), move: true (dragging moves it), turn: true (dragging turns it;
//     a control that moves too turns by its knob), sign (-1 when its value turns its bone the other way on screen),
//     spaces: ['chest', 'body', 'root', 'world', ...] (the first is where it starts; switching keeps its place),
//     attrs: [[id, name, min, max, step, default]] (its sliders), limits: { r: [min, max], ... },
//     mirror: the id of its other side, limb: the limb it belongs to, mode: 'ik' | 'fk' (shown while its limb is
//     in that mode), parentCtl: a control whose frame it rides (an eye's own aim on the eye aim) }
//   A control's value is a plain object: x, y (its place in its space, game px), r (its turn, degrees), s (its
//   space), and one number per attribute.
//
// The solver (what make() returns):
//   defs, defsById              the controls
//   rest() / bind() -> values   the standing pose / the T-pose, as every control's value
//   solve(values) -> { ch, frames, bones, at }   the rig's channels for those values (all of them, exact: the
//                               tool lays them over the springs, the bake plays them in the game), each space's
//                               frame ({ x, y, r } in the rig's space), the bones (for reading and drawing)
//   read(values, ch, frames, ids)  writes into `values` the controls `ids` so they make the pose `ch` (snapping)
//   mirror(values, mode) -> values  'swap' | 'nearToFar' | 'farToNear', exact (twice gives the pose back)
//   frameFor(id, space, solved) -> frame   a control's space as a frame at a solved pose
//   place(solved, values) -> { id: { at, r, size, ...extras } }   where each control is drawn (the rig's space)
// ---------------------------------------------------------------------------------------------------------------
import { BIPED } from './ctrlbiped.js';
import { QUAD } from './ctrlquad.js';
import { D2R, R2D, clamp, wrap, nearDeg, toFrame, fromFrame, dist, sub, rot } from './ctrlmath.js';

export const RIG_TYPES = [BIPED, QUAD];
export const rigTypeFor = (info) => RIG_TYPES.find((t) => t.fits(info)) ?? null;
const copy = (v) => structuredClone(v);

// A control rig on one rig: its controls' values (the pose now), what's shown and picked, and every shared behaviour.
export function makeCtrl(type, rig) {
  const sv = type.make(rig);
  const defs = sv.defs;
  const byId = sv.defsById;
  const limbs = type.limbs(defs);
  let ver = 0;
  let cache = null;
  const C = {
    type,
    sv,
    defs,
    byId,
    limbs,
    H: sv.H,
    sets: type.sets(defs),
    values: sv.rest(),
    // (layers shown: the fingers start hidden, they're tiny; `both` shows each limb's IK and FK controls together)
    layers: Object.fromEntries(type.layers.map((l) => [l.id, l.id !== 'fingers'])),
    both: false,
    sel: [],
  };
  C.touch = () => {
    ver++;
  };
  C.version = () => ver;
  // the pose the values make (worked out once per change)
  C.solved = () => {
    if (!cache || cache.ver !== ver) cache = { ver, s: sv.solve(C.values) };
    return cache.s;
  };
  C.channels = () => C.solved().ch;
  C.places = () => {
    const s = C.solved();
    if (!s._places) s._places = sv.place(s, C.values);
    return s._places;
  };
  // ---------- values ----------
  C.limit = (id, v) => {
    const d = byId[id];
    const out = { ...v };
    for (const [k, [lo, hi]] of Object.entries(d?.limits ?? {})) if (Number.isFinite(out[k])) out[k] = clamp(out[k], lo, hi);
    for (const [k, , lo, hi] of d?.attrs ?? []) if (Number.isFinite(out[k])) out[k] = clamp(out[k], lo, hi);
    return out;
  };
  C.set = (id, patch) => {
    if (!byId[id]) return;
    C.values[id] = C.limit(id, { ...C.values[id], ...patch });
    C.touch();
  };
  C.setValues = (V) => {
    C.values = copy(V);
    C.touch();
  };
  C.snapshot = () => copy(C.values);
  // ---------- limbs: IK/FK, snapping ----------
  C.limbOf = (id) => limbs.find((l) => l.id === byId[id]?.limb || l.switch === id) ?? null;
  C.ikfk = (limb) => clamp(C.values[limb.switch]?.ikfk ?? 0, 0, 1);
  C.modeOf = (limb) => (C.ikfk(limb) >= 0.5 ? 'ik' : 'fk');
  // the limb's IK (or FK) controls moved to where the pose now puts them: switching between them never pops
  C.snap = (limbId, to) => {
    const limb = limbs.find((l) => l.id === limbId);
    if (!limb) return;
    const s = C.solved();
    const V = copy(C.values);
    sv.read(V, s.ch, s.frames, to === 'ik' ? limb.ik : limb.fk);
    C.values = V;
    C.touch();
  };
  C.switchTo = (limbId, to) => {
    const limb = limbs.find((l) => l.id === limbId);
    if (!limb) return;
    C.snap(limbId, to);
    C.set(limb.switch, { ikfk: to === 'ik' ? 1 : 0 });
  };
  // ---------- spaces ----------
  C.spaceFrame = (id, s) => sv.frameFor(id, s ?? C.values[id]?.s, C.solved());
  // a control into another space, its place and turn kept where they are now (Rigify's parent switch)
  C.convert = (id, v, s) => {
    const sol = C.solved();
    const F0 = sv.frameFor(id, v.s, sol);
    const F1 = sv.frameFor(id, s, sol);
    const out = { ...v, s };
    if (Number.isFinite(v.x)) {
      const q = fromFrame(F1, toFrame(F0, [v.x, v.y]));
      out.x = q[0];
      out.y = q[1];
    }
    if (Number.isFinite(v.r)) out.r = nearDeg(v.r + (F0.r - F1.r) * R2D, v.r);
    return out;
  };
  C.setSpace = (id, s) => {
    const v = C.values[id];
    if (!v || v.s === s || !byId[id]?.spaces?.includes(s)) return;
    C.values[id] = C.convert(id, v, s);
    C.touch();
  };
  // ---------- mirror, reset ----------
  C.mirror = (mode = 'swap') => {
    C.values = sv.mirror(C.values, mode);
    C.touch();
  };
  C.reset = (which = 'rest', ids = null) => {
    // (each control back to its rest value, in the space it rests in)
    const R = which === 'bind' ? sv.bind() : sv.rest();
    if (!ids) C.values = R;
    else for (const id of ids) if (R[id]) C.values[id] = R[id];
    C.touch();
  };
  // ---------- what's shown, picking ----------
  C.visible = (id) => {
    const d = byId[id];
    if (!d || !C.layers[d.layer]) return false;
    if (!d.mode || C.both) return true;
    const l = C.limbOf(id);
    return !l || C.modeOf(l) === d.mode;
  };
  // The control under a point (the rig's space), within `tol` px of its shape; small ones win over big ones (a
  // finger over its hand box, a pole over its arm), then the nearest.
  C.pick = (p, tol) => {
    const P = C.places();
    let best = null;
    for (const d of defs) {
      if (!C.visible(d.id) || !P[d.id]) continue;
      const q = P[d.id];
      const g = hitShape(d, q, p, tol);
      if (g == null) continue;
      const score = g + q.size * 0.35;
      if (!best || score < best.score) best = { id: d.id, score };
    }
    return best?.id ?? null;
  };
  // where a moving control's turn knob sits (drag it to turn the control)
  C.knobOf = (id) => {
    const d = byId[id];
    const q = C.places()[id];
    if (!d?.move || !d.turn || !q) return null;
    const r = d.shape === 'root' ? q.size : d.shape === 'foot' ? q.size * 0.9 : q.size * 1.55;
    return [q.at[0] + Math.cos(q.r - Math.PI / 2) * r, q.at[1] + Math.sin(q.r - Math.PI / 2) * r];
  };
  // ---------- dragging ----------
  // A drag from point p (the rig's space): moves a control that moves (in its own space, so a hand in the chest's
  // space slides along the chest's turn), turns one that turns about its own place (or a mover by its knob).
  C.dragStart = (id, p, { turn = false } = {}) => {
    const d = byId[id];
    const q = C.places()[id];
    // (gears hold sliders: picking one opens them, dragging it does nothing)
    if (!d || !q || (!d.move && !d.turn && d.kind !== 'jaw')) return null;
    const v = copy(C.values[id]);
    const asTurn = d.kind !== 'jaw' && (turn || (!d.move && d.turn));
    return { id, d, v, p0: p, at: q.at, a0: Math.atan2(p[1] - q.at[1], p[0] - q.at[0]), acc: 0, turn: asTurn, F: d.move ? sv.frameFor(id, v.s, C.solved()) : null };
  };
  C.dragMove = (D, p) => {
    if (!D) return;
    const { d, v } = D;
    if (D.turn) {
      const a = Math.atan2(p[1] - D.at[1], p[0] - D.at[0]);
      D.acc += wrap(a - D.a0);
      D.a0 = a;
      C.set(D.id, { r: (v.r ?? 0) + (d.sign ?? 1) * D.acc * R2D });
      return;
    }
    const dw = sub(p, D.p0);
    if (d.kind === 'jaw') {
      const R = C.places()[D.id]?.size ?? 1;
      C.set(D.id, { open: (v.open ?? 0) + dw[1] / (R * 2.2), side: (v.side ?? 0) + dw[0] / (R * 2.2) });
      return;
    }
    const dl = rot(dw, -D.F.r);
    C.set(D.id, { x: v.x + dl[0], y: v.y + dl[1] });
  };
  // ---------- selection ----------
  C.select = (ids, add = false) => {
    const list = Array.isArray(ids) ? ids : ids ? [ids] : [];
    C.sel = add ? [...new Set([...C.sel, ...list])] : [...list];
  };
  C.toggleSel = (id) => {
    C.sel = C.sel.includes(id) ? C.sel.filter((x) => x !== id) : [...C.sel, id];
  };
  C.saveSet = (name, ids = C.sel) => {
    if (!name || !ids.length) return;
    C.sets[name] = [...ids];
  };
  return C;
}

// How far a point is from a control's shape (px in the rig's space), or null when it's further than `tol`.
export function hitShape(d, q, p, tol) {
  const dd = dist(p, q.at);
  const s = q.size;
  switch (d.shape) {
    case 'root':
    case 'halo':
    case 'hips': {
      // (big rings: only their line picks, so what's inside stays reachable)
      const rx = d.shape === 'hips' ? s * 1.25 : s;
      const ry = d.shape === 'hips' ? s * 0.5 : d.shape === 'halo' ? s * 0.38 : s * 0.3;
      const l = rot(sub(p, q.at), -q.r);
      const k = Math.hypot(l[0] / rx, l[1] / ry);
      const off = Math.abs(k - 1) * Math.min(rx, ry);
      return off <= tol ? off : null;
    }
    case 'cla': {
      const [a, b] = q.line;
      const t = clamp(((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / Math.max(1e-9, (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2), 0, 1);
      const off = dist(p, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      return off <= tol + s * 0.4 ? off : null;
    }
    case 'foot': {
      const [a, b] = q.sole;
      const l = rot(sub(p, q.at), -q.r);
      const la = rot(sub(a, q.at), -q.r);
      const lb = rot(sub(b, q.at), -q.r);
      const x0 = Math.min(la[0], lb[0]) - tol;
      const x1 = Math.max(la[0], lb[0]) + tol;
      const y0 = Math.min(la[1], lb[1]) - s * 0.55 - tol;
      const y1 = Math.max(la[1], lb[1]) + s * 0.25 + tol;
      return l[0] >= x0 && l[0] <= x1 && l[1] >= y0 && l[1] <= y1 ? Math.abs(l[1] - (la[1] + lb[1]) / 2) * 0.5 : null;
    }
    case 'box':
    case 'diamond':
    case 'gear':
    case 'eyes': {
      const r = d.shape === 'eyes' ? s * 1.6 : s * 1.05;
      return dd <= r + tol ? Math.max(0, dd - r * 0.5) : null;
    }
    case 'circle': {
      const off = Math.abs(dd - s);
      return off <= tol || dd <= s * 0.45 ? Math.min(off, dd) : null;
    }
    default:
      return dd <= s + tol ? dd : null;
  }
}
