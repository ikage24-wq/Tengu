// Game controller buttons for every action (Xbox, PlayStation and Switch pads, on PC, phones and
// tablets), rebindable in Options the way keys are. Buttons are known by their place on the pad
// (the browser's standard layout), so the bottom face button is the same button on every pad:
// A on an Xbox pad, Cross on a PlayStation pad, B on a Switch pad. Only its symbol changes.
//
// A binding is a button id: 'b0'..'b15' alone, or 'L+b2' / 'R+b2' for that button while the left
// or right trigger is held (the two triggers are shifts that open two more sets of buttons; the
// hotbar skills live there, the way a cross hotbar works). The left stick always walks and climbs
// and the right stick always moves the pointer; neither is on the list. Start always closes
// things and opens Options, as Esc does. settings.padKeys holds only the buttons moved away from
// their defaults: { KeyZ: 'b3' }.

import { settings, saveSettings } from './settings.js';
import { ACTIONS } from './keys.js';

// The pad's buttons by their place (the browser's standard layout).
export const SOUTH = 0;
export const EAST = 1;
export const WEST = 2;
export const NORTH = 3;
export const LB = 4;
export const RB = 5;
export const LT = 6;
export const RT = 7;
export const VIEW = 8;
export const START = 9;
export const L3 = 10;
export const R3 = 11;
export const UP = 12;
export const DOWN = 13;
export const LEFT = 14;
export const RIGHT = 15;

// Where each action starts. Face buttons fight (a platform fighter's layout: jump on the bottom,
// attack under the left thumb's neighbour, dodge to the right, loot on top); the left trigger's
// set is the first eight hotkeys (face buttons Q W E R, the D-pad A S D F), the right trigger's
// the number keys and the social buttons.
export const PAD_DEFAULTS = {
  ArrowLeft: 'b14', ArrowRight: 'b15', ArrowUp: 'b12', ArrowDown: 'b13',
  Space: 'b0', ShiftLeft: 'b1', KeyZ: 'b2', KeyX: 'b3', KeyC: 'b5', KeyH: 'b4',
  KeyQ: 'L+b2', KeyW: 'L+b3', KeyE: 'L+b1', KeyR: 'L+b0',
  KeyA: 'L+b14', KeyS: 'L+b12', KeyD: 'L+b15', KeyF: 'L+b13',
  Digit1: 'R+b2', Digit2: 'R+b3', Digit3: 'R+b1', Digit4: 'R+b0',
  Enter: 'R+b12', KeyT: 'R+b15', KeyV: 'R+b13', Backquote: 'R+b14',
  KeyI: 'b8', KeyK: 'L+b8', KeyL: 'R+b8', KeyM: 'b10', KeyU: 'L+b10', KeyN: 'R+b10',
  KeyB: 'L+b11', KeyG: 'R+b11', KeyP: 'b11', KeyO: 'L+b4', KeyY: 'L+b5', F2: 'R+b4',
};
const ACTION_CODES = new Set(ACTIONS.map(([c]) => c));
// The buttons that can never take an action: the triggers (they are the shifts) and Start.
const FIXED = new Set([LT, RT, START]);

// The button an action is on ('' when none).
export function padOf(action) {
  const moved = settings.padKeys ?? {};
  if (action in moved) return moved[action] ?? '';
  return PAD_DEFAULTS[action] ?? '';
}

// The action on a button (with its shift), or null.
export function padAction(id) {
  for (const [action] of ACTIONS) if (padOf(action) === id) return action;
  return null;
}

// Puts an action on a button. If another action was on that button, the two swap.
export function bindPad(action, id) {
  const b = buttonOf(id);
  if (!ACTION_CODES.has(action) || b == null || FIXED.has(b)) return false;
  const keys = { ...(settings.padKeys ?? {}) };
  const was = padOf(action);
  const other = padAction(id);
  if (other && other !== action) keys[other] = was;
  keys[action] = id;
  for (const [a, p] of Object.entries(keys)) if (p === (PAD_DEFAULTS[a] ?? '')) delete keys[a];
  settings.padKeys = keys;
  saveSettings();
  return true;
}

export function resetPad() {
  settings.padKeys = {};
  saveSettings();
}

// 'L+b2' -> 2, 'b0' -> 0.
export function buttonOf(id) {
  const m = /^(?:[LR]\+)?b(\d+)$/.exec(id ?? '');
  return m ? Number(m[1]) : null;
}
// 'L+b2' -> 'L', 'b0' -> ''.
export const shiftOf = (id) => (id?.startsWith('L+') ? 'L' : id?.startsWith('R+') ? 'R' : '');

// Which pad it is, from the name the browser gives it: its symbols follow.
export function padFamily(name = '') {
  const n = name.toLowerCase();
  if (/xbox|045e|xinput/.test(n)) return 'xbox';
  if (/054c|playstation|dualsense|dualshock|wireless controller|ps[345]/.test(n)) return 'ps';
  if (/057e|nintendo|switch|pro controller|joy-con/.test(n)) return 'switch';
  return 'xbox';
}

// A button's name on each pad, for words ("Hold LT", "Press Cross").
const NAMES = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'LS', 'RS', 'Up', 'Down', 'Left', 'Right'],
  ps: ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'Up', 'Down', 'Left', 'Right'],
  switch: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '-', '+', 'LS', 'RS', 'Up', 'Down', 'Left', 'Right'],
};
export const buttonName = (b, family = 'xbox') => NAMES[family]?.[b] ?? NAMES.xbox[b] ?? '?';
