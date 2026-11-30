// Torch embers: an effect of the tropical beach theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "beach_tiki_embers",
  name: "Torch embers",
  theme: "beach",
  tags: ["ambient","fire","night","torch"],
  cat: "ambient",
  element: "fire",
  size: "hit",
  loop: true,
  dur: 3,
  layers: [
    {"id":"l1","name":"Warm glow","kind":"halo","t0":0,"t1":3,"ease":"linear","a0":0.55,"a1":0.55,"y":-6,"s0":20,"s1":20,"pulse":0.15,"cycles":3,"color":"#ff9a40","core":"#ffe0a0"},
    {"id":"l2","name":"Embers","kind":"emit","t0":0,"t1":3,"ease":"linear","a0":1,"a1":1,"y":-8,"n":6,"w":8,"h":4,"s0":2.2,"s1":1,"rise":46,"sway":6,"cycles":2,"shape":"ember","colors":["#ffb060","#ffd27a"],"core":"#fff6d8","seed":12},
  ],
};
