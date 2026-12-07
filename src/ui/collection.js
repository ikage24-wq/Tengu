// The Collection page (B), on her satchel's leather: her card collection. The Monster Book is a
// set of night collector cards (the monster in moonlight once you've defeated one, a pale ghost of
// it until then, a gold stitched edge and a star once mastered); the fish she's caught are cream
// specimen tags edged in their rarity; her mounts are cream postcards with a stamp (pick the one H
// rides, or see how to earn the rest); the sweethearts are instant photos; and the capsule album.

import { MOBS } from '../data/mobs.js';
import { masteryAt } from '../core/collection.js';
import { drawMonster } from '../render/monsters.js';
import { drawItemIcon } from '../render/icons.js';
import { FISH, RARITY_NAMES, RARITY_COLORS, SPOTS, WHEN_NAMES } from '../data/fishing.js';
import { COLORS, windowFrame, tabs, hover, tooltip, button } from './kit.js';
import { NIGHT, T, TW, serif, stitch, twinkle, rr } from './night.js';
import { MOUNTS, MOUNT_IDS } from '../data/mounts.js';
import { drawMount } from '../render/mounts.js';
import { ownsMount, mountUp } from '../world/mount.js';
import { SWEETHEARTS, SWEETHEART_IDS } from '../data/sweethearts.js';
import { heartsOf, isPartner, livesWith } from '../world/sweethearts.js';
import { drawHearts } from './sweetheart.js';
import { drawFawnellePhoto } from '../render/fawnelle/index.js';
import { drawHero } from '../render/hero.js';
import { NPCS } from '../data/npcs.js';
import { getMap } from '../data/maps.js';
import { SKIN_KINDS, SKIN_LABEL, ownsSkin, useSkin } from '../data/cosmetics.js';
import { ITEMS } from '../data/items.js';
import { albumPage } from './album.js';

const W = 340;
const H = 250;
const TABS = ['Monster Book', 'Fish', 'Mounts', 'Sweethearts', 'Capsules'];

// Monsters by level, the bosses after.
const ORDER = Object.keys(MOBS).sort((a, b) => (MOBS[a].boss ? 1 : 0) - (MOBS[b].boss ? 1 : 0) || MOBS[a].level - MOBS[b].level);

// Words wrapped in any voice: returns the y under the last line.
function wrapT(ctx, str, x, y, width, o, lh) {
  let line = '';
  for (const word of String(str).split(' ')) {
    const t = line ? `${line} ${word}` : word;
    if (TW(ctx, t, o) > width && line) {
      T(ctx, line, x, y, o);
      y += lh;
      line = word;
    } else line = t;
  }
  if (line) {
    T(ctx, line, x, y, o);
    y += lh;
  }
  return y;
}

// A card in her collection: cream paper (soft shadow), night felt (seam and a faint gold stitch),
// or, not yet hers, just a chalk outline on the leather. `lit` rings it in gold or pink.
function card(ctx, x, y, w, h, { paper = false, dim = false, lit = null, hot = false, r = 7 } = {}) {
  if (dim) {
    rr(ctx, x, y, w, h, r);
    ctx.fillStyle = hot ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.035)';
    ctx.fill();
    stitch(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r, 'rgba(185,174,224,0.35)', 0.7, [2.2, 2]);
    return;
  }
  ctx.save();
  ctx.shadowColor = NIGHT.shade;
  ctx.shadowBlur = hot ? 7 : 4;
  ctx.shadowOffsetY = hot ? 3 : 2;
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = paper ? NIGHT.paper : hot ? '#3a3180' : NIGHT.felt;
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, r);
  ctx.strokeStyle = paper ? 'rgba(58,47,110,0.45)' : NIGHT.seam;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  if (!paper) stitch(ctx, x + 1.8, y + 1.8, w - 3.6, h - 3.6, Math.max(1, r - 1.5), lit === 'gold' ? NIGHT.gold : 'rgba(255,215,122,0.25)', lit === 'gold' ? 0.9 : 0.6);
  if (lit) {
    ctx.save();
    ctx.shadowColor = lit === 'gold' ? NIGHT.gold : NIGHT.pink;
    ctx.shadowBlur = 6;
    rr(ctx, x - 0.5, y - 0.5, w + 1, h + 1, r + 0.5);
    ctx.strokeStyle = lit === 'gold' ? NIGHT.gold : NIGHT.pink;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  }
}

export function collectionWindow(ui, state, world) {
  const win = state.windows.collection;
  if (!windowFrame(ui, win, W, H, 'Collection', { page: 'night' })) return;
  const { ctx } = ui;
  const th = ui.theme;
  const char = world.char;
  const tab = tabs(ui, win.x + 6, win.y + 25, TABS, win.tab ?? 0, { total: W - 14, h: 14 });
  if (tab === 4) {
    if (tab !== win.tab) Object.assign(win, { tab, scroll: 0 });
    // Capsules: the album, or the skins you've chosen.
    const sub = win.sub ?? 0;
    ['Album', 'Style'].forEach((name, i) => {
      if (button(ui, win.x + W - 94 + i * 42, win.y + 46, 40, 13, name, { primary: sub === i, size: 6.5 })) win.sub = i;
    });
    if ((win.sub ?? 0) === 0) return albumPage(ui, win, world, win.x + 11, win.y + 46, th);
    return stylePage(ui, win, world, win.x + 10, win.y + 64, th);
  }
  if (tab !== win.tab) Object.assign(win, { tab, scroll: 0 });
  const x = win.x + 8;
  const y = win.y + 47;
  if (win.tab === 0) book(ui, win, char, world, x, y, th);
  else if (win.tab === 1) fishPage(ui, win, char, x, y, th);
  else if (win.tab === 2) mountsPage(ui, win, world, x, y, th);
  else sweetheartsPage(ui, win, world, x, y, th);
}

// The book: a grid of cards, scrolled by the wheel, with what it's all worth along the bottom.
function book(ui, win, char, world, x, y, th) {
  const { ctx } = ui;
  const cols = 6;
  const cw = 52;
  const ch = 58;
  const rows = 3;
  const lines = Math.ceil(ORDER.length / cols);
  if (hover(ui, x, y, cols * cw, rows * ch)) win.scroll = (win.scroll ?? 0) + ui.mouse.wheel;
  win.scroll = Math.max(0, Math.min(win.scroll ?? 0, lines - rows));
  ORDER.slice(win.scroll * cols, (win.scroll + rows) * cols).forEach((id, i) => {
    const def = MOBS[id];
    const n = char.book?.[id] ?? 0;
    const seen = n > 0;
    const master = n >= masteryAt(id);
    const cx = x + (i % cols) * cw;
    const cy = y + Math.floor(i / cols) * ch;
    const hot = hover(ui, cx, cy, cw - 4, ch - 4);
    card(ctx, cx, cy, cw - 4, ch - 4, { dim: !seen, lit: master ? 'gold' : null, hot });
    if (seen) {
      // (A pool of moonlight behind it.)
      const g = ctx.createRadialGradient(cx + (cw - 4) / 2, cy + 8, 2, cx + (cw - 4) / 2, cy + 22, 26);
      g.addColorStop(0, 'rgba(255,243,207,0.28)');
      g.addColorStop(1, 'rgba(255,243,207,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx + 2, cy + 2, cw - 8, ch - 20);
    }
    // The monster itself, fitted into the card (a pale ghost of it until you've met it).
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx + 2, cy + 2, cw - 8, ch - 20);
    ctx.clip();
    const k = Math.min(0.55, 34 / def.h, 40 / def.w);
    ctx.translate(cx + (cw - 4) / 2, cy + ch - 20);
    ctx.scale(k, k);
    if (!seen) {
      ctx.filter = 'brightness(0) invert(1) opacity(0.13)';
    }
    drawMonster(ctx, { def, x: 0, y: 0, hp: def.hp, dir: 1, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: 7000 + i, aggroUntil: 0, attackAt: -9, gloatAt: -9 }, 0, 0, world.now, world.now);
    ctx.restore();
    T(ctx, seen ? def.name.split(',')[0] : '???', cx + (cw - 4) / 2, cy + ch - 12, { size: 5.8, color: seen ? NIGHT.text : NIGHT.mute, align: 'center', max: cw - 10 });
    if (master) twinkle(ctx, cx + cw - 11, cy + 7, 3.4, NIGHT.gold);
    if (hot) {
      tooltip(ui, seen ? [
        { text: def.name, bold: true },
        { text: `Lv ${def.level}${def.boss ? ' boss' : ''}`, size: 8, color: COLORS.muted },
        { text: `Defeated ${n.toLocaleString()} / ${masteryAt(id)} to master`, size: 8, color: master ? '#3f9f5f' : COLORS.ink },
        ...(master ? [{ text: 'Mastered!', size: 8, color: '#3f9f5f' }] : []),
      ] : [{ text: 'Not met yet', bold: true }, { text: `Lv ${def.level}`, size: 8, color: COLORS.muted }]);
    }
  });
  const cards = Object.keys(char.book ?? {}).filter((id) => MOBS[id]).length;
  T(ctx, `${cards} / ${ORDER.length} cards`, x, y + rows * ch + 10, serif(8.5, NIGHT.gold));
  if (lines > rows) T(ctx, 'Scroll for more', x + cols * cw - 6, y + rows * ch + 10, { size: 6.2, align: 'right', color: NIGHT.mute });
}

// Where a caught fish bites, and when (the Fish page's tooltip).
function fishWhere(f) {
  const maps = [...new Set(Object.entries(SPOTS).filter(([, list]) => list.some((sp) => sp.pool[f.id])).map(([id]) => getMap(id).name))];
  return [...(maps.length ? [{ text: `Found at ${maps.join(', ')}`, size: 8, color: COLORS.muted }] : []), ...(f.when ? [{ text: `Only bites ${WHEN_NAMES[f.when]}`, size: 8, color: '#7a6ab0' }] : []), ...(f.legend ? [{ text: `Title: ${f.legend.title}`, size: 8, color: '#b07a2a' }] : [])];
}

// The fish you've caught: each one's card with how many (a dark shape until then),
// in its rarity's colour, three rows at a time, scrolled by the wheel.
function fishPage(ui, win, char, x, y, th) {
  const { ctx } = ui;
  const cols = 5;
  const cw = 64;
  const ch = 50;
  const rows = 3;
  const lines = Math.ceil(FISH.length / cols);
  if (hover(ui, x, y, cols * cw, rows * ch)) win.scroll = (win.scroll ?? 0) + ui.mouse.wheel;
  win.scroll = Math.max(0, Math.min(win.scroll ?? 0, lines - rows));
  FISH.slice(win.scroll * cols, (win.scroll + rows) * cols).forEach((f, i) => {
    const rec = char.fishBook?.[f.id];
    const cx = x + (i % cols) * cw;
    const cy = y + Math.floor(i / cols) * ch;
    const hot = hover(ui, cx, cy, cw - 4, ch - 4);
    card(ctx, cx, cy, cw - 4, ch - 4, { paper: Boolean(rec), dim: !rec, hot });
    if (rec) {
      // (Its rarity as a stitched band along the tag's foot.)
      ctx.save();
      ctx.setLineDash([2, 1.6]);
      ctx.strokeStyle = RARITY_COLORS[f.rarity];
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + 5, cy + ch - 7);
      ctx.lineTo(cx + cw - 9, cy + ch - 7);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    if (!rec) ctx.filter = 'brightness(0) invert(1) opacity(0.13)';
    drawItemIcon(ctx, f.id, cx + (cw - 4) / 2 - 12, cy + 3, 1.5);
    ctx.restore();
    T(ctx, rec ? f.name : '???', cx + (cw - 4) / 2, cy + 35, { size: 5.8, color: rec ? NIGHT.ink : NIGHT.mute, align: 'center', max: cw - 10 });
    if (rec) T(ctx, rec.best ? `x${rec.n} \u00b7 ${rec.best} cm` : `x${rec.n}`, cx + (cw - 4) / 2, cy + 41.5, { size: 5.3, wt: 700, color: NIGHT.inkMute, align: 'center' });
    if (hot) tooltip(ui, rec ? [{ text: f.name, bold: true }, { text: RARITY_NAMES[f.rarity], size: 8, color: RARITY_COLORS[f.rarity] }, { text: `Caught ${rec.n}`, size: 8 }, ...(rec.best ? [{ text: `Biggest: ${rec.best} cm`, size: 8 }] : []), ...fishWhere(f)] : [{ text: 'Not caught yet', bold: true }, { text: RARITY_NAMES[f.rarity], size: 8, color: RARITY_COLORS[f.rarity] }, ...(f.when ? [{ text: `Only bites ${WHEN_NAMES[f.when]}`, size: 8, color: '#7a6ab0' }] : []), ...(f.legend ? [{ text: f.legend.rumor, size: 8, color: '#b07a2a' }] : [])]);
  });
  const got = FISH.filter((f) => char.fishBook?.[f.id]).length;
  T(ctx, `${got} / ${FISH.length} fish`, x, y + rows * ch + 9, serif(8.5, NIGHT.gold));
  T(ctx, 'Get a rod from Pip, Marlo or Mister Brine, and look for the fish signs by the water.', x, y + rows * ch + 19, { size: 6, wt: 700, color: NIGHT.mute, max: cols * cw - 70 });
  if (lines > rows) T(ctx, 'Scroll for more', x + cols * cw - 6, y + rows * ch + 9, { size: 6.2, align: 'right', color: NIGHT.mute });
}

// Your style: which capsule skins (data/cosmetics.js) you use for your chat bubble, your name tag
// and your damage numbers. Plain, or any you've won (the rest show where they come from).
function stylePage(ui, win, world, x, y, th) {
  const { ctx } = ui;
  const char = world.char;
  const machines = { sprout: 'Sprout' };
  let ry = y;
  for (const kind of ['bubble', 'tag', 'dmg']) {
    T(ctx, SKIN_LABEL[kind], x, ry + 7, serif(8, NIGHT.gold));
    const using = char.cosmetics?.using?.[kind] ?? null;
    const options = [[null, 'Plain'], ...Object.entries(SKIN_KINDS[kind]).map(([k, v]) => [k, v.name])];
    options.forEach(([key, name], i) => {
      const bx = x + (i % 3) * 106;
      const by = ry + 12 + Math.floor(i / 3) * 18;
      const own = key === null || ownsSkin(char, kind, key);
      const on = using === key;
      if (own) {
        if (button(ui, bx, by, 100, 15, `${on ? '✓ ' : ''}${name}`, { primary: on, size: 6.5 })) useSkin(char, kind, key);
      } else {
        card(ctx, bx, by, 100, 15, { dim: true, r: 6 });
        T(ctx, `${name} \u00b7 ${machines[SKIN_KINDS[kind][key].machine] ?? ''} ${SKIN_KINDS[kind][key].album ? 'album' : 'capsules'}`, bx + 50, by + 10, { size: 5.6, wt: 700, align: 'center', color: NIGHT.mute, max: 94 });
      }
    });
    ry += 12 + Math.ceil(options.length / 3) * 18 + 8;
  }
  T(ctx, 'Skins come out of the capsule machines. They only change how things look.', x, ry + 6, { size: 6.2, wt: 700, color: NIGHT.mute });
}

// Your mounts: a card each, the mount moving on it (trotting along if it's the one you ride),
// its trick, and a button to choose it; the ones you haven't got stand in shadow with how to earn
// them.
const cardRiders = Object.fromEntries(MOUNT_IDS.map((id) => [id, {}]));
function mountsPage(ui, win, world, x, y, th) {
  const { ctx } = ui;
  const char = world.char;
  const cols = 3;
  const cw = 107;
  const ch = 94;
  MOUNT_IDS.forEach((id, i) => {
    const def = MOUNTS[id];
    const own = ownsMount(char, id);
    const chosen = own && char.mount === id;
    const cx = x + (i % cols) * cw;
    const cy = y + Math.floor(i / cols) * ch;
    const hot = hover(ui, cx, cy, cw - 5, ch - 5);
    card(ctx, cx, cy, cw - 5, ch - 5, { paper: own, dim: !own, lit: chosen ? 'gold' : null, hot, r: 6 });
    if (own) {
      // A postcard: a soft night picture up top, and a stamp on its corner.
      rr(ctx, cx + 3, cy + 3, cw - 11, 45, 4);
      const g = ctx.createLinearGradient(0, cy + 3, 0, cy + 48);
      g.addColorStop(0, '#3b3282');
      g.addColorStop(1, '#5d4fa8');
      ctx.fillStyle = g;
      ctx.fill();
      const sx = cx + cw - 22;
      const sy = cy + 6;
      ctx.fillStyle = NIGHT.paper;
      ctx.fillRect(sx, sy, 12, 14);
      ctx.fillStyle = ['#ff8fb8', '#8fd0ff', '#ffd77a', '#7ff0b8'][i % 4];
      ctx.fillRect(sx + 1.6, sy + 1.6, 8.8, 10.8);
      twinkle(ctx, sx + 6, sy + 7, 2.6, '#ffffff');
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx + 2, cy + 2, cw - 9, 46);
    ctx.clip();
    if (!own) ctx.filter = 'brightness(0) invert(1) opacity(0.13)';
    ctx.translate(cx + (cw - 5) / 2, cy + 46);
    ctx.scale(0.72, 0.72);
    drawMount(ctx, cardRiders[id], id, 0, 0, world.now, { facing: 1, speed: chosen ? 0.6 : 0 });
    ctx.restore();
    T(ctx, def.name, cx + 6, cy + 57, serif(7.8, own ? NIGHT.ink : NIGHT.mute, { max: chosen ? cw - 50 : cw - 46 }));
    wrapT(ctx, own ? def.trickText : def.hint, cx + 6, cy + 66, cw - 16, { size: 5.4, wt: 700, color: own ? NIGHT.inkMute : NIGHT.mute }, 6.6);
    if (own && !chosen && button(ui, cx + cw - 41, cy + 49, 34, 12, 'Choose', { size: 6.5, primary: true })) {
      char.mount = id;
      if (world.riding) mountUp(world, id);
    }
    if (chosen) T(ctx, 'Rides on H', cx + cw - 9, cy + 57, { size: 5.8, align: 'right', color: '#b07a12' });
    if (hot) tooltip(ui, own ? [{ text: def.name, bold: true }, { text: def.about, size: 7 }, { text: `Speed ${def.speed}%  ·  Jump ${def.jump}%`, size: 7, color: COLORS.muted }] : [{ text: 'Not found yet', bold: true }, { text: def.hint, size: 7 }]);
  });
  const got = MOUNT_IDS.filter((id) => ownsMount(char, id)).length;
  const gw = T(ctx, `${got} / ${MOUNT_IDS.length} mounts`, x, y + 2 * ch + 5, serif(8.5, NIGHT.gold));
  T(ctx, 'Press H to ride. Attacking hops you off.', x + gw + 8, y + 2 * ch + 5, { size: 6.2, wt: 700, color: NIGHT.mute });
}

// The Sweethearts: each one's card (them, idling), their hearts, where to find them, and the gifts
// you've found they love.
function sweetheartsPage(ui, win, world, x, y, th) {
  const { ctx } = ui;
  const char = world.char;
  const cw = 107;
  const ch = 94;
  // (six cards a page; a second page when there are more: Fawnelle)
  const pages = Math.ceil(SWEETHEART_IDS.length / 6);
  win.swPage = Math.min(pages - 1, win.swPage ?? 0);
  if (pages > 1) {
    if (button(ui, x + 3 * cw - 46, y + 2 * ch - 2, 20, 12, '<', { size: 7, enabled: win.swPage > 0 })) win.swPage -= 1;
    if (button(ui, x + 3 * cw - 24, y + 2 * ch - 2, 20, 12, '>', { size: 7, enabled: win.swPage < pages - 1 })) win.swPage += 1;
  }
  SWEETHEART_IDS.slice(win.swPage * 6, win.swPage * 6 + 6).forEach((id, i) => {
    const s = SWEETHEARTS[id];
    const h = heartsOf(char, id);
    const cx = x + (i % 3) * cw;
    const cy = y + Math.floor(i / 3) * ch;
    const partner = isPartner(char, id);
    card(ctx, cx, cy, cw - 5, ch - 5, { paper: true, lit: partner ? 'pink' : null, hot: hover(ui, cx, cy, cw - 5, ch - 5), r: 4 });
    // An instant photo: them in a little night window on the left.
    rr(ctx, cx + 3, cy + 3, 39, ch - 11, 2);
    const g = ctx.createLinearGradient(0, cy + 3, 0, cy + ch - 8);
    g.addColorStop(0, '#2f2768');
    g.addColorStop(1, '#5d4fa8');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx + 3, cy + 3, 39, ch - 11);
    ctx.clip();
    if (s.special) {
      // (her own portrait, from her painter; a moon until it arrives)
      ctx.translate(cx + 22, cy + ch - 8);
      ctx.scale(0.62, 0.62);
      if (!drawFawnellePhoto(ctx, 0, 0, false, false)) {
        ctx.fillStyle = '#d6cbff';
        ctx.beginPath();
        ctx.arc(0, -70, 18, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.translate(cx + 22, cy + 62);
      ctx.scale(0.6, 0.6);
      drawHero(ctx, s.look, NPCS[id].gear, 0, 0, { pose: 'idle', time: world.now + i, seed: i * 5, facing: 1 });
    }
    ctx.restore();
    T(ctx, s.name, cx + 46, cy + 12, serif(8, NIGHT.ink, { max: cw - 54 }));
    T(ctx, s.title, cx + 46, cy + 20, { size: 5.4, wt: 700, color: NIGHT.inkMute, max: cw - 54 });
    drawHearts(ctx, cx + 47, cy + 29, h.pts, { partner, size: 2.2 });
    const locked = s.after && char.quests?.[s.after]?.state !== 'done';
    const where = livesWith(char, id) ? 'Lives with you' : locked ? 'After her story' : getMap(s.map).name;
    T(ctx, where, cx + 46, cy + 40, { size: 5.6, color: livesWith(char, id) ? '#c84a7a' : NIGHT.ink, max: cw - 54 });
    const loved = Object.entries(h.known ?? {}).filter(([, k]) => k === 'love').map(([it]) => ITEMS[it]?.name).filter(Boolean);
    wrapT(ctx, loved.length ? `Loves: ${loved.join(', ')}` : 'Try a gift to learn what they love.', cx + 46, cy + 50, cw - 56, { size: 5.2, wt: 700, color: NIGHT.inkMute }, 6.4);
    if (h.dates) T(ctx, `${h.dates} date${h.dates > 1 ? 's' : ''}`, cx + cw - 9, cy + ch - 10, { size: 5.4, align: 'right', color: '#c84a7a' });
  });
  T(ctx, char.partner ? `Your sweetheart: ${SWEETHEARTS[char.partner].name}` : 'Chat each day, give gifts, and ask them out. A Promise Bouquet (6 hearts) starts romance.', x, y + 2 * ch + 5, { size: 6.4, color: char.partner ? NIGHT.pink : NIGHT.mute, max: 3 * cw - 56 });
}
