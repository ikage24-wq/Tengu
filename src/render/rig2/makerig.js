// Rig 2's rig builder (docs/rigging.md section 11, 2026-11-30): render/mobs/rig.js's makeRig, with its soft
// layers (the loose parts: ears, tails, coat flaps, petals, fins, feelers, dangling legs) moved onto Rig 2's
// fixed physics clock. Every part keeps the tuning it was given (k, c, gain, turn, hang, max, flutter: see
// rig.js's Soft layers); only the stepping changes: fixed 1/120 s steps on an accumulator, the attach point
// eased across the steps from the last frame's to this one's, the felt acceleration smoothed over 1/30 s,
// and the angle drawn eased between the last two steps. So a part swings the same at 30, 60 or 144 frames
// a second, never blows up on a lag spike, and a teleport or a turn round starts it afresh instead of
// flinging it. Everything else is rig.js's own, re-exported unchanged; rig.js itself is never edited (every
// monster already built uses it).
//
// The animal bases (render/mobs/blank<family>.js) build on this. Monsters already built keep their own
// copies of the old bases and never see it.
//
// Opt-in hooks (2026-11-30; a rig or a monster that sets none of them is drawn exactly as before):
//   spec.exact(S, m, a, st)   after the springs: a rig may set channels outright and take over their springs'
//                             state (the human-style bases' jump arc: the body flies a true arc, then hands its
//                             height and speed back to the springs on landing, so nothing pops)
//   m.r2style / spec.style    the style options (rig2/style.js): limited animation on twos or threes, smears and
//                             ghost multiples on fast limbs, impact frames, hit-stop
//   spec.styleTips(matOf, a, S)  for smears: { name: { at: [x, y], limb, r } }, the fast-moving tips (fists, toes)
//   spec.styleSize            for smears: the body's height in px (speeds are in heights a second)
//   spec.ghost(ctx, a, M, limb, alpha)  for ghost multiples: draws `limb` with the matrices M (part -> matrix);
//                             without it, a limb's parts (spec.styleLimbs[limb]) are drawn from their sprites
//   spec.styleStrikes         true: the rig tells its own blows (style.js markStrike) instead of the generic guess
//   spec.styleBox             the figure's bounds in its own space, for impact frames ([x0, y0, x1, y1])
// With limited animation on, the soft layers and a rig's own physics (a.r2matLive) still follow the live pose
// every frame; only the drawing holds.
//
// Control rigs (opt-in, 2026-11-30, docs/rigging.md section 20; the studio's Animation tool, tools/studio/core/ctrl*.js):
//   rig.spec                  the spec the rig was built from, for the studio to place its bones (read only)
//   m.r2ctrl                  the studio's control rig holds the rig: a.r2ctrlW = 1 (a rig may hand its bones over
//                             to the channels the control rig works out, render/mobs/blankrigs.js)
//   a move with `bake`        a move made on a control rig: its controls' keys baked frame by frame, { fps, n, ch:
//                             { channel: [values] | value } }, played exactly after the springs (blended in over 0.15 s
//                             and out over 0.3 s as every made move is, the springs carrying on from where it leaves
//                             them); a.r2ctrlW is how far it holds the rig (0..1). A move without `bake` plays as before.

export * from '../mobs/rig.js';
import { spring, kick, attackPhase, clamp, TAU, sampleMove, smooth } from '../mobs/rig.js';
import { blit } from '../pixel.js';
import { styleClock, styleHold, styleTrack, styleGhosts, drawStreaks, impactNow, drawImpact, markStrike } from './style.js';
import { MOVES } from '../../data/moves/index.js';
import { SPRING_EDITS } from '../../data/moves/springs/index.js';

export const STEP = 1 / 120;
const SMOOTH = 1 - Math.exp(-STEP * 30);

// (as rig.js's withMove: a move made in the studio laid over the rig's goals)
function withMove(m, a, goals) {
  const mv = m.dataMove ? m.dataMove.data ?? MOVES[m.def?.id]?.[m.dataMove.name] : null;
  if (!mv) return goals;
  const t = (a.now ?? 0) - (m.dataMove.at ?? 0);
  const out = mv.loop ? Infinity : (mv.len ?? 1) + 0.3;
  if (t > out) {
    m.dataMove = null;
    return goals;
  }
  if (t < 0) return goals;
  const { ch, face } = sampleMove(mv, t);
  const w = smooth(Math.min(t / 0.15, (out - t) / 0.3));
  const g = { ...goals };
  for (const [k, v] of Object.entries(ch)) g[k] = (g[k] ?? v) + (v - (g[k] ?? v)) * w;
  if (face && w > 0.5) a.face = face;
  return g;
}

// (opt-in: a move made on a control rig, baked; null for any other move: { mv, t, w } with w its blend weight)
function bakeOf(m, a) {
  const mv = m.dataMove ? m.dataMove.data ?? MOVES[m.def?.id]?.[m.dataMove.name] : null;
  if (!mv?.bake) return null;
  const t = (a.now ?? 0) - (m.dataMove.at ?? 0);
  const out = mv.loop ? Infinity : (mv.len ?? 1) + 0.3;
  if (t < 0 || t > out) return null;
  return { mv, t, w: smooth(Math.min(t / 0.15, (out - t) / 0.3)) };
}
// (its channels at this moment, laid over the sprung ones by its weight; each spring told where the channel now is
// and how fast it goes, so when the move lets go the springs carry on from there, never popping)
function playBake(S, st, { mv, t, w }) {
  const B = mv.bake;
  const fps = B.fps ?? 60;
  const n = Math.max(1, B.n ?? 1);
  const len = mv.len ?? (n - 1) / fps;
  const at = mv.loop && len > 0 ? ((t % len) + len) % len : t;
  const u = Math.max(0, Math.min(n - 1, at * fps));
  const i = Math.max(0, Math.min(n - 2, Math.floor(u)));
  const f = n > 1 ? u - i : 0;
  for (const [name, vals] of Object.entries(B.ch ?? {})) {
    const arr = Array.isArray(vals);
    const v = arr ? (n > 1 ? vals[i] + (vals[i + 1] - vals[i]) * f : vals[0]) : vals;
    if (!Number.isFinite(v)) continue;
    const cur = S[name];
    const x = Number.isFinite(cur) ? cur + (v - cur) * w : v;
    S[name] = x;
    const sp = st[name];
    if (sp && typeof sp === 'object' && 'x' in sp && 'v' in sp) {
      const speed = arr && n > 1 && u > 0 && u < n - 1 ? (vals[i + 1] - vals[i]) * fps : 0;
      sp.x = x;
      sp.v = speed * w + sp.v * (1 - w);
    }
  }
}

// ---------- Soft layers on the fixed clock ----------
const softKey = (p) => p.soft.key ?? p.name.replace(/~.*$/, '');
const wrapAngle = (v) => Math.atan2(Math.sin(v), Math.cos(v));
const SOFT_ZONE = 0.7;
function softStop(th, max) {
  const z = max * SOFT_ZONE;
  const a = Math.abs(th);
  return a <= z ? th : Math.sign(th) * (z + (max - z) * Math.tanh((a - z) / (max - z)));
}
function softGoal(g, max) {
  const m = max * 0.97;
  const z = m * SOFT_ZONE;
  const a = Math.abs(g);
  return a <= z ? g : Math.sign(g) * (z + (m - z) * Math.tanh((a - z) / (m - z)));
}
function softSwing(p, base, x, y, pose, m, a, st, swung) {
  const key = softKey(p);
  if (key in swung) return swung[key];
  const o = p.soft;
  const s = ((st._soft2 ??= {})[key] ??= { th: 0, w: 0, prev: 0, acc: 0, hist: null, sa: [0, 0, 0] });
  const dt = Math.min(0.1, Math.max(0, a.dt ?? 0));
  // Where the layer hangs from, in the world (the rig's space plus the monster's own travel).
  const sx = a.flip ? -1 : 1;
  const px = base[0] * x + base[2] * y + base[4] + sx * (m.x ?? 0);
  const py = base[1] * x + base[3] * y + base[5] + (m.y ?? 0);
  const pa = Math.atan2(base[1], base[0]);
  // (a turn round, a teleport, a scene cut: followed afresh from here, never flung)
  const fresh = s.fx === undefined || s.flip !== a.flip || Math.hypot(px - s.fx, py - s.fy) > 60;
  if (fresh) {
    s.hist = null;
    s.sa = [0, 0, 0];
  }
  const from = fresh ? [px, py, pa] : [s.fx, s.fy, s.fa];
  const [dx, dy] = o.dir ?? [0, 1];
  const len = Math.max(1, Math.hypot(dx, dy));
  const k = o.k ?? 140;
  const c = o.c ?? 9;
  const gain = o.gain ?? 1;
  const turn = o.turn ?? 0.8;
  const max = ((o.max ?? 32) * Math.PI) / 180;
  const z = max * SOFT_ZONE;
  s.acc += dt;
  const n = Math.floor(s.acc / STEP + 1e-9);
  s.acc -= n * STEP;
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    const q = [from[0] + (px - from[0]) * u, from[1] + (py - from[1]) * u, from[2] + wrapAngle(pa - from[2]) * u];
    // (its attach point's acceleration and its parent's turning, from the last three steps, smoothed)
    const h = s.hist;
    if (h && h.length === 2) {
      const ax = (q[0] - 2 * h[0][0] + h[1][0]) / (STEP * STEP);
      const ay = (q[1] - 2 * h[0][1] + h[1][1]) / (STEP * STEP);
      const aa = (wrapAngle(q[2] - h[0][2]) - wrapAngle(h[0][2] - h[1][2])) / (STEP * STEP);
      s.sa[0] += (clamp(ax, -4000, 4000) - s.sa[0]) * SMOOTH;
      s.sa[1] += (clamp(ay, -4000, 4000) - s.sa[1]) * SMOOTH;
      s.sa[2] += (clamp(aa, -600, 600) - s.sa[2]) * SMOOTH;
    }
    s.hist = h ? [q, h[0]] : [q];
    const t = (a.t ?? 0) - (n - i) * STEP;
    const flutter = (((o.flutter ?? 0) * Math.PI) / 180) * Math.sin(t * TAU * (o.hz ?? 0.7) + (key.length * 1.7) % TAU);
    const goal = softGoal(-(o.hang ?? 0) * wrapAngle(q[2] + pose) + flutter, max);
    const ang = q[2] + pose + softStop(s.th, max);
    const ux = (Math.cos(ang) * dx - Math.sin(ang) * dy) / len;
    const uy = (Math.sin(ang) * dx + Math.cos(ang) * dy) / len;
    const push = (gain * (uy * s.sa[0] - ux * s.sa[1])) / len;
    let acc = -k * (s.th - goal) - c * s.w + push - turn * s.sa[2];
    const over = Math.abs(s.th) - z;
    if (over > 0) acc -= Math.sign(s.th) * k * 4 * over + c * 8 * Math.min(1, over / (max - z)) * s.w;
    s.prev = s.th;
    s.w += acc * STEP;
    s.th += s.w * STEP;
    if (Math.abs(s.th) > max * 3) {
      s.th = Math.sign(s.th) * max * 3;
      s.w = 0;
    }
    if (!Number.isFinite(s.th)) Object.assign(s, { th: 0, w: 0, prev: 0 });
  }
  Object.assign(s, { fx: px, fy: py, fa: pa, flip: a.flip });
  return (swung[key] = softStop(s.prev + (s.th - s.prev) * (s.acc / STEP), max));
}

// ---------- A rig from a spec (as rig.js's makeRig; see there for the spec) ----------
export function makeRig(spec) {
  const { w, h } = spec;
  return {
    w,
    h,
    rig2: true,
    spec,
    draw(ctx, m, a0) {
      const st = (a0.mo.rig ??= {});
      // (the style options: only when asked for; `a` is then this frame's clock, a hit-stop's frozen one)
      const sty = m.r2style ?? spec.style ?? null;
      const a = sty ? styleClock(st, sty, m, a0) : a0;
      const dt = a.dt;
      // (control rigs, opt-in: the studio holding the rig, or a move baked from one playing)
      const bk = bakeOf(m, a);
      if (bk || m.r2ctrl) a.r2ctrlW = m.r2ctrl ? 1 : bk.w;
      a.walkW = spring(st, '_walk', a.moving ? 1 : 0, 60, 16, dt);
      a.wp = ((m.odo ?? 0) / (spec.stride ?? 56)) * TAU;
      a.ph = attackPhase(m, a.now, spec.recover);
      a.face = m.hp <= 0 ? 'dead' : a.ph.atk ? 'angry' : a.mood;
      a.atk = a.ph.atk ? 1 : 0;
      a.calm = spring(st, '_calm', !a.moving && !a.ph.atk && m.hp > 0 && (a.hurtAgo ?? 9) > 3 ? 1 : 0, 40, 13, dt);
      if (st._flip !== undefined && st._flip !== a.flip && m.hp > 0) for (const [k, v] of Object.entries(spec.turnKick ?? { tilt: 160, lift: -40 })) kick(st, k, v);
      st._flip = a.flip;
      if (a.mo.hitT !== st._hit) {
        st._hit = a.mo.hitT;
        if (m.hp > 0) for (const [k, v] of Object.entries(spec.kick ?? { tilt: -2 })) kick(st, k, v);
      }
      const fast = a.ph.strike > 0 || a.ph.antic > 0.8 || Boolean(spec.fastNow?.(m, a));
      const S = {};
      const edits = SPRING_EDITS[m.def?.id];
      const sp = (name, goal, def) => {
        let [k, c] = edits?.[name] ?? spec.springs?.[name] ?? def;
        const ws = spec.walkStiff?.[name];
        if (ws && a.walkW > 0) {
          k += (ws[0] - k) * a.walkW;
          c += (ws[1] - c) * a.walkW;
        }
        const f = fast && spec.fast?.includes(name);
        S[name] = spring(st, name, goal, f ? Math.max(k, 800) : k, f ? Math.max(c, 44) : c, dt);
      };
      const H = globalThis.__tenguRig?.get(m);
      let goals = withMove(m, a, spec.pose(m, a));
      if (H?.goals) goals = H.goals(goals, m, a) ?? goals;
      for (const [name, goal] of Object.entries(goals)) sp(name, goal, [220, 20]);
      if (spec.follow) for (const [name, goal] of Object.entries(spec.follow(S, a))) sp(name, goal, [90, 7]);
      if (bk) playBake(S, st, bk);
      if (H?.exact) Object.assign(S, H.exact(S, m, a) ?? {});
      if (spec.exact) spec.exact(S, m, a, st);
      // (limited animation: the pose drawn, held on twos or threes; the live one `S` still drives the physics)
      const hold = sty ? styleHold(st, sty, S, m, a) : null;
      const SD = hold ? hold.S : S;
      const swung = {};
      const matsOf = (SS, mats) => {
        const matOf = (p) => {
          if (typeof p === 'string') p = spec.byName[p];
          if (!p) return null;
          if (mats[p.name]) return mats[p.name];
          const base = p.parent ? matOf(spec.byName[p.parent]) ?? [1, 0, 0, 1, 0, 0] : [1, 0, 0, 1, 0, 0];
          const [x, y] = p.at ? p.at(SS, a) : [0, 0];
          let r = p.rot ? p.rot(SS, a) : 0;
          if (p.soft) r += softSwing(p, base, x, y, r, m, a, st, swung);
          const c = Math.cos(r);
          const s = Math.sin(r);
          const [A, B, C, D, E, F] = base;
          const tx = A * x + C * y + E;
          const ty = B * x + D * y + F;
          return (mats[p.name] = [A * c + C * s, B * c + D * s, -A * s + C * c, -B * s + D * c, tx, ty]);
        };
        return matOf;
      };
      spec.byName ??= Object.fromEntries(spec.parts.map((p) => [p.name, p]));
      const matOf = matsOf(SD, {});
      if (hold) {
        // (the soft layers swing from the live pose every frame, their swing then laid on the held bones)
        const matLive = matsOf(S, {});
        for (const p of spec.parts) if (p.soft) matLive(p);
        a.r2matLive = matLive;
      }
      const look = { flash: a.flash, alpha: a.alpha, soft: Boolean(spec.soft) };
      ctx.save();
      if (hold && (hold.dx || hold.dy)) ctx.translate(hold.dx, hold.dy);
      if (a.flip) ctx.scale(-1, 1);
      // (the studio's look at the parts is taken after the drawing: a rig that places bones in `under` (the
      // four-legged bases' IK legs) has them placed by then; read before, the bones were stuck where they started)
      const seenBase = H?.seen ? ctx.getTransform() : null;
      const fade = clamp(look.alpha ?? 1, 0, 1);
      // (styles: a blow of its own landing, for a rig that doesn't tell: its attack reaching the blow)
      if (sty && !spec.styleStrikes) {
        const landed = a.ph.since >= 0.05 && a.ph.since < 0.3;
        if (landed && st._r2hitAt !== m.attackAt) {
          st._r2hitAt = m.attackAt;
          markStrike(st, 'strike');
        }
      }
      const size = spec.styleSize ?? h ?? 40;
      const paint = (g) => {
        if (spec.under) {
          g.save();
          g.globalAlpha *= fade;
          spec.under(g, m, a, SD, matOf);
          g.restore();
        }
        // (ghost multiples of a fast limb, behind the body)
        if (sty?.smear) {
          for (const gh of styleGhosts(st, sty, m, a, size)) {
            g.save();
            g.globalAlpha *= fade;
            if (spec.ghost) spec.ghost(g, a, gh.M, gh.limb, gh.alpha);
            else
              for (const name of spec.styleLimbs?.[gh.limb] ?? [gh.limb]) {
                const p = spec.byName[name];
                const M = gh.M[name];
                if (!p?.s || !M) continue;
                const pv = typeof p.pivot === 'function' ? p.pivot(a, SD) : p.pivot;
                g.save();
                g.transform(...M);
                blit(g, p.s(a, SD), -pv[0], -pv[1], { ...look, alpha: look.alpha * gh.alpha });
                g.restore();
              }
            g.restore();
          }
        }
        for (const p of spec.parts) {
          if (!p.s || (p.when && !p.when(a, SD))) continue;
          const lk = p.alpha ? { ...look, alpha: look.alpha * clamp(p.alpha(a, SD), 0, 1) } : look;
          if (lk.alpha <= 0.01) continue;
          const M = matOf(p);
          const s = p.s(a, SD);
          const pv = typeof p.pivot === 'function' ? p.pivot(a, SD) : p.pivot;
          g.save();
          g.transform(...M);
          if (p.clip) {
            const [cx, cy, cw, ch] = p.clip(a, SD);
            g.beginPath();
            g.rect(cx, cy, cw, ch);
            g.clip();
          }
          blit(g, s, -pv[0], -pv[1], lk);
          if (p.paint) {
            g.globalAlpha = lk.alpha ?? 1;
            p.paint(g, a, SD);
          }
          g.restore();
        }
        // (smears: the fast tips tracked, the streaks drawn over the limbs)
        if (sty?.smear) {
          const parts = sty.smear.parts ?? {};
          const tips = spec.styleTips
            ? spec.styleTips(matOf, a, SD)
            : Object.fromEntries(
                Object.entries(parts).map(([n, off]) => {
                  const M = matOf(n);
                  return [n, { at: M ? [M[0] * off[0] + M[2] * off[1] + M[4], M[1] * off[0] + M[3] * off[1] + M[5]] : [0, 0], limb: n, r: size * 0.05 }];
                }),
              );
          const keep = {};
          for (const list of Object.values(spec.styleLimbs ?? {})) for (const n of list) keep[n] = matOf(n);
          for (const n of Object.keys(parts)) keep[n] = matOf(n);
          styleTrack(st, sty, m, a, tips, keep);
          g.save();
          g.globalAlpha *= fade;
          drawStreaks(g, st, sty, m, a, size);
          g.restore();
        }
        if (spec.fx) {
          g.save();
          g.globalAlpha *= fade;
          spec.fx(g, m, a, SD, matOf);
          g.restore();
        }
      };
      const imp = sty ? impactNow(st, sty) : null;
      if (imp) drawImpact(ctx, paint, spec.styleBox ?? [-w * 0.8, -h * 1.05, w * 0.8, h * 0.12], imp);
      else paint(ctx);
      if (H?.seen) H.seen({ spec, S: SD, matOf, a, base: seenBase });
      ctx.restore();
    },
  };
}
