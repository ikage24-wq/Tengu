// Inside the Gilded Kettle, Coinbridge's inn (data/maps/coin_inn.js, the town piece `cb_innroom`): the inside of the
// very kettle you walked into, with the kettle it's named for at its heart. One thing happens here, and the room answers
// it: every so often the great kettle comes to the boil. The lid hops, steam rolls out round the hood, and the push of it
// goes down the long pipe to the bar, nodding each tap as it passes, filling a mug, chinking the cups on their pegs, and
// comes out of the little whistle at the far end. (And under the stair, an ace slides out from under Tilly's table when
// it thinks nobody's looking.)
import { clamp, lerp, smoothU, rgba } from '../bossart/kit.js';
import { at, glow } from '../coinbridge/paint.js';
import { steam, settle } from '../livekit.js';
import { room, evening, pane, door, updoor, stair, banister, lantern, tableleg, tabletop, ace, stool, DOOR, WINDOW, LANTERN, TABLE, dome } from './room.js';
import { HEARTH, KETTLE, hearth, hood, hook, kettle, lid, logsBack, logsFront, rug } from './hearth.js';
import { BAR, DRESSER, ON, PEGS, dresser, ware, cup, counter, pipe, tap, lever, mug, cuplamp, oillamp } from './bar.js';

// the boil: how often, how long it lasts, and when the push of it reaches x along the pipe
const BOIL = { every: 13, lasts: 3.4 };
const since = (time) => (((time - 4) % BOIL.every) + BOIL.every) % BOIL.every;
const ease = (v, over) => smoothU(clamp(v / over, 0, 1));
const reach = (x) => 0.9 + (x - KETTLE.x) / 190;
const LEVERS = [['#e8708a', '#a84468'], ['#fff0d4', '#cc9c88'], ['#62bcb0', '#3a7c88']];
const CUPLAMP = [412, 198];
const OILLAMP = [628, 282];
const CARDS = 11; // the ace's round

function window(ctx, [x, y, r], seed, night) {
  if (night < 1) at(ctx, pane(r, false, seed), x, y);
  if (night <= 0) return;
  ctx.save();
  ctx.globalAlpha *= night;
  at(ctx, pane(r, true, seed), x, y);
  ctx.restore();
}

// One tongue of flame standing on (x, y), bending over as it climbs
function tongue(ctx, x, y, w, h, lean) {
  ctx.moveTo(x - w, y);
  ctx.bezierCurveTo(x - w * 1.5, y - h * 0.4, x - w * 0.3 + lean * 0.2, y - h * 0.5, x + lean, y - h);
  ctx.bezierCurveTo(x + w * 0.15 + lean * 0.7, y - h * 0.7, x + w * 1.6, y - h * 0.42, x + w, y);
  ctx.quadraticCurveTo(x, y + w * 0.5, x - w, y);
}
// its layers, outside in: the colours at its tips and its foot, then each tongue's [x, half width, height]
const FLAMES = [
  [['#e8583a', 0.5], '#ff9040', [[-29, 8, 22], [-16, 10, 33], [0, 12, 40], [16, 10, 34], [29, 8, 21]]],
  [['#ff9a3c', 0.85], '#ffc850', [[-21, 7, 19], [-7, 9, 29], [9, 9, 27], [22, 7, 18]]],
  [['#ffd468', 0.85], '#fff8d0', [[-12, 6, 15], [2, 7, 20], [15, 5.6, 13]]],
];
function fire(ctx, time, hot) {
  const [x, y] = [HEARTH.x + 2, HEARTH.fire];
  FLAMES.forEach(([[tip, a], foot, tongues], i) => {
    const g = ctx.createLinearGradient(0, y - 42 + i * 11, 0, y);
    g.addColorStop(0, rgba(tip, a));
    g.addColorStop(0.75, foot);
    ctx.fillStyle = g;
    tongues.forEach(([dx, w, h], k) => {
      const q = k * 2.1 + i * 1.3;
      const l = h * (0.84 + 0.13 * Math.sin(time * 5.1 + q) + 0.09 * Math.sin(time * 8.3 + q * 1.9) + 0.14 * hot);
      ctx.beginPath();
      tongue(ctx, x + dx, y, w * (1 + 0.05 * Math.sin(time * 6.2 + q)), l, 3.4 * Math.sin(time * 3.4 + q) - dx * 0.12);
      ctx.fill();
    });
  });
}

export function drawKettleRoom(ctx, map, ox, oy, time) {
  // (a room under a roof has no night of its own, world/daytime.js: the hour outside is what its windows and lamps go by)
  const night = clamp(map.outsideNight ?? 0, 0, 1);
  const u = since(time);
  const hot = ease(u, 0.7) * (1 - ease(u - BOIL.lasts + 1, 1));
  const flick = 0.5 + 0.5 * Math.sin(time * 5.3) * Math.sin(time * 3.1);
  // (how far a thing at x swings from the push going by, dying away)
  const nod = (x, o) => (u > reach(x) ? settle(u - reach(x), o) : 0);
  const put = (pc) => at(ctx, pc, 0, 0);
  ctx.save();
  ctx.translate(ox, oy);
  put(room());

  // ---------- the stair side ----------
  window(ctx, [WINDOW.x, WINDOW.y, WINDOW.r], 1, night);
  put(updoor());
  put(door());
  window(ctx, DOOR.pane, 1, night);
  put(stair());
  glow(ctx, LANTERN[0], LANTERN[1] + 4, 50, '#ffcc74', 0.34 + 0.05 * Math.sin(time * 2.3) + 0.1 * night);
  at(ctx, lantern(), LANTERN[0], LANTERN[1] - 10, 0.05 * Math.sin(time * 1.1));
  put(banister());
  at(ctx, stool(), 122, 328);
  put(tableleg());
  // the ace: out it comes, has a look round, and nips back in
  const c = (((time - 1) % CARDS) + CARDS) % CARDS;
  const out = ease(c, 1.3) * (1 - ease(c - 4.5, 0.3));
  if (out > 0) at(ctx, ace(), TABLE.x - 24, TABLE.y - 3 + 11 * out, 0.16 * Math.sin(Math.max(0, c - 1.3) * 2.6) * out);
  put(tabletop());

  // ---------- the hearth ----------
  put(hearth());
  glow(ctx, HEARTH.x, 282, 66, '#ff9040', 0.5 + 0.1 * flick + 0.14 * hot, 46);
  put(logsBack());
  fire(ctx, time, hot);
  put(logsFront());
  put(hook());
  const shake = hot * Math.sin(time * 41);
  at(ctx, lid(), KETTLE.x + shake * 0.4, KETTLE.y - 33 - hot * (2.4 + 1.8 * Math.abs(Math.sin(time * 17))), shake * 0.045);
  at(ctx, kettle(), KETTLE.x, KETTLE.y);
  glow(ctx, KETTLE.x, KETTLE.y + 36, 30, '#ffb050', 0.3 + 0.14 * flick, 12);
  steam(ctx, KETTLE.spout[0] - 1, KETTLE.spout[1] - 2, time, { n: 5, rise: 46, speed: 0.42, r0: 2, r1: 8, sway: 3, lean: 5, c2: '#e8d4dc', a: 0.9 });
  if (hot > 0.02) for (const s of [-1, 1]) steam(ctx, KETTLE.x + s * 22, KETTLE.y - 36, time, { n: 3, rise: 34, speed: 0.8, r0: 2, r1: 7, sway: 2, lean: s * 7, seed: 0.3 + s * 0.2, c2: '#e8d4dc', a: 0.9 * hot });
  put(hood());
  // more of it than the hood can swallow
  if (hot > 0.02) steam(ctx, HEARTH.x - 72, HEARTH.lip + 4, time, { n: 4, rise: 52, speed: 0.5, r0: 3, r1: 13, sway: 4, lean: -14, seed: 0.6, c2: '#eed8d4', a: 0.75 * hot });

  // ---------- the bar ----------
  put(dresser());
  window(ctx, DRESSER.pane, 2, night);
  for (const [x, s, kind, tone] of ON) at(ctx, ware(kind, tone), x, DRESSER.shelves[s] + 0.6);
  for (const [x, a, b] of PEGS) at(ctx, cup(a, b), x, DRESSER.shelves[0] + 7, 0.3 * nod(x, { freq: 7, damp: 1.3 }) + 0.02 * Math.sin(time * 1.3 + x));
  put(counter());
  // Old Wendell's cocoa, the third
  at(ctx, mug('#f0909a', '#b85c78'), 427, BAR.top - 1);
  steam(ctx, 427, BAR.top - 13, time, { n: 2, rise: 18, speed: 0.36, r0: 1.2, r1: 4, sway: 2, seed: 0.4, c2: '#f0dcd0', a: 0.8 });
  put(pipe());
  // the middle tap fills a mug when the kettle sees to it
  const mid = BAR.taps[1];
  const p = u - reach(mid);
  const pour = ease(p, 0.2) * (1 - ease(p - 1.5, 0.25));
  at(ctx, mug('#fff2dc', '#d0a08c'), mid, BAR.top - 0.6);
  if (pour > 0) {
    ctx.strokeStyle = '#b8704c';
    ctx.lineWidth = 2.2 * pour;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(mid, BAR.pipe + 13);
    ctx.lineTo(mid, BAR.top - 11);
    ctx.stroke();
    steam(ctx, mid + 2, BAR.top - 13, time, { n: 2, rise: 16, speed: 0.5, r0: 1.4, r1: 4.6, sway: 2, seed: 0.1, c2: '#f0dcd0', a: 0.85 * pour });
  }
  BAR.taps.forEach((x, k) => {
    at(ctx, lever(...LEVERS[k]), x, BAR.pipe - 3, (x === mid ? -0.7 * pour : 0) + 0.34 * nod(x, { freq: 6, damp: 1.5 }));
    at(ctx, tap(), x, BAR.pipe);
  });
  const w = u - reach(BAR.whistle);
  const toot = ease(w, 0.15) * (1 - ease(w - 1.1, 0.9));
  if (toot > 0.01) steam(ctx, BAR.whistle, BAR.pipe - 26, time, { n: 4, rise: 44, speed: 0.75, r0: 1.6, r1: 9, sway: 3, lean: 6, seed: 0.7, c2: '#dcc4d0', a: toot });
  at(ctx, oillamp(), ...OILLAMP);
  glow(ctx, OILLAMP[0], OILLAMP[1] - 16, 34, '#ffd68a', 0.4 + 0.2 * night);
  for (const x of [452, 552]) at(ctx, stool(), x, 327);

  // the teacup lamp over Wendell's end of the bar, swinging a little in the warm air
  const hang = Math.round(CUPLAMP[1] - dome(CUPLAMP[0], -3));
  ctx.save();
  ctx.translate(CUPLAMP[0], CUPLAMP[1] - hang);
  ctx.rotate(0.022 * Math.sin(time * 0.9));
  glow(ctx, 0, hang + 10, 46, '#ffd88c', 0.42 + 0.2 * night);
  at(ctx, cuplamp(hang), 0, hang);
  ctx.restore();

  // the rug; then the evening, held off by the fire and the lamps; and the firelight over the floor
  put(rug());
  if (night > 0) {
    ctx.globalAlpha = night;
    put(evening(map.lamps, [[WINDOW.x, WINDOW.y, WINDOW.r], DRESSER.pane, DOOR.pane]));
    ctx.globalAlpha = 1;
    for (const l of map.lamps) glow(ctx, l.x, l.y, 74, l.c, (0.15 + 0.03 * flick) * night);
  }
  glow(ctx, HEARTH.x, 336, 128, '#ffb058', 0.26 + 0.07 * flick + 0.1 * hot + 0.14 * night, 30);
  glow(ctx, HEARTH.x, 236, lerp(150, 170, night), '#ffb45c', 0.1 + 0.03 * flick + 0.1 * night);
  ctx.restore();
}
