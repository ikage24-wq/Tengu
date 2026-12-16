// The Sky Whale, on her way over the top of the Heights to Cloudcatch Pier and round again: dusk blue, a pale grooved belly,
// stars freckled along her back, a tuft of cloud she hasn't noticed. Asleep and drifting until her story's done, awake after;
// Nimbus's lantern on her brow once his last voyage is.
import { pc, poly, ell, lin, rad, rgba, cr, rnd, soft, swell, at, both, BRASS, STARRY, TAU } from './paint.js';

export const SIZE = { len: 580, h: 170 };
const FIN = [70, 36];
const TAIL = [-250, -6];
const EYE = [176, 6];
const LAMP = [208, -58];
const HIDE = ['#cfd8ff', '#a9b8f0', '#8494dc', '#6676c4', '#5462ae'];

const bodyPiece = (awake) => pc(`whale:${awake ? 1 : 0}`, [-SIZE.len / 2 - 20, -SIZE.h / 2 - 40, SIZE.len / 2 + 20, SIZE.h / 2 + 20], (P) => {
  for (const [x, s] of [[-40, 1], [92, 0.8]]) P.add(soft([[x - 32 * s, -62], [x - 24 * s, -84], [x - 4 * s, -95], [x + 18 * s, -89], [x + 33 * s, -72], [x + 24 * s, -58]]), lin(0, -94, 0, -62, [[0, '#ffffff'], [1, '#dcdcf8']]), true, { lw: 1.5 });
  const body = soft([[-260, -6], [-200, -34], [-100, -70], [40, -84], [170, -74], [262, -30], [280, 10], [250, 50], [150, 78], [20, 80], [-120, 54], [-220, 22]], 8);
  P.add(body, lin(-40, -84, 30, 80, [[0, HIDE[1]], [0.4, HIDE[2]], [1, HIDE[3]]]), true, { lw: 2 });
  P.detail(swell([[-210, 0], [-100, -42], [40, -56], [170, -50], [250, -16]], 34, 9), rgba(HIDE[4], 0.3), { clip: body, blur: 8 });
  const belly = soft([[-200, 26], [-60, 30], [100, 34], [230, 20], [266, 40], [210, 70], [100, 86], [-40, 76], [-150, 52]], 8);
  P.detail(belly, lin(0, 20, 0, 80, [[0, '#fff6ee'], [1, '#dcd2ee']]), { clip: body });
  for (let k = 0; k < 5; k++) P.detail(swell([[-120 + k * 6, 42 + k * 6], [60, 48 + k * 6.4], [212, 36 + k * 7]], 1.8, 8), 'rgba(168,156,212,0.8)', { clip: body });
  for (let k = 0; k < 24; k++) {
    const u = rnd(k * 2.3);
    const [x, y, r] = [-200 + u * 420, -54 + Math.abs(u - 0.6) * 60 + rnd(k * 5.1) * 28, 0.9 + 1.9 * rnd(k * 7.7) ** 2];
    P.detail(ell(x, y, r * 2.6, r * 2.6), rad(x, y, r * 2.6, [[0, 'rgba(255,248,216,0.6)'], [1, 'rgba(255,248,216,0)']]));
    P.detail(ell(x, y, r, r), '#fffbe6');
  }
  P.detail(swell([[-190, -24], [-60, -66], [80, -79], [215, -56]], 5, 9), 'rgba(236,240,255,0.75)', { clip: body });
  const [x, y] = EYE;
  if (awake) {
    P.detail(ell(x, y, 9, 11), lin(0, y - 11, 0, y + 11, [[0, '#2c2a5c'], [1, '#544ca0']]));
    P.detail(ell(x - 3, y - 4, 3.4, 3.6), '#ffffff');
    P.detail(ell(x + 3, y + 4.6, 1.6, 1.6), '#cfd8ff');
  } else P.detail(poly([...cr([[x - 11, y - 1], [x, y + 6], [x + 11, y - 1]], false, 6), ...cr([[x + 11, y - 1], [x, y + 3.4], [x - 11, y - 1]], false, 6)]), '#2c2a5c');
  P.detail(ell(x + 4, y + 20, 13, 6), 'rgba(255,160,190,0.5)');
  P.detail(swell([[146, 38], [208, 45], [266, 28]], 2.6, 8), 'rgba(84,98,174,0.85)', { clip: body });
});
const finPiece = () => pc('whalefin', [-10, -10, 84, 36], (P) => {
  const f = soft([[0, -4], [30, 2], [66, 18], [75, 28], [52, 27], [14, 13], [-2, 6]]);
  P.add(f, lin(0, -4, 0, 28, [[0, HIDE[1]], [1, HIDE[3]]]), true, { lw: 1.7 });
  P.detail(swell([[6, 0], [40, 8], [68, 22]], 2.6), 'rgba(226,232,255,0.6)', { clip: f });
});
const tailPiece = () => pc('whaletail', [-110, -72, 20, 72], (P) => {
  const t = soft([[10, -10], [-30, -14], [-70, -54], [-100, -62], [-90, -30], [-76, 0], [-90, 30], [-100, 62], [-70, 54], [-30, 14], [10, 10]]);
  P.add(t, lin(0, -60, 0, 60, [[0, HIDE[1]], [0.5, HIDE[2]], [1, HIDE[3]]]), true, { lw: 1.8 });
  P.detail(swell([[-30, -8], [-70, -44], [-94, -56]], 3), 'rgba(226,232,255,0.6)', { clip: t });
});
const browLampPiece = () => pc('whalelamp', [-12, -12, 12, 26], (P) => {
  P.stroke([[-13, 18], [0, 8], [12, 18]], BRASS[3], 1.8);
  P.add(soft([[-7, -8], [7, -8], [8.6, 2], [7, 9], [-7, 9], [-8.6, 2]]), rad(-1, -1, 12, [[0, STARRY[0]], [0.5, STARRY[1]], [1, STARRY[2]]]), true, { lw: 1.5 });
  P.add(soft([[-4, -11], [4, -11], [7, -7], [-7, -7]], 3), BRASS[1], true, { lw: 1.2 });
});

// She crosses west to east, then is gone a while. (Her bob and her beat carry their own phases, and waking eases in.)
const PER = 70;
export function whaleAt(time, awake, width) {
  const u = ((time % PER) + PER) % PER;
  const k = u / (awake ? 40 : 58);
  return { x: -SIZE.len + k * (width + SIZE.len * 2), on: k < 1 };
}
export function drawWhale(S, st, glow) {
  const { ctx, map, L, time } = S;
  const awake = Boolean(st.awake);
  const q = (map.live.v.whale ??= { t: time, wake: +awake, bob: time * 0.4, beat: time * 0.9 });
  const dt = Math.max(0, Math.min(0.1, time - q.t));
  q.t = time;
  q.wake += (+awake - q.wake) * (1 - Math.exp(-dt * 1.5));
  q.bob += dt * (0.4 + q.wake * 0.4);
  q.beat += dt * (0.9 + q.wake * 1.3);
  const w = whaleAt(time, awake, L.WIDTH);
  const y = L.WHALE.y + Math.sin(q.bob) * 6;
  if (!S.ahead && (!w.on || !S.see(w.x - SIZE.len / 2 - 120, w.x + SIZE.len / 2 + 40, y - 130, y + 130))) return;
  ctx.save();
  ctx.translate(w.x, y);
  ctx.rotate(Math.sin(q.bob + 1.2) * 0.02);
  at(ctx, tailPiece(), ...TAIL, Math.sin(q.beat) * (0.08 + q.wake * 0.14));
  both(ctx, bodyPiece(awake));
  at(ctx, finPiece(), ...FIN, 0.1 + Math.sin(q.beat + 1.4) * (0.08 + q.wake * 0.17));
  const [x, e] = EYE;
  const b = ((time % 5.3) + 5.3) % 5.3;
  if (awake && b < 0.18) {
    // (her lid comes down over it and goes back up)
    const h = 12 * Math.sin((b / 0.18) * Math.PI);
    ctx.fillStyle = HIDE[2];
    ctx.beginPath();
    ctx.ellipse(x, e - 12 + h, 11, h, 0, 0, TAU);
    ctx.fill();
  } else if (!awake) for (let k = 0; k < 3; k++) {
    const u = (time / 3.4 + k / 3) % 1;
    ctx.strokeStyle = rgba('#ffffff', 0.7 * Math.sin(u * Math.PI));
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(x + 20 + u * 30 + Math.sin(u * 6 + k) * 4, e - 40 - u * 60, 3 + u * 5, 0, TAU);
    ctx.stroke();
  }
  if (st.lamp) {
    at(ctx, browLampPiece(), ...LAMP);
    glow(ctx, ...LAMP, 60, 0.5 + 0.08 * Math.sin(time * 5), '255,228,150');
  }
  ctx.restore();
}
