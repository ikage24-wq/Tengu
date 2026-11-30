// Heather on the wind: an effect of the rocky highlands theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "highlands_heather_wind",
  name: "Heather on the wind",
  theme: "highlands",
  tags: ["ambient","wind","heather","moor"],
  cat: "ambient",
  element: "wind",
  size: "big",
  loop: true,
  dur: 2.6,
  layers: [
    {"id":"l1","name":"Gust","kind":"smear","t0":0,"t1":1.2,"x":-10,"y":-24,"s0":60,"s1":72,"a0":0.4,"a1":0,"from":-100,"to":-60,"thick":2.2,"color":"#e8e4f0","core":"#ffffff","ease":"smooth"},
    {"id":"l2","name":"Heather bits","kind":"petals","t0":0,"t1":2.6,"x":-20,"y":-20,"n":8,"s0":2.6,"s1":2.4,"a0":1,"a1":0.6,"spread0":6,"spread1":80,"squash":0.25,"sway":12,"swayHz":0.7,"fall":10,"spin":1.6,"seed":3,"color":"#9a7cbc","core":"#eae3ee"},
    {"id":"l3","name":"Grass seeds","kind":"motes","t0":0.6,"t1":2.6,"y":-14,"n":8,"s0":2.4,"s1":2,"a0":0.9,"a1":0,"spread0":6,"spread1":70,"squash":0.25,"sway":10,"rise":6,"seed":9,"color":"#c4ceae","core":"#ffffff","ease":"linear"},
  ],
};
