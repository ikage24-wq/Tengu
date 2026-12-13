// Game controllers and the touch controls (upgrades 16 and 17 of the engine check, 2026-12-13).
// The pad is read through a stand-in for the browser's pad reading; nothing here needs a real pad.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { settings } from '../src/core/settings.js';

const listeners = {};
globalThis.window ??= {};
window.addEventListener = (ev, fn) => ((listeners[ev] ??= []).push(fn));
const fake = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e)', index: 0, connected: true, mapping: 'standard', timestamp: 1, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
let plugged = true;
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [plugged ? fake : null] }, configurable: true });
const set = (b, on) => (fake.buttons[b] = { pressed: on, value: on ? 1 : 0 });

function newInput() {
  return { held: new Set(), pressed: new Set(), typed: [], raw: [], padRaw: [], padTab: 0, device: 'keys', mouse: { x: -1, y: -1, down: false, clicked: false, double: false, released: false, right: false, wheel: 0 } };
}
const endFrame = (input) => {
  input.pressed.clear();
  input.mouse.clicked = false;
};

test('pad buttons: defaults, a rebind that swaps, and a reset', async () => {
  const { padOf, padAction, bindPad, resetPad } = await import('../src/core/pad.js');
  const had = settings.padKeys;
  try {
    settings.padKeys = {};
    assert.equal(padOf('KeyZ'), 'b2');
    assert.equal(padOf('KeyQ'), 'L+b2');
    assert.equal(padAction('b0'), 'Space');
    assert.equal(padAction('R+b2'), 'Digit1');
    // Attack onto the top button: Loot (which was there) takes the left one.
    assert.ok(bindPad('KeyZ', 'b3'));
    assert.equal(padOf('KeyZ'), 'b3');
    assert.equal(padOf('KeyX'), 'b2');
    assert.deepEqual(settings.padKeys, { KeyZ: 'b3', KeyX: 'b2' });
    // Start and the triggers can't take an action.
    assert.equal(bindPad('KeyZ', 'b9'), false);
    assert.equal(bindPad('KeyZ', 'b6'), false);
    resetPad();
    assert.equal(padOf('KeyZ'), 'b2');
    // Every action has a button of its own: none shares one.
    const { ACTIONS } = await import('../src/core/keys.js');
    const ids = ACTIONS.map(([c]) => padOf(c)).filter(Boolean);
    assert.equal(new Set(ids).size, ids.length);
  } finally {
    settings.padKeys = had;
  }
});

test('pad family: the right symbols for Xbox, PlayStation and Switch pads', async () => {
  const { padFamily } = await import('../src/core/pad.js');
  assert.equal(padFamily('Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)'), 'xbox');
  assert.equal(padFamily('DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)'), 'ps');
  assert.equal(padFamily('Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)'), 'ps');
  assert.equal(padFamily('Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)'), 'switch');
});

test('the left stick: sideways walks, up and down climb, diagonals hold both, a light touch nothing', async () => {
  const { stickDirs } = await import('../src/ui/pad.js');
  assert.deepEqual(stickDirs(1, 0), ['ArrowRight']);
  assert.deepEqual(stickDirs(0, -1), ['ArrowUp']);
  assert.deepEqual(stickDirs(0.7, 0.7), ['ArrowRight', 'ArrowDown']);
  assert.deepEqual(stickDirs(0.2, 0.1), []);
});

test('a pad plays through the same keys, keeps a shifted press till it is let go, and lets go of everything when pulled out', async () => {
  const { createPad, padPoll } = await import('../src/ui/pad.js');
  const had = settings.padKeys;
  settings.padKeys = {};
  try {
    const input = newInput();
    const pad = createPad(input);
    const step = () => {
      padPoll(pad, 1 / 60, 'title', null, null);
      const out = { held: [...input.held], pressed: [...input.pressed] };
      endFrame(input);
      return out;
    };
    // (On the start screens the bottom button clicks; here the game's screen is faked by the keys
    // it holds, so play with the stick and the shifted buttons.)
    fake.axes[0] = 1;
    let f = step();
    assert.equal(input.device, 'pad');
    assert.ok(f.held.includes('ArrowRight'));
    assert.ok(f.pressed.includes('ArrowRight'));
    // LT held, then the left button: Hotkey Q.
    set(6, true);
    step();
    set(2, true);
    f = step();
    assert.ok(f.pressed.includes('KeyQ'));
    // LT let go first: Q stays held, and Attack is never pressed by it.
    set(6, false);
    f = step();
    assert.ok(f.held.includes('KeyQ'));
    assert.ok(!f.pressed.includes('KeyZ'));
    set(2, false);
    f = step();
    assert.ok(!f.held.includes('KeyQ'));
    // Pulled out mid-walk: nothing stays held.
    plugged = false;
    for (const fn of listeners.gamepaddisconnected ?? []) fn({ gamepad: fake });
    f = step();
    assert.deepEqual(f.held, []);
    plugged = true;
    fake.axes[0] = 0;
  } finally {
    settings.padKeys = had;
  }
});

test('touch controls: thumb-sized on a phone and a tablet, all on screen, none on top of another', async () => {
  const { touchLayout } = await import('../src/ui/touch.js');
  // The game picture is 693 points wide on an 844 x 390 phone, 1180 on a 1180 x 820 tablet.
  for (const [width, flip] of [[693, false], [693, true], [1180, false]]) {
    const { layout: l } = touchLayout(width, flip);
    const ppp = width / 640;
    const round = [l.attack, l.jump, l.dodge, l.loot, ...l.skills, l.page, l.social];
    for (const b of round) {
      // a touch circle at least 48 points across
      assert.ok(b.hit * ppp >= 24 - 1e-6, `touch radius ${b.hit * ppp} pt at ${width}`);
      assert.ok(b.x - b.r >= 0 && b.x + b.r <= 640 && b.y - b.r >= 0 && b.y + b.r <= 360, `on screen at ${width}`);
    }
    // The ones you fight with are at least 44 points across as drawn.
    for (const b of [l.attack, l.jump, l.dodge, ...l.skills]) assert.ok(b.r * 2 * ppp >= 44, `${b.r * 2 * ppp} pt`);
    for (let i = 0; i < round.length; i++) {
      for (let j = i + 1; j < round.length; j++) {
        const a = round[i];
        const b = round[j];
        assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r, `buttons ${i} and ${j} overlap at ${width}`);
      }
    }
    // The middle of the screen, where the camera keeps the hero, stays clear.
    for (const b of [...round, l.stick]) assert.ok(Math.abs(b.x - 320) > b.r + 40, 'clear of the middle');
    // The stick at rest never sits on the portrait in the lower left.
    assert.ok(Math.hypot(l.stick.x - 25, l.stick.y - 331) >= l.stick.r + 25, `stick on the portrait at ${width}`);
  }
});
