// Little faces for effects that are characters (the player, 2026-12-14, of Meteor Bonk's meteor that
// gets crosser with the hold: "this is the stuff i want in my game"). One face, a few moods, drawn
// on a round thing of radius `R` centred at (x, y): Bomb Arrow's bomb, Balloon Arrow's balloon,
// Fireball Golf's ball, Earthsplitter's flames, Blizzard's little cloud. Round and simple: dot eyes,
// a small mouth, rosy cheeks. Never the red vein mark.
//   calm      dot eyes, a small smile
//   happy     eyes shut in two arches, a smile
//   sleepy    eyes shut flat, a tiny mouth
//   worried   dot eyes, brows tipped up in the middle, a small wobbly frown, a bead of sweat
//   startled  wide round eyes, a small "o"
//   scream    wide round eyes, the mouth wide open
//   squeeze   eyes screwed shut, cheeks puffed, a tiny mouth (holding it in)
//   blow      eyes shut in arches, cheeks puffed, a round "o" (blowing)
//   glee      dot eyes, the mouth open in a grin
const TAU = Math.PI * 2;
// `blink`: its eyes shut for this frame (callers shut them for a few frames across a change of mood, so
// one face never snaps into the next: lids close, the face changes behind them, lids open).
export function cuteFace(ctx, x, y, R, mood = 'calm', u = 0, ink = '#4a3560', a = 1, blink = false) {
  if (R < 2.2 || a <= 0.03) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const lw = Math.max(0.9, R * 0.1);
  ctx.lineWidth = lw;
  const ex = R * 0.34;
  const ey = -R * 0.04;
  const puffed = mood === 'squeeze' || mood === 'blow';
  // cheeks
  ctx.save();
  ctx.fillStyle = `rgba(255,130,150,${puffed ? 0.75 : 0.5})`;
  const pf = puffed ? 1.35 + 0.1 * Math.sin(u * 14) : 1;
  for (const sd of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(sd * R * 0.58, R * 0.26, R * 0.16 * pf, R * 0.11 * pf, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  for (const sd of [-1, 1]) {
    ctx.beginPath();
    if (mood === 'happy' || mood === 'blow') {
      ctx.arc(sd * ex, ey + R * 0.08, R * 0.14, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else if (mood === 'sleepy' || blink) {
      ctx.moveTo(sd * ex - R * 0.13, ey + R * 0.03);
      ctx.quadraticCurveTo(sd * ex, ey + R * 0.1, sd * ex + R * 0.13, ey + R * 0.03);
      ctx.stroke();
    } else if (mood === 'squeeze') {
      ctx.moveTo(sd * (ex + R * 0.13), ey - R * 0.1);
      ctx.lineTo(sd * (ex - R * 0.1), ey);
      ctx.lineTo(sd * (ex + R * 0.13), ey + R * 0.1);
      ctx.stroke();
    } else {
      const wide = mood === 'startled' || mood === 'scream';
      const er = R * (wide ? 0.17 : 0.11);
      ctx.arc(sd * ex, ey, er, 0, TAU);
      ctx.fill();
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sd * ex - er * 0.3, ey - er * 0.32, er * 0.4, 0, TAU);
      ctx.fill();
      ctx.restore();
      if (mood === 'worried') {
        ctx.beginPath();
        ctx.moveTo(sd * (ex + R * 0.16), ey - R * 0.2);
        ctx.lineTo(sd * (ex - R * 0.12), ey - R * 0.32);
        ctx.stroke();
      }
    }
  }
  const my = R * 0.42;
  ctx.beginPath();
  if (mood === 'calm' || mood === 'happy') {
    ctx.arc(0, my - R * 0.1, R * 0.14, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  } else if (mood === 'sleepy' || mood === 'squeeze') {
    ctx.arc(0, my, R * 0.05, 0, TAU);
    ctx.fill();
  } else if (mood === 'worried') {
    const w = Math.sin(u * 16) * R * 0.02;
    ctx.moveTo(-R * 0.15, my + R * 0.04 + w);
    ctx.quadraticCurveTo(-R * 0.05, my - R * 0.08, 0, my + w);
    ctx.quadraticCurveTo(R * 0.05, my + R * 0.08 - R * 0.12, R * 0.15, my + R * 0.04 - w);
    ctx.stroke();
  } else if (mood === 'startled' || mood === 'blow') {
    ctx.arc(0, my + R * 0.02, R * (mood === 'blow' ? 0.1 + 0.02 * Math.sin(u * 14) : 0.08), 0, TAU);
    if (mood === 'blow') ctx.fill();
    else ctx.stroke();
  } else if (mood === 'scream' || mood === 'glee') {
    const open = mood === 'scream' ? 0.2 + 0.03 * Math.sin(u * 24) : 0.13;
    if (mood === 'glee') ctx.ellipse(0, my - R * 0.04, R * 0.2, R * open, 0, 0, Math.PI);
    else ctx.ellipse(0, my + R * 0.04, R * 0.17, R * open, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgb(255,150,150)';
    ctx.beginPath();
    ctx.ellipse(0, my + R * (mood === 'scream' ? open - 0.02 : 0.05), R * 0.1, R * 0.055, 0, 0, TAU);
    ctx.fill();
  }
  // a bead of sweat sliding down its brow
  if (mood === 'worried') {
    const q = (u * 1.4) % 1;
    ctx.fillStyle = 'rgba(170,220,255,0.9)';
    ctx.beginPath();
    ctx.ellipse(R * 0.66, -R * 0.5 + R * 0.4 * q, R * 0.08, R * 0.12, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
