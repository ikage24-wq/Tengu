// Tengu Studio's four-legged control rig (docs/rigging.md section 20 "Four legs"): the dog/wolf/fox, cat/tiger
// cub/lynx and lamb/foal/kid goat bases (render/mobs/blankbeast.js, blankcat.js, blankhoof.js, on rig2/quadrig.js).
// A rig type for core/ctrl.js (see its top): the controls, and the maths from them to the base's own channels.
//
//   root     the ring at the feet: moves the whole animal, paws and all
//   body     the diamond at the barrel's middle: moves the body over the paws (they stay planted: IK legs), turns
//            it nose up or down
//   back     a gear: the back's bend (arched to spring, hollowed), the family's own bend channel
//   neck     an FK circle at the neck's root; head an FK circle on the head; jaw a gear (open) where it has one
//   ears     a gear: perked up, laid back
//   tail     an FK circle at the rump: the tail raised or lowered; its gear slider the wag (or swish, or flick)
//   poses    a gear with the family's own poses as sliders (sit, lie, crouch, stretch, loaf, graze, rear ...)
//   paws     an IK box on each paw: drag it and the leg reaches it (the elbow folding back, the knee forward: the
//            family's own two-bone IK); turn it to roll the paw over its toe; its slider slants the foot bone
//            (Rigify's front and rear paw: the shin and paw kept together as the paw moves)
// The base takes the paws from the control rig while it's held (rig2/quadrig.js heldLegs: q{x,y,a,r}<leg>
// channels); everything else is its own channels, so moves made here bake and play like any of its moves.
import { D2R, R2D, wrap } from './ctrlmath.js';

const LEG_NAMES = { foreN: 'Near forepaw', foreF: 'Far forepaw', hindN: 'Near hind paw', hindF: 'Far hind paw', legN: 'Near foot', legF: 'Far foot' };
const otherOf = (k) => k.replace(/[NF]$/, (c) => (c === 'N' ? 'F' : 'N'));
const BEND = ['spine', 'arch'];
const WAG = ['wag', 'swish', 'flick'];
const POSES = ['sit', 'lie', 'crouch', 'stretch', 'loaf', 'groom', 'graze', 'sleep', 'rear', 'tuck', 'kick', 'reach', 'puff', 'hipLift', 'tailCurl', 'hunch', 'stamp', 'paws', 'curl', 'ball', 'flop', 'nose', 'cheeks', 'hold', 'wash', 'fluff', 'talon', 'hover', 'fly'];
const WINGS = [['wingN', 'Near wing (fold, spread)', -1, 1], ['wingF', 'Far wing (fold, spread)', -1, 1], ['flap', 'Flap', 0, 1], ['spread', 'Feathers and tail fan spread', 0, 1]];
const JAW = ['jaw', 'beak'];
const LAYERS = [
  { id: 'body', name: 'Root and body' },
  { id: 'spine', name: 'Back' },
  { id: 'head', name: 'Neck, head and jaw' },
  { id: 'tail', name: 'Tail and ears' },
  { id: 'wings', name: 'Wings' },
  { id: 'legs', name: 'Paws (IK)' },
  { id: 'poses', name: 'Poses' },
];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const turn = ([x, y], r) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
const IDENT = { x: 0, y: 0, r: 0 };

function make({ info }) {
  const Q = info.quad;
  const CH = Q.CH;
  const has = (c) => CH.includes(c);
  const H = Q.H;
  const bendCh = BEND.find(has);
  const wagCh = WAG.find(has);
  const poses = POSES.filter(has);
  const jawCh = JAW.find(has);
  const wings = WINGS.filter(([c]) => has(c));
  const R0 = Q.rest();
  const pivot0 = R0.pivot;
  const defs = [
    { id: 'root', name: 'Root', kind: 'root', side: 'C', shape: 'root', layer: 'body', size: 0.5, move: true, spaces: ['world'] },
    { id: 'body', name: 'Body', kind: 'body', side: 'C', shape: 'diamond', layer: 'body', size: 0.14, move: true, turn: true, spaces: ['body'], limits: { r: [-35, 35] } },
    ...(bendCh ? [{ id: 'back', name: 'Back (bend)', kind: 'master', side: 'C', shape: 'gear', layer: 'spine', size: 0.05, spaces: ['body'], attrs: [['bend', 'Bend', -25, 25, 0.5, 0]] }] : []),
    ...(has('neck') ? [{ id: 'neck', name: 'Neck', kind: 'fk', side: 'C', shape: 'circle', layer: 'head', size: 0.1, turn: true, spaces: ['body'], limits: { r: [-60, 60] } }] : []),
    { id: 'head', name: 'Head', kind: 'fk', side: 'C', shape: 'circle', layer: 'head', size: 0.12, turn: true, spaces: ['body'], limits: { r: [-60, 60] } },
    ...(jawCh ? [{ id: 'jaw', name: jawCh === 'beak' ? 'Beak' : 'Jaw', kind: 'master', side: 'C', shape: 'gear', layer: 'head', size: 0.04, spaces: ['body'], attrs: [['open', 'Open', 0, 1, 0.01, 0]] }] : []),
    ...(has('ears') ? [{ id: 'ears', name: 'Ears', kind: 'master', side: 'C', shape: 'gear', layer: 'tail', size: 0.04, spaces: ['body'], attrs: [['perk', 'Perked or laid back', -1, 1, 0.01, 0]] }] : []),
    ...(has('tailUp') ? [{ id: 'tail', name: 'Tail', kind: 'fk', side: 'C', shape: 'circle', layer: 'tail', size: 0.1, turn: true, spaces: ['body'], limits: { r: [-60, 60] }, attrs: wagCh ? [['wag', wagCh === 'wag' ? 'Wag' : wagCh === 'swish' ? 'Swish' : 'Flick', 0, 1, 0.01, 0]] : [] }] : []),
    ...(wings.length ? [{ id: 'wings', name: 'Wings', kind: 'master', side: 'C', shape: 'gear', layer: 'wings', size: 0.05, spaces: ['body'], attrs: wings.map(([c, n, lo, hi]) => [c, n, lo, hi, 0.01, 0]) }] : []),
    ...(poses.length ? [{ id: 'poses', name: 'Poses', kind: 'master', side: 'C', shape: 'gear', layer: 'poses', size: 0.05, spaces: ['body'], attrs: poses.map((p) => [p, p[0].toUpperCase() + p.slice(1), p === 'hipLift' || p === 'tailCurl' ? -1 : 0, 1, 0.01, 0]) }] : []),
    ...Q.legs.map((k) => ({
      id: `paw${k}`, name: LEG_NAMES[k] ?? k, kind: 'ik', side: k.endsWith('N') ? 'N' : 'F', shape: 'box', layer: 'legs', size: 0.08, move: true, turn: true, spaces: ['root'],
      mirror: `paw${otherOf(k)}`, limits: { r: [-80, 80] }, attrs: [['slant', 'Foot bone slant', -90, 90, 0.5, Math.round(R0.legs[k].a3 * R2D * 2) / 2]],
    })),
  ];
  const defsById = Object.fromEntries(defs.map((d) => [d.id, d]));
  // ---------- rest ----------
  const REST = {};
  for (const d of defs) {
    const v = { x: 0, y: 0, r: 0, s: d.spaces[0] };
    for (const [id, , , , , def] of d.attrs ?? []) v[id] = def;
    REST[d.id] = v;
  }
  for (const k of Q.legs) Object.assign(REST[`paw${k}`], { x: R0.legs[k].paw[0], y: R0.legs[k].paw[1], r: R0.legs[k].roll * R2D });
  // ---------- frames: the root's (the world's place of the animal), the body's (its rest middle, riding the root) ----------
  function framesOf(V) {
    const root = { x: V.root.x, y: V.root.y, r: 0 };
    return { world: IDENT, root, body: { x: root.x + pivot0[0], y: root.y + pivot0[1], r: 0 } };
  }
  // ---------- the channels the controls make ----------
  function solve(V) {
    const F = framesOf(V);
    const ch = Object.fromEntries(CH.map((c) => [c, 0]));
    ch.x = V.root.x + V.body.x;
    ch.lift = -(V.root.y + V.body.y);
    ch.pitch = -(V.body.r ?? 0);
    if (bendCh) ch[bendCh] = V.back.bend ?? 0;
    if (V.neck) ch.neck = V.neck.r ?? 0;
    ch.head = V.head.r ?? 0;
    if (jawCh) ch[jawCh] = V.jaw.open ?? 0;
    if (V.ears) ch.ears = V.ears.perk ?? 0;
    if (V.tail) ch.tailUp = V.tail.r ?? 0;
    if (V.tail && wagCh) ch[wagCh] = V.tail.wag ?? 0;
    for (const [c] of wings) ch[c] = V.wings[c] ?? 0;
    for (const p of poses) ch[p] = V.poses[p] ?? 0;
    for (const k of Q.legs) {
      const P = V[`paw${k}`];
      ch[`qx${k}`] = F.root.x + P.x;
      ch[`qy${k}`] = F.root.y + P.y;
      ch[`qr${k}`] = P.r ?? 0;
      ch[`qa${k}`] = P.slant ?? 0;
    }
    const z = Q.pose(ch);
    const hd = Q.head(z);
    const at = {
      pivot: z.pivot,
      hips: add(z.pivot, turn([-Q.half * 0.6, 0], z.aL)),
      chest: add(z.pivot, turn([Q.half * 0.6, 0], z.aT)),
      neck: hd.R,
      head: hd.hp,
      tail: z._tail ?? add(z.pivot, turn([-Q.half * 0.98, -Q.hb * 0.12], z.aL)),
    };
    return { ch, frames: F, bones: z, at };
  }
  // ---------- the controls from channels (snapping, reading a pose back) ----------
  function read(V, ch, frames, ids) {
    const want = new Set(ids);
    const R = V.root;
    const set = (id, patch) => {
      if (want.has(id) && V[id]) V[id] = { ...V[id], ...patch };
    };
    set('body', { x: (ch.x ?? 0) - R.x, y: -(ch.lift ?? 0) - R.y, r: -(ch.pitch ?? 0) });
    if (bendCh) set('back', { bend: ch[bendCh] ?? 0 });
    set('neck', { r: ch.neck ?? 0 });
    set('head', { r: ch.head ?? 0 });
    if (jawCh) set('jaw', { open: ch[jawCh] ?? 0 });
    set('ears', { perk: ch.ears ?? 0 });
    set('tail', { r: ch.tailUp ?? 0, ...(wagCh ? { wag: ch[wagCh] ?? 0 } : {}) });
    if (wings.length) set('wings', Object.fromEntries(wings.map(([c]) => [c, ch[c] ?? 0])));
    if (poses.length) set('poses', Object.fromEntries(poses.map((p) => [p, ch[p] ?? 0])));
    for (const k of Q.legs) if (Number.isFinite(ch[`qx${k}`])) set(`paw${k}`, { x: ch[`qx${k}`] - R.x, y: ch[`qy${k}`] - R.y, r: ch[`qr${k}`] ?? 0, slant: ch[`qa${k}`] ?? 0 });
    return V;
  }
  // ---------- mirror: the near and far legs trade their moves from rest (the animal faces the same way) ----------
  function mirror(V, mode) {
    const out = structuredClone(V);
    const off = (k) => {
      const P = V[`paw${k}`];
      const R = REST[`paw${k}`];
      return { dx: P.x - R.x, dy: P.y - R.y, r: P.r - R.r, slant: P.slant - R.slant };
    };
    const put = (k, o) => {
      const R = REST[`paw${k}`];
      out[`paw${k}`] = { ...out[`paw${k}`], x: R.x + o.dx, y: R.y + o.dy, r: R.r + o.r, slant: R.slant + o.slant };
    };
    for (const [n, f] of [['foreN', 'foreF'], ['hindN', 'hindF'], ['legN', 'legF']]) {
      if (!V[`paw${n}`] || !V[`paw${f}`]) continue;
      const a = off(n);
      const b = off(f);
      if (mode === 'swap') {
        put(n, b);
        put(f, a);
      } else if (mode === 'nearToFar') put(f, a);
      else if (mode === 'farToNear') put(n, b);
    }
    return out;
  }
  const frameFor = (id, s, sol) => sol.frames[s ?? defsById[id]?.spaces?.[0] ?? 'world'] ?? IDENT;
  // ---------- where each control is drawn ----------
  function place(sol, V) {
    const z = sol.bones;
    const A = sol.at;
    const out = {};
    const put = (id, o) => {
      if (defsById[id]) out[id] = { size: defsById[id].size * H, ...o };
    };
    const dirOf = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
    put('root', { at: [sol.frames.root.x, sol.frames.root.y], r: 0 });
    put('body', { at: A.pivot, r: (V.body.r ?? 0) * D2R });
    put('back', { at: add(A.pivot, turn([0, -Q.hb * 0.55], (z.aL + z.aT) / 2)), r: 0 });
    put('neck', { at: A.neck, r: z.na, dir: dirOf(A.neck, A.head) });
    put('head', { at: A.head, r: z.ha, dir: z.ha });
    put('jaw', { at: add(A.head, turn([Q.H * 0.12, Q.H * 0.1], z.ha)), r: 0 });
    put('ears', { at: add(A.head, turn([-Q.H * 0.02, -Q.H * 0.2], z.ha)), r: 0 });
    put('tail', { at: A.tail, r: z.tail?.[0] ?? 0, dir: z.tail?.[0] ?? Math.PI });
    put('poses', { at: add(A.pivot, [0, Q.hb * 0.55]), r: 0 });
    put('wings', { at: add(A.chest, [0, -Q.hb * 0.45]), r: 0 });
    for (const k of Q.legs) put(`paw${k}`, { at: z.legs[k].paw, r: z.legs[k].roll });
    return out;
  }
  return { defs, defsById, frameFor, place, rest: () => structuredClone(REST), bind: () => structuredClone(REST), solve, read, mirror, H, wrap };
}

export const QUAD = {
  id: 'quad',
  name: 'Four legs',
  hint: 'Rigify paws and Advanced Skeleton quadruped: a root, the body over planted paws, the back\'s bend, neck, head, jaw, ears, tail with its wag, the family\'s poses, an IK box on every paw with its roll and the foot bone\'s slant',
  fits: (info) => Boolean(info?.quad),
  layers: LAYERS,
  limbs: () => [],
  sets(defs) {
    const ids = (f) => defs.filter(f).map((d) => d.id);
    return {
      Everything: ids(() => true),
      'Body and back': ids((d) => ['root', 'body', 'back', 'poses'].includes(d.id)),
      'Head and neck': ids((d) => d.layer === 'head'),
      'Tail and ears': ids((d) => d.layer === 'tail'),
      Wings: ids((d) => d.layer === 'wings'),
      'All paws': ids((d) => d.layer === 'legs'),
      'Forepaws': ids((d) => /^pawfore/.test(d.id)),
      'Hind paws': ids((d) => /^pawhind/.test(d.id)),
      Feet: ids((d) => /^pawleg/.test(d.id)),
      'Near paws': ids((d) => /^paw.*N$/.test(d.id)),
      'Far paws': ids((d) => /^paw.*F$/.test(d.id)),
    };
  },
  make,
};
