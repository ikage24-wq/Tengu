// The order wheel (2026-12-06, world/orders.js): hold V and four petals open round your hero, each
// one of the ping's own soft drops, pointing out the way of its arrow, in its order's colour with its
// icon: ↑ All out!, ↓ Stay back, ← Regroup!, → Focus!. An arrow gives that order (its petal swells
// and the rest fold away); letting go of V closes it. A quick tap of V is a ping, as ever. While the
// wheel is open the arrows are its, so your hero stands still for that moment.
// A stance that holds (All out!, Stay back) shows on the party panel's header (ui/party.js).

import { ORDERS, ORDER_BY_KEY, giveOrder, stanceOf } from '../world/orders.js';
import { smartPing } from '../world/grouping.js';
import { text, box, icon, font } from './kit.js';

const TAP = 0.2; // held less than this and let go, with no arrow: a ping
const OPEN = 0.14; // held this long: the wheel opens

const easeBack = (u) => 1 + 2.9 * Math.pow(u - 1, 3) + 1.9 * Math.pow(u - 1, 2);
const smooth = (u) => u * u * (3 - 2 * u);

// The V key, each frame. Returns true while the wheel has the arrows.
export function orderInput(state, world, input, dt) {
  const w = (state.orderWheel ??= { held: null, used: null, shut: 0 });
  if (input.pressed.has('KeyV') && !world.scene && !world.dead) {
    w.held = 0;
    w.used = null;
  }
  if (w.held == null) return false;
  if (!input.held.has('KeyV')) {
    // Let go: a tap is a ping; a hold with no arrow is nothing; the wheel folds away.
    if (!w.used && w.held < TAP) smartPing(world);
    w.held = null;
    w.shut = w.used ? 0.35 : 0.2;
    return false;
  }
  w.held += dt;
  for (const code of Object.keys(ORDER_BY_KEY)) {
    if (!input.pressed.has(code)) continue;
    const kind = ORDER_BY_KEY[code];
    if (giveOrder(world, kind)) w.used = { kind, at: w.held };
  }
  return w.held >= OPEN || Boolean(w.used);
}

// Where each petal points (screen: y down).
const WAY = { allout: [0, -1], back: [0, 1], regroup: [-1, 0], focus: [1, 0] };

// One petal: a soft drop, its point toward your hero, its round end out the arrow's way.
function petal(ctx, o, ax, ay, s, lit, on) {
  ctx.save();
  ctx.rotate(Math.atan2(ay, ax) + Math.PI / 2);
  // (the drop: its round end out, its point in; white-rimmed, the order's colour in it)
  const r = 9.5 * s;
  for (const [k, fill] of [[1, '#ffffff'], [0.8, lit ? o.color : '#fff6ee']]) {
    ctx.beginPath();
    ctx.arc(0, -r * 1.05, r * k, Math.PI * 0.82, Math.PI * 2.18);
    ctx.lineTo(0, -r * 1.05 + r * 1.55 * k + (1 - k) * 2.5);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = o.dark;
  ctx.lineWidth = 1;
  ctx.stroke();
  // (a held stance wears a ring, so you can see which is on)
  if (on) {
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -r * 1.05, r * 1.15, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawOrderWheel(ui, state, world) {
  const w = state.orderWheel;
  const cam = state.cam;
  if (!w || !cam || world.scene) return;
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - (w.drawnAt ?? now));
  w.drawnAt = now;
  let open;
  if (w.held != null && (w.held >= OPEN || w.used)) {
    w.amt = Math.min(1, (w.amt ?? 0) + dt / 0.16);
    open = true;
  } else {
    w.amt = Math.max(0, (w.amt ?? 0) - dt / Math.max(0.05, w.shut || 0.2));
    open = false;
  }
  if (!(w.amt > 0)) return;
  const { ctx } = ui;
  const b = world.body;
  // (The screen is drawn zoomed when the camera is: the action camera in a fight, render/scene.js.)
  const cx = (b.x - cam.x) * (cam.zoom ?? 1);
  const cy = (b.y - cam.y - b.h * 0.55) * (cam.zoom ?? 1);
  const u = open ? easeBack(w.amt) : smooth(w.amt);
  const stance = stanceOf(world);
  ctx.save();
  ctx.globalAlpha *= Math.min(1, w.amt * 1.4);
  // A soft halo under the petals, so they read on any background.
  ctx.fillStyle = 'rgba(255,250,246,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 44 * u, 40 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const [kind, o] of Object.entries(ORDERS)) {
    const [ax, ay] = WAY[kind];
    const chosen = w.used?.kind === kind;
    const fade = w.used && !chosen ? 0.35 : 1;
    const s = (chosen ? 1.25 : 1) * u;
    const dist = 30 * u;
    const px = cx + ax * dist;
    const py = cy + ay * dist;
    ctx.save();
    ctx.globalAlpha *= fade;
    ctx.translate(px, py);
    petal(ctx, o, ax, ay, s, chosen || !w.used, stance === kind);
    icon(ctx, o.icon, ax * 10 * s, ay * 10 * s, 8.5 * s, chosen || !w.used ? '#ffffff' : o.dark);
    // (its name beside it, on its own little tag)
    // (a held stance's petal calls it off; the one just given says what it gave)
    const off = chosen ? world.orderPop?.off : o.stance && stance === kind;
    const label = off ? 'As you were' : o.label;
    ctx.font = font(6.5, true);
    const tw = ctx.measureText(label).width + 8;
    const lx = ax * (21 * s + tw / 2);
    const ly = ay * 27 * s;
    box(ctx, lx - tw / 2, ly - 5.5, tw, 10, { fill: 'rgba(255,255,255,0.95)', edge: o.color, r: 5, width: 1 });
    text(ctx, label, lx, ly + 1.8, { size: 6.5, bold: true, align: 'center', color: o.dark });
    ctx.restore();
  }
  ctx.restore();
}

// The held stance's badge on the party panel header (ui/party.js): its icon on its colour.
export function stanceBadge(ctx, world, x, y) {
  const k = stanceOf(world);
  if (!k) return null;
  const o = ORDERS[k];
  const beat = 1 + Math.sin(world.now * 3) * 0.06;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(beat, beat);
  box(ctx, -6, -5, 12, 10, { fill: o.color, edge: '#ffffff', r: 5, width: 1.2 });
  icon(ctx, o.icon, 0, 0, 7, '#ffffff');
  ctx.restore();
  return o.label;
}
