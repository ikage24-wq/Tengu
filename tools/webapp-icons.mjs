// The web app's home-screen icons (2026-12-13), made from the desktop app's own icon (electron/icon.png, the one the
// player approved; `npm run icon` draws it) so both look the same: 192 and 512 px, and a 512 px one filled to the
// edges, with the icon inside the middle 80%, for phones that cut icons to their own shape (a circle, a squircle).
// manifest.webmanifest names them. Run it again after the desktop icon changes.
//   node tools/webapp-icons.mjs
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ffmpeg = createRequire(import.meta.url)('ffmpeg-static');
const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const ICON = path.join(ROOT, 'electron/icon.png');
const OUT = path.join(ROOT, 'assets/icons');
// The icon's own pink, behind the filled one.
const BACK = '0xffc2d8';

export function makeIcons() {
  mkdirSync(OUT, { recursive: true });
  const run = (args) => execFileSync(ffmpeg, ['-v', 'error', '-y', '-i', ICON, ...args]);
  for (const s of [192, 512]) run(['-vf', `scale=${s}:${s}:flags=lanczos,format=rgba`, path.join(OUT, `icon-${s}.png`)]);
  run(['-f', 'lavfi', '-i', `color=c=${BACK}:s=512x512`, '-filter_complex', '[0]scale=410:410:flags=lanczos,format=rgba[i];[1][i]overlay=51:51:format=auto,format=rgb24', '-frames:v', '1', path.join(OUT, 'icon-maskable-512.png')]);
  return ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png'].map((f) => `assets/icons/${f}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log('wrote', makeIcons().join(', '));
