// Pieces painted in Tengu Studio's art editor (docs/studio.md, "Art"). Each is data (data/pieces/<id>.js): its
// shapes and how each is painted. Here it becomes a room piece like every hand-made one (roompieces/index.js),
// painted with the same Painter by the same rules: one light for the whole piece; a soft body light and a shade
// side; a rim of light on the lit edge and a gloss where the light lands; texture clipped inside; soft own-colour
// ink on the silhouette only (inner edges are soft lines of their own colour); a contact shadow where it rests.
// Painted once into a cached picture (bossart/kit.js piece), so it costs the game nothing a frame.
import { cr, poly, ell, ribbon, swell, rgba, lin, rad, mixHex, clamp } from '../bossart/kit.js';
import { ramp, inkOf, grain, rng, contact } from './paint.js';

const DEG = Math.PI / 180;

// A material ramp's colour at u (0 lit .. 4 deep), in between steps too.
export function tone(R, u) {
  const v = clamp(u, 0, 4);
  const i = Math.min(3, Math.floor(v));
  return mixHex(R[i], R[i + 1], v - i);
}
// Toward the light, from its angle (degrees on screen: -90 straight above, -110 above and a little left).
export const lightDir = (a = -110) => [Math.cos(a * DEG), Math.sin(a * DEG)];

// A shape's outline in the piece's units: an ellipse, or its points (smoothed through, unless `soft` is false).
export function outlineOf(s) {
  if (s.type === 'ellipse') {
    const e = s.e ?? { cx: 0, cy: -10, rx: 10, ry: 10 };
    const a = (e.a ?? 0) * DEG;
    const out = [];
    for (let i = 0; i < 32; i++) {
      const t = (i / 32) * Math.PI * 2;
      const x = Math.cos(t) * e.rx;
      const y = Math.sin(t) * e.ry;
      out.push([e.cx + x * Math.cos(a) - y * Math.sin(a), e.cy + x * Math.sin(a) + y * Math.cos(a)]);
    }
    return out;
  }
  const pts = joinedOf(s) ?? s.pts ?? [];
  if (pts.length < 3 || s.soft === false) return pts;
  return smoothed(pts, s.type !== 'line', sharpOf(s, pts.length));
}
// Smoothed through its points, but keeping a corner at each sharp one (a crate's corner on a soft cushion).
function smoothed(ctrl, closed, sharp) {
  if (!sharp.size) return cr(ctrl, closed, 6);
  const n = ctrl.length;
  const run = (pts) => (pts.length >= 3 ? cr(pts, false, 6) : pts);
  const out = [];
  if (!closed) {
    let part = [ctrl[0]];
    for (let i = 1; i < n; i++) {
      part.push(ctrl[i]);
      if (sharp.has(i) || i === n - 1) {
        out.push(...run(part).slice(out.length ? 1 : 0));
        part = [ctrl[i]];
      }
    }
    return out;
  }
  // (closed: from one sharp point round to it again, each run between corners smoothed on its own)
  const s0 = [...sharp][0];
  let part = [ctrl[s0]];
  for (let k = 1; k <= n; k++) {
    const i = (s0 + k) % n;
    part.push(ctrl[i]);
    if (sharp.has(i)) {
      out.push(...run(part).slice(0, -1));
      part = [ctrl[i]];
    }
  }
  return out;
}
// Which of the points a shape is drawn through are corners: its own `sharp` points, and their mirror images
// when it's joined with its mirror.
function sharpOf(s, count) {
  const own = new Set((s.sharp ?? []).filter((i) => i >= 0 && i < (s.pts?.length ?? 0)));
  if (!own.size || !joinedOf(s)) return own;
  const n = s.pts.length;
  const out = new Set();
  for (const i of own) {
    if (s.type !== 'line') {
      out.add(i);
      if (i > 0 && i < n - 1) out.add(n + (n - 2 - i));
    } else if (Math.abs(s.pts[0][0]) < 0.75) {
      out.add(n - 1 - i);
      if (i > 0) out.add(n - 1 + i);
    } else {
      out.add(i);
      if (i < n - 1) out.add(n + (n - 2 - i));
    }
  }
  return new Set([...out].filter((i) => i < count));
}
// A mirrored half that meets the middle is one whole with its mirror image (a pot drawn as its left half: one
// pot, lit as one): a filled shape whose both ends are on the middle, a line with one end there. Its control
// points joined, or null when it's two separate copies (a pair of handles).
const onAxis = (p) => Math.abs(p[0]) < 0.75;
export function joinedOf(s) {
  const pts = s.pts;
  if (!s.mirror || !pts || pts.length < 2) return null;
  const flip = (q) => q.map(([x, y]) => [-x, y]);
  if (s.type === 'line') {
    if (onAxis(pts[0])) return [...flip(pts).reverse(), ...pts.slice(1)];
    if (onAxis(pts[pts.length - 1])) return [...pts, ...flip(pts).reverse().slice(1)];
    return null;
  }
  if (!onAxis(pts[0]) || !onAxis(pts[pts.length - 1])) return null;
  return [...pts.map(([x, y], i) => (i === 0 || i === pts.length - 1 ? [0, y] : [x, y])), ...flip(pts).slice(1, -1).reverse()];
}
// Every copy of a shape: itself (a joined whole), or itself and its mirror image about x = 0.
export function copiesOf(s) {
  const o = outlineOf(s);
  return s.mirror && !joinedOf(s) ? [o, o.map(([x, y]) => [-x, y])] : [o];
}
export function boundsOf(pts) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of pts) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return [x0, y0, x1, y1];
}
// The piece's box: every shape and its mirror, room for the ink, a stroke's width, a blur, the contact shadow.
export function madeBox(data) {
  const all = (data.shapes ?? []).flatMap((s) => copiesOf(s).flat());
  if (!all.length) return [-10, -12, 10, 3];
  const [x0, y0, x1, y1] = boundsOf(all);
  const pad = 2 + Math.max(0, ...(data.shapes ?? []).map((s) => (s.blur ?? 0) * 2 + (s.type === 'line' ? (s.w ?? 1) : 0)));
  const cw = data.contact ? (data.contact.w ?? 30) / 2 + Math.abs(data.contact.x ?? 0) + 1 : 0;
  return [Math.min(x0 - pad, -cw), y0 - pad, Math.max(x1 + pad, cw), Math.max(y1 + pad, data.contact ? 3.5 : -Infinity)];
}

// A filled shape: its body light (bright where the light lands, its own colour, deeper away), the shade side,
// texture, the rim of light, the gloss, a soft inner edge.
function paintBody(P, s, pts, R, [lx, ly], clips) {
  const path = poly(pts);
  const [x0, y0, x1, y1] = boundsOf(pts);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const rw = Math.max(0.5, (x1 - x0) / 2);
  const rh = Math.max(0.5, (y1 - y0) / 2);
  const r = Math.max(rw, rh);
  const base = s.tone ?? 1;
  const shade = s.shade ?? 0.6;
  const hx = cx + lx * rw * 0.55;
  const hy = cy + ly * rh * 0.55;
  const fill = s.color ?? (s.flat ? tone(R, base) : rad(cx, cy, r * 1.35, [[0, tone(R, base - 0.75)], [0.5, tone(R, base)], [1, tone(R, base + 0.35 + shade * 0.9)]], hx, hy));
  const clip = clips.length ? clips : undefined;
  P.add(path, fill, s.outline !== false, { clip, lineClip: clips[0], alpha: s.alpha, blur: s.blur || undefined });
  const inner = [...clips, path];
  if (s.color && !s.flat && shade > 0) P.detail(path, lin(cx + lx * r, cy + ly * r, cx - lx * r, cy - ly * r, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,0)'], [1, rgba('#1a0e16', 0.3 * shade)]]), { clip: inner, alpha: s.alpha });
  else if (!s.flat && shade > 0) P.detail(path, lin(cx + lx * r, cy + ly * r, cx - lx * r, cy - ly * r, [[0, rgba(R[4], 0)], [0.45, rgba(R[4], 0)], [1, rgba(R[4], 0.45 * shade)]]), { clip: inner, alpha: s.alpha });
  // texture, inside it
  const seed = s.seed ?? 1;
  const W = x1 - x0;
  const H = y1 - y0;
  if (s.texture === 'grain') grain(P, inner, x0, y0, x1, y1, R, seed, { along: W >= H ? 'x' : 'y', n: clamp(Math.round(Math.min(W, H) / 5), 2, 9), knots: W * H > 300 ? 1 : 0, a: 0.5 });
  else if (s.texture === 'speckle') {
    // (a few soft flecks of light in the glaze, never dark spots: sparkles, not specks)
    const rr = rng(seed);
    const n = clamp(Math.round((W * H) / 140), 3, 40);
    for (let i = 0; i < n; i++) {
      const pr = 0.22 + rr() * 0.38;
      P.detail(ell(x0 + rr() * W, y0 + rr() * H, pr, pr * 0.75), rgba(R[0], 0.32 + rr() * 0.2), { clip: inner, blur: 0.25 });
    }
  } else if (s.texture === 'weave') {
    for (let x = x0 - H; x < x1; x += 3) {
      P.stroke([[x, y1], [x + H, y0]], rgba(R[3], 0.2), 0.55, { clip: inner });
      P.stroke([[x, y0], [x + H, y1]], rgba(R[0], 0.16), 0.5, { clip: inner });
    }
  } else if (s.texture === 'stripes') {
    for (let y = y0 + 2; y < y1; y += 4) P.stroke([[x0 - 1, y], [x1 + 1, y]], rgba(R[3], 0.26), 1.1, { clip: inner });
  } else if (s.texture === 'bricks' || s.texture === 'blocks') {
    // courses of bricks (or bigger stone blocks), each joint a soft deep line, each top lit a little
    const rr = rng(seed);
    const ch = s.texture === 'bricks' ? 4.2 : 7.5;
    let row = 0;
    for (let y = y1 - ch; y > y0 - ch; y -= ch, row++) {
      P.stroke([[x0 - 1, y], [x1 + 1, y]], rgba(R[3], 0.3), 0.6, { clip: inner });
      P.stroke([[x0 - 1, y + 0.7], [x1 + 1, y + 0.7]], rgba(R[0], 0.16), 0.5, { clip: inner });
      const len = s.texture === 'bricks' ? 8.5 : 11 + rr() * 6;
      for (let x = x0 + (row % 2 ? len / 2 : 0) + (s.texture === 'blocks' ? rr() * 4 : 0); x < x1; x += s.texture === 'bricks' ? len : 10 + rr() * 8) P.stroke([[x, y], [x, y + ch]], rgba(R[3], 0.28), 0.6, { clip: inner });
    }
  } else if (s.texture === 'tiles') {
    // roof tiles: rows of soft scallops, each lit along its upper curve
    const r0 = 2.6;
    let row = 0;
    for (let y = y0 + r0; y < y1 + r0; y += r0 * 1.5, row++) {
      for (let x = x0 - r0 + (row % 2 ? r0 : 0); x < x1 + r0; x += r0 * 2) {
        const arc = [];
        for (let k = 0; k <= 6; k++) arc.push([x + Math.cos(Math.PI * (k / 6)) * r0, y + Math.sin(Math.PI * (k / 6)) * r0]);
        P.stroke(arc, rgba(R[3], 0.3), 0.6, { clip: inner });
        P.stroke(arc.map(([ax, ay]) => [ax, ay - 0.8]), rgba(R[0], 0.14), 0.5, { clip: inner });
      }
    }
  } else if (s.texture === 'scales') {
    // overlapping scales: little arcs, row on row, offset
    const r0 = 2.1;
    let row = 0;
    for (let y = y0; y < y1 + r0; y += r0 * 1.1, row++) {
      for (let x = x0 - r0 + (row % 2 ? r0 : 0); x < x1 + r0; x += r0 * 2) {
        const arc = [];
        for (let k = 0; k <= 5; k++) arc.push([x + Math.cos(Math.PI * (k / 5)) * r0, y + Math.sin(Math.PI * (k / 5)) * r0 * 0.9]);
        P.stroke(arc, rgba(R[3], 0.24), 0.55, { clip: inner });
      }
    }
  } else if (s.texture === 'leaves') {
    // leaf clumps: small leaves every way, light ones toward the light and deep ones in the shade
    const rr = rng(seed);
    const n = clamp(Math.round((W * H) / 22), 6, 140);
    for (let i = 0; i < n; i++) {
      const px = x0 + rr() * W;
      const py = y0 + rr() * H;
      const lit = (px - cx) * lx + (py - cy) * ly > 0;
      const a = rr() * Math.PI;
      const L = 1.6 + rr() * 1.6;
      P.detail(ell(px, py, L, L * 0.48, a), lit ? rgba(R[0], 0.3 + rr() * 0.2) : rgba(R[3], 0.22 + rr() * 0.16), { clip: inner });
    }
  } else if (s.texture === 'folds') {
    // cloth folds: soft bands along its length, light and shade in turn, a little curved
    const rr = rng(seed);
    const along = H >= W;
    const span = along ? W : H;
    const n = clamp(Math.round(span / 6), 2, 9);
    for (let i = 1; i < n; i++) {
      const u = (i + (rr() - 0.5) * 0.5) / n;
      const bend = (rr() - 0.5) * span * 0.18;
      const pts = along
        ? [[x0 + u * W, y0 - 1], [x0 + u * W + bend, (y0 + y1) / 2], [x0 + u * W - bend * 0.4, y1 + 1]]
        : [[x0 - 1, y0 + u * H], [(x0 + x1) / 2, y0 + u * H + bend], [x1 + 1, y0 + u * H - bend * 0.4]];
      P.stroke(cr(pts, false, 4), rgba(R[i % 2 ? 3 : 0], i % 2 ? 0.2 : 0.18), 1.8 + rr() * 1.2, { clip: inner, blur: 0.6 });
    }
  }
  // the rim of light on the lit edge
  if ((s.rim ?? 0) > 0) {
    const w = Math.max(0.8, Math.min(rw, rh) * 0.26);
    P.items.push({
      line: false,
      clip: inner,
      alpha: s.alpha,
      draw: (ctx) => {
        const g = ctx.createLinearGradient(cx + lx * r, cy + ly * r, cx, cy);
        g.addColorStop(0, rgba(R[0], Math.min(1, s.rim)));
        g.addColorStop(1, rgba(R[0], 0));
        ctx.strokeStyle = g;
        ctx.lineWidth = w * 2;
        ctx.stroke(path);
      },
    });
  }
  // the gloss where the light lands
  if ((s.gloss ?? 0) > 0) P.glow(inner, hx, hy, r * 0.55, '#ffffff', 0.55 * s.gloss, { alpha: s.alpha });
  // a soft inner edge, its own deep colour (ink stays on the silhouette)
  if ((s.edge ?? 0) > 0) P.detail(path, 'rgba(0,0,0,0)', { clip: inner, stroke: rgba(R[4], Math.min(1, s.edge)), slw: s.edgeW ?? 1 });
}
// A line: a stroke (a seam, a crack, a string), even or tapered at both ends like a brush.
function paintLine(P, s, pts, R, clips) {
  const col = s.color ?? tone(R, s.tone ?? 3);
  const w = s.w ?? 1;
  const o = { clip: clips.length ? clips : undefined, alpha: s.alpha, blur: s.blur || undefined };
  if (s.taper) P.detail(poly(ribbon(pts, swell(w, 0.12), { n: 1 })), col, o);
  else P.stroke(pts, col, w, o);
}

// Paints a made piece with its settings `p` (a: its material, b: its accent).
export function paintMade(P, data, p = {}) {
  const L = lightDir(data.light);
  if (data.contact) contact(P, data.contact.x ?? 0, 0.5, data.contact.w ?? 30, 2.4, data.contact.a ?? 0.32);
  const byId = new Map((data.shapes ?? []).map((s) => [s.id, s]));
  const clipOf = (id) => {
    const t = byId.get(id);
    if (!t || t.type === 'line') return null;
    const path = new Path2D();
    for (const c of copiesOf(t)) if (c.length >= 3) path.addPath(poly(c));
    return path;
  };
  // (what's been painted so far: a shape's cast shadow falls only on that)
  const under = new Path2D();
  let anyUnder = false;
  for (const s of data.shapes ?? []) {
    if (s.hidden) continue;
    const name = s.ramp === 'accent' ? p.b ?? data.accent : !s.ramp || s.ramp === 'main' ? p.a ?? data.main : s.ramp;
    const R = ramp(name);
    const clips = s.clip ? [clipOf(s.clip)].filter(Boolean) : [];
    for (const pts of copiesOf(s)) {
      if (pts.length < (s.type === 'line' ? 2 : 3)) continue;
      // its shadow on what's under it, away from the light, soft
      if ((s.cast ?? 0) > 0 && anyUnder && s.type !== 'line') {
        const d = 1.2 + (s.castFar ?? 1.4);
        P.detail(poly(pts.map(([x, y]) => [x - L[0] * d, y - L[1] * d])), rgba('#1a0e16', 0.5 * Math.min(1, s.cast)), { clip: [under, ...clips], blur: 1.1 });
      }
      if (s.type === 'line') paintLine(P, s, pts, R, clips);
      else paintBody(P, s, pts, R, L, clips);
    }
    if (s.type !== 'line' && !s.clip) {
      for (const pts of copiesOf(s)) if (pts.length >= 3) under.addPath(poly(pts));
      anyUnder = true;
    }
  }
}

// A made piece as a room piece (roompieces/index.js): its material (and accent) as settings, so every one has
// colour variations for free.
export function madePiece(data) {
  const params = { a: { type: 'ramp', def: data.main ?? 'walnut', label: 'Material' } };
  if ((data.shapes ?? []).some((s) => s.ramp === 'accent')) params.b = { type: 'ramp', def: data.accent ?? 'cream', label: 'Accent' };
  const box = madeBox(data);
  return {
    id: data.id,
    name: data.name ?? data.id,
    cat: data.cat ?? 'Made',
    rests: data.rests ?? 'floor',
    layer: data.layer ?? 'mid',
    mount: data.mount,
    hint: data.hint ?? `${data.name ?? data.id}, painted in the studio`,
    made: true,
    params,
    box: () => box,
    ink: (p) => data.ink ?? inkOf(p.a),
    lw: data.lw ?? 1.1,
    glow: data.glow?.length ? () => data.glow : undefined,
    build(P, p) {
      paintMade(P, data, p);
    },
  };
}
