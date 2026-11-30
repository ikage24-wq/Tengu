// Sand drift: an effect of the desert dunes theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "desert_sand_drift",
  name: "Sand drift",
  theme: "desert",
  tags: ["ambient","earth","weather","sand","wind"],
  cat: "ambient",
  element: "earth",
  size: "big",
  loop: true,
  dur: 2.4,
  layers: [
    {"id":"l1","name":"Wind streak","kind":"smear","t0":0,"t1":1.3,"x":-10,"y":-16,"s0":60,"s1":70,"a0":0.5,"a1":0,"from":-100,"to":-60,"thick":2.2,"color":"#f6e2b8","core":"#fffaf0","ease":"smooth"},
    {"id":"l2","name":"Drifting sand","kind":"motes","t0":0,"t1":2.4,"x":-30,"y":-6,"n":18,"s0":3.4,"s1":2.4,"a0":1,"a1":0,"spread0":6,"spread1":80,"squash":0.18,"sway":12,"swayHz":0.8,"rise":4,"seed":11,"color":"#f2d0a0","core":"#fff6e0","ease":"linear"},
    {"id":"l3","name":"Wind streak, later","kind":"smear","t0":1,"t1":2.4,"x":14,"y":-26,"s0":54,"s1":64,"a0":0.42,"a1":0,"from":-95,"to":-62,"thick":2,"color":"#f6e2b8","core":"#fffaf0","ease":"smooth"},
    {"id":"l4","name":"Drifting sand (far)","kind":"motes","t0":0.6,"t1":2.4,"x":20,"y":-16,"n":12,"s0":2.6,"s1":1.8,"a0":0.8,"a1":0,"spread0":6,"spread1":70,"squash":0.16,"sway":14,"swayHz":0.6,"rise":2,"seed":23,"color":"#eedcaf","core":"#fffaf0","ease":"linear"},
    {"id":"l5","name":"Sand haze","kind":"glow","t0":0,"t1":2.4,"y":-4,"s0":30,"s1":80,"a0":0.35,"a1":0,"squash":0.12,"color":"#f2d8a4","core":"#fff4dc","ease":"smooth"},
  ],
};
