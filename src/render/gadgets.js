// Gadgets in a room (world/gadgets.js), drawn in the game's soft style: rounded shapes, each in its own colour with a
// deeper ink of that colour round the outside, one light from above. A lever leans the way it was last pulled (eased),
// a plate sinks when stood on, a sign sways a little. Bridges are drawn as the room's own ledges (they are ledges).
import { gadgetOn, selfOn } from '../world/gadgets.js';

const ease = (a, b, k) => a + (b - a) * k;

function soft(ctx, path, fill, ink, w = 1.4) {
  ctx.beginPath();
  path();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = w;
  ctx.strokeStyle = ink;
  ctx.stroke();
}

export function drawGadgets(ctx, world, cam, time) {
  const list = world.map?.gadgets;
  if (!list?.length) return;
  world.gadgetLook ??= {};
  for (const g of list) {
    if (g.kind === 'bridge') {
      drawBridge(ctx, world, g, cam, time);
      continue;
    }
    const x = Math.round(g.x - cam.x);
    const y = Math.round(g.y - cam.y);
    if (x < -40 || x > 700 || y < -60 || y > 460) continue;
    const on = g.kind === 'chest' ? selfOn(world, g.id, 'A') : gadgetOn(world, g.id);
    const look = (world.gadgetLook[g.id] ??= { t: on ? 1 : 0 });
    look.t = ease(look.t, on ? 1 : 0, 0.18);
    ctx.save();
    if (g.kind === 'lever') {
      // a little stone base, a wooden handle with a round knob, leaning left (off) or right (on)
      soft(ctx, () => ctx.roundRect(x - 9, y - 7, 18, 7, 3), '#b6bdc8', '#5e617e');
      const a = (-0.6 + look.t * 1.2) + Math.sin(time * 2 + g.x) * 0.02;
      ctx.translate(x, y - 6);
      ctx.rotate(a);
      soft(ctx, () => ctx.roundRect(-1.8, -17, 3.6, 17, 1.8), '#c49a6b', '#653726', 1.2);
      soft(ctx, () => ctx.arc(0, -18, 3.6, 0, Math.PI * 2), on ? '#8fe0c0' : '#ff9ec8', on ? '#2f8f68' : '#c0436f', 1.2);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.arc(-1.2, -19.2, 1.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (g.kind === 'plate') {
      const w = g.w ?? 36;
      const sink = look.t * 2;
      soft(ctx, () => ctx.roundRect(x - w / 2, y - 4 + sink, w, 4 - sink * 0.5, 2), on ? '#c8e8d8' : '#e3e5e8', on ? '#3f8f6a' : '#8991a9', 1.2);
      ctx.fillStyle = on ? 'rgba(143,224,192,0.5)' : 'rgba(255,255,255,0.5)';
      ctx.fillRect(x - w / 2 + 3, y - 3.5 + sink, w - 6, 1);
    } else if (g.kind === 'chest') {
      // a little wooden chest with brass corners and a heart lock; its lid swings open (eased) once opened, a soft
      // glow from inside the first moments, and it rocks a touch while still closed (something in it)
      const rock = look.t < 0.5 ? Math.sin(time * 2.4 + g.x) * 0.02 : 0;
      ctx.translate(x, y);
      ctx.rotate(rock);
      soft(ctx, () => ctx.roundRect(-13, -14, 26, 14, 3), '#c98a52', '#5a3020', 1.3);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(-11, -12, 22, 1.4);
      for (const cx of [-13, 10]) soft(ctx, () => ctx.roundRect(cx, -14, 3, 14, 1), '#f2c85a', '#8a5a1a', 0.9);
      if (look.t > 0.05) {
        ctx.fillStyle = `rgba(255,236,160,${0.6 * (1 - Math.min(1, look.t))})`;
        ctx.beginPath();
        ctx.ellipse(0, -15, 12, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(-13, -14);
      ctx.rotate(-look.t * 1.9);
      soft(ctx, () => ctx.roundRect(0, -8, 26, 8, [4, 4, 1, 1]), '#d89a5e', '#5a3020', 1.3);
      ctx.restore();
      if (look.t < 0.5) soft(ctx, () => { ctx.moveTo(0, -9); ctx.bezierCurveTo(-4, -13, -4, -16, 0, -14); ctx.bezierCurveTo(4, -16, 4, -13, 0, -9); }, '#ff9ec8', '#c0436f', 0.9);
    } else if (g.kind === 'sign') {
      const sway = Math.sin(time * 1.3 + g.x * 0.1) * 0.03;
      soft(ctx, () => ctx.roundRect(x - 1.5, y - 18, 3, 18, 1.5), '#a86a3a', '#4a2a1c', 1.1);
      ctx.translate(x, y - 20);
      ctx.rotate(sway);
      soft(ctx, () => ctx.roundRect(-12, -10, 24, 12, 3), '#d4c4a7', '#653726', 1.3);
      ctx.strokeStyle = 'rgba(101,55,38,0.5)';
      ctx.lineWidth = 1;
      for (const yy of [-6.5, -3]) {
        ctx.beginPath();
        ctx.moveTo(-8, yy);
        ctx.lineTo(8, yy);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

// A bridge while it's up: wooden planks on two rope rails, swaying a touch, dropping into place as it appears.
function drawBridge(ctx, world, g, cam, time) {
  const look = (world.gadgetLook[g.id] ??= { t: 0 });
  const up = (world.map.platforms ?? []).some((p) => p.gadget === g.id);
  look.t = ease(look.t, up ? 1 : 0, 0.16);
  if (look.t < 0.02) return;
  const w = g.w ?? 120;
  const x0 = Math.round(g.x - w / 2 - cam.x);
  const y = Math.round(g.y - cam.y - (1 - look.t) * 14);
  ctx.save();
  ctx.globalAlpha = Math.min(1, look.t * 1.4);
  // the rails
  ctx.strokeStyle = '#8a5a34';
  ctx.lineWidth = 1.6;
  for (const dy of [-1, 9]) {
    ctx.beginPath();
    ctx.moveTo(x0, y + dy);
    ctx.quadraticCurveTo(x0 + w / 2, y + dy + 4 + Math.sin(time * 1.4 + g.x) * 0.6, x0 + w, y + dy);
    ctx.stroke();
  }
  // the planks, each its own shade, following the sag
  const n = Math.max(3, Math.round(w / 12));
  for (let i = 0; i < n; i++) {
    const px = x0 + (i + 0.5) * (w / n);
    const u = (i + 0.5) / n;
    const sag = 4 * u * (1 - u) * 4 + Math.sin(time * 1.4 + g.x) * 0.5 * u * (1 - u) * 4;
    const shade = ['#c49a6b', '#b98d5f', '#cfa676'][i % 3];
    soft(ctx, () => ctx.roundRect(px - w / n / 2 + 0.6, y + sag, w / n - 1.2, 7, 1.5), shade, '#653726', 1.1);
  }
  // posts at the ends
  for (const px of [x0, x0 + w]) soft(ctx, () => ctx.roundRect(px - 2, y - 8, 4, 20, 2), '#a86a3a', '#4a2a1c', 1.1);
  ctx.restore();
}
