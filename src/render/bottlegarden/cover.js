// The garden's cover. Somebody waters the bean, and it's blown: every flower in the sky comes out, in a wave going out from
// the bean, stays out for a while, and then they hurry back into hiding, one here and one there.
//   coverOf(map)             { from, until, now } on the map's own clock (from -1e9: never blown)
//   openAt(map, x, y, seed)  how far out the thing at (x, y) is: 0 hiding, past 1 as it springs open, 1 out
//   blown(map)               the whole garden at once, 0..1 (for the far view)
import { live } from '../livekit.js';
import { clamp, smoothU } from '../bossart/kit.js';

export const OUT = 21; // seconds they stay out
export const WAVE = 820; // px a second the news travels
const HURRY = 6; // and how long it takes till the last one's hidden again
export function coverOf(map) {
  const now = map.clock ?? 0;
  const v = live(map).v;
  const c = (v.cover ??= { from: -1e9, until: -1e9, seen: null, now });
  const sp = (map.springs ?? []).find((s) => s.art === 'bean');
  if (sp?.firedAt != null && sp.firedAt !== c.seen && sp.firedAt <= now) {
    c.seen = sp.firedAt;
    // (watered again while they're out: they just stay out longer)
    if (now > c.until + 0.5) c.from = sp.firedAt;
    c.until = sp.firedAt + OUT;
    c.x = sp.x;
    c.y = sp.y;
  }
  c.now = now;
  return c;
}
const pop = (u) => {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return 1 + 2.6 * (u - 1) ** 3 + 1.6 * (u - 1) ** 2;
};
export function openAt(map, x, y, seed = 0) {
  const c = coverOf(map);
  if (c.now < c.from || c.now > c.until + HURRY + 1) return 0;
  const t = c.now - c.from - 0.35 - Math.hypot(x - c.x, y - c.y) / WAVE - 0.25 * seed;
  const shut = clamp((c.now - c.until - HURRY * seed) / 0.45, 0, 1);
  return pop(t / 0.7) * (1 - smoothU(shut));
}
export function blown(map, wait = 0) {
  const c = coverOf(map);
  if (c.now < c.from || c.now > c.until + HURRY + 1) return 0;
  return smoothU(clamp((c.now - c.from - 1.2 - wait) / 1.2, 0, 1)) * (1 - smoothU(clamp((c.now - c.until - wait) / 2.5, 0, 1)));
}
