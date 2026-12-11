// Nimbelle's fight (2026-12-12, the player OK'd the plan tv/nimbelle-fight-plan.md: "Build it all"): "Under the
// Weather". The Sky Garden's field boss, the bottle's own rain cloud, sulking under the glass ever since the bottle
// tipped over. She isn't out to get you: she wants to be left alone, and you keep standing in her rain. Her sulk builds
// into a storm (phase 2: her hair slate, her little thundercloud over her umbrella), then breaks into a rainbow when
// she's beaten (render/nimbelle/act.js). Run by world/story.js like Lady Fubuki's: a set rotation of named casts, each
// shown on her cast bar while she acts it out (render/nimbelle/moves.js), its telegraph drawn whole in her own look
// (render/nimbelle/looks.js) as it starts, landing as it ends; three phases at her health marks, each adding to the
// last. Nothing freezes or stuns. Every telegraph is laid round her and the hero, never fixed to a room, so it works
// wherever she's put on a flat floor.
//   intro    Do Not Disturb: her back to you, she peeks out from under her umbrella, sighs, snaps it shut and open again
//            with a whump that shakes the drops off it (nothing lands). "Can't you see I'm sulking?"
//   phase 1  Drizzle
//            Rain Check      a palm held out: rain in stripes across the floor, dry gaps between; then the stripes swap
//                            (stand in a gap, then step into the next one)
//            Puddle Stomp    her cloud bounced down hard: a ripple of puddle running out along the floor both ways
//                            (jump it)
//            Brolly Bonk     her umbrella snapped shut and bonked down in front of her (step back late)
//   phase 2  Stormy (two thirds down)
//            Spin Cycle      her big umbrella twirled fast, drops flung off its rim in a ring round her (get in close:
//                            under it is the only dry spot)
//            Bead Curtain    the raindrop beads in her hair float up and fall in a row, one after another, from her out
//                            toward you (step into a spot a bead has already splashed)
//            Grumble         her thundercloud rumbles, a soft yellow flicker in it (no bolt), rain on everyone (heal)
//   phase 3  Cloudburst (a third left)
//            Cloudburst      her umbrella pointed at the sky: everything pours but the gaps where the bottle's sun
//                            breaks through (stand in a patch of sun)
//            Keep UPRIGHT    she wobbles the way the bottle did and tips over to one side, slopping her rain out that
//                            way; rights herself, tips the other (watch her lean, swap sides)
// Damage is a share (`k`) of her own `damage`.

// Which way she faces (toward the hero).
const facing = (q, p) => Math.sign(p.x - q.x) || 1;
// A lane from her toward the hero (or behind her: `back`), `w` long, starting `gap` out from her.
function lane(q, p, w, { back = false, gap = 0 } = {}) {
  const dir = facing(q, p) * (back ? -1 : 1);
  const x0 = q.x + dir * gap;
  return { kind: 'lane', x: dir > 0 ? x0 : x0 - w, w, flow: dir };
}
// How long each landing plays (s), for her looks (render/nimbelle/looks.js) and the zones' hold.
export const NB_HOLD = { nbRain: 0.7, nbStomp: 0.5, nbBonk: 0.6, nbSpin: 0.8, nbBead: 0.55, nbGrumble: 1.1, nbBurst: 1.1, nbTip: 0.9 };
const z = (look, o) => ({ look, hold: NB_HOLD[look], ...o });

// Rain Check: the floor from beyond her to beyond you cut in stripes, `sw` wide; the even ones rained on as the cast
// ends, the odd ones `swap` seconds later. (Stripes are columns of rain: no jumping them. From the middle of a stripe a
// person steps out of it in under a third of a second.)
function rainCheck(q, p, dur) {
  const sw = 84;
  const swap = 1.7;
  const lo = Math.min(q.x, p.x) - 300;
  const hi = Math.max(q.x, p.x) + 300;
  // (laid from her spot out, so a stripe's edge never falls just where she stands; set off a half stripe by the hero's
  // spot so it isn't always the same way round)
  const off = q.x + ((Math.floor((p.x - q.x) / sw) & 1) ? sw / 2 : 0);
  const i0 = Math.floor((lo - off) / sw);
  const i1 = Math.ceil((hi - off) / sw);
  const out = [];
  for (let i = i0; i < i1; i++) {
    const odd = ((i % 2) + 2) % 2;
    out.push(z('nbRain', { kind: 'mark', x: off + (i + 0.5) * sw, w: sw - 4, k: 0.8, warn: dur + odd * swap, second: odd === 1, i }));
  }
  return out;
}
// Puddle Stomp: a ripple of puddle running out along the floor both ways from her, a stretch at a time, `every` seconds
// apart (each low: jumped clear).
function puddleStomp(q, p, dur) {
  const seg = 90;
  const every = 0.15;
  const n = 8;
  const out = [];
  for (const dir of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const x0 = q.x + dir * (26 + i * seg);
      out.push(z('nbStomp', { kind: 'lane', x: dir > 0 ? x0 : x0 - seg, w: seg, low: true, k: 0.8, warn: dur + i * every, flow: dir, i, n }));
    }
  }
  return out;
}
// Spin Cycle: everywhere round her wet but under her umbrella (`r` either side of her), out to `reach`.
function spinCycle(q) {
  const r = 66;
  const reach = 560;
  return [
    z('nbSpin', { kind: 'mark', x: q.x - r - reach / 2, w: reach, k: 1.1, side: -1, safe: { x: q.x, r } }),
    z('nbSpin', { kind: 'mark', x: q.x + r + reach / 2, w: reach, k: 1.1, side: 1, safe: { x: q.x, r } }),
  ];
}
// Bead Curtain: her beads falling in a row from her out toward you and on past, one every `every` seconds, `gap` apart.
function beadCurtain(q, p, dur) {
  const dir = facing(q, p);
  const gap = 80;
  const every = 0.5;
  const n = Math.max(6, Math.ceil((Math.abs(p.x - q.x) + 260) / gap));
  return Array.from({ length: n }, (_, i) => z('nbBead', { kind: 'mark', x: q.x + dir * (70 + i * gap), w: 64, k: 0.7, warn: dur + i * every, i, n, flow: dir }));
}
// Cloudburst: the whole floor from beyond her to beyond you poured on but for three patches of sun, `sun` wide: one
// either side of you, a little way off, and one behind her.
function cloudburst(q, p) {
  const dir = facing(q, p);
  const sun = 100;
  const suns = [p.x - 170, p.x + 190, q.x - dir * 170].map((x) => ({ x, r: sun / 2 })).sort((a, b) => a.x - b.x);
  // (two patches run together: one, wider)
  const merged = [];
  for (const s of suns) {
    const l = merged.at(-1);
    if (l && s.x - s.r <= l.x + l.r + 30) {
      const a = l.x - l.r;
      const b = Math.max(l.x + l.r, s.x + s.r);
      Object.assign(l, { x: (a + b) / 2, r: (b - a) / 2 });
    } else merged.push({ ...s });
  }
  const lo = Math.min(q.x, p.x) - 420;
  const hi = Math.max(q.x, p.x) + 420;
  const out = [];
  let x = lo;
  for (const s of merged) {
    if (s.x - s.r > x) out.push(z('nbBurst', { kind: 'mark', x: (x + s.x - s.r) / 2, w: s.x - s.r - x, k: 1.2, suns: merged }));
    x = Math.max(x, s.x + s.r);
  }
  if (hi > x) out.push(z('nbBurst', { kind: 'mark', x: (x + hi) / 2, w: hi - x, k: 1.2, suns: merged }));
  out.forEach((o, i) => (o.i = i));
  return out;
}
// Keep UPRIGHT: tipped over your way first, her rain slopping out along the floor that side; then righted and tipped
// over the other way, `again` seconds later.
function keepUpright(q, p, dur) {
  const again = 2.6;
  return [
    z('nbTip', { ...lane(q, p, 340, { gap: 10 }), k: 1, warn: dur }),
    z('nbTip', { ...lane(q, p, 340, { back: true, gap: 10 }), k: 1, warn: dur + again, second: true }),
  ];
}

const STEPS = {
  rain: { id: 'rain', name: 'Rain Check', sub: 'Stand in a dry gap, then the next!', dur: 2.4, after: 2.2, make: (q, p) => rainCheck(q, p, 2.4) },
  stomp: { id: 'stomp', name: 'Puddle Stomp', sub: 'Jump the ripple!', dur: 2.0, after: 1.8, make: (q, p) => puddleStomp(q, p, 2.0) },
  bonk: { id: 'bonk', name: 'Brolly Bonk', sub: 'Step back!', dur: 1.8, after: 1.4, make: (q, p) => [z('nbBonk', { ...lane(q, p, 150), k: 1.3 })] },
  // (3.6 s: from an archer's range, 400 px off, a person reacting in half a second still walks in under her umbrella)
  spin: { id: 'spin', name: 'Spin Cycle', sub: 'Get under her umbrella!', dur: 3.6, after: 1.8, make: (q) => spinCycle(q) },
  beads: { id: 'beads', name: 'Bead Curtain', sub: 'Step where a bead has splashed!', dur: 2.2, after: 1.6, make: (q, p) => beadCurtain(q, p, 2.2) },
  grumble: { id: 'grumble', name: 'Grumble', sub: 'Brace yourself! Heal up!', dur: 2.8, after: 1.8, make: (q) => [z('nbGrumble', { kind: 'raid', x: q.x, k: 0.55 })] },
  burst: { id: 'burst', name: 'Cloudburst', sub: 'Get in the sun!', dur: 3.2, after: 2, make: (q, p) => cloudburst(q, p) },
  // (after 3.4 s: her second tip lands 2.6 s into it, and she rights herself after)
  tip: { id: 'tip', name: 'Keep UPRIGHT', sub: 'Watch her lean! Then swap sides!', dur: 2.2, after: 3.4, make: (q, p) => keepUpright(q, p, 2.2) },
};

export const NIMBELLE = {
  color: '#5f66b8', light: '#e8f2ff',
  damage: 380,
  moves: [],
  adds: { at: [], mob: null },
  rotation: {
    intro: { id: 'entrance', name: 'Do Not Disturb', sub: "Can't you see I'm sulking?", dur: 4.2, after: 1.2, pose: 'entrance' },
    phases: [
      { at: 1, list: [STEPS.rain, STEPS.bonk, STEPS.stomp, STEPS.bonk] },
      { at: 0.66, line: 'Stop LOOKING at me!', lineSub: 'Get your own cloud.', list: [STEPS.spin, STEPS.bonk, STEPS.beads, STEPS.rain, STEPS.grumble, STEPS.stomp, STEPS.bonk] },
      { at: 0.33, line: 'FINE! Have ALL of it!', lineSub: "It's MY rain.", list: [STEPS.burst, STEPS.tip, STEPS.spin, STEPS.beads, STEPS.grumble, STEPS.rain, STEPS.bonk, STEPS.stomp] },
    ],
  },
};
