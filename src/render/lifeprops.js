// Little things the townspeople carry about their day (world/townlife/brain.js `prop`), drawn in the hand: a loaf
// from Poppy's, a letter, the lamplighter's pole with its flame, a ribbon from Lulu's, a potion from Pip's, a bunch
// of meadow flowers, a parcel from Coinbridge. Small and soft, ink like the town's (never near-black).
const INK = '#6a4a5e';
const TAU = Math.PI * 2;

export function drawLifeProp(ctx, kind, x, y, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 1;
  ctx.strokeStyle = INK;
  switch (kind) {
    case 'bread': {
      const g = ctx.createLinearGradient(0, -4, 0, 4);
      g.addColorStop(0, '#ffdca0');
      g.addColorStop(1, '#d08a40');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 3.6, -0.2, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#fff2cc';
      ctx.beginPath();
      for (const dx of [-2.5, 0.5, 3.5]) {
        ctx.moveTo(dx - 1, -1.6);
        ctx.lineTo(dx + 1, 0.6);
      }
      ctx.stroke();
      break;
    }
    case 'letter':
      ctx.fillStyle = '#fffaf0';
      ctx.fillRect(-5, -3.5, 10, 7);
      ctx.strokeRect(-5, -3.5, 10, 7);
      ctx.beginPath();
      ctx.moveTo(-5, -3.5);
      ctx.lineTo(0, 0.5);
      ctx.lineTo(5, -3.5);
      ctx.stroke();
      ctx.fillStyle = '#ff8fb0';
      ctx.beginPath();
      ctx.arc(0, 0.8, 1.3, 0, TAU);
      ctx.fill();
      break;
    case 'pole': {
      // a long pole up past the head, its little flame swaying at the top
      ctx.strokeStyle = '#a8784a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(4, -38);
      ctx.stroke();
      const f = 0.85 + 0.15 * Math.sin(time * 9);
      const g = ctx.createRadialGradient(4, -41, 0, 4, -41, 9);
      g.addColorStop(0, 'rgba(255,240,180,0.8)');
      g.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-5, -50, 18, 18);
      ctx.fillStyle = '#ffb040';
      ctx.beginPath();
      ctx.ellipse(4, -41, 1.8, 3 * f, 0, 0, TAU);
      ctx.fill();
      break;
    }
    case 'ribbon':
      ctx.fillStyle = '#ff9ec0';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(s * 6, -5, s * 5, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      break;
    case 'potion': {
      ctx.fillStyle = '#f07090';
      ctx.beginPath();
      ctx.ellipse(0, 1, 3.4, 3.8, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c8a070';
      ctx.fillRect(-1.2, -5, 2.4, 2.6);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(-1.8, -0.5, 1, 2.4);
      break;
    }
    case 'flowers':
      ctx.strokeStyle = '#5e9a6a';
      for (const a of [-0.4, 0, 0.4]) {
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.lineTo(Math.sin(a) * 8, -6);
        ctx.stroke();
      }
      for (const [a, c] of [[-0.4, '#ff9ec0'], [0, '#fff2a8'], [0.4, '#c8b0ff']]) {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(Math.sin(a) * 8, -7, 2.4, 0, TAU);
        ctx.fill();
      }
      break;
    case 'umbrella': {
      // held up over the head, a pastel canopy with scalloped edges
      ctx.strokeStyle = '#8a6a8a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, -34);
      ctx.stroke();
      const g = ctx.createLinearGradient(0, -48, 0, -32);
      g.addColorStop(0, '#ffd0e6');
      g.addColorStop(1, '#f090b8');
      ctx.fillStyle = g;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-18, -32);
      ctx.quadraticCurveTo(-16, -48, 0, -49);
      ctx.quadraticCurveTo(16, -48, 18, -32);
      for (let k = 3; k >= 0; k--) ctx.quadraticCurveTo(-18 + (k + 0.5) * 9, -36, -18 + k * 9, -32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'book':
      ctx.fillStyle = '#c8a0e0';
      ctx.fillRect(-5, -4, 10, 7);
      ctx.strokeRect(-5, -4, 10, 7);
      ctx.fillStyle = '#fffaf0';
      ctx.fillRect(-4, -3, 8, 5);
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(0, 2);
      ctx.stroke();
      break;
    case 'capsule':
      ctx.fillStyle = '#8fd3ff';
      ctx.beginPath();
      ctx.arc(0, 0, 3.6, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 3.6, 0, Math.PI);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'parcel':
      ctx.fillStyle = '#e8c08a';
      ctx.fillRect(-6, -5, 12, 10);
      ctx.strokeRect(-6, -5, 12, 10);
      ctx.strokeStyle = '#ff8fb0';
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(0, 5);
      ctx.moveTo(-6, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();
      break;
  }
  ctx.restore();
}
