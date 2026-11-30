// Fun city's generators (docs/library.md, pack 12 City life): bouncy buildings, candy colours, silly signs. Its palette
// (made the Colours tool's way from its key colours: bubblegum pink, mint, lemon, and the candy shop's cherry, lilac,
// sky, tangerine, grape and lime), its prop families (fun city's own: a wacky tube man, curly lollipop lamps, a
// mailbox on a spring, jelly-bean cars, a balloon cart, a squishy sofa bench, wobbly houses, an ice cream cone kiosk,
// a teacup planter, pogo sticks, a rocket ride, pinwheels, lollipop trees, a gift-box shop, a bubble machine, a giant
// donut sign, an umbrella table, a candy clock tower; and the city kit in candy colours: traffic lights, silly signs,
// bus stops, candy-striped hydrants, bins, snack machines, the bus, food trucks, shop fronts, billboards, neon...),
// the saved picks, its backgrounds and its effects. Every family drafts from a seed (never Math.random).
import { paletteOf, family } from '../downtown/kit.js';
import { streetLamp, trafficLight, streetSign, cones, cityBench, busStop, hydrant, postBox, litterBin, vendingMachine, planter, cityTree, hangingBasket, fountain, sculpture, chalkBoard, crosswalk, bollards } from '../downtown/kitstreet.js';
import { car, cityBus, foodTruck, bicycle, foodCart } from '../downtown/kitcars.js';
import { shopFront, awning, billboard, phoneBooth, neonSign, stringLights, bunting } from '../downtown/kitshops.js';
import { skyline, rowHouses, streetLevel, parkRow, clouds, frame, skies, bgSet } from '../downtown/kitbg.js';
import { fx, twinkleLayers, shoutLayers, confettiLayers, bubbleLayers, neonLayers, coinLayers, emit, drift, glyph, icons, sparkles, ring, halo } from '../downtown/kitfx.js';
import { tubeMan, curlyLamp, springBox, jellyCar, balloonCart, sofaBench, wobblyHouse, coneKiosk, teacupPlanter, pogoRack, rocketRide, pinwheelStand, lollipopTree, giftShop, bubbleMachine, donutSign, umbrellaTable, clockTower } from './kit.js';

export const THEME = 'fun_city';
export const PALETTE = paletteOf('fun', {
  pink: '#ff8ad0',
  mint: '#8af0d8',
  yellow: ['#fffef2', '#fff2a0', '#ffe25a', '#e0a820', '#8a5a1e'],
  cherry: [354, 0.78, 0.6],
  lilac: [268, 0.62, 0.7],
  sky: [204, 0.78, 0.64],
  tangerine: [28, 0.92, 0.6],
  grape: [286, 0.42, 0.48],
  lime: [96, 0.62, 0.54],
  choc: [18, 0.4, 0.44],
  stone: [256, 0.14, 0.64],
  road: [236, 0.2, 0.52],
  cream: { pale: '#fff0e0' },
  snow: { pale: '#eaeefa' },
});
// Which ramp each part of a piece is painted in.
export const PAL = {
  metal: 'fun_grape', steel: 'slate', iron: 'iron', chrome: 'slate', glass: 'fun_sky', water: 'fun_sky',
  paint: 'fun_cherry', paint2: 'fun_yellow', paint3: 'fun_mint', taxi: 'fun_yellow', cone: 'fun_tangerine',
  housing: 'fun_grape', stop: 'fun_cherry', wait: 'fun_tangerine', go: 'fun_lime',
  wood: 'fun_choc', wicker: 'oak', seat: 'fun_pink', stone: 'fun_stone', road: 'fun_road', brick: 'fun_pink', wall: 'fun_cream',
  leaf: 'fun_lime', leaf2: 'fun_mint', fresh: 'fun_lime', autumn: 'fun_tangerine', autumn2: 'fun_yellow', bloom: 'fun_pink', bloom2: 'fun_yellow', snow: 'fun_snow',
  cloth: 'fun_pink', cloth2: 'cream', sign: 'fun_lilac', sign2: 'fun_sky', sign3: 'fun_yellow', trim: 'fun_grape', door: 'fun_sky',
  letter: 'cream', ink2: 'fun_grape', poster: 'fun_cream', board: 'fun_grape', neon: 'fun_pink', neon2: 'fun_mint', roof: 'fun_cherry', pot: 'fun_tangerine',
};
const P = PAL;
const W4 = ['spring', 'summer', 'autumn', 'winter'];
// [id, name, category, drawer, its settings, { seasons, night, tags }]
const DEFS = [
  ['tube_man', 'Wacky tube man', 'Silly things', tubeMan, { paint: ['paint', 'paint3', 'cloth', 'sign'], paint2: ['paint2', 'paint3'], h: [68, 84], lean: [0.6, 1.4] }, { tags: ['silly', 'wind'] }],
  ['curly_lamp', 'Curly lamp post', 'Street lights', curlyLamp, { h: [70, 86], paint: ['paint', 'cloth', 'sign'] }, { seasons: ['winter'], night: true, tags: ['light'] }],
  ['globe_lamp', 'Candy globe lamp', 'Street lights', streetLamp, { style: ['globe', 'double'], h: [62, 78] }, { seasons: ['winter'], night: true, tags: ['light'] }],
  ['spring_box', 'Spring mailbox', 'Post', springBox, { paint: ['paint3', 'paint', 'sign'] }, { seasons: ['winter'], tags: ['letters', 'bouncy'] }],
  ['jelly_car', 'Jelly-bean car', 'Vehicles', jellyCar, { paint: ['paint', 'cloth', 'paint3', 'sign', 'cone'] }, { seasons: ['winter'], night: true, tags: ['car'] }],
  ['bubble_car', 'Bubble car', 'Vehicles', car, { style: ['bubble', 'mini'], paint: ['cloth', 'paint3', 'sign'], load: ['flowers', 'surf', 'luggage'] }, { seasons: ['winter'], night: true, tags: ['car'] }],
  ['balloon_cart', 'Balloon cart', 'Food carts', balloonCart, { n: [4, 6] }, { tags: ['balloons', 'party'] }],
  ['sofa_bench', 'Squishy sofa bench', 'Benches', sofaBench, { paint: ['paint3', 'sign', 'cloth'], paint2: ['paint', 'paint2'], w: [46, 58] }, { seasons: ['winter'], tags: ['sit'] }],
  ['bench', 'Candy bench', 'Benches', cityBench, { style: ['slats', 'mesh'], w: [44, 54] }, { seasons: ['autumn', 'winter'], tags: ['sit'] }],
  ['wobbly_house', 'Wobbly house', 'Buildings', wobblyHouse, { wall: ['wall', 'cloth', 'paint3', 'sign'], roof: ['paint', 'metal', 'cone'], door: ['door', 'paint2'], w: [40, 50], h: [84, 100], lean: [-4, 5] }, { seasons: ['winter'], night: true, tags: ['house'] }],
  ['cone_kiosk', 'Ice cream cone kiosk', 'Kiosks', coneKiosk, { scoop: ['bloom', 'paint3', 'sign'], word: ['YUM', 'WOW', 'COOL'] }, { seasons: ['winter'], night: true, tags: ['ice cream'] }],
  ['teacup', 'Teacup planter', 'Plants', teacupPlanter, { paint: ['paint3', 'sign', 'cloth'] }, { seasons: W4, tags: ['flowers'] }],
  ['pogo_rack', 'Pogo stick rack', 'Bikes', pogoRack, {}, { seasons: ['winter'], tags: ['bounce', 'play'] }],
  ['rocket_ride', 'Rocket ride', 'Rides', rocketRide, { paint: ['paint', 'cloth', 'sign'], paint2: ['paint3', 'paint2'] }, { night: true, tags: ['ride', 'coins'] }],
  ['pinwheel', 'Pinwheel post', 'Silly things', pinwheelStand, { h: [56, 72] }, { tags: ['wind', 'toy'] }],
  ['lollipop_tree', 'Lollipop tree', 'Trees', lollipopTree, { paint: ['bloom', 'paint3', 'sign', 'paint2'], swirl: ['letter', 'paint'], h: [54, 70] }, { seasons: ['winter'], tags: ['tree', 'sweet'] }],
  ['candy_tree', 'Candy floss tree', 'Trees', cityTree, { h: [66, 80], kind: ['round', 'tall'], guard: [false, true] }, { seasons: W4, tags: ['tree'] }],
  ['gift_shop', 'Gift-box shop', 'Buildings', giftShop, { paint: ['paint3', 'sign', 'cloth'], ribbon: ['paint', 'paint2'], word: ['GIFTS', 'TOYS', 'WOW'] }, { seasons: ['winter'], night: true, tags: ['shop'] }],
  ['bubble_machine', 'Bubble machine', 'Silly things', bubbleMachine, { paint: ['paint3', 'sign', 'cloth'] }, { tags: ['bubbles', 'toy'] }],
  ['donut_sign', 'Giant donut sign', 'Signs', donutSign, { h: [58, 72], icing: ['bloom', 'paint3', 'sign'] }, { seasons: ['winter'], night: true, tags: ['sign', 'sweet'] }],
  ['umbrella_table', 'Umbrella table', 'Tables', umbrellaTable, { cloth: ['cloth', 'paint3', 'sign'] }, { seasons: ['winter'], tags: ['sit', 'cafe'] }],
  ['clock_tower', 'Candy clock tower', 'Clocks', clockTower, { wall: ['wall', 'paint3', 'sign'], roof: ['paint', 'cloth'], h: [96, 120] }, { seasons: ['winter'], night: true, tags: ['time', 'landmark'] }],
  ['traffic_light', 'Candy traffic light', 'Traffic', trafficLight, { style: ['pole', 'arm'], lit: ['green', 'red', 'amber'], street: ['FUN', 'JOY', 'POP'] }, { seasons: ['winter'], night: true, tags: ['road'] }],
  ['sign_here', 'Here and there signs', 'Signs', streetSign, { style: ['arrows'], sway: [true] }, { seasons: ['winter'], tags: ['silly', 'directions'] }],
  ['sign_crossing', 'Crossing sign', 'Signs', streetSign, { style: ['crossing', 'stop'] }, { seasons: ['winter'], tags: ['road'] }],
  ['cones', 'Candy cones', 'Traffic', cones, { kind: ['cones'], n: [2, 3] }, { seasons: ['winter'], tags: ['road'] }],
  ['bus_stop', 'Candy bus stop', 'Bus stops', busStop, { roof: ['curved'], ad: ['icecream', 'donut', 'balloon', 'heart'], word: ['YAY', 'WOW', 'HI!'] }, { seasons: ['winter'], night: true, tags: ['bus', 'sit'] }],
  ['hydrant', 'Candy-cane hydrant', 'Hydrants', hydrant, { paint: ['paint', 'paint3'], cap: ['paint2', 'sign'], stripes: ['letter'] }, { seasons: ['winter'], tags: ['water'] }],
  ['post_pillar', 'Candy post box', 'Post', postBox, { style: ['pillar'], paint: ['cloth', 'sign'], mark: ['heart', 'star'] }, { seasons: ['winter'], tags: ['letters'] }],
  ['recycling', 'Candy recycling bins', 'Bins', litterBin, { style: ['trio'] }, { seasons: ['winter'], tags: ['tidy'] }],
  ['snack_machine', 'Snack machine', 'Machines', vendingMachine, { paint: ['cloth', 'paint3', 'sign'], goods: ['snacks', 'drinks'], word: ['SNAX', 'YUM'], mark: ['star', 'heart'] }, { night: true, tags: ['snacks', 'buy'] }],
  ['bus', 'Candy bus', 'Vehicles', cityBus, { paint: ['paint3', 'cloth'], paint2: ['sign', 'paint'], ad: ['donut', 'icecream', 'balloon'], word: ['YAY', 'WOW'], route: ['7', '99', '1'] }, { seasons: ['winter'], night: true, tags: ['bus'] }],
  ['food_truck', 'Ice cream truck', 'Vehicles', foodTruck, { paint: ['paint3', 'cloth', 'sign'], food: ['icecream', 'donut', 'cup'], stripe: ['paint2', 'cloth'] }, { seasons: ['winter'], night: true, tags: ['food'] }],
  ['candy_cart', 'Candy floss cart', 'Food carts', foodCart, { food: ['icecream', 'balloon', 'cherries'], cloth: ['cloth', 'paint3', 'sign'], paint: ['paint2', 'paint3'] }, { seasons: ['winter'], tags: ['food', 'sweet'] }],
  ['kid_bike', 'Candy bike', 'Bikes', bicycle, { style: ['kid', 'city'], paint: ['cloth', 'paint3', 'sign'], load: ['flowers'] }, { tags: ['ride', 'play'] }],
  ['shop_sweets', 'Sweet shop front', 'Shop fronts', shopFront, { style: ['sweets'], wall: ['brick', 'wall'], cloth: ['cloth', 'paint3'], sign: ['sign', 'metal'], door: ['door'] }, { seasons: ['winter'], night: true, tags: ['shop', 'sweet'] }],
  ['shop_toys', 'Toy shop front', 'Shop fronts', shopFront, { style: ['toys'], wall: ['wall'], cloth: ['paint2', 'paint3'], sign: ['metal'], door: ['paint'] }, { seasons: ['winter'], night: true, tags: ['shop', 'toys'] }],
  ['awning', 'Candy awning', 'Awnings', awning, { cloth: ['cloth', 'paint3', 'sign'], w: [56, 70], stripes: [4, 5] }, { seasons: ['winter'], tags: ['shop'] }],
  ['billboard', 'Silly billboard', 'Billboards', billboard, { style: ['legs', 'pole'], ad: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] }, { seasons: ['winter'], night: true, tags: ['advert', 'silly'] }],
  ['phone_booth', 'Candy phone booth', 'Booths', phoneBooth, { paint: ['cloth', 'paint3', 'sign'] }, { seasons: ['winter'], night: true, tags: ['call'] }],
  ['neon', 'Neon sign', 'Signs', neonSign, { word: ['YAY', 'FUN', 'POP', 'WOW'], mark: ['heart', 'star'] }, { night: true, tags: ['neon'] }],
  ['string_lights', 'Candy string lights', 'Lights', stringLights, { w: [80, 110], sag: [8, 16], n: [6, 9], colours: [true] }, { night: true, tags: ['lights', 'festive'] }],
  ['bunting', 'Candy bunting', 'Lights', bunting, { w: [80, 110], sag: [6, 14], n: [7, 9] }, { tags: ['festive'] }],
  ['fountain', 'Fizzy fountain', 'Fountains', fountain, { w: [24, 32] }, { seasons: ['winter'], tags: ['water'] }],
  ['sculpture', 'Candy sculpture', 'Sculptures', sculpture, { kind: ['rings', 'stack', 'heart', 'twist'], paint: ['cloth', 'paint', 'paint3'] }, { seasons: ['winter'], tags: ['art', 'silly'] }],
  ['crosswalk', 'Rainbow crossing', 'Street', crosswalk, { w: [96, 120], rainbow: [true] }, { tags: ['road', 'crossing'] }],
  ['basket', 'Candy hanging basket', 'Plants', hangingBasket, {}, { seasons: W4, tags: ['flowers'] }],
  ['chalkboard', 'Silly sandwich board', 'Signs', chalkBoard, { word: ['HUGS', 'YAY', 'FREE', 'NAPS'], mark: ['heart', 'star', 'cup'] }, { tags: ['menu', 'silly'] }],
  ['bollards', 'Gumdrop bollards', 'Street', bollards, { n: [3, 4], paint: ['cloth', 'paint3', 'sign'] }, { seasons: ['winter'], tags: ['barrier'] }],
  ['planter', 'Candy planter', 'Plants', planter, { style: ['round', 'trough'], plant: ['ball', 'cone'], pot: ['cloth', 'paint3', 'sign'] }, { seasons: W4, tags: ['plants'] }],
];
export const FAMILIES = DEFS.map(([id, name, cat, draw, spec, o]) => family(THEME, id, name, cat, (s, q, opts) => draw(s, { name, ...q }, opts, P), { spec, ...o }));

// The saved picks: [family, seed, settings]. Each becomes a saved prop with its family's season and night looks.
export const SAVED = [
  ['tube_man', 1, { paint: 'paint', paint2: 'paint2', h: 78, lean: 1 }],
  ['tube_man', 2, { paint: 'paint3', paint2: 'paint2', h: 72, lean: -1 }],
  ['curly_lamp', 1, { h: 80, paint: 'cloth' }],
  ['globe_lamp', 2, { style: 'double', h: 72 }],
  ['spring_box', 1, { paint: 'paint3' }],
  ['jelly_car', 1, { paint: 'cloth' }],
  ['jelly_car', 3, { paint: 'paint3' }],
  ['bubble_car', 1, { style: 'bubble', paint: 'sign', load: 'flowers' }],
  ['balloon_cart', 1, { n: 6 }],
  ['sofa_bench', 1, { paint: 'paint3', paint2: 'paint', w: 52 }],
  ['bench', 2, { style: 'slats', w: 48 }],
  ['wobbly_house', 1, { wall: 'wall', roof: 'paint', door: 'door', w: 46, h: 92, lean: 3 }],
  ['wobbly_house', 2, { wall: 'paint3', roof: 'metal', door: 'paint2', w: 42, h: 88, lean: -3 }],
  ['cone_kiosk', 1, { scoop: 'bloom', word: 'YUM' }],
  ['teacup', 1, { paint: 'paint3' }],
  ['pogo_rack', 1, {}],
  ['rocket_ride', 1, { paint: 'paint', paint2: 'paint3' }],
  ['pinwheel', 1, { h: 64 }],
  ['lollipop_tree', 1, { paint: 'bloom', swirl: 'letter', h: 62 }],
  ['lollipop_tree', 2, { paint: 'paint3', swirl: 'paint', h: 56 }],
  ['candy_tree', 1, { h: 74, kind: 'round', guard: false }],
  ['gift_shop', 1, { paint: 'paint3', ribbon: 'paint', word: 'GIFTS' }],
  ['bubble_machine', 1, { paint: 'sign' }],
  ['donut_sign', 1, { h: 66, icing: 'bloom' }],
  ['umbrella_table', 1, { cloth: 'cloth' }],
  ['clock_tower', 1, { wall: 'wall', roof: 'paint', h: 110 }],
  ['traffic_light', 1, { style: 'pole', lit: 'green', street: 'FUN' }],
  ['sign_here', 1, {}],
  ['sign_crossing', 1, { style: 'crossing' }],
  ['cones', 1, { n: 3 }],
  ['bus_stop', 1, { ad: 'donut', word: 'YAY' }],
  ['hydrant', 1, { paint: 'paint', cap: 'paint2', stripes: 'letter' }],
  ['post_pillar', 1, { paint: 'cloth', mark: 'heart' }],
  ['recycling', 1, {}],
  ['snack_machine', 1, { paint: 'cloth', goods: 'snacks', word: 'SNAX', mark: 'star' }],
  ['bus', 1, { paint: 'paint3', paint2: 'sign', ad: 'donut', word: 'YAY', route: '7' }],
  ['food_truck', 1, { paint: 'paint3', food: 'icecream', stripe: 'paint2' }],
  ['candy_cart', 1, { food: 'icecream', cloth: 'cloth', paint: 'paint3' }],
  ['kid_bike', 1, { style: 'kid', paint: 'cloth' }],
  ['shop_sweets', 1, { wall: 'brick', cloth: 'cloth', sign: 'sign' }],
  ['shop_toys', 1, {}],
  ['awning', 1, { cloth: 'paint3', w: 62, stripes: 5 }],
  ['billboard', 1, { style: 'legs', ad: 4 }],
  ['billboard', 2, { style: 'pole', ad: 6 }],
  ['phone_booth', 1, { paint: 'sign' }],
  ['neon', 1, { word: 'YAY', mark: 'heart' }],
  ['string_lights', 1, { w: 100, sag: 12, n: 8 }],
  ['bunting', 1, { w: 100, sag: 10, n: 9 }],
  ['fountain', 1, { w: 28 }],
  ['sculpture', 1, { kind: 'rings', paint: 'cloth' }],
  ['crosswalk', 1, { w: 112 }],
  ['basket', 1, {}],
  ['chalkboard', 1, { word: 'HUGS', mark: 'heart' }],
  ['bollards', 1, { n: 3, paint: 'cloth' }],
  ['planter', 1, { style: 'round', plant: 'cone', pot: 'paint3' }],
];

// ---------- backgrounds ----------
const SKY = skies({
  dawn: ['#b8a0e8', '#ffc0dc', '#fff0c8'],
  day: ['#8ac8ff', '#c8e8ff', '#fff4fa'],
  golden: ['#a8a0e8', '#ffc8a8', '#fff0b0'],
  dusk: ['#6a4aa8', '#e88ac0', '#ffc0a0'],
  night: ['#22184e', '#3a2a74', '#6a4a98'],
});
const LEAF = { autumn: { fun_lime: 'fun_tangerine' }, spring: { fun_lime: 'fun_pink' }, winter: { fun_lime: 'fun_snow', fun_mint: 'fun_snow' } };
const W = 640;
const common = { theme: THEME, w: W, sky: SKY, snowRamp: 'fun_snow', leafSwap: LEAF };
const CANDY = ['fun_pink', 'fun_mint', 'fun_yellow', 'fun_lilac', 'fun_sky', 'fun_tangerine'];
export const BACKGROUNDS = [
  () => bgSet({
    ...common, id: 'fun_city_bouncy_skyline', name: 'Bouncy skyline', tags: ['skyline', 'candy', 'wobbly'],
    layers: [
      { id: 'clouds', name: 'Candy clouds', depth: 0.04, scroll: 0.1, y: 200, w: W, haze: 0.08, L: clouds(41, { w: W, n: 4, y: -120, size: 1.15, ramp: 'fun_cream' }) },
      { id: 'far_towers', name: 'Far towers', depth: 0.16, scroll: 0.2, y: 262, w: W, haze: 0.5, L: skyline(42, { w: W, n: 11, hMin: 70, hMax: 160, wMin: 24, wMax: 46, ramps: ['fun_lilac', 'fun_sky', 'fun_pink'], tones: [0.6, 0.9], kind: 'far', roofs: ['dome', 'spire', 'peak', 'dome'], wobble: 6 }) },
      { id: 'mid_towers', name: 'Bouncy towers', depth: 0.38, scroll: 0.38, y: 290, w: W, haze: 0.2, L: skyline(43, { w: W, n: 8, hMin: 60, hMax: 130, wMin: 34, wMax: 58, ramps: CANDY, tones: [0.5, 0.8], kind: 'mid', winRamp: 'fun_sky', roofs: ['dome', 'peak', 'spire', 'antenna', 'dome'], roofRamps: ['fun_cherry', 'fun_grape', 'fun_mint', 'fun_yellow'], wobble: 8 }) },
      { id: 'houses', name: 'Candy houses', depth: 0.62, scroll: 0.62, y: 322, w: W, haze: 0.06, L: rowHouses(44, { w: W, n: 6, hMin: 78, hMax: 108, ramps: ['fun_pink', 'fun_mint', 'fun_yellow', 'fun_lilac', 'fun_cream'], trim: 'fun_cream', winRamp: 'fun_sky', roofRamp: 'fun_cherry', leaf: 'fun_lime', wood: 'fun_choc', trees: 2, awnings: ['fun_cherry', 'fun_sky', 'fun_tangerine'], doorRamps: ['fun_sky', 'fun_cherry', 'fun_grape'] }) },
      { id: 'street', name: 'Candy street', depth: 0.86, scroll: 0.86, y: 352, w: W, haze: 0, L: streetLevel(45, { w: W, ramps: ['fun_cream', 'fun_pink', 'fun_mint'], winRamp: 'fun_sky', metal: 'fun_grape', leaf: 'fun_lime', wood: 'fun_choc', awnings: ['fun_cherry', 'fun_sky', 'fun_yellow', 'fun_lilac'], cars: ['fun_pink', 'fun_mint'], road: 'fun_road', lamps: 3, trees: 3, h: 62 }) },
    ],
    fog: [{ between: ['far_towers', 'mid_towers'], y: 262, h: 34, colour: '#fff0fa', alpha: 0.32 }],
    foreground: [{ id: 'frame', name: 'Lamp posts and hedges', scroll: 1.3, y: 360, w: W, L: frame(46, { w: W, kind: 'street', ramp: 'fun_grape', leaf: 'fun_grape' }) }],
  }),
  () => bgSet({
    ...common, id: 'fun_city_candy_park', name: 'Candy park', tags: ['park', 'trees', 'houses'],
    layers: [
      { id: 'clouds', name: 'Candy clouds', depth: 0.04, scroll: 0.1, y: 190, w: W, haze: 0.08, L: clouds(51, { w: W, n: 3, y: -110, size: 1.3, ramp: 'fun_cream' }) },
      { id: 'far_domes', name: 'Far domes', depth: 0.2, scroll: 0.24, y: 256, w: W, haze: 0.46, L: skyline(52, { w: W, n: 9, hMin: 50, hMax: 120, wMin: 30, wMax: 52, ramps: ['fun_lilac', 'fun_pink'], tones: [0.6, 0.85], kind: 'far', roofs: ['dome', 'dome', 'spire'], wobble: 7 }) },
      { id: 'park', name: 'Candy floss trees', depth: 0.45, scroll: 0.45, y: 294, w: W, haze: 0.14, L: parkRow(53, { w: W, leaf: 'fun_pink', leaf2: 'fun_mint', grass: 'fun_lime', wood: 'fun_choc', trees: 8, base: 6 }) },
      { id: 'houses', name: 'Wobbly houses', depth: 0.68, scroll: 0.68, y: 336, w: W, haze: 0.04, L: rowHouses(54, { w: W, n: 6, hMin: 90, hMax: 116, ramps: ['fun_mint', 'fun_yellow', 'fun_pink', 'fun_sky'], trim: 'fun_cream', winRamp: 'fun_sky', roofRamp: 'fun_grape', leaf: 'fun_lime', wood: 'fun_choc', trees: 3, awnings: ['fun_cherry', 'fun_tangerine'], doorRamps: ['fun_cherry', 'fun_grape', 'fun_sky'] }) },
    ],
    fog: [{ between: ['far_domes', 'park'], y: 256, h: 30, colour: '#fff4fa', alpha: 0.3 }],
    foreground: [{ id: 'frame', name: 'Trees and bushes', scroll: 1.28, y: 360, w: W, L: frame(55, { w: W, kind: 'trees', ramp: 'fun_grape', leaf: 'fun_grape' }) }],
  }),
  () => bgSet({
    ...common, id: 'fun_city_neon_strip', name: 'Funfair strip', tags: ['neon', 'signs', 'night'],
    layers: [
      { id: 'clouds', name: 'Clouds', depth: 0.04, scroll: 0.1, y: 180, w: W, haze: 0.1, L: clouds(61, { w: W, n: 4, y: -100, size: 0.95, ramp: 'fun_cream' }) },
      { id: 'towers', name: 'Candy towers', depth: 0.24, scroll: 0.26, y: 276, w: W, haze: 0.38, L: skyline(62, { w: W, n: 8, hMin: 100, hMax: 190, wMin: 34, wMax: 56, ramps: ['fun_lilac', 'fun_sky', 'fun_mint'], tones: [0.55, 0.85], kind: 'mid', winRamp: 'fun_sky', roofs: ['spire', 'dome', 'antenna'], roofRamps: ['fun_cherry', 'fun_yellow'], wobble: 6 }) },
      { id: 'sign_blocks', name: 'Blocks with neon', depth: 0.52, scroll: 0.52, y: 314, w: W, haze: 0.1, L: skyline(63, { w: W, n: 8, hMin: 70, hMax: 112, wMin: 44, wMax: 74, ramps: ['fun_pink', 'fun_cream', 'fun_yellow', 'fun_mint'], kind: 'near', winRamp: 'fun_sky', roofs: ['flat', 'dome', 'antenna'], signs: ['fun_pink', 'fun_mint', 'fun_yellow'], wobble: 5 }) },
      { id: 'street', name: 'Candy street', depth: 0.84, scroll: 0.84, y: 352, w: W, haze: 0, L: streetLevel(64, { w: W, ramps: ['fun_lilac', 'fun_cream'], winRamp: 'fun_sky', metal: 'fun_grape', leaf: 'fun_mint', wood: 'fun_choc', awnings: ['fun_yellow', 'fun_sky', 'fun_cherry'], cars: ['fun_yellow'], road: 'fun_road', lamps: 4, trees: 2, h: 58 }) },
    ],
    fog: [{ between: ['towers', 'sign_blocks'], y: 284, h: 40, colour: '#fff0fa', alpha: 0.28 }],
    foreground: [{ id: 'frame', name: 'Lamp posts and wires', scroll: 1.32, y: 360, w: W, L: frame(65, { w: W, kind: 'street', ramp: 'fun_grape', leaf: 'fun_grape' }) }],
  }),
];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  fx('fun_city_confetti', 'Candy confetti', { ...T, dur: 4, loop: true, cat: 'weather', element: 'stars', size: 'big', tags: ['party', 'confetti'], layers: confettiLayers({ dur: 4, colors: ['#ff8ad0', '#8af0d8', '#ffe25a', '#b8a0f0'], seed: 71 }) }),
  fx('fun_city_bubbles', 'Bubbles everywhere', { ...T, dur: 4, loop: true, cat: 'ambient', element: 'water', size: 'big', tags: ['bubbles'], layers: [
    drift({ name: 'Bubbles floating', dur: 4, y: -80, w: 600, h: 300, n: 12, s0: 4.4, s1: 4.4, cycles: -1, xcycles: 0, sway: 10, swayK: 2, shape: 'bubble', colors: ['#d8f4ff', '#ffe0f4', '#e8fff4'], core: '#ffffff', seed: 72 }),
    drift({ name: 'Little bubbles', dur: 4, y: -60, w: 600, h: 300, n: 8, s0: 2.6, s1: 2.6, cycles: -1, xcycles: 0, sway: 6, swayK: 1, shape: 'bubble', color: '#e8f8ff', core: '#ffffff', seed: 73, a0: 0.7, a1: 0.7 }),
  ] }),
  fx('fun_city_bubble_puff', 'Bubble machine puff', { ...T, dur: 3, loop: true, cat: 'ambient', element: 'water', size: 'hit', tags: ['bubbles', 'toy'], layers: bubbleLayers({ dur: 3, w: 10, rise: 70, seed: 74, color: '#d8f0ff' }) }),
  fx('fun_city_lights', 'Candy lights twinkling', { ...T, dur: 4, loop: true, cat: 'ambient', element: 'stars', size: 'big', tags: ['night', 'lights'], layers: twinkleLayers({ dur: 4, w: 620, h: 220, n: 16, colors: ['#ff9ad8', '#8af0d8', '#ffe25a', '#c8b0ff'], seed: 75 }) }),
  fx('fun_city_boing', 'Boing!', { ...T, dur: 1.1, cat: 'feedback', element: 'music', size: 'hit', tags: ['bounce', 'silly'], layers: shoutLayers({ word: 'BOING!', color: '#ff8ad0', extra: '#8af0d8', s: 10, seed: 76, shape: 'star' }) }),
  fx('fun_city_yay', 'Yay!', { ...T, dur: 1.2, cat: 'feedback', element: 'stars', size: 'hit', tags: ['happy', 'cheer'], layers: [
    ...shoutLayers({ word: 'YAY!', color: '#ffe25a', extra: '#ff8ad0', s: 12, seed: 77, shape: 'heart' }),
    icons({ t0: 0.1, t1: 1.1, y: -30, n: 10, s0: 2.6, s1: 2.2, spread0: 4, spread1: 34, rise: 10, fall: 30, spin: 2, flip: 2, shape: 'confetti', colors: ['#ff8ad0', '#8af0d8', '#ffe25a'], core: '#ffffff', seed: 78 }),
  ] }),
  fx('fun_city_balloon_pop', 'Balloon pop', { ...T, dur: 0.8, cat: 'impact', element: 'wind', size: 'tap', tags: ['balloon', 'pop'], layers: [
    glyph({ t0: 0, t1: 0.32, y: -20, s0: 4, s1: 11, shape: 'pow', color: '#ff8ad0', core: '#fff4fa', fadeOut: 0.5 }),
    icons({ t0: 0, t1: 0.7, y: -20, n: 8, s0: 2.6, s1: 2, spread0: 4, spread1: 22, fall: 18, spin: 2, flip: 2, shape: 'confetti', colors: ['#ff8ad0', '#ffe25a', '#8af0d8'], core: '#ffffff', seed: 79 }),
    ring({ t0: 0, t1: 0.4, y: -20, s0: 4, s1: 18, a0: 0.9, a1: 0, thick: 3, color: '#ffd0ec', core: '#ffffff' }),
  ] }),
  fx('fun_city_neon', 'Candy neon buzz', { ...T, dur: 2, loop: true, cat: 'ambient', element: 'thunder', size: 'hit', tags: ['neon', 'night'], layers: neonLayers({ dur: 2, color: '#8af0d8', core: '#f0fffa', seed: 80 }) }),
  fx('fun_city_sprinkles', 'Sprinkle shower', { ...T, dur: 3.5, loop: true, cat: 'weather', element: 'candy', size: 'big', tags: ['sweet', 'silly'], layers: [
    drift({ name: 'Sprinkles', dur: 3.5, y: -60, w: 620, h: 340, n: 14, s0: 2.8, s1: 2.8, cycles: 1, xcycles: 0, sway: 6, swayK: 2, spin: 1, flip: 2, shape: 'confetti', colors: ['#ff8ad0', '#8af0d8', '#ffe25a', '#b8a0f0', '#ffffff'], core: '#ffffff', seed: 81 }),
    drift({ name: 'Candy hearts', dur: 3.5, y: -80, w: 620, h: 340, n: 5, s0: 3.4, s1: 3.4, cycles: 1, xcycles: 0, sway: 10, swayK: 1, spin: 1, shape: 'heart', colors: ['#ff8ad0', '#ffb0e0'], core: '#ffffff', seed: 82, a0: 0.8, a1: 0.8 }),
  ] }),
  fx('fun_city_ride_coin', 'Coin for the ride', { ...T, dur: 0.9, cat: 'pickup', element: 'metal', size: 'tap', tags: ['coin', 'ride'], layers: coinLayers({ seed: 83 }) }),
];
