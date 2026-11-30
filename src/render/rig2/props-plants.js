// Rig 2's world toolkit: plants (docs/rigging.md section 17). Trees with trunk bones, branch chains, leaf
// clusters and fruit; grass, flowers and reeds; falling leaves and petals. All on the world's fixed clock
// (props.js), moved by the room's wind, by people passing and by hits; none of it on a bare sine.
import { STEP, TAU, clamp, lerp, smooth, hash, rng, noise1, track, finite, SMOOTH, makeHanger } from './props.js';

// ---------- Trees and big plants ----------
// A tree from its seed: a trunk of 1-3 bones, main branches as short chains fanning out from its top, leaf
// clusters (round soft masses, each a small 2-D pendulum on its branch) and fruit hanging on pendulums.
// Every bone is a damped spring around its rest angle: the wind at its own middle bends it (so a gust
// crosses the canopy from one side to the other), gustiness makes it restless, a parent's swing whips the
// children (lag), and the leaves and fruit feel their branch's acceleration.
//   o: { x, y (the trunk's foot), h (height, px), seed, trunk (1-3), branches (3-6), lean (rad),
//        fruit (how many), stiff (1: as drawn; more for a big old tree), drop (a makeFall to drop leaves into),
//        dropAt (gust strength that starts shedding leaves) }
//   tree.hit(x, y, fx, fy): a hit or a jump against it at (x, y), pushing (fx, fy) px/s: the nearest branch
//        swings, its leaves and fruit jolt, and a few leaves fall.
//   tree.pose() -> { bones: [{ x0, y0, x1, y1, a, len, w, depth }], clusters: [{ x, y, r, i, b }],
//        fruit: [{ px, py, x, y, a, i }] }
export function makeTree(o) {
  const seed = o.seed ?? 1;
  const R = rng(seed);
  const Ht = o.h ?? 120;
  const stiff = o.stiff ?? 1;
  const bones = [];
  const nT = clamp(o.trunk ?? 2, 1, 3);
  const trunkLen = Ht * (o.trunkShare ?? 0.48);
  for (let i = 0; i < nT; i++) {
    bones.push({ parent: i - 1, at: 1, len: trunkLen / nT, rest: i === 0 ? o.lean ?? 0 : (R() - 0.5) * 0.14, freq: (0.8 + 0.25 * i) * stiff, zeta: 0.32, sail: 0.0003 * Ht * (i + 1), lag: 0.35, w: Ht * (0.11 - 0.025 * i), depth: 0 });
  }
  const top = nT - 1;
  const nB = clamp(o.branches ?? 5, 2, 7);
  const tips = [];
  for (let b = 0; b < nB; b++) {
    const k = nB === 1 ? 0.5 : b / (nB - 1);
    // (every main branch from the upper trunk, the outer ones a little lower, curving up at their ends:
    // a round crown, never a lobe hanging down to the ground)
    const spread = lerp(-1.0, 1.0, k) + (R() - 0.5) * 0.16;
    const parent = top;
    const at = Math.abs(spread) > 0.6 ? lerp(0.55, 0.75, R()) : lerp(0.8, 1, R());
    const L = Ht * lerp(0.13, 0.17, R()) * (1 - 0.2 * Math.abs(spread));
    const i0 = bones.length;
    bones.push({ parent, at, len: L, rest: spread, freq: lerp(1.5, 1.9, R()) * stiff, zeta: 0.26, sail: 0.005 * Ht, lag: 0.6, w: Ht * 0.055, depth: b % 2 });
    bones.push({ parent: i0, at: 1, len: L * lerp(0.7, 0.85, R()), rest: -spread * 0.45 + (R() - 0.5) * 0.25, freq: lerp(2.1, 2.6, R()) * stiff, zeta: 0.24, sail: 0.0065 * Ht, lag: 0.75, w: Ht * 0.035, depth: b % 2 });
    tips.push(i0, i0 + 1);
  }
  const nb = bones.length;
  const th = track(nb);
  const om = new Float64Array(nb);
  const angAcc = new Float64Array(nb);
  // (the world pose of every bone, filled by fk: base x/y, angle, tip x/y)
  const fk = new Float64Array(nb * 5);
  const solve = (get) => {
    for (let i = 0; i < nb; i++) {
      const b = bones[i];
      let bx = o.x;
      let by = o.y;
      let pa = -Math.PI / 2;
      if (b.parent >= 0) {
        const p = b.parent * 5;
        bx = lerp(fk[p], fk[p + 3], b.at);
        by = lerp(fk[p + 1], fk[p + 4], b.at);
        pa = fk[p + 2];
      }
      const a = pa + b.rest + get(i);
      const q = i * 5;
      fk[q] = bx;
      fk[q + 1] = by;
      fk[q + 2] = a;
      fk[q + 3] = bx + Math.cos(a) * b.len;
      fk[q + 4] = by + Math.sin(a) * b.len;
    }
  };
  // Leaf clusters: at each branch's middle and tip and over the trunk's top; bigger near the middle.
  const clusters = [];
  clusters.push({ b: top, at: 1, r: Ht * 0.19, dx: 0, dy: -Ht * 0.07 });
  for (const i of tips) {
    const b = bones[i];
    const isTip = bones[b.parent]?.parent !== undefined && tips.includes(b.parent);
    clusters.push({ b: i, at: isTip ? 1 : 0.85, r: Ht * (isTip ? lerp(0.12, 0.145, R()) : lerp(0.13, 0.16, R())), dx: 0, dy: 0 });
  }
  for (const c of clusters) {
    c.freq = lerp(2.3, 3.1, R()) * Math.sqrt(stiff);
    c.zeta = 0.22;
    c.sail = lerp(4.5, 6.5, R());
    c.ph = R() * 100;
  }
  const nc = clusters.length;
  const off = track(nc * 2);
  const ov = new Float64Array(nc * 2);
  const cAcc = new Float64Array(nc * 2);
  let cH1 = null;
  let cH2 = null;
  const attach = (c) => {
    const q = c.b * 5;
    return [lerp(fk[q], fk[q + 3], c.at) + c.dx, lerp(fk[q + 1], fk[q + 4], c.at) + c.dy];
  };
  // Fruit: pendulums hanging under some clusters (their pivots ride the leaves).
  const fruit = [];
  const nF = o.fruit ?? 0;
  for (let f = 0; f < nF; f++) {
    const ci = 1 + Math.floor(R() * (nc - 1));
    const c = clusters[ci];
    const ox = (R() - 0.5) * c.r * 0.9;
    const len = lerp(4, 7, R()) * (Ht / 120);
    const fr = makeHanger({
      kind: 'fruit',
      segs: [{ len, period: lerp(0.55, 0.8, R()), zeta: 0.09, sail: 0.15, limit: 1.1 }],
      pivot: () => {
        const [ax, ay] = attach(c);
        return [ax + off.cur[ci * 2] + ox, ay + off.cur[ci * 2 + 1] + c.r * 0.55];
      },
    });
    fruit.push({ ci, ox, h: fr });
  }
  let drops = 0;
  const T = {
    kind: 'tree',
    x: o.x,
    y: o.y - Ht * 0.6,
    bones,
    clusters,
    save() {
      th.save();
      off.save();
      for (const f of fruit) f.h.save();
    },
    step(W) {
      const t = W.t;
      solve((i) => th.cur[i]);
      for (let i = 0; i < nb; i++) {
        const b = bones[i];
        const q = i * 5;
        const a = fk[q + 2];
        const mx = (fk[q] + fk[q + 3]) / 2;
        const my = (fk[q + 1] + fk[q + 4]) / 2;
        const wv = W.windAt(mx, my);
        const w = TAU * b.freq;
        // (wind bends it across its length; a gusty wind makes it restless; its parent's swing whips it)
        let al = -w * w * th.cur[i] - 2 * b.zeta * w * om[i];
        al += (b.sail * (wv * -Math.sin(a) + Math.abs(wv) * 0.3 * noise1(seed * 13 + i * 7, t * (1.1 + 0.07 * i)))) / b.len * 10;
        const pAcc = b.parent >= 0 ? angAcc[b.parent] : 0;
        al -= b.lag * pAcc;
        om[i] += al * STEP;
        th.cur[i] = clamp(th.cur[i] + om[i] * STEP, -0.7, 0.7);
        angAcc[i] = pAcc + al;
      }
      solve((i) => th.cur[i]);
      // Leaves: each cluster a little pendulum on its branch, pushed by the wind and its own flutter.
      const pos = new Float64Array(nc * 2);
      for (let c = 0; c < nc; c++) {
        const [x, y] = attach(clusters[c]);
        pos[c * 2] = x;
        pos[c * 2 + 1] = y;
      }
      for (let k = 0; k < nc * 2; k++) {
        const raw = cH2 ? (pos[k] - 2 * cH1[k] + cH2[k]) / (STEP * STEP) : 0;
        cAcc[k] += (raw - cAcc[k]) * SMOOTH;
      }
      cH2 = cH1;
      cH1 = pos;
      for (let c = 0; c < nc; c++) {
        const cl = clusters[c];
        const w = TAU * cl.freq;
        const x = pos[c * 2];
        const y = pos[c * 2 + 1];
        const wv = W.windAt(x, y);
        const g = Math.abs(wv);
        const fx = cl.sail * (wv + g * 0.45 * noise1(seed * 7 + c * 3, t * 2.1 + cl.ph));
        const fy = cl.sail * g * 0.3 * noise1(seed * 5 + c * 11, t * 1.7 + cl.ph);
        for (let d = 0; d < 2; d++) {
          const k = c * 2 + d;
          const al = -w * w * off.cur[k] - 2 * cl.zeta * w * ov[k] + (d ? fy : fx) * 1.6 - cAcc[k] * 0.55;
          ov[k] += al * STEP;
          off.cur[k] += ov[k] * STEP;
        }
        // (kept within its own size: a leafy mass never leaves its branch)
        const lim = cl.r * 0.35;
        const m = Math.hypot(off.cur[c * 2], off.cur[c * 2 + 1]);
        if (m > lim) {
          off.cur[c * 2] *= lim / m;
          off.cur[c * 2 + 1] *= lim / m;
          ov[c * 2] *= 0.5;
          ov[c * 2 + 1] *= 0.5;
        }
      }
      for (const f of fruit) f.h.step(W);
      // (a strong gust sheds the odd leaf)
      if (o.drop) {
        const g = Math.abs(W.gustAt(T.x));
        const at = o.dropAt ?? 34;
        if (g > at && hash(seed, W.k, 77) < (g - at) * (o.dropRate ?? 0.00032)) T.shed(Math.floor(hash(seed, W.k, 78) * nc), 1);
      }
    },
    // Let `n` leaves go from cluster c (they tumble away on the wind).
    shed(c, n) {
      const cl = clusters[clamp(c, 0, nc - 1)];
      const [x, y] = attach(cl);
      for (let k = 0; k < n; k++) {
        drops++;
        const a = hash(seed, drops, 3) * TAU;
        const r = cl.r * (0.3 + 0.5 * hash(seed, drops, 4));
        o.drop?.spawn(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6, (hash(seed, drops, 5) - 0.5) * 30, -10 - 20 * hash(seed, drops, 6), drops + seed * 1000);
      }
    },
    hit(x, y, fx = 0, fy = -120, leaves = true) {
      solve((i) => th.cur[i]);
      // (the bone nearest the hit takes it, its parent a little)
      let best = -1;
      let bd = Infinity;
      for (let i = nT; i < nb; i++) {
        const q = i * 5;
        const ax = fk[q];
        const ay = fk[q + 1];
        const bx = fk[q + 3];
        const by = fk[q + 4];
        const L2 = (bx - ax) ** 2 + (by - ay) ** 2;
        const s = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L2, 0, 1);
        const d = Math.hypot(ax + (bx - ax) * s - x, ay + (by - ay) * s - y);
        if (d < bd) {
          bd = d;
          best = i;
        }
      }
      const push = (i, k) => {
        const q = i * 5;
        const rx = x - fk[q];
        const ry = y - fk[q + 1];
        const L = bones[i].len;
        om[i] += ((rx * fy - ry * fx) / (L * L)) * k * 0.9;
      };
      if (best >= 0) {
        push(best, 1);
        if (bones[best].parent >= nT) push(bones[best].parent, 0.5);
        else if (bones[best].parent >= 0) push(bones[best].parent, 0.08);
      }
      const near = [];
      for (let c = 0; c < nc; c++) {
        const [cx, cy] = attach(clusters[c]);
        const d = Math.hypot(cx - x, cy - y);
        const k = clamp(1.6 - d / (clusters[c].r * 1.8), 0, 1);
        if (k > 0) {
          ov[c * 2] += fx * 0.5 * k;
          ov[c * 2 + 1] += fy * 0.5 * k;
          near.push([d, c]);
        }
      }
      for (const f of fruit) {
        const [px, py] = attach(clusters[f.ci]);
        if (Math.hypot(px - x, py - y) < clusters[f.ci].r * 2.2) f.h.kick(Math.hypot(fx, fy) * 0.5, x);
      }
      if (leaves && o.drop) {
        near.sort((a, b) => a[0] - b[0]);
        const n = 2 + Math.floor(hash(seed, drops + 1, 9) * 3);
        for (let k = 0; k < n; k++) T.shed(near.length ? near[k % Math.min(near.length, 3)][1] : 0, 1);
      }
    },
    pose(u = T.W?.u ?? 0) {
      solve((i) => th.at(i, u));
      const out = { bones: [], clusters: [], fruit: [] };
      for (let i = 0; i < nb; i++) {
        const q = i * 5;
        out.bones.push({ x0: fk[q], y0: fk[q + 1], x1: fk[q + 3], y1: fk[q + 4], a: fk[q + 2], len: bones[i].len, w: bones[i].w, depth: bones[i].depth, trunk: i < nT });
      }
      for (let c = 0; c < nc; c++) {
        const [x, y] = attach(clusters[c]);
        out.clusters.push({ x: x + off.at(c * 2, u), y: y + off.at(c * 2 + 1, u), r: clusters[c].r, i: c, b: clusters[c].b });
      }
      for (const f of fruit) {
        const p = f.h.pose(u);
        out.fruit.push({ px: p.pts[0][0], py: p.pts[0][1], x: p.pts[1][0], y: p.pts[1][1], a: p.ang[0], i: f.ci });
      }
      // (the physics goes on from its own state: put the step's pose back)
      solve((i) => th.cur[i]);
      return out;
    },
    // A point on bone b, t along it, as of the newest step: for things riding a branch (a lantern, a swing,
    // a charm: their pivot reads it each step, added to the world after the tree).
    point(b, t = 1) {
      const q = clamp(b, 0, nb - 1) * 5;
      return [lerp(fk[q], fk[q + 3], t), lerp(fk[q + 1], fk[q + 4], t)];
    },
    // The leaf cluster c's middle now (its branch plus its own sway), as of the newest step.
    leaf(c) {
      const k = clamp(c, 0, nc - 1);
      const [x, y] = attach(clusters[k]);
      return [x + off.cur[k * 2], y + off.cur[k * 2 + 1]];
    },
    reset() {
      th.zero();
      om.fill(0);
      angAcc.fill(0);
      off.zero();
      ov.fill(0);
      cAcc.fill(0);
      cH1 = cH2 = null;
      for (const f of fruit) f.h.reset();
    },
    settled(eps = 0.01) {
      for (let i = 0; i < nb; i++) if (Math.abs(om[i]) > eps || Math.abs(th.cur[i]) > eps) return false;
      for (let k = 0; k < nc * 2; k++) if (Math.abs(ov[k]) > eps * 20 || Math.abs(off.cur[k]) > eps * 10) return false;
      return fruit.every((f) => f.h.settled(eps));
    },
    finite() {
      return finite(th.cur) && finite(om) && finite(off.cur) && fruit.every((f) => f.h.finite());
    },
  };
  solve(() => 0);
  return T;
}

// ---------- Grass, flowers, reeds ----------
// A strip of ground cover. Each tuft is a damped spring bending at its foot: the wind at its own place
// bends it (gusts sweep across a meadow as a wave), its own flutter keeps neighbours out of step, and a
// walker pushes it over away from them (quickly, as a foot passes) then lets it spring back slowly. Flowers
// nod on their stems and close at night (W.daylight, each at its own moment), reeds sway tall and slow.
//   o: { x0, x1, y (ground), seed, grass, flowers, reeds (how many of each), h: { grass, flower, reed }, drop }
//   or o.tufts: [{ kind, x, h }] placed by hand.
//   meadow.pose() -> [{ kind, x, y, h, a (bend at the foot, + leans right), nod, open (0 shut .. 1),
//                       ci (its colour pick), k (its own seed) }]
const KINDS = {
  grass: { h: 9, freq: 2.0, zeta: 0.3, sail: 0.11, bend: 0.75 },
  flower: { h: 14, freq: 1.6, zeta: 0.28, sail: 0.06, bend: 0.7 },
  reed: { h: 30, freq: 1.05, zeta: 0.22, sail: 0.03, bend: 0.5 },
};
export function makeMeadow(o) {
  const seed = o.seed ?? 3;
  const R = rng(seed);
  const tufts = [];
  if (o.tufts) for (const t of o.tufts) tufts.push({ ...t });
  else {
    const span = o.x1 - o.x0;
    for (const kind of ['reed', 'grass', 'flower']) {
      const n = o[kind === 'grass' ? 'grass' : kind === 'flower' ? 'flowers' : 'reeds'] ?? 0;
      for (let i = 0; i < n; i++) tufts.push({ kind, x: o.x0 + ((i + 0.15 + R() * 0.7) / n) * span });
    }
  }
  const N = tufts.length;
  tufts.forEach((t, i) => {
    const K = KINDS[t.kind] ?? KINDS.grass;
    t.h ??= (o.h?.[t.kind] ?? K.h) * lerp(0.75, 1.25, R());
    t.y ??= typeof o.y === 'function' ? o.y(t.x) : o.y ?? 0;
    t.w = TAU * K.freq * lerp(0.85, 1.15, R());
    t.zeta = K.zeta;
    t.sail = K.sail * lerp(0.8, 1.2, R());
    t.bend = K.bend;
    t.lean = (R() - 0.5) * 0.22;
    t.ci = Math.floor(R() * 4);
    t.k = Math.floor(R() * 1e6);
    t.close = lerp(0.3, 0.5, R());
    t.i = i;
  });
  // (per tuft: bend, its speed, the walkers' press, the head's nod and its speed, how open the flower is)
  const bend = track(N);
  const nod = track(N);
  const open = track(N);
  const vb = new Float64Array(N);
  const vn = new Float64Array(N);
  const vo = new Float64Array(N);
  const press = new Float64Array(N);
  const shut = new Uint8Array(N);
  const prevAl = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    bend.cur[i] = bend.prev[i] = tufts[i].lean;
    open.cur[i] = open.prev[i] = 1;
  }
  const back = 1 - Math.exp(-STEP / (o.back ?? 0.85));
  const fast = 1 - Math.exp(-STEP / 0.045);
  let shed = 0;
  const out = tufts.map((t) => ({ kind: t.kind, x: t.x, y: t.y, h: t.h, a: 0, nod: 0, open: 1, ci: t.ci, k: t.k }));
  const M = {
    kind: 'meadow',
    tufts,
    x: (o.x0 + o.x1) / 2 || tufts[0]?.x,
    save() {
      bend.save();
      nod.save();
      open.save();
    },
    step(W) {
      const t = W.t;
      for (let i = 0; i < N; i++) {
        const tf = tufts[i];
        // (a walker's feet among it push it over, away from them, and drag it the way they go; it lets go
        // slowly. Smooth all the way across, so it never flips over as a foot passes.)
        let p = 0;
        for (const k of W.walkers) {
          if (k.air) continue;
          const dx = tf.x - k.x;
          const Rr = (k.r ?? 8) + tf.h * 0.35;
          if (Math.abs(dx) >= Rr || Math.abs(k.y - tf.y) > tf.h + 6) continue;
          const s = dx / Rr;
          const want = tf.bend * (clamp(s * 2.2, -1, 1) * Math.sqrt(1 - s * s) + clamp((k.vx ?? 0) / 40, -1, 1) * 0.35 * (1 - s * s));
          if (Math.abs(want) > Math.abs(p)) p = want;
        }
        if (Math.abs(p) > Math.abs(press[i]) || p * press[i] < 0) press[i] += (p - press[i]) * fast;
        else press[i] += (p - press[i]) * back;
        const wv = W.windAt(tf.x, tf.y - tf.h * 0.7);
        const g = Math.abs(wv);
        // (its own flutter, from the air moving: still air, still grass)
        const fl = noise1(seed + tf.k, t * (0.8 + (tf.k % 7) * 0.06)) * (Math.min(g, 5) + g * 0.35);
        // (held by a foot it's calmer: no whipping about under someone's step)
        const z = tf.zeta + (0.6 * Math.abs(press[i])) / tf.bend;
        const al = -tf.w * tf.w * (bend.cur[i] - tf.lean - press[i]) - 2 * z * tf.w * vb[i] + tf.sail * (wv + fl) * 14;
        vb[i] += al * STEP;
        bend.cur[i] = clamp(bend.cur[i] + vb[i] * STEP, -1.15, 1.15);
        // (the head nods against its stem's swing, and in the wind)
        if (tf.kind !== 'grass') {
          const wn = TAU * (tf.kind === 'reed' ? 1.8 : 2.6);
          const an = -wn * wn * nod.cur[i] - 2 * 0.25 * wn * vn[i] - 0.5 * al + (wv + fl) * 0.06;
          vn[i] += an * STEP;
          nod.cur[i] = clamp(nod.cur[i] + vn[i] * STEP, -0.8, 0.8);
        }
        prevAl[i] = al;
        // (flowers shut once the light goes, each at its own moment; open again in the morning)
        if (tf.kind === 'flower') {
          if (!shut[i] && W.daylight < tf.close) shut[i] = 1;
          else if (shut[i] && W.daylight > tf.close + 0.08) shut[i] = 0;
          const wo = TAU * 0.42;
          vo[i] += (-wo * wo * (open.cur[i] - (shut[i] ? 0 : 1)) - 2 * 0.85 * wo * vo[i]) * STEP;
          open.cur[i] = clamp(open.cur[i] + vo[i] * STEP, -0.05, 1.05);
          // (a strong gust takes the odd petal)
          if (o.drop && !shut[i] && g > (o.dropAt ?? 48) && hash(seed + i, W.k, 5) < (g - (o.dropAt ?? 48)) * 0.00002) {
            shed++;
            const a = -Math.PI / 2 + bend.cur[i];
            o.drop.spawn(tf.x + Math.cos(a) * tf.h, tf.y + Math.sin(a) * tf.h, wv * 0.2, -8, seed * 31 + shed);
          }
        }
      }
    },
    pose(u = M.W?.u ?? 0) {
      for (let i = 0; i < N; i++) {
        const q = out[i];
        q.a = bend.at(i, u);
        q.nod = nod.at(i, u);
        q.open = clamp(open.at(i, u), 0, 1);
      }
      return out;
    },
    reset() {
      for (let i = 0; i < N; i++) {
        bend.cur[i] = bend.prev[i] = tufts[i].lean;
        open.cur[i] = open.prev[i] = shut[i] ? 0 : 1;
      }
      nod.zero();
      vb.fill(0);
      vn.fill(0);
      vo.fill(0);
      press.fill(0);
    },
    settled(eps = 0.01) {
      for (let i = 0; i < N; i++) if (Math.abs(vb[i]) > eps * 4 || Math.abs(press[i]) > eps * 2 || Math.abs(vn[i]) > eps * 4 || Math.abs(vo[i]) > eps) return false;
      return true;
    },
    finite() {
      return finite(bend.cur) && finite(nod.cur) && finite(open.cur);
    },
  };
  return M;
}

// ---------- Falling leaves and petals ----------
// A pool of light flat things falling through the air. Each is a little plate: the air drags it far more
// across its face than along it, so it glides sideways, pitches up at the end of the glide and swings back
// (the flutter of a falling leaf comes out of the physics, never a sine), tumbling now and then; the wind
// carries it. Landed, it lies down flat and stays (a strong gust lifts it again); on water it floats and
// rides the ripples. After `life` s at rest it fades out softly to make room (never pops).
//   o: { max, ground: (x) => y, water (a makeWater), kind: 'leaf' | 'petal', seed, life }
//   fall.spawn(x, y, vx, vy, key)   fall.pose() -> [{ x, y, a (its angle), flip (-1..1: seen edge on at 0),
//                                                     size, ci, alpha, state }]
export function makeFall(o = {}) {
  const max = o.max ?? 40;
  const seed = o.seed ?? 9;
  const petal = o.kind === 'petal';
  const g = petal ? 170 : 260;
  const kn = petal ? 7.5 : 6;
  const kt = petal ? 1.1 : 0.7;
  const kq = petal ? 0.018 : 0.022;
  const kw = 3.2;
  const life = o.life ?? 9;
  const ground = o.ground ?? (() => 0);
  // per slot: x, y, angle, flip  (kept for easing)
  const S = track(max * 4);
  const vx = new Float64Array(max);
  const vy = new Float64Array(max);
  const om = new Float64Array(max);
  const fw = new Float64Array(max);
  const age = new Float64Array(max);
  const rest = new Float64Array(max);
  const size = new Float64Array(max);
  const ci = new Uint8Array(max);
  const state = new Uint8Array(max); // 0 free, 1 falling, 2 lying, 3 floating
  let spawned = 0;
  const F = {
    kind: 'fall',
    alive: false,
    save() {
      S.save();
    },
    count() {
      let n = 0;
      for (let i = 0; i < max; i++) if (state[i]) n++;
      return n;
    },
    spawn(x, y, svx = 0, svy = 0, key = ++spawned) {
      let slot = -1;
      for (let i = 0; i < max && slot < 0; i++) if (!state[i]) slot = i;
      if (slot < 0) {
        // (full: the one that's lain longest makes way)
        let best = -1;
        for (let i = 0; i < max; i++) if (state[i] >= 2 && (best < 0 || rest[i] > rest[best])) best = i;
        if (best < 0) return -1;
        slot = best;
      }
      const q = slot * 4;
      S.cur[q] = S.prev[q] = x;
      S.cur[q + 1] = S.prev[q + 1] = y;
      S.cur[q + 2] = S.prev[q + 2] = (hash(seed, key, 1) - 0.5) * 1.6;
      S.cur[q + 3] = S.prev[q + 3] = hash(seed, key, 2) * TAU;
      vx[slot] = svx;
      vy[slot] = svy;
      om[slot] = (hash(seed, key, 3) - 0.5) * 6;
      fw[slot] = (hash(seed, key, 4) - 0.5) * 5;
      age[slot] = 0;
      rest[slot] = 0;
      size[slot] = (petal ? 2.2 : 3.2) * lerp(0.8, 1.2, hash(seed, key, 5));
      ci[slot] = Math.floor(hash(seed, key, 6) * 4);
      state[slot] = 1;
      return slot;
    },
    step(W) {
      for (let i = 0; i < max; i++) {
        if (!state[i]) continue;
        const q = i * 4;
        let x = S.cur[q];
        let y = S.cur[q + 1];
        let a = S.cur[q + 2];
        age[i] += STEP;
        if (state[i] === 1) {
          const wx = W.windAt(x, y);
          const wy = -Math.abs(wx) * 0.12 * noise1(seed + i * 17, W.t * 1.3 + i);
          const rx = vx[i] - wx;
          const ry = vy[i] - wy;
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          const rt = rx * ca + ry * sa;
          const rn = -rx * sa + ry * ca;
          const ft = -kt * rt;
          const fn = -kn * rn;
          vx[i] += (ft * ca - fn * sa) * STEP;
          vy[i] += (ft * sa + fn * ca + g) * STEP;
          om[i] += (-kq * rt * rn * 10 - kw * om[i]) * STEP;
          om[i] = clamp(om[i], -14, 14);
          a += om[i] * STEP;
          S.cur[q + 3] += (fw[i] + om[i] * 0.35) * STEP;
          x += vx[i] * STEP;
          y += vy[i] * STEP;
          const onWater = o.water?.spans(x);
          const gy = onWater ? o.water.surfaceAt(x) : ground(x);
          if (y >= gy) {
            y = gy;
            if (onWater) {
              state[i] = 3;
              o.water.splash(x, Math.min(18, Math.abs(vy[i]) * 0.25), 6);
            } else state[i] = 2;
            vx[i] = vy[i] = om[i] = 0;
            rest[i] = 0;
          }
        } else {
          rest[i] += STEP;
          // (lying: eases down flat; floating: rides the surface and drifts)
          const flat = Math.round(a / Math.PI) * Math.PI;
          a += (flat - a) * (1 - Math.exp(-STEP / 0.12));
          if (state[i] === 3) {
            if (!o.water?.spans(x)) state[i] = 2;
            else {
              x += (o.water.flow ?? 0) * STEP + W.windAt(x, y) * 0.004;
              y = o.water.surfaceAt(x) - 0.3;
              a = flat + o.water.slopeAt(x);
            }
          } else {
            y = ground(x);
            const gl = W.gustAt(x);
            if (Math.abs(gl) > (o.liftAt ?? 55) && hash(seed + i, W.k, 7) < 0.02) {
              state[i] = 1;
              vy[i] = -40 - 30 * hash(seed + i, W.k, 8);
              vx[i] = gl * 0.4;
              y -= 1;
            }
          }
          if (rest[i] > life + 1.5) state[i] = 0;
        }
        S.cur[q] = x;
        S.cur[q + 1] = y;
        S.cur[q + 2] = a;
      }
    },
    pose(u = F.W?.u ?? 0) {
      const out = [];
      for (let i = 0; i < max; i++) {
        if (!state[i]) continue;
        const q = i * 4;
        const fl = Math.cos(S.at(q + 3, u));
        const flip = state[i] === 1 ? fl : Math.sign(fl) || 1;
        out.push({ x: S.at(q, u), y: S.at(q + 1, u), a: S.at(q + 2, u), flip, size: size[i], ci: ci[i], alpha: rest[i] > life ? clamp(1 - (rest[i] - life) / 1.5, 0, 1) : clamp(age[i] / 0.15, 0, 1), state: state[i] });
      }
      return out;
    },
    reset() {
      state.fill(0);
      S.zero();
    },
    settled() {
      for (let i = 0; i < max; i++) if (state[i] === 1) return false;
      return true;
    },
    finite() {
      return finite(S.cur) && finite(vx) && finite(vy);
    },
  };
  return F;
}
