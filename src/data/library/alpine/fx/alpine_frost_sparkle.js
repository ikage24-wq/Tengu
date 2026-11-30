// Frost sparkle: an effect of the alpine mountains theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "alpine_frost_sparkle",
  name: "Frost sparkle",
  theme: "alpine",
  tags: ["ambient","ice","frost","sparkle","cold"],
  cat: "ambient",
  element: "ice",
  size: "hit",
  loop: true,
  dur: 2,
  layers: [
    {"id":"l1","name":"Frost glints","kind":"sparkles","t0":0,"t1":2,"y":-10,"n":9,"s0":3,"s1":2,"a0":1,"a1":0,"spread0":6,"spread1":40,"squash":0.4,"rise":6,"seed":31,"color":"#dce7ef","core":"#ffffff"},
    {"id":"l2","name":"Cold glow","kind":"glow","t0":0,"t1":2,"y":-8,"s0":20,"s1":28,"a0":0.25,"a1":0,"squash":0.4,"color":"#b0d3e8","core":"#ffffff","ease":"smooth"},
  ],
};
