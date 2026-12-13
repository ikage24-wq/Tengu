// The feel list's bars and bag (items 18 and 19, 2026-12-13; the Feel film, tools/studio/feelfilm.mjs, films the world,
// which has no HUD: this films the HUD and the bag in the real game). Her life knocked down and healed, her mana spent
// and refilled, then the bag on its Use tab (hot dishes) and its Etc tab (gems), and its Equip tab (a sword): once with
// the feel switches `easeBars` and `aliveItems` off, then on. Films feel-ui-before and feel-ui-after.
//   npx electron tools/studio/controls.cjs feel-ui
const { TRY } = await import('/src/core/tryouts.js');
const { addItem } = await import('/src/core/inventory.js');
const { makeEquip } = await import('/src/core/items.js');
const { ITEMS } = await import('/src/data/items.js');
window.GOD = true;
const w = await intoGame('Feel', { level: 30 });
w.god = true;
await goMap('meadow2');
w.spawner.slots.length = 0;
w.mobs.length = 0;
for (const id of ['dish_stew', 'dish_minttea', 'dish_hotpot', 'amethyst', 'sapphire', 'snow_gem']) addItem(w.char.inventory, id, 1);
const sword = Object.values(ITEMS).find((d) => d.type === 'equip' && d.slot === 'weapon' && d.weaponType === 'sword' && (d.reqLevel ?? 0) <= 30);
addItem(w.char.inventory, makeEquip(sword.id));
const key = async (code) => {
  window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true }));
  await frames(3);
  window.dispatchEvent(new KeyboardEvent('keyup', { code, key: code, bubbles: true }));
  await frames(2);
};
const S = () => w.stats;
filmOverlay();
for (const on of [false, true]) {
  TRY.easeBars = on;
  TRY.aliveItems = on;
  CAPTION = on ? 'AFTER' : 'BEFORE';
  w.char.hp = S().maxHp;
  w.char.mp = S().maxMp;
  await wait(400);
  filmStart();
  await wait(500);
  // a big blow, then a heal; mana spent on a skill, then a tonic
  w.char.hp = Math.round(S().maxHp * 0.3);
  await wait(1100);
  w.char.hp = Math.round(S().maxHp * 0.9);
  await wait(1300);
  w.char.mp = Math.round(S().maxMp * 0.25);
  await wait(900);
  w.char.mp = S().maxMp;
  await wait(1300);
  // the bag: Use (hot dishes), Etc (gems), Equip (a sword), a few seconds each
  await key('KeyI');
  const bag = () => __tengu.ui.windows?.bag;
  for (const tab of [1, 2, 0]) {
    const b = bag();
    if (b) b.tab = tab;
    await wait(tab === 0 ? 6200 : 3200);
  }
  await key('KeyI');
  await wait(300);
  await filmStop(`feel-ui-${on ? 'after' : 'before'}.mp4`);
}
TRY.easeBars = true;
TRY.aliveItems = true;
return { bag: Boolean(__tengu.ui.windows?.bag) };
