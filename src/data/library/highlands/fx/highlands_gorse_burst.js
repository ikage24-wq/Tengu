// Gorse bloom burst: an effect of the rocky highlands theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "highlands_gorse_burst",
  name: "Gorse bloom burst",
  theme: "highlands",
  tags: ["heal","nature","flowers","spring"],
  cat: "heal",
  element: "nature",
  size: "hit",
  loop: false,
  dur: 0.9,
  layers: [
    {"id":"l1","name":"Bloom","kind":"bloom","t0":0,"t1":0.5,"y":-20,"n":6,"s0":6,"s1":22,"a0":1,"a1":0,"open":0.6,"color":"#e5bf4b","r0":0,"r1":40},
    {"id":"l2","name":"Glow","kind":"glow","t0":0,"t1":0.4,"y":-20,"s0":5,"s1":22,"a0":1,"a1":0,"color":"#e9d894","core":"#fffbe8","add":true},
    {"id":"l3","name":"Petals","kind":"petals","t0":0.04,"t1":0.9,"y":-20,"n":8,"s0":3.6,"s1":3.2,"a0":1,"a1":0.8,"spread0":2,"spread1":30,"fall":20,"sway":6,"spin":1.6,"seed":31,"color":"#e5bf4b","core":"#fff6d8"},
  ],
};
