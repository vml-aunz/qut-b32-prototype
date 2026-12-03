(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
const hasDial = typeof window.DialKit !== 'undefined';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mqMobile = matchMedia('(max-width: 767px)');

/* ------------------------------------------------------------
   DESIGN DATA (from Figma)
   Blob: [width, height, centreX, centreY, rotation, colour, opacity, blend]
   ------------------------------------------------------------ */
const C = { navy:'#14265E', cobalt:'#24449A', plum:'#B63070', fuchsia:'#FF00A9', coral:'#F26747', lime:'#D7E152', sky:'#65C5E9' };
const BACKGROUNDS = {
  fuchsiaDusk: { h:810, oy:-45, base:`linear-gradient(to top, ${C.cobalt}, ${C.navy})`, blobs:[
    [3240,389,420,174,-2.1,C.navy,1,'normal'],
    [2005,752,168,113,7.2,C.plum,.49,'screen'],
    [448,1597,387,560,88.5,C.plum,.3,'screen'],
    [3240,1598,-228,695,24.9,C.coral,1,'normal'],
    [2119,677,688,801,18.5,C.coral,.36,'normal'],
    [1678,963,1081,366,15.2,C.navy,.73,'screen'],
    [2723,540,-576,227,-1.9,C.fuchsia,.64,'normal'],
    [1420,781,1106,382,6.5,C.cobalt,.36,'overlay']
  ]},
  navyHaze: { h:810, oy:-45, base:`linear-gradient(to bottom, ${C.navy}, ${C.cobalt})`, blobs:[
    [1409,1876,1050,428,-8.3,C.navy,.75,'normal'],
    [1442,668,337,360,-9.2,C.cobalt,.98,'normal'],
    [3240,590,1028,594,4.1,C.cobalt,.72,'normal'],
    [3240,979,-81,874,13.4,C.navy,1,'normal'],
    [3240,1289,1181,325,-28.3,C.coral,.19,'soft-light']
  ]},
  limeFlare: { h:900, oy:0, base:`linear-gradient(to left, ${C.cobalt}, ${C.navy})`, blobs:[
    [1389,829,128,887,143.4,C.cobalt,.44,'overlay'],
    [3117,1064,105,883,124.8,C.sky,1,'overlay'],
    [1707,741,-19,348,166.2,C.navy,1,'normal'],
    [1298,2709,1408,359,-160.9,C.lime,1,'normal'],
    [3190,996,1765,-201,153.8,C.sky,1,'normal'],
    [1202,694,752,571,128.9,C.sky,1,'soft-light'],
    [1118,1236,804,643,-162.9,C.navy,.48,'soft-light']
  ]},
  skySweep: { h:810, oy:-45, base:`linear-gradient(to bottom, ${C.cobalt}, ${C.navy})`, blobs:[
    [1215,959,157,267,-5.8,C.cobalt,.28,'overlay'],
    [2610,868,209,-179,16.3,C.sky,1,'normal'],
    [2209,842,154,739,-28.1,C.navy,.99,'normal'],
    [3001,1100,1672,877,-10.5,C.sky,1,'normal'],
    [3240,1006,642,411,0.7,C.sky,.58,'overlay']
  ]},
  coralEdge: { h:810, oy:-45, base:`linear-gradient(190deg, ${C.navy}, ${C.cobalt})`, blobs:[
    [1228,1404,400,635,15.8,C.cobalt,1,'normal'],
    [2021,1085,357,-203,33.2,C.navy,.99,'normal'],
    [963,608,966,209,9.8,C.coral,.19,'normal'],
    [1427,1309,1611,259,38.7,C.coral,.9,'normal'],
    [2084,830,248,989,39.4,C.coral,1,'normal'],
    [1048,2520,-390,539,45.7,C.coral,.34,'normal'],
    [1568,342,464,656,-1,C.cobalt,.28,'overlay'],
    [1429,988,1054,135,-15.5,C.navy,.26,'multiply']
  ]}
};
/* "Where to get involved" uses lime flare un-rotated: mirror the rotated version */
BACKGROUNDS.limeFlareFlip = { h:900, oy:0, base:`linear-gradient(to right, ${C.cobalt}, ${C.navy})`,
  blobs: BACKGROUNDS.limeFlare.blobs.map(([w,h,x,y,r,c,o,b]) => [w,h,1440 - x,900 - y,r,c,o,b]) };
/* Glow squares: d = desktop frame (1440 × dh), m = mobile frame (402 × mh): [centreX, centreY, size, rotation].
   An item without d or m only shows at that breakpoint; mc overrides the colour on mobile. */
const GLOWS = {
  /* Hero: pulled in from the Figma positions so the edges cross the headline.
     Both squares sit in front of the text ('intro-front'); 'intro' (behind) is kept empty. */
  'intro': { items:[] },
  'intro-front': { items:[
    { c:C.fuchsia, d:[200,600,729,34.6],   m:[10,720,400,-27], push:[-1, 0.6] },
    { c:C.lime,    d:[1300,60,908,18.4],   m:[390,110,480,67.7], push:[1, -0.6] }
  ]},
  'not-waiting': { items:[
    { c:C.sky,     d:[960,-257,728,66.3],  m:[367,-307,727,66.3] },
    { c:C.coral,   d:[572,1221,1007,-33.1],m:[121,952,582,-33.1] }
  ]},
  'capability': { mh:1037, items:[
    { c:C.sky,     d:[1354,906,728,39.2],  m:[332,1217,538,39.2] },
    { c:C.plum,    d:[130,-429,1007,18.4], m:[86,-316,634,39.2] }
  ]},
  'partners': { mh:860, items:[
    { c:C.coral,   d:[-29,693,729,34.6],   m:[40,933,343,-31] },
    { c:C.coral,   d:[1466,12,727,18.4],   m:[604,-192,551,4] }
  ]},
  'partner': { items:[
    { c:C.lime,    d:[1354,906,728,39.2],  m:[323,811,341,39.2] },
    { c:C.lime,    d:[129,-430,1005,18.4], m:[32,-120,356,18.4] }
  ]},
  'event': { mh:936, items:[
    { c:C.sky,     d:[1232,0,728,39.2],    m:[335,-189,540,68.8] },
    { c:C.plum,    d:[272,837,863,55.4],   m:[117,1125,529,68.8], mc:C.fuchsia }
  ]},
  'contact': { mh:1130, items:[
    { c:C.lime,    d:[618,-179,1771,28.1], m:[125,-209,828,28.1] }
  ]}
};
/* Squares that share a section (hero: behind + in front layers) must never overlap.
   A square turning freely sweeps a circle of radius size/√2, so keep those circles apart
   and push any pair that could touch away from each other along the line between them. */
const GLOW_GROUPS = [['intro', 'intro-front'], ['not-waiting'], ['capability'], ['partners'], ['partner'], ['event'], ['contact']];
(function separateGlows(){
  const GAP = 24;
  GLOW_GROUPS.forEach(keys => ['d', 'm'].forEach(bp => {
    const geos = keys.flatMap(k => GLOWS[k].items.map(it => it[bp]).filter(Boolean));
    for (let pass = 0; pass < 4; pass++) {
      for (let a = 0; a < geos.length; a++) for (let b = a + 1; b < geos.length; b++) {
        const A = geos[a], B = geos[b];
        const need = (A[2] + B[2]) / Math.SQRT2 + GAP;
        let dx = B[0] - A[0], dy = B[1] - A[1];
        const dist = Math.hypot(dx, dy) || 1;
        if (dist >= need) continue;
        const push = (need - dist) / 2; dx /= dist; dy /= dist;
        A[0] -= dx * push; A[1] -= dy * push; B[0] += dx * push; B[1] += dy * push;
      }
    }
  }));
})();
const FALLOFF = [[0,1],[13,.96],[25,.84],[38,.68],[50,.5],[63,.32],[75,.16],[88,.04],[100,0]];
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`; };

/* ------------------------------------------------------------
   DIALKIT — the tuning panels. Every tunable value lives here.
   ------------------------------------------------------------ */
const DIAL_CONFIG = {
  'Text motion': {
    move:   { type:'easing', duration:1.1, ease:[0.87, 0, 0.13, 1] },   // words travelling (≈ expo in-out)
    reveal: { type:'easing', duration:1.0, ease:[0.16, 1, 0.3, 1] },    // words/lines wiping in (≈ expo out)
    speed:  [1, 0.5, 1.6, 0.05],
    replayIntro: { type:'action', label:'Replay intro' }
  },
  'We’re not waiting': {
    pinLength:   [2.4, 1, 4, 0.1],     // scroll distance the section holds, in screen heights
    splitAt:     [0.08, 0, 0.5, 0.01], // progress where the words part horizontally
    revealAt:    [0.3, 0.1, 0.9, 0.01],// progress where they part vertically and the paragraph rises
    stackGap:    [0.32, 0, 1, 0.02]    // gap between the stacked words, × word height
  },
  'Be Games Ready': {
    startScale:  [0.65, 0.3, 1, 0.01],
    mediaZoom:   [1.15, 1, 1.5, 0.01],
    trigger:     [70, 10, 90, 1]       // starts when the section top reaches this % of the screen
  },
  'Capability tabs': {
    scrollPerTab: [0.9, 0.4, 2, 0.05]  // scroll per tab, in screen heights
  },
  'Carousels': {
    slide:       { type:'easing', duration:0.9, ease:[0.33, 1, 0.68, 1] },  // smooth glide for both carousels
    panelTime:   [0.9, 0.4, 2, 0.05]   // × Text motion › Move duration, for the read-more box
  },
  'Blend': {
    base:        { type:'color', default:'#1C357C' },  // the one solid blue behind everything
    edgeFade:    [18, 0, 45, 1],       // squares fade out over this much of the section's top and bottom, % of section height
    fade:        [1, 0.4, 3, 0.05]     // colour-glow crossfade shape: < 1 longer overlap, > 1 crisper handover
  },
  'Hero lens': {
    enabled:     true,
    band:        [10, 2, 30, 0.5],     // width of the lens band, % of the square size (matches the inner glow)
    bend:        [26, 0, 140, 1],      // how far text is bent at the edge, px
    split:       [0.18, 0, 0.6, 0.01], // colour split between red / green / blue
    tint:        [0.6, 0, 1, 0.05],    // how strongly text takes the glow colour inside the band
    shine:       [0.25, 0, 1, 0.05]    // extra brightness along the band
  },
  'Hero glows': {
    tilt:        [22, 0, 60, 1],       // degrees each square turns as the pointer crosses the hero (they counter-rotate)
    follow:      [36, 0, 120, 1],      // px they shift away from the pointer; the front square moves most (depth)
    response:    [4, 1, 12, 0.5],      // how quickly they catch up with the pointer (higher = snappier)
    flick:       [0.6, 0, 2, 0.05],    // extra turn from a fast pointer movement, which then settles
    idleSpin:    [2, 0, 12, 0.5],      // slow constant counter-rotation, degrees per second
    scrollTurn:  [40, 0, 120, 1],      // degrees they turn as the hero scrolls away
    scrollPush:  [22, 0, 60, 1],       // how far they part as you scroll away, % of screen width
    introSpin:   [45, 0, 270, 5]       // degrees they turn into place on load
  },
  'Entrances': {
    startScale:  [0.65, 0.3, 1, 0.01], // tiles, event card, conversation tiles
    trigger:     [75, 40, 95, 1]       // reveals start when a section's top reaches this % of the screen
  },
  'Hero intro': {
    travel:      [16, 0, 40, 1],       // how far each headline line travels in, % of screen width
    travelTime:  [1.8, 0.6, 3, 0.05]   // × Text motion › Reveal duration
  },
  'Glow squares': {
    revealSlide: [24, 0, 60, 1],       // how far each square slides in from, % of screen width (away from the section centre)
    revealSpin:  [0, 0, 120, 1],       // degrees the square turns into place when its section arrives
    revealScale: [1, 0.4, 1, 0.01],    // scale it grows from
    revealTime:  [1.4, 0.3, 3, 0.05],  // seconds
    scrollSlide: [70, 0, 240, 5],      // constant upward slide, px per screen of scrolling (keeps moving while pinned)
    scrollSpin:  [0, 0, 30, 0.5],      // constant degrees per screen of scrolling
    edge:        [1, 0.5, 4, 0.25],    // edge line width, px
    glow:        [7, 2, 20, 0.5],      // inner glow depth, % of square size
    intensity:   [0.75, 0.2, 1, 0.05]
  },
  'Background': {
    drift:       [1, 0, 2, 0.1],       // size of the slow, constant movement
    driftTime:   [40, 10, 120, 1]      // seconds per full loop
  },
  'Tools': {
    uploadImages: false
  }
};
(function applyBaked(){
  const b = window.__BAKED__ && window.__BAKED__.dial; if (!b) return;
  for (const [name, vals] of Object.entries(b)) {
    const cfg = DIAL_CONFIG[name]; if (!cfg || !vals) continue;
    for (const [k, v] of Object.entries(vals)) {
      const c = cfg[k]; if (c === undefined) continue;
      if (Array.isArray(c)) { if (typeof v === 'number') c[0] = Math.min(c[2], Math.max(c[1], v)); }
      else if (c && typeof c === 'object') {
        if (c.type === 'color' && typeof v === 'string') c.default = v;
        else if (c.type !== 'action' && v && typeof v === 'object' && v.type) cfg[k] = v;
      }
      else if (typeof c === 'boolean' && typeof v === 'boolean') cfg[k] = v;
    }
  }
})();
const kits = {};
function carouselEase(){
  return toTween(V['Carousels'].slide, { duration: 0.9, ease: bezier(0.33, 1, 0.68, 1) });
}
let V = {};  // flattened live values: V['Text motion'].speed etc.

function defaultsFrom(cfg){
  const out = {};
  for (const [k, v] of Object.entries(cfg)) {
    if (Array.isArray(v)) out[k] = v[0];
    else if (v && typeof v === 'object' && v.type === 'action') continue;
    else if (v && typeof v === 'object' && v.type === 'color') out[k] = v.default;
    else out[k] = v;
  }
  return out;
}
for (const [name, cfg] of Object.entries(DIAL_CONFIG)) V[name] = defaultsFrom(cfg);

/* Easing helpers: DialKit returns cubic-bezier easings or springs; GSAP takes functions */
function bezier(x1, y1, x2, y2){
  const cx = 3*x1, bx = 3*(x2-x1)-cx, ax = 1-cx-bx;
  const cy = 3*y1, by = 3*(y2-y1)-cy, ay = 1-cy-by;
  const sx = t => ((ax*t + bx)*t + cx)*t, sy = t => ((ay*t + by)*t + cy)*t, dx = t => (3*ax*t + 2*bx)*t + cx;
  return p => {
    if (p <= 0) return 0; if (p >= 1) return 1;
    let t = p;
    for (let i = 0; i < 8; i++) { const e = sx(t) - p, d = dx(t); if (Math.abs(e) < 1e-6 || Math.abs(d) < 1e-6) break; t -= e / d; }
    let lo = 0, hi = 1; t = Math.min(1, Math.max(0, t));
    if (Math.abs(sx(t) - p) > 1e-4) { for (let i = 0; i < 30; i++) { t = (lo + hi) / 2; sx(t) < p ? lo = t : hi = t; } }
    return sy(t);
  };
}
function springEase(bounce = 0.2){
  const z = Math.max(0.08, 1 - bounce), w = 6.2 / z, wd = w * Math.sqrt(Math.max(1e-4, 1 - z*z));
  return p => p >= 1 ? 1 : 1 - Math.exp(-z*w*p) * (Math.cos(wd*p) + (z*w/wd) * Math.sin(wd*p));
}
function toTween(tr, fallback){
  if (!tr || typeof tr !== 'object') return fallback;
  if (tr.type === 'spring') return { duration: tr.visualDuration ? tr.visualDuration * 1.6 : fallback.duration, ease: springEase(tr.bounce ?? 0.2) };
  if (Array.isArray(tr.ease)) return { duration: tr.duration ?? fallback.duration, ease: bezier(...tr.ease) };
  return fallback;
}
function easings(){
  const t = V['Text motion'];
  return {
    move: toTween(t.move, { duration: 1.1, ease: bezier(0.87, 0, 0.13, 1) }),
    out:  toTween(t.reveal, { duration: 1.0, ease: bezier(0.16, 1, 0.3, 1) })
  };
}

/* ------------------------------------------------------------
   BACKGROUNDS + GLOWS
   ------------------------------------------------------------ */
/* BLEND BRANCH: the page sits on one fixed background — a solid base blue — with each
   section's colour glows as a layer that fades in and out as that section scrolls through. */
const bgLayers = [];
function buildBackgrounds(){
  const fixed = document.createElement('div');
  fixed.className = 'bgfix';
  fixed.setAttribute('aria-hidden', 'true');
  document.body.prepend(fixed);
  $$('[data-bg]').forEach(src => {
    const key = src.dataset.bg;
    const layer = document.createElement('div');
    layer.className = 'bgfix__layer';
    layer._sec = src.closest('.section');
    layer._key = key;
    if (key === 'pale') { layer.style.background = 'var(--pale)'; fixed.appendChild(layer); bgLayers.push(layer); return; }
    const d = BACKGROUNDS[key];
    const stage = document.createElement('div');
    stage.className = 'stage';
    stage.style.width = '1440px';
    stage.style.height = d.h + 'px';
    d.blobs.forEach(([w,h,cx,cy,rot,col,op,blend]) => {
      const b = document.createElement('div');
      b.className = 'blob';
      b.style.cssText = `width:${w}px;height:${h}px;left:${cx - w/2}px;top:${cy - h/2}px;opacity:${op};mix-blend-mode:${blend};` +
        `background:radial-gradient(closest-side, ${FALLOFF.map(([p,a]) => `${rgba(col,a)} ${p}%`).join(', ')});`;
      b.dataset.rot = rot;
      b.style.transform = `rotate(${rot}deg)`;
      stage.appendChild(b);
    });
    const noise = document.createElement('div');
    noise.className = 'stage__noise';
    stage.appendChild(noise);
    layer.appendChild(stage);
    fixed.appendChild(layer);
    bgLayers.push(layer);
  });
}

/* Each layer's strength = how much of the screen its section covers, eased.
   Neighbouring sections share the screen at a boundary, so their glows crossfade. */
function updateBg(){
  const H = innerHeight, k = V['Blend'].fade;
  bgLayers.forEach(layer => {
    const r = layer._sec.getBoundingClientRect();
    let v = Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0)) / H;
    v = Math.min(1, v);
    v = v * v * (3 - 2 * v);
    v = Math.pow(v, k);
    if (Math.abs((layer._o ?? -1) - v) > 0.002) { layer.style.opacity = v.toFixed(3); layer._o = v; }
    const on = v > 0.005;
    if (on !== layer._vis) { layer.classList.toggle('is-on', on); layer._vis = on; }
    if (layer._tweens && on !== layer._on) { layer._tweens.forEach(t => on ? t.play() : t.pause()); }
    layer._on = on;
  });
  requestAnimationFrame(updateBg);
}

/* ------------------------------------------------------------
   GLOW SQUARE RENDERER
   The squares' DOM elements carry position and motion (GSAP animates
   them as before, and the hero lens reads them), but they are not
   painted. Each glow layer draws its squares onto one canvas, applies
   its edge fade while drawing, and only does so while on screen.
   Far lighter for the browser than masked, blurred, composited
   layers, which could be dropped or mis-drawn after long scrolls.
   ------------------------------------------------------------ */
function drawGlowSquare(ctx, cx, cy, s, ang, col, alpha){
  const g = V['Glow squares'];
  const depth = Math.max(4, s * g.glow / 100);
  const a = g.intensity, e = g.edge, h = s / 2;
  const f = (p) => Math.min(1, Math.max(0, p));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  ctx.globalAlpha = alpha;
  for (let k = 0; k < 4; k++) {
    ctx.save();
    ctx.rotate(k * Math.PI / 2);
    const gr = ctx.createLinearGradient(-h, 0, -h + depth, 0);
    gr.addColorStop(0, rgba(col, Math.min(1, a + 0.2)));
    gr.addColorStop(f(e / depth), rgba(col, Math.min(1, a + 0.2)));
    gr.addColorStop(f(e / depth + 0.001), rgba(col, a * 0.55));
    gr.addColorStop(0.18, rgba(col, a * 0.3));
    gr.addColorStop(0.5, rgba(col, a * 0.12));
    gr.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = gr;
    ctx.fillRect(-h, -h, depth, s);
    ctx.restore();
  }
  ctx.restore();
}
function renderGlows(){
  const vh = innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  document.querySelectorAll('.layer--glow').forEach(layer => {
    const cv = layer.querySelector(':scope > .glow-canvas'); if (!cv) return;
    const lr = layer.getBoundingClientRect();
    if (lr.bottom < -50 || lr.top > vh + 50 || lr.width === 0) {          // off screen: free the canvas
      if (cv.width) { cv.width = 0; cv.height = 0; cv._key = ''; }
      return;
    }
    const W = Math.round(lr.width * dpr), H = Math.round(lr.height * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const ctx = cv.getContext('2d');
    const items = [];
    layer.querySelectorAll('.glow').forEach(gl => {
      const sq = gl.querySelector('.glow__sq'), mv = gl.querySelector('.glow__move');
      const op = hasGsap ? +gsap.getProperty(gl, 'opacity') : 1;
      if (!sq || op <= 0.002) return;
      const stage = gl.closest('.stage');
      const br = sq.getBoundingClientRect();
      const scale = stage.getBoundingClientRect().width / stage.offsetWidth * (hasGsap ? (+gsap.getProperty(gl, 'scale') || 1) : 1);
      const ang = hasGsap ? (+gsap.getProperty(gl, 'rotation') + +gsap.getProperty(mv, 'rotation') + +gsap.getProperty(sq, 'rotation')) : (+sq.dataset.rot || 0);
      items.push([br.left + br.width / 2 - lr.left, br.top + br.height / 2 - lr.top, sq.offsetWidth * scale, ang * Math.PI / 180, sq.dataset.colour, op]);
    });
    const fade = layer._fade || [0, 0];
    const key = JSON.stringify(items.map(i => i.map(v => typeof v === 'number' ? +v.toFixed(2) : v))) + fade + W + 'x' + H + JSON.stringify(V['Glow squares']);
    if (key === cv._key) return;                                          // nothing moved: keep the last frame
    cv._key = key;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, lr.width, lr.height);
    items.forEach(i => drawGlowSquare(ctx, ...i));
    const [ft, fb] = fade;
    if (ft || fb) {                                                       // soft fade towards the section's top and bottom
      ctx.globalCompositeOperation = 'destination-in';
      ctx.globalAlpha = 1;
      const fg = ctx.createLinearGradient(0, 0, 0, lr.height);
      fg.addColorStop(0, ft ? 'rgba(0,0,0,0)' : '#000');
      fg.addColorStop(Math.min(0.49, ft / 100), '#000');
      fg.addColorStop(Math.max(0.51, 1 - fb / 100), '#000');
      fg.addColorStop(1, fb ? 'rgba(0,0,0,0)' : '#000');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, lr.width, lr.height);
      ctx.globalCompositeOperation = 'source-over';
    }
  });
  requestAnimationFrame(renderGlows);
}

function buildGlows(){
  const mobile = mqMobile.matches;
  $$('[data-glows]').forEach(layer => {
    layer.innerHTML = '';
    const set = GLOWS[layer.dataset.glows];
    const stage = document.createElement('div');
    stage.className = 'stage';
    stage.dataset.dw = mobile ? 402 : 1440;
    stage.dataset.dh = mobile ? (set.mh || 720) : (set.dh || 720);
    stage.style.width = stage.dataset.dw + 'px';
    stage.style.height = stage.dataset.dh + 'px';
    set.items.forEach(g => {
      const geo = mobile ? g.m : g.d;
      if (!geo) return;
      const [cx, cy, s, rot] = geo;
      const el = document.createElement('div');
      el.className = 'glow';
      el.style.cssText = `width:${s}px;height:${s}px;left:${cx - s/2}px;top:${cy - s/2}px;`;
      el._base = { cx, cy, size: s };
      const sq = document.createElement('div');
      sq.className = 'glow__sq';
      sq.dataset.rot = rot;
      sq.dataset.size = s;
      sq.dataset.colour = (mobile && g.mc) || g.c;
      if (g.push) { el.dataset.pushX = g.push[0]; el.dataset.pushY = g.push[1]; }
      sq.style.transform = `rotate(${rot}deg)`;
      const mover = document.createElement('div');
      mover.className = 'glow__move';
      mover.appendChild(sq);
      el.appendChild(mover);
      stage.appendChild(el);
    });
    layer.appendChild(stage);
  });
  $$('[data-glows]').forEach(l => { const c = document.createElement('canvas'); c.className = 'glow-canvas'; c.setAttribute('aria-hidden', 'true'); l.appendChild(c); });
  styleGlows();
}

/* A hairline edge with a soft glow falling inward. Drawn with four edge gradients rather than
   blurred inset shadows: shadows this large are expensive and some browsers on high-density
   screens intermittently fail to draw them. */
function styleGlows(){
  const g = V['Glow squares'];
  $$('.glow__sq').forEach(sq => {
    const s = +sq.dataset.size, c = sq.dataset.colour;
    const depth = Math.max(4, s * g.glow / 100);
    const e = g.edge, a = g.intensity;
    const edge = rgba(c, Math.min(1, a + 0.2));
    /* eased falloff, close to the soft inner glow of the original shadows */
    const band = dir => `linear-gradient(${dir}, ${edge} 0px, ${edge} ${e}px, ${rgba(c, a * 0.55)} ${e}px, ${rgba(c, a * 0.3)} ${(depth * 0.18).toFixed(1)}px, ${rgba(c, a * 0.12)} ${(depth * 0.5).toFixed(1)}px, transparent ${depth.toFixed(1)}px)`;
    sq.style.boxShadow = 'none';
    sq.style.background = ['to right', 'to left', 'to bottom', 'to top'].map(band).join(',');
  });
}

/* Scale each stage to cover its section, like the Figma frames */
function layoutStages(){
  const W = innerWidth, H = innerHeight;
  bgLayers.forEach(layer => {
    const stage = layer.firstElementChild; if (!stage) return;
    const d = BACKGROUNDS[layer._key];
    const sc = Math.max(W / 1440, H / 720);
    stage.style.transform = `translate(${(W - 1440 * sc) / 2}px, ${(H - 720 * sc) / 2 + d.oy * sc}px) scale(${sc})`;
  });
  /* Squares stay in their own section and fade out towards its top and bottom edges,
     so neighbouring sections' squares never share the screen at full strength.
     No fade at the very top of the page or the very bottom. */
  const f = V['Blend'].edgeFade;
  const secs = $$('main .section');
  $$('.layer--glow').forEach(layer => {
    const sec = layer.closest('.section');
    const first = sec === secs[0], last = sec === secs[secs.length - 1];
    const t = first ? 0 : f, btm = last ? 0 : f;
    layer._fade = [t, btm];   /* applied by the glow renderer while drawing, not as a CSS mask */
    layer.style.webkitMaskImage = layer.style.maskImage = 'none';
    const stage = layer.firstElementChild; if (!stage) return;
    const dw = +stage.dataset.dw, dh = +stage.dataset.dh || 720;
    const SW = sec.clientWidth, SH = sec.clientHeight;
    const sc = Math.max(SW / dw, SH / dh);
    stage._s = sc;
    stage.style.transform = `translate(${(SW - dw * sc) / 2}px, ${(SH - dh * sc) / 2}px) scale(${sc})`;
  });
}

/* ------------------------------------------------------------
   LINE SPLITTING (for paragraph reveals)
   ------------------------------------------------------------ */
function splitLines(el){
  if (!el.dataset.text) el.dataset.text = el.textContent.trim();
  const text = el.dataset.text;
  const esc = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  el.innerHTML = text.split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join(' ');
  const lines = [];
  let top = null;
  $$('.w', el).forEach(w => {
    const t = Math.round(w.offsetTop);
    if (top === null || Math.abs(t - top) > 2) { lines.push([]); top = t; }
    lines[lines.length - 1].push(w.textContent);
  });
  el.innerHTML = `<span class="sr-only">${esc(text)}</span>` +
    lines.map(l => `<span class="line-mask" aria-hidden="true"><span class="line-inner">${esc(l.join(' '))}</span></span>`).join('');
  return $$('.line-inner', el);
}

/* ------------------------------------------------------------
   MOTION
   ------------------------------------------------------------ */
let ctx = null;
let introPlayed = false;

/* Every reveal is triggered by its SECTION's top crossing the same line on screen.
   (Triggering from elements inside cards that start scaled to 65% measured them in the wrong
   place, so text could stay hidden while its card was already showing.) */
const revealStart = () => `top ${V['Entrances'].trigger}%`;

/* Reveals play once when their section arrives and never reverse while visible; they quietly
   reset only when the section has gone completely below the screen, ready to play again. */
function addOffscreenResets(){
  ScrollTrigger.getAll().forEach(st => {
    if (!st.animation || st.vars.toggleActions !== 'play none none none' || st._resetter) return;
    st._resetter = ScrollTrigger.create({ trigger: st.trigger, start: 'top bottom', onLeaveBack: () => st.animation.pause(0) });
  });
}
function buildMotion(){
  if (!hasGsap) { $$('[data-split]').forEach(splitLines); capApply(false); return; }
  if (ctx) ctx.revert();
  bgLayers.forEach(l => { l._tweens = null; });
  glowIntros = [];
  if (heroLife) heroLife.stop();
  if (heroLens) { heroLens.stop(); heroLens = null; }
  driftObservers.forEach(o => o.disconnect()); driftObservers = [];
  gsap.registerPlugin(ScrollTrigger);
  const lineEls = {};
  $$('[data-split]').forEach(el => { el._lines = splitLines(el); const id = el.closest('.section').id; if (!lineEls[id]) lineEls[id] = el._lines; });

  ctx = gsap.context(() => {
    if (reduceMotion) { navMotion(); return; }
    const ease = easings();
    const bg = V['Background'], gl = V['Glow squares'];

    /* Backgrounds: a slow, constant orbit for every blob (no easing in or out),
       running only while its section is on screen */
    if (bg.drift > 0) {
      bgLayers.forEach(layer => {
        const tweens = $$('.blob', layer).map((b, i) => {
          const rot = +b.dataset.rot, w = b.offsetWidth, h = b.offsetHeight, k = bg.drift;
          const rx = Math.min(w * 0.04, 110) * k, ry = Math.min(h * 0.05, 70) * k;
          const phase = i * 1.7, dir = i % 2 ? 1 : -1, wob = 2.5 * k;
          const loop = bg.driftTime * (0.85 + ((i * 0.31) % 0.4));
          const proxy = { p: 0 };
          const apply = () => {
            const a = (proxy.p * dir) * Math.PI * 2 + phase;
            gsap.set(b, { x: Math.cos(a) * rx, y: Math.sin(a) * ry, rotation: rot + Math.sin(a) * wob });
          };
          apply();
          return gsap.to(proxy, { p: 1, duration: loop, ease: 'none', repeat: -1, onUpdate: apply, paused: true });
        });
        layer._tweens = tweens; layer._on = undefined;   // updateBg plays them while the layer is visible
      });
    }

    /* Glow squares, part 1: a quick spin-and-scale into position as each section arrives */
    $$('.layer--glow').forEach(layer => {
      const glows = $$('.glow', layer);
      if (!glows.length) return;
      const sec = layer.closest('.section');
      const isHero = sec.id === 'intro';
      const tl = gsap.timeline({ paused: isHero });
      const dir = sectionDir(sec);
      glows.forEach((g, i) => {
        if (isHero) {
          const hg = V['Hero glows'];
          const px = +g.dataset.pushX || 1, py = +g.dataset.pushY || 0;
          tl.fromTo(g, { rotation: (i % 2 ? 1 : -1) * hg.introSpin, scale: 0.45, opacity: 0, x: () => px * innerWidth * 0.35, y: () => py * innerHeight * 0.5 },
            { rotation: 0, scale: 1, opacity: 1, x: 0, y: 0, duration: gl.revealTime * 1.6, ease: ease.out.ease }, 0);
        } else {
          /* Slide in along the line from the section centre out to the square, so each one
             arrives from the edge it lives near */
          const stage = g.parentElement, sc = stage._s || 1;
          const dw = +stage.dataset.dw, dh = +stage.dataset.dh || 720;
          let vx = g._base.cx - dw / 2, vy = g._base.cy - dh / 2;
          const len = Math.hypot(vx, vy) || 1; vx /= len; vy /= len;
          const dist = () => innerWidth * gl.revealSlide / 100 / sc;
          tl.fromTo(g, { x: () => vx * dist(), y: () => vy * dist(), rotation: -dir * gl.revealSpin, scale: gl.revealScale, opacity: 0 },
            { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: gl.revealTime, ease: ease.out.ease }, i * 0.08);
        }
      });
      if (isHero) { glowIntros.push(tl); return; }
      ScrollTrigger.create({ trigger: sec, start: 'top 80%', animation: tl, toggleActions: 'play none none none', refreshPriority: -1 });
    });

    /* Glow squares, part 2: constant rotation tied to page scroll, so they keep turning
       even while a section is pinned */
    if (gl.scrollSpin > 0 || gl.scrollSlide > 0) {
      /* Each square sits at its design position and angle when its section reaches the top of
         the screen, and slides (and turns, if set) at a constant rate either side of that point */
      const H = () => innerHeight;
      const anchorOf = sec => {
        const box = sec.parentElement && sec.parentElement.classList.contains('pin-spacer') ? sec.parentElement : sec;
        return box.getBoundingClientRect().top + window.scrollY;
      };
      $$('.glow__sq').forEach((sq, i) => {
        const sec = sq.closest('.section');
        const rot = +sq.dataset.rot, dir = sectionDir(sec);
        const sc = () => (sq.closest('.stage')._s || 1);
        gsap.fromTo(sq,
          { rotation: () => rot - dir * gl.scrollSpin * anchorOf(sec) / H(),
            y: () => gl.scrollSlide / sc() * anchorOf(sec) / H() },
          { rotation: () => rot + dir * gl.scrollSpin * (ScrollTrigger.maxScroll(window) - anchorOf(sec)) / H(),
            y: () => -gl.scrollSlide / sc() * (ScrollTrigger.maxScroll(window) - anchorOf(sec)) / H(), ease: 'none',
            scrollTrigger: { start: 0, end: 'max', scrub: 0.5, invalidateOnRefresh: true, refreshPriority: -2 } });
      });
    }

    heroMotion(ease);
    statementMotion(ease, lineEls['not-waiting'] || []);
    readyMotion(ease);
    capabilityMotion();
    partnersMotion(ease);
    involvedMotion(ease);
    revealMotion(ease);
    eventMotion(ease);
    newsMotion(ease);
    contactMotion(ease);
    navMotion();
    addOffscreenResets();
  });
  capApply(false);
  carLayout(false);
  newsLayout(false);
}


/* ============================================================
   01 · HERO LENS (WebGL)
   Each frame: redraw the live headline into a texture (only when it has moved),
   read each glow square's centre, size and angle, and let a shader bend, split and
   tint the text inside the square's inner glow band.
   ============================================================ */
const LENS_VS = `attribute vec2 aPos; varying vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;
const LENS_FS = `precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec4 uSq[2];   // centre x, centre y, half size, angle (device px, radians)
uniform vec4 uCol[2];  // glow rgb, visibility
uniform int uCount;
uniform float uBand, uBend, uSplit, uTint, uShine;
void main(){
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uRes;
  vec2 off = vec2(0.0);
  float m = 0.0;
  vec3 glow = vec3(1.0);
  for (int i = 0; i < 2; i++) {
    if (i >= uCount) break;
    vec4 s = uSq[i];
    vec2 d = p - s.xy;
    float c = cos(-s.w), sn = sin(-s.w);
    vec2 l = vec2(c * d.x - sn * d.y, sn * d.x + c * d.y);
    float edge = s.z - max(abs(l.x), abs(l.y));
    float w = uBand * s.z * 2.0;
    if (edge > 0.0 && edge < w) {
      float k = 1.0 - edge / w;
      float prof = k * k * uCol[i].a;
      vec2 nl = abs(l.x) > abs(l.y) ? vec2(sign(l.x), 0.0) : vec2(0.0, sign(l.y));
      vec2 n = vec2(c * nl.x + sn * nl.y, -sn * nl.x + c * nl.y);
      off += n * uBend * prof;
      if (prof > m) { m = prof; glow = uCol[i].rgb; }
    }
  }
  vec2 uv = p / uRes;
  vec2 o = off / uRes;
  vec4 tR = texture2D(uTex, uv + o * (1.0 + uSplit));
  vec4 tG = texture2D(uTex, uv + o);
  vec4 tB = texture2D(uTex, uv + o * (1.0 - uSplit));
  float a = max(tR.a, max(tG.a, tB.a));
  vec3 rgb = vec3(tR.r, tG.g, tB.b);          // premultiplied colour, split per channel
  rgb = mix(rgb, glow * a, uTint * m) + glow * a * uShine * m;
  gl_FragColor = vec4(min(rgb, vec3(a)), a);
}`;

let heroLens = null;
/* One WebGL context, program and texture per canvas, created once and reused by every rebuild.
   (Releasing and re-requesting the context hands back a dead one, which silently disabled the lens.) */
function lensGL(canvas){
  if (canvas._lens) return canvas._lens.gl.isContextLost() ? null : canvas._lens;
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, LENS_VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, LENS_FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (err) { console.warn('Hero lens unavailable:', err); return null; }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const u = { res: U('uRes'), sq: U('uSq'), col: U('uCol'), count: U('uCount'), band: U('uBand'), bend: U('uBend'), split: U('uSplit'), tint: U('uTint'), shine: U('uShine'), tex: U('uTex') };
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.uniform1i(u.tex, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); canvas._lens = null; const sec = canvas.closest('.section'); if (sec) sec.classList.remove('is-lens'); });
  canvas._lens = { gl, prog, u, tex };
  return canvas._lens;
}
function heroLensStart(sec){
  if (heroLens) heroLens.stop();
  heroLens = null;
  const cfg = V['Hero lens'];
  const canvas = $('.hero__lens', sec);
  if (!cfg.enabled || reduceMotion || !canvas) { sec.classList.remove('is-lens'); if (canvas) canvas.style.display = 'none'; return; }
  const g = lensGL(canvas);
  if (!g) { sec.classList.remove('is-lens'); canvas.style.display = 'none'; return; }
  const { gl, u, tex } = g;
  canvas.style.display = '';
  gl.useProgram(g.prog);

  const logoBox = $('.hero__logo', sec);
  if (!logoBox._img) {
    const svg = $('svg', logoBox).cloneNode(true);
    svg.setAttribute('width', '114'); svg.setAttribute('height', '114');
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const img = new Image();
    img.onload = () => { logoBox._ready = true; lastKeyReset(); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML);
    logoBox._img = img;
  }
  let lastKeyReset = () => {};
  const textCanvas = document.createElement('canvas');
  const tctx = textCanvas.getContext('2d');
  const masks = [...$$('.hero__title .mask', sec), $('.hero__sub .mask', sec)];
  const sub = $('.hero__sub', sec);
  const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  let lastKey = '', W = 0, H = 0, dpr = 1, running = true;
  lastKeyReset = () => { lastKey = ''; };
  sec.classList.add('is-lens');

  /* Split a text run into its rendered lines using word ranges (handles wrapping on mobile) */
  function linesOf(inner){
    const node = inner.firstChild; if (!node || node.nodeType !== 3) return [];
    const text = node.textContent, out = []; const re = /\S+/g; let mt;
    const range = document.createRange();
    while ((mt = re.exec(text))) {
      range.setStart(node, mt.index); range.setEnd(node, mt.index + mt[0].length);
      const r = range.getBoundingClientRect();
      const last = out[out.length - 1];
      if (last && Math.abs(last.top - r.top) < r.height * 0.5) { last.text += ' ' + mt[0]; }
      else out.push({ text: mt[0], left: r.left, top: r.top });
    }
    return out;
  }
  function drawText(hr){
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tctx.clearRect(0, 0, W, H);
    tctx.fillStyle = '#fff';
    tctx.textBaseline = 'alphabetic';
    masks.forEach(mask => {
      const inner = $('.mask__inner', mask);
      const cs = getComputedStyle(inner);
      const fs = parseFloat(cs.fontSize);
      const upper = cs.textTransform === 'uppercase';
      const ls = parseFloat(cs.letterSpacing) || 0;
      tctx.font = `${cs.fontWeight} ${fs}px "QUT Neoris"`;
      if ('letterSpacing' in tctx) tctx.letterSpacing = ls + 'px';
      const asc = tctx.measureText('Hg').fontBoundingBoxAscent || fs * 0.8;
      const mr = mask.getBoundingClientRect();
      tctx.save();
      tctx.globalAlpha = mask.closest('.hero__sub') ? +getComputedStyle(sub).opacity : 1;
      tctx.beginPath(); tctx.rect(mr.left - hr.left, mr.top - hr.top, mr.width, mr.height); tctx.clip();
      linesOf(inner).forEach(line => {
        const str = upper ? line.text.toUpperCase() : line.text;
        const x = line.left - hr.left, y = line.top - hr.top + asc;
        if ('letterSpacing' in tctx || !ls) tctx.fillText(str, x, y);
        else { let cx = x; for (const ch of str) { tctx.fillText(ch, cx, y); cx += tctx.measureText(ch).width + ls; } }
      });
      tctx.restore();
    });
    /* Logo: drawn where it sits, through its own square-reveal clip */
    if (logoBox._ready) {
      const r = logoBox.getBoundingClientRect();
      const ins = (logoBox.style.clipPath.match(/-?[\d.]+/g) || [0, 0, 0, 0]).map(Number);
      const [t, rgt, b, l] = ins.length >= 4 ? ins : [ins[0], ins[0], ins[0], ins[0]];
      const cx = r.left - hr.left + r.width * l / 100, cy = r.top - hr.top + r.height * t / 100;
      const cw = r.width * (1 - (l + rgt) / 100), ch = r.height * (1 - (t + b) / 100);
      if (cw > 0 && ch > 0) {
        tctx.save();
        tctx.beginPath(); tctx.rect(cx, cy, cw, ch); tctx.clip();
        tctx.drawImage(logoBox._img, r.left - hr.left, r.top - hr.top, r.width, r.height);
        tctx.restore();
      }
    }
  }
  function frame(){
    if (!running) return;
    const lc = V['Hero lens'];
    const hr = sec.getBoundingClientRect();
    const nd = Math.min(2, window.devicePixelRatio || 1);
    if (hr.width !== W || hr.height !== H || nd !== dpr) {
      W = hr.width; H = hr.height; dpr = nd;
      canvas.width = textCanvas.width = Math.round(W * dpr);
      canvas.height = textCanvas.height = Math.round(H * dpr);
      lastKey = '';
    }
    /* Only redraw + re-upload the text when it has moved */
    const lr = logoBox.getBoundingClientRect();
    const key = [lr.left, lr.top, lr.width].map(v => v.toFixed(1)).join(',') + logoBox.style.clipPath + (logoBox._ready ? 1 : 0) + '|' + masks.map(m => { const a = m.getBoundingClientRect(), b = $('.mask__inner', m).getBoundingClientRect(); return [a.left, a.top, a.width, a.height, b.left, b.top].map(v => v.toFixed(1)).join(','); }).join('|') + getComputedStyle(sub).opacity;
    if (key !== lastKey) {
      lastKey = key;
      drawText(hr);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
    }
    /* Squares: centre from the live box, size from the stage scale, angle from all three layers */
    const sq = [], col = [];
    $$('.glow', sec).slice(0, 2).forEach(g => {
      const mover = $('.glow__move', g), s = $('.glow__sq', g);
      const stage = g.closest('.stage');
      const br = s.getBoundingClientRect();
      const scale = stage.getBoundingClientRect().width / stage.offsetWidth * (+gsap.getProperty(g, 'scale') || 1);
      const ang = (+gsap.getProperty(g, 'rotation') + +gsap.getProperty(mover, 'rotation') + +gsap.getProperty(s, 'rotation')) * Math.PI / 180;
      sq.push((br.left + br.width / 2 - hr.left) * dpr, (br.top + br.height / 2 - hr.top) * dpr, s.offsetWidth / 2 * scale * dpr, ang);
      col.push(...rgb(s.dataset.colour), +gsap.getProperty(g, 'opacity'));
    });
    while (sq.length < 8) { sq.push(0, 0, 0, 0); col.push(0, 0, 0, 0); }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform4fv(u.sq, sq); gl.uniform4fv(u.col, col);
    gl.uniform1i(u.count, 2);
    gl.uniform1f(u.band, lc.band / 100);
    gl.uniform1f(u.bend, lc.bend * dpr);
    gl.uniform1f(u.split, lc.split);
    gl.uniform1f(u.tint, lc.tint);
    gl.uniform1f(u.shine, lc.shine);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  gsap.ticker.add(frame);
  const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) lastKey = ''; });
  io.observe(sec);
  heroLens = { stop(){ running = false; gsap.ticker.remove(frame); io.disconnect(); sec.classList.remove('is-lens'); } };
  frame();
}

/* Squares in a section turn the same way; neighbouring sections alternate */
function sectionDir(sec){
  const all = $$('main > .section, main > .pin-spacer > .section');
  return all.indexOf(sec) % 2 ? -1 : 1;
}

/* Hero glows move as one: the same constant turn and the same slow wandering path,
   so their spacing never changes; they only part as the hero scrolls away */
let heroLife = null;
function heroGlowLife(sec){
  /* Intentional motion for the hero squares:
     - they counter-rotate like a pair of gears (one clockwise, one anti-clockwise), slowly when idle
     - the pointer steers them: moving across the hero turns them (tilt) and shifts them away from
       the pointer, the front square more than the back one, which reads as depth
     - a quick flick of the pointer adds a little extra turn that settles back
     - scrolling away turns them further and parts them
     Every value eases towards its target, so the response feels weighty rather than twitchy.
     Their spacing only ever changes by the small depth difference, so they still never overlap. */
  const hg = V['Hero glows'];
  const movers = $$('.glow__move', sec);
  if (!movers.length) return;
  const depth = movers.map((_, i) => i === movers.length - 1 ? 1 : 0.6);   // last = front (lime)
  const turn = movers.map((_, i) => (i % 2 ? -1 : 1));
  const st8 = { t: 0, scroll: 0, running: true, tx: 0, ty: 0, x: 0, y: 0, kick: 0, lastPX: null };
  const onMove = e => {
    const r = sec.getBoundingClientRect();
    st8.tx = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
    st8.ty = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
    if (st8.lastPX !== null) st8.kick = Math.max(-40, Math.min(40, st8.kick + (e.clientX - st8.lastPX) * 0.08 * hg.flick));
    st8.lastPX = e.clientX;
  };
  const onLeave = () => { st8.tx = 0; st8.ty = 0; st8.lastPX = null; };
  addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  const tick = (time, dt) => {
    if (!st8.running) return;
    const s = Math.min(0.05, dt / 1000);
    st8.t += s;
    const k = 1 - Math.exp(-hg.response * s);
    st8.x += (st8.tx - st8.x) * k;
    st8.y += (st8.ty - st8.y) * k;
    st8.kick *= Math.exp(-2.5 * s);
    const push = st8.scroll * innerWidth * hg.scrollPush / 100;
    movers.forEach((m, i) => {
      const g = m.parentElement;
      const px = +g.dataset.pushX || 0, py = +g.dataset.pushY || 0;
      const sc = (g.closest('.stage') && g.closest('.stage')._s) || 1;
      const shift = hg.follow * 2 * depth[i] / sc;
      gsap.set(m, {
        x: -st8.x * shift + px * push / sc,
        y: -st8.y * shift + py * push / sc,
        rotation: turn[i] * (hg.idleSpin * st8.t + st8.x * 2 * hg.tilt + st8.kick + st8.scroll * hg.scrollTurn)
      });
    });
  };
  gsap.ticker.add(tick);
  const st = ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom top', onUpdate: s => { st8.scroll = s.progress; } });
  const io = new IntersectionObserver(([e]) => { st8.running = e.isIntersecting; });
  io.observe(sec);
  heroLife = { stop(){ gsap.ticker.remove(tick); io.disconnect(); st.kill(); removeEventListener('pointermove', onMove); document.documentElement.removeEventListener('pointerleave', onLeave); } };
}

/* 01 · Hero: square reveal of the logo, then lines wipe in from opposite sides */
let introTl = null;
let driftObservers = [];
let glowIntros = [];
function heroMotion(ease){
  const sec = $('#intro');
  const logo = $('.hero__logo', sec);
  const [l1, l2] = $$('.hero__title .mask__inner', sec);
  const sub = $('.hero__sub .mask__inner', sec);
  const [m1, m2] = $$('.hero__title .mask', sec);
  const hi = V['Hero intro'];
  const travel = () => innerWidth * hi.travel / 100;
  const tTime = ease.out.duration * hi.travelTime;

  /* Top line travels right → left, second line left → right: each wipes in through its
     mask while the mask itself glides along the same straight line */
  introTl = gsap.timeline({ paused: true })
    .fromTo(logo, { clipPath: 'inset(50% 50% 50% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ...ease.move }, 0)
    .fromTo(m1, { x: travel }, { x: 0, duration: tTime, ease: ease.out.ease }, 0.45)
    .fromTo(l1, { xPercent: 102 }, { xPercent: 0, ...ease.out }, 0.45)
    .fromTo(m2, { x: () => -travel() }, { x: 0, duration: tTime, ease: ease.out.ease }, 0.6)
    .fromTo(l2, { xPercent: -102 }, { xPercent: 0, ...ease.out }, 0.6)
    .fromTo(sub, { yPercent: 110 }, { yPercent: 0, ...ease.out }, 1.05);
  glowIntros.forEach(g => { g.paused(false); introTl.add(g, 0.1); });
  glowIntros = [];
  heroGlowLife(sec);
  heroLensStart(sec);
  introTl.timeScale(V['Text motion'].speed);
  if (introPlayed) introTl.progress(1); else { introTl.play(); introPlayed = true; }

  /* Scrolling away: lines part horizontally, in straight lines */
  const lines = $$('.hero__title .line', sec);
  gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: 0.6 } })
    .to(lines[0], { x: () => -innerWidth * 0.08, ease: 'none' }, 0)
    .to(lines[1], { x: () => innerWidth * 0.08, ease: 'none' }, 0)
    .to(logo, { y: () => -innerHeight * 0.06, ease: 'none' }, 0)
    .to('.hero__sub', { y: () => innerHeight * 0.04, opacity: 0, ease: 'none' }, 0);
}

/* 02 · We're not waiting: centred stack → apart horizontally → apart vertically, paragraph rises in,
   then the finished composition holds until the pin ends */
function statementMotion(ease, lines){
  const sec = $('#not-waiting');
  const cfg = V['We’re not waiting'];
  const stage = $('.statement__stage', sec);
  const a = $('.statement__word--a', sec), b = $('.statement__word--b', sec);
  const masks = $$('.statement__word .mask__inner', sec);

  const cx = stage.offsetWidth / 2, cy = stage.offsetHeight / 2;
  const gap = a.offsetHeight * cfg.stackGap;
  const stackH = a.offsetHeight + gap + b.offsetHeight;
  gsap.set(a, { x: cx - (a.offsetLeft + a.offsetWidth / 2), y: (cy - stackH / 2) - a.offsetTop });
  gsap.set(b, { x: cx - (b.offsetLeft + b.offsetWidth / 2), y: (cy - stackH / 2 + a.offsetHeight + gap) - b.offsetTop });
  gsap.set(lines, { yPercent: 110 });

  gsap.fromTo(masks, { yPercent: 110 }, {
    yPercent: 0, ...ease.out, stagger: 0.08,
    scrollTrigger: { trigger: sec, start: revealStart(), toggleActions: 'play none none none' }
  });

  const tl = gsap.timeline({ paused: true })
    .addLabel('s0')
    .to([a, b], { x: 0, ...ease.move }, 's0')
    .addLabel('s1')
    .to([a, b], { y: 0, ...ease.move }, 's1')
    .to(lines, { yPercent: 0, ...ease.out, stagger: 0.07 }, `s1+=${(ease.move.duration * 0.32).toFixed(2)}`)
    .addLabel('s2');

  const speed = V['Text motion'].speed * 1.15;
  const splitAt = cfg.splitAt, revealAt = Math.max(cfg.revealAt, cfg.splitAt + 0.02);
  let current = 's0', active = null;
  const goTo = label => {
    if (label === current) return;
    current = label;
    if (active) active.kill();
    active = tl.tweenTo(label);
    active.timeScale(speed);
  };
  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: () => '+=' + Math.round(innerHeight * cfg.pinLength),
    pin: true, anticipatePin: 1,
    onUpdate: self => {
      const p = self.progress;
      goTo(p < splitAt ? 's0' : p < revealAt ? 's1' : 's2');
    },
    /* After any refresh or rebuild, jump straight to the stage that matches where the
       reader is, so the paragraph is never left hidden mid-hold */
    onRefresh: self => {
      const p = self.progress;
      const label = p < splitAt ? 's0' : p < revealAt ? 's1' : 's2';
      if (active) active.kill();
      current = label;
      tl.seek(label);
    }
  });
}

/* 03 · Be Games Ready: the square grows from 65%, words travel in along the edges */
function readyMotion(ease){
  const sec = $('#be-games-ready');
  const cfg = V['Be Games Ready'];
  const frame = $('.ready__frame', sec);
  const media = $('.ready__media', sec);
  const [be, games, ready] = $$('.ready__word .mask__inner', sec);
  const tl = gsap.timeline({
    scrollTrigger: { trigger: sec, start: `top ${cfg.trigger}%`, toggleActions: 'play none none none' }
  })
    .fromTo(frame, { scale: cfg.startScale }, { scale: 1, ...ease.move }, 0)
    .fromTo(frame, { opacity: 0 }, { opacity: 1, duration: ease.move.duration * 0.35, ease: 'power2.out' }, 0)
    .fromTo(media, { scale: cfg.mediaZoom }, { scale: 1, ...ease.out, duration: ease.out.duration * 1.5 }, 0.1)
    .fromTo(be, { xPercent: -110 }, { xPercent: 0, ...ease.out }, ease.move.duration * 0.62)
    .fromTo(games, { xPercent: 110 }, { xPercent: 0, ...ease.out }, ease.move.duration * 0.7)
    .fromTo(ready, { yPercent: 110 }, { yPercent: 0, ...ease.out }, ease.move.duration * 0.78);
  const play = $('.ready__play-icon', sec);
  if (play) tl.fromTo(play, { scale: cfg.startScale, opacity: 0 }, { scale: 1, opacity: 1, ...ease.move }, ease.move.duration * 0.7);
  tl.timeScale(V['Text motion'].speed);
}

/* Be Games Ready player: press play and the words step aside; they return when the video ends.
   Media events don't bubble, so they're caught on the slot in the capture phase
   (the <video> is rebuilt whenever a new file is uploaded). */
(function readyPlayer(){
  const sec = $('#be-games-ready');
  const frame = sec && $('.ready__frame', sec);
  const slot = frame && $('.ready__media', frame);
  const btn = frame && $('.ready__play', frame);
  if (!btn) return;
  const video = () => $('video', slot);
  const reset = () => { frame.classList.remove('is-started', 'is-playing'); const v = video(); if (v) v.controls = false; };
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const v = video();
    if (!v) { toast('Video coming soon.'); return; }
    v.muted = false; v.removeAttribute('muted'); v.controls = true;
    v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
  });
  slot.addEventListener('play', () => { frame.classList.add('is-started', 'is-playing'); }, true);
  slot.addEventListener('pause', () => { frame.classList.remove('is-playing'); }, true);
  slot.addEventListener('ended', () => { const v = video(); reset(); if (v) v.currentTime = 0; }, true);
  slot.addEventListener('slotrender', reset);
  /* Leaving the section pauses the video */
  new IntersectionObserver(es => es.forEach(en => {
    const v = video();
    if (!en.isIntersecting && v && !v.paused) v.pause();
  }), { threshold: 0 }).observe(sec);
})();

/* ============================================================
   04 · CAPABILITY — sticky tabs
   The section pins; each quarter of the scroll is one tab.
   ============================================================ */
const cap = { idx: 0, st: null, lockUntil: 0, lockIdx: null };
const capTabs = () => $$('#capability .cap__tab');
const capPanels = () => $$('#capability .cap__panel');
const capSlots = () => $$('#capability .cap__slot');
const panelLines = p => $$('.line-inner', p);

/* Apply the current tab with no animation (initial state, after rebuilds) */
function capApply(){
  const i = cap.idx;
  if (!cap.st) capFill(1);
  capTabs().forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
  capPanels().forEach((p, k) => {
    p.classList.toggle('is-active', k === i);
    p.toggleAttribute('inert', k !== i);
    if (hasGsap) { gsap.set(p, { clearProps: 'visibility' }); gsap.set(panelLines(p), { yPercent: k === i ? 0 : 110 }); }
  });
  capSlots().forEach((s, k) => {
    s.style.zIndex = k === i ? 2 : 0;
    if (hasGsap) gsap.set(s, { scale: 1, opacity: k === i ? 1 : 0 });
    else s.style.opacity = k === i ? 1 : 0;
  });
}
/* The active square fills with the scroll through its step (full when nothing is pinned) */
function capFill(p){
  const t = capTabs()[cap.idx];
  if (t) t.style.setProperty('--fill', Math.min(1, Math.max(0, p)).toFixed(4));
}
function capSetTab(i){
  if (i === cap.idx) return;
  const prev = cap.idx, dir = i > prev ? 1 : -1;
  cap.idx = i;
  if (!hasGsap || reduceMotion) { capApply(); return; }
  const ease = easings();
  const tabs = capTabs(), panels = capPanels(), slots = capSlots();
  tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
  panels.forEach((p, k) => p.toggleAttribute('inert', k !== i));
  const out = panels[prev], inn = panels[i];
  gsap.killTweensOf(panels.flatMap(panelLines));
  panels.forEach((p, k) => { if (k !== i && k !== prev) { p.classList.remove('is-active'); gsap.set(panelLines(p), { yPercent: 110 }); } });
  inn.classList.add('is-active');
  gsap.to(panelLines(out), { yPercent: -110 * dir, duration: ease.out.duration * 0.45, ease: 'power3.in', stagger: 0.025,
    onComplete: () => { if (cap.idx !== prev) out.classList.remove('is-active'); } });
  gsap.fromTo(panelLines(inn), { yPercent: 110 * dir }, { yPercent: 0, ...ease.out, stagger: 0.05, delay: ease.out.duration * 0.3 });
  /* Image: the new one grows from an inset square over the old one */
  gsap.killTweensOf(slots);
  slots.forEach((s, k) => { s.style.zIndex = k === i ? 2 : (k === prev ? 1 : 0); if (k !== i && k !== prev) gsap.set(s, { opacity: 0 }); });
  gsap.set(slots[prev], { scale: 1, opacity: 1 });
  gsap.fromTo(slots[i], { scale: V['Entrances'].startScale }, { scale: 1, ...ease.move,
    onComplete: () => { if (cap.idx === i) gsap.set(slots[prev], { opacity: 0 }); } });
  gsap.fromTo(slots[i], { opacity: 0 }, { opacity: 1, duration: ease.move.duration * 0.3, ease: 'power2.out', overwrite: false });
}
function capabilityMotion(){
  const sec = $('#capability');
  const per = V['Capability tabs'].scrollPerTab;
  cap.st = ScrollTrigger.create({
    trigger: sec, start: 'top top', end: () => '+=' + Math.round(innerHeight * per * 4),
    pin: true, anticipatePin: 1,
    onUpdate: self => {
      if (Date.now() >= cap.lockUntil) capSetTab(Math.min(3, Math.floor(self.progress * 4)));
      capFill(self.progress * 4 - cap.idx);
    },
    onRefresh: self => { cap.idx = Math.min(3, Math.floor(self.progress * 4)); capApply(); capFill(self.progress * 4 - cap.idx); },
    onKill: () => { cap.st = null; }
  });
}
function capGoTo(i){
  if (cap.st && hasGsap && !reduceMotion) {
    const st = cap.st;
    const y = st.start + (st.end - st.start) * ((i + 0.5) / 4);
    cap.lockUntil = Date.now() + 1100;
    capSetTab(i);
    window.scrollTo({ top: y, behavior: 'smooth' });
  } else {
    capSetTab(i);
  }
}
capTabs().forEach((t, k) => {
  t.addEventListener('click', () => capGoTo(k));
  t.addEventListener('keydown', e => {
    const n = capTabs().length;
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (step) { e.preventDefault(); const j = (k + step + n) % n; capTabs()[j].focus(); capGoTo(j); }
    if (e.key === 'Home') { e.preventDefault(); capTabs()[0].focus(); capGoTo(0); }
    if (e.key === 'End') { e.preventDefault(); capTabs()[n - 1].focus(); capGoTo(n - 1); }
  });
});


/* ============================================================
   CAROUSEL DRAG + HORIZONTAL SCROLL
   Drag with mouse or touch, or scroll sideways with a trackpad or
   shift + wheel. The track follows live (with resistance past the ends),
   then settles on the nearest card with the smooth carousel ease.
   ============================================================ */
function makeDraggable({ surface, track, snaps, getIndex, setIndex }){
  const getX = () => hasGsap ? +gsap.getProperty(track, 'x') : (new DOMMatrix(getComputedStyle(track).transform)).m41;
  const setX = x => { if (hasGsap) gsap.set(track, { x }); else track.style.transform = `translateX(${x}px)`; };
  const resist = (x, list) => {
    const max = list[0], min = list[list.length - 1];
    if (x > max) return max + (x - max) * 0.35;
    if (x < min) return min + (x - min) * 0.35;
    return x;
  };
  const nearest = (x, list) => list.reduce((best, v, k) => Math.abs(v - x) < Math.abs(list[best] - x) ? k : best, 0);
  const settle = (x, velocity = 0) => {
    const list = snaps();
    let k = nearest(x + velocity * 180, list);
    /* A deliberate flick always moves at least one card */
    const cur = getIndex();
    if (k === cur && Math.abs(velocity) > 0.5) k = Math.max(0, Math.min(list.length - 1, cur + (velocity < 0 ? 1 : -1)));
    setIndex(k);
  };
  const disabled = () => document.body.classList.contains('is-uploading-mode');

  /* Drag */
  let start = null, moved = false, lastX = 0, lastT = 0, vel = 0, list = null;
  surface.addEventListener('pointerdown', e => {
    if (disabled() || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (e.target.closest('.slide__more')) return;
    start = { x: e.clientX, y: e.clientY, tx: getX() };
    moved = false; vel = 0; lastX = e.clientX; lastT = performance.now(); list = snaps();
  });
  surface.addEventListener('pointermove', e => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!moved) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) { start = null; return; }   // vertical: let the page scroll
      moved = true;
      if (hasGsap) gsap.killTweensOf(track, 'x');
      surface.setPointerCapture(e.pointerId);
      surface.classList.add('is-dragging');
    }
    const now = performance.now();
    vel = (e.clientX - lastX) / Math.max(1, now - lastT);
    lastX = e.clientX; lastT = now;
    setX(resist(start.tx + dx, list));
    e.preventDefault();
  });
  const end = e => {
    if (!start) return;
    const wasMoved = moved;
    start = null;
    surface.classList.remove('is-dragging');
    if (!wasMoved) return;
    if (performance.now() - lastT > 90) vel = 0;
    settle(getX(), vel);
    /* Swallow the click that follows a drag so it doesn't open a card */
    const block = ev => { ev.stopPropagation(); ev.preventDefault(); };
    surface.addEventListener('click', block, { capture: true, once: true });
    setTimeout(() => surface.removeEventListener('click', block, { capture: true }), 50);
  };
  surface.addEventListener('pointerup', end);
  surface.addEventListener('pointercancel', end);
  surface.addEventListener('dragstart', e => e.preventDefault());

  /* Horizontal scroll (trackpad sideways swipe, or shift + wheel) */
  let wheelX = null, wheelTimer = null;
  surface.addEventListener('wheel', e => {
    if (disabled()) return;
    const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
    if (!dx) return;
    e.preventDefault();
    const scale = e.deltaMode === 1 ? 16 : 1;
    const l = snaps();
    if (wheelX === null) { if (hasGsap) gsap.killTweensOf(track, 'x'); wheelX = getX(); }
    const min = l[l.length - 1] - 80, max = l[0] + 80;
    wheelX = Math.max(min, Math.min(max, wheelX - dx * scale));
    setX(resist(wheelX, l));
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { const x = getX(); wheelX = null; settle(x); }, 140);
  }, { passive: false });
}

/* ============================================================
   05 · QUT + B32 — carousel with read-more panels
   ============================================================ */
const car = { i: 0 };
const carEls = () => ({
  viewport: $('#partners .carousel__viewport'),
  track: $('#partners .carousel__track'),
  slides: $$('#partners .slide'),
  prev: $('[data-car="prev"]'),
  next: $('[data-car="next"]')
});
function carSnaps(){
  const { viewport, track, slides } = carEls();
  if (!slides.length) return [0];
  const sw = slides[0].offsetWidth;
  const gap = parseFloat(getComputedStyle(track).columnGap) || 24;
  const offset = mqMobile.matches ? 20 : (viewport.clientWidth - sw) / 2;
  return slides.map((_, k) => offset - k * (sw + gap));
}
function carLayout(animate){
  const { track, slides, prev, next } = carEls();
  if (!slides.length) return;
  const x = carSnaps()[car.i];
  if (hasGsap) {
    if (animate && !reduceMotion) {
      const m = easings().move;
      gsap.to(track, { x, ...carouselEase(), overwrite: true });
    } else gsap.set(track, { x });
  } else track.style.transform = `translateX(${x}px)`;
  prev.disabled = car.i === 0;
  next.disabled = car.i === slides.length - 1;
  slides.forEach((s, k) => s.setAttribute('aria-current', k === car.i ? 'true' : 'false'));
}
function carGo(d){
  const n = carEls().slides.length;
  const j = Math.max(0, Math.min(n - 1, car.i + d));
  if (j === car.i) return;
  carEls().slides.forEach(s => closeSlide(s, false));
  car.i = j;
  carLayout(true);
}
function openSlide(slide){
  if (slide.classList.contains('is-open')) return;
  const more = $('.slide__more', slide), btn = $('.slide__read', slide);
  slide.classList.add('is-open');
  more.removeAttribute('inert');
  btn.setAttribute('aria-expanded', 'true');
  if (hasGsap && !reduceMotion) {
    const m = easings().move, o = easings().out, k = V['Carousels'].panelTime;
    gsap.killTweensOf(more);
    gsap.fromTo(more, { scale: V['Entrances'].startScale, opacity: 0 }, { scale: 1, opacity: 1, ease: m.ease, duration: m.duration * k });
    gsap.fromTo($$('.line-inner', more), { yPercent: 110 }, { yPercent: 0, ...o, stagger: 0.05, delay: m.duration * k * 0.45 });
    gsap.fromTo($('.slide__close', more), { xPercent: 110, opacity: 0 }, { xPercent: 0, opacity: 1, ...o, delay: m.duration * k * 0.5 });
  }
  setTimeout(() => $('.slide__close', more).focus({ preventScroll: true }), 50);
}
function closeSlide(slide, focusBack = true){
  if (!slide.classList.contains('is-open')) return;
  const more = $('.slide__more', slide), btn = $('.slide__read', slide);
  btn.setAttribute('aria-expanded', 'false');
  const done = () => { slide.classList.remove('is-open'); more.setAttribute('inert', ''); if (hasGsap) gsap.set(more, { clearProps: 'transform,opacity' }); };
  if (hasGsap && !reduceMotion) {
    const m = easings().move, k = V['Carousels'].panelTime;
    gsap.killTweensOf(more);
    gsap.to(more, { scale: V['Entrances'].startScale, opacity: 0, ease: m.ease, duration: m.duration * k * 0.7, onComplete: done });
  } else done();
  if (focusBack) btn.focus({ preventScroll: true });
}
(function initCarousel(){
  const { viewport, slides, prev, next } = carEls();
  prev.addEventListener('click', () => carGo(-1));
  next.addEventListener('click', () => carGo(1));
  slides.forEach((s, k) => {
    s.addEventListener('click', e => {
      if (document.body.classList.contains('is-uploading-mode')) return;
      if (e.target.closest('.slide__close')) { closeSlide(s); return; }
      if (e.target.closest('.slide__more')) return;
      if (k !== car.i) { car.i = k; slides.forEach(x => closeSlide(x, false)); carLayout(true); return; }
      s.classList.contains('is-open') ? closeSlide(s) : openSlide(s);
    });
    s.addEventListener('keydown', e => { if (e.key === 'Escape') closeSlide(s); });
  });
  makeDraggable({ surface: viewport, track: carEls().track, snaps: carSnaps, getIndex: () => car.i,
    setIndex: k => { if (k !== car.i) carEls().slides.forEach(x => closeSlide(x, false)); car.i = k; carLayout(true); } });
})();
function partnersMotion(ease){
  const sec = $('#partners');
  gsap.timeline({ scrollTrigger: { trigger: sec, start: revealStart(), toggleActions: 'play none none none' } })
    .fromTo($('.partners__title .mask__inner', sec), { yPercent: 110 }, { yPercent: 0, ...ease.out }, 0)
    .fromTo($$('.slide', sec), { scale: V['Entrances'].startScale, opacity: 0 }, { scale: 1, opacity: 1, ...ease.move, stagger: 0.1 }, 0.15)
    .fromTo($('.carousel__controls', sec), { y: 30, opacity: 0 }, { y: 0, opacity: 1, ...ease.out }, 0.5)
    .timeScale(V['Text motion'].speed);
}

/* ============================================================
   06 · WHERE TO GET INVOLVED — squares grow, words travel in
   ============================================================ */
function involvedMotion(ease){
  const sec = $('#involved');
  const en = V['Entrances'];
  const frames = $$('.tile__frame', sec);
  const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: revealStart(), toggleActions: 'play none none none' } });
  frames.forEach((f, k) => {
    const at = k * 0.15;
    tl.fromTo(f, { scale: en.startScale, opacity: 0 }, { scale: 1, opacity: 1, ...ease.move }, at);
    $$('.tile__word', f).forEach((w, j) => {
      const inner = $('.mask__inner', w);
      const fromLeft = w.classList.contains('tile__word--tl') || w.classList.contains('tile__word--bl');
      const vy = w.classList.contains('tile__word--c') ? (w.classList.contains('tile__word--top') ? -110 : 110) : 0;
      tl.fromTo(inner, vy ? { yPercent: vy } : { xPercent: fromLeft ? -110 : 110 }, vy ? { yPercent: 0, ...ease.out } : { xPercent: 0, ...ease.out }, at + ease.move.duration * 0.6 + j * 0.06);
    });
    const logo = $('.tile__logo', f);
    if (logo) tl.fromTo(logo, { clipPath: 'inset(50% 50% 50% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ...ease.move }, at + ease.move.duration * 0.5);
  });
  tl.timeScale(V['Text motion'].speed);
}
/* Videos in the tiles play on hover */
$$('.tile').forEach(tile => {
  tile.addEventListener('mouseenter', () => { const v = $('video', tile); if (v) v.play().catch(() => {}); });
  tile.addEventListener('mouseleave', () => { const v = $('video', tile); if (v) v.pause(); });
});

/* ============================================================
   Generic: split lines rise in, buttons follow (involved, partner, event)
   ============================================================ */
function revealMotion(ease){
  ['#involved .involved__head', '#partner .partner__text', '#events .event__body'].forEach(sel => {
    const box = $(sel); if (!box) return;
    const lines = $$('[data-reveal]', box).flatMap(el => el._lines || []);
    const items = $$('[data-reveal-item]', box);
    gsap.set(lines, { yPercent: 110 });
    gsap.timeline({ scrollTrigger: { trigger: box.closest('.section'), start: revealStart(), toggleActions: 'play none none none' } })
      .to(lines, { yPercent: 0, ...ease.out, stagger: 0.05 }, sel.includes('event') ? ease.move.duration * 0.45 : 0)
      .fromTo(items, { y: 24, opacity: 0 }, { y: 0, opacity: 1, ...ease.out }, '-=0.6')
      .timeScale(V['Text motion'].speed);
  });
  const media = $('#partner .partner__media');
  if (media) gsap.fromTo(media, { scale: V['Entrances'].startScale, opacity: 0 }, { scale: 1, opacity: 1, ...ease.move,
    scrollTrigger: { trigger: media.closest('.section'), start: revealStart(), toggleActions: 'play none none none' } });
}

/* ============================================================
   08 · EVENT — card grows from the brand square scale
   ============================================================ */
function eventMotion(ease){
  const card = $('#events .event__card');
  const en = V['Entrances'];
  gsap.timeline({ scrollTrigger: { trigger: card.closest('.section'), start: revealStart(), toggleActions: 'play none none none' } })
    .fromTo(card, { scale: en.startScale, opacity: 0 }, { scale: 1, opacity: 1, ...ease.move }, 0)
    .fromTo($('.event__media', card), { scale: en.startScale, opacity: 0 }, { scale: 1, opacity: 1, ...ease.move }, ease.move.duration * 0.4)
    .timeScale(V['Text motion'].speed);
}

/* ============================================================
   09 · LATEST NEWS — introduced on arrival, then a free carousel:
   arrows or swipe move the cards left over the still title
   ============================================================ */
const news = { i: 0 };
const newsEls = () => ({
  track: $('#news .news__track'),
  cards: $$('#news .news-card'),
  prev: $('[data-news="prev"]'),
  next: $('[data-news="next"]')
});
function newsEndX(){
  const { track } = newsEls();
  const wrap = track.parentElement;
  const right = mqMobile.matches ? 48 : Math.max(20, (innerWidth - 996) / 2 - 77);
  const left = wrap.getBoundingClientRect().left + parseFloat(getComputedStyle(wrap).paddingLeft);
  return Math.min(0, (innerWidth - right) - (left + track.scrollWidth));
}
function newsSnaps(){
  const { track, cards } = newsEls();
  if (!cards.length) return [0];
  const step = cards[0].offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 20);
  const end = newsEndX();
  const maxI = Math.max(0, Math.ceil(-end / step - 0.01));
  return Array.from({ length: maxI + 1 }, (_, k) => Math.max(end, -k * step));
}
function newsLayout(animate){
  const { track, cards, prev, next } = newsEls();
  if (!cards.length) return;
  const snaps = newsSnaps(), maxI = snaps.length - 1;
  news.i = Math.max(0, Math.min(maxI, news.i));
  const x = snaps[news.i];
  if (hasGsap) {
    if (animate && !reduceMotion) {
      const m = easings().move;
      gsap.to(track, { x, ...carouselEase(), overwrite: true });
    } else gsap.set(track, { x });
  } else track.style.transform = `translateX(${x}px)`;
  prev.disabled = news.i === 0;
  next.disabled = news.i >= maxI;
}
(function initNews(){
  const { track, prev, next } = newsEls();
  prev.addEventListener('click', () => { news.i--; newsLayout(true); });
  next.addEventListener('click', () => { news.i++; newsLayout(true); });
  makeDraggable({ surface: track, track, snaps: newsSnaps, getIndex: () => news.i,
    setIndex: k => { news.i = k; newsLayout(true); } });
})();
function newsMotion(ease){
  const sec = $('#news');
  gsap.timeline({ scrollTrigger: { trigger: sec, start: revealStart(), toggleActions: 'play none none none' } })
    .fromTo($$('.news__title .mask__inner', sec), { yPercent: 110 }, { yPercent: 0, ...ease.out, stagger: 0.08 }, 0)
    .fromTo($('.news__head .btn-pair', sec), { y: 24, opacity: 0 }, { y: 0, opacity: 1, ...ease.out }, 0.3)
    .fromTo($$('.news-card', sec), { scale: V['Entrances'].startScale, opacity: 0 }, { scale: 1, opacity: 1, ...ease.move, stagger: 0.08 }, 0.1)
    .fromTo($('.news__controls', sec), { y: 24, opacity: 0 }, { y: 0, opacity: 1, ...ease.out }, 0.6)
    .timeScale(V['Text motion'].speed);
}

/* ============================================================
   10 · START A CONVERSATION
   ============================================================ */
function contactMotion(ease){
  const sec = $('#contact');
  const en = V['Entrances'];
  gsap.timeline({ scrollTrigger: { trigger: sec, start: revealStart(), toggleActions: 'play none none none' } })
    .fromTo($$('.contact__title .mask__inner', sec), { yPercent: 110 }, { yPercent: 0, ...ease.out, stagger: 0.08 }, 0)
    .fromTo($$('.contact__tile', sec), { scale: en.startScale, opacity: 0 }, { scale: 1, opacity: 1, ...ease.move, stagger: 0.1 }, 0.25)
    .timeScale(V['Text motion'].speed);
}

/* Placeholder links don't jump to the top of the page */
$$('a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));

/* Chapter nav: label + active dot follow the section in view */
const CHAPTERS = ['Intro', 'Capability', 'Partners', 'News', 'Contact'];
let currentChapter = 0;
function setChapter(i){
  if (i === currentChapter) return;
  currentChapter = i;
  const label = $('#chapterLabel');
  if (!label) return;
  $$('.chapter-nav__dot').forEach((d, k) => d.setAttribute('aria-current', k === i ? 'true' : 'false'));
  if (!hasGsap || reduceMotion) { label.textContent = CHAPTERS[i]; return; }
  gsap.timeline()
    .to(label, { yPercent: -110, duration: 0.35, ease: 'power3.in' })
    .add(() => { label.textContent = CHAPTERS[i]; })
    .fromTo(label, { yPercent: 110 }, { yPercent: 0, duration: 0.5, ease: easings().out.ease });
}
function navMotion(){
  $$('[data-chapter]').forEach(sec => {
    /* Pinned sections: the chapter stays active for the whole hold */
    const pinST = ScrollTrigger.getAll().find(t => t.pin === sec);
    ScrollTrigger.create({ trigger: sec,
      start: pinST ? () => pinST.start - innerHeight / 2 : 'top 50%',
      end: pinST ? () => pinST.end + sec.offsetHeight - innerHeight / 2 : 'bottom 50%',
      onToggle: self => { if (self.isActive) setChapter(+sec.dataset.chapter); } });
  });
  $$('[data-nav="light"]').forEach(sec => {
    ScrollTrigger.create({ trigger: sec, start: 'top 60px', end: 'bottom 60px',
      onToggle: self => { const n = $('.chapter-nav'); if (n) n.classList.toggle('is-light', self.isActive); } });
  });
}
$$('.chapter-nav__dot[data-target]').forEach(btn => btn.addEventListener('click', () => {
  const t = $(btn.dataset.target); if (t) t.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
}));

/* ------------------------------------------------------------
   MEDIA SLOTS — uploads saved with the artifact (assets + db),
   or kept for this session only when the page can't save.
   ------------------------------------------------------------ */
const store = { db:null, assets:null, slots:(window.__BAKED__ && window.__BAKED__.slots) || {}, local:{}, canSave:false };
const MAX_BYTES = 20 * 1024 * 1024;

function slotSrc(rec){ return rec.url || ('/_blob/' + encodeURIComponent(rec.id)); }
function renderSlot(el){
  const key = el.dataset.slot;
  const rec = store.local[key] || store.slots[key];
  $$('.media-slot__media', el).forEach(n => n.remove());
  el.classList.toggle('is-filled', !!rec);
  if (rec) {
    let m;
    if ((rec.type || '').startsWith('video/')) {
      m = document.createElement('video');
      m.muted = true; m.loop = true; m.autoplay = true; m.playsInline = true;
      m.setAttribute('muted', ''); m.setAttribute('playsinline', '');
    } else {
      m = document.createElement('img');
      m.alt = '';
    }
    m.src = slotSrc(rec);
    m.className = 'media-slot__media';
    el.prepend(m);
    if ((el.dataset.play === 'hover' || el.dataset.play === 'click') && m.tagName === 'VIDEO') {
      m.autoplay = false; m.removeAttribute('autoplay');
      if (el.dataset.play === 'click') { m.loop = false; m.preload = 'metadata'; }
    }
    else if (m.play) m.play().catch(() => {});
  }
  const hint = $('.media-slot__hint span', el);
  if (hint) hint.textContent = rec ? `Click to replace ${el.dataset.label || 'image'}` : `Click to add ${el.dataset.label || 'image'}`;
  el.dispatchEvent(new CustomEvent('slotrender'));
}
function initSlots(){
  $$('.media-slot').forEach(el => {
    const hint = document.createElement('div');
    hint.className = 'media-slot__hint';
    hint.innerHTML = '<span></span>';
    const rm = document.createElement('button');
    rm.type = 'button';
    rm.className = 'media-slot__remove';
    rm.textContent = 'Remove';
    rm.addEventListener('click', e => { e.stopPropagation(); removeSlot(el.dataset.slot); });
    el.append(hint, rm);
    el.addEventListener('click', () => {
      if (!document.body.classList.contains('is-uploading-mode')) return;
      pickFile(el);
    });
    renderSlot(el);
  });
}
let pendingSlot = null;
function pickFile(el){
  pendingSlot = el;
  const input = $('#fileInput');
  input.accept = el.dataset.accept || 'image/*';
  input.value = '';
  input.click();
}
$('#fileInput').addEventListener('change', async e => {
  const file = e.target.files && e.target.files[0];
  const el = pendingSlot; pendingSlot = null;
  if (!file || !el) return;
  const key = el.dataset.slot;
  if (file.size > MAX_BYTES) { toast('That file is over 20 MB. Compress it and try again.'); return; }
  if (!store.canSave) {
    store.local[key] = { url: URL.createObjectURL(file), type: file.type };
    renderSlot(el);
    toast('Added for this session only.');
    return;
  }
  try {
    toast('Uploading…', true);
    const res = await store.assets.upload(file);
    store.slots = { ...store.slots, [key]: { id: res.id, type: res.contentType || file.type } };
    await store.db.doc('media/slots').set({ slots: store.slots });
    renderSlot(el);
    toast('Saved. Everyone with the link will see it.');
  } catch (err) {
    toast(err && err.code === 'unsupported_type' ? 'That file type isn’t supported. Use JPG, PNG, WebP, MP4 or WebM.' :
          err && err.code === 'quota_exceeded' ? 'Storage is full. Remove an older upload first.' :
          'Upload didn’t finish. Check your connection and try again.');
  }
});
async function removeSlot(key){
  if (store.local[key]) { delete store.local[key]; }
  else if (store.canSave && store.slots[key]) {
    const next = { ...store.slots }; delete next[key];
    store.slots = next;
    try { await store.db.doc('media/slots').set({ slots: next }); toast('Removed.'); }
    catch { toast('Couldn’t remove it. Try again.'); }
  }
  $$(`.media-slot[data-slot="${key}"]`).forEach(renderSlot);
}
let toastTimer = null;
function toast(msg, sticky){
  const t = $('#toast');
  t.textContent = msg; t.classList.add('is-on');
  clearTimeout(toastTimer);
  if (!sticky) toastTimer = setTimeout(() => t.classList.remove('is-on'), 2600);
}

/* ------------------------------------------------------------
   DIALKIT WIRING
   Values apply live; editors' changes are saved to the artifact
   so the client sees the tuned version.
   ------------------------------------------------------------ */
let applyingRemote = false;
let saveTimer = null;
let rebuildTimer = null;

function setUploadMode(on){
  document.body.classList.toggle('is-uploading-mode', !!on);
}
function onDialChange(name, values){
  const prev = V[name];
  V[name] = { ...values };
  if (name === 'Tools') { setUploadMode(values.uploadImages); return; }
  if (name === 'Glow squares') styleGlows();
  if (name === 'Blend') { document.documentElement.style.setProperty('--base', values.base); layoutStages(); }
  if (JSON.stringify(prev) !== JSON.stringify(V[name])) scheduleRebuild();
  if (!applyingRemote) scheduleSave();
}
function scheduleSave(){
  if (!store.canSave) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const out = {};
    for (const [k, v] of Object.entries(V)) if (k !== 'Tools') out[k] = v;
    try { await store.db.doc('settings/dial').set({ values: out }); }
    catch { toast('Couldn’t save tuning. Try again.'); }
  }, 700);
}
function initDial(){
  if (!hasDial) return;
  for (const [name, cfg] of Object.entries(DIAL_CONFIG)) {
    const kit = window.DialKit.createDialKit(name, cfg, {
      id: 'qut-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      defaultCollapsed: name !== 'Text motion',
      onAction: action => { if (action === 'replayIntro') replayIntro(); }
    });
    kits[name] = kit;
    kit.subscribe(values => onDialChange(name, values), false);
  }
}
let dialRoot = null;
function mountDialRoot(){
  if (!hasDial || dialRoot) return;
  /* Versions as a menu: thumbnail capture of this long, animated page freezes the browser */
  dialRoot = window.DialKit.createDialRoot({ position: 'bottom-right', theme: 'dark', defaultOpen: false, versions: 'menu' });
}
function applySavedDial(saved){
  if (!saved || typeof saved !== 'object') return;
  applyingRemote = true;
  try {
    for (const [name, vals] of Object.entries(saved)) {
      if (!kits[name] || !vals || typeof vals !== 'object') continue;
      const known = {};
      for (const k of Object.keys(V[name] || {})) if (k in vals) known[k] = vals[k];
      if (JSON.stringify(known) !== JSON.stringify(Object.fromEntries(Object.keys(known).map(k => [k, V[name][k]])))) {
        kits[name].setValues(known);
      }
    }
  } finally { applyingRemote = false; }
}
function replayIntro(){
  window.scrollTo({ top: 0, behavior: 'auto' });
  if (introTl) { introTl.timeScale(V['Text motion'].speed); introTl.restart(); }
}

/* ------------------------------------------------------------
   PLATFORM (db + assets) — lights up when available
   ------------------------------------------------------------ */
async function initPlatform(){
  const hasRuntime = !!(window.claude && typeof window.claude.use === 'function');
  if (!hasRuntime) { if (/[?&#]refine\b/.test(location.search + location.hash)) mountDialRoot(); return; }   // local preview: tuning on, nothing saved
  const [db, assets] = await Promise.all([window.claude.use('db'), window.claude.use('assets')]);
  store.db = db; store.assets = assets;
  store.canSave = !!(db && assets);
  if (db) {
    db.doc('media/slots').onSnapshot(snap => {
      const body = snap.exists ? snap.data() : null;
      store.slots = { ...((body && body.slots) || {}) };
      $$('.media-slot').forEach(renderSlot);
    }, () => {});
    db.doc('settings/dial').onSnapshot(snap => {
      const body = snap.exists ? snap.data() : null;
      if (body && body.values) applySavedDial(body.values);
    }, () => {});
  }
  if (assets) mountDialRoot();   // editors only: the client never sees the panel
}

/* ------------------------------------------------------------
   BOOT + RESIZE
   ------------------------------------------------------------ */
function scheduleRebuild(){
  clearTimeout(rebuildTimer);
  rebuildTimer = setTimeout(() => {
    /* Reverting removes the pins (and their scroll length), which made the browser jump the page.
       Remember the position and put the reader back once the pins are rebuilt. */
    const y = window.scrollY;
    buildMotion();
    if (hasGsap) {
      ScrollTrigger.refresh(); window.scrollTo(0, y); ScrollTrigger.update();
      /* Sections already reached show their finished state straight away, rather than
         replaying (or sitting hidden) after a rebuild */
      ScrollTrigger.getAll().forEach(st => {
        if (st.animation && !st.vars.scrub && st.vars.toggleActions && y >= st.start) st.animation.progress(1);
      });
    }
  }, 140);
}
let lastW = innerWidth, wasMobile = mqMobile.matches;
addEventListener('resize', () => {
  layoutStages();
  if (innerWidth === lastW) { if (hasGsap) ScrollTrigger.refresh(); return; }
  lastW = innerWidth;
  if (mqMobile.matches !== wasMobile) { wasMobile = mqMobile.matches; buildGlows(); layoutStages(); }
  scheduleRebuild();
});

initDial();
document.documentElement.style.setProperty('--base', V['Blend'].base);
buildBackgrounds();
buildGlows();
layoutStages();
initSlots();
requestAnimationFrame(renderGlows);
requestAnimationFrame(updateBg);
initPlatform();
const fontsReady = document.fonts && document.fonts.load
  ? Promise.all(['500 20px "QUT Neoris"', '400 18px "QUT Neoris"', '400 15px "Vanilla Mono"'].map(f => document.fonts.load(f).catch(() => {}))).then(() => document.fonts.ready)
  : Promise.resolve();
fontsReady.then(() => {
  layoutStages();
  buildMotion();
});
})();
/* ------------------------------------------------------------
   SITE BANNER — menu on small screens; tucks away while scrolling down
   ------------------------------------------------------------ */
(function initBanner(){
  const banner = document.getElementById('siteBanner'); if (!banner) return;
  const btn = banner.querySelector('.menu-toggle'), nav = document.getElementById('siteNav');
  const current = document.body.dataset.page;
  banner.querySelectorAll('.site-nav__link').forEach(a => { if (a.dataset.nav === current) a.setAttribute('aria-current', 'page'); a.addEventListener('click', e => { if (a.getAttribute('href') === '#') e.preventDefault(); }); });
  banner.querySelectorAll('.site-logos a').forEach(a => a.addEventListener('click', e => { if (a.getAttribute('href') === '#') e.preventDefault(); }));
  const setOpen = open => { btn.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); banner.classList.toggle('is-menu-open', open); if (open) banner.classList.remove('is-hidden'); };
  btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); } });
  const wide = matchMedia('(min-width: 900px)');
  (wide.addEventListener ? wide.addEventListener('change', e => { if (e.matches) setOpen(false); }) : null);
  /* Headroom: hide after scrolling down past the banner, show on the way back up */
  let lastY = window.scrollY, ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY, h = banner.offsetHeight;
      if (!banner.classList.contains('is-menu-open')) {
        if (y > lastY + 6 && y > h) banner.classList.add('is-hidden');
        else if (y < lastY - 6 || y <= h) banner.classList.remove('is-hidden');
      }
      if (Math.abs(y - lastY) > 6) lastY = y;
      ticking = false;
    });
  }, { passive: true });
  banner.addEventListener('focusin', () => banner.classList.remove('is-hidden'));
})();
