// Rolling mist: an effect of the rocky highlands theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "highlands_mist",
  name: "Rolling mist",
  theme: "highlands",
  tags: ["weather","water","mist","fog"],
  cat: "weather",
  element: "water",
  size: "big",
  loop: true,
  dur: 4,
  layers: [
    {"id":"l1","name":"Mist bank","kind":"glow","t0":0,"t1":4,"x":-30,"y":-10,"s0":50,"s1":70,"a0":0.4,"a1":0,"squash":0.3,"color":"#eef2f6","core":"#ffffff","ease":"smooth"},
    {"id":"l2","name":"Mist bank, drifting","kind":"glow","t0":1.2,"t1":4,"x":30,"y":-18,"s0":46,"s1":66,"a0":0.35,"a1":0,"squash":0.3,"color":"#e6ecf2","core":"#ffffff","ease":"smooth"},
    {"id":"l3","name":"Wisps","kind":"motes","t0":0,"t1":4,"y":-12,"n":8,"s0":12,"s1":18,"a0":0.3,"a1":0,"spread0":10,"spread1":80,"squash":0.25,"sway":8,"swayHz":0.3,"rise":4,"seed":13,"color":"#f0f4f8","core":"#ffffff","ease":"linear"},
  ],
};
