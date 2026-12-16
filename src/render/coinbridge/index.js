// Coinbridge (remade from scratch 2026-12-16, docs/remakes/coinbridge.md; data/maps/coinbridge.js, `painted:
// 'coinbridge'`). A town along one enormous bridge that was never finished, because nobody could agree what the other half
// should cost. Everything in it is weighed, struck, sold, carried along a wire or argued about.
//   drawCoinBack    the far view (back.js; scenery.js)
//   drawCoinGround  behind the walkers: the parapet, the buildings, the wires and their brass cups, the great scales
//   drawCoinStreet  the bridge itself, the ledges, climbs and rides, the river under it all (town.js)
//   drawCoinLife    the little things in front of everybody: a coin that runs away from you
//   drawCoinFront   over the night's shade: lamplight
// The still parts are painted once (bossart/kit.js pieces: bridge, market, scales, east). Every position is read from the
// map (layout.js), so whatever the studio moves, this draws there.
import { TAU, lerp, clamp, smoothU, rgba, mixHex, lin, ell, poly, cr, piece, paintAhead } from '../bossart/kit.js';
import { drawGlobe } from '../gacha.js';
import { drawItemIcon } from '../icons.js';
import { phase } from '../phase.js';
import { liftOffset } from '../../world/physics.js';
import { vis, live, remember, blank, toward, far, near, windy, brush, thrown, line, dot, steam, star, ringAt, cloth } from '../livekit.js';
import { layoutOf } from './layout.js';
import { drawFar } from './back.js';
import { INK, SOFT, STONE, GOLD, BRONZE, WOOD, IRON, PLASTER, hash, both, at, stand, glow } from './paint.js';
import { archOf, span, pilaster, pierfoot, deckway, great, landing, parapet, railpost, bankside, ragged, LAMP, coinlamp, ladder, mattress } from './bridge.js';
import { laneview, roadgate, well, bucket, GATE, gate, tollbar, AUCTION, auction, gavel, shop, FLUE, chimney, shopsign, awning, cat, TILL, till, drawer, takings, bell, crank, tillflag, cashcup } from './market.js';
import { BEAM, RING, tower, post, scalebeam, chainwheel, bigcoin, panback, pan, CHAIN, chainbit, gallery, cargo, nightstall, nightlamp, GACHA, packback, packfront, packcrank } from './scales.js';
import { KETTLE, kettle, lid, teasign, STOVE, stove, skillet, SHOP, workshop, pressarm, GUILD, guild, medal, teacorner, dummy, bunshelf, plank, stump, scaffold, JIB, jib, hungblock, notice } from './east.js';

const isCoin = (map) => map?.look?.painted === 'coinbridge';
const RAIL = 92; // how much parapet is painted in one piece
const dark = (map) => smoothU(clamp(((map.night ?? 0) - 0.25) / 0.6, 0, 1)); // when the night traders set out

let L = null;
let KEY = null;
let SPANS = [];
let BANK = null;
let RAILS = [];
let PIERS = [];
let BOARDS = [];
let WIRES = [];
let TAGS = [];
function use(map) {
  const lay = layoutOf(map);
  if (lay.key === KEY) return;
  KEY = lay.key;
  L = lay;
  // a stretch of the street as the art wants it: x from its west end, y up from the river
  const prof = (x0, x1) => [[0, L.streetY(x0)], ...L.TERRAIN.filter(([x]) => x > x0 + 1 && x < x1 - 1).map(([x, y]) => [x - x0, y]), [x1 - x0, L.streetY(x1 - 0.5)]].map(([x, y]) => [Math.round(x), Math.round(y - L.RIVER)]);
  SPANS = L.ARCHES.map((a, n) => ({ ...a, n, prof: prof(a.x0, a.x1) }));
  const b1 = L.ARCHES[0]?.x0 ?? L.BANK;
  BANK = { x: 0, prof: prof(0, b1) };
  // the parapet, in pieces that bend with the street
  const rail = L.TERRAIN.findLast(([x]) => x < b1)?.[0] ?? b1; // it starts where the road starts to climb
  const bends = [...new Set([rail, ...L.TERRAIN.map(([x]) => x), ...(L.DECK ? [L.DECK.x0, L.DECK.x1] : []), L.ENDX])].filter((x) => x >= rail && x <= L.ENDX).sort((a, b) => a - b);
  RAILS = bends.slice(1).flatMap((e, i) => {
    const s = bends[i];
    const n = Math.max(1, Math.round((e - s) / RAIL));
    const w = (e - s) / n;
    return Array.from({ length: n }, (_, k) => {
      const x = s + k * w;
      return { x, y: L.streetY(x + 0.5), w: Math.round(w), dy: Math.round(L.streetY(x + w - 0.5) - L.streetY(x + 0.5)) };
    });
  });
  PIERS = [...new Set(L.ARCHES.flatMap((a) => [a.x0, a.x1]))].filter((x) => x < L.ENDX - 1).sort((a, b) => a - b).map((x, n) => ({ x, y: Math.round(Math.max(L.streetY(x - 17), L.streetY(x + 17))), n }));
  BOARDS = [];
  if (L.DECK) {
    const n = Math.max(1, Math.round((L.DECK.x1 - L.DECK.x0) / 220));
    const w = (L.DECK.x1 - L.DECK.x0) / n;
    BOARDS = Array.from({ length: n }, (_, k) => ({ x: L.DECK.x0 + k * w, w: Math.round(w), n: k }));
  }
  WIRES = wires();
  TAGS = tagLines();
}

// The wires the takings run along: a list of [x, y] from a shop's end to the till's, each stop where a cup is loaded.
function wires() {
  const t = L.TILL;
  if (!t) return [];
  const out = [];
  const into = (p) => [t.x + p[0], t.y + p[1]];
  if (L.SHOPS.length) {
    const row = L.SHOPS.map((s) => [s.x, s.y - 122]);
    const west = L.AUCTION ? [[L.AUCTION.x + 112, L.AUCTION.y - 140]] : [];
    out.push({ pts: [...west, ...row, into(TILL.inlet)], stops: [...(west.length ? [0] : []), ...row.map((_, i) => i + west.length)], pegs: row.map((_, i) => i + west.length) });
  }
  if (L.KETTLE && L.SCALES) {
    const s = L.SCALES;
    out.push({ pts: [[L.KETTLE.x - 58, L.KETTLE.y - (L.LID ? L.KETTLE.y - L.LID.y : 170) + 10], [s.x + 46, s.y - 128], [s.x - 46, s.y - 128], into(TILL.outlet)], stops: [0], pegs: [1, 2] });
  }
  return out.map((w) => {
    let d = 0;
    const len = [0];
    for (let i = 1; i < w.pts.length; i++) len.push((d += Math.hypot(w.pts[i][0] - w.pts[i - 1][0], w.pts[i][1] - w.pts[i - 1][1])));
    return { ...w, len };
  });
}
// Price tags strung up between the buildings: every offer anyone ever made for the other half. Each line from something to
// something: a lamp to the Toll Gate, the Toll Gate to the Auction House, under the plank way, the guild to the scaffolding.
function tagLines() {
  const out = [];
  const tie = (a, b, sag) => out.push({ a, b, sag, n: Math.max(3, Math.round((b[0] - a[0]) / 25)) });
  const before = (x) => L.LAMPS.filter((l) => l.x < x).at(-1);
  if (L.GATE && L.GATETOP) {
    const l = before(L.GATE.x);
    if (l) tie([l.x + 4, l.y - 98], [L.GATETOP.x + 6, L.GATETOP.y + 16], 46);
    if (L.AUCTION) tie([L.GATETOP.x + L.GATETOP.w - 6, L.GATETOP.y + 16], [L.AUCTION.x - 112, L.AUCTION.y - 138], 26);
  }
  if (L.PLANKWAY && L.GUILDTOP) tie([L.PLANKWAY.x + 2, L.PLANKWAY.y + 22], [L.GUILDTOP.x + 4, L.GUILDTOP.y + 30], 46);
  const high = L.SCAFFOLD.length ? L.SCAFFOLD.reduce((a, b) => (b.y < a.y ? b : a)) : null;
  if (high && L.GUILDTOP) tie([L.GUILDTOP.x + L.GUILDTOP.w - 4, L.GUILDTOP.y + 22], [high.x + 18, high.y + 6], 22);
  return out;
}
// one of them: stout card with its corners cut, a string hole, a price; and most of them crossed out, in red, with feeling
const pricetag = (c, no) => piece(`cb:pricetag:${c}:${no}`, [-8, -1, 8, 21], (P) => {
  const C = TAG[c];
  const s = P.add(poly(cr([[-2.6, 0.6], [2.6, 0.6], [6.4, 5], [6.6, 18.6], [-6.4, 18.8], [-6.6, 5]], true, 2)), lin(-6, 0, 6, 19, [[0, mixHex(C[1], C[0], 0.7)], [1, mixHex(C[1], C[2], 0.3)]]), true, { lw: 1.2 });
  P.detail(ell(0, 4, 1.5, 1.5), C[3]);
  P.detail(ell(-2.8, 10.6, 2, 2), '#d8903c', { clip: s });
  P.stroke([[0.6, 10.4], [4, 10.4]], C[4], 1.4, { clip: s });
  P.stroke([[-4, 14.8], [3, 14.6]], rgba(C[4], 0.7), 1.3, { clip: s });
  if (no) P.stroke(cr([[-5.4, 15.6], [-1, 12.4], [5.6, 7.6]], false, 4), '#e8486c', 2, { clip: s });
}, SOFT);
const TAG = [PLASTER.cream, PLASTER.rose, PLASTER.teal, PLASTER.butter];
function pricetags(ctx, map, cam, width, time) {
  const b = windy(map, time);
  for (const t of TAGS) {
    const { a: [ax, ay], b: [bx, by] } = t;
    if (!vis(cam, width, ax - 12, bx + 12)) continue;
    const lift = 1.5 * Math.sin(time * 0.9 + ax) * (1 + b);
    const P = (u) => [lerp(ax, bx, u), lerp(ay, by, u) + 4 * (t.sag - 8 * b + lift) * u * (1 - u)];
    const pts = [];
    for (let i = 0; i <= t.n; i++) pts.push(P(i / t.n));
    line(ctx, pts, INK, 2.4);
    line(ctx, pts, '#f4dcb0', 1.1);
    for (const p of [pts[0], pts.at(-1)]) {
      dot(ctx, p[0], p[1], 3.2, 3.2, INK);
      dot(ctx, p[0], p[1], 1.9, 1.9, GOLD[1]);
    }
    for (let i = 0; i < t.n; i++) {
      const [x, y] = P((i + 0.5) / t.n);
      const h = hash(i * 3.3 + ax);
      const turn = Math.cos(Math.sin(time * (0.7 + h * 0.5) + i * 1.9) * (0.75 + 0.5 * b)); // each swings round on its thread
      const s = 0.95 + 0.35 * hash(i * 7.1 + ax);
      line(ctx, [[x, y], [x, y + 5]], '#b88878', 1);
      at(ctx, pricetag(Math.floor(h * TAG.length), hash(i * 5.7 + ax) < 0.7), x, y + 3, Math.sin(time * (1.2 + h * 0.6) + i) * (0.12 + 0.1 * b) - 0.55 * b, s * Math.max(0.25, turn), s);
    }
  }
}
const SAG = 9;
function alongWire(w, d) {
  const i = Math.max(1, w.len.findIndex((l) => l >= d));
  const u = clamp((d - w.len[i - 1]) / (w.len[i] - w.len[i - 1]), 0, 1);
  const s = Math.min(SAG, (w.len[i] - w.len[i - 1]) * 0.05);
  return [lerp(w.pts[i - 1][0], w.pts[i][0], u), lerp(w.pts[i - 1][1], w.pts[i][1], u) + 4 * s * u * (1 - u)];
}

const put = (ctx, pc, x, y) => {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, pc);
  ctx.restore();
};
// a length of chain from (x, y0) down to y1, its links moving with `run`
function chain(ctx, x, y0, y1, run = 0) {
  if (y1 - y0 < 2) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 8, y0, 16, y1 - y0);
  ctx.clip();
  const off = ((run % 14) + 14) % 14;
  for (let y = y0 - 14 + off; y < y1; y += CHAIN) put(ctx, chainbit(), x, y);
  ctx.restore();
}

// ---------- the far view ----------
export function drawCoinBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isCoin(map)) return;
  use(map);
  drawFar(ctx, cam, width, height, time, map, L, windy(map, time));
}

// ---------- behind the walkers ----------
export function drawCoinGround(ctx, map, cam, width, time) {
  if (!isCoin(map)) return;
  use(map);
  live(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const seen = (o, r) => o && see(o.x - r, o.x + r);
  if (L.DECK && see(L.DECK.x0, L.DECK.x1)) {
    put(ctx, great(L.DECK.x1 - L.DECK.x0, L.DECK.floor - L.DECK.y), L.DECK.x0, L.DECK.y);
    underArches(ctx, map, time, see);
  }
  for (const r of RAILS) if (see(r.x, r.x + r.w)) put(ctx, parapet(r.w, r.dy), r.x, r.y);
  if (RAILS.length && see(RAILS[0].x - 14, RAILS[0].x + 14)) stand(ctx, railpost(), RAILS[0].x, RAILS[0].y);
  for (const d of L.DOORS) if (seen(d, 80)) roadGate(ctx, map, d, time);
  if (seen(L.WELL, 60)) wishing(ctx, map, time);
  if (seen(L.GATE, 110)) tollGate(ctx, map, time);
  if (seen(L.AUCTION, 160)) auctionHouse(ctx, map, time);
  L.SHOPS.forEach((s, i) => seen(s, 90) && shopfront(ctx, map, s, i, time));
  if (seen(L.TILL, 110)) theTill(ctx, map, time);
  if (seen(L.KETTLE, 170)) theKettle(ctx, map, time);
  if (seen(L.BENCH, 90)) theWorkshop(ctx, map, time);
  if (seen(L.GUILD, 130)) theGuild(ctx, map, time);
  if (seen(L.TEA, 60)) {
    stand(ctx, teacorner(), L.TEA.x, L.TEA.y);
    steam(ctx, L.TEA.x + 14, L.TEA.y - 34, time, { n: 3, rise: 16, r0: 1, r1: 3, a: 0.7, sway: 1.4, lean: 12 * windy(map, time) });
  }
  if (seen(L.UNBUILT, 110)) {
    const top = L.SCAFFOLD.length ? Math.min(...L.SCAFFOLD.map((p) => p.y)) : L.UNBUILT.y - 240;
    stand(ctx, stump(Math.round(L.UNBUILT.y - top)), L.UNBUILT.x, L.UNBUILT.y);
  }
  if (seen(L.NOTICE, 60)) theNotice(ctx, map, time);
  if (seen(L.SCALES, 300)) stand(ctx, tower(Math.round(L.SCALES.y - (L.TOWERTOP?.y ?? L.SCALES.y - 280)), (L.TOWERTOP?.w ?? 176) / 2), L.SCALES.x, L.SCALES.y);
  pricetags(ctx, map, cam, width, time);
  cups(ctx, map, cam, width, time);
  if (seen(L.SCALES, 300)) theScales(ctx, map, time);
  ctx.restore();
}

function roadGate(ctx, map, d, time) {
  put(ctx, laneview(), d.x, d.y);
  const k = toward(map, `gate:${d.id}`, far(map, d.x) < 120 ? 1 : 0, time, 1.6);
  const n = map.night ?? 0;
  ctx.save();
  ctx.beginPath();
  ctx.rect(d.x - 27, d.y - 77, 54, 78);
  ctx.clip();
  if (n > 0.01) {
    ctx.fillStyle = `rgba(22,24,88,${0.6 * n})`;
    ctx.fillRect(d.x - 27, d.y - 77, 54, 78);
  }
  // the windmill over the lane goes round
  const a = phase(map, 'coinbridge:mill', time, 0.5 + 2 * windy(map, time));
  for (let j = 0; j < 4; j++) line(ctx, [[d.x + 23, d.y - 47], [d.x + 23 + Math.cos(a + (j * TAU) / 4) * 10, d.y - 47 + Math.sin(a + (j * TAU) / 4) * 10]], '#fffaf0', 2);
  glow(ctx, d.x, d.y - 34, 54, d.light ?? '#ffffff', (0.22 + 0.5 * k + 0.06 * Math.sin(time * 1.6)) * (1 - 0.5 * n));
  ctx.restore();
  stand(ctx, roadgate(d.words), d.x, d.y);
}

function wishing(ctx, map, time) {
  const { x, y } = L.WELL;
  stand(ctx, well(), x, y);
  const sw = Math.sin(time * 0.9) * 0.05 + brush(map, 'well', x, time) * 0.22;
  const lift = 2 * Math.sin(time * 0.35);
  line(ctx, [[x, y - 51], [x + Math.sin(sw) * -2, y - 47 + lift]], WOOD[4], 1.8);
  at(ctx, bucket(), x, y - 37 + lift, sw);
  // a wish: while you stand by it a coin goes over the rim, end over end, and the well says thank you
  const T = 4.6;
  const u = time % T;
  const you = map.live?.you;
  // (which side it's thrown from is settled as it leaves your hand: you may well cross over while it's in the air)
  const toss = (live(map, time).wellToss ??= { n: -1, side: 1 });
  if (toss.n !== Math.floor(time / T)) Object.assign(toss, { n: Math.floor(time / T), side: (you?.x ?? x - 60) < x ? -1 : 1 });
  const side = toss.side;
  if (near(map, x, y, 96) && u < 0.9) {
    const q = u / 0.9;
    const cx = lerp(x + side * 46, x + side * 5, q);
    const cy = y - 34 - 62 * q * (1 - q) * 2 + 4 * q;
    dot(ctx, cx, cy, 4.2 * Math.max(0.2, Math.abs(Math.cos(u * 17))), 4.2, GOLD[4]);
    dot(ctx, cx, cy, 3 * Math.max(0.2, Math.abs(Math.cos(u * 17))), 3, GOLD[1]);
  }
  if (u > 0.9 && u < 2.4) {
    const q = (u - 0.9) / 1.5;
    ringAt(ctx, x + side * 5, y - 29.4, q, 15, 0.95);
    for (let k = 0; k < 5; k++) star(ctx, x + (k - 2) * 8, y - 34 - 26 * q - 6 * hash(k), 3.6 * Math.sin(q * Math.PI), 0.95, k % 2 ? '255,240,160' : '255,255,255');
  }
  star(ctx, x - 14 + 28 * hash(Math.floor(time * 0.9)), y - 29, 3 * Math.sin(((time * 0.9) % 1) * Math.PI), 0.8, '255,236,150');
}

function tollGate(ctx, map, time) {
  const g = L.GATE;
  const top = L.GATETOP?.y ?? g.y - 200;
  // two long flags from the corners of its roof; whatever the zip line's tied to
  if (L.GATETOP) {
    for (const [s, c] of [[-1, PLASTER.wine], [1, PLASTER.teal]]) {
      const px = g.x + s * 58;
      line(ctx, [[px, top], [px, top - 54]], INK, 4.6);
      line(ctx, [[px, top], [px, top - 54]], WOOD[1], 2.4);
      dot(ctx, px, top - 55, 3.6, 3.6, INK);
      dot(ctx, px, top - 55, 2.4, 2.4, GOLD[1]);
      cloth(ctx, map, `gate${s}`, px + 1.5, top - 52, 38, 17, time, [c[1], rgba(c[2], 0.8), INK], { notch: 0.2 });
    }
  }
  stand(ctx, gate(Math.round(g.y - top)), g.x, g.y);
  // the bar: up for you before you've even felt in your pocket. It sighs a bit while it's down
  const k = smoothU(toward(map, 'bar', far(map, g.x) < 92 ? 1 : 0, time, far(map, g.x) < 92 ? 3 : 1.1));
  at(ctx, tollbar(), g.x + GATE.hinge[0], g.y + GATE.hinge[1], -1.36 * k + (1 - k) * 0.022 * Math.sin(time * 1.3));
}

// "Going... going..." Seven seconds between sales.
const SALE = 7;
function auctionHouse(ctx, map, time) {
  const { x, y } = L.AUCTION;
  const u = time % SALE;
  // up slowly, a breath at the top, down all at once, one small bounce
  const raise = u < 4.6 ? smoothU(clamp((u - 2) / 2.2, 0, 1)) : u < 4.78 ? 1 - ((u - 4.6) / 0.18) ** 2 : u < 5.1 ? 0.12 * Math.sin(((u - 4.78) / 0.32) * Math.PI) : 0;
  const hit = u > 4.78 ? u - 4.78 : 9;
  const jolt = hit < 0.5 ? Math.sin(hit * 40) * 1.2 * (1 - hit / 0.5) : 0;
  stand(ctx, auction(), x, y + jolt * 0.3);
  // bidding paddles up behind the half-curtains, fewer and fewer, until there's one
  const left = u < 1.4 ? 3 : u < 2.8 ? 2 : u < 5.6 ? 1 : 0;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 13, y - 60, 26, 44);
  ctx.clip();
  for (let k = 0; k < 3; k++) {
    const up = smoothU(toward(map, `bid${k}`, k < left ? 1 : 0, time, 5));
    const [px, py] = [x + [0, -8, 8][k], y - 10 - up * [30, 22, 24][k] + Math.sin(time * 5 + k * 2) * up];
    line(ctx, [[px, py + 2], [px, py + 18]], WOOD[4], 2);
    dot(ctx, px, py, 5.4, 5.4, INK);
    dot(ctx, px, py, 4, 4, ['#fff6e0', '#a8e0d0', '#ffc8b8'][k]);
  }
  ctx.restore();
  const [hx, hy] = [x + AUCTION.hinge[0], y + AUCTION.hinge[1]];
  at(ctx, gavel(), hx, hy + jolt * 0.4, raise * 0.5);
  if (hit < 0.8) {
    const [bx, by] = [x + AUCTION.block[0], y + AUCTION.block[1]];
    for (let k = 0; k < 7; k++) {
      const s = k < 3.5 ? -1 : 1;
      const q = 1 - (1 - hit / 0.8) ** 2;
      dot(ctx, bx + s * (40 + (16 + 8 * hash(k)) * q), by - 2 - 12 * hash(k + 3) * q, 4.4 * (1 - q), 3.6 * (1 - q), 'rgba(255,246,222,0.9)');
    }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      const a = -0.35 - k * 0.42;
      const [r0, r1] = [48 + 16 * hit, 48 + 12 * Math.min(1, hit * 5) + 16 * hit];
      if (hit < 0.36) line(ctx, [[bx + s * Math.cos(a) * r0, by - 8 + Math.sin(a) * r0], [bx + s * Math.cos(a) * r1, by - 8 + Math.sin(a) * r1]], `rgba(255,240,180,${1 - hit / 0.36})`, 2.6);
    }
  }
}

function shopfront(ctx, map, s, i, time) {
  const roof = L.ROOFS.find((p) => Math.abs(p.mid - s.x) < 30);
  const h = roof ? Math.round(s.y - roof.y) : 178;
  // its chimney first: it stands at the back of the roof
  const cx = s.x + (i % 2 ? 26 : -27);
  stand(ctx, chimney(s.trade), cx, s.y - h + 1);
  steam(ctx, cx + (s.trade === 'cheese' ? 9 : 0), s.y - h + (FLUE[s.trade] ?? -40), time, { n: 4, rise: 40, speed: 0.26, r0: 2.4, r1: 7, c: '#fff8ee', c2: '#ecd8d0', a: 0.75, seed: i * 0.3, sway: 2, lean: 36 * windy(map, time) });
  stand(ctx, shop(s.w, h, s.trade, s.c), s.x, s.y);
  if (s.trade === 'yours') yourStall(ctx, map, s, time);
  // its sign out on an iron arm, over the gap between one shop and the next
  const sx = s.x - s.w / 2 + 3;
  const sy = s.y - 98;
  line(ctx, [[sx + 8, sy - 3], [sx - 9, sy - 3]], INK, 4.4);
  line(ctx, [[sx + 8, sy - 3], [sx - 9, sy - 3]], IRON[1], 2);
  at(ctx, shopsign(s.trade), sx - 7, sy, Math.sin(time * 1.1 + i * 2) * 0.05 + brush(map, `sign${i}`, sx, time, 36) * 0.3 + 0.12 * windy(map, time) * Math.sin(time * 3.4 + i), 0.86);
}

// The third shop: yours, if you've a licence (world/stall.js). Until then the cat's in charge.
function yourStall(ctx, map, s, time) {
  const mine = map.myStall;
  const on = Boolean(mine?.licensed);
  const cy = s.y - 27;
  const ids = (mine?.ids ?? []).slice(0, 6);
  ids.forEach((id, k) => drawItemIcon(ctx, id, s.x - 27 + (k % 3) * 18 + (k >= 3 ? 9 : 0), cy - 7 - (k >= 3 ? 11 : 0), 1));
  const b = Math.sin(time * 1.5);
  const cx = on ? s.x + 34 : s.x + 14;
  if (!ids.length || on) at(ctx, cat(on && near(map, s.x, s.y, 90)), cx, cy, 0, 1 + 0.01 * b, 1 + 0.035 * b);
  if (!on) for (let k = 0; k < 3; k++) {
    const u = (time * 0.35 + k / 3) % 1;
    ctx.globalAlpha = Math.sin(u * Math.PI);
    const [zx, zy, r] = [cx - 10 - 9 * u + 2 * Math.sin(u * 8), cy - 15 - 22 * u, 1.4 + 2 * u];
    line(ctx, [[zx - r, zy - r], [zx + r, zy - r], [zx - r, zy + r], [zx + r, zy + r]], '#fff8ec', 1.5);
    ctx.globalAlpha = 1;
  }
  // a board on two cords in front of the counter
  const word = on ? (mine.name ?? '').slice(0, 10).toUpperCase() : 'FOR RENT';
  const [bx, by] = [s.x, s.y - 11 + 0.4 * Math.sin(time * 1.2)];
  for (const q of [-21, 21]) line(ctx, [[bx + q, s.y - 22], [bx + q, by - 5]], WOOD[4], 1.6);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(bx - 29, by - 7.4, 58, 14.8, 3);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.beginPath();
  ctx.roundRect(bx - 27.4, by - 5.8, 54.8, 11.6, 2);
  ctx.fill();
  ctx.fillStyle = on ? PLASTER.teal[4] : PLASTER.wine[2];
  ctx.font = '700 9.5px Mali, "Trebuchet MS", sans-serif'; // (a hand-painted board; a name can be in any letters)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(word, bx, by + 0.6, 50);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
}

// Every eleven seconds the cups all come home at once, and the till has its moment.
const ROUND = 11;
const HOME = 4.6; // when in the round they arrive
const SPEED = 175;
function theTill(ctx, map, time) {
  const { x, y } = L.TILL;
  const h = Math.round(y - (L.TILLTOP?.y ?? y - 148));
  const u = time % ROUND;
  const n = Math.floor(time / ROUND);
  const t = u - HOME;
  const jig = t > 0 && t < 0.7 ? Math.sin(t * 46) * 1.1 * (1 - t / 0.7) : 0;
  at(ctx, crank(), x - TILL.crank[0] + jig, y + TILL.crank[1], t > -0.5 && t < 0.4 ? smoothU((t + 0.5) / 0.9) * TAU : Math.sin(time * 0.8) * 0.05);
  stand(ctx, till(h), x + jig, y);
  // what it made: four flags flip up in the window, one, two, three, four
  const [gx, gy, gw, gh] = TILL.slit;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + gx + 1, y + gy + 1, gw - 2, gh - 3);
  ctx.clip();
  for (let k = 0; k < 5; k++) {
    const s = t - 0.06 - k * 0.11;
    const up = s > 0 ? (s < 0.3 ? Math.sin((s / 0.3) * Math.PI * 0.62) / Math.sin(Math.PI * 0.62) : 1) : t < 0 && t > -1 ? smoothU(-t) : t <= -1 ? 1 : 0;
    const which = (t > 0 ? n : n - 1) * 3 + k;
    put(ctx, tillflag(Math.floor(hash(which) * 5)), x + gx + 10 + k * 20, y + gy + gh - 1 + 22 * (1 - clamp(up, 0, 1.1)));
  }
  ctx.restore();
  // ding
  const ring = t > 0.5 && t < 2 ? Math.sin((t - 0.5) * 30) * 0.2 * (1 - (t - 0.5) / 1.5) : 0;
  at(ctx, bell(), x + TILL.bell[0], y - h + TILL.bell[1], ring);
  if (t > 0.5 && t < 1.2) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
    const q = (t - 0.5) / 0.7;
    const a = -0.5 - k * 0.6;
    const [bx, by] = [x + TILL.bell[0], y - h + TILL.bell[1] - 4];
    line(ctx, [[bx + s * Math.cos(a) * (16 + 6 * q), by + Math.sin(a) * (16 + 6 * q)], [bx + s * Math.cos(a) * (21 + 9 * q), by + Math.sin(a) * (21 + 9 * q)]], `rgba(255,244,190,${1 - q})`, 2.2);
  }
  // ...and the drawer shoots out, heaped, has a good look at itself, and rolls home
  const out = t > 0.55 && t < 5.2 ? (t < 0.9 ? 1.06 * Math.sin(((t - 0.55) / 0.35) * Math.PI * 0.55) : t < 4 ? 1 : 1 - smoothU((t - 4) / 1.2)) : 0;
  const [, dy] = TILL.drawer;
  if (out > 0.04) {
    ctx.save();
    ctx.globalAlpha *= clamp(out * 2, 0, 1);
    at(ctx, takings(), x, y + dy + 8, 0, 1 + 0.06 * out);
    ctx.restore();
    for (let k = 0; k < 5; k++) star(ctx, x - 46 + k * 23 + 6 * hash(k + n), y + dy + 1 - 4 * hash(k), 4.2 * Math.max(0, Math.sin(time * 2.6 + k * 1.7)) * out, 0.95, '255,250,200');
  }
  at(ctx, drawer(), x + jig, y + dy + 9 * out, 0, 1 + 0.06 * out);
  void near;
}

// the wires, and the little brass cups that shoot along them with everybody's takings
function cups(ctx, map, cam, width, time) {
  const u = time % ROUND;
  for (const w of WIRES) {
    if (!vis(cam, width, Math.min(...w.pts.map((p) => p[0])), Math.max(...w.pts.map((p) => p[0])))) continue;
    const end = w.len.at(-1);
    const pts = [];
    for (let d = 0; d <= end; d += 12) pts.push(alongWire(w, d));
    pts.push(w.pts.at(-1));
    line(ctx, pts, INK, 2.8);
    line(ctx, pts, GOLD[1], 1.2);
    for (const i of w.pegs) {
      const [px, py] = w.pts[i];
      dot(ctx, px, py, 3.8, 3.8, INK);
      dot(ctx, px, py, 2.4, 2.4, GOLD[2]);
    }
    for (const i of w.stops) {
      // off so as to be home with all the others; back when it's been emptied, in no hurry
      const way = end - w.len[i];
      const go = way / SPEED;
      const t = u - (HOME - go);
      const back = u - (HOME + 2.4);
      const d = t < 0 ? w.len[i] : back < 0 ? Math.min(end, w.len[i] + t * SPEED) : end - Math.min(way, back * SPEED * 0.62);
      const moving = (t > 0 && d < end) || (back > 0 && d > w.len[i] + 1);
      const hide = t > go && back < 0;
      if (hide) continue;
      const [cx, cy] = alongWire(w, d);
      // (it tips into its run and settles out of it)
      const tip = moving ? smoothU(clamp(Math.min(back > 0 ? back : t, back > 0 ? (d - w.len[i]) / (SPEED * 0.62) : 9) / 0.3, 0, 1)) : 0;
      const a = lerp(Math.sin(time * 1.2 + i) * 0.05, (back > 0 ? 0.24 : -0.3) * (w.pts.at(-1)[0] > w.pts[0][0] ? 1 : -1) + Math.sin(time * 11 + i) * 0.1, tip);
      at(ctx, cashcup(), cx, cy, a);
      if (moving && back < 0) for (let k = 1; k < 4; k++) star(ctx, cx - (w.pts.at(-1)[0] > cx ? 1 : -1) * k * 9, cy + 3 + 3 * Math.sin(k * 2 + time * 9), 2.6 - k * 0.5, 0.8, '255,240,160');
    }
  }
}

// ---------- the great scales ----------
// Where the coin, the beam and the pans are in their round, off the same clock the pans themselves ride on.
function weigh(map, time) {
  const p = L.WEST?.lift ?? { dy: 280, period: 15 };
  const clock = map.clock ?? time;
  const k = liftOffset({ lift: { ...p, down: false } }, clock) / p.dy; // how far down the west pan is
  const u = (((clock / p.period) % 1) + 1) % 1;
  // the beam tips first; then the coin has no choice
  const tipTo = (a) => {
    const q = clamp((u - a) / 0.1, 0, 1);
    return smoothU(q) + (u > a + 0.1 && u < a + 0.3 ? 0.07 * Math.sin((u - a - 0.1) * 60) * (1 - (u - a - 0.1) / 0.2) : 0);
  };
  const tip = u < 0.5 ? 1 - 2 * tipTo(0.06) : -1 + 2 * tipTo(0.56);
  return { k, tip: tip * BEAM.tip, coin: lerp(1, -1, k) * (BEAM.half - 30) };
}
function theScales(ctx, map, time) {
  const { x } = L.SCALES;
  const T = L.TOWERTOP;
  if (!T) return;
  const { k, tip, coin } = weigh(map, time);
  const [px, py] = [x, T.y - BEAM.up];
  // a flag on the corner of the floor, over everything else in town
  const fx = T.x + T.w - 14;
  line(ctx, [[fx, T.y], [fx, T.y - 66]], INK, 4.6);
  line(ctx, [[fx, T.y], [fx, T.y - 66]], WOOD[1], 2.4);
  cloth(ctx, map, 'tower', fx + 1.5, T.y - 64, 44, 20, time, [GOLD[1], rgba(GOLD[2], 0.75), INK], {
    notch: 0.22,
    paint: (g, at2) => {
      const [a, b] = at2(0.42, 0.5);
      dot(g, a, b, 5, 5, GOLD[3]);
      dot(g, a, b, 3.2, 3.2, GOLD[0]);
    },
  });
  stand(ctx, post(), x, T.y);
  const ends = [-1, 1].map((s) => [px + s * Math.cos(tip) * BEAM.half, py + s * Math.sin(tip) * BEAM.half]);
  const run = (k - 0.5) * (L.WEST?.lift?.dy ?? 280);
  ends.forEach(([ex, ey], i) => {
    const p = i ? L.EAST : L.WEST;
    const s = i ? 1 : -1;
    if (!p) return;
    // from its winch at the foot of the post, up over the wheel, down to the ring the pan hangs by
    const w0 = [x + s * 16, T.y - 16];
    const a = Math.atan2(ey - w0[1], ex - w0[0]);
    ctx.save();
    ctx.translate(...w0);
    ctx.rotate(a - Math.PI / 2);
    chain(ctx, 0, 0, Math.hypot(ex - w0[0], ey - w0[1]), -run * s);
    ctx.restore();
  });
  for (const s of [-1, 1]) at(ctx, chainwheel(), x + s * 16, T.y - 16, run * 0.07, 0.62);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(tip);
  both(ctx, scalebeam());
  ctx.translate(coin, -BEAM.coin - 6);
  ctx.rotate(coin / BEAM.coin);
  both(ctx, bigcoin());
  ctx.restore();
  ends.forEach(([ex, ey], i) => at(ctx, chainwheel(), ex, ey, run * 0.066 * (i ? 1 : -1)));
  star(ctx, px + Math.cos(tip) * coin - 8, py + Math.sin(tip) * coin - BEAM.coin - 16, 8 * Math.max(0, Math.sin(time * 1.7)) ** 3, 0.95);
}

// ---------- under the arches ----------
function underArches(ctx, map, time, see) {
  const a = dark(map);
  L.STALLS.forEach((s, i) => {
    if (!see(s.x - 60, s.x + 60)) return;
    if (a < 0.99) {
      ctx.save();
      ctx.globalAlpha *= 1 - a;
      stand(ctx, cargo(i), s.x, s.y);
      ctx.restore();
    }
    if (a > 0.01) {
      ctx.save();
      ctx.globalAlpha *= a;
      stand(ctx, nightstall(s.trade), s.x, s.y);
      for (let k = 0; k < 3; k++) {
        const u = (time * 0.7 + k / 3 + i * 0.4) % 1;
        star(ctx, s.x - 20 + k * 20, s.y - 46 - 10 * u, 4 * Math.sin(u * Math.PI), 0.9, k % 2 ? '255,240,180' : '220,200,255');
      }
      ctx.restore();
    }
  });
  // a string of small lamps from arch to arch, lit when the traders come
  if (a > 0.01) {
    ctx.save();
    ctx.globalAlpha *= a;
    for (const [x0, x1] of lampRuns()) {
      const y = L.DECK.y + 108;
      const pts = [];
      for (let k = 0; k <= 12; k++) pts.push([lerp(x0, x1, k / 12), y + 22 * Math.sin((k / 12) * Math.PI)]);
      line(ctx, pts, INK, 2);
      for (let k = 1; k < 6; k++) {
        const q = pts[k * 2];
        at(ctx, nightlamp(k), q[0], q[1] + 4, Math.sin(time * 1.1 + k) * 0.08);
      }
    }
    ctx.restore();
  }
}
const lampRuns = () => {
  const { x0, x1 } = L.DECK;
  const m = (x0 + x1) / 2;
  return [[x0 + 50, m - 52], [m + 52, x1 - 50]];
};

// ---------- the kettle, the workshop, the guild ----------
function theKettle(ctx, map, time) {
  const { x, y } = L.KETTLE;
  const h = Math.round(y - (L.LID?.y ?? y - 170));
  const w = windy(map, time);
  const u = thrown(map, 'kettlelid');
  // it's always just about to boil. When somebody stands on the lid, it does
  const boil = u < 1.6 ? 1 - u / 1.6 : Math.max(0, Math.sin(time * 0.7)) ** 8 * 0.6;
  const sh = boil * Math.sin(time * 47) * 0.7;
  steam(ctx, x + KETTLE.spout[0] - 4, y + KETTLE.spout[1] - 4, time, { n: 7, rise: 64 + 30 * boil, speed: 0.4, r0: 3, r1: 12 + 5 * boil, c2: '#f0dcd8', sway: 4, lean: 12 - 60 * w * -1, a: 0.9 });
  stand(ctx, kettle(h), x + sh * 0.4, y);
  if (L.TEASIGN) {
    const s = L.TEASIGN;
    at(ctx, teasign(s.w, Math.round(x - 56 - s.x), Math.round(y - h + 8 - s.y)), s.x, s.y);
    steam(ctx, s.mid, s.y - 37, time, { n: 4, rise: 30, speed: 0.36, r0: 2, r1: 6, sway: 3, lean: 26 * w, c2: '#f0e0d0' });
  }
}

function theWorkshop(ctx, map, time) {
  const { x, y } = L.BENCH;
  const h = Math.round(y - (L.BENCHROOF?.y ?? y - 226));
  stand(ctx, workshop(h), x, y);
  const working = map.benchWork ?? null;
  const beat = working != null ? 0.6 : 2.8;
  const n = Math.floor(time / beat);
  const t = time - n * beat;
  // the press: down goes the screw, round goes the arm, out hops a coin
  const go = smoothU(clamp(t / 0.22, 0, 1)) - smoothU(clamp((t - 0.45) / Math.max(0.1, beat - 0.6), 0, 1));
  const [sx, sy] = SHOP.press;
  line(ctx, [[x + sx, y + sy + 6], [x + sx, y - 22 - 4 * (1 - go)]], INK, 7);
  line(ctx, [[x + sx, y + sy + 6], [x + sx, y - 22 - 4 * (1 - go)]], IRON[1], 4);
  at(ctx, pressarm(), x + sx, y + sy + 4 * go, 0, Math.cos(phase(map, 'coinbridge:press', time, 1) * 0 + go * Math.PI * 0.8), 1);
  const u = (t - 0.22) / 0.7;
  if (u > 0 && u < 1) {
    const cx = x + sx - 6 - 22 * u;
    const cy = y - 18 - 40 * u * (1 - u) + 17 * u * u;
    dot(ctx, cx, cy, 4.4 * Math.max(0.25, Math.abs(Math.cos(u * 9))), 4.4, GOLD[4]);
    dot(ctx, cx, cy, 3.2 * Math.max(0.25, Math.abs(Math.cos(u * 9))), 3.2, GOLD[1]);
  }
  if (t > 0.2 && t < 0.5) glow(ctx, x + sx, y - 19, 18, '#ffe090', 0.9 * (1 - (t - 0.2) / 0.3));
  // ...and somebody's at the anvil
  if (working != null) {
    const [ax, ay] = SHOP.anvil;
    for (let j = 0; j < 7; j++) {
      const v = (t - 0.18) / (0.35 + 0.2 * hash(n * 3 + j));
      if (v < 0 || v >= 1) continue;
      const dir = (hash(n * 7 + j * 3) - 0.5) * 2;
      dot(ctx, x + ax + dir * 22 * v, y + ay - 2 - (18 + 12 * hash(j + n)) * v + 34 * v * v, 1.7 * (1 - v * 0.5), 1.7 * (1 - v * 0.5), j % 2 ? '#fff0a0' : '#ffb35a');
    }
  }
}

function theGuild(ctx, map, time) {
  const G = L.GUILD;
  const { x, y } = G;
  const top = L.GUILDTOP?.y ?? y - 266;
  const w = L.GUILDTOP?.w ?? 216;
  for (const s of [-1, 1]) {
    const px = x + s * (w / 2 - 16);
    line(ctx, [[px, top], [px, top - 62]], INK, 4.8);
    line(ctx, [[px, top], [px, top - 62]], IRON[1], 2.6);
    dot(ctx, px, top - 63, 3.6, 3.6, INK);
    dot(ctx, px, top - 63, 2.4, 2.4, GOLD[1]);
    cloth(ctx, map, `guild${s}`, px + 1.5, top - 60, 46, 24, time, ['#6c80d0', 'rgba(60,72,160,0.7)', INK], {
      notch: 0.24,
      paint: (g, at2) => {
        const [a, b] = at2(0.4, 0.5);
        star(g, a, b, 7, 1, '255,236,160');
      },
    });
  }
  stand(ctx, guild(w, Math.round(y - top)), x, y);
  // the four ranks, each turning on its hook as slowly as it's hard to get
  GUILD.medals.forEach((mx, k) => {
    const a = phase(map, `coinbridge:medal${k}`, time, 0.95 - k * 0.17) + k * 0.9;
    const c = Math.cos(a);
    at(ctx, medal(k), x + mx, y + GUILD.hook, Math.sin(time * 0.8 + k) * 0.03, Math.sign(c || 1) * Math.max(0.1, Math.abs(c)) * (c < 0 ? -1 : 1), 1);
    if (Math.abs(c) > 0.985) star(ctx, x + mx - 6, y + GUILD.hook + 18, 8 * (Math.abs(c) - 0.985) * 66, 0.95);
  });
  if (L.YARD) at(ctx, dummy(), L.YARD.x, L.YARD.y, brush(map, 'dummy', L.YARD.x, time, 26) * 0.2, 1, 1);
}

const offer = () => piece('cb:offer', [-9, -2, 9, 18], (P) => {
  const s = P.add(poly(cr([[-7, 0], [7, -0.6], [7.4, 15], [0, 16], [-6.6, 14.8]], true, 2)), lin(-7, 0, 7, 16, [[0, '#fffbe4'], [1, '#ffe4b0']]), true, { lw: 1.2 });
  for (const [a, b] of [[4.6, 4.4], [8, 1.6]]) P.stroke([[-4.4, a], [b, a - 0.3]], '#c8686c', 1.5, { clip: s });
  P.detail(ell(3, 11.4, 2, 2), '#ecac48', { clip: s });
}, SOFT);
function theNotice(ctx, map, time) {
  const { x, y } = L.NOTICE;
  stand(ctx, notice(), x, y);
  // the latest offer's only held by one nail
  const b = windy(map, time);
  const a = 0.1 * Math.sin(time * 1.4) + b * (0.4 + 0.3 * Math.sin(phase(map, 'coinbridge:offer', time, 3 + 6 * b)));
  ctx.save();
  ctx.translate(x + 26, y - 32);
  ctx.rotate(-a);
  both(ctx, offer());
  ctx.restore();
  dot(ctx, x + 26, y - 31, 1.6, 1.6, GOLD[2]);
}

// ---------- the bridge, the ledges, the climbs, the rides ----------
export function drawCoinStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isCoin(map)) return false;
  use(map);
  remember(map, time, hero, L.TERRAIN[0][1]);
  paintAhead(ctx, map, cam, (g, c, w, h) => {
    drawCoinGround(g, blank(map), c, w, 0);
    street(g, blank(map), c, w, 0);
    drawCoinLife(g, blank(map), c, w, h, 0);
  });
  street(ctx, map, cam, width, time);
  return true;
}
function street(ctx, map, cam, width, time) {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const led = (p, pad = 20) => p && see(p.x - pad, p.x + p.w + pad);
  if (led(L.GALLERY)) at(ctx, gallery(L.GALLERY.w, Math.round(L.streetY(L.GALLERY.x) - L.GALLERY.y), Math.round((L.SCALES?.x ?? L.GALLERY.x + L.GALLERY.w + 50) - 50 - L.GALLERY.x)), L.GALLERY.x, L.GALLERY.y);
  if (L.SCAFFOLD.length && see(L.SCAFFOLD[0].x - 60, L.SCAFFOLD[0].x + 340)) theScaffold(ctx, map, time);
  if (led(L.PLANKWAY)) plankway(ctx, map, time);
  for (const r of L.LADDERS) if (see(r.x - 30, r.x + 30)) at(ctx, ladder(r.bottom - r.top, r.art), r.x, r.top);
  if (L.ZIP && see(L.ZIP.x2 - 20, L.ZIP.x1 + 20)) zip(ctx, map, time);
  L.AWNINGS.forEach((a, i) => {
    if (!led(a)) return;
    // it dips where you landed, and flings
    const u = thrown(map, 'awning', a.mid);
    const k = u < 1.2 ? Math.cos(u * 15) * Math.exp(-u * 4) : 0;
    const c = L.SHOPS[i]?.trade === 'hats' ? 'teal' : L.SHOPS[i]?.trade === 'cheese' ? 'rose' : 'butter';
    at(ctx, awning(a.w, c), a.mid, a.y + 5 * k, 0, 1 + 0.02 * k, 1 + 0.3 * k + 0.02 * Math.sin(time * 1.4 + i));
  });
  if (led(L.BUNSHELF)) {
    at(ctx, bunshelf(L.BUNSHELF.w), L.BUNSHELF.x, L.BUNSHELF.y);
    steam(ctx, L.BUNSHELF.x + L.BUNSHELF.w * 0.3, L.BUNSHELF.y - 10, time, { n: 3, rise: 15, r0: 1, r1: 3, a: 0.6, sway: 2, speed: 0.35, lean: 10 * windy(map, time) });
  }
  if (led(L.LID)) {
    const u = thrown(map, 'kettlelid');
    const p = u < 1.1 ? Math.max(0, Math.sin(Math.min(1, u / 0.7) * Math.PI)) * 12 : 0;
    const boil = u < 1.6 ? 0 : Math.max(0, Math.sin(time * 0.7)) ** 8;
    if (p > 0.5 || boil > 0.1) for (const s of [-1, 1]) steam(ctx, L.LID.mid + s * 44, L.LID.y + 12, time, { n: 4, rise: 22 + p * 2, speed: 1.1, r0: 2, r1: 7 + p * 0.3, lean: s * (16 + p), a: 0.9 });
    at(ctx, lid(L.LID.w), L.LID.mid, L.LID.y - p - boil * Math.abs(Math.sin(time * 21)) * 1.8, boil * Math.sin(time * 33) * 0.012 + p * 0.004 * Math.sin(u * 9));
  }
  for (const q of L.LAMPS) if (see(q.x - 20, q.x + 20)) stand(ctx, coinlamp(), q.x, q.y);
  if (L.STOVE && see(L.STOVE.x - 50, L.STOVE.x + 50)) theStove(ctx, map, time);
  if (L.GACHA && see(L.GACHA.x - 60, L.GACHA.x + 60)) machine(ctx, map, time);
  // the bridge: the arches, the bank, the piers and their feet in the river, the end; the landing's boards
  for (const s of SPANS) if (see(s.x0 - 40, s.x1 + 40)) put(ctx, span(s.prof, s.n), s.x0, L.RIVER);
  for (const s of SPANS) if (see(s.x0, s.x1)) dapple(ctx, map, s, time);
  if (L.DECK && see(L.DECK.x0, L.DECK.x1)) put(ctx, deckway(L.DECK.x1 - L.DECK.x0), L.DECK.x0, L.DECK.y);
  if (see(BANK.x, BANK.x + BANK.prof.at(-1)[0] + 40)) put(ctx, bankside(BANK.prof), BANK.x, L.RIVER);
  PIERS.forEach((p) => see(p.x - 30, p.x + 30) && put(ctx, pilaster(Math.round(L.RIVER - p.y), p.n), p.x, p.y));
  PIERS.forEach((p) => see(p.x - 60, p.x + 60) && put(ctx, pierfoot(), p.x, L.RIVER));
  if (L.END && see(L.ENDX - 10, L.ENDX + 80)) put(ctx, ragged(Math.round(L.RIVER - L.streetY(L.ENDX - 1))), L.ENDX, L.streetY(L.ENDX - 1));
  if (L.DECK) for (const b of BOARDS) if (see(b.x, b.x + b.w)) put(ctx, landing(b.w, b.n), b.x, L.DECK.floor);
  if (L.MATTRESS && see(L.MATTRESS.x - 160, L.MATTRESS.x + 160)) theBarge(ctx, map, time);
  river(ctx, map, cam, width, time);
  // the pans, nearest of all: they and their chains hang out in front of the bridge
  const W = L.SCALES && L.TOWERTOP ? weigh(map, time) : null;
  for (const p of [L.WEST, L.EAST]) if (led(p, 40)) {
    const y = p.y + liftOffset(p.p, map.clock ?? time);
    if (W) {
      const s = p.side === 'east' ? 1 : -1;
      const ey = L.TOWERTOP.y - BEAM.up + s * Math.sin(W.tip) * BEAM.half;
      chain(ctx, p.mid, ey + BEAM.wheel - 2, y - RING - 3, -s * (W.k - 0.5) * p.lift.dy);
    }
    put(ctx, panback(p.w), p.mid, y);
    put(ctx, pan(p.w), p.mid, y);
    const on = near(map, p.mid, y, p.w / 2, 8);
    if (on) for (let k = 0; k < 3; k++) star(ctx, p.mid - 34 + k * 34, y + 8, 3.4 * Math.max(0, Math.sin(time * 3 + k * 2)), 0.9);
  }
  ctx.restore();
}

function theScaffold(ctx, map, time) {
  const ux = L.UNBUILT?.x ?? L.SCAFFOLD[0].mid;
  const uy = L.UNBUILT?.y ?? L.SCAFFOLD[0].y + 84;
  const top = L.SCAFFOLD.reduce((a, b) => (b.y < a.y ? b : a));
  // the crane, its arm out over the gap, a block on it that has been about to be lowered for nine years
  const jx = top.x + top.w - 40;
  at(ctx, jib(), jx, top.y);
  const b = windy(map, time);
  const sw = Math.sin(time * 0.75) * (0.07 + 0.07 * b);
  const len = 62;
  const [ax, ay] = [jx + JIB[0], top.y + JIB[1]];
  const [hx, hy] = [ax - Math.sin(sw) * len, ay + Math.cos(sw) * len];
  line(ctx, [[ax, ay], [hx, hy]], INK, 2.8);
  line(ctx, [[ax, ay], [hx, hy]], '#d8b088', 1.2);
  at(ctx, hungblock(), hx, hy, sw * 1.2);
  stand(ctx, scaffold(L.SCAFFOLD.map((p) => [p.x - ux, p.x + p.w - ux, uy - p.y])), ux, uy);
}

// light off the river, wobbling on the dark underside of an arch
function dapple(ctx, map, s, time) {
  const k = 1 - 0.75 * (map.night ?? 0);
  const { a, b, ry, sy } = archOf(s.prof);
  ctx.save();
  ctx.translate(s.x0, L.RIVER);
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const t = 0.06 - i * 0.155; // up the right side and over the crown
    const u = Math.sin(time * (0.9 + (i % 3) * 0.23) + i * 2.4 + s.n);
    if (u < -0.6) continue;
    const ease = (u + 0.6) / 1.6;
    const depth = 0.3 + 0.35 * Math.sin(time * 0.6 + i * 1.3); // how far in under the arch
    const on = (q) => {
      const hw = (b - a) / 2;
      return [(a + b) / 2 + Math.cos(q) * hw - 15 * depth * (0.4 + 0.6 * Math.cos(q)), sy + Math.sin(q) * ry + 5 * depth * -Math.sin(q) + 2];
    };
    const w = 0.045 + 0.05 * ease;
    const [p, m, q] = [on(t - w), on(t), on(t + w)];
    ctx.strokeStyle = `rgba(214,232,255,${0.5 * ease * k})`;
    ctx.lineWidth = 1.2 + 1.6 * ease;
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    ctx.quadraticCurveTo(m[0] - 2 * u, m[1], q[0], q[1]);
    ctx.stroke();
  }
  // and down the pier, long slow wobbles
  for (let y = sy + 8, i = 0; y < -6 && i < 8; y += 14 + 15 * hash(i * 2.3 + s.n), i++) {
    const u = Math.sin(time * 1.1 + i * 1.9 + s.n * 2);
    if (u < 0.1) continue;
    ctx.strokeStyle = `rgba(214,232,255,${0.36 * u * k})`;
    ctx.lineWidth = 1.2 + u;
    ctx.beginPath();
    ctx.moveTo(b - 16, y + 3 * u);
    ctx.quadraticCurveTo(b - 10, y - 2 - 2 * u, b - 3, y + 2 * u);
    ctx.stroke();
  }
  ctx.restore();
}

// loose planks on two ropes: each dips under you
function plankway(ctx, map, time) {
  const B = L.PLANKWAY;
  const pts = B.pts;
  const yAt = (x) => {
    for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
    return pts.at(-1)[1];
  };
  const end = B.x + B.w;
  const you = map.live?.you;
  const on = you && you.x > B.x - 4 && you.x < end + 4 && Math.abs(you.y - yAt(you.x)) < 7;
  const n = Math.round(B.w / 12.4);
  const dip = [];
  for (let k = 0; k < n; k++) {
    const x = B.x + ((k + 0.5) * B.w) / n;
    dip.push([x, yAt(x) + 3.4 * toward(map, `pk${k}`, on ? Math.max(0, 1 - Math.abs(you.x - x) / 30) : 0, time, 5)]);
  }
  // hand ropes behind, coins strung on them
  const hand = [[B.x, yAt(B.x) - 28], ...dip.filter((_, k) => k % 3 === 1).map(([x, y]) => [x, y - 25]), [end, yAt(end) - 28]];
  for (const [x, y] of dip.filter((_, k) => k % 3 === 1)) line(ctx, [[x, y - 25], [x, y]], '#7a5450', 1.5);
  line(ctx, hand, INK, 3.4);
  line(ctx, hand, '#e8c090', 1.7);
  for (const [x, y] of [[B.x - 2, yAt(B.x)], [end + 2, yAt(end)]]) {
    line(ctx, [[x, y + 4], [x, y - 32]], INK, 7);
    line(ctx, [[x, y + 4], [x, y - 32]], WOOD[1], 4.4);
    dot(ctx, x, y - 34, 4.4, 4.4, INK);
    dot(ctx, x, y - 34, 3, 3, GOLD[1]);
  }
  line(ctx, [[B.x, yAt(B.x) + 6], ...dip.map(([x, y]) => [x, y + 6]), [end, yAt(end) + 6]], '#77515e', 3);
  dip.forEach(([x, y], k) => {
    const a = k ? Math.atan2(y - dip[k - 1][1], x - dip[k - 1][0]) : 0;
    at(ctx, plank(k % 2), x, y, a);
  });
}

function zip(ctx, map, time) {
  const z = map.ziplines?.[0] ?? L.ZIP;
  // its two posts: one on the floor of the scales, one on the gate
  for (const [x, y, p] of [[z.x1, z.y1, L.TOWERTOP], [z.x2, z.y2, L.GATETOP]]) if (p) {
    line(ctx, [[x, p.y], [x, y - 3]], INK, 7);
    line(ctx, [[x, p.y], [x, y - 3]], WOOD[1], 4.4);
    dot(ctx, x, y - 2, 5, 5, INK);
    dot(ctx, x, y - 2, 3.6, 3.6, GOLD[1]);
  }
  const len = Math.hypot(z.x2 - z.x1, z.y2 - z.y1);
  const ride = z.rideD != null;
  const u = ride ? clamp(z.rideD / len, 0, 1) : 0.012;
  const [hx, hy] = [lerp(z.x1, z.x2, u), lerp(z.y1, z.y2, u)];
  for (const [c, w] of [[INK, 3.6], [GOLD[1], 1.7]]) line(ctx, [[z.x1, z.y1], [hx, hy], [z.x2, z.y2]], c, w);
  // a cash cup, the large size: it's a hundred coins' weight or one of you
  at(ctx, cashcup(), hx, hy, ride ? 0.16 + 0.08 * Math.sin(time * 6) : 0.04 * Math.sin(time), 1.5);
  if (ride) for (let k = 1; k < 5; k++) star(ctx, hx + k * 11, hy - 2 + 4 * Math.sin(time * 9 + k * 2), 4.4 - k * 0.7, 0.9, '255,240,160');
}

function theStove(ctx, map, time) {
  const { x, y } = L.STOVE;
  stand(ctx, stove(), x, y);
  const fl = 0.75 + 0.25 * Math.sin(time * 7.1) * Math.sin(time * 3.1);
  const [fx, fy] = [x + STOVE.fire[0], y + STOVE.fire[1]];
  ctx.save();
  ctx.beginPath();
  ctx.arc(fx, fy, 13, 0, TAU);
  ctx.clip();
  glow(ctx, fx, fy + 5, 20, '#ff9a48', 0.9 * fl);
  for (const [c, k] of [['#ff8040', 1], ['#ffc04c', 0.68], ['#fff0b0', 0.36]]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(fx - 10 * k, fy + 13);
    ctx.bezierCurveTo(fx - 12 * k, fy + 3, fx - 4 * k, fy + 12 - 14 * k * fl, fx - 3 * k + Math.sin(time * 5) * 1.4, fy + 12 - 22 * k * fl);
    ctx.bezierCurveTo(fx + 3 * k, fy + 10 - 13 * k, fx + 3 * k, fy + 12 - 10 * k, fx + 5 * k + Math.sin(time * 6.3) * 1.2, fy + 12 - 17 * k * fl);
    ctx.bezierCurveTo(fx + 12 * k, fy + 4, fx + 10 * k, fy + 10, fx + 10 * k, fy + 13);
    ctx.fill();
  }
  ctx.restore();
  map.stoveHeat = (map.stoveHeat ?? 0) + ((map.stoveBusy ? 1 : 0) - (map.stoveHeat ?? 0)) * 0.05;
  const hot = map.stoveHeat;
  // whoever's cooking tosses the pan now and again
  const q = time % (hot > 0.3 ? 1.5 : 6);
  const toss = q < 0.7 ? Math.sin((q / 0.7) * Math.PI) : 0;
  at(ctx, skillet(), x - 6, y + STOVE.pan - 2 * toss, -0.08 * toss);
  if (toss > 0.05) for (let k = 0; k < 3; k++) {
    const py = y + STOVE.pan - 8 - toss * (16 + 8 * k);
    dot(ctx, x - 14 + k * 8, py, 5, 2.8, '#7a3430', q * 9 + k);
    dot(ctx, x - 14 + k * 8, py, 3.9, 1.8, k % 2 ? '#f09a54' : '#ffd870', q * 9 + k);
  }
  steam(ctx, x - 6, y + STOVE.pan - 10, time, { n: 4, rise: 24 + 14 * hot, speed: 0.6, r0: 2, r1: 5 + 2 * hot });
  steam(ctx, x + STOVE.flue[0], y + STOVE.flue[1] - 2, time, { n: 4, rise: 44, speed: 0.3, r0: 2.6, r1: 7.5, c: '#fbf2ee', c2: '#dcccd4', a: 0.75, seed: 0.4, lean: 36 * windy(map, time) });
}

function machine(ctx, map, time) {
  const { x, y } = L.GACHA;
  const turn = performance.now() / 1000 - (map.gachaTurn ?? -99);
  const pulling = turn >= 0 && turn < 0.75;
  const shake = pulling || time % 7 < 0.3;
  const jig = pulling ? Math.sin(turn * 60) : 0;
  stand(ctx, packback(), x + jig, y);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + jig, y + GACHA.y, GACHA.r, 0, TAU);
  ctx.clip();
  drawGlobe(ctx, x + jig, y + GACHA.y, GACHA.r, { theme: 'coinbridge', time, shake });
  ctx.restore();
  stand(ctx, packfront(), x + jig, y);
  at(ctx, packcrank(), x + GACHA.crank[0] - 7 + jig, y + GACHA.crank[1], pulling ? smoothU(turn / 0.75) * TAU * 2 : Math.sin(time * 0.6) * 0.14);
}

function theBarge(ctx, map, time) {
  const { x, y, w } = L.MATTRESS;
  const u = thrown(map, 'mattress');
  const k = u < 1.8 ? Math.cos(u * 11) * Math.exp(-u * 2.6) : 0;
  const bob = Math.sin(time * 0.9) * 0.8;
  // its two ropes, to rings in the last pier
  const px = L.ENDX + 12;
  for (const [ry, ex] of [[46, 4], [78, 14]]) {
    const a = [px, y - ry];
    const b = [x - w / 2 + ex - 6, y + 24 + bob];
    for (const [c, lw] of [[INK, 3.4], ['#e0bc90', 1.6]]) line(ctx, [a, [(a[0] + b[0]) / 2 - 3, (a[1] + b[1]) / 2 + 8], b], c, lw);
    dot(ctx, a[0], a[1], 4.4, 4.4, INK);
    dot(ctx, a[0], a[1], 2.8, 2.8, IRON[1]);
  }
  ctx.save();
  ctx.translate(x, y + 50);
  ctx.scale(1 + 0.02 * k, 1 - 0.16 * k);
  ctx.translate(0, -50 + bob * (k ? 0 : 1));
  both(ctx, mattress(w));
  ctx.restore();
  // feathers
  if (u < 2.6) for (let j = 0; j < 12; j++) {
    const a = -Math.PI / 2 + (hash(j * 3) - 0.5) * 2;
    const v = 70 + 70 * hash(j * 5);
    const fx = (map.springs ?? []).find((s) => s.art === 'mattress')?.firedX ?? x;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, (2.6 - u) * 1.4);
    dot(ctx, fx + Math.cos(a) * v * (1 - Math.exp(-u * 2.4)) * 0.6 + Math.sin(u * 3 + j) * 7 * u, y - 4 + Math.sin(a) * v * (1 - Math.exp(-u * 2.6)) * 0.6 + 12 * u * u, 4, 1.7, '#ffffff', Math.sin(u * 3 + j) * 0.8);
    ctx.restore();
  }
}

// The river at the foot of it all: past the piers, under the landing, round the barge.
function river(ctx, map, cam, width, time) {
  const y = L.RIVER;
  const bottom = L.H + 72;
  if (y > cam.y + 420) return;
  const g = ctx.createLinearGradient(0, y - 2, 0, bottom);
  g.addColorStop(0, 'rgba(150,196,228,0.6)');
  g.addColorStop(0.3, 'rgba(84,160,204,0.93)');
  g.addColorStop(1, 'rgba(52,112,170,1)');
  ctx.fillStyle = g;
  ctx.fillRect(cam.x - 4, y, width + 8, bottom - y);
  // the piers in it, wobbling
  ctx.save();
  ctx.beginPath();
  ctx.rect(cam.x - 4, y, width + 8, bottom - y);
  ctx.clip();
  for (const s of SPANS) for (const x of [s.x0, s.x1]) if (vis(cam, width, x - 60, x + 60)) for (let k = 0; k < 8; k++) {
    ctx.fillStyle = `rgba(${k % 2 ? '248,208,160' : '140,120,180'},${0.34 - k * 0.035})`;
    ctx.beginPath();
    ctx.ellipse(x + 3 * Math.sin(time * 1.3 + k * 1.1 + x), y + 6 + k * 8, 40 - k * 2, 3.4, 0, 0, TAU);
    ctx.fill();
  }
  const push = phase(map, 'coinbridge:river', time, 10 + 12 * windy(map, time));
  const first = Math.floor((cam.x - 80 - push) / 34);
  for (let k = first; k * 34 + push < cam.x + width + 80; k++) {
    const v = hash(k * 1.7);
    const x = k * 34 + push + 24 * hash(k * 3);
    const u = 0.5 + 0.5 * Math.sin(time * (0.7 + 0.6 * hash(k)) + k * 1.9);
    ctx.fillStyle = `rgba(${k % 3 ? '240,252,255' : '255,232,160'},${(0.2 + 0.45 * u) * (1 - 0.3 * v)})`;
    ctx.beginPath();
    ctx.ellipse(x, y + 4 + v * 54, (10 + 22 * hash(k * 5)) * (0.7 + 0.3 * u), 0.9 + 1.2 * v, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  if (map.night > 0.01) {
    ctx.fillStyle = `rgba(22,30,92,${0.42 * map.night})`;
    ctx.fillRect(cam.x - 4, y, width + 8, bottom - y);
  }
  line(ctx, [[cam.x - 4, y + 0.5], [cam.x + width + 4, y + 0.5]], 'rgba(246,252,255,0.7)', 1.3);
  // where it parts round each pier
  for (const s of SPANS) for (const x of [s.x0, s.x1]) if (vis(cam, width, x - 70, x + 70)) for (let k = 0; k < 2; k++) {
    const u = (time * 0.4 + k / 2 + hash(x)) % 1;
    ringAt(ctx, x, y + 2, u, 66, 0.7);
  }
}

// ---------- in front of everybody ----------
export function drawCoinLife(ctx, map, cam, width, height, time) {
  if (!isCoin(map)) return;
  use(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  runaway(ctx, map, cam, width, time);
  ctx.restore();
}
// Somebody dropped a coin at the top of the hill. Bend down for it and off it goes.
function runaway(ctx, map, cam, width, time) {
  const i = L.TERRAIN.findIndex(([, y], k) => k > 1 && L.TERRAIN[k - 1][1] > y && L.TERRAIN[k - 1][0] < L.TERRAIN[k][0] && k > 2);
  if (i < 0) return;
  const [bx] = L.TERRAIN[i - 1];
  const [tx] = L.TERRAIN[i];
  const s = live(map, time);
  const home = tx - 6;
  const q = (s.coin ??= { x: home, v: 0, t: time, a: 0, flat: 0, gone: false });
  const dt = clamp(time - q.t, 0, 0.05);
  q.t = time;
  const you = s.you;
  if (!q.gone && you && Math.abs(you.x - q.x) < 44 && Math.abs(you.y - L.groundY(q.x)) < 30) {
    q.gone = true;
    q.v = -20;
  }
  if (q.gone) {
    const slope = q.x > bx && q.x < tx;
    // it always keeps just ahead
    if (slope) q.v -= 130 * dt;
    else q.v += 70 * dt;
    q.v = Math.min(q.v, 0);
    q.x += q.v * dt;
    if (!slope && q.v > -6) q.flat = Math.min(1, q.flat + dt * 1.1);
    if (q.flat >= 1 && Math.abs((you?.x ?? 1e4) - q.x) > 420) Object.assign(q, { x: home, v: 0, flat: 0, gone: false });
  }
  if (!vis(cam, width, q.x - 20, q.x + 20)) return;
  const y = L.groundY(q.x);
  const r = 6.4;
  // round and round on its rim, faster and lower, then down
  const sp = q.flat > 0 && q.flat < 1 ? Math.abs(Math.cos(q.flat * q.flat * 40)) : 1;
  const ry = q.flat >= 1 ? 1.7 : r * lerp(1, 0.24 + 0.5 * sp * (1 - q.flat), q.flat);
  ctx.save();
  ctx.translate(q.x, y - ry - 0.5);
  dot(ctx, 0, 0, r + 1, ry + 1, GOLD[4]);
  dot(ctx, 0, 0, r, ry, GOLD[2]);
  dot(ctx, 0, -0.2, r * 0.72, ry * 0.72, GOLD[1]);
  if (q.flat < 0.2) {
    ctx.rotate(q.x / r);
    line(ctx, [[-2.6, 1.4], [0, -1.6], [2.6, 1.4]], GOLD[3], 1.3);
  }
  ctx.restore();
  star(ctx, q.x - 3, y - ry * 2, 4.6 * Math.max(0, Math.sin(time * 2.4)) ** 4, 0.95);
  if (q.v < -60) for (let k = 1; k < 4; k++) line(ctx, [[q.x + 8 + k * 5, y - 3 * k], [q.x + 14 + k * 6, y - 3 * k]], 'rgba(255,248,220,0.7)', 1.4);
}

// ---------- over the night's shade ----------
export function drawCoinFront(ctx, map, cam, width, height, time) {
  if (!isCoin(map)) return;
  use(map);
  const night = map.night ?? 0;
  if (night < 0.02) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const br = (p) => 0.88 + 0.12 * Math.sin(time * 1.7 + p);
  ctx.globalCompositeOperation = 'lighter';
  const win = (x, y, r, c = '#f0a048', k = 0.65, ry = r) => see(x - 70, x + 70) && glow(ctx, x, y, r, c, k * night * br(x + y), ry);
  for (const q of L.LAMPS) {
    win(q.x, q.y + LAMP, 66, '#c88a4c', 0.62);
    win(q.x, q.y + LAMP, 20, '#ffe0a0', 0.9);
    win(q.x, q.y, 62, '#a8683c', 0.42, 12);
  }
  for (const d of L.DOORS) win(d.x, d.y - 40, 40, '#78b0a0', 0.4);
  for (const p of PIERS) if (p.n % 4 === 2) win(p.x, p.y + 78, 24);
  if (L.GATE) {
    const h = L.GATE.y - (L.GATETOP?.y ?? L.GATE.y - 200);
    for (const s of [-1, 1]) win(L.GATE.x + s * 56, L.GATE.y - h + 66, 22);
    win(L.GATE.x, L.GATE.y - 30, 44, '#b87838', 0.4);
  }
  if (L.AUCTION) {
    win(L.AUCTION.x, L.AUCTION.y - 34, 52, '#e08838', 0.7);
    for (const s of [-1, 1]) win(L.AUCTION.x + s * 66, L.AUCTION.y - 44, 34, '#a85068', 0.6);
    win(L.AUCTION.x, L.AUCTION.y - 101, 92, '#a87030', 0.36, 22);
  }
  L.SHOPS.forEach((s, i) => {
    win(s.x, s.y - 42, 50, '#e09048', 0.6, 34);
    for (const e of [-13, 13]) win(s.x + e, s.y - 98, 20);
    const roof = L.ROOFS[i];
    if (roof && s.y - roof.y > 190) win(s.x, roof.y + 48, 26);
  });
  if (L.TILL) {
    win(L.TILL.x, L.TILL.y - 62, 78, '#b87830', 0.5);
    win(L.TILL.x, L.TILL.y - 100, 56, '#c8a0f0', 0.3, 18);
  }
  if (L.SCALES) {
    win(L.SCALES.x, L.SCALES.y - 180, 34, '#f0b050', 0.9);
    if (L.TOWERTOP) {
      const { tip, coin } = weigh(map, time);
      win(L.SCALES.x + Math.cos(tip) * coin, L.TOWERTOP.y - BEAM.up + Math.sin(tip) * coin - BEAM.coin, 52, '#e8b040', 0.75);
    }
  }
  if (L.KETTLE) {
    for (const [wx, wy] of KETTLE.windows) win(L.KETTLE.x + wx, L.KETTLE.y + wy, 34, '#f0a040', 0.8);
    win(L.KETTLE.x, L.KETTLE.y - 34, 24, '#f0c060', 0.6);
    win(L.KETTLE.x, L.KETTLE.y - 96, 84, '#b07838', 0.34, 24);
  }
  if (L.STOVE) win(L.STOVE.x - 3, L.STOVE.y - 18, 50, '#f08040', 0.7);
  if (L.BENCH) {
    win(L.BENCH.x, L.BENCH.y - 40, 62, '#c87838', 0.5, 44);
    for (const e of [-16, 16]) win(L.BENCH.x + e, L.BENCH.y - 116, 22);
    win(L.BENCH.x, L.BENCH.y - 184, 28);
  }
  if (L.GUILD) {
    win(L.GUILD.x + 4, L.GUILD.y - 36, 52, '#f09040', 0.7);
    for (const s of [-1, 1]) win(L.GUILD.x + s * 74, L.GUILD.y - 62, 28);
    win(L.GUILD.x, L.GUILD.y - 123, 74, '#6878c8', 0.5, 22);
  }
  if (L.TEA) win(L.TEA.x, L.TEA.y - 24, 34, '#d89050', 0.4);
  // the traders' lamps, and what they're selling
  const a = dark(map);
  for (const [i, s] of L.STALLS.entries()) win(s.x, s.y - 40, 60, i ? '#b070e0' : '#6890e0', 0.7 * a);
  if (L.DECK) {
    const C = ['#f0a050', '#e87890', '#80c8e0', '#b088e8'];
    for (const [x0, x1] of lampRuns()) for (let k = 1; k < 6; k++) win(lerp(x0, x1, k / 6), L.DECK.y + 121 + 22 * Math.sin((k / 6) * Math.PI), 34, C[k % 4], 0.8 * a);
    // ...and all of it again in the river
    for (const [x0, x1] of lampRuns()) for (let k = 1; k < 6; k++) for (let j = 0; j < 3; j++) win(lerp(x0, x1, k / 6) + 3 * Math.sin(time * 1.4 + j * 2 + k), L.RIVER + 12 + j * 14, 16 - j * 3, C[k % 4], (0.75 - j * 0.18) * a, 6);
    win(L.GACHA?.x ?? -999, L.DECK.floor + GACHA.y, 36, '#e8c060', 0.5);
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.restore();
}
void [STONE, BRONZE];
