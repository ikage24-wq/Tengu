// The sound sheet (docs/studio.md, "Sound sheet"): sounds can't be heard here, so each is shown as its waveform
// and measured: length, average and peak loudness, and how far each sits from the middle of the set (the
// standing rule: new sounds levelled to match the game's others). Uses ffmpeg.
//   node tools/studio/soundsheet.mjs <filter> [--max=24]
// filter: part of a file name or path under assets/audio (e.g. "hit", "rec/arrow", "amb"), or a regex in /slashes/.
// Writes <outbox>/studio/sounds/<filter>.png (the waveforms, labelled) and .txt (the table), and prints the table.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ffmpegPath, duration } from './filmkit.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
const args = process.argv.slice(2);
const filter = args.find((a) => !a.startsWith('--')) ?? '';
const max = Number((args.find((a) => a.startsWith('--max=')) ?? '--max=24').slice(6));
const AUDIO = path.join(ROOT, 'assets', 'audio');

const walk = (d, out = []) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f, out);
    else if (/\.(mp3|ogg|wav)$/i.test(e.name)) out.push(f);
  }
  return out;
};
const re = /^\/.+\/$/.test(filter) ? new RegExp(filter.slice(1, -1), 'i') : null;
const files = walk(AUDIO)
  .map((f) => path.relative(AUDIO, f).replace(/\\/g, '/'))
  .filter((f) => (re ? re.test(f) : f.toLowerCase().includes(filter.toLowerCase())))
  .sort()
  .slice(0, max);
if (!files.length) {
  console.log(`No sound under assets/audio matches "${filter}".`);
  process.exit(1);
}

const run = (argv) =>
  new Promise((resolve) => {
    let err = '';
    const p = spawn(ffmpegPath(), argv, { windowsHide: true });
    p.stderr.on('data', (d) => (err += d));
    p.on('error', (e) => resolve({ code: -1, err: String(e) }));
    p.on('close', (code) => resolve({ code, err }));
  });

const rows = [];
for (const f of files) {
  const abs = path.join(AUDIO, f);
  const v = await run(['-hide_banner', '-i', abs, '-af', 'volumedetect', '-f', 'null', '-']);
  const mean = Number((/mean_volume:\s*(-?[\d.]+)/.exec(v.err) ?? [])[1]);
  const peak = Number((/max_volume:\s*(-?[\d.]+)/.exec(v.err) ?? [])[1]);
  rows.push({ f, secs: Math.round((await duration(abs)) * 100) / 100, mean, peak });
}
const means = rows.map((r) => r.mean).filter(Number.isFinite).sort((a, b) => a - b);
const mid = means[Math.floor(means.length / 2)] ?? 0;
for (const r of rows) {
  r.off = Math.round((r.mean - mid) * 10) / 10;
  r.flag = !Number.isFinite(r.mean) ? 'unreadable' : r.off > 6 ? 'much louder than the others' : r.off < -6 ? 'much quieter than the others' : r.peak > -0.3 ? 'peaks at the top (may clip)' : '';
}

// The picture: each waveform with its name and numbers, stacked.
const tmp = path.join(OUT, 'studio', 'sounds', '_tmp');
mkdirSync(tmp, { recursive: true });
const font = process.platform === 'win32' ? 'C\\:/Windows/Fonts/arial.ttf' : '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
const esc = (s) => s.replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, '').replace(/%/g, '\\%');
const parts = [];
for (const [i, r] of rows.entries()) {
  const png = path.join(tmp, `w${i}.png`);
  const label = esc(`${r.f}   ${r.secs}s   avg ${r.mean} dB   peak ${r.peak} dB   ${r.off >= 0 ? '+' : ''}${r.off} vs middle${r.flag ? '   ' + r.flag.toUpperCase() : ''}`);
  const col = r.flag && r.flag !== 'unreadable' ? '0xff9ab8' : '0x9fe0c8';
  const res = await run(['-v', 'error', '-y', '-i', path.join(AUDIO, r.f), '-filter_complex', `showwavespic=s=900x70:colors=${col}:scale=lin,pad=900:92:0:22:color=0x1e1628,drawtext=fontfile='${font}':text='${label}':x=6:y=4:fontsize=13:fontcolor=0xffe9c8`, '-frames:v', '1', png]);
  if (res.code === 0) parts.push(png);
}
const name = filter.replace(/[^\w-]+/g, '_').replace(/^_|_$/g, '') || 'all';
const sheet = path.join(OUT, 'studio', 'sounds', `${name}.png`);
if (parts.length) await run(['-v', 'error', '-y', ...parts.flatMap((p) => ['-i', p]), '-filter_complex', parts.length > 1 ? `vstack=inputs=${parts.length}` : 'null', sheet]);
rmSync(tmp, { recursive: true, force: true });

const lines = [`Sound sheet "${filter}": ${rows.length} sound(s), middle loudness ${mid} dB${files.length === max ? ` (first ${max}; --max= for more)` : ''}`];
for (const r of rows) lines.push(`  ${r.f}  ${r.secs}s  avg ${r.mean} dB  peak ${r.peak} dB  ${r.off >= 0 ? '+' : ''}${r.off}${r.flag ? '  <- ' + r.flag : ''}`);
lines.push(`Picture: studio/sounds/${name}.png`);
const text = lines.join('\n') + '\n';
writeFileSync(path.join(OUT, 'studio', 'sounds', `${name}.txt`), text);
mkdirSync(path.join(OUT, 'studio', 'summaries'), { recursive: true });
writeFileSync(path.join(OUT, 'studio', 'summaries', 'latest.txt'), text);
console.log(text);
