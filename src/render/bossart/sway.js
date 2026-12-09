// The sway kit (2026-12-09, the player: helpers, so a monster or boss at the high standard doesn't take forever).
// How a character's MOVING drives its hanging bits (hair locks, fringe, hats, cords, tassels, ears, collars): each a
// spring a beat behind what carries it. Every monster had written its own springs and speed readers (30 copies);
// here they're once. Mechanics only: how far each bit swings, how stiff, and which way it may go stay its own.
//
// Using it:
//   const M = feel(st, dt, { headAng, headY, chestY, x: m.x, facing: a.turnSx ?? m.dir, scale });
//        what its body is doing this frame: hV (head turning, rad/s), hy (head rising/falling), hyA (that
//        speeding up), cy (chest rising/falling), fwd (moving forward over the ground +, 0 when it teleports).
//   hang(st, 'lockN', M, dt, { turn: -0.05, walk: -0.0022, bob: 0.002, range: [-0.3, 0.1], k: 70, d: 10 })
//        one bit's swing: pushed against the head's turning, blown back by walking, lifted by bobbing; `range`
//        how far it may go each way. Hair by a face: let it swing out freely but only a little in, never across
//        the eyes (the Snow Girl's lock over her eyes, 2026-12-09).
//   chain(st, 'tail', goal, dt, { n: 3 }): a bit in n joints, each a beat behind the one before, so it bends
//        and whips instead of swinging stiff as one piece: angles for bossart/parts.js bendDraw.
//   spring / velOf: the plain pieces, for anything else.
// Turning round: list the spring keys in turnkit.js turnState so they flip with the drawing.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// A damped spring toward `goal` (k stiffness, d damping), sub-stepped so a slow frame can't make it fly; kept in
// st[key] as { x, v } (turnkit's turnState can flip it). `lim` caps its reach.
export function spring(st, key, goal, dt, k = 90, d = 9, lim = Infinity) {
  const s = (st[key] ??= { v: 0, x: 0 });
  if (!(dt > 0)) return s.x;
  const n = Math.min(4, Math.ceil(dt / 0.016));
  const h = Math.min(dt, 0.1) / n;
  for (let i = 0; i < n; i++) {
    s.v += ((goal - s.x) * k - s.v * d) * h;
    s.x += s.v * h;
  }
  s.x = clamp(s.x, -lim, lim);
  return s.x;
}

// How fast v is changing (per second), remembering it in st[key]; 0 on its first frame.
export function velOf(st, key, v, dt) {
  const o = st[key];
  st[key] = v;
  return o == null || !(dt > 0) ? 0 : (v - o) / dt;
}

// What the body is doing: from the head's angle and height, the chest's height, and where it stands. `scale` turns
// world speed into its drawing's units; past `jump` (a teleport, a respawn) its speed reads 0, so nothing flies.
export function feel(st, dt, { headAng = 0, headY = 0, chestY = 0, x = 0, facing = 1, scale = 1, jump = 600, key = 'sw' } = {}) {
  const hV = velOf(st, `${key}hA`, headAng, dt);
  const hy = velOf(st, `${key}hy`, headY, dt);
  const hyA = velOf(st, `${key}hyA`, hy, dt);
  const cy = velOf(st, `${key}cy`, chestY, dt);
  const f = velOf(st, `${key}x`, x, dt) * facing * scale;
  return { hV, hy, hyA, cy, fwd: Math.abs(f) > jump ? 0 : f };
}

// One hanging bit's swing: turn × head turning + walk × moving forward + bob × head rising + lift × that
// speeding up, + more, held inside range; then add (a pose's own tilt) on top and sprung.
export function hang(st, key, M, dt, { turn = 0, walk = 0, bob = 0, lift = 0, chest = 0, more = 0, add = 0, range = [-0.5, 0.5], k = 80, d = 10, lim = Infinity } = {}) {
  const goal = clamp(turn * M.hV + walk * M.fwd + bob * M.hy + lift * M.hyA + chest * M.cy + more, range[0], range[1]) + add;
  return spring(st, key, goal, dt, k, d, lim);
}

// A bit in n joints: the first springs toward `goal`, each one after toward the bend before it, looser and later,
// so the tip lags and overshoots (a lock flicks, a tail whips). Returns n angles, each relative to the joint above
// (bendDraw's angles: [0, ...these] for a root that doesn't bend).
export function chain(st, key, goal, dt, { n = 3, k = 90, d = 9, loosen = 0.75, lim = 0.9 } = {}) {
  const out = [];
  let g = goal;
  let kk = k;
  let total = 0;
  for (let i = 0; i < n; i++) {
    const a = spring(st, `${key}${i}`, g, dt, kk, d * Math.sqrt(loosen) ** i, lim);
    out.push(a - total);
    total = a;
    g = a;
    kk *= loosen;
  }
  return out;
}
