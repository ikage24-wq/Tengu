// The turn kit: giving a monster its turn round through a front view (the player, 2026-12-09: "the turn is horrible
// it just flips it", then "make strict rules and checks so it never happens again"). The rig turns it
// (render/mobs/rig.js `turn`: a.turnF 0 seen from the side, 1 facing us, held round the middle; a.turnSx its
// drawing's side, changing only while it faces us); this kit is the rest, shared mechanics only: every monster's own
// front pose, own swing and own parts are its own. Made from the old Snow Girl's turn, the first
// (her build is archived in tv-archive/snowgirl-old-2026-12-11).
//
// Giving a monster its turn, step by step (tests/turns.test.js and tools/studio/mobcheck.mjs hold it):
//   1. its base:    `turn: 0.5` in its rig spec (seconds; at least 0.3).
//   2. its pose:    frontPose(out, a, FRONT): blends its pose to FRONT (its own: level, square, feet either side of
//                   the middle, its hands and props where they look alike from both sides) by a.turnF. Walking, its
//                   feet keep stepping till the middle of the turn, then plant for a pivot (a.strideW, the gait's).
//                   Add its own on-the-way swing with midSwing(f) (an arm swung clear, a prop lifted), and stiffen its
//                   body springs while turnHold(...) is true, so it's square to us when its drawing changes sides.
//   3. its painter: turnState(st, a, dt, { springs, pairs }) once a frame, first: at the side change every loose
//                   spring named (hair, hat, cord, prop swings) is turned over with the drawing, so it swings straight
//                   on through; `swing` is how fast it comes round, to add to its forward speed where that drives its
//                   hair, hat and hem (they swing out behind the turn); `fc` is f let go slowly, for a part that
//                   follows a hand back from the middle. Slide its one-sided bits (face, zip, collar) to the middle by
//                   f; draw a far arm in front of the body while it's swung clear (f > 0.5).
//   4. check:       node tools/studio/mobcheck.mjs <mob>, then look at the turn at 30 fps, the side change zoomed in.

// The feet's channels: walking, these stay with the stride till the middle of the turn.
export const FEET_CH = new Set(['fxN', 'fyN', 'fxF', 'fyF', 'toeN', 'toeF']);

// Its pose brought round to face us by a.turnF. Returns f (0 when not turning, and a.strideW cleared).
export function frontPose(out, a, FRONT, { feet = FEET_CH, plant = 4 } = {}) {
  const f = a.turnF ?? 0;
  a.strideW = undefined;
  if (!(f > 0)) return 0;
  const w = a.walkW ?? 0;
  // (standing, its feet come in with the rest; walking, they keep stepping, then plant quickly at the middle)
  const fw = f * (1 - w) + w * f ** plant;
  a.strideW = w * (1 - f ** plant);
  for (const [k, v] of Object.entries(FRONT)) out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * (feet.has(k) ? fw : f);
  return f;
}

// A bump on the way round, 0 at both ends and none once it faces us: for a part swung clear as it comes round.
export const midSwing = (f) => (f > 0 && f < 1 ? Math.sin(Math.PI * f) : 0);

// True while it turns and `hold` seconds after, till its body springs have caught up (let go mid-swing, they lurch).
// Keep the clock in the monster's own act state `S`.
export function turnHold(S, a, hold = 0.35) {
  const now = a.now ?? 0;
  if ((a.turnF ?? 0) > 0) S.turnAt = now;
  return now - (S.turnAt ?? -9) < hold;
}

// The painter's side of a turn, once a frame before its springs: `springs` turned over at the side change, `pairs`
// ([near, far] spring names) swapped and turned over; returns f, fc (f let go over `release` s) and swing.
export function turnState(st, a, dt, { springs = [], pairs = [], release = 0.07, swingK = 6, max = 12 } = {}) {
  const f = Math.min(1, Math.max(0, a.turnF ?? 0));
  const sx = a.turnSx ?? (a.flip ? -1 : 1);
  if (st.tkSx !== undefined && st.tkSx !== sx) {
    const neg = (k) => {
      const s = st[k];
      if (typeof s === 'number') st[k] = -s;
      else if (s && typeof s === 'object') for (const q of ['x', 'v', 'th', 'w']) if (typeof s[q] === 'number') s[q] = -s[q];
    };
    for (const k of springs) neg(k);
    for (const [n, fa] of pairs) {
      [st[n], st[fa]] = [st[fa], st[n]];
      neg(n);
      neg(fa);
    }
  }
  st.tkSx = sx;
  st.tkFc = f >= (st.tkFc ?? 0) ? f : st.tkFc + (f - st.tkFc) * (1 - Math.exp(-dt / release));
  // (how fast it comes round: out to us and away again, for the loose parts' swing behind it)
  const v = dt > 0 && st.tkF != null ? (f - st.tkF) / dt : 0;
  st.tkF = f;
  const swing = -swingK * Math.min(max, Math.max(-max, v));
  return { f, fc: st.tkFc, swing, sx };
}
