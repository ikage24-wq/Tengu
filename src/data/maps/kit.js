// Shared pieces the maps in this folder are built from (moved out of data/maps.js as they were).

export const G = 380; // every room's floor

export const packAt = (id, x, y, ...mobs) => mobs.map((mob, i) => ({ mob, x: x + (i - (mobs.length - 1) / 2) * 34, y, pack: id }));
// A pack that waits disguised as part of its room and gives itself away as you come near (the Moonlit
// Manor's residents, 2026-11-29): each [mob, lurk], a little wider apart so their props stand clear
// (world/dungeon.js engage, render/manorlurk.js).
export const lurkAt = (id, x, y, ...mobs) => mobs.map(([mob, lurk], i) => ({ mob, lurk, x: x + (i - (mobs.length - 1) / 2) * 50, y, pack: id }));
export const HEDGE = ['topiarydryad', 'hedge'];
export const LAMP = ['lanternghost', 'lamp'];
export const FRAME = ['ghostmaid', 'frame'];
export const ALCOVE = ['candlebride', 'alcove'];
export const SEWING = ['porcelaindoll', 'sewing'];
export const CUP = ['teahatter', 'cup'];
export const DUST = ['ghostmaid', 'dust'];
// (Rootwood Hollow's minions in their disguises, render/hollowlurk.js)
export const TRUG = ['tansy', 'basket'];
export const SHROOMS = ['rufus', 'shrooms'];
export const BUSH = ['dudley', 'bramble'];
export const POD = ['wicket', 'pod'];
export const HEAP = ['cobnut', 'acorns'];
export const LANTERN = ['lucette', 'lantern'];

// What every manor room's look shares: moonlit violet, its own backdrop, the manor's own stone.
export const MANOR_OUT = { skyline: 'manor', material: 'manorgarden', critters: ['firefly'], drift: 'mote', face: 'moon', light: 'dusk' };
export const MANOR_IN = { skyline: 'manorhall', material: 'manor', critters: [], drift: 'mote', face: null, light: 'cave', ceiling: 'manor' };

export const SEA_LOOK = { skyline: 'reef', material: 'reef', critters: [], drift: 'bubble', face: null, light: 'cave', ceiling: false };

export const FAIR_OUT = { skyline: 'carnival', material: 'carnival', critters: ['firefly'], drift: 'confetti', face: 'moon', light: 'dusk', stars: true };
export const FAIR_IN = { skyline: 'bigtop', material: 'carnival', critters: [], drift: 'confetti', face: null, light: 'cave' };

export const STAR_OUT = { skyline: 'stars', material: 'starstone', critters: ['firefly'], drift: 'sparkle', face: 'moon', light: 'ridge', stars: true };
export const STAR_IN = { skyline: 'starhall', material: 'starstone', critters: [], drift: 'sparkle', face: null, light: 'cave', ceiling: 'manor' };

export const SUGAR = { skyline: 'candy', material: 'candy', critters: ['butterfly'], drift: 'sprinkle', face: 'sun', light: 'dusk' };
export const SUGAR_IN = { skyline: 'candycave', material: 'candy', critters: [], drift: 'sprinkle', face: null, light: 'cave' };

export const STAGE = { material: 'stage', critters: [], drift: 'sparkle', face: null, light: 'cave' };

export const WHALE = { skyline: 'whaleback', material: 'whaleskin', critters: ['gull'], drift: 'sparkle', face: 'sun' };

// ---------- The queens' trial arenas ----------
//
// Each queen waits in her own arena at the end of her region (story chapters 3-6): one open floor
// with a ledge on each side to get up on when the floor itself is about to be hit. `trial` names
// the queen's trial (data/story.js); the arena is yours alone. After her trial she also comes back
// on her region's map now and then (the spawn `after` her trial quest).
export const arena = (id, name, theme, town, world, look, deco, back) => ({
  id, name, theme, town, world, trial: id, look,
  width: 1400, height: 560, groundY: 480,
  terrain: [[0, 480], [1400, 480]],
  platforms: [{ x: 120, y: 400, w: 300 }, { x: 980, y: 400, w: 300 }, { x: 560, y: 330, w: 280, thick: 40 }],
  ropes: [{ x: 600, top: 330, bottom: 480, ladder: true }],
  portals: [{ id: 'west', x: 40, y: 480, to: back[0], toPortal: back[1] }],
  npcs: [],
  deco,
  spawns: [],
});
