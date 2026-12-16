// Ember Crag (remade from scratch 2026-12-16, docs/remakes/ember-crag.md): the First Smith was as big as a hill, and she
// left her tools lying about, so the warriors moved in. Painted (render/hotiron/, `painted: 'hotiron'`). West to east: her
// horseshoe (the gate to Windy Canyon); the Training Yard (two dummies on springs, a shield you can bounce on); her horned
// helmet, the Warrior Hall; her gauntlet, Rowan's house, still holding a file; the Arena Plateau, the face of her anvil, with
// her tongs standing over it holding a bar that's never gone cold; Hearth Square under the Crag Blade (the player's pick
// "The Sword in the Crag", a display only), still cooling; a thimble somebody lives in; her hammer, gone through Tora's roof
// and never taken out, its handle the bridge up to the sword; the crucible rail; the Great Forge, a cast-iron dragon of a
// stove whose limp wing is its bellows (no wind, so its fire burns low); a tankard somebody lives in; the Moonlit Ridge road.
export default {
  id: 'crag', plaza: 2540, fountain: false, name: 'Ember Crag', theme: 'crag', isTown: true, town: 'crag', job: 'warrior', world: { x: 196, y: 50 },
  // The town stove (data/cooking.js), the craft bench (data/crafting.js) by Tora's Forge, the capsule machine.
  stove: 2952,
  bench: 3500,
  gacha: 3612,
  width: 4720, height: 1010, groundY: 940,
  // (what's underfoot (audio/listen.js groundOf): the street is cinder, the arena iron; everything up on her tools is hard as stone)
  underfoot: { floor: [[1540, 2310, 'stone'], 'sand'], ledge: 'stone', shield: 'wood', horn: 'stone', dome: 'stone', fist: 'stone', file: 'stone', rung: 'stone', ingot: 'stone', chain: 'stone', rock: 'stone', guard: 'stone', pommel: 'stone', handle: 'wood', face: 'stone', crucible: 'stone', back: 'stone', wing: 'wood', tail: 'stone', joint: 'stone' },
  look: { painted: 'hotiron', floor: 'painted', ropes: 'painted', homesSigned: true, props: [], edges: null, clouds: false, noFace: true, drift: false, settle: false, rainbow: 0, critters: [], noAmbient: true, light: 'emberglow', faceAt: 0.32, sky: ['#8cb0ee', '#ffc8cc', '#ffe8bc'], far: '#dcb4dc', mid: '#dc9cc0', midTrim: '#b884bc', material: 'canyon', propKeep: 0.8 },
  // The street; up the anvil's horn onto its face; down its heel to the square; a step up to Forge Row.
  terrain: [[0, 940], [1470, 940], [1600, 868], [2250, 868], [2370, 940], [2990, 940], [3040, 914], [4720, 914]],
  platforms: [
    // the Yard's old shield, hide side up
    { x: 596, y: 894, w: 92, bare: true, art: 'shield', noSpawn: true },
    // the Hall: horn, dome, horn
    { x: 640, y: 772, w: 116, bare: true, art: 'horn' },
    { x: 774, y: 656, w: 252, pts: [[774, 704], [836, 668], [900, 656], [964, 668], [1026, 704]], bare: true, art: 'dome' },
    { x: 1044, y: 772, w: 116, bare: true, art: 'horn' },
    // Rowan's gauntlet, and the file in it
    { x: 1200, y: 720, w: 168, bare: true, art: 'fist' },
    { x: 1368, y: 700, w: 402, pts: [[1368, 720], [1770, 700]], bare: true, art: 'file' },
    // up the tongs to what they're holding
    { x: 1806, y: 622, w: 76, bare: true, art: 'rung' }, { x: 1892, y: 542, w: 76, bare: true, art: 'rung' }, { x: 1978, y: 622, w: 76, bare: true, art: 'rung' },
    { x: 1862, y: 462, w: 136, bare: true, art: 'ingot' },
    // the chain from the tongs to the Crag Blade
    { x: 2010, y: 466, w: 394, pts: [[2010, 466], [2100, 498], [2207, 511], [2314, 497], [2404, 462]], bare: true, art: 'chain' },
    { x: 2440, y: 716, w: 200, bare: true, art: 'rock' },
    { x: 2410, y: 440, w: 260, bare: true, art: 'guard' },
    { x: 2500, y: 250, w: 80, bare: true, art: 'pommel' },
    // her hammer: down the handle to its head
    { x: 2700, y: 450, w: 442, pts: [[2700, 450], [3142, 648]], bare: true, art: 'handle' },
    { x: 3158, y: 555, w: 164, pts: [[3158, 555], [3322, 628]], bare: true, art: 'face' },
    // the crucible rail: one parked, one running
    { x: 3364, y: 640, w: 76, bare: true, art: 'crucible' },
    { x: 3482, y: 612, w: 80, bare: true, art: 'crucible', drift: { dx: 390, period: 14 } },
    // the Great Forge: her back, the pump of her bellows (it throws you), the end of her tail
    { x: 3990, y: 600, w: 190, pts: [[3990, 622], [4040, 606], [4085, 600], [4130, 606], [4180, 622]], bare: true, art: 'back' },
    { x: 4226, y: 838, w: 88, bare: true, art: 'wing', noSpawn: true },
    { x: 4222, y: 538, w: 78, bare: true, art: 'joint' }, { x: 4330, y: 454, w: 72, bare: true, art: 'tail' },
  ],
  ropes: [
    { x: 1120, top: 772, bottom: 940, ladder: true },
    { x: 2472, top: 716, bottom: 940, ladder: true },
    { x: 2612, top: 440, bottom: 716, ladder: true },
    { x: 2540, top: 250, bottom: 440, ladder: true },
    { x: 3997, top: 620, bottom: 914, ladder: true },
  ],
  springs: [
    { x: 642, y: 894, w: 88, sag: 8, up: 252, kind: 'painted', art: 'shield' },
    { x: 4270, y: 838, w: 84, sag: 8, up: 420, kind: 'painted', art: 'wing' },
  ],
  // The town's painted scenery (render/hotiron/), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'bits', x: 272, k: 1 }, { kind: 'dummy', x: 330 }, { kind: 'dummy', x: 430 }, { kind: 'rack', x: 532 },
    { kind: 'helmet', x: 900 },
    { kind: 'gauntlet', x: 1284 }, { kind: 'bits', x: 1186, k: 3 }, { kind: 'bits', x: 1437, k: 0 },
    { kind: 'tongs', x: 1930, y: 520, foot: 316 },
    { kind: 'bits', x: 2158, k: 2 }, { kind: 'sword', x: 2540 },
    { kind: 'hearth', x: 2540 },
    { kind: 'board', x: 2706 },
    { kind: 'thimble', x: 2840 },
    { kind: 'tora', x: 3240 },
    { kind: 'forge', x: 4090 },
    { kind: 'tankard', x: 4484 },
  ],
  portals: [
    { id: 'start', x: 2392, y: 940, hidden: true },
    { id: 'south', x: 84, y: 940, to: 'canyon', toPortal: 'north', way: true, signed: true, wipe: ['#ffd6b0', '#fff0e2'], art: { kind: 'horseshoe', light: '#ffe0b0' } },
    { id: 'ridge', x: 4636, y: 914, to: 'ridge', toPortal: 'west', label: 'Moonlit Ridge', way: true, signed: true, wipe: ['#8a8ad8', '#e0d8ff'], art: { kind: 'calipers', light: '#d8d0ff' } },
  ],
  npcs: [{ id: 'brann', x: 990 }, { id: 'posy', x: 2634 }, { id: 'tora', x: 3404 }],
  // Its districts, left to right, each named as you walk in (the town rules).
  zonesBy: 'x',
  zones: [
    { name: 'Training Yard', from: 0, color: '#c97a3a' },
    { name: 'Arena Plateau', from: 1480, color: '#d0504a' },
    { name: 'Hearth Square', from: 2372, color: '#c8643c' },
    { name: 'Forge Row', from: 3000, color: '#e0703a' },
  ],
  // Night light only where something gives it.
  lamps: [
    { x: 1044, y: 848, art: 'lantern' }, { x: 1650, y: 812, art: 'brazier' }, { x: 2206, y: 812, art: 'brazier' }, { x: 1930, y: 476, c: '#ffb070', art: 'ingot', fire: true },
    { x: 2540, y: 884, c: '#ffb070', art: 'hearth', fire: true }, { x: 3384, y: 842, c: '#ffb070', art: 'lantern' }, { x: 3800, y: 876, c: '#ffb070', art: 'forge', fire: true },
  ],
  // (nobody idles in the Great Forge's mouth: an adventurer's steady spot there moves to its edge)
  standClear: [[3736, 3868]],
  deco: [],
  cottages: [],
  townPieces: [],
  spawns: [],
};
