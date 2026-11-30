// Rockslide: an effect of the red canyon and mesa theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "canyon_rockslide",
  name: "Rockslide",
  theme: "canyon",
  tags: ["impact","earth","rocks","hit","big"],
  cat: "impact",
  element: "earth",
  size: "big",
  loop: false,
  dur: 1,
  layers: [
    {"id":"l1","name":"Shake ring","kind":"ring","t0":0,"t1":0.6,"y":-2,"s0":6,"s1":52,"a0":0.9,"a1":0,"squash":0.3,"thick":7,"color":"#d9a07e","core":"#fff0e4"},
    {"id":"l2","name":"Rocks","kind":"shards","t0":0,"t1":0.7,"y":-14,"n":9,"s0":6,"s1":40,"a0":1,"a1":0,"thick":5,"seed":13,"color":"#d0643a"},
    {"id":"l3","name":"Dust cloud","kind":"glow","t0":0.05,"t1":1,"y":-14,"s0":10,"s1":46,"a0":0.8,"a1":0,"squash":0.6,"color":"#efccaf","core":"#fff4ec"},
    {"id":"l4","name":"Grit","kind":"motes","t0":0.05,"t1":1,"y":-16,"n":12,"s0":3,"s1":2.2,"a0":1,"a1":0,"spread0":4,"spread1":44,"rise":10,"fall":24,"seed":29,"color":"#e99567","core":"#fff0e4"},
    {"id":"l5","name":"Flash","kind":"flash","t0":0,"t1":0.18,"s0":1,"s1":1,"a0":0.14,"a1":0,"color":"#fff0e4"},
  ],
};
