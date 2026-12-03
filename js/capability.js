(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
const hasDial = typeof window.DialKit !== 'undefined';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mqMobile = matchMedia('(max-width: 767px)');

/* ------------------------------------------------------------
   DESIGN DATA (shared with the homepage)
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

/* Glow squares on this page: d = desktop frame (1440 × dh), m = mobile frame (402 × mh) */
const GLOWS = {
  'head': { dh:849, mh:900, items:[
    { c:C.sky,  d:[1829,681,1005,146.1], m:[420,380,380,146.1] },   /* kept apart: squares never overlap */
    { c:C.lime, d:[-295,716,1005,124.2], m:[-10,860,380,124.2] }
  ]},
  'contact': { mh:1130, items:[
    { c:C.lime, d:[618,-179,1771,28.1],  m:[125,-209,828,28.1] }
  ]}
};
const FALLOFF = [[0,1],[13,.96],[25,.84],[38,.68],[50,.5],[63,.32],[75,.16],[88,.04],[100,0]];
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`; };



/* ------------------------------------------------------------
   DIALKIT — tuning panels (same names and meaning as the homepage)
   ------------------------------------------------------------ */
const DIAL_CONFIG = {
  'Text motion': {
    move:   { type:'easing', duration:1.1, ease:[0.87, 0, 0.13, 1] },
    reveal: { type:'easing', duration:1.0, ease:[0.16, 1, 0.3, 1] },
    speed:  [1, 0.5, 1.6, 0.05],
    replayIntro: { type:'action', label:'Replay header' }
  },
  'Entrances': {
    startScale:  [0.65, 0.3, 1, 0.01], // images and boxes grow from this scale
    trigger:     [80, 40, 95, 1]       // reveals start when an element reaches this % of the screen
  },
  'Carousels': {
    slide:       { type:'easing', duration:0.9, ease:[0.33, 1, 0.68, 1] }
  },
  'Blend': {
    base:        { type:'color', default:'#1C357C' },
    edgeFade:    [18, 0, 45, 1],
    fade:        [1, 0.4, 3, 0.05]
  },
  'Glow squares': {
    edge:        [1, 0.5, 4, 0.25],
    glow:        [7, 2, 20, 0.5],
    intensity:   [0.75, 0.2, 1, 0.05],
    revealSlide: [24, 0, 60, 1],
    revealTime:  [1.4, 0.3, 3, 0.05],
    scrollSlide: [70, 0, 240, 5]
  },
  'Background': {
    drift:       [1, 0, 2, 0.1],
    driftTime:   [40, 10, 120, 1]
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
let V = {};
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
function carouselEase(){ return toTween(V['Carousels'].slide, { duration: 0.9, ease: bezier(0.33, 1, 0.68, 1) }); }

/* ------------------------------------------------------------
   FIXED BACKGROUND (header + bottom sections) + GLOW SQUARES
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
    const set = GLOWS[layer.dataset.glows]; if (!set) return;
    const stage = document.createElement('div');
    stage.className = 'stage';
    stage.dataset.dw = mobile ? 402 : 1440;
    stage.dataset.dh = mobile ? (set.mh || 720) : (set.dh || 720);
    stage.style.width = stage.dataset.dw + 'px';
    stage.style.height = stage.dataset.dh + 'px';
    set.items.forEach(g => {
      const geo = mobile ? g.m : g.d; if (!geo) return;
      const [cx, cy, s, rot] = geo;
      const el = document.createElement('div');
      el.className = 'glow';
      el.style.cssText = `width:${s}px;height:${s}px;left:${cx - s/2}px;top:${cy - s/2}px;`;
      el._base = { cx, cy, size: s };
      const mover = document.createElement('div'); mover.className = 'glow__move';
      const sq = document.createElement('div');
      sq.className = 'glow__sq';
      sq.dataset.rot = rot; sq.dataset.size = s; sq.dataset.colour = g.c;
      sq.style.transform = `rotate(${rot}deg)`;
      mover.appendChild(sq); el.appendChild(mover); stage.appendChild(el);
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

function layoutStages(){
  const W = innerWidth, H = innerHeight;
  bgLayers.forEach(layer => {
    const stage = layer.firstElementChild; if (!stage) return;
    const d = BACKGROUNDS[layer._key];
    const sc = Math.max(W / 1440, H / 720);
    stage.style.transform = `translate(${(W - 1440 * sc) / 2}px, ${(H - 720 * sc) / 2 + d.oy * sc}px) scale(${sc})`;
  });
  const f = V['Blend'].edgeFade;
  $$('.layer--glow').forEach(layer => {
    const sec = layer.closest('.section');
    /* The header's top and the contact section's bottom are page edges: no fade there */
    const t = sec.id === 'top' ? 0 : f, btm = sec.id === 'contact' ? 0 : f;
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
   LINE SPLITTING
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
   One rule for every reveal: an element starts when it crosses the
   Entrances trigger line. Text rises line by line; images and boxes
   grow from the brand's inset-square scale.
   ------------------------------------------------------------ */
let ctx = null;
let introTl = null;
let introPlayed = false;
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
  if (!hasGsap) { $$('[data-split]').forEach(splitLines); tabsApply(); return; }
  if (ctx) ctx.revert();
  gsap.registerPlugin(ScrollTrigger);
  $$('[data-split]').forEach(el => { el._lines = splitLines(el); });
  bgLayers.forEach(l => { l._tweens = null; });

  ctx = gsap.context(() => {
    tabsApply();
    if (reduceMotion) return;
    const ease = easings();
    const en = V['Entrances'], gl = V['Glow squares'], bg = V['Background'];
    const speed = V['Text motion'].speed;

    /* Background glows: slow constant orbit while visible */
    if (bg.drift > 0) {
      bgLayers.forEach(layer => {
        layer._tweens = $$('.blob', layer).map((b, i) => {
          const rot = +b.dataset.rot, w = b.offsetWidth, h = b.offsetHeight, k = bg.drift;
          const rx = Math.min(w * 0.04, 110) * k, ry = Math.min(h * 0.05, 70) * k;
          const phase = i * 1.7, dir = i % 2 ? 1 : -1, wob = 2.5 * k;
          const proxy = { p: 0 };
          const apply = () => { const a = proxy.p * dir * Math.PI * 2 + phase; gsap.set(b, { x: Math.cos(a) * rx, y: Math.sin(a) * ry, rotation: rot + Math.sin(a) * wob }); };
          apply();
          return gsap.to(proxy, { p: 1, duration: bg.driftTime * (0.85 + ((i * 0.31) % 0.4)), ease: 'none', repeat: -1, onUpdate: apply, paused: true });
        });
        layer._on = undefined;
      });
    }

    /* Glow squares: slide in from their side, then drift up steadily with scroll */
    $$('.layer--glow').forEach(layer => {
      const glows = $$('.glow', layer); if (!glows.length) return;
      const sec = layer.closest('.section');
      const tl = gsap.timeline({ paused: true });
      glows.forEach((g, i) => {
        const stage = g.parentElement, sc = stage._s || 1;
        const dw = +stage.dataset.dw, dh = +stage.dataset.dh || 720;
        let vx = g._base.cx - dw / 2, vy = g._base.cy - dh / 2;
        const len = Math.hypot(vx, vy) || 1; vx /= len; vy /= len;
        const dist = () => innerWidth * gl.revealSlide / 100 / sc;
        tl.fromTo(g, { x: () => vx * dist(), y: () => vy * dist(), opacity: 0 },
          { x: 0, y: 0, opacity: 1, duration: gl.revealTime, ease: ease.out.ease }, i * 0.08);
      });
      if (sec.id === 'top') { tl.play(); return; }
      ScrollTrigger.create({ trigger: sec, start: 'top 85%', animation: tl, toggleActions: 'play none none none' });
    });
    if (gl.scrollSlide > 0) {
      $$('.glow__sq').forEach(sq => {
        const sec = sq.closest('.section');
        const sc = () => (sq.closest('.stage')._s || 1);
        const anchor = () => sec.getBoundingClientRect().top + window.scrollY;
        gsap.fromTo(sq, { y: () => gl.scrollSlide / sc() * anchor() / innerHeight },
          { y: () => -gl.scrollSlide / sc() * (ScrollTrigger.maxScroll(window) - anchor()) / innerHeight, ease: 'none',
            scrollTrigger: { start: 0, end: 'max', scrub: 0.5, invalidateOnRefresh: true, refreshPriority: -2 } });
      });
    }

    /* Header: plays on load */
    const head = $('#top');
    const headLines = $$('[data-reveal-head]', head).flatMap(el => el._lines || []);
    introTl = gsap.timeline({ paused: true })
      .fromTo(headLines, { yPercent: 110 }, { yPercent: 0, ...ease.out, stagger: 0.07 }, 0.15)
      .fromTo($$('[data-reveal-item-head]', head), { y: 20, opacity: 0 }, { y: 0, opacity: 1, ...ease.out }, 0.6)
      .fromTo($('.page-head__mark', head), { clipPath: 'inset(50% 50% 50% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ...ease.move }, 0)
      .fromTo($('.page-head__media', head), { scale: en.startScale, opacity: 0 }, { scale: 1, opacity: 1, ...ease.move }, 0.35);
    introTl.timeScale(speed);
    if (introPlayed) introTl.progress(1); else { introTl.play(); introPlayed = true; }

    /* Content: text lines, items and growing images, each on its own trigger */
    $$('.content [data-reveal], .bottom [data-reveal]').forEach(el => {
      const lines = el._lines || []; if (!lines.length) return;
      gsap.fromTo(lines, { yPercent: 110 }, { yPercent: 0, ...ease.out, stagger: 0.06,
        scrollTrigger: { trigger: el, start: revealStart(), toggleActions: 'play none none none' } }).timeScale(speed);
    });
    $$('.content [data-reveal-item], .bottom [data-reveal-item]').forEach((el, i) => {
      gsap.fromTo(el, { y: 32, opacity: 0 }, { y: 0, opacity: 1, ...ease.out, delay: (i % 4) * 0.08,
        scrollTrigger: { trigger: el, start: revealStart(), toggleActions: 'play none none none' } }).timeScale(speed);
    });
    $$('.content [data-grow]').forEach(el => {
      gsap.fromTo(el, { scale: en.startScale, opacity: 0 }, { scale: 1, opacity: 1, ...ease.move,
        scrollTrigger: { trigger: el.parentElement, start: revealStart(), toggleActions: 'play none none none' } }).timeScale(speed);
    });

    /* Bottom sections: the homepage's tile and conversation entrances */
    const inv = $('#involved');
    if (inv) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: inv, start: revealStart(), toggleActions: 'play none none none' } });
      $$('.tile__frame', inv).forEach((f, k) => {
        const at = k * 0.15;
        tl.fromTo(f, { scale: en.startScale, opacity: 0 }, { scale: 1, opacity: 1, ...ease.move }, at);
        $$('.tile__word', f).forEach((w, j) => {
          const fromLeft = w.classList.contains('tile__word--tl') || w.classList.contains('tile__word--bl');
          const vy = w.classList.contains('tile__word--c') ? (w.classList.contains('tile__word--top') ? -110 : 110) : 0;
          tl.fromTo($('.mask__inner', w), vy ? { yPercent: vy } : { xPercent: fromLeft ? -110 : 110 }, vy ? { yPercent: 0, ...ease.out } : { xPercent: 0, ...ease.out }, at + ease.move.duration * 0.6 + j * 0.06);
        });
        const logo = $('.tile__logo', f);
        if (logo) tl.fromTo(logo, { clipPath: 'inset(50% 50% 50% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ...ease.move }, at + ease.move.duration * 0.5);
      });
      tl.timeScale(speed);
    }
    const con = $('#contact');
    if (con) gsap.timeline({ scrollTrigger: { trigger: con, start: revealStart(), toggleActions: 'play none none none' } })
      .fromTo($$('.contact__title .mask__inner', con), { yPercent: 110 }, { yPercent: 0, ...ease.out, stagger: 0.08 }, 0)
      .fromTo($$('.contact__tile', con), { scale: en.startScale, opacity: 0 }, { scale: 1, opacity: 1, ...ease.move, stagger: 0.1 }, 0.25)
      .timeScale(speed);
    addOffscreenResets();
  });
  reelLayout(false);
}

/* ------------------------------------------------------------
   TABS — click, arrow keys, Home/End; image grows from 65%
   ------------------------------------------------------------ */
const tabs = { i: 0 };
const tabEls = () => ({ list: $$('.tab'), slots: $$('.tabs__slot'), texts: $$('.tabs__text > p'), panel: $('#tabPanel') });
function tabsApply(){
  const { list, slots, texts, panel } = tabEls();
  list.forEach((t, k) => { t.setAttribute('aria-selected', String(k === tabs.i)); t.tabIndex = k === tabs.i ? 0 : -1; });
  panel.setAttribute('aria-labelledby', 'tab' + tabs.i);
  texts.forEach((p, k) => { p.classList.toggle('is-active', k === tabs.i); p.setAttribute('aria-hidden', String(k !== tabs.i)); if (hasGsap) gsap.set($$('.line-inner', p), { yPercent: 0 }); });
  slots.forEach((s, k) => { s.style.zIndex = k === tabs.i ? 2 : 0; if (hasGsap) gsap.set(s, { scale: 1, opacity: k === tabs.i ? 1 : 0 }); else s.style.opacity = k === tabs.i ? 1 : 0; });
}
function tabsGo(j){
  if (j === tabs.i) return;
  const prev = tabs.i; tabs.i = j;
  if (!hasGsap || reduceMotion) { tabsApply(); return; }
  const { list, slots, texts, panel } = tabEls();
  const ease = easings();
  list.forEach((t, k) => { t.setAttribute('aria-selected', String(k === j)); t.tabIndex = k === j ? 0 : -1; });
  panel.setAttribute('aria-labelledby', 'tab' + j);
  gsap.killTweensOf([...slots, ...texts.flatMap(p => $$('.line-inner', p))]);
  /* Image: the new one grows from the inset square over the old one */
  slots.forEach((s, k) => { s.style.zIndex = k === j ? 2 : (k === prev ? 1 : 0); if (k !== j && k !== prev) gsap.set(s, { opacity: 0 }); });
  gsap.set(slots[prev], { scale: 1, opacity: 1 });
  gsap.fromTo(slots[j], { scale: V['Entrances'].startScale, opacity: 0 }, { scale: 1, opacity: 1, ...ease.move,
    onComplete: () => { if (tabs.i === j) gsap.set(slots[prev], { opacity: 0 }); } });
  /* Text: old lines rise out, new lines rise in */
  const out = texts[prev], inn = texts[j];
  texts.forEach((p, k) => { p.setAttribute('aria-hidden', String(k !== j)); if (k !== j && k !== prev) p.classList.remove('is-active'); });
  inn.classList.add('is-active');
  gsap.to($$('.line-inner', out), { yPercent: -110, duration: 0.35, ease: 'power3.in', stagger: 0.02, onComplete: () => { if (tabs.i !== prev) out.classList.remove('is-active'); } });
  gsap.fromTo($$('.line-inner', inn), { yPercent: 110 }, { yPercent: 0, ...ease.out, stagger: 0.05, delay: 0.25 });
}
$$('.tab').forEach((t, k) => {
  t.addEventListener('click', () => tabsGo(k));
  t.addEventListener('keydown', e => {
    const n = $$('.tab').length;
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    let j = null;
    if (step) j = (k + step + n) % n;
    if (e.key === 'Home') j = 0;
    if (e.key === 'End') j = n - 1;
    if (j !== null) { e.preventDefault(); $$('.tab')[j].focus(); $$('.tab')[j].scrollIntoView({ block: 'nearest', inline: 'nearest' }); tabsGo(j); }
  });
});

/* ------------------------------------------------------------
   IMAGE & TEXT CAROUSEL — arrows, drag, sideways scroll
   Starts in the text column and runs to the right edge of the screen.
   ------------------------------------------------------------ */
const reel = { i: 0 };
const reelEls = () => ({ viewport: $('.reel__viewport'), track: $('.reel__track'), cards: $$('.reel-card'), prev: $('[data-reel="prev"]'), next: $('[data-reel="next"]') });
function reelSnaps(){
  const { viewport, track, cards } = reelEls();
  if (!cards.length) return [0];
  const step = cards[0].offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 10);
  const left = viewport.getBoundingClientRect().left;
  const end = Math.min(0, (innerWidth - Math.max(24, left)) - (left + track.scrollWidth));
  const maxI = Math.max(0, Math.ceil(-end / step - 0.01));
  return Array.from({ length: maxI + 1 }, (_, k) => Math.max(end, -k * step));
}
function reelLayout(animate){
  const { track, prev, next } = reelEls();
  const snaps = reelSnaps();
  reel.i = Math.max(0, Math.min(snaps.length - 1, reel.i));
  const x = snaps[reel.i];
  if (hasGsap) { if (animate && !reduceMotion) gsap.to(track, { x, ...carouselEase(), overwrite: true }); else gsap.set(track, { x }); }
  else track.style.transform = `translateX(${x}px)`;
  prev.disabled = reel.i === 0;
  next.disabled = reel.i >= snaps.length - 1;
}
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


(function initReel(){
  const { viewport, track, prev, next } = reelEls();
  prev.addEventListener('click', () => { reel.i--; reelLayout(true); });
  next.addEventListener('click', () => { reel.i++; reelLayout(true); });
  makeDraggable({ surface: viewport, track, snaps: reelSnaps, getIndex: () => reel.i, setIndex: k => { reel.i = k; reelLayout(true); } });
})();

$$('a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));
$$('.tile').forEach(tile => {
  tile.addEventListener('mouseenter', () => { const v = $('video', tile); if (v) v.play().catch(() => {}); });
  tile.addEventListener('mouseleave', () => { const v = $('video', tile); if (v) v.pause(); });
});

/* ------------------------------------------------------------
   UPLOADS (shared with the homepage)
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
   DIALKIT WIRING + PLATFORM (shared with the homepage)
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
    const y = window.scrollY;
    buildMotion();
    if (hasGsap) {
      ScrollTrigger.refresh(); window.scrollTo(0, y); ScrollTrigger.update();
      ScrollTrigger.getAll().forEach(st => { if (st.animation && !st.vars.scrub && st.vars.toggleActions && y >= st.start) st.animation.progress(1); });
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
fontsReady.then(() => { layoutStages(); buildMotion(); if (hasGsap) ScrollTrigger.refresh(); });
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
