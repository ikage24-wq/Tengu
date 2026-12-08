// The Lamia clan's glide (2026-12-08, the player: "a realistic snake walk without her upper body moving a lot"). Only
// the machinery is shared: each lamia passes her own settings (her own folder's index.js), so each glides her own way.
//
// A snake's tail lies in sideways S-bends that stay put on the floor while the body slides through them, each bit
// following the one ahead. So the bends belong to the WORLD (her x, whichever way she faces): walking, she slides
// through them; stopped, they hold. Her tail keeps its length along the bends, so seen from the side it's drawn in
// where it turns toward or away from us, and a bend toward us sits a little lower on the floor (the floor seen a little
// from above) and a touch wider. No bends at her hips: her body comes straight down onto the tail and the first bend
// grows from there.
//
// G (design units):
//   amp, len    how far sideways a bend goes, how long one full S is
//   amp2, len2  (optional) a second, shorter wave on top: bends that come uneven, a wiggle in the line
//   view, near  how much a bend toward us drops on the floor, and widens
//   from, grow  where the bends start (her tail's x at her hips), over how much tail they grow to full
//   floor       the last tail point on the floor (the curl past it rides on it)
//   turn        (her painter's, for turnPhi) how long her tail takes to swing round behind her when she turns
//   rip, ripLen (optional) a ripple down her belly: the tail swelling and thinning in a wave that runs from her hips
//               to her tip as she goes (locked to the floor too, so it holds when she stops)
import { clamp } from '../bossart/kit.js';
import { TAU, spring, speedOf } from './anim.js';

export function glide(tp, tw, TAIL, wx, dir, G, phi = 0) {
  const env = (s) => {
    const u = clamp(s / G.grow, 0, 1);
    return u * u * (3 - 2 * u);
  };
  // (turning round, phi: her tail's line swung round from behind her, 0, through pointing away from us, PI/2, to her
  // front, PI, where it lay before she faced the other way; the bends' floor spots swing with it)
  const cp = Math.cos(phi);
  const sp = Math.sin(phi);
  const zAt = (x, s) => {
    const p = wx + x * dir * cp;
    return env(s) * (G.amp * Math.sin((p / G.len) * Math.PI * 2) + (G.amp2 ?? 0) * Math.sin((p / (G.len2 ?? 1)) * Math.PI * 2 + 1.3));
  };
  // (walk back from her hips along the bends, measuring the tail's own length, to where each point now lies)
  const want = [];
  for (let i = 0; i <= G.floor; i++) if (TAIL[i][0] < G.from) want.push(i);
  let x = G.from;
  let s = 0;
  let z = 0;
  let k = 0;
  const at = [];
  while (k < want.length) {
    const goal = G.from - TAIL[want[k]][0];
    if (s >= goal) {
      at[want[k]] = [x, z, s];
      k++;
      continue;
    }
    const nx = x - 0.5;
    const nz = zAt(nx, s);
    s += Math.hypot(0.5, nz - z);
    x = nx;
    z = nz;
  }
  const last = at[G.floor];
  for (let i = 0; i < tp.length; i++) {
    const q = at[i] ?? (i > G.floor ? last : null);
    let zb = 0;
    if (q) {
      tp[i][0] += q[0] - (i > G.floor ? TAIL[G.floor][0] : TAIL[i][0]);
      zb = q[1];
    }
    // (turning: each point swung round her middle, x = 0: what's behind her goes away from us and up the floor, a
    // bend's sideways swing turning to a side-to-side wiggle as the tail points away)
    let depth = zb;
    if (phi !== 0) {
      const px = tp[i][0];
      tp[i][0] = px * cp + zb * sp * 0.6;
      depth = px * sp + zb * Math.abs(cp);
    }
    tp[i][1] += depth * G.view;
    tw[i] *= Math.max(0.45, 1 + depth * G.near);
    // (the ripple: grown in from her hips like the bends, gone again by the curl)
    if (G.rip && q && i <= G.floor) tw[i] *= 1 + G.rip * env(q[2]) * Math.sin(((q[2] - wx * dir) / G.ripLen) * Math.PI * 2);
  }
}

// Her turn round (kept in her painter's memory st): when she comes to face the other way, the drawing flips at once,
// so her tail starts on her front (phi PI, where it lay) and swings round behind her to her back over `dur` seconds,
// a touch past and back (it has weight), returned as phi for glide(). 0 when she isn't turning.
// (eased in and out, so it gathers itself and settles, then a little past and back at the end: it has weight)
const turnAt = (u) => Math.PI * (1 - u * u * u * (u * (u * 6 - 15) + 10) - 0.07 * Math.sin(Math.PI * clamp((u - 0.5) / 0.5, 0, 1)));
export function turnPhi(st, dir, dt, dur) {
  if (st.gDir != null && st.gDir !== dir) {
    // turning back before the last turn is done: she is at angle p of the old way, which is pi - p of the new one,
    // so the sweep picks up there and swings back, never jumping to the far side
    if (st.gTurn != null) {
      const want = Math.PI - (st.gPhi ?? 0);
      let lo = 0, hi = 1;
      for (let k = 0; k < 18; k++) {
        const mid = (lo + hi) / 2;
        if (turnAt(mid) > want) lo = mid;
        else hi = mid;
      }
      st.gTurn = (lo + hi) / 2;
    } else st.gTurn = 0;
  }
  st.gDir = dir;
  if (st.gTurn == null) return (st.gPhi = 0);
  st.gTurn += clamp(dt ?? 0, 0, 0.05) / dur;
  if (st.gTurn >= 1) {
    st.gTurn = null;
    return (st.gPhi = 0);
  }
  return (st.gPhi = turnAt(st.gTurn));
}

// Where her body is in the glide, for her own moves to answer (each lamia's moves.js; only the numbers are shared):
//   ph       the phase of the bend her hips are passing (radians), by where she is on the floor, not the clock, so it
//            slows as she slows and holds when she stops; o.bend: her bend's length in game px
//   go       how fast she goes the way she faces (1 at o.pace px/s)
//   lean     a weight that runs after `go` and overshoots it (o.lean: [stiffness, damping]); lag = lean - go: setting
//            off it's behind (what she carries swings back), pulling up it runs on (it swings on)
//   tw, twC  turning round: her hips' twist and her chest's after it, 1 at the turn easing to 0 (o.twist)
//   hunting  stirred up (aggro or taunted); h and c: how much she's hunting or going about, times the walk w; hO: the
//            same h with its spring's overshoot (o.hunt), for her body to drop into the hunt and rise out of it (her
//            arms take h, so a held pose is never pushed past where it was drawn)
export function glideState(S, a, m, w, o) {
  const dt = a.dt ?? 0;
  const dir = m?.dir ?? 1;
  const hunting = (m?.aggroUntil ?? 0) > (a.now ?? 0) || (m?.tauntUntil ?? 0) > (a.now ?? 0) ? 1 : 0;
  const hk = spring(S, 'hk', hunting, dt, ...(o.hunt ?? [30, 0.62]));
  const sp = speedOf(S, m?.x ?? 0, dt) * dir;
  const go = clamp(sp / (o.pace ?? 30), -0.5, 1.8);
  const lean = spring(S, 'lean', go, dt, ...(o.lean ?? [38, 0.42]));
  if (S.dirWas != null && S.dirWas !== dir) S.twist = { v: 1, d: 0 };
  S.dirWas = dir;
  const tw = spring(S, 'twist', 0, dt, ...(o.twist ?? [26, 0.38]));
  const twC = spring(S, 'twistC', tw, dt, 40, 0.5);
  return {
    ph: (TAU * ((m?.x ?? 0) * dir)) / o.bend,
    go,
    lean,
    lag: lean - go,
    tw,
    twC,
    hunting,
    h: w * clamp(hk, 0, 1),
    hO: w * clamp(hk, -0.2, 1.2),
    c: w * (1 - clamp(hk, 0, 1)),
  };
}
