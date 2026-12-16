// A smooth closed (or open) curve through the midpoints of `pts`, each point a soft corner: it never overshoots (the
// lesson of cr(): a spline through unevenly spaced points bulges into lips and slivers).
export function curve(pts, closed = true) {
  const p = new Path2D();
  const N = pts.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (closed) {
    p.moveTo(...mid(pts[N - 1], pts[0]));
    for (let i = 0; i < N; i++) p.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(pts[i], pts[(i + 1) % N]));
    p.closePath();
  } else {
    p.moveTo(...pts[0]);
    for (let i = 1; i < N - 1; i++) p.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(pts[i], pts[i + 1]));
    p.lineTo(...pts[N - 1]);
  }
  return p;
}
