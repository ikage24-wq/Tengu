// The clock on the HUD (2026-11-24, the player: "an actual in-game clock"): the game's time of day
// with the sun or the moon, and the date of the game's calendar (world/calendar.js: 30-day seasons,
// four a year). Click it for the season's calendar: today, the festivals on their days, and the Mochi
// Garden's festival days.
import { dateOf, dateText, timeText, SEASONS, HOLIDAYS, DAYS_PER_SEASON, startOf, holidayOn } from '../world/calendar.js';
import { DAY_MS } from '../world/daytime.js';
import { EVERY, FESTIVALS as GARDEN } from '../world/garden-festival.js';
import { monthOf } from '../world/calendar.js';
import { COLORS, text, box, hover, clicked, tooltip, icon } from './kit.js';
import { NIGHT, T, TN, TW, serif, rr, stitch, twinkle } from './night.js';

export const CLOCK_BOX = { x: 256, y: 4, w: 128, h: 17 };

// A little sun: a disc and eight short rays.
function sun(ctx, x, y, r, c) {
  ctx.save();
  ctx.fillStyle = c;
  ctx.strokeStyle = c;
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8);
    ctx.lineTo(x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 1.1);
    ctx.stroke();
  }
  ctx.restore();
}
// The season's own little mark: a blossom, a sun, a leaf, a snowflake.
function seasonMark(ctx, season, x, y, r) {
  const c = SEASONS[season].color;
  if (season === 1) return sun(ctx, x, y, r, c);
  if (season === 2) return icon(ctx, 'leaf', x, y, r * 2.2, c);
  ctx.save();
  if (season === 0) {
    ctx.fillStyle = c;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe9a0';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = c;
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.stroke();
    }
  }
  ctx.restore();
}

const nowOf = (world) => (world.dayClock ?? (() => new Date()))().getTime();
// A garden festival day: every EVERY game days, in a season that has one (world/garden-festival.js).
const gardenFestivalOn = (ms) => {
  const day = Math.floor(ms / DAY_MS);
  if (((day % EVERY) + EVERY) % EVERY !== 1) return null;
  const m = monthOf(ms);
  return Object.values(GARDEN).find((f) => f.months.includes(m)) ?? null;
};

// The clock pill. Returns nothing; click toggles state.calendar.
export function drawClock(ui, state, world) {
  const { ctx } = ui;
  const ms = nowOf(world);
  const d = dateOf(ms);
  const { x, y, w, h } = CLOCK_BOX;
  const night = (world.night ?? 0) >= 0.5;
  const hot = hover(ui, x, y, w, h);
  // (The night look: nothing round it. A glowing little moon, or the sun, then the hour in the
  // title voice and the day, all in a soft night halo; the whole line centred on its spot.)
  const tt = timeText(d);
  const dd = `${d.seasonName} ${d.day}`;
  const tw = TW(ctx, tt, serif(8.4));
  const dw = TW(ctx, dd, { size: 6.6, wt: 800 });
  const total = 12 + tw + 14 + dw;
  const lx = x + w / 2 - total / 2;
  const cy = y + h / 2;
  ctx.save();
  ctx.shadowColor = night ? NIGHT.gold : '#ffb020';
  ctx.shadowBlur = hot ? 9 : 6;
  if (night) {
    ctx.beginPath();
    ctx.arc(lx + 4, cy, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3cf';
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(lx + 6.2, cy - 1.3, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = NIGHT.felt2;
    ctx.fill();
  } else {
    sun(ctx, lx + 4, cy, 4.4, '#ffc94a');
    ctx.restore();
  }
  TN(ctx, tt, lx + 12, cy + 3.5, serif(8.4, '#fff3cf'));
  seasonMark(ctx, d.season, lx + 12 + tw + 7, cy, 3.2);
  TN(ctx, dd, lx + 12 + tw + 13, cy + 3.3, { size: 6.6, wt: 800, color: '#e8e0ff' });
  if (hot) {
    ctx.strokeStyle = NIGHT.gold2;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(lx + 12, cy + 6.5);
    ctx.lineTo(lx + total, cy + 6.5);
    ctx.stroke();
  }
  if (hot) {
    const hol = holidayOn(d);
    tooltip(ui, [{ text: dateText(d), bold: true, color: COLORS.ink }, { text: hol ? `Today: ${hol.name}!` : 'Click for the calendar', size: 8, color: hol ? '#c0782a' : COLORS.muted }]);
  }
  if (clicked(ui, x, y, w, h)) state.calendar = !state.calendar;
  if (state.calendar) drawCalendar(ui, state, world, d);
}

// The season's page: six days a row, five rows, today ringed, festivals filled in their colour, the
// garden's festival days starred; hover a day for what's on.
function drawCalendar(ui, state, world, d) {
  const { ctx } = ui;
  const W = 196;
  const H = 154;
  const x = CLOCK_BOX.x + CLOCK_BOX.w / 2 - W / 2;
  const y = CLOCK_BOX.y + CLOCK_BOX.h + 4;
  const s = SEASONS[d.season];
  // (Her pocket calendar: a night felt page, gold stitched, the days as little paper squares.)
  ctx.save();
  ctx.shadowColor = 'rgba(16,10,40,0.5)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  rr(ctx, x, y, W, H, 9);
  ctx.fillStyle = NIGHT.leather;
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, W, H, 9);
  ctx.strokeStyle = NIGHT.seam;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  stitch(ctx, x + 3, y + 3, W - 6, H - 6, 7, NIGHT.gold2, 0.7, [2, 1.8]);
  seasonMark(ctx, d.season, x + 14, y + 13, 4.4);
  T(ctx, `${s.name}, Year ${d.year}`, x + 24, y + 17, serif(10, NIGHT.gold));
  const xh = hover(ui, x + W - 18, y + 4, 16, 16);
  ctx.strokeStyle = xh ? '#fff3cf' : NIGHT.gold;
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + W - 14, y + 9);
  ctx.lineTo(x + W - 8, y + 15);
  ctx.moveTo(x + W - 8, y + 9);
  ctx.lineTo(x + W - 14, y + 15);
  ctx.stroke();
  ctx.lineCap = 'butt';
  if (clicked(ui, x + W - 18, y + 4, 16, 16)) state.calendar = false;
  const cw = 30;
  const ch = 22;
  const gx = x + (W - cw * 6) / 2;
  const gy = y + 26;
  let tip = null;
  for (let i = 0; i < DAYS_PER_SEASON; i++) {
    const day = i + 1;
    const cx = gx + (i % 6) * cw;
    const cy = gy + Math.floor(i / 6) * ch;
    const at = startOf(d.season, day, d.year) + DAY_MS / 2;
    const hol = HOLIDAYS.find((hd) => hd.season === d.season && day >= hd.from && day <= hd.to);
    const gf = gardenFestivalOn(at);
    const today = day === d.day;
    const past = day < d.day;
    rr(ctx, cx + 1, cy + 1, cw - 2, ch - 2, 4);
    ctx.fillStyle = hol ? '#fff0d0' : past ? 'rgba(255,247,226,0.55)' : NIGHT.paper;
    ctx.fill();
    if (today) {
      ctx.save();
      ctx.shadowColor = NIGHT.gold;
      ctx.shadowBlur = 6;
      ctx.strokeStyle = NIGHT.gold;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
    T(ctx, `${day}`, cx + 5, cy + 10, today ? serif(7.6, NIGHT.ink) : { size: 7, wt: 800, color: past ? NIGHT.inkMute : NIGHT.ink });
    if (hol) T(ctx, '♪', cx + cw - 9, cy + 18, { size: 7, wt: 900, color: '#c0782a' });
    if (gf) icon(ctx, 'star', cx + 8, cy + 15, 6, '#ff9ec4');
    if (hover(ui, cx, cy, cw, ch)) tip = [{ text: `${s.name} ${day}`, bold: true, color: COLORS.ink }, ...(hol ? [{ text: hol.name, size: 8, color: '#c0782a' }] : []), ...(gf ? [{ text: `${gf.name} in the Mochi Garden`, size: 8, color: '#d0609a' }] : []), ...(today ? [{ text: 'Today', size: 8, color: COLORS.muted }] : [])];
  }
  // (what's next: the next festival this year)
  const next = HOLIDAYS.map((hd) => ({ hd, in: (hd.season * DAYS_PER_SEASON + hd.from - 1) - d.dayOfYear })).filter((n) => n.in > 0).sort((a, b) => a.in - b.in)[0];
  T(ctx, next ? `Next: ${next.hd.name} in ${next.in} day${next.in > 1 ? 's' : ''}` : 'The New Year Festival opens the next year', x + 10, y + H - 9, { size: 6.8, wt: 700, color: NIGHT.mute, max: W - 20 });
  if (tip) tooltip(ui, tip);
}
