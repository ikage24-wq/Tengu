// The camera guard (the feel plan's item 8, 2026-12-13): a broken number fed to the camera never freezes the
// picture. Before, one NaN in its springs stuck for good and every later frame drew nowhere. Here each kind of
// broken number is fed in on purpose, and the view must stay a real place and come back to following her.
import test from 'node:test';
import assert from 'node:assert/strict';

const { installFakeScreen } = await import('./support/fake-screen.js');
installFakeScreen();
const { balanceChar } = await import('../tools/balance.mjs');
const { createWorld, updateWorld, loadMap } = await import('./support/world.js');
const { createCamera, updateCamera } = await import('../src/render/scene.js');

const idle = { held: new Set(), pressed: new Set(), locked: false };
const real = (cam, what) => {
  for (const k of ['x', 'y', 'zoom']) assert.ok(Number.isFinite(cam[k] ?? 1), `${what}: camera ${k} is ${cam[k]}`);
};
function setup(style) {
  const w = createWorld(balanceChar('tidemage', 40));
  w.log = () => {};
  w.god = true;
  loadMap(w, 'woods', 'west');
  const cam = createCamera();
  if (style) cam.style = style;
  for (let f = 0; f < 60; f++) {
    updateWorld(w, 1 / 60, idle);
    updateCamera(cam, w, 1 / 60);
  }
  return { w, cam };
}
// Runs on, walking right, and checks every frame stays real; returns how far the view ends from her.
function runOn(w, cam, frames, what) {
  const walk = { held: new Set(['ArrowRight']), pressed: new Set(), locked: false };
  for (let f = 0; f < frames; f++) {
    updateWorld(w, 1 / 60, walk);
    if (w.body.x > 680) w.body.x = 200;
    updateCamera(cam, w, 1 / 60);
    real(cam, `${what}, frame ${f}`);
  }
  const vw = 640 / (cam.zoom ?? 1);
  return w.body.x - (cam.x + vw / 2);
}

for (const style of [undefined, 'classic']) {
  const name = style ?? 'action';
  test(`${name} camera: a broken frame time (NaN, negative, Infinity) moves nothing and breaks nothing`, () => {
    const { w, cam } = setup(style);
    for (const dt of [NaN, -1 / 60, Infinity, undefined]) {
      updateCamera(cam, w, dt);
      real(cam, `dt ${dt}`);
    }
    assert.ok(Math.abs(runOn(w, cam, 120, 'after bad dt')) < 200, 'follows her again');
  });

  test(`${name} camera: a NaN stuck in its own springs is shaken off, not kept`, () => {
    const { w, cam } = setup(style);
    if (cam.ac) Object.assign(cam.ac, { off: NaN, zoom: NaN, fy: NaN, cx: NaN, vx: NaN });
    Object.assign(cam, { look: NaN, footY: NaN, turned: NaN, x: NaN });
    updateCamera(cam, w, 1 / 60);
    real(cam, 'the frame it broke');
    assert.ok(Math.abs(runOn(w, cam, 120, 'after a NaN spring')) < 200, 'follows her again');
  });

  test(`${name} camera: her position broken for a few frames holds the last good view, then finds her`, () => {
    const { w, cam } = setup(style);
    const before = { x: cam.x, y: cam.y };
    const { x, y } = w.body;
    for (const bad of [NaN, Infinity, -Infinity]) {
      w.body.x = bad;
      w.body.y = bad;
      updateCamera(cam, w, 1 / 60);
      real(cam, `body at ${bad}`);
      assert.deepEqual({ x: cam.x, y: cam.y }, before, 'held where it was');
    }
    Object.assign(w.body, { x, y });
    assert.ok(Math.abs(runOn(w, cam, 60, 'after the body came back')) < 200, 'follows her again');
  });
}
