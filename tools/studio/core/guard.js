// The picture guard (docs/studio.md, "Generators"): a picture of every map's art (no one in it, at noon, at a fixed
// moment, a third of its size) kept as a baseline in the outbox (studio/guard-base/), and later every map drawn again the same way and
// compared with it block by block: the maps that changed, how much, and where (a picture with the changed blocks
// marked). So a colour or a piece changed for one room can't quietly change maps nobody meant to touch. Drawing is
// exactly repeatable at a fixed moment, so anything it finds really changed.
import { drawArt } from './checks.js';
import { MAPS } from '../../../src/data/maps.js';
import { DUNGEONS } from '../../../src/data/dungeons.js';

const SCALE = 1 / 3;
const BLOCK = 6; // (18 game pixels)
const HOUR = 12.5;
const T = 10;
const DIR = 'studio/guard';
const BASE = 'studio/guard-base';
const DIFF = 'studio/guard-diff';

const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
// The maps the guard watches: every map but the scene sets.
export const guardMaps = () => Object.keys(MAPS).filter((id) => !MAPS[id].set && !id.startsWith('zz_'));

// A map's picture as the guard takes it: { canvas, w, h }.
export function guardPicture(S, id) {
  const gate = Object.values(DUNGEONS).some((d) => d.gate === id);
  // (a dungeon room from a fresh run, every time: its levers unpulled, its lanterns unlit, whatever was done in
  // the studio before)
  if (MAPS[id]?.dungeon && !gate && MAPS.sprout) S.game.goTo('sprout');
  const why = S.game.goTo(id, { plain: gate });
  if (why || S.game.world.map.id !== id) return null;
  S.game.setClock(HOUR, null);
  S.game.reseed(1);
  const art = drawArt(S.game.world.map, T, { light: true });
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(art.width * SCALE));
  c.height = Math.max(1, Math.ceil(art.height * SCALE));
  c.getContext('2d', { willReadFrequently: true }).drawImage(art, 0, 0, c.width, c.height);
  art.width = art.height = 0;
  return c;
}
const blobOf = (c) => new Promise((r) => c.toBlob(r, 'image/png'));
// (every font the page knows loaded first: lettering drawn before its font arrives draws in a stand-in, and the
// pictures wouldn't match)
async function fontsLoaded() {
  try {
    await Promise.all([...document.fonts].map((f) => f.load().catch(() => null)));
    await document.fonts.ready;
  } catch {
    // (no font loading here)
  }
}
const imageOf = (url) => new Promise((res) => {
  const img = new Image();
  img.onload = () => res(img);
  img.onerror = () => res(null);
  img.src = url;
});

// Every map's baseline taken (`ids`, or all), with what it was taken at.
export async function guardBaseline(S, ids = guardMaps(), { each = null } = {}) {
  await fontsLoaded();
  const back = S.map.id;
  const clock = S.game.clock;
  const done = [];
  S.recording = true;
  try {
    for (let i = 0; i < ids.length; i++) {
      each?.(i, ids.length);
      const c = guardPicture(S, ids[i]);
      if (!c) continue;
      await S.api.out(`${BASE}/${ids[i]}.png`, await blobOf(c));
      done.push(ids[i]);
      await new Promise((r) => setTimeout(r, 0));
    }
    const prev = await fetch(S.api.outUrl(`${BASE}/index.json`), { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const maps = { ...(prev?.maps ?? {}), ...Object.fromEntries(done.map((id) => [id, new Date().toISOString()])) };
    await S.api.out(`${BASE}/index.json`, new Blob([JSON.stringify({ hour: HOUR, t: T, scale: SCALE, maps }, null, 1)], { type: 'application/json' }));
  } finally {
    S.recording = false;
    S.game.setClock(clock.hour, clock.night);
    S.goTo(back, { keepView: true, keepHistory: true });
  }
  return done;
}

// Two pictures compared block by block: { share (% of blocks changed), blocks: [[bx, by]] }.
export function compareBlocks(a, b) {
  const W = Math.min(a.width, b.width);
  const H = Math.min(a.height, b.height);
  const da = a.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const db = b.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const blocks = [];
  let n = 0;
  for (let by = 0; by < H; by += BLOCK) {
    for (let bx = 0; bx < W; bx += BLOCK) {
      n++;
      let d = 0;
      let k = 0;
      for (let y = by; y < Math.min(H, by + BLOCK); y++) {
        for (let x = bx; x < Math.min(W, bx + BLOCK); x++) {
          const i = (y * W + x) * 4;
          d += Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]);
          k++;
        }
      }
      if (d / k > 10) blocks.push([bx, by]);
    }
  }
  const resized = a.width !== b.width || a.height !== b.height;
  return { share: resized ? 100 : Math.round((blocks.length / Math.max(1, n)) * 1000) / 10, blocks, resized };
}

// The changed blocks marked on the new picture (the rest dimmed).
export function diffPicture(now, blocks) {
  const c = document.createElement('canvas');
  c.width = now.width;
  c.height = now.height;
  const g = c.getContext('2d');
  g.drawImage(now, 0, 0);
  g.fillStyle = 'rgba(16,10,24,0.55)';
  g.fillRect(0, 0, c.width, c.height);
  g.save();
  for (const [x, y] of blocks) g.drawImage(now, x, y, BLOCK, BLOCK, x, y, BLOCK, BLOCK);
  g.restore();
  g.strokeStyle = '#ff4fd8';
  g.lineWidth = 1;
  for (const [x, y] of blocks) g.strokeRect(x + 0.5, y + 0.5, BLOCK - 1, BLOCK - 1);
  return c;
}

// Every map drawn again and set against its baseline: { changed: [{ map, share, diff }], same, missing, at }; the
// run kept as JSON (for the regression alarms) and each changed map's picture saved.
export async function guardCompare(S, ids = guardMaps(), { each = null } = {}) {
  await fontsLoaded();
  const back = S.map.id;
  const clock = S.game.clock;
  const changed = [];
  const missing = [];
  let same = 0;
  const st = stamp();
  S.recording = true;
  try {
    for (let i = 0; i < ids.length; i++) {
      each?.(i, ids.length);
      const id = ids[i];
      const img = await imageOf(`${S.api.outUrl(`${BASE}/${id}.png`)}?v=${Date.now()}`);
      if (!img) {
        missing.push(id);
        continue;
      }
      const base = document.createElement('canvas');
      base.width = img.width;
      base.height = img.height;
      base.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0);
      const now = guardPicture(S, id);
      if (!now) continue;
      const cmp = compareBlocks(now, base);
      if (cmp.share > 0) {
        const pic = diffPicture(now, cmp.blocks);
        const name = `${DIFF}/${st}-${id}.png`;
        await S.api.out(name, await blobOf(pic));
        changed.push({ map: id, share: cmp.share, resized: cmp.resized, diff: name });
      } else same++;
      await new Promise((r) => setTimeout(r, 0));
    }
  } finally {
    S.recording = false;
    S.game.setClock(clock.hour, clock.night);
    S.goTo(back, { keepView: true, keepHistory: true });
  }
  changed.sort((a, b) => b.share - a.share);
  const run = { at: new Date().toISOString(), changed: changed.map(({ map, share }) => ({ map, share })), same, missing };
  await S.api.out(`${DIR}/guard-${st}.json`, new Blob([JSON.stringify(run)], { type: 'application/json' }));
  return { ...run, changed, file: `guard-${st}.json` };
}
