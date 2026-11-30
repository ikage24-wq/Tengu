// Waves washing in: an effect of the tropical beach theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "beach_shore_wash",
  name: "Waves washing in",
  theme: "beach",
  tags: ["ambient","water","waves","foam","shore"],
  cat: "ambient",
  element: "water",
  size: "big",
  loop: true,
  dur: 4,
  layers: [
    {"id":"l1","name":"Foam rings","kind":"ripples","t0":0,"t1":4,"ease":"linear","a0":0.85,"a1":0.85,"n":4,"s0":60,"s1":60,"w":320,"squash":0.14,"thick":2,"cycles":2,"color":"#e8fbff","core":"#ffffff","seed":7},
    {"id":"l2","name":"Lather","kind":"emit","t0":0,"t1":4,"ease":"linear","a0":0.9,"a1":0.9,"y":2,"n":7,"w":300,"h":6,"s0":2.2,"s1":3.4,"rise":4,"cycles":2,"fin":0.2,"fout":0.6,"shape":"bubble","color":"#e8fbff","core":"#ffffff","seed":9},
    {"id":"l3","name":"Glints","kind":"emit","t0":0,"t1":4,"ease":"linear","a0":1,"a1":1,"y":-4,"n":4,"w":280,"h":10,"s0":2.6,"s1":1.4,"rise":8,"cycles":2,"shape":"sparkle","color":"#fffbe8","core":"#ffffff","seed":31},
  ],
};
