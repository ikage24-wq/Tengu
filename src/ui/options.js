// The Options page (Esc with nothing else open, or the gear charm), on her satchel's leather:
// display, interface, sound and gameplay settings written in gold on the leather, each with its
// brass switch or a row of felt choices (the one picked is a cream paper pill); the controls as
// cream keycaps; and her name card with the way out to change character or return to the title.
// Settings save as soon as they change.

import { settings, saveSettings, resetSettings } from '../core/settings.js';
import { applyVolumes } from '../audio/engine.js';
import { touchLayout } from './touch.js';
import { toggleLayoutEditor } from './layout.js';
import { ACTIONS, bind, physOf, keyName, resetKeys } from '../core/keys.js';
import { padOf, bindPad, resetPad, PAD_DEFAULTS } from '../core/pad.js';
import { drawPadGlyph, padGlyphW } from './padglyph.js';
import { COLORS, windowFrame, tabs, toggle, button, hover, clicked, tooltip } from './kit.js';
import { NIGHT, T, TW, serif, stitch, twinkle, rr } from './night.js';

// Words wrapped in any voice: returns the y under the last line (`draw` false only measures).
function wrapT(ctx, str, x, y, width, o, lh, draw = true) {
  let line = '';
  for (const word of String(str).split(' ')) {
    const t = line ? `${line} ${word}` : word;
    if (TW(ctx, t, o) > width && line) {
      if (draw) T(ctx, line, x, y, o);
      y += lh;
      line = word;
    } else line = t;
  }
  if (line) {
    if (draw) T(ctx, line, x, y, o);
    y += lh;
  }
  return y;
}

// Every option here is one a player would really reach for (the "no useless features" rule).
// A row: [setting, label, what it does, choices (pills) or a toggle].
const PAGES = {
  Display: [
    ['fullscreen', 'Fullscreen', 'Fill the whole screen. Esc or F11 leaves it too.'],
    ['hdGraphics', 'HD graphics', 'Lighting, glow, and a smooth-gliding camera.'],
    ['sharpness', 'Big screen', 'Fullscreen and big monitors. Fast runs smoothly, a little softer; Sharp is crisper but needs a strong computer.', ['fast', 'sharp']],
    ['effects', 'Effects', 'Particles, job auras and weapon effects. Lower it on slow devices.', ['full', 'reduced', 'off']],
    ['screenShake', 'Screen shake', 'The camera shakes on big hits and boss attacks.', ['full', 'low', 'off']],
    ['fps', 'Frame rate', '30 saves battery on laptops and phones.', ['max', '30']],
    ['showCrowd', 'Townsfolk and players', 'Villagers and other players wandering the towns.'],
  ],
  Interface: [
    ['uiSize', 'Interface size', 'Bigger windows, text and HUD for small screens. Auto makes it big on a phone.', ['auto', 'normal', 'big']],
    ['minimap', 'Minimap', 'Drag it by its name; fold it or resize it with its stickers.'],
    ['minimapSize', 'Minimap size', 'How big the minimap is.', ['small', 'normal', 'big']],
    ['questTracker', 'Quest tracker', 'Your pinned quests on a card you can drag anywhere.'],
    ['messageLog', 'Message log', 'Loot, quest, and system messages.'],
    ['chatBubbles', 'Chat bubbles', 'Speech bubbles over people who talk.'],
    ['showFps', 'Show FPS', 'Frames per second, to check how smoothly it runs.'],
  ],
  Sound: [
    ['masterVolume', 'Volume', 'Everything at once.', ['off', 'low', 'mid', 'high']],
    ['musicVolume', 'Music', 'A tune for every town, field, dungeon, and boss.', ['off', 'low', 'mid', 'high']],
    ['sfxVolume', 'Sound effects', 'Hits, spells, steps, loot, menus, and voices.', ['off', 'low', 'mid', 'high']],
    ['muteAway', 'Mute when away', "Quiet while you're in another window or tab."],
  ],
  Gameplay: [
    ['autoPotion', 'Auto potion', 'Drinks a tonic from your hotkeys when HP or MP drops below this.', ['off', '30%', '50%']],
    ['autoLoot', 'Auto-loot', 'Pick up items just by walking over them.'],
    ['damageNumbers', 'Damage numbers', 'Numbers pop up over monsters you hit.'],
    ['hitStop', 'Hit-stop', 'Strong hits freeze the action for an instant.'],
  ],
  Phone: [
    ['touchLeft', 'Left-handed', 'The stick on the right, the buttons on the left.'],
  ],
};

// Settings that aren't a plain field: Fullscreen is the window's own state, and Effects sets the
// three effect switches together.
const SPECIAL = {
  fullscreen: {
    get: () => Boolean(typeof document !== 'undefined' && document.fullscreenElement),
    set: (on) => {
      if (on) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    },
  },
  effects: {
    get: () => settings.effects ?? 'full',
    set: (v) => Object.assign(settings, { effects: v, particles: v, jobAuras: v === 'full', weaponEffects: v !== 'off' }),
  },
};
const getOpt = (key) => (SPECIAL[key] ? SPECIAL[key].get() : settings[key]);
function setOpt(key, v) {
  if (SPECIAL[key]) SPECIAL[key].set(v);
  else settings[key] = v;
  saveSettings();
  applyVolumes();
}

const TAB_NAMES = [...Object.keys(PAGES), 'Controls', 'Character'];

export function optionsWindow(ui, state, world) {
  const win = state.windows.options;
  const W = 320;
  // Tall enough for the longest page to sit clear of the Resume button, and short enough to sit in
  // the satchel above the skill patches.
  const H = 272;
  if (!windowFrame(ui, win, W, H, 'Options', { page: 'night' })) return;
  const { ctx } = ui;
  win.tab = tabs(ui, win.x + 6, win.y + 25, TAB_NAMES, win.tab ?? 0, { total: W - 14, h: 14 });
  const page = TAB_NAMES[win.tab];
  const x = win.x + 8;
  const w = W - 16;
  let y = win.y + 46;
  const DESC = { size: 6, wt: 700, color: NIGHT.mute };

  if (PAGES[page]) {
    for (const [i, [key, label, desc, choices]] of PAGES[page].entries()) {
      // The description wraps in the room left of its choices or switch, and the row grows to fit.
      const room = (choices ? w - choices.length * 36 : w - 40) - 12;
      const descH = wrapT(ctx, desc, 0, 0, room, DESC, 7.8, false);
      const rowH = 17 + descH;
      const hot = hover(ui, x, y, w, rowH - 2);
      if (hot) {
        rr(ctx, x - 2, y - 1, w + 4, rowH - 1, 6);
        ctx.fillStyle = 'rgba(255,215,122,0.07)';
        ctx.fill();
      }
      if (i) {
        ctx.save();
        ctx.setLineDash([1.6, 2.2]);
        ctx.strokeStyle = 'rgba(255,215,122,0.16)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(x + 4, y - 1.5);
        ctx.lineTo(x + w - 4, y - 1.5);
        ctx.stroke();
        ctx.restore();
      }
      T(ctx, label, x + 4, y + 11, serif(8.4, NIGHT.text));
      wrapT(ctx, desc, x + 4, y + 20, room, DESC, 7.8);
      if (choices) {
        choices.forEach((c, k) => {
          const bx = x + w - choices.length * 36 + k * 36;
          const on = getOpt(key) === c;
          const bh = hover(ui, bx, y + 4, 34, 13);
          rr(ctx, bx, y + 4, 34, 13, 6.5);
          ctx.fillStyle = on ? NIGHT.paper : bh ? NIGHT.felt2 : NIGHT.felt;
          ctx.fill();
          ctx.strokeStyle = on ? NIGHT.gold : NIGHT.seam;
          ctx.lineWidth = on ? 1 : 0.8;
          ctx.stroke();
          if (!on) stitch(ctx, bx + 1.5, y + 5.5, 31, 10, 5, 'rgba(255,215,122,0.25)', 0.5);
          T(ctx, c, bx + 17, y + 13, on ? serif(7, NIGHT.ink, { align: 'center' }) : { size: 6.6, color: NIGHT.mute, align: 'center' });
          if (clicked(ui, bx, y + 4, 34, 13) && !on) setOpt(key, c);
        });
      } else {
        const was = getOpt(key);
        const v = toggle(ui, x + w - 32, y + 4, was);
        if (v !== was) setOpt(key, v);
      }
      y += rowH;
    }
    // Everything you've moved, folded or resized back where it started.
    if (page === 'Interface' && button(ui, x, y + 3, (w - 4) / 2, 18, 'Edit layout (F2)', { size: 7.5, primary: true, iconName: 'map' })) {
      win.open = false;
      toggleLayoutEditor(true);
    }
    if (page === 'Interface' && button(ui, x + (w - 4) / 2 + 4, y + 3, (w - 4) / 2, 18, 'Reset layout', { size: 7.5 })) {
      Object.assign(settings, { windowPos: {}, layout: {}, minimapPos: null, minimapMin: false, minimapSize: 'normal', trackerPos: null });
      saveSettings();
      for (const ww of Object.values(state.windows)) {
        if (!ww.key) continue;
        ww.min = false;
        ww.moved = false;
        if (ww.home) Object.assign(ww, { x: ww.home.x, y: ww.home.y });
      }
    }
    // The phone's screen in small, with the controls where they'll be.
    if (page === 'Phone') drawTouchPreview(ctx, x + w / 2 - 64, y + 4, 128, 72);
  } else if (page === 'Controls') {
    // Every action and its key (or, on the Pad side, its game controller button); click one, then
    // press the new key or button (two actions swap if they clash). Esc and Start always close
    // things and open Options, so they aren't on the list.
    win.padSide ??= ui.input.device === 'pad';
    const pad = win.padSide;
    const fam = ui.input.padFamily ?? 'xbox';
    const listening = win.listen;
    if (listening && !pad && ui.input.raw?.length) {
      const k = ui.input.raw[0];
      if (k !== 'Escape') bind(listening, k);
      win.listen = null;
      ui.input.pressed.clear();
    }
    if (listening && pad && (ui.input.padRaw?.length || ui.input.raw?.includes('Escape'))) {
      const b = ui.input.padRaw?.[0];
      if (b && b !== 'Start') bindPad(listening, b);
      win.listen = null;
      ui.input.pressed.clear();
    }
    ACTIONS.forEach(([code, what], i) => {
      const cx = x + (i % 2) * (w / 2 + 2);
      const cy = y - 2 + Math.floor(i / 2) * 10.2;
      const on = listening === code;
      const name = on ? '...' : keyName(physOf(code));
      const moved = pad ? padOf(code) !== (PAD_DEFAULTS[code] ?? '') : physOf(code) !== code;
      const hot = hover(ui, cx, cy, 34, 9.5);
      // A cream keycap with a darker lip (gold-ringed once you've moved it); on the Pad side a
      // night felt cap with the pad's own button sewn on.
      rr(ctx, cx, cy + 1, 34, 9, 3);
      ctx.fillStyle = 'rgba(20,12,50,0.5)';
      ctx.fill();
      rr(ctx, cx, cy + (hot ? 0.5 : 0), 34, 8.6, 3);
      ctx.fillStyle = on ? NIGHT.pink : pad ? (hot ? NIGHT.felt2 : NIGHT.leatherL) : hot ? '#ffffff' : NIGHT.paper;
      ctx.fill();
      if (moved) {
        ctx.strokeStyle = NIGHT.gold;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      if (pad && !on) {
        const id = padOf(code);
        const gw = padGlyphW(id, 7.4, fam);
        drawPadGlyph(ctx, id, cx + 17 - gw / 2, cy + 4.4 + (hot ? 0.5 : 0), 7.4, fam);
      } else T(ctx, name, cx + 17, cy + 6.8, { size: name.length > 4 ? 5.2 : 6, wt: 900, align: 'center', color: on ? '#ffffff' : NIGHT.ink, max: 32 });
      T(ctx, what, cx + 38, cy + 7, { size: 6, color: NIGHT.text, max: w / 2 - 42 });
      if (hot && !on) tooltip(ui, [{ text: `Change: ${what}`, bold: true }, { text: pad ? 'Click, then press the new button (hold a trigger first for its set)' : 'Click, then press the new key', size: 7, color: COLORS.muted }]);
      if (clicked(ui, cx, cy, 34, 9.5)) win.listen = on ? null : code;
    });
    if (listening) T(ctx, pad ? 'Press a button (Start: keep)' : 'Press a key (Esc: keep)', x + 150, win.y + H - 11, { size: 6.5, color: NIGHT.pink, max: 84 });
    else if (pad) T(ctx, 'Right stick: the pointer', x + 150, win.y + H - 11, { size: 6, color: NIGHT.mute, max: 84 });
    if (button(ui, x, win.y + H - 24, 70, 18, pad ? 'Reset pad' : 'Reset keys', { size: 7.5 })) (pad ? resetPad : resetKeys)();
    // Which side the list shows: the keyboard's keys or the pad's buttons.
    if (button(ui, x + 74, win.y + H - 24, 70, 18, pad ? 'Show keys' : 'Show pad', { size: 7.5, iconName: pad ? 'chat' : 'star' })) {
      win.padSide = !pad;
      win.listen = null;
    }
  } else {
    const char = world.char;
    // Her name card: cream paper with a gold star.
    ctx.save();
    ctx.shadowColor = NIGHT.shade;
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    rr(ctx, x, y, w, 44, 6);
    ctx.fillStyle = NIGHT.paper;
    ctx.fill();
    ctx.restore();
    stitch(ctx, x + 3, y + 3, w - 6, 38, 4, 'rgba(58,47,110,0.2)', 0.6, [3, 2.4]);
    T(ctx, char.name, x + 12, y + 19, serif(13, NIGHT.ink, { max: w - 40 }));
    T(ctx, `Level ${char.level}  ·  saved automatically`, x + 12, y + 33, { size: 6.5, color: NIGHT.inkMute });
    twinkle(ctx, x + w - 16, y + 14, 5, NIGHT.brass);
    y += 56;
    if (button(ui, x, y, w, 22, 'Change character', { primary: true, iconName: 'user', size: 9 })) state.action = 'select';
    y += 28;
    if (button(ui, x, y, w, 22, 'Exit to title', { iconName: 'door', size: 9 })) state.action = 'title';
    y += 28;
    if (button(ui, x, y, w, 20, 'Reset all settings', { size: 8 })) {
      resetSettings();
      applyVolumes();
    }
  }
  if (button(ui, win.x + W - 76, win.y + H - 24, 68, 18, 'Resume', { primary: true, size: 8 })) win.open = false;
}

function drawTouchPreview(ctx, x, y, w, h) {
  const k = w / 640;
  // A little phone: a night-leather case round a cream screen.
  rr(ctx, x - 4, y - 4, w + 8, h + 8, 9);
  ctx.fillStyle = NIGHT.seam;
  ctx.fill();
  stitch(ctx, x - 2.5, y - 2.5, w + 5, h + 5, 7, NIGHT.gold2, 0.6);
  rr(ctx, x, y, w, h, 4);
  ctx.fillStyle = '#cfe9ff';
  ctx.fill();
  ctx.fillStyle = '#9fdc9f';
  ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
  const { fade, parts } = touchLayout();
  ctx.globalAlpha = Math.min(1, 0.75 * fade);
  for (const b of parts) {
    ctx.fillStyle = b.color ?? (b.grab ? '#ffffff' : '#fffaf8');
    ctx.strokeStyle = b.dark ?? '#9a7cc8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x + b.x * k, y + b.y * (h / 360), Math.max(1.5, b.r * k), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  T(ctx, 'Preview', x + w / 2, y + h + 13, serif(7, NIGHT.gold2, { align: 'center' }));
}
