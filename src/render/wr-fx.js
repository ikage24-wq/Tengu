// The base Warrior's effects (2026-12-02, made from scratch): plain classic steel with no theme.
// Her strips are drawn in tools/fx-art.js (wr*): the steel impact star on every monster she hits
// (forge orange on a heavy blow), dust rolling off a heavy landing, the lance of light of a thrust,
// and the crack a slam splits in the floor. Each is sized to the blow it shows.
import { fxSprite } from './fx-sprites.js';
import { drawWarriorBlowFx } from './warrior-blow-fx.js';

export function drawWrFx(ctx, f, x, y, p) {
  // (Her hit marks, floor dust and the thrust's lance: remade 2026-12-13, render/warrior-blow-fx.js.
  // Not the hit mark or the lance in a duel: its own burst and ribbon already mark those.)
  if ((f.kind === 'wrhit' || f.kind === 'wrhitbig' || f.kind === 'wrthrust') && f.duel) return true;
  if (drawWarriorBlowFx(ctx, f, x, y, p)) return true;
  switch (f.kind) {
    case 'wrcrack':
      return fxSprite(ctx, 'celwrcrack', x, y + 1, { p, scale: Math.min(1.2, Math.max(0.6, (f.w ?? 100) / 130)) }) || true;
    case 'justflash': {
      // The just dodge (world/feel.js, every job): a ring of pale light bursting off her middle and a
      // four-point glint that pops and shrinks, all in soft ink. Over in a third of a second.
      const cy = y - 26;
      // (Smaller and paler in a duel: up close it read as a badge stamped on her.)
      const quiet = f.duel ? 0.55 : 1;
      const r = (8 + 26 * (1 - (1 - p) ** 3)) * quiet;
      const fade = 1 - Math.max(0, (p - 0.35) / 0.65);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.lineCap = 'round';
      for (const [w, c] of [[4, f.duel ? '#a7b4d4' : '#5a6a8e'], [2.4, '#eef6ff']]) {
        ctx.lineWidth = w * (1 - 0.6 * p) * (f.duel ? 0.6 : 1);
        ctx.strokeStyle = c;
        ctx.beginPath();
        ctx.ellipse(x, cy, r, r * 0.86, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      const g = p < 0.25 ? 1 - (1 - p / 0.25) ** 2 : 1 - (p - 0.25) / 0.75;
      const L = 15 * g * quiet;
      const k = 3 * g * quiet;
      // (No four-point glint in a duel: nothing spiky there, just the ring.)
      if (L > 0.5 && !f.duel) {
        ctx.beginPath();
        ctx.moveTo(x, cy - L);
        ctx.quadraticCurveTo(x + k * 0.3, cy - k * 0.3, x + L, cy);
        ctx.quadraticCurveTo(x + k * 0.3, cy + k * 0.3, x, cy + L);
        ctx.quadraticCurveTo(x - k * 0.3, cy + k * 0.3, x - L, cy);
        ctx.quadraticCurveTo(x - k * 0.3, cy - k * 0.3, x, cy - L);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = f.duel ? '#a7b4d4' : '#5a6a8e';
        ctx.lineWidth = f.duel ? 1 : 1.6;
        ctx.stroke();
        ctx.fill();
      }
      ctx.restore();
      return true;
    }
  }
  return false;
}
