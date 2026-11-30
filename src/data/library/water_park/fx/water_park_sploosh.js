// Sploosh!: a saved effect of the art library's Water park theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "water_park_sploosh",
  name: "Sploosh!",
  theme: "water_park",
  tags: ["feedback","water","word","splash"],
  cat: "feedback",
  element: "water",
  size: "hit",
  loop: false,
  dur: 1.2,
  layers: [
    {"id":"l1","name":"Word","kind":"text","t0":0,"t1":1.2,"x":0,"y":-44,"s0":6,"s1":15,"a0":1,"a1":0,"ease":"pop","wave":1,"waveK":2,"text":"SPLOOSH!","color":"#38c8ec","core":"#e8fbff"},
    {"id":"l2","name":"Burst","kind":"icons","t0":0,"t1":1,"x":0,"y":-30,"s0":2.6,"s1":2,"a0":1,"a1":1,"n":7,"spread0":2,"spread1":30,"stagger":0.15,"rise":14,"fall":40,"shape":"drop","colors":["#38c8ec","#8ae4f6","#e8fbff"],"cone":160,"aim":-90,"seed":5,"core":"#ffffff","aimed":90},
  ],
};
