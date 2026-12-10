// Lady Fubuki's little effects on her own body as she acts out her fight (2026-12-10; render/fubuki/moves.js lists them
// each frame in `a.fbFx`): drawn over her, in her rig's own space, at her hands, her staff's sun and foot, her head.
// The telegraphs on the floor are her looks (render/fubuki/looks.js); these are only what her own hands and staff do.
//   puff       a breath blown on her nails: three soft puffs drifting off her hand
//   thump      her staff's foot on the ground: a ripple of ice and snow puffs (`small` for her close tap)
//   hairFrost  a fan of flakes flung out of her hair by a toss of her head (`fwd`: the other way)
//   snap       a snap of her fingers: a soft burst of sparkles (`up`: thrown up toward the ceiling)
//   sunSwell   her staff's little sun swelling bright as she raises it
//   beam       its light while she aims it
//   list       her frosted list over her hand, unrolling (`fold`: rolled up and gone)
//   swirl      her coat's silk curls round her as she sweeps it
//   frostBurst frost bursting out of her as the season ends
//   warmSun    her planted staff's sun, the only warmth left
//   glitter    frost glitter flicked off her nails
import { glow, sparkle, hash, sstep, clamp, TAU } from '../grandkettle/fx.js';
import { puff, flake, curl, listCard } from './looks.js';

const SNOWL = ['#ffffff', '#f2f7ff', '#c8d8f0', '#8aa2d0'];
const LILAC = ['#f6f0ff', '#dccff8', '#a898e0', '#6a58b0'];
const LEN = 36;
// (a point of one of her hands: its middle, in her rig's space)
function handPt(a, X) {
  const hs = a.blShapes?.[`hand${X}`];
  if (!hs) return null;
  const [cx, cy] = hs.c;
  const M = hs.M;
  return [M[0] * cx + M[2] * cy + M[4], M[1] * cx + M[3] * cy + M[5]];
}
// (her staff's foot and its sun, as drawn this frame)
function staffPts(a) {
  const at = a.mo?.fbSc?.at;
  const hs = a.blShapes?.[`hand${a.fbHold ?? 'F'}`];
  if (!at || !hs) return null;
  const ty = -(LEN - 1.2) * hs.r;
  return { foot: [at.x, at.y], sun: [at.x - Math.sin(at.lean) * ty, at.y + Math.cos(at.lean) * ty], u: hs.r };
}
export function drawBodyFx(ctx, m, a, D) {
  const list = a.fbFx;
  if (!list?.length) return;
  const T = a.fbHold ?? 'F';
  const H = T === 'F' ? 'N' : 'F';
  // (which way is forward in her rig's space: her face's side)
  const fwd = -1;
  const headP = D.at(a, 'head', [0, -HEAD_UP]);
  const st = staffPts(a);
  for (const f of list) {
    const t = f.T;
    if (f.k === 'puff') {
      const h = handPt(a, T);
      if (!h) continue;
      for (let i = 0; i < 3; i++) {
        const u = clamp((t - i * 0.12) / 0.5, 0, 1);
        if (u <= 0 || u >= 1) continue;
        puff(ctx, h[0] + fwd * (2 + u * 8), h[1] - 3 - u * 6, 1.4 + u * 1.6, (1 - u) * 0.9);
      }
    } else if (f.k === 'thump' && st) {
      const s = f.small ? 0.7 : 1;
      const u = clamp(t / 0.6, 0, 1);
      const [x, y] = [st.foot[0], 0];
      ctx.save();
      ctx.globalAlpha = 1 - u;
      ctx.beginPath();
      ctx.ellipse(x, y, (4 + 18 * sstep(u)) * s, (1.4 + 4 * sstep(u)) * s, 0, 0, TAU);
      ctx.strokeStyle = '#5a7fd0';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
      for (let i = 0; i < 5; i++) {
        const a2 = Math.PI * (0.1 + 0.8 * (i / 4));
        puff(ctx, x + Math.cos(a2) * 12 * s * sstep(u), y - Math.sin(a2) * 7 * s * sstep(u), (2 + hash(i)) * s, 1 - u);
      }
    } else if (f.k === 'hairFrost') {
      const dir = f.fwd ? fwd : -fwd;
      for (let i = 0; i < 7; i++) {
        const u = clamp((t - hash(i) * 0.15) / 0.75, 0, 1);
        if (u <= 0 || u >= 1) continue;
        const an = -0.9 + 1.4 * hash(i + 4);
        const d = 12 + 26 * sstep(u);
        flake(ctx, headP[0] + dir * (6 + Math.cos(an) * d), headP[1] + Math.sin(an) * d * 0.6 + u * u * 8, 1.4 + hash(i + 2), u * 6 + i, 1 - u);
      }
    } else if (f.k === 'snap') {
      const h = handPt(a, H);
      if (!h) continue;
      const u = clamp(t / 0.4, 0, 1);
      glow(ctx, h[0], h[1], 10 * (1 - u * 0.5), '#fff3c4', 0.6 * (1 - u));
      for (let i = 0; i < 5; i++) {
        const an = (f.up ? -Math.PI / 2 : 0) + (i - 2) * 0.55;
        sparkle(ctx, h[0] + Math.cos(an) * 10 * sstep(u), h[1] + Math.sin(an) * 10 * sstep(u), 1.8 * (1 - u), 1, '#fff3c4');
      }
    } else if ((f.k === 'sunSwell' || f.k === 'beam' || f.k === 'warmSun') && st) {
      const k = f.k === 'sunSwell' ? sstep(t / 1.2) : 1;
      const pulse = 0.5 + 0.5 * Math.sin((a.now ?? 0) * 6);
      glow(ctx, st.sun[0], st.sun[1], st.u * (4 + 5 * k + pulse), '#ffcf6a', 0.35 + 0.35 * k);
      if (f.k === 'warmSun') {
        // (warm sparkles rising off it, each fading in and out over its rise)
        for (let i = 0; i < 3; i++) {
          const q = ((a.now ?? 0) * 0.57 + i / 3) % 1;
          sparkle(ctx, st.sun[0] + (i - 1) * st.u * 3, st.sun[1] - q * 14, 1.4, 0.8 * Math.sin(q * Math.PI), '#ffe27a');
        }
      }
    } else if (f.k === 'list') {
      const h = handPt(a, H);
      if (!h) continue;
      const open = f.fold != null ? 1 - sstep(f.fold / 0.5) : sstep(t / 0.5);
      listCard(ctx, h[0], h[1] - 14 * open, 0.45 * open, open, a.now ?? 0);
    } else if (f.k === 'swirl') {
      const u = clamp(t / 1, 0, 1);
      for (let i = 0; i < 4; i++) {
        const an = u * TAU * 0.8 + (i * TAU) / 4;
        curl(ctx, Math.cos(an) * 24, -40 + Math.sin(an) * 10 - i * 6, 5, Math.sin(an) > 0 ? 1 : -1, (1 - u) * 0.8, LILAC[2], 1.4);
      }
    } else if (f.k === 'frostBurst') {
      const u = clamp(t / 1.4, 0, 1);
      for (let i = 0; i < 12; i++) {
        const an = (i / 12) * TAU + hash(i) * 0.4;
        const d = 34 + 60 * sstep(u);
        flake(ctx, Math.cos(an) * d, -50 + Math.sin(an) * d * 0.8, 1.8 + hash(i + 3), u * 4 + i, 1 - u);
      }
      glow(ctx, 0, -50, 50 * (1 - u * 0.5), SNOWL[1], 0.4 * (1 - u));
    } else if (f.k === 'glitter') {
      const h = handPt(a, H);
      if (!h) continue;
      const u = clamp(t / 0.5, 0, 1);
      for (let i = 0; i < 6; i++) {
        const an = (hash(i) - 0.5) * 0.9;
        const d = 4 + 30 * sstep(u) * (0.6 + 0.4 * hash(i + 2));
        sparkle(ctx, h[0] + fwd * Math.cos(an) * d, h[1] + Math.sin(an) * d + u * 4, 1.6 * (1 - u), 1, '#cfe8ff');
      }
    }
  }
}
const HEAD_UP = 14;
