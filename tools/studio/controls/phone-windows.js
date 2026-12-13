// Every window the game has, opened alone in the real game at a phone's size (844 x 390, touch on; tablet-windows:
// 1180 x 820), pictured, and every line of text it draws measured: how tall it is on that screen in points (CSS
// pixels), and whether it runs off the screen. Also the HUD alone, a shop, the chat typing and a tooltip.
// Run with --size=big or --size=normal to force the Interface size (default: the game's own Auto).
window.GOD = true;
const w = await intoGame('Probe', { level: 30 });
w.god = true;
if (OPTS.size) {
  const { settings } = await import('/src/core/settings.js');
  settings.uiSize = OPTS.size;
}
const { screenRect } = await import('/src/ui/uisize.js');
await goMap('sprout');
w.body.x = 1500;
await TOUCH.tap(300, 180);
await frames(30);
const canvas = document.getElementById('game');
const rect = () => canvas.getBoundingClientRect();
// The text each frame draws: every fillText/strokeText seen while `rec` is on, with its size on screen.
let rec = null;
let behind = new Set();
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
  const u = W_CSS() / 640;
  const inBox = (t) => !r0 || (t.y >= r0.y * u - 2 && t.y <= (r0.y + r0.h) * u + 12 && t.x1 >= r0.x * u - 2 && t.x0 <= (r0.x + r0.w) * u + 2);
  // (and not the HUD or the world behind it: words drawn in the same place with nothing open are left out)
  const key = (t) => `${t.s}@${Math.round(t.x0 / 3)},${Math.round(t.y / 3)}`;
  const all = rec.filter((t) => t.alpha > 0.3);
  if (name === 'hud') behind = new Set(all.map(key));
  const texts = all.filter((t) => inBox(t) && (name === 'hud' || !behind.has(key(t))));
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
    offScreen: off.map((t) => t.s).slice(0, 6),
    box: r0 ? { x: Math.round(r0.x), y: Math.round(r0.y), w: Math.round(r0.w), h: Math.round(r0.h), zoom: +(win0.zoom ?? 1).toFixed(2), fits: r0.x >= 0 && r0.y >= 0 && r0.x + r0.w <= 640 && r0.y + r0.h <= 360 } : null,
  };
}
const closeAll = () => {
  const u = UI();
  for (const k of Object.keys(u.windows)) Object.assign(u.windows[k], { open: false, wasOpen: false, closedAt: -9 });
  u.npc = null;
  u.menuGrid = false;
};
const out = { screen: [Math.round(W_CSS()), Math.round(H_CSS())], windows: {} };
out.windows.hud = await measure('hud', async () => closeAll(), { box: () => null });
const skipped = [];
for (const key of Object.keys(UI().windows)) {
  if (key === 'trade' || key === 'npc') continue;
  const r = await measure(key, async () => { closeAll(); UI().windows[key].open = true; });
  if (!r.box) { skipped.push(key); continue; }
  out.windows[key] = r;
}
// The shopkeeper: walked up to and talked to with Up, as a player does.
const talk = async () => {
  closeAll();
  w.body.x = 2380;
  await frames(10);
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp', key: 'ArrowUp' }));
  await frames(3);
  window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp', key: 'ArrowUp' }));
};
out.windows['npc-talk'] = await measure('npc-talk', talk, { box: () => UI().windows.npc });
out.windows['npc-shop'] = await measure('npc-shop', async () => { await talk(); await frames(30); if (UI().npc) UI().npc.mode = 'shop'; }, { box: () => UI().windows.npc });
out.talkedTo = UI().npc?.id ?? null;
out.windows['menu-grid'] = await measure('menu-grid', async () => { closeAll(); UI().menuGrid = true; UI().menuGridAt = -9; }, { box: () => UI().menuGridRect });
out.windows.chat = await measure('chat', async () => { closeAll(); UI().chat.typing = 'hello there'; }, { box: () => null });
UI().chat.typing = null;
out.skipped = skipped;
closeAll();
await frames(10);
return out;
