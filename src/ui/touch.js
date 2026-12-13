// Phone and tablet controls. They appear the first time the screen is touched (and step aside
// while a game controller is played with): a thumb stick on the left that sits wherever the thumb
// lands in its corner (walk, climb, Up to talk and take portals, Down to crouch and drop), and on
// the right the fighting set round a big Attack button: Jump, Dodge and Loot close by, four hotbar
// skills on an outer ring with a page button for the rest, and a little chat charm at the top that
// opens Chat, Emote, Ping and Ride. The hotkey bar's own bubbles can be tapped too. Taps anywhere
// else work as mouse clicks (menus, windows, NPCs), and a drag works as a mouse drag. Typing (a
// name, chat) brings up the phone's keyboard.
//
// Direction moves work as on the keyboard: hold the stick the way you want and press Attack (or
// Dodge, for the eight-way air dodge); the stick's rim lights the way it's held, so the move that
// comes out is never a guess. A swipe was left out on purpose: it has to wait for the thumb to
// travel before it knows which move it is (late), and a short swipe reads as a tap (the wrong
// move). Holding the stick costs nothing and has the same timing as the keys.
//
// Sizes are set in the screen's own points (Apple's 44-point thumb target as the smallest), then
// turned into game pixels for the screen in use, so a phone and a tablet both get buttons sized
// for thumbs. A button over the hero, a boss or a boss's floor warning goes see-through (it still
// takes taps); a button over an open window fades away so the window takes the taps.

import { VW, VH } from '../input.js';
import { HOTKEYS } from '../core/character.js';
import { SKILLS, skillAt } from '../data/skills.js';
import { drawSkillIcon, drawItemIcon } from '../render/icons.js';
import { icon } from './kit.js';
import { NIGHT, T, TN, pie, twinkle } from './night.js';
import { settings } from '../core/settings.js';
import { hotkeyAt } from './hud.js';
import { cooldownLeft, cooldownOf } from '../world/combat.js';
import { mobBox } from '../world/mobs.js';
import { screenRect, onScreen, hudScreenBox, hudBoxes, TOUCH_SPOTS } from './uisize.js';

// ---------- The layout, in points ----------

// From the bottom-left corner (the stick) and the bottom-right corner (the rest); the ring buttons
// sit round Attack at an angle (degrees, 180 = left, 270 = up) and a distance.
const PT = {
  stick: { x: 100, y: -96, r: 50, knob: 23 },
  attack: { x: -76, y: -86, r: 37 },
  jump: { ang: 180, R: 92, r: 27 },
  dodge: { ang: 238, R: 92, r: 25 },
  loot: { ang: 298, R: 88, r: 21 },
  skills: { angs: [188, 212, 236, 260], R: 160, r: 24 },
  page: { ang: 282, R: 158, r: 15 },
  social: { x: -30, top: 104, r: 19 },
  fan: { step: 46, r: 20 },
};
// The HUD's menu charm (ui/hud.js charmOnTouch), in game units: half its width, and how far it reaches above its middle.
const MENU_CHARM = { half: 18, up: 14 };
const MIN_HIT = 24; // the smallest touch radius, in points (a 48-point circle)
const DEAD = 0.24; // of the stick's radius

let L = null; // the layout in game pixels, for the screen in use
let ptNow = 0;

// Points per game pixel on this screen (the canvas's width in CSS points over 640).
function pointsPerPixel(canvas) {
  const w = canvas?.getBoundingClientRect?.().width || 0;
  return Math.max(0.9, Math.min(2.4, w ? w / VW : 693 / VW));
}

// The stick's resting spot, lifted clear of the portrait (25, 331) when a big screen makes it small and low.
const PORTRAIT = { x: 25, y: 331, r: 26 };
function restStick(x, y, r, knob) {
  const dx = x - PORTRAIT.x;
  const need = r + PORTRAIT.r;
  if (Math.hypot(dx, y - PORTRAIT.y) < need) y = PORTRAIT.y - Math.sqrt(Math.max(0, need * need - dx * dx));
  return { x, y, r, knob };
}

function relayout(canvas, flip = settings.touchLeft) {
  const ppp = pointsPerPixel(canvas);
  if (L && ppp === ptNow && L.flip === flip) return L;
  ptNow = ppp;
  const u = 1 / ppp;
  const X = (x) => (flip ? VW - x : x);
  const hit = (r) => Math.max(r + 4, MIN_HIT) * u;
  const ax = VW + PT.attack.x * u;
  const ay = VH + PT.attack.y * u;
  const ring = (ang, R, r) => ({ x: X(ax + Math.cos((ang * Math.PI) / 180) * R * u), y: ay + Math.sin((ang * Math.PI) / 180) * R * u, r: r * u, hit: hit(r) });
  const st = PT.stick;
  L = {
    flip,
    u,
    stick: restStick(flip ? VW - st.x * u : st.x * u, VH + st.y * u, st.r * u, st.knob * u),
    attack: { x: X(ax), y: ay, r: PT.attack.r * u, hit: hit(PT.attack.r), code: 'KeyZ' },
    jump: { ...ring(PT.jump.ang, PT.jump.R, PT.jump.r), code: 'Space', label: 'Jump' },
    dodge: { ...ring(PT.dodge.ang, PT.dodge.R, PT.dodge.r), code: 'ShiftLeft', label: 'Dodge' },
    loot: { ...ring(PT.loot.ang, PT.loot.R, PT.loot.r), code: 'KeyX', label: 'Loot' },
    skills: PT.skills.angs.map((a) => ring(a, PT.skills.R, PT.skills.r)),
    page: ring(PT.page.ang, PT.page.R, PT.page.r),
    social: { x: X(VW + PT.social.x * u), y: PT.social.top * u, r: PT.social.r * u, hit: hit(PT.social.r) },
    // (The HUD's menu charm, ui/hud.js, sits here beside the chat charm on a touch screen, clear of every thumb.)
    // (It's drawn at the HUD's own size, not in points: MENU_CHARM game units across, its centre this far in.)
    menu: { x: X(VW + (PT.social.x - PT.social.r) * u - 6 - MENU_CHARM.half), y: PT.social.top * u, r: MENU_CHARM.half },
  };
  // The chat charm's fan: Chat, Emote, Ping, Ride, opening toward the middle.
  L.fan = [['chat', 'Chat', null], ['heart', 'Emote', 'KeyT'], ['pin', 'Ping', 'KeyV'], ['paw', 'Ride', 'KeyH']].map(([ic, label, code], i) => ({
    x: L.social.x + (flip ? 1 : -1) * PT.fan.step * (i + 2) * u, y: L.social.y, r: PT.fan.r * u, hit: hit(PT.fan.r), icon: ic, label, code,
  }));
  return L;
}

// Where the controls sit (for the preview in Options): on a phone's screen, or on a screen whose
// game picture is `width` points wide (the tests check a tablet's too).
export function touchLayout(width = 693, flip = settings.touchLeft) {
  const saved = [L, ptNow];
  L = null;
  const l = relayout({ getBoundingClientRect: () => ({ width }) }, flip);
  [L, ptNow] = saved;
  const felt = { color: NIGHT.felt2, dark: NIGHT.gold };
  return { fade: 1, layout: l, parts: [{ ...l.stick, grab: true, color: '#ffffff', dark: NIGHT.gold }, { ...l.attack, ...felt }, { ...l.jump, ...felt }, { ...l.dodge, ...felt }, { ...l.loot, ...felt }, ...l.skills.map((b) => ({ ...b, color: NIGHT.paper, dark: NIGHT.gold })), { ...l.page, ...felt }, { ...l.social, ...felt }] };
}

// Where the buttons are on this screen right now (for tests and the controls proof).
export const touchButtons = () => L;

// ---------- Fingers ----------

export function createTouch(canvas, input) {
  const t = { on: false, input, canvas, fingers: new Map(), stick: null, mouseId: null, screen: null, world: null, ui: null, lastTap: 0, page: 0, fanOpen: false };
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * VW, y: ((e.clientY - r.top) / r.height) * VH };
  };
  const field = hiddenField(t);
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    // Phones play best full screen (where the browser allows it).
    if (!t.on) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
    t.on = true;
    input.touch = true;
    input.device = 'touch';
    for (const touch of e.changedTouches) start(t, touch.identifier, toGame(touch), field);
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (const touch of e.changedTouches) move(t, touch.identifier, toGame(touch));
  }, { passive: false });
  const end = (e) => {
    e.preventDefault();
    for (const touch of e.changedTouches) finish(t, touch.identifier);
  };
  canvas.addEventListener('touchend', end, { passive: false });
  canvas.addEventListener('touchcancel', end, { passive: false });
  return t;
}

// An off-screen text box: focusing it brings up the phone's keyboard, and what's typed goes to
// the game as if from a keyboard.
function hiddenField(t) {
  const el = document.createElement('input');
  el.type = 'text';
  el.autocapitalize = 'off';
  el.autocomplete = 'off';
  el.spellcheck = false;
  el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, { position: 'fixed', left: '0', top: '0', width: '1px', height: '1px', opacity: '0', border: '0', padding: '0', fontSize: '16px' });
  document.body.appendChild(el);
  // A single space sits in it, so deleting shows up even with nothing typed.
  const reset = () => {
    el.value = ' ';
    el.setSelectionRange?.(1, 1);
  };
  reset();
  el.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      t.input.pressed.add('Enter');
      // Sent: the keyboard goes away (without that counting as closing the chat).
      t.chatOpen = false;
      el.blur();
      e.preventDefault();
    } else if (e.key === 'Backspace') {
      t.input.typed.push('\b');
      e.preventDefault();
    }
  });
  el.addEventListener('input', () => {
    const v = el.value;
    if (v.length < 1) t.input.typed.push('\b');
    else for (const ch of v.slice(1)) t.input.typed.push(ch);
    reset();
  });
  el.addEventListener('blur', () => {
    // Closing the keyboard mid-chat sends nothing: the chat closes.
    if (t.chatOpen && t.screen === 'game') t.input.pressed.add('Escape');
    t.chatOpen = false;
  });
  t.focus = () => {
    reset();
    el.focus({ preventScroll: true });
  };
  return el;
}

// The hotkeys that have something on them, four to a page (the ring shows one page).
function arcKeys(t) {
  const all = HOTKEYS.filter((code) => t.world?.char.hotkeys[code]);
  const pages = Math.max(1, Math.ceil(all.length / 4));
  t.page %= pages;
  return { keys: all.slice(t.page * 4, t.page * 4 + 4), pages };
}

// Whether the controls are up: in the game, with no dialog or chat taking over, and no pad in use.
// (Not in a story scene either: it holds the world still and a tap moves it on, ui/cutscene.js; the buttons would sit
// on its words.)
function controlsUp(t) {
  return t.on && t.input.device !== 'pad' && t.screen === 'game' && t.world && t.ui && !t.ui.npc && !t.ui.death && !t.world.scene;
}

function overWindow(t, p) {
  if (!t.ui) return false;
  return Object.values(t.ui.windows).some((w) => {
    const r = screenRect(w) ?? w;
    return w.open && w.w && p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;
  }) || Boolean(t.ui.menu) || inRect(t.ui.menuGrid && onScreen(t.ui.menuGridRect), p.x, p.y, 0);
}

function inRect(r, x, y, pad) {
  return Boolean(r) && x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad;
}

// The buttons a finger can land on now, each with what it does.
function buttonsNow(t) {
  const out = [];
  const vis = (name) => (t.fade?.[name] ?? 1) > 0.1;
  if (vis('attack')) out.push({ ...L.attack, kind: 'key' });
  if (vis('jump')) out.push({ ...L.jump, kind: 'key' });
  if (vis('dodge')) out.push({ ...L.dodge, kind: 'key' });
  if (vis('loot')) out.push({ ...L.loot, kind: 'key' });
  const { keys, pages } = arcKeys(t);
  keys.forEach((code, i) => vis(`skill${i}`) && out.push({ ...L.skills[i], kind: 'key', code }));
  if (pages > 1 && vis('page')) out.push({ ...L.page, kind: 'page' });
  if (vis('social')) out.push({ ...L.social, kind: 'social' });
  if (t.fanOpen) {
    for (const f of L.fan) {
      if (f.code === 'KeyH' && !t.world?.char?.mounts?.length) continue;
      out.push({ ...f, kind: f.code ? 'key' : 'chat', fan: true });
    }
  }
  return out;
}

function start(t, id, p) {
  const { input } = t;
  relayout(t.canvas);
  if (controlsUp(t) && !overWindow(t, p)) {
    // A button: the nearest one whose touch circle the finger is in.
    let hit = null;
    let best = Infinity;
    for (const b of buttonsNow(t)) {
      const d = Math.hypot(p.x - b.x, p.y - b.y);
      if (d <= b.hit && d - b.r < best) {
        best = d - b.r;
        hit = b;
      }
    }
    if (hit) {
      if (hit.fan) t.fanOpen = false;
      if (hit.kind === 'key') {
        press(input, hit.code);
        t.fingers.set(id, { kind: 'key', code: hit.code, at: performance.now() });
      } else if (hit.kind === 'page') {
        t.page += 1;
        t.pageAt = performance.now();
        t.fingers.set(id, { kind: 'none' });
      } else if (hit.kind === 'social') {
        t.fanOpen = !t.fanOpen;
        t.fingers.set(id, { kind: 'none' });
      } else if (hit.kind === 'chat') {
        t.chatOpen = true;
        input.pressed.add('Enter');
        t.focus();
        t.fingers.set(id, { kind: 'none' });
      }
      return;
    }
    // A hotkey bubble on the HUD.
    {
      const code = hotkeyAt(p.x, p.y);
      if (code && t.world.char.hotkeys[code]) {
        press(input, code);
        t.fingers.set(id, { kind: 'key', code, at: performance.now() });
        return;
      }
    }
    // The stick: wherever the thumb lands in its corner, it sits under the thumb.
    if (!t.stick && stickZone(p)) {
      const r = L.stick.r;
      t.stick = { id, cx: clampTo(p.x, r, VW), cy: clampTo(p.y, r, VH), dirs: new Set(), dx: 0, dy: 0 };
      t.fingers.set(id, { kind: 'stick' });
      t.fanOpen = false;
      steer(t, p);
      return;
    }
  }
  // A window's own chat box (the trade window's).
  const f = t.screen === 'game' && t.ui?.typeField;
  if (f && p.x >= f.x && p.x <= f.x + f.w && p.y >= f.y && p.y <= f.y + f.h) {
    t.chatOpen = true;
    if (t.ui.chat?.typing == null) input.pressed.add('Enter');
    t.focus();
    t.fingers.set(id, { kind: 'none' });
    return;
  }
  t.fanOpen = false;
  // Typing a name on the creator screen.
  if (t.screen === 'creator' && p.x >= 338 && p.x <= 604 && p.y >= 266 && p.y <= 295) t.focus();
  // Everything else is the mouse (one finger at a time).
  if (t.mouseId != null) return;
  t.mouseId = id;
  t.fingers.set(id, { kind: 'mouse' });
  const m = input.mouse;
  m.x = p.x;
  m.y = p.y;
  m.down = true;
  m.clicked = true;
  const now = performance.now();
  if (now - t.lastTap < 350 && Math.hypot(p.x - (t.lastTapX ?? -99), p.y - (t.lastTapY ?? -99)) < 14) m.double = true;
  t.lastTap = now;
  t.lastTapX = p.x;
  t.lastTapY = p.y;
}

// The stick's corner: the lower left of the screen (mirrored left-handed), clear of the portrait.
function stickZone(p) {
  const x = L.flip ? VW - p.x : p.x;
  if (x > VW * 0.42 || p.y < VH * 0.36) return false;
  return Math.hypot(x - 25, p.y - 331) >= 17;
}
const clampTo = (v, r, max) => Math.max(r + 4, Math.min(max - r - 4, v));

function move(t, id, p) {
  const f = t.fingers.get(id);
  if (!f) return;
  if (f.kind === 'stick') steer(t, p);
  else if (f.kind === 'mouse') {
    t.input.mouse.x = p.x;
    t.input.mouse.y = p.y;
  }
}

function finish(t, id) {
  const f = t.fingers.get(id);
  t.fingers.delete(id);
  if (!f) return;
  const { input } = t;
  if (f.kind === 'stick') {
    for (const d of t.stick.dirs) input.held.delete(d);
    t.stick = null;
  } else if (f.kind === 'key') {
    // Another finger may still hold the same key (two taps of one button).
    if (![...t.fingers.values()].some((o) => o.kind === 'key' && o.code === f.code)) input.held.delete(f.code);
  } else if (f.kind === 'mouse') {
    t.mouseId = null;
    input.mouse.released = true;
    input.mouse.down = false;
    // Lift the "mouse" off the screen so nothing stays hovered.
    setTimeout(() => {
      if (t.mouseId == null) {
        input.mouse.x = -1;
        input.mouse.y = -1;
      }
    }, 60);
  }
}

function press(input, code) {
  if (!input.held.has(code)) input.pressed.add(code);
  input.held.add(code);
}

// The stick: past the dead zone it holds the arrow keys it points toward (diagonals hold two).
function steer(t, p) {
  const s = t.stick;
  const R = L.stick.r;
  let dx = p.x - s.cx;
  let dy = p.y - s.cy;
  const len = Math.hypot(dx, dy);
  if (len > R) {
    dx = (dx / len) * R;
    dy = (dy / len) * R;
  }
  s.dx = dx;
  s.dy = dy;
  const want = new Set();
  const a = Math.atan2(dy, dx);
  if (len > R * DEAD) {
    // Mostly sideways walks; mostly up or down climbs (with a little sideways allowed).
    if (Math.abs(Math.cos(a)) > 0.42) want.add(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
    if (Math.abs(Math.sin(a)) > 0.62) want.add(dy > 0 ? 'ArrowDown' : 'ArrowUp');
  }
  for (const d of s.dirs) if (!want.has(d)) t.input.held.delete(d);
  for (const d of want) if (!s.dirs.has(d)) press(t.input, d);
  s.dirs = want;
}

// ---------- What a button must stay clear of ----------

// The hero, a boss (its wind-up is a warning too) and the boss's floor warnings, as boxes on the
// screen this frame.
function keepClear(t) {
  const w = t.world;
  const cam = t.ui?.cam?.view ?? t.ui?.cam;
  if (!w || !cam) return [];
  const z = cam.zoom ?? 1;
  const sx = (x) => (x - cam.x) * z;
  const sy = (y) => (y - cam.y) * z;
  const out = [];
  const b = w.body;
  if (b) out.push({ x: sx(b.x) - 17 * z, y: sy(b.y) - 46 * z, w: 34 * z, h: 50 * z });
  for (const m of w.mobs ?? []) {
    if (!m.def?.boss || m.hp <= 0) continue;
    const q = mobBox(m);
    out.push({ x: sx(q.x), y: sy(q.y), w: q.w * z, h: q.h * z });
  }
  for (const q of [...(w.dungeon?.zones ?? []), ...(w.zones ?? [])]) {
    if (q.kind === 'raid' || q.w == null) continue;
    const centred = q.kind === 'circle' || q.kind === 'donut' || q.kind === 'buster' || q.kind === 'stack' || q.kind === 'spread';
    const x0 = centred ? q.x - q.w / 2 : Math.min(q.x, q.x + q.w);
    const gy = q.y ?? w.map.groundY;
    out.push({ x: sx(x0), y: sy(gy - 64), w: Math.abs(q.w) * z, h: 76 * z });
  }
  return out;
}
function hitsBox(b, r, q) {
  const cx = Math.max(q.x, Math.min(b.x, q.x + q.w));
  const cy = Math.max(q.y, Math.min(b.y, q.y + q.h));
  return Math.hypot(b.x - cx, b.y - cy) < r;
}

// A button whose circle reaches into an open window (or the phone's menu grid) fades away, so the
// window under it reads and takes the taps; over the hero or a warning it goes see-through.
function covering(t, b, r) {
  const ui = t.ui;
  const rects = Object.values(ui.windows).filter((w) => w.open && w.w).map((w) => screenRect(w));
  if (ui.menuGrid && ui.menuGridRect) rects.push(onScreen(ui.menuGridRect));
  // Typing in chat: the line being written and the talk above it (ui/chat.js, ui/hud.js) are a window too.
  if (ui.chat?.typing != null) rects.push(onScreen({ x: 4, y: 309, w: 382, h: 18 }), onScreen({ x: 4, y: 240, w: 262, h: 70 }));
  return rects.some((q) => hitsBox(b, r, q));
}
function fadeFor(t, name, b, r, clear) {
  const f = (t.fade ??= {});
  const want = covering(t, b, r) ? 0 : clear.some((q) => hitsBox(b, r, q)) ? 0.22 : 1;
  f[name] = (f[name] ?? want) + (want - (f[name] ?? want)) * 0.25;
  if (Math.abs(f[name] - want) < 0.02) f[name] = want;
  return f[name];
}

// ---------- Drawing ----------

export function touchFrame(t, ctx, screen, world, ui) {
  t.screen = screen;
  t.world = world;
  t.ui = ui;
  if (!controlsUp(t)) {
    // Nothing held over from the game.
    if (t.stick) {
      for (const d of t.stick.dirs) t.input.held.delete(d);
      t.stick = null;
    }
    for (const [id, f] of t.fingers) {
      if (f.kind !== 'key') continue;
      t.input.held.delete(f.code);
      t.fingers.delete(id);
    }
    t.fanOpen = false;
    return;
  }
  if (ui.chat?.typing == null) t.chatOpen = false;
  const l = relayout(t.canvas);
  // (The chat and menu charms' row drops below the dungeon's tracker while one is up at the top right: ui/hud.js.)
  const run = hudBoxes().find((b) => b.name === 'dungeon');
  const row = Math.max(PT.social.top * l.u, run && run.x < l.social.x + l.social.r && run.x + run.w > l.menu.x - l.menu.r ? run.y + run.h + 4 + Math.max(l.social.r, MENU_CHARM.up) : 0);
  for (const b of [l.social, l.menu, ...l.fan]) b.y = row;
  TOUCH_SPOTS.menu = { x: l.menu.x, y: row, r: l.menu.r };
  const time = performance.now() / 1000;
  const clear = keepClear(t);
  const { keys, pages } = arcKeys(t);
  ctx.save();
  const at = t.stick ? { x: t.stick.cx, y: t.stick.cy } : l.stick;
  const sa = fadeFor(t, 'stick', at, l.stick.r + 4, clear);
  if (sa > 0) drawStick(ctx, t, at, sa);
  drawAttack(ctx, t, l.attack, fadeFor(t, 'attack', l.attack, l.attack.r, clear), time);
  drawRound(ctx, t, l.jump, fadeFor(t, 'jump', l.jump, l.jump.r, clear), () => jumpMark(ctx, l.jump));
  drawRound(ctx, t, l.dodge, fadeFor(t, 'dodge', l.dodge, l.dodge.r, clear), () => dodgeMark(ctx, l.dodge));
  drawRound(ctx, t, l.loot, fadeFor(t, 'loot', l.loot, l.loot.r, clear), () => icon(ctx, 'bag', l.loot.x, l.loot.y, l.loot.r, NIGHT.gold));
  keys.forEach((code, i) => drawSkill(ctx, t, { ...l.skills[i], code }, fadeFor(t, `skill${i}`, l.skills[i], l.skills[i].r, clear), world));
  if (pages > 1) drawPage(ctx, t, l.page, fadeFor(t, 'page', l.page, l.page.r, clear), pages);
  drawRound(ctx, t, { ...l.social, on: t.fanOpen }, fadeFor(t, 'social', l.social, l.social.r, clear), () => (t.fanOpen ? closeMark(ctx, l.social) : icon(ctx, 'chat', l.social.x, l.social.y, l.social.r * 0.95, NIGHT.gold)));
  if (t.fanOpen) {
    for (const f of l.fan) {
      if (f.code === 'KeyH' && !world?.char?.mounts?.length) continue;
      drawRound(ctx, t, f, 1, () => icon(ctx, f.icon, f.x, f.y, f.r * 0.95, NIGHT.gold));
    }
  }
  ctx.restore();
  // Where each control is, for the check that nothing of the HUD sits under a thumb's button (ui/uisize.js hudBox).
  const round = (name, b) => hudScreenBox(name, { x: b.x - b.r, y: b.y - b.r, w: b.r * 2, h: b.r * 2 }, true);
  round('stick', { ...at, r: l.stick.r });
  for (const k of ['attack', 'jump', 'dodge', 'loot', 'social']) round(k, l[k]);
  keys.forEach((_, i) => round(`skill${i}`, l.skills[i]));
  if (pages > 1) round('page', l.page);
  for (const b of [l.jump, l.dodge, l.loot]) {
    const w = b.label.length * 5.2 + 4;
    hudScreenBox(`${b.label.toLowerCase()} name`, { x: b.x - w / 2, y: b.y + b.r + 1.5, w, h: 9 });
  }
}

// Night felt round with a gold running stitch; it sinks a little and its stitch lights while held.
// Over the hero or a warning a button keeps its stitch and its mark (where it is stays plain) while
// its felt goes see-through: the fill takes the fade, the lines take less of it.
const lineA = (a) => (a <= 0.22 ? a * 2.7 : 0.594 + (a - 0.22) * 0.52);
function feltRound(ctx, b, held, alpha, { glow = false } = {}) {
  const r = b.r;
  const sink = held ? r * 0.06 : 0;
  ctx.save();
  ctx.globalAlpha = alpha * (held ? 0.96 : 0.8);
  ctx.beginPath();
  ctx.arc(b.x, b.y + r * 0.08, r, 0, Math.PI * 2);
  ctx.fillStyle = NIGHT.seam;
  ctx.fill();
  const g = ctx.createRadialGradient(b.x - r * 0.3, b.y + sink - r * 0.4, r * 0.1, b.x, b.y + sink, r);
  g.addColorStop(0, held ? '#4b40a0' : NIGHT.leatherL);
  g.addColorStop(1, NIGHT.felt);
  ctx.beginPath();
  ctx.arc(b.x, b.y + sink, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  if (glow || held) {
    ctx.save();
    ctx.shadowColor = NIGHT.gold;
    ctx.shadowBlur = r * 0.5;
    ctx.strokeStyle = held ? NIGHT.gold : NIGHT.gold2;
    ctx.lineWidth = Math.max(0.8, r * 0.06);
    ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = lineA(alpha);
  ctx.setLineDash([Math.max(1.2, r * 0.14), Math.max(1, r * 0.11)]);
  ctx.beginPath();
  ctx.arc(b.x, b.y + sink, r * 0.84, 0, Math.PI * 2);
  ctx.strokeStyle = held ? NIGHT.gold : NIGHT.gold2;
  ctx.lineWidth = Math.max(0.6, r * 0.05);
  ctx.stroke();
  ctx.restore();
  return sink;
}

function drawRound(ctx, t, b, alpha, face) {
  if (alpha <= 0) return;
  const held = (b.code && t.input.held.has(b.code)) || b.on;
  const sink = feltRound(ctx, b, held, alpha);
  ctx.save();
  ctx.globalAlpha = lineA(alpha);
  ctx.translate(0, sink);
  face();
  ctx.restore();
  if (b.label) TN(ctx, b.label, b.x, b.y + b.r + 8.5, { size: 8.4, wt: 900, color: NIGHT.text, align: 'center', alpha: lineA(alpha) * 0.95 });
}

// Attack: the biggest round, a gold star in it that twinkles when pressed.
function drawAttack(ctx, t, b, alpha, time) {
  if (alpha <= 0) return;
  const held = t.input.held.has('KeyZ');
  const sink = feltRound(ctx, b, held, alpha, { glow: true });
  ctx.save();
  ctx.globalAlpha = lineA(alpha);
  ctx.translate(0, sink);
  icon(ctx, 'star', b.x, b.y, b.r * 0.95, held ? '#fff3cf' : NIGHT.gold);
  twinkle(ctx, b.x + b.r * 0.46, b.y - b.r * 0.46, b.r * (held ? 0.16 : 0.08 + 0.04 * Math.sin(time * 2.2)), held ? '#fff3cf' : NIGHT.gold);
  ctx.restore();
}

// Jump: a cream arrow up, round-ended.
function jumpMark(ctx, b) {
  const k = b.r / 27;
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.scale(k, k);
  ctx.strokeStyle = NIGHT.paper;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-9, 2);
  ctx.lineTo(0, -8);
  ctx.lineTo(9, 2);
  ctx.moveTo(0, -7);
  ctx.lineTo(0, 10);
  ctx.stroke();
  ctx.restore();
}

// Dodge: a little crescent moon slipping sideways, two streaks behind it.
function dodgeMark(ctx, b) {
  const k = b.r / 25;
  ctx.save();
  ctx.translate(b.x + 3 * k, b.y);
  ctx.scale(k, k);
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.arc(4.2, -2.6, 7.4, 0, Math.PI * 2, true);
  ctx.fillStyle = NIGHT.paper;
  ctx.fill('evenodd');
  ctx.strokeStyle = NIGHT.gold;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-15, -3);
  ctx.lineTo(-10, -3);
  ctx.moveTo(-17, 3.5);
  ctx.lineTo(-10.5, 3.5);
  ctx.stroke();
  ctx.restore();
}

// The chat charm while its fan is open: a cream cross to fold it away.
function closeMark(ctx, b) {
  const s = b.r * 0.32;
  ctx.strokeStyle = NIGHT.paper;
  ctx.lineWidth = Math.max(1.2, b.r * 0.14);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.x - s, b.y - s);
  ctx.lineTo(b.x + s, b.y + s);
  ctx.moveTo(b.x + s, b.y - s);
  ctx.lineTo(b.x - s, b.y + s);
  ctx.stroke();
}

// A hotbar skill: its icon on a cream paper disc in the felt round; the cooldown sweeps over it
// in night felt with the seconds left, and a blue veil shows there isn't the mana for it.
function drawSkill(ctx, t, b, alpha, world) {
  if (alpha <= 0) return;
  const bind = world.char.hotkeys[b.code];
  const held = t.input.held.has(b.code);
  const sink = feltRound(ctx, b, held, alpha);
  const pr = b.r * 0.72;
  ctx.save();
  ctx.globalAlpha = (alpha + lineA(alpha)) / 2;
  ctx.translate(0, sink);
  ctx.beginPath();
  ctx.arc(b.x, b.y, pr, 0, Math.PI * 2);
  ctx.fillStyle = NIGHT.paper;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.translate(b.x, b.y);
  ctx.scale(pr / 9.5, pr / 9.5);
  if (bind.skill) drawSkillIcon(ctx, bind.skill, -8, -8);
  else if (bind.item) drawItemIcon(ctx, bind.item, -8, -8);
  ctx.restore();
  const lv = bind.skill ? world.char.skills[bind.skill] ?? 0 : 0;
  if (lv && SKILLS[bind.skill].type !== 'passive') {
    const left = cooldownLeft(world, bind.skill);
    if (left > 0) {
      const all = cooldownOf(world.char, bind.skill, world.stats) || left;
      pie(ctx, b.x, b.y, pr, Math.min(1, left / all));
      ctx.fillStyle = 'rgba(28,21,68,0.62)';
      ctx.fill();
      T(ctx, left >= 1 ? `${Math.ceil(left)}` : left.toFixed(1), b.x, b.y + pr * 0.32, { size: Math.max(7.5, pr * 0.85), wt: 900, color: '#ffffff', align: 'center', stroke: NIGHT.seam, sw: 2 });
    } else if (world.char.mp < skillAt(bind.skill, lv).mp) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, pr, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(70,110,190,0.5)';
      ctx.fill();
    }
  }
  ctx.restore();
}

// The page button: a turning arrow, and which page of the hotbar the ring shows as gold dots.
function drawPage(ctx, t, b, alpha, pages) {
  if (alpha <= 0) return;
  const recent = performance.now() - (t.pageAt ?? -1e9) < 140;
  const sink = feltRound(ctx, b, recent, alpha);
  ctx.save();
  ctx.globalAlpha = lineA(alpha);
  ctx.translate(0, sink);
  ctx.strokeStyle = NIGHT.paper;
  ctx.lineWidth = Math.max(1, b.r * 0.13);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r * 0.5, -Math.PI * 0.85, Math.PI * 0.45);
  ctx.stroke();
  const ea = Math.PI * 0.45;
  const ex = b.x + Math.cos(ea) * b.r * 0.5;
  const ey = b.y + Math.sin(ea) * b.r * 0.5;
  ctx.beginPath();
  ctx.moveTo(ex + b.r * 0.24, ey - b.r * 0.02);
  ctx.lineTo(ex, ey);
  ctx.lineTo(ex + b.r * 0.02, ey - b.r * 0.26);
  ctx.stroke();
  for (let i = 0; i < pages; i++) {
    ctx.beginPath();
    ctx.arc(b.x + (i - (pages - 1) / 2) * b.r * 0.5, b.y + b.r + 4.5, i === t.page ? 1.9 : 1.3, 0, Math.PI * 2);
    ctx.fillStyle = i === t.page ? NIGHT.gold : NIGHT.gold2;
    ctx.fill();
  }
  ctx.restore();
}

// The stick: a felt ring with four notches, its rim lit gold the way it's held (so the direction
// move about to come out shows), and a cream knob that leans with the thumb.
function drawStick(ctx, t, at, alpha) {
  const s = t.stick;
  const R = L.stick.r;
  ctx.save();
  ctx.globalAlpha = alpha * (s ? 0.9 : 0.62);
  ctx.beginPath();
  ctx.arc(at.x, at.y + R * 0.05, R, 0, Math.PI * 2);
  ctx.fillStyle = NIGHT.seam;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(at.x, at.y, R, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(47,39,104,0.72)';
  ctx.fill();
  ctx.save();
  ctx.setLineDash([R * 0.09, R * 0.07]);
  ctx.beginPath();
  ctx.arc(at.x, at.y, R * 0.9, 0, Math.PI * 2);
  ctx.strokeStyle = NIGHT.gold2;
  ctx.lineWidth = Math.max(0.6, R * 0.03);
  ctx.stroke();
  ctx.restore();
  const dirs = s?.dirs ?? new Set();
  const ang = { ArrowRight: 0, ArrowDown: Math.PI / 2, ArrowLeft: Math.PI, ArrowUp: -Math.PI / 2 };
  for (const [d, a] of Object.entries(ang)) {
    const on = dirs.has(d);
    if (on) {
      ctx.save();
      ctx.shadowColor = NIGHT.gold;
      ctx.shadowBlur = R * 0.3;
      ctx.beginPath();
      ctx.arc(at.x, at.y, R * 0.96, a - 0.62, a + 0.62);
      ctx.strokeStyle = NIGHT.gold;
      ctx.lineWidth = R * 0.1;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(at.x + Math.cos(a) * R * 0.74, at.y + Math.sin(a) * R * 0.74);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(R * 0.09, 0);
    ctx.lineTo(-R * 0.06, -R * 0.09);
    ctx.lineTo(-R * 0.06, R * 0.09);
    ctx.closePath();
    ctx.fillStyle = on ? NIGHT.gold : NIGHT.mute;
    ctx.fill();
    ctx.restore();
  }
  // The knob.
  const kx = at.x + (s?.dx ?? 0);
  const ky = at.y + (s?.dy ?? 0);
  const kr = L.stick.knob;
  ctx.globalAlpha = lineA(alpha) * (s ? 0.96 : 0.75);
  ctx.beginPath();
  ctx.arc(kx, ky + kr * 0.1, kr, 0, Math.PI * 2);
  ctx.fillStyle = NIGHT.seam;
  ctx.fill();
  const g = ctx.createRadialGradient(kx - kr * 0.3, ky - kr * 0.35, kr * 0.1, kx, ky, kr);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, NIGHT.paper);
  ctx.beginPath();
  ctx.arc(kx, ky, kr, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = s ? NIGHT.gold : NIGHT.gold2;
  ctx.lineWidth = Math.max(0.8, kr * 0.08);
  ctx.stroke();
  twinkle(ctx, kx, ky, kr * 0.22, s ? NIGHT.gold : NIGHT.gold2);
  ctx.restore();
}
