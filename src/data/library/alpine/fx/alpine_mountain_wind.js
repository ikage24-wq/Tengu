// Mountain wind: an effect of the alpine mountains theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "alpine_mountain_wind",
  name: "Mountain wind",
  theme: "alpine",
  tags: ["ambient","wind","cold"],
  cat: "ambient",
  element: "wind",
  size: "big",
  loop: true,
  dur: 2.4,
  layers: [
    {"id":"l1","name":"Gust","kind":"smear","t0":0,"t1":1.2,"x":-10,"y":-20,"s0":60,"s1":70,"a0":0.45,"a1":0,"from":-100,"to":-62,"thick":2.2,"color":"#e8f2fa","core":"#ffffff","ease":"smooth"},
    {"id":"l2","name":"Blown snow","kind":"motes","t0":0,"t1":2.4,"x":-30,"y":-10,"n":14,"s0":2.6,"s1":2,"a0":1,"a1":0,"spread0":6,"spread1":80,"squash":0.2,"sway":12,"rise":6,"seed":17,"color":"#f5f8fa","core":"#ffffff","ease":"linear"},
    {"id":"l3","name":"Pine needles","kind":"petals","t0":0.5,"t1":2.4,"y":-30,"n":5,"s0":2.6,"s1":2.4,"a0":1,"a1":0.7,"spread0":6,"spread1":60,"squash":0.3,"sway":12,"fall":30,"spin":1.6,"seed":13,"color":"#488e6b","core":"#a7c8b1"},
  ],
};
