// Falling pebbles: an effect of the red canyon and mesa theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "canyon_falling_pebbles",
  name: "Falling pebbles",
  theme: "canyon",
  tags: ["ambient","earth","rocks","cliff"],
  cat: "ambient",
  element: "earth",
  size: "hit",
  loop: true,
  dur: 1.8,
  layers: [
    {"id":"l1","name":"Pebbles","kind":"shards","t0":0,"t1":1,"y":-60,"n":5,"s0":3,"s1":3,"a0":1,"a1":0,"thick":3,"seed":3,"color":"#d0643a"},
    {"id":"l2","name":"Dust trail","kind":"motes","t0":0,"t1":1.8,"y":-60,"n":10,"s0":3,"s1":2,"a0":0.9,"a1":0,"spread0":2,"spread1":10,"fall":60,"sway":3,"seed":11,"color":"#efccaf","core":"#fff4ec","ease":"linear"},
    {"id":"l3","name":"Landing puff","kind":"glow","t0":1,"t1":1.8,"y":-2,"s0":4,"s1":18,"a0":0.6,"a1":0,"squash":0.4,"color":"#efccaf","core":"#fff4ec"},
  ],
};
