// Water ripples: an effect of the oasis theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "oasis_ripples",
  name: "Water ripples",
  theme: "oasis",
  tags: ["ambient","water","calm"],
  cat: "ambient",
  element: "water",
  size: "big",
  loop: true,
  dur: 2.4,
  layers: [
    {"id":"l1","name":"Ripple","kind":"ring","t0":0,"t1":1.6,"y":-2,"s0":4,"s1":34,"a0":0.8,"a1":0,"squash":0.25,"thick":3.4,"color":"#8cd5c9","core":"#ffffff","ease":"smooth"},
    {"id":"l2","name":"Ripple, later","kind":"ring","t0":0.8,"t1":2.4,"y":-2,"s0":4,"s1":34,"a0":0.7,"a1":0,"squash":0.25,"thick":3,"color":"#8cd5c9","core":"#ffffff","ease":"smooth"},
    {"id":"l3","name":"Glints","kind":"sparkles","t0":0,"t1":2.4,"y":-3,"n":6,"s0":2.4,"s1":1.6,"a0":0.9,"a1":0,"spread0":8,"spread1":36,"squash":0.25,"seed":3,"color":"#e8fffa","core":"#ffffff"},
  ],
};
