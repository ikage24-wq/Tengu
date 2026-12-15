// Can a human dodge it? (2026-11-30, the player: "need to add a test where if a human can actually dodge the
// mechanics".) A boss's telegraphs played against a human's limits, not a bot's: a human sees a telegraph and
// moves half a second later (HUMAN.reaction), walks at the game's own speed (WALK_SPEED, 100%), hops up onto a
// ledge a jump above them (HUMAN.up), drops down through one (down + jump) or steps off its end and falls, and
// jumps on the spot to let a whole-floor hit pass under them (once: another coming down too soon after it and
// they must be up on a ledge), or a sweep or a wave running along the floor (timed to it: HUMAN.lead before it
// reaches them, and on the ground a moment, HUMAN.land, before the next jump).
// Every spot a human could be in is followed forward in time at once (all the ways they might move, as sets of
// spots on the floor and on each ledge, HUMAN.cell apart); a telegraph landing takes out the spots it hits, by
// the game's own rule for its kind (world/dungeon.js inZone, world/mechanics.js inLasting). If no spot is left, a
// human who started there can't get through it, whatever they do.
// Checked: the telegraphs you get out of (circle, donut, band and its high form, floor, thorns) and the mechanics
// library's (docs/mechanics.md): cover (everywhere but the stone's shadow), pools and hedges that stay a while
// after they land (`life`), sweeps and waves running across the room; with what moves people about meanwhile (a
// knockback or a draw-in as it lands, no say over it till it ends and a moment after, HUMAN.recover; a wind; a
// well's pull); and a marker that follows its player and then fixes in place (`bait`: time enough to see it stop
// and step out, baitFair). Not here: hits on everyone (raid), the markers that follow a member to the end
// (buster, stack, spread: `reach` checks the group can get to them), pure telegraphs whose real rule is the
// boss's own (`tele`, or no damage), stones to stand on (`soak`).
import { WALK_SPEED, GRAVITY, JUMP_SPEED } from '../../../src/world/physics.js';
import { navOf, surfaceBelow } from '../../../src/world/nav.js';

export const HUMAN = {
  speed: WALK_SPEED,
  reaction: 0.5,
  // (up onto a ledge a jump above: the jump's rise and its fall back onto the ledge's top)
  up: 0.56,
  // (in the air for a jump on the spot)
  air: (2 * JUMP_SPEED) / GRAVITY,
  reach: (JUMP_SPEED * JUMP_SPEED) / (2 * GRAVITY) - 8,
  // (a jump timed to a sweep or a wave: taken this long before it reaches them; on the ground this long between
  // one jump and the next)
  lead: 0.12,
  land: 0.05,
  // (thrown or dragged: this long after it ends to get their footing back)
  recover: 0.25,
  // (a marker that stops following them: this long to see it stop)
  notice: 0.25,
  cell: 4,
  dt: 1 / 30,
};

const MOVING = new Set(['sweep', 'wave']);
// The telegraphs this checks.
export function dodgeable(z) {
  if (z.tele || z.soak || !z.damage) return false;
  return ['circle', 'donut', 'band', 'floor', 'thorns', 'cover', 'sweep', 'wave'].includes(z.kind);
}
// What moves people about (no hit of its own needed): a knockback or a draw-in as it lands (`push`), a wind
// (`drift`), a well (`pull`).
export const mover = (z) => Boolean(z.push || z.drift || z.pull);
// Does a human standing at x on a surface whose top is y get hit as it lands (world/dungeon.js inZone)? (Sweeps
// and waves hit as their fronts pass: survive.)
export function hits(z, x, y, groundY) {
  if (z.tall) y = z.kind === 'circle' || z.kind === 'donut' ? z.y : groundY;
  if (z.round) return Math.hypot(x - z.x, y - z.y) < z.w / 2 + 6;
  if (z.kind === 'circle') return Math.abs(x - z.x) < z.w / 2 + 6 && Math.abs(y - z.y) < 16;
  if (z.kind === 'floor') return Math.abs(y - groundY) < 2;
  if (z.kind === 'donut') return Math.abs(x - z.x) > z.inner - 4 && Math.abs(x - z.x) < z.w / 2 + 6 && Math.abs(y - z.y) < 34;
  // (everywhere but the shadows behind the stones, on their far side from her: world/mechanics.js inShadow)
  if (z.kind === 'cover') return !(z.stones ?? [z]).some((s) => (s.dir > 0 ? x >= s.x && x <= s.x + s.shadow : x <= s.x && x >= s.x - s.shadow));
  if (MOVING.has(z.kind)) return false;
  if (z.high) return x >= z.x - 6 && x <= z.x + z.w + 6 && y < groundY - 36;
  return x >= z.x - 6 && x <= z.x + z.w + 6 && Math.abs(y - groundY) < 34;
}
// A marker that follows its player and fixes in place `lock` s before it lands: long enough for a human to see it
// stop and step out of it?
export const baitFair = (z, H = HUMAN) => !(z.bait && z.target) || (z.lock ?? 0.5) >= H.notice + (z.w / 2 + 6 + H.cell) / H.speed;
// Where a sweep's or a wave's fronts are `after` s since it set off (world/mechanics.js frontsOf).
const fronts = (z, after) => (z.kind === 'sweep' ? [z.x0 + z.dir * z.speed * after] : [z.x0 - z.speed * after, z.x0 + z.speed * after]);

// The floor and every ledge as rows of spots, and the ways between them (worked out once a map).
const LAYOUT = new WeakMap();
function layoutOf(map, H) {
  const had = LAYOUT.get(map);
  if (had && had.cell === H.cell) return had;
  const nav = navOf(map);
  const S = nav.surfaces.map((s, i) => {
    const n = Math.max(1, Math.floor((s.x2 - s.x1) / H.cell) + 1);
    const xs = Float64Array.from({ length: n }, (_, k) => Math.min(s.x2, s.x1 + k * H.cell));
    return { i, s, n, ground: Boolean(s.ground), xs, ys: Float64Array.from(xs, (x) => s.yAt(x)), cellOf: (x) => Math.max(0, Math.min(n - 1, Math.round((x - s.x1) / H.cell))) };
  });
  // links: from a spot on one surface to a spot on another, taking `time` (up a jump; down through it or off its end)
  const links = S.map(() => []);
  for (const u of S) {
    for (const v of S) {
      if (v === u) continue;
      const mid = (s) => s.yAt((s.x1 + s.x2) / 2);
      const dy = mid(u.s) - mid(v.s);
      if (dy > 4 && dy <= H.reach) {
        const lo = Math.max(u.s.x1, v.s.x1 - 10);
        const hi = Math.min(u.s.x2, v.s.x2 + 10);
        for (let c = u.cellOf(lo); lo <= hi && c <= u.cellOf(hi); c++) links[u.i].push([c, v.i, v.cellOf(u.xs[c]), H.up]);
      } else if (dy < -4 && !u.ground) {
        const fall = Math.sqrt((2 * -dy) / GRAVITY) + 0.08;
        const onto = (x) => x >= v.s.x1 && x <= v.s.x2 && surfaceBelow(nav, x, u.s.yAt(Math.max(u.s.x1, Math.min(u.s.x2, x))) + 6) === v.i;
        for (let c = 0; c < u.n; c++) if (onto(u.xs[c])) links[u.i].push([c, v.i, v.cellOf(u.xs[c]), fall]);
        for (const [c, x] of [[0, u.s.x1 - 8], [u.n - 1, u.s.x2 + 8]]) if (onto(x)) links[u.i].push([c, v.i, v.cellOf(x), fall]);
      }
    }
  }
  const out = { cell: H.cell, S, links, nav };
  LAYOUT.set(map, out);
  return out;
}

// Follows a human from `start` ({ x, y }) through `zones` (each with `lands`, when it lands, in seconds) from time
// `t0`, moving from t0 + reaction: { ok, at, zone, left } (left: how many spots were still safe).
export function survive(map, zones, start, H = HUMAN, t0 = Math.min(...zones.map((z) => z.seen ?? 0))) {
  const { S, links, nav } = layoutOf(map, H);
  // (the floor's height: the map's own, or its ground's)
  const ground = S.find((u) => u.ground) ?? S[0];
  const groundY = map.groundY ?? ground.ys[0];
  const W = map.width ?? Math.max(...S.map((u) => u.s.x2));
  const ends = (z) => z.lands + (z.life ?? 0);
  const list = zones.filter((z) => (dodgeable(z) || mover(z)) && ends(z) > t0).sort((a, b) => a.lands - b.lands);
  if (!list.some(dodgeable)) return { ok: true, left: 1 };
  const tEnd = Math.max(...list.map(ends)) + 0.05;
  let on = S.map((u) => new Uint8Array(u.n));
  // (thrown or dragged: no say over where they go till then)
  let held = S.map((u) => new Float64Array(u.n));
  // (a spot reached up a jump or down a fall: since when some spot it's reached from has been there, and the
  // quickest way in from it then)
  const since = S.map((u) => new Float64Array(u.n).fill(Infinity));
  const via = S.map((u) => new Float64Array(u.n).fill(Infinity));
  const wayIn = S.map((u) => new Float64Array(u.n));
  // (on the floor: when the jump they took for a sweep or a wave passing there comes down)
  const jumpEnd = S.map((u) => new Float64Array(u.n).fill(-Infinity));
  const su = S[Math.max(0, surfaceBelow(nav, start.x, start.y - 4))];
  on[su.i][su.cellOf(start.x)] = 1;
  let lastFloor = -Infinity;
  let budget = 0;
  const per = (H.speed * H.dt) / H.cell;
  let li = 0;
  // (what's landed and still there or still running: pools, hedges, sweeps, waves, a wind, a well)
  const live = [];
  const carry = new Map();
  const whole = (z, v) => {
    const a = (carry.get(z) ?? 0) + v;
    const k = Math.floor(a);
    carry.set(z, a - k);
    return k;
  };
  // Every spot moved by fn(x, y) (off a ledge's end it falls to what's below; the floor ends at the walls); `hold`:
  // those moved have no say over where they go till then.
  const relocate = (fn, hold = 0) => {
    const next = S.map((u) => new Uint8Array(u.n));
    const nh = held.map((h) => Float64Array.from(h));
    for (const u of S) {
      const a = on[u.i];
      for (let c = 0; c < u.n; c++) {
        if (!a[c]) continue;
        const nx = Math.max(16, Math.min(W - 16, fn(u.xs[c], u.ys[c])));
        if (Math.abs(nx - u.xs[c]) < 0.5) {
          next[u.i][c] = 1;
          continue;
        }
        const v = nx >= u.s.x1 && nx <= u.s.x2 ? u : u.ground ? u : S[surfaceBelow(nav, nx, u.ys[c] + 6)] ?? ground;
        const vc = v.cellOf(nx);
        next[v.i][vc] = 1;
        nh[v.i][vc] = Math.max(nh[v.i][vc], hold || held[u.i][c]);
      }
    }
    on = next;
    held = nh;
  };
  const take = (z, test) => {
    let n = 0;
    for (const u of S) {
      const a = on[u.i];
      for (let c = 0; c < u.n; c++) {
        if (a[c] && test(u, c)) {
          a[c] = 0;
          n++;
        }
      }
    }
    return n;
  };
  for (let t = t0; t <= tEnd + 1e-9; t += H.dt) {
    if (t >= t0 + H.reaction) {
      // walking: every spot they have a say over spreads along its own surface
      budget += per;
      const k = Math.floor(budget);
      budget -= k;
      if (k > 0) {
        const running = live.some((z) => MOVING.has(z.kind));
        on = on.map((a, i) => {
          const n = S[i].n;
          const h = held[i];
          const b = new Uint8Array(n);
          let last = -1e9;
          for (let c = 0; c < n; c++) {
            if (a[c] && h[c] <= t) last = c;
            if (a[c] || c - last <= k) b[c] = 1;
          }
          last = 1e9;
          for (let c = n - 1; c >= 0; c--) {
            if (a[c] && h[c] <= t) last = c;
            if (last - c <= k) b[c] = 1;
          }
          // (a jump they're in the middle of goes with them: the soonest landing of the spots they came from)
          if (running) {
            const je = jumpEnd[i];
            const nj = Float64Array.from(je);
            for (let c = 0; c < n; c++) {
              if (!b[c]) continue;
              let best = a[c] ? je[c] : Infinity;
              for (let d = Math.max(0, c - k); d <= Math.min(n - 1, c + k); d++) if (a[d] && h[d] <= t && je[d] < best) best = je[d];
              nj[c] = best;
            }
            jumpEnd[i] = nj;
          }
          return b;
        });
      }
      // up onto a ledge, down from one: there a jump or a fall after a spot it's reached from has been
      for (const w of wayIn) w.fill(Infinity);
      for (const u of S) {
        const a = on[u.i];
        const h = held[u.i];
        for (const [c, vi, vc, time] of links[u.i]) if (a[c] && h[c] <= t && time < wayIn[vi][vc]) wayIn[vi][vc] = time;
      }
      for (const u of S) {
        for (let c = 0; c < u.n; c++) {
          const tm = wayIn[u.i][c];
          if (tm === Infinity) {
            since[u.i][c] = Infinity;
            continue;
          }
          if (since[u.i][c] === Infinity) {
            since[u.i][c] = t;
            via[u.i][c] = tm;
          }
          if (since[u.i][c] + via[u.i][c] <= t + 1e-9) on[u.i][c] = 1;
        }
      }
    }
    // a wind blowing them along, a well dragging them in
    for (const z of live) {
      if (t <= z.lands || t > ends(z)) continue;
      if (z.drift) {
        const k = whole(z, (z.drift * H.dt) / H.cell);
        if (k) relocate((x) => x + z.dir * k * H.cell);
      }
      if (z.pull) {
        const k = whole(z, (z.pull * H.dt) / H.cell);
        if (k) {
          relocate((x) => {
            const d = z.x - x;
            return Math.abs(d) < z.reach && Math.abs(d) > 2 ? x + Math.sign(d) * Math.min(Math.abs(d), k * H.cell) : x;
          });
        }
      }
    }
    let by = null;
    // telegraphs landing now: a push moves them; a hit takes out the spots it hits
    while (li < list.length && list[li].lands <= t) {
      const z = list[li++];
      if (z.push) {
        const p = z.push;
        relocate((x, y) => {
          const d = x - p.x;
          if (Math.abs(d) > p.r) return x;
          if (p.dist) return Math.abs(y - (z.y ?? y)) > 80 ? x : x + (Math.sign(d) || 1) * p.dist;
          return Math.abs(d) < 30 ? x : p.x + Math.sign(d) * (p.to ?? 24);
        }, t + (p.dist ? 0.6 : 0.45) + H.recover);
      }
      if (z.life || MOVING.has(z.kind)) live.push(z);
      if (!dodgeable(z) || MOVING.has(z.kind)) continue;
      const jumpable = z.kind === 'floor' && z.lands - lastFloor > H.air + H.land;
      if (z.kind === 'floor') lastFloor = z.lands;
      if (take(z, (u, c) => hits(z, u.xs[c], u.ys[c], groundY) && !(jumpable && u.ground))) by = z;
    }
    // what's still there: a pool, a hedge; a sweep's or a wave's fronts: along the floor, jumped (if there's time
    // to land from the last jump); overhead (after those: a jump can lift them into it), anyone up on a ledge or
    // in the middle of a jump
    for (const pass of [0, 1, 2]) {
      for (const z of live) {
        if (t <= z.lands || t > ends(z) || !dodgeable(z)) continue;
        if (!MOVING.has(z.kind)) {
          if (pass === 0 && take(z, (u, c) => hits(z, u.xs[c], u.ys[c], groundY))) by = z;
          continue;
        }
        if (pass !== (z.high ? 2 : 1)) continue;
        const half = (z.sw ?? 26) / 2 + 6;
        for (const fx of fronts(z, t - z.lands)) {
          if (take(z, (u, c) => {
            if (Math.abs(u.xs[c] - fx) >= half) return false;
            const y = u.ys[c];
            const low = Math.abs(y - groundY) < 34;
            const je = jumpEnd[u.i];
            if (z.high) return y < groundY - 36 || (low && t < je[c]);
            if (!low || t < je[c]) return false;
            if (held[u.i][c] <= t && t - H.lead >= je[c] + H.land) {
              je[c] = t - H.lead + H.air - H.land;
              return false;
            }
            return true;
          })) by = z;
        }
      }
    }
    if (by) {
      const left = on.reduce((n, a) => n + a.reduce((m, v) => m + v, 0), 0);
      if (!left) return { ok: false, at: +(t - t0).toFixed(2), zone: by, left: 0 };
    }
  }
  return { ok: true, left: on.reduce((n, a) => n + a.reduce((m, v) => m + v, 0), 0) };
}

// Can the group get to a marker or a stone in time? From each start, along the floor (or up a ledge): the
// longest it takes (or, `one`, the quickest of them), against the time it gives after a human's reaction.
export function reach(z, starts, H = HUMAN, one = false) {
  const has = z.lands - (z.seen ?? 0) - H.reaction;
  const time = (p) => Math.abs(p.x - z.x) / H.speed + (Math.abs(p.y - z.y) > 8 ? H.up : 0);
  const times = starts.map(time).sort((a, b) => a - b);
  const need = one ? times[0] : times.at(-1);
  return { ok: need <= has, need: +need.toFixed(2), has: +has.toFixed(2) };
}

// A cast's telegraphs (and any still to land from before) checked from each start: those that can't get through.
// (A start already inside something landing before the human could move, or in a pool still there from before,
// is left out: they'd have stepped out of that one earlier.) A marker that fixes in place too late to step out
// of fails from anywhere.
export function failures(map, zones, starts, H = HUMAN, t0 = Math.min(...zones.map((z) => z.seen ?? 0))) {
  const soon = zones.filter((z) => dodgeable(z) && ((z.lands > t0 && z.lands < t0 + H.reaction) || (z.life && z.lands <= t0 && z.lands + z.life > t0)));
  const out = [];
  for (const z of zones) if (dodgeable(z) && z.lands > t0 && !baitFair(z, H)) out.push({ start: starts[0], ok: false, at: +(z.lands - t0).toFixed(2), zone: z, left: 0, bait: true });
  for (const p of starts) {
    if (soon.some((z) => hits(z, p.x, p.y, map.groundY))) continue;
    const r = survive(map, zones, p, H, t0);
    if (!r.ok) out.push({ start: p, ...r });
  }
  return out;
}
