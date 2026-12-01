# QUT + B32 — prototype (Webflow Cloud static app)

Plain HTML, no build step. Webflow Cloud serves these files exactly as committed.

| Page | URL (relative to the app's mount path) |
| --- | --- |
| Homepage | `/` (index.html) |
| Homepage, blended background | `/blend.html` |
| Capability detail | `/capability.html` |

- `webflow.json` tells Webflow Cloud this is a **static** app (no framework).
- `assets/` holds the images uploaded in the Claude prototype. To change an image, replace the file with one of the same name and commit; Webflow Cloud redeploys from the branch.
- The DialKit tuning saved in the prototype is baked into each page. The tuning panel is hidden from visitors; add `?refine` to a page URL to open it (changes there last for that browser session only).
- Fonts are embedded in each page. GSAP loads from cdnjs.cloudflare.com.

## Deploy
1. Push this folder to the root of a GitHub repository (index.html and webflow.json at the top level).
2. Give the Webflow Cloud GitHub App access to that repository.
3. In Webflow: Deploy to Webflow Cloud → Import a GitHub repository → choose the repository and branch → Deploy.
4. If the dashboard warns that there's no package.json, deploy once with the Webflow CLI (v2.4.0+): `npm i -g @webflow/webflow-cli`, `webflow auth login`, then `webflow cloud deploy` from this folder.
