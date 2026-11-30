// Pack 13's shared prop families (docs/library.md, "Fun places"): the things every fun place has, each drawn in a
// theme's own style (its colours, its icons, its goods): stalls and kiosks (booth, open counter or round, under an
// awning, a tent, a dome, a gable or a giant topper), carts, benches, lamps, bins, planters, trees, fences and rails,
// signs (arrows, boards, maps, height checks), flags and bunting, balloons. A theme hands its style
//   S = { theme, wood, metal, paint, paint2, trim, cloth: [a, b], glass, leaf, autumn, snow, stone, gold, bulb, glowC,
//         icons: [...] }
// and the families it wants; every family has season looks (snow, leaves, spring tufts) where outdoors would change
// it and a night look where it's lit. Pure functions of a seed (funkit.js), never Math.random.
import {
  family, rrect, rect, arc, band, tube, smoothLine, sagLine, starPts, heartPts, sym, scallopEdge, M, glowAt, post, awning, tentRoof, domeRoof, bulbs,
  pennants, wheel, icon, signBoard, snowCap, leafLitter, springTuft, leafBall, unionPts, leafPts, lerp, DEG,
} from './funkit.js';

const T = (S, k) => `${S.theme}_${k}`;
// A style's ramp: a theme key (`pink`) as the theme's ramp, a game ramp name as it is.
export const rampIn = (S, k) => (S.keys?.includes(k) ? T(S, k) : k);

// Season touches a standing thing shares: snow along its tops, leaves and a pumpkin at its foot, a spring tuft.
function seasonFoot(k, S, { x0, x1, tops = [] }) {
  const { add, rv, season } = k;
  if (season === 'winter') for (const t of tops) snowCap(add, rv, t.pts, { thick: t.thick ?? 2.6, ramp: S.snow, drips: t.drips ?? 1 });
  if (season === 'autumn') leafLitter(add, rv, { x0, x1, n: 4, ramps: [S.autumn, S.gold ?? 'butter', 'coral'] });
  if (season === 'spring') {
    springTuft(add, rv, { x: x0 + 1, leaf: S.leaf, petal: S.blossom ?? 'rose' });
    springTuft(add, rv, { x: x1 - 1, leaf: S.leaf, petal: 'butter', flowers: 1 });
  }
}
// A little pumpkin (autumn's touch by a stall or a bench).
export function pumpkin(add, x, s, ramp = 'peach') {
  const p = add({ name: 'Pumpkin', type: 'path', pts: unionPts([{ x: x - s * 0.42, y: -s * 0.55, r: s * 0.55 }, { x: x + s * 0.42, y: -s * 0.55, r: s * 0.55 }, { x, y: -s * 0.6, r: s * 0.62 }], 22, 0), ramp, tone: 0.95, shade: 0.55, rim: 0.45, gloss: 0.25, cast: 0.3 });
  for (const u of [-0.35, 0.35]) add({ name: 'Pumpkin rib', type: 'line', pts: [[x + u * s, -s * 1.1], [x + u * s * 1.3, -s * 0.55], [x + u * s, -0.1]], ramp, tone: 2.2, w: 0.6, clip: p.id });
  add({ name: 'Pumpkin stalk', type: 'path', pts: [[x - 0.6, -s * 1.1], [x - 0.2, -s * 1.55], [x + 1, -s * 1.6], [x + 0.6, -s * 1.1]], ramp: 'moss', tone: 1.3, shade: 0.4 });
  return p;
}
// A winter wreath (on a stall's front, a gate).
export function wreath(add, x, y, R, leaf, bow = 'coral') {
  const w = add({ name: 'Wreath', type: 'path', pts: band(x, y, R * 0.55, R, -90, 270, 16), ramp: leaf, tone: 1.2, shade: 0.5, rim: 0.4, texture: 'leaves', seed: 4, cast: 0.3 });
  add({ name: 'Bow', type: 'path', pts: [[x, y + R * 0.75], [x - R * 0.55, y + R * 0.5], [x - R * 0.5, y + R * 1.05], [x, y + R * 0.85], [x + R * 0.5, y + R * 1.05], [x + R * 0.55, y + R * 0.5]], ramp: bow, tone: 0.9, shade: 0.4, rim: 0.4, gloss: 0.3 });
  return w;
}

// ---------- stalls and kiosks ----------
// A stall: `kinds` the theme's own ({ id: { name, icon, goods(add, r, x0, x1, y, k), topper, tags } }), roofs among
// awning, tent, dome, gable, topper; bodies booth (a ticket window), counter (open, posts up to the roof), round.
export function stallFamily(S, { id = 'stall', name = 'Stall', cat = 'Stalls', kinds, roofs = ['awning', 'tent', 'dome', 'gable', 'topper'], bodies = ['counter', 'booth', 'round'], tags = [] }) {
  return family({
    theme: S.theme, id, name, cat, tags: ['stall', 'shop', ...tags], main: S.paint, accent: S.trim, seasons: ['spring', 'autumn', 'winter'], night: true,
    spec: { kind: Object.keys(kinds), roof: roofs, body: bodies, w: [40, 54], tall: [0.9, 1.15], cloth: (S.clothPairs ?? [S.cloth]).map((_, i) => i), panels: [1, 2] },
    draw(k) {
      const { q, r, add, night } = k;
      const kd = kinds[q.kind];
      const W = Math.round(q.w);
      const hw = W / 2;
      const glow = [];
      const [ca, cb] = S.clothPairs ? S.clothPairs[Math.round(q.cloth) % S.clothPairs.length] : S.cloth;
      const paint = S.paints ? S.paints[Math.round(q.cloth) % S.paints.length] : S.paint;
      const bodyH = 21 * q.tall;
      const winH = (q.body === 'booth' ? 19 : 17) * q.tall;
      const yC = -bodyH;
      const yR = yC - winH;
      // the plinth and the cabinet under the counter
      add({ name: 'Plinth', type: 'path', soft: false, pts: rrect(-hw - 1.2, -4, hw + 1.2, 0, 1.3), ...M.stone(S.stone, r, 1.4) });
      const round = q.body === 'round';
      const cab = add({ name: 'Cabinet', type: 'path', soft: !round ? false : true, pts: round ? [[-hw + 1, -3.6], [-hw - 0.6, yC * 0.55], [-hw + 0.4, yC + 0.5], [hw - 0.4, yC + 0.5], [hw + 0.6, yC * 0.55], [hw - 1, -3.6]] : rrect(-hw, yC, hw, -3.4, 1.8), ramp: paint, tone: 1, shade: 0.6, rim: 0.45, gloss: 0.15, texture: S.boards ?? 'grain', seed: r.int(1, 99), cast: 0.3 });
      // boards: soft seams down the cabinet
      for (let i = 1; i < 5; i++) add({ name: 'Board seam', type: 'line', pts: [[-hw + (W * i) / 5, yC + 1], [-hw + (W * i) / 5, -3.6]], ramp: paint, tone: 2.3, w: 0.6, alpha: 0.7, clip: cab.id });
      const np = Math.round(q.panels);
      for (let i = 0; i < np; i++) {
        const pw = (W - 10) / np - 3;
        const px = -hw + 5 + i * (pw + 3) + 1.5;
        const pan = add({ name: 'Panel', type: 'path', soft: false, pts: rrect(px, yC + 3.4, px + pw, -7, 1.6), ramp: S.paint2, tone: 0.8, shade: 0.5, rim: 0.45, gloss: 0.15, cast: 0.35 });
        void pan;
        icon(add, kd.icon ?? S.icons[i % S.icons.length], px + pw / 2, (yC + 3.4 - 7) / 2, Math.min(pw * 0.6, bodyH * 0.5), { ramp: kd.iconRamp ?? S.trim, ramp2: 'cream', ramp3: S.gold ?? 'butter' });
      }
      // the window: a booth's glass with a ticket ledge, or the open counter's warm inside
      if (q.body === 'booth') {
        add({ name: 'Booth wall', type: 'path', soft: false, pts: rrect(-hw + 0.5, yR - 1, hw - 0.5, yC + 1, 1.6), ramp: paint, tone: 0.85, shade: 0.6, rim: 0.45, gloss: 0.12 });
        const gw = W * 0.56;
        const glass = add({ name: 'Ticket window', type: 'path', pts: [[-gw / 2, yC - 0.6], [-gw / 2, yR + winH * 0.45], ...arc(0, yR + winH * 0.45, gw / 2, winH * 0.38, 180, 360, 8).slice(1, -1), [gw / 2, yR + winH * 0.45], [gw / 2, yC - 0.6]], sharp: [0, 1, 9, 10], ramp: night ? (S.lamp ?? 'butter') : S.glass, tone: night ? 0.2 : 0.75, shade: 0.35, rim: 0.5, gloss: night ? 0.2 : 0.6, alpha: night ? 0.95 : 0.85, cast: 0.3 });
        add({ name: 'Window shine', type: 'path', soft: false, pts: [[-gw * 0.32, yC - 2], [-gw * 0.16, yC - 2], [gw * 0.12, yR + winH * 0.2], [-gw * 0.04, yR + winH * 0.2]], ramp: 'cream', tone: 0, flat: true, alpha: 0.35, outline: false, clip: glass.id });
        add({ name: 'Window bar', type: 'line', pts: [[0, yR + winH * 0.1], [0, yC - 0.6]], ramp: S.trim, tone: 1.2, w: 1 });
        add({ name: 'Speaking hole', type: 'ellipse', e: { cx: 0, cy: yC - winH * 0.32, rx: 2.2, ry: 2.2 }, ramp: S.trim, tone: 1.6, shade: 0.3, outline: false, clip: glass.id });
        if (night) glow.push(glowAt(0, yC - winH * 0.4, 46, S.glowC ?? '#ffe2a0', 0.42));
      } else {
        const inside = add({ name: 'Inside', type: 'path', soft: false, pts: rrect(-hw + 2.5, yR, hw - 2.5, yC, 1), ramp: night ? (S.lamp ?? 'butter') : S.inside ?? paint, tone: night ? 0.9 : 2.7, shade: 0.3, flat: !night, outline: false });
        add({ name: 'Back shelf', type: 'path', soft: false, pts: rrect(-hw + 3, yR + winH * 0.42, hw - 3, yR + winH * 0.42 + 1.6, 0.5), ramp: S.wood, tone: night ? 1.6 : 2.2, shade: 0.4, outline: false, clip: inside.id });
        for (let i = 0; i < 3; i++) {
          const jx = -hw + 7 + i * ((W - 14) / 2);
          add({ name: 'Jar on the shelf', type: 'path', soft: false, pts: rrect(jx - 2, yR + winH * 0.42 - 4.4, jx + 2, yR + winH * 0.42, 1), ramp: [S.trim, S.gold ?? 'butter', ca, cb][i % 4], tone: night ? 0.8 : 1.6, shade: 0.4, outline: false, gloss: 0.3, clip: inside.id });
        }
        if (night) glow.push(glowAt(0, yC - winH * 0.45, 52, S.glowC ?? '#ffe2a0', 0.4));
        for (const sx of [-1, 1]) add({ name: 'Corner post', type: 'path', soft: false, pts: rrect(sx * hw - (sx > 0 ? 3.2 : 0), yR - 1, sx * hw + (sx > 0 ? 0 : 3.2), yC + 0.5, 1), ramp: S.trim, tone: 1, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.3 });
      }
      // the counter top and what's for sale on it
      add({ name: 'Counter', type: 'path', soft: false, pts: rrect(-hw - 2.2, yC - 2.4, hw + 2.2, yC + 0.6, 1.2), ...M.wood(S.wood, r, 0.85), gloss: 0.15, cast: 0.45 });
      kd.goods?.(add, r, -hw + 3, hw - 3, yC - 2.4, k);
      // the roof
      let tops = [];
      const ru = q.roof;
      if (ru === 'awning') {
        const c = awning(add, r, { x0: -hw - 4, x1: hw + 4, y0: yR - 9, y1: yR + 2, a: ca, b: cb, stripes: 9, scallops: 7, depth: 3.4, slant: 3 });
        void c;
        add({ name: 'Awning bar', type: 'path', soft: false, pts: rrect(-hw - 1, yR - 11, hw + 1, yR - 8.6, 1), ...M.metal(S.metal, 1.2) });
        const sg = signBoard(add, r, { x: 0, y: yR - 17, w: W * 0.62, h: 10, board: 'cream', frame: S.trim, icon: kd.icon, iconRamp: kd.iconRamp ?? S.trim });
        void sg;
        tops = [{ pts: rrect(-W * 0.31 - 1.3, yR - 23.3, W * 0.31 + 1.3, yR - 10.7, 3), thick: 2.2 }, { pts: [[-hw - 1, yR - 11], [hw + 1, yR - 11]], thick: 2 }];
        if (night) {
          bulbs(add, { pts: sagLine([-hw - 3, yR + 4], [hw + 3, yR + 4], 1.5, 8), n: 7, ramp: S.bulb, night, glow, colours: S.bulbCols, glowC: S.glowC });
        } else bulbs(add, { pts: sagLine([-hw - 3, yR + 4], [hw + 3, yR + 4], 1.5, 8), n: 7, ramp: S.bulb, colours: S.bulbCols });
      } else if (ru === 'tent') {
        const t = tentRoof(add, r, { yTop: yR - 26, yEave: yR + 1, w: W + 10, a: ca, b: cb, stripes: 10, scallops: 8, flag: S.trim, pole: S.metal });
        void t;
        tops = [{ pts: [[-hw - 5, yR + 1], [0, yR - 26], [hw + 5, yR + 1]], thick: 2.4, drips: 0 }];
        bulbs(add, { pts: [[-hw - 4, yR + 3], [hw + 4, yR + 3]], n: 8, ramp: S.bulb, night, glow, colours: S.bulbCols, glowC: S.glowC });
      } else if (ru === 'dome') {
        add({ name: 'Frieze', type: 'path', soft: false, pts: rrect(-hw - 1.5, yR - 6, hw + 1.5, yR + 0.5, 1.4), ramp: S.paint2, tone: 0.75, shade: 0.5, rim: 0.5, gloss: 0.2, cast: 0.4 });
        bulbs(add, { pts: [[-hw + 1, yR - 2.8], [hw - 1, yR - 2.8]], n: 8, ramp: S.bulb, night, glow, colours: S.bulbCols, glowC: S.glowC, r0: 1.05 });
        domeRoof(add, r, { yBase: yR - 6, w: W + 4, h: 18, a: ca, b: cb, stripes: 8, onion: q.tall > 1 ? 0.6 : 0, finial: S.gold ?? 'brass', star: q.w > 47 });
        tops = [{ pts: arc(0, yR - 6, hw + 2, 18, 180, 360, 12), thick: 2.6, drips: 0 }];
      } else if (ru === 'gable') {
        const roof = add({ name: 'Roof', type: 'path', soft: false, pts: [[-hw - 6, yR + 1], [0, yR - 18], [hw + 6, yR + 1], [hw + 4, yR + 3.2], [0, yR - 14.6], [-hw - 4, yR + 3.2]], ramp: ca, tone: 1, shade: 0.55, rim: 0.5, texture: 'tiles', seed: r.int(1, 99), cast: 0.45 });
        void roof;
        add({ name: 'Gable', type: 'path', soft: false, pts: [[-hw + 1, yR + 1.2], [0, yR - 13.4], [hw - 1, yR + 1.2]], ramp: S.paint2, tone: 0.8, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
        icon(add, kd.icon ?? S.icons[0], 0, yR - 4, 8, { ramp: kd.iconRamp ?? S.trim, ramp3: S.gold ?? 'butter' });
        bulbs(add, { pts: [[-hw - 3, yR + 3.6], [0, yR - 13.2], [hw + 3, yR + 3.6]], n: 9, ramp: S.bulb, night, glow, colours: S.bulbCols, glowC: S.glowC, r0: 1.05 });
        tops = [{ pts: [[-hw - 6, yR + 1], [0, yR - 18], [hw + 6, yR + 1]], thick: 2.6 }];
      } else {
        // a flat roof with a giant one of what it sells standing on it
        const slab = add({ name: 'Roof slab', type: 'path', soft: false, pts: rrect(-hw - 4, yR - 5.6, hw + 4, yR + 1, 1.8), ramp: ca, tone: 0.9, shade: 0.55, rim: 0.5, gloss: 0.2, cast: 0.45 });
        for (let i = 0; i < 6; i++) add({ name: 'Roof stripe', type: 'path', soft: false, pts: rect(-hw - 4 + ((W + 8) * i) / 6, yR - 6, -hw - 4 + ((W + 8) * (i + 0.5)) / 6, yR + 1.5), ramp: cb, tone: 0.75, shade: 0.4, outline: false, clip: slab.id });
        bulbs(add, { pts: [[-hw - 2, yR - 2.3], [hw + 2, yR - 2.3]], n: 8, ramp: S.bulb, night, glow, colours: S.bulbCols, glowC: S.glowC, r0: 1.1 });
        icon(add, kd.topper ?? kd.icon ?? 'star', 0, yR - 16, 22, { ramp: kd.iconRamp ?? S.trim, ramp2: 'cream', ramp3: S.gold ?? 'butter' });
        tops = [{ pts: [[-hw - 4, yR - 5.6], [hw + 4, yR - 5.6]], thick: 2.6 }];
      }
      // seasons: snow on its tops and its counter, a wreath in winter; leaves and a pumpkin in autumn; spring tufts
      if (k.winter) {
        tops.push({ pts: [[-hw - 2.2, yC - 2.4], [-hw + 3, yC - 2.4]], thick: 1.6, drips: 0 }, { pts: [[hw - 3, yC - 2.4], [hw + 2.2, yC - 2.4]], thick: 1.6, drips: 0 });
        wreath(add, 0, yC + bodyH * 0.45, 5.2, S.leaf, S.trim === S.cloth[0] ? 'coral' : S.trim);
      }
      seasonFoot(k, S, { x0: -hw - 3, x1: hw + 3, tops });
      if (k.season === 'autumn') pumpkin(add, hw + 4, 4.4, S.pumpkin ?? 'peach');
      return { name: `${kd.name}`, tags: [q.kind, q.roof, ...(kd.tags ?? [])], glow, contact: { w: W + 12, a: 0.32 }, moves: night ? { kind: 'glow', amount: 0.12 } : undefined };
    },
  });
}

// ---------- carts ----------
// A cart on two big wheels with a handle, under an umbrella or a canopy, its goods on top (the theme's `kinds`:
// { id: { name, goods(add, r, x0, x1, y, k), icon, balloons } }).
export function cartFamily(S, { id = 'cart', name = 'Cart', cat = 'Carts', kinds, tags = [] }) {
  return family({
    theme: S.theme, id, name, cat, tags: ['cart', 'shop', 'wheels', ...tags], main: S.paint, accent: S.trim, seasons: ['winter'], night: true,
    spec: { kind: Object.keys(kinds), top: ['umbrella', 'canopy', 'none'], body: ['box', 'tub', 'wagon'], w: [34, 44], cloth: (S.clothPairs ?? [S.cloth]).map((_, i) => i) },
    draw(k) {
      const { q, r, add, night } = k;
      const kd = kinds[q.kind];
      const W = Math.round(q.w);
      const hw = W / 2;
      const glow = [];
      const [ca, cb] = S.clothPairs ? S.clothPairs[Math.round(q.cloth) % S.clothPairs.length] : S.cloth;
      const paint = S.paints ? S.paints[Math.round(q.cloth) % S.paints.length] : S.paint;
      const wy = -6.5;
      // the handle (behind), the body, its trims and icon, then the wheels in front
      add({ name: 'Handle', type: 'path', pts: tube([[hw - 2, -15], [hw + 6, -19], [hw + 9.5, -20.5]], 1.1), ...M.metal(S.metal, 1.3) });
      add({ name: 'Grip', type: 'path', soft: false, pts: rrect(hw + 8, -23, hw + 11, -18.6, 1.2), ramp: S.trim, tone: 1.2, shade: 0.4, gloss: 0.4 });
      const bodyTop = q.body === 'wagon' ? -30 : -27;
      let body;
      if (q.body === 'tub') body = add({ name: 'Cart body', type: 'path', pts: [[-hw + 2, bodyTop], [-hw - 1, bodyTop + 6], [-hw + 0.5, -9], [-hw + 5, -6], [hw - 5, -6], [hw - 0.5, -9], [hw + 1, bodyTop + 6], [hw - 2, bodyTop]], ramp: paint, tone: 0.95, shade: 0.6, rim: 0.5, gloss: 0.3, cast: 0.3 });
      else body = add({ name: 'Cart body', type: 'path', soft: false, pts: rrect(-hw, bodyTop, hw, -6, q.body === 'wagon' ? 4 : 2.4), ramp: paint, tone: 0.95, shade: 0.6, rim: 0.5, gloss: 0.25, texture: q.body === 'wagon' ? 'grain' : undefined, seed: r.int(1, 99), cast: 0.3 });
      add({ name: 'Trim band', type: 'path', soft: false, pts: rect(-hw - 2, bodyTop + 2.2, hw + 2, bodyTop + 4.4), ramp: S.trim, tone: 0.9, shade: 0.4, outline: false, clip: body.id });
      add({ name: 'Skirt', type: 'path', soft: false, pts: scallopEdge(-hw - 1, hw + 1, -9.5, 6, 2.6).concat([[hw + 1, -6], [-hw - 1, -6]]), ramp: S.paint2, tone: 0.8, shade: 0.4, outline: false, clip: body.id });
      const ic = add({ name: 'Badge', type: 'ellipse', e: { cx: 0, cy: (bodyTop + 4.4 - 9.5) / 2, rx: 7.2, ry: 6.2 }, ramp: 'cream', tone: 0.5, shade: 0.4, rim: 0.5, gloss: 0.2, cast: 0.35 });
      void ic;
      icon(add, kd.icon ?? S.icons[0], 0, (bodyTop + 4.4 - 9.5) / 2, 8.6, { ramp: kd.iconRamp ?? S.trim, ramp3: S.gold ?? 'butter' });
      add({ name: 'Cart top', type: 'path', soft: false, pts: rrect(-hw - 1.6, bodyTop - 2.4, hw + 1.6, bodyTop + 0.6, 1.2), ...M.wood(S.wood, r, 0.85), cast: 0.4 });
      kd.goods?.(add, r, -hw + 2, hw - 2, bodyTop - 2.4, k);
      wheel(add, { x: -hw + 8, y: wy, R: 6.5, tyre: S.tyre ?? 'iron', rim: S.trim, hub: S.gold ?? 'brass', spokes: 6, rot: r.range(0, 60) });
      wheel(add, { x: hw - 8, y: wy, R: 6.5, tyre: S.tyre ?? 'iron', rim: S.trim, hub: S.gold ?? 'brass', spokes: 6, rot: r.range(0, 60) });
      // its top: a striped umbrella on a pole, a flat canopy on two posts, or just balloons tied on
      let tops = [];
      if (q.top === 'umbrella') {
        add({ name: 'Umbrella pole', type: 'path', soft: false, pts: rrect(-hw + 3, bodyTop - 34, -hw + 5, bodyTop - 2, 0.8), ...M.metal(S.metal, 1.2) });
        const ux = -hw + 4;
        const uy = bodyTop - 34;
        const um = add({ name: 'Umbrella', type: 'path', soft: false, pts: [...arc(ux, uy + 9, 24, 15, 180, 360, 14), ...scallopEdge(ux - 24, ux + 24, uy + 9, 8, 2.8).reverse().slice(1, -1)], ramp: ca, tone: 0.95, shade: 0.5, rim: 0.5, gloss: 0.15, cast: 0.45 });
        for (let i = 1; i < 8; i += 2) {
          const a0 = 180 + i * 22.5;
          const a1 = a0 + 22.5;
          add({ name: 'Umbrella stripe', type: 'path', soft: false, pts: [[ux, uy - 7], [ux + Math.cos(a0 * DEG) * 30, uy + 9 + Math.sin(a0 * DEG) * 2 + 6], [ux + Math.cos(a1 * DEG) * 30, uy + 9 + Math.sin(a1 * DEG) * 2 + 6]], ramp: cb, tone: 0.75, shade: 0.35, outline: false, clip: um.id });
        }
        add({ name: 'Umbrella tip', type: 'ellipse', e: { cx: ux, cy: uy - 6.5, rx: 1.6, ry: 1.6 }, ramp: S.gold ?? 'brass', tone: 0.8, gloss: 0.6, shade: 0.3 });
        bulbs(add, { pts: [[ux - 22, uy + 11], [ux + 22, uy + 11]], n: 7, ramp: S.bulb, night, glow, colours: S.bulbCols, glowC: S.glowC, r0: 1.05 });
        tops = [{ pts: arc(ux, uy + 9, 24, 15, 180, 360, 14), thick: 2.4, drips: 0 }];
      } else if (q.top === 'canopy') {
        for (const sx of [-1, 1]) add({ name: 'Canopy post', type: 'path', soft: false, pts: rrect(sx * (hw - 1.5) - 1, bodyTop - 26, sx * (hw - 1.5) + 1, bodyTop - 2, 0.8), ...M.metal(S.metal, 1.2) });
        awning(add, r, { x0: -hw - 5, x1: hw + 5, y0: bodyTop - 33, y1: bodyTop - 24, a: ca, b: cb, stripes: 9, scallops: 7, depth: 3, slant: 2 });
        bulbs(add, { pts: sagLine([-hw - 3, bodyTop - 19], [hw + 3, bodyTop - 19], 1.4, 8), n: 7, ramp: S.bulb, night, glow, colours: S.bulbCols, glowC: S.glowC, r0: 1.05 });
        tops = [{ pts: [[-hw - 3, bodyTop - 33], [hw + 3, bodyTop - 33]], thick: 2.4 }];
      } else {
        const bx = -hw + 3;
        add({ name: 'Balloon tie', type: 'path', soft: false, pts: rrect(bx - 1, bodyTop - 6, bx + 1, bodyTop - 1, 0.5), ...M.metal(S.metal, 1.3) });
        const cols = S.balloons ?? [ca, cb, S.trim];
        const spots = [[-9, -40, 6.2], [0, -46, 6.8], [9, -41, 6.2], [-4, -33, 5.6], [5, -34, 5.8]];
        spots.forEach(([dx, dy, rr], i) => {
          add({ name: 'Balloon string', type: 'line', pts: [[bx, bodyTop - 5], [bx + dx * 0.5, bodyTop + dy * 0.45], [bx + dx, bodyTop + dy + rr]], ramp: 'cream', tone: 2.3, w: 0.55 });
          add({ name: 'Balloon', type: 'ellipse', e: { cx: bx + dx, cy: bodyTop + dy, rx: rr * 0.86, ry: rr }, ramp: cols[i % cols.length], tone: 0.85, shade: 0.5, rim: 0.5, gloss: 0.6, cast: 0.3 });
        });
      }
      if (night) glow.push(glowAt(0, bodyTop - 8, 40, S.glowC ?? '#ffe2a0', 0.3));
      if (k.winter) {
        tops.push({ pts: [[-hw - 1.6, bodyTop - 2.4], [hw + 1.6, bodyTop - 2.4]], thick: 1.8, drips: 0 });
        for (const t of tops) snowCap(add, k.rv, t.pts, { thick: t.thick, ramp: S.snow, drips: t.drips ?? 1 });
      }
      return { name: kd.name, tags: [q.kind, q.top], glow, contact: { w: W + 14, a: 0.3 }, moves: q.top === 'none' ? { kind: 'sway', amount: 0.15, parts: [] } : undefined };
    },
  });
}

// ---------- benches ----------
export function benchFamily(S, { id = 'bench', name = 'Bench', cat = 'Benches', styles = ['slats', 'curvy', 'log', 'picnic'], tags = [], outdoor = true }) {
  return family({
    theme: S.theme, id, name, cat, tags: ['bench', 'sit', 'rest', ...tags], main: S.wood, accent: S.metal, seasons: outdoor ? ['autumn', 'winter'] : [],
    spec: { style: styles, w: [40, 56] },
    draw(k) {
      const { q, r, add } = k;
      const W = Math.round(q.w);
      const hw = W / 2;
      let tops = [];
      let nm = name;
      if (q.style === 'slats' || q.style === 'curvy') {
        const curvy = q.style === 'curvy';
        // iron ends (curly), then back slats, seat, front rail
        for (const sx of [-1, 1]) {
          const ex = sx * (hw - 3);
          add({ name: 'Iron end', type: 'path', pts: tube(curvy ? smoothLine([[ex, 0], [ex - sx * 1, -8], [ex, -13], [ex + sx * 0.5, -22], [ex - sx * 2.5, -30], [ex - sx * 5, -28]], 3) : [[ex, 0], [ex, -13], [ex - sx * 0.6, -30]], 1.4), ...M.metal(S.metal, 1.25), cast: 0.3 });
          add({ name: 'Arm rest', type: 'path', pts: tube(curvy ? smoothLine([[ex - sx * 1, -17], [ex + sx * 3, -19], [ex + sx * 5.5, -17], [ex + sx * 4.5, -14.5]], 3) : [[ex - sx * 1, -17.5], [ex + sx * 4, -17.5], [ex + sx * 4, -13]], 1.3), ...M.metal(S.metal, 1.1), cast: 0.35 });
          if (curvy) add({ name: 'Iron curl', type: 'path', pts: tube(arc(ex - sx * 2.2, -8, 2.6, 2.6, sx > 0 ? -60 : 240, sx > 0 ? 220 : -40, 8), 0.7), ...M.metal(S.metal, 1.3) });
        }
        const slat = (y0, y1, tone, nmS) => add({ name: nmS, type: 'path', soft: false, pts: curvy ? [...arc(0, y0 + 26, hw - 0.5, 26.5, 200, 340, 10), [hw - 0.6, y1], ...arc(0, y1 + 26, hw - 0.5, 26.5, 340, 200, 10).slice(1, -1), [-hw + 0.6, y1]] : rrect(-hw, y0, hw, y1, 1), ...M.wood(S.wood, r, tone), rim: 0.4, cast: 0.35 });
        if (curvy) {
          slat(-30.5, -27.5, 0.9, 'Back slat');
          slat(-25.5, -22.8, 1, 'Back slat');
        } else {
          slat(-29.5, -26.4, 0.9, 'Back slat');
          slat(-24.4, -21.6, 1, 'Back slat');
        }
        add({ name: 'Seat', type: 'path', soft: false, pts: rrect(-hw - 1, -14.6, hw + 1, -11, 1.2), ...M.wood(S.wood, r, 0.8), rim: 0.45, cast: 0.4 });
        add({ name: 'Seat front', type: 'path', soft: false, pts: rrect(-hw - 0.5, -11.2, hw + 0.5, -9.4, 0.8), ...M.wood(S.wood, r, 1.4) });
        for (const sx of [-1, 1]) for (const yy of [-28.8, -23.6, -12.8]) add({ name: 'Bolt', type: 'ellipse', e: { cx: sx * (hw - 3), cy: yy, rx: 0.8, ry: 0.8 }, ramp: S.metal, tone: 0.8, gloss: 0.6, shade: 0.3, outline: false });
        tops = [{ pts: curvy ? arc(0, -4.5, hw - 0.5, 26.5, 200, 340, 10) : [[-hw, -29.5], [hw, -29.5]], thick: 2 }, { pts: [[-hw - 1, -14.6], [hw + 1, -14.6]], thick: 2.4 }];
        nm = curvy ? 'Curly iron bench' : 'Park bench';
      } else if (q.style === 'log') {
        for (const sx of [-1, 1]) add({ name: 'Log leg', type: 'path', soft: false, pts: rrect(sx * (hw - 6) - 4, -10, sx * (hw - 6) + 4, 0, 2.6), ...M.wood(S.bark ?? S.wood, r, 1.3), texture: 'grain' });
        const seat = add({ name: 'Log seat', type: 'path', soft: false, pts: rrect(-hw, -17, hw, -9, 4), ...M.wood(S.bark ?? S.wood, r, 1.05), rim: 0.4, cast: 0.4 });
        add({ name: 'Cut top', type: 'path', soft: false, pts: rrect(-hw + 2, -17.2, hw - 2, -15, 1), ...M.wood(S.wood, r, 0.6), outline: false, clip: seat.id });
        add({ name: 'Log end', type: 'ellipse', e: { cx: -hw + 2.2, cy: -13, rx: 2.4, ry: 4 }, ...M.wood(S.wood, r, 0.6), texture: undefined, shade: 0.3 });
        add({ name: 'Log ring', type: 'ellipse', e: { cx: -hw + 2.2, cy: -13, rx: 1.1, ry: 2 }, ramp: S.wood, tone: 1.6, flat: true, outline: false, alpha: 0.6 });
        add({ name: 'Moss', type: 'path', pts: [[hw - 14, -16.8], [hw - 10, -18.6], [hw - 5, -18], [hw - 3, -16.4], [hw - 8, -15.6]], ramp: S.leaf, tone: 1.1, shade: 0.4, rim: 0.4, texture: 'leaves', seed: 3 });
        for (const y of [-12.4, -10.6]) add({ name: 'Bark ridge', type: 'line', pts: [[-hw + 6, y], [hw - 8, y + 0.4]], ramp: S.bark ?? S.wood, tone: 2, w: 0.6, clip: seat.id });
        for (let i = 0; i < 4; i++) add({ name: 'Grass blade', type: 'path', pts: leafPts(hw - 2 + i * 1.6, 0, 5 + (i % 2) * 2, 1.2, -90 + (i - 1.5) * 20, 0.3), ramp: S.leaf, tone: 1.1, shade: 0.5, rim: 0.3 });
        tops = [{ pts: [[-hw + 1, -17], [hw - 1, -17]], thick: 2.6 }];
        nm = 'Log bench';
      } else if (q.style === 'picnic') {
        for (const sx of [-1, 1]) {
          add({ name: 'A leg', type: 'path', pts: tube([[sx * (hw - 9) - 6, 0], [sx * (hw - 9) + 6, -21]], 1.5), ...M.wood(S.wood, r, 1.35), cast: 0.2 });
          add({ name: 'A leg', type: 'path', pts: tube([[sx * (hw - 9) + 6, 0], [sx * (hw - 9) - 6, -21]], 1.5), ...M.wood(S.wood, r, 1.25), cast: 0.3 });
        }
        add({ name: 'Bench seat', type: 'path', soft: false, pts: rrect(-hw - 2, -11.5, hw + 2, -8.5, 1), ...M.wood(S.wood, r, 0.95), cast: 0.4 });
        const top = add({ name: 'Table top', type: 'path', soft: false, pts: rrect(-hw + 3, -24.5, hw - 3, -20.5, 1.2), ...M.wood(S.wood, r, 0.8), cast: 0.4 });
        add({ name: 'Cloth', type: 'path', soft: false, pts: [[-hw + 8, -24.8], [hw - 8, -24.8], [hw - 7, -18.5], [hw - 12, -20.2], [hw - 17, -18.4], [-hw + 17, -18.4], [-hw + 12, -20.2], [-hw + 7, -18.5]], ramp: S.cloth[0], tone: 0.8, shade: 0.4, rim: 0.4, texture: 'weave', seed: r.int(1, 99), cast: 0.3 });
        void top;
        icon(add, 'pie', hw - 16, -27.2, 7, { ramp: S.trim, ramp2: 'cream' });
        add({ name: 'Cup', type: 'path', soft: false, pts: [[-hw + 12, -30.5], [-hw + 16, -30.5], [-hw + 15.5, -25], [-hw + 12.5, -25]], ramp: S.trim, tone: 0.9, shade: 0.5, rim: 0.4, gloss: 0.4 });
        tops = [{ pts: [[-hw + 3, -24.5], [hw - 3, -24.5]], thick: 2.4 }, { pts: [[-hw - 2, -11.5], [hw + 2, -11.5]], thick: 1.8 }];
        nm = 'Picnic table';
      } else if (q.style === 'plastic') {
        add({ name: 'Rail', type: 'path', soft: false, pts: rrect(-hw, -9, hw, -6.6, 1), ...M.metal(S.metal, 1.3) });
        for (const sx of [-1, 1]) add({ name: 'Leg', type: 'path', soft: false, pts: [[sx * (hw - 4) - 1.4, -7], [sx * (hw - 4) + 1.4, -7], [sx * (hw - 2), 0], [sx * (hw - 6), 0]], ...M.metal(S.metal, 1.3) });
        const n = W > 48 ? 3 : 2;
        const cw = (W - 2) / n;
        for (let i = 0; i < n; i++) {
          const cx = -hw + 1 + cw * (i + 0.5);
          add({ name: 'Seat shell', type: 'path', pts: [[cx - cw * 0.42, -10], [cx - cw * 0.46, -14], [cx - cw * 0.4, -29], [cx - cw * 0.2, -31.5], [cx + cw * 0.2, -31.5], [cx + cw * 0.4, -29], [cx + cw * 0.46, -14], [cx + cw * 0.42, -10]], ...M.plastic([S.cloth[0], S.cloth[1], S.trim][i % 3], 0.9), cast: 0.35 });
          add({ name: 'Seat lip', type: 'path', soft: false, pts: rrect(cx - cw * 0.44, -13, cx + cw * 0.44, -9.6, 1.4), ...M.plastic([S.cloth[0], S.cloth[1], S.trim][i % 3], 1.3) });
        }
        nm = 'Row of seats';
      } else if (q.style === 'booth') {
        const back = add({ name: 'Booth back', type: 'path', pts: [[-hw, -6], [-hw - 1.5, -26], [-hw + 2, -36], [hw - 2, -36], [hw + 1.5, -26], [hw, -6]], ...M.soft(S.cloth[0], 0.9), rim: 0.5, gloss: 0.3, cast: 0.3 });
        for (let i = 1; i < 5; i++) add({ name: 'Tuck seam', type: 'line', pts: [[-hw + (W * i) / 5, -34], [-hw + (W * i) / 5, -16]], ramp: S.cloth[0], tone: 2, w: 0.8, alpha: 0.7, clip: back.id });
        for (let i = 1; i < 5; i++) add({ name: 'Button', type: 'ellipse', e: { cx: -hw + (W * i) / 5, cy: -26, rx: 0.9, ry: 0.9 }, ramp: S.cloth[0], tone: 2.2, shade: 0.2, outline: false, gloss: 0.4 });
        add({ name: 'Booth seat', type: 'path', soft: false, pts: rrect(-hw - 1.5, -15, hw + 1.5, -6, 3.4), ...M.soft(S.cloth[0], 0.75), rim: 0.55, gloss: 0.35, cast: 0.4 });
        add({ name: 'Booth base', type: 'path', soft: false, pts: rrect(-hw, -6.5, hw, 0, 1.2), ...M.metal(S.metal, 1.4) });
        add({ name: 'Piping', type: 'line', pts: [[-hw - 1, -36 + 1], [hw + 1, -36 + 1]], ramp: S.trim, tone: 0.9, w: 1.4 });
        nm = 'Padded booth';
      } else if (q.style === 'concrete') {
        add({ name: 'Block', type: 'path', soft: false, pts: rrect(-hw, -12, hw, 0, 1.6), ...M.stone(S.stone, r, 1), cast: 0.3 });
        add({ name: 'Wood top', type: 'path', soft: false, pts: rrect(-hw - 1, -15, hw + 1, -11.5, 1), ...M.wood(S.wood, r, 0.85), cast: 0.4 });
        add({ name: 'Edge chip', type: 'path', pts: [[hw - 7, -12], [hw - 4, -9.5], [hw - 1, -12]], ramp: S.stone, tone: 2, flat: true, outline: false, alpha: 0.6 });
        tops = [{ pts: [[-hw - 1, -15], [hw + 1, -15]], thick: 2.4 }];
        nm = 'Block bench';
      }
      if (outdoor) seasonFoot(k, S, { x0: -hw, x1: hw, tops });
      return { name: nm, tags: [q.style], contact: { w: W + 6, a: 0.3 } };
    },
  });
}

// ---------- lamps ----------
export function lampFamily(S, { id = 'lamp', name = 'Lamp', cat = 'Lights', styles = ['globe', 'twin', 'lantern'], tags = [], outdoor = true, glowC = S.glowC ?? '#ffe2a0' }) {
  return family({
    theme: S.theme, id, name, cat, tags: ['lamp', 'light', ...tags], main: S.metal, accent: S.lamp ?? 'butter', seasons: outdoor ? ['winter'] : [], night: true,
    spec: { style: styles, h: [56, 76] },
    draw(k) {
      const { q, r, add, night } = k;
      const H = Math.round(q.h);
      const glow = [];
      const lit = S.lamp ?? 'butter';
      const glassT = night ? 0.05 : 0.9;
      let tops = [];
      let nm = name;
      // the foot and the pole
      add({ name: 'Foot', type: 'path', pts: [[-6, 0], [-5.5, -3], [-3, -5], [-1.6, -9], [1.6, -9], [3, -5], [5.5, -3], [6, 0]], ...M.metal(S.metal, 1.15), cast: 0.2 });
      add({ name: 'Foot ring', type: 'path', soft: false, pts: rrect(-3.2, -10.5, 3.2, -8.4, 1), ramp: S.gold ?? 'brass', tone: 0.9, shade: 0.4, gloss: 0.5 });
      const poleTop = q.style === 'twin' ? -H + 10 : -H + 4;
      add({ name: 'Pole', type: 'path', soft: false, pts: rrect(-1.4, poleTop, 1.4, -10, 0.7), ...M.metal(S.metal, 1.05) });
      if (outdoor && ['globe', 'twin', 'lantern'].includes(q.style)) {
        // a hanging basket on a little scroll bracket: flowers, or evergreen and snow in winter
        const by = -H * 0.48;
        const bx = q.style === 'lantern' ? -9 : 9;
        const sx = Math.sign(bx);
        add({ name: 'Bracket', type: 'path', pts: tube(smoothLine([[sx * 1.2, by + 2], [sx * 5, by - 1.5], [bx, by - 1]], 3), 0.7), ...M.metal(S.metal, 1.2) });
        add({ name: 'Bracket curl', type: 'path', pts: tube(arc(sx * 3.4, by + 2.6, 1.8, 1.8, sx > 0 ? -90 : 270, sx > 0 ? 180 : 0, 6), 0.5), ...M.metal(S.metal, 1.3) });
        add({ name: 'Basket chain', type: 'line', pts: [[bx, by - 1], [bx, by + 3]], ramp: S.metal, tone: 1.6, w: 0.6 });
        const winterB = k.winter;
        for (const [lx, a] of [[-4, 120], [3.4, 70], [0, 100]]) add({ name: 'Trailing leaves', type: 'path', pts: leafPts(bx + lx * 0.6, by + 4, 7, 1.8, a, 0.5), ramp: S.leaf, tone: winterB ? 1.6 : 1.1, shade: 0.5, rim: 0.3 });
        if (!winterB) for (const [fx, fy, c] of [[-2.6, 1.6, S.flowers?.[0] ?? 'rose'], [2.6, 1.2, S.flowers?.[1] ?? 'butter']]) icon(add, 'flower', bx + fx, by + fy, 5, { ramp: c });
        add({ name: 'Flower basket', type: 'path', pts: [[bx - 5.6, by + 3], [bx + 5.6, by + 3], ...arc(bx, by + 3, 5.6, 5, 0, 180, 8).slice(1, -1)], ...M.wood(S.wood, r, 1.1), texture: 'weave', cast: 0.3 });
        if (winterB) snowCap(add, k.rv, [[bx - 5.6, by + 2.4], [bx + 5.6, by + 2.4]], { thick: 2, ramp: S.snow, drips: 0 });
      }
      if (q.style === 'globe' || q.style === 'twin') {
        const heads = q.style === 'twin' ? [-9, 9] : [0];
        if (q.style === 'twin') add({ name: 'Arms', type: 'path', pts: tube(smoothLine([[-9, -H + 10], [-6, -H + 5], [0, -H + 8], [6, -H + 5], [9, -H + 10]], 3), 1), ...M.metal(S.metal, 1.1) });
        for (const hx of heads) {
          const gy = q.style === 'twin' ? -H + 14.5 : -H + 1;
          add({ name: 'Globe cup', type: 'path', soft: false, pts: rrect(hx - 3.4, gy + 4.6, hx + 3.4, gy + 7, 1), ramp: S.gold ?? 'brass', tone: 0.9, shade: 0.4, gloss: 0.5 });
          add({ name: 'Globe', type: 'ellipse', e: { cx: hx, cy: gy, rx: 5.8, ry: 6 }, ramp: lit, tone: glassT, shade: night ? 0.1 : 0.4, rim: 0.6, gloss: 0.7, outline: !night, cast: 0.3 });
          add({ name: 'Globe cap', type: 'path', pts: [[hx - 2.6, gy - 5.2], [hx, gy - 8.2], [hx + 2.6, gy - 5.2]], ramp: S.metal, tone: 1, shade: 0.4, gloss: 0.4 });
          if (night) glow.push(glowAt(hx, gy, 70, glowC, 0.5));
          tops.push({ pts: arc(hx, gy, 5.8, 6, 200, 340, 6), thick: 1.6, drips: 0 });
        }
        nm = q.style === 'twin' ? 'Twin globe lamp' : 'Globe lamp';
      } else if (q.style === 'lantern') {
        add({ name: 'Crook', type: 'path', pts: tube(smoothLine([[0, -H + 6], [2, -H + 1], [8, -H], [11, -H + 3]], 3), 1), ...M.metal(S.metal, 1.1) });
        const lx = 11;
        const ly = -H + 12;
        add({ name: 'Lantern hook', type: 'line', pts: [[lx, -H + 3], [lx, ly - 7]], ramp: S.metal, tone: 1.8, w: 0.8 });
        add({ name: 'Lantern roof', type: 'path', pts: [[lx - 5, ly - 5], [lx, ly - 9], [lx + 5, ly - 5]], sharp: [0, 2], ...M.metal(S.metal, 0.95), cast: 0.3 });
        add({ name: 'Lantern glass', type: 'path', soft: false, pts: rrect(lx - 3.6, ly - 5, lx + 3.6, ly + 4, 1), ramp: lit, tone: glassT, shade: night ? 0.1 : 0.35, rim: 0.6, gloss: 0.6, outline: !night });
        for (const sx of [-1, 1]) add({ name: 'Lantern frame', type: 'line', pts: [[lx + sx * 3.6, ly - 5], [lx + sx * 3.6, ly + 4]], ramp: S.metal, tone: 1.2, w: 1 });
        add({ name: 'Lantern base', type: 'path', soft: false, pts: rrect(lx - 4.6, ly + 3.6, lx + 4.6, ly + 5.8, 0.8), ...M.metal(S.metal, 1) });
        if (night) glow.push(glowAt(lx, ly, 64, glowC, 0.5, 0.1));
        tops.push({ pts: [[lx - 5, ly - 5], [lx, ly - 9], [lx + 5, ly - 5]], thick: 1.6, drips: 0 });
        nm = 'Lantern post';
      } else if (q.style === 'mushroom') {
        add({ name: 'Cap', type: 'path', pts: [[-12, -H + 12], [-10, -H + 4], [-4, -H], [4, -H], [10, -H + 4], [12, -H + 12], [0, -H + 10]], ramp: S.trim, tone: 0.9, shade: 0.55, rim: 0.5, gloss: 0.35, cast: 0.35 });
        for (const [dx, dy, rr] of [[-6, 4, 1.8], [3, 2.5, 2.2], [8, 7, 1.4]]) add({ name: 'Cap spot', type: 'ellipse', e: { cx: dx, cy: -H + dy, rx: rr * 1.3, ry: rr }, ramp: 'cream', tone: 0.3, shade: 0.2, outline: false });
        add({ name: 'Glow ring', type: 'ellipse', e: { cx: 0, cy: -H + 12, rx: 9, ry: 2.4 }, ramp: lit, tone: glassT, shade: 0.2, gloss: 0.5, outline: !night });
        if (night) glow.push(glowAt(0, -H + 14, 60, glowC, 0.45));
        for (const yy of [-H * 0.55, -H * 0.3]) add({ name: 'Stem ring', type: 'path', soft: false, pts: rrect(-2.6, yy - 1, 2.6, yy + 1, 0.8), ramp: S.gold ?? 'brass', tone: 0.9, shade: 0.4, gloss: 0.5 });
        for (let i = 0; i < 4; i++) add({ name: 'Grass blade', type: 'path', pts: leafPts(-8 + i * 5 + (i > 1 ? 6 : 0), 0, 6 + (i % 2) * 2, 1.3, -90 + (i - 1.5) * 18, 0.3), ramp: S.leaf, tone: 1.1, shade: 0.5, rim: 0.3 });
        tops.push({ pts: [[-12, -H + 12], [-10, -H + 4], [-4, -H], [4, -H], [10, -H + 4], [12, -H + 12]], thick: 2.2 });
        nm = 'Toadstool lamp';
      } else if (q.style === 'bulbs') {
        add({ name: 'Cross bar', type: 'path', soft: false, pts: rrect(-12, -H + 4, 12, -H + 6.4, 1), ...M.metal(S.metal, 1.1) });
        for (const sx of [-1, 1]) bulbs(add, { pts: sagLine([sx * 11.5, -H + 6.4], [sx * 3, -H + 30], 2, 6), n: 4, ramp: S.bulb, night, glow, colours: S.bulbCols, glowC, r0: 1.3, k: 0.25 });
        add({ name: 'Top star', type: 'path', pts: starPts(0, -H - 1, 4.6, 0.5), ramp: S.gold ?? 'butter', tone: night ? 0.3 : 0.85, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.3 });
        if (night) glow.push(glowAt(0, -H - 1, 34, glowC, 0.35));
        tops.push({ pts: [[-12, -H + 4], [12, -H + 4]], thick: 1.4, drips: 0 });
        nm = 'Bulb pole';
      } else if (q.style === 'torch') {
        for (let y = -18; y > -H + 14; y -= 11) add({ name: 'Bamboo node', type: 'path', soft: false, pts: rrect(-1.9, y - 0.8, 1.9, y + 0.8, 0.6), ...M.wood(S.wood, r, 0.8), outline: false });
        add({ name: 'Rope wrap', type: 'path', soft: false, pts: rrect(-2.6, -H + 14, 2.6, -H + 18, 1), ramp: 'paper', tone: 1, shade: 0.4, texture: 'weave', seed: 3 });
        add({ name: 'Torch cup', type: 'path', pts: [[-4.6, -H + 8], [4.6, -H + 8], [3, -H + 14], [-3, -H + 14]], sharp: [0, 1], ...M.wood(S.wood, r, 1.2), texture: 'weave' });
        add({ name: 'Flame', type: 'path', pts: [[-3.6, -H + 8], [-3.2, -H + 3], [-0.6, -H - 3], [0.5, -H - 6.5], [1.6, -H - 2], [3.6, -H + 3], [3.6, -H + 8]], sharp: [3], ramp: 'peach', tone: night ? 0.3 : 0.6, shade: 0.3, gloss: 0.3, outline: false });
        add({ name: 'Flame heart', type: 'path', pts: [[-1.8, -H + 8], [-1.2, -H + 3.6], [0.4, -H + 0.5], [1.8, -H + 4], [1.8, -H + 8]], ramp: 'butter', tone: 0.1, shade: 0.1, outline: false });
        if (night) glow.push(glowAt(0, -H + 2, 66, '#ffb868', 0.5, 0.25));
        nm = 'Torch';
      }
      if (k.winter) for (const t of tops) snowCap(add, k.rv, t.pts, { thick: t.thick, ramp: S.snow, drips: t.drips ?? 0 });
      return { name: nm, tags: [q.style], glow, moves: { kind: q.style === 'torch' ? 'flicker' : 'glow', amount: q.style === 'torch' ? 0.22 : 0.12, at: 'night' }, contact: { w: 14, a: 0.3 } };
    },
  });
}

// ---------- bins ----------
export function binFamily(S, { id = 'bin', name = 'Bin', cat = 'Street things', styles = ['slats', 'dome', 'trio'], tags = [], outdoor = true }) {
  return family({
    theme: S.theme, id, name, cat, tags: ['bin', 'tidy', ...tags], main: S.paint, accent: S.trim, seasons: outdoor ? ['winter'] : [],
    spec: { style: styles },
    draw(k) {
      const { q, r, add } = k;
      let tops = [];
      let nm = name;
      if (q.style === 'slats' || q.style === 'dome') {
        const body = add({ name: 'Bin body', type: 'path', pts: [[-8.5, -26], [-9.5, -14], [-8.5, -1], [8.5, -1], [9.5, -14], [8.5, -26]], sharp: [0, 5], ...(q.style === 'slats' ? M.wood(S.wood, r, 1) : M.paint(S.paint, 0.95)), cast: 0.3 });
        if (q.style === 'slats') for (let i = 1; i < 5; i++) add({ name: 'Slat gap', type: 'line', pts: [[-9 + i * 3.6, -25], [-9.4 + i * 3.75, -2]], ramp: S.wood, tone: 2.4, w: 0.7, clip: body.id });
        for (const yy of [-22, -6]) add({ name: 'Hoop', type: 'path', soft: false, pts: rect(-11, yy - 1.3, 11, yy + 1.3), ...M.metal(S.metal, 1.1), outline: false, clip: body.id });
        add({ name: 'Foot', type: 'path', soft: false, pts: rrect(-8, -2, 8, 0, 0.8), ...M.metal(S.metal, 1.5) });
        if (q.style === 'dome') {
          add({ name: 'Lid', type: 'path', pts: [...arc(0, -26, 10.5, 9, 180, 360, 10), [10.5, -25], [-10.5, -25]], ...M.paint(S.trim, 0.9), gloss: 0.35, cast: 0.4 });
          add({ name: 'Lid slot', type: 'path', soft: false, pts: rrect(-5, -31, 5, -28.4, 1.2), ramp: S.trim, tone: 2.8, flat: true, outline: false });
          add({ name: 'Lid knob', type: 'ellipse', e: { cx: 0, cy: -35.6, rx: 2, ry: 1.8 }, ramp: S.gold ?? 'brass', tone: 0.8, gloss: 0.6, shade: 0.3 });
          icon(add, S.icons[1] ?? 'heart', 0, -14, 7, { ramp: S.trim, ramp3: S.gold ?? 'butter' });
          tops = [{ pts: arc(0, -26, 10.5, 9, 190, 350, 8), thick: 2.2, drips: 0 }];
          nm = 'Domed bin';
        } else {
          add({ name: 'Rim', type: 'path', soft: false, pts: rrect(-9.6, -28, 9.6, -25.4, 1.2), ...M.metal(S.metal, 1) });
          add({ name: 'Inside', type: 'ellipse', e: { cx: 0, cy: -27.2, rx: 8, ry: 1.1 }, ramp: S.wood, tone: 3, flat: true, outline: false });
          tops = [{ pts: [[-9.6, -28], [9.6, -28]], thick: 2.2, drips: 0 }];
          nm = 'Slatted bin';
        }
      } else if (q.style === 'trio') {
        const cols = [S.cloth[0], S.cloth[1], S.trim];
        const ics = ['leaf', 'drop', 'star'];
        for (let i = 0; i < 3; i++) {
          const cx = (i - 1) * 13;
          add({ name: 'Recycling bin', type: 'path', soft: false, pts: [[cx - 6, -24], [cx + 6, -24], [cx + 5.4, 0], [cx - 5.4, 0]], ...M.plastic(cols[i], 0.95), cast: 0.3 });
          add({ name: 'Bin lid', type: 'path', soft: false, pts: rrect(cx - 6.8, -27, cx + 6.8, -23.4, 1.4), ...M.plastic(cols[i], 1.3), cast: 0.35 });
          add({ name: 'Lid slot', type: 'path', soft: false, pts: rrect(cx - 3.6, -26, cx + 3.6, -24.6, 0.6), ramp: cols[i], tone: 3, flat: true, outline: false });
          icon(add, ics[i], cx, -13, 7, { ramp: 'cream' });
          tops.push({ pts: [[cx - 6.8, -27], [cx + 6.8, -27]], thick: 1.8, drips: 0 });
        }
        nm = 'Recycling bins';
      } else if (q.style === 'rocket') {
        const body = add({ name: 'Rocket body', type: 'path', pts: [[0, -46], [-6, -36], [-8.5, -22], [-8, -6], [8, -6], [8.5, -22], [6, -36]], sharp: [0], ...M.paint(S.paint2 ?? S.paint, 0.9), gloss: 0.35, cast: 0.3 });
        add({ name: 'Nose', type: 'path', soft: false, pts: rect(-10, -48, 10, -36), ramp: S.trim, tone: 0.9, shade: 0.4, outline: false, clip: body.id });
        for (const sx of [-1, 1]) add({ name: 'Fin', type: 'path', pts: [[sx * 7.6, -20], [sx * 13, -8], [sx * 12.6, 0], [sx * 7.8, -5]], sharp: [2], ...M.paint(S.trim, 0.95), cast: 0.35 });
        add({ name: 'Porthole', type: 'ellipse', e: { cx: 0, cy: -30, rx: 4, ry: 4 }, ramp: S.metal, tone: 0.9, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.3 });
        add({ name: 'Porthole glass', type: 'ellipse', e: { cx: 0, cy: -30, rx: 2.8, ry: 2.8 }, ...M.glass(S.glass, 0.6) });
        add({ name: 'Mouth slot', type: 'path', soft: false, pts: rrect(-5, -19, 5, -15.5, 1.4), ramp: S.paint2 ?? S.paint, tone: 3, flat: true, outline: false });
        add({ name: 'Belly stripe', type: 'path', soft: false, pts: rect(-10, -12, 10, -9.6), ramp: S.trim, tone: 0.9, shade: 0.3, outline: false, clip: body.id });
        for (const sx of [-1, 1]) add({ name: 'Rivet', type: 'ellipse', e: { cx: sx * 4.2, cy: -24.5, rx: 0.8, ry: 0.8 }, ramp: S.metal, tone: 0.7, gloss: 0.6, shade: 0.3, outline: false });
        add({ name: 'Base', type: 'path', soft: false, pts: rrect(-7.5, -6.5, 7.5, 0, 1.2), ...M.metal(S.metal, 1.3) });
        add({ name: 'Exhaust puff', type: 'path', pts: unionPts([{ x: -4, y: -2, r: 2.6 }, { x: 0, y: -1.4, r: 3 }, { x: 4, y: -2, r: 2.6 }], 20, 0), ramp: 'cream', tone: 0.3, shade: 0.4, rim: 0.4 });
        tops = [{ pts: [[-6, -36], [0, -46], [6, -36]], thick: 1.6, drips: 0 }];
        nm = 'Rocket bin';
      } else if (q.style === 'barrel') {
        const b = add({ name: 'Barrel bin', type: 'path', pts: [[-8, -26], [-10, -13], [-8, 0], [8, 0], [10, -13], [8, -26]], sharp: [0, 5], ...M.wood(S.wood, r, 1), cast: 0.3 });
        for (const yy of [-21, -5]) add({ name: 'Hoop', type: 'path', soft: false, pts: rect(-11, yy - 1.2, 11, yy + 1.2), ...M.metal(S.metal, 1.2), outline: false, clip: b.id });
        for (const x of [-4.4, 0, 4.4]) add({ name: 'Stave', type: 'line', pts: [[x, -25], [x * 1.2, -13], [x, -1]], ramp: S.wood, tone: 2.2, w: 0.6, clip: b.id });
        add({ name: 'Lid', type: 'path', soft: false, pts: rrect(-9, -28.6, 9, -25.4, 1.4), ...M.wood(S.wood, r, 0.8), cast: 0.35 });
        add({ name: 'Rope handle', type: 'path', pts: tube(arc(0, -28.6, 4, 3.4, 180, 360, 8), 0.8), ramp: 'paper', tone: 1.2, shade: 0.4, texture: 'weave', seed: 2 });
        add({ name: 'Plaque', type: 'ellipse', e: { cx: 0, cy: -13, rx: 4.6, ry: 4 }, ...M.paint('cream', 0.5), cast: 0.3 });
        icon(add, S.icons[1] ?? 'leaf', 0, -13, 5.4, { ramp: S.trim });
        tops = [{ pts: [[-9, -28.6], [9, -28.6]], thick: 2, drips: 0 }];
        nm = 'Barrel bin';
      }
      if (k.winter) for (const t of tops) snowCap(add, k.rv, t.pts, { thick: t.thick, ramp: S.snow, drips: t.drips ?? 0 });
      return { name: nm, tags: [q.style], moves: { kind: 'breakable', pieces: 4 }, contact: { w: q.style === 'trio' ? 40 : 22, a: 0.3 } };
    },
  });
}

// ---------- planters, topiary and trees ----------
export function planterFamily(S, { id = 'planter', name = 'Planter', cat = 'Plants', styles = ['ball', 'cone', 'twin', 'flowers'], pots = ['box', 'urn', 'tub'], tags = [] }) {
  return family({
    theme: S.theme, id, name, cat, tags: ['plant', 'planter', ...tags], main: S.paint2 ?? S.paint, accent: S.leaf, seasons: ['spring', 'summer', 'autumn', 'winter'],
    spec: { style: styles, pot: pots, w: [20, 30] },
    draw(k) {
      const { q, r, rv, add, season } = k;
      const W = Math.round(q.w);
      const hw = W / 2;
      const potH = q.pot === 'urn' ? 15 : 12;
      if (q.pot === 'box') {
        add({ name: 'Planter box', type: 'path', soft: false, pts: rrect(-hw, -potH, hw, 0, 1.6), ...M.wood(S.wood, r, 1), cast: 0.3 });
        add({ name: 'Box rim', type: 'path', soft: false, pts: rrect(-hw - 1.4, -potH - 2.6, hw + 1.4, -potH + 0.4, 1), ...M.wood(S.wood, r, 0.8), cast: 0.4 });
        add({ name: 'Painted band', type: 'path', soft: false, pts: rrect(-hw + 2, -potH * 0.62, hw - 2, -potH * 0.38, 0.8), ramp: S.trim, tone: 0.9, shade: 0.4, outline: false });
      } else if (q.pot === 'urn') {
        add({ name: 'Urn', type: 'path', pts: sym([[0, -potH], [-hw * 0.82, -potH], [-hw * 0.7, -potH * 0.6], [-hw * 0.42, -potH * 0.25], [-hw * 0.34, -2.5], [-hw * 0.55, 0], [0, 0]]), ...M.stone(S.stone, r, 0.85), gloss: 0.15, cast: 0.3 });
        add({ name: 'Urn lip', type: 'path', soft: false, pts: rrect(-hw * 0.9, -potH - 2.4, hw * 0.9, -potH + 0.6, 1.1), ...M.stone(S.stone, r, 0.7), cast: 0.4 });
      } else {
        add({ name: 'Tub', type: 'path', soft: false, pts: [[-hw, -potH], [hw, -potH], [hw * 0.8, 0], [-hw * 0.8, 0]], ...M.plastic(S.paint, 0.95), cast: 0.3 });
        add({ name: 'Tub rim', type: 'path', soft: false, pts: rrect(-hw - 1.2, -potH - 2.4, hw + 1.2, -potH + 0.4, 1.1), ...M.plastic(S.paint, 0.75), cast: 0.4 });
        icon(add, S.icons[0], 0, -potH * 0.48, 6.4, { ramp: S.trim, ramp3: S.gold ?? 'butter' });
      }
      const top = -potH - 2.4;
      const leafR = S.leaf;
      add({ name: 'Soil', type: 'ellipse', e: { cx: 0, cy: top + 0.6, rx: hw * 0.8, ry: 1.3 }, ramp: S.bark ?? S.wood, tone: 2.6, flat: true, outline: false });
      let nm = name;
      if (q.style === 'ball') {
        add({ name: 'Trunk', type: 'path', soft: false, pts: rrect(-1.2, top - 12, 1.2, top + 1, 0.6), ...M.wood(S.bark ?? S.wood, r, 1.4) });
        add({ name: 'Bow', type: 'path', pts: [[0, top - 5], [-4.4, top - 7.6], [-4.6, top - 2.6], [0, top - 4.4], [4.6, top - 2.6], [4.4, top - 7.6]], ramp: S.trim, tone: 0.85, shade: 0.4, rim: 0.4, gloss: 0.3, cast: 0.3 });
        add({ name: 'Bow tail', type: 'path', pts: [[-0.6, top - 4.6], [-2.4, top + 0.6], [-1, top + 0.2], [0.6, top - 4.4]], ramp: S.trim, tone: 1.05, shade: 0.4 });
        leafBall(add, r, rv, { x: 0, y: top - 20, rx: hw * 1.05, ry: hw * 1.0, leaf: leafR, season, autumn: S.autumn, snow: S.snow, blossom: S.blossom ?? 'rose' });
        nm = 'Topiary ball';
      } else if (q.style === 'twin') {
        add({ name: 'Trunk', type: 'path', soft: false, pts: rrect(-1.1, top - 30, 1.1, top + 1, 0.6), ...M.wood(S.bark ?? S.wood, r, 1.4) });
        leafBall(add, r, rv, { x: 0, y: top - 11, rx: hw * 0.85, ry: hw * 0.72, leaf: leafR, season, autumn: S.autumn, snow: S.snow, blossom: S.blossom ?? 'rose', lumps: 4 });
        leafBall(add, r, rv, { x: 0, y: top - 32, rx: hw * 0.66, ry: hw * 0.6, leaf: leafR, season, autumn: S.autumn, snow: S.snow, blossom: S.blossom ?? 'rose', lumps: 4 });
        nm = 'Two-ball topiary';
      } else if (q.style === 'cone') {
        const h = W * 1.7;
        const ramp = season === 'autumn' ? S.autumn : leafR;
        const cone = add({ name: 'Topiary cone', type: 'path', pts: [[0, top - h], [-hw * 0.38, top - h * 0.66], [-hw * 0.8, top - h * 0.22], [-hw * 0.85, top - 1], [hw * 0.85, top - 1], [hw * 0.8, top - h * 0.22], [hw * 0.38, top - h * 0.66]], ramp, tone: 1.15, shade: 0.6, rim: 0.5, texture: 'leaves', seed: r.int(1, 99), cast: 0.3 });
        add({ name: 'Spiral', type: 'line', pts: Array.from({ length: 22 }, (_, i) => { const t = i / 21; return [Math.sin(t * Math.PI * 5) * hw * 0.8 * (1 - t * 0.7), top - 2 - t * h * 0.9]; }), ramp, tone: 2.2, w: 1.1, alpha: 0.7, clip: cone.id });
        add({ name: 'Leaf clump', type: 'ellipse', e: { cx: -hw * 0.3, cy: top - h * 0.32, rx: hw * 0.32, ry: h * 0.14 }, ramp, tone: 0.75, shade: 0.3, rim: 0.4, texture: 'leaves', seed: r.int(1, 99), outline: false, clip: cone.id });
        add({ name: 'Leaf clump', type: 'ellipse', e: { cx: -hw * 0.12, cy: top - h * 0.66, rx: hw * 0.2, ry: h * 0.1 }, ramp, tone: 0.7, shade: 0.3, rim: 0.4, texture: 'leaves', seed: r.int(1, 99), outline: false, clip: cone.id });
        add({ name: 'Top ball', type: 'ellipse', e: { cx: 0, cy: top - h - 2.6, rx: 3, ry: 3 }, ramp: S.gold ?? 'butter', tone: 0.7, shade: 0.4, rim: 0.4, gloss: 0.55, cast: 0.3 });
        if (season === 'winter') snowCap(add, rv, [[-hw * 0.6, top - h * 0.45], [0, top - h], [hw * 0.6, top - h * 0.45]], { thick: 2.4, ramp: S.snow, drips: 0 });
        if (season === 'spring') for (let i = 0; i < 4; i++) icon(add, 'flower', rv.range(-hw * 0.5, hw * 0.5) * (1 - i * 0.18), top - h * (0.2 + i * 0.18), 3.6, { ramp: S.blossom ?? 'rose' });
        nm = 'Topiary cone';
      } else {
        const ramp = season === 'autumn' ? S.autumn : leafR;
        for (let i = 0; i < 7; i++) add({ name: 'Leaf', type: 'path', pts: leafPts((i - 3) * hw * 0.24, top + 0.5, r.range(9, 13), 2.6, -90 + (i - 3) * 20, (i - 3) * 0.3), ramp, tone: r.range(0.9, 1.4), shade: 0.5, rim: 0.35, cast: 0.2 });
        if (season !== 'winter' && season !== 'autumn') {
          const pal = S.flowers ?? ['rose', 'butter', S.trim];
          for (let i = 0; i < 5; i++) icon(add, 'flower', (i - 2) * hw * 0.36, top - 9 - (i % 2) * 4 - r.range(0, 2), season === 'spring' ? 5 : 6.2, { ramp: pal[i % pal.length], ramp3: 'butter' });
        }
        if (season === 'winter') snowCap(add, rv, [[-hw, top - 6], [0, top - 11], [hw, top - 6]], { thick: 2.6, ramp: S.snow, drips: 0 });
        if (season === 'autumn') leafLitter(add, rv, { x0: -hw, x1: hw, n: 3, ramps: [S.autumn, 'butter'] });
        nm = 'Flower planter';
      }
      return { name: nm, tags: [q.style, q.pot], contact: { w: W + 6, a: 0.3 }, moves: q.style === 'flowers' ? { kind: 'bend', amount: 0.3 } : undefined };
    },
  });
}
// A park tree: round crown (lollipop), cloud crown, a palm or a pine; with its seasons.
export function treeFamily(S, { id = 'tree', name = 'Tree', cat = 'Plants', styles = ['round', 'cloud', 'palm', 'pine'], tags = [] }) {
  return family({
    theme: S.theme, id, name, cat, tags: ['tree', 'plant', ...tags], main: S.leaf, accent: S.bark ?? S.wood, seasons: ['spring', 'summer', 'autumn', 'winter'],
    spec: { style: styles, h: [64, 92], lean: [-6, 6] },
    draw(k) {
      const { q, r, rv, add, season } = k;
      const H = Math.round(q.h);
      const bark = S.bark ?? S.wood;
      let nm = name;
      if (q.style === 'palm') {
        const lean = q.lean * 2;
        const trunkLine = smoothLine([[0, 0], [lean * 0.3, -H * 0.4], [lean, -H * 0.85]], 6);
        const tr = add({ name: 'Palm trunk', type: 'path', pts: tube(trunkLine, 4.2, 2.6, { round0: false }), ...M.wood(bark, r, 1.1), texture: 'scales', cast: 0.2 });
        void tr;
        const cx = lean;
        const cy = -H * 0.86;
        const ramp = season === 'autumn' ? S.autumn : S.palm ?? S.leaf;
        const fronds = [];
        for (let i = 0; i < 8; i++) {
          const a = -170 + i * (160 / 7) + r.range(-6, 6);
          const len = r.range(22, 30);
          const tip = [cx + Math.cos(a * DEG) * len, cy + Math.sin(a * DEG) * len * 0.55 + (Math.abs(a + 90) > 50 ? 10 : 2)];
          const mid = [cx + Math.cos(a * DEG) * len * 0.5, cy + Math.sin(a * DEG) * len * 0.5 - 6];
          const f = add({ name: 'Frond', type: 'path', pts: tube(smoothLine([[cx, cy], mid, tip], 3), 4.2, 0.6), ramp, tone: r.range(0.85, 1.3), shade: 0.55, rim: 0.45, texture: 'leaves', seed: r.int(1, 99), cast: 0.3 });
          fronds.push(f.id);
          add({ name: 'Frond rib', type: 'line', pts: smoothLine([[cx, cy], mid, tip], 3), ramp, tone: 2.2, w: 0.6, clip: f.id });
        }
        add({ name: 'Coconuts', type: 'path', pts: unionPts([{ x: cx - 2.6, y: cy + 3, r: 2.6 }, { x: cx + 2.4, y: cy + 3.4, r: 2.6 }, { x: cx, y: cy + 5.6, r: 2.4 }], 18), ramp: bark, tone: 1.6, shade: 0.5, gloss: 0.3, cast: 0.3 });
        if (season === 'winter') snowCap(add, rv, [[cx - 18, cy + 4], [cx - 8, cy - 8], [cx + 8, cy - 8], [cx + 18, cy + 4]], { thick: 2.4, ramp: S.snow, drips: 0 });
        if (season === 'spring') springTuft(add, rv, { x: 4, leaf: S.leaf, petal: S.blossom ?? 'rose' });
        nm = 'Palm tree';
        return { name: nm, tags: ['palm'], contact: { w: 24, a: 0.3 }, moves: { kind: 'sway', amount: 0.2, parts: fronds } };
      }
      if (q.style === 'pine') {
        add({ name: 'Trunk', type: 'path', soft: false, pts: [[-2.6, 0], [-1.8, -H * 0.3], [1.8, -H * 0.3], [2.6, 0]], ...M.wood(bark, r, 1.3) });
        const tiers = 4;
        const ramp = S.pine ?? S.leaf;
        for (let i = 0; i < tiers; i++) {
          const u = i / tiers;
          const w = (1 - u * 0.62) * H * 0.33;
          const yb = -H * (0.18 + u * 0.2);
          const yt = yb - H * 0.34;
          add({ name: 'Pine tier', type: 'path', pts: [[-w, yb], [-w * 0.55, yb - (yb - yt) * 0.35], [0, yt], [w * 0.55, yb - (yb - yt) * 0.35], [w, yb], [w * 0.5, yb + 2.2], [0, yb + 0.6], [-w * 0.5, yb + 2.2]], sharp: [0, 2, 4], ramp, tone: 1.1 + u * 0.1 - (i % 2) * 0.12, shade: 0.6, rim: 0.45, texture: 'leaves', seed: r.int(1, 99), cast: 0.35 });
          if (season === 'winter') snowCap(add, rv, [[-w * 0.85, yb - 1], [0, yt], [w * 0.85, yb - 1]], { thick: 2, ramp: S.snow, drips: 1 });
        }
        if (season === 'autumn') leafLitter(add, rv, { x0: -10, x1: 10, n: 3, ramps: [S.autumn, 'butter'] });
        if (season === 'spring') springTuft(add, rv, { x: -6, leaf: S.leaf, petal: S.blossom ?? 'rose' });
        nm = 'Pine tree';
        return { name: nm, tags: ['pine'], contact: { w: H * 0.5, a: 0.3 }, moves: { kind: 'sway', amount: 0.12 } };
      }
      // a broadleaf: trunk with two branches, a round or cloud crown
      const tr = smoothLine([[0, 0], [q.lean * 0.4, -H * 0.3], [q.lean, -H * 0.55]], 4);
      add({ name: 'Trunk', type: 'path', pts: tube(tr, 3.4, 2, { round0: false }), ...M.wood(bark, r, 1.1), cast: 0.2 });
      add({ name: 'Root', type: 'path', pts: [[-5.5, 0], [-3, -3.4], [-1.6, -1]], ...M.wood(bark, r, 1.25) });
      add({ name: 'Root', type: 'path', pts: [[5.5, 0], [3, -3.6], [1.8, -1]], ...M.wood(bark, r, 1.3) });
      for (let i = 0; i < 4; i++) add({ name: 'Grass blade', type: 'path', pts: leafPts(-7 + i * 1.6, 0, 5 + (i % 2) * 2, 1.2, -90 + (i - 1.5) * 22, 0.3), ramp: S.leaf, tone: 1.1 + (i % 2) * 0.2, shade: 0.5, rim: 0.3 });
      for (const sx of [-1, 1]) add({ name: 'Branch', type: 'path', pts: tube(smoothLine([[q.lean * 0.6, -H * 0.42], [q.lean + sx * 6, -H * 0.55], [q.lean + sx * 9, -H * 0.66]], 3), 1.3, 0.7), ...M.wood(bark, r, 1.2) });
      const cy = -H * 0.7;
      const rx = q.style === 'cloud' ? H * 0.36 : H * 0.3;
      const ry = q.style === 'cloud' ? H * 0.24 : H * 0.28;
      if (season === 'winter' && !S.evergreen) {
        // bare branches with a little snow, a few twigs
        for (let i = 0; i < 6; i++) {
          const a = (-150 + i * 24) * DEG;
          const tw = smoothLine([[q.lean, cy + 6], [q.lean + Math.cos(a) * rx * 0.5, cy + Math.sin(a) * ry * 0.5], [q.lean + Math.cos(a) * rx * 0.9, cy + Math.sin(a) * ry * 0.9]], 3);
          add({ name: 'Bare branch', type: 'path', pts: tube(tw, 1.2, 0.5), ...M.wood(bark, r, 1.2) });
          add({ name: 'Snow on a branch', type: 'path', pts: tube(tw.slice(2).map(([x, y]) => [x, y - 1.1]), 0.9, 0.4), ramp: S.snow, tone: 0.15, shade: 0.3, rim: 0.5 });
        }
      } else {
        const crown = leafBall(add, r, rv, { x: q.lean, y: cy, rx, ry, leaf: S.leaf, season, autumn: S.autumn, snow: S.snow, blossom: S.blossom ?? 'rose', lumps: q.style === 'cloud' ? 6 : 5 });
        void crown;
        if (season === 'summer') for (let i = 0; i < 3; i++) add({ name: 'Fruit', type: 'ellipse', e: { cx: q.lean + rv.range(-rx * 0.6, rx * 0.6), cy: cy + rv.range(-ry * 0.2, ry * 0.5), rx: 2, ry: 2 }, ramp: S.fruit ?? 'coral', tone: 0.9, shade: 0.4, gloss: 0.6, cast: 0.3 });
      }
      if (season === 'autumn') leafLitter(add, rv, { x0: -12, x1: 12, n: 4, ramps: [S.autumn, 'butter', 'coral'] });
      if (season === 'spring') springTuft(add, rv, { x: 6, leaf: S.leaf, petal: S.blossom ?? 'rose' });
      nm = q.style === 'cloud' ? 'Cloud tree' : 'Round tree';
      return { name: nm, tags: [q.style], contact: { w: rx * 1.4, a: 0.28 }, moves: { kind: 'sway', amount: 0.15 } };
    },
  });
}

// ---------- fences and rails ----------
export function fenceFamily(S, { id = 'fence', name = 'Fence', cat = 'Fences', styles = ['queue', 'picket', 'rail', 'rope'], tags = [], outdoor = true }) {
  return family({
    theme: S.theme, id, name, cat, tags: ['fence', 'edge', ...tags], main: S.wood, accent: S.metal, seasons: outdoor ? ['winter'] : [],
    spec: { style: styles, w: [44, 64] },
    draw(k) {
      const { q, r, add } = k;
      const W = Math.round(q.w);
      const hw = W / 2;
      let tops = [];
      let nm = name;
      if (q.style === 'queue') {
        for (const x of [-hw + 3, 0, hw - 3]) {
          add({ name: 'Stanchion foot', type: 'ellipse', e: { cx: x, cy: -1.2, rx: 5, ry: 1.8 }, ...M.metal(S.gold ?? 'brass', 1.1), cast: 0.2 });
          post(add, r, { x, y0: -1.5, y1: -26, w: 2.6, ramp: S.gold ?? 'brass', cap: 'ball', gloss: 0.55 });
        }
        for (const [a, b] of [[-hw + 3, 0], [0, hw - 3]]) {
          add({ name: 'Rope', type: 'path', pts: tube(sagLine([a + 1.5, -23], [b - 1.5, -23], 5, 10), 1.3), ramp: S.rope ?? S.cloth[0], tone: 0.9, shade: 0.5, rim: 0.45, gloss: 0.3, texture: 'folds', seed: r.int(1, 99), cast: 0.3 });
        }
        nm = 'Queue ropes';
      } else if (q.style === 'picket' || q.style === 'rail' || q.style === 'log') {
        const n = Math.round(W / (q.style === 'picket' ? 6 : 15));
        const railRamp = q.style === 'log' ? S.bark ?? S.wood : S.wood;
        for (const yy of q.style === 'picket' ? [-8, -19] : [-9, -20]) add({ name: 'Rail', type: 'path', soft: false, pts: rrect(-hw, yy - 1.6, hw, yy + 1.6, q.style === 'log' ? 1.6 : 0.6), ...M.wood(railRamp, r, 1.25), cast: 0.25 });
        for (let i = 0; i <= n; i++) {
          const x = -hw + 2 + ((W - 4) * i) / n;
          if (q.style === 'picket') add({ name: 'Picket', type: 'path', pts: [[x - 2, 0], [x - 2, -22], [x, -25.5], [x + 2, -22], [x + 2, 0]], sharp: [0, 4], ramp: S.fence ?? 'cream', tone: 0.6, shade: 0.55, rim: 0.4, texture: 'grain', seed: i + 1, cast: 0.35 });
          else add({ name: 'Post', type: 'path', soft: false, pts: rrect(x - 2.2, -26, x + 2.2, 0, q.style === 'log' ? 2 : 0.8), ...M.wood(railRamp, r, 1), cast: 0.35 });
          if (q.style === 'log') for (const yy of [-9, -20]) add({ name: 'Rope lashing', type: 'path', soft: false, pts: rrect(x - 2.8, yy - 1.8, x + 2.8, yy + 1.8, 0.8), ramp: 'paper', tone: 1.1, shade: 0.4, texture: 'weave', seed: i + 2 });
          if (q.style !== 'picket') tops.push({ pts: [[x - 2.2, -26], [x + 2.2, -26]], thick: 1.6, drips: 0 });
          else tops.push({ pts: [[x - 2, -22], [x, -25.5], [x + 2, -22]], thick: 1.3, drips: 0 });
        }
        tops.push({ pts: [[-hw, q.style === 'picket' ? -20.6 : -21.6], [hw, q.style === 'picket' ? -20.6 : -21.6]], thick: 1.2, drips: 0 });
        nm = q.style === 'picket' ? 'Picket fence' : q.style === 'log' ? 'Log fence' : 'Post and rail fence';
      } else if (q.style === 'rope') {
        for (const x of [-hw + 2, hw - 2]) post(add, r, { x, y0: 0, y1: -22, w: 4.4, ramp: S.wood, wood: true, cap: 'flat', capRamp: S.wood, tone: 1.1 });
        add({ name: 'Rope', type: 'path', pts: tube(sagLine([-hw + 4, -18], [hw - 4, -18], 6, 14), 1.1), ramp: 'paper', tone: 1, shade: 0.5, rim: 0.4, texture: 'weave', seed: 3, cast: 0.3 });
        add({ name: 'Rope', type: 'path', pts: tube(sagLine([-hw + 4, -9], [hw - 4, -9], 4, 14), 1.1), ramp: 'paper', tone: 1.1, shade: 0.5, rim: 0.4, texture: 'weave', seed: 4, cast: 0.3 });
        for (const x of [-hw + 4.4, hw - 4.4]) for (const y of [-18, -9]) add({ name: 'Rope knot', type: 'ellipse', e: { cx: x, cy: y, rx: 1.8, ry: 1.6 }, ramp: 'paper', tone: 1.2, shade: 0.4, texture: 'weave', seed: 5 });
        for (const x of [-hw + 2, hw - 2]) add({ name: 'Foot stones', type: 'path', pts: [[x - 6, 0], [x - 5, -2.6], [x - 1, -3.4], [x + 3, -3], [x + 6, 0]], ...M.stone(S.stone, r, 1) });
        tops = [{ pts: [[-hw - 0.2, -22], [-hw + 4.2, -22]], thick: 1.6, drips: 0 }, { pts: [[hw - 4.2, -22], [hw + 0.2, -22]], thick: 1.6, drips: 0 }];
        nm = 'Rope fence';
      } else if (q.style === 'railing') {
        add({ name: 'Top rail', type: 'path', soft: false, pts: rrect(-hw, -27, hw, -23.5, 1.2), ...M.paint(S.paint2 ?? S.paint, 0.85), cast: 0.3 });
        add({ name: 'Bottom rail', type: 'path', soft: false, pts: rrect(-hw, -6, hw, -3.6, 1), ...M.paint(S.paint2 ?? S.paint, 1.1) });
        const n = Math.round(W / 5);
        for (let i = 0; i <= n; i++) add({ name: 'Baluster', type: 'path', soft: false, pts: rrect(-hw + 1 + ((W - 2) * i) / n - 0.9, -23.5, -hw + 1 + ((W - 2) * i) / n + 0.9, -6, 0.5), ...M.paint(S.paint2 ?? S.paint, 1.2) });
        for (const x of [-hw + 1.6, hw - 1.6]) post(add, r, { x, y0: 0, y1: -30, w: 4, ramp: S.paint2 ?? S.paint, cap: 'ball', capRamp: S.gold ?? 'brass' });
        tops = [{ pts: [[-hw, -27], [hw, -27]], thick: 1.6, drips: 0 }];
        nm = 'Railing';
      } else if (q.style === 'hedge') {
        const ramp = S.leaf;
        const hg = add({ name: 'Hedge', type: 'path', pts: [[-hw, 0], [-hw - 1, -14], [-hw + 2, -20], [-hw * 0.3, -21.5], [hw * 0.3, -21], [hw - 2, -20.5], [hw + 1, -14], [hw, 0]], ramp, tone: 1.15, shade: 0.6, rim: 0.5, texture: 'leaves', seed: r.int(1, 99), cast: 0.3 });
        add({ name: 'Hedge top light', type: 'path', pts: [[-hw + 1, -15], [-hw + 3, -19.6], [hw - 3, -20], [hw - 1, -15.5], [0, -16.5]], ramp, tone: 0.7, shade: 0.2, outline: false, texture: 'leaves', seed: r.int(1, 99), clip: hg.id });
        add({ name: 'Leaf clump', type: 'ellipse', e: { cx: -hw * 0.45, cy: -14, rx: hw * 0.32, ry: 5 }, ramp, tone: 0.8, shade: 0.3, rim: 0.4, texture: 'leaves', seed: r.int(1, 99), outline: false, clip: hg.id });
        add({ name: 'Edging', type: 'path', soft: false, pts: rrect(-hw - 1.5, -3, hw + 1.5, 0, 1), ...M.wood(S.wood, r, 1.1) });
        if (!k.winter) for (let i = 0; i < 3; i++) icon(add, 'flower', -hw * 0.6 + i * hw * 0.6, -12 + (i % 2) * 3.4, 5.2, { ramp: (S.flowers ?? ['rose', 'butter', 'lavender'])[i % 3] });
        tops = [{ pts: [[-hw - 1, -14], [-hw + 2, -20], [0, -21.3], [hw - 2, -20.5], [hw + 1, -14]], thick: 2.6 }];
        nm = 'Low hedge';
      } else if (q.style === 'panel') {
        // a wire panel (drawn as a filled mesh: never a tangle of thin lines)
        for (const x of [-hw + 1.5, hw - 1.5]) add({ name: 'Fence post', type: 'path', soft: false, pts: rrect(x - 1.6, -34, x + 1.6, 0, 0.8), ...M.metal(S.metal, 1.1) });
        add({ name: 'Top rail', type: 'path', soft: false, pts: rrect(-hw, -34, hw, -31.4, 1), ...M.metal(S.metal, 1) });
        add({ name: 'Mesh', type: 'path', soft: false, pts: rect(-hw + 3, -31.4, hw - 3, -1), ramp: S.metal, tone: 1.3, shade: 0.3, alpha: 0.6, texture: 'weave', seed: 2, outline: false });
        add({ name: 'Bottom rail', type: 'path', soft: false, pts: rrect(-hw, -3, hw, -1, 0.8), ...M.metal(S.metal, 1.2) });
        for (const x of [-hw + 1.5, hw - 1.5]) add({ name: 'Post cap', type: 'ellipse', e: { cx: x, cy: -35, rx: 2.4, ry: 1.8 }, ramp: S.trim, tone: 0.9, shade: 0.4, gloss: 0.5 });
        const pl = add({ name: 'Plaque', type: 'path', soft: false, pts: rrect(-7, -24, 7, -14, 1.6), ...M.paint(S.paint2 ?? S.trim, 0.8), cast: 0.35 });
        void pl;
        icon(add, S.icons[0], 0, -19, 7, { ramp: 'cream', tone: 0.25 });
        tops = [{ pts: [[-hw, -34], [hw, -34]], thick: 1.4, drips: 0 }];
        nm = 'Mesh fence';
      }
      if (outdoor && k.winter) for (const t of tops) snowCap(add, k.rv, t.pts, { thick: t.thick, ramp: S.snow, drips: t.drips ?? 1 });
      return { name: nm, tags: [q.style], contact: { w: W, a: 0.22 } };
    },
  });
}

// ---------- signs ----------
// Signs that say it without words: arrow signposts with icons, A-frame boards, map boards, a height check.
export function signFamily(S, { id = 'sign', name = 'Sign', cat = 'Signs', styles = ['arrows', 'aframe', 'map', 'height'], tags = [], outdoor = true, mapDraw = null }) {
  return family({
    theme: S.theme, id, name, cat, tags: ['sign', ...tags], main: S.wood, accent: S.trim, seasons: outdoor ? ['autumn', 'winter'] : [],
    spec: { style: styles, h: [40, 52] },
    draw(k) {
      const { q, r, add } = k;
      const H = Math.round(q.h);
      let tops = [];
      let nm = name;
      if (q.style === 'arrows') {
        post(add, r, { x: 0, y0: 0, y1: -H - 4, w: 4, ramp: S.wood, wood: true, cap: 'ball', capRamp: S.trim });
        add({ name: 'Stone foot', type: 'path', pts: [[-7, 0], [-6, -3.4], [-2, -5], [3, -4.6], [6.4, -2.6], [7, 0]], ...M.stone(S.stone, r, 1) });
        for (let i = 0; i < 3; i++) add({ name: 'Grass blade', type: 'path', pts: leafPts(5 + i * 1.6, 0, 5 + (i % 2) * 2, 1.2, -90 + (i - 1) * 20, 0.3), ramp: S.leaf, tone: 1.1, shade: 0.5, rim: 0.3 });
        const ics = S.icons;
        const boards = 3;
        for (let i = 0; i < boards; i++) {
          const dir = i % 2 ? -1 : 1;
          const y = -H + 6 + i * 10;
          const bw = 22 - i * 1.5;
          const x0 = dir > 0 ? -2 : 2 - bw;
          const pts = dir > 0 ? [[x0, y - 3.6], [x0 + bw - 4, y - 3.6], [x0 + bw, y], [x0 + bw - 4, y + 3.6], [x0, y + 3.6]] : [[x0 + 4, y - 3.6], [x0 + bw, y - 3.6], [x0 + bw, y + 3.6], [x0 + 4, y + 3.6], [x0, y]];
          add({ name: 'Arrow board', type: 'path', soft: false, pts, ...M.paint([S.cloth[0], S.cloth[1], S.trim][i % 3], 0.85), texture: 'grain', seed: i + 2, cast: 0.4 });
          icon(add, ics[i % ics.length], x0 + bw / 2 + dir * -1.5, y, 6, { ramp: 'cream', ramp2: S.trim, ramp3: 'butter', tone: 0.3 });
          tops.push({ pts: dir > 0 ? [[x0, y - 3.6], [x0 + bw - 4, y - 3.6]] : [[x0 + 4, y - 3.6], [x0 + bw, y - 3.6]], thick: 1.4, drips: 0 });
        }
        nm = 'Arrow signpost';
      } else if (q.style === 'aframe') {
        for (const sx of [-1, 1]) add({ name: 'A-frame leg', type: 'path', pts: tube([[sx * 11, 0], [sx * 7, -H * 0.72]], 1.2), ...M.wood(S.wood, r, 1.3) });
        const bd = add({ name: 'Chalkboard', type: 'path', soft: false, pts: [[-8.5, -H * 0.74], [8.5, -H * 0.74], [11, -3], [-11, -3]], ramp: S.board ?? 'indigo', tone: 2.1, shade: 0.4, rim: 0.3 });
        add({ name: 'Frame', type: 'line', pts: [[-8.5, -H * 0.74], [8.5, -H * 0.74], [11, -3], [-11, -3], [-8.5, -H * 0.74]], ramp: S.wood, tone: 1, w: 1.8 });
        icon(add, S.icons[0], -3, -H * 0.5, 7.6, { ramp: S.chalk ?? 'butter', ramp2: 'cream', tone: 0.4 });
        icon(add, S.icons[1] ?? 'heart', 4, -H * 0.5 + 1, 6, { ramp: S.chalk2 ?? 'rose', tone: 0.5 });
        for (let i = 0; i < 2; i++) add({ name: 'Chalk line', type: 'line', pts: [[-7.5 + i, -H * 0.3 + i * 4], [7 - i * 2, -H * 0.3 + i * 4]], ramp: 'cream', tone: 0.3, w: 0.9, alpha: 0.8, clip: bd.id });
        add({ name: 'Chalk tray', type: 'path', soft: false, pts: rrect(-11.5, -4.4, 11.5, -2.4, 0.6), ...M.wood(S.wood, r, 1.1) });
        tops = [{ pts: [[-8.5, -H * 0.74], [8.5, -H * 0.74]], thick: 1.8, drips: 0 }];
        nm = 'A-frame board';
      } else if (q.style === 'map') {
        for (const x of [-15, 15]) post(add, r, { x, y0: 0, y1: -H, w: 3.4, ramp: S.wood, wood: true, cap: 'flat', capRamp: S.wood });
        add({ name: 'Map roof', type: 'path', soft: false, pts: [[-21, -H - 1], [0, -H - 8], [21, -H - 1], [20, -H + 1.4], [-20, -H + 1.4]], ramp: S.trim, tone: 0.95, shade: 0.5, rim: 0.45, texture: 'tiles', seed: 3, cast: 0.4 });
        const mp = add({ name: 'Map board', type: 'path', soft: false, pts: rrect(-17, -H + 2, 17, -H * 0.34, 1.6), ramp: S.mapBase ?? 'sage', tone: 0.55, shade: 0.4, rim: 0.4, cast: 0.4 });
        // the map itself: a pond, a path, a few round trees and the theme's own places
        add({ name: 'Map pond', type: 'ellipse', e: { cx: 8, cy: -H * 0.56, rx: 5, ry: 3 }, ramp: 'sky', tone: 0.9, shade: 0.3, outline: false, clip: mp.id });
        add({ name: 'Map path', type: 'line', pts: smoothLine([[-17, -H * 0.42], [-8, -H * 0.5], [-2, -H * 0.62], [6, -H * 0.72], [17, -H * 0.74]], 3), ramp: 'sand', tone: 0.6, w: 2, clip: mp.id });
        for (const [mx, my] of [[-11, -H * 0.7], [-4, -H * 0.82], [12, -H * 0.82]]) add({ name: 'Map tree', type: 'ellipse', e: { cx: mx, cy: my, rx: 2.4, ry: 2.2 }, ramp: 'moss', tone: 1, shade: 0.3, outline: false, clip: mp.id });
        mapDraw?.(add, r, mp.id, H);
        add({ name: 'You are here', type: 'path', pts: heartPts(-6, -H * 0.5, 2.4), ramp: 'coral', tone: 0.8, shade: 0.3, gloss: 0.5, clip: mp.id });
        tops = [{ pts: [[-21, -H - 1], [0, -H - 8], [21, -H - 1]], thick: 2.2 }];
        nm = 'Map board';
      } else if (q.style === 'height') {
        const ph = H + 6;
        const bd = add({ name: 'Height board', type: 'path', soft: false, pts: rrect(-5, -ph, 5, 0, 2.2), ...M.paint(S.paint2 ?? S.paint, 0.85), cast: 0.3 });
        for (let i = 1; i < 8; i++) add({ name: 'Mark', type: 'line', pts: [[-5, -i * (ph / 8)], [i % 2 ? -1 : 1, -i * (ph / 8)]], ramp: 'cream', tone: 0.2, w: 0.9, clip: bd.id });
        add({ name: 'Arm', type: 'path', soft: false, pts: rrect(-2, -ph * 0.62 - 2, 16, -ph * 0.62 + 1.4, 1.4), ...M.paint(S.trim, 0.9), cast: 0.4 });
        icon(add, 'star', 16, -ph * 0.62, 11, { ramp: S.gold ?? 'butter' });
        add({ name: 'Foot', type: 'path', soft: false, pts: rrect(-8, -2.4, 8, 0, 1), ...M.metal(S.metal, 1.3) });
        tops = [{ pts: [[-5, -ph], [5, -ph]], thick: 1.8, drips: 0 }];
        nm = 'Height check sign';
      } else if (q.style === 'board') {
        for (const x of [-12, 12]) post(add, r, { x, y0: 0, y1: -H * 0.55, w: 3.2, ramp: S.wood, wood: true, cap: 'none' });
        signBoard(add, r, { x: 0, y: -H * 0.72, w: 34, h: 16, board: 'cream', frame: S.wood, icon: S.icons[0], icon2: S.icons[1], iconRamp: S.trim, iconRamp2: S.cloth[1], wood: true });
        tops = [{ pts: [[-18.3, -H * 0.72 - 9.3], [18.3, -H * 0.72 - 9.3]], thick: 2 }];
        nm = 'Welcome board';
      }
      if (outdoor) seasonFoot(k, S, { x0: -10, x1: 10, tops });
      return { name: nm, tags: [q.style], contact: { w: 26, a: 0.26 } };
    },
  });
}

// ---------- flags and bunting ----------
export function flagFamily(S, { id = 'flag', name = 'Flag', cat = 'Flags', styles = ['pole', 'bunting', 'banner'], tags = [] }) {
  return family({
    theme: S.theme, id, name, cat, tags: ['flag', 'cloth', ...tags], main: S.cloth[0], accent: S.trim, seasons: ['winter'],
    spec: { style: styles, h: [54, 80] },
    draw(k) {
      const { q, r, add } = k;
      const H = Math.round(q.h);
      let moves;
      let tops = [];
      let nm = name;
      if (q.style === 'pole') {
        add({ name: 'Pole foot', type: 'path', soft: false, pts: rrect(-5, -3, 5, 0, 1), ...M.stone(S.stone, r, 1.2) });
        post(add, r, { x: 0, y0: -2.5, y1: -H, w: 2.4, ramp: S.metal, cap: 'ball', capRamp: S.gold ?? 'brass' });
        const fl = add({ name: 'Flag', type: 'path', pts: [[1.2, -H + 2], [10, -H + 0.5], [19, -H + 3], [26, -H + 1.5], [25.4, -H + 9], [26.4, -H + 16], [18, -H + 17.6], [10, -H + 15], [1.2, -H + 16.5]], sharp: [0, 8], ...M.cloth(S.cloth[0], r, 0.85), cast: 0.25 });
        add({ name: 'Flag stripe', type: 'path', soft: false, pts: [[0, -H + 6.5], [30, -H + 6], [30, -H + 11], [0, -H + 11.5]], ramp: S.cloth[1], tone: 0.75, shade: 0.3, outline: false, clip: fl.id });
        icon(add, S.icons[0], 13, -H + 9, 7, { ramp: S.gold ?? 'butter' });
        add({ name: 'Halyard', type: 'line', pts: [[2.2, -H + 2], [2.6, -H * 0.5], [2.4, -12]], ramp: 'cream', tone: 1.6, w: 0.5 });
        add({ name: 'Cleat', type: 'path', soft: false, pts: rrect(1.2, -13, 4.4, -11, 0.8), ...M.metal(S.gold ?? 'brass', 1) });
        add({ name: 'Foot ring', type: 'path', soft: false, pts: rrect(-3, -6, 3, -3, 1), ...M.metal(S.metal, 1.2) });
        moves = { kind: 'cloth', parts: [fl.id], pin: 'left', wind: true };
        tops = [{ pts: [[-5, -3], [5, -3]], thick: 1.4, drips: 0 }];
        nm = 'Flagpole';
      } else if (q.style === 'bunting') {
        const hw = 30;
        for (const x of [-hw, hw]) post(add, r, { x, y0: 0, y1: -H * 0.75, w: 3, ramp: S.wood, wood: true, cap: 'ball', capRamp: S.trim });
        const ids = pennants(add, { a: [-hw + 1.5, -H * 0.72], b: [hw - 1.5, -H * 0.72], sag: 7, n: 8, ramps: [S.cloth[0], S.cloth[1], S.trim, S.gold ?? 'butter'], size: 4.4 });
        moves = { kind: 'cloth', parts: ids, pin: 'top', wind: true, amount: 0.4 };
        nm = 'Bunting posts';
      } else {
        add({ name: 'Banner pole', type: 'path', soft: false, pts: rrect(-1.2, -H, 1.2, 0, 0.6), ...M.metal(S.metal, 1.1) });
        add({ name: 'Banner arm', type: 'path', soft: false, pts: rrect(-1, -H + 1, 14, -H + 3, 0.8), ...M.metal(S.metal, 1.1) });
        const bn = add({ name: 'Banner', type: 'path', pts: [[1.5, -H + 3], [13.5, -H + 3], [13.5, -H * 0.4], [7.5, -H * 0.4 + 5], [1.5, -H * 0.4]], sharp: [0, 1, 2, 3, 4], ...M.cloth(S.cloth[0], r, 0.85), cast: 0.25 });
        add({ name: 'Banner band', type: 'path', soft: false, pts: rect(0, -H + 5, 15, -H + 8), ramp: S.cloth[1], tone: 0.7, outline: false, clip: bn.id });
        icon(add, S.icons[1] ?? S.icons[0], 7.5, -H * 0.64, 8, { ramp: S.gold ?? 'butter', ramp2: 'cream' });
        add({ name: 'Pole knob', type: 'ellipse', e: { cx: 0, cy: -H - 1.6, rx: 2, ry: 2 }, ramp: S.gold ?? 'brass', tone: 0.8, gloss: 0.6, shade: 0.3 });
        add({ name: 'Weighted base', type: 'path', pts: [[-6, 0], [-5.4, -3], [-2, -4.6], [2, -4.6], [5.4, -3], [6, 0]], ...M.metal(S.metal, 1.2), cast: 0.2 });
        add({ name: 'Tassel', type: 'path', pts: [[7, -H * 0.4 + 5], [6, -H * 0.4 + 9], [8, -H * 0.4 + 9]], sharp: [1, 2], ramp: S.gold ?? 'butter', tone: 0.8, shade: 0.3 });
        moves = { kind: 'cloth', parts: [bn.id], pin: 'top', wind: true };
        nm = 'Banner pole';
      }
      if (k.winter) for (const t of tops) snowCap(add, k.rv, t.pts, { thick: t.thick, ramp: S.snow, drips: 0 });
      return { name: nm, tags: [q.style], moves, contact: { w: q.style === 'bunting' ? 66 : 12, a: 0.25 } };
    },
  });
}

// ---------- balloons ----------
export function balloonFamily(S, { id = 'balloons', name = 'Balloons', cat = 'Balloons', styles = ['bunch', 'arch', 'pillar'], tags = [] }) {
  return family({
    theme: S.theme, id, name, cat, tags: ['balloon', 'party', ...tags], main: S.cloth[0], accent: S.trim,
    spec: { style: styles, n: [5, 8] },
    draw(k) {
      const { q, r, add } = k;
      const cols = S.balloons ?? [S.cloth[0], S.cloth[1], S.trim, S.gold ?? 'butter'];
      const ids = [];
      let nm = name;
      const balloon = (x, y, rr, i, string = null) => {
        if (string) add({ name: 'Balloon string', type: 'line', pts: string, ramp: 'cream', tone: 2.3, w: 0.55 });
        const b = add({ name: 'Balloon', type: 'ellipse', e: { cx: x, cy: y, rx: rr * 0.88, ry: rr }, ramp: cols[i % cols.length], tone: r.range(0.75, 1), shade: 0.55, rim: 0.5, gloss: 0.65, cast: 0.3 });
        add({ name: 'Knot', type: 'path', pts: [[x - 1.1, y + rr + 1.4], [x, y + rr - 0.4], [x + 1.1, y + rr + 1.4]], ramp: cols[i % cols.length], tone: 1.3, shade: 0.3, outline: false });
        ids.push(b.id);
        return b;
      };
      if (q.style === 'bunch') {
        add({ name: 'Weight', type: 'path', pts: [[-4, 0], [-4.6, -3], [-2.6, -6], [2.6, -6], [4.6, -3], [4, 0]], ...M.plastic(S.trim, 1), cast: 0.2 });
        icon(add, 'heart', 0, -3, 3.6, { ramp: 'cream', tone: 0.3 });
        const n = Math.round(q.n);
        for (let i = 0; i < n; i++) {
          const a = (-90 + (i - (n - 1) / 2) * (110 / n)) * DEG;
          const L = r.range(36, 50);
          const bx = Math.cos(a) * L * 0.55;
          const by = -8 + Math.sin(a) * L;
          balloon(bx, by, r.range(5.6, 7), i, [[0, -6], [bx * 0.5 + r.range(-1, 1), (by - 6) / 2], [bx, by + 6]]);
        }
        nm = 'Balloon bunch';
      } else if (q.style === 'arch') {
        for (const sx of [-1, 1]) add({ name: 'Arch weight', type: 'path', soft: false, pts: rrect(sx * 30 - 5, -5, sx * 30 + 5, 0, 1.4), ...M.plastic(S.trim, 1.1), cast: 0.2 });
        const n = 15;
        for (let i = 0; i < n; i++) {
          const a = (180 + (i * 180) / (n - 1)) * DEG;
          balloon(Math.cos(a) * 30, -5 + Math.sin(a) * 46 - 6, 5.6 + (i % 2) * 0.8, i);
        }
        nm = 'Balloon arch';
      } else {
        add({ name: 'Pillar foot', type: 'path', soft: false, pts: rrect(-7, -4, 7, 0, 1.4), ...M.plastic(S.trim, 1.1), cast: 0.2 });
        for (let i = 0; i < 6; i++) {
          const y = -10 - i * 9;
          balloon(-3.4, y, 5.2, i);
          balloon(3.4, y - 1.5, 5.2, i + 1);
        }
        add({ name: 'Top star', type: 'path', pts: starPts(0, -72, 8, 0.5), ramp: S.gold ?? 'butter', tone: 0.6, shade: 0.4, rim: 0.5, gloss: 0.6, cast: 0.3 });
        nm = 'Balloon pillar';
      }
      return { name: nm, tags: [q.style], moves: { kind: q.style === 'bunch' ? 'sway' : 'bob', amount: 0.2, parts: q.style === 'bunch' ? ids : undefined, period: 2.4, amp: 1 }, contact: { w: q.style === 'arch' ? 70 : 16, a: 0.25 } };
    },
  });
}
