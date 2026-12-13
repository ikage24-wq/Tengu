window.GOD = true;
const w = await intoGame('Probe', { level: 20 });
w.god = true;
await goMap('meadow2');
await TOUCH.tap(300, 180);
await frames(30);
const L = (await import('/src/ui/touch.js')).touchButtons();
await screenShot(`${PREFIX}-field.png`);
// a held stick and attack, to see the lit rim
await TOUCH.down(1, L.stick.x, L.stick.y);
await TOUCH.move(1, L.stick.x, L.stick.y - 30);
await TOUCH.down(2, L.attack.x, L.attack.y);
await frames(4);
await screenShot(`${PREFIX}-field-held.png`);
await TOUCH.up(2); await TOUCH.up(1);
await frames(10);
// boss fight
const dungeon = await import('/src/world/dungeon.js');
const worldm = await import('/src/world/world.js');
const DUNGEONS = (await import('/src/data/dungeons.js')).DUNGEONS;
w.dungeon = null;
worldm.loadMap(w, DUNGEONS.manor.gate, 'start');
dungeon.startRun(w, 'manor');
worldm.loadMap(w, 'manor6', null);
w.scene = null; w.cine = null; w.god = true;
await wait(1500);
w.scene = null; w.cine = null;
const boss = w.mobs.find((m) => m.def?.boss) ?? w.mobs[0];
const bossInfo = boss ? { x: boss.x, name: boss.def?.name } : null;
if (boss) w.body.x = boss.x - 150;
let best = 0;
for (let i = 0; i < 60; i++) {
  await wait(500);
  w.scene = null; w.cine = null;
  const zs = (w.dungeon?.zones ?? []).length;
  if (zs > best) { best = zs; await screenShot(`${PREFIX}-boss.png`); }
  if (zs >= 2 && i > 6) break;
  if (boss) { FP; }
}
if (!best) await screenShot(`${PREFIX}-boss.png`);
return { bossInfo, L: { attack: L.attack, stick: L.stick, u: L.u }, zones: best, canvas: document.getElementById('game').getBoundingClientRect().width };
