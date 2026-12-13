// The pad proof: one simulated Xbox pad, plugged in through the browser's own pad reading, plays
// a field fight, a rope climb, a shop visit, the Options (a rebind), the chat, and is pulled out
// mid-fight. Everything is done by moving the pad's sticks and buttons; the script only watches.
const R = { steps: [] };
const note = (k, v) => { R.steps.push([k, v]); say(`${k}: ${JSON.stringify(v)}`); };
const w = await intoGame('Probe', { level: 20 });
w.char.baseMp = 300;
await goMap('meadow2');
w.char.mp = 300;
w.god = true;
window.GOD = true;
w.stats && (w.stats.maxMp = Math.max(w.stats.maxMp ?? 0, 400));
FP.plug();
filmStart();
await frames(30);

// ---------- 1. A field fight ----------
const poses = new Set();
const watchPose = () => { if (w.pose?.kind) poses.add(w.pose.kind); };
const alive = () => w.mobs.filter((m) => m.hp > 0);
const near = () => alive().filter((m) => Math.abs(m.y - w.body.y) < 34).sort((a, b) => Math.abs(a.x - w.body.x) - Math.abs(b.x - w.body.x))[0];
const killedAt0 = w.mobs.filter((m) => m.hp <= 0).length;
let kills = 0;
const seenDead = new Set();
const countKills = () => { for (const m of w.mobs) if (m.hp <= 0 && !seenDead.has(m)) { seenDead.add(m); kills++; } };
for (const m of w.mobs) if (m.hp <= 0) seenDead.add(m);
const moves = [
  ['jab', async () => FP.tap(B.X)],
  ['up attack', async () => { FP.stick(0, -1); await frames(3); await FP.tap(B.X); FP.stick(0, 0); }],
  ['down attack', async () => { FP.stick(0, 1); await frames(3); await FP.tap(B.X); FP.stick(0, 0); }],
  ['side attack', async (s) => { FP.stick(s, 0); await frames(2); await FP.tap(B.X); FP.stick(0, 0); }],
  ['air attack', async () => { await FP.tap(B.A); await frames(6); await FP.tap(B.X); await frames(18); }],
  ['air up attack', async () => { await FP.tap(B.A); await frames(6); FP.stick(0, -1); await FP.tap(B.X); FP.stick(0, 0); await frames(18); }],
  ['air down attack', async () => { await FP.tap(B.A); await frames(10); FP.stick(0, 1); await FP.tap(B.X); FP.stick(0, 0); await frames(18); }],
  ['dodge', async (s) => { FP.stick(-s, 0); await frames(2); await FP.tap(B.B); FP.stick(0, 0); await frames(14); }],
  ['air dodge (up and away)', async (s) => { await FP.tap(B.A); await frames(6); FP.stick(-s * 0.7, -0.7); await FP.tap(B.B); FP.stick(0, 0); await frames(20); }],
  ['skill LT+X (Q)', async () => FP.combo(B.LT, B.X)],
  ['skill LT+Y (W)', async () => FP.combo(B.LT, B.Y)],
  ['skill LT+B (E)', async () => FP.combo(B.LT, B.B, 30)],
  ['skill LT+A (R)', async () => FP.combo(B.LT, B.A)],
  ['skill LT+D-pad left (A)', async () => FP.combo(B.LT, B.LEFT)],
  ['skill LT+D-pad up (S)', async () => FP.combo(B.LT, B.UP)],
  ['skill LT+D-pad right (D)', async () => FP.combo(B.LT, B.RIGHT)],
  ['skill LT+D-pad down (F)', async () => FP.combo(B.LT, B.DOWN)],
  ['potion RT+X (1)', async () => FP.combo(B.RT, B.X)],
  ['loot Y', async () => FP.tap(B.Y)],
];
const done = [];
const countItem = () => w.char.inventory.use.filter(Boolean).filter((q) => q.id === 'red_potion').reduce((a, q) => a + (q.n ?? q.qty ?? q.count ?? 1), 0);
const cds = () => Object.keys(w.cooldowns ?? {}).filter((k) => w.cooldowns[k] > w.now);
const t0 = performance.now();
let mi = 0;
let shiftShot = false;
while (performance.now() - t0 < 90000 && (kills < 8 || mi < moves.length)) {
  countKills();
  watchPose();
  const m = near();
  if (!m) { FP.stick(1, 0); await frames(10); FP.stick(0, 0); continue; }
  const dx = m.x - w.body.x;
  if (Math.abs(dx) > 30) { FP.stick(Math.sign(dx), 0); await frames(2); continue; }
  FP.stick(0, 0);
  // face it first
  if ((w.body.facing ?? 1) !== Math.sign(dx || 1)) { FP.stick(Math.sign(dx || 1) * 0.5, 0); await frames(3); FP.stick(0, 0); }
  const [name, fn] = moves[mi % moves.length];
  if (!shiftShot && name.startsWith('skill LT+D')) { FP.set(B.LT, true); await frames(8); await shot('pad-shift-set.png'); FP.set(B.LT, false); await frames(3); shiftShot = true; }
  const before = { mp: w.char.mp, cd: cds().join(), pose: w.pose?.since, dodge: w.dodge?.at, y: w.body.y, n: countItem() };
  let air = false;
  const ticker = setInterval(() => { if (!w.body.onGround) air = true; watchPose(); }, 8);
  await fn(Math.sign(dx || 1));
  for (let k = 0; k < 8; k++) { watchPose(); await frames(1); }
  clearInterval(ticker);
  const r = {};
  if (w.pose?.since !== before.pose && w.pose?.kind) r.move = w.pose.kind;
  if (w.dodge?.at !== before.dodge) r.dodged = w.dodge.air ? 'in the air' : 'on the ground';
  if (cds().join() !== before.cd) r.cooldownStarted = cds().filter((k) => !before.cd.split(',').includes(k));
  if (w.char.mp < before.mp) r.mpSpent = Math.round(before.mp - w.char.mp);
  if (air) r.airborne = true;
  if (countItem() !== before.n) r.potionsLeft = countItem();
  if (mi < moves.length) done.push([name, r]);
  w.char.mp = Math.max(w.char.mp, 200);
  mi++;
  await frames(4);
}
FP.stick(0, 0);
countKills();
note('fight', { kills, seconds: Math.round((performance.now() - t0) / 1000), moves: done, poses: [...poses], hp: w.char.hp });
note('hotbar', Object.fromEntries(['KeyQ','KeyW','KeyE','KeyR','KeyA','KeyS','KeyD','KeyF','Digit1'].map((c) => [c, w.char.hotkeys[c]?.skill ?? w.char.hotkeys[c]?.item ?? null])));

// ---------- 2. Pulled out mid-fight ----------
{
  FP.stick(1, 0);
  FP.set(B.X, true);
  await frames(20);
  const heldBefore = [...IN().held];
  FP.unplug();
  await frames(3);
  const heldAfter = [...IN().held];
  await frames(20);
  const xA = w.body.x;
  await frames(40);
  const drift = Math.abs(w.body.x - xA);
  FP.set(B.X, false);
  FP.stick(0, 0);
  FP.plug();
  await frames(10);
  note('unplugged mid-fight', { heldBefore, heldAfter, walkedAfterPx: +drift.toFixed(1) });
}

// ---------- 3. A rope climb (and down again) ----------
await goMap('woods');
{
  const rope = w.map.ropes.filter((r) => !r.ladder && Math.abs(r.bottom - w.body.y) < 30).sort((a, b) => Math.abs(a.x - w.body.x) - Math.abs(b.x - w.body.x))[0]
    ?? w.map.ropes.filter((r) => Math.abs(r.bottom - w.body.y) < 30).sort((a, b) => Math.abs(a.x - w.body.x) - Math.abs(b.x - w.body.x))[0];
  for (let i = 0; i < 900 && Math.abs(w.body.x - rope.x) > 3; i++) { FP.stick(Math.sign(rope.x - w.body.x) * (Math.abs(rope.x - w.body.x) < 12 ? 0.5 : 1), 0); await frames(1); }
  FP.stick(0, 0);
  await frames(4);
  const y0 = w.body.y;
  FP.stick(0, -1);
  let grabbed = false;
  for (let i = 0; i < 600; i++) { if (w.body.rope) grabbed = true; if (grabbed && !w.body.rope && w.body.onGround) break; await frames(1); }
  FP.stick(0, 0);
  await frames(20);
  const top = w.body.y;
  // back down the rope with the D-pad, then off it
  FP.set(B.DOWN, true);
  let downOn = false;
  for (let i = 0; i < 500; i++) { if (w.body.rope) downOn = true; if (downOn && !w.body.rope && w.body.onGround) break; await frames(1); }
  FP.set(B.DOWN, false);
  await frames(10);
  note('rope', { ropeX: rope.x, ropeTop: rope.top, ropeBottom: rope.bottom, startY: y0, reachedY: top, climbedPx: Math.round(y0 - top), backDownY: w.body.y });
}

// ---------- 4. A shop visit ----------
await goMap('sprout');
w.body.x = 2250;
w.char.gold = 3000;
await frames(10);
{
  const tx = 2380;
  for (let i = 0; i < 400 && Math.abs(w.body.x - tx) > 10; i++) { FP.stick(Math.sign(tx - w.body.x), 0); await frames(1); }
  FP.stick(0, 0);
  await frames(5);
  await FP.tap(B.UP);
  await frames(40);
  const talking = UI().npc?.id;
  await FP.click(442, 252); // "Browse the shop"
  await frames(30);
  const tonic0 = w.char.inventory.use.filter(Boolean).filter((s) => s.id === 'red_potion').reduce((a, s) => a + (s.n ?? s.qty ?? 1), 0);
  const gold0 = w.char.gold;
  await FP.click(195, 150); // Strawberry Tonic
  await FP.click(432, 249); // +
  await FP.click(432, 249); // +
  await frames(10);
  await shot('pad-shop.png');
  await FP.click(476, 272); // Buy
  await frames(20);
  const gold1 = w.char.gold;
  // the shelves' tabs with the shoulder button, then a double-click buys one
  await FP.aimTo(300, 106);
  await FP.tap(B.RB);
  await frames(10);
  const tabAfter = UI().npc?.buyTab ?? UI().npc?.tab;
  await FP.aimTo(195, 126);
  await FP.tap(B.A, 3);
  await FP.tap(B.A, 3);
  await frames(20);
  const gold2 = w.char.gold;
  await FP.tap(B.START);
  await frames(20);
  note('shop', { talkedTo: talking, goldStart: gold0, afterBuy3: gold1, afterDoubleClick: gold2, shelfTabAfterRB: tabAfter, closed: !UI().npc });
}

// ---------- 5. The Options: a rebind, saved ----------
{
  await FP.tap(B.START);
  await frames(25);
  const o = UI().windows.options;
  await FP.aimTo(o.x + 60, o.y + 32);
  for (let i = 0; i < 8 && o.tab !== 5; i++) { await FP.tap(B.RB); await frames(5); }
  await frames(15);
  await FP.click(331, 119); // Attack's button
  await frames(6);
  const listening = o.listen;
  await FP.tap(B.Y);
  await frames(10);
  await shot('pad-options.png');
  const saved = JSON.parse(localStorage.getItem('twzt-settings-v1') ?? '{}').padKeys;
  await FP.tap(B.START);
  await frames(20);
  const optionsClosed = !o.open;
  // Y attacks now
  await goMap('woods');
  await frames(20);
  const since = w.pose?.since;
  await FP.tap(B.Y);
  await frames(8);
  const yAttacks = w.pose?.since !== since;
  // and back to the defaults
  await FP.tap(B.START);
  await frames(25);
  await FP.click(348, 295); // Reset pad
  await frames(5);
  const after = JSON.parse(localStorage.getItem('twzt-settings-v1') ?? '{}').padKeys;
  await FP.tap(B.START);
  await frames(15);
  note('options', { listeningFor: listening, savedAfterRebind: saved, optionsClosed, yAttacksAfterRebind: yAttacks, savedAfterReset: after });
}

// ---------- 6. The chat with the pad keyboard ----------
{
  await FP.combo(B.RT, B.UP);
  await frames(20);
  const open = UI().chat?.typing != null;
  await FP.click(334, 246); // h
  await FP.click(378, 226); // i
  await FP.tap(B.Y); // space
  await FP.click(240, 286); // :D
  await frames(6);
  await shot('pad-chat.png');
  const typed = UI().chat?.typing;
  await FP.click(415, 286); // Send
  await frames(20);
  const logged = (w.logLines ?? w.messages ?? []).slice?.(-3);
  note('chat', { opened: open, typed, closedAfterSend: UI().chat?.typing == null, bubble: w.bubble?.text ?? w.body?.bubble?.text ?? null });
}

// ---------- 7. The lessons show the pad's buttons ----------
{
  const tut = w.char.tutorial;
  w.char.tutorial = { step: 11, scratch: {}, begun: true, at: w.now };
  await frames(30);
  await shot('pad-lesson.png');
  w.char.tutorial = tut;
}
await frames(30);
await filmStop('pad-tour.webm');
return R;
