// The Mochi lab (docs/studio.md, "Generators"): the game's own Mochi genes (data/mochi-genes.js, data/mochi-breed.js)
// rolled by the hundred and bred by the thousand, to see the rarities as players will meet them:
//   rollStats(n)     n eggs as the game hatches them: how many of each rarity and coat (against their odds)
//   coatColours()    every coat's colours, checked bright (rares must look rare: bright, never murky), the dark
//                    Mutations excepted (dark on purpose, their eyes glowing)
//   breedOdds()      each coat passed on from one parent with it, and from two: in how many eggs, and how many
//                    eggs a player waits on average, against finding one wild: rare, but reachable
//   courseDraft()    a race course: its ground and walls, water, glide drops and legs, with a difficulty
//                    curve (an easy start, a breather, the hardest near the end), within the course rules
import { rollMochi, rarityOf, COATS, RARITIES } from '../../../src/data/mochi-genes.js';
import { breedGenes, COAT_PASS } from '../../../src/data/mochi-breed.js';
import { lookOf } from '../../../src/render/wagashi.js';
import { rngOf } from './gen.js';

export function rollStats(n = 2000, seed0 = 1) {
  const byRarity = Object.fromEntries(RARITIES.map((r) => [r, 0]));
  const byCoat = {};
  const samples = [];
  for (let i = 0; i < n; i++) {
    const g = rollMochi(seed0 + i * 7919);
    byRarity[rarityOf(g)] = (byRarity[rarityOf(g)] ?? 0) + 1;
    if (g.coat) byCoat[g.coat] = (byCoat[g.coat] ?? 0) + 1;
    if (samples.length < 120) samples.push(g);
  }
  return { n, byRarity, byCoat, samples };
}

const luma = (hex) => {
  const v = parseInt(String(hex).slice(1, 7), 16);
  return (0.2126 * ((v >> 16) & 255) + 0.7152 * ((v >> 8) & 255) + 0.0722 * (v & 255)) / 255;
};
const sat = (hex) => {
  const v = parseInt(String(hex).slice(1, 7), 16);
  const c = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((x) => x / 255);
  const mx = Math.max(...c);
  const mn = Math.min(...c);
  return mx === 0 ? 0 : (mx - mn) / mx;
};
// Every coat seen as players see it: a Mochi drawn with the coat beside the same Mochi without, compared by the
// colour of what's drawn (how bright, how strong, how far from plain). A rare must stand out and never look duller
// than a plain one; the dark Mutations are dark on purpose. `draw(ctx, genes, x, y)` draws one (the studio passes
// the game's own Mochi drawing); returns [{ coat, tier, bright, strength, apart, dull }].
export function coatColours(draw) {
  const pic = (g) => {
    const c = document.createElement('canvas');
    c.width = 200;
    c.height = 220;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    draw(ctx, g, 100, 200);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    let L = 0;
    let S = 0;
    let R = 0;
    let G2 = 0;
    let B = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 200) continue;
      const hex = `#${[d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
      n++;
      L += luma(hex);
      S += sat(hex);
      R += d[i];
      G2 += d[i + 1];
      B += d[i + 2];
    }
    return n ? { L: L / n, S: S / n, rgb: [R / n, G2 / n, B / n] } : null;
  };
  const out = [];
  for (const [coat, odds, tier] of COATS) {
    let bright = 0;
    let strength = 0;
    let apart = 0;
    let duller = 0;
    const k = 3;
    for (let s = 1; s <= k; s++) {
      const seed = 4000 + s * 97;
      const with_ = pic(rollMochi(seed, { coat }));
      const plain = pic(rollMochi(seed, { coat: null }));
      if (!with_ || !plain) continue;
      bright += with_.L / k;
      strength += with_.S / k;
      apart += Math.hypot(...with_.rgb.map((v, i) => v - plain.rgb[i])) / k;
      if (with_.S < plain.S - 0.04 && with_.L < plain.L) duller++;
    }
    const dark = tier === 'mutation';
    out.push({ coat, tier, odds, bright: Math.round(bright * 100) / 100, strength: Math.round(strength * 100) / 100, apart: Math.round(apart), dull: !dark && (duller >= 2 || apart < 10), dark });
  }
  return out;
}

// For each coat tier: a baby's chance of it from one parent with it, from two; the eggs to wait for one on average
// that way, and wild (any egg).
export function breedOdds(trials = 3000, seed = 1) {
  const r = rngOf(seed);
  const out = [];
  for (const [coat, odds, tier] of COATS.filter(([, , t], i, all) => all.findIndex(([, , u]) => u === t) === i)) {
    const parent = (with_) => ({ ...rollMochi(r.int(1, 1e6), with_ ? { coat } : {}), name: 'p', seed: r.int(1, 1e6) });
    let one = 0;
    let two = 0;
    for (let i = 0; i < trials; i++) {
      if (breedGenes(parent(true), parent(false), r.int(1, 1e9), r).coat === coat) one++;
      if (breedGenes(parent(true), parent(true), r.int(1, 1e9), r).coat === coat) two++;
    }
    const p1 = one / trials;
    const p2 = two / trials;
    out.push({ tier, coat, wild: odds, pass: COAT_PASS[tier] ?? 0, one: Math.round(p1 * 1000) / 1000, two: Math.round(p2 * 1000) / 1000, waitWild: Math.round(1 / odds), waitOne: p1 > 0 ? Math.round(1 / p1) : null, waitTwo: p2 > 0 ? Math.round(1 / p2) : null });
  }
  return out;
}

// ---------- race course drafts ----------
// A course within the rules (world/stadium.js): start ~220, walls 120 to 170 high (the climb's own step), water at
// the ground's height, a glide only off a height with a drop of 300 or more under it, a finish on the flat; it
// rises at most 470 above where it began. `focus` weighs the legs (run, climb, swim, glide); `hard` 0..1.
export const FOCI = { run: 'Run', climb: 'Climb', swim: 'Swim', glide: 'Glide', mixed: 'Mixed' };
export function courseDraft({ focus = 'mixed', hard = 0.5, length = 2000 } = {}, seed = 1) {
  const r = rngOf(seed);
  const G = 600;
  const start = 220;
  const finish = start + length;
  const W = finish + 300;
  // the difficulty curve: six beats, an easy start, a rise, a breather, the hardest, the run in
  const curve = [0.2, 0.45, 0.65, 0.3, 0.9, 0.5].map((v) => Math.min(1, v * (0.6 + hard * 0.8)));
  const weights = focus === 'mixed' ? { climb: 1, swim: 1, glide: 0.7 } : { climb: focus === 'climb' ? 3 : 0.4, swim: focus === 'swim' ? 3 : 0.4, glide: focus === 'glide' ? 3 : 0.3 };
  const pickKind = () => {
    const tot = Object.values(weights).reduce((a, b) => a + b, 0);
    let x = r() * tot;
    for (const [k, w] of Object.entries(weights)) if ((x -= w) <= 0) return k;
    return 'climb';
  };
  const terrain = [[0, G]];
  const legs = [];
  const slow = [];
  const water = [];
  let x = start + r.range(220, 320);
  let y = G;
  terrain.push([x, y]);
  const runTo = (to) => {
    const t = Math.round(Math.min(to, finish));
    if (t <= x) return;
    // (a run after a run is one run)
    if (legs.length && legs[legs.length - 1].kind === 'run') legs[legs.length - 1].to = t;
    else legs.push({ kind: 'run', to: t });
    terrain.push([t, y]);
    x = t;
  };
  legs.push({ kind: 'run', to: Math.round(x) });
  const beats = [];
  for (let b = 1; b < curve.length && x < finish - 300; b++) {
    const d = curve[b];
    let kind = focus === 'run' || d < 0.35 ? 'run' : pickKind();
    if (kind === 'glide' && G - y < 300 && y > 150) kind = 'climb';
    if (kind === 'climb' && G - y >= 470) kind = 'glide';
    beats.push({ kind, d });
    if (kind === 'climb') {
      const steps = 1 + Math.round(d * 2);
      for (let s = 0; s < steps; s++) {
        const h = Math.round(r.range(120, 170));
        if (G - (y - h) > 470 || x > finish - 420) break;
        const wx = Math.round(x);
        terrain.push([wx, y]);
        legs.push({ kind: 'climb', x: wx, from: y, to: y - h });
        y -= h;
        terrain.push([wx, y]);
        runTo(x + r.range(180, 300) * (1.2 - d * 0.5));
      }
    } else if (kind === 'swim') {
      const len = r.range(260, 520) * (0.7 + d * 0.6);
      const x0 = Math.round(x);
      const x1 = Math.round(Math.min(finish - 200, x + len));
      water.push([x0, x1, y]);
      legs.push({ kind: 'swim', to: x1, y });
      terrain.push([x0, y], [x0 + 24, y + 90], [x1 - 24, y + 90], [x1, y]);
      x = x1;
      runTo(x + r.range(120, 220));
    } else if (kind === 'glide') {
      const edge = Math.round(x);
      legs.push({ kind: 'glide' });
      const land = G;
      terrain.push([edge, y], [edge, land]);
      const drop = y;
      y = land;
      const fluff = Math.round(r.range(300, 700) * (0.6 + d));
      slow.push([edge + 2, Math.min(finish - 150, edge + fluff)]);
      x = edge + Math.round((land - drop) * 1.6);
      runTo(x + r.range(160, 260));
    } else runTo(x + r.range(220, 380) * (1.3 - d * 0.4));
  }
  // the run in, on the flat (a last climb's height stays: the finish is up there)
  if (x < finish) runTo(finish);
  else legs[legs.length - 1].to = Math.min(legs[legs.length - 1].to ?? finish, finish);
  terrain.push([W, y]);
  // (the ground line tidied: whole numbers, left to right, no point twice)
  const pts = [];
  for (const [px, py] of terrain.map(([a2, b2]) => [Math.round(a2), Math.round(b2)])) {
    const last = pts[pts.length - 1];
    if (last && last[0] === px && last[1] === py) continue;
    if (last && px < last[0]) continue;
    pts.push([px, py]);
  }
  terrain.length = 0;
  terrain.push(...pts);
  const total = finish - start + legs.reduce((s, l) => s + (l.kind === 'climb' ? l.from - l.to : 0), 0);
  return { start, finish, width: W, terrain, legs, slow, water, total, beats };
}

// A course as code for world/stadium.js (terrain and race: its art, sky and pieces are the course's own to draw).
export function courseCode(c) {
  const L = c.legs.map((l) => `{ ${Object.entries(l).map(([k, v]) => `${k}: ${typeof v === 'string' ? `'${v}'` : v}`).join(', ')} }`).join(', ');
  return `terrain: ${JSON.stringify(c.terrain).replace(/,/g, ', ')},\nrace: course(${c.start}, ${c.finish}, [${L}]${c.slow.length ? `, ${JSON.stringify(c.slow).replace(/,/g, ', ')}` : ''}),`;
}
