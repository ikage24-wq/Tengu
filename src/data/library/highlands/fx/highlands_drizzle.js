// Soft drizzle: an effect of the rocky highlands theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "highlands_drizzle",
  name: "Soft drizzle",
  theme: "highlands",
  tags: ["weather","water","rain"],
  cat: "weather",
  element: "water",
  size: "big",
  loop: true,
  dur: 1.2,
  layers: [
    {"id":"l1","name":"Raindrops","kind":"motes","t0":0,"t1":1.2,"y":-90,"n":14,"s0":1.8,"s1":1.5,"a0":0.8,"a1":0.3,"spread0":10,"spread1":80,"squash":0.3,"fall":90,"seed":17,"color":"#94b7c9","core":"#ffffff","ease":"linear"},
    {"id":"l2","name":"Splashes","kind":"ring","t0":0.7,"t1":1.2,"y":-2,"s0":2,"s1":8,"a0":0.6,"a1":0,"squash":0.35,"thick":1.8,"color":"#94b7c9","core":"#ffffff"},
  ],
};
