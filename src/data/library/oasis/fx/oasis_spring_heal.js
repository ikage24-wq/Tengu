// Oasis spring: an effect of the oasis theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "oasis_spring_heal",
  name: "Oasis spring",
  theme: "oasis",
  tags: ["heal","water","cool"],
  cat: "heal",
  element: "water",
  size: "big",
  loop: false,
  dur: 1.2,
  layers: [
    {"id":"l1","name":"Pool glow","kind":"glow","t0":0,"t1":1.2,"y":0,"s0":10,"s1":30,"a0":0.7,"a1":0,"squash":0.35,"color":"#4cc8c0","core":"#e8fffa","add":true,"ease":"smooth"},
    {"id":"l2","name":"Ring","kind":"ring","t0":0,"t1":0.9,"y":0,"s0":6,"s1":40,"a0":0.9,"a1":0,"squash":0.35,"thick":5,"color":"#8cd5c9","core":"#ffffff"},
    {"id":"l3","name":"Rising bubbles","kind":"bubbles","t0":0.05,"t1":1.2,"y":-4,"n":9,"s0":2.4,"s1":3.4,"a0":1,"a1":0.2,"spread0":4,"spread1":18,"rise":46,"sway":4,"seed":27,"color":"#8cd5c9","core":"#ffffff"},
    {"id":"l4","name":"Sparkles","kind":"sparkles","t0":0.2,"t1":1.2,"y":-16,"n":8,"s0":3.6,"s1":2.2,"a0":1,"a1":0.3,"spread0":4,"spread1":22,"rise":30,"seed":8,"color":"#e8fffa","core":"#ffffff"},
  ],
};
