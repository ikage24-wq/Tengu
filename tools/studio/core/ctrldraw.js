// Tengu Studio's control rigs (docs/rigging.md section 20): the controls drawn over a rig in the Animation tool's
// view. Colours by side and by kind (Rigify's and Advanced Skeleton's way): the near side warm (IK red, FK orange,
// poles pink), the far side cool (IK blue, FK cyan, poles lavender), the middle (IK gold, FK green), the root purple,
// the body amber, the face's aims teal; IK controls are boxes, FK controls circles, poles spheres or arrows, limb
// masters gears. Picked controls glow white; the one under the pointer brightens and is named.
import { rot, add, sub, len, unit } from './ctrlmath.js';

export const CTRL_COLOURS = {
  N: { ik: '#ff5d73', fk: '#ffa24d', pole: '#ff8fd0', master: '#ffc49a', aim: '#7dffc4' },
  F: { ik: '#4f8dff', fk: '#3fd0e8', pole: '#a89bff', master: '#a9c8ff', aim: '#58c8ff' },
  C: { ik: '#ffd23f', fk: '#7fe07f', pole: '#ffe680', master: '#fff0b8', aim: '#5ef0cf', jaw: '#5ef0cf', root: '#c58cff', body: '#ffb347' },
};
export const colourOf = (d) => CTRL_COLOURS[d.side]?.[d.kind] ?? CTRL_COLOURS[d.side]?.fk ?? '#ffffff';
// (the root lies on the floor: its ring seen from the three-quarter view's height, this flat)
export const ROOT_FLAT = 0.3;
const DARK = 'rgba(14,8,22,0.85)';

// Draws every shown control. `map`: { at(p) -> the view's point for a point of the rig's space, k: view units per rig
// px, px: one canvas pixel in view units }. `opts`: { sel: [ids], hover: id, knob: [x, y] | null, label: true }.
export function drawControls(g, C, map, opts = {}) {
  const P = C.places();
  const sel = new Set(opts.sel ?? C.sel);
  const order = [...C.defs].sort((a, b) => (P[b.id]?.size ?? 0) - (P[a.id]?.size ?? 0));
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const d of order) {
    if (!C.visible(d.id) || !P[d.id]) continue;
    drawOne(g, d, P[d.id], map, { on: sel.has(d.id), hover: opts.hover === d.id, C });
  }
  // the picked mover's turn knob
  for (const id of sel) {
    const kp = C.knobOf?.(id);
    if (!kp || !C.visible(id)) continue;
    const q = P[id];
    const a = map.at(q.at);
    const b = map.at(kp);
    g.setLineDash([3 * map.px, 3 * map.px]);
    g.strokeStyle = 'rgba(255,255,255,0.7)';
    g.lineWidth = 1.2 * map.px;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.stroke();
    g.setLineDash([]);
    ring(g, b, 4.2 * map.px, '#ffffff', colourOf(C.byId[id]), map.px, opts.hover === `${id}:knob`);
  }
  // the name of the one under the pointer (or the one picked)
  const lab = opts.hover && P[opts.hover] ? opts.hover : sel.size === 1 ? [...sel][0] : null;
  if (lab && opts.label !== false && P[lab] && C.byId[lab]) {
    const a = map.at(P[lab].at);
    g.font = `800 ${11 * map.px}px Nunito, sans-serif`;
    g.lineWidth = 3.5 * map.px;
    g.strokeStyle = DARK;
    const text = C.byId[lab].name;
    g.strokeText(text, a[0] + 9 * map.px, a[1] - 8 * map.px);
    g.fillStyle = '#ffffff';
    g.fillText(text, a[0] + 9 * map.px, a[1] - 8 * map.px);
  }
  g.restore();
}

function ring(g, p, r, fill, line, px, hot) {
  g.beginPath();
  g.arc(p[0], p[1], r + 1.5 * px, 0, Math.PI * 2);
  g.fillStyle = DARK;
  g.fill();
  g.beginPath();
  g.arc(p[0], p[1], r, 0, Math.PI * 2);
  g.fillStyle = hot ? '#ffffff' : fill;
  g.fill();
  g.lineWidth = 1.2 * px;
  g.strokeStyle = line;
  g.stroke();
}
// a path stroked twice: a dark edge under it so it reads on any colour, then its own colour (brighter when hot)
function stroke(g, col, w, px, { on, hover, dash, fill } = {}) {
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (on) {
    g.strokeStyle = 'rgba(255,255,255,0.95)';
    g.lineWidth = (w + 4.2) * px;
    g.stroke();
  }
  g.strokeStyle = DARK;
  g.lineWidth = (w + 2.2) * px;
  g.stroke();
  if (dash) g.setLineDash(dash.map((x) => x * px));
  g.strokeStyle = hover ? '#ffffff' : col;
  g.lineWidth = w * px;
  g.stroke();
  g.setLineDash([]);
}
const alpha = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

function drawOne(g, d, q, map, { on, hover }) {
  const col = colourOf(d);
  const px = map.px;
  const at = map.at(q.at);
  // sizes: the rig's own (so they grow with the zoom), never smaller than a few screen pixels
  const sz = Math.max(q.size * map.k, (d.shape === 'dot' ? 2.6 : 5) * px);
  const w = d.kind === 'fk' && d.shape === 'dot' ? 1.2 : 1.8;
  const st = { on, hover };
  const turnPts = (pts) => pts.map(([x, y]) => add(at, rot([x * sz, y * sz], q.r)));
  const poly = (pts) => {
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.closePath();
  };
  // a line to its joint (poles, each eye's aim, the jaw)
  if (q.line) {
    const a = map.at(q.line[0]);
    const b = map.at(q.line[1]);
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    stroke(g, alpha(col, 0.85), 1, px, { dash: d.shape === 'cla' ? null : [3, 3], hover });
  }
  switch (d.shape) {
    case 'root': {
      // the master at the feet: a ring lying on the floor, an arrowhead each way along it and one for its turn
      const ry = sz * ROOT_FLAT;
      g.beginPath();
      g.ellipse(at[0], at[1], sz, ry, q.r, 0, Math.PI * 2);
      stroke(g, col, 2, px, st);
      for (const [a0, k] of [[0, 1], [Math.PI, 1], [Math.PI / 2, ROOT_FLAT], [-Math.PI / 2, ROOT_FLAT]]) {
        const dir = rot([Math.cos(a0), Math.sin(a0) * k], q.r);
        const n = [-dir[1], dir[0]];
        const base = add(at, [dir[0] * sz * 1.04, dir[1] * sz * 1.04]);
        const tip = add(at, [dir[0] * sz * 1.18, dir[1] * sz * 1.18]);
        const w0 = sz * 0.07;
        poly([tip, add(base, [n[0] * w0, n[1] * w0]), add(base, [-n[0] * w0, -n[1] * w0])]);
        stroke(g, col, 1.2, px, { ...st, fill: col });
      }
      break;
    }
    case 'diamond': {
      poly(turnPts([[0, -1.15], [0.9, 0], [0, 1.15], [-0.9, 0]]));
      stroke(g, col, 2, px, { ...st, fill: alpha(col, 0.12) });
      break;
    }
    case 'hips': {
      g.beginPath();
      g.ellipse(at[0], at[1], sz * 1.25, sz * 0.5, q.r, 0, Math.PI * 2);
      stroke(g, col, 1.8, px, st);
      break;
    }
    case 'halo': {
      g.beginPath();
      g.ellipse(at[0], at[1], sz, sz * 0.38, q.r, 0, Math.PI * 2);
      stroke(g, col, 1.8, px, st);
      break;
    }
    case 'box': {
      poly(turnPts([[-1, -1], [1, -1], [1, 1], [-1, 1]]));
      stroke(g, col, 1.9, px, { ...st, fill: alpha(col, 0.14) });
      break;
    }
    case 'foot': {
      // a box round the sole from heel to toe, its three pivots marked
      const a = map.at(q.sole[0]);
      const b = map.at(q.sole[1]);
      const n = unit(sub(b, a));
      const up = [n[1] * sz * 0.55, -n[0] * sz * 0.55];
      const dn = [-n[1] * sz * 0.22, n[0] * sz * 0.22];
      poly([add(a, up), add(b, up), add(b, dn), add(a, dn)]);
      stroke(g, col, 1.9, px, { ...st, fill: alpha(col, 0.14) });
      for (const piv of [q.heel, q.ball, q.toe]) {
        const p = map.at(piv);
        g.beginPath();
        g.arc(p[0], p[1], 1.6 * px, 0, Math.PI * 2);
        g.fillStyle = '#ffffff';
        g.fill();
      }
      break;
    }
    case 'circle':
    case 'dot': {
      g.beginPath();
      g.arc(at[0], at[1], sz, 0, Math.PI * 2);
      stroke(g, col, w, px, { ...st, fill: d.shape === 'dot' ? alpha(col, 0.55) : null });
      // (a tick along its bone: which way it points)
      if (q.dir != null && d.shape === 'circle') {
        const tip = add(at, rot([sz * 1.45, 0], q.dir));
        const base = add(at, rot([sz, 0], q.dir));
        g.beginPath();
        g.moveTo(base[0], base[1]);
        g.lineTo(tip[0], tip[1]);
        stroke(g, col, 1.6, px, st);
      }
      break;
    }
    case 'sphere': {
      const gr = g.createRadialGradient(at[0] - sz * 0.35, at[1] - sz * 0.35, sz * 0.1, at[0], at[1], sz);
      gr.addColorStop(0, '#ffffff');
      gr.addColorStop(1, col);
      g.beginPath();
      g.arc(at[0], at[1], sz, 0, Math.PI * 2);
      stroke(g, col, 1.2, px, { ...st, fill: gr });
      break;
    }
    case 'arrow': {
      // an arrowhead off the knee, pointing at it
      poly(turnPts([[1.2, 0], [-0.7, -0.75], [-0.35, 0], [-0.7, 0.75]]));
      stroke(g, col, 1.4, px, { ...st, fill: alpha(col, 0.8) });
      break;
    }
    case 'gear': {
      const pts = [];
      for (let i = 0; i < 16; i++) {
        const a0 = (i * Math.PI) / 8 + q.r;
        const r = i % 2 ? sz * 0.72 : sz;
        pts.push(add(at, rot([r, 0], a0)));
        pts.push(add(at, rot([r, 0], a0 + Math.PI / 8)));
      }
      poly(pts);
      stroke(g, col, 1.4, px, { ...st, fill: alpha(col, 0.25) });
      g.beginPath();
      g.arc(at[0], at[1], sz * 0.32, 0, Math.PI * 2);
      stroke(g, col, 1.2, px, st);
      break;
    }
    case 'cla': {
      const a = map.at(q.line[0]);
      const b = map.at(q.line[1]);
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const n = unit(sub(b, a));
      const bow = [n[1] * len(sub(b, a)) * 0.16, -n[0] * len(sub(b, a)) * 0.16];
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.quadraticCurveTo(m[0] + bow[0], m[1] + bow[1], b[0], b[1]);
      stroke(g, col, 2.4, px, st);
      break;
    }
    case 'eyes': {
      // a capsule round both eyes' targets
      const [p0, p1] = (q.eyes ?? []).map(map.at);
      if (p0 && p1) {
        const n = unit(sub(p1, p0));
        const r = sz * 1.15;
        const nn = [-n[1] * r, n[0] * r];
        g.beginPath();
        g.moveTo(p0[0] + nn[0], p0[1] + nn[1]);
        g.lineTo(p1[0] + nn[0], p1[1] + nn[1]);
        g.arc(p1[0], p1[1], r, Math.atan2(nn[1], nn[0]), Math.atan2(-nn[1], -nn[0]), true);
        g.lineTo(p0[0] - nn[0], p0[1] - nn[1]);
        g.arc(p0[0], p0[1], r, Math.atan2(-nn[1], -nn[0]), Math.atan2(nn[1], nn[0]), true);
        g.closePath();
        stroke(g, col, 1.6, px, { ...st, fill: alpha(col, 0.1) });
      }
      g.beginPath();
      g.arc(at[0], at[1], 2 * px, 0, Math.PI * 2);
      g.fillStyle = col;
      g.fill();
      break;
    }
    case 'ring': {
      g.beginPath();
      g.arc(at[0], at[1], sz, 0, Math.PI * 2);
      stroke(g, col, 1.3, px, st);
      g.beginPath();
      g.arc(at[0], at[1], sz * 0.35, 0, Math.PI * 2);
      g.fillStyle = col;
      g.fill();
      break;
    }
    case 'jaw': {
      poly(turnPts([[-1, -0.35], [0, 0.45], [1, -0.35], [0, 0.05]]));
      stroke(g, col, 1.4, px, { ...st, fill: alpha(col, 0.5) });
      break;
    }
    default: {
      g.beginPath();
      g.arc(at[0], at[1], sz, 0, Math.PI * 2);
      stroke(g, col, 1.4, px, st);
    }
  }
}

// The fingers drawn as thin bones over a mitten hand (the base draws no fingers: these show what the finger
// controls do; a copy with drawn fingers follows the same bones).
export function drawFingerBones(g, C, map) {
  const P = C.places();
  g.save();
  g.lineCap = 'round';
  for (const k of ['N', 'F']) {
    const fg = P[`fingers${k}`]?.fingers;
    if (!fg || !C.layers.fingers) continue;
    const col = colourOf({ side: k, kind: 'fk' });
    for (const pts of Object.values(fg)) {
      g.beginPath();
      pts.map(map.at).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.strokeStyle = DARK;
      g.lineWidth = 2.6 * map.px;
      g.stroke();
      g.strokeStyle = alpha(col, 0.9);
      g.lineWidth = 1.2 * map.px;
      g.stroke();
    }
  }
  g.restore();
}

// The face's guides (the base is faceless): each eye's ring with its pupil where the gaze puts it, the jaw's line.
export function drawFaceGuides(g, C, map) {
  const s = C.solved();
  const P = C.places();
  if (!C.layers.face || !s.at.eyeN) return;
  g.save();
  const R = C.sv.face.R * map.k;
  for (const [k, gx, gy] of [['N', s.ch.gazeLX, s.ch.gazeLY], ['F', s.ch.gazeRX, s.ch.gazeRY]]) {
    const e = map.at(s.at[`eye${k}`].eye);
    const r = R * 0.2;
    g.beginPath();
    g.arc(e[0], e[1], r, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fill();
    g.strokeStyle = DARK;
    g.lineWidth = 1 * map.px;
    g.stroke();
    const pupil = add(e, rot([gx * r * 0.55, -gy * r * 0.55], s.frames.head.r));
    g.beginPath();
    g.arc(pupil[0], pupil[1], r * 0.45, 0, Math.PI * 2);
    g.fillStyle = '#2a2036';
    g.fill();
  }
  if (P.jaw?.line) {
    const a = map.at(P.jaw.line[0]);
    const open = s.ch.jawDrop ?? 0;
    g.beginPath();
    g.ellipse(a[0], a[1] + open * R * 0.12, R * 0.16, Math.max(0.6 * map.px, open * R * 0.14), s.frames.head.r, 0, Math.PI * 2);
    g.fillStyle = 'rgba(42,32,54,0.85)';
    g.fill();
  }
  g.restore();
}
