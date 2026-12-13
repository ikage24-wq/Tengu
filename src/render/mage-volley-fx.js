// The Mage's Z string, Spell Volley (world/melee.js MG_STRING), its effects remade from scratch
// 2026-12-13 on the heat field (render/field-fx.js), and the marks every Mage spell leaves on what
// it hits, the puff off her staff as a spell leaves it, and the staff head gathering through a
// wind-up. Each element its own way of moving:
//   fire   a fat drop of liquid flame, lobbed, bursting into a crown of drops that fall back;
//   frost  chubby gems with a breath of frost behind them, blooming into a six-armed flake;
//   spark  a squiggle of lightning with a bright bead at its head, hopping on in wobbling arcs;
//   all three, the finisher: a marble of the three elements swirling round each other as it rolls,
//   leaving a puff of each in turn, bursting into three curling arms.
import { onMob } from './fx-sprites.js';
import { TAU, clamp01, lerp, seg, smooth, outCubic, outBack, rnd, FIRE, ICE, ZAP, field, pool, ring, bead, strand, pathOf } from './field-fx.js';

const EL = { fire: FIRE, ice: ICE, zap: ZAP };
const TRI = [FIRE, ICE, ZAP];

// A point every half step along a path, newest first.
export function fine(path) {
  const out = [];
  for (let i = 0; i < path.length; i++) {
    out.push(path[i]);
    if (i < path.length - 1) out.push([(path[i][0] + path[i + 1][0]) / 2, (path[i][1] + path[i + 1][1]) / 2]);
  }
  return out;
}
// A chubby gem of ice at (x, y) pointing along `ang`: an ink rim, its body, a pale facet, a glint.
export function gem(ctx, x, y, ang, L, W, a = 1) {
  if (L < 1 || a <= 0) return;
  const shape = (l, w) => {
    ctx.beginPath();
    ctx.moveTo(l, 0);
    ctx.quadraticCurveTo(l * 0.25, -w * 1.15, -l * 0.55, -w * 0.55);
    ctx.quadraticCurveTo(-l * 1.05, 0, -l * 0.55, w * 0.55);
    ctx.quadraticCurveTo(l * 0.25, w * 1.15, l, 0);
    ctx.closePath();
  };
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.globalAlpha *= a;
  const ga = ctx.globalAlpha;
  for (const [grow, al] of [[4.5, 0.12], [3, 0.2], [1.6, 0.42]]) {
    ctx.globalAlpha = ga * al;
    ctx.fillStyle = `rgb(${ICE.deep})`;
    shape(L + grow, W + grow);
    ctx.fill();
  }
  ctx.globalAlpha = ga;
  ctx.fillStyle = `rgb(${ICE.deep})`;
  shape(L, W);
  ctx.fill();
  ctx.fillStyle = `rgb(${ICE.mid})`;
  ctx.beginPath();
  ctx.moveTo(L * 0.9, -0.3);
  ctx.quadraticCurveTo(L * 0.2, -W * 1.05, -L * 0.5, -W * 0.5);
  ctx.quadraticCurveTo(-L * 0.1, -W * 0.05, L * 0.9, -0.3);
  ctx.fill();
  ctx.strokeStyle = `rgb(${ICE.heart})`;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(0.8, W * 0.22);
  ctx.beginPath();
  ctx.moveTo(L * 0.45, -W * 0.34);
  ctx.lineTo(-L * 0.2, -W * 0.5);
  ctx.stroke();
  ctx.restore();
}
// A squiggle of lightning from (x0, y0) to (x1, y1): waves running along it, still at both ends.
export function squiggle(x0, y0, x1, y1, u, seed, amp, lift = 0) {
  const d = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(4, Math.round(d / 2));
  const nx = -(y1 - y0) / (d || 1);
  const ny = (x1 - x0) / (d || 1);
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const env = Math.sin(Math.PI * s) ** 0.7;
    const w = (Math.sin(s * d * 0.085 - u * 26 + seed * 9) * 0.65 + Math.sin(s * d * 0.19 + u * 17 + seed * 4) * 0.35) * amp * env;
    pts.push([x0 + (x1 - x0) * s + nx * w, y0 + (y1 - y0) * s + ny * w - lift * Math.sin(Math.PI * s)]);
  }
  return pts;
}

// ---- In flight ---- (`x, y` its head on screen now; `f.x, f.y` where it left her, in the world)
export function drawVolleyShot(ctx, f, x, y, dir, cam) {
  if (!['mgfireball', 'mgcrystal', 'mgspark', 'mgrollorb'].includes(f.shot)) return false;
  const t = Math.max(0, f.t);
  const p = clamp01(f.t / Math.max(0.01, f.dur));
  const seed = Math.abs(f.x * 0.013 + f.y * 0.007 + (f.ty ?? 0) * 0.011) % 1;
  const ox = f.x - cam.x;
  const oy = f.y - cam.y;
  const dist = Math.hypot((f.tx ?? f.x) - f.x, (f.ty ?? f.y) - f.y) || 1;
  ctx.save();
  if (f.shot === 'mgfireball') {
    // Lobbed: up and over in an arc, a fat drop of flame with its tail dripping behind it.
    const hy = y - Math.min(40, dist * 0.2) * 4 * p * (1 - p);
    const grow = outBack(t / 0.09, 2.2);
    const pts = fine(pathOf(f, x + cam.x, hy + cam.y, 9)).map(([px, py]) => [px - cam.x, py - cam.y]);
    const blobs = [];
    strand(blobs, pts.slice(1), (s) => (6.6 * (1 - s) ** 0.9 + 0.4) * grow, (s) => 0.32 - 0.12 * s);
    const [vx, vy] = pts.length > 2 ? [pts[0][0] - pts[2][0], pts[0][1] - pts[2][1]] : [dir, 0];
    const vd = Math.hypot(vx, vy) || 1;
    blobs.push([x - (vx / vd) * 2, hy - (vy / vd) * 2, 7.6 * grow, 0.5], [x + (vx / vd) * 1.2, hy + (vy / vd) * 1.2, 8.2 * grow, 0.74]);
    field(ctx, blobs, FIRE);
    for (let i = 0; i < 3; i++) {
      const q = (t * 2.4 + i / 3 + seed) % 1;
      const j = Math.min(pts.length - 1, 2 + Math.floor(q * 12));
      bead(ctx, pts[j][0] + Math.sin(i * 2.4 + t * 6) * 4, pts[j][1] - 7 * q - 3, 1.7 * Math.sin(Math.PI * q) ** 0.7, 1, FIRE);
    }
  } else if (f.shot === 'mgcrystal') {
    // Flicked: a chubby gem, tumbling a touch, a breath of frost behind it and a snow bead or two.
    const ang = Math.atan2(y - oy, x - ox);
    const grow = outBack(t / 0.07, 2.4);
    const bx = Math.cos(ang);
    const by = Math.sin(ang);
    const blobs = [];
    for (let i = 1; i <= 7; i++) {
      const s = i / 7;
      const back = Math.min(Math.hypot(x - ox, y - oy), 6 + s * 34);
      const wob = Math.sin(s * 6 - t * 20 + seed * 9) * 1.8 * s;
      blobs.push([x - bx * back - by * wob, y - by * back + bx * wob, (4.6 * (1 - s) ** 0.8 + 0.6) * grow, 0.36 - 0.14 * s]);
    }
    field(ctx, blobs, ICE);
    gem(ctx, x, y, ang + Math.sin(t * 22 + seed * 6) * 0.18, 8.4 * grow, 4.4 * grow);
    for (let i = 0; i < 2; i++) {
      const q = (t * 3 + i / 2 + seed) % 1;
      bead(ctx, x - bx * (10 + 26 * q) - by * (i ? 5 : -5) * q, y - by * (10 + 26 * q) + bx * (i ? 5 : -5) * q + 4 * q * q, 1.5 * Math.sin(Math.PI * q) ** 0.7, 1, ICE);
    }
  } else if (f.shot === 'mgspark') {
    // Zipped: a squiggle of lightning trailing a bright bead, two motes circling it.
    const d = Math.hypot(x - ox, y - oy);
    const back = Math.min(d, 96);
    const k = d ? back / d : 0;
    const pts = squiggle(x - (x - ox) * k, y - (y - oy) * k, x, y, t, seed, 5.5);
    const blobs = [];
    strand(blobs, pts, (s) => 2 + 2.2 * s ** 0.7, (s) => 0.1 + 0.2 * s);
    blobs.push([x, y, 6.4, 0.72]);
    field(ctx, blobs, ZAP);
    for (let i = 0; i < 2; i++) {
      const a = t * 24 + i * Math.PI + seed * 6;
      bead(ctx, x + Math.cos(a) * 9, y + Math.sin(a) * 6.5, 1.6, 1, ZAP);
    }
  } else {
    // Bowled: a marble of the three elements, each a comma chasing the next round the middle, turning
    // as it rolls; a puff of each left behind in turn; its light on the floor.
    const R = 12.5;
    const cy = y - R * 0.2;
    const grow = outBack(t / 0.12, 2);
    const roll = (dir * Math.hypot(x - ox, y - oy)) / R;
    pool(ctx, x, y + R * 0.85, R * 2.6, 0.45, ICE);
    const path = pathOf(f, x + cam.x, cy + cam.y, 12);
    for (let e = 0; e < 3; e++) {
      const blobs = [];
      for (let j = 2 + e; j < path.length; j += 3) {
        const s = j / 12;
        blobs.push([path[j][0] - cam.x, path[j][1] - cam.y + R * 0.4 - 10 * s * s, (9 - 3 * s) * grow, 0.46 * (1 - s) ** 0.7]);
      }
      field(ctx, blobs, TRI[e]);
    }
    for (let e = 0; e < 3; e++) {
      const a = roll + (e * TAU) / 3;
      const blobs = [];
      for (let j = 0; j < 5; j++) {
        const fj = j / 4;
        const aa = a - fj * 1.5;
        const rr = R * (0.36 + 0.3 * fj);
        blobs.push([x + Math.cos(aa) * rr * grow, cy + Math.sin(aa) * rr * grow, R * (0.62 - 0.36 * fj) * grow, 0.62 - 0.14 * fj]);
      }
      field(ctx, blobs, TRI[e]);
    }
    bead(ctx, x, cy, 2.6 * grow, 1, ICE);
    for (let i = 0; i < 3; i++) {
      const q = (t * 2.2 + i / 3 + seed) % 1;
      bead(ctx, x - dir * (8 + 30 * q), cy - 6 - 14 * q + Math.sin(q * 6 + i) * 3, 1.7 * Math.sin(Math.PI * q) ** 0.7, 1, TRI[i]);
    }
  }
  ctx.restore();
  return true;
}

// ---- Landing on something ----
// Fire: one hot drop swelling, bursting into a crown of drops that arc out and fall back as they shrink.
function firePop(ctx, x, y, S, u, seed, dir) {
  const rk = outCubic(u / 0.3);
  ring(ctx, x, y, (5 + 20 * rk) * S, (5 + 20 * rk) * S, 1.7 * (1 - rk) + 0.3, 1 - smooth(seg(u, 0.1, 0.32)), FIRE);
  const fade = 1 - smooth(seg(u, 0.08, 0.36));
  const blobs = [[x, y, 13 * S * outBack(u / 0.09, 2.4) * fade ** 0.6, 0.9 * fade]];
  for (let i = 0; i < 6; i++) {
    const a0 = (i / 6) * TAU + seed * 6;
    const sp = (58 + 34 * rnd(seed, i)) * S;
    const life = 0.34 + 0.14 * rnd(seed, i + 9);
    const q = u / life;
    if (q >= 1) continue;
    const at = (v) => [x + Math.cos(a0) * sp * v + dir * 14 * v, y + Math.sin(a0) * sp * v * 0.85 - 26 * v + 150 * v * v];
    const big = 6.4 * S * (1 - q) ** 0.8 * smooth(u / 0.04);
    for (let j = 0; j < 3; j++) {
      const [dx, dy] = at(Math.max(0, u - j * 0.028));
      blobs.push([dx, dy, big * (1 - 0.26 * j), 0.62 - 0.14 * j]);
    }
  }
  field(ctx, blobs, FIRE);
  for (let i = 0; i < 3; i++) {
    const q = seg(u, 0.03, 0.44);
    const a = -0.5 - i * 1.0 + seed * 2;
    bead(ctx, x + Math.cos(a) * 28 * S * q + dir * 6 * q, y + Math.sin(a) * 26 * S * q, 1.9 * Math.sin(Math.PI * q) ** 0.7, 1, FIRE);
  }
}
// Frost: a six-armed flake blooming out of a cold bead, each arm round at its end, a quarter turn as
// it opens; then the arms draw back in and snow beads sift down.
function icePop(ctx, x, y, S, u, seed) {
  const rk = outCubic(u / 0.32);
  ring(ctx, x, y, (5 + 19 * rk) * S, (5 + 19 * rk) * S, 1.6 * (1 - rk) + 0.3, 1 - smooth(seg(u, 0.1, 0.34)), ICE);
  const open = outBack(u / 0.13, 2.6);
  const shut = 1 - smooth(seg(u, 0.2, 0.42));
  const turn = seed * 6 + 0.5 * outCubic(u / 0.3);
  const blobs = [[x, y, 8.5 * S * open * shut ** 0.5, 0.8]];
  for (let i = 0; i < 6; i++) {
    const a = turn + (i / 6) * TAU;
    for (let j = 1; j <= 6; j++) {
      const d = j * 3.3 * S * outBack((u - i * 0.012) / 0.13, 2.6) * (0.4 + 0.6 * shut);
      blobs.push([x + Math.cos(a) * d, y + Math.sin(a) * d, (5 - j * 0.42) * S * open, 0.33 * shut]);
    }
  }
  field(ctx, blobs, ICE);
  for (let i = 0; i < 5; i++) {
    const q = seg(u, 0.06 + 0.03 * i, 0.5);
    if (q <= 0 || q >= 1) continue;
    const a = seed * 5 + i * 1.3;
    bead(ctx, x + Math.cos(a) * (10 + 14 * q) * S, y + Math.sin(a) * 12 * S + 16 * q * q, 1.7 * Math.sin(Math.PI * q) ** 0.7, 1, ICE);
  }
}
// Spark: a bright bead and three little squiggles whipping round it, flung off as it goes out.
function zapPop(ctx, x, y, S, u, seed) {
  const rk = outCubic(u / 0.26);
  ring(ctx, x, y, (4 + 17 * rk) * S, (4 + 17 * rk) * S, 1.5 * (1 - rk) + 0.3, 1 - smooth(seg(u, 0.08, 0.28)), ZAP);
  const fade = 1 - smooth(seg(u, 0.12, 0.36));
  const blobs = [[x, y, 9.5 * S * outBack(u / 0.07, 2.6) * fade ** 0.7, 0.85 * fade]];
  for (let i = 0; i < 3; i++) {
    const a = seed * 6 + (i / 3) * TAU + u * 9;
    const r0 = (7 + 12 * outCubic(u / 0.3)) * S;
    const r1 = r0 + 11 * S;
    for (let j = 0; j <= 12; j++) {
      const sj = j / 12;
      const aj = a + 1.1 * sj;
      const rj = r0 + (r1 - r0) * sj + Math.sin(sj * 9 - u * 30 + i * 2) * 1.6 * S;
      blobs.push([x + Math.cos(aj) * rj, y + Math.sin(aj) * rj, 3 * S, 0.3 * fade]);
    }
  }
  field(ctx, blobs, ZAP);
  for (let i = 0; i < 3; i++) {
    const q = seg(u, 0.02, 0.36);
    const a = seed * 4 + i * 2.1 + q * 2;
    bead(ctx, x + Math.cos(a) * 24 * S * q, y + Math.sin(a) * 20 * S * q, 1.7 * Math.sin(Math.PI * q) ** 0.7, 1, ZAP);
  }
}
// All three: the marble comes apart into three curling arms, one of each, sweeping round and out.
function triPop(ctx, x, y, S, u, seed) {
  const rk = outCubic(u / 0.34);
  ring(ctx, x, y, (6 + 28 * rk) * S, (6 + 28 * rk) * S, 2 * (1 - rk) + 0.3, 1 - smooth(seg(u, 0.12, 0.36)), ICE);
  const open = outBack(u / 0.12, 2.2);
  const fade = 1 - smooth(seg(u, 0.16, 0.5));
  for (let e = 0; e < 3; e++) {
    const a = seed * 6 + (e / 3) * TAU + 2.6 * outCubic(u / 0.5);
    const blobs = [];
    for (let j = 0; j < 11; j++) {
      const fj = j / 10;
      const aa = a - fj * 1.3;
      const d = (5 + 30 * outCubic(u / 0.4)) * S * (1 - 0.55 * fj) + Math.sin(fj * 5 - u * 16 + e * 2) * 2.2 * S * fj;
      blobs.push([x + Math.cos(aa) * d, y + Math.sin(aa) * d * 0.9, (9 - 4 * fj) * S * open, (0.4 - 0.1 * fj) * fade]);
    }
    field(ctx, blobs, TRI[e]);
    for (let i = 0; i < 2; i++) {
      const q = seg(u, 0.04, 0.5);
      const ab = a + 0.6 + i * 0.7;
      bead(ctx, x + Math.cos(ab) * 40 * S * q, y + Math.sin(ab) * 34 * S * q, 1.9 * Math.sin(Math.PI * q) ** 0.7, 1, TRI[e]);
    }
  }
}
// The puff off her staff as a spell leaves it: a round breath of its element, three drops ahead.
function castPuff(ctx, x, y, E, u, seed, dir) {
  const rk = outCubic(u / 0.2);
  ring(ctx, x, y, 3 + 11 * rk, 3 + 11 * rk, 1.3 * (1 - rk) + 0.25, 1 - smooth(seg(u, 0.06, 0.22)), E);
  const fade = 1 - smooth(seg(u, 0.05, 0.24));
  const blobs = [[x, y, 7.5 * outBack(u / 0.06, 2.4) * fade ** 0.7, 0.8 * fade]];
  for (let i = 0; i < 3; i++) {
    const a = (i - 1) * 0.6 + (rnd(seed, i) - 0.5) * 0.2;
    const q = u / 0.24;
    if (q >= 1) continue;
    blobs.push([x + dir * Math.cos(a) * 52 * u, y + Math.sin(a) * 52 * u, 3.8 * (1 - q) ** 0.8, 0.6]);
  }
  field(ctx, blobs, E);
}

// One of the string's marks, or a mark any Mage spell leaves (`u` its age in seconds, `p` 0 to 1).
export function drawVolleyFx(ctx, f, x, y, p, u) {
  const dir = f.dir || 1;
  const seed = f.seed ?? 0.5;
  switch (f.kind) {
    case 'mgfireburst': {
      const [mx, my] = onMob(f, x, y);
      firePop(ctx, mx, my - (f.h ?? 40) * 0.45, 1.25, u, seed, dir);
      return true;
    }
    case 'mghitfire': {
      const [mx, my] = onMob(f, x, y);
      firePop(ctx, mx, my - (f.h ?? 40) * 0.5, f.big ? 1 : 0.7, u, seed, dir);
      return true;
    }
    case 'mghitice': {
      const [mx, my] = onMob(f, x, y);
      icePop(ctx, mx, my - (f.h ?? 40) * 0.5, f.big ? 1.15 : 0.8, u, seed);
      return true;
    }
    case 'mghitzap': {
      const [mx, my] = onMob(f, x, y);
      zapPop(ctx, mx, my - (f.h ?? 40) * 0.5, f.big || f.crit ? 1.25 : 1, u, seed);
      return true;
    }
    case 'mghittri': {
      const [mx, my] = onMob(f, x, y);
      triPop(ctx, mx, my - (f.h ?? 40) * 0.5, f.big ? 1.15 : 0.85, u, seed);
      return true;
    }
    case 'mgchainarc': {
      // The spark hopping on: a wobbling arc from the last one to the next, shooting across, then
      // thinning away from where it left; a bead where it lands.
      const tx = x + (f.tx - f.x);
      const ty = y + (f.ty - f.y);
      const reach = outCubic(p / 0.2);
      const fade = 1 - smooth(seg(p, 0.3, 1));
      const ex = x + (tx - x) * reach;
      const ey = y + (ty - y) * reach;
      const blobs = [];
      strand(blobs, squiggle(x, y, ex, ey, u, seed, 6, (16 + 10 * seed) * reach), (s) => 2.2 + 1.8 * s ** 0.6, () => 0.3 * fade);
      blobs.push([ex, ey, 6.6, 0.7 * fade]);
      field(ctx, blobs, ZAP);
      return true;
    }
    case 'mgcastfire':
      castPuff(ctx, x, y, FIRE, u, seed, dir);
      return true;
    case 'mgcastice':
      castPuff(ctx, x, y, ICE, u, seed, dir);
      return true;
    case 'mgcastzap':
      castPuff(ctx, x, y, ZAP, u, seed, dir);
      return true;
    default:
      return false;
  }
}

// The staff's head through a wind-up (world/melee.js `tip`): three drops of the element circling in
// and melting into one that swells there; as the spell leaves, a ring and it's gone.
export function drawStaffTip(ctx, x, y, f, u) {
  const E = EL[f.el] ?? ZAP;
  const seed = f.seed ?? 0.5;
  const c = smooth(seg(u, f.from, f.to));
  const gone = u >= f.to ? smooth(seg(u, f.to, f.to + 0.16)) : 0;
  if (c <= 0 || gone >= 1) return;
  ctx.save();
  const blobs = [[x, y, (2.5 + 5.2 * c) * (1 - gone), 0.5 + 0.3 * c]];
  for (let i = 0; i < 3; i++) {
    const a = seed * 6 + (i / 3) * TAU + u * 11;
    const d = (13 * (1 - c) + 3.5) * (1 - gone);
    blobs.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, (2.4 + 1.2 * c) * (1 - gone), 0.55]);
  }
  field(ctx, blobs, E);
  if (gone > 0) ring(ctx, x, y, 4 + 12 * outCubic(gone), 4 + 12 * outCubic(gone), 1.4 * (1 - gone) + 0.2, 1 - gone, E);
  for (let i = 0; i < 2; i++) {
    const q = (u * 1.6 + i / 2 + seed) % 1;
    bead(ctx, x + Math.sin(q * 6 + i * 3) * 7, y - 4 - 13 * q, 1.4 * Math.sin(Math.PI * q) * c * (1 - gone), 1, E);
  }
  ctx.restore();
}
