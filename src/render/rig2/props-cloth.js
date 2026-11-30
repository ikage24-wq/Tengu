// Rig 2's world toolkit: cloth in the world (docs/rigging.md sections 11b and 17): curtains, flags and
// banners on the cloth simulation (rig2/cloth.js, used as it is: never changed from here), stepped on the
// props' world clock (one of its 120 Hz steps per world step) with the room's wind where the cloth hangs
// and passers-by as its colliders, so curtains part round whoever walks through them and a flag flies out
// as each gust passes. Eased between steps for drawing, like every prop. The chain versions (rope.js
// makeCurtain, makeFlag) stay as the light fallback.
//
//   const curtain = W.add(makeClothCurtain({ x0, x1, y, h, rows, cols, push }));
//   const flag = W.add(makeClothFlag({ x, y, w, h, dir, pennant }));
//   curtain.points() -> [[x, y] ...] row by row      curtain.draw(ctx, look)  (cloth.js drawCloth's look)
//   catch: how much of the room's wind it takes (curtains 1; flags 3: far lighter than what the wind field
//   is set for)
import { STEP, lerp, track, finite } from './props.js';
import { makeCloth, drawCloth } from './cloth.js';

function clothProp(kind, cl, o) {
  const N = cl.rows * cl.cols;
  const S = track(N * 2);
  let fresh = true;
  const read = (into) => {
    const pts = cl.points();
    for (let i = 0; i < N; i++) {
      into[2 * i] = pts[i][0];
      into[2 * i + 1] = pts[i][1];
    }
  };
  // (the world as the cloth feels it this step: the wind where it hangs, and anyone near as a capsule from
  // just above their feet to the top of their head)
  const frameOf = (W) => {
    const f = { wind: W.windAt(o.x, o.y) * (o.catch ?? 1) };
    if (o.push) {
      const cols = {};
      W.walkers.slice(0, 3).forEach((k, i) => {
        const r = (k.r ?? 8) * o.push;
        const h = k.h ?? 40;
        cols[`w${i}`] = [k.x, k.y - r * 0.5, k.x, k.y - h + r, r];
      });
      f.colliders = cols;
    }
    return f;
  };
  const P = {
    kind,
    x: o.x,
    y: o.y,
    cl,
    save() {
      S.save();
    },
    step(W) {
      cl.step(STEP, frameOf(W));
      read(S.cur);
      if (fresh) {
        S.prev.set(S.cur);
        fresh = false;
      }
    },
    points(u = P.W?.u ?? 0) {
      const out = new Array(N);
      for (let i = 0; i < N; i++) out[i] = [S.at(2 * i, u), S.at(2 * i + 1, u)];
      return out;
    },
    // Drawn by the cloth's own drawing (one filled shape, shaded in bands, inked on its outer edge).
    draw(g, look, mode = 'both', u) {
      drawCloth(g, cl, look, { mode, pts: P.points(u) });
    },
    reset() {
      cl.reset();
      fresh = true;
    },
    settled(eps = 0.01) {
      return cl.settled(eps * 60);
    },
    finite() {
      return finite(S.cur);
    },
  };
  return P;
}

// Curtains hung from a rod at y between x0 and x1, `h` long: the top row pinned along the rod, free to
// bunch and fold below; drafts lift them, someone walking through parts them (push: how wide a berth, times
// their body's radius), and they settle back.
export function makeClothCurtain(o) {
  const rows = o.rows ?? 6;
  const cols = o.cols ?? 6;
  const cl = makeCloth({
    rows,
    cols,
    rest: (r, c) => [lerp(o.x0, o.x1, c / (cols - 1)), o.y + (o.h * r) / (rows - 1)],
    pin: (r) => (r === 0 ? 1 : 0),
    collide: (r) => (r > 0 && (o.push ?? 1.1) ? ['w0', 'w1', 'w2'] : null),
    gravity: 380,
    air: 4,
    gust: 0.25,
    flutter: 0.08,
    seed: o.seed ?? 3,
    ...(o.cloth ?? {}),
  });
  return clothProp('curtain', cl, { x: (o.x0 + o.x1) / 2, y: o.y + o.h / 2, push: o.push ?? 1.1, catch: o.catch ?? 1 });
}

// A flag on a pole at (x, y) (its hoist's top), `w` long and `h` tall, flying toward `dir`; a pennant
// tapers to a point. Its hoist is pinned to the pole; the rest flies in the wind and droops in still air.
export function makeClothFlag(o) {
  const rows = o.rows ?? 4;
  const cols = o.cols ?? 7;
  const dir = o.dir ?? 1;
  const cl = makeCloth({
    rows,
    cols,
    rest: (r, c) => {
      const u = c / (cols - 1);
      const hh = o.pennant ? o.h * (1 - u * 0.85) : o.h;
      const top = o.pennant ? o.y + o.h * u * 0.42 : o.y;
      return [o.x + dir * o.w * u, top + (hh * r) / (rows - 1)];
    },
    pin: (r, c) => (c === 0 ? 1 : 0),
    // (light, catching the wind well (the room's wind is set for heavier things: a flag takes `catch`
    // times it), and soft to fold: out in a breeze, flying in a gust, down the pole in still air)
    gravity: 110,
    air: 6,
    bend: 0.012,
    shear: 0.02,
    compress: 0.01,
    wind: 1,
    gust: 0.45,
    flutter: 0.35,
    seed: o.seed ?? 5,
    ...(o.cloth ?? {}),
  });
  return clothProp('flag', cl, { x: o.x + (dir * o.w) / 2, y: o.y + o.h / 2, push: 0, catch: o.catch ?? 3 });
}
