// Every Warrior move done by touch at a phone's size (844 x 390), with real touch events: the
// stick under one finger, the buttons under another. Filmed, with each move's name as a caption.
window.GOD = true;
const w = await intoGame('Probe', { level: 20 });
w.god = true;
w.char.baseMp = 300;
await goMap('meadow2');
w.char.mp = 300;
await TOUCH.tap(300, 180);
await frames(20);
const L = (await import('/src/ui/touch.js')).touchButtons();
filmOverlay();
filmStart();
const R = [];
const cds = () => Object.keys(w.cooldowns ?? {}).filter((k) => w.cooldowns[k] > w.now);
const poses = new Set();
// ---- the fingers (or, run with --keys, the same moves on the keyboard to compare) ----
let stickOn = false;
const held = new Set();
const key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code.startsWith('Arrow') ? code : code === 'Space' ? ' ' : 'Shift' }));
async function stick(dx, dy) {
  if (OPTS.keys) {
    // The keys the stick would hold, by the stick's own rule (ui/touch.js steer).
    const a = Math.atan2(dy, dx);
    const want = new Set();
    if (Math.hypot(dx, dy) > 0.3) {
      if (Math.abs(Math.cos(a)) > 0.42) want.add(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
      if (Math.abs(Math.sin(a)) > 0.62) want.add(dy > 0 ? 'ArrowDown' : 'ArrowUp');
    }
    for (const c of [...held]) if (!want.has(c)) { key('keyup', c); held.delete(c); }
    for (const c of want) if (!held.has(c)) { key('keydown', c); held.add(c); }
    stickOn = true;
    return;
  }
  const s = L.stick;
  if (!stickOn) { await TOUCH.down(1, s.x, s.y); stickOn = true; await frames(1); }
  await TOUCH.move(1, s.x + dx * s.r * 0.9, s.y + dy * s.r * 0.9);
}
async function stickOff() {
  if (OPTS.keys) { for (const c of [...held]) key('keyup', c); held.clear(); stickOn = false; return; }
  if (stickOn) { await TOUCH.up(1); stickOn = false; }
}
async function button(b, f = 4, code = b.code) {
  if (OPTS.keys) { if (!code) return; key('keydown', code); await frames(f); key('keyup', code); return; }
  await TOUCH.down(2, b.x, b.y); await frames(f); await TOUCH.up(2);
}
const near = () => w.mobs.filter((m) => m.hp > 0 && Math.abs(m.y - w.body.y) < 34).sort((a, b) => Math.abs(a.x - w.body.x) - Math.abs(b.x - w.body.x))[0];
async function approach() {
  for (let i = 0; i < 400; i++) {
    const m = near();
    if (!m) break;
    const dx = m.x - w.body.x;
    if (Math.abs(dx) < 34) break;
    await stick(Math.sign(dx), 0);
    await frames(1);
  }
  await stickOff();
  const m = near();
  if (m && (w.body.facing ?? 1) !== Math.sign(m.x - w.body.x || 1)) { await stick(Math.sign(m.x - w.body.x) * 0.5, 0); await frames(3); await stickOff(); }
  return m ? Math.sign(m.x - w.body.x || 1) : 1;
}
async function move(name, fn, { fight = true } = {}) {
  CAPTION = name;
  const s = fight ? await approach() : 1;
  const before = { cd: cds().join(), pose: w.pose?.since, dodge: w.dodge?.at, mp: w.char.mp, x: w.body.x, y: w.body.y, rope: Boolean(w.body.rope) };
  let air = false;
  let rope = false;
  let minY = w.body.y;
  let maxY = w.body.y;
  const seen = new Set();
  let airDodge = false;
  const tick = setInterval(() => {
    if (!w.body.onGround) air = true;
    if (w.body.rope) rope = true;
    if (w.dodge && w.dodge.at !== before.dodge && !w.body.onGround) airDodge = true;
    minY = Math.min(minY, w.body.y);
    maxY = Math.max(maxY, w.body.y);
    if (w.pose?.kind) poses.add(w.pose.kind);
    if (w.pose?.kind && w.pose.since !== before.pose) seen.add(w.pose.kind);
  }, 8);
  await fn(s);
  await frames(16);
  clearInterval(tick);
  await stickOff();
  const r = {};
  if (seen.size) r.moves = [...seen];
  if (w.dodge?.at !== before.dodge) r.dodged = airDodge ? 'in the air' : 'on the ground';
  const nc = cds().filter((k) => !before.cd.split(',').includes(k));
  if (nc.length) r.cooldownStarted = nc;
  if (w.char.mp < before.mp - 0.5) r.mpSpent = Math.round(before.mp - w.char.mp);
  if (air) r.airborne = true;
  if (rope) r.onRope = true;
  r.movedX = Math.round(w.body.x - before.x);
  r.rose = Math.round(before.y - minY);
  r.fell = Math.round(maxY - before.y);
  R.push([name, r]);
  w.char.mp = Math.max(w.char.mp, 200);
  await frames(14);
}

// ---- moving ----
await move('Walk right (stick)', async () => { await stick(1, 0); await frames(50); }, { fight: false });
await move('Walk left (stick)', async () => { await stick(-1, 0); await frames(50); }, { fight: false });
await move('Jump', async () => { await button(L.jump); await frames(30); }, { fight: false });
await move('Jump left (stick + Jump)', async () => { await stick(-1, 0); await button(L.jump); await frames(30); }, { fight: false });
await move('Crouch (stick down)', async () => { await stick(0, 1); await frames(30); }, { fight: false });
// ---- attacks on the ground ----
await move('Attack', async () => { await button(L.attack); });
await move('Attack string (tap tap tap)', async () => { for (let i = 0; i < 3; i++) { await button(L.attack, 3); await frames(8); } });
await move('Up attack (stick up + Attack)', async () => { await stick(0, -1); await frames(2); await button(L.attack); });
await move('Down attack (stick down + Attack)', async () => { await stick(0, 1); await frames(2); await button(L.attack); });
await move('Forward attack (stick toward + Attack)', async (s) => { await stick(s, 0); await frames(2); await button(L.attack); });
await move('Dash attack (run + Attack)', async (s) => { await stick(-s, 0); await frames(26); await stick(s, 0); await frames(34); await button(L.attack); });
// ---- in the air ----
await move('Air attack (Jump, Attack)', async () => { await button(L.jump); await frames(8); await button(L.attack); });
await move('Air up attack', async () => { await button(L.jump); await frames(8); await stick(0, -1); await button(L.attack); });
await move('Air down attack', async () => { await button(L.jump); await frames(12); await stick(0, 1); await button(L.attack); });
await move('Air forward attack', async (s) => { await button(L.jump); await frames(8); await stick(s, 0); await button(L.attack); });
await move('Air back attack', async (s) => { await button(L.jump); await frames(8); await stick(-s, 0); await button(L.attack); });
await move('Fast fall (stick down in the air)', async () => { await button(L.jump); await frames(14); await stick(0, 1); await frames(20); }, { fight: false });
// ---- dodges ----
await move('Dodge (in place)', async () => { await button(L.dodge); });
await move('Dodge roll forward', async (s) => { await stick(s, 0); await frames(2); await button(L.dodge); });
await move('Dodge roll back', async (s) => { await stick(-s, 0); await frames(2); await button(L.dodge); });
const dirs8 = [[0, -1, 'up'], [1, -1, 'up-right'], [1, 0, 'right'], [1, 1, 'down-right'], [0, 1, 'down'], [-1, 1, 'down-left'], [-1, 0, 'left'], [-1, -1, 'up-left']];
for (const [dx, dy, nm] of dirs8) {
  await move(`Air dodge ${nm}`, async () => { await button(L.jump); await frames(8); await stick(dx * 0.75, dy * 0.75); await frames(1); await button(L.dodge); await frames(10); }, { fight: false });
  await frames(20);
}
// ---- the hotbar skills on the ring, and the page button ----
const { HOTKEYS } = await import('/src/core/character.js');
const bound = HOTKEYS.filter((c) => w.char.hotkeys[c]);
const pages = Math.ceil(bound.length / 4);
for (let pg = 0; pg < pages; pg++) {
  for (let i = 0; i < 4 && pg * 4 + i < bound.length; i++) {
    const code = bound[pg * 4 + i];
    const what = w.char.hotkeys[code].skill ?? w.char.hotkeys[code].item;
    await move(`Skill ring ${pg + 1}.${i + 1}: ${what}`, async () => { await button(L.skills[i], code === 'KeyE' ? 40 : 4, code); await frames(10); });
    await frames(30);
  }
  if (pg < pages - 1) { CAPTION = 'Page button: the next four'; await button(L.page); await frames(20); }
}
await button(L.page); await frames(10);
// ---- loot, the rope, the chat charm ----
await move('Loot', async () => { await button(L.loot); }, { fight: false });
await goMap('woods');
await frames(30);
{
  CAPTION = 'Climb a rope (stick up and toward it)';
  const rope = w.map.ropes.filter((r) => !r.ladder && Math.abs(r.bottom - w.body.y) < 30).sort((p, q) => Math.abs(p.x - w.body.x) - Math.abs(q.x - w.body.x))[0];
  for (let i = 0; i < 900 && Math.abs(w.body.x - rope.x) > 40; i++) { await stick(Math.sign(rope.x - w.body.x), 0); await frames(1); }
  await move('Climb a rope (stick up and toward it)', async () => {
    for (let i = 0; i < 200 && !w.body.rope; i++) { await stick(Math.sign(rope.x - w.body.x || 1) * 0.72, -0.72); await frames(1); }
    await stick(0, -1);
    let grabbed = false;
    for (let i = 0; i < 600; i++) { if (w.body.rope) grabbed = true; if (grabbed && !w.body.rope && w.body.onGround) break; await frames(1); }
  }, { fight: false });
  await stickOff();
  await frames(20);
  await move('Drop down through the floor (stick down + Jump)', async () => {
    await stick(0, 1);
    await frames(4);
    await button(L.jump);
    for (let i = 0; i < 120 && !(i > 10 && w.body.onGround); i++) await frames(1);
  }, { fight: false });
  R.push(['rope', { x: rope.x, top: rope.top, bottom: rope.bottom }]);
}
await move('Chat charm: Chat, Emote, Ping, Ride', async () => { await button(L.social); await frames(30); await button(L.social); await frames(10); }, { fight: false });
CAPTION = '';
await frames(30);
await filmStop(`${PREFIX}.webm`);
return { moves: R, poses: [...poses], killsLeft: w.mobs.filter((m) => m.hp > 0).length, canvas: [document.getElementById('game').width, document.getElementById('game').height] };
