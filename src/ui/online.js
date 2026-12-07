// The Friends page (N, or the friends charm), on her satchel's leather: play with real friends.
// Host a room and share its six-digit code (written on a cream ticket stub), or type a friend's
// code: it strings itself as six number beads on a gold thread, a friendship bracelet, from the
// keyboard or the felt number pad. (The made-up players' friends list went with them, 2026-12-06.)
// In a room it lists everyone as felt rows, where they are and their level (tap one for their
// profile), with Party, Warp and Trade, the invites waiting on you as cream notes, and a way out.

import { COLORS, windowFrame, button, icon, hover, tooltip, clicked } from './kit.js';
import { askTrade, answerTrade, warpTo, warpBlocker, askParty, answerParty, partyBlocker, inParty, askJoinParty, answerJoinParty, joinPartyBlocker, leaderOf } from '../net/together.js';
import { openProfile } from './profile.js';
import { online, hostRoom, joinRoom, leaveRoom, ROOM_MAX } from '../net/online.js';
import { JOBS } from '../data/jobs.js';
import { MAPS } from '../data/maps.js';
import { NIGHT, T, TW, serif, stitch, twinkle, felt, tag, rr } from './night.js';

const W = 330;
const H = 236;

// Words wrapped in any voice: returns the y under the last line.
function wrapT(ctx, str, x, y, width, o, lh) {
  let line = '';
  for (const word of String(str).split(' ')) {
    const t = line ? `${line} ${word}` : word;
    if (TW(ctx, t, o) > width && line) {
      T(ctx, line, x, y, o);
      y += lh;
      line = word;
    } else line = t;
  }
  if (line) {
    T(ctx, line, x, y, o);
    y += lh;
  }
  return y;
}

// The six beads of a code on a gold thread. `code` is what's typed so far; `live` lights the next.
function bracelet(ctx, x, y, w, code, live, time) {
  const step = w / 6;
  ctx.strokeStyle = NIGHT.gold2;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 2);
  ctx.quadraticCurveTo(x + w / 2, y + 7, x + w + 6, y - 2);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.5) / 6;
    const bx = x + step * (i + 0.5);
    const by = y - 2 + 2 * u * (1 - u) * 9 + Math.sin(time * 2 + i) * 0.4;
    const d = code[i];
    if (d) {
      ctx.save();
      ctx.shadowColor = NIGHT.shade;
      ctx.shadowBlur = 3;
      ctx.shadowOffsetY = 1.5;
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fillStyle = ['#d0659f', '#5f8fe0', '#e0a040', '#46b27a', '#9a6ad8', '#e0527f'][i];
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(bx - 3, by - 3.5, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fill();
      T(ctx, d, bx, by + 4.4, serif(12, '#fff7e2', { align: 'center' }));
    } else {
      const on = live && i === code.length;
      ctx.beginPath();
      ctx.arc(bx, by, 9, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fill();
      ctx.save();
      ctx.setLineDash([2, 2]);
      ctx.strokeStyle = on ? NIGHT.gold : 'rgba(185,174,224,0.4)';
      ctx.lineWidth = on ? 1.1 : 0.8;
      if (on) {
        ctx.shadowColor = NIGHT.gold;
        ctx.shadowBlur = 4 + 3 * Math.sin(time * 5);
      }
      ctx.stroke();
      ctx.restore();
    }
  }
}

// A cream note asking something of you (an invite, a trade), with two answers.
function askNote(ui, x, y, w, words, ink, yes, no) {
  const { ctx } = ui;
  tag(ctx, x, y, w, 21);
  T(ctx, words, x + 14, y + 13.5, { size: 7, color: ink, max: w - 98 });
  const a = button(ui, x + w - 80, y + 2.5, 38, 16, yes, { size: 7, primary: true, theme: 'pink' });
  const b = button(ui, x + w - 39, y + 2.5, 34, 16, no, { size: 7 });
  return a ? 'yes' : b ? 'no' : null;
}

export function onlineWindow(ui, state, world) {
  const win = state.windows.online;
  if (!windowFrame(ui, win, W, H, 'Friends', { page: 'night' })) return;
  const { ctx } = ui;
  const t = performance.now() / 1000;
  const x = win.x + 6;
  const w = W - 12;
  let y = win.y + 26;
  win.code ??= '';

  if (online.status === 'connecting') {
    T(ctx, online.host ? 'Opening a room...' : `Looking for room ${online.code}...`, win.x + W / 2, y + 70, serif(11, NIGHT.gold, { align: 'center' }));
    for (let i = 0; i < 5; i++) {
      const a = t * 3 + (i / 5) * Math.PI * 2;
      twinkle(ctx, win.x + W / 2 + Math.cos(a) * 20, y + 100 + Math.sin(a) * 10, 3.2, i % 2 ? NIGHT.pink : NIGHT.gold);
    }
    if (button(ui, win.x + W / 2 - 40, y + 140, 80, 18, 'Cancel', { size: 8 })) leaveRoom(world);
    return;
  }

  if (online.status === 'on') {
    // The room's code on a cream ticket stub, and the way out.
    ctx.save();
    ctx.shadowColor = NIGHT.shade;
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;
    rr(ctx, x, y, 170, 38, 5);
    ctx.fillStyle = NIGHT.paper;
    ctx.fill();
    ctx.restore();
    // (The stub's perforation.)
    ctx.save();
    ctx.setLineDash([1.4, 1.8]);
    ctx.strokeStyle = 'rgba(58,47,110,0.4)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x + 130, y + 4);
    ctx.lineTo(x + 130, y + 34);
    ctx.stroke();
    ctx.restore();
    for (const cy of [y, y + 38]) {
      ctx.beginPath();
      ctx.arc(x + 130, cy, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = NIGHT.leather;
      ctx.fill();
    }
    T(ctx, 'Room code', x + 9, y + 11, { size: 6.2, color: NIGHT.inkMute });
    T(ctx, online.code.split('').join(' '), x + 9, y + 31, serif(16, NIGHT.ink));
    T(ctx, online.host ? 'Host' : 'Guest', x + 150, y + 15, { size: 6.2, color: NIGHT.inkMute, align: 'center' });
    T(ctx, `${online.order.length || 1}/${ROOM_MAX}`, x + 150, y + 29, serif(10, '#c43c78', { align: 'center' }));
    if (button(ui, x + w - 84, y + 10, 84, 19, 'Leave room', { size: 7.5, iconName: 'door' })) leaveRoom(world);
    y += 48;
    const rows = [{ name: world.char.name, level: world.char.level, job: world.char.job, map: world.map.id, me: true }];
    for (const id of online.order) {
      const g = online.ghosts.get(id);
      if (g && id !== online.id) rows.push(g);
    }
    for (const r of rows) {
      const hot = hover(ui, x, y, 150, 21);
      felt(ctx, x, y, w, 21, 6, { fill: r.me ? NIGHT.felt2 : hot ? '#3a3180' : NIGHT.felt, stitchCol: r.me ? NIGHT.gold2 : 'rgba(255,215,122,0.25)' });
      const mate = r.me ? Boolean(online.party) : inParty(r.id);
      icon(ctx, mate ? 'heart' : 'user', x + 11, y + 10.5, 10, r.me ? NIGHT.gold : mate ? NIGHT.pink : '#7fe0b0');
      if (online.party && (r.me ? online.party.leader === online.id : online.party.leader === r.id)) icon(ctx, 'crown', x + 11, y + 2, 7, NIGHT.brass);
      T(ctx, `${r.name}${r.me ? ' (you)' : ''}`, x + 21, y + 9.5, serif(8, r.me ? NIGHT.gold : NIGHT.text, { max: 108 }));
      const where = MAPS[r.map]?.name ?? '';
      const same = r.map === world.map.id;
      T(ctx, `Lv${r.level ?? 1} ${JOBS[r.job]?.short ?? JOBS[r.job]?.name ?? ''}  ·  ${same ? 'here' : where}`, x + 21, y + 17.5, { size: 5.9, color: same ? '#7ff0b8' : NIGHT.mute, max: 120 });
      // Tap a friend (or yourself) for their profile.
      if (clicked(ui, x, y, 150, 21)) openProfile(state, r.me ? { kind: 'self' } : { kind: 'ghost', id: r.id });
      if (hot) tooltip(ui, [{ text: r.me ? 'Your profile' : `${r.name}'s profile`, size: 8 }]);
      // A friend: invite them to your party, warp to them, or trade with them.
      if (!r.me) {
        const bx = x + w - 4;
        // In a party of their own (and you're free): Join asks its leader; otherwise Party invites.
        const theirs = !inParty(r.id) && !online.party && (leaderOf(r.id) !== r.id || online.rosters?.has(r.id));
        if (theirs) {
          const jw = joinPartyBlocker(r);
          if (button(ui, bx - 118, y + 2.5, 36, 16, online.joinAsked === leaderOf(r.id) ? '...' : 'Join', { size: 7, enabled: !jw, theme: 'pink' })) askJoinParty(world, r.id);
          if (hover(ui, bx - 118, y + 2.5, 36, 16)) tooltip(ui, [{ text: jw ?? `Ask to join ${online.ghosts.get(leaderOf(r.id))?.name ?? r.name}'s party`, size: 8 }]);
        } else if (!inParty(r.id)) {
          const pw = partyBlocker(r);
          if (button(ui, bx - 118, y + 2.5, 36, 16, online.partyAsked?.has(r.id) ? '...' : 'Party', { size: 7, enabled: !pw, theme: 'pink' })) askParty(world, r.id);
          if (pw && hover(ui, bx - 118, y + 2.5, 36, 16)) tooltip(ui, [{ text: pw, size: 8 }]);
        }
        const why = warpBlocker(world, r);
        if (!why) {
          if (button(ui, bx - 79, y + 2.5, 38, 16, 'Warp', { size: 7, primary: true, theme: 'sky' })) {
            const no = warpTo(world, r);
            if (no) world.log(no, '#ffb3c6');
            else win.open = false;
          }
          if (hover(ui, bx - 79, y + 2.5, 38, 16)) tooltip(ui, [{ text: `Warp to ${r.name}`, bold: true }, { text: 'Free', size: 8, color: COLORS.muted }]);
        }
        if (!online.trade && button(ui, bx - 38, y + 2.5, 38, 16, 'Trade', { size: 7, enabled: online.tradeAsked !== r.id })) askTrade(world, r.id);
      }
      y += 24;
    }
    // Someone invited you to their party.
    if (online.partyAsk && !online.party) {
      const name = online.ghosts.get(online.partyAsk)?.name ?? 'Someone';
      const a = askNote(ui, x, y, w, `${name} invited you to a party!`, '#c43c78', 'Join', 'No');
      if (a) answerParty(world, a === 'yes');
      y += 25;
    }
    // Someone asked to join your party.
    if (online.joinAsk) {
      const name = online.ghosts.get(online.joinAsk)?.name ?? 'Someone';
      const a = askNote(ui, x, y, w, `${name} asks to join your party!`, '#c43c78', 'Let in', 'No');
      if (a) answerJoinParty(world, a === 'yes');
      y += 25;
    }
    // Someone asked to trade.
    if (online.tradeAsk && !online.trade) {
      const name = online.ghosts.get(online.tradeAsk)?.name ?? 'Someone';
      const a = askNote(ui, x, y, w, `${name} wants to trade!`, NIGHT.ink, 'Yes', 'No');
      if (a) answerTrade(world, a === 'yes');
      y += 25;
    }
    return;
  }

  // Not in a room: host one (left), or join a friend's (right).
  const lw = 128;
  y = wrapT(ctx, 'Play with up to 3 friends. Everyone sees each other, fights the same monsters and shares the EXP. Each of you gets your own loot.', x + 2, y + 10, lw - 4, { size: 6.8, wt: 700, color: NIGHT.mute }, 9.5);
  if (button(ui, x, y + 8, lw, 24, 'Host a room', { primary: true, size: 9, iconName: 'crown' })) {
    win.code = '';
    hostRoom(world);
  }
  twinkle(ctx, x + lw - 6, y + 6, 3, NIGHT.gold);
  // An embroidered heart under it, four little stars round it (up to four of you).
  const hx = x + lw / 2;
  const hy = y + 82;
  const beat = 1 + Math.sin(t * 2.2) * 0.03;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(beat, beat);
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.bezierCurveTo(-26, -2, -16, -22, 0, -9);
  ctx.bezierCurveTo(16, -22, 26, -2, 0, 14);
  ctx.fillStyle = 'rgba(255,143,184,0.14)';
  ctx.fill();
  ctx.setLineDash([2, 1.8]);
  ctx.strokeStyle = NIGHT.pink;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();
  [[-30, -12], [30, -12], [-24, 14], [24, 14]].forEach(([dx, dy], i) => twinkle(ctx, hx + dx, hy + dy + Math.sin(t * 2 + i) * 0.8, 2.8, i % 2 ? NIGHT.gold : '#fff3cf'));
  // A thin gold seam between the halves.
  const sx = x + lw + 12;
  ctx.strokeStyle = NIGHT.gold3;
  ctx.setLineDash([2, 2]);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(sx, win.y + 34);
  ctx.lineTo(sx, win.y + H - 12);
  ctx.stroke();
  ctx.setLineDash([]);
  const rx = sx + 12;
  const rw = win.x + W - 8 - rx;
  let ry = win.y + 38;
  T(ctx, 'Or join with a code', rx, ry, serif(8.5, NIGHT.gold));
  ry += 20;
  // The six digits, typed on the keyboard or on the pad.
  for (const ch of ui.input.typed) {
    if (ch === '\b') win.code = win.code.slice(0, -1);
    else if (/\d/.test(ch) && win.code.length < 6) win.code += ch;
  }
  bracelet(ctx, rx + 4, ry, rw - 8, win.code, true, t);
  ry += 22;
  // A felt number pad: three keys across.
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '\b', '0', 'go'];
  const kw = (rw - 8) / 3;
  const kh = 19;
  keys.forEach((k, i) => {
    const bx = rx + (i % 3) * (kw + 4);
    const by = ry + Math.floor(i / 3) * (kh + 4);
    const label = k === '\b' ? 'Del' : k === 'go' ? 'Join' : k;
    const ok = k !== 'go' || win.code.length === 6;
    if (button(ui, bx, by, kw, kh, label, { size: 8.5, enabled: ok, primary: k === 'go' || /\d/.test(k), theme: k === 'go' ? 'pink' : null })) {
      if (k === '\b') win.code = win.code.slice(0, -1);
      else if (k === 'go') joinRoom(world, win.code);
      else if (win.code.length < 6) win.code += k;
    }
  });
  if (ui.input.pressed?.has('Enter') && win.code.length === 6) joinRoom(world, win.code);
  if (online.error) T(ctx, online.error, rx + rw / 2, win.y + H - 6, { size: 6.8, color: '#ff9cbc', align: 'center', max: rw });
}
