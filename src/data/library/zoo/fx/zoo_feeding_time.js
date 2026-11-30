// Feeding time: a saved effect of the art library's Zoo theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "zoo_feeding_time",
  name: "Feeding time",
  theme: "zoo",
  tags: ["pickup","nature","food","feeding"],
  cat: "pickup",
  element: "nature",
  size: "hit",
  loop: false,
  dur: 1.1,
  layers: [
    {"id":"l1","name":"Glow","kind":"glow","t0":0,"t1":0.4,"x":0,"y":-20,"s0":6,"s1":24,"a0":0.9,"a1":0,"add":true,"ease":"out","color":"#ffe2a0","core":"#ffffff"},
    {"id":"l2","name":"Burst","kind":"icons","t0":0,"t1":1.1,"x":0,"y":-20,"s0":3.6,"s1":3,"a0":1,"a1":1,"n":8,"spread0":2,"spread1":30,"stagger":0.15,"rise":18,"fall":20,"shape":["leaf","flower","leaf"],"colors":["#8fcf6a","#e8804a","#ffd64a"],"spin":1,"seed":6,"core":"#fffbe8"},
  ],
};
