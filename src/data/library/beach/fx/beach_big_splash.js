// Big splash: an effect of the tropical beach theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "beach_big_splash",
  name: "Big splash",
  theme: "beach",
  tags: ["impact","water","splash","jump"],
  cat: "impact",
  element: "water",
  size: "big",
  loop: false,
  dur: 1.1,
  layers: [
    {"id":"l1","name":"Splash","kind":"glyph","t0":0,"t1":0.75,"ease":"pop","a0":1,"a1":0,"fadeOut":0.3,"s0":12,"s1":32,"shape":"splash","color":"#8ee4f0","core":"#ffffff"},
    {"id":"l2","name":"Drops","kind":"icons","t0":0,"t1":1,"ease":"out","a0":1,"a1":0.2,"n":10,"s0":4,"s1":3,"spread0":4,"spread1":42,"cone":120,"aim":-90,"rise":20,"fall":50,"shape":"drop","colors":["#8ee4f0","#c8f4ff"],"core":"#ffffff","seed":3},
    {"id":"l3","name":"Rings","kind":"ripples","t0":0.05,"t1":1.1,"ease":"out","a0":0.9,"a1":0,"y":4,"n":3,"s0":8,"s1":46,"w":10,"squash":0.25,"thick":2,"stagger":0.25,"color":"#c8f4ff","core":"#ffffff","seed":2},
    {"id":"l4","name":"Spray","kind":"icons","t0":0,"t1":0.9,"ease":"out","a0":0.9,"a1":0,"n":8,"s0":3,"s1":2,"spread0":4,"spread1":30,"cone":160,"aim":-90,"rise":14,"shape":"bubble","colors":["#c8f4ff","#e8fbff"],"core":"#ffffff","seed":5},
  ],
};
