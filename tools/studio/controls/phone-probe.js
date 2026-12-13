// A short side-by-side at one spot: the same jump tap and the same "hold down" by touch and by keys, with how many
// frames the game saw the button held and what the hero did. For finding out why a touch move differs from keys.
window.GOD = true;
const w = await intoGame('Probe', { level: 20 });
w.god = true;
await goMap('meadow2');
await TOUCH.tap(300, 180);
await frames(20);
const L = (await import('/src/ui/touch.js')).touchButtons();
const key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code === 'Space' ? ' ' : code }));
const settle = async () => { for (let i = 0; i < 120 && !(w.body.onGround && !w.pose); i++) await frames(1); await frames(20); };
// Watch: frames each code was held (as the game's input saw it at draw time), the rise and the fall.
async function watch(fn, codes, n = 70) {
  await settle();
  const x0 = w.body.x;
  const y0 = w.body.y;
  const count = Object.fromEntries(codes.map((c) => [c, 0]));
  let minY = y0;
  let maxY = y0;
  __tengu.afterDraw = () => {
    for (const c of codes) if (IN().held.has(c)) count[c]++;
    minY = Math.min(minY, w.body.y);
    maxY = Math.max(maxY, w.body.y);
  };
  await fn();
  await frames(n);
  __tengu.afterDraw = null;
  return { held: count, rose: Math.round(y0 - minY), fell: Math.round(maxY - y0), surface: w.body.surface?.ground ? 'ground' : w.body.surface?.solid ? 'solid' : 'platform', x: Math.round(x0) };
}
const out = {};
for (const f of [2, 4, 8]) {
  out[`jump tap ${f} frames, keys`] = await watch(async () => { key('keydown', 'Space'); await frames(f); key('keyup', 'Space'); }, ['Space']);
  out[`jump tap ${f} frames, touch`] = await watch(async () => { await TOUCH.down(2, L.jump.x, L.jump.y); await frames(f - 1); await TOUCH.up(2); }, ['Space']);
}
out['hold down 40 frames, keys'] = await watch(async () => { key('keydown', 'ArrowDown'); await frames(40); key('keyup', 'ArrowDown'); }, ['ArrowDown', 'Space'], 20);
out['hold down 40 frames, touch'] = await watch(async () => {
  await TOUCH.down(1, L.stick.x, L.stick.y);
  await TOUCH.move(1, L.stick.x, L.stick.y + L.stick.r * 0.9);
  await frames(38);
  await TOUCH.up(1);
}, ['ArrowDown', 'Space'], 20);
return out;
