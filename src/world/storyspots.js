// Story spots: a place on a map that plays a scene when you walk into it, once per character (or every time,
// `once: false`). Made in Tengu Studio's quick scene maker (docs/studio.md, "The easy studio"), saved in the map's
// layout as `storySpots: [{ x, y, w, h, scene, once }]` (x: the spot's middle, y: the floor it's on, w and h its
// size above the floor). What's been seen is kept on the character (char.storySpots).
import { playScene } from './story.js';
import { SCENES } from '../data/story.js';

export function tickStorySpots(world) {
  const list = world.map?.storySpots;
  if (!list?.length || world.scene || !world.body || !world.char) return;
  const b = world.body;
  for (const s of list) {
    if (!s?.scene || !SCENES[s.scene]) continue;
    const w = s.w ?? 60;
    const h = s.h ?? 80;
    if (b.x < s.x - w / 2 || b.x > s.x + w / 2 || b.y < s.y - h || b.y > s.y + 6) continue;
    const key = `${world.map.id}:${s.scene}`;
    const seen = (world.char.storySpots ??= {});
    if (s.once !== false && seen[key]) continue;
    seen[key] = 1;
    playScene(world, s.scene);
    return;
  }
}
