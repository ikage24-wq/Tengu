// A theme's art bible (docs/library.md): one sheet with everything the theme is, for keeping its look together and
// for showing the player. Its name and mood with the theme list's key colours; its palette (every ramp, lit to deep);
// every prop (grouped by kind, each with its seasons and night look beside it) at three times the game's size (twice
// for a theme with many); its backgrounds at dawn, day, dusk and night (and in their seasons); its effects, four
// moments of each. Drawn with the game's own painters (core/librarydraw.js), so the sheet is what the game will show.
import { HOURS, HOUR_NAMES, SEASONS, looksOf, seasonsOfBg } from './library.js';
import { propPic, drawPic, drawGlow, BACKS, drawFx, canvas } from './librarydraw.js';

const FONT = (w, s) => `${w} ${s}px Nunito, sans-serif`;
const INK = '#efe6ff';
const DIM = '#bfb2d4';
const GOLD = '#ffd98a';
const PAGE = '#1a1324';

function round(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
const fit = (g, s, w) => {
  let t = String(s ?? '');
  while (t.length > 3 && g.measureText(t).width > w) t = t.slice(0, -2);
  return t === String(s ?? '') ? t : `${t.trimEnd()}…`;
};

// The props in sheet order: by category, each all-year prop followed by its looks.
function propOrder(props) {
  const seen = new Set();
  const out = [];
  const cats = [...new Set(props.map((p) => p.cat ?? 'Other'))];
  for (const cat of cats) {
    for (const p of props.filter((q) => (q.cat ?? 'Other') === cat)) {
      if (seen.has(p.id)) continue;
      for (const L of looksOf(p, props)) {
        if (seen.has(L.item.id)) continue;
        seen.add(L.item.id);
        out.push({ item: L.item, label: L.label, cat });
      }
    }
  }
  return out;
}

// The sheet: a canvas `W` px wide (as tall as it needs).
export function bibleSheet({ th, id, info, palette, items, painter, W = 1600, k = items.props.length > 48 ? 2 : 3 }) {
  const M = 28;
  const inner = W - M * 2;
  const g0 = canvas(10, 10).getContext('2d');
  // ---- measure: the props' cells in rows ----
  const props = propOrder(items.props);
  const cells = [];
  let x = 0;
  let row = [];
  const rows = [];
  for (const pr of props) {
    const pic = propPic(pr.item, id, palette);
    const [x0, y0, x1, y1] = pic.box;
    const w = Math.max(110, (x1 - x0) * k + 26);
    const hang = pr.item.rests === 'hang' || pr.item.rests === 'ceiling';
    const h = (hang ? y1 - y0 : Math.max(0, -y0) + 3) * k + 48;
    if (x + w > inner && row.length) {
      rows.push(row);
      row = [];
      x = 0;
    }
    row.push({ ...pr, pic, w, h, x });
    x += w + 10;
  }
  if (row.length) rows.push(row);
  let propsH = 0;
  for (const r of rows) {
    const rh = Math.max(...r.map((c) => c.h));
    for (const c of r) cells.push({ ...c, y: propsH, h: rh });
    propsH += rh + 10;
  }
  const bgs = items.backgrounds;
  const winW = (inner - 3 * 12) / 4;
  const winH = winW * (360 / 640);
  // (a sheet stays a sheet: a folder of hundreds of effects shows its first 48)
  const fxs = items.fx.slice(0, 48);
  const fw = 116;
  const fh = 100;
  const perFx = 4 * fw + 3 * 6;
  const fxPerRow = Math.max(1, Math.floor((inner + 24) / (perFx + 24)));
  const fxRowsN = Math.ceil(fxs.length / fxPerRow);
  const palRows = Math.ceil(Object.keys(palette).length / 6);
  const bgH = bgs.reduce((n, bg) => n + 30 + winH + 10 + (seasonsOfBg(bg).length > 1 ? 22 + winH + 10 : 0), 0);
  const H = M + 72 + (palRows ? 40 + palRows * 58 + 14 : 0) + (props.length ? 40 + propsH : 0) + (bgs.length ? 40 + bgH : 0) + (fxs.length ? 40 + fxRowsN * (fh + 34) : 0) + 44;
  void g0;
  // ---- draw ----
  const cv = canvas(W, H);
  const g = cv.getContext('2d');
  g.fillStyle = PAGE;
  g.fillRect(0, 0, W, H);
  let y = M;
  g.textBaseline = 'alphabetic';
  g.fillStyle = INK;
  g.font = FONT(800, 30);
  g.fillText(th?.name ?? info?.name ?? id, M, y + 26);
  g.font = FONT(700, 15);
  g.fillStyle = DIM;
  g.fillText(`${info?.packName ?? th?.pack ?? ''}  ·  ${th?.mood ?? info?.mood ?? ''}  ·  ${props.length} props, ${bgs.length} backgrounds, ${items.fx.length} effects`, M, y + 50);
  (info?.keys ?? []).forEach((c, i) => {
    round(g, W - M - (3 - i) * 44, y + 6, 38, 38, 8);
    g.fillStyle = c;
    g.fill();
  });
  y += 72;
  const head = (t) => {
    g.fillStyle = GOLD;
    g.font = FONT(800, 18);
    g.fillText(t, M, y + 18);
    g.fillStyle = 'rgba(255,217,138,0.25)';
    g.fillRect(M, y + 26, inner, 1.5);
    y += 40;
  };
  // palette
  const pal = Object.entries(palette);
  if (pal.length) {
    head('Palette');
    pal.forEach(([name, cols], i) => {
      const px = M + (i % 6) * (inner / 6);
      const py = y + Math.floor(i / 6) * 58;
      cols.forEach((c, j) => {
        round(g, px + j * 34, py, 30, 30, 5);
        g.fillStyle = c;
        g.fill();
      });
      g.fillStyle = DIM;
      g.font = FONT(700, 13);
      g.fillText(name, px, py + 47);
    });
    y += palRows * 58 + 14;
  }
  // props
  if (props.length) {
    head(`Props (${props.length})`);
    for (const c of cells) {
      const cx = M + c.x;
      const cy = y + c.y;
      const night = c.item.time === 'night';
      round(g, cx, cy, c.w, c.h, 8);
      g.fillStyle = night ? BACKS.night : BACKS.dusk;
      g.fill();
      const [x0, y0, x1, y1] = c.pic.box;
      const hang = c.item.rests === 'hang' || c.item.rests === 'ceiling';
      g.save();
      g.beginPath();
      g.rect(cx, cy, c.w, c.h - 20);
      g.clip();
      const ox = cx + c.w / 2 - ((x0 + x1) / 2) * k;
      const oy = hang ? cy + 8 - y0 * k : cy + c.h - 32;
      if (!hang) {
        g.fillStyle = 'rgba(0,0,0,0.14)';
        g.fillRect(cx + 4, oy, c.w - 8, cy + c.h - 20 - oy);
      }
      g.setTransform(k, 0, 0, k, ox, oy);
      drawGlow(g, c.pic.glow, night ? 1 : 0.7);
      drawPic(g, c.pic);
      g.restore();
      g.fillStyle = INK;
      g.font = FONT(700, 12);
      g.textAlign = 'center';
      g.fillText(fit(g, c.item.name ?? c.item.id, c.w - 8), cx + c.w / 2, cy + c.h - 8);
      if (c.label !== 'all year') {
        g.fillStyle = GOLD;
        g.font = FONT(800, 10);
        g.textAlign = 'left';
        g.fillText(c.label, cx + 6, cy + 14);
      } else if (c.item.moves?.kind) {
        g.fillStyle = 'rgba(255,217,138,0.7)';
        g.font = FONT(800, 10);
        g.textAlign = 'left';
        g.fillText(`moves: ${c.item.moves.kind}`, cx + 6, cy + 14);
      }
      g.textAlign = 'left';
    }
    y += propsH;
  }
  // backgrounds: four times of day, then its seasons
  if (bgs.length) {
    head(`Backgrounds (${bgs.length})`);
    const win = (P, px, py, o, label) => {
      g.save();
      g.translate(px, py);
      g.scale(winW / 640, winW / 640);
      P.draw(g, 0, 0, { res: Math.min(2, (winW / 640) * 1.25), ...o });
      g.restore();
      g.strokeStyle = 'rgba(255,255,255,0.15)';
      g.strokeRect(px, py, winW, winH);
      g.fillStyle = DIM;
      g.font = FONT(700, 12);
      g.fillText(label, px, py - 6);
    };
    for (const bg of bgs) {
      const P = painter(bg);
      g.fillStyle = INK;
      g.font = FONT(800, 14);
      g.fillText(bg.name ?? bg.id, M, y + 6);
      y += 30;
      ['dawn', 'day', 'dusk', 'night'].forEach((hr, i) => win(P, M + i * (winW + 12), y, { hour: hr, camX: 140 * i }, HOUR_NAMES[hr]));
      y += winH + 10;
      const ss = seasonsOfBg(bg);
      if (ss.length > 1) {
        y += 22;
        const show = ['all', ...SEASONS.filter((s) => ss.includes(s))].slice(0, 4);
        show.forEach((s, i) => win(P, M + i * (winW + 12), y, { hour: 'day', season: s, camX: 90 * i }, s === 'all' ? 'its own look (day)' : `${s} (day)`));
        y += winH + 10;
      }
    }
    void HOURS;
  }
  // effects: four moments each
  if (fxs.length) {
    head(`Effects (${items.fx.length}${items.fx.length > fxs.length ? `: the first ${fxs.length}` : ''})`);
    fxs.forEach((fx, i) => {
      const px = M + (i % fxPerRow) * (perFx + 24);
      const py = y + Math.floor(i / fxPerRow) * (fh + 34);
      g.fillStyle = INK;
      g.font = FONT(800, 13);
      g.fillText(fit(g, `${fx.name ?? fx.id}${fx.cat ? `  ·  ${fx.cat}` : ''}${fx.loop ? ', loops' : ''}`, perFx), px, py + 12);
      [0.07, 0.2, 0.36, 0.56].forEach((u, j) => {
        const fx0 = px + j * (fw + 6);
        const fy0 = py + 20;
        round(g, fx0, fy0, fw, fh, 6);
        const gr = g.createLinearGradient(0, fy0, 0, fy0 + fh);
        gr.addColorStop(0, '#2c2140');
        gr.addColorStop(1, '#3a2a4c');
        g.fillStyle = gr;
        g.fill();
        g.save();
        g.beginPath();
        g.rect(fx0, fy0, fw, fh);
        g.clip();
        g.fillStyle = 'rgba(0,0,0,0.16)';
        g.beginPath();
        g.ellipse(fx0 + fw / 2, fy0 + fh - 20, 34, 5, 0, 0, Math.PI * 2);
        g.fill();
        g.translate(fx0 + fw / 2, fy0 + fh - 20);
        g.scale(2.1, 2.1);
        drawFx(g, fx, (fx.dur ?? 1) * u, 0, 0);
        g.restore();
      });
    });
    y += fxRowsN * (fh + 34);
  }
  g.fillStyle = 'rgba(191,178,212,0.6)';
  g.font = FONT(700, 11);
  g.fillText(`${th?.name ?? id}: the art bible, drawn by the game's own painters in Tengu Studio's Library tool`, M, H - 14);
  return cv;
}
