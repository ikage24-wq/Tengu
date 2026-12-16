// A map's moving parts (world/physics.js): bounce blossoms, updrafts of pollen or petals. Drifting
// ledges are drawn with the other ledges (scenery.js), offset by the same clock the physics uses.

import { mix, shade, snap, OUTLINE } from './pixel.js';
import { drawWhirl } from './canyon.js';

const hash = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

// A bounce blossom: a big cushion flower in a rosette of leaves, its centre a round yellow face.
// It sways a little at rest and blinks; stepped on, it dips (eyes squeezed shut, mouth an "o"),
// flings itself up past its rest with a big happy grin and settles back, petals and sparkles
// bursting off it. Lifted and tilted only, never squashed.
function petalPath(ctx, len, w) {
  // A rounded petal from its base (0, 0) out along +x: fat near the tip, a soft notch at the end.
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.25, -w * 0.9, len * 0.75, -w * 1.15, len * 0.96, -w * 0.45);
  ctx.quadraticCurveTo(len * 0.86, 0, len * 0.96, w * 0.45);
  ctx.bezierCurveTo(len * 0.75, w * 1.15, len * 0.25, w * 0.9, 0, 0);
  ctx.closePath();
}
function blossom(ctx, x, y, time, since, wx = x) {
  const k = since < 0.9 ? since : 9;
  // Dip, fling, settle (a damped spring).
  const fling = k < 0.08 ? -k / 0.08 : k < 9 ? Math.exp(-(k - 0.08) * 6) * Math.cos((k - 0.08) * 22) : 0;
  const lift = 15 + fling * 8;
  const sway = Math.sin(time * 1.8 + wx) * 0.05;
  const PINK = '#ff9ec7';
  const DEEP = '#e8609a';
  const INKY = '#b24a84';
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  // A soft shadow on the ground.
  ctx.fillStyle = 'rgba(90,40,80,0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 1, 26, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // The rosette of leaves round the foot.
  for (const [a, len, c] of [[-2.95, 24, '#5fb868'], [-0.19, 24, '#5fb868'], [-2.55, 18, '#7fd07a'], [-0.59, 18, '#7fd07a']]) {
    ctx.save();
    ctx.translate(0, -1);
    ctx.rotate(a + sway * 0.5);
    ctx.scale(1, 0.62);
    petalPath(ctx, len, 6);
    ctx.fillStyle = c;
    ctx.fill();
    ctx.strokeStyle = '#2f7a4a';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(220,255,200,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(3, 0);
    ctx.lineTo(len * 0.8, 0);
    ctx.stroke();
    ctx.restore();
  }
  // The stem, tapered, lit on its left.
  const tx = sway * 16;
  ctx.fillStyle = '#5fae5f';
  ctx.strokeStyle = '#2f7a4a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-3.2, 0);
  ctx.quadraticCurveTo(-2.6 + tx * 0.5, -lift * 0.5, -2 + tx, -lift);
  ctx.lineTo(2 + tx, -lift);
  ctx.quadraticCurveTo(2.6 + tx * 0.5, -lift * 0.5, 3.2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(200,255,190,0.7)';
  ctx.beginPath();
  ctx.moveTo(-1.6, -1);
  ctx.quadraticCurveTo(-1.2 + tx * 0.5, -lift * 0.5, -0.8 + tx, -lift + 1);
  ctx.stroke();
  ctx.translate(tx, -lift);
  ctx.rotate(sway);
  // The pad, seen from the side: a back ring of petals (deeper, behind) and a front ring.
  const ring = (n, len, w, flat, off, base, tip) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + off;
      ctx.save();
      ctx.scale(1, flat);
      ctx.rotate(a);
      petalPath(ctx, len, w);
      const g = ctx.createLinearGradient(0, 0, len, 0);
      g.addColorStop(0, base);
      g.addColorStop(1, tip);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = INKY;
      ctx.lineWidth = 1.2 / flat;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,248,0.75)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(len * 0.35, 0);
      ctx.lineTo(len * 0.8, 0);
      ctx.stroke();
      ctx.restore();
    }
  };
  // Back petals point up and away (drawn first), front ones toward you and down.
  ctx.save();
  ctx.translate(0, -2);
  ring(7, 22, 7.5, 0.45, 0.2, '#d872aa', '#ffb8d8');
  ctx.restore();
  ctx.save();
  ctx.translate(0, 1);
  // Only the lower half of the front ring, so the face sits in front of the back row.
  ctx.beginPath();
  ctx.rect(-30, -1, 60, 20);
  ctx.clip();
  ring(8, 22, 8, 0.42, 0, DEEP, '#ffe0ee');
  ctx.restore();
  // The centre: a round yellow cushion, lit top left, with a ring of seeds and a face.
  const cy = -4;
  const g = ctx.createRadialGradient(-3, cy - 4, 1, 0, cy, 10);
  g.addColorStop(0, '#fff6b8');
  g.addColorStop(0.6, '#ffd95a');
  g.addColorStop(1, '#f0a83a');
  ctx.fillStyle = g;
  ctx.strokeStyle = '#a8642a';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(0, cy, 8, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(200,120,40,0.55)';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 6.3, cy + Math.sin(a) * 4.6, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(-3.4, cy - 3, 2.2, 1.1, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // The face: dips squeeze it, flings make it grin, otherwise it smiles and blinks.
  const dip = k < 0.1;
  const glee = !dip && k < 0.9;
  const blink = ((time * 0.3 + hash(wx) * 5) % 1) < 0.04;
  ctx.strokeStyle = OUTLINE;
  ctx.fillStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    const ex = s * 2.9;
    const ey = cy - 0.6;
    ctx.beginPath();
    if (dip) {
      ctx.moveTo(ex - s * 1.2, ey - 1.1);
      ctx.lineTo(ex + s * 0.6, ey);
      ctx.lineTo(ex - s * 1.2, ey + 1.1);
      ctx.stroke();
    } else if (glee || blink) {
      ctx.arc(ex, ey + (glee ? 0.8 : -0.2), 1.3, glee ? Math.PI * 1.1 : Math.PI * 0.15, glee ? Math.PI * 1.9 : Math.PI * 0.85);
      ctx.stroke();
    } else {
      ctx.ellipse(ex, ey, 1.05, 1.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 0.35, ey - 0.5, 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = OUTLINE;
    }
    ctx.fillStyle = 'rgba(255,130,160,0.7)';
    ctx.beginPath();
    ctx.ellipse(s * 5, cy + 1.5, 1.4, 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = OUTLINE;
  }
  ctx.beginPath();
  if (dip) ctx.ellipse(0, cy + 2.2, 0.9, 1.1, 0, 0, Math.PI * 2), ctx.fill();
  else if (glee) {
    ctx.moveTo(-2, cy + 1.4);
    ctx.quadraticCurveTo(0, cy + 4.6, 2, cy + 1.4);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.arc(0, cy + 1.2, 1.2, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
  ctx.restore();
  // A burst of petals and sparkles flying up off it.
  if (since < 0.9) {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (hash(i + 3) - 0.5) * 2;
      const v = 50 + hash(i + 9) * 60;
      const px = x + Math.cos(a) * v * since;
      const py = y - lift + Math.sin(a) * v * since + 70 * since * since;
      ctx.globalAlpha = 1 - since / 0.9;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(time * 5 + i);
      if (i % 4 === 3) {
        ctx.fillStyle = '#fff6c8';
        ctx.beginPath();
        for (let j = 0; j < 8; j++) {
          const r = j % 2 ? 0.9 : 3.2;
          ctx.lineTo(Math.cos((j * Math.PI) / 4) * r, Math.sin((j * Math.PI) / 4) * r);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        petalPath(ctx, 6, 2.2);
        ctx.fillStyle = i % 3 ? PINK : '#ffd2e6';
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}

// A hay bale bounce: a round golden bale tied with twine. Stepped on, it dips and springs back,
// straw flying off it.
// A big old kettle lid lying on a mossy stone: stepped on, it clanks down, then pops you up and
// rattles, a puff of steam escaping under it (the Tea Terraces' Upper Rows).
function kettleLid(ctx, x, y, time, since) {
  const k = since < 0.9 ? since : 9;
  const pop = k < 0.08 ? -k / 0.08 : k < 9 ? Math.exp(-(k - 0.08) * 5) * Math.sin((k - 0.08) * 24) : 0;
  ctx.save();
  ctx.fillStyle = '#8fa080';
  ctx.beginPath();
  ctx.ellipse(x, y - 2, 13, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  const ly = y - 6 - pop * 5;
  ctx.fillStyle = '#4a5262';
  ctx.strokeStyle = '#2a2f3a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(x, ly, 11, 3.6, pop * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6a7486';
  ctx.beginPath();
  ctx.ellipse(x - 3, ly - 1, 5, 1.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a2f3a';
  ctx.beginPath();
  ctx.ellipse(x, ly - 3.4, 2.4, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Steam escaping under it after a bounce.
  if (k < 0.9) {
    ctx.strokeStyle = '#ffffff';
    for (let i = 0; i < 2; i++) {
      ctx.globalAlpha = (1 - k / 0.9) * 0.8;
      ctx.beginPath();
      ctx.arc(x + (i ? 8 : -8), ly - 4 - k * 14, 2 + k * 4, 0.2, Math.PI * 1.5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function hay(ctx, x, y, since, time = 0, wx = x) {
  // (Remade 2026-11-11, Clover Hills' art pass: a cute round bale with a face that dips and
  // springs back, lifted and tilted only, never squashed.)
  const k = since < 0.9 ? since : 9;
  const fling = k < 0.08 ? -k / 0.08 : k < 9 ? Math.exp(-(k - 0.08) * 6) * Math.cos((k - 0.08) * 22) : 0;
  const lift = Math.max(-2.5, fling * 4);
  const tilt = Math.sin(time * 1.3 + wx) * 0.02 + (k < 9 ? fling * 0.05 : 0);
  ctx.save();
  ctx.fillStyle = 'rgba(90,60,40,0.16)';
  ctx.beginPath();
  ctx.ellipse(x, y + 0.5, 17, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(x, y - lift);
  ctx.rotate(tilt);
  const body = () => {
    ctx.beginPath();
    ctx.roundRect(-16, -21, 32, 21, 8);
  };
  ctx.lineJoin = 'round';
  const g = ctx.createLinearGradient(0, -21, 0, 0);
  g.addColorStop(0, '#ffe08a');
  g.addColorStop(1, '#e8b860');
  ctx.fillStyle = g;
  body();
  ctx.fill();
  ctx.strokeStyle = '#a8784a';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  // Straw texture: short strokes, lighter on top.
  ctx.save();
  body();
  ctx.clip();
  ctx.strokeStyle = 'rgba(200,140,60,0.55)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 14; i++) {
    const sx = -14 + ((i * 7.3) % 28);
    const sy = -18 + ((i * 5.1) % 16);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 3, sy + 1);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(-12, -19, 18, 2.4);
  ctx.restore();
  // The twine bands.
  ctx.strokeStyle = '#b07a4c';
  ctx.lineWidth = 1.6;
  for (const dx of [-10, 10]) {
    ctx.beginPath();
    ctx.moveTo(dx, -20.5);
    ctx.lineTo(dx, -0.5);
    ctx.stroke();
  }
  // Tufts of straw on top.
  ctx.fillStyle = '#ffe08a';
  ctx.strokeStyle = '#a8784a';
  ctx.lineWidth = 0.8;
  for (const [dx, h] of [[-4, 4], [2, 5], [6, 3]]) {
    ctx.beginPath();
    ctx.moveTo(dx - 1.6, -20);
    ctx.lineTo(dx + 0.4, -20 - h);
    ctx.lineTo(dx + 1.6, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // The face: dips squeeze it, flings make it grin, otherwise it smiles and blinks.
  const dip = k < 0.1;
  const glee = !dip && k < 0.9;
  const blink = ((time * 0.3 + Math.abs(Math.sin(wx * 12.9)) * 5) % 1) < 0.04;
  const cy = -10;
  ctx.strokeStyle = '#3a2d4f';
  ctx.fillStyle = '#3a2d4f';
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  for (const sd of [-1, 1]) {
    const ex = sd * 3.6;
    ctx.beginPath();
    if (dip) {
      ctx.moveTo(ex - sd * 1.2, cy - 1.1);
      ctx.lineTo(ex + sd * 0.6, cy);
      ctx.lineTo(ex - sd * 1.2, cy + 1.1);
      ctx.stroke();
    } else if (glee || blink) {
      ctx.arc(ex, cy + (glee ? 0.8 : -0.2), 1.3, glee ? Math.PI * 1.1 : Math.PI * 0.15, glee ? Math.PI * 1.9 : Math.PI * 0.85);
      ctx.stroke();
    } else {
      ctx.ellipse(ex, cy, 1.05, 1.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 0.35, cy - 0.5, 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2d4f';
    }
    ctx.fillStyle = 'rgba(255,130,150,0.65)';
    ctx.beginPath();
    ctx.ellipse(sd * 6.2, cy + 2.2, 1.6, 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2d4f';
  }
  ctx.beginPath();
  if (dip) {
    ctx.ellipse(0, cy + 3, 0.9, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (glee) {
    ctx.moveTo(-2, cy + 2.2);
    ctx.quadraticCurveTo(0, cy + 5.4, 2, cy + 2.2);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.arc(0, cy + 2, 1.2, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
  ctx.restore();
  // Straw flying up off it.
  if (since < 0.9) {
    ctx.save();
    ctx.fillStyle = '#f6dc98';
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (((i * 0.37) % 1) - 0.5) * 2;
      ctx.globalAlpha = 1 - since / 0.9;
      ctx.save();
      ctx.translate(x + Math.cos(a) * 60 * since, y - 20 + Math.sin(a) * 60 * since + 50 * since * since);
      ctx.rotate(i + since * 6);
      ctx.fillRect(-2, -0.5, 4, 1);
      ctx.restore();
    }
    ctx.restore();
  }
}

// An air vent on the mesa: a crack in the rock breathing little swirls of wind; stepped on, it
// bursts in a puff of air.
function vent(ctx, x, y, time, since) {
  ctx.save();
  ctx.fillStyle = '#a8724a';
  ctx.beginPath();
  ctx.ellipse(x, y - 1, 9, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a2a';
  ctx.beginPath();
  ctx.ellipse(x, y - 1.2, 6, 1.2, 0, 0, Math.PI * 2);
  ctx.fill();
  const k = since < 0.6 ? 1 - since / 0.6 : 0;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const u = (time * 0.9 + i / 3) % 1;
    ctx.globalAlpha = 0.6 * Math.sin(u * Math.PI) * (1 - k) + k;
    const h = 6 + u * 16 + k * 20;
    ctx.beginPath();
    ctx.arc(x + Math.sin(u * 6 + i) * 3, y - h, 2 + u * 2 + k * 3, 0.2, Math.PI * 1.5);
    ctx.stroke();
  }
  ctx.restore();
}

// A bouncy mushroom: a plump red cap with cream spots on a chubby stem with a face; stepped on,
// it dips, springs up past its rest and wobbles back (lifted and tilted, never squashed), spores
// puffing off it.
// A giant clam on your island's beach: it breathes slowly, its lid ajar; stepped on, it snaps
// down, flings itself open and settles back, a pearl winking inside and droplets flying.
function clam(ctx, x, y, time, since, wx) {
  const k = since < 1 ? since : 9;
  const fling = k < 0.07 ? -k / 0.07 : k < 9 ? Math.exp(-(k - 0.07) * 5) * Math.cos((k - 0.07) * 18) : 0;
  const breathe = Math.sin(time * 1.1 + wx) * 0.04;
  const open = Math.max(-0.05, 0.22 + breathe + fling * 0.5);
  const shell = (a, top) => {
    ctx.save();
    ctx.translate(x - 13, y - 5);
    ctx.rotate(-a);
    ctx.fillStyle = top ? '#ffd2e0' : '#ffc2d4';
    ctx.strokeStyle = '#c8708e';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(13, 0, 15, top ? 8 : 6, 0, top ? Math.PI : 0, top ? Math.PI * 2 : Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#e8a0b8';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(13, 0);
      ctx.lineTo(13 + i * 5.5, top ? -7 : 5);
      ctx.stroke();
    }
    ctx.restore();
  };
  shell(0, false);
  // The pearl inside, catching the light.
  const tw = 0.6 + 0.4 * Math.sin(time * 2.3 + wx);
  ctx.fillStyle = '#fffaf2';
  ctx.beginPath();
  ctx.arc(x, y - 6, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255,255,255,${tw})`;
  ctx.fillRect(x - 1.6, y - 8, 1.4, 1.4);
  shell(open, true);
  if (since < 0.8) {
    ctx.fillStyle = '#c8f4ff';
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.4;
      const d = 6 + since * 60;
      ctx.globalAlpha = 1 - since / 0.8;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * d, y - 8 + Math.sin(a) * d + since * since * 60, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function shroom(ctx, x, y, time, since, wx) {
  // (Remade 2026-11-12, Mossy Woods' pass, like the hay bale: a plump cute mushroom with a face that
  // dips and springs back, lifted and tilted only, never squashed.)
  const k = since < 0.9 ? since : 9;
  const fling = k < 0.08 ? -k / 0.08 : k < 9 ? Math.exp(-(k - 0.08) * 6) * Math.cos((k - 0.08) * 22) : 0;
  const lift = Math.max(-2.5, fling * 4);
  const tilt = Math.sin(time * 1.2 + wx) * 0.025 + (k < 9 ? fling * 0.05 : 0);
  ctx.save();
  // Its shadow on the ground.
  ctx.fillStyle = 'rgba(70,50,40,0.16)';
  ctx.beginPath();
  ctx.ellipse(x, y + 0.5, 15, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(x, y - lift);
  ctx.rotate(tilt);
  ctx.lineJoin = 'round';
  // The stem: chubby, cream, a little skirt round it under the cap.
  ctx.fillStyle = '#fff4e4';
  ctx.strokeStyle = '#c8a888';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-6.5, 0);
  ctx.quadraticCurveTo(-7.5, -6, -5.5, -12);
  ctx.lineTo(5.5, -12);
  ctx.quadraticCurveTo(7.5, -6, 6.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(232,206,180,0.7)';
  ctx.fillRect(2.5, -11, 2.4, 10);
  ctx.fillStyle = '#ffeedd';
  ctx.beginPath();
  ctx.ellipse(0, -11.5, 7.5, 2.2, 0, 0, Math.PI);
  ctx.fill();
  ctx.stroke();
  // The cap: a plump dome, a soft shine, cream spots, the gills peeking under its rim.
  ctx.fillStyle = '#f6dcc4';
  ctx.beginPath();
  ctx.ellipse(0, -13, 14, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createLinearGradient(0, -30, 0, -13);
  g.addColorStop(0, '#ff8a86');
  g.addColorStop(1, '#e8545c');
  ctx.fillStyle = g;
  ctx.strokeStyle = '#a83a46';
  ctx.beginPath();
  ctx.moveTo(-16, -13);
  ctx.bezierCurveTo(-16, -27, 16, -27, 16, -13);
  ctx.quadraticCurveTo(0, -10.5, -16, -13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(-6, -22, 5, 2, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff4e4';
  for (const [dx, dy, r] of [[-9, -17, 2.2], [1, -22.5, 2.6], [9, -18, 2], [3, -16, 1.3], [-3.5, -19.5, 1.1]]) {
    ctx.beginPath();
    ctx.ellipse(dx, dy, r, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The face on the stem: dips squeeze its eyes shut, flings make it grin, else it smiles and blinks.
  const dip = k < 0.1;
  const glee = !dip && k < 0.9;
  const blink = ((time * 0.3 + Math.abs(Math.sin(wx * 7.3)) * 5) % 1) < 0.04;
  const cy = -6;
  ctx.strokeStyle = '#3a2d4f';
  ctx.fillStyle = '#3a2d4f';
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  for (const sd of [-1, 1]) {
    const ex = sd * 2.6;
    ctx.beginPath();
    if (dip) {
      ctx.moveTo(ex - sd * 1, cy - 1);
      ctx.lineTo(ex + sd * 0.5, cy);
      ctx.lineTo(ex - sd * 1, cy + 1);
      ctx.stroke();
    } else if (glee || blink) {
      ctx.arc(ex, cy + 0.6, 1.1, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.ellipse(ex, cy, 0.9, 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ex - 0.6, cy - 0.9, 0.6, 0.6);
      ctx.fillStyle = '#3a2d4f';
    }
  }
  ctx.fillStyle = 'rgba(255,140,170,0.55)';
  for (const sd of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(sd * 4.4, cy + 2.2, 1.4, 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  if (glee) {
    ctx.fillStyle = '#c84a60';
    ctx.ellipse(0, cy + 2.6, 1.4, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.arc(0, cy + 1.6, 1.1, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  ctx.restore();
  // A puff of spores off the cap when it flings you.
  if (since < 0.9) {
    ctx.fillStyle = '#e6ffd8';
    for (let i = 0; i < 6; i++) {
      ctx.globalAlpha = (1 - since / 0.9) * 0.9;
      ctx.beginPath();
      ctx.arc(x + (i - 2.5) * 5 + Math.sin(i * 3) * 4 * since, y - 26 - since * 30 - (i % 2) * 4, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

// An updraft: motes rising in a slow spiral, with a faint column of light. Pollen is warm gold
// dust off the hive; petals are cherry blossom caught in a whirl round the tree.
const DRAFTS = {
  foxfire: { glow: '#9fd0ff', bits: ['#8fbcff', '#eef6ff', '#ff9ec7'], count: 20, speed: 75, size: 2.2, petal: true },
  wisplight: { glow: '#c8d8ff', bits: ['#ffffff', '#bfe6ff', '#d8c8ff'], count: 20, speed: 70, size: 1.8, petal: false },
  mist: { glow: '#d8f4ff', bits: ['#ffffff', '#cfeeff', '#a8dcff'], count: 24, speed: 80, size: 2, petal: false },
  spores: { glow: '#c8ffd0', bits: ['#9fffb0', '#e6ffd0', '#bfe6ff'], count: 22, speed: 60, size: 1.6, petal: false },
  gust: { glow: '#e8f4ff', bits: ['#ffffff', '#d8ecff', '#f0e0c8'], count: 22, speed: 120, size: 1.8, petal: true },
  chaff: { glow: '#ffe6b0', bits: ['#e8c070', '#f6dc98', '#fff2c8'], count: 20, speed: 75, size: 2.2, petal: true },
  pollen: { glow: '#ffd970', bits: ['#ffc83a', '#ffdc6e', '#fff2b8'], count: 24, speed: 70, size: 2, petal: false },
  bubbles: { glow: '#bfeeff', bits: ['#ffffff', '#dff6ff', '#9fe0ff'], count: 22, speed: 90, size: 2.2, petal: false },
  petals: { glow: '#ffd2e6', bits: ['#ff9ec7', '#ffc2dc', '#ffffff'], count: 18, speed: 85, size: 2.4, petal: true },
};
function updraft(ctx, u, cam, time) {
  const d = DRAFTS[u.kind] ?? DRAFTS.pollen;
  const x = u.x - cam.x;
  const top = u.top - 30 - cam.y;
  const bottom = u.bottom - cam.y;
  const h = bottom - top;
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, `${d.glow}00`);
  g.addColorStop(0.5, `${d.glow}40`);
  g.addColorStop(1, `${d.glow}66`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, (top + bottom) / 2, u.w / 2 + 4, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < d.count; i++) {
    const p = (time * d.speed / h + hash(i)) % 1;
    const a = time * 2.4 + i * 2.1;
    const r = (u.w / 2) * (0.35 + 0.65 * hash(i + 20)) * (0.6 + 0.4 * Math.sin(p * Math.PI));
    const px = snap(x + Math.cos(a) * r);
    const py = snap(bottom - p * h);
    ctx.globalAlpha = Math.min(1, p * 5, (1 - p) * 4) * (Math.sin(a) > -0.3 ? 1 : 0.5);
    ctx.fillStyle = d.bits[i % d.bits.length];
    ctx.beginPath();
    if (d.petal) ctx.ellipse(px, py, d.size, d.size * 0.55, a, 0, Math.PI * 2);
    else ctx.arc(px, py, d.size * (0.7 + 0.5 * hash(i + 5)), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // A soft ring where the air starts, so you can find it.
  ctx.strokeStyle = `${d.glow}aa`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(x, bottom - 1, u.w / 2, 3, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = OUTLINE + '00';
}

// A funhouse springboard: a striped pad on a coil that squashes flat and boings up when it fires.
function springboard(ctx, x, y, since) {
  const pop = since < 0.12 ? -1 : since < 0.5 ? Math.sin(((since - 0.12) / 0.38) * Math.PI * 3) * (1 - (since - 0.12) / 0.38) : 0;
  const h = 8 + pop * 6;
  ctx.strokeStyle = '#a8b4d8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let k = 0; k <= 6; k++) ctx.lineTo(x + (k % 2 ? 6 : -6), y - (k / 6) * h);
  ctx.stroke();
  ctx.fillStyle = '#ff7aa8';
  ctx.beginPath();
  ctx.roundRect(x - 12, y - h - 4, 24, 5, 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let k = 0; k < 3; k++) ctx.fillRect(x - 9 + k * 8, y - h - 4, 3, 5);
}

export function drawMovers(ctx, map, cam, width, height, time) {
  for (const u of map.updrafts ?? []) {
    if (u.x + u.w < cam.x - 20 || u.x - u.w > cam.x + width + 20 || u.bottom < cam.y - 20 || u.top - 40 > cam.y + height) continue;
    // (the Glade's upward flower breathes its own whispers: render/hushbell/)
    if (u.kind === 'whisper') continue;
    // (and Petal Meadow's hive its own warm air: render/petalmeadow/)
    if (u.kind === 'hivewarm') continue;
    // (and Windy Canyon's horn its own puff: render/stonewind/)
    if (u.kind === 'bellows') continue;
    // (and the Tea Terraces' hot pool its steam: render/teaterraces/)
    if (u.kind === 'steam') continue;
    // (and the Crystal Cave's warm draught its own glitter: render/crystalcave/)
    if (u.kind === 'draught') continue;
    // (and Serpent Springs' leaky valve its own steam: render/serpentsprings/)
    if (u.kind === 'boiler') continue;
    // (and the Mochi Garden's falls their own spray: render/skygarden/)
    if (u.kind === 'spray') continue;
    // (and the Sky Garden's skyward gusts their own streaks: render/bottlegarden/)
    if (u.kind === 'skyward') continue;
    // (and the Fox Shrine Path's foxfire its own flames: render/ninegates/)
    if (u.kind === 'foxfire' && map.look?.painted === 'ninegates') continue;
    // (and the Bramble Tunnels' spore pools their own spores: render/brambletunnels/)
    // (and the Root Gate her warm breath: render/rootgate/)
    if (u.kind === 'spores' && (map.id === 'hollow3' || map.id === 'hollow5')) continue;
    if (u.kind === 'whirl') drawWhirl(ctx, u, cam, time);
    else updraft(ctx, u, cam, time);
  }
  for (const s of map.springs ?? []) {
    const x = s.x - cam.x;
    if (x < -30 || x > width + 30) continue;
    // (A bounce "in the future", when the map's clock started again after it fired, counts as long
    // past: worked out backwards it turned the pads inside out, a mushroom's cap to a negative size.)
    const ago = s.firedAt == null ? 9 : (map.clock ?? 0) - s.firedAt;
    const since = ago < 0 ? 9 : ago;
    // (the Tea Terraces' kettle lid paints itself: render/teaterraces/)
    if (s.kind === 'lid') continue;
    // (and the Mochi Garden's net its own bounce: render/skygarden/)
    if (s.kind === 'net') continue;
    // (and Dawnlight Beach's heap of fluff its own: render/dawnbeach/)
    if (s.kind === 'painted') continue;
    if (s.kind === 'hay') hay(ctx, snap(x), snap(s.y - cam.y), since, time, s.x);
    else if (s.kind === 'gust') vent(ctx, snap(x), snap(s.y - cam.y), time, since);
    else if (s.kind === 'spring') springboard(ctx, snap(x), snap(s.y - cam.y), since);
    else if (s.kind === 'shroom') shroom(ctx, snap(x), snap(s.y - cam.y), time, since, s.x);
    else if (s.kind === 'clam') clam(ctx, snap(x), snap(s.y - cam.y), time, since, s.x);
    else if (s.kind === 'kettle') kettleLid(ctx, snap(x), snap(s.y - cam.y), time, since);
    else blossom(ctx, snap(x), snap(s.y - cam.y), time, since, s.x);
  }
}
