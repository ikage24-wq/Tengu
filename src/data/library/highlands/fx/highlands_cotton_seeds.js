// Cotton grass fluff: an effect of the rocky highlands theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "highlands_cotton_seeds",
  name: "Cotton grass fluff",
  theme: "highlands",
  tags: ["ambient","nature","seeds","bog","wind"],
  cat: "ambient",
  element: "nature",
  size: "big",
  loop: true,
  dur: 3.2,
  layers: [
    {"id":"l1","name":"Fluff","kind":"motes","t0":0,"t1":3.2,"y":-20,"n":9,"s0":3.6,"s1":3.2,"a0":1,"a1":0,"spread0":6,"spread1":70,"squash":0.4,"sway":12,"swayHz":0.5,"rise":16,"seed":25,"color":"#ffffff","core":"#ffffff","ease":"linear"},
    {"id":"l2","name":"Fluff, further","kind":"sparkles","t0":1,"t1":3.2,"y":-30,"n":5,"s0":2,"s1":1.6,"a0":0.9,"a1":0,"spread0":6,"spread1":60,"squash":0.4,"rise":10,"seed":27,"color":"#f4f0f8","core":"#ffffff"},
  ],
};
