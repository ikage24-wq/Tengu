// Cookie-coin pickup: a saved item of the art library's Cake and cookie town theme (docs/library.md), drafted by its
// generators (gen.js) and kept by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "cake_cookie_pickup",
  name: "Cookie-coin pickup",
  dur: 0.9,
  theme: "cake_town",
  tags: ["pickup","cookie","gather"],
  cat: "pickup",
  element: "candy",
  size: "tap",
  loop: false,
  layers: [
    {"id":"l1","name":"Glyph","kind":"glyph","t0":0,"t1":0.9,"ease":"pop","a0":1,"a1":1,"s0":3,"s1":7.4,"fadeOut":0.3,"shape":"coin","y":-10,"color":"#d8945a","core":"#fff0dc","flip":2,"bob":1.6,"bobK":1},
    {"id":"l2","name":"Sparkles","kind":"sparkles","t0":0,"t1":0.8,"ease":"out","a0":1,"a1":0,"s0":3,"s1":2,"n":6,"spread0":4,"spread1":20,"seed":3,"y":-10,"color":"#fff0c0"},
  ],
};
