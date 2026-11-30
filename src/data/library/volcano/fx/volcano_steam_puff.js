// Steam puff: an effect of the volcano and lava fields theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "volcano_steam_puff",
  name: "Steam puff",
  theme: "volcano",
  tags: ["ambient","water","steam","vent"],
  cat: "ambient",
  element: "water",
  size: "hit",
  loop: true,
  dur: 1.8,
  layers: [
    {"id":"l1","name":"Steam","kind":"motes","t0":0,"t1":1.8,"y":-6,"n":8,"s0":6,"s1":12,"a0":0.8,"a1":0,"spread0":2,"spread1":10,"rise":46,"sway":6,"seed":19,"color":"#e2dedf","core":"#ffffff","ease":"linear"},
    {"id":"l2","name":"Hiss","kind":"glow","t0":0,"t1":0.6,"y":-4,"s0":4,"s1":14,"a0":0.6,"a1":0,"squash":0.6,"color":"#f4f0f2","core":"#ffffff"},
  ],
};
