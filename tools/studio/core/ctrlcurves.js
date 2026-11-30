// Tengu Studio's curve editor for control moves (docs/rigging.md section 20): the picked controls' curves through
// their keys, every number on its own line (x, y, turn, and the sliders a control has), each fitted to the graph's
// height so all of them show. Click a key's dot to pick that key; drag it up or down to change that number there.
// The ease box shapes how the picked controls come into the picked key: drag its two handles (a bezier ease, as CSS
// writes one), or use a preset (smooth, linear, ease in, ease out, light bounce, flow through, stepped).
import { h, button, buttons, note } from './ui.js';
import { curveOf, valueAt, curveInto, CURVE_PRESETS, snapT } from './ctrlkeys.js';

const COLOURS = ['#ff9ad5', '#8fc8ff', '#ffd98a', '#9be8b0', '#c8a8ff', '#ffb08a', '#7fe0e0', '#f0f0a0'];
// each preset's look as bezier handles (where a bezier starts from when its handles are first dragged)
const AS_BEZIER = { smooth: [0.42, 0, 0.58, 1], linear: [0, 0, 1, 1], in: [0.42, 0, 1, 1], out: [0, 0, 0.58, 1], back: [0.3, 0, 0.35, 1.25], flow: [0.33, 0.1, 0.67, 0.9], hold: [1, 0, 1, 0] };
const copy = (v) => structuredClone(v);

// The numbers a control's keys hold (its own channels): x, y, r first, then its sliders.
export function channelsOf(mv, id) {
  const set = new Set();
  for (const k of curveOf(mv, id)) for (const [ch, v] of Object.entries(k.c[id])) if (ch !== 's' && ch !== 'from' && Number.isFinite(v)) set.add(ch);
  const order = ['x', 'y', 'r'];
  return [...set].sort((a, b) => (order.indexOf(a) + 1 || 9) - (order.indexOf(b) + 1 || 9) || a.localeCompare(b));
}
// Each line to draw: { id, ch, colour, pts: [[t, v]], lo, hi, keys: [{ t, v }] }.
export function curveLines(mv, ids, { n = 120 } = {}) {
  const len = Math.max(1e-3, mv.len ?? 1);
  const out = [];
  let c = 0;
  for (const id of ids) {
    const K = curveOf(mv, id);
    if (!K.length) continue;
    for (const ch of channelsOf(mv, id)) {
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * len;
        const v = valueAt(mv, id, t, null)?.[ch];
        if (Number.isFinite(v)) pts.push([t, v]);
      }
      const keys = K.filter((k) => Number.isFinite(k.c[id][ch])).map((k) => ({ t: k.t, v: k.c[id][ch] }));
      const all = [...pts.map((p) => p[1]), ...keys.map((k) => k.v)];
      let lo = Math.min(...all);
      let hi = Math.max(...all);
      if (hi - lo < 1e-6) {
        lo -= 1;
        hi += 1;
      }
      const pad = (hi - lo) * 0.12;
      out.push({ id, ch, colour: COLOURS[c++ % COLOURS.length], pts, lo: lo - pad, hi: hi + pad, keys });
    }
  }
  return out;
}

// The panel bits: the graph, the ease box and the preset buttons.
//   mv, ids (the picked controls), names (id -> name), cursor, keyT (the picked key's time, or null)
//   onPick(t)                     a key's dot clicked
//   onCursor(t)                   the graph clicked elsewhere
//   onLive()                      the move changed while dragging (repose, redraw)
//   onCommit(label, before)       a drag finished (record it for undo with the move as it was)
//   onCurve(label, curve)         a preset or a reset picked: { ease } | null
export function curveEditor({ mv, ids, names = {}, cursor = 0, keyT = null, onPick, onCursor, onLive, onCommit, onCurve }) {
  const W = 300;
  const H = 150;
  const len = Math.max(1e-3, mv.len ?? 1);
  const lines = curveLines(mv, ids);
  const c = h('canvas', { width: W * 2, height: H * 2, class: 'timeline', style: { width: `${W}px`, height: `${H}px`, cursor: 'crosshair' } });
  const g = c.getContext('2d');
  const X = (t) => 10 + (t / len) * (W - 20);
  const T = (x) => snapT(Math.max(0, Math.min(len, ((x - 10) / (W - 20)) * len)));
  const Y = (L, v) => H - 8 - ((v - L.lo) / (L.hi - L.lo)) * (H - 16);
  const V = (L, y) => L.lo + ((H - 8 - y) / (H - 16)) * (L.hi - L.lo);
  let hover = null;
  const paint = () => {
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.fillStyle = '#1c1426';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = '#2c2140';
    g.lineWidth = 1;
    for (let s = 0; s <= len + 1e-6; s += 0.25) {
      g.beginPath();
      g.moveTo(X(s), 4);
      g.lineTo(X(s), H - 4);
      g.stroke();
    }
    if (keyT != null) {
      g.fillStyle = 'rgba(255, 217, 138, 0.10)';
      g.fillRect(X(keyT) - 5, 0, 10, H);
    }
    for (const L of lines) {
      g.strokeStyle = L.colour;
      g.lineWidth = 1.6;
      g.beginPath();
      L.pts.forEach(([t, v], i) => (i ? g.lineTo(X(t), Y(L, v)) : g.moveTo(X(t), Y(L, v))));
      g.stroke();
      for (const k of L.keys) {
        const picked = keyT != null && Math.abs(k.t - keyT) < 1e-6;
        const hot = hover && hover.L === L && Math.abs(hover.t - k.t) < 1e-6;
        g.fillStyle = picked ? '#ffd98a' : L.colour;
        g.strokeStyle = '#1c1426';
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(X(k.t), Y(L, k.v), hot || picked ? 4.5 : 3.2, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
    }
    g.strokeStyle = '#ff9ad5';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(X(cursor), 2);
    g.lineTo(X(cursor), H - 2);
    g.stroke();
    if (!lines.length) {
      g.fillStyle = '#b8b0d0';
      g.font = '12px Nunito, sans-serif';
      g.fillText('Pick controls to see their curves', 12, H / 2);
    }
  };
  const hitAt = (x, y) => {
    let best = null;
    for (const L of lines)
      for (const k of L.keys) {
        const d = Math.hypot(X(k.t) - x, Y(L, k.v) - y);
        if (d < 8 && (!best || d < best.d)) best = { L, t: k.t, d };
      }
    return best;
  };
  const local = (e) => {
    const r = c.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  };
  let drag = null;
  c.addEventListener('pointerdown', (e) => {
    const [x, y] = local(e);
    const hit = hitAt(x, y);
    c.setPointerCapture(e.pointerId);
    // (a key is picked when it's let go: picking redraws the panel, which would end the drag)
    if (hit) drag = { ...hit, before: copy(mv), moved: false, y0: y };
    else onCursor?.(T(x));
  });
  c.addEventListener('pointermove', (e) => {
    const [x, y] = local(e);
    if (!drag) {
      const was = hover;
      hover = hitAt(x, y);
      if (Boolean(was) !== Boolean(hover) || (hover && (hover.L !== was?.L || hover.t !== was?.t))) paint();
      return;
    }
    if (Math.abs(y - drag.y0) < 2 && !drag.moved) return;
    const k = mv.ctl.find((q) => Math.abs(q.t - drag.t) < 1e-6);
    if (!k?.c?.[drag.L.id]) return;
    const v = V(drag.L, y);
    k.c[drag.L.id][drag.L.ch] = Math.round(v * 100) / 100;
    drag.moved = true;
    const key = drag.L.keys.find((q) => Math.abs(q.t - drag.t) < 1e-6);
    if (key) key.v = k.c[drag.L.id][drag.L.ch];
    // (the line itself, sampled afresh)
    const fresh = curveLines(mv, [drag.L.id]).find((q) => q.ch === drag.L.ch);
    if (fresh) drag.L.pts = fresh.pts;
    onLive?.();
    paint();
  });
  c.addEventListener('pointerup', () => {
    const d = drag;
    drag = null;
    if (!d) return;
    if (d.moved) onCommit?.(`${names[d.L.id] ?? d.L.id}: ${d.L.ch} at the key`, d.before, d.t);
    else onPick?.(d.t);
  });
  paint();

  const legend = h('div', { class: 'note' }, lines.map((L) => h('span', { style: { color: L.colour, marginRight: '8px', whiteSpace: 'nowrap' } }, `● ${names[L.id] ?? L.id} ${L.ch === 'r' ? 'turn' : L.ch}`)));
  const kids = [c, legend];

  // (the ease box: how the picked controls come into the picked key)
  const K = keyT != null ? mv.ctl.find((k) => Math.abs(k.t - keyT) < 1e-6) : null;
  const held = K ? ids.filter((id) => K.c?.[id]) : [];
  if (K && keyT > 1e-6 && held.length) {
    const B = 120;
    const box = h('canvas', { width: B * 2, height: B * 2, class: 'timeline', style: { width: `${B}px`, height: `${B}px`, cursor: 'pointer' } });
    const bg = box.getContext('2d');
    const P = (u, v) => [10 + u * (B - 20), B - 26 - v * (B - 52)];
    const Q = (x, y) => [Math.max(0, Math.min(1, (x - 10) / (B - 20))), Math.max(-0.5, Math.min(1.5, (B - 26 - y) / (B - 52)))];
    const now = () => curveInto(K, held[0]);
    const handles = () => {
      const c0 = K.cv?.[held[0]];
      return c0?.bz ? c0.bz : AS_BEZIER[now().name] ?? AS_BEZIER.smooth;
    };
    const paintBox = () => {
      bg.setTransform(2, 0, 0, 2, 0, 0);
      bg.fillStyle = '#1c1426';
      bg.fillRect(0, 0, B, B);
      bg.strokeStyle = '#3a2c4c';
      bg.lineWidth = 1;
      bg.strokeRect(...P(0, 1), B - 20, B - 52);
      const cv = now();
      bg.strokeStyle = '#ffd98a';
      bg.lineWidth = 2;
      bg.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        // ('flow' depends on the keys either side: drawn as a soft s)
        const v = cv.fn ? cv.fn(u) : u * u * (3 - 2 * u) * 0.8 + u * 0.2;
        const [x, y] = P(u, v);
        i ? bg.lineTo(x, y) : bg.moveTo(x, y);
      }
      bg.stroke();
      const [x1, y1, x2, y2] = handles();
      bg.strokeStyle = '#8fc8ff';
      bg.lineWidth = 1;
      for (const [hx, hy, ax, ay] of [[x1, y1, 0, 0], [x2, y2, 1, 1]]) {
        bg.beginPath();
        bg.moveTo(...P(ax, ay));
        bg.lineTo(...P(hx, hy));
        bg.stroke();
        bg.fillStyle = '#8fc8ff';
        bg.beginPath();
        bg.arc(...P(hx, hy), 4, 0, Math.PI * 2);
        bg.fill();
      }
      bg.fillStyle = '#b8b0d0';
      bg.font = '10px Nunito, sans-serif';
      bg.fillText(cv.name === 'bezier' ? 'your own curve' : (CURVE_PRESETS.find((p) => p[0] === cv.name)?.[1] ?? cv.name), 10, B - 8);
    };
    let bdrag = null;
    const blocal = (e) => {
      const r = box.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * B, ((e.clientY - r.top) / r.height) * B];
    };
    box.addEventListener('pointerdown', (e) => {
      const [x, y] = blocal(e);
      const hs = handles();
      const d1 = Math.hypot(...P(hs[0], hs[1]).map((v, i) => v - [x, y][i]));
      const d2 = Math.hypot(...P(hs[2], hs[3]).map((v, i) => v - [x, y][i]));
      if (Math.min(d1, d2) > 10) return;
      box.setPointerCapture(e.pointerId);
      bdrag = { which: d1 <= d2 ? 0 : 1, before: copy(mv), bz: [...hs], moved: false };
    });
    box.addEventListener('pointermove', (e) => {
      if (!bdrag) return;
      const [u, v] = Q(...blocal(e));
      bdrag.bz[bdrag.which * 2] = Math.round(u * 100) / 100;
      bdrag.bz[bdrag.which * 2 + 1] = Math.round(v * 100) / 100;
      for (const id of held) (K.cv ??= {})[id] = { bz: [...bdrag.bz] };
      bdrag.moved = true;
      onLive?.();
      paintBox();
    });
    box.addEventListener('pointerup', () => {
      if (bdrag?.moved) onCommit?.('Shaped the curve into the key', bdrag.before);
      bdrag = null;
    });
    paintBox();
    kids.push(
      h('div', { class: 'subhead' }, `Into the picked key (${held.length === 1 ? names[held[0]] ?? held[0] : `${held.length} controls`})`),
      box,
      buttons(...CURVE_PRESETS.map(([e, label]) => button(label, () => onCurve?.(`Curve: ${label}`, { ease: e }), { kind: now().name === e ? 'main' : 'tiny' })), button("The key's own ease", () => onCurve?.("Curve: the key's own ease", null), { kind: 'tiny' })),
    );
  } else kids.push(note(K ? 'The first key holds where the move starts: pick a later key to shape the curve into it.' : 'Pick a key (a dot here, or on the timeline) to shape the curve into it.'));
  return kids;
}
