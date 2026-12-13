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
  window.__inp = await import('/src/input.js');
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

// ---- A text meter (phone-windows, phone-places): every word a frame draws, how tall it is on the screen in points ----
// measure(name, setup, { box }) runs setup, waits, records one frame's words, keeps those inside the box (a window by
// default) that aren't the HUD's or the world's behind it (measured alone first, as 'hud'), and takes a picture.
async function textMeter() {
  const { screenRect, onScreen } = await import('/src/ui/uisize.js');
  const inp = await import('/src/input.js');
  const canvas = document.getElementById('game');
  const rect = () => canvas.getBoundingClientRect();
  // The text each frame draws: every fillText/strokeText seen while `rec` is on, with its size on screen.
  let rec = null;
  let behind = new Set();
  let behindText = new Set();
  const C2D = CanvasRenderingContext2D.prototype;
  for (const fn of ['fillText', 'strokeText']) {
    const orig = C2D[fn];
    C2D[fn] = function (s, x, y, ...rest) {
      if (rec && this.canvas === canvas && String(s).trim()) {
        const m = this.getTransform();
        const px = Number(/(\d+(?:\.\d+)?)px/.exec(this.font)?.[1] ?? 10);
        const r = rect();
        const k = r.height / canvas.height; // backing pixels to points
        const tw = this.measureText(String(s)).width;
        const align = this.textAlign;
        const x0 = align === 'center' ? x - tw / 2 : align === 'right' || align === 'end' ? x - tw : x;
        const sx = (m.a * x0 + m.c * y + m.e) * k;
        const sy = (m.b * x0 + m.d * y + m.f) * k;
        rec.push({ s: String(s).slice(0, 40), pt: px * Math.abs(m.d) * k, x0: sx, x1: sx + tw * Math.abs(m.a) * k, y: sy, alpha: this.globalAlpha });
      }
      return orig.call(this, s, x, y, ...rest);
    };
  }
  const W_CSS = () => rect().width;
  const H_CSS = () => rect().height;
  async function measure(name, setup, { settle = 40, box = () => UI().windows[name] } = {}) {
    await setup();
    await frames(settle);
    rec = [];
    await frames(1);
    // Only the window's own words: those inside where it is on the screen (the HUD behind it is measured alone).
    const win0 = box();
    // (a game window that never drew itself opens only in its own place: no box, listed as skipped)
    const r0 = !win0 ? null : 'open' in win0 ? (win0.w ? screenRect(win0) : null) : win0;
    const u = W_CSS() / inp.VW;
    const inBox = (t) => !r0 || (t.y >= r0.y * u - 2 && t.y <= (r0.y + r0.h) * u + 12 && t.x1 >= r0.x * u - 2 && t.x0 <= (r0.x + r0.w) * u + 2);
    // (and not the HUD or the world behind it: words drawn in the same place with nothing open are left out)
    const key = (t) => `${t.s}@${Math.round(t.x0 / 3)},${Math.round(t.y / 3)}`;
    const all = rec.filter((t) => t.alpha > 0.3);
    if (name.startsWith('hud')) behind = new Set(all.map(key));
  // (A name tag sways, so a word under 9 points that was there with nothing open is the world's or the HUD's by its
  // text too, not only where it was.)
  if (name.startsWith('hud')) behindText = new Set(all.map((t) => t.s));
    const texts = all.filter((t) => inBox(t) && (name.startsWith('hud') || (!behind.has(key(t)) && !(t.pt < 9 && behindText.has(t.s)))));
    rec = null;
    await shot(`${PREFIX}-${name}.png`);
    const pts = texts.map((t) => t.pt).sort((a, b) => a - b);
    const small = texts.filter((t) => t.pt < 9);
    const off = texts.filter((t) => t.x0 < -1 || t.x1 > W_CSS() + 1 || t.y < 0 || t.y > H_CSS() + 2);
    const win = win0;
    return {
      texts: texts.length,
      minPt: +(pts[0] ?? 0).toFixed(1),
      medianPt: +(pts[Math.floor(pts.length / 2)] ?? 0).toFixed(1),
      under9pt: small.length,
      under9examples: [...new Set(small.map((t) => t.s))].slice(0, 6),
      under9all: [...new Map(small.map((t) => [t.s, +t.pt.toFixed(1)])).entries()].map(([s, pt]) => `${s} ${pt}`),
      offScreen: off.map((t) => t.s).slice(0, 6),
      box: r0 ? { x: Math.round(r0.x), y: Math.round(r0.y), w: Math.round(r0.w), h: Math.round(r0.h), zoom: +(win0.zoom ?? 1).toFixed(2), fits: r0.x >= 0 && r0.y >= 0 && r0.x + r0.w <= inp.VW && r0.y + r0.h <= inp.VH } : null,
    };
  }
  const closeAll = () => {
    const u = UI();
    for (const k of Object.keys(u.windows)) Object.assign(u.windows[k], { open: false, wasOpen: false, closedAt: -9 });
    u.npc = null;
    u.menuGrid = false;
  };
    return { measure, closeAll, onScreen, W_CSS, H_CSS };
}

// ---- Real touch events (sent by the browser's own touch layer, through tools/studio/controls.cjs) ----
// Sent the moment the page asks (a binding the tool listens to, in order), without waiting for an answer, so a tap
// held for 4 frames is held for 4 frames: given in game coordinates (the view, 640 x 360 on 16:9), turned into the screen's points here.
const TOUCH = {
  pts: new Map(),
  send(type) {
    const b = document.getElementById('game').getBoundingClientRect();
    const touchPoints = [...this.pts].map(([id, p]) => ({ id, x: b.left + (p.x / (window.__inp?.VW ?? 640)) * b.width, y: b.top + (p.y / (window.__inp?.VH ?? 360)) * b.height, radiusX: 8, radiusY: 8, force: 1 }));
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
