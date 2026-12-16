// Turning round, for the small animals of the painted maps. The player (2026-12-16, of the crab on Dawnlight Beach):
// "some animated props need to be polished, I've seen some just flip". Nothing alive is ever mirrored from one frame to
// the next: it slows, comes round nose first (its own front view), and goes off the other way.
// Grass and hanging things have the same fault when they lean "away from you": use `leanOff`, never Math.sign(x - you.x).
// Used by: dawnbeach/, practicefield/, sunnydock/, petalmeadow/, cloverhills/, lanternlagoon/, stonewind/.
import { TAU, clamp, smoothU } from './bossart/kit.js';

// Which way something at x leans to keep out of your way, -1..1: straight up as you pass, never a snap
export const leanOff = (x, youX, r = 9) => clamp((x - youX) / r, -1, 1);

// t: -1 facing left, 0 facing you, 1 facing right. `side` draws it facing right, `front` draws it face on, both about
// (0, 0); `slim` is how wide the front view is beside the side view.
export function drawTurn(ctx, t, side, front, slim = 0.5) {
  const a = Math.abs(t);
  const cut = 0.42;
  ctx.save();
  if (a < cut) {
    // (the front view, its near side swinging past: it slides a little the way it's turning)
    const q = t / cut;
    ctx.translate(q * 1.2, 0);
    ctx.scale(1 + 0.16 * Math.abs(q), 1);
    front(q);
  } else {
    const k = slim + 0.12 + (0.88 - slim) * smoothU((a - cut) / (1 - cut));
    ctx.scale(Math.sign(t) * k, 1);
    side(a);
  }
  ctx.restore();
}

const oval = (ctx, x, y, rx, ry, c) => {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
};
// A small fish coming straight at you: round, an eye each side, its tail wagging behind it. r: half its height.
// C: { body, light, fin, eye, line }. q -1..1: which way it's just turning.
export function fishFront(ctx, r, C, time, q = 0) {
  const wag = Math.sin(time * 7) * r * 0.3;
  oval(ctx, wag - q * r * 0.5, 0, r * 0.26, r * 0.95, C.fin);
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * r * 0.66, r * 0.34);
    ctx.rotate(s * (0.6 + 0.3 * Math.sin(time * 6)));
    oval(ctx, s * r * 0.3, 0, r * 0.44, r * 0.2, C.fin);
    ctx.restore();
  }
  ctx.fillStyle = C.fin;
  ctx.beginPath();
  ctx.moveTo(-r * 0.26, -r * 0.75);
  ctx.quadraticCurveTo(q * r * 0.2, -r * 1.75, r * 0.26, -r * 0.75);
  ctx.fill();
  if (C.line) oval(ctx, 0, 0, r * 0.82 + 1, r + 1, C.line);
  oval(ctx, 0, 0, r * 0.82, r, C.body);
  oval(ctx, q * r * 0.1, r * 0.3, r * 0.52, r * 0.56, C.light);
  for (const s of [-1, 1]) {
    const ex = s * r * 0.54 + q * r * 0.16;
    oval(ctx, ex, -r * 0.14, r * 0.2, r * 0.26, C.eye);
    oval(ctx, ex - r * 0.05, -r * 0.24, r * 0.08, r * 0.09, '#ffffff');
  }
  oval(ctx, q * r * 0.16, r * 0.3, r * 0.15, r * 0.11, C.eye);
}

// A round fuzzy bee, about 12 across, its wings beating. t as in drawTurn; a: how much of it is there yet, 0..1.
const FUZZ = { line: '#c08848', body: '#ffcf60', light: '#fff0a8', band: '#94645c', eye: '#5c3c4c' };
export function drawBee(ctx, x, y, t, time, a = 1) {
  const beat = 0.6 + 0.4 * Math.abs(Math.sin(time * 34));
  const wing = (wx, wy, r, w = 1) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(r);
    ctx.scale(w, beat);
    oval(ctx, 0, -4.4, 3.1, 4.8, '#b4c4e4');
    oval(ctx, 0, -4.4, 2.4, 4.1, '#f8fcff');
    ctx.restore();
  };
  const body = (rx, ry, bands) => {
    oval(ctx, 0, 0, rx + 0.9, ry + 0.9, FUZZ.line);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
    ctx.clip();
    ctx.fillStyle = FUZZ.body;
    ctx.fillRect(-9, -8, 18, 16);
    oval(ctx, -0.6, -2.8, rx * 0.8, ry * 0.6, FUZZ.light);
    bands();
    ctx.restore();
  };
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= a;
  ctx.rotate(0.06 * Math.sin(time * 3));
  drawTurn(ctx, t, () => {
    wing(-0.8, -3, -0.7);
    body(6, 4.8, () => {
      ctx.fillStyle = FUZZ.band;
      for (const [bx, w] of [[-4.2, 1.8], [-0.6, 2]]) {
        ctx.beginPath();
        ctx.ellipse(bx, 0, w / 2 + 0.2, 5.6, 0.08, 0, TAU);
        ctx.fill();
      }
      oval(ctx, 3, 1.5, 1.2, 0.8, 'rgba(255,120,110,0.5)');
    });
    oval(ctx, 4, -0.8, 0.95, 1.2, FUZZ.eye);
    oval(ctx, 3.8, -1.2, 0.35, 0.4, '#ffffff');
    wing(0.6, -3, 0.15);
  }, (q) => {
    for (const s of [-1, 1]) wing(s * 2.4, -2.6, s * 0.95, 0.9);
    body(5, 4.9, () => oval(ctx, 0, -5, 4, 1.7, FUZZ.band));
    for (const s of [-1, 1]) {
      oval(ctx, s * 2.1 + q, -0.2, 0.95, 1.25, FUZZ.eye);
      oval(ctx, s * 2.1 + q - 0.25, -0.65, 0.35, 0.4, '#ffffff');
      oval(ctx, s * 3 + q, 1.8, 0.95, 0.6, 'rgba(255,120,110,0.5)');
    }
  }, 0.78);
  ctx.restore();
}
