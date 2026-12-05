// The Archer's Z string (world/melee.js QV_STRING, 2026-12-05, the player's picks: "3 quick + power",
// "Plain quick, trick finisher", "Pierces the whole line"): three quick, clean arrows and the big
// power shot through the whole line; the little pop each lands with, the charge gathering on the
// arrowhead through the long draw and the puff off the bow as it goes.
// Her own look, never the Mage's fire, frost or lightning: a cream shaft inked in plum, a rounded
// silver head and pink fletching (the arrow she nocks, render/hero.js drawString), the big one
// glowing peach-gold with a ribbon streaming behind it. Soft, round and cute: puffs, a few curly
// feathers, no spikes, no specks.

import { RAIN } from '../data/rain.js';
import { BALLOON } from '../data/balloon.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (t) => 1 - (1 - clamp01(t)) ** 3;
const easeOutBack = (t) => {
  const u = clamp01(t) - 1;
  return 1 + 2.4 * u ** 3 + 1.4 * u ** 2;
};
const smooth = (t) => {
  const u = clamp01(t);
  return u * u * (3 - 2 * u);
};
const rnd = (seed, i) => {
  const v = Math.sin(seed * 9301 + i * 49.297) * 233280;
  return v - Math.floor(v);
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a))})`;
const onMob = (f, x, y) => (f.mob ? [x + (f.mob.x - f.x), y + (f.mob.y - (f.mob.air ?? 0)) - f.y] : [x, y]);

// Her colours: the ink, the shaft, the head, the fletching; the power shot's warm glow; the ribbon.
const SHAFT = '#fff3e0';
const HEAD = '#eef2fb';
const FLETCH = '#ff8fb0';
const FLETCH_DEEP = '#e8638e';
const GLOW = { core: hex('#ffffff'), mid: hex('#fff0c8'), body: hex('#ffb98a'), edge: hex('#e8789c') };

function glow(ctx, x, y, r, col, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a));
  g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function glowAlong(ctx, x, y, ang, rx, ry, col, a) {
  if (a <= 0 || rx <= 0 || ry <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(1, ry / rx);
  glow(ctx, 0, 0, rx, col, a);
  ctx.restore();
}
// A warm ball: white heart, cream, peach, a pink edge, soft outside.
function orb(ctx, x, y, r, a) {
  if (r <= 0.4 || a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(GLOW.core, a));
  g.addColorStop(0.35, rgba(GLOW.mid, a));
  g.addColorStop(0.75, rgba(GLOW.body, a * 0.85));
  g.addColorStop(1, rgba(GLOW.edge, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// An arrow, its head at (0, 0) pointing along +x, `L` long, `s` its size (1 the nocked arrow's).
// `fl` flutters the fletching (in flight). No ink line round it (2026-12-05, the player: "outline
// looks ugly"): each part shaded in its own colour, lit along its top, darker underneath.
function arrowShape(ctx, L, s, fl = 0) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // The shaft: a warm tan edge under a cream core, lit along its top.
  ctx.strokeStyle = '#d9a57c';
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.moveTo(-4 * s, 0);
  ctx.lineTo(-L, 0);
  ctx.stroke();
  ctx.strokeStyle = SHAFT;
  ctx.lineWidth = 1 * s;
  ctx.beginPath();
  ctx.moveTo(-4 * s, -0.4 * s);
  ctx.lineTo(-L, -0.4 * s);
  ctx.stroke();
  // The fletching: two round-tipped vanes swept back, pink, paler at their tips.
  for (const sd of [-1, 1]) {
    const w = (3.6 + fl * sd * 0.5) * s;
    const g = ctx.createLinearGradient(0, 0, 0, sd * w);
    g.addColorStop(0, FLETCH_DEEP);
    g.addColorStop(1, '#ffc4d6');
    ctx.beginPath();
    ctx.moveTo(-L + 9 * s, 0);
    ctx.quadraticCurveTo(-L + 4 * s, sd * w * 1.1, -L - 0.5 * s, sd * w);
    ctx.quadraticCurveTo(-L - 1.8 * s, sd * w * 0.5, -L + 1 * s, 0);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
  }
  // The head: a rounded silver leaf, lavender underneath, a bright light along its top.
  const hg = ctx.createLinearGradient(0, -3.4 * s, 0, 3.4 * s);
  hg.addColorStop(0, '#ffffff');
  hg.addColorStop(0.45, HEAD);
  hg.addColorStop(1, '#b4b2d6');
  ctx.beginPath();
  ctx.moveTo(2.4 * s, 0);
  ctx.quadraticCurveTo(-1 * s, -3.4 * s, -6 * s, -2.6 * s);
  ctx.quadraticCurveTo(-4.6 * s, 0, -6 * s, 2.6 * s);
  ctx.quadraticCurveTo(-1 * s, 3.4 * s, 2.4 * s, 0);
  ctx.closePath();
  ctx.fillStyle = hg;
  ctx.fill();
}

// A soft wake behind a shot: a teardrop of light tapering away from (x, y) along (bx, by), `L` long
// and `W` wide at its head, its colour fading out down its length, a bright core line inside it.
function wake(ctx, x, y, bx, by, L, W, cols, a) {
  if (L <= 1 || W <= 0 || a <= 0) return;
  const nx = -by;
  const ny = bx;
  const ex = x + bx * L;
  const ey = y + by * L;
  const g = ctx.createLinearGradient(x, y, ex, ey);
  g.addColorStop(0, rgba(cols[0], a));
  g.addColorStop(0.35, rgba(cols[1], a * 0.75));
  g.addColorStop(1, rgba(cols[2], 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x + nx * W * 0.5 - bx * W * 0.4, y + ny * W * 0.5 - by * W * 0.4);
  ctx.quadraticCurveTo(x + bx * L * 0.3 + nx * W, y + by * L * 0.3 + ny * W, ex, ey);
  ctx.quadraticCurveTo(x + bx * L * 0.3 - nx * W, y + by * L * 0.3 - ny * W, x - nx * W * 0.5 - bx * W * 0.4, y - ny * W * 0.5 - by * W * 0.4);
  ctx.quadraticCurveTo(x - bx * W * 0.9, y - by * W * 0.9, x + nx * W * 0.5 - bx * W * 0.4, y + ny * W * 0.5 - by * W * 0.4);
  ctx.closePath();
  ctx.fill();
  const c = ctx.createLinearGradient(x, y, x + bx * L * 0.7, y + by * L * 0.7);
  c.addColorStop(0, `rgba(255,255,255,${0.9 * a})`);
  c.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.strokeStyle = c;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1, W * 0.28);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + bx * L * 0.7, y + by * L * 0.7);
  ctx.stroke();
}

// A curly little feather drifting: a round-tipped leaf with a soft curl, rocking as it falls.
function feather(ctx, x, y, s, ang, col, a) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp01(a);
  ctx.translate(x, y);
  ctx.rotate(ang);
  const g = ctx.createLinearGradient(0, -3 * s, 0, 3 * s);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.5, col);
  g.addColorStop(1, '#f7a8c2');
  ctx.beginPath();
  ctx.moveTo(-5 * s, 0);
  ctx.bezierCurveTo(-2 * s, -3.2 * s, 3 * s, -3 * s, 5.4 * s, -0.4 * s);
  ctx.bezierCurveTo(3 * s, 2.4 * s, -2 * s, 2.6 * s, -5 * s, 0);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,120,156,0.55)';
  ctx.lineWidth = 0.6 * s;
  ctx.beginPath();
  ctx.moveTo(-5.6 * s, 0.4 * s);
  ctx.quadraticCurveTo(0, -0.4 * s, 4.4 * s, -0.3 * s);
  ctx.stroke();
  ctx.restore();
}

// A soft puff: a little cloud ball, cream at its heart, pink at its soft edge (no outline: an inked
// ring read as a bubble).
function puff(ctx, x, y, r, a) {
  if (r <= 0.4 || a <= 0) return;
  const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, 0, x, y, r);
  g.addColorStop(0, rgba(hex('#fffaf0'), a));
  g.addColorStop(0.6, rgba(hex('#ffe0ea'), a * 0.9));
  g.addColorStop(1, rgba(hex('#ffb0c8'), 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
// A round pop: a warm flash in the middle, soft puffs blooming out a little and melting away.
function pop(ctx, x, y, p, seed, k) {
  const fl = 1 - smooth(p / 0.3);
  glow(ctx, x, y, 20 * k * (0.6 + 0.5 * easeOut(p / 0.2)), GLOW.mid, 0.85 * fl);
  orb(ctx, x, y, 8 * k * easeOutBack(p / 0.12) * (1 - smooth((p - 0.08) / 0.35)), 1);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + seed * 6;
    const d = (6 + 12 * easeOut(p / 0.45)) * k * (0.85 + 0.3 * rnd(seed, i));
    const r = (5.5 - 2.5 * smooth(p / 0.6)) * k * (0.8 + 0.4 * rnd(seed, i + 9));
    puff(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, r, 1 - smooth((p - 0.15) / 0.45));
  }
}

// ---------- In flight ----------
export function drawArcherShot(ctx, f, x, y, dir, cam) {
  if (f.shot !== 'qvarrow' && f.shot !== 'qvbig' && f.shot !== 'qvsplit') return false;
  const t = Math.max(0, f.t);
  const ang = Math.atan2((f.ty ?? f.y) - f.y, (f.tx ?? f.x + dir) - f.x);
  const seed = f.seed ?? Math.abs(f.x * 0.013 + f.y * 0.007) % 1;
  const bx = -Math.cos(ang);
  const by = -Math.sin(ang);
  const from = Math.hypot(x - (f.x - cam.x), y - (f.y - cam.y));
  if (f.shot === 'qvsplit') {
    // The split arrow (the air string's finisher): the three leave the bow as one, a little bigger
    // than a quick shot, and a soft round puff pops where they part, each fanning on with its own wake.
    const S = 1.4;
    const tail = 22 * S;
    const L = Math.min(48, from) * easeOut(t / 0.08);
    wake(ctx, x + bx * tail * 0.7, y + by * tail * 0.7, bx, by, L, 4.5, [hex('#fff6ea'), hex('#ffd2b4'), hex('#ffb0c8')], 0.85);
    const part = smooth((t - 0.04) / 0.05) * (1 - smooth((t - 0.1) / 0.12));
    if (part > 0) {
      glow(ctx, x + bx * 30, y + by * 30, 16, GLOW.mid, 0.5 * part);
      puff(ctx, x + bx * 30, y + by * 30, 7 * part, part);
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    arrowShape(ctx, tail, S, Math.sin(t * 60));
    ctx.restore();
    return true;
  }
  if (f.shot === 'qvarrow') {
    // A quick, clean arrow and a short soft wake of pink light behind it (never back past the bow).
    const S = 1.25;
    const tail = 22 * S;
    const L = Math.min(56, from) * easeOut(t / 0.08);
    wake(ctx, x + bx * tail * 0.7, y + by * tail * 0.7, bx, by, L, 4, [hex('#fff4f8'), hex('#ffc6d8'), hex('#ffb0c8')], 0.85);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    arrowShape(ctx, tail, S, Math.sin(t * 60));
    ctx.restore();
    return true;
  }
  // The power shot: a big arrow glowing warm at its head, riding a long tapering wake of light,
  // gold at the arrow fading through peach to pink, with a few soft motes of light shed off it.
  const grow = easeOutBack(t / 0.1);
  const S = 2.1 * grow;
  const tail = 22 * S;
  const L = Math.min(170, from) * easeOut(t / 0.12);
  wake(ctx, x + bx * tail * 0.5, y + by * tail * 0.5, bx, by, L + tail * 0.3, 11 * grow, [GLOW.mid, GLOW.body, GLOW.edge], 0.9);
  for (let i = 0; i < 4; i++) {
    const q = (t * 3 + i / 4) % 1;
    const d = tail + q * Math.max(0, L - tail);
    const side = (rnd(seed, i) - 0.5) * 14 * q;
    glow(ctx, x + bx * d - by * side, y + by * d + bx * side, 4 + 2 * (1 - q), GLOW.mid, 0.7 * (1 - q) * smooth(q / 0.15));
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  glow(ctx, 0, 0, 14 * grow, GLOW.mid, 0.7);
  arrowShape(ctx, tail, S, Math.sin(t * 40));
  orb(ctx, 1 * S, 0, 5 * grow, 0.9);
  ctx.restore();
  return true;
}

// ---------- Landing, the charge, the loose ----------
export function drawArcherFx(ctx, f, x, y, p) {
  const dir = f.dir || 1;
  const seed = f.seed ?? 0.5;
  switch (f.kind) {
    case 'qvhit': {
      // A quick arrow landing: a small round pop on it, and a feather knocked loose.
      const [mx, my] = onMob(f, x, y);
      const cy = my - (f.h ?? 40) * 0.5;
      pop(ctx, mx - dir * 4, cy, p, seed, f.crit ? 0.9 : 0.7);
      const fp = smooth((p - 0.1) / 0.9);
      feather(ctx, mx - dir * (6 + 14 * fp), cy - 6 + 22 * fp + 4 * Math.sin(fp * 9), 0.8, Math.sin(fp * 9) * 0.7, '#ffe4ee', 1 - smooth((p - 0.6) / 0.4));
      return true;
    }
    case 'qvhitbig': {
      // The power shot running through one: a bigger pop, a puff ring, feathers flung up and drifting.
      const [mx, my] = onMob(f, x, y);
      const cy = my - (f.h ?? 40) * 0.5;
      pop(ctx, mx, cy, p, seed, 1.25);
      for (let i = 0; i < 4; i++) {
        const fp = easeOut(p / 0.5);
        const fall = smooth((p - 0.3) / 0.7);
        const a = -Math.PI / 2 + (i - 1.5) * 0.7 + (rnd(seed, i) - 0.5) * 0.3;
        const d = 30 * fp;
        feather(ctx, mx + Math.cos(a) * d + dir * 6 * fall, cy + Math.sin(a) * d + 26 * fall + 3 * Math.sin(p * 14 + i), 1, Math.sin(p * 10 + i * 2) * 0.8, i % 2 ? '#ffe4ee' : '#fff4dc', 1 - smooth((p - 0.55) / 0.45));
      }
      return true;
    }
    case 'qvbounce': {
      // The bounce arrow: snapped down from the bow into the floor just short of them, it boings off
      // the ground in a little round puff and flies up through them, on up and away, fading.
      const u = p * (f.dur ?? 0.6);
      const T1 = (f.wait ?? 0.19) * 0.48;
      const T2 = (f.wait ?? 0.19) - T1;
      const ox = x + ((f.ox ?? f.x) - f.x);
      const oy = y + ((f.oy ?? f.y - 20) - f.y);
      const bxp = x - dir * 34;
      const at = (v) => {
        if (v < T1) {
          const k = v / T1;
          return [ox + (bxp - ox) * k, oy + (y - oy) * k * k * 0.3 + (y - oy) * k * 0.7];
        }
        // (Up off the floor in a curve: fast out of the bounce, slowing as it climbs; through their
        // middle as the hit lands, on up past them after.)
        const k = Math.min(1.7, (v - T1) / T2);
        return [bxp + dir * (34 + 20 * k), y - 30 * k - 110 * Math.max(0, k - 1) ** 1.2];
      };
      const end = T1 + T2 * 1.7;
      if (u < end) {
        const [ax, ay] = at(u);
        const [px, py] = at(Math.max(0, u - 0.012));
        const ang = Math.atan2(ay - py, ax - px);
        const fade = 1 - smooth((u - T1 - T2) / (T2 * 0.7));
        const bx = -Math.cos(ang);
        const by = -Math.sin(ang);
        ctx.save();
        ctx.globalAlpha *= Math.max(0, fade);
        wake(ctx, ax + bx * 19, ay + by * 19, bx, by, Math.min(44, 10 + u * 300), 4, [hex('#fff4f8'), hex('#ffc6d8'), hex('#ffb0c8')], 0.85);
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(ang);
        arrowShape(ctx, 27, 1.25, Math.sin(u * 60));
        ctx.restore();
        ctx.restore();
      }
      // The bounce: a round puff squashed flat on the floor, and two little rings of air.
      const b = (u - T1) / 0.35;
      if (b > 0 && b < 1) {
        const k = easeOutBack(b / 0.25) * (1 - smooth((b - 0.3) / 0.7));
        ctx.save();
        ctx.translate(bxp, y - 2);
        ctx.scale(1.6, 0.6);
        glow(ctx, 0, 0, 14, GLOW.mid, 0.6 * k);
        puff(ctx, 0, 0, 8 * k, k);
        ctx.restore();
        for (const sd of [-1, 1]) puff(ctx, bxp + sd * (8 + 16 * easeOut(b)), y - 3 - 3 * easeOut(b), 4.5 * (1 - smooth(b)), 1 - smooth((b - 0.2) / 0.6));
      }
      return true;
    }
    case 'qvloose': {
      // The power shot leaving the bow: a warm round puff off the bow and a soft ring of air.
      const fl = 1 - smooth(p / 0.3);
      glow(ctx, x + dir * 10, y, 20 * easeOut(p / 0.2), GLOW.mid, 0.7 * fl);
      orb(ctx, x + dir * 8, y, 6 * easeOutBack(p / 0.1) * (1 - smooth((p - 0.05) / 0.25)), 1);
      for (let i = 0; i < 4; i++) {
        const a = Math.PI + (i - 1.5) * 0.6;
        const d = 8 + 12 * easeOut(p / 0.5);
        puff(ctx, x + dir * (4 - Math.cos(a) * d), y + Math.sin(a) * d * 0.7, 5 - 2 * smooth(p / 0.6), 1 - smooth((p - 0.1) / 0.45));
      }
      return true;
    }
    case 'qvbombarrow': {
      // The bomb arrow: in flight, tumbling a touch round its arc, its fuse fizzing; stuck, the shaft
      // boings to a stop and the bomb swells and blinks faster and faster as the fuse burns down.
      const t = f.t;
      const k = f.fuse ?? 0;
      const since = f.stuck ? (f.stuckT ??= t) : null;
      const wob = since != null ? Math.sin((t - since) * 38) * Math.exp(-(t - since) * 7) * 0.32 : 0;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((f.ang ?? 0) + wob);
      // (Its wake never reaches back past where it left the bow.)
      if (since == null) wake(ctx, -26, 0, -1, 0, Math.min(40, Math.abs(f.x - (f.ox ?? f.x))), 3.5, [hex('#fff4f8'), hex('#ffc6d8'), hex('#ffb0c8')], 0.7);
      arrowShape(ctx, 28, 1.25, since == null ? Math.sin(t * 50) : 0);
      ctx.restore();
      bombBall(ctx, x + Math.cos((f.ang ?? 0) + wob) * 2.5, y + Math.sin((f.ang ?? 0) + wob) * 2.5, 6.4, { fuse: k, t, dir });
      return true;
    }
    case 'qvrain': {
      // Arrow Rain: the one arrow climbing steep from her bow, slowing, to burst high over the spot in
      // a round puff; a soft little cloud stays there, bobbing, and arrows rain down out of it over
      // the whole stretch, each landing with a tiny puff and standing in the floor a moment, fading.
      const u = p * (f.dur ?? 2.5);
      const U = RAIN.up;
      const F = RAIN.fall;
      const SH = RAIN.shower;
      const w = f.w ?? RAIN.width;
      const ox = x + (f.ox - f.x);
      const oy = y + (f.oy - f.y);
      const bx = x - dir * 10;
      const by = y + (f.top - f.y);
      if (u < U) {
        // (Off the bow along its aim, then swooping up steeper to the burst: a trick arrow.)
        const k = easeOut(u / U);
        const d = Math.hypot(bx - ox, by - oy);
        const cx = ox + dir * Math.cos(0.47) * d * 0.45;
        const cy = oy - Math.sin(0.47) * d * 0.45;
        const at = (v) => [(1 - v) ** 2 * ox + 2 * (1 - v) * v * cx + v * v * bx, (1 - v) ** 2 * oy + 2 * (1 - v) * v * cy + v * v * by];
        const [ax, ay] = at(k);
        const [px, py] = at(Math.max(0, k - 0.03));
        const ang = Math.atan2(ay - py, ax - px);
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(ang);
        wake(ctx, -24, 0, -1, 0, Math.min(46, Math.hypot(ax - ox, ay - oy) - 20), 3.5, [hex('#fff4f8'), hex('#ffc6d8'), hex('#ffb0c8')], 0.8);
        arrowShape(ctx, 28, 1.25, Math.sin(u * 50));
        ctx.restore();
      }
      // The burst, and the little cloud it leaves.
      const pb = (u - U) / 0.5;
      if (pb >= 0 && pb < 1) pop(ctx, bx, by, pb, seed, 1.5);
      const cl = smooth((u - U) / 0.2) * (1 - smooth((u - U - F - SH + 0.1) / 0.4));
      if (cl > 0) {
        // A round little cloud: a flat-bottomed row of puffs under a domed top of bigger ones.
        const g = easeOutBack(Math.min(1, (u - U) / 0.25));
        const bob = Math.sin(u * 2.4) * 1.5;
        glow(ctx, bx, by - 4, w * 0.4 * g, GLOW.mid, 0.25 * cl);
        const top = [[-0.2, -9, 11], [0.04, -13, 13], [0.24, -8, 10]];
        for (const [fx2, dy, r] of top) puff(ctx, bx + fx2 * w * 0.55, by + dy + bob, r * g, 0.95 * cl);
        for (let i = 0; i < 7; i++) {
          const k = i / 6;
          const r = (6 + 4 * Math.sin(Math.PI * k) + 1.5 * rnd(seed, i + 40)) * g;
          puff(ctx, bx + (k - 0.5) * w * 0.55, by - 2 * Math.sin(Math.PI * k) + Math.sin(u * 3 + i * 1.7) * 0.8 + bob, r, 0.95 * cl);
        }
      }
      // The shower.
      const n = RAIN.arrows;
      for (let i = 0; i < n; i++) {
        const ts = U + 0.04 + (i / n) * SH * 0.95 + rnd(seed, i) * 0.06;
        const v = u - ts;
        if (v < 0 || v > F + 0.4) continue;
        const x0 = bx + (rnd(seed, i + 100) - 0.5) * w * 0.5;
        const x1 = x + (rnd(seed, i + 200) - 0.5) * w;
        const y0 = by + 6;
        const ang = Math.atan2(y - y0, x1 - x0);
        if (v < F) {
          const k = (v / F) ** 1.6;
          const ax = x0 + (x1 - x0) * k;
          const ay = y0 + (y - y0) * k;
          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(ang);
          wake(ctx, -20, 0, -1, 0, Math.min(26, (ay - y0) * 0.5), 2.6, [hex('#fff4f8'), hex('#ffc6d8'), hex('#ffb0c8')], 0.6);
          arrowShape(ctx, 22, 0.95, Math.sin(v * 60 + i));
          ctx.restore();
        } else {
          // Landed: standing in the floor, head buried, a little wobble, fading; a tiny puff.
          const lv = (v - F) / 0.4;
          const wob = Math.sin(lv * 30) * Math.exp(-lv * 6) * 0.25;
          ctx.save();
          ctx.globalAlpha *= 1 - smooth((lv - 0.4) / 0.6);
          ctx.translate(x1, y + 3);
          ctx.rotate(ang + wob);
          arrowShape(ctx, 22, 0.95, 0);
          ctx.restore();
          if (lv < 0.5) for (const sd of [-1, 1]) puff(ctx, x1 + sd * (3 + 8 * easeOut(lv / 0.5)), y - 2 - 3 * easeOut(lv / 0.5), 3 * (1 - smooth(lv / 0.5)), 1 - smooth(lv / 0.5));
        }
      }
      return true;
    }
    case 'qvgrapple': {
      // Grapple Arrow: the rope arrow flying out, a soft rope paying out behind it in a whip of waves;
      // it bites with a sparkle; the rope sags a moment, then snaps taut as she yanks and stays a
      // straight line to her hand as she's reeled in; when it lets go the rope whips back to the
      // arrow and both melt away.
      const t = f.t;
      const k = easeOut(f.k ?? 0);
      const hx = x + (f.hx - f.x);
      const hy = y + (f.hy - f.y);
      const ox = x + (f.ox - f.x);
      const oy = y + (f.oy - f.y);
      const ang = Math.atan2(y - oy, x - ox);
      const ax = ox + (x - ox) * k;
      const ay = oy + (y - oy) * k;
      const cut = f.cut != null ? (t - f.cut) / 0.35 : -1;
      const fade = cut < 0 ? 1 : 1 - smooth(cut);
      if (fade <= 0) return true;
      ctx.save();
      ctx.globalAlpha *= fade;
      // The rope: from her hand (or, cut, whipping in to the arrow) to the arrow's tail.
      const tx = ax - Math.cos(ang) * 26;
      const ty = ay - Math.sin(ang) * 26;
      const fx0 = cut < 0 ? hx : hx + (tx - hx) * easeOut(cut / 0.6);
      const fy0 = cut < 0 ? hy : hy + (ty - hy) * easeOut(cut / 0.6);
      f.stuckT ??= f.stuck ? t : undefined;
      const since = f.stuckT != null ? t - f.stuckT : 0;
      const sag = f.taut ? 0 : f.stuck ? 16 * smooth(since / 0.06) : 6 * k;
      const wave = f.taut ? 1.5 * Math.exp(-(t - (f.stuckT ?? t) - 0.06) * 14) * Math.sin(t * 70) : f.stuck ? 3 * Math.exp(-since * 10) : 5 * (1 - k);
      const len = Math.hypot(tx - fx0, ty - fy0) || 1;
      const nx = -(ty - fy0) / len;
      const ny = (tx - fx0) / len;
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const env = Math.sin(Math.PI * u);
        const wv = wave * Math.sin(u * Math.PI * 3 - t * 32) * env;
        pts.push([fx0 + (tx - fx0) * u + nx * wv, fy0 + (ty - fy0) * u + ny * wv + sag * env]);
      }
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const [col, wd, dy] of [['#c48a5a', 2.6, 0], ['#ffe9cf', 1, -0.5]]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = wd;
        ctx.beginPath();
        pts.forEach(([px2, py2], i) => (i ? ctx.lineTo(px2, py2 + dy) : ctx.moveTo(px2, py2 + dy)));
        ctx.stroke();
      }
      // The arrow, a little gold ring at its tail where the rope ties on.
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(ang);
      if (!f.stuck) wake(ctx, -24, 0, -1, 0, Math.min(30, Math.hypot(ax - ox, ay - oy) - 20), 3, [hex('#fff4f8'), hex('#ffc6d8'), hex('#ffb0c8')], 0.7);
      arrowShape(ctx, 26, 1.25, f.stuck ? 0 : Math.sin(t * 50));
      ctx.strokeStyle = '#f2c46a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-27, 0, 2.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // The bite: a little sparkle of light and two puffs where it holds.
      if (f.stuck && since < 0.4) {
        const b = since / 0.4;
        glow(ctx, ax, ay, 14 * easeOut(b / 0.3), GLOW.mid, 0.8 * (1 - smooth(b)));
        for (const sd of [-1, 1]) puff(ctx, ax + Math.cos(ang + sd * 1.9) * (4 + 9 * easeOut(b)), ay + Math.sin(ang + sd * 1.9) * (4 + 9 * easeOut(b)), 3.6 * (1 - smooth(b)), 1 - smooth(b));
      }
      ctx.restore();
      return true;
    }
    case 'qvgrapplepop': {
      // The rope letting go: the arrow pops away in a little round puff and a feather drifts off.
      pop(ctx, x, y, p, seed, 0.8);
      const fp = smooth((p - 0.1) / 0.9);
      feather(ctx, x + dir * (4 + 12 * fp), y - 4 + 20 * fp + 3 * Math.sin(fp * 9), 0.8, Math.sin(fp * 9) * 0.7, '#ffe4ee', 1 - smooth((p - 0.6) / 0.4));
      return true;
    }
    case 'qvballoonarrow': {
      // The balloon arrow in flight: a quick arrow, its flat little balloon flapping along behind.
      const t = f.t;
      const sd = dir < 0 ? Math.PI : 0;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sd);
      wake(ctx, -24, 0, -1, 0, Math.min(40, Math.abs(f.x - (f.ox ?? f.x))), 3, [hex('#fff4f8'), hex('#ffc6d8'), hex('#ffb0c8')], 0.6);
      arrowShape(ctx, 26, 1.25, Math.sin(t * 50));
      ctx.restore();
      const col = balloonColor(seed);
      const flap = Math.sin(t * 40);
      ctx.save();
      ctx.translate(x - dir * 30, y - 2);
      ctx.scale(dir, 1);
      ctx.rotate(-0.25 + 0.2 * flap);
      ctx.fillStyle = col.body;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-5, -4 - flap, -11, -1);
      ctx.quadraticCurveTo(-6, 3 + flap, 0, 0);
      ctx.fill();
      ctx.restore();
      return true;
    }
    case 'qvballoon': {
      // A balloon carrying a monster: the arrow stuck in it, a curly string up to a glossy round
      // balloon puffing up (wobbling as it fills), tugging, bobbing as they float, going a little soft
      // before it pops. Too heavy (a boss), it just swells and strains, trembling.
      const e = f.e ?? 0;
      const B = BALLOON;
      const [, my] = onMob(f, x, y);
      const ax = x + ((f.sx ?? f.x) - f.x);
      const ay = y + ((f.sy ?? f.y) - f.y);
      // The arrow, head buried in it.
      ctx.save();
      ctx.translate(ax + dir * 8, ay);
      ctx.rotate(dir < 0 ? Math.PI : 0);
      arrowShape(ctx, 24, 1.1, 0);
      ctx.restore();
      const fill = easeOutBack(e / B.inflate);
      const soft2 = smooth((e - B.inflate - B.rise) / B.float);
      const strain = f.bl?.heavy ? smooth((e - B.inflate) / 0.6) : 0;
      const R = (4 + 16 * fill) * (1 - 0.18 * soft2) * (1 + 0.15 * strain) + Math.sin(e * 60) * 0.6 * strain;
      const wob = Math.sin(e * 26) * Math.exp(-Math.max(0, e - B.inflate * 0.6) * 6);
      const sway = Math.sin(e * 2.6 + seed * 6) * 5 + dir * -4;
      const top = my - (f.h ?? 30);
      const bx = ax - dir * 16 + sway;
      const by = Math.min(ay - 30, top - 10) - R * 1.1 - 6 * fill;
      // The string: from the arrow's tail, curling up to the knot.
      const tx = ax - dir * 14;
      ctx.strokeStyle = '#c99aa6';
      ctx.lineWidth = 1.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, ay);
      ctx.bezierCurveTo(tx - dir * 6 + Math.sin(e * 5) * 3, ay - (ay - by) * 0.35, bx + Math.sin(e * 4 + 1) * 4, by + R * 1.1 + (ay - by) * 0.2, bx, by + R * 1.12 + 2);
      ctx.stroke();
      drawBalloon(ctx, bx, by, R * (1 + 0.12 * wob), R * (1.12 - 0.1 * wob), balloonColor(seed), sway * 0.012, soft2);
      return true;
    }
    case 'qvballoonpop': {
      // POP: a round pop where it was, bits of rubber curling away, confetti, and the string
      // fluttering down.
      const col = balloonColor(seed);
      pop(ctx, x, y, p, seed, 1);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + seed * 4;
        const d = 22 * easeOut(p / 0.4);
        const al = 1 - smooth((p - 0.3) / 0.5);
        if (al <= 0) continue;
        ctx.save();
        ctx.globalAlpha *= al;
        ctx.translate(x + Math.cos(a) * d, y + Math.sin(a) * d + 30 * smooth(p));
        ctx.rotate(a + p * 6);
        ctx.fillStyle = i % 2 ? col.body : col.light;
        ctx.beginPath();
        ctx.ellipse(0, 0, 3.4, 1.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      const fp = smooth(p);
      ctx.save();
      ctx.globalAlpha *= 1 - smooth((p - 0.6) / 0.4);
      ctx.strokeStyle = '#c99aa6';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let j = 0; j <= 8; j++) {
        const u = j / 8;
        const px2 = x + Math.sin(u * 5 + p * 14) * 4 * u;
        const py2 = y + 4 + 40 * fp + u * 22;
        if (j) ctx.lineTo(px2, py2);
        else ctx.moveTo(px2, py2);
      }
      ctx.stroke();
      ctx.restore();
      return true;
    }
    case 'qvballoonaway': {
      // A balloon with nothing to carry floating off up and away, its arrow dangling, fading.
      const u = p * (f.dur ?? 2);
      const k = easeOutBack(Math.min(1, u / 0.22));
      const bx = x + dir * 10 * u + Math.sin(u * 3) * 6;
      const by = y - 30 - 60 * u * u - 20 * u;
      ctx.save();
      ctx.globalAlpha *= 1 - smooth((p - 0.55) / 0.45);
      ctx.strokeStyle = '#c99aa6';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(bx, by + 15 * k);
      ctx.quadraticCurveTo(bx + Math.sin(u * 5) * 5, by + 28, bx, by + 36);
      ctx.stroke();
      ctx.save();
      ctx.translate(bx, by + 36);
      ctx.rotate(Math.PI / 2 + Math.sin(u * 4) * 0.3);
      arrowShape(ctx, 22, 1, 0);
      ctx.restore();
      drawBalloon(ctx, bx, by, 13 * k, 14.5 * k, balloonColor(seed), Math.sin(u * 3) * 0.1, 0);
      ctx.restore();
      return true;
    }
    case 'qvricochet': {
      // The ricochet arrow: a quick arrow with a round pink rubber ball for a tip, the ball squashing
      // flat for a beat at every bonk; a short wake behind it in flight and on each hop; spent, it
      // boings along the floor, lies still and fades.
      const t = f.t;
      const ang = f.ang ?? (dir < 0 ? Math.PI : 0);
      const fade = f.rest >= 0 ? 1 - smooth((t - f.rest) / 0.4) : 1;
      const since = f.bonk >= 0 ? t - f.bonk : 9;
      const squish = since < 0.16 ? Math.sin((since / 0.16) * Math.PI) * Math.exp(-since * 8) : 0;
      ctx.save();
      ctx.globalAlpha *= Math.max(0, fade);
      ctx.translate(x, y);
      ctx.rotate(ang);
      if (f.stage === 'fly') wake(ctx, -24, 0, -1, 0, Math.min(40, 0.6 * Math.abs(f.x - (f.ox ?? f.x))), 3, [hex('#fff4f8'), hex('#ffc6d8'), hex('#ffb0c8')], 0.6);
      else if (f.stage === 'hop') wake(ctx, -24, 0, -1, 0, Math.min(26, 8 + (t - Math.max(0, f.bonk)) * 200), 2.6, [hex('#fff4f8'), hex('#ffc6d8'), hex('#ffb0c8')], 0.5);
      arrowShape(ctx, 26, 1.25, f.rest >= 0 ? 0 : Math.sin(t * 50));
      rubberBall(ctx, 3.4, 0, 4.2, squish);
      ctx.restore();
      return true;
    }
    case 'qvricochetping': {
      // A bonk: a soft round pop, and a chubby round star that bounces up out of it, spinning a
      // little, each bonk in the string its own sweet colour, fading as it drifts up.
      const col = PING_COLS[((f.n ?? 1) - 1) % PING_COLS.length];
      pop(ctx, x, y, p, seed, 0.6);
      const up = easeOut(p / 0.5);
      const k = easeOutBack(p / 0.18) * (1 - smooth((p - 0.55) / 0.45));
      if (k > 0) chubbyStar(ctx, x - dir * 4 * up, y - 10 - 16 * up, 6.5 * k, (rnd(seed, 1) - 0.5) * 0.6 + dir * p * 1.4, col);
      return true;
    }
    case 'qvfliparrow': {
      // One of the Backflip Shot's three: a quick arrow and a short soft wake (never back past where it
      // left her); stuck in the floor, it quivers a beat and fades.
      const t = f.t;
      const since = f.stuck >= 0 ? t - f.stuck : -1;
      const fade = since >= 0 ? 1 - smooth(since / 0.35) : 1;
      const wob = since >= 0 ? Math.sin(since * 40) * Math.exp(-since * 9) * 0.25 : 0;
      ctx.save();
      ctx.globalAlpha *= Math.max(0, fade);
      ctx.translate(x, y);
      ctx.rotate((f.ang ?? 0) + wob);
      if (since < 0) wake(ctx, -22, 0, -1, 0, Math.min(36, 0.6 * Math.hypot(f.x - (f.ox ?? f.x), f.y - (f.oy ?? f.y))), 3, [hex('#fff4f8'), hex('#ffc6d8'), hex('#ffb0c8')], 0.6);
      arrowShape(ctx, 24, 1.15, since < 0 ? Math.sin(t * 50) : 0);
      ctx.restore();
      return true;
    }
    case 'qvflippuff': {
      // The loose at the top of the flip: a soft round puff off the bow and a little ring of air.
      const fl = 1 - smooth(p / 0.3);
      glow(ctx, x, y, 16 * easeOut(p / 0.2), GLOW.mid, 0.6 * fl);
      orb(ctx, x, y, 5 * easeOutBack(p / 0.1) * (1 - smooth((p - 0.05) / 0.25)), 1);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + seed * 6;
        const d = 6 + 12 * easeOut(p / 0.5);
        puff(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 4.5 - 2 * smooth(p / 0.6), 1 - smooth((p - 0.1) / 0.45));
      }
      return true;
    }
    case 'qvbombthunk': {
      // It sticks: a little round puff of dust and air where it bites in.
      const fl = 1 - smooth((p - 0.1) / 0.6);
      for (const sd of [-1, 1]) puff(ctx, x + sd * (4 + 10 * easeOut(p / 0.5)), y - 2 - 6 * easeOut(p / 0.5), 4 * (1 - smooth(p)), fl);
      glow(ctx, x, y, 10 * easeOut(p / 0.2), GLOW.mid, 0.5 * fl);
      return true;
    }
    case 'qvbombpop': {
      // POP: a white flash and a round cloud blooming out (cream, peach, pink), a soft ring of air
      // rolling out to the edge of its reach, curly ribbons and round confetti flung up and drifting
      // down, the cloud lifting and melting away. No spikes: everything round.
      const r = f.r ?? 90;
      const k = r / 90;
      const fl = 1 - smooth(p / 0.18);
      glow(ctx, x, y, r * 0.9 * (0.5 + 0.5 * easeOut(p / 0.12)), GLOW.core, 0.9 * fl);
      glow(ctx, x, y, r * 1.05 * easeOut(p / 0.2), GLOW.mid, 0.55 * (1 - smooth(p / 0.4)));
      // The ring of air.
      const rp = easeOut(p / 0.35);
      if (p < 0.5) {
        ctx.save();
        ctx.strokeStyle = `rgba(255,240,220,${0.7 * (1 - smooth(p / 0.45))})`;
        ctx.lineWidth = 6 * (1 - rp) + 1.5;
        ctx.beginPath();
        ctx.ellipse(x, y, r * rp, r * 0.7 * rp, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      // The cloud: a round bunch of puffs, bloomed out quick, see-through enough that the ones in
      // it still show, rising a little and melting from the edge in (the heart last, never a hole).
      const lift = 14 * k * smooth((p - 0.15) / 0.85);
      const n = 8;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + seed * 5;
        const grow = easeOutBack(p / (0.14 + 0.04 * rnd(seed, i)));
        const d = r * (0.18 + 0.2 * easeOut(p / 0.35)) * (0.85 + 0.3 * rnd(seed, i + 3));
        const pr = r * (0.15 + 0.05 * rnd(seed, i + 7)) * grow * (1 - 0.45 * smooth((p - 0.2) / 0.6));
        const fade = 0.7 * (1 - smooth((p - 0.18 - 0.08 * rnd(seed, i + 11)) / 0.4));
        puff(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 - lift * (1.1 - Math.sin(a) * 0.3), pr, fade);
      }
      orb(ctx, x, y - lift, r * 0.26 * easeOutBack(p / 0.1) * (1 - smooth((p - 0.06) / 0.3)), 1);
      puff(ctx, x, y - lift, r * 0.24 * easeOutBack(p / 0.16) * (1 - 0.4 * smooth(p / 0.8)), 0.75 * (1 - smooth((p - 0.3) / 0.45)));
      // Confetti and ribbons flung up, tumbling down.
      const cols = ['#ff8fb0', '#ffd27a', '#9fd8ff', '#c6a8ff', '#ffffff'];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (rnd(seed, i + 20) - 0.5) * 2.6;
        const sp = r * (0.7 + 0.6 * rnd(seed, i + 30));
        const u = p * 1.1;
        const cx = x + Math.cos(a) * sp * easeOut(u / 0.5) + Math.sin(u * 8 + i) * 4;
        const cy = y + Math.sin(a) * sp * easeOut(u / 0.5) + 70 * k * smooth((u - 0.3) / 0.7);
        const al = smooth(p / 0.06) * (1 - smooth((p - 0.65) / 0.35));
        if (al <= 0) continue;
        ctx.save();
        ctx.globalAlpha *= al;
        ctx.fillStyle = cols[i % cols.length];
        if (i % 3 === 0) {
          // A curly ribbon.
          ctx.strokeStyle = cols[i % cols.length];
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          for (let j = 0; j <= 6; j++) {
            const w = j / 6;
            const px2 = cx - 7 + 14 * w;
            const py2 = cy + Math.sin(w * 6 + u * 14 + i) * 3;
            if (j) ctx.lineTo(px2, py2);
            else ctx.moveTo(px2, py2);
          }
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.ellipse(cx, cy, 2.6, 2.6 * Math.abs(Math.cos(u * 10 + i)) + 0.6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      // Two feathers off the arrow, drifting.
      for (let i = 0; i < 2; i++) {
        const fp = easeOut(p / 0.4);
        const fall = smooth((p - 0.25) / 0.75);
        feather(ctx, x + (i ? 1 : -1) * (14 + 26 * fp) * k, y - 40 * k * fp + 50 * k * fall + 3 * Math.sin(p * 12 + i), 1.1, Math.sin(p * 9 + i * 2) * 0.8, i ? '#ffe4ee' : '#fff4dc', 1 - smooth((p - 0.6) / 0.4));
      }
      return true;
    }
    default:
      return false;
  }
}

// The power shot's arrowhead gathering light through the long draw (world/melee.js `tip`, drawn at
// the arrowhead as posed: render/effects.js drawTip), flaring as it goes.
export function drawArcherCharge(ctx, x, y, f, u) {
  const c = smooth((u - f.from) / Math.max(0.05, f.to - f.from)) * smooth((u - f.from + 0.08) / 0.08);
  const flare = u >= f.to ? 1 - smooth((u - f.to) / 0.18) : 0;
  const k = u < f.to ? c : flare;
  if (k <= 0) return;
  const seed = f.seed ?? 0.5;
  glow(ctx, x, y, 10 + 18 * k, GLOW.mid, 0.55 * k);
  orb(ctx, x, y, 3 + 5 * k, k);
  if (u < f.to) {
    // Soft motes of light drifting in to it.
    for (let i = 0; i < 6; i++) {
      const q = (u * 2.2 + i / 6 + rnd(seed, i) * 0.1) % 1;
      const r = 30 * (1 - q) + 3;
      const a = i * 1.05 + q * 2.6;
      glow(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, 3 + 1.5 * (1 - q), GLOW.body, 0.75 * c * Math.sin(q * Math.PI));
    }
  }
}

// The bomb on her trick arrow (world/bomb.js; on the string, render/hero.js drawString): a round
// plum ball with a big cream shine, a little gold cap and a curly fuse with a fizzing spark at its
// end. `fuse` (0-1) the fuse burning down once it's stuck: shorter, the bomb swelling with little
// breaths and blinking rosy, faster and faster.
export function bombBall(ctx, x, y, r, { fuse = 0, t = 0, dir = 1, scale = 1 } = {}) {
  const beat = fuse > 0 ? Math.sin(t * (10 + 40 * fuse * fuse)) : 0;
  const swell = 1 + 0.18 * fuse + 0.06 * fuse * beat;
  const R = r * swell * scale;
  ctx.save();
  // The fuse: out of the cap, a soft curl, shorter as it burns.
  const len = (9 - 6 * fuse) * scale;
  const cx = x - dir * R * 0.35;
  const cy = y - R * 0.85;
  const ex = cx - dir * len * 0.5;
  const ey = cy - len * 0.8 + Math.sin(t * 9) * 0.6;
  ctx.strokeStyle = '#b98a62';
  ctx.lineWidth = 1.6 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.quadraticCurveTo(cx + dir * len * 0.3, cy - len * 0.6, ex, ey);
  ctx.stroke();
  // The ball.
  const g = ctx.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R);
  g.addColorStop(0, '#9c8bd0');
  g.addColorStop(0.55, '#6a58a3');
  g.addColorStop(1, '#4b3d7c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.fill();
  // Blinking rosy as it gets ready to go.
  const blink = fuse > 0 ? Math.max(0, beat) * (0.25 + 0.6 * fuse) : 0;
  if (blink > 0) {
    ctx.fillStyle = `rgba(255,140,170,${blink})`;
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.fill();
  }
  // The shine: a big soft cream oval and a little dot.
  ctx.fillStyle = 'rgba(255,250,240,0.85)';
  ctx.beginPath();
  ctx.ellipse(x - R * 0.38, y - R * 0.38, R * 0.32, R * 0.2, -0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - R * 0.02, y - R * 0.6, R * 0.09, 0, Math.PI * 2);
  ctx.fill();
  // The cap.
  ctx.save();
  ctx.translate(cx, cy + 0.6 * scale);
  ctx.rotate(-dir * 0.35);
  ctx.fillStyle = '#f2c46a';
  ctx.beginPath();
  ctx.roundRect(-2.6 * scale, -1.8 * scale, 5.2 * scale, 3 * scale, 1.2 * scale);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillRect(-1.8 * scale, -1.3 * scale, 2.4 * scale, 0.8 * scale);
  ctx.restore();
  // The spark: a soft gold glow, a white heart, round sparks popping off it.
  const fz = 0.8 + 0.2 * Math.sin(t * 47);
  glow(ctx, ex, ey, 7 * scale * fz, GLOW.mid, 0.9);
  glow(ctx, ex, ey, 4 * scale, hex('#ffd27a'), 0.9);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ex, ey, 1.4 * scale, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    const q = (t * 4 + i / 3) % 1;
    const a = -Math.PI / 2 + (i - 1) * 0.9 + Math.sin(i * 7.3) * 0.3;
    ctx.fillStyle = `rgba(255,214,130,${1 - q})`;
    ctx.beginPath();
    ctx.arc(ex + Math.cos(a) * 7 * q * scale, ey + Math.sin(a) * 7 * q * scale + 4 * q * q * scale, (1.3 - q) * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Each balloon its own sweet colour (the same one from the arrow to its pop).
// The ricochet arrow's tip: a round rubber ball, pink, a soft shine on top; `squish` (0..1)
// squashes it flat against what it just bonked.
function rubberBall(ctx, x, y, r, squish = 0) {
  ctx.save();
  ctx.translate(x - squish * r * 0.35, y);
  ctx.scale(1 - 0.35 * squish, 1 + 0.3 * squish);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.4, 0, 0, 0, r);
  g.addColorStop(0, '#ffe6ef');
  g.addColorStop(0.45, '#ff8fb0');
  g.addColorStop(1, '#e05f8a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.3, -r * 0.45, r * 0.32, r * 0.2, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The bonk stars, one colour for each bonk in the string.
const PING_COLS = [
  { body: '#ffd36e', edge: '#f2a93b' },
  { body: '#ffa8c4', edge: '#e8709a' },
  { body: '#9fe3c8', edge: '#4fbf98' },
  { body: '#b9c6ff', edge: '#7d8fe6' },
  { body: '#ffc29a', edge: '#ee8f5c' },
];

// A chubby five-point star: fat rounded points (curves, never spikes), a soft shine.
function chubbyStar(ctx, x, y, r, rot, col) {
  if (r <= 0.3) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const b = a + Math.PI / 5;
    const tip = [Math.cos(a) * r, Math.sin(a) * r];
    const dip = [Math.cos(b) * r * 0.52, Math.sin(b) * r * 0.52];
    if (i === 0) ctx.moveTo(Math.cos(a - 0.22) * r * 0.86, Math.sin(a - 0.22) * r * 0.86);
    ctx.quadraticCurveTo(tip[0] * 1.08, tip[1] * 1.08, Math.cos(a + 0.22) * r * 0.86, Math.sin(a + 0.22) * r * 0.86);
    const na = a + (Math.PI * 2) / 5;
    ctx.quadraticCurveTo(dip[0], dip[1], Math.cos(na - 0.22) * r * 0.86, Math.sin(na - 0.22) * r * 0.86);
  }
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(1, r * 0.22);
  ctx.strokeStyle = col.edge;
  ctx.stroke();
  ctx.fillStyle = col.body;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.18, -r * 0.28, r * 0.22, r * 0.13, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

const BALLOONS = [
  { body: '#ff9ec4', light: '#ffd3e4', deep: '#e56f9c' },
  { body: '#8fe3c8', light: '#d2f7ea', deep: '#4fbf9c' },
  { body: '#c3a8ff', light: '#e6dbff', deep: '#9479e0' },
  { body: '#ffd98a', light: '#fff0c8', deep: '#e8ad4c' },
];
function balloonColor(seed) {
  return BALLOONS[Math.floor((seed ?? 0) * BALLOONS.length) % BALLOONS.length];
}
// A glossy round balloon: a soft egg, lit from the top left, a big shine and a little one, a tied
// knot at the bottom. `soft` (0-1) a little saggy and dull as it goes soft.
function drawBalloon(ctx, x, y, rx, ry, col, tilt = 0, soft = 0) {
  if (rx <= 0.5) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const g = ctx.createRadialGradient(-rx * 0.35, -ry * 0.4, rx * 0.1, 0, 0, Math.max(rx, ry));
  g.addColorStop(0, col.light);
  g.addColorStop(0.55, col.body);
  g.addColorStop(1, col.deep);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, ry);
  ctx.bezierCurveTo(rx * 1.1, ry * 0.7, rx * 1.05, -ry, 0, -ry);
  ctx.bezierCurveTo(-rx * 1.05, -ry, -rx * 1.1, ry * 0.7, 0, ry);
  ctx.fill();
  // The knot.
  ctx.fillStyle = col.deep;
  ctx.beginPath();
  ctx.moveTo(-2, ry + 2.6);
  ctx.quadraticCurveTo(0, ry - 1, 2, ry + 2.6);
  ctx.quadraticCurveTo(0, ry + 1.6, -2, ry + 2.6);
  ctx.fill();
  // The shine.
  ctx.fillStyle = `rgba(255,255,255,${0.75 - 0.35 * soft})`;
  ctx.beginPath();
  ctx.ellipse(-rx * 0.38, -ry * 0.42, rx * 0.22, ry * 0.32, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-rx * 0.12, -ry * 0.78, rx * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
