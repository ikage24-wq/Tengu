// Splash at the tank top: a saved effect of the art library's Aquarium theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "aquarium_tank_splash",
  name: "Splash at the tank top",
  theme: "aquarium",
  tags: ["impact","water","splash"],
  cat: "impact",
  element: "water",
  size: "hit",
  loop: false,
  dur: 0.9,
  layers: [
    {"id":"l1","name":"Burst","kind":"icons","t0":0,"t1":0.9,"x":0,"y":-6,"s0":2.6,"s1":2.2,"a0":1,"a1":1,"n":8,"spread0":2,"spread1":26,"stagger":0.15,"rise":22,"fall":60,"shape":"drop","colors":["#9ae6f8","#e8fbff"],"cone":130,"aim":-90,"seed":4,"core":"#ffffff","aimed":90},
    {"id":"l2","name":"Ripples","kind":"ripples","t0":0,"t1":0.9,"x":0,"y":0,"s0":4,"s1":26,"a0":0.8,"a1":0,"n":2,"squash":0.35,"stagger":0.3,"color":"#bff2ff","core":"#ffffff"},
  ],
};
