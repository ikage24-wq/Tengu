// Her blur while she whirls (the Thief's Whirl Dance, 2026-12-05, the player: "shes a bit blur'd cuz
// of how fast she is", then "need it to be very fluid"). Each frame she's drawn once into a scratch
// patch round her, shown from there, and a softened copy of it kept; the last few frames' copies
// are laid down behind her, fading, so the turns melt together. One drawing of her and one soft
// copy a frame, however long the smear (drawing her seven times a frame through a blur filter cost
// about 15 ms a frame).
const N = 5;
let scratch = null;
// (Each whirler's own smear: yours, and a companion's, keyed by who it is.)
const smears = new Map();

// Draws her (`draw(c)` onto the context it's given) at (x, y) with a smear `k` (0-1) behind her.
// `who`: whose smear it is (you by default).
export function drawWhirled(ctx, x, y, k, now, draw, who = 'you') {
  if (typeof document === 'undefined') {
    draw(ctx);
    return;
  }
  let sm = smears.get(who);
  if (!sm) smears.set(who, (sm = { ring: [], lastAt: -1 }));
  const ring = sm.ring;
  // (A fresh spin starts a fresh smear.)
  if (now - sm.lastAt > 0.1 || now < sm.lastAt) ring.length = 0;
  sm.lastAt = now;
  scratch ??= document.createElement('canvas');
  const m = ctx.getTransform();
  const a = m.transformPoint({ x: x - 80, y: y - 110 });
  const b = m.transformPoint({ x: x + 80, y: y + 24 });
  const rx = Math.floor(Math.min(a.x, b.x));
  const ry = Math.floor(Math.min(a.y, b.y));
  const rw = Math.ceil(Math.max(a.x, b.x)) - rx;
  const rh = Math.ceil(Math.max(a.y, b.y)) - ry;
  if (rw <= 0 || rh <= 0) return;
  if (scratch.width !== rw || scratch.height !== rh) {
    scratch.width = rw;
    scratch.height = rh;
  }
  const sx = scratch.getContext('2d');
  sx.setTransform(1, 0, 0, 1, 0, 0);
  sx.clearRect(0, 0, rw, rh);
  sx.setTransform(m.a, m.b, m.c, m.d, m.e - rx, m.f - ry);
  draw(sx);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // The smear, oldest first, where she is now (she spins on the spot; the camera may drift).
  // (2026-12-14, "just spin improvments": each older copy is swept wider sideways about her middle, the
  // way a spinning top smears, and the copies are washed violet (her ink) as they're kept, so the blur
  // is a clean sweep of colour and not grey smudges of her outline.)
  ring.forEach((c, i) => {
    const s = 1 + 0.3 * k * (1 - i / ring.length);
    ctx.globalAlpha = k * (0.14 + (0.3 * (i + 1)) / ring.length);
    ctx.drawImage(c, rx - (rw * (s - 1)) / 2, ry, rw * s, rh);
  });
  // Her, a touch see-through flat out so the turns melt together.
  ctx.globalAlpha = 1 - 0.2 * k;
  ctx.drawImage(scratch, rx, ry);
  ctx.restore();
  // Keep a softened copy of this frame (reusing the oldest one's canvas).
  const keep = ring.length >= N ? ring.shift() : document.createElement('canvas');
  if (keep.width !== rw || keep.height !== rh) {
    keep.width = rw;
    keep.height = rh;
  }
  const kc = keep.getContext('2d');
  kc.setTransform(1, 0, 0, 1, 0, 0);
  kc.clearRect(0, 0, rw, rh);
  kc.filter = `blur(${(1 + 1.2 * k).toFixed(2)}px)`;
  kc.drawImage(scratch, 0, 0);
  kc.filter = 'none';
  kc.globalCompositeOperation = 'source-atop';
  kc.fillStyle = 'rgba(150, 124, 232, 0.62)';
  kc.fillRect(0, 0, rw, rh);
  kc.globalCompositeOperation = 'source-over';
  ring.push(keep);
}
