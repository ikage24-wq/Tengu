// Night glimmers: an effect of the oasis theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "oasis_night_glimmers",
  name: "Night glimmers",
  theme: "oasis",
  tags: ["ambient","stars","night","glow","calm"],
  cat: "ambient",
  element: "stars",
  size: "big",
  loop: true,
  dur: 3.2,
  layers: [
    {"id":"l1","name":"Glimmers","kind":"motes","t0":0,"t1":3.2,"y":-20,"n":9,"s0":4,"s1":3.4,"a0":1,"a1":0,"spread0":10,"spread1":60,"squash":0.5,"sway":10,"swayHz":0.6,"rise":16,"seed":37,"color":"#fff2a8","core":"#ffffff","ease":"linear"},
    {"id":"l2","name":"Glimmers, further","kind":"motes","t0":1,"t1":3.2,"y":-34,"n":6,"s0":3,"s1":2.6,"a0":0.8,"a1":0,"spread0":10,"spread1":70,"squash":0.5,"sway":12,"swayHz":0.5,"rise":12,"seed":41,"color":"#c8fff0","core":"#ffffff","ease":"linear"},
  ],
};
