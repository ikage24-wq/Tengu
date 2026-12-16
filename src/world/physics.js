// Player movement: walking, jumping, one-way ledges, ropes, drop-through, and knockback, and a
// map's moving parts (bounce flowers, updrafts, drifting ledges).
// Bodies use center-x and feet-y, so "standing on a surface" means body.y === surface.y.

export const GRAVITY = 1500;
export const WALK_SPEED = 125; // at 100% speed
export const JUMP_SPEED = 550; // at 100% jump, about 100px high
export const CLIMB_SPEED = 95;
export const MAX_FALL = 700;
// A running jump's extra speed into the air (the player's own body: `momentum` in stepBody).
export const RUN_JUMP = 1.18;
// The duel's air (2026-12-04, the player first: "needs to be more floaty and smooth, right now
// feels restrictive", then of a low-gravity drift: "jump is so slow and stiff"): a platform
// fighter's arc, quick off the floor, a moment's hang at the top (gravity at `hang.scale` while
// she's slower than `hang.below` px/s up or down), and a quicker fall (`fallGravity` on the way
// down) up to `fall` px/s: about 110 px high and 0.75 s up. `jump`: the take-off speed as a share
// of the world's. Passed to stepBody by world/world.js for a duel fighter; fast fall still drops her
// quicker.
export const DUEL_AIR = { gravity: 1350, fallGravity: 1900, jump: 1, hang: { below: 70, scale: 0.6 }, fall: 760 };
const ROPE_GRAB = 10;
const DROP_TIME = 0.22;

// The ground follows the map's `terrain`, a line of [x, y] points from one side to the other: it
// can rise and fall in slopes, and two points at the same x make a cliff wall. A map without
// one has flat ground at groundY. The ground between walls is one walkable piece; walls block
// anyone below their top.
const STICK = 14; // how far a step can rise or fall while walking and still stay on the ground
const WALL_PAD = 6; // how close a body's center gets to a wall

function lineY(pts, x) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    if (x <= x1) {
      const [x0, y0] = pts[i - 1];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return pts[pts.length - 1][1];
}

function groundPieces(map) {
  const pts = map.terrain ?? [[0, map.groundY], [map.width, map.groundY]];
  const pieces = [];
  let run = [pts[0]];
  for (const p of pts.slice(1)) {
    if (p[0] === run[run.length - 1][0]) {
      pieces.push(run);
      run = [p];
    } else run.push(p);
  }
  pieces.push(run);
  return pieces.filter((r) => r.length > 1).map((r) => {
    const flat = r.every((q) => q[1] === r[0][1]);
    return { x1: r[0][0], x2: r[r.length - 1][0], y: Math.min(...r.map((q) => q[1])), ground: true, pts: r, yAt: flat ? () => r[0][1] : (x) => lineY(r, x) };
  });
}

// Every surface you can stand on: the ground pieces and the one-way ledges. Each has `yAt(x)`,
// the height of its top at x (flat ledges are the same everywhere).
const surfaceCache = new WeakMap();
// Forgets a map's surfaces, so they're worked out again from its layout (Tengu Studio's layout editor).
export function forgetSurfaces(map) {
  surfaceCache.delete(map);
}
export function surfacesOf(map) {
  let list = surfaceCache.get(map);
  if (!list) {
    // (`walk: false`: a ledge only the painter uses, the place of something drawn on a floor that already runs over it;
    // `pts`: a ledge whose top follows a line, up and over a hill, like the ground's, 2026-12-11 for the Sky Garden)
    list = [...groundPieces(map), ...map.platforms.filter((p) => p.walk !== false).flatMap((p) => p.drift
      // A drifting ledge (a cloud) glides back and forth on the map's clock.
      ? [{ get x1() { return p.x + driftOffset(p, map.clock ?? 0); }, get x2() { return p.x + p.w + driftOffset(p, map.clock ?? 0); }, y: p.y, ground: false, drift: p, yAt: () => p.y }]
      // A ledge on a chain (the pans of Coinbridge's great scales) goes up and down on the same clock.
      : p.lift
      ? [{ x1: p.x, x2: p.x + p.w, get y() { return p.y + liftOffset(p, map.clock ?? 0); }, ground: false, lift: p, yAt: () => p.y + liftOffset(p, map.clock ?? 0) }]
      : p.pts
        ? [{ x1: p.x, x2: p.x + p.w, y: Math.min(...p.pts.map((q) => q[1])), ground: false, pts: p.pts, ...(p.solid ? { solid: true } : {}), yAt: (x) => lineY(p.pts, x) }]
        : shutCuts(map, p).map(([x1, x2]) => ({ x1, x2, y: p.y, ground: false, ...(p.walkOn ? { walkOn: true } : {}), ...(p.solid ? { solid: true } : {}), yAt: () => p.y })))];
    surfaceCache.set(map, list);
  }
  return list;
}
// A shut room (`map.shut`: [{ x0, x1, y, h }], a stretch of a floor closed for now, like Frozen Peak's summer room
// until the quest that lets you in): its floor is a surface of its own, so the monsters on either side keep to their
// side (world/mobs.js) and no path runs through its doors (world/nav.js); nothing walks, dashes or blinks through its
// doors (keepOut), up to `h` over the floor.
function shutCuts(map, p) {
  let cuts = [[p.x, p.x + p.w]];
  for (const s of map.shut ?? []) {
    if (s.y !== p.y) continue;
    cuts = cuts.flatMap(([a, b]) => [[a, Math.min(b, s.x0)], [Math.max(a, s.x0), Math.min(b, s.x1)], [Math.max(a, s.x1), b]].filter(([u, v]) => v - u > 1));
  }
  return cuts;
}
// Whether a surface is a shut room's floor (or the other side of its doors from `other`).
export const shutRoomOf = (map, s) => (map.shut ?? []).find((r) => Math.abs(s.y - r.y) < 2 && s.x1 >= r.x0 - 1 && s.x2 <= r.x1 + 1) ?? null;
// Where a body moving to `nx` stops, at a shut room's door if it would go through it.
// Glass (`map.walls`: [{ x, top, bottom }], see-through walls like the Sky Garden's bottle, 2026-12-11): nothing whose
// feet are below `top` and down to `bottom` walks, falls, dashes or blinks across x, either way. (A `solid` ledge is
// one you can't drop through: the bottle's glass top, its neck's floor.)
export function keepOut(map, body, nx) {
  for (const w of map.walls ?? []) {
    if (body.y <= w.top || body.y > w.bottom) continue;
    if (body.x <= w.x && nx > w.x - WALL_PAD) {
      nx = w.x - WALL_PAD;
      body.vx = Math.min(0, body.vx ?? 0);
    } else if (body.x > w.x && nx < w.x + WALL_PAD) {
      nx = w.x + WALL_PAD;
      body.vx = Math.max(0, body.vx ?? 0);
    }
  }
  for (const s of map.shut ?? []) {
    if (body.y > s.y + 2 || body.y < s.y - s.h) continue;
    for (const d of [s.x0, s.x1]) {
      if (body.x <= d && nx > d - WALL_PAD) {
        nx = d - WALL_PAD;
        body.vx = Math.min(0, body.vx ?? 0);
      } else if (body.x >= d && nx < d + WALL_PAD) {
        nx = d + WALL_PAD;
        body.vx = Math.max(0, body.vx ?? 0);
      }
    }
  }
  return nx;
}

// How far a drifting ledge (`drift: { dx, period }`) has glided from its spot at `clock` (the
// map's clock, world seconds): out and back each period, easing at both ends.
export function driftOffset(p, clock) {
  return p.drift.dx * (0.5 - 0.5 * Math.cos((2 * Math.PI * clock) / p.drift.period));
}

// How far below its top a ledge on a chain hangs at `clock` (`lift: { dy, period, down }`: `dy` px of travel, there and
// back each `period` seconds, resting a while at both ends; `down`: it starts at the bottom, so two on one chain go
// opposite ways).
const REST = 0.17; // how much of each period it rests at each end
export function liftOffset(p, clock) {
  const u = (((clock / p.lift.period) % 1) + 1) % 1;
  const move = 0.5 - REST;
  const ease = (v) => {
    const q = Math.max(0, Math.min(1, v));
    return q * q * (3 - 2 * q);
  };
  const k = u < 0.5 ? ease((u - REST) / move) : 1 - ease((u - 0.5 - REST) / move);
  return p.lift.dy * (p.lift.down ? 1 - k : k);
}

// The moving parts riders feel (the player and the other players, not summons or monsters):
//   springs   {x, y, up}: a bounce flower on a surface; stepping on it throws you `up` px high (`w`: a wide one,
//             a net or a trampoline, bouncing you anywhere across it, its surface from `y` down to `y + sag`)
//   updrafts  {x, w, top, bottom}: a column of rising air; press Up in it and you float up to
//             `top` and hover there a moment (Down lets go)
const SPRING_REACH = 13;
const LIFT = 190;
const HOVER = 3;
function ride(body, map, intent, dt) {
  // A drifting ledge carries whoever stands on it.
  const s = body.onGround ? body.surface : null;
  if (s?.drift) {
    const o = driftOffset(s.drift, map.clock ?? 0);
    if (body.carry === s) body.x += o - body.carryAt;
    body.carry = s;
    body.carryAt = o;
  } else body.carry = null;
  if (body.onGround) {
    const sp = map.springs?.find((q) => (q.w ? Math.abs(q.x - body.x) <= q.w / 2 && body.y >= q.y - 2 && body.y <= q.y + (q.sag ?? 0) + 2 : Math.abs(q.x - body.x) <= SPRING_REACH && Math.abs(q.y - body.y) < 2));
    if (sp) {
      body.vy = -Math.sqrt(2 * GRAVITY * sp.up);
      body.onGround = false;
      body.surface = null;
      body.y -= 1;
      sp.firedAt = map.clock ?? 0;
      sp.firedX = body.x;
      return;
    }
  }
  const u = map.updrafts?.find((q) => Math.abs(body.x - q.x) <= q.w / 2 && body.y <= q.bottom + 1 && body.y >= q.top - 40);
  // Up (or a jump) catches the air; once caught it carries you until you let go with Down, drift
  // out of it, or have hung at the top for a few seconds.
  if (!u || body.onGround && !body.lifted) body.hoverT = 0;
  else if (body.y <= u.top + 6) body.hoverT = (body.hoverT ?? 0) + dt;
  if (u && !intent.down && body.hoverT < HOVER && (body.lifted === u || intent.up || intent.jump)) {
    if (body.onGround) {
      body.onGround = false;
      body.surface = null;
      body.y -= 1;
      body.vy = -LIFT * 0.7;
    }
    // Rise to the top and hang there, bobbing a little, free to drift out sideways (gravity, added
    // after this, is taken off up front).
    const target = body.y > u.top + 30 ? -LIFT : Math.max(-LIFT, (u.top - body.y) * 5 + 14 * Math.sin((map.clock ?? 0) * 3));
    body.vy += (target - body.vy) * Math.min(1, dt * 8) - GRAVITY * dt;
    body.lifted = u;
  } else body.lifted = null;
}

// Zip lines (`ziplines`: [{ x1, y1, x2, y2, hang }], your island's summit down to its dock): a
// cable from a high post to a low one. Up at the top post and you hang from it (`hang` px below
// the cable, so you set off from the floor you stood on), roll off slowly, pick up speed, and
// brake into the low post, where you step off. Jump lets go on the way.
export const ZIP_SPEED = 520;
const ZIP_GRAB = 22;
const ZIP_BRAKE = 150;
export function zipAt(map, body) {
  return (map.ziplines ?? []).find((z) => Math.abs(body.x - z.x1) <= ZIP_GRAB && Math.abs(body.y - (z.y1 + z.hang)) < 4) ?? null;
}
// Where a rider is along a line, d px from its top: their feet.
export const zipPoint = (z, d) => {
  const len = Math.hypot(z.x2 - z.x1, z.y2 - z.y1);
  const u = Math.max(0, Math.min(1, d / len));
  return { x: z.x1 + (z.x2 - z.x1) * u, y: z.y1 + (z.y2 - z.y1) * u + z.hang, u, len };
};
function rideZip(body, map, intent, dt) {
  const r = body.zip;
  const z = r.line;
  const len = Math.hypot(z.x2 - z.x1, z.y2 - z.y1);
  const dir = z.x2 > z.x1 ? 1 : -1;
  body.facing = dir;
  if (intent.jump && r.d > 24) {
    // Let go: fly on with what's left of the swing.
    body.zip = null;
    z.rideD = null;
    body.vx = dir * Math.min(WALK_SPEED * 1.4, r.v * 0.5);
    body.vy = 0;
    return;
  }
  // Ease up to speed, then brake into the far post (never quite stopping short of it).
  const left = len - r.d;
  const target = left < ZIP_BRAKE ? Math.max(80, (ZIP_SPEED * left) / ZIP_BRAKE) : ZIP_SPEED;
  r.v += (target - r.v) * Math.min(1, dt * (left < ZIP_BRAKE ? 7 : 1.5));
  r.d = Math.min(len, r.d + Math.max(20, r.v) * dt);
  const p = zipPoint(z, r.d);
  body.x = p.x;
  body.y = p.y;
  body.vx = 0;
  body.vy = 0;
  body.onGround = false;
  // (Where the handle is, for its trolley on the cable: render/island.js.)
  z.rideD = r.d;
  if (r.d >= len) {
    body.zip = null;
    z.rideD = null;
    body.surface = surfacesOf(map).find((s) => body.x >= s.x1 && body.x <= s.x2 && Math.abs(s.yAt(body.x) - body.y) < 2) ?? null;
    body.onGround = Boolean(body.surface);
  }
}

// The ground piece under x (at a wall, the one on the right).
export function groundPieceAt(map, x) {
  const pieces = surfacesOf(map).filter((s) => s.ground);
  return pieces.find((s) => x >= s.x1 && x < s.x2) ?? (x < pieces[0].x1 ? pieces[0] : pieces[pieces.length - 1]);
}

// The height of the ground at x.
export function groundAt(map, x) {
  return groundPieceAt(map, x).yAt(x);
}

// Where a map's person stands: on the ground, or on the raised floor their own `y` names (Twinkle in the moon's hatch on
// Starfall Heights, standing on the board at its sill).
export const npcFoot = (map, n) => n.y ?? groundAt(map, n.x);

// Where someone who only walks the ground stands at x (townsfolk, residents): the ground, or a
// footbridge (`walkOn`) over a dip in it, so they cross a pond on its bridge, not through the water.
export function standAt(map, x) {
  let y = groundAt(map, x);
  for (const p of map.platforms ?? []) if (p.walkOn && x >= p.x && x <= p.x + p.w && p.y < y) y = p.y;
  return y;
}

// Water (a map's `water`: [{ x1, x2, y }], y the surface): the height of the surface at x, or
// null. Walking through it is a wade; a swimming mount skims along its top.
export function waterAt(map, x) {
  // (A frozen lake is ground: you stand on its ice.)
  for (const w of map.water ?? []) if (w.kind !== 'ice' && x >= w.x1 && x <= w.x2) return w.y;
  return null;
}
// Where something small that walks and swims (a Mochi) is at x: on the highest surface there that's
// no more than a step above `ref` (its height now; left out, the ground), or, over water deeper than
// it can wade, at the surface, swimming. Never in the air, never under the water: { y, swim, surface }.
const STEP_UP = 6;
const WADE_MAX = 6;
export function footingAt(map, x, ref = Infinity) {
  let best = null;
  for (const s of surfacesOf(map)) {
    if (x < s.x1 || x > s.x2) continue;
    const y = s.yAt(x);
    if (y >= ref - STEP_UP && (!best || y < best.y)) best = { y, surface: s };
  }
  best ??= { y: groundAt(map, x), surface: groundPieceAt(map, x) };
  const wy = waterAt(map, x);
  if (wy != null && best.y > wy + WADE_MAX) return { y: wy, swim: true, surface: null };
  return { y: best.y, swim: false, surface: best.surface };
}
const WADE_DEPTH = 6;
// Whether a body's feet are down in water deep enough to wade.
export const wading = (map, body) => {
  const wy = waterAt(map, body.x);
  return wy != null && body.y > wy + WADE_DEPTH;
};

// Stops a body walking (or flying) into a cliff wall that rises above its feet.
export function blockWalls(map, body, nx) {
  nx = keepOut(map, body, nx);
  const dir = Math.sign(nx - body.x);
  if (!dir) return nx;
  const piece = groundPieceAt(map, nx + dir * WALL_PAD);
  if (piece.yAt(nx + dir * WALL_PAD) >= body.y - STICK) return nx;
  // (A slope of the very ground she walks on is no wall, however steep: read a few px ahead, it held her back to a crawl
  // on the beach's dune, the player, 2026-12-16: "hard to run on this part".)
  if (body.onGround && piece === groundPieceAt(map, body.x) && piece.yAt(nx) >= body.y - STICK) return nx;
  const wall = dir > 0 ? piece.x1 : piece.x2;
  body.vx = 0;
  return dir > 0 ? Math.min(nx, Math.max(body.x, wall - WALL_PAD)) : Math.max(nx, Math.min(body.x, wall + WALL_PAD));
}

export function createBody(x, y) {
  return {
    x, y, w: 22, h: 46, vx: 0, vy: 0,
    onGround: true, surface: null, rope: null, facing: 1,
    dropTimer: 0, knockTimer: 0,
  };
}

function ropeAt(map, body, wantDown) {
  return map.ropes.find((r) => {
    // Grab from below or mid-rope with Up; from the top ledge with Down (from the cliff's edge,
    // for a rope hanging beside one).
    if (wantDown) return Math.abs(body.x - r.x) <= ROPE_GRAB + ROPE_REACH && Math.abs(body.y - r.top) < 4;
    if (Math.abs(body.x - r.x) > ROPE_GRAB) return false;
    return body.y > r.top + 2 && body.y <= r.bottom + 2;
  });
}

// The surface at the top of a rope: the one it hangs from, or one right beside it (a rope down
// a cliff face).
export function ropeTop(map, r) {
  return surfacesOf(map).find((s) => r.x >= s.x1 - ROPE_REACH && r.x <= s.x2 + ROPE_REACH && Math.abs(s.yAt(Math.max(s.x1, Math.min(s.x2, r.x))) - r.top) < 2) ?? null;
}
const ROPE_REACH = 16;

// intent: { left, right, up, down, jump } booleans. `speed` and `jump` are percentages (100 = normal).
// Riding a mount adds: `glide` (a fall speed held to while Jump is held), `float` (no gravity this
// step: a hover), `swim` (water's surface holds you up), `climb` (rope speed, %), and `wade` (the
// speed, %, while wading; 100 for none).
export function stepBody(body, map, intent, dt, { speed = 100, jump = 100, rider = false, glide = 0, float = false, swim = false, climb = 100, wade = 100, fall = MAX_FALL, momentum = false, gravity = GRAVITY, fallGravity = gravity, hang = null, takeoff = 1, carry = false } = {}) {
  body.dropTimer = Math.max(0, body.dropTimer - dt);
  if (body.onGround && body.passAbove != null) body.passAbove = null;
  body.knockTimer = Math.max(0, body.knockTimer - dt);
  if (body.onGround && body.surface?.lift && !body.rope && !body.zip) body.y = body.surface.yAt(body.x);
  if (rider && !body.rope && !body.zip) ride(body, map, intent, dt);

  // ----- On a zip line -----
  if (body.zip) {
    rideZip(body, map, intent, dt);
    return;
  }

  // ----- On a rope -----
  if (body.rope) {
    const r = body.rope;
    if (intent.jump && (intent.left || intent.right)) {
      body.rope = null;
      body.vx = (intent.right ? 1 : -1) * WALK_SPEED * 0.9;
      body.vy = -JUMP_SPEED * 0.55;
      body.facing = intent.right ? 1 : -1;
      return;
    }
    const dir = (intent.down ? 1 : 0) - (intent.up ? 1 : 0);
    body.y += dir * CLIMB_SPEED * (climb / 100) * dt;
    body.vx = 0;
    body.vy = 0;
    if (body.y <= r.top) {
      body.y = r.top;
      body.rope = null;
      body.onGround = true;
      // A rope hanging beside a cliff puts you on top of it.
      const top = ropeTop(map, r);
      if (top) body.x = Math.max(top.x1 + 4, Math.min(top.x2 - 4, body.x));
      body.surface = top;
    } else if (body.y >= r.bottom) {
      body.y = r.bottom;
      body.rope = null;
      body.onGround = true;
      body.surface = surfacesOf(map).find((s) => Math.abs(s.yAt(body.x) - r.bottom) < 2 && body.x >= s.x1 && body.x <= s.x2) ?? null;
    }
    return;
  }

  // ----- Grab a zip line (Up at its top post) -----
  if (intent.up && body.onGround && !intent.jump) {
    const z = zipAt(map, body);
    if (z) {
      body.zip = { line: z, d: 0, v: 0 };
      body.x = z.x1;
      body.vx = 0;
      body.vy = 0;
      body.onGround = false;
      body.surface = null;
      return;
    }
  }

  // ----- Grab a rope -----
  if ((intent.up || (intent.down && body.onGround)) && !intent.jump) {
    const r = ropeAt(map, body, intent.down && !intent.up);
    if (r) {
      body.rope = r;
      body.x = r.x;
      body.vx = 0;
      body.vy = 0;
      body.onGround = false;
      if (intent.down) body.y = r.top + 2;
      return;
    }
  }

  // ----- Walk / air control -----
  const move = (intent.right ? 1 : 0) - (intent.left ? 1 : 0);
  // (`carry`: something else is moving her across, the Warrior's leap, world/leap.js: kept as set.)
  if (body.knockTimer <= 0 && !carry) {
    const target = move * WALK_SPEED * (speed / 100) * (wade < 100 && !swim && wading(map, body) ? wade / 100 : 1);
    const accel = body.onGround ? 1600 : 900;
    // (`momentum`, the player's own body: a running jump keeps its speed through the air, never
    // slowed to a walk while you hold on the way you're going; turning back on the ground at a run
    // skids (`body.skid`) a moment before she sets off the other way.)
    const keep = momentum && !body.onGround && move && Math.sign(body.vx) === move && Math.abs(body.vx) > Math.abs(target);
    const skid = momentum && body.onGround && move && Math.sign(body.vx) === -move && Math.abs(body.vx) > WALK_SPEED * 0.5;
    body.skid = skid;
    const a = skid ? 560 : accel;
    if (keep) {
      // (keeping its speed)
    } else if (body.vx < target) body.vx = Math.min(target, body.vx + a * dt);
    else if (body.vx > target) body.vx = Math.max(target, body.vx - a * dt);
    if (move) body.facing = move;
  }

  // ----- Jump / drop through -----
  if (intent.jump && body.onGround) {
    if (intent.down && body.surface && !body.surface.ground && !body.surface.solid) {
      body.dropTimer = DROP_TIME;
      body.onGround = false;
      body.y += 2;
    } else {
      body.vy = -JUMP_SPEED * takeoff * Math.sqrt(jump / 100);
      body.onGround = false;
      // (A running jump carries a little more speed into the air.)
      if (momentum && move && Math.sign(body.vx) === move && Math.abs(body.vx) > WALK_SPEED * 0.9) body.vx *= RUN_JUMP;
    }
  }

  // ----- Gravity and landing -----
  const prevY = body.y;
  const was = body.onGround ? body.surface : null;
  body.vy = float ? 0 : Math.min(fall, body.vy + (body.vy > 0 ? fallGravity : gravity) * (hang && !body.onGround && Math.abs(body.vy) < hang.below ? hang.scale : 1) * dt);
  body.gliding = Boolean(glide) && intent.jump && !body.onGround && body.vy > glide && !was;
  if (body.gliding) body.vy = glide;
  body.x = blockWalls(map, body, Math.max(body.w / 2, Math.min(map.width - body.w / 2, body.x + body.vx * dt)));
  body.y += body.vy * dt;

  body.onGround = false;
  if (body.vy >= 0) {
    // Walking along the ground keeps your feet on it, up and down slopes and over small steps.
    if (was?.ground) {
      const piece = groundPieceAt(map, body.x);
      const gy = piece.yAt(body.x);
      // A footbridge (`walkOn`) level with the ground: you walk straight on over the water
      // instead of down the bank (Down still drops you through it).
      const bridge = gy > prevY + 1 && !intent.down && !(body.dropTimer > 0) && map.platforms.find((p) => p.walkOn && body.x >= p.x && body.x <= p.x + p.w && Math.abs(p.y - prevY) <= STICK);
      if (bridge) {
        body.y = bridge.y;
        body.vy = 0;
        body.onGround = true;
        body.surface = surfacesOf(map).find((s) => !s.ground && s.y === bridge.y && s.x1 === bridge.x) ?? piece;
      } else if (Math.abs(gy - prevY) <= STICK) {
        body.y = gy;
        body.vy = 0;
        body.onGround = true;
        body.surface = piece;
      }
    }
    // Walking along a ledge whose top follows a line keeps your feet on it too, up and down its slopes; and a ledge on a
    // chain keeps you while it sinks past the floors beside it.
    if (!body.onGround && was && !was.ground && (was.pts || was.lift) && !(body.dropTimer > 0) && body.x >= was.x1 && body.x <= was.x2) {
      const sy = was.yAt(body.x);
      if (Math.abs(sy - prevY) <= STICK) {
        body.y = sy;
        body.vy = 0;
        body.onGround = true;
        body.surface = was;
      }
    }
    for (const s of body.onGround ? [] : surfacesOf(map)) {
      if (!s.ground && body.dropTimer > 0) continue;
      if (body.x < s.x1 || body.x > s.x2) continue;
      const sy = s.yAt(body.x);
      // (A Sky Dancer fighting in the air keeps to the floor she took off from: ledges above it
      // don't catch her, so holding attack never climbs her up through the floors.)
      if (!s.ground && body.passAbove != null && sy < body.passAbove - 4) continue;
      if (prevY <= sy + 1 && body.y >= sy) {
        body.y = sy;
        body.vy = 0;
        body.onGround = true;
        body.surface = s;
        body.passAbove = null;
        break;
      }
    }
  }
  // The ground is solid all the way down: nothing ends up inside it.
  if (!body.onGround && body.vy >= 0) {
    const piece = groundPieceAt(map, body.x);
    const gy = piece.yAt(body.x);
    if (body.y > gy) {
      body.y = gy;
      body.vy = 0;
      body.onGround = true;
      body.surface = piece;
    }
  }
  // A swimmer is held up by the water: it rides the surface (and bobs back up to it from below).
  body.swimming = false;
  const wy = swim ? waterAt(map, body.x) : null;
  if (wy != null && body.vy >= 0 && body.y >= wy - 0.5) {
    // Below the surface it floats back up (quickly, but not in a snap).
    body.y = Math.max(wy, body.y - 220 * dt);
    body.vy = 0;
    body.onGround = true;
    body.swimming = true;
    body.surface = { x1: body.x - 1, x2: body.x + 1, y: wy, ground: false, water: true, yAt: () => wy };
  }
  if (!body.onGround) body.surface = null;
}

export function knockBack(body, fromX) {
  body.rope = null;
  body.zip = null;
  // (A short hop back: enough to feel the hit, not enough to throw you out of a fight.)
  body.vx = (body.x >= fromX ? 1 : -1) * 70;
  body.vy = -150;
  body.onGround = false;
  body.knockTimer = 0.25;
}
