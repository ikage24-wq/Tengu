// The windows that open only in their own place (a stall, a stove, a bench, the garden, an invite), each reached the
// way the game reaches it: the hero taken to the map that has it and stood at it, or the invite or Mochi it's for
// set up, then the window opened, pictured and every word on it measured in points (the text meter, helpers.js).
// At a phone's size (844 x 390) with the Interface size the game picks there (Auto: big), unless --size= says.
window.GOD = true;
const w = await intoGame('Probe', { level: 30 });
w.god = true;
w.char.gm = true;
if (OPTS.size) {
  const { settings } = await import('/src/core/settings.js');
  settings.uiSize = OPTS.size;
}
const gm = await import('/src/world/gm.js');
const { MAPS } = await import('/src/data/maps.js');
const { groundAt } = await import('/src/world/physics.js').catch(() => ({ groundAt: null }));
const { online } = await import('/src/net/online.js');
await goMap('sprout');
w.body.x = 1500;
await TOUCH.tap(300, 180);
await frames(30);
const { measure, closeAll, W_CSS, H_CSS } = await textMeter();
const out = { screen: [Math.round(W_CSS()), Math.round(H_CSS())], windows: {}, notes: {} };
// Two Mochi in her garden (every stat high, so the show, sumo and race have someone to enter).
gm.gmCommand(w, 'mochi', []);
gm.gmCommand(w, 'mochi', []);
const rec = w.char.garden?.mochi?.[0] ?? null;
out.notes.mochi = (w.char.garden?.mochi ?? []).length;
// Stands her at x on the map that has it, on the ground there.
const ground = (x) => (groundAt ? groundAt(w.map, x) : w.map.groundY);
async function standAt(mapId, key) {
  if (w.map.id !== mapId) await goMap(mapId);
  const x = w.map[key];
  if (x == null) return false;
  Object.assign(w.body, { x, y: ground(x), vx: 0, vy: 0, onGround: true });
  await frames(6);
  Object.assign(w.body, { x, y: ground(x), vx: 0, vy: 0, onGround: true });
  return true;
}
// The map that has a spot (`key`), looked for among every map (the Mochi Market and the garden's nursery are made
// on the fly, so they're tried by id).
function mapWith(key) {
  for (const [id, m] of Object.entries(MAPS)) if (m?.[key] != null) return id;
  return null;
}
const PLACES = {
  cook: () => ({ map: mapWith('stove') ?? 'garden_in', key: 'stove' }),
  craft: () => ({ map: mapWith('bench'), key: 'bench' }),
  gacha: () => ({ map: mapWith('gacha'), key: 'gacha' }),
  race: () => ({ map: 'mochi_market', key: 'raceBoard' }),
  show: () => ({ map: 'mochi_market', key: 'showTent' }),
  sumo: () => ({ map: 'mochi_market', key: 'sumoHall' }),
  eggs: () => ({ map: 'mochi_market', key: 'eggStall' }),
  wears: () => ({ map: 'mochi_market', key: 'wearStall' }),
  feststall: () => ({ map: 'mochi_market', key: 'festStall' }),
};
async function place(key) {
  closeAll();
  const p = PLACES[key]();
  out.notes[key] = p.map ? `${p.map}.${p.key}` : `no map has ${p.key}`;
  if (!p.map) return;
  // (A festival day, as the game's own switch for it makes one: world/garden-festival.js forceFestival.)
  w.forceFestival = key === 'feststall' ? {} : undefined;
  const ok = await standAt(p.map, p.key);
  if (!ok) out.notes[key] += ' (not on the map)';
  await measure(`hud-${key}`, async () => {}, { box: () => null, settle: 4 });
  UI().windows[key].open = true;
}
const results = {};
for (const key of Object.keys(PLACES)) results[key] = await measure(key, () => place(key));
// The admin window: a Game Master's own (she's one here).
results.admin = await measure('admin', async () => {
  closeAll();
  await goMap('sprout');
  await measure('hud-admin', async () => {}, { box: () => null, settle: 4 });
  UI().windows.admin.open = true;
});
// The Auction House: only at Coinbridge.
results.auction = await measure('auction', async () => {
  closeAll();
  await goMap('coinbridge');
  await measure('hud-auction', async () => {}, { box: () => null, settle: 4 });
  UI().windows.auction.open = true;
});
// The garden's own: a Mochi's care panel (stood by one in the garden), its name tag, its card and its closet.
await goMap('garden');
await frames(60);
const life = w.gardenLife;
const e = life?.mochi?.find((q) => q.rec === rec) ?? life?.mochi?.[0];
out.notes.garden = { map: w.map.id, mochiHere: life?.mochi?.length ?? 0 };
await measure('hud-garden', async () => {}, { box: () => null, settle: 4 });
results.mochi = await measure('mochi', async () => {
  closeAll();
  if (e) {
    Object.assign(w.body, { x: e.x ?? e.m?.x ?? w.body.x, vx: 0 });
    life.caring = e;
  }
  UI().windows.mochi.open = true;
});
results.mochiinfo = await measure('mochiinfo', async () => {
  closeAll();
  if (life) life.caring = null;
  w.mochiInfo = rec;
  UI().windows.mochiinfo.open = true;
});
results.closet = await measure('closet', async () => {
  closeAll();
  w.mochiInfo = null;
  w.closetFor = rec;
  UI().windows.closet.open = true;
});
results.mochiname = await measure('mochiname', async () => {
  closeAll();
  w.closetFor = null;
  w.naming = rec;
  UI().windows.mochiname.open = true;
});
w.naming = null;
// Invites: a friend's island, a party race (a pretend friend, this window's own: nothing is sent anywhere).
await goMap('sprout');
await measure('hud-invites', async () => {}, { box: () => null, settle: 4 });
results.islandinvite = await measure('islandinvite', async () => {
  closeAll();
  online.islandInvite = { from: 'friend-1', name: 'Marigold', until: Date.now() + 60000 };
  UI().windows.islandinvite.open = true;
});
online.islandInvite = null;
results.raceinvite = await measure('raceinvite', async () => {
  closeAll();
  online.raceInvite = { from: 'friend-1', name: 'Marigold', stageId: 'sprint', rank: 0, until: Date.now() + 60000, at: Date.now() };
  UI().windows.raceinvite.open = true;
});
online.raceInvite = null;
// The garden gate's pick: whose garden to go to (with a pretend friend online whose garden is open).
const wasStatus = online.status;
const ghost = ['friend-1', { name: 'Marigold', garden: true }];
results.gardenpick = await measure('gardenpick', async () => {
  closeAll();
  await goMap('sprout');
  const gate = (w.map.portals ?? []).find((q) => q.to === 'garden' || q.to === 'mochi_market');
  online.status = 'on';
  online.ghosts?.set?.(...ghost);
  if (gate) {
    w.gardenGate = { x: gate.x, toPortal: gate.toPortal };
    Object.assign(w.body, { x: gate.x, vx: 0 });
  }
  UI().windows.gardenpick.open = true;
});
online.ghosts?.delete?.(ghost[0]);
online.status = wasStatus;
w.gardenGate = null;
for (const [k, r] of Object.entries(results)) out.windows[k] = r;
out.unreached = Object.entries(results).filter(([, r]) => !r.box).map(([k]) => k);
closeAll();
await frames(10);
return out;
