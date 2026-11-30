// Big splash: a saved effect of the art library's Water park theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "water_park_big_splash",
  name: "Big splash",
  theme: "water_park",
  tags: ["impact","water","splash"],
  cat: "impact",
  element: "water",
  size: "big",
  loop: false,
  dur: 1,
  layers: [
    {"id":"l1","name":"Ripples","kind":"ripples","t0":0,"t1":1,"x":0,"y":0,"s0":4,"s1":40,"a0":0.8,"a1":0,"n":3,"squash":0.35,"stagger":0.3,"color":"#8ae4f6","core":"#ffffff","thick":2},
    {"id":"l2","name":"Burst","kind":"icons","t0":0,"t1":0.9,"x":0,"y":-4,"s0":6,"s1":5,"a0":1,"a1":1,"n":7,"spread0":2,"spread1":30,"stagger":0.15,"rise":26,"fall":50,"shape":"splash","colors":["#38c8ec","#8ae4f6","#e8fbff"],"cone":120,"aim":-90,"seed":4,"core":"#ffffff","aimed":90},
    {"id":"l3","name":"Burst","kind":"icons","t0":0,"t1":1,"x":0,"y":-6,"s0":2.6,"s1":2.2,"a0":1,"a1":1,"n":10,"spread0":2,"spread1":44,"stagger":0.15,"rise":34,"fall":80,"shape":"drop","colors":["#38c8ec","#8ae4f6","#e8fbff"],"cone":150,"aim":-90,"seed":7,"core":"#ffffff","aimed":90},
    {"id":"l4","name":"Puffs","kind":"puffs","t0":0,"t1":0.5,"x":0,"y":-2,"s0":4,"s1":9,"a0":0.8,"a1":0,"n":5,"spread0":2,"spread1":20,"color":"#e8fbff"},
  ],
};
