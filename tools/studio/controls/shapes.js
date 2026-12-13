// The view at a screen's shape (the engine check's upgrade 19): run with --screen=phone|tablet|hd|ultra. Pictures a
// town, a field, a tall map, a small room, a dungeon room, a boss fight (its entrance and the fight) and a cutscene,
// and checks each picture's four edges for anything left undrawn (the view running past what's painted), and the
// HUD's pieces against each other: none may sit on another, or off the screen.
window.GOD = true;
const inp = await import('/src/input.js');
const { FRAME, hudBoxes } = await import('/src/ui/uisize.js');
const canvas = document.getElementById('game');
await frames(40);
const out = { view: [inp.VW, inp.VH], css: [Math.round(canvas.getBoundingClientRect().width), Math.round(canvas.getBoundingClientRect().height)], window: [innerWidth, innerHeight], places: {} };
// An edge strip's share of pixels never painted: see-through, or the page's black.
function edges() {
  const g = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const strip = (x, y, w, h) => {
    const d = g.getImageData(x, y, w, h).data;
    let bad = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 250 || (d[i] < 3 && d[i + 1] < 3 && d[i + 2] < 3)) bad++;
    return +(bad / (d.length / 4)).toFixed(3);
  };
  return { left: strip(0, 0, 2, H), right: strip(W - 2, 0, 2, H), top: strip(0, 0, W, 2), bottom: strip(0, H - 2, W, 2) };
}
// The HUD's pieces and the touch controls against each other: every pair that sits on the other (more than a sliver),
// and any piece off the screen. Boxes are where each piece said it drew in the last frame (ui/uisize.js hudBox).
function hudCheck() {
  const B = hudBoxes().map((b) => ({ ...b }));
  const overlaps = [];
  for (let i = 0; i < B.length; i++)
    for (let j = i + 1; j < B.length; j++) {
      const a = B[i];
      const b = B[j];
      if (a.name === b.name) continue;
      const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (!(w > 1 && h > 1)) continue;
      // (A touch button is round: the circle in its box, against another circle or a box.)
      if (a.round || b.round) {
        const c = a.round ? a : b;
        const o = a.round ? b : a;
        const r = c.w / 2;
        const cx = c.x + r;
        const cy = c.y + r;
        const gap = o.round ? Math.hypot(o.x + o.w / 2 - cx, o.y + o.h / 2 - cy) - o.w / 2 : Math.hypot(Math.max(o.x - cx, 0, cx - o.x - o.w), Math.max(o.y - cy, 0, cy - o.y - o.h));
        if (gap > r - 1) continue;
      }
      overlaps.push(`${a.name} x ${b.name} (${Math.round(w)} x ${Math.round(h)})`);
    }
  const off = B.filter((b) => b.x < -0.5 || b.y < -0.5 || b.x + b.w > inp.VW + 0.5 || b.y + b.h > inp.VH + 0.5).map((b) => b.name);
  return { pieces: B.map((b) => `${b.name} ${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}x${Math.round(b.h)}`), overlaps, off };
}
async function snap(name, extra = {}) {
  await frames(2);
  const w = W();
  out.places[name] = { map: w?.map?.id ?? null, zoom: +(w?.cam?.zoom ?? 1).toFixed(2), edges: edges(), hud: hudCheck(), ...extra };
  await screenShot(`${PREFIX}-${name}.png`);
}
await snap('title');
const w = await intoGame('Probe', { level: 30 });
w.god = true;
const cam = () => window.twzt?.camera ?? null;
await goMap('sprout');
w.body.x = 1500;
// (On a phone or tablet: one tap, so the touch layout is up as a player's would be.)
if (navigator.maxTouchPoints > 0) await TOUCH.tap(300, 180);
await wait(1200);
await snap('town', { frame: { ...FRAME } });
await goMap('meadow2');
await wait(1200);
await snap('field');
await goMap('springs');
await wait(1500);
await snap('tall-bottom');
// up the tall map: put her on the highest platform there is
const top = [...w.map.platforms].sort((a, b) => a.y - b.y)[0];
if (top) {
  w.body.x = top.x + (top.w ?? 60) / 2;
  w.body.y = top.y - 2;
  w.body.vy = 0;
}
await wait(1500);
await snap('tall-top');
await goMap('swh_poppy');
await wait(1200);
await snap('small-room');
const dungeon = await import('/src/world/dungeon.js');
const worldm = await import('/src/world/world.js');
const DUNGEONS = (await import('/src/data/dungeons.js')).DUNGEONS;
w.dungeon = null;
worldm.loadMap(w, DUNGEONS.manor.gate, 'start');
dungeon.startRun(w, 'manor');
worldm.loadMap(w, 'manor2', null);
w.scene = null; w.cine = null;
await wait(1500);
w.scene = null; w.cine = null;
await snap('dungeon-room');
worldm.loadMap(w, 'manor6', null);
w.god = true;
await wait(1400);
await snap('boss-entrance', { scene: w.scene?.id ?? null, cine: Boolean(w.cine) });
w.scene = null; w.cine = null;
const boss = w.mobs.find((m) => m.def?.boss) ?? w.mobs[0];
if (boss) w.body.x = boss.x - 150;
await wait(5000);
w.scene = null; w.cine = null;
await snap('boss-fight', { zones: (w.dungeon?.zones ?? []).length });
// a cutscene: the prologue's close shots in Hayate's flat
w.dungeon = null;
const story = await import('/src/world/story.js');
story.playScene(w, 'prologue');
await wait(2500);
await snap('cutscene-close', { scene: w.scene?.id ?? null });
await wait(5000);
await snap('cutscene-later', { scene: w.scene?.id ?? null });
// The Mochi show and Mochi sumo: their halls are framed like TV shots (16:9 boxes), so a taller or wider screen must
// still never show past the hall.
story.skipScene?.(w);
w.scene = null;
w.cine = null;
const gm = await import('/src/world/gm.js');
gm.gmCommand(w, 'mochi', []);
const mochi = w.char.garden?.mochi?.[0];
await goMap('mochi_market');
const showm = await import('/src/world/mochi-show.js');
const showOn = showm.startShow(w, mochi, 'beginner');
await wait(3500);
await snap('show-1', { started: showOn });
await wait(7000);
await snap('show-2', { started: showOn });
w.show = null;
await goMap('mochi_market');
const sumom = await import('/src/world/mochi-sumo.js');
const sumoOn = sumom.startSumo(w, mochi, 'beginner');
await wait(3500);
await snap('sumo-1', { started: sumoOn });
await wait(7000);
await snap('sumo-2', { started: sumoOn });
w.sumo = null;
return out;
