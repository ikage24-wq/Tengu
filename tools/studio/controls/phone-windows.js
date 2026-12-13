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
await goMap('sprout');
w.body.x = 1500;
await TOUCH.tap(300, 180);
await frames(30);
const { measure, closeAll, onScreen, W_CSS, H_CSS } = await textMeter();
const out = { screen: [Math.round(W_CSS()), Math.round(H_CSS())], windows: {} };
out.windows.hud = await measure('hud', async () => closeAll(), { box: () => null });
const skipped = [];
for (const key of Object.keys(UI().windows)) {
  if (key === 'trade' || key === 'npc') continue;
  if (OPTS.only && !OPTS.only.includes(key)) continue;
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
if (!OPTS.only || OPTS.only.includes('npc-talk')) out.windows['npc-talk'] = await measure('npc-talk', talk, { box: () => UI().windows.npc });
if (!OPTS.only || OPTS.only.includes('npc-shop')) out.windows['npc-shop'] = await measure('npc-shop', async () => { await talk(); await frames(30); if (UI().npc) UI().npc.mode = 'shop'; }, { box: () => UI().windows.npc });
out.talkedTo = UI().npc?.id ?? null;
if (!OPTS.only || OPTS.only.includes('menu-grid')) out.windows['menu-grid'] = await measure('menu-grid', async () => { closeAll(); UI().menuGrid = true; UI().menuGridAt = -9; }, { box: () => onScreen(UI().menuGridRect) });
if (!OPTS.only || OPTS.only.includes('chat')) out.windows.chat = await measure('chat', async () => { closeAll(); UI().chat.typing = 'hello there'; }, { box: () => null });
UI().chat.typing = null;
out.skipped = skipped;
closeAll();
await frames(10);
return out;
