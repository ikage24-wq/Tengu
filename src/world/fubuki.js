// Lady Fubuki's fight (2026-12-10): "Summer Is Members Only". Frozen Peak's field boss, in the summer room cut into the
// mountain (x 900 to 2100 between its two doors, the floor at y 1640, the room's sun overhead at 1400, the parasol at
// 1590). The room is hers, and you came in with snow on your boots: her whole fight is her throwing you out of her
// summer. Run by world/story.js like Madame Ophidia's: a set rotation of named casts, each shown on her cast bar while
// she acts it out (render/fubuki/moves.js), its telegraph drawn whole in her own look (render/fubuki/looks.js) as it
// starts, landing as it ends; three phases at her health marks, each adding to the last. Nothing freezes or stuns:
// a wind pushes you, never pins you (the player's no-hard-crowd-control rule).
//   intro    Not on the List: she checks her nails, looks you up and down, taps her foot, thumps her staff (nothing lands)
//   phase 1  Velvet Rope
//            Hmph!                   her head tossed, her hair flinging a fan of frost out behind her (stay in front)
//            Door's Open, Darling    the far door banged open, the blizzard blowing in across the room toward a drift
//                                    piling up at your wall (walk into the wind)
//            Sunbeam                 the room's sun in her staff aimed down, its hot beam sweeping the floor end to end
//                                    (jump it, or stand in the parasol's shade)
//            Sceptre Tap             one heavy thump of the staff on whoever's in front of her (step back late)
//   phase 2  Who Let YOU In? (two thirds down)
//            Guest List              her list read off, a DENIED stamp coming down on you (step out late)
//            Cold Shoulder           her coat swirled round her like a matador's cape (out of her reach)
//            Snow Cone Service       snow cones dropped on you from the ceiling, one after another (keep moving)
//   phase 3  This Is MY Summer (a third left)
//            Season's Over           the sun dimmed and frost rolling over the whole room (heal through it)
//            Last Warm Spot          her staff planted, the only warm ring left round the sun in it (get in the ring)
//            Hmph! Hmph!             her head tossed one way, then she spins and tosses it the other (swap sides)
// Damage is a share (`k`) of her own `damage`.

// The summer room's stretch between its doors, and its parasol's shade.
export const FB_ROOM = { x0: 900, x1: 2100, shade: [1540, 1640] };
// Which way she faces (toward the hero).
const facing = (q, p) => Math.sign(p.x - q.x) || 1;
// A lane from her toward the hero (or behind her: `back`), `w` long, starting `gap` out from her.
function lane(q, p, w, { back = false, gap = 0 } = {}) {
  const dir = facing(q, p) * (back ? -1 : 1);
  const x0 = q.x + dir * gap;
  return { kind: 'lane', x: dir > 0 ? x0 : x0 - w, w, flow: dir };
}
export const FB_HOLD = { fbHmph: 0.8, fbDoor: 0.9, fbSun: 0.55, fbTap: 0.6, fbGuest: 0.8, fbShoulder: 0.9, fbCone: 0.6, fbSeason: 1.1, fbWarm: 1.1 };
const z = (look, o) => ({ look, hold: FB_HOLD[look], ...o });

// Door's Open: the door away from you banged open; the wind blows in at you, across the room, for `secs` from when it
// opens, at less than walking pace; the snow it carries piles up as a drift along your wall, landing as the wind dies.
function doorsOpen(q, p, map) {
  const fromLeft = p.x > (FB_ROOM.x0 + FB_ROOM.x1) / 2;
  const dir = fromLeft ? 1 : -1;
  const drift = 300;
  const open = 1.4;
  const secs = 2.2;
  // (the room's art bangs that door's leaf about in the gust: render/frozenpeak/index.js, timed from when it first
  // sees this)
  if (map) map.fpGust = { x: dir > 0 ? FB_ROOM.x0 : FB_ROOM.x1, from: open, secs };
  return [
    z('fbDoor', {
      kind: 'lane', x: dir > 0 ? FB_ROOM.x1 - drift : FB_ROOM.x0, w: drift, k: 1, flow: dir,
      warn: open + secs, wind: { dir, push: 78, from: open }, door: dir > 0 ? FB_ROOM.x0 : FB_ROOM.x1,
    }),
  ];
}
// Sunbeam: the beam swept along the floor from the door behind her to the far one, a stretch at a time, `every`
// seconds apart (each low: jumped clear), never into the parasol's shade.
function sunbeam(q, p, dur) {
  const dir = facing(q, p);
  const seg = 100;
  const every = 0.2;
  const n = Math.ceil((FB_ROOM.x1 - FB_ROOM.x0) / seg);
  const out = [];
  for (let i = 0; i < n; i++) {
    const k0 = dir > 0 ? FB_ROOM.x0 + i * seg : FB_ROOM.x1 - (i + 1) * seg;
    let a = k0;
    let b = k0 + seg;
    // (the shade cut out of it)
    const [s0, s1] = FB_ROOM.shade;
    if (b > s0 && a < s1) {
      if (a >= s0 && b <= s1) continue;
      if (a < s0) b = s0;
      else a = s1;
    }
    out.push(z('fbSun', { kind: 'lane', x: a, w: b - a, low: true, k: 0.8, warn: dur + i * every, flow: dir, i, n }));
  }
  return out;
}
// Snow Cone Service: three cones, each following you until a beat before it drops.
const cones = (q, p, dur) => [0, 0.75, 1.5].map((d, i) => z('fbCone', { kind: 'mark', follow: true, lock: 0.45, x: p.x, w: 70, k: 0.7, warn: dur + d, i }));
// Last Warm Spot: everywhere in the room cold but a ring round her planted staff.
function warmSpot(q, p) {
  const sx = q.x + facing(q, p) * 34;
  const r = 78;
  return [
    z('fbWarm', { kind: 'lane', x: FB_ROOM.x0 - 200, w: sx - r - (FB_ROOM.x0 - 200), k: 1.2, side: -1, ring: { x: sx, r } }),
    z('fbWarm', { kind: 'lane', x: sx + r, w: FB_ROOM.x1 + 200 - (sx + r), k: 1.2, side: 1, ring: { x: sx, r } }),
  ];
}

const STEPS = {
  hmph: { id: 'hmph', name: 'Hmph!', sub: 'Stay in front of her!', dur: 2.0, after: 1.5, make: (q, p) => [z('fbHmph', { ...lane(q, p, 300, { back: true }), k: 0.9 })] },
  door: { id: 'door', name: "Door's Open, Darling", sub: 'Walk into the wind!', dur: 1.4, after: 2.6, make: doorsOpen },
  sunbeam: { id: 'sunbeam', name: 'Sunbeam', sub: 'Jump it, or get in the shade!', dur: 2.2, after: 2.6, make: (q, p) => sunbeam(q, p, 2.2) },
  tap: { id: 'tap', name: 'Sceptre Tap', sub: 'Step back!', dur: 1.8, after: 1.4, make: (q, p) => [z('fbTap', { ...lane(q, p, 130), k: 1.3 })] },
  guest: { id: 'guest', name: 'Guest List', sub: "You're not on it. Step out late!", dur: 2.6, after: 1.6, make: (q, p) => [z('fbGuest', { kind: 'mark', follow: true, lock: 0.55, x: p.x, w: 84, k: 1 })] },
  shoulder: { id: 'shoulder', name: 'Cold Shoulder', sub: 'Out of her reach!', dur: 2.2, after: 1.6, make: (q) => [z('fbShoulder', { kind: 'circle', x: q.x, w: 260, high: true, k: 1 })] },
  cones: { id: 'cones', name: 'Snow Cone Service', sub: 'Keep moving!', dur: 1.6, after: 2.4, make: (q, p) => cones(q, p, 1.6) },
  season: { id: 'season', name: "Season's Over", sub: 'Brace yourself! Heal up!', dur: 3, after: 2, make: (q) => [z('fbSeason', { kind: 'raid', x: q.x, k: 0.55 })] },
  // (3.6 s: from an archer's range, 400 px off, a person reacting in half a second still walks into the ring in time)
  warm: { id: 'warm', name: 'Last Warm Spot', sub: 'Get in the warm ring!', dur: 3.6, after: 2, make: warmSpot },
  hmph2: {
    id: 'hmph2', name: 'Hmph! Hmph!', sub: 'Then swap sides!', dur: 2.0, after: 2.2,
    make: (q, p) => [z('fbHmph', { ...lane(q, p, 300, { back: true }), k: 0.9 }), z('fbHmph', { ...lane(q, p, 300), k: 0.9, warn: 3.1, second: true })],
  },
};

export const FUBUKI = {
  color: '#5a4fb0', light: '#fff2c4',
  damage: 320,
  moves: [],
  adds: { at: [], mob: null },
  rotation: {
    intro: { id: 'entrance', name: 'Not on the List', sub: 'She takes a good long look at you.', dur: 3.6, after: 1.2, pose: 'entrance' },
    phases: [
      { at: 1, list: [STEPS.hmph, STEPS.tap, STEPS.door, STEPS.sunbeam, STEPS.tap] },
      { at: 0.66, line: 'Who let YOU in?', lineSub: 'Shoes. OFF. The grass is new.', list: [STEPS.guest, STEPS.hmph, STEPS.shoulder, STEPS.door, STEPS.cones, STEPS.tap, STEPS.sunbeam] },
      { at: 0.33, line: 'This is MY summer!', lineSub: 'I am turning it OFF.', list: [STEPS.season, STEPS.warm, STEPS.hmph2, STEPS.guest, STEPS.shoulder, STEPS.cones, STEPS.door, STEPS.sunbeam] },
    ],
  },
};
