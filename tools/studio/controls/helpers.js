// Page-side helpers for the controls driver (tools/studio/controls.cjs): run inside the game page before a scenario.
let __n = 0;
const node = (op, o = {}) => new Promise((res) => {
  const n = ++__n;
  window.__NODE.push({ op, n, ...o });
  const t = setInterval(() => { if (window.__DONE?.has(n)) { clearInterval(t); res(); } }, 5);
});
const frames = (n = 1) => new Promise((res) => { let k = 0; const f = () => (++k >= n ? res() : requestAnimationFrame(f)); requestAnimationFrame(f); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const say = (msg) => node('log', { msg });
const shot = (name) => node('shot', { name });
const screenShot = (name) => node('screen', { name });
const W = () => __tengu.world;
const UI = () => __tengu.ui;
const IN = () => __tengu.input;

// ---- The simulated pad: the browser's pad reading returns this one ----
const FP = {
  pad: { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, connected: true, mapping: 'standard', timestamp: performance.now(), axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) },
  plugged: false,
  plug(id) { if (id) this.pad.id = id; this.plugged = true; this.pad.connected = true; },
  unplug() { this.plugged = false; this.pad.connected = false; window.dispatchEvent(Object.assign(new Event('gamepaddisconnected'), { gamepad: this.pad })); },
  set(b, on) { this.pad.buttons[b] = { pressed: on, value: on ? 1 : 0, touched: on }; this.pad.timestamp = performance.now(); },
  stick(x, y) { this.pad.axes[0] = x; this.pad.axes[1] = y; this.pad.timestamp = performance.now(); },
  aim(x, y) { this.pad.axes[2] = x; this.pad.axes[3] = y; this.pad.timestamp = performance.now(); },
  async tap(b, f = 4) { this.set(b, true); await frames(f); this.set(b, false); await frames(3); },
  async combo(hold, b, f = 4) { this.set(hold, true); await frames(3); await this.tap(b, f); this.set(hold, false); await frames(2); },
  // The right stick steered until the pointer sits on (x, y), as a hand would, watching it.
  async aimTo(x, y, tol = 2.5) {
    for (let i = 0; i < 400; i++) {
      const m = IN().mouse;
      const dx = x - m.x;
      const dy = y - m.y;
      const d = Math.hypot(dx, dy);
      if (d < tol && m.x >= 0) break;
      const k = Math.min(1, 0.32 + d / 90);
      this.aim((dx / (d || 1)) * k, (dy / (d || 1)) * k);
      await frames(1);
    }
    this.aim(0, 0);
    await frames(2);
  },
  async click(x, y) { await this.aimTo(x, y); await this.tap(0); },
};
const B = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, START: 9, LS: 10, RS: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
navigator.getGamepads = () => [FP.plugged ? FP.pad : null, null, null, null];

// ---- A film of the canvas (WebM, real time) ----
let __rec = null;
function filmStart() {
  const stream = document.getElementById('game').captureStream(60);
  const chunks = [];
  const rec = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: 6e6 });
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.start(500);
  __rec = { rec, chunks };
}
async function filmStop(name) {
  const { rec, chunks } = __rec;
  await new Promise((r) => { rec.onstop = r; rec.stop(); });
  const buf = await new Blob(chunks, { type: 'video/webm' }).arrayBuffer();
  let s = '';
  const u = new Uint8Array(buf);
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  await node('film', { name, data: btoa(s) });
}

// ---- Into the game with a throwaway hero (this window's own storage, never the player's) ----
// (A Warrior's whole kit, one move per direction, needs a blade in hand: bare fists have only the jab string,
// the up launcher, the running stab and the air combo. So the hero is given a sword unless weapon is null.)
async function intoGame(name = 'Probe', { level = 25, job = 'warrior', weapon = 'sword_20' } = {}) {
  const gm = await import('/src/world/gm.js');
  window.twzt.start(name);
  await wait(1500);
  const w = W();
  w.scene = null;
  w.cine = null;
  gm.gmCommand(w, 'level', [String(level)]);
  if (job) gm.gmCommand(w, 'job', [job]);
  if (w.char.tutorial) w.char.tutorial.step = 99;
  if (weapon) {
    gm.gmCommand(w, 'give', [weapon]);
    const ch = await import('/src/core/character.js');
    const i = w.char.inventory.equip.findIndex((q) => q?.id === weapon);
    if (i < 0 || !ch.equipFromBag(w.char, i)) say('could not put the ' + weapon + ' in her hand');
  }
  return w;
}
async function goMap(id, portal = null) {
  const world = await import('/src/world/world.js');
  world.loadMap(W(), id, portal);
  if (window.GOD) W().god = true;
  W().scene = null;
  W().cine = null;
  await frames(30);
}

// ---- Real touch events (sent by the browser's own touch layer, through tools/studio/controls.cjs) ----
// Sent the moment the page asks (a binding the tool listens to, in order), without waiting for an answer, so a tap
// held for 4 frames is held for 4 frames: given in game coordinates (640 x 360), turned into the screen's points here.
const TOUCH = {
  pts: new Map(),
  send(type) {
    const b = document.getElementById('game').getBoundingClientRect();
    const touchPoints = [...this.pts].map(([id, p]) => ({ id, x: b.left + (p.x / 640) * b.width, y: b.top + (p.y / 360) * b.height, radiusX: 8, radiusY: 8, force: 1 }));
    window.__touch(JSON.stringify({ type, touchPoints }));
    return frames(1);
  },
  async down(id, x, y) { this.pts.set(id, { x, y }); await this.send('touchStart'); },
  async move(id, x, y) { this.pts.set(id, { x, y }); await this.send('touchMove'); },
  async up(id) { this.pts.delete(id); await this.send('touchEnd'); },
  async tap(x, y, f = 4, id = 9) { await this.down(id, x, y); await frames(f); await this.up(id); await frames(2); },
};
let CAPTION = '';
// A caption and the fingers, drawn over the game for the film (the dev tools' overlay hook).
function filmOverlay() {
  __tengu.afterDraw = (ctx) => {
    ctx.save();
    ctx.setTransform(ctx.getTransform());
    for (const p of TOUCH.pts.values()) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    if (CAPTION) {
      ctx.font = '900 11px Nunito, sans-serif';
      const w = ctx.measureText(CAPTION).width + 16;
      ctx.fillStyle = 'rgba(28,21,68,0.82)';
      ctx.beginPath();
      ctx.roundRect(320 - w / 2, 34, w, 18, 9);
      ctx.fill();
      ctx.fillStyle = '#ffd77a';
      ctx.textAlign = 'center';
      ctx.fillText(CAPTION, 320, 47);
    }
    ctx.restore();
  };
}
