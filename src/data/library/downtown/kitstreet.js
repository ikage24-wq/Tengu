// The City life pack's street things (docs/library.md, pack 12): lamp posts, traffic lights and signs, benches, bus
// stops, cones and drums, hydrants, post boxes, bins, vending and ticket machines, parking meters, planters and
// street trees, hanging baskets, bollards, clocks, fountains, sculptures, chalk boards, crossings and manholes. Each
// drawer is `(seed, q, o, pal)`: its seed, its settings (`q`, from its family's spec), the look asked for (`o`:
// { season, night }) and the theme's colours by part (`pal`: metal, glass, paint, wood, stone, leaf, snow...). Pure
// and seeded; drawn in the studio's piece format (kit.js), painted by the game's own painter.
import { start, finish, rrect, rtop, arc, oval, capsule, starPts, lumpPts, ribbon, tube, glass, wheel, pole, box, halo, glowAt, snowOn, word, pict, pot, plant, streetTree, turnPts, lerp, DEG } from './kit.js';

const { cos, sin, round, max, min, PI } = Math;
const pick = (pal, k, d) => pal[k] ?? d;
const LIT = '#ffe2a0';

// ---------- lamp posts ----------
// A street lamp: crook (a curved arm with a lantern), double (a crossbar with two globes), globe (one big globe), or
// modern (a long flat arm, an LED head). Seasons: a flower basket in spring and summer, an orange banner in
// autumn, a wreath and snow in winter. Night: its glass lit, a halo and its pool of light.
export function streetLamp(seed, q, o, pal) {
  const style = q.style ?? 'crook';
  const h = round(q.h ?? 80);
  const M = pick(pal, 'metal', 'iron');
  const G = pick(pal, 'glass', 'butter');
  const { data, add, r, sd } = start(seed, q.name ?? 'Street lamp', { cat: 'Street lights', main: M, accent: G });
  const night = o.night;
  const lights = [];
  add({ name: 'Foot', type: 'path', pts: [[0, 0], [-7, 0], [-7, -2.4], [-4.6, -4.4], [-3.2, -11], [0, -11]], mirror: true, sharp: [1, 2], ramp: M, tone: 1.15, shade: 0.6, rim: 0.45, gloss: 0.2 });
  add({ name: 'Foot ring', type: 'path', pts: rrect(-4.4, -13.6, 4.4, -10.6, 1.2), soft: false, ramp: M, tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.35, cast: 0.35 });
  const top = style === 'modern' ? -h : -h + 4;
  add({ name: 'Pole', type: 'path', pts: rrect(-1.7, top, 1.7, -10, 1), soft: false, ramp: M, tone: 1.05, shade: 0.6, rim: 0.5, gloss: 0.25 });
  add({ name: 'Collar', type: 'path', pts: rrect(-2.8, -h * 0.55 - 1.5, 2.8, -h * 0.55 + 1.5, 1), soft: false, ramp: M, tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.35, cast: 0.35 });
  add({ name: 'Access hatch', type: 'path', pts: rrect(-1.3, -24, 1.3, -17, 0.5), soft: false, ramp: M, tone: 0.75, shade: 0.3, rim: 0.4, edge: 0.35 });
  for (const x of [-5.4, 5.4]) add({ name: 'Foot bolt', type: 'ellipse', e: { cx: x, cy: -1.4, rx: 0.9, ry: 0.7 }, ramp: M, tone: 0.5, gloss: 0.5, shade: 0.3 });
  const snow = [];
  if (style === 'crook') {
    const arm = [[0, -h + 5], [0, -h - 1], [3, -h - 5], [9, -h - 6], [14, -h - 4], [16, -h - 0.5]];
    add({ name: 'Arm', type: 'path', pts: ribbon(arm, 3.2, 2.4), ramp: M, tone: 0.95, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.3 });
    add({ name: 'Curl', type: 'line', pts: [[1.6, -h + 2], [5, -h - 1], [8.5, -h - 1.4], [9.6, -h + 1], [7.6, -h + 2.2], [6.4, -h + 0.8]], ramp: M, tone: 1, w: 1.2 });
    const lx = 16;
    const ly = -h + 1;
    add({ name: 'Lantern cap', type: 'path', pts: [[lx - 6, ly + 3], [lx - 2.6, ly - 0.6], [lx + 2.6, ly - 0.6], [lx + 6, ly + 3]], soft: false, ramp: M, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.35 });
    const g = glass(add, [[lx - 4.8, ly + 3], [lx + 4.8, ly + 3], [lx + 3.6, ly + 12], [lx - 3.6, ly + 12]], { ramp: G, night, tone: 0.35, name: 'Lantern glass' });
    add({ name: 'Lantern bar', type: 'line', pts: [[lx, ly + 3], [lx, ly + 12]], ramp: M, tone: 1.6, w: 0.7, clip: g.id });
    add({ name: 'Lantern foot', type: 'path', pts: [[lx - 4.2, ly + 11.6], [lx + 4.2, ly + 11.6], [lx + 1.2, ly + 15], [lx - 1.2, ly + 15]], soft: false, ramp: M, tone: 1, shade: 0.5, rim: 0.4 });
    lights.push([lx, ly + 7.5]);
    snow.push([[lx - 6.4, ly + 2.6], [lx - 2.6, ly - 1], [lx + 2.6, ly - 1], [lx + 6.4, ly + 2.6]], [[1, -h - 1.6], [4, -h - 5.4], [9, -h - 7.2], [13.4, -h - 5.4]]);
  } else if (style === 'double') {
    add({ name: 'Crossbar', type: 'path', pts: rrect(-15, -h - 1, 15, -h + 1.8, 1), soft: false, ramp: M, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.35 });
    add({ name: 'Finial', type: 'path', pts: [[0, -h - 7], [-1.6, -h - 3.6], [-1.2, -h - 1], [1.2, -h - 1], [1.6, -h - 3.6]], ramp: M, tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.4 });
    for (const x of [-12, 12]) {
      add({ name: 'Globe cup', type: 'path', pts: [[x - 3.2, -h - 1], [x + 3.2, -h - 1], [x + 2, -h - 3.6], [x - 2, -h - 3.6]], soft: false, ramp: M, tone: 0.9, shade: 0.4, rim: 0.4 });
      glass(add, oval(x, -h - 8.4, 5, 5.4, 18), { ramp: G, night, tone: 0.3, name: 'Globe', soft: true });
      add({ name: 'Globe knob', type: 'ellipse', e: { cx: x, cy: -h - 14.2, rx: 1.2, ry: 1.2 }, ramp: M, tone: 0.8, gloss: 0.4, shade: 0.4 });
      lights.push([x, -h - 8.4]);
      snow.push([[x - 3.6, -h - 12.2], [x, -h - 14], [x + 3.6, -h - 12.2]]);
    }
    snow.push([[-15, -h - 1.2], [-6, -h - 1.4], [6, -h - 1.4], [15, -h - 1.2]]);
  } else if (style === 'globe') {
    add({ name: 'Globe cup', type: 'path', pts: [[0, -h + 4], [-4.2, -h + 4], [-3, -h], [0, -h]], mirror: true, ramp: M, tone: 0.9, shade: 0.5, rim: 0.45, gloss: 0.3 });
    const gb = glass(add, oval(0, -h - 7.4, 7.6, 8, 20), { ramp: G, night, tone: 0.3, name: 'Globe', soft: true });
    add({ name: 'Globe band', type: 'line', pts: arc(0, -h - 7.4, 7.6, 2.4, 0, 180, 10), ramp: M, tone: 1, w: 0.9, clip: gb.id });
    add({ name: 'Crown', type: 'path', pts: [[0, -h - 19.6], [-1.2, -h - 17.6], [-4.6, -h - 15.8], [-3.6, -h - 14.4], [0, -h - 15]], mirror: true, ramp: M, tone: 0.85, shade: 0.5, rim: 0.5, gloss: 0.35, cast: 0.3 });
    lights.push([0, -h - 7.4]);
    snow.push([[-4.8, -h - 15.6], [-1.6, -h - 18.6], [1.6, -h - 18.6], [4.8, -h - 15.6]]);
  } else {
    add({ name: 'Arm', type: 'path', pts: ribbon([[0, -h + 1.5], [10, -h - 1.5], [24, -h - 3.6]], 3, 2.6), soft: false, ramp: M, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 });
    add({ name: 'Lamp head', type: 'path', pts: turnPts(rrect(16, -h - 6.4, 31, -h - 2.4, 1.8), -8, 23, -h - 4), soft: false, ramp: M, tone: 0.75, shade: 0.5, rim: 0.55, gloss: 0.4, cast: 0.35 });
    glass(add, turnPts(rrect(17.4, -h - 3.2, 29.6, -h - 1.4, 0.8), -8, 23, -h - 4), { ramp: G, night, tone: 0.2, name: 'LED strip', shine: false });
    add({ name: 'Head fin', type: 'path', pts: turnPts([[18, -h - 6.4], [22, -h - 8.6], [29, -h - 8], [30, -h - 6.4]], -8, 23, -h - 4), soft: false, ramp: M, tone: 0.55, shade: 0.4, rim: 0.55, gloss: 0.4 });
    add({ name: 'Arm joint', type: 'ellipse', e: { cx: 0, cy: -h + 1.6, rx: 2.6, ry: 2.6 }, ramp: M, tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.3 });
    lights.push([23, -h + 1]);
    snow.push(turnPts([[16, -h - 6.4], [20, -h - 6.8], [26, -h - 6.8], [31, -h - 6.4]], -8, 23, -h - 4));
  }
  const season = o.season;
  if (q.banner && style !== 'modern' && season !== 'winter') {
    const by = -h * 0.66;
    add({ name: 'Banner arm', type: 'line', pts: [[1.6, by], [12, by]], ramp: M, tone: 1, w: 1.2 });
    const n0 = data.shapes.length;
    const bannerR = season === 'autumn' ? pick(pal, 'autumn', 'peach') : pick(pal, 'cloth', 'coral');
    const ban = add({ name: 'Banner', type: 'path', pts: [[2.6, by + 0.6], [11.6, by + 0.6], [11.6, by + 18], [7.1, by + 15.4], [2.6, by + 18]], soft: false, ramp: bannerR, tone: 0.75, shade: 0.5, rim: 0.4, texture: 'folds', seed: sd(), cast: 0.35 });
    const pk = season === 'autumn' ? 'leaf' : q.mark ?? 'star';
    const marks = pict(add, pk, 7.1, by + 8.6, 6.4, { ramp: pick(pal, 'letter', 'cream'), ramp3: pick(pal, 'letter', 'cream'), tone: 0.15, clip: ban.id });
    void marks;
    data.moves = { kind: 'cloth', pivot: [7, round(by)], parts: data.shapes.slice(n0).map((s) => s.id), period: 1.4 };
  }
  if ((season === 'spring' || season === 'summer') && style !== 'modern' && style !== 'globe') {
    const bx = style === 'double' ? -12 : 7;
    const byy = -h * 0.42;
    add({ name: 'Basket hook', type: 'line', pts: [[1.6, byy - 6], [bx, byy - 6], [bx, byy - 2.6]], ramp: M, tone: 1, w: 1 });
    add({ name: 'Flower basket', type: 'path', pts: [[bx - 5.4, byy - 2.6], [bx + 5.4, byy - 2.6], [bx + 3.6, byy + 2.6], [bx - 3.6, byy + 2.6]], ramp: pick(pal, 'wood', 'oak'), tone: 0.9, shade: 0.5, rim: 0.4, texture: 'weave', seed: sd(), cast: 0.35 });
    for (const [dx, k] of [[-3, 0], [0.4, 1], [3.4, 0]]) add({ name: 'Petunia', type: 'path', pts: starPts(bx + dx, byy - 3.8 + (k ? -1 : 0), 2.4, 1.3, 5, r.range(0, 60)), ramp: k ? pick(pal, 'bloom2', 'butter') : pick(pal, 'bloom', 'rose'), tone: 0.4, shade: 0.4, rim: 0.3, cast: 0.3 });
    add({ name: 'Trailing leaves', type: 'path', pts: [[bx - 5, byy - 1], [bx - 6.4, byy + 4], [bx - 5, byy + 7.6], [bx - 3.8, byy + 3]], ramp: pick(pal, 'leaf', 'leaf'), tone: 0.8, shade: 0.5, rim: 0.4 });
  }
  if (season === 'winter') {
    const wy = -h * 0.42;
    add({ name: 'Wreath', type: 'line', pts: arc(0, wy, 4.6, 4.6, 0, 360, 16), ramp: pick(pal, 'leaf2', 'moss'), tone: 1, w: 2.6 });
    add({ name: 'Bow', type: 'path', pts: [[0, wy + 4.4], [-3, wy + 2.6], [-3.2, wy + 6.6], [0, wy + 4.8], [3.2, wy + 6.6], [3, wy + 2.6]], sharp: [0, 3], ramp: pick(pal, 'cloth', 'coral'), tone: 0.6, shade: 0.4, rim: 0.4, cast: 0.3 });
    for (const e of snow) snowOn(add, r, e, { ramp: pick(pal, 'snow', 'cream'), th: 1.8 });
    snowOn(add, r, [[-5, -11.4], [0, -11.8], [5, -11.4]], { ramp: pick(pal, 'snow', 'cream'), th: 1.2, drips: 0 });
  }
  if (night) for (const [x, y] of lights) halo(add, x, y, 14);
  data.glow = lights.map(([x, y]) => glowAt(x, y, night ? 86 : 44, LIT, night ? 0.5 : 0.18, 0.03));
  return finish(data, {});
}

// ---------- traffic ----------
// A traffic light: pole (the box on its pole), arm (the box hanging from an arm), or crossing (a pedestrian box
// with a walking figure and a push button). Night: its lit lamp glows.
export function trafficLight(seed, q, o, pal) {
  const style = q.style ?? 'pole';
  const M = pick(pal, 'metal', 'iron');
  const Hs = pick(pal, 'housing', M);
  const { data, add, r } = start(seed, q.name ?? (style === 'crossing' ? 'Crossing signal' : 'Traffic light'), { cat: 'Traffic', main: M, accent: Hs });
  const night = o.night;
  const lit = q.lit ?? 'green';
  const h = style === 'crossing' ? 52 : 66;
  add({ name: 'Foot', type: 'path', pts: rrect(-4.6, -3, 4.6, 0, 1.2), soft: false, ramp: M, tone: 1.2, shade: 0.5, rim: 0.4 });
  const px = style === 'arm' ? -14 : 0;
  add({ name: 'Pole', type: 'path', pts: rrect(px - 1.6, -h - 4, px + 1.6, -2, 1), soft: false, ramp: M, tone: 1.05, shade: 0.6, rim: 0.5, gloss: 0.25 });
  if (style === 'arm') {
    add({ name: 'Foot', type: 'path', pts: rrect(px - 4.6, -3, px + 4.6, 0, 1.2), soft: false, ramp: M, tone: 1.2, shade: 0.5, rim: 0.4 });
    add({ name: 'Arm', type: 'path', pts: rrect(px, -h - 3.4, 6, -h - 0.6, 1), soft: false, ramp: M, tone: 0.95, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 });
    add({ name: 'Brace', type: 'line', pts: [[px + 1.4, -h + 8], [px + 8, -h - 1.6]], ramp: M, tone: 1, w: 1.2 });
  }
  const glows = [];
  const lamps = style === 'crossing'
    ? [['walk', -h + 6]]
    : [['red', -h + 3.6], ['amber', -h + 11.2], ['green', -h + 18.8]];
  const bx = style === 'arm' ? 6 : 0;
  const by0 = style === 'arm' ? -h - 1 : -h - 2;
  const tall = style === 'crossing' ? 22 : 25;
  add({ name: 'Backplate', type: 'path', pts: rrect(bx - 7.4, by0 - 1.6, bx + 7.4, by0 + tall + 1.6, 2.6), soft: false, ramp: Hs, tone: 1.5, shade: 0.4, rim: 0.3 });
  const hb = add({ name: 'Housing', type: 'path', pts: rrect(bx - 5.6, by0, bx + 5.6, by0 + tall, 2.4), soft: false, ramp: Hs, tone: 1, shade: 0.55, rim: 0.5, gloss: 0.25, cast: 0.4 });
  void hb;
  const LC = { red: pick(pal, 'stop', 'coral'), amber: pick(pal, 'wait', 'butter'), green: pick(pal, 'go', 'leaf') };
  const LH = { red: '#ffb0a0', amber: '#ffe08a', green: '#c8ffb0', walk: '#f2fff0' };
  if (style === 'crossing') {
    const on = night || lit === 'green';
    add({ name: 'Lens', type: 'path', pts: rrect(bx - 4.2, by0 + 2, bx + 4.2, by0 + 13, 1.6), soft: false, ramp: Hs, tone: 2.2, shade: 0.3, gloss: 0.4 });
    pict(add, 'walker', bx, by0 + 7.6, 9, { ramp: on ? LC.green : 'slate', tone: on ? 0.15 : 1.2, shade: 0.2, rim: 0 });
    add({ name: 'Lens', type: 'path', pts: rrect(bx - 4.2, by0 + 14.4, bx + 4.2, by0 + 20.2, 1.6), soft: false, ramp: LC.red, tone: on ? 2 : 0.7, shade: 0.3, gloss: 0.4 });
    if (night) glows.push([bx, by0 + 7.6, LH.green]);
    add({ name: 'Button box', type: 'path', pts: rrect(px - 3.6, -h + 26, px + 3.6, -h + 34, 1.6), soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.4 });
    add({ name: 'Button', type: 'ellipse', e: { cx: px, cy: -h + 30.4, rx: 1.6, ry: 1.6 }, ramp: pick(pal, 'paint', 'coral'), tone: 0.6, shade: 0.4, gloss: 0.6 });
    pict(add, 'arrow', px, -h + 37.6, 4.4, { ramp: 'cream', tone: 0.2, dir: 0 });
  } else {
    for (const [c, y] of lamps) {
      const on = c === lit;
      add({ name: `${c} lamp`, type: 'ellipse', e: { cx: bx, cy: y, rx: 3, ry: 3 }, ramp: LC[c], tone: on ? (night ? 0 : 0.25) : night ? 2.2 : 1.7, shade: on ? 0.2 : 0.4, rim: on ? 0.6 : 0.2, gloss: on ? 0.7 : 0.25 });
      add({ name: 'Visor', type: 'path', pts: [[bx - 4.2, y - 1.6], [bx - 3.4, y - 3.8], [bx, y - 4.8], [bx + 3.4, y - 3.8], [bx + 4.2, y - 1.6], [bx + 2.6, y - 3], [bx - 2.6, y - 3]], sharp: [0, 4], ramp: Hs, tone: 0.7, shade: 0.5, rim: 0.5, cast: 0.5 });
      if (on && night) glows.push([bx, y, LH[c]]);
    }
    if (style === 'pole') {
      add({ name: 'Button box', type: 'path', pts: rrect(-3.6, -36, 3.6, -28, 1.6), soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.4 });
      add({ name: 'Button', type: 'path', pts: rrect(-1.8, -33.4, 1.8, -30.6, 0.8), soft: false, ramp: pick(pal, 'paint', 'coral'), tone: 0.6, shade: 0.4, gloss: 0.6 });
      add({ name: 'Street plate', type: 'path', pts: rrect(-12, -h - 9.4, 12, -h - 4.6, 1.2), soft: false, ramp: pick(pal, 'sign', 'leaf'), tone: 0.8, shade: 0.5, rim: 0.5, cast: 0.3 });
      word(add, q.street ?? 'MAIN', 0, -h - 7, 3.2, { ramp: 'cream', tone: 0.1 });
    }
  }
  if (o.season === 'winter') {
    snowOn(add, r, [[bx - 5.8, by0 + 0.4], [bx - 3, by0 - 1.2], [bx + 3, by0 - 1.2], [bx + 5.8, by0 + 0.4]], { ramp: pick(pal, 'snow', 'cream'), th: 2 });
    if (style === 'arm') snowOn(add, r, [[px, -h - 3.6], [px + 10, -h - 3.6], [px + 20, -h - 3.6]], { ramp: pick(pal, 'snow', 'cream'), th: 1.4, drips: 0 });
  }
  for (const [x, y, c] of glows) halo(add, x, y, 10, c, 1.1);
  if (glows.length) data.glow = glows.map(([x, y, c]) => glowAt(x, y, 54, c, 0.42, 0));
  return finish(data, {});
}

// A street sign: names (two street blades), stop, parking, crossing (a pedestrian diamond), or arrows (goofy:
// two arrows pointing opposite ways, "HERE" and "THERE").
export function streetSign(seed, q, o, pal) {
  const style = q.style ?? 'names';
  const M = pick(pal, 'metal', 'iron');
  const { data, add, r } = start(seed, q.name ?? 'Street sign', { cat: 'Signs', main: M, accent: pick(pal, 'sign', 'leaf') });
  const h = 64;
  add({ name: 'Foot', type: 'path', pts: rrect(-3.6, -2.4, 3.6, 0, 1), soft: false, ramp: M, tone: 1.2, shade: 0.5, rim: 0.4 });
  add({ name: 'Pole', type: 'path', pts: rrect(-1.4, -h, 1.4, -2, 0.8), soft: false, ramp: pick(pal, 'steel', 'slate'), tone: 0.9, shade: 0.6, rim: 0.5, gloss: 0.35 });
  add({ name: 'Pole cap', type: 'ellipse', e: { cx: 0, cy: -h, rx: 1.8, ry: 1.2 }, ramp: pick(pal, 'steel', 'slate'), tone: 0.6, gloss: 0.5 });
  const snow = [];
  if (style === 'names') {
    const S = pick(pal, 'sign', 'leaf');
    add({ name: 'Blade', type: 'path', pts: rrect(-24, -h + 2, 4, -h + 9, 1.4), soft: false, ramp: S, tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.2, cast: 0.35 });
    add({ name: 'Blade edge', type: 'line', pts: [[-23, -h + 3], [3, -h + 3]], ramp: 'cream', tone: 0.2, w: 0.5, alpha: 0.7 });
    word(add, q.street ?? 'MAIN', -10, -h + 5.6, 4, { ramp: 'cream', tone: 0.1 });
    add({ name: 'Blade', type: 'path', pts: rrect(-4, -h + 11, 22, -h + 17.4, 1.4), soft: false, ramp: S, tone: 1, shade: 0.5, rim: 0.4, gloss: 0.2, cast: 0.35 });
    word(add, q.street2 ?? '5 AV', 9, -h + 14.2, 3.8, { ramp: 'cream', tone: 0.15 });
    snow.push([[-24, -h + 2], [-10, -h + 1.6], [4, -h + 2]], [[-4, -h + 11], [9, -h + 10.6], [22, -h + 11]]);
    add({ name: 'Bracket', type: 'path', pts: rrect(-2.4, -h + 9, 2.4, -h + 11, 0.6), soft: false, ramp: M, tone: 1, rim: 0.4 });
  } else if (style === 'stop') {
    const S = pick(pal, 'stop', 'coral');
    add({ name: 'Sign', type: 'path', pts: oval(0, -h + 2, 11, 11, 8, PI / 8), soft: false, ramp: S, tone: 0.7, shade: 0.5, rim: 0.5, gloss: 0.25, cast: 0.35 });
    add({ name: 'Border', type: 'line', pts: [...oval(0, -h + 2, 9.4, 9.4, 8, PI / 8), oval(0, -h + 2, 9.4, 9.4, 8, PI / 8)[0]], soft: false, ramp: 'cream', tone: 0.1, w: 0.9 });
    word(add, 'STOP', 0, -h + 2, 5, { ramp: 'cream', tone: 0.05, w: 1.05 });
    add({ name: 'Bracket', type: 'path', pts: rrect(-2.4, -h + 12.6, 2.4, -h + 15, 0.6), soft: false, ramp: M, tone: 1, rim: 0.4 });
    add({ name: 'Plate', type: 'path', pts: rrect(-7.4, -h + 16, 7.4, -h + 21.4, 1), soft: false, ramp: 'cream', tone: 0.2, shade: 0.4, rim: 0.4, cast: 0.3 });
    word(add, '4 WAY', 0, -h + 18.7, 2.8, { ramp: S, tone: 0.8, w: 0.6 });
    snow.push([[-4.6, -h - 8.4], [0, -h - 9.4], [4.6, -h - 8.4]]);
  } else if (style === 'parking') {
    const S = pick(pal, 'sign2', 'sky');
    add({ name: 'Sign', type: 'path', pts: rrect(-9, -h - 9, 9, -h + 9, 2.4), soft: false, ramp: S, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.25, cast: 0.35 });
    add({ name: 'Border', type: 'path', pts: rrect(-7.6, -h - 7.6, 7.6, -h + 7.6, 1.6), soft: false, ramp: S, tone: 1.2, shade: 0.3 });
    word(add, 'P', 0, -h, 11, { ramp: 'cream', tone: 0.05, w: 2.6 });
    add({ name: 'Plate', type: 'path', pts: rrect(-8, -h + 11, 8, -h + 18, 1.2), soft: false, ramp: 'cream', tone: 0.2, shade: 0.4, rim: 0.4, cast: 0.3 });
    pict(add, 'arrow', 0, -h + 14.5, 5.4, { ramp: S, tone: 1, dir: 0 });
    add({ name: 'Bracket', type: 'path', pts: rrect(-2.4, -h + 9, 2.4, -h + 11, 0.6), soft: false, ramp: M, tone: 1, rim: 0.4 });
    for (const y of [-h - 5.6, -h + 5.6]) add({ name: 'Bolt', type: 'ellipse', e: { cx: 0, cy: y, rx: 0.8, ry: 0.8 }, ramp: 'slate', tone: 0.4, gloss: 0.4 });
    snow.push([[-9, -h - 9], [0, -h - 9.4], [9, -h - 9]]);
  } else if (style === 'crossing') {
    const S = pick(pal, 'sign3', 'butter');
    add({ name: 'Sign', type: 'path', pts: [[0, -h - 11], [11, -h], [0, -h + 11], [-11, -h]], soft: false, ramp: S, tone: 0.45, shade: 0.5, rim: 0.5, gloss: 0.25, cast: 0.35 });
    add({ name: 'Border', type: 'line', pts: [[0, -h - 9], [9, -h], [0, -h + 9], [-9, -h], [0, -h - 9]], soft: false, ramp: S, tone: 2.2, w: 0.9 });
    pict(add, 'walker', 0, -h, 10, { ramp: S, tone: 2.6, shade: 0.1, rim: 0 });
    snow.push([[-5, -h - 6.4], [0, -h - 11.4], [5, -h - 6.4]]);
  } else {
    const S = pick(pal, 'sign2', 'sky');
    const S2 = pick(pal, 'sign3', 'butter');
    add({ name: 'Arrow sign', type: 'path', pts: [[-20, -h + 4.5], [-15, -h - 1], [10, -h - 1], [10, -h + 10], [-15, -h + 10]], soft: false, ramp: S, tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.2, cast: 0.35 });
    word(add, 'HERE', -3, -h + 4.5, 5, { ramp: 'cream', tone: 0.05 });
    add({ name: 'Arrow sign', type: 'path', pts: [[22, -h + 17.5], [17, -h + 12], [-8, -h + 12], [-8, -h + 23], [17, -h + 23]], soft: false, ramp: S2, tone: 0.45, shade: 0.5, rim: 0.5, gloss: 0.2, cast: 0.35 });
    word(add, 'THERE', 4.5, -h + 17.5, 4.6, { ramp: S2, tone: 2.6, w: 0.9 });
    snow.push([[-15, -h - 1.2], [-3, -h - 1.4], [10, -h - 1.2]]);
  }
  if (o.season === 'winter') for (const e of snow) snowOn(add, r, e, { ramp: pick(pal, 'snow', 'cream'), th: 1.6, drips: 0 });
  if (q.sway) data.moves = { kind: 'sway', pivot: [0, 0], amount: 0.08 };
  return finish(data, {});
}

// Traffic cones (one to three, each its own height), or a traffic drum with a flashing lamp (lit at night).
export function cones(seed, q, o, pal) {
  const C = pick(pal, 'cone', 'peach');
  const { data, add, r } = start(seed, q.name ?? 'Traffic cones', { cat: 'Traffic', main: C, accent: 'cream' });
  const kind = q.kind ?? 'cones';
  const glows = [];
  if (kind === 'drum') {
    add({ name: 'Drum foot', type: 'path', pts: rrect(-10, -3, 10, 0, 1.2), soft: false, ramp: 'iron', tone: 1.5, shade: 0.4, rim: 0.3 });
    const d = add({ name: 'Drum', type: 'path', pts: [[-8.4, -2.4], [-9, -14], [-8.2, -27], [-6.6, -28.6], [6.6, -28.6], [8.2, -27], [9, -14], [8.4, -2.4]], sharp: [0, 7], ramp: C, tone: 0.8, shade: 0.6, rim: 0.5, gloss: 0.35 });
    for (const y of [-22, -12.5]) add({ name: 'Reflective band', type: 'path', pts: rrect(-10, y - 2.4, 10, y + 2.4, 0.4), soft: false, ramp: 'cream', tone: 0.1, shade: 0.4, gloss: 0.5, clip: d.id });
    add({ name: 'Drum top', type: 'ellipse', e: { cx: 0, cy: -28.6, rx: 6.8, ry: 1.3 }, ramp: C, tone: 0.5, shade: 0.4, rim: 0.4 });
    add({ name: 'Handle', type: 'line', pts: [[-4.6, -28.6], [-3.6, -31.4], [3.6, -31.4], [4.6, -28.6]], ramp: 'iron', tone: 1.3, w: 1.2 });
    add({ name: 'Foot ring', type: 'path', pts: rrect(-9.2, -5.6, 9.2, -3, 1), soft: false, ramp: C, tone: 1.2, shade: 0.4, rim: 0.3, clip: d.id });
    add({ name: 'Lamp post', type: 'path', pts: rrect(-1, -33, 1, -28, 0.4), soft: false, ramp: 'iron', tone: 1.2 });
    add({ name: 'Lamp', type: 'path', pts: capsule(-3.4, -38.4, 3.4, -32.4), ...(o.night ? { color: '#ffd070' } : { ramp: pick(pal, 'wait', 'butter'), tone: 0.6 }), shade: 0.3, rim: 0.4, gloss: 0.6 });
    add({ name: 'Lamp cap', type: 'path', pts: rrect(-2.4, -39.6, 2.4, -37.8, 0.8), soft: false, ramp: 'iron', tone: 1.1, shade: 0.3, rim: 0.4 });
    if (o.night) glows.push([0, -35.4]);
    if (o.season === 'winter') snowOn(add, r, [[-6.6, -28.6], [-3.4, -29.4], [3.4, -29.4], [6.6, -28.6]], { ramp: pick(pal, 'snow', 'cream'), th: 1.6 });
  } else {
    const n = max(1, min(3, round(q.n ?? 3)));
    const xs = n === 1 ? [0] : n === 2 ? [-6, 7] : [-13, 0.5, 13];
    const hs = n === 1 ? [20] : n === 2 ? [19, 15] : [17, 21, 14];
    xs.forEach((x, i) => {
      const h = hs[i] + r.range(-1, 1);
      add({ name: 'Cone base', type: 'path', pts: rrect(x - 6.4, -2.6, x + 6.4, 0, 1), soft: false, ramp: 'iron', tone: 1.45, shade: 0.4, rim: 0.35 });
      const c = add({ name: 'Cone', type: 'path', pts: [[x - 4.8, -2.2], [x - 1.3, -h + 1.2], [x, -h], [x + 1.3, -h + 1.2], [x + 4.8, -2.2]], sharp: [0, 4], ramp: C, tone: 0.75, shade: 0.6, rim: 0.5, gloss: 0.35, cast: i ? 0.3 : 0 });
      for (const k of [0.62, 0.36]) add({ name: 'Reflective band', type: 'path', pts: rrect(x - 7, -h * k - 1.4, x + 7, -h * k + 1.2, 0.3), soft: false, ramp: 'cream', tone: 0.08, shade: 0.4, gloss: 0.5, clip: c.id });
      if (o.season === 'winter') snowOn(add, r, [[x - 1.8, -h + 2.4], [x, -h - 0.2], [x + 1.8, -h + 2.4]], { ramp: pick(pal, 'snow', 'cream'), th: 1.3, drips: 0 });
    });
  }
  for (const [x, y] of glows) halo(add, x, y, 9, '#ffd070', 1.1);
  if (glows.length) {
    data.glow = glows.map(([x, y]) => glowAt(x, y, 40, '#ffc060', 0.45, 0.4));
    data.moves = { kind: 'flicker', at: [0, -35], amount: 0.5 };
  }
  return finish(data, {});
}

// ---------- street furniture ----------
// A city bench: slats (wooden slats on curly iron ends), mesh (painted metal mesh), or backless.
export function cityBench(seed, q, o, pal) {
  const style = q.style ?? 'slats';
  const w = round(q.w ?? 50);
  const M = pick(pal, 'metal', 'iron');
  const W = style === 'mesh' ? pick(pal, 'paint3', M) : pick(pal, 'wood', 'oak');
  const { data, add, r, sd } = start(seed, q.name ?? 'City bench', { cat: 'Benches', main: W, accent: M });
  const hw = w / 2;
  const back = style !== 'backless';
  for (const sx of [-1, 1]) {
    const x = sx * (hw - 4);
    add({ name: 'Back leg', type: 'path', pts: [[x - 1.4 * sx, 0], [x - 0.6 * sx, -12], [x - 2.6 * sx, back ? -27 : -12], [x - 0.4 * sx, back ? -27.4 : -12.4], [x + 1.6 * sx, -12], [x + 1.4 * sx, 0]], sharp: [0, 5], ramp: M, tone: 1.35, shade: 0.5, rim: 0.4, gloss: 0.2 });
  }
  if (back) {
    if (style === 'mesh') add({ name: 'Back', type: 'path', pts: rrect(-hw + 2, -27, hw - 2, -16.5, 2), soft: false, ramp: W, tone: 0.8, shade: 0.55, rim: 0.45, texture: 'weave', seed: sd(), gloss: 0.2 });
    else for (const [y0, y1, t] of [[-27, -23.6, 0.85], [-21.6, -18.2, 1]]) add({ name: 'Back slat', type: 'path', pts: rrect(-hw + 1, y0, hw - 1, y1, 1.2), soft: false, ramp: W, tone: t, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(), cast: 0.35 });
  }
  add({ name: 'Seat', type: 'path', pts: rrect(-hw, -13.2, hw, -9.6, 1.4), soft: false, ramp: W, tone: 0.72, shade: 0.55, rim: 0.45, texture: style === 'mesh' ? 'weave' : 'grain', seed: sd(), cast: 0.4 });
  add({ name: 'Seat front', type: 'path', pts: rrect(-hw, -10, hw, -7.4, 1.2), soft: false, ramp: W, tone: 1.35, shade: 0.4, rim: 0.2, texture: style === 'mesh' ? undefined : 'grain', seed: sd() });
  for (const sx of [-1, 1]) {
    const x = sx * (hw - 5);
    add({ name: 'Leg', type: 'path', pts: [[x - 1.8, -7.6], [x + 1.8, -7.6], [x + 1.4, -2.4], [x + 3 * sx, -1.2], [x + 3 * sx, 0], [x - 2, 0], [x - 1.4, -2.4]], soft: false, ramp: M, tone: 1, shade: 0.55, rim: 0.45, gloss: 0.3, cast: 0.35 });
    if (back) add({ name: 'Armrest', type: 'line', pts: [[x - 2 * sx, -22], [x + 0.8 * sx, -18], [x + 1.6 * sx, -14], [x + 2.6 * sx, -13]], ramp: M, tone: 0.9, w: 1.8 });
  }
  if (style !== 'slats') {
    add({ name: 'Seat rail', type: 'path', pts: rrect(-hw + 3, -7.8, hw - 3, -6.2, 0.6), soft: false, ramp: M, tone: 1.2, shade: 0.4, rim: 0.3 });
    if (back) add({ name: 'Back rail', type: 'path', pts: rrect(-hw + 1, -28.4, hw - 1, -26.4, 0.8), soft: false, ramp: M, tone: 0.9, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.3 });
  }
  if (style === 'backless') add({ name: 'Middle leg', type: 'path', pts: rrect(-1.8, -7.6, 1.8, 0, 0.8), soft: false, ramp: M, tone: 1.1, shade: 0.5, rim: 0.4, cast: 0.3 });
  if (q.plaque) add({ name: 'Plaque', type: 'path', pts: rrect(-5, -26.4, 5, -24, 0.6), soft: false, ramp: 'brass', tone: 0.6, gloss: 0.6, shade: 0.3, cast: 0.3 });
  const snow = pick(pal, 'snow', 'cream');
  if (o.season === 'winter') {
    snowOn(add, r, [[-hw, -13.2], [-hw / 2, -13.6], [0, -13.6], [hw / 2, -13.6], [hw, -13.2]], { ramp: snow, th: 2.2, drips: 2 });
    if (back) snowOn(add, r, [[-hw + 1, -27], [0, -27.4], [hw - 1, -27]], { ramp: snow, th: 1.6 });
  }
  if (o.season === 'autumn') {
    for (const [x, a, k] of [[-hw * 0.4, -20, 'autumn'], [hw * 0.25, 30, 'autumn2']]) add({ name: 'Fallen leaf', type: 'path', pts: turnPts([[x - 3, -13.4], [x - 1, -15.4], [x + 2.4, -15], [x + 3.2, -13.4], [x, -12.6]], a, x, -13.6), sharp: [0, 3], ramp: pick(pal, k, 'peach'), tone: 0.6, shade: 0.4, rim: 0.4, cast: 0.4 });
  }
  return finish(data, {});
}

// A bus stop: a shelter (flat or curved roof), glass panels, a lit poster, a little bench, and the stop's own sign
// with its timetable. Night: the poster and the roof light glow.
export function busStop(seed, q, o, pal) {
  const M = pick(pal, 'metal', 'iron');
  const { data, add, r, sd } = start(seed, q.name ?? 'Bus stop', { cat: 'Bus stops', main: M, accent: pick(pal, 'glass', 'sky') });
  const night = o.night;
  const roof = q.roof ?? 'flat';
  const x0 = -34;
  const x1 = 34;
  for (const x of [x0 + 1.6, x1 - 1.6]) add({ name: 'Post', type: 'path', pts: rrect(x - 1.5, -58, x + 1.5, 0, 0.8), soft: false, ramp: M, tone: 1.05, shade: 0.55, rim: 0.5, gloss: 0.3 });
  glass(add, rrect(x0 + 3.4, -52, -2, -12, 1), { ramp: pick(pal, 'glass', 'sky'), night: false, tone: 0.7, name: 'Glass panel' });
  add({ name: 'Panel rail', type: 'path', pts: rrect(x0 + 3, -13, x1 - 3, -10.6, 0.6), soft: false, ramp: M, tone: 1.1, shade: 0.4, rim: 0.4 });
  // (the poster, lit from inside)
  const ad = q.ad ?? 'cup';
  const posterR = pick(pal, 'poster', 'butter');
  add({ name: 'Poster frame', type: 'path', pts: rrect(0, -54, x1 - 3, -13, 1.4), soft: false, ramp: M, tone: 0.9, shade: 0.45, rim: 0.5, gloss: 0.3, cast: 0.3 });
  const pz = add({ name: 'Poster', type: 'path', pts: rrect(2.4, -51.6, x1 - 5.4, -15.4, 0.8), soft: false, ramp: posterR, tone: night ? 0.05 : 0.45, shade: night ? 0.1 : 0.35, gloss: 0.2, ...(night ? { rim: 0.2 } : { rim: 0.3 }) });
  pict(add, ad, 16.4, -37, 15, { ramp: pick(pal, 'paint', 'coral'), ramp2: pick(pal, 'paint', 'coral'), ramp3: pick(pal, 'paint2', 'butter'), back: posterR, backTone: night ? 0.05 : 0.45, tone: 0.4, clip: pz.id });
  word(add, q.word ?? 'YUM', 16.4, -22, 5.2, { ramp: pick(pal, 'paint3', 'indigo'), tone: 0.9, clip: pz.id });
  // (the roof)
  if (roof === 'curved') {
    add({ name: 'Roof', type: 'path', pts: ribbon(arc(0, -42, 40, 20, 200, 340, 12), 3.6, 3.6), ramp: pick(pal, 'paint', M), tone: 0.85, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.45 });
  } else {
    add({ name: 'Roof', type: 'path', pts: rrect(x0 - 5, -62, x1 + 5, -57, 1.6), soft: false, ramp: pick(pal, 'paint', M), tone: 0.85, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.45 });
    add({ name: 'Roof edge', type: 'path', pts: rrect(x0 - 5, -58, x1 + 5, -55.4, 1), soft: false, ramp: pick(pal, 'paint', M), tone: 1.4, shade: 0.4, rim: 0.2 });
  }
  add({ name: 'Roof light', type: 'path', pts: rrect(-14, -56, 14, -54, 0.8), soft: false, ...(night ? { color: '#fff4d0', flat: true } : { ramp: 'cream', tone: 0.5 }), shade: 0.3, outline: !night });
  // (the bench inside)
  add({ name: 'Bench', type: 'path', pts: rrect(x0 + 6, -17.6, -6, -14.6, 1), soft: false, ramp: pick(pal, 'wood', 'oak'), tone: 0.75, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(), cast: 0.4 });
  for (const x of [x0 + 9, -9]) add({ name: 'Bench leg', type: 'path', pts: rrect(x - 1, -14.8, x + 1, 0, 0.5), soft: false, ramp: M, tone: 1.2, shade: 0.4, rim: 0.4 });
  // (the stop's sign)
  const sx = x0 - 10;
  add({ name: 'Sign pole', type: 'path', pts: rrect(sx - 1.3, -70, sx + 1.3, 0, 0.7), soft: false, ramp: pick(pal, 'steel', 'slate'), tone: 0.85, shade: 0.6, rim: 0.5, gloss: 0.35 });
  add({ name: 'Stop sign', type: 'ellipse', e: { cx: sx, cy: -72, rx: 7.6, ry: 7.6 }, ramp: pick(pal, 'sign', 'leaf'), tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.35 });
  word(add, 'BUS', sx, -72, 4.4, { ramp: 'cream', tone: 0.05, w: 0.95 });
  add({ name: 'Timetable', type: 'path', pts: rrect(sx - 5, -60, sx + 5, -46, 1), soft: false, ramp: 'cream', tone: 0.25, shade: 0.4, rim: 0.4, texture: 'stripes', seed: sd(), cast: 0.35 });
  add({ name: 'Timetable band', type: 'path', pts: rrect(sx - 5, -60, sx + 5, -56.6, 0.8), soft: false, ramp: pick(pal, 'sign', 'leaf'), tone: 0.7, shade: 0.3 });
  if (o.season === 'winter') {
    const sn = pick(pal, 'snow', 'cream');
    if (roof === 'curved') snowOn(add, r, arc(0, -44.4, 40, 20, 205, 335, 8), { ramp: sn, th: 2.4, drips: 2 });
    else snowOn(add, r, [[x0 - 5, -62], [x0 + 14, -62.4], [0, -62.6], [x1 - 14, -62.4], [x1 + 5, -62]], { ramp: sn, th: 2.6, drips: 2 });
    snowOn(add, r, arc(sx, -72, 7.4, 7.4, 205, 335, 6), { ramp: sn, th: 1.4, drips: 0 });
  }
  if (night) {
    halo(add, 16, -34, 18, '#fff0c8', 0.9);
    data.glow = [glowAt(16, -34, 70, '#fff0c8', 0.42, 0), glowAt(0, -54, 50, LIT, 0.3, 0)];
  }
  return finish(data, { tags: ['wait', 'sit'] });
}

// A fire hydrant (painted in one of the theme's paints); winter: snow on its bonnet.
export function hydrant(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint', 'coral');
  const { data, add, r } = start(seed, q.name ?? 'Fire hydrant', { cat: 'Hydrants', main: C, accent: pick(pal, 'steel', 'slate') });
  add({ name: 'Flange', type: 'path', pts: rrect(-7.4, -3, 7.4, 0, 1.2), soft: false, ramp: C, tone: 1.35, shade: 0.5, rim: 0.4 });
  const hb = add({ name: 'Body', type: 'path', pts: [[-5, -2.6], [-5.5, -10], [-5.2, -16.6], [5.2, -16.6], [5.5, -10], [5, -2.6]], sharp: [0, 5], ramp: C, tone: 0.85, shade: 0.6, rim: 0.5, gloss: 0.35 });
  if (q.stripes) for (const y of [-14, -8.4]) add({ name: 'Candy stripe', type: 'path', pts: [[-7, y + 1.6], [7, y - 2.4], [7, y + 0.6], [-7, y + 4.6]], soft: false, ramp: pick(pal, q.stripes, 'cream'), tone: 0.2, shade: 0.4, clip: hb.id });
  for (const sx of [-1, 1]) {
    add({ name: 'Side cap', type: 'path', pts: rrect(sx < 0 ? -9.6 : 5, -13.2, sx < 0 ? -5 : 9.6, -8.8, 1.2), soft: false, ramp: C, tone: 0.95, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.4 });
    add({ name: 'Nut', type: 'path', pts: oval(sx * 10.2, -11, 1.4, 1.6, 6), soft: false, ramp: pick(pal, 'steel', 'slate'), tone: 0.7, shade: 0.4, gloss: 0.5 });
  }
  add({ name: 'Collar', type: 'path', pts: rrect(-6.4, -18.4, 6.4, -15.8, 1), soft: false, ramp: C, tone: 1.1, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.35 });
  add({ name: 'Bonnet', type: 'path', pts: [[-5.4, -18], [-5, -21.4], [-2.4, -23.8], [0, -24.4], [2.4, -23.8], [5, -21.4], [5.4, -18]], sharp: [0, 6], ramp: pick(pal, q.cap ?? 'paint2', C), tone: 0.7, shade: 0.55, rim: 0.55, gloss: 0.45, cast: 0.35 });
  add({ name: 'Top nut', type: 'path', pts: oval(0, -25.4, 1.8, 1.4, 6), soft: false, ramp: pick(pal, 'steel', 'slate'), tone: 0.6, gloss: 0.5, shade: 0.4 });
  add({ name: 'Pumper cap', type: 'path', pts: oval(0, -10.6, 2.9, 2.9, 6, PI / 6), soft: false, ramp: C, tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.4, cast: 0.4 });
  add({ name: 'Chain', type: 'line', pts: [[-6.6, -9], [-5, -6.4], [-2.4, -6], [-1.4, -8.2]], ramp: pick(pal, 'steel', 'slate'), tone: 1.2, w: 0.7 });
  if (q.bolts) for (const x of [-3.8, 3.8]) add({ name: 'Bolt', type: 'ellipse', e: { cx: x, cy: -1.5, rx: 0.9, ry: 0.8 }, ramp: pick(pal, 'steel', 'slate'), tone: 0.6, gloss: 0.4 });
  if (o.season === 'winter') snowOn(add, r, [[-5.6, -18.6], [-4.4, -22], [-1.6, -24.6], [1.6, -24.6], [4.4, -22], [5.6, -18.6]], { ramp: pick(pal, 'snow', 'cream'), th: 2 });
  return finish(data, { tags: ['water'] });
}

// A post box: pillar (round, domed) or box (on legs, a curved top). Winter: snow.
export function postBox(seed, q, o, pal) {
  const style = q.style ?? 'pillar';
  const C = pick(pal, q.paint ?? 'paint', 'coral');
  const { data, add, r, sd } = start(seed, q.name ?? (style === 'pillar' ? 'Pillar post box' : 'Mailbox'), { cat: 'Post', main: C, accent: 'cream' });
  if (style === 'pillar') {
    add({ name: 'Base', type: 'path', pts: rrect(-8.4, -4.4, 8.4, 0, 1.2), soft: false, ramp: C, tone: 1.4, shade: 0.5, rim: 0.4 });
    add({ name: 'Body', type: 'path', pts: rrect(-7.2, -37, 7.2, -3.6, 2), soft: false, ramp: C, tone: 0.85, shade: 0.6, rim: 0.5, gloss: 0.3 });
    add({ name: 'Cap rim', type: 'path', pts: rrect(-8.8, -38.6, 8.8, -35.6, 1.2), soft: false, ramp: C, tone: 1, shade: 0.45, rim: 0.5, gloss: 0.3, cast: 0.4 });
    add({ name: 'Cap', type: 'path', pts: [[-8.4, -38.2], [-7.8, -41.4], [-4.6, -44.2], [0, -45.2], [4.6, -44.2], [7.8, -41.4], [8.4, -38.2]], sharp: [0, 6], ramp: C, tone: 0.7, shade: 0.55, rim: 0.55, gloss: 0.4 });
    add({ name: 'Slot lip', type: 'path', pts: rrect(-5.4, -32.4, 5.4, -30.4, 0.8), soft: false, ramp: C, tone: 0.6, shade: 0.4, rim: 0.5, cast: 0.5 });
    add({ name: 'Slot', type: 'path', pts: rrect(-4.8, -30.4, 4.8, -28.8, 0.6), soft: false, ramp: C, tone: 3, shade: 0.2 });
    add({ name: 'Plate', type: 'path', pts: rrect(-4.6, -25.4, 4.6, -17.6, 0.8), soft: false, ramp: 'cream', tone: 0.2, shade: 0.4, rim: 0.4, texture: 'stripes', seed: sd(), cast: 0.35 });
    add({ name: 'Door', type: 'path', pts: rrect(-5.4, -15.4, 5.4, -5.6, 1), soft: false, ramp: C, tone: 1, shade: 0.4, rim: 0.3, edge: 0.4 });
    add({ name: 'Keyhole plate', type: 'ellipse', e: { cx: 3, cy: -10.5, rx: 1, ry: 1.2 }, ramp: 'brass', tone: 0.6, gloss: 0.5 });
    pict(add, q.mark ?? 'heart', 0, -40.6, 3.8, { ramp2: 'brass', ramp3: 'brass', tone: 0.5 });
    if (o.season === 'winter') snowOn(add, r, [[-8.6, -38.8], [-6, -43.4], [0, -45.8], [6, -43.4], [8.6, -38.8]], { ramp: pick(pal, 'snow', 'cream'), th: 2.6 });
  } else {
    for (const x of [-6.5, 6.5]) add({ name: 'Leg', type: 'path', pts: rrect(x - 1.6, -9, x + 1.6, 0, 0.6), soft: false, ramp: C, tone: 1.3, shade: 0.5, rim: 0.4 });
    add({ name: 'Box', type: 'path', pts: rtop(-10, -38, 10, -8, 9), ramp: C, tone: 0.8, shade: 0.6, rim: 0.5, gloss: 0.3, cast: 0.3 });
    add({ name: 'Lid', type: 'path', pts: [[-8.6, -28], [-8.4, -32], [-6, -35.6], [0, -36.8], [6, -35.6], [8.4, -32], [8.6, -28], [6.8, -26.6], [-6.8, -26.6]], sharp: [0, 6], ramp: C, tone: 0.6, shade: 0.5, rim: 0.55, gloss: 0.4, cast: 0.4 });
    add({ name: 'Handle', type: 'path', pts: rrect(-3.4, -29.6, 3.4, -27.6, 0.8), soft: false, ramp: pick(pal, 'steel', 'slate'), tone: 0.6, gloss: 0.5, cast: 0.4 });
    add({ name: 'Plate', type: 'path', pts: rrect(-5.6, -22, 5.6, -14, 0.8), soft: false, ramp: 'cream', tone: 0.15, shade: 0.4, rim: 0.4, cast: 0.3 });
    pict(add, q.mark ?? 'heart', 0, -18, 5.4, { ramp2: C, tone: 0.5 });
    add({ name: 'Foot band', type: 'path', pts: rrect(-10.4, -10.4, 10.4, -8, 0.6), soft: false, ramp: C, tone: 1.3, shade: 0.4, rim: 0.3 });
    add({ name: 'Flag arm', type: 'path', pts: rrect(10, -30, 11.6, -18, 0.6), soft: false, ramp: pick(pal, 'paint', 'coral'), tone: 0.6, shade: 0.4, rim: 0.4, cast: 0.4 });
    add({ name: 'Flag', type: 'path', pts: rrect(10, -34, 16, -29, 0.8), soft: false, ramp: pick(pal, 'paint', 'coral'), tone: 0.5, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.4 });
    add({ name: 'Flag pin', type: 'ellipse', e: { cx: 10.8, cy: -19, rx: 0.9, ry: 0.9 }, ramp: pick(pal, 'steel', 'slate'), tone: 0.4, gloss: 0.5 });
    if (o.season === 'winter') snowOn(add, r, arc(0, -29, 10, 9, 190, 350, 8), { ramp: pick(pal, 'snow', 'cream'), th: 2.6 });
  }
  return finish(data, { tags: ['letters', 'post'] });
}

// A litter bin: round (slatted, with a lid), trio (three recycling bins, coloured lids and their pictures), or
// wheelie (a wheelie bin with its handle).
export function litterBin(seed, q, o, pal) {
  const style = q.style ?? 'round';
  const M = pick(pal, 'metal', 'iron');
  const { data, add, r } = start(seed, q.name ?? (style === 'trio' ? 'Recycling bins' : style === 'wheelie' ? 'Wheelie bin' : 'Litter bin'), { cat: 'Bins', main: style === 'round' ? M : pick(pal, 'paint3', 'sky'), accent: 'cream' });
  const sn = pick(pal, 'snow', 'cream');
  if (style === 'round') {
    add({ name: 'Foot', type: 'path', pts: rrect(-8, -2, 8, 0, 0.8), soft: false, ramp: M, tone: 1.4, shade: 0.4 });
    const b = add({ name: 'Bin', type: 'path', pts: [[-7.4, -1.6], [-8.4, -22], [8.4, -22], [7.4, -1.6]], soft: false, ramp: M, tone: 0.95, shade: 0.6, rim: 0.5, gloss: 0.3 });
    for (const x of [-4.4, -1.4, 1.6, 4.6]) add({ name: 'Slat gap', type: 'line', pts: [[x * 1.05, -20], [x, -3.6]], ramp: M, tone: 1.9, w: 0.8, clip: b.id });
    add({ name: 'Band', type: 'path', pts: rrect(-8.6, -16, 8.6, -13.6, 0.6), soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.5, shade: 0.4, rim: 0.4, cast: 0.3 });
    pict(add, q.mark ?? 'leaf', 0, -8.4, 6, { ramp: pick(pal, 'paint2', 'butter'), tone: 0.4 });
    add({ name: 'Rim', type: 'path', pts: rrect(-9.4, -24, 9.4, -21.4, 1), soft: false, ramp: M, tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.4 });
    add({ name: 'Lid', type: 'path', pts: [[-8, -23.6], [-6, -27.4], [-2.6, -29], [2.6, -29], [6, -27.4], [8, -23.6]], sharp: [0, 5], ramp: M, tone: 0.75, shade: 0.5, rim: 0.55, gloss: 0.4, cast: 0.35 });
    add({ name: 'Opening', type: 'path', pts: rrect(-4.6, -27.2, 4.6, -24.6, 1), soft: false, ramp: M, tone: 2.8, shade: 0.2 });
    if (o.season === 'winter') snowOn(add, r, [[-8, -24], [-5, -28.2], [0, -29.6], [5, -28.2], [8, -24]], { ramp: sn, th: 2 });
  } else if (style === 'trio') {
    const cols = [pick(pal, 'paint3', 'sky'), pick(pal, 'leaf2', 'moss'), pick(pal, 'paint2', 'butter')];
    const marks = ['milk', 'leaf', 'drop'];
    [-13, 0, 13].forEach((x, i) => {
      add({ name: 'Bin', type: 'path', pts: [[x - 5.4, 0], [x - 6, -20], [x + 6, -20], [x + 5.4, 0]], soft: false, ramp: 'slate', tone: 0.6 + i * 0.1, shade: 0.6, rim: 0.5, gloss: 0.25, cast: i ? 0.3 : 0 });
      add({ name: 'Lid', type: 'path', pts: rrect(x - 6.6, -23, x + 6.6, -19.4, 1.4), soft: false, ramp: cols[i], tone: 0.6, shade: 0.5, rim: 0.55, gloss: 0.4, cast: 0.4 });
      add({ name: 'Label', type: 'path', pts: rrect(x - 4, -16, x + 4, -7, 1), soft: false, ramp: cols[i], tone: 0.4, shade: 0.4, rim: 0.4 });
      pict(add, marks[i], x, -11.5, 6, { ramp: 'cream', ramp2: cols[i], tone: 0.1 });
      if (o.season === 'winter') snowOn(add, r, [[x - 6.6, -23], [x, -23.4], [x + 6.6, -23]], { ramp: sn, th: 1.6, drips: 0 });
    });
  } else {
    const C = pick(pal, q.paint ?? 'paint3', 'sky');
    add({ name: 'Bin', type: 'path', pts: [[-8, -2], [-9.6, -30], [9.6, -30], [8, -2]], soft: false, ramp: C, tone: 0.85, shade: 0.6, rim: 0.5, gloss: 0.25 });
    add({ name: 'Ridge', type: 'path', pts: rrect(-9.4, -22, 9.4, -19.6, 0.6), soft: false, ramp: C, tone: 1.1, shade: 0.4, rim: 0.3 });
    add({ name: 'Lid', type: 'path', pts: rrect(-11, -33.4, 11.2, -29.4, 1.4), soft: false, ramp: C, tone: 0.6, shade: 0.5, rim: 0.55, gloss: 0.35, cast: 0.4 });
    add({ name: 'Handle', type: 'path', pts: rrect(-12.4, -31, -9.4, -26, 1), soft: false, ramp: 'iron', tone: 1.2, shade: 0.4, rim: 0.4 });
    wheel(add, -6.6, -2.6, 3.4, { tyre: 'iron', hub: 'slate' });
    add({ name: 'Number', type: 'path', pts: rrect(-4, -16, 4, -9.6, 1), soft: false, ramp: 'cream', tone: 0.15, shade: 0.3 });
    word(add, String(q.number ?? 12), 0, -12.8, 4, { ramp: C, tone: 1.4, w: 0.9 });
    if (o.season === 'winter') snowOn(add, r, [[-11, -33.4], [0, -33.8], [11.2, -33.4]], { ramp: sn, th: 2.2 });
    if (o.season === 'autumn') add({ name: 'Leaves poking out', type: 'path', pts: [[-6, -33], [-4, -37.4], [-1, -34.4], [2, -38], [5, -34.2], [7.6, -36.6], [8, -33]], sharp: [0, 6], ramp: pick(pal, 'autumn', 'peach'), tone: 0.6, shade: 0.4, rim: 0.4, texture: 'leaves', seed: 5 });
  }
  return finish(data, { tags: ['bin', 'tidy'] });
}

// A vending machine: drinks behind glass on three shelves, buttons, a coin slot, a hatch, a lit top panel.
// Night: its front glows.
export function vendingMachine(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint', 'coral');
  const { data, add, r, sd } = start(seed, q.name ?? 'Vending machine', { cat: 'Machines', main: C, accent: pick(pal, 'glass', 'sky') });
  const night = o.night;
  const goods = q.goods ?? 'drinks';
  add({ name: 'Foot', type: 'path', pts: rrect(-12, -2.4, 12, 0, 0.8), soft: false, ramp: 'iron', tone: 1.5, shade: 0.4 });
  add({ name: 'Body', type: 'path', pts: rrect(-13, -60, 13, -1.6, 3), soft: false, ramp: C, tone: 0.85, shade: 0.6, rim: 0.5, gloss: 0.25 });
  add({ name: 'Top panel', type: 'path', pts: rrect(-11, -57.4, 11, -49, 2), soft: false, ...(night ? { color: '#fff6e6' } : { ramp: 'cream', tone: 0.25 }), shade: 0.3, rim: 0.4, gloss: 0.3 });
  pict(add, q.mark ?? (goods === 'snacks' ? 'star' : 'drop'), -6.4, -53.2, 6.4, { ramp: C, ramp2: C, ramp3: pick(pal, 'paint2', 'butter'), tone: 0.6 });
  word(add, q.word ?? (goods === 'snacks' ? 'SNAX' : 'COLD'), 3.4, -53.2, 4.4, { ramp: C, tone: 0.9 });
  const g = glass(add, rrect(-11, -47, 4.6, -16, 1.4), { ramp: pick(pal, 'glass', 'sky'), night, lit: '#eaf6ff', tone: 0.75, shine: false, name: 'Window' });
  const cols = [pick(pal, 'paint', 'coral'), pick(pal, 'paint2', 'butter'), pick(pal, 'paint3', 'sky'), pick(pal, 'leaf', 'leaf')];
  for (const [row, y] of [[0, -38], [1, -28.4], [2, -18.8]].map(([a, b]) => [a, b])) {
    add({ name: 'Shelf', type: 'line', pts: [[-11, y + 1.4], [4.6, y + 1.4]], ramp: 'slate', tone: 1.4, w: 0.9, clip: g.id });
    for (let i = 0; i < 3; i++) {
      const x = -7.6 + i * 5;
      const c = cols[(row + i) % cols.length];
      if (goods === 'snacks') add({ name: 'Snack', type: 'path', pts: rrect(x - 2, y - 5.6, x + 2, y + 1, 0.8), soft: false, ramp: c, tone: 0.5, shade: 0.4, rim: 0.4, gloss: 0.3, clip: g.id });
      else add({ name: row === 1 ? 'Can' : 'Bottle', type: 'path', pts: row === 1 ? rrect(x - 1.7, y - 5, x + 1.7, y + 1, 1) : [[x - 1.6, y + 1], [x - 1.6, y - 3.6], [x - 0.7, y - 5.4], [x - 0.7, y - 6.8], [x + 0.7, y - 6.8], [x + 0.7, y - 5.4], [x + 1.6, y - 3.6], [x + 1.6, y + 1]], soft: row === 1 ? false : undefined, sharp: row === 1 ? undefined : [0, 3, 4, 7], ramp: c, tone: 0.5, shade: 0.45, rim: 0.4, gloss: 0.4, clip: g.id });
    }
  }
  add({ name: 'Shine', type: 'path', pts: [[-10, -16], [-6.4, -16], [1, -47], [-2.6, -47]], soft: false, color: '#ffffff', flat: true, alpha: night ? 0.12 : 0.28, outline: false, clip: g.id });
  add({ name: 'Buttons', type: 'path', pts: rrect(6.4, -45, 10.6, -30, 1), soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.45, shade: 0.4, rim: 0.4, texture: 'stripes', seed: sd(), cast: 0.3 });
  add({ name: 'Coin slot', type: 'path', pts: rrect(7, -27, 10, -21, 1), soft: false, ramp: 'slate', tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.3 });
  add({ name: 'Slot', type: 'line', pts: [[8.5, -26], [8.5, -22.6]], ramp: 'slate', tone: 3, w: 0.7 });
  add({ name: 'Hatch', type: 'path', pts: rrect(-10, -12.6, 4, -4.6, 1.2), soft: false, ramp: C, tone: 2.2, shade: 0.3 });
  add({ name: 'Flap', type: 'path', pts: rrect(-9.4, -12, 3.4, -8.4, 1), soft: false, ramp: 'slate', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.4, cast: 0.35 });
  void r;
  if (night) {
    halo(add, -3, -32, 20, '#e8f4ff', 0.9);
    data.glow = [glowAt(-3, -32, 64, '#dff0ff', 0.4, 0)];
  }
  return finish(data, { tags: ['drinks', 'buy', 'shop'] });
}

// A ticket machine or cash machine: a kiosk with a screen, keys, a card slot, a canopy. Night: its screen glows.
export function cashMachine(seed, q, o, pal) {
  const C = pick(pal, q.paint ?? 'paint3', 'sky');
  const { data, add, r, sd } = start(seed, q.name ?? 'Ticket machine', { cat: 'Machines', main: C, accent: 'cream' });
  const night = o.night;
  add({ name: 'Plinth', type: 'path', pts: rrect(-10, -4, 10, 0, 1), soft: false, ramp: 'slate', tone: 1.2, shade: 0.5, rim: 0.4 });
  add({ name: 'Body', type: 'path', pts: rtop(-9, -50, 9, -3.6, 4), ramp: C, tone: 0.85, shade: 0.6, rim: 0.5, gloss: 0.25 });
  add({ name: 'Canopy', type: 'path', pts: rrect(-11.4, -54, 11.4, -49, 2), soft: false, ramp: C, tone: 0.6, shade: 0.5, rim: 0.55, gloss: 0.35, cast: 0.45 });
  pict(add, q.mark ?? 'ticket', 0, -51.5, 5, { ramp3: pick(pal, 'paint2', 'butter'), ramp2: C, tone: 0.3 });
  add({ name: 'Screen frame', type: 'path', pts: rrect(-7, -45, 7, -32, 1.4), soft: false, ramp: 'slate', tone: 1.4, shade: 0.4, rim: 0.4 });
  glass(add, rrect(-5.6, -43.6, 5.6, -33.4, 1), { ramp: pick(pal, 'glass', 'sky'), night, lit: '#d8f4ff', tone: 0.4, name: 'Screen' });
  add({ name: 'Keypad', type: 'path', pts: rrect(-6, -29, 2, -21, 1), soft: false, ramp: 'slate', tone: 0.5, shade: 0.4, rim: 0.4, texture: 'blocks', seed: sd(), cast: 0.3 });
  add({ name: 'Card slot', type: 'path', pts: rrect(3.6, -28.6, 7, -26.6, 0.6), soft: false, ramp: 'slate', tone: 2.4 });
  add({ name: 'Card light', type: 'ellipse', e: { cx: 5.3, cy: -24.6, rx: 0.8, ry: 0.8 }, ...(night ? { color: '#b8ffb0', flat: true } : { ramp: 'leaf', tone: 0.4 }) });
  add({ name: 'Tray', type: 'path', pts: rrect(-6, -16, 6, -11, 1.2), soft: false, ramp: 'slate', tone: 2.2, shade: 0.3 });
  add({ name: 'Tray lip', type: 'path', pts: rrect(-6.6, -12, 6.6, -10, 0.8), soft: false, ramp: 'slate', tone: 0.6, gloss: 0.4, cast: 0.3 });
  if (o.season === 'winter') snowOn(add, r, [[-11.4, -54], [0, -54.4], [11.4, -54]], { ramp: pick(pal, 'snow', 'cream'), th: 2 });
  if (night) {
    halo(add, 0, -38.5, 13, '#d8f4ff', 0.8);
    data.glow = [glowAt(0, -38, 44, '#d8f0ff', 0.35, 0)];
  }
  return finish(data, { tags: ['tickets', 'buy'] });
}

// A parking meter: one head or a pair on a yoke; a dome window with its dial, a coin slot, a knob.
export function parkingMeter(seed, q, o, pal) {
  const M = pick(pal, 'metal', 'iron');
  const C = pick(pal, q.paint ?? 'steel', 'slate');
  const { data, add, r } = start(seed, q.name ?? 'Parking meter', { cat: 'Street', main: C, accent: M });
  const two = q.pair ?? false;
  add({ name: 'Foot', type: 'path', pts: rrect(-3.4, -2, 3.4, 0, 0.8), soft: false, ramp: M, tone: 1.3, shade: 0.5 });
  add({ name: 'Post', type: 'path', pts: rrect(-1.5, -32, 1.5, -1.6, 0.8), soft: false, ramp: M, tone: 1, shade: 0.6, rim: 0.5, gloss: 0.25 });
  const heads = two ? [-6.4, 6.4] : [0];
  if (two) add({ name: 'Yoke', type: 'path', pts: rrect(-8, -33.6, 8, -30.6, 1.2), soft: false, ramp: M, tone: 0.9, shade: 0.5, rim: 0.5, cast: 0.35 });
  for (const x of heads) {
    add({ name: 'Head', type: 'path', pts: rtop(x - 5.4, -48, x + 5.4, -31, 5), ramp: C, tone: 0.75, shade: 0.6, rim: 0.55, gloss: 0.4, cast: 0.3 });
    const w = glass(add, [[x - 3.8, -38], ...arc(x, -42.6, 3.8, 3.8, 180, 360, 8), [x + 3.8, -38]], { ramp: pick(pal, 'glass', 'sky'), tone: 0.2, name: 'Dome window' });
    add({ name: 'Dial', type: 'line', pts: arc(x, -40, 2.6, 2.6, 200, 340, 6), ramp: pick(pal, 'paint', 'coral'), tone: 0.6, w: 1, clip: w.id });
    add({ name: 'Needle', type: 'line', pts: [[x, -39.4], [x + 1.6, -42.4]], ramp: 'iron', tone: 1.6, w: 0.6 });
    add({ name: 'Coin slot', type: 'path', pts: rrect(x - 2.4, -35.6, x + 2.4, -33.8, 0.6), soft: false, ramp: C, tone: 2.6 });
    add({ name: 'Knob', type: 'ellipse', e: { cx: x + (two ? (x < 0 ? -5.6 : 5.6) : 5.8), cy: -36, rx: 1.4, ry: 1.6 }, ramp: pick(pal, 'paint2', 'butter'), tone: 0.5, gloss: 0.5, shade: 0.4 });
    if (o.season === 'winter') snowOn(add, r, arc(x, -43, 5.4, 5, 195, 345, 6), { ramp: pick(pal, 'snow', 'cream'), th: 1.6, drips: 0 });
  }
  return finish(data, { tags: ['parking', 'coins'] });
}

// ---------- plants ----------
// A planter: trough (a long concrete or wooden planter with mixed plants), round (a big pot with a clipped ball or
// cone), or tiered (two boxes, one above the other). Seasons change what grows in it.
export function planter(seed, q, o, pal) {
  const style = q.style ?? 'trough';
  const P = pick(pal, q.pot ?? 'stone', 'stone');
  const { data, add, r, sd } = start(seed, q.name ?? 'Planter', { cat: 'Plants', main: P, accent: pick(pal, 'leaf', 'leaf') });
  const season = o.season;
  const pp = { leaf: pick(pal, 'leaf', 'leaf'), leaf2: pick(pal, 'leaf2', 'moss'), bloom: pick(pal, 'bloom', 'rose'), bloom2: pick(pal, 'bloom2', 'butter'), autumn: pick(pal, 'autumn', 'peach'), fresh: pick(pal, 'fresh', 'leaf'), snow: pick(pal, 'snow', 'cream'), wood: pick(pal, 'wood', 'bark') };
  if (style === 'trough') {
    const w = round(q.w ?? 46);
    const flowers = season === 'winter' ? 'grass' : season === 'autumn' ? 'daisies' : 'tulips';
    plant(add, r, { x: -w * 0.24, y: -12, kind: 'shrub', s: 18, pal: pp, season, sd: sd() });
    plant(add, r, { x: w * 0.22, y: -12, kind: q.second ?? 'ball', s: 20, pal: pp, season, sd: sd() });
    plant(add, r, { x: -w * 0.02, y: -12, kind: flowers, s: 12, pal: season === 'autumn' ? { ...pp, bloom: pp.autumn, bloom2: pp.bloom2 } : pp, season, sd: sd() });
    pot(add, r, { x: 0, y: 0, w, h: 13, kind: 'trough', ramp: P, tone: 0.9, texture: q.pot === 'wood' ? 'grain' : 'speckle', sd: sd() });
    if (season === 'winter') snowOn(add, r, [[-w / 2 - 0.8, -14.2], [0, -14.6], [w / 2 + 0.8, -14.2]], { ramp: pp.snow, th: 1.6, drips: 0 });
  } else if (style === 'round') {
    add({ name: 'Saucer', type: 'path', pts: rrect(-11, -1.8, 11, 0, 0.8), soft: false, ramp: P, tone: 1.2, shade: 0.4, rim: 0.4 });
    plant(add, r, { x: 0, y: -15, kind: q.plant ?? 'ball', s: 30, pal: pp, season, sd: sd() });
    if (season !== 'winter') add({ name: 'Bow', type: 'path', pts: [[0, -21], [-4, -23.4], [-3.6, -18.8], [0, -20.6], [3.6, -18.8], [4, -23.4]], sharp: [0, 3], ramp: pick(pal, 'cloth', 'coral'), tone: 0.55, shade: 0.4, rim: 0.4, cast: 0.35 });
    for (const sx of [-1, 1]) add({ name: 'Handle', type: 'path', pts: [[sx * 10.4, -12.4], [sx * 13.4, -12], [sx * 13.6, -8.6], [sx * 10.6, -8.2]], sharp: [0, 3], ramp: P, tone: 0.95, shade: 0.5, rim: 0.4 });
    pot(add, r, { x: 0, y: -1.6, w: 22, h: 15, kind: 'round', ramp: P, tone: 0.85, sd: sd() });
    add({ name: 'Pot band', type: 'line', pts: [[-10.4, -9.6], [10.4, -9.6]], ramp: P, tone: 0.4, w: 1.2 });
    plant(add, r, { x: -6, y: -16.4, kind: season === 'winter' ? 'grass' : 'daisies', s: 6, pal: { ...pp, bloom: pp.bloom2 }, season, sd: sd() });
    if (season === 'winter') snowOn(add, r, [[-10.4, -17.4], [0, -17.6], [10.4, -17.4]], { ramp: pp.snow, th: 1.4, drips: 0 });
  } else {
    pot(add, r, { x: 0, y: 0, w: 34, h: 12, kind: 'trough', ramp: P, tone: 1, sd: sd() });
    plant(add, r, { x: -6, y: -12, kind: season === 'winter' ? 'grass' : 'daisies', s: 10, pal: pp, season, sd: sd() });
    add({ name: 'Upper post', type: 'path', pts: rrect(-1.4, -30, 1.4, -12, 0.6), soft: false, ramp: pp.wood, tone: 1, rim: 0.4 });
    plant(add, r, { x: 0, y: -32, kind: season === 'winter' ? 'fern' : 'tulips', s: 10, pal: pp, season, sd: sd() });
    pot(add, r, { x: 0, y: -28, w: 22, h: 8, kind: 'trough', ramp: P, tone: 0.8, sd: sd() });
  }
  return finish(data, { tags: ['plants', 'green'] });
}
// A street tree (round or tall), in its grate with a little guard; `lights`: fairy lights, lit at night.
export function cityTree(seed, q, o, pal) {
  const { data, add, r, sd } = start(seed, q.name ?? 'Street tree', { cat: 'Trees', main: pick(pal, 'leaf', 'leaf'), accent: pick(pal, 'wood', 'bark') });
  const h = round(q.h ?? 76);
  const pp = { leaf: pick(pal, 'leaf', 'leaf'), leaf2: pick(pal, 'leaf2', 'moss'), bloom: pick(pal, 'bloom', 'rose'), bloom2: pick(pal, 'bloom2', 'rose'), autumn: pick(pal, 'autumn', 'peach'), autumn2: pick(pal, 'autumn2', 'butter'), snow: pick(pal, 'snow', 'cream'), wood: pick(pal, 'wood', 'bark'), metal: pick(pal, 'metal', 'iron') };
  const t = streetTree(add, r, { x: 0, h, pal: pp, season: o.season, guard: q.guard ?? true, lights: !!q.lights, night: o.night, sd: sd(), kind: q.kind ?? 'round' });
  if (o.night && q.lights) data.glow = [glowAt(0, t.cy + t.ry * 0.2, 70, '#ffe7a0', 0.32, 0.08)];
  return finish(data, { moves: o.season === 'winter' ? undefined : { kind: 'sway', pivot: [0, 0], amount: 0.06, period: 2.4 }, tags: ['tree', 'shade'] });
}
// A hanging flower basket on its chains (it swings): petunias in spring and summer, orange in autumn, evergreen and
// berries in winter.
export function hangingBasket(seed, q, o, pal) {
  const W = pick(pal, 'wood', 'oak');
  const { data, add, r, sd } = start(seed, q.name ?? 'Hanging basket', { cat: 'Plants', rests: 'hang', main: W, accent: pick(pal, 'bloom', 'rose') });
  const season = o.season;
  const M = pick(pal, 'metal', 'iron');
  add({ name: 'Hook ring', type: 'line', pts: arc(0, 1.6, 1.4, 1.6, 0, 360, 10), ramp: M, tone: 1, w: 0.9 });
  for (const x of [-9, 0.4, 9]) add({ name: 'Chain', type: 'line', pts: [[0, 3], [x, 22]], ramp: M, tone: 1.3, w: 0.7 });
  const bloom = season === 'autumn' ? pick(pal, 'autumn', 'peach') : pick(pal, 'bloom', 'rose');
  const bloom2 = season === 'autumn' ? pick(pal, 'autumn2', 'butter') : pick(pal, 'bloom2', 'butter');
  const leaf = pick(pal, 'leaf', 'leaf');
  add({ name: 'Leaves', type: 'path', pts: lumpPts(r, 0, 20, 12.6, 5, 0.12, 12), ramp: season === 'winter' ? pick(pal, 'leaf2', 'moss') : leaf, tone: 0.85, shade: 0.55, rim: 0.4, texture: 'leaves', seed: sd() });
  for (const [x, len] of [[-9, 13], [-3, 9], [8, 12]]) add({ name: 'Trailing stem', type: 'path', pts: [[x - 1.6, 24], [x - 2.4, 24 + len * 0.5], [x - 0.6, 24 + len], [x + 0.8, 24 + len * 0.45], [x + 1.4, 24]], sharp: [2], ramp: leaf, tone: 0.75, shade: 0.5, rim: 0.4, texture: 'leaves', seed: sd(), cast: 0.3 });
  add({ name: 'Basket', type: 'path', pts: [[-11, 22], [11, 22], [9.4, 26.6], [5.4, 30], [-5.4, 30], [-9.4, 26.6]], sharp: [0, 1], ramp: W, tone: 0.9, shade: 0.55, rim: 0.4, texture: 'weave', seed: sd(), cast: 0.4 });
  add({ name: 'Basket rim', type: 'path', pts: rrect(-11.6, 21, 11.6, 23.4, 1), soft: false, ramp: W, tone: 0.7, shade: 0.4, rim: 0.5, cast: 0.3 });
  if (season === 'winter') {
    for (const x of [-5, 1, 6]) add({ name: 'Berry', type: 'ellipse', e: { cx: x, cy: 17.4 + (x % 2), rx: 1.5, ry: 1.5 }, ramp: pick(pal, 'cloth', 'coral'), tone: 0.5, gloss: 0.6, shade: 0.4 });
    snowOn(add, r, [[-11, 17], [-4, 14.6], [4, 14.6], [11, 17]], { ramp: pick(pal, 'snow', 'cream'), th: 1.8 });
  } else {
    for (const [x, y, k] of [[-7, 16.4, 0], [-1.4, 14.2, 1], [4.6, 15.4, 0], [9, 18, 1], [-10, 20, 1]]) add({ name: 'Flower', type: 'path', pts: starPts(x, y, 2.8, 1.5, 5, r.range(0, 70)), ramp: k ? bloom2 : bloom, tone: 0.4, shade: 0.4, rim: 0.35, cast: 0.3 });
  }
  return finish(data, { moves: { kind: 'pendulum', pivot: [0, 0], len: 24, period: 1.6 }, tags: ['flowers', 'hanging'] });
}

// ---------- the street's bits ----------
// Bollards in a row (two to four), round-topped, a reflective band, a chain between them.
export function bollards(seed, q, o, pal) {
  const M = pick(pal, q.paint ?? 'metal', 'iron');
  const { data, add, r } = start(seed, q.name ?? 'Bollards', { cat: 'Street', main: M, accent: 'cream' });
  const n = max(2, min(4, round(q.n ?? 3)));
  const gap = 20;
  const xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * gap);
  for (let i = 0; i < n - 1; i++) add({ name: 'Chain', type: 'line', pts: [[xs[i] + 3, -14], [xs[i] + gap / 2, -9.6], [xs[i + 1] - 3, -14]], ramp: pick(pal, 'steel', 'slate'), tone: 1.1, w: 1.1 });
  for (const x of xs) {
    const b = add({ name: 'Bollard', type: 'path', pts: [[x - 3.6, 0], [x - 3.8, -15], [x - 2.6, -18.6], [x, -19.6], [x + 2.6, -18.6], [x + 3.8, -15], [x + 3.6, 0]], sharp: [0, 6], ramp: M, tone: 0.9, shade: 0.6, rim: 0.55, gloss: 0.35, cast: 0.3 });
    add({ name: 'Reflective band', type: 'path', pts: rrect(x - 4, -13.6, x + 4, -11, 0.3), soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.3, shade: 0.4, gloss: 0.5, clip: b.id });
    add({ name: 'Chain ring', type: 'ellipse', e: { cx: x, cy: -14.4, rx: 1.2, ry: 1.2 }, ramp: pick(pal, 'steel', 'slate'), tone: 0.8, gloss: 0.4 });
    if (o.season === 'winter') snowOn(add, r, [[x - 3.8, -15.6], [x - 2, -19], [x, -20], [x + 2, -19], [x + 3.8, -15.6]], { ramp: pick(pal, 'snow', 'cream'), th: 1.6, drips: 0 });
  }
  return finish(data, { tags: ['barrier'] });
}
// A street clock on its fluted post: a round face with its four marks and hands, a little crown. Night: its face
// glows.
export function streetClock(seed, q, o, pal) {
  const M = pick(pal, 'metal', 'iron');
  const { data, add, r } = start(seed, q.name ?? 'Street clock', { cat: 'Clocks', main: M, accent: 'cream' });
  const h = round(q.h ?? 66);
  const night = o.night;
  add({ name: 'Foot', type: 'path', pts: [[0, 0], [-7.4, 0], [-7.4, -3], [-5, -5], [-3.6, -10], [0, -10]], mirror: true, sharp: [1, 2], ramp: M, tone: 1.15, shade: 0.6, rim: 0.45, gloss: 0.2 });
  const pst = add({ name: 'Post', type: 'path', pts: rrect(-2.6, -h + 8, 2.6, -9.6, 1.2), soft: false, ramp: M, tone: 1, shade: 0.6, rim: 0.5, gloss: 0.25 });
  for (const x of [-1, 1]) add({ name: 'Flute', type: 'line', pts: [[x, -h + 10], [x, -12]], ramp: M, tone: 1.7, w: 0.6, clip: pst.id });
  add({ name: 'Collar', type: 'path', pts: rrect(-4, -h + 6, 4, -h + 9, 1), soft: false, ramp: M, tone: 0.8, rim: 0.5, gloss: 0.3, cast: 0.35 });
  const cy = -h - 4;
  add({ name: 'Case', type: 'ellipse', e: { cx: 0, cy, rx: 10.4, ry: 10.4 }, ramp: M, tone: 0.85, shade: 0.55, rim: 0.55, gloss: 0.35, cast: 0.35 });
  add({ name: 'Face', type: 'ellipse', e: { cx: 0, cy, rx: 8.2, ry: 8.2 }, ...(night ? { color: '#fff4d8' } : { ramp: 'cream', tone: 0.15 }), shade: night ? 0.05 : 0.3, gloss: 0.3 });
  for (const a of [0, 90, 180, 270]) add({ name: 'Mark', type: 'line', pts: [[cos(a * DEG) * 6.2, cy + sin(a * DEG) * 6.2], [cos(a * DEG) * 7.4, cy + sin(a * DEG) * 7.4]], ramp: M, tone: 1.4, w: 1 });
  add({ name: 'Hour hand', type: 'line', pts: [[0, cy], [2.6, cy - 3.2]], ramp: M, tone: 1.6, w: 1.2 });
  add({ name: 'Minute hand', type: 'line', pts: [[0, cy], [-0.6, cy - 6]], ramp: M, tone: 1.6, w: 0.8 });
  add({ name: 'Pin', type: 'ellipse', e: { cx: 0, cy, rx: 0.9, ry: 0.9 }, ramp: 'brass', tone: 0.5, gloss: 0.5 });
  add({ name: 'Crown', type: 'path', pts: [[0, cy - 17.4], [-1.4, cy - 14.4], [-4.4, cy - 12.6], [-3, cy - 10.6], [0, cy - 11.4]], mirror: true, ramp: M, tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.4, cast: 0.3 });
  if (o.season === 'winter') snowOn(add, r, arc(0, cy, 10.4, 10.4, 205, 335, 7), { ramp: pick(pal, 'snow', 'cream'), th: 1.8 });
  if (night) {
    halo(add, 0, cy, 14, '#fff0c8', 0.8);
    data.glow = [glowAt(0, cy, 48, '#fff0c8', 0.36, 0)];
  }
  return finish(data, { tags: ['time', 'landmark'] });
}
// A plaza fountain: a stone basin, a column with a bowl, water falling in soft sheets (frozen in winter: ice,
// icicles and snow).
export function fountain(seed, q, o, pal) {
  const S = pick(pal, 'stone', 'stone');
  const Wt = pick(pal, 'water', 'sky');
  const { data, add, r, sd } = start(seed, q.name ?? 'Plaza fountain', { cat: 'Fountains', main: S, accent: Wt });
  const winter = o.season === 'winter';
  const w = round(q.w ?? 30);
  add({ name: 'Basin', type: 'path', pts: rrect(-w, -12, w, 0, 3), soft: false, ramp: S, tone: 1, shade: 0.6, rim: 0.4, texture: 'blocks', seed: sd() });
  add({ name: 'Water', type: 'path', pts: rrect(-w + 1.6, -15.4, w - 1.6, -12.6, 1.4), soft: false, ramp: winter ? 'slate' : Wt, tone: winter ? 0.2 : 0.5, shade: 0.3, gloss: 0.6, rim: 0.4 });
  add({ name: 'Basin rim', type: 'path', pts: rrect(-w - 2, -14, w + 2, -10.4, 1.6), soft: false, ramp: S, tone: 0.75, shade: 0.45, rim: 0.55, cast: 0.4, texture: 'speckle', seed: sd() });
  add({ name: 'Column', type: 'path', pts: [[0, -12], [-3.6, -12], [-2.6, -22], [-3.4, -30], [0, -30]], mirror: true, ramp: S, tone: 0.9, shade: 0.6, rim: 0.45, texture: 'speckle', seed: sd() });
  add({ name: 'Bowl', type: 'path', pts: [[0, -29], [-14, -34], [-15, -36.4], [0, -36.4]], mirror: true, ramp: S, tone: 0.8, shade: 0.55, rim: 0.5, cast: 0.4, texture: 'speckle', seed: sd() });
  add({ name: 'Spout', type: 'path', pts: [[0, -36], [-1.8, -36], [-1.4, -42], [-2.4, -44], [0, -45.4]], mirror: true, ramp: S, tone: 0.7, shade: 0.5, rim: 0.5, cast: 0.3 });
  if (!winter) {
    for (const sx of [-1, 1]) {
      add({ name: 'Falling water', type: 'path', pts: [[sx * 14.4, -36], [sx * 17.6, -33], [sx * 20, -24], [sx * 21, -15], [sx * 18.4, -15], [sx * 17.4, -24], [sx * 15.4, -32]], ramp: Wt, tone: 0.25, shade: 0.2, gloss: 0.5, alpha: 0.75, outline: false });
      add({ name: 'Jet', type: 'line', pts: [[sx * 0.4, -45], [sx * 3, -49], [sx * 6, -47.4], [sx * 8.6, -40]], ramp: Wt, tone: 0.2, w: 1.4, alpha: 0.85 });
    }
    add({ name: 'Ripple', type: 'line', pts: arc(-12, -14, 4, 0.8, 180, 360, 6), ramp: 'cream', tone: 0.1, w: 0.6, alpha: 0.7 });
    add({ name: 'Ripple', type: 'line', pts: arc(13, -14, 5, 0.9, 180, 360, 6), ramp: 'cream', tone: 0.1, w: 0.6, alpha: 0.7 });
  } else {
    for (const x of [-12, -6, 7, 12]) add({ name: 'Icicle', type: 'path', pts: [[x - 1.2, -34.6], [x + 1.2, -34.6], [x + 0.1, -29.6 - (x % 3)]], sharp: [0, 1, 2], ramp: 'slate', tone: 0.15, shade: 0.3, gloss: 0.6 });
    snowOn(add, r, [[-15, -36.4], [-7, -37], [0, -37.2], [7, -37], [15, -36.4]], { ramp: pick(pal, 'snow', 'cream'), th: 2 });
    snowOn(add, r, [[-w - 2, -14], [-w / 2, -14.4], [0, -14.4], [w / 2, -14.4], [w + 2, -14]], { ramp: pick(pal, 'snow', 'cream'), th: 1.8, drips: 2 });
  }
  return finish(data, { tags: ['water', 'landmark', 'wish'] });
}
// A sculpture on a plinth (goofy modern art): stack (three balancing pebbles), twist (a tall twisted ribbon), heart
// (a giant shiny heart), or rings (three rings in a pile).
export function sculpture(seed, q, o, pal) {
  const kind = q.kind ?? 'stack';
  const S = pick(pal, 'stone', 'stone');
  const C = pick(pal, q.paint ?? 'paint', 'coral');
  const { data, add, r, sd } = start(seed, q.name ?? 'Sculpture', { cat: 'Sculptures', main: S, accent: C });
  add({ name: 'Plinth', type: 'path', pts: rrect(-13, -16, 13, 0, 1.4), soft: false, ramp: S, tone: 1, shade: 0.6, rim: 0.4, texture: 'speckle', seed: sd() });
  add({ name: 'Plinth top', type: 'path', pts: rrect(-15, -19, 15, -15, 1.2), soft: false, ramp: S, tone: 0.7, shade: 0.45, rim: 0.55, cast: 0.4 });
  add({ name: 'Plaque', type: 'path', pts: rrect(-6, -11, 6, -6, 0.6), soft: false, ramp: 'brass', tone: 0.6, gloss: 0.6, shade: 0.3, texture: 'stripes', seed: 3 });
  add({ name: 'Step', type: 'path', pts: rrect(-17, -2.6, 17, 0, 0.8), soft: false, ramp: S, tone: 1.2, shade: 0.4, rim: 0.4, texture: 'speckle', seed: sd() });
  add({ name: 'Spotlight', type: 'path', pts: [[19, 0], [18, -3.6], [21.4, -6.4], [24, -4], [22.4, 0]], soft: false, ramp: 'iron', tone: 1.1, shade: 0.4, rim: 0.4, gloss: 0.3 });
  add({ name: 'Spotlight lens', type: 'path', pts: [[21.4, -6.4], [24, -4], [23, -3.4], [20.8, -5.6]], soft: false, ramp: 'butter', tone: 0.3, gloss: 0.6 });
  let top = -19;
  if (kind === 'stack') {
    const cols = [C, pick(pal, 'paint2', 'butter'), pick(pal, 'paint3', 'sky')];
    let y = -19;
    [[11, 6.4, -6], [8.4, 5.6, 9], [6, 5, -14]].forEach(([rx, ry, a], i) => {
      const cx = (i === 1 ? 2.2 : i === 2 ? -1 : 0) + r.range(-0.6, 0.6);
      add({ name: 'Pebble', type: 'path', pts: turnPts(lumpPts(r, cx, y - ry, rx, ry, 0.06, 14), a, cx, y - ry), ramp: cols[i], tone: 0.6, shade: 0.6, rim: 0.55, gloss: 0.45, cast: 0.45 });
      add({ name: 'Glint', type: 'path', pts: starPts(cx - rx * 0.45, y - ry * 1.45, 1.8, 0.6, 4, 0), color: '#ffffff', flat: true, alpha: 0.8, outline: false });
      y -= ry * 1.86;
    });
    top = y;
  } else if (kind === 'twist') {
    const sp = Array.from({ length: 9 }, (_, i) => [sin((i / 8) * PI * 1.6) * 7, -19 - i * 6]);
    add({ name: 'Twist', type: 'path', pts: ribbon(sp, 8, 3), ramp: C, tone: 0.6, shade: 0.6, rim: 0.55, gloss: 0.5, cast: 0.4 });
    add({ name: 'Twist light', type: 'line', pts: sp.slice(1, 7).map(([x, y]) => [x - 1.6, y]), ramp: C, tone: 0.1, w: 1.2, alpha: 0.7 });
    add({ name: 'Twist cup', type: 'path', pts: rrect(-6, -22, 6, -18.6, 1.2), soft: false, ramp: 'brass', tone: 0.6, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.4 });
    add({ name: 'Tip ball', type: 'ellipse', e: { cx: sp[8][0], cy: sp[8][1] - 2, rx: 2.6, ry: 2.6 }, ramp: pick(pal, 'paint2', 'butter'), tone: 0.4, shade: 0.4, rim: 0.5, gloss: 0.6 });
    top = -67;
  } else if (kind === 'heart') {
    pict(add, 'heart', 0, -36, 34, { ramp2: C, tone: 0.55, shade: 0.55, rim: 0.55 });
    add({ name: 'Glint', type: 'path', pts: starPts(-8, -44, 3.4, 1.2, 4, 0), color: '#ffffff', flat: true, alpha: 0.85, outline: false });
    add({ name: 'Heart shine', type: 'line', pts: arc(-6.4, -40, 6, 6, 200, 270, 6), color: '#ffffff', w: 1.4, alpha: 0.55 });
    add({ name: 'Heart stand', type: 'path', pts: rrect(-3, -22, 3, -18.6, 1), soft: false, ramp: 'brass', tone: 0.6, gloss: 0.5, cast: 0.3 });
    top = -52;
  } else {
    const cols = [C, pick(pal, 'paint2', 'butter'), pick(pal, 'paint3', 'sky')];
    [[-5, -26, 9, 6.6, -12], [6, -27, 8.4, 7.2, 14], [0, -38.6, 7.6, 6.6, 4]].forEach(([x, y, rx, ry, a], i) => {
      add({ name: 'Ring', type: 'line', pts: turnPts(arc(x, y, rx, ry, 0, 360, 18), a, x, y), ramp: cols[i], tone: 0.5, w: 4.2 });
      add({ name: 'Ring light', type: 'line', pts: turnPts(arc(x, y, rx - 0.8, ry - 0.8, 200, 290, 5), a, x, y), ramp: cols[i], tone: 0, w: 1.2, alpha: 0.8 });
    });
    top = -46;
  }
  if (o.season === 'winter') {
    snowOn(add, r, [[-15, -19], [0, -19.4], [15, -19]], { ramp: pick(pal, 'snow', 'cream'), th: 1.8, drips: 2 });
    if (kind === 'stack') snowOn(add, r, [[-4, top + 3.6], [-1, top + 0.8], [2, top + 3.4]], { ramp: pick(pal, 'snow', 'cream'), th: 1.6, drips: 0 });
  }
  return finish(data, { tags: ['art', 'landmark'] });
}
// A sandwich board: an A-frame chalkboard with a chalk word and a chalk picture.
export function chalkBoard(seed, q, o, pal) {
  const W = pick(pal, 'wood', 'oak');
  const B = pick(pal, 'board', 'slate');
  const { data, add, r, sd } = start(seed, q.name ?? 'Sandwich board', { cat: 'Signs', main: W, accent: B });
  add({ name: 'Back leg', type: 'line', pts: [[-6.4, -34], [-12, 0]], ramp: W, tone: 1.6, w: 2 });
  add({ name: 'Back leg', type: 'line', pts: [[6.4, -34], [12, 0]], ramp: W, tone: 1.6, w: 2 });
  add({ name: 'Frame', type: 'path', pts: [[-7.4, -36], [7.4, -36], [11.4, -1], [-11.4, -1]], soft: false, ramp: W, tone: 0.85, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd() });
  const bd = add({ name: 'Board', type: 'path', pts: [[-5.6, -33.4], [5.6, -33.4], [9, -4], [-9, -4]], soft: false, ramp: B, tone: 2.3, shade: 0.4, rim: 0.2, texture: 'speckle', seed: sd() });
  word(add, q.word ?? 'SOUP', 0, -27.2, 4.6, { color: '#f4f0e8', w: 0.8, clip: bd.id });
  pict(add, q.mark ?? 'cup', 0, -16, 10, { ramp: 'cream', ramp2: 'cream', ramp3: pick(pal, 'paint2', 'butter'), tone: 0.1, shade: 0.1, rim: 0, back: B, backTone: 2.3, clip: bd.id });
  add({ name: 'Chalk line', type: 'line', pts: [[-6, -8.4], [-2, -9], [2, -8.2], [6, -8.8]], color: '#f4f0e8', w: 0.6, alpha: 0.8, clip: bd.id });
  add({ name: 'Hinge', type: 'path', pts: rrect(-3, -37.4, 3, -35, 0.8), soft: false, ramp: 'brass', tone: 0.6, gloss: 0.5, cast: 0.3 });
  void r;
  return finish(data, { tags: ['menu', 'read'] });
}
// A zebra crossing: a strip of road with its white stripes and the kerb behind (lies on the floor).
export function crosswalk(seed, q, o, pal) {
  const Rd = pick(pal, 'road', 'slate');
  const { data, add, r, sd } = start(seed, q.name ?? 'Zebra crossing', { cat: 'Street', layer: 'back', main: Rd, accent: 'cream' });
  const w = round(q.w ?? 110);
  add({ name: 'Kerb', type: 'path', pts: rrect(-w / 2, -11, w / 2, -7.6, 0.8), soft: false, ramp: pick(pal, 'stone', 'stone'), tone: 0.6, shade: 0.4, rim: 0.5, texture: 'blocks', seed: sd() });
  const road = add({ name: 'Road', type: 'path', pts: rrect(-w / 2, -8, w / 2, 0, 0.8), soft: false, ramp: Rd, tone: 1.4, shade: 0.4, rim: 0.2, texture: 'speckle', seed: sd() });
  const n = round(w / 16);
  const rainbow = [pick(pal, 'paint', 'coral'), pick(pal, 'cone', 'peach'), pick(pal, 'paint2', 'butter'), pick(pal, 'leaf', 'leaf'), pick(pal, 'paint3', 'sky'), pick(pal, 'sign', 'lavender')];
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + 6 + i * ((w - 12) / (n - 0.6));
    add({ name: 'Stripe', type: 'path', pts: [[x + 1.4, -7.2], [x + 8.6, -7.2], [x + 7.6, -0.8], [x, -0.8]], soft: false, ramp: q.rainbow ? rainbow[i % rainbow.length] : q.paint ? pick(pal, q.paint, 'cream') : 'cream', tone: q.rainbow ? 0.4 : 0.12, shade: 0.3, rim: 0.3, clip: road.id });
  }
  add({ name: 'Kerb edge', type: 'line', pts: [[-w / 2, -7.8], [w / 2, -7.8]], ramp: pick(pal, 'stone', 'stone'), tone: 1.6, w: 0.7 });
  add({ name: 'Drain', type: 'path', pts: rrect(w / 2 - 14, -7.6, w / 2 - 4, -5.2, 0.6), soft: false, ramp: 'iron', tone: 1.4, shade: 0.3, texture: 'weave', seed: sd(), clip: road.id });
  add({ name: 'Road line', type: 'path', pts: rrect(-w / 2, -1.6, -w / 2 + 3, -0.4, 0.3), soft: false, ramp: pick(pal, 'paint2', 'butter'), tone: 0.3, clip: road.id });
  void r;
  return finish(data, { contact: false, tags: ['road', 'crossing'] });
}
// A manhole: its cover in the road, and maybe a striped steam stack (the steam is an effect: city steam).
export function manhole(seed, q, o, pal) {
  const Rd = pick(pal, 'road', 'slate');
  const M = pick(pal, 'iron', 'iron');
  const { data, add, r, sd } = start(seed, q.name ?? 'Manhole', { cat: 'Street', layer: 'back', main: Rd, accent: M });
  add({ name: 'Road patch', type: 'path', pts: lumpPts(r, 0, -3, 22, 3.4, 0.05, 14, 0.2), ramp: Rd, tone: 1.3, shade: 0.4, rim: 0.2, texture: 'speckle', seed: sd() });
  add({ name: 'Cover rim', type: 'ellipse', e: { cx: q.stack ? -6 : 0, cy: -3, rx: 11, ry: 2.6 }, ramp: M, tone: 0.9, shade: 0.4, rim: 0.4, gloss: 0.3 });
  const c = add({ name: 'Cover', type: 'ellipse', e: { cx: q.stack ? -6 : 0, cy: -3.2, rx: 9.4, ry: 2 }, ramp: M, tone: 1.3, shade: 0.4, rim: 0.3, texture: 'weave', seed: sd() });
  add({ name: 'Cover ring', type: 'line', pts: arc(q.stack ? -6 : 0, -3.2, 5.6, 1.1, 0, 360, 14), ramp: M, tone: 0.7, w: 0.6, clip: c.id });
  add({ name: 'Puddle', type: 'ellipse', e: { cx: q.stack ? -18 : 14, cy: -1.6, rx: 5, ry: 1.1 }, ramp: pick(pal, 'water', 'sky'), tone: 0.6, shade: 0.2, gloss: 0.6, rim: 0.3 });
  if (!q.stack) {
    const cn = pick(pal, 'cone', 'peach');
    add({ name: 'Cone base', type: 'path', pts: rrect(-20, -2.4, -10, 0, 0.8), soft: false, ramp: 'iron', tone: 1.4, shade: 0.4 });
    const cc = add({ name: 'Cone', type: 'path', pts: [[-18.6, -2], [-15.8, -15], [-15, -15.6], [-14.2, -15], [-11.4, -2]], sharp: [0, 4], ramp: cn, tone: 0.75, shade: 0.6, rim: 0.5, gloss: 0.35 });
    add({ name: 'Reflective band', type: 'path', pts: rrect(-21, -9.6, -9, -7.6, 0.3), soft: false, ramp: 'cream', tone: 0.08, clip: cc.id });
  }
  if (q.stack) {
    const st = pick(pal, 'cone', 'peach');
    const s = add({ name: 'Steam stack', type: 'path', pts: [[8, -2], [8.6, -30], [9.6, -31.4], [16.4, -31.4], [17.4, -30], [18, -2]], sharp: [0, 5], ramp: st, tone: 0.75, shade: 0.6, rim: 0.5, gloss: 0.35, cast: 0.3 });
    for (const y of [-25, -16, -7]) add({ name: 'Stripe', type: 'path', pts: rrect(6, y - 2.2, 20, y + 2.2, 0.2), soft: false, ramp: 'cream', tone: 0.1, shade: 0.4, clip: s.id });
    add({ name: 'Stack foot', type: 'path', pts: rrect(6, -3, 20, 0.4, 1), soft: false, ramp: 'iron', tone: 1.5, shade: 0.4, rim: 0.3 });
  }
  return finish(data, { contact: false, tags: ['road', 'steam'] });
}
// A drinking fountain on its pedestal, a push button, a little water bowl for dogs at its foot.
export function drinkFountain(seed, q, o, pal) {
  const S = pick(pal, q.pot ?? 'stone', 'stone');
  const { data, add, r, sd } = start(seed, q.name ?? 'Drinking fountain', { cat: 'Street', main: S, accent: pick(pal, 'water', 'sky') });
  add({ name: 'Base', type: 'path', pts: rrect(-7, -3, 7, 0, 1), soft: false, ramp: S, tone: 1.2, shade: 0.5, rim: 0.4 });
  add({ name: 'Pedestal', type: 'path', pts: [[0, -3], [-4.4, -3], [-3.4, -18], [-4.6, -24], [0, -24]], mirror: true, ramp: S, tone: 0.9, shade: 0.6, rim: 0.45, texture: 'speckle', seed: sd() });
  add({ name: 'Bowl', type: 'path', pts: [[0, -23], [-9.4, -25.4], [-10, -28], [0, -28]], mirror: true, ramp: pick(pal, 'steel', 'slate'), tone: 0.6, shade: 0.5, rim: 0.55, gloss: 0.5, cast: 0.4 });
  add({ name: 'Spout', type: 'path', pts: rrect(-1.2, -31, 1.2, -27.4, 0.6), soft: false, ramp: pick(pal, 'steel', 'slate'), tone: 0.4, gloss: 0.6 });
  add({ name: 'Jet', type: 'line', pts: [[0.4, -31], [2.6, -34], [4.6, -32.4], [5.6, -28.4]], ramp: pick(pal, 'water', 'sky'), tone: 0.2, w: 1.1, alpha: 0.85 });
  add({ name: 'Button', type: 'path', pts: rrect(-8.6, -24.6, -5.6, -22.2, 0.8), soft: false, ramp: pick(pal, 'paint', 'coral'), tone: 0.5, gloss: 0.5, cast: 0.3 });
  add({ name: 'Dog bowl', type: 'path', pts: [[8, -0.2], [7, -3.2], [15, -3.2], [14, -0.2]], soft: false, ramp: pick(pal, 'paint3', 'sky'), tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.3 });
  add({ name: 'Bowl water', type: 'path', pts: rrect(7.6, -3.6, 14.4, -2.6, 0.4), soft: false, ramp: pick(pal, 'water', 'sky'), tone: 0.2, gloss: 0.6 });
  add({ name: 'Bowl rim', type: 'path', pts: rrect(-10.6, -28.6, 10.6, -26.8, 0.8), soft: false, ramp: pick(pal, 'steel', 'slate'), tone: 0.4, shade: 0.3, rim: 0.5, gloss: 0.5 });
  add({ name: 'Plaque', type: 'path', pts: rrect(-2.4, -16, 2.4, -11, 0.6), soft: false, ramp: 'brass', tone: 0.6, gloss: 0.5, shade: 0.3 });
  add({ name: 'Pipe', type: 'line', pts: [[3.6, -4], [6.4, -3.4], [8, -2.6]], ramp: pick(pal, 'steel', 'slate'), tone: 1, w: 1 });
  void r;
  return finish(data, { tags: ['water', 'drink'] });
}
// Newspaper boxes: two or three boxes of their own colours and heights, a paper behind each window, coin boxes.
export function newsBoxes(seed, q, o, pal) {
  const { data, add, r, sd } = start(seed, q.name ?? 'Newspaper boxes', { cat: 'Street', main: pick(pal, 'paint', 'coral'), accent: 'cream' });
  const n = max(2, min(3, round(q.n ?? 3)));
  const cols = [pick(pal, 'paint', 'coral'), pick(pal, 'paint3', 'sky'), pick(pal, 'paint2', 'butter')];
  const xs = n === 2 ? [-7, 7] : [-14, 0, 14];
  xs.forEach((x, i) => {
    const h = [26, 30, 24][i] + r.range(-1, 1);
    const C = cols[i % 3];
    for (const lx of [x - 4.4, x + 4.4]) add({ name: 'Leg', type: 'path', pts: rrect(lx - 1, -6, lx + 1, 0, 0.4), soft: false, ramp: 'iron', tone: 1.4, shade: 0.4 });
    add({ name: 'Box', type: 'path', pts: rrect(x - 6.4, -h, x + 6.4, -5.4, 1.6), soft: false, ramp: C, tone: 0.8, shade: 0.6, rim: 0.5, gloss: 0.25, cast: i ? 0.3 : 0 });
    const w = glass(add, rrect(x - 4.8, -h + 3, x + 4.8, -h + 13, 1), { ramp: pick(pal, 'glass', 'sky'), tone: 0.6, shine: false, name: 'Window' });
    add({ name: 'Paper', type: 'path', pts: rrect(x - 3.6, -h + 4.6, x + 3.6, -h + 14, 0.4), soft: false, ramp: 'paper', tone: 0.2, shade: 0.3, texture: 'stripes', seed: sd(), clip: w.id });
    add({ name: 'Handle', type: 'path', pts: rrect(x - 3, -h + 14.6, x + 3, -h + 16.2, 0.6), soft: false, ramp: pick(pal, 'steel', 'slate'), tone: 0.5, gloss: 0.5, cast: 0.3 });
    add({ name: 'Coin box', type: 'path', pts: rrect(x + 1, -h - 4.4, x + 5.4, -h + 0.4, 1), soft: false, ramp: pick(pal, 'steel', 'slate'), tone: 0.7, shade: 0.5, rim: 0.5, gloss: 0.4, cast: 0.35 });
    if (o.season === 'winter') snowOn(add, r, [[x - 6.4, -h], [x - 2.4, -h - 0.4], [x + 1, -h - 0.2]], { ramp: pick(pal, 'snow', 'cream'), th: 1.6, drips: 0 });
  });
  return finish(data, { tags: ['news', 'read'] });
}
