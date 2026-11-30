// The Library tool's moving props (docs/library.md `moves`): anything that moves is shown moving with Rig 2's props
// toolkit (src/render/rig2/props*.js, docs/rigging.md section 17), never by hand-made wobbles: one toolkit world with
// the room's wind (gusts that travel, a wandering breeze), each prop a few numbers the toolkit steps on its fixed
// clock, and the prop's cached picture only moved as a whole (turned, leaned, squeezed on its hinge), never repainted.
//   pendulum, rope, cloth   a hanging chain (makeHanger): it swings from its hook in the wind
//   sway, bend              the same springy chain read as a lean: a sign on a post rocks, a plant bends (a shear)
//   hinge                   a door, a gate, a lid (makeHinge): it opens and shuts now and then, eased, a little bounce
//   turn, spin              a windmill, a pinwheel (makeTurner): turned by the wind, or by a motor
//   flicker, glow           a flame (makeFlame): its light breathes with the flame
//   bob, water              floating: the toolkit's own noise, a slow rise and fall and a little rock
//   breakable               a pot (makeBreakable): it rocks when nudged, and breaks into pieces cut from its outline
// Each mover: { kind, step is the world's, pose() -> { rot, shear, sx, dx, dy, pivot, glow, pieces }, kick(power) }.
import { makeWorld, makeHanger, makeHinge, noise1 } from '../../../src/render/rig2/props.js';
import { makeTurner } from '../../../src/render/rig2/props-build.js';
import { makeFlame } from '../../../src/render/rig2/props-room.js';
import { makeBreakable } from '../../../src/render/rig2/props-break.js';
import { copiesOf } from '../../../src/render/roompieces/made.js';

export const MOVE_KINDS = ['sway', 'pendulum', 'hinge', 'bend', 'turn', 'flicker', 'breakable', 'rope', 'cloth', 'water', 'bob', 'spin', 'glow'];
export const MOVE_WORDS = {
  sway: 'sways in the wind',
  pendulum: 'swings from its hook',
  rope: 'swings on its rope',
  cloth: 'flutters from its top',
  bend: 'bends in the wind',
  hinge: 'opens and shuts on its hinge',
  turn: 'turns in the wind',
  spin: 'spins',
  flicker: 'its flame flickers',
  glow: 'its light breathes',
  bob: 'bobs gently',
  water: 'floats and rocks',
  breakable: 'rocks when nudged, breaks when hit',
};

// The toolkit's world for the tool: a breeze with gusts now and then (the toolkit's own example wind).
export function moveWorld(seed = 7) {
  return makeWorld({ seed, wind: { base: 22, wander: 8, fine: 6, gusts: { every: [4, 8] } } });
}
// The convex outline round a prop's shapes (for breaking it), about its foot.
function hull(data) {
  const pts = (data.shapes ?? []).filter((s) => !s.hidden && s.type !== 'line').flatMap((s) => copiesOf(s).flat());
  if (pts.length < 3) return null;
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [];
  for (const p of pts) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  const up = [];
  for (const p of [...pts].reverse()) {
    while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
    up.push(p);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)].map(([x, y]) => [x, Math.min(0, y)]);
}

// A mover for a prop standing (or hanging) at (x, y) in the world W; its picture's box [x0, y0, x1, y1] about its
// own origin (its foot, or its hook).
export function moverFor(W, prop, x, y, box) {
  const m = prop.moves;
  if (!m?.kind) return null;
  const kind = m.kind;
  const [x0, y0, x1, y1] = box;
  const tall = Math.max(4, y1 - y0);
  const hangs = prop.rests === 'hang' || prop.rests === 'ceiling';
  const pivot = m.pivot ?? (hangs ? [0, 0] : kind === 'turn' || kind === 'spin' ? [(x0 + x1) / 2, (y0 + y1) / 2] : kind === 'hinge' ? [x0 + 1, 0] : [0, 0]);
  const seed = Math.abs([...String(prop.id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7));
  if (kind === 'pendulum' || kind === 'rope' || kind === 'cloth') {
    const P = W.add(makeHanger({ kind: 'library', x: x + pivot[0], y: y + pivot[1], segs: [{ len: m.len ?? tall * 0.7, period: m.period ?? 1.3, zeta: m.zeta ?? 0.12, sail: m.sail ?? (kind === 'cloth' ? 1.6 : 1), limit: m.limit ?? 0.9 }] }));
    return { kind, pivot, pose: () => ({ rot: -(P.pose().ang?.[0] ?? 0) * (m.amount ?? 1) }), kick: (p) => P.kick?.(p, x - 10, y) };
  }
  if (kind === 'sway' || kind === 'bend') {
    const P = W.add(makeHanger({ kind: 'library', x: x + pivot[0], y: y + pivot[1] - tall, segs: [{ len: tall, period: m.period ?? 1.7, zeta: m.zeta ?? 0.2, sail: m.sail ?? 0.7, limit: 0.5 }] }));
    const k = m.amount ?? (kind === 'bend' ? 0.45 : 0.3);
    return { kind, pivot, pose: () => (kind === 'bend' ? { shear: Math.tan((P.pose().ang?.[0] ?? 0) * k) } : { rot: (P.pose().ang?.[0] ?? 0) * k }), kick: (p) => P.kick?.(p, x - 10, y) };
  }
  if (kind === 'hinge') {
    const H = W.add(makeHinge({ kind: 'library', x: x + pivot[0], y: y + pivot[1], lo: -1.5, hi: 1.5, open: m.open ?? 1.1, ease: 0.5, freq: 2, zeta: 0.4, bounce: 0.3 }));
    let next = 1.2;
    let shut = true;
    const every = m.every ?? 2.6;
    return {
      kind,
      pivot,
      pose: () => {
        if (W.t >= next) {
          if (shut) H.open(1);
          else H.close();
          shut = !shut;
          next = W.t + every;
        }
        const a = H.pose().a;
        // (seen from the front, a door swinging open grows narrower)
        return m.axis === 'flat' ? { rot: -a } : { sx: Math.max(0.12, Math.cos(a)) };
      },
      kick: (p) => H.hit?.(p * 0.05),
    };
  }
  if (kind === 'turn' || kind === 'spin') {
    const T = W.add(makeTurner({ kind: 'library', x: x + pivot[0], y: y + pivot[1], drive: m.drive ?? (kind === 'spin' ? 'motor' : 'wind'), blades: m.blades ?? 4, speed: m.speed ?? 3, gain: 0.06, max: 6, seed }));
    return { kind, pivot, pose: () => ({ rot: (T.pose().a ?? 0) * (m.dir ?? 1) }), kick: (p) => T.kick?.(p) };
  }
  if (kind === 'flicker' || kind === 'glow') {
    const F = W.add(makeFlame({ kind: 'library', x, y: y + y0, h: 6, seed }));
    return { kind, pivot, pose: () => ({ glow: F.pose().glow, dx: kind === 'flicker' ? F.pose().dx * 0.05 : 0 }), kick: (p) => F.kick?.(p, x - 10) };
  }
  if (kind === 'bob' || kind === 'water') {
    const amp = m.amp ?? (kind === 'water' ? 1.4 : 2.2);
    const per = m.period ?? 2.6;
    return { kind, pivot, pose: () => ({ dy: noise1(seed, W.t / per) * amp, rot: kind === 'water' ? noise1(seed + 5, W.t / (per * 1.3)) * 0.05 : 0 }), kick: () => {} };
  }
  if (kind === 'breakable') {
    const outline = hull(prop);
    if (!outline) return null;
    const B = W.add(makeBreakable({ x, y, w: x1 - x0, h: tall, seed, outline, ground: () => y, walls: [x - 60, x + 60], breakAt: m.breakAt ?? 60 }));
    return {
      kind,
      pivot,
      pose: () => {
        const q = B.pose();
        if (q.whole) return { rot: q.whole.a, pivot: [q.whole.pivot[0] - x, q.whole.pivot[1] - y], dust: q.dust };
        return { pieces: q.pieces.map((pc) => ({ ...pc, x: pc.x - x, y: pc.y - y })), dust: q.dust.map((d) => ({ ...d, x: d.x - x, y: d.y - y })) };
      },
      kick: (p) => B.hit(p, x - 12, y - tall / 2),
      reset: () => B.reset(),
    };
  }
  return null;
}
// Draws a prop through its mover's pose: `draw()` paints its picture at the origin (its foot or hook).
export function drawMoved(ctx, pose, pivot, draw) {
  if (!pose) return draw();
  if (pose.pieces) {
    for (const pc of pose.pieces) {
      ctx.save();
      ctx.translate(pc.x, pc.y);
      ctx.rotate(pc.a);
      ctx.beginPath();
      pc.poly.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](px, py));
      ctx.closePath();
      ctx.clip();
      ctx.translate(-pc.cx, -pc.cy);
      draw();
      ctx.restore();
    }
    for (const d of pose.dust ?? []) {
      ctx.fillStyle = `rgba(236,224,212,${d.alpha * 0.6})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    return null;
  }
  const [px, py] = pose.pivot ?? pivot;
  ctx.save();
  ctx.translate(px + (pose.dx ?? 0), py + (pose.dy ?? 0));
  if (pose.rot) ctx.rotate(pose.rot);
  if (pose.shear) ctx.transform(1, 0, -pose.shear, 1, 0, 0);
  if (pose.sx != null) ctx.scale(pose.sx, 1);
  ctx.translate(-px, -py);
  const out = draw();
  ctx.restore();
  return out;
}
