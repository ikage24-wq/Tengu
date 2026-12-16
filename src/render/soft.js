// A shape with soft corners that never overshoots (2026-12-06, the player on the first build: "so many sharp edges
// and cropped pixels"). The curve helper cr() passes a spline through every point, so a box drawn through it bulged,
// thin parts looped past their ends and got cut off at the piece's edge, and small leaves came out as pointed
// diamonds. Here each corner is rounded inside its own two edges: boxes and boards (up to 7 points) get corners a
// third of their shorter edge (at most 16 px); many-pointed shapes (8 and up) and anything tiny are rounded all the
// way, edge middle to edge middle, into one smooth curve. `r` sets the corners' most.
export function soft(pts, r = null) {
  const N = pts.length;
  const p = new Path2D();
  const corner = (i) => {
    const [ax, ay] = pts[(i - 1 + N) % N];
    const [bx, by] = pts[i];
    const [cx, cy] = pts[(i + 1) % N];
    const d1 = Math.hypot(ax - bx, ay - by) || 1;
    const d2 = Math.hypot(cx - bx, cy - by) || 1;
    const e = Math.min(d1, d2);
    const full = N >= 8 || e < 10;
    const rr = Math.min(full ? e * 0.5 : Math.min(16, e * 0.34), r ?? Infinity, d1 * 0.5, d2 * 0.5);
    return [[bx + ((ax - bx) / d1) * rr, by + ((ay - by) / d1) * rr], [bx, by], [bx + ((cx - bx) / d2) * rr, by + ((cy - by) / d2) * rr]];
  };
  const cs = pts.map((_, i) => corner(i));
  p.moveTo(...cs[0][0]);
  for (const [a, b, c] of cs) {
    p.lineTo(...a);
    p.quadraticCurveTo(b[0], b[1], c[0], c[1]);
  }
  p.closePath();
  return p;
}
