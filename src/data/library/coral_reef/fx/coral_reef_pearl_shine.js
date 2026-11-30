// Pearl found: an effect of the coral reef theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "coral_reef_pearl_shine",
  name: "Pearl found",
  theme: "coral_reef",
  tags: ["pickup","water","pearl","treasure"],
  cat: "pickup",
  element: "water",
  size: "hit",
  loop: false,
  dur: 1.2,
  layers: [
    {"id":"l1","name":"Halo","kind":"halo","t0":0,"t1":1.2,"ease":"out","a0":0.8,"a1":0,"y":-6,"s0":6,"s1":22,"rim":1,"color":"#f0f0ff","core":"#ffffff"},
    {"id":"l2","name":"Pearl","kind":"glyph","t0":0,"t1":1.2,"ease":"pop","a0":1,"a1":1,"fadeOut":0.25,"y":-8,"s0":3,"s1":7,"shape":"orb","color":"#f4f0ff","core":"#ffffff","bob":2},
    {"id":"l3","name":"Glints","kind":"icons","t0":0.1,"t1":1,"ease":"out","a0":1,"a1":0,"n":6,"s0":3,"s1":2,"spread0":4,"spread1":26,"shape":"sparkle","colors":["#ffffff","#e8e0ff"],"core":"#ffffff","seed":2},
  ],
};
