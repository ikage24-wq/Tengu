// The warrior paths' effects (and the skill power-ups and buff casts every class shares), in
// Tengu's own effect art (tools/fx-art.js, the `cel*` strips): soft pastel shapes matched to the
// sprites' pixel size and outlines, each a short run of key drawings that pops in, holds, then
// breaks up into beads and sparkles (docs/art/README.md). The Warrior is steel blue and white, the
// Paladin gold, the Berserker rose red (and the Archer's buffs warm gold and sky blue).
//
// Drawn from progress `p` (0-1) and a seed; (x, y) is a monster's feet for per-target effects and
// the hero's feet otherwise. Returns false for kinds it doesn't draw.

import { fxSprite } from './fx-sprites.js';
import { drawWrFx } from './wr-fx.js';
import { rockBurst } from './blade-fx.js';

const SCHOOLS = new Set(['holy', 'rage', 'ice', 'storm']);
const tint = (school) => (SCHOOLS.has(school) ? school : school === 'gold' ? 'holy' : '');
// The schools drawn as real light, fire and motion (no outlined cartoon dust): the Warrior's steel,
// the Paladin's light, the Berserker's fire.
const REAL = new Set(['steel', 'holy', 'rage']);
// A ring of force and a pillar of light in a school's colour (steel is the plain one).
export const ringOf = (school) => `celring${tint(school)}`;
export const pillarSprite = (school) => `celpillar${tint(school)}`;
// A Warrior effect in a path's own colour: steel for the Warrior, gold for the Paladin, blood red
// for the Berserker (they share the Warrior's skills).
export const pathTint = (school, steel, gold, red) => (school === 'holy' ? gold : school === 'rage' ? red : steel);
// The emblem rising in a path's pillar.
const EMBLEMS = { holy: 'celembholy', rage: 'celembrage', steel: 'celembsteel', storm: 'celembstorm' };

// Pixel art keeps its pixel size: effects that play large have big versions drawn large (`*big`
// strips), so scales stay near 1.
const BIG = new Set(['celshockred', 'celringstorm', 'celring', 'celringholy', 'celringrage', 'celringmint']);


// A ring of force racing out flat along the ground to radius `r`.
export function groundRing(ctx, name, x, y, p, r, { sy = 0.32, alpha = 1 } = {}) {
  if (r > 60 && BIG.has(name)) fxSprite(ctx, `${name}big`, x, y, { p, scale: r / (38 * 2.6), sy, alpha });
  else fxSprite(ctx, name, x, y, { p, scale: r / 38, sy, alpha });
}

// A path's wave racing out along the ground to radius `r`: a smooth ring in the school's colour,
// but the Berserker's is a ring of jagged teeth (his shapes are torn, never smooth or lit).
export function groundWave(ctx, school, x, y, p, r) {
  groundRing(ctx, school === 'rage' ? 'celshockred' : ringOf(school), x, y, p, r);
}

// A pillar of light bursting up out of the ground at (x, y), about `h` tall.
export function lightPillar(ctx, name, x, y, p, h = 100) {
  fxSprite(ctx, name, x, y, { p, scale: h / 103 });
}

// A buff or power going up, as MapleStory draws it: a pillar of the school's light from the feet,
// a ring racing out along the ground, the path's emblem rising inside.
// The Berserker's power has no pillar of light (that's the Paladin's): fire flares up at his feet,
// a jagged shockwave rips out, embers climb round him and his emblem rises through them.
export function pillarOf(ctx, school, x, y, p, { h = 90 } = {}) {
  if (school === 'rage') {
    rageFlare(ctx, x, y, p, h);
    return;
  }
  groundRing(ctx, ringOf(school), x, y, Math.min(1, p * 1.3), 40);
  lightPillar(ctx, pillarSprite(school), x, y, p, h);
  const emblem = EMBLEMS[school];
  if (emblem && p > 0.15) fxSprite(ctx, emblem, x, y - 44 - 14 * Math.min(1, p * 2), { p: (p - 0.15) / 0.85, scale: 0.55 });
}

export function rageFlare(ctx, x, y, p, h = 90, time = p) {
  const fade = p < 0.75 ? 1 : (1 - p) / 0.25;
  groundWave(ctx, 'rage', x, y, Math.min(1, p * 1.4), 46);
  fxSprite(ctx, 'celragefire', x, y, { t: time, scale: 0.45 + 0.25 * Math.min(1, p * 4), alpha: fade });
  fxSprite(ctx, 'celembers', x, y, { t: p * 1.2, scale: h / 85, alpha: fade });
  if (p > 0.15) fxSprite(ctx, EMBLEMS.rage, x, y - 44 - 14 * Math.min(1, p * 2), { p: (p - 0.15) / 0.85, scale: 0.55 });
}

// Torn ground where a heavy blow lands, about `w` wide: dust and rock thrust up (gold for a
// Paladin's blow), but a Berserker's tears the earth open in three glowing claw gashes.
export function debris(ctx, x, y, p, w, school = null) {
  if (school === 'rage') {
    if (w > 120) fxSprite(ctx, 'celgashbig', x, y, { p, scale: w / (95 * 1.7) });
    else fxSprite(ctx, 'celgash', x, y, { p, scale: w / 95 });
    return;
  }
  const name = pathTint(school, 'celquake', 'celquakegold', 'celquakered');
  if (w > 120) fxSprite(ctx, `${name}big`, x, y, { p, scale: w / (88 * 1.8) });
  else fxSprite(ctx, name, x, y, { p, scale: w / 88 });
}

// A hit landing on a monster in a path's colour: the Warrior's cross of blades, the Paladin's
// star of light, the Berserker's claw marks, a burst for anyone else.
export function hitMark(ctx, school, x, y, p, { big = false, seed = 0.5, dir = 1 } = {}) {
  const k = big ? 1.15 : 0.85;
  // (The Paladin's star is drawn smaller than the others' marks: its rays reach far, and full size
  // on a monster beside her it swallowed her.)
  if (school === 'holy') fxSprite(ctx, 'celholyhit', x, y, { p, scale: k * 0.6 });
  // (The Berserker's claw marks a size smaller and each torn at its own angle, the all-class pass:
  // the same big red X on every blow read as spam.)
  else if (school === 'rage') fxSprite(ctx, 'celclaw', x, y, { p, scale: k * 0.62, rot: (seed - 0.5) * 0.9, flip: dir < 0 });
  else fxSprite(ctx, 'celcross', x, y, { p, scale: k, rot: (seed - 0.5) * 0.8 });
}

export function drawWarriorFx(ctx, f, x, y, p, cam, time) {
  const dir = f.dir || 1;
  const flip = dir < 0;
  // The base Warrior's (render/wr-fx.js).
  if ((f.kind.startsWith('wr') || f.kind === 'justflash') && drawWrFx(ctx, f, x, y, p)) return true;
  switch (f.kind) {
    // A companion tank's war cry (world/dungeon.js warCry): the thunderclap ring out to its reach.
    case 'tgclapbig':
      return fxSprite(ctx, 'celtgclapbig', x, y + 2, { p, flip, scale: Math.min(1.2, Math.max(0.85, (f.r ?? 220) / 220)) }) || true;
    // On a monster, her cloud; as a blow's burst all round her (`f.r`), clouds bursting at both edges
    // of its reach, clear of her face (the wind ring out to its reach comes from world/melee.js).
    case 'powerup': {
      // Power bursting out as a skill begins: a pillar of the path's light with its emblem, and a
      // ring of fire for rage.
      pillarOf(ctx, f.school, x, y, p, { h: f.big ? 110 : 85 });
      if (f.school === 'rage') fxSprite(ctx, 'celragefire', x, y, { t: time, scale: f.big ? 0.8 : 0.6, alpha: p < 0.8 ? 1 : (1 - p) / 0.2 });
      return true;
    }
    case 'chargetrail': {
      // A dash: speed streaks along the path, dust kicked up behind, a burst where it ends.
      const tx = f.tx - cam.x;
      const len = Math.abs(tx - x);
      fxSprite(ctx, f.school === 'rage' ? 'celstreakred' : f.school === 'holy' ? 'celstreakgold' : 'celstreak', (x + tx) / 2, y - 18, { p, flip, sx: len / 100 });
      if (REAL.has(f.school)) fxSprite(ctx, 'celquake', x, y + 8, { p, flip: !flip, scale: 0.4 });
      else fxSprite(ctx, 'celdust', x, y, { p, flip: !flip, scale: 0.8 });
      fxSprite(ctx, f.school === 'rage' ? 'celhitred' : f.school === 'holy' ? 'celholyhit' : 'celhit', tx + dir * 10, y - 22, { p, scale: 0.8 });
      return true;
    }
    case 'gather': {
      // Power gathering at the weapon hand before a big blow: lines of the path's light rushing
      // in to a swelling diamond.
      const name = f.school === 'holy' ? 'celchargegold' : f.school === 'rage' ? 'celchargered' : 'celcharge';
      // (Not in a duel: its diamond badge is spiky, and the skill's own dim and glow already
      // announce it, render/blow-fx.js drawSkillDim. The player, 2026-12-03: nothing spiky.)
      if (f.duel) return true;
      fxSprite(ctx, name, x + dir * 12, y - 20, { t: time, scale: f.big ? 0.9 : 0.7, alpha: p < 0.15 ? p / 0.15 : 1 });
      return true;
    }
    default:
      return false;
  }
}
