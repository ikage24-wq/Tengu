// Sprout Village's people and places, for the townspeople's brain (world/townlife/brain.js; docs/design/
// town-life.md). Every person here lives their own day: who they are, where they live and work, what they like and
// who they like; the brain does the rest. (Positions keep with data/maps.js sprout and render/sproutvillage/layout.js.)
//
// traits (0..1, 0.5 is ordinary): rhythm (0 up with the sun .. 1 a night owl), social, diligence, curiosity, appetite,
// cheer, chatter, brave, homebody (likes staying home), outdoorsy.
// likes: food (what they buy and cook), acts (what they do for fun, by activity id), places (place ids).
// bonds: how they feel about each other (-1 .. 1; friends seek each other out, rivals bicker).
// home: { door: x } (a door on the map they go in and out of) or { road: x } (they live further out and walk off
// along that road). job: { at: x | place, from, to, kind } (hours of the game's day; their post), or a moving job.

import { TOWNLIFE_EDITS } from '../edits/townlife.js';

export const SPROUT_LIFE = {
  map: 'sprout',
  // Where things are. tags say what a place is good for; `seat` places have room for `room` people side by side.
  places: {
    // homes and doors
    farmDoor: { x: 1180, tags: ['door'] },
    millDoor: { x: 2810, tags: ['door'] },
    towerDoor: { x: 3610, tags: ['door'] },
    lodgeDoor: { x: 3990, tags: ['door'] },
    roadWest: { x: 900, tags: ['road'], out: 'down the Coinbridge road' },
    roadEast: { x: 4840, tags: ['road'], out: 'out to Petal Meadow' },
    // food
    bakery: { x: 1575, tags: ['buy', 'food'], sells: 'bread', keeper: 'poppy', shelter: true },
    stove: { x: 2962, tags: ['cook', 'food'] },
    // shops and things to use
    salon: { x: 2256, tags: ['buy', 'shop', 'style'], sells: 'ribbon', keeper: 'lulu', shelter: true },
    goods: { x: 2380, tags: ['buy', 'shop'], sells: 'potion', keeper: 'pip', shelter: true },
    capsule: { x: 2092, tags: ['play', 'gacha'] },
    board: { x: 3254, tags: ['read'] },
    kiosk: { x: 620, tags: ['ask'], keeper: 'mira', shelter: true },
    workshop: { x: 3420, tags: ['craft'], shelter: true },
    // seats
    fountain: { x: 3120, tags: ['seat', 'social', 'view'], seats: [3070, 3170] },
    farmBench: { x: 1215, tags: ['seat'], seats: [1208, 1226] },
    squareStep: { x: 3560, tags: ['seat'], seats: [3520, 3548] },
    // outdoors
    blossomTree: { x: 1780, tags: ['nap', 'nature', 'seat'], seats: [1760, 1800] },
    gateTree: { x: 733, tags: ['nap', 'nature'], seats: [720, 748] },
    bridge: { x: 2580, tags: ['fish', 'view', 'water'] },
    hopscotch: { x: 495, tags: ['play', 'kids'] },
    chickens: { x: 1060, tags: ['feed', 'animals'] },
    windmillRope: { x: 2912, tags: ['heave'], spots: [2890, 2912, 2934] },
    range: { x: 4360, tags: ['archery', 'view'], spots: [4345, 4370, 4320] },
    square: { x: 3300, tags: ['dance', 'social', 'stroll'] },
    meadowGate: { x: 4760, tags: ['nature', 'view'] },
    // shelter from rain (awnings and porches)
    lodgePorch: { x: 3940, tags: ['shelter'] },
    workshopRoof: { x: 3400, tags: ['shelter'] },
  },

  people: {
    // ----- the named townsfolk (data/npcs.js) -----
    mira: {
      who: 'npc', home: { door: 1180 }, job: { at: 620, from: 7, to: 18, kind: 'guide' },
      traits: { rhythm: 0.15, social: 0.95, diligence: 0.8, curiosity: 0.7, appetite: 0.6, cheer: 0.95, chatter: 0.95, brave: 0.5, homebody: 0.3, outdoorsy: 0.6 },
      likes: { food: ['bread', 'tea'], acts: ['chat', 'read', 'garden', 'watch'], places: ['fountain', 'gateTree'] },
      bonds: { posy: 0.8, pip: 0.6, lulu: 0.4, clover: 0.6, kestrel: 0.5, malvina: 0.15, fennel: 0.7, poppy: 0.6 },
    },
    lulu: {
      who: 'npc', home: { road: 900 }, job: { at: 2256, from: 9, to: 19, kind: 'shop' },
      traits: { rhythm: 0.75, social: 0.8, diligence: 0.55, curiosity: 0.6, appetite: 0.4, cheer: 0.7, chatter: 0.9, brave: 0.4, homebody: 0.2, outdoorsy: 0.3 },
      likes: { food: ['cake', 'tea'], acts: ['style', 'shop', 'chat', 'gacha'], places: ['salon', 'fountain'] },
      bonds: { pip: 0.35, posy: 0.6, mira: 0.4, malvina: 0.5, kestrel: -0.2, clover: 0.3 },
    },
    pip: {
      who: 'npc', home: { road: 900 }, job: { at: 2380, from: 6, to: 21, kind: 'shop' },
      // (Pip hasn't left her shop in eleven years, until her lunch quest: then she takes breaks, and loves them.)
      bound: { quest: 'pip_lunch', until: 'done' },
      traits: { rhythm: 0.3, social: 0.6, diligence: 1, curiosity: 0.8, appetite: 0.7, cheer: 0.75, chatter: 0.8, brave: 0.35, homebody: 0.5, outdoorsy: 0.5 },
      likes: { food: ['bread', 'pie'], acts: ['shop', 'watch', 'fish', 'trip'], places: ['goods', 'bridge'] },
      bonds: { lulu: 0.35, mira: 0.6, poppy: 0.7, posy: 0.4, clover: 0.4 },
    },
    posy: {
      who: 'npc', home: { road: 4840 }, job: { at: 3254, from: 8, to: 17, kind: 'board' },
      traits: { rhythm: 0.5, social: 1, diligence: 0.6, curiosity: 0.7, appetite: 0.6, cheer: 1, chatter: 1, brave: 0.6, homebody: 0.1, outdoorsy: 0.7 },
      likes: { food: ['cake', 'bread'], acts: ['chat', 'dance', 'play', 'read'], places: ['square', 'fountain'] },
      bonds: { mira: 0.8, lulu: 0.6, clover: 0.7, kestrel: 0.5, pip: 0.4, malvina: 0.3, pippa: 0.6, tobi: 0.6 },
    },
    clover: {
      who: 'npc', home: { road: 4840 }, job: { at: 4110, from: 7, to: 16, kind: 'animals' },
      traits: { rhythm: 0.1, social: 0.7, diligence: 0.75, curiosity: 0.6, appetite: 0.8, cheer: 0.85, chatter: 0.75, brave: 0.6, homebody: 0.3, outdoorsy: 1 },
      likes: { food: ['carrot', 'bread'], acts: ['animals', 'garden', 'nap', 'chat'], places: ['blossomTree', 'chickens', 'meadowGate'] },
      bonds: { kestrel: 0.55, posy: 0.7, mira: 0.6, hob: 0.7, lulu: 0.3 },
    },
    kestrel: {
      who: 'npc', home: { door: 3990 }, job: { at: 3860, from: 6, to: 17, kind: 'teach' },
      traits: { rhythm: 0.05, social: 0.35, diligence: 0.95, curiosity: 0.4, appetite: 0.5, cheer: 0.35, chatter: 0.3, brave: 0.95, homebody: 0.5, outdoorsy: 0.9 },
      likes: { food: ['bread', 'jerky'], acts: ['archery', 'watch', 'help'], places: ['range', 'bridge'] },
      bonds: { clover: 0.4, wren: 0.6, alder: 0.5, mira: 0.5, lulu: -0.2, posy: 0.3 },
    },
    malvina: {
      who: 'npc', home: { door: 3610 }, job: { at: 3560, from: 10, to: 23, kind: 'villain' },
      // (her rounds of the island: data/townsfolk.js has her in the other towns at these hours)
      away: [[6, 10, 900], [12, 16, 900], [18, 22, 4840]],
      traits: { rhythm: 0.9, social: 0.3, diligence: 0.6, curiosity: 0.6, appetite: 0.5, cheer: 0.5, chatter: 0.7, brave: 0.7, homebody: 0.8, outdoorsy: 0.2 },
      likes: { food: ['cake'], acts: ['scheme', 'read', 'style'], places: ['towerDoor', 'squareStep'] },
      bonds: { lulu: 0.5, posy: 0.2, mira: 0.1, pip: -0.3, kestrel: -0.3 },
    },
    // ----- the residents (data/townsfolk.js, act 'life') -----
    wren: {
      who: 'folk', home: { road: 4840 }, job: { place: 'range', from: 8, to: 15, kind: 'archery' },
      traits: { rhythm: 0.4, social: 0.6, diligence: 0.7, curiosity: 0.5, appetite: 0.7, cheer: 0.7, chatter: 0.6, brave: 0.7, homebody: 0.3, outdoorsy: 0.8 },
      likes: { food: ['bread', 'pie'], acts: ['archery', 'chat', 'fish'], places: ['range', 'bridge'] },
      bonds: { alder: 0.8, kestrel: 0.7, pippa: 0.3 },
    },
    alder: {
      who: 'folk', home: { road: 4840 }, job: { place: 'range', from: 9, to: 15, kind: 'archery' },
      traits: { rhythm: 0.6, social: 0.5, diligence: 0.4, curiosity: 0.5, appetite: 0.9, cheer: 0.5, chatter: 0.5, brave: 0.5, homebody: 0.4, outdoorsy: 0.6 },
      likes: { food: ['pie', 'bread', 'cake'], acts: ['archery', 'nap', 'eat'], places: ['range', 'blossomTree'] },
      bonds: { wren: 0.8, kestrel: 0.5, poppy: 0.6 },
    },
    pippa: {
      who: 'folk', kid: true, home: { road: 900 }, job: { place: 'hopscotch', from: 8, to: 11, kind: 'play' },
      traits: { rhythm: 0.2, social: 0.9, diligence: 0.2, curiosity: 1, appetite: 0.8, cheer: 1, chatter: 0.9, brave: 0.8, homebody: 0.2, outdoorsy: 0.9 },
      likes: { food: ['cake', 'candy'], acts: ['play', 'tag', 'gacha', 'watch', 'animals'], places: ['hopscotch', 'fountain', 'capsule'] },
      bonds: { tobi: 0.9, posy: 0.6, kestrel: 0.5, clover: 0.6, fennel: 0.5 },
    },
    tobi: {
      who: 'folk', kid: true, home: { road: 900 }, job: { place: 'hopscotch', from: 8, to: 11, kind: 'play' },
      traits: { rhythm: 0.35, social: 0.8, diligence: 0.2, curiosity: 0.9, appetite: 0.9, cheer: 0.8, chatter: 0.7, brave: 0.4, homebody: 0.3, outdoorsy: 0.8 },
      likes: { food: ['candy', 'cake'], acts: ['play', 'tag', 'watch', 'archery'], places: ['hopscotch', 'range'] },
      bonds: { pippa: 0.9, wren: 0.5, posy: 0.5 },
    },
    fennel: {
      who: 'folk', old: true, home: { door: 2810 }, job: null,
      traits: { rhythm: 0, social: 0.7, diligence: 0.4, curiosity: 0.5, appetite: 0.5, cheer: 0.6, chatter: 0.95, brave: 0.3, homebody: 0.6, outdoorsy: 0.6 },
      likes: { food: ['tea', 'bread'], acts: ['sit', 'chat', 'feed', 'watch', 'nap'], places: ['farmBench', 'fountain', 'chickens'] },
      bonds: { mira: 0.7, pippa: 0.5, tobi: 0.4, hob: 0.6, bram: 0.4 },
    },
    bram: {
      who: 'folk', home: { road: 900 }, job: { place: 'windmillRope', from: 7, to: 16, kind: 'heave', lead: true },
      traits: { rhythm: 0.2, social: 0.6, diligence: 0.8, curiosity: 0.3, appetite: 0.9, cheer: 0.6, chatter: 0.6, brave: 0.7, homebody: 0.4, outdoorsy: 0.6 },
      likes: { food: ['pie', 'bread'], acts: ['help', 'eat', 'chat'], places: ['windmillRope', 'stove'] },
      bonds: { dot: 0.7, lump: 0.6, fennel: 0.4 },
    },
    dot: {
      who: 'folk', home: { road: 900 }, job: { place: 'windmillRope', from: 7, to: 16, kind: 'heave' },
      traits: { rhythm: 0.4, social: 0.8, diligence: 0.6, curiosity: 0.6, appetite: 0.6, cheer: 0.8, chatter: 0.9, brave: 0.5, homebody: 0.3, outdoorsy: 0.5 },
      likes: { food: ['cake', 'tea'], acts: ['chat', 'shop', 'help'], places: ['windmillRope', 'salon'] },
      bonds: { bram: 0.7, lump: 0.5, lulu: 0.5, pip: 0.45 },
    },
    lump: {
      who: 'folk', home: { road: 4840 }, job: { place: 'windmillRope', from: 8, to: 16, kind: 'heave' },
      traits: { rhythm: 0.7, social: 0.4, diligence: 0.5, curiosity: 0.3, appetite: 1, cheer: 0.5, chatter: 0.3, brave: 0.6, homebody: 0.5, outdoorsy: 0.5 },
      likes: { food: ['pie', 'bread', 'cake'], acts: ['nap', 'eat', 'help'], places: ['blossomTree', 'stove'] },
      bonds: { bram: 0.6, dot: 0.5, alder: 0.5 },
    },
    // new residents, each with a job that moves about the town
    wick: {
      who: 'folk', home: { door: 2810 }, job: { kind: 'lamps', dusk: true },
      traits: { rhythm: 0.65, social: 0.5, diligence: 0.85, curiosity: 0.6, appetite: 0.5, cheer: 0.6, chatter: 0.5, brave: 0.5, homebody: 0.5, outdoorsy: 0.6 },
      likes: { food: ['tea', 'bread'], acts: ['read', 'watch', 'sit'], places: ['fountain', 'bridge'] },
      bonds: { fennel: 0.6, mira: 0.5, malvina: 0.55 },
    },
    pell: {
      who: 'folk', home: { road: 900 }, job: { kind: 'mail', from: 8, to: 12 },
      traits: { rhythm: 0.1, social: 0.75, diligence: 0.75, curiosity: 0.7, appetite: 0.6, cheer: 0.8, chatter: 0.85, brave: 0.4, homebody: 0.2, outdoorsy: 0.7 },
      likes: { food: ['bread', 'tea'], acts: ['chat', 'stroll', 'read'], places: ['board', 'fountain'] },
      bonds: { mira: 0.6, posy: 0.6, malvina: 0.2, kestrel: 0.3, pip: 0.55 },
    },
    hob: {
      who: 'folk', home: { door: 1180 }, job: { place: 'chickens', from: 6, to: 12, kind: 'animals' },
      traits: { rhythm: 0.05, social: 0.45, diligence: 0.9, curiosity: 0.4, appetite: 0.8, cheer: 0.6, chatter: 0.4, brave: 0.6, homebody: 0.6, outdoorsy: 0.95 },
      likes: { food: ['bread', 'pie'], acts: ['feed', 'garden', 'sit', 'nap'], places: ['chickens', 'farmBench'] },
      bonds: { clover: 0.7, fennel: 0.6, mira: 0.5, pip: 0.4 },
    },
  },
};

// The game's towns with a brain, by map id.
export const TOWN_LIFE = { sprout: SPROUT_LIFE };
// (people's days made in the studio's People maker, laid over each town's own: data/edits/townlife.js)
for (const [town, e] of Object.entries(TOWNLIFE_EDITS)) {
  const T = TOWN_LIFE[town];
  if (!T) continue;
  for (const [id, p] of Object.entries(e.people ?? {})) T.people[id] = p === null ? undefined : { ...(T.people[id] ?? {}), ...p };
  for (const id of Object.keys(T.people)) if (T.people[id] === undefined) delete T.people[id];
}
