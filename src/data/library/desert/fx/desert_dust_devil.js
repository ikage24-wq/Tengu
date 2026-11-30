// Dust devil: an effect of the desert dunes theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "desert_dust_devil",
  name: "Dust devil",
  theme: "desert",
  tags: ["ambient","wind","weather","sand","whirl"],
  cat: "ambient",
  element: "wind",
  size: "big",
  loop: true,
  dur: 2.2,
  layers: [
    {"id":"l1","name":"Dust at the foot","kind":"glow","t0":0,"t1":2.2,"y":-3,"s0":16,"s1":22,"a0":0.5,"a1":0,"squash":0.3,"color":"#e8c890","core":"#fff2d8","ease":"smooth"},
    {"id":"l2","name":"Funnel, low","kind":"ring","t0":0,"t1":1.1,"y":-6,"s0":5,"s1":9,"a0":0.75,"a1":0,"squash":0.3,"thick":3.4,"color":"#e8c890","core":"#fff2d8","ease":"smooth"},
    {"id":"l3","name":"Funnel","kind":"ring","t0":0.25,"t1":1.4,"y":-17,"s0":8,"s1":13,"a0":0.7,"a1":0,"squash":0.3,"thick":3.6,"color":"#ecd09c","core":"#fff4dc","ease":"smooth"},
    {"id":"l4","name":"Funnel, high","kind":"ring","t0":0.5,"t1":1.7,"y":-30,"s0":11,"s1":17,"a0":0.65,"a1":0,"squash":0.3,"thick":3.8,"color":"#f0d8a8","core":"#fff6e0","ease":"smooth"},
    {"id":"l5","name":"Funnel, top","kind":"ring","t0":0.75,"t1":2.2,"y":-45,"s0":14,"s1":22,"a0":0.55,"a1":0,"squash":0.3,"thick":4,"color":"#f2dcb0","core":"#fff8e8","ease":"smooth"},
    {"id":"l6","name":"Whirling sand","kind":"motes","t0":0,"t1":2.2,"y":-6,"n":14,"s0":3,"s1":2.2,"a0":1,"a1":0,"spread0":4,"spread1":16,"squash":0.4,"sway":8,"swayHz":2.4,"rise":48,"seed":17,"color":"#f2d0a0","core":"#fff6e0","ease":"linear"},
  ],
};
