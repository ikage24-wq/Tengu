// Float pop: an effect of the kelp forest theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "kelp_forest_float_pop",
  name: "Float pop",
  theme: "kelp_forest",
  tags: ["pickup","water","pop","bubble"],
  cat: "pickup",
  element: "water",
  size: "hit",
  loop: false,
  dur: 0.9,
  layers: [
    {"id":"l1","name":"Pop ring","kind":"ring","t0":0,"t1":0.5,"ease":"out","a0":0.9,"a1":0,"s0":4,"s1":22,"color":"#d8c060","core":"#ffffff"},
    {"id":"l2","name":"Bubbles out","kind":"icons","t0":0,"t1":0.9,"ease":"out","a0":1,"a1":0,"n":8,"s0":3,"s1":2,"spread0":3,"spread1":28,"rise":12,"shape":"bubble","colors":["#e8fbff","#c8fff0"],"core":"#ffffff","seed":4},
    {"id":"l3","name":"Sparkle","kind":"glyph","t0":0,"t1":0.5,"ease":"pop","a0":1,"a1":0,"s0":3,"s1":9,"shape":"sparkle","color":"#fff6c8","core":"#ffffff"},
  ],
};
