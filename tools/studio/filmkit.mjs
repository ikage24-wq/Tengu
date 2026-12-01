// Films made easy to check and to send (docs/studio.md, "Films"): beside every MP4 the studio saves, a frame
// sheet (about 18 moments of it in one picture, to look at motion as stills) and a phone copy (720p at most,
// small enough for Remote Control). Uses ffmpeg (installed 2026-12-01 with winget); without it, nothing happens.
//   node tools/studio/filmkit.mjs <clip.mp4> [more.mp4 ...]   the sheet and phone copy for clips made elsewhere
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ffmpeg on the PATH, or where winget puts its links (a shell started before the install has an older PATH).
const LINKS = process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Links') : null;
export function ffmpegPath(tool = 'ffmpeg') {
  const exe = process.platform === 'win32' ? tool + '.exe' : tool;
  if (LINKS && existsSync(path.join(LINKS, exe))) return path.join(LINKS, exe);
  return tool;
}

const run = (cmd, args) =>
  new Promise((resolve) => {
    let out = '';
    let err = '';
    let p;
    try {
      p = spawn(cmd, args, { windowsHide: true });
    } catch (e) {
      resolve({ code: -1, out, err: String(e) });
      return;
    }
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err += d));
    p.on('error', (e) => resolve({ code: -1, out, err: String(e) }));
    p.on('close', (code) => resolve({ code, out, err }));
  });

// A clip's length in seconds (0 if it can't be read).
export async function duration(file) {
  const r = await run(ffmpegPath('ffprobe'), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  return Number(r.out.trim()) || 0;
}

// Is this one of ours already (a sheet's or phone copy's own file)?
export const isMade = (file) => /-(phone)\.mp4$/i.test(file);

// The frame sheet and phone copy for one clip. -> { sheet, phone, secs } (paths, or null where it failed)
export async function finishFilm(file, { phone = true, frames = 18, cols = 6 } = {}) {
  if (!/\.mp4$/i.test(file) || isMade(file)) return null;
  const base = file.replace(/\.mp4$/i, '');
  const secs = await duration(file);
  const fps = secs > 0 ? Math.max(0.05, Math.min(30, frames / secs)) : 2;
  const rows = Math.ceil(frames / cols);
  const ff = ffmpegPath();
  const sheet = base + '-sheet.png';
  const s = await run(ff, ['-v', 'error', '-y', '-i', file, '-vf', `fps=${fps.toFixed(3)},scale=320:-1,tile=${cols}x${rows}:padding=4:color=0x1a1420`, '-frames:v', '1', sheet]);
  let ph = null;
  if (phone) {
    ph = base + '-phone.mp4';
    const p = await run(ff, ['-v', 'error', '-y', '-i', file, '-vf', 'scale=-2:min(720\\,ih)', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', ph]);
    if (p.code !== 0) ph = null;
  }
  return { sheet: s.code === 0 ? sheet : null, phone: ph, secs: Math.round(secs * 10) / 10 };
}

// Run directly: the sheet and phone copy for each clip named.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const f of process.argv.slice(2)) console.log(JSON.stringify({ clip: f, ...(await finishFilm(path.resolve(f))) }));
}
