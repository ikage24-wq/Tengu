// Tengu Studio's slider control rig (docs/rigging.md section 20 "No legs and tentacles", the slider version): for
// the bases whose bodies are curves and soft shapes, posed by their own channels (the fish, whale and seahorse,
// the octopus, jellyfish and starfish, the mermaid and merkid, the snail, tortoise and sea turtle, the root,
// mushroom and sprout, the bee and caterpillar). A rig type for core/ctrl.js.
//
//   root     the ring at the bottom: moves the whole creature along
//   body     the diamond: moves the body (along, up) and tips it (its pitch, tilt or lean)
//   head     a gear with the head's and neck's turns, where it has them
//   shape    a gear with every curve the family bends itself by: bend, curl, whip, thrash, wave, stream, splay,
//            raise, flat, roll, squeeze, droop, stretch ... (its tail, tentacles, fins, stalks and stems)
//   more     a gear with the rest of its channels (its poses and moves: hide, peek, sleep, zap, slap ...)
// Each slider runs over what the creature does with that channel itself (watched idling, walking and attacking,
// a little past both ends), so its range is the creature's own. While posing, the rig holds every channel.
import { drawMonster } from '../../../src/render/monsters.js';

const UP = ['lift', 'rise'];
const TURN = ['pitch', 'tilt', 'lean'];
const HEAD = ['head', 'neck', 'nAng', 'look', 'turnC'];
const SHAPE = ['bend', 'curl', 'whip', 'thrash', 'wave', 'stream', 'splay', 'raise', 'flat', 'roll', 'squeeze', 'droop', 'stretch', 'spread', 'fins', 'dorsal', 'fan', 'gill', 'pump', 'stalk', 'stalkA', 'capTilt', 'capDrop', 'crown', 'flap', 'armN', 'armF', 'wiggle', 'paddle', 'tail', 'arch', 'sway', 'ant', 'wings', 'buzz'];
const LAYERS = [
  { id: 'body', name: 'Root and body' },
  { id: 'head', name: 'Head and neck' },
  { id: 'shape', name: 'Shape (tail, tentacles, fins)' },
  { id: 'more', name: 'Poses and moves' },
];
const IDENT = { x: 0, y: 0, r: 0 };
const nice = (c) => c.replace(/([A-Z])/g, ' $1').replace(/^./, (x) => x.toUpperCase());

// What the creature does with each channel: watched on a stand-in canvas, idling, walking and attacking.
const SEEN = new Map();
export function watch(def) {
  if (SEEN.has(def.id)) return SEEN.get(def.id);
  const m = { def, x: 0, y: 0, hp: def.hp ?? 100, dir: 1, heading: 1, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: 0, aggroUntil: 0, attackAt: -99, gloatAt: -99, windup: 0, odo: 0 };
  const g = globalThis.document.createElement('canvas').getContext('2d');
  const lo = {};
  const hi = {};
  let rest = null;
  const hook = { seen: (info) => {
    for (const [k, v] of Object.entries(info.S)) {
      if (!Number.isFinite(v) || k.startsWith('_')) continue;
      lo[k] = Math.min(lo[k] ?? v, v);
      hi[k] = Math.max(hi[k] ?? v, v);
    }
    if (!rest && t > 101) rest = { ...info.S };
  } };
  const prev = globalThis.__tenguRig;
  globalThis.__tenguRig = { get: (mm) => (mm === m ? hook : prev?.get?.(mm) ?? null) };
  let t = 100;
  const dt = 1 / 60;
  try {
    for (let i = 0; i < 900; i++) {
      t = 100 + i * dt;
      // (idle 3 s, walking 3 s, then attacking: a blow every 1.6 s)
      const walking = i >= 180 && i < 360;
      m.state = walking ? 'walk' : 'idle';
      if (walking) {
        m.x += (def.speed ?? 40) * 0.6 * dt;
        m.odo += (def.speed ?? 40) * 0.6 * dt;
      }
      if (i >= 360 && (i - 360) % 96 === 0) {
        m.attackAt = t + 0.5;
        m.windup = 0.5;
      }
      if (m.windup > 0) m.windup = Math.max(0, m.windup - dt);
      drawMonster(g, m, 0, 0, t, t);
    }
  } finally {
    globalThis.__tenguRig = prev;
  }
  const out = { lo, hi, rest: rest ?? {} };
  SEEN.set(def.id, out);
  return out;
}

function make({ info }) {
  const def = info.chans.def;
  const W = watch(def);
  const H = def.bodyH ?? def.h ?? 30;
  const CH = Object.keys(W.lo).filter((c) => c !== 'x');
  const has = (c) => CH.includes(c);
  const upCh = UP.find(has);
  const turnCh = TURN.find(has);
  const used = new Set([upCh, turnCh].filter(Boolean));
  const range = (c) => {
    const a = W.lo[c];
    const b = W.hi[c];
    const span = b - a;
    // (never moved by itself: a move's weight, 0..1; else its own reach and a little past it, 0 inside)
    if (!(span > 1e-3)) return Math.abs(a) < 1e-6 ? [0, 1] : [Math.min(0, a - Math.abs(a)), Math.max(0, a + Math.abs(a))];
    const pad = Math.max(span * 0.5, Math.abs(b) < 1.5 && Math.abs(a) < 1.5 ? 0.15 : 2);
    return [Math.min(0, a - pad), Math.max(0, b + pad)];
  };
  const attr = (c) => {
    const [lo, hi] = range(c);
    const step = Math.max(1e-3, Math.round(((hi - lo) / 200) * 1000) / 1000);
    return [c, nice(c), +lo.toFixed(3), +hi.toFixed(3), step, +(W.rest[c] ?? 0).toFixed(3)];
  };
  const headChs = HEAD.filter((c) => has(c) && !used.has(c));
  headChs.forEach((c) => used.add(c));
  const shapeChs = SHAPE.filter((c) => has(c) && !used.has(c));
  shapeChs.forEach((c) => used.add(c));
  const moreChs = CH.filter((c) => !used.has(c));
  const defs = [
    { id: 'root', name: 'Root', kind: 'root', side: 'C', shape: 'root', layer: 'body', size: 0.5, move: true, spaces: ['world'] },
    { id: 'body', name: 'Body', kind: 'body', side: 'C', shape: 'diamond', layer: 'body', size: 0.14, move: true, turn: Boolean(turnCh), spaces: ['body'], limits: { r: [-60, 60] } },
    ...(headChs.length ? [{ id: 'head', name: 'Head and neck', kind: 'master', side: 'C', shape: 'gear', layer: 'head', size: 0.05, spaces: ['body'], attrs: headChs.map(attr) }] : []),
    ...(shapeChs.length ? [{ id: 'shape', name: 'Shape (tail, tentacles, fins)', kind: 'master', side: 'C', shape: 'gear', layer: 'shape', size: 0.06, spaces: ['body'], attrs: shapeChs.map(attr) }] : []),
    ...(moreChs.length ? [{ id: 'more', name: 'Poses and moves', kind: 'master', side: 'C', shape: 'gear', layer: 'more', size: 0.05, spaces: ['body'], attrs: moreChs.map(attr) }] : []),
  ];
  const defsById = Object.fromEntries(defs.map((d) => [d.id, d]));
  const REST = Object.fromEntries(defs.map((d) => [d.id, { x: 0, y: 0, r: 0, s: d.spaces[0], ...Object.fromEntries((d.attrs ?? []).map(([c, , , , , v]) => [c, v])) }]));
  const R = W.rest;
  const BODY_Y = -H * 0.5;
  const framesOf = (V) => {
    const root = { x: V.root.x, y: V.root.y, r: 0 };
    return { world: IDENT, root, body: { x: root.x, y: root.y + BODY_Y, r: 0 } };
  };
  function solve(V) {
    const F = framesOf(V);
    const ch = {};
    for (const c of Object.keys(W.lo)) ch[c] = R[c] ?? 0;
    ch.x = (R.x ?? 0) + V.root.x + V.body.x;
    if (upCh) ch[upCh] = (R[upCh] ?? 0) - (V.root.y + V.body.y);
    if (turnCh) ch[turnCh] = (R[turnCh] ?? 0) + (V.body.r ?? 0);
    for (const id of ['head', 'shape', 'more']) for (const [c] of defsById[id]?.attrs ?? []) ch[c] = V[id][c];
    return { ch, frames: F, bones: {}, at: { body: [F.body.x + V.body.x, F.body.y + V.body.y] } };
  }
  function read(V, ch, frames, ids) {
    const want = new Set(ids);
    const set = (id, patch) => {
      if (want.has(id) && V[id]) V[id] = { ...V[id], ...patch };
    };
    set('body', { x: (ch.x ?? 0) - (R.x ?? 0) - V.root.x, y: upCh ? (R[upCh] ?? 0) - (ch[upCh] ?? 0) - V.root.y : V.body.y, ...(turnCh ? { r: (ch[turnCh] ?? 0) - (R[turnCh] ?? 0) } : {}) });
    for (const id of ['head', 'shape', 'more']) if (defsById[id]) set(id, Object.fromEntries(defsById[id].attrs.map(([c]) => [c, ch[c] ?? 0])));
    return V;
  }
  const frameFor = (id, s, sol) => sol.frames[s ?? defsById[id]?.spaces?.[0] ?? 'world'] ?? IDENT;
  function place(sol, V) {
    const out = {};
    const put = (id, o) => {
      if (defsById[id]) out[id] = { size: defsById[id].size * H, ...o };
    };
    const [bx, by] = sol.at.body;
    put('root', { at: [sol.frames.root.x, sol.frames.root.y], r: 0 });
    put('body', { at: [bx, by], r: ((V.body.r ?? 0) * Math.PI) / 180 });
    put('head', { at: [bx + H * 0.45, by - H * 0.35], r: 0 });
    put('shape', { at: [bx - H * 0.45, by - H * 0.2], r: 0 });
    put('more', { at: [bx, by + H * 0.4], r: 0 });
    return out;
  }
  return { defs, defsById, frameFor, place, rest: () => structuredClone(REST), bind: () => structuredClone(REST), solve, read, mirror: (V) => structuredClone(V), H };
}

export const CHAN = {
  id: 'chan',
  name: 'Sliders',
  hint: 'Every channel the creature bends itself by, as sliders over its own range: the body moved and tipped, the head and neck, its curves (tail, tentacles, fins, stems), its poses and moves',
  fits: (info) => Boolean(info?.chans?.def),
  layers: LAYERS,
  limbs: () => [],
  sets(defs) {
    const ids = (f) => defs.filter(f).map((d) => d.id);
    return { Everything: ids(() => true), 'Body and head': ids((d) => ['root', 'body', 'head'].includes(d.id)), Shape: ids((d) => d.id === 'shape'), 'Poses and moves': ids((d) => d.id === 'more') };
  },
  make,
};
