// Tengu Studio's many-legged control rig (docs/rigging.md section 20 "Many legs"): the spiders, crabs, the ladybug,
// the scorpions and the arachne's and the scorptaur's lower halves (render/mobs/blankspider.js, blankcrab.js,
// blankbug.js, blankscorpion.js, blankarachne.js, blankscorptaur.js, on rig2/legs.js). A rig type for core/ctrl.js.
//
//   root     the ring at the feet: moves the whole creature
//   body     the diamond over the body: moves it over its planted feet (they stay where they are set down) and
//            tips it (the family's own tip, tilt or pitch)
//   poses    a gear with the family's own poses (crouch, fold, tuck, splay, wave, groom, dig ...)
//   feet     a box on every foot: drag it and the leg reaches there from where its own stepping put it (the
//            feet stay world-placed underneath: let go, and the creature steps on from there)
// These bases are drawn in depth (each leg in three dimensions, seen at a slant), so their feet's places come from
// the drawing itself (the base tells them each frame, a.r2feet) and the boxes ride them; the control rig moves a
// foot along the ground and up (qdx<i>, qdy<i>, rig2/legs.js heldRel). It takes over only the channels its
// controls own: everything else (the claws' idle clicks, the breathing) stays the creature's own life.
const TURN = ['tip', 'tilt', 'pitch'];
// (the body's turn in depth: held square to us while posing, so a foot moves on the screen as far as its box)
const DEPTH = ['yaw', 'turn'];
const POSES = ['crouch', 'fold', 'tuck', 'splay', 'groom', 'silk', 'palp', 'fl', 'fw', 'reach', 'wave', 'hide', 'dig', 'scrab', 'curl', 'rear', 'arch', 'sway', 'tuckL', 'fall', 'stamp', 'sleep', 'land', 'air'];
const LAYERS = [
  { id: 'body', name: 'Root and body' },
  { id: 'poses', name: 'Poses' },
  { id: 'legs', name: 'Feet' },
];
const IDENT = { x: 0, y: 0, r: 0 };
const nameOf = (k, i) => {
  const near = /^N|^L|n$/.test(k);
  return `${near ? 'Near' : 'Far'} leg ${(Number(String(k).match(/\d/)?.[0] ?? i) || 0) + 1}`;
};

function make({ info }) {
  const M = info.many;
  const H = M.H;
  const has = (c) => M.CH.includes(c);
  const turnCh = TURN.find(has);
  const depth = DEPTH.filter(has);
  const poses = POSES.filter(has);
  const legs = M.legs;
  const BODY_Y = -H * 0.45;
  // (what the drawing told last: each foot where it was drawn, and the nudge it had then)
  const live = { feet: null, off: legs.map(() => [0, 0]), home: null };
  const defs = [
    { id: 'root', name: 'Root', kind: 'root', side: 'C', shape: 'root', layer: 'body', size: 0.55, move: true, spaces: ['world'] },
    { id: 'body', name: 'Body', kind: 'body', side: 'C', shape: 'diamond', layer: 'body', size: 0.14, move: true, turn: Boolean(turnCh), spaces: ['body'], limits: { r: [-40, 40] } },
    ...(poses.length ? [{ id: 'poses', name: 'Poses', kind: 'master', side: 'C', shape: 'gear', layer: 'poses', size: 0.05, spaces: ['body'], attrs: poses.map((p) => [p, p[0].toUpperCase() + p.slice(1), 0, 1, 0.01, 0]) }] : []),
    ...legs.map((k, i) => ({ id: `foot${i}`, name: nameOf(k, i), kind: 'ik', side: /^N|^L|n$/.test(k) ? 'N' : 'F', shape: 'box', layer: 'legs', size: 0.06, move: true, spaces: [`foot${i}`], mirror: null })),
  ];
  const defsById = Object.fromEntries(defs.map((d) => [d.id, d]));
  const REST = Object.fromEntries(defs.map((d) => [d.id, { x: 0, y: 0, r: 0, s: d.spaces[0], ...Object.fromEntries((d.attrs ?? []).map(([id, , , , , def]) => [id, def])) }]));
  // each foot's own place (where its stepping and pose put it), from the drawing: drawn minus its nudge then
  const homeOf = (i, root) => {
    const f = live.home?.[i];
    if (!f) return [root.x + (i - (legs.length - 1) / 2) * H * 0.25, root.y];
    return [f[0], f[1]];
  };
  function framesOf(V) {
    const root = { x: V.root.x, y: V.root.y, r: 0 };
    const F = { world: IDENT, root, body: { x: root.x, y: root.y + BODY_Y, r: 0 } };
    legs.forEach((_, i) => {
      const [x, y] = homeOf(i, root);
      F[`foot${i}`] = { x, y, r: 0 };
    });
    return F;
  }
  function solve(V) {
    const F = framesOf(V);
    const ch = {};
    ch.x = V.root.x + V.body.x;
    ch.lift = -(V.root.y + V.body.y);
    if (turnCh) ch[turnCh] = V.body.r ?? 0;
    for (const c of depth) ch[c] = 0;
    for (const p of poses) ch[p] = V.poses[p] ?? 0;
    legs.forEach((_, i) => {
      ch[`qdx${i}`] = V[`foot${i}`].x ?? 0;
      ch[`qdy${i}`] = -(V[`foot${i}`].y ?? 0);
    });
    const at = { body: [F.body.x + V.body.x, F.body.y + V.body.y] };
    legs.forEach((_, i) => (at[`foot${i}`] = [F[`foot${i}`].x + V[`foot${i}`].x, F[`foot${i}`].y + V[`foot${i}`].y]));
    return { ch, frames: F, bones: {}, at };
  }
  function read(V, ch, frames, ids) {
    const want = new Set(ids);
    const set = (id, patch) => {
      if (want.has(id) && V[id]) V[id] = { ...V[id], ...patch };
    };
    set('body', { x: (ch.x ?? 0) - V.root.x, y: -(ch.lift ?? 0) - V.root.y, ...(turnCh ? { r: ch[turnCh] ?? 0 } : {}) });
    if (poses.length) set('poses', Object.fromEntries(poses.map((p) => [p, ch[p] ?? 0])));
    legs.forEach((_, i) => set(`foot${i}`, { x: ch[`qdx${i}`] ?? 0, y: -(ch[`qdy${i}`] ?? 0) }));
    return V;
  }
  // (the near and far feet of the same pair trade their nudges; a swap twice is the pose again)
  const pairOf = (i) => {
    const k = legs[i];
    const SW = { N: 'F', F: 'N', L: 'T', T: 'L' };
    let other = null;
    if (SW[k[0]] && /^\D\d/.test(k)) other = SW[k[0]] + k.slice(1);
    else if (/[nf]$/.test(k)) other = k.slice(0, -1) + (k.endsWith('n') ? 'f' : 'n');
    return other ? legs.indexOf(other) : -1;
  };
  function mirror(V, mode) {
    const out = structuredClone(V);
    legs.forEach((k, i) => {
      const j = pairOf(i);
      if (j < 0) return;
      const near = defsById[`foot${i}`].side === 'N';
      const a = V[`foot${i}`];
      const b = V[`foot${j}`];
      if (mode === 'swap') out[`foot${i}`] = { ...a, x: b.x, y: b.y };
      else if (mode === 'nearToFar' && !near) out[`foot${i}`] = { ...a, x: b.x, y: b.y };
      else if (mode === 'farToNear' && near) out[`foot${i}`] = { ...a, x: b.x, y: b.y };
    });
    return out;
  }
  const frameFor = (id, s, sol) => sol.frames[s ?? defsById[id]?.spaces?.[0] ?? 'world'] ?? IDENT;
  function place(sol, V) {
    const out = {};
    const put = (id, o) => {
      if (defsById[id]) out[id] = { size: defsById[id].size * H, ...o };
    };
    put('root', { at: [sol.frames.root.x, sol.frames.root.y], r: 0 });
    put('body', { at: sol.at.body, r: ((V.body.r ?? 0) * Math.PI) / 180 });
    put('poses', { at: [sol.at.body[0], sol.at.body[1] - H * 0.4], r: 0 });
    legs.forEach((_, i) => put(`foot${i}`, { at: sol.at[`foot${i}`], r: 0, line: [[sol.frames[`foot${i}`].x, sol.frames[`foot${i}`].y], sol.at[`foot${i}`]] }));
    return out;
  }
  // the drawing tells where the feet were drawn this frame, and the channels it drew them with
  function see(feet, S) {
    if (!Array.isArray(feet) || feet.length !== legs.length) return false;
    const off = legs.map((_, i) => [Number.isFinite(S?.[`qdx${i}`]) ? S[`qdx${i}`] : 0, Number.isFinite(S?.[`qdy${i}`]) ? -S[`qdy${i}`] : 0]);
    // (each foot's own place: where it's drawn while nothing nudges it; nudged, the place it had, or (a move
    // opened already nudged) where it's drawn less its nudge. A leg at full reach falls short of its box: it
    // never stretches; its box stays where it was put, as an IK target does)
    const home = feet.map((f, i) => {
      const free = Math.abs(off[i][0]) < 1e-6 && Math.abs(off[i][1]) < 1e-6;
      if (free || !live.home?.[i]) return [f.at[0] - off[i][0], f.at[1] - off[i][1]];
      return live.home[i];
    });
    const moved = !live.home || home.some((h, i) => Math.hypot(h[0] - live.home[i][0], h[1] - live.home[i][1]) > 0.02);
    live.feet = feet.map((f) => ({ at: [...f.at] }));
    live.off = off;
    live.home = home;
    return moved;
  }
  return { defs, defsById, frameFor, place, rest: () => structuredClone(REST), bind: () => structuredClone(REST), solve, read, mirror, see, live, H };
}

export const MANY = {
  id: 'many',
  name: 'Many legs',
  hint: 'Procedural-spider style: a root, the body over its planted feet, its tip or tilt, the family\'s poses, a box on every foot nudging it from where its own stepping put it',
  fits: (info) => Boolean(info?.many),
  layers: LAYERS,
  limbs: () => [],
  sets(defs) {
    const ids = (f) => defs.filter(f).map((d) => d.id);
    return {
      Everything: ids(() => true),
      'Body and poses': ids((d) => d.layer !== 'legs'),
      'All feet': ids((d) => d.layer === 'legs'),
      'Near feet': ids((d) => d.layer === 'legs' && d.side === 'N'),
      'Far feet': ids((d) => d.layer === 'legs' && d.side === 'F'),
    };
  },
  make,
};
