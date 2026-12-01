# QUT + B32 — prototype (Webflow Cloud static app)

Plain HTML, CSS and JS, no build step. Webflow Cloud serves these files exactly as committed.

| Page | URL |
| --- | --- |
| Homepage | `/` (index.html) |
| Homepage, blended background | `/blend` (blend.html) |
| Capability detail | `/capability` (capability.html) |

```
index.html, blend.html, capability.html   page markup
css/home.css, blend.css, capability.css   page styles
css/dialkit.css                           tuning panel styles (shared)
js/home.js, blend.js, capability.js       page behaviour and motion
js/*.config.js                            baked images + DialKit tuning per page
js/vendor/dialkit.js                      DialKit 2.2.0 (MIT)
fonts/                                    QUT Neoris, Vanilla Mono
assets/                                   images
webflow.json                              tells Webflow Cloud this is a static app
```

- Pages link their files relatively, so the app should be deployed at the root of its domain (as it is now).
- To change an image, replace the file in `assets/` with one of the same name and commit.
- The tuning panel is hidden from visitors; add `?refine` to a page URL to open it (changes last for that browser session).
- GSAP loads from cdnjs.cloudflare.com.
