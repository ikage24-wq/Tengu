// The Mage's effects, all remade from scratch 2026-12-13 on the heat field (render/field-fx.js).
// This file only hands each one to the file that draws it:
//   her Z string and the marks its spells leave    render/mage-volley-fx.js
//   her command moves                              render/mage-command-fx.js
//   Fireball Golf                                  render/golf-fx.js
//   Lightning Rod                                  render/mage-rod-fx.js
//   Blizzard                                       render/mage-blizzard-fx.js
//   Thunder Blink                                  render/mage-blink-fx.js
//   Healing Wave                                   render/mage-heal-fx.js
// (Meteor Bonk's are called straight from render/effects.js: render/mage-meteor-fx.js.)
import { drawGolfFx } from './golf-fx.js';
import { drawVolleyShot, drawVolleyFx, drawStaffTip } from './mage-volley-fx.js';
import { drawCommandShot, drawCommandFx } from './mage-command-fx.js';
import { drawRodFx } from './mage-rod-fx.js';
import { drawBlizzardFx } from './mage-blizzard-fx.js';
import { drawBlinkFx } from './mage-blink-fx.js';
import { drawHealFx } from './mage-heal-fx.js';

const GOLF = new Set(['mggolftee', 'mggolfball', 'mggolfsplash', 'mggolfbump', 'mggolfburst']);

// A spell in flight: `f.x, f.y` where it was shot from (world), (x, y) where its head is now (screen).
export function drawMageShot(ctx, f, x, y, dir, cam) {
  return drawVolleyShot(ctx, f, x, y, dir, cam) || drawCommandShot(ctx, f, x, y, dir, cam);
}

// A burst, a mark or a standing effect: true when it was one of hers.
export function drawMageFx(ctx, f, x, y, p) {
  const u = p * (f.dur ?? 0.5);
  if (GOLF.has(f.kind)) return drawGolfFx(ctx, f, x, y, u);
  return drawVolleyFx(ctx, f, x, y, p, u) || drawCommandFx(ctx, f, x, y, p, u) || drawRodFx(ctx, f, x, y, p, u) || drawBlizzardFx(ctx, f, x, y, p, u) || drawBlinkFx(ctx, f, x, y, p, u) || drawHealFx(ctx, f, x, y, p, u);
}

// The staff's head through a wind-up (world/melee.js `tip`).
export function drawMageTip(ctx, x, y, f, u) {
  return drawStaffTip(ctx, x, y, f, u);
}
