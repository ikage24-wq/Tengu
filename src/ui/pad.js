// Game controllers (Xbox, PlayStation, Switch pads; on PC, phones and tablets), read once a frame
// through the browser's standard pad reading. A pad drives the game through the same actions the
// keys do, so every move works the same and nothing plays itself: the left stick and the D-pad walk
// and climb, the buttons are the keys they're bound to (core/pad.js; rebindable in Options), and
// the two triggers are shifts that turn the face buttons and the D-pad into the hotbar skills.
//
// Windows are worked with a pointer on the right stick. While the pointer is over a window or a
// button, the bottom face button clicks (twice quickly is a double-click; held, it drags), the
// right face button right-clicks, the shoulders turn the window's tabs and the D-pad scrolls; over
// the world they fight as usual. A window opened from the pad brings the pointer to it. The chat
// (and naming on the start screens) gets a pad keyboard. A pad pulled out lets go of everything it
// held, so no direction stays stuck.

import { padAction, padFamily, SOUTH, EAST, NORTH, LB, RB, LT, RT, START, UP, DOWN } from '../core/pad.js';
import { HOTKEYS } from '../core/character.js';
import { pointerOnUi } from './kit.js';
import { NIGHT, T, rr, felt, twinkle } from './night.js';
import { drawPadGlyph } from './padglyph.js';
import { drawSkillIcon, drawItemIcon } from '../render/icons.js';
import { VW, VH } from '../input.js';
import { screenRect } from './uisize.js';

const STICK_DEAD = 0.35;
const AIM_DEAD = 0.18;
const POINTER_SPEED = 340; // game px a second, full tilt
const SLEEP_AFTER = 2.5; // s of a still right stick over the world, then the pointer hides

// Which arrows a stick held at (x, y) means: mostly sideways walks, mostly up or down climbs, and a
// diagonal holds both (the same zones as the touch stick).
export function stickDirs(x, y) {
  const out = [];
  const len = Math.hypot(x, y);
  if (len <= STICK_DEAD) return out;
  if (Math.abs(x) / len > 0.42) out.push(x > 0 ? 'ArrowRight' : 'ArrowLeft');
  if (Math.abs(y) / len > 0.62) out.push(y > 0 ? 'ArrowDown' : 'ArrowUp');
  return out;
}

export function createPad(input) {
  const pad = {
    input,
    held: new Set(), // the action codes the pad holds down now
    latch: new Map(), // button -> what its press meant, kept until it's let go
    prev: [], // last frame's buttons
    family: 'xbox',
    index: null,
    pointer: { x: VW / 2, y: VH / 2, awake: false, still: 0 },
    lastClick: { at: -9, x: -99, y: -99 },
    seen: new Set(), // windows open last frame (a new one brings the pointer to it)
    kb: { open: false, shift: false, keys: [] },
    layer: '',
  };
  input.device ??= 'keys';
  window.addEventListener('gamepaddisconnected', (e) => {
    if (e.gamepad.index === pad.index) letGo(pad);
  });
  return pad;
}

// Everything the pad held, let go (a pad pulled out, or the game's controls taken away).
function letGo(pad) {
  for (const c of pad.held) pad.input.held.delete(c);
  pad.held.clear();
  pad.latch.clear();
  pad.prev = [];
  pad.layer = '';
  if (pad.input.mouse.down && pad.mouseHeld) {
    pad.input.mouse.down = false;
    pad.input.mouse.released = true;
  }
  pad.mouseHeld = false;
}

// The pad being played with: the one that last did anything (a stick, a button).
function activePad(pad) {
  const all = [...(navigator.getGamepads?.() ?? [])].filter((g) => g && g.connected);
  if (!all.length) return null;
  let best = all.find((g) => g.index === pad.index) ?? all[0];
  for (const g of all) if (g !== best && g.timestamp > best.timestamp + 50 && g.buttons.some((b) => b.pressed)) best = g;
  return best;
}

const down = (g, b) => Boolean(g.buttons[b] && (g.buttons[b].pressed || g.buttons[b].value > 0.5));

// Read the pad and act on it. Call once a frame, after beginUi and before the game reads input.
export function padPoll(pad, dt, screen, world, ui) {
  const { input } = pad;
  const g = activePad(pad);
  if (!g) {
    if (pad.held.size || pad.latch.size) letGo(pad);
    pad.index = null;
    return;
  }
  if (g.index !== pad.index) {
    letGo(pad);
    pad.index = g.index;
    pad.family = padFamily(g.id);
    input.padFamily = pad.family;
  }
  const btn = g.buttons.map((_, i) => down(g, i));
  const lx = g.axes[0] ?? 0;
  const ly = g.axes[1] ?? 0;
  const rx = g.axes[2] ?? 0;
  const ry = g.axes[3] ?? 0;
  const any = btn.some(Boolean) || Math.hypot(lx, ly) > STICK_DEAD || Math.hypot(rx, ry) > AIM_DEAD;
  if (any) input.device = 'pad';
  if (input.device !== 'pad') {
    if (pad.held.size) letGo(pad);
    pad.prev = btn;
    return;
  }
  const newly = (b) => btn[b] && !pad.prev[b];
  const p = pad.pointer;
  const m = input.mouse;
  const game = screen === 'game' && world && ui;
  const options = game ? ui.windows.options : null;
  const listening = Boolean(options?.open && options.listen);
  const typing = game ? ui.chat?.typing != null : false;
  const kbWas = pad.kb.open;
  pad.kb.open = Boolean((typing || (!game && pad.kb.wanted)) && !listening);
  if (pad.kb.open && !kbWas) Object.assign(pad.pointer, { x: VW / 2, y: 226, awake: true, still: 0 });

  // ---- The pointer (right stick) ----
  const aim = Math.hypot(rx, ry);
  if (aim > AIM_DEAD) {
    const k = Math.pow((aim - AIM_DEAD) / (1 - AIM_DEAD), 1.8);
    p.x = Math.max(0, Math.min(VW - 1, p.x + (rx / aim) * k * POINTER_SPEED * dt));
    p.y = Math.max(0, Math.min(VH - 1, p.y + (ry / aim) * k * POINTER_SPEED * dt));
    p.awake = true;
    p.still = 0;
  } else p.still += dt;
  // A window that just opened brings the pointer to it.
  const open = new Set();
  if (game) {
    for (const [key, w] of Object.entries(ui.windows)) if (w.open && w.w) open.add(key);
    for (const key of open) {
      if (pad.seen.has(key)) continue;
      const w = ui.windows[key];
      const r = screenRect(w) ?? w;
      p.x = r.x + r.w / 2;
      p.y = r.y + Math.min(r.h / 2, 60);
      p.awake = true;
      p.still = 0;
    }
  }
  pad.seen = open;
  const overWindow = game && [...open].some((key) => {
    const w = ui.windows[key];
    const r = screenRect(w) ?? w;
    return p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;
  });
  // Where the pointer works the interface rather than the fight.
  const busy = !game || ui.npc || ui.death || ui.menu || typing || pad.kb.open;
  const onUi = p.awake && (overWindow || pointerOnUi() || busy);
  if (!game || busy || open.size) p.awake ||= Boolean(busy);
  if (game && !busy && !open.size && !onUi && p.still > SLEEP_AFTER) p.awake = false;
  if (p.awake) {
    m.x = p.x;
    m.y = p.y;
  } else if (pad.wasAwake) {
    m.x = -1;
    m.y = -1;
  }
  pad.wasAwake = p.awake;

  // ---- Options listening for a new button: only the button is caught ----
  input.padRaw = [];
  if (listening) {
    const layer = btn[LT] ? 'L+' : btn[RT] ? 'R+' : '';
    for (let b = 0; b < btn.length && b < 16; b++) {
      if (!newly(b) || b === LT || b === RT) continue;
      input.padRaw.push(b === START ? 'Start' : `${layer}b${b}`);
      pad.latch.set(b, { kind: 'none' });
    }
  }

  // ---- Buttons ----
  pad.layer = btn[LT] ? 'L' : btn[RT] ? 'R' : '';
  for (let b = 0; b < btn.length && b < 16; b++) {
    if (!btn[b]) {
      const l = pad.latch.get(b);
      if (l?.kind === 'click') {
        m.down = false;
        m.released = true;
        pad.mouseHeld = false;
      }
      pad.latch.delete(b);
      continue;
    }
    if (!newly(b) || listening || pad.latch.has(b)) continue;
    pad.latch.set(b, pressMeaning(pad, b, onUi, overWindow, game, ui));
  }
  const fresh = new Set(btn.map((on, b) => (newly(b) ? b : -1)).filter((b) => b >= 0));
  pad.prev = btn;

  // What the latched buttons hold down now.
  const want = new Set();
  for (const [b, l] of pad.latch) {
    if (l.kind === 'code') want.add(l.code);
    else if (l.kind === 'click' && fresh.has(b)) {
      m.x = p.x;
      m.y = p.y;
      m.down = true;
      m.clicked = true;
      pad.mouseHeld = true;
      const now = performance.now() / 1000;
      if (now - pad.lastClick.at < 0.35 && Math.hypot(p.x - pad.lastClick.x, p.y - pad.lastClick.y) < 14) m.double = true;
      pad.lastClick = { at: now, x: p.x, y: p.y };
      if (!game && inTypeTab(p)) {
        pad.kb.wanted = !pad.kb.open;
        m.clicked = false;
      } else kbClick(pad);
    } else if (l.kind === 'rclick' && fresh.has(b)) m.right = true;
    else if (l.kind === 'tab' && fresh.has(b)) input.padTab = l.dir;
    else if (l.kind === 'wheel' && fresh.has(b)) m.wheel += l.dir;
    else if (l.kind === 'type' && fresh.has(b)) input.typed.push(l.ch);
  }
  // The left stick walks and climbs (the pad keyboard has the stick to itself: nothing walks).
  if (!pad.kb.open && !listening) for (const d of stickDirs(lx, ly)) want.add(d);
  for (const c of pad.held) if (!want.has(c)) input.held.delete(c);
  for (const c of want) {
    if (!pad.held.has(c) && !input.held.has(c)) input.pressed.add(c);
    input.held.add(c);
  }
  pad.held = want;
}

// What a button's press means, decided once when it goes down and kept until it's let go (so
// letting a trigger go first never turns a held skill into a jump).
function pressMeaning(pad, b, onUi, overWindow, game, ui) {
  // Start: Esc (closes things; with nothing open, the Options). With the pad keyboard up, it
  // puts the keyboard away.
  if (b === START) {
    if (pad.kb.open && !game) {
      pad.kb.wanted = false;
      return { kind: 'none' };
    }
    return { kind: 'code', code: 'Escape' };
  }
  if (b === LT || b === RT) return { kind: 'none' };
  // The pad keyboard: the bottom button presses the key under the pointer, the right one
  // deletes, the top one is a space; the chat button sends.
  if (pad.kb.open) {
    if (b === SOUTH) return { kind: 'click' };
    if (b === EAST) return { kind: 'type', ch: '\b' };
    if (b === NORTH) return { kind: 'type', ch: ' ' };
  }
  if (onUi && !pad.layer) {
    if (b === SOUTH) return { kind: 'click' };
    if (b === EAST) return { kind: 'rclick' };
    if (overWindow && (b === LB || b === RB)) return { kind: 'tab', dir: b === LB ? -1 : 1 };
    if (overWindow && (b === UP || b === DOWN)) return { kind: 'wheel', dir: b === UP ? -1 : 1 };
  }
  const id = `${pad.layer ? `${pad.layer}+` : ''}b${b}`;
  const code = padAction(id);
  if (!code) return { kind: 'none' };
  if (pad.kb.open && code !== 'Enter') return { kind: 'none' };
  return { kind: 'code', code };
}

// ---------- The pad keyboard ----------

const ROWS = ['1234567890', 'qwertyuiop', "asdfghjkl'", 'zxcvbnm,.?'];
const EXTRA = [['⇧', 'shift', 22], [':D', ':D', 18], ['<3', '<3', 18], ['^^', '^^', 18], ['Space', ' ', 70], ['⌫', '\b', 26], ['Send', '\n', 38]];
const KB = { w: 252, key: 21, gap: 3 };

function kbLayout(pad) {
  const x0 = VW / 2 - KB.w / 2;
  const y0 = 176;
  const keys = [];
  ROWS.forEach((row, r) => {
    const rowW = row.length * (KB.key + KB.gap) - KB.gap;
    const sx = VW / 2 - rowW / 2 + r * 4 - 6;
    [...row].forEach((ch, i) => keys.push({ x: sx + i * (KB.key + KB.gap), y: y0 + 22 + r * (KB.key + KB.gap - 4), w: KB.key, h: KB.key - 4, label: pad.kb.shift ? ch.toUpperCase() : ch, ch: pad.kb.shift ? ch.toUpperCase() : ch }));
  });
  const ew = EXTRA.reduce((a, e) => a + e[2] + KB.gap, -KB.gap);
  let ex = VW / 2 - ew / 2;
  for (const [label, ch, w] of EXTRA) {
    keys.push({ x: ex, y: y0 + 22 + 4 * (KB.key + KB.gap - 4), w, h: KB.key - 4, label, ch });
    ex += w + KB.gap;
  }
  return { x: x0, y: y0, w: KB.w, h: 22 + 5 * (KB.key + KB.gap - 4) + 6, keys };
}

// The pointer's click on the pad keyboard: a key types (and the click goes no further).
function kbClick(pad) {
  if (!pad.kb.open) return;
  const { input } = pad;
  const m = input.mouse;
  const L = kbLayout(pad);
  const k = L.keys.find((q) => m.x >= q.x && m.x < q.x + q.w && m.y >= q.y && m.y < q.y + q.h);
  if (!k && !(m.x >= L.x && m.x < L.x + L.w && m.y >= L.y && m.y < L.y + L.h)) return;
  m.clicked = false;
  m.down = false;
  pad.mouseHeld = false;
  if (!k) return;
  pad.kb.hit = { label: k.label, at: performance.now() / 1000 };
  if (k.ch === 'shift') pad.kb.shift = !pad.kb.shift;
  else if (k.ch === '\n') {
    input.pressed.add('Enter');
    pad.kb.wanted = false;
  } else {
    input.typed.push(k.ch);
    if (pad.kb.shift && k.ch.length === 1 && /[A-Z]/.test(k.ch)) pad.kb.shift = false;
  }
}

// ---------- Drawing ----------

// The pad's own pieces over everything: the shift sets while a trigger is held, the pad
// keyboard, the start screens' "Type" tab, and the pointer.
export function padFrame(pad, ctx, screen, world, ui) {
  if (pad.input.device !== 'pad' || pad.index == null) return;
  ctx.save();
  if (screen === 'game' && world && pad.layer && !pad.kb.open) drawShiftSet(pad, ctx, world);
  if (screen !== 'game') typeTab(pad, ctx);
  if (pad.kb.open) drawKeyboard(pad, ctx);
  if (pad.pointer.awake) drawPointer(ctx, pad.pointer.x, pad.pointer.y, pad.mouseHeld);
  ctx.restore();
}

// On the start screens a little "Type" tab brings the pad keyboard up for names.
const typeTabBox = () => ({ x: VW - 62, y: VH - 24, w: 54, h: 16 });
const inTypeTab = (p) => {
  const T = typeTabBox();
  return p.x >= T.x && p.x < T.x + T.w && p.y >= T.y && p.y < T.y + T.h;
};
function typeTab(pad, ctx) {
  const { x, y, w, h } = typeTabBox();
  const hot = pad.pointer.awake && inTypeTab(pad.pointer);
  felt(ctx, x, y, w, h, 6, { fill: hot ? NIGHT.felt2 : NIGHT.felt, shadow: true });
  T(ctx, pad.kb.open ? 'Done' : 'Type', x + w / 2, y + 11, { size: 7.5, wt: 900, color: NIGHT.gold, align: 'center' });
}

function drawKeyboard(pad, ctx) {
  const L = kbLayout(pad);
  const m = pad.input.mouse;
  felt(ctx, L.x - 6, L.y, L.w + 12, L.h, 9, { shadow: true });
  // Its name on the band, and what the face buttons do.
  T(ctx, 'Type with the pointer', L.x + 4, L.y + 13, { size: 8, fam: 'Fraunces', italic: true, color: NIGHT.gold });
  let hx = L.x + L.w - 2;
  for (const [b, word] of [[NORTH, 'space'], [EAST, 'delete']]) {
    const w = T(ctx, word, hx, L.y + 13, { size: 6.5, color: NIGHT.mute, align: 'right' });
    hx -= w + 3;
    drawPadGlyph(ctx, `b${b}`, hx - 9, L.y + 10.5, 9, pad.family);
    hx -= 15;
  }
  const t = performance.now() / 1000;
  for (const k of L.keys) {
    const hot = m.x >= k.x && m.x < k.x + k.w && m.y >= k.y && m.y < k.y + k.h;
    const hit = pad.kb.hit && pad.kb.hit.label === k.label && t - pad.kb.hit.at < 0.12;
    const on = k.ch === 'shift' && pad.kb.shift;
    rr(ctx, k.x, k.y + 1.2, k.w, k.h, 4);
    ctx.fillStyle = 'rgba(16,10,40,0.6)';
    ctx.fill();
    rr(ctx, k.x, k.y + (hit ? 1 : 0), k.w, k.h, 4);
    ctx.fillStyle = hot || on ? '#ffffff' : NIGHT.paper;
    ctx.fill();
    if (hot) {
      ctx.strokeStyle = NIGHT.gold;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    T(ctx, k.label, k.x + k.w / 2, k.y + k.h / 2 + 3 + (hit ? 1 : 0), { size: k.label.length > 2 ? 6.5 : 8, wt: 900, color: k.ch === '\n' ? NIGHT.bad : NIGHT.ink, align: 'center' });
  }
}

// While a trigger is held: the eight buttons it opens, as two felt diamonds (the D-pad's on the
// left, the face buttons' on the right) with each slot's skill or item, so the shift set reads
// at a glance like a cross hotbar. It sits at the right, over the menu charms, clear of the hero
// (the camera keeps her near the middle) and of the hotbar it explains.
function drawShiftSet(pad, ctx, world) {
  const cx = 534;
  const cy = 262;
  const left = [[12, 0, -1], [14, -1, 0], [15, 1, 0], [13, 0, 1]];
  const right = [[3, 0, -1], [2, -1, 0], [1, 1, 0], [0, 0, 1]];
  ctx.globalAlpha = 0.94;
  felt(ctx, cx - 96, cy - 44, 192, 88, 18, { shadow: true });
  ctx.globalAlpha = 1;
  drawPadGlyph(ctx, `b${pad.layer === 'L' ? LT : RT}`, cx - 9, cy - 32, 11, pad.family);
  for (const [set, ox] of [[left, -48], [right, 48]]) {
    for (const [b, dx, dy] of set) {
      const id = `${pad.layer}+b${b}`;
      const code = padAction(id);
      const x = cx + ox + dx * 24;
      const y = cy + dy * 22;
      ctx.beginPath();
      ctx.arc(x, y, 11.5, 0, Math.PI * 2);
      ctx.fillStyle = NIGHT.feltD;
      ctx.fill();
      ctx.save();
      ctx.setLineDash([1.6, 1.4]);
      ctx.strokeStyle = NIGHT.gold2;
      ctx.lineWidth = 0.6;
      ctx.stroke();
      ctx.restore();
      const hk = code && HOTKEYS.includes(code) ? world.char.hotkeys[code] : null;
      if (hk?.skill) drawSkillIcon(ctx, hk.skill, x - 8, y - 8);
      else if (hk?.item) drawItemIcon(ctx, hk.item, x - 8, y - 8);
      else if (code) T(ctx, shortName(code), x, y + 2.4, { size: 6, wt: 900, color: NIGHT.mute, align: 'center', max: 21 });
      // The button's own mark tucked on the slot's outer edge.
      const gx = x + (dx || 0.7) * 10 - 4.5;
      const gy = y + (dy || 0.7) * 9;
      drawPadGlyph(ctx, `b${b}`, gx, gy, 9, pad.family);
    }
  }
}

const SHORT = { Enter: 'Chat', KeyT: 'Emote', KeyV: 'Ping', Backquote: 'Hide', KeyH: 'Ride', KeyK: 'Skills', KeyI: 'Bag', KeyL: 'Quests', KeyM: 'Map', KeyU: 'Stats', KeyN: 'Friends', KeyB: 'Album', KeyG: 'Life', KeyP: 'Mochi', KeyO: 'Shop', KeyY: 'Decor', F2: 'Layout', KeyC: 'Grab', KeyX: 'Loot', KeyZ: 'Attack', Space: 'Jump', ShiftLeft: 'Dodge' };
const shortName = (code) => SHORT[code] ?? (HOTKEYS.includes(code) ? '' : code);

// The pointer: a gold-stitched night felt wand tip with a little star, pressed in while held.
function drawPointer(ctx, x, y, held) {
  ctx.save();
  ctx.translate(x, y);
  const s = held ? 0.9 : 1;
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(3.2, 11.5);
  ctx.lineTo(5.6, 7.6);
  ctx.lineTo(10.4, 9.2);
  ctx.closePath();
  ctx.fillStyle = NIGHT.seam;
  ctx.save();
  ctx.translate(0.8, 1.2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = NIGHT.felt;
  ctx.fill();
  ctx.strokeStyle = NIGHT.gold;
  ctx.lineWidth = 1;
  ctx.lineJoin = 'round';
  ctx.stroke();
  twinkle(ctx, 0.5, 0.5, held ? 3.4 : 2.6, '#fff3cf');
  ctx.restore();
}
