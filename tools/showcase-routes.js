// The showcase's combos (tools/showcase.html), one route per job: presses and waits on the game, as
// window.route takes them. Load in the stage: `const R = await import('/tools/showcase-routes.js?v=' + Date.now())`,
// then `R.run('warrior')` (it plays from its own start) and read `window.res` when it's done.
// Words: 'z' Z, 't Key' tap, 'd Key' / 'u Key' hold and let go, 'h Key ms' hold that long, 'w n' wait n frames,
// 'hit' wait for the next blow to land, 'rec' for the cancel window, 'free' for her to be free, 'land' for the floor.

export const ROUTES = {
  warrior: {
    her: 960,
    dummy: 1170,
    steps: [
      // Leap Slam in from range.
      't KeyF', 'w 20', 'land 120', 'free',
      // chop, rise, cross cuts (three blows)
      'z', 'hit 24', 'z', 'hit 24', 'z', 'hit 24', 'hit 24', 'hit 24',
      // dodge through, turn, the forward string from the far side: thrust, wheel, twin stab, bash, cleave
      'rec', 'd ArrowRight', 't ShiftLeft', 'u ArrowRight', 'w 12', 'd ArrowLeft', 'z', 'u ArrowLeft', 'hit 24', 'z', 'hit 24', 'z', 'hit 24', 'hit 24', 'z', 'hit 24', 'z', 'hit 24',
      // Whirligig held to the end, spinning where she stands
      'rec', 'h KeyE 3000', 'free',
      // through again, and the up string
      'd ArrowLeft', 't ShiftLeft', 'u ArrowLeft', 'w 12', 'd ArrowRight', 'w 1', 'u ArrowRight', 'd ArrowUp', 'z', 'u ArrowUp', 'hit 24', 'z', 'hit 24', 'z', 'hit 24', 'hit 24', 'z', 'hit 24',
      // Sword Boomerang, a backstep while it comes home
      'rec', 't KeyD', 'w 6', 'd ArrowLeft', 't ShiftLeft', 'u ArrowLeft', 'w 14', 'd ArrowRight', 'w 1', 'u ArrowRight',
      // (then Bull Rush held to the end, and a Battle Shout to finish)
      // a dash back in, Earthsplitter
      'free', 'd ArrowRight', 't ShiftLeft', 'u ArrowRight', 'w 10', 't KeyA', 'free 120',
      'h KeyR 2000', 'free 120', 'w 20', 't KeyS', 'w 70',
    ],
  },
  // The Mage: spells layered, each one still working while the next goes up.
  tidemage: {
    her: 1000,
    dummy: 1170,
    steps: [
      // Lightning Rod planted (it zaps for six seconds under everything after), Fireball Golf driven in behind it
      't KeyA', 'free 60', 't KeyR', 'free 60',
      // the spell string: fireball, ice fan, spark, the rolling orb; then the fire geyser
      'z', 'free 60', 'z', 'free 60', 'z', 'free 60', 'z', 'free 80', 'd ArrowUp', 'z', 'u ArrowUp', 'free 60',
      // Thunder Blink through to the far side, turn, Blizzard held to the end
      'd ArrowRight', 't KeyD', 'u ArrowRight', 'free 60', 'w 6', 'd ArrowLeft', 'w 2', 'u ArrowLeft', 'h KeyS 3000', 'free 60',
      // up into the air spells: fire dart, ice burst, the lightning bolt
      't Space', 'w 10', 'z', 'w 22', 'z', 'w 22', 'z', 'land 90', 'free 60',
      // Meteor Bonk held to the full ring
      'cam 1.25 70', 'h KeyE 2500', 'free 150', 'w 20',
    ],
  },

  // The Thief: in from nowhere, never still, the shadows doing half the cutting.
  moonmoth: {
    her: 880,
    dummy: 1170,
    steps: [
      // Shadow Dash in from range, straight into the shadow-clone string
      't KeyA', 'free 60', 'z', 'free 40', 'z', 'free 40', 'z', 'free 40', 'z', 'free 60',
      // Twin Boomerang out, a roll through them while the daggers loop, caught on the far side
      't KeyS', 'w 10', 'd ArrowRight', 't ShiftLeft', 'u ArrowRight', 'w 12', 'face', 'free 120',
      // Phantom Rush back and forth through them
      'face', 't KeyE', 'w 20', 'free 150',
      // Whirl Dance held to the end, the ring of daggers on letting go
      'face', 'h KeyR 3000', 'free 90',
      // Flash Storm to finish
      'face', 't KeyD', 'w 20', 'free 180', 'w 20',
    ],
  },

  // The Archer: trick arrows stacked up, then over the top of them and back.
  sunfeather: {
    her: 960,
    dummy: 1170,
    steps: [
      // Arrow Rain's cloud over them, a Bomb Arrow stuck in, the string: three quick shots and the power shot
      'cam 1.3 60', 't KeyR', 'free 60', 't KeyE', 'free 60', 'cam 1.6 0', 'z', 'free 40', 'z', 'free 40', 'z', 'free 40', 'z', 'free 60',
      // Balloon Arrow, then up into the air shots: snap, flick, the split arrow
      't KeyS', 'free 60', 'w 20', 't Space', 'w 5', 'z', 'w 17', 'z', 'w 17', 'z', 'land 90', 'free 60',
      // Ricochet Arrow, then the Grapple Arrow over the top of them to the far side
      't KeyD', 'free 60', 'd ArrowRight', 't KeyA', 'u ArrowRight', 'w 10', 'land 120', 'free 60',
      // the string again from there
      'face', 'z', 'free 40', 'z', 'free 40', 'z', 'free 40', 'z', 'free 60',
      // and the Backflip Shot out from right beside them
      'face', 't KeyF', 'w 10', 'land 120', 'free 60', 'w 30',
    ],
  },

};

// Plays a job's route from its start; the result (blows, gaps, a position trace) lands in window.res.
export async function run(job, { steps = null, her = null, dummy = null } = {}) {
  const R = ROUTES[job];
  window.res = null;
  window.reset();
  await window.ticks(20);
  window.W.body.x = her ?? R.her;
  window.D.x = dummy ?? R.dummy;
  window.W.body.facing = 1;
  await window.ticks(2);
  const tl = [];
  let hp = window.D.hp;
  let n = 0;
  const iv = setInterval(() => {
    if (n++ % 6) return;
    const b = window.W.body;
    tl.push(`${Math.round(b.x)}${b.facing > 0 ? '>' : '<'}${Math.round(window.D.x)}${window.D.hp < hp ? '*' : ''}${b.onGround ? '' : '^'}`);
    hp = window.D.hp;
  }, 16);
  const r = await window.route(steps ?? R.steps);
  clearInterval(iv);
  r.tl = tl.join(' ');
  window.res = r;
  return r;
}
