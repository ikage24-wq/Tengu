// Volcano rumble: an effect of the volcano and lava fields theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "volcano_rumble",
  name: "Volcano rumble",
  theme: "volcano",
  tags: ["feedback","earth","quake","shake"],
  cat: "feedback",
  element: "earth",
  size: "big",
  loop: false,
  dur: 1.2,
  layers: [
    {"id":"l1","name":"Ground ring","kind":"ring","t0":0,"t1":0.8,"y":-2,"s0":10,"s1":70,"a0":0.8,"a1":0,"squash":0.25,"thick":6,"color":"#bcadb5","core":"#f4f0f2"},
    {"id":"l2","name":"Second ring","kind":"ring","t0":0.3,"t1":1.1,"y":-2,"s0":10,"s1":60,"a0":0.6,"a1":0,"squash":0.25,"thick":5,"color":"#ff9a48","core":"#fff0d8"},
    {"id":"l3","name":"Pebbles","kind":"shards","t0":0,"t1":0.6,"y":-6,"n":6,"s0":4,"s1":28,"a0":1,"a1":0,"thick":3,"seed":17,"color":"#806080"},
    {"id":"l4","name":"Dust","kind":"glow","t0":0.1,"t1":1.2,"y":-10,"s0":10,"s1":40,"a0":0.5,"a1":0,"squash":0.5,"color":"#d2cacd","core":"#f4f0f2"},
  ],
};
