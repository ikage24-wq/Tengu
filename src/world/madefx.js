// Playing an effect made in Tengu Studio's effects editor (docs/studio.md, "Effects"; data/fx/): it joins the
// world's effects at (x, y), facing `dir`, and render/madefx.js draws it until it's over.
import { MADE_FX } from '../data/fx/index.js';

// Its sounds on their frames: each layer with a `sound` heard as the effect's time passes the layer's start (from
// `was` to `now`), through the world's sounds (audio/listen.js plays 'scene' sounds, panned to where it is).
export function madeFxSounds(world, f, was, now) {
  const data = f.data ?? MADE_FX[f.id];
  if (!data || !world?.juice) return;
  for (const L of data.layers ?? []) if (L.sound && !L.hidden && was <= (L.t0 ?? 0) && (L.t0 ?? 0) < now) world.juice.push({ type: 'scene', name: L.sound, x: f.x });
}

export function playMadeFx(world, id, x, y, dir = 1) {
  const data = MADE_FX[id];
  if (!data || !world?.fx) return null;
  const f = { kind: 'made', id, x, y, t: 0, dur: data.dur ?? 1, dir };
  world.fx.push(f);
  return f;
}
