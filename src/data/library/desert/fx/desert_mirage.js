// Mirage pool: an effect of the desert dunes theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "desert_mirage",
  name: "Mirage pool",
  theme: "desert",
  tags: ["ambient","water","mirage","shimmer","magic"],
  cat: "ambient",
  element: "water",
  size: "big",
  loop: true,
  dur: 2.6,
  layers: [
    {"id":"l1","name":"Pool shine","kind":"glow","t0":0,"t1":2.6,"y":-2,"s0":36,"s1":46,"a0":0.4,"a1":0,"squash":0.14,"color":"#8ec6ee","core":"#ecf8ff","ease":"smooth"},
    {"id":"l2","name":"Ripple","kind":"ring","t0":0,"t1":1.6,"y":-2,"s0":10,"s1":44,"a0":0.5,"a1":0,"squash":0.16,"thick":4,"color":"#b8e4f8","core":"#ffffff"},
    {"id":"l3","name":"Ripple, later","kind":"ring","t0":1,"t1":2.6,"y":-2,"s0":10,"s1":44,"a0":0.45,"a1":0,"squash":0.16,"thick":4,"color":"#b8e4f8","core":"#ffffff"},
    {"id":"l4","name":"Glints","kind":"sparkles","t0":0.3,"t1":2.6,"y":-4,"n":6,"s0":2.6,"s1":1.8,"a0":0.9,"a1":0,"spread0":6,"spread1":40,"squash":0.2,"seed":41,"color":"#e8f6ff","core":"#ffffff"},
  ],
};
