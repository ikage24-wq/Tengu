// The capsule album (in the Collection, under Capsules): a page for each machine, a slot for every
// look and skin it holds. A slot shows its prize once it's come out (with the pull it came on), a
// shadow until then; the bundle keeps a tally. Fill a page and you seal it for its album-only skin.

import { GACHA_MACHINES, GACHA_ALBUM, GACHA_PRIZES } from '../data/outfits-gacha.js';
import { SKIN_KINDS, SKIN_LABEL } from '../data/cosmetics.js';
import { albumOf, albumSlots, albumFound, albumFull, sealAlbum, drawPrize, prizeName } from './gacha.js';
import { rarityOf } from '../render/gacha.js';
import { drawSkinTag } from '../render/cosmetics.js';
import { drawItemIcon } from '../render/icons.js';
import { COLORS, button, hover, tooltip } from './kit.js';
import { NIGHT, T, serif, stitch, twinkle, rr } from './night.js';
import { sfx } from '../audio/sfx.js';

const LABEL_COLOR = { common: '#4a8ac8', rare: '#8a5ad8', star: '#d4a020' };
const MACHINES = Object.keys(GACHA_MACHINES);

export function albumPage(ui, win, world, x, y, th) {
  const { ctx } = ui;
  const char = world.char;
  const now = world.now;
  win.page = Math.max(0, Math.min(win.page ?? 0, MACHINES.length - 1));
  const machine = MACHINES[win.page];
  const info = GACHA_MACHINES[machine];
  const a = albumOf(char, machine);
  const slots = albumSlots(machine);
  const found = slots.filter((e) => albumFound(char, machine, e)).length;

  // The page's heading, and the arrows to turn to another machine's.
  T(ctx, info.name, x, y + 8, serif(8.5, NIGHT.gold, { max: 110 }));
  T(ctx, `The ${info.set} set`, x, y + 16, { size: 5.8, wt: 700, color: NIGHT.mute, max: 110 });
  // (The Album / Style switch sits at the right of this heading: ui/collection.js.)
  T(ctx, `${found} / ${slots.length} found  \u00b7  ${a.pulls} pull${a.pulls === 1 ? '' : 's'}`, x + 222, y + 19, { size: 6, align: 'right', color: found === slots.length ? NIGHT.gold : NIGHT.text });
  if (MACHINES.length > 1) {
    if (button(ui, x + 116, y + 2, 12, 12, '<', { size: 6, enabled: win.page > 0 })) win.page--;
    T(ctx, `${win.page + 1}/${MACHINES.length}`, x + 136, y + 11, { size: 5.8, align: 'center', color: NIGHT.mute });
    if (button(ui, x + 144, y + 2, 12, 12, '>', { size: 6, enabled: win.page < MACHINES.length - 1 })) win.page++;
  }

  // The slots: five to a row, the bundle's tally last.
  const cw = 63.6;
  const ch = 62;
  const bundle = (GACHA_PRIZES[machine] ?? []).find((z) => z.kind === 'bundle');
  const cells = [...slots, ...(bundle ? [{ bundle }] : [])];
  cells.forEach((e, i) => {
    const cx = x + (i % 5) * cw;
    const cy = y + 22 + Math.floor(i / 5) * ch;
    const item = e.look ?? e.prize ?? e.bundle;
    const r = rarityOf(item.rarity);
    const have = e.bundle ? a.bundles > 0 : albumFound(char, machine, e);
    const hot = hover(ui, cx, cy, cw - 4, ch - 4);
    // A capsule-tinted card: the rarity's colour across its top half once it's yours.
    // A cream sticker once it's yours (its edge in its capsule's colour), a chalk outline till then.
    if (have) {
      ctx.save();
      ctx.shadowColor = NIGHT.shade;
      ctx.shadowBlur = hot ? 7 : 4;
      ctx.shadowOffsetY = 2;
      rr(ctx, cx, cy, cw - 4, ch - 4, 9);
      ctx.fillStyle = NIGHT.paper;
      ctx.fill();
      ctx.restore();
      rr(ctx, cx, cy, cw - 4, ch - 4, 9);
      ctx.strokeStyle = item.rarity === 'star' ? NIGHT.brass : r.capsule;
      ctx.lineWidth = item.rarity !== 'common' ? 1.6 : 1;
      ctx.stroke();
    } else {
      rr(ctx, cx, cy, cw - 4, ch - 4, 9);
      ctx.fillStyle = hot ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.035)';
      ctx.fill();
      stitch(ctx, cx + 0.5, cy + 0.5, cw - 5, ch - 5, 9, 'rgba(185,174,224,0.35)', 0.7, [2.2, 2]);
    }
    if (have) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = r.capsule;
      ctx.beginPath();
      ctx.roundRect(cx + 2, cy + 2, cw - 8, 20, [7, 7, 2, 2]);
      ctx.fill();
      ctx.restore();
    }
    // The prize itself, bobbing gently (a shadow, and a question mark, until it comes out).
    const bob = have ? Math.sin(now * 2 + i * 0.9) * 1.2 : 0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx + 1, cy + 1, cw - 6, 38);
    ctx.clip();
    if (!have) ctx.filter = 'brightness(0) invert(1) opacity(0.13)';
    if (e.look) drawItemIcon(ctx, `cash_gacha_${e.look.key}`, cx + (cw - 4) / 2 - 12, cy + 6 + bob, 1.5);
    else {
      ctx.translate(cx + (cw - 4) / 2, cy + 33 + bob);
      ctx.scale(0.72, 0.72);
      drawPrize(ctx, e.prize ?? e.bundle, 0, 0, now + i, char);
    }
    ctx.restore();
    if (!have) T(ctx, '?', cx + (cw - 4) / 2, cy + 26, serif(12, 'rgba(185,174,224,0.5)', { align: 'center' }));
    if (have && item.rarity === 'star') twinkle(ctx, cx + cw - 14, cy + 8, 2.6 + Math.sin(now * 4) * 0.8, NIGHT.brass);
    T(ctx, e.bundle ? prizeName(e.bundle) : e.look ? e.look.name : prizeName(e.prize), cx + (cw - 4) / 2, cy + 46, { size: 6, align: 'center', color: have ? NIGHT.ink : NIGHT.mute, max: cw - 10 });
    const under = e.bundle ? (a.bundles ? `Opened ×${a.bundles}` : 'Not opened yet') : have ? (a.got[key(e)] ? `Pull #${a.got[key(e)]}` : 'Found') : r.label;
    T(ctx, under, cx + (cw - 4) / 2, cy + 54, { size: 5.4, align: 'center', color: have && !e.bundle ? LABEL_COLOR[item.rarity] : have ? NIGHT.inkMute : NIGHT.mute });
    if (hot) {
      const kind = e.look ? `${r.label} look` : e.bundle ? 'Materials, any number of times' : `${r.label} · ${SKIN_LABEL[e.prize.kind]}`;
      tooltip(ui, [{ text: e.bundle ? prizeName(e.bundle) : e.look ? e.look.name : prizeName(e.prize), bold: true }, { text: kind, size: 7, color: COLORS.muted }, { text: have ? 'In your album.' : 'Still in the machine.', size: 7, color: COLORS.muted }]);
    }
  });

  // The page's seal: its album-only skin, waiting until every slot is filled.
  const z = GACHA_ALBUM[machine];
  if (!z) return;
  const by = y + 22 + Math.ceil(cells.length / 5) * ch + 2;
  const full = albumFull(char, machine);
  // The seal's strip: a cream ribbon, gold-stitched once sealed.
  rr(ctx, x, by, 314, 30, 8);
  ctx.fillStyle = NIGHT.paper;
  ctx.fill();
  if (a.sealed) stitch(ctx, x + 2, by + 2, 310, 26, 6, NIGHT.brass, 0.9);
  const skin = SKIN_KINDS[z.kind][z.key];
  ctx.save();
  ctx.font = '800 7px Nunito, "Trebuchet MS", system-ui, sans-serif';
  if (!a.sealed && !full) ctx.globalAlpha = 0.55;
  drawSkinTag(ctx, skin, x + 40, by + 10, char.name, now);
  ctx.restore();
  T(ctx, a.sealed ? `Page sealed! ${skin.name} is yours.` : `Fill the page: ${skin.name}`, x + 80, by + 13, serif(7.4, a.sealed ? '#b07a12' : NIGHT.ink, { max: 160 }));
  T(ctx, a.sealed ? 'Put it on in Style.' : full ? 'Every slot filled! Seal it.' : `Album only: never in a machine. ${slots.length - found} to go.`, x + 80, by + 22, { size: 5.6, wt: 700, color: NIGHT.inkMute, max: 160 });
  if (!a.sealed && button(ui, x + 248, by + 7, 60, 16, 'Seal page', { primary: full, enabled: full, size: 7 }) && sealAlbum(char, machine)) {
    world.log(`${info.name}: page sealed! ${skin.name} is yours.`, '#d4a020');
    sfx('rareDrop');
  }
}

const key = (e) => (e.look ? `look:${e.look.key}` : `${e.prize.kind}:${e.prize.key}`);
