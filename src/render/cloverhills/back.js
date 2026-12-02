// Clover Hills' far view (index.js drawCloverBack; layout.js BACK lists it for the checks): never a flat sky over a band
// of hills (the recipe's 4a). Four painted layers at their own depths, each with life:
//   far      soft blue hills; Petal Meadow's giant flower nodding to the west; the harbour lighthouse to the east, its
//            beam turning at dusk
//   fields   patchwork fields sewn with hedgerows, a windmill turning, farmhouses with chimney smoke, lit at dusk
//   orchards nearer green hills with round orchard trees breathing, apples dropping, washing flapping on a line
//   band     the tall grass and sunflowers just behind the field, swaying, the sunflowers nodding asleep (the farm
//            overslept)
import { TAU, cr, poly, ell, lin, rgba, piece, drawPiece } from '../bossart/kit.js';
import { OUT, GRASS, PETAL, rng, rect } from '../sproutvillage/ground.js';
import { RED, CREAM, THATCH } from '../sproutvillage/buildings.js';

const LAYERS = { far: 0.05, fields: 0.12, orchards: 0.22, band: 0.4 };
const BOTTOM = 820;
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// heights of each layer's land (in the far view's own frame: the field's top sits at about 700)
const farY = (x) => 520 - Math.max(0, Math.sin(x * 0.006 + 0.5)) * 50 - Math.sin(x * 0.017) * 10;
const fieldY = (x) => 590 + Math.sin(x * 0.005 + 0.4) * 18 + Math.sin(x * 0.015) * 6;
const orchY = (x) => 640 + Math.sin(x * 0.008 + 2) * 16 + Math.sin(x * 0.023) * 5;
const hillPath = (fn, x0, x1, step = 8) => {
  const pts = [[x0, BOTTOM]];
  for (let x = x0; x <= x1; x += step) pts.push([x, fn(x)]);
  pts.push([x1, BOTTOM]);
  return poly(pts);
};
let SPAN = { far: 1300, fields: 1500, orchards: 1700 };

function farPiece() {
  const span = SPAN.far;
  return piece(`ch:back:far:${span}`, [0, 380, span, BOTTOM], (P) => {
    // two rows of rolling ridges, the far one bluer, each sewn with hedgerow lines and dotted with copses
    const back = hillPath((x) => farY(x) - 26 + Math.sin(x * 0.011 + 2) * 12, 0, span, 6);
    P.detail(back, lin(0, 420, 0, 600, [[0, '#c4dcf0'], [1, '#b4d4e4']]));
    for (let x = 30; x < span; x += 60 + ((x * 13) % 40)) P.detail(ell(x, farY(x) - 26 + Math.sin(x * 0.011 + 2) * 12 + 6, 14, 7), 'rgba(150,190,210,0.6)');
    const land = hillPath(farY, 0, span, 6);
    P.detail(land, lin(0, 440, 0, 620, [[0, '#cde8d0'], [0.5, '#b8dcc0'], [1, '#c4e4c8']]));
    for (let k = 1; k < 5; k++) {
      const pts = [];
      for (let x = 0; x <= span; x += 24) pts.push([x, farY(x) + k * 22 + Math.sin(x * 0.02 + k) * 5]);
      P.band(land, pts, 2.2, rgba('#8cbc94', 0.45));
    }
    for (let x = 50; x < span; x += 90 + ((x * 7) % 50)) for (let i = 0; i < 3; i++) P.detail(ell(x + i * 9, farY(x) + 14 + (i % 2) * 4, 9, 7), i % 2 ? '#9ccaa0' : '#8cc094');
    // a distant village: a church spire and a few roofs on the ridge
    const vx = span * 0.48;
    const vy = farY(vx);
    for (const [dx, c] of [[-30, '#e8b0a8'], [-12, '#f0d0a0'], [10, '#e8b0a8'], [26, '#f0d0a0']]) {
      P.detail(rect(vx + dx - 6, vy - 8, 12, 9), '#f4ece4');
      P.detail(poly([[vx + dx - 8, vy - 7], [vx + dx, vy - 14], [vx + dx + 8, vy - 7]]), c);
    }
    P.detail(rect(vx - 2, vy - 34, 5, 26), '#f4ece4');
    P.detail(poly([[vx - 4, vy - 33], [vx + 0.5, vy - 48], [vx + 5, vy - 33]]), '#a8b8d8');
    // Petal Meadow's giant flower far to the west, nodding asleep on its stake
    const fx = 120;
    const fy = farY(fx);
    P.stroke(cr([[fx, fy], [fx - 3, fy - 40], [fx + 6, fy - 72]], false, 4), '#8fcf8a', 3);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      P.detail(ell(fx + 14 + Math.cos(a) * 8, fy - 70 + Math.sin(a) * 6, 7, 4.4, a), PETAL[2]);
    }
    P.detail(ell(fx + 14, fy - 70, 4.4, 4.4), '#ffe27a');
    P.stroke([[fx - 8, fy], [fx - 4, fy - 46]], '#c8a070', 1.4);
    // the harbour lighthouse on the eastern hills
    const lx = span - 160;
    const ly = farY(lx);
    P.detail(rect(lx - 6, ly - 70, 12, 70), '#fff6ee');
    for (let k = 0; k < 3; k++) P.detail(rect(lx - 6, ly - 62 + k * 20, 12, 6), RED[2]);
    P.detail(rect(lx - 8, ly - 80, 16, 10), '#ffd86a');
    P.detail(poly([[lx - 9, ly - 80], [lx, ly - 90], [lx + 9, ly - 80]]), RED[3]);
  }, { out: OUT, lw: 0 });
}
const FARMS = (span) => [span * 0.2, span * 0.55, span * 0.82];
const MILL = (span) => span * 0.38;
function fieldsPiece() {
  const span = SPAN.fields;
  return piece(`ch:back:fields:${span}`, [0, 470, span, BOTTOM], (P) => {
    const r = rng(23);
    const land = hillPath(fieldY, 0, span, 6);
    P.detail(land, lin(0, 560, 0, 700, [[0, '#c4e8a8'], [1, '#a8d890']]));
    // the patchwork: strips of crops in their colours, sewn with hedgerows
    const cols = ['#dcf0a8', '#f4e4a4', '#b8e2a0', '#ecd4ac', '#cce8b4', '#f8dcc8'];
    for (let i = 0, x = 0; x < span; i++) {
      const w = 90 + r() * 70;
      const y0 = fieldY(x);
      const y1 = fieldY(x + w);
      const patch = poly([[x, y0 + 2], [x + w, y1 + 2], [x + w + 14, y1 + 60], [x - 10, y0 + 60]]);
      P.detail(patch, cols[i % cols.length], { clip: land });
      for (let k = 1; k < 4; k++) P.stroke([[x + 4, y0 + 4 + k * 13], [x + w, y1 + 4 + k * 13]], rgba('#7aa060', 0.18), 1.6, { clip: land });
      for (let k = 0; k < 6; k++) P.detail(ell(x + (k / 6) * w, lerpY(y0, y1, k / 6) + 1, 6, 4), '#86c07a', { clip: land });
      x += w;
    }
    // farmhouses: cream walls, thatched and red roofs (their smoke and lit windows are drawn live)
    for (const [k, fx] of FARMS(span).entries()) {
      const fy = fieldY(fx);
      P.detail(rect(fx - 14, fy - 16, 28, 16), CREAM.base);
      P.detail(poly([[fx - 18, fy - 14], [fx, fy - 30], [fx + 18, fy - 14]]), k % 2 ? RED[2] : THATCH[2]);
      P.detail(rect(fx + 6, fy - 30, 4, 10), CREAM.sh);
      P.detail(rect(fx - 4, fy - 10, 6, 6), '#a8c8e0');
    }
    // the windmill's tower (its sails turn, drawn live)
    const mx = MILL(span);
    const my = fieldY(mx);
    P.detail(poly([[mx - 10, my], [mx - 6, my - 50], [mx + 6, my - 50], [mx + 10, my]]), CREAM.base);
    P.detail(poly([[mx - 8, my - 48], [mx, my - 60], [mx + 8, my - 48]]), RED[2]);
  }, { out: OUT, lw: 0 });
}
const lerpY = (a, b, u) => a + (b - a) * u;
const TREES = (span) => Array.from({ length: Math.floor(span / 70) }, (_, i) => 30 + i * 70 + ((i * 37) % 23));
function orchardsPiece() {
  const span = SPAN.orchards;
  return piece(`ch:back:orch:${span}`, [0, 560, span, BOTTOM], (P) => {
    const land = hillPath(orchY, 0, span, 6);
    P.detail(land, lin(0, 620, 0, 760, [[0, '#a8dc90'], [1, '#8cc87c']]));
    // a lane winding along the hills, the washing line's posts (the washing is drawn live)
    const lane = [];
    for (let x = 0; x <= span; x += 20) lane.push([x, orchY(x) + 22 + Math.sin(x * 0.01) * 4]);
    P.band(land, lane, 6, rgba('#f0dcb8', 0.9));
    const wx = span * 0.62;
    for (const dx of [0, 70]) P.stroke([[wx + dx, orchY(wx + dx) + 4], [wx + dx, orchY(wx + dx) - 30]], '#a8805a', 2.4);
  }, { out: OUT, lw: 0 });
}
// one orchard tree (a piece: index draws each breathing)
function orchardTreePiece(k) {
  return piece(`ch:back:otree:${k}`, [-20, -40, 20, 4], (P) => {
    P.detail(rect(-2, -12, 4, 14), '#a8805a');
    P.detail(ell(0, -22, 16, 14), k % 3 ? '#86c87a' : '#9ad48a');
    P.detail(ell(-4, -27, 8, 6), rgba('#ffffff', 0.18));
    for (const [x, y] of [[-6, -18], [5, -24], [8, -15], [-1, -30]]) P.detail(ell(x, y, 2.2, 2.2), k % 2 ? '#ff7a7a' : '#ffd06a');
  }, { out: OUT, lw: 0 });
}
function sunflowerPiece() {
  return piece('ch:back:sunflower', [-14, -80, 14, 4], (P) => {
    P.stroke(cr([[0, 0], [-1, -34], [1, -66]], false, 4), GRASS[3], 2.4);
    for (const [y, s] of [[-24, -1], [-42, 1]]) P.add(ell(s * 7, y, 7, 3, s * -0.5), GRASS[2], true, { lw: 0.8, lc: GRASS[4] });
  }, { out: OUT, lw: 1.2 });
}
function sunHeadPiece() {
  return piece('ch:back:sunhead', [-14, -14, 14, 14], (P) => {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      P.add(ell(Math.cos(a) * 9, Math.sin(a) * 9, 5, 2.4, a), '#ffd84a', true, { lw: 0.7, lc: '#c89a2e' });
    }
    P.add(ell(0, 0, 6, 6), '#8a5a3a', true, { lw: 0.8 });
    // asleep: two closed eyes and a little smile on its face
    for (const x of [-2.4, 2.4]) P.stroke(cr([[x - 1.4, -1], [x, 0], [x + 1.4, -1]], false, 3), '#3a2a2a', 0.7);
  }, { out: OUT, lw: 1 });
}

export function drawFarBack(ctx, cam, width, height, time, map, L) {
  SPAN = { far: Math.ceil(L.WIDTH * LAYERS.far + 1200), fields: Math.ceil(L.WIDTH * LAYERS.fields + 1200), orchards: Math.ceil(L.WIDTH * LAYERS.orchards + 1200) };
  const night = map.night ?? 0;
  const camBottom = Math.max(0, (map.height ?? 1076) - height);
  // the far view is pinned to the fields' height: where the field's top shows on screen, the far land sits behind it
  const dyOf = (f) => (L.FY - 700) - cam.y + (cam.y - camBottom) * (1 - f) * 0.4;
  const layer = (f, pc) => {
    ctx.save();
    ctx.translate(-cam.x * f, dyOf(f));
    both(ctx, pc);
    ctx.restore();
  };
  layer(LAYERS.far, farPiece());
  // the lighthouse's beam turning slowly at dusk
  if (night > 0.05) {
    const lx = SPAN.far - 160 - cam.x * LAYERS.far;
    const ly = farY(SPAN.far - 160) + dyOf(LAYERS.far) - 75;
    ctx.save();
    ctx.globalAlpha = 0.3 * night;
    ctx.translate(lx, ly);
    ctx.rotate(Math.sin(time * 0.5) * 0.9);
    ctx.fillStyle = '#fff6c0';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-180, -22);
    ctx.lineTo(-180, 22);
    ctx.fill();
    ctx.restore();
    glow(ctx, lx, ly, 18, '#fff2a0', 0.8 * night);
  }
  layer(LAYERS.fields, fieldsPiece());
  {
    const ox = -cam.x * LAYERS.fields;
    const dy = dyOf(LAYERS.fields);
    // the windmill's sails turning
    const mx = MILL(SPAN.fields) + ox;
    const my = fieldY(MILL(SPAN.fields)) + dy - 50;
    if (mx > -60 && mx < width + 60) {
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(time * 0.6);
      for (let k = 0; k < 4; k++) {
        ctx.rotate(TAU / 4);
        ctx.fillStyle = '#fff8ee';
        ctx.fillRect(-2, 2, 5, 28);
        ctx.fillStyle = 'rgba(160,120,100,0.6)';
        ctx.fillRect(-0.6, 2, 1.2, 28);
      }
      ctx.fillStyle = '#a8805a';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    // chimney smoke drifting from the farmhouses, their windows lit at dusk
    for (const [k, fx0] of FARMS(SPAN.fields).entries()) {
      const fx = fx0 + ox;
      if (fx < -30 || fx > width + 30) continue;
      const fy = fieldY(fx0) + dy;
      for (let j = 0; j < 4; j++) {
        const u = ((time * 0.16 + j / 4 + k * 0.21) % 1);
        ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - u)})`;
        ctx.beginPath();
        ctx.arc(fx + 8 + u * 14 + Math.sin(u * 5 + k) * 2, fy - 32 - u * 40, 2 + u * 4, 0, TAU);
        ctx.fill();
      }
      if (night > 0.05) glow(ctx, fx - 1, fy - 7, 9, '#ffe6a6', 0.7 * night);
    }
  }
  layer(LAYERS.orchards, orchardsPiece());
  {
    const ox = -cam.x * LAYERS.orchards;
    const dy = dyOf(LAYERS.orchards);
    for (const [i, tx0] of TREES(SPAN.orchards).entries()) {
      const tx = tx0 + ox;
      if (tx < -30 || tx > width + 30) continue;
      const ty = orchY(tx0) + dy + 6;
      ctx.save();
      ctx.translate(tx, ty);
      const u = time * 0.6 + i;
      ctx.transform(1 + 0.015 * Math.sin(u), 0, 0.02 * Math.sin(u * 0.7), 1 + 0.015 * Math.sin(u + 0.5), 0, 0);
      both(ctx, orchardTreePiece(i % 4));
      ctx.restore();
      // now and then an apple drops into the grass
      const a = ((time * 0.11 + i * 0.37) % 1);
      if (a < 0.08) {
        ctx.fillStyle = i % 2 ? '#ff7a7a' : '#ffd06a';
        ctx.beginPath();
        ctx.arc(tx + 6, ty - 18 + (a / 0.08) ** 2 * 16, 1.8, 0, TAU);
        ctx.fill();
      }
    }
    // the washing flapping on its line
    const wx = SPAN.orchards * 0.62 + ox;
    if (wx > -100 && wx < width + 30) {
      const wy = orchY(SPAN.orchards * 0.62) + dy - 26;
      ctx.strokeStyle = 'rgba(120,100,90,0.7)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 35, wy + 6, wx + 70, wy);
      ctx.stroke();
      ['#ffb0cc', '#bfe4ff', '#fff2a0', '#ffffff'].forEach((c, k) => {
        const cx = wx + 10 + k * 15;
        const sway = Math.sin(time * 2.4 + k) * 2;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(cx - 5, wy + 3);
        ctx.lineTo(cx + 5, wy + 3);
        ctx.lineTo(cx + 5 + sway, wy + 15);
        ctx.lineTo(cx - 5 + sway, wy + 15);
        ctx.fill();
      });
    }
  }
  // the band just behind the field: tall grass and sunflowers, swaying, nodding asleep
  {
    const f = LAYERS.band;
    const ox = -cam.x * f;
    const dy = dyOf(f) + 30;
    const step = 46;
    const first = Math.floor(-ox / step) - 1;
    for (let i = first; i < first + width / step + 3; i++) {
      const x = i * step + ox;
      const h = ((i * 7919) % 13) / 13;
      const y = 690 + dy + Math.sin(i * 0.7) * 3;
      // tall grass
      ctx.strokeStyle = h < 0.5 ? '#8cc87c' : '#7cbc72';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let k = 0; k < 9; k++) {
        const bx = x + k * 5.4;
        const bh = 12 + ((k * 37 + i * 11) % 9) + h * 6;
        const lean = Math.sin(time * 1.2 + i + k * 0.4) * 2.4;
        ctx.moveTo(bx, y + 14);
        ctx.quadraticCurveTo(bx + lean * 0.4, y + 14 - bh * 0.6, bx + lean, y + 14 - bh);
      }
      ctx.stroke();
      if (h > 0.45) {
        const sw = Math.sin(time * 0.9 + i) * 0.05;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(sw);
        both(ctx, sunflowerPiece());
        // the head nods slowly, asleep, and catches itself
        ctx.translate(1, -68);
        ctx.rotate(0.4 + Math.sin(time * 0.5 + i) * 0.15 + Math.max(0, Math.sin(time * 0.25 + i)) ** 8 * 0.3);
        both(ctx, sunHeadPiece());
        ctx.restore();
      }
    }
  }
}
