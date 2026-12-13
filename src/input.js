// Keyboard and mouse input. Mouse positions are converted into the 640x360 game space. Keys
// arrive as the game's own codes after any rebinding (core/keys.js); `raw` holds the physical
// keys pressed this frame, for the Controls page to catch a new binding.

import { gameCode } from './core/keys.js';

// The view's size in game pixels: 640 x 360 on a 16:9 screen, wider or taller on other shapes so the game fills the
// screen and shows more of the map (ui/uisize.js viewFor, main.js fit). Read live: never copied at load.
export let VW = 640;
export let VH = 360;
export function setView(w, h) {
  VW = w;
  VH = h;
}

const GAME_KEYS = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'AltLeft', 'AltRight', 'Tab', 'F9', 'F2']);

export function createInput(canvas) {
  const input = {
    held: new Set(),
    pressed: new Set(),
    mouse: { x: -1, y: -1, down: false, clicked: false, double: false, released: false, right: false, wheel: 0 },
    typed: [], // printable characters typed this frame, for name entry
    raw: [], // the physical keys pressed this frame (before rebinding)
    // What was played with last: 'keys' (keyboard and mouse), 'pad' (ui/pad.js) or 'touch'
    // (ui/touch.js). Hints on screen show that one's buttons.
    device: 'keys',
    padRaw: [], // a game controller's buttons pressed this frame, for the Controls page to catch
    padTab: 0, // a pad's shoulder button turning the tabs of the window under its pointer
  };

  window.addEventListener('keydown', (e) => {
    if (!e.repeat) input.raw.push(e.code);
    input.device = 'keys';
    const code = gameCode(e.code);
    if (code) {
      if (!input.held.has(code)) input.pressed.add(code);
      input.held.add(code);
    }
    if (e.key.length === 1) input.typed.push(e.key);
    if (e.key === 'Backspace') input.typed.push('\b');
    if (GAME_KEYS.has(e.code) || GAME_KEYS.has(code) || e.altKey) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    const code = gameCode(e.code);
    if (code) input.held.delete(code);
  });
  window.addEventListener('blur', () => input.held.clear());

  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = ((e.clientX - r.left) / r.width) * VW;
    input.mouse.y = ((e.clientY - r.top) / r.height) * VH;
  };
  canvas.addEventListener('mousemove', (e) => {
    // (A real move of the mouse; touch screens send none between taps.)
    if (input.device === 'pad' && (e.movementX || e.movementY)) input.device = 'keys';
    if (input.device !== 'pad') toGame(e);
  });
  canvas.addEventListener('mousedown', (e) => {
    if (input.device === 'pad') input.device = 'keys';
    toGame(e);
    if (e.button === 2) input.mouse.right = true;
    else {
      input.mouse.down = true;
      input.mouse.clicked = true;
      // The browser counts rapid clicks; the second one of a double-click has detail 2.
      if (e.detail >= 2) input.mouse.double = true;
    }
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button !== 2 && input.mouse.down) input.mouse.released = true;
    input.mouse.down = false;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => {
    input.mouse.wheel += Math.sign(e.deltaY);
    e.preventDefault();
  }, { passive: false });

  return input;
}

// Call once at the end of every frame.
export function endFrame(input) {
  input.pressed.clear();
  input.typed.length = 0;
  input.raw.length = 0;
  input.padRaw.length = 0;
  input.padTab = 0;
  input.mouse.clicked = false;
  input.mouse.double = false;
  input.mouse.released = false;
  input.mouse.right = false;
  input.mouse.wheel = 0;
}
