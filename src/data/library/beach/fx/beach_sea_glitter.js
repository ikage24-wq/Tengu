// Sea glitter: an effect of the tropical beach theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "beach_sea_glitter",
  name: "Sea glitter",
  theme: "beach",
  tags: ["ambient","water","sea","sparkle","sun"],
  cat: "ambient",
  element: "water",
  size: "big",
  loop: true,
  dur: 4,
  layers: [
    {"id":"l1","name":"Glitter","kind":"drift","t0":0,"t1":4,"ease":"linear","a0":1,"a1":1,"w":520,"h":70,"n":14,"s0":3,"s1":3,"cycles":0,"xcycles":0,"twinkle":0.9,"twK":3,"shape":"sparkle","color":"#fffbe8","core":"#ffffff","seed":11},
    {"id":"l2","name":"Glints","kind":"drift","t0":0,"t1":4,"ease":"linear","a0":0.8,"a1":0.8,"w":520,"h":70,"n":8,"s0":2,"s1":2,"cycles":0,"xcycles":1,"twinkle":0.7,"twK":2,"shape":"twinkle","color":"#d8fbff","core":"#ffffff","seed":23},
  ],
};
