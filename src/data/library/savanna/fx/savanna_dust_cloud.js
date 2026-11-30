// Hoof dust cloud: an effect of the savanna theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "savanna_dust_cloud",
  name: "Hoof dust cloud",
  theme: "savanna",
  tags: ["impact","earth","dust","stampede","hit"],
  cat: "impact",
  element: "earth",
  size: "big",
  loop: false,
  dur: 1,
  layers: [
    {"id":"l1","name":"Ground ring","kind":"ring","t0":0,"t1":0.6,"y":-2,"s0":6,"s1":48,"a0":0.8,"a1":0,"squash":0.3,"thick":7,"color":"#d2b589","core":"#f5f1e0"},
    {"id":"l2","name":"Dust","kind":"glow","t0":0,"t1":1,"y":-12,"s0":10,"s1":44,"a0":0.8,"a1":0,"squash":0.55,"color":"#e3dac4","core":"#fffaf0"},
    {"id":"l3","name":"Grit","kind":"motes","t0":0.05,"t1":1,"y":-14,"n":12,"s0":3.2,"s1":2.4,"a0":1,"a1":0,"spread0":4,"spread1":46,"rise":14,"fall":20,"seed":21,"color":"#d2b589","core":"#fffaf0"},
    {"id":"l4","name":"Pebbles","kind":"shards","t0":0,"t1":0.5,"y":-6,"n":6,"s0":4,"s1":30,"a0":1,"a1":0,"thick":3,"seed":5,"color":"#c4884a"},
  ],
};
