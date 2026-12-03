/* Baked for Webflow Cloud: uploaded images and DialKit tuning from the Claude prototype */
window.__BAKED__ = {"slots": {"involved-future-of-sport": {"path": "assets/involved-future-of-sport.jpg", "type": "image/jpeg"}, "head-image": {"path": "assets/head-image.jpg", "type": "image/jpeg"}, "bleed-image": {"path": "assets/involved-games-connect.jpg", "type": "image/jpeg"}}, "dial": {"Background": {"drift": 1, "driftTime": 40}, "Blend": {"base": "#1C357C", "edgeFade": 18, "fade": 1}, "Carousels": {"slide": {"duration": 0.9, "ease": [0.33, 1, 0.68, 1], "type": "easing"}}, "Entrances": {"startScale": 0.65, "trigger": 80}, "Glow squares": {"edge": 1, "glow": 7, "intensity": 0.75, "revealSlide": 24, "revealTime": 1.4, "scrollSlide": 70}, "Text motion": {"move": {"duration": 1.1, "ease": [0.87, 0, 0.13, 1], "type": "easing"}, "replayIntro": {"label": "Replay header", "type": "action"}, "reveal": {"duration": 1, "ease": [0.16, 1, 0.3, 1], "type": "easing"}, "speed": 1}}};
(function(){ var page = "capability", p = location.pathname, base;
  /* Works with or without ".html" (Webflow Cloud serves clean URLs) and at the root or under a mount path */
  var m = p.match(new RegExp("^(.*/)" + page + "(\\.html)?/?$"));
  if (m) base = m[1];
  else if (p.charAt(p.length - 1) === "/") base = p;
  else if (/\.html$/i.test(p)) base = p.replace(/[^/]*$/, "");
  else base = page === "index" ? p + "/" : p.replace(/[^/]*$/, "");
  for (var k in window.__BAKED__.slots) { var s = window.__BAKED__.slots[k]; s.url = base + s.path; } })();
