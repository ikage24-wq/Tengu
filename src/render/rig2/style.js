// Rig 2's style options (docs/rigging.md section 15): looks borrowed from 2D animation that a rig may turn on for
// a close-up, a cutscene or a special move. Every one is off unless asked for (m.r2style, or a rig's own
// spec.style); a rig that doesn't ask is drawn exactly as before (rig2/makerig.js only calls in here when one is
// set). None of them ever stretches or squashes a body: each is a hold, a freeze or an effect drawn over it.
//
//   m.r2style = {
//     limited: { on: 2 },          on twos (2) or threes (3): the body holds each pose for 2 or 3 film frames
//                                  (12 or 8 poses a second, `fps` to set it outright), jumping to the next, while
//                                  the camera, the effects and the physics keep the full rate (that's what makes
//                                  it read as style, not lag; anime, Guilty Gear Xrd, Spider-Verse). `root: false`
//                                  lets the body's place in the world move every frame (default: held with the
//                                  pose, so a planted foot never slides).
//     smear: { speed: 3, kind: 'both' },   a very fast limb (faster than `speed` body heights a second) leaves a
//                                  soft streak along its path ('streak'), ghost copies of itself a frame and two
//                                  back ('ghost'), or both: drawn as an effect over the limb (the streak) and behind
//                                  the body (the ghosts), never by stretching it. `len` (s) how long a streak
//                                  trails, `ghosts` how many copies, `gap` (s) between them, `color`.
//     impact: { on: ['heavy'], dur: 2 / 60, colors: [burst, figure, rim] },  on a big hit, a frame or two where
//                                  the figure flashes to a few flat colours (a flat silhouette, a rim round it,
//                                  a burst behind; anime impact frames); at most one every `every` s (0.6).
//     hitStop: { on: ['strike'], dur: 4 / 60 },   a few frames' freeze on a heavy hit (fighting games): the body,
//                                  its springs and its physics stop dead, then go on from where they were; the
//                                  time lost is made up over the next moments (`repay`, 0.5: half as fast again)
//                                  so the rig never falls behind the game.
//   }
// What sets them off (`on`): 'strike' the rig's own blow landing (the rig tells: markStrike, or a rig's attack
// reaching its blow), 'heavy' a heavy blow (its own heavy moves, or m.r2impact = the time of a big hit, set by
// the game or a dev page; a heavy blow is a strike too), 'hit' the rig taking a hit (bosses never do: super
// armour keeps their hit clock still).

export const IMPACT_COLORS = ['#fff3d6', '#3a2448', '#ff8fbd'];
const smooth = (u) => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};
const rgba = (hex, al) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, al)).toFixed(3)})`;
};
const listOf = (v, def) => (v == null ? def : Array.isArray(v) ? v : [v]);
const fires = (on, kind) => on.includes(kind) || (kind === 'heavy' && on.includes('strike'));

// The style's state, kept on the rig's own state.
const stateOf = (st) => (st._r2sty ??= { lag: 0, freezeTo: -1, impactAt: -9, lastImpact: -9, seenHit: undefined, seenHeavy: undefined, events: [], hold: null, tips: {}, mats: [], flip: null, realNow: 0 });

// A blow of the rig's own landing now ('strike', or 'heavy'): rigs call this on the frame their blow lands.
export function markStrike(st, kind = 'strike') {
  stateOf(st).events.push(kind);
}

// The rig's clock for this frame (hit-stop): `a` as it is, or a copy whose clock is frozen during a freeze and
// running a little fast afterwards until it has caught up. Also takes this frame's triggers.
export function styleClock(st, sty, m, a) {
  const S = stateOf(st);
  const now = a.now ?? 0;
  S.realNow = now;
  // (what happened since the last frame)
  const ev = S.events.splice(0);
  if (a.mo) {
    if (S.seenHit !== undefined && a.mo.hitT !== S.seenHit && m.hp > 0) ev.push('hit');
    S.seenHit = a.mo.hitT ?? null;
  }
  if (m.r2impact != null && m.r2impact !== S.seenHeavy && now >= m.r2impact) {
    S.seenHeavy = m.r2impact;
    ev.push('heavy');
  }
  const hs = sty.hitStop;
  const im = sty.impact;
  for (const kind of ev) {
    if (hs && fires(listOf(hs.on, ['strike']), kind)) S.freezeTo = Math.max(S.freezeTo, now + (hs.dur ?? 4 / 60));
    if (im && fires(listOf(im.on, ['heavy']), kind) && now - S.lastImpact >= (im.every ?? 0.6)) S.impactAt = S.lastImpact = now;
  }
  if (!hs) return a;
  const dt = Math.max(0, a.dt ?? 0);
  let rdt = dt;
  const frozen = now < S.freezeTo;
  if (frozen) {
    S.lag += dt;
    rdt = 0;
  } else if (S.lag > 0) {
    const pay = Math.min(S.lag, dt * (hs.repay ?? 0.5));
    S.lag -= pay;
    rdt = dt + pay;
  }
  if (!frozen && S.lag <= 0 && rdt === dt) return a;
  return { ...a, dt: rdt, now: now - S.lag, t: (a.t ?? 0) - S.lag, hurtAgo: a.hurtAgo == null ? a.hurtAgo : a.hurtAgo - S.lag, r2frozen: frozen };
}

// Limited animation: the pose drawn this frame (held on twos or threes), and how far to shift the drawing so the
// body stays where it was in the world when that pose was taken. null when it's off.
export function styleHold(st, sty, S, m, a) {
  const lim = sty.limited;
  if (!lim) return null;
  const fps = lim.fps ?? 24 / (lim.on ?? 2);
  const k = Math.floor((a.now ?? 0) * fps + 1e-6);
  const St = stateOf(st);
  const h = St.hold;
  if (!h || h.k !== k || h.flip !== a.flip) St.hold = { k, S: { ...S }, mx: m.x ?? 0, my: m.y ?? 0, flip: a.flip };
  const H = St.hold;
  const root = lim.root !== false;
  return { S: H.S, dx: root ? H.mx - (m.x ?? 0) : 0, dy: root ? H.my - (m.y ?? 0) : 0 };
}

// ---------- Smears ----------
// (the smears' clock: the frame's time, or with limited animation on, the held pose's own step, so a smear is
// drawn with the pose it belongs to and held with it, never flickering between held frames)
const clockOf = (sty, a) => {
  const lim = sty.limited;
  if (!lim) return { now: a.now ?? 0, win: 1 / 60 };
  const fps = lim.fps ?? 24 / (lim.on ?? 2);
  return { now: Math.floor((a.now ?? 0) * fps + 1e-6) / fps, win: 1 / fps };
};
// Each frame, after the body is placed: `tips` { name: { at: [x, y], limb, r } } (the rig's drawn space: its fist,
// toe, tail tip... each with the limb it ends and its size in px) and `mats` (the limb parts' matrices, for the
// ghosts). Kept in world-fixed terms so a body moving through the world smears too.
export function styleTrack(st, sty, m, a, tips, mats) {
  const sm = sty.smear;
  if (!sm) return;
  const S = stateOf(st);
  const sx = a.flip ? -1 : 1;
  const { now } = clockOf(sty, a);
  if (S.flip !== a.flip) {
    S.tips = {};
    S.mats = [];
    S.flip = a.flip;
  }
  const ox = sx * (m.x ?? 0);
  const oy = m.y ?? 0;
  for (const [name, tp] of Object.entries(tips ?? {})) {
    const h = (S.tips[name] ??= { pts: [], limb: tp.limb, r: tp.r });
    h.limb = tp.limb;
    h.r = tp.r;
    const last = h.pts[h.pts.length - 1];
    if (last && now <= last[0]) {
      if (now < last[0] - 1e-9) h.pts.length = 0;
      else h.pts.pop();
    }
    h.pts.push([now, tp.at[0] + ox, tp.at[1] + oy]);
    while (h.pts.length > 2 && h.pts[1][0] < now - 0.3) h.pts.shift();
  }
  if (mats) {
    const L = S.mats;
    if (L.length && now <= L[L.length - 1].t) L.length = now < L[L.length - 1].t - 1e-9 ? 0 : L.length - 1;
    L.push({ t: now, ox, oy, M: mats });
    while (L.length > 2 && L[1].t < now - 0.2) L.shift();
  }
}
// A tip's speed now (px a second), over the last `win` s of its path (the same at any frame rate).
function speedOf(h, now, win) {
  const P = h.pts;
  if (P.length < 2) return 0;
  const a = P[P.length - 1];
  const want = now - win;
  let i = P.length - 2;
  while (i > 0 && P[i][0] > want) i--;
  const b = P[i];
  const dt = a[0] - b[0];
  return dt > 1e-6 ? Math.hypot(a[1] - b[1], a[2] - b[2]) / dt : 0;
}
// How strongly each tip smears now (0..1), from how far past the threshold its speed is.
function smearOf(sty, h, clk, size) {
  const thr = (sty.smear.speed ?? 3) * size;
  const v = speedOf(h, clk.now, clk.win);
  return smooth((v - thr) / (thr * 0.6));
}
// The ghosts to draw behind the body this frame: [{ M (matrices then, moved into today's place), alpha, limb }].
export function styleGhosts(st, sty, m, a, size) {
  const sm = sty.smear;
  if (!sm || (sm.kind ?? 'both') === 'streak') return [];
  const S = stateOf(st);
  const clk = clockOf(sty, a);
  const now = clk.now;
  const sx = a.flip ? -1 : 1;
  const out = [];
  const n = sm.ghosts ?? 2;
  const gap = Math.max(sm.gap ?? 1 / 60, clk.win);
  for (const h of Object.values(S.tips)) {
    if (!h.limb) continue;
    const k = smearOf(sty, h, clk, size);
    if (k <= 0.01) continue;
    for (let i = n; i >= 1; i--) {
      const want = now - gap * i;
      let best = null;
      for (const f of S.mats) if (!best || Math.abs(f.t - want) < Math.abs(best.t - want)) best = f;
      if (!best || Math.abs(best.t - want) > gap * 0.75 || best.t >= now) continue;
      // (where the body was then, moved into where it is now: a body moving through the world leaves them behind)
      const dx = best.ox - sx * (m.x ?? 0);
      const dy = best.oy - (m.y ?? 0);
      const M = {};
      for (const [name, q] of Object.entries(best.M)) M[name] = [q[0], q[1], q[2], q[3], q[4] + dx, q[5] + dy];
      out.push({ M, alpha: k * (0.52 - (i - 1) * (0.3 / Math.max(1, n))), limb: h.limb });
    }
  }
  return out;
}
// The streaks, over the limbs: a soft ribbon along each fast tip's path these last moments, widest just behind
// the tip and fading to nothing at its tail, stopping short of the tip so the fist or foot itself shows.
export function drawStreaks(ctx, st, sty, m, a, size) {
  const sm = sty.smear;
  if (!sm || (sm.kind ?? 'both') === 'ghost') return;
  const S = stateOf(st);
  const clk = clockOf(sty, a);
  const now = clk.now;
  const sx = a.flip ? -1 : 1;
  const len = Math.max(sm.len ?? 0.07, clk.win * 1.5);
  const col = sm.color ?? '#ffffff';
  for (const h of Object.values(S.tips)) {
    const k = smearOf(sty, h, clk, size);
    if (k <= 0.01) continue;
    const ox = sx * (m.x ?? 0);
    const oy = m.y ?? 0;
    const pts = h.pts.filter((p) => p[0] >= now - len).map((p) => [p[1] - ox, p[2] - oy]);
    if (pts.length < 2) continue;
    // (back off the tip by about its own size, along the path)
    const r = Math.max(0.6, h.r ?? size * 0.05);
    let cut = r * 0.7;
    while (pts.length > 2 && cut > 0) {
      const [p, q] = [pts[pts.length - 1], pts[pts.length - 2]];
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d > cut) {
        pts[pts.length - 1] = [p[0] + ((q[0] - p[0]) * cut) / d, p[1] + ((q[1] - p[1]) * cut) / d];
        cut = 0;
      } else {
        pts.pop();
        cut -= d;
      }
    }
    const n = pts.length;
    const side = (i) => {
      const p = pts[Math.min(n - 1, i + 1)];
      const q = pts[Math.max(0, i - 1)];
      const dx = p[0] - q[0];
      const dy = p[1] - q[1];
      const d = Math.hypot(dx, dy) || 1;
      return [-dy / d, dx / d];
    };
    const ribbon = (wid) => {
      const L = [];
      const R = [];
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const w = wid * Math.sin((Math.PI / 2) * u) ** 0.8;
        const [nx, ny] = side(i);
        L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]);
        R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
      }
      ctx.beginPath();
      L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
      ctx.closePath();
    };
    const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[n - 1][0], pts[n - 1][1]);
    g.addColorStop(0, rgba(col, 0));
    g.addColorStop(1, rgba(col, 0.5 * k));
    ctx.save();
    ctx.fillStyle = g;
    ribbon(r * 1.15);
    ctx.fill();
    const g2 = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[n - 1][0], pts[n - 1][1]);
    g2.addColorStop(0.3, rgba(col, 0));
    g2.addColorStop(1, rgba(col, 0.85 * k));
    ctx.fillStyle = g2;
    ribbon(r * 0.45);
    ctx.fill();
    ctx.restore();
  }
}

// ---------- Impact frames ----------
// This frame's impact, if one is showing: { u (0..1 through it), colors, seed }, else null.
export function impactNow(st, sty) {
  const im = sty.impact;
  if (!im) return null;
  const S = stateOf(st);
  const u = (S.realNow - S.impactAt) / (im.dur ?? 2 / 60);
  return u >= 0 && u < 1 - 1e-6 ? { u, colors: im.colors ?? IMPACT_COLORS, seed: S.impactAt } : null;
}
// The figure drawn in a few flat colours: `paint(g)` draws the rig into any context, in the rig's own space as it
// stands in `ctx` now; `box` its bounds there [x0, y0, x1, y1]. A burst behind, a rim round the figure, the figure.
let FLAT = null;
let RIM = null;
const canvasOf = (c, w, h) => {
  if (!c) c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas');
  if (c.width < w) c.width = w;
  if (c.height < h) c.height = h;
  return c;
};
export function drawImpact(ctx, paint, box, imp) {
  const T = ctx.getTransform();
  const corner = (x, y) => [T.a * x + T.c * y + T.e, T.b * x + T.d * y + T.f];
  const cs = [corner(box[0], box[1]), corner(box[2], box[1]), corner(box[0], box[3]), corner(box[2], box[3])];
  const pad = 6;
  const X0 = Math.floor(Math.min(...cs.map((c) => c[0]))) - pad;
  const Y0 = Math.floor(Math.min(...cs.map((c) => c[1]))) - pad;
  const W = Math.min(2048, Math.ceil(Math.max(...cs.map((c) => c[0]))) + pad - X0);
  const Hh = Math.min(2048, Math.ceil(Math.max(...cs.map((c) => c[1]))) + pad - Y0);
  if (!(W > 0 && Hh > 0)) {
    paint(ctx);
    return;
  }
  FLAT = canvasOf(FLAT, W, Hh);
  RIM = canvasOf(RIM, W, Hh);
  const g = FLAT.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  g.clearRect(0, 0, FLAT.width, FLAT.height);
  g.setTransform(T.a, T.b, T.c, T.d, T.e - X0, T.f - Y0);
  paint(g);
  const [cBurst, cFig, cRim] = imp.colors;
  // (the figure, flattened to one colour)
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = cFig;
  g.fillRect(0, 0, W, Hh);
  g.globalCompositeOperation = 'source-over';
  // (its rim: the silhouette spread a couple of pixels each way, in the rim colour)
  const rg = RIM.getContext('2d');
  rg.setTransform(1, 0, 0, 1, 0, 0);
  rg.globalCompositeOperation = 'source-over';
  rg.globalAlpha = 1;
  rg.clearRect(0, 0, RIM.width, RIM.height);
  const scale = Math.hypot(T.a, T.b) || 1;
  const rr = Math.max(1.5, Math.min(5, scale * 1.3));
  for (let i = 0; i < 8; i++) rg.drawImage(FLAT, 0, 0, W, Hh, Math.cos((i * Math.PI) / 4) * rr, Math.sin((i * Math.PI) / 4) * rr, W, Hh);
  rg.globalCompositeOperation = 'source-in';
  rg.fillStyle = cRim;
  rg.fillRect(0, 0, W, Hh);
  rg.globalCompositeOperation = 'source-over';
  // (the burst: a flat star of spikes behind, seeded by the hit so it never flickers between frames)
  const cx = X0 + W / 2;
  const cy = Y0 + Hh * 0.55;
  const R = Math.max(W, Hh) * 0.62;
  const n = 14;
  let s = Math.floor(Math.abs(imp.seed * 997)) % 2147483647 || 7;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = cBurst;
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const an = (i * Math.PI) / n + rnd() * 0.12;
    const rad = i % 2 ? R * (0.42 + rnd() * 0.12) : R * (0.85 + rnd() * 0.3);
    const x = cx + Math.cos(an) * rad;
    const y = cy + Math.sin(an) * rad;
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.drawImage(RIM, 0, 0, W, Hh, X0, Y0, W, Hh);
  ctx.drawImage(FLAT, 0, 0, W, Hh, X0, Y0, W, Hh);
  ctx.restore();
}
