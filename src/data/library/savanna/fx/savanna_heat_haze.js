// Savanna heat haze: an effect of the savanna theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "savanna_heat_haze",
  name: "Savanna heat haze",
  theme: "savanna",
  tags: ["ambient","fire","weather","heat"],
  cat: "ambient",
  element: "fire",
  size: "big",
  loop: true,
  dur: 3,
  layers: [
    {"id":"l1","name":"Haze","kind":"motes","t0":0,"t1":3,"y":-4,"n":10,"s0":12,"s1":16,"a0":0.32,"a1":0,"spread0":10,"spread1":90,"squash":0.18,"sway":6,"swayHz":2.2,"rise":14,"seed":7,"color":"#fff0d0","core":"#ffffff","ease":"linear"},
    {"id":"l2","name":"Warm air","kind":"glow","t0":0,"t1":3,"y":-10,"s0":60,"s1":90,"a0":0.24,"a1":0,"squash":0.16,"color":"#ffe2a8","core":"#fff8ec","ease":"in"},
  ],
};
