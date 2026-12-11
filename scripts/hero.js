/* hero.js (V2 "Golden Hour", HOME-A): THE APPROACH, a walk from the lot to the counter (markup: components/
   home-top.mjs; styles: components/home-top.css).
   - The walk: on load (unless the reader prefers reduced motion; round 4d: also when the page opens further down, on a
     link or a reload) the section gets .is-live: a tall track with a pinned stage. Scroll progress p (0..1) drives, through one passive
     scroll listener and one requestAnimationFrame: the copy lifting away (0.07..0.22), the camera pushing in on the
     sign and the painted stack (0.10..0.27), then four scenes the owner's team supplied, each fading in full frame
     over the one before: the lot (0.19..0.27), the view in from the door (0.35..0.42), the room (0.50..0.57), the
     counter (0.65..0.72). One continuous walk (owner, 2026-12-11: "bring back the live walk in"): the camera never
     stops. In each photo it walks forward (to about 1.3x) toward where you are going (the middle of the lot, the
     counters ahead, then a turn toward the counters on the left, then the Pick-up here counter), and while the next
     photo fades in over it, it keeps pushing on through (to about 1.8x), so every change is a smooth zoom and
     crossfade with no hard edges and no stop. The camera follows a smooth curve through its key frames (log scale,
     monotone cubic), and the scroll is eased (a short glide after the wheel stops), so it moves like walking, not
     like slides. It aims at the sign, the middle of the lot and the counters, never at a door or an entrance
     position, and the counters stay in view. Then the last frame (0.87..1). The five captions fade in and out on
     their own windows; a rail shows where you are; "Skip to the counter" is always there. Transforms and opacity
     only.
   - The light: the lamps in each photo (and the lot's low sun) glow and breathe softly, laid exactly on the lamps,
     and warm dust drifts in the light: it streams past as you walk forward and floats when you stop. Both rest
     about five seconds after the scroll stops (WCAG 2.2.2), and start again with the next scroll.
   - The sky: once the page has loaded and gone quiet, a slow loop of the evening sky (a muted video every non-sky
     pixel of which is this same photo, shown through a CSS mask of the photo's sky), so the building, the sign and the
     stack never change by a pixel. Small dark birds drift
     across the open sky, and now and then an airliner crosses the top, on a canvas under the same mask.
   - The pointer: the photo leans a few pixels toward it, a soft amber light follows it, and the heading's letters near
     it lift and warm to gold (a light crosses the words when the pointer arrives).
   - Pause motion stops all of it (the ticker too); everything pauses off screen and in a hidden tab; Save-Data means
     no video. Without this script, or under reduced motion, the section is a plain sequence and nothing is hidden. */
(function () {
  'use strict';
  var W = window, d = document, root = d.documentElement;
  var ap = d.querySelector('[data-ap]'); if (!ap) return;
  function q(s) { return ap.querySelector(s); }
  var track = q('[data-ap-track]'), stage = q('[data-ap-stage]'), ext = q('[data-ap-ext]');
  var plate = q('[data-ap-plate]'), cv = q('[data-ap-birds]'), img = q('.hero__pic img');
  var skyBox = q('[data-ap-sky]'), ticker = d.querySelector('[data-ap-ticker]');
  var btn = q('[data-ap-pause]'), lab = q('[data-ap-pause-label]'), h1 = q('.ap__h');
  var copy = q('[data-ap-copy]'), warm = q('[data-ap-warm]'), dusk = q('[data-ap-dusk]');
  var tools = q('[data-ap-tools]'), fade = q('[data-ap-fade]');
  /* the four scenes after the front, in order (each later one sits over the earlier) */
  var scenes = [].slice.call(ap.querySelectorAll('[data-ap-sc]')).map(function (el) { return { el: el, k: el.getAttribute('data-ap-sc'), cam: el.querySelector('[data-ap-sc-cam]'), frame: el.querySelector('.ap-sc__frame'), pw: +el.getAttribute('data-pw') || 3, ph: +el.getAttribute('data-ph') || 2, G: null, path: null }; });
  var dust = q('[data-ap-dust]');
  var beats = [].slice.call(ap.querySelectorAll('[data-ap-beat]')), end = q('[data-ap-end]');
  var ticks = [].slice.call(ap.querySelectorAll('[data-ap-tick]')), skip = q('[data-ap-skip]');
  var RMQ = W.matchMedia('(prefers-reduced-motion: reduce)'), FINE = W.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var TALLQ = W.matchMedia('(max-width: 699px), (max-aspect-ratio: 1/1)');
  var conn = navigator.connection, LITE = !!(conn && conn.saveData), SLOW = !!(conn && /2g|3g/.test(conn.effectiveType || ''));

  /* the ticker pauses on touch (site.js does this too for [data-marquee]; doing it here as well costs nothing) */
  if (ticker) {
    var tt; ticker.addEventListener('touchstart', function () { clearTimeout(tt); ticker.classList.add('is-paused'); }, { passive: true });
    ticker.addEventListener('touchend', function () { clearTimeout(tt); tt = setTimeout(function () { ticker.classList.remove('is-paused'); }, 2600); }, { passive: true });
  }
  /* the counter's products stop drifting while a finger is on them */
  var ct = d.querySelector('.ct');
  if (ct) {
    var ctt; ct.addEventListener('touchstart', function () { clearTimeout(ctt); ct.classList.add('is-touch'); }, { passive: true });
    ct.addEventListener('touchend', function () { clearTimeout(ctt); ctt = setTimeout(function () { ct.classList.remove('is-touch'); }, 2600); }, { passive: true });
  }

  /* the beats as a carousel: on a phone the plain sequence's five beats are a swipe carousel (home-top.css; round 4d,
     owner: "on mobile this section can be a carousel instead"). Its dots show only while it is one (a phone, the walk
     not live: reduced motion), follow the swipe and move it; the list takes focus then, so arrow keys scroll it too. */
  var list = q('[data-ap-beats]'), dotsBox = q('[data-ap-dots]'), PHQ = W.matchMedia('(max-width: 699px)');
  var syncDots = function () {};
  if (list && dotsBox) (function () {
    var dots = [].slice.call(dotsBox.querySelectorAll('[data-ap-dot]')), raf = 0;
    function on() { return PHQ.matches && !ap.classList.contains('is-live'); }
    function cur() { return Math.max(0, Math.min(dots.length - 1, Math.round(list.scrollLeft / (list.clientWidth || 1)))); }
    function paint() { var i = cur(); dots.forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }
    syncDots = function () { var o = on(); dotsBox.hidden = !o; if (o) { list.setAttribute('tabindex', '0'); paint(); } else list.removeAttribute('tabindex'); };
    dots.forEach(function (b, j) { b.addEventListener('click', function () { list.scrollTo({ left: j * list.clientWidth, behavior: RMQ.matches ? 'auto' : 'smooth' }); }); });
    list.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; if (on()) paint(); }); }, { passive: true });
    if (PHQ.addEventListener) PHQ.addEventListener('change', function () { syncDots(); }); else if (PHQ.addListener) PHQ.addListener(function () { syncDots(); });
    syncDots();
  })();

  if (RMQ.matches || !plate || !img) return;

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ss(a, b, x) { var t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }            /* smoothstep */
  function sm(t) { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); }                       /* smootherstep */
  function mix(a, b, t) { return a + (b - a) * t; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ============================================================ the walk */
  var LIVE = false;
  /* round 4d (owner: "fix the walk in effect on mobile view"): the walk runs however the page opens. It used to stay
     the plain sequence when the page opened on a link to a place further down (#counter, after "Skip to the counter")
     or already scrolled (a reload, the back button), which on a phone showed the walk as a list. Now it goes live; a
     link to a place below it is followed again once the walk has its full height (a reload or the back button restores
     the reader's place by itself, so only a fresh visit is moved). */
  var hashT = null, nav = W.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
  try { hashT = W.location.hash.length > 1 ? d.getElementById(decodeURIComponent(W.location.hash.slice(1))) : null; } catch (e) { hashT = null; }
  if ('IntersectionObserver' in W && W.requestAnimationFrame && track && stage && scenes.length) {
    ap.classList.add('is-live'); LIVE = true;
  }
  syncDots();

  var H = 0, tall = false, P = 0, SE = 1.6, LIFT = 0;
  /* captions: when each one is on (fades take 0.03 at each end) */
  var WIN = { stack: [0.13, 0.235], lot: [0.235, 0.39], door: [0.39, 0.54], room: [0.54, 0.69], counter: [0.69, 0.87] };
  /* scenes: [fade in from, to (full frame over the one before)] */
  var SC = { lot: [0.19, 0.27], door: [0.35, 0.42], room: [0.5, 0.57], counter: [0.65, 0.72] };
  var END = 0.87; /* the last line */
  /* the camera in each photo: key frames [p, scale, focus x, focus y (fractions of the photo), where the focus sits
     (fractions of the frame)]. Each photo starts on its cover fit as it fades in, walks forward while it is on screen
     and pushes on through while the next fades in over it. Wide screens fill the stage; tall screens (phones, portrait
     tablets) show the rooms as a band across the top and move less, so the counters never leave the band. */
  var CAM = {
    wide: {
      lot: [[0.19, 1, 0.46, 0.47, 0.5, 0.5], [0.27, 1.07, 0.45, 0.46, 0.5, 0.5], [0.35, 1.24, 0.44, 0.44, 0.5, 0.5], [0.42, 1.8, 0.44, 0.42, 0.5, 0.5]],
      door: [[0.35, 1, 0.52, 0.52, 0.5, 0.5], [0.42, 1.08, 0.52, 0.53, 0.5, 0.5], [0.5, 1.3, 0.52, 0.55, 0.5, 0.52], [0.57, 1.85, 0.52, 0.56, 0.5, 0.52]],
      room: [[0.5, 1, 0.56, 0.55, 0.5, 0.5], [0.57, 1.07, 0.46, 0.56, 0.5, 0.52], [0.65, 1.26, 0.2, 0.58, 0.38, 0.52], [0.72, 1.8, 0.1, 0.6, 0.3, 0.52]],
      counter: [[0.65, 1, 0.55, 0.6, 0.5, 0.52], [0.72, 1.07, 0.58, 0.6, 0.5, 0.52], [0.87, 1.3, 0.62, 0.62, 0.55, 0.52], [1, 1.38, 0.63, 0.62, 0.56, 0.52]],
    },
    tall: {
      lot: [[0.19, 1, 0.3, 0.46, 0.5, 0.45], [0.27, 1.05, 0.32, 0.45, 0.5, 0.45], [0.35, 1.18, 0.36, 0.43, 0.5, 0.45], [0.42, 1.6, 0.38, 0.42, 0.5, 0.45]],
      door: [[0.35, 1, 0.52, 0.52, 0.5, 0.5], [0.42, 1.05, 0.52, 0.54, 0.5, 0.5], [0.5, 1.2, 0.52, 0.56, 0.5, 0.52], [0.57, 1.6, 0.52, 0.57, 0.5, 0.52]],
      room: [[0.5, 1, 0.36, 0.55, 0.5, 0.5], [0.57, 1.05, 0.28, 0.56, 0.5, 0.52], [0.65, 1.18, 0.14, 0.58, 0.4, 0.52], [0.72, 1.55, 0.1, 0.6, 0.35, 0.52]],
      counter: [[0.65, 1, 0.6, 0.6, 0.5, 0.52], [0.72, 1.04, 0.62, 0.6, 0.5, 0.52], [0.87, 1.14, 0.63, 0.62, 0.5, 0.55], [1, 1.18, 0.63, 0.62, 0.5, 0.55]],
    },
  };
  /* a smooth path through key frames: monotone cubic (Fritsch-Carlson) per channel, the scale in log space, so the
     camera keeps its speed through every key frame instead of stopping at each one, and never overshoots */
  function path(K) {
    var n = K.length, X = K.map(function (r) { return r[0]; }), C = [];
    for (var c = 1; c < K[0].length; c++) {
      var y = K.map(function (r) { return c === 1 ? Math.log(r[1]) : r[c]; }), dd = [], t = [], i;
      for (i = 0; i < n - 1; i++) dd.push((y[i + 1] - y[i]) / (X[i + 1] - X[i]));
      t[0] = dd[0]; t[n - 1] = dd[n - 2];
      for (i = 1; i < n - 1; i++) t[i] = dd[i - 1] * dd[i] <= 0 ? 0 : (dd[i - 1] + dd[i]) / 2;
      for (i = 0; i < n - 1; i++) {
        if (!dd[i]) { t[i] = 0; t[i + 1] = 0; continue; }
        var a = t[i] / dd[i], b = t[i + 1] / dd[i], hh2 = a * a + b * b;
        if (hh2 > 9) { var k = 3 / Math.sqrt(hh2); t[i] = k * a * dd[i]; t[i + 1] = k * b * dd[i]; }
      }
      C.push({ y: y, t: t });
    }
    return function (p) {
      p = Math.min(X[n - 1], Math.max(X[0], p));
      var i = 0; while (i < n - 2 && p > X[i + 1]) i++;
      var h = X[i + 1] - X[i], s = (p - X[i]) / h, s2 = s * s, s3 = s2 * s;
      var a0 = 2 * s3 - 3 * s2 + 1, b0 = s3 - 2 * s2 + s, a1 = -2 * s3 + 3 * s2, b1 = s3 - s2;
      return C.map(function (ch, c) { var v = a0 * ch.y[i] + b0 * h * ch.t[i] + a1 * ch.y[i + 1] + b1 * h * ch.t[i + 1]; return c ? v : Math.exp(v); });
    };
  }
  /* where the camera box sits: the photo's cover fit in its frame (each scene's frame is the stage, or on tall screens
     the band at the top), so focus points are true photo points and the lamp glows stay on the lamps */
  function geometry(sc) {
    var fw = sc.frame.clientWidth || W.innerWidth, fh = sc.frame.clientHeight || H, k = Math.max(fw / sc.pw, fh / sc.ph);
    var dw = sc.pw * k, dh = sc.ph * k;
    sc.G = { fw: fw, fh: fh, dw: dw, dh: dh, ox: (fw - dw) / 2, oy: (fh - dh) / 2 };
    var st = sc.cam.style; st.left = sc.G.ox.toFixed(1) + 'px'; st.top = sc.G.oy.toFixed(1) + 'px'; st.width = dw.toFixed(1) + 'px'; st.height = dh.toFixed(1) + 'px';
    var K = (tall ? CAM.tall : CAM.wide)[sc.k]; sc.path = K ? path(K) : null;
  }
  /* the camera: put photo point (fx, fy) at frame point (cx, cy) at scale s, never showing past the photo's edges */
  function camAt(sc, p) {
    var G = sc.G, v = sc.path(p), s = Math.max(1, v[0]);
    var tx = v[3] * G.fw - G.ox - s * v[1] * G.dw, ty = v[4] * G.fh - G.oy - s * v[2] * G.dh;
    tx = Math.min(-G.ox, Math.max(G.fw - G.ox - s * G.dw, tx));
    ty = Math.min(-G.oy, Math.max(G.fh - G.oy - s * G.dh, ty));
    return 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
  }

  /* the soft opening of a scene (a radial mask); written only when it changes */
  function mask(sc, v) {
    if (sc.mk === v) return; sc.mk = v;
    sc.el.style.webkitMaskImage = v; sc.el.style.maskImage = v;
  }
  /* where the front's camera is heading (the sign: the plate's push origin), as fractions of the screen, for the lot */
  var AX = 0.76, AY = 0.56;
  function measure() {
    H = stage.clientHeight || W.innerHeight; tall = TALLQ.matches;
    /* tall screens start on the whole photo across the top: push in far enough to fill the screen */
    SE = tall ? Math.max(1.6, H / Math.max(1, plate.offsetHeight) * 1.05) : 1.6;
    if (tall) { AX = 0.58; AY = Math.min(0.6, (plate.offsetTop + 0.32 * plate.offsetHeight) / Math.max(1, H)); } else { AX = 0.76; AY = 0.56; }
    scenes.forEach(function (sc) { if (sc.cam && sc.frame) geometry(sc); });
    ap.classList.add('ap--geo');
    dustSize();
  }
  /* tall screens: the counter is a band across the top and the last line sits under it. In the band the screens on the
     counters start about half way down and the front case runs almost to its foot (95%); where the last line reaches
     into them, the band slides up by the difference as the line comes in, never so far that the screens leave the top.
     The line moves when the bar under it comes or goes (site.js), so this is read every frame while the line is in,
     at the start of the frame, before anything is written, so it costs no extra layout. */
  function lift() {
    var last = scenes[scenes.length - 1]; LIFT = 0;
    if (!last || !last.frame || !end) return;
    var top = end.offsetTop, op = end.offsetParent, fh = last.frame.offsetHeight;
    while (op && op !== stage) { top += op.offsetTop; op = op.offsetParent; }
    if (op === stage) LIFT = Math.max(0, Math.round(Math.min(fh * 0.5 - 16, fh * 0.95 + 12 - top)));
  }
  function progress() { var r = track.getBoundingClientRect(), span = r.height - H; return span > 0 ? clamp01(-r.top / span) : 0; }
  function capO(w, p) { return ss(w[0], w[0] + 0.03, p) * (1 - ss(w[1] - 0.03, w[1], p)); }
  function show(el, on) { if (el.classList.contains('is-on') !== on) el.classList.toggle('is-on', on); }

  var cx = 0, cy = 0, tx = 0, ty = 0; /* the pointer lean, eased */
  function render() {
    var p = P, eo = ss(END, END + 0.04, p);
    if (tall && eo > 0) lift(); else LIFT = 0;
    ap.style.setProperty('--ap-p', p.toFixed(4));
    ap.classList.toggle('is-pinned', p > 0 && p < 1);
    /* the copy lifts away */
    var co = 1 - ss(0.07, 0.19, p);
    copy.style.opacity = co.toFixed(3);
    /* once it has faded it also leaves the screen: site.js shows the sticky bar as soon as the gold button is off screen */
    copy.style.transform = co < 0.01 ? 'translate3d(0,' + (-1.6 * H).toFixed(0) + 'px,0)' : co < 1 ? 'translate3d(0,' + (-70 * ss(0.07, 0.22, p)).toFixed(1) + 'px,0)' : '';
    copy.style.visibility = co < 0.01 ? 'hidden' : '';
    /* the camera pushes in on the sign and the stack, and pushes on through while the lot fades in over the front (0.17..0.29) */
    var s = (1 + (SE - 1) * sm((p - 0.1) / 0.38)) * (1 + 0.34 * sm((p - 0.17) / 0.12)), lean = 1 - ss(0.02, 0.2, p);
    plate.style.transform = 'translate3d(' + (cx * lean).toFixed(2) + 'px,' + (cy * lean).toFixed(2) + 'px,0) scale(' + s.toFixed(4) + ')';
    ext.style.visibility = p > SC.lot[1] + 0.005 ? 'hidden' : '';
    /* Pause belongs to the front (it stops the sky and the birds): it leaves just before the lot comes in (0.16..0.19) */
    if (tools) { var tl = 1 - ss(0.16, 0.19, p); tools.style.opacity = tl.toFixed(3); tools.style.visibility = tl < 0.01 ? 'hidden' : ''; }
    /* the scenes: each opens from the point the camera is walking toward (where the one before is heading: the sign for
       the lot, then each photo's own focus), a soft circle of the next room that widens past the corners as you walk
       through it, no hard edge, while the camera walks on along its path (camAt). Once the next is opaque it is
       hidden. */
    scenes.forEach(function (sc, i) {
      var w = SC[sc.k], nx = scenes[i + 1] ? SC[scenes[i + 1].k] : null; if (!w) return;
      var t = clamp01((p - w[0]) / (w[1] - w[0])), o = sm(Math.min(1, t / 0.55)), on = t > 0.001 && (!nx || p < nx[1] + 0.005);
      show(sc.el, on); if (!on) { mask(sc, ''); return; }
      sc.el.style.opacity = o.toFixed(3);
      if (t < 1 && sc.G) {
        var pv = i && scenes[i - 1].path ? scenes[i - 1].path(p) : null, ax = (pv ? pv[3] : AX) * sc.G.fw, ay = pv ? pv[4] * sc.G.fh : AY * H;
        var e = sm(t), diag = Math.sqrt(sc.G.fw * sc.G.fw + H * H), r2 = (0.14 + 1.15 * e) * diag;
        mask(sc, 'radial-gradient(circle at ' + ax.toFixed(0) + 'px ' + ay.toFixed(0) + 'px, #000 ' + (r2 * 0.5).toFixed(0) + 'px, rgba(0,0,0,0) ' + r2.toFixed(0) + 'px)');
      } else mask(sc, '');
      if (sc.cam && sc.G && sc.path) sc.cam.style.transform = camAt(sc, p);
      if (!nx && sc.frame) sc.frame.style.transform = LIFT && eo > 0 ? 'translate3d(0,' + (-LIFT * eo).toFixed(1) + 'px,0)' : '';
    });
    /* the last line sits over the counter: on wide screens a light navy wash helps it read and keeps the counters in
       view; on tall ones the counter is a band at the top and the words sit on the navy under it */
    if (fade) fade.style.opacity = ((tall ? 0 : 0.22) * ss(END + 0.02, 1, p)).toFixed(3);
    /* captions, the last line, the rail, skip */
    ap.style.setProperty('--ap-scrim', ss(0.1, 0.16, p).toFixed(3));
    var now = -1;
    beats.forEach(function (b, i) {
      var w = WIN[b.getAttribute('data-ap-beat')]; if (!w) return;
      var o = capO(w, p), mid = (w[0] + w[1]) / 2;
      show(b, o > 0.01);
      b.style.opacity = o.toFixed(3);
      b.style.transform = o < 1 ? 'translate3d(0,' + ((1 - o) * (p < mid ? 26 : -26)).toFixed(1) + 'px,0)' : '';
      if (p >= w[0]) now = i;
      if (ticks[i]) ticks[i].classList.toggle('is-on', p >= w[0]);
    });
    ticks.forEach(function (t, i) { t.classList.toggle('is-now', i === now && p < END); });
    show(end, eo > 0.01);
    end.style.opacity = eo.toFixed(3);
    end.style.transform = eo < 1 ? 'translate3d(0,' + ((1 - eo) * 26).toFixed(1) + 'px,0)' : '';
    if (skip) skip.classList.toggle('is-off', p > END);
  }
  /* ============================================================ the dust in the light */
  var dctx = dust && dust.getContext ? dust.getContext('2d') : null;
  var motes = [], DW = 0, DH = 0, sprite = null, draf = 0, dlast = 0, dOn = false, moved = 0;
  function mote(m, z0, z1) { m = m || {}; m.z = rnd(z0, z1); m.x = rnd(-1, 1) * m.z; m.y = rnd(-1, 1) * m.z; m.s = rnd(0.55, 1.5); m.ph = rnd(0, 6.28); m.sw = rnd(0.35, 0.9); m.up = rnd(0.006, 0.018); return m; }
  function dustSize() {
    if (!dctx) return;
    var r = Math.min(2, W.devicePixelRatio || 1);
    DW = stage.clientWidth || W.innerWidth; DH = stage.clientHeight || W.innerHeight;
    dust.width = Math.round(DW * r); dust.height = Math.round(DH * r); dctx.setTransform(r, 0, 0, r, 0, 0);
    var n = DW < 700 ? 30 : 56; while (motes.length < n) motes.push(mote(null, 0.3, 1.3)); motes.length = n;
    if (!sprite) {
      sprite = d.createElement('canvas'); sprite.width = sprite.height = 48;
      var g = sprite.getContext('2d'), gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
      gr.addColorStop(0, 'rgba(255,240,206,1)'); gr.addColorStop(0.35, 'rgba(255,214,150,.42)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 48, 48);
    }
    dOn = true; dustDraw(0);
  }
  /* walking forward brings the dust toward you (it streams outward from where you are heading and grows); walking back
     sends it away */
  function dustWalk(dp) {
    if (!dctx || !dp) return;
    motes.forEach(function (m) { m.z -= dp * 7; if (m.z < 0.2) mote(m, 1.05, 1.3); else if (m.z > 1.35) mote(m, 0.3, 0.5); });
  }
  function dustVis() { return LIVE ? ss(0.19, 0.28, P) : 0; }
  function dustDraw(dt) {
    if (!dctx) return;
    var vis = dustVis();
    if (vis <= 0.001) { if (dOn) { dctx.clearRect(0, 0, DW, DH); dOn = false; } return; }
    dctx.clearRect(0, 0, DW, DH); dOn = true;
    dctx.globalCompositeOperation = 'lighter';
    var cx = DW * 0.5, cy = DH * (tall ? 0.3 : 0.46), hw = DW * 0.55, hv = DH * 0.55;
    motes.forEach(function (m) {
      if (dt) { m.ph += dt * m.sw; m.x += Math.sin(m.ph) * 0.006 * dt * m.z; m.y -= m.up * dt * m.z; }
      var sx = cx + m.x / m.z * hw, sy = cy + m.y / m.z * hv;
      if (sx < -60 || sx > DW + 60 || sy < -60 || sy > DH + 60) { mote(m, 1.05, 1.3); return; }
      var a = vis * 0.62 * clamp01((1.32 - m.z) / 0.42) * clamp01((m.z - 0.2) / 0.14);
      if (a < 0.01) return;
      var rr = m.s * 2.6 / m.z;
      dctx.globalAlpha = a; dctx.drawImage(sprite, sx - rr, sy - rr, rr * 2, rr * 2);
    });
    dctx.globalAlpha = 1; dctx.globalCompositeOperation = 'source-over';
  }
  /* the drift and the lamps' breathing run while you walk and for about five seconds after, then rest (WCAG 2.2.2) */
  function awake() { return run && inView && !d.hidden && Date.now() - moved < 5000; }
  function dustLoop(t) {
    draf = 0; if (!dctx || !LIVE) return;
    var dt = dlast ? Math.min(0.05, (t - dlast) / 1000) : 0; dlast = t;
    dustDraw(dt);
    if (awake() && dustVis() > 0.001) draf = requestAnimationFrame(dustLoop);
    else { dlast = 0; if (!awake()) ap.classList.add('ap-rest'); }
  }
  function dustKick() { if (awake()) ap.classList.remove('ap-rest'); if (dctx && !draf) draf = requestAnimationFrame(dustLoop); }

  /* the scroll is eased: the camera glides to where the page is (about a tenth of a second behind it), so a wheel's
     steps become one walk and the walk settles gently when the wheel stops */
  var queued = 0, Pt = 0, glide = 0, glast = 0;
  function step(t) {
    glide = 0; if (!LIVE) return;
    var dt = glast ? Math.min(0.05, (t - glast) / 1000) : 0.016; glast = t;
    var prev = P; P += (Pt - P) * (1 - Math.exp(-dt * 9));
    if (Math.abs(Pt - P) < 0.00004) P = Pt;
    render(); sky(); dustWalk(P - prev); dustKick();
    if (P !== Pt) glide = requestAnimationFrame(step); else glast = 0;
  }
  function tick(t) { queued = 0; if (!LIVE) return; Pt = progress(); moved = Date.now(); if (!glide) step(t); }
  function queue() { if (!queued) queued = requestAnimationFrame(tick); }
  function teardown() {
    LIVE = false; ap.classList.remove('is-live', 'is-pinned', 'ap--geo', 'ap-rest');
    if (glide) { cancelAnimationFrame(glide); glide = 0; }
    if (dctx) dctx.clearRect(0, 0, DW, DH);
    [copy, plate, dusk, ext, tools, fade, end].concat(beats, scenes.map(function (x) { return x.el; }), scenes.map(function (x) { return x.cam; }), scenes.map(function (x) { return x.frame; })).forEach(function (el) { if (el) el.removeAttribute('style'); });
    ap.style.removeProperty('--ap-p'); ap.style.removeProperty('--ap-scrim');
    syncDots();
  }
  if (LIVE) {
    measure();
    if (hashT && !ap.contains(hashT) && (!nav || nav.type === 'navigate')) {
      try { hashT.scrollIntoView({ block: 'start', behavior: 'instant' }); } catch (e) { hashT.scrollIntoView(true); }
    }
    P = Pt = progress(); render();
    W.addEventListener('scroll', queue, { passive: true });
    var mr; W.addEventListener('resize', function () { clearTimeout(mr); mr = setTimeout(function () { if (!LIVE) return; measure(); queue(); }, 80); });
    if (TALLQ.addEventListener) TALLQ.addEventListener('change', function () { if (LIVE) { measure(); queue(); } });
    /* the last line changes height when the display face swaps in after first paint: draw again (lift reads it) */
    if (end && W.ResizeObserver) new ResizeObserver(function () { if (LIVE) queue(); }).observe(end);
  }

  /* ============================================================ the sky, the birds, the plane (V6, kept) */
  var ctx = cv && cv.getContext ? cv.getContext('2d') : null;
  /* the photo's open sky, in its own coordinates (0..1 of the 2688 x 1512 file). Roof line at about 0.36, the stack's
     top at 0.175 between x 0.86 and 0.93, the sign from y 0.40 down. */
  var CROP = { x: 1470 / 2688, y: 74 / 1512, w: 1150 / 2688, h: 1438 / 1512 }; /* the phone file: sign and stack */
  var CLIMB = 0.2, STACK_X0 = 0.8, STACK_TOP = 0.155;
  var LAYERS = [
    { n: 4, span: 0.004, min: 4, speed: 0.006, flap: 3.1, a: 0.4, y: [0.09, 0.2] },
    { n: 3, span: 0.0064, min: 6, speed: 0.0095, flap: 2.6, a: 0.58, y: [0.12, 0.27] },
    { n: 2, span: 0.0095, min: 8, speed: 0.014, flap: 2.1, a: 0.72, y: [0.15, 0.3] },
  ];
  function yAt(g, x) { return g.y0 - CLIMB * (x - g.x0); }
  function spawn(L, x) {
    var x0 = x, yMax = Math.min(L.y[1], STACK_TOP + CLIMB * (STACK_X0 - x0) - 0.01), y0 = rnd(L.y[0], Math.max(L.y[0] + 0.005, yMax));
    var birds = []; for (var i = 0; i < L.n; i++) birds.push({ dx: i ? rnd(-0.045, 0.045) : 0, dy: i ? rnd(-0.022, 0.022) : 0, ph: rnd(0, 6.28), f: L.flap * rnd(0.85, 1.15), bob: rnd(0, 6.28), glide: 0, gt: rnd(2, 7) });
    return { L: L, x: x0, x0: x0, y0: y0, birds: birds, wait: 0 };
  }
  var groups = LAYERS.map(function (L, i) { return spawn(L, [0.12, 0.38, 0.62][i] + rnd(-0.08, 0.08)); });

  var dpr = 1, bw = 0, bh = 0, map = null, hh = 0;
  function size() {
    if (!ctx) return;
    bw = plate.offsetWidth; bh = plate.offsetHeight; dpr = Math.min(2, W.devicePixelRatio || 1);
    cv.width = Math.round(bw * dpr); cv.height = Math.round(bh * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var nw = img.naturalWidth || 2688, nh = img.naturalHeight || 1512, op = getComputedStyle(img).objectPosition;
    var pos = op.split(' ').map(function (v) { return parseFloat(v) / 100; });
    var s = Math.max(bw / nw, bh / nh), dw = nw * s, dh = nh * s;
    map = { ox: (bw - dw) * (isNaN(pos[0]) ? 0.5 : pos[0]), oy: (bh - dh) * (isNaN(pos[1]) ? 0.5 : pos[1]), dw: dw, dh: dh, crop: /worth-finding-sign/.test(img.currentSrc || '') };
    var hdr = d.querySelector('[data-hdr]') || d.querySelector('.hdr'), pr = plate.getBoundingClientRect();
    hh = hdr ? Math.max(0, hdr.getBoundingClientRect().bottom - pr.top) : 0;
    if (!running()) paint(0);
  }
  function px(x, y) { if (map.crop) { x = (x - CROP.x) / CROP.w; y = (y - CROP.y) / CROP.h; } return [map.ox + x * map.dw, map.oy + y * map.dh]; }
  function unpx(x, y) { x = (x - map.ox) / map.dw; y = (y - map.oy) / map.dh; if (map.crop) { x = CROP.x + x * CROP.w; y = CROP.y + y * CROP.h; } return [x, y]; }
  function kpx() { return map.dw / (map.crop ? 1150 : 2688); }
  function headerFade(y) { return clamp01((y - hh - 4) / 18); }

  function bird(x, y, s, wing, a) {
    var w = Math.sin(wing) * s * 0.3;
    ctx.globalAlpha = a; ctx.lineWidth = Math.max(1.1, s * 0.1);
    ctx.beginPath(); ctx.moveTo(x - s / 2, y - w); ctx.quadraticCurveTo(x - s * 0.22, y - w * 0.15 - s * 0.1, x, y); ctx.quadraticCurveTo(x + s * 0.22, y - w * 0.15 - s * 0.1, x + s / 2, y - w); ctx.stroke();
  }
  function birds(dt) {
    ctx.strokeStyle = '#1a1210'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    groups.forEach(function (g, gi) {
      var L = g.L;
      if (g.wait > 0) { g.wait -= dt; if (g.wait <= 0) groups[gi] = spawn(L, -0.06); return; }
      g.x += L.speed * dt;
      var span = Math.max(L.min, L.span * map.dw), all = true;
      g.birds.forEach(function (b) {
        b.gt -= dt; if (b.gt <= 0) { b.glide = b.glide ? 0 : rnd(0.8, 1.8); b.gt = b.glide || rnd(3, 8); }
        if (!b.glide) b.ph += b.f * 6.283 * dt; else b.ph += (0.35 - Math.sin(b.ph)) * dt * 2;
        b.bob += dt * 0.6;
        var x = g.x + b.dx, y = yAt(g, x) + b.dy + Math.sin(b.bob) * 0.003;
        if (x > STACK_X0 - 0.02 && y > STACK_TOP) y = STACK_TOP;
        var p = px(x, y), fadeA = headerFade(p[1]);
        if (p[0] < bw + span) all = false;
        if (fadeA > 0 && p[0] > -span && p[0] < bw + span) bird(p[0], p[1], span, b.ph, L.a * fadeA);
      });
      if (all) g.wait = rnd(4, 12);
    });
    ctx.globalAlpha = 1;
  }

  /* now and then an airliner crosses the top quarter of the photo (the owner asked for it in round 2): steady red and
     green lights, white strobes, a red beacon, a thin contrail that forms behind it, spreads, drifts and fades */
  var plane = null, nextPlane = rnd(9, 13), masked = false, clock = 0, LIFE = 11, ASPECT = 1512 / 2688;
  var JET = [
    [[0.5, 0.004], [0.47, -0.03], [0.38, -0.036], [-0.36, -0.03], [-0.5, -0.012], [-0.5, 0.008], [-0.36, 0.03], [0.38, 0.036], [0.47, 0.03]],
    [[0.1, 0.02], [-0.11, 0.4], [-0.18, 0.4], [-0.1, 0.03]],
    [[0.06, -0.02], [-0.07, -0.24], [-0.12, -0.24], [-0.09, -0.02]],
    [[-0.36, 0.02], [-0.45, 0.14], [-0.49, 0.14], [-0.46, 0.02]],
    [[-0.37, -0.02], [-0.44, -0.09], [-0.47, -0.09], [-0.46, -0.02]],
    [[-0.33, -0.03], [-0.45, -0.2], [-0.5, -0.2], [-0.49, -0.02]],
  ];
  JET.forEach(function (poly) { var s = 0; for (var i = 0; i < poly.length; i++) { var a = poly[i], b = poly[(i + 1) % poly.length]; s += a[0] * b[1] - b[0] * a[1]; } if (s < 0) poly.reverse(); });
  function launch(want, climb) {
    var k = kpx(), len = Math.max(11, 30 * k);
    var x0 = unpx(-len * 2, 0)[0], x1 = unpx(bw + len * 2, 0)[0], span = x1 - x0, clear = hh + 26;
    var top = Math.max(0.04, unpx(0, clear)[1]), bot = 0.25, slope = climb || rnd(0.05, 0.11), rise = slope * span;
    if (bot - top < 0.03) { nextPlane = clock + 10; return false; }
    if (rise > (bot - top) * 0.7) { rise = (bot - top) * 0.7; slope = rise / span; }
    var y0 = want ? Math.min(bot, Math.max(top + rise, want)) : rnd(top + rise, bot);
    if (!masked) { var yS = y0 - slope * (STACK_X0 - x0); if (yS > STACK_TOP - 0.025) y0 -= yS - (STACK_TOP - 0.025); if (y0 - rise < top) { nextPlane = clock + 10; return false; } }
    plane = { x0: x0, x1: x1, x: x0, y0: y0, slope: slope, v: rnd(0.052, 0.066), len: len, ang: Math.atan2(-slope * ASPECT, 1), trail: [], tt: 0, on: true, t: 0 };
    nextPlane = clock + rnd(32, 55);
    return true;
  }
  function yPlane(Pl, x) { return Pl.y0 - Pl.slope * (x - Pl.x0); }
  function at(Pl, c, lx, ly) { var cs = Math.cos(Pl.ang), sn = Math.sin(Pl.ang); return [c[0] + (lx * cs - ly * sn) * Pl.len, c[1] + (lx * sn + ly * cs) * Pl.len]; }
  function glow(x, y, r, rgb, a) {
    if (a <= 0.01) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + rgb + ',' + a.toFixed(3) + ')'); g.addColorStop(0.35, 'rgba(' + rgb + ',' + (a * 0.45).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function contrail(Pl) {
    var T = Pl.trail, n = T.length; if (n < 3) return;
    var pts = T.map(function (o) { return px(o.x, o.y); }), a0 = pts[0], a1 = pts[n - 1];
    [[2.6, 0.28, '255,214,165'], [1, 1, '255,241,218']].forEach(function (Ly) {
      var up = [], dn = [], i;
      for (i = 0; i < n; i++) {
        var p = pts[i], pa = pts[Math.max(0, i - 1)], pb = pts[Math.min(n - 1, i + 1)];
        var dx = pb[0] - pa[0], dy = pb[1] - pa[1], dl = Math.sqrt(dx * dx + dy * dy) || 1, w = Math.max(0.45, Pl.len * (0.024 + 0.016 * T[i].age)) * Ly[0];
        up.push([p[0] - dy / dl * w, p[1] + dx / dl * w]); dn.push([p[0] + dy / dl * w, p[1] - dx / dl * w]);
      }
      ctx.beginPath(); ctx.moveTo(up[0][0], up[0][1]);
      for (i = 1; i < n; i++) ctx.lineTo(up[i][0], up[i][1]);
      for (i = n - 1; i >= 0; i--) ctx.lineTo(dn[i][0], dn[i][1]);
      ctx.closePath();
      var g = ctx.createLinearGradient(a0[0], a0[1], a1[0], a1[1]);
      for (var j = 0; j <= 10; j++) { var age = T[Math.round(j / 10 * (n - 1))].age, lv = 1 - age / LIFE; g.addColorStop(j / 10, 'rgba(' + Ly[2] + ',' + (0.55 * clamp01((age - 0.2) / 0.8) * lv * lv * Ly[1]).toFixed(3) + ')'); }
      ctx.fillStyle = g; ctx.fill();
    });
  }
  function planeStep(dt) {
    if (!plane) { if (clock >= nextPlane) launch(); if (!plane) return; }
    var Pl = plane, k = kpx(), T = Pl.trail, i;
    if (Pl.on) {
      Pl.x += Pl.v * dt; Pl.t += dt; Pl.tt -= dt;
      if (Pl.tt <= 0) { Pl.tt = 0.1; T.push({ x: Pl.x - 0.3 * Pl.len * Math.cos(Pl.ang) / (k * 2688), y: yPlane(Pl, Pl.x) - 0.3 * Pl.len * Math.sin(Pl.ang) / (k * 1512), age: 0 }); }
      if (Pl.x > Pl.x1) Pl.on = false;
    }
    for (i = 0; i < T.length; i++) { T[i].age += dt; T[i].x += 0.0009 * dt; T[i].y += 0.00025 * dt; }
    while (T.length && T[0].age > LIFE) T.shift();
    contrail(Pl);
    if (Pl.on) {
      var c = px(Pl.x, yPlane(Pl, Pl.x)), fa = headerFade(c[1]);
      if (fa > 0 && c[0] > -Pl.len * 2 && c[0] < bw + Pl.len * 2) {
        ctx.globalAlpha = 0.9 * fa; ctx.fillStyle = '#1c1512'; ctx.beginPath();
        JET.forEach(function (poly) { poly.forEach(function (pt, j) { var v = at(Pl, c, pt[0], pt[1]); if (j) ctx.lineTo(v[0], v[1]); else ctx.moveTo(v[0], v[1]); }); ctx.closePath(); });
        ctx.fill(); ctx.globalAlpha = 1;
        var near = at(Pl, c, -0.15, 0.4), far = at(Pl, c, -0.1, -0.24), tail = at(Pl, c, -0.5, 0), belly = at(Pl, c, 0.02, 0.035);
        var r = Math.max(1.3, Pl.len * 0.09), st = Pl.t % 1.3, strobe = st < 0.06 || (st > 0.2 && st < 0.26), beacon = (Pl.t + 0.45) % 1 < 0.12;
        glow(far[0], far[1], r, '255,74,62', 0.85 * fa); glow(near[0], near[1], r, '96,255,160', 0.8 * fa);
        if (strobe) { glow(near[0], near[1], r * 2, '255,255,255', fa); glow(far[0], far[1], r * 2, '255,255,255', fa); glow(tail[0], tail[1], r * 1.5, '255,255,255', 0.9 * fa); }
        if (beacon) glow(belly[0], belly[1], r * 1.6, '255,64,52', 0.9 * fa);
      }
    }
    if (!Pl.on && !T.length) plane = null;
  }

  /* the sky loop: masked, faded in once it is really playing, paused whenever the sky cannot be seen */
  var maskCrop = null, vid = null, vidOn = false, vidCrop = null;
  function unmask() { masked = false; maskCrop = null; ap.classList.remove('ap-mask', 'ap-mask--m'); }
  function loadMask() {
    if (!map || !skyBox) return;
    var crop = map.crop, im = new Image();
    im.decoding = 'async'; im.crossOrigin = 'anonymous';
    im.onload = function () { if (!map || crop !== map.crop) return; masked = true; maskCrop = crop; ap.classList.add('ap-mask'); ap.classList.toggle('ap-mask--m', crop); loadVideo(); };
    im.src = skyBox.getAttribute(crop ? 'data-m-phone' : 'data-m-wide');
  }
  function videoFile() {
    if (map.crop) return skyBox.getAttribute('data-v-phone');
    var w = W.innerWidth, big = w >= 1280 || w * Math.min(2, W.devicePixelRatio || 1) >= 1700;
    return skyBox.getAttribute(big ? 'data-v-wide' : 'data-v-mid');
  }
  function shown() { if (vidOn) return; vidOn = true; ap.classList.add('ap-vid'); }
  function loadVideo() {
    if (LITE || (SLOW && !FINE) || !skyBox || !masked || !map || !W.HTMLVideoElement) return; /* the sky loop: desktop, or a good connection */
    if (vid && vidCrop === map.crop) { if (running()) playVid(); return; }
    dropVideo();
    var file = videoFile(); if (!file) return;
    var v = d.createElement('video');
    v.className = 'ap__video';
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.setAttribute('tabindex', '-1');
    v.disablePictureInPicture = true;
    v.addEventListener('playing', function () { if (vid !== v) return; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(function () { if (vid === v) shown(); }); else setTimeout(function () { if (vid === v) shown(); }, 120); });
    v.addEventListener('error', function () { if (vid === v) dropVideo(); });
    vid = v; vidCrop = map.crop; v.src = file; skyBox.appendChild(v); playVid();
  }
  function playVid() { if (!vid || !running() || !vid.paused) return; var pr = vid.play(); if (pr && pr.catch) pr.catch(function () { /* autoplay refused: the photo stays */ }); }
  function pauseVid() { if (vid && !vid.paused) vid.pause(); }
  function dropVideo() {
    if (!vid) return;
    try { vid.pause(); vid.removeAttribute('src'); vid.load(); } catch (e) { /* gone */ }
    if (vid.parentNode) vid.parentNode.removeChild(vid);
    vid = null; vidOn = false; vidCrop = null; ap.classList.remove('ap-vid');
  }

  /* one loop for the birds and the plane; the video follows the same rules */
  var run = true, inView = true, last = 0, raf = 0;
  function skyVisible() { return !LIVE || P < 0.5; }
  function running() { return run && inView && !d.hidden && !!map && skyVisible(); }
  function paint(dt) { if (!map || !ctx) return; ctx.clearRect(0, 0, bw, bh); birds(dt); planeStep(dt); }
  function frame(t) {
    raf = 0; if (!running()) { last = 0; return; }
    var dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t; clock += dt;
    paint(dt); raf = requestAnimationFrame(frame);
  }
  function sky() { if (running()) { if (!raf && ctx) { last = 0; raf = requestAnimationFrame(frame); } playVid(); } else pauseVid(); }

  /* ============================================================ the pointer: lean, light, letters */
  var leaning = 0;
  function lean() {
    leaning = 0;
    cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
    if (LIVE) render(); else plate.style.transform = 'translate3d(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px,0)';
    if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) leaning = requestAnimationFrame(lean);
  }
  function kickLean() { if (!leaning) leaning = requestAnimationFrame(lean); }
  var host = LIVE ? stage : ext;
  if (FINE && host) {
    host.addEventListener('pointermove', function (e) {
      if (!run) return;
      var r = host.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      if (!LIVE || P < 0.2) { tx = (fx - 0.5) * -12; ty = (fy - 0.5) * -7; kickLean(); }
      if (warm) { warm.style.setProperty('--wx', (fx * 100).toFixed(1) + '%'); warm.style.setProperty('--wy', (fy * 100).toFixed(1) + '%'); }
      if (!ap.classList.contains('is-warm')) ap.classList.add('is-warm');
    }, { passive: true });
    host.addEventListener('pointerleave', function () { ap.classList.remove('is-warm'); tx = 0; ty = 0; kickLean(); });
  }

  /* the heading: letters near the cursor lift a little and warm toward gold, and a soft light crosses the words as the
     cursor arrives (the letters are split in the markup; the words stay whole for screen readers) */
  function heading() {
    if (!h1 || !FINE) return null;
    h1.classList.add('is-js');
    var L = [], op = null, fs = 100, wide = 1, lo = 0, near = false, ex = 0, ey = 0, sweep = -1, cool = 0, hr = 0, tl = 0;
    function measureL() {
      var cl = h1.querySelectorAll('.ap-l'); L = []; if (!cl.length) return;
      op = cl[0].offsetParent; fs = parseFloat(getComputedStyle(h1).fontSize) || 100;
      var a = 1e9, b = -1e9;
      L = Array.prototype.map.call(cl, function (el) {
        var o = { el: el, l: el.offsetLeft, w: el.offsetWidth || 1, x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight * 0.55, p: 0, k: '' };
        a = Math.min(a, o.l); b = Math.max(b, o.l + o.w); return o;
      });
      lo = a; wide = Math.max(1, b - a);
    }
    function step(t) {
      hr = 0;
      var dt = tl ? Math.min(0.05, (t - tl) / 1000) : 0.016; tl = t;
      var R = fs * 0.62, k = 1 - Math.exp(-dt * 11), busy = false, sx = null, env = 0;
      if (sweep >= 0) {
        sweep += dt / 1.15;
        if (sweep >= 1) sweep = -1;
        else { var e = sweep < 0.5 ? 4 * sweep * sweep * sweep : 1 - Math.pow(-2 * sweep + 2, 3) / 2; sx = lo - fs * 0.6 + e * (wide + fs * 1.2); env = Math.sin(Math.PI * sweep); busy = true; }
      }
      L.forEach(function (o) {
        var tp = 0;
        if (near) { var dx = ex - o.x, dy = (ey - o.y) * 1.15; tp = Math.exp(-(dx * dx + dy * dy) / (2 * R * R)); }
        o.p += (tp - o.p) * k; if (Math.abs(tp - o.p) < 0.001) o.p = tp; else busy = true;
        var c = sx === null ? -1 : Math.max(-1, Math.min(2.5, (sx - o.l) / o.w)), s = sx === null ? 0 : env, g = s * Math.exp(-(c - 0.5) * (c - 0.5) / 0.72);
        var key = o.p.toFixed(3) + '|' + s.toFixed(2) + '|' + c.toFixed(2) + '|' + g.toFixed(2);
        if (key !== o.k) { o.k = key; o.el.style.setProperty('--hl-p', o.p.toFixed(3)); o.el.style.setProperty('--hl-s', s.toFixed(2)); o.el.style.setProperty('--hl-c', c.toFixed(2)); o.el.style.setProperty('--hl-g', g.toFixed(2)); }
      });
      if (busy) hr = requestAnimationFrame(step); else tl = 0;
    }
    function kick() { if (!hr) { tl = 0; hr = requestAnimationFrame(step); } }
    var zone = host || ap;
    zone.addEventListener('pointermove', function (e) {
      if (!run || (LIVE && P > 0.08)) { if (near) { near = false; kick(); } return; }
      if (!L.length) measureL(); if (!L.length || !op) return;
      var r = op.getBoundingClientRect(), hb = h1.getBoundingClientRect(), m = fs * 0.9, was = near;
      near = e.clientX > hb.left - m && e.clientX < hb.right + m && e.clientY > hb.top - m && e.clientY < hb.bottom + m;
      ex = e.clientX - r.left - op.clientLeft; ey = e.clientY - r.top - op.clientTop;
      if (near || was) kick();
    }, { passive: true });
    zone.addEventListener('pointerleave', function () { if (near) { near = false; kick(); } });
    h1.addEventListener('pointerenter', function (e) {
      if (!run || e.pointerType === 'touch') return;
      if (!L.length) measureL();
      var now = Date.now(); if (L.length && sweep < 0 && now > cool) { sweep = 0; cool = now + 2600; kick(); }
    });
    var mt; W.addEventListener('resize', function () { clearTimeout(mt); mt = setTimeout(function () { if (L.length) measureL(); }, 150); });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { if (L.length) measureL(); });
    return function () {
      if (hr) { cancelAnimationFrame(hr); hr = 0; } tl = 0; near = false; sweep = -1;
      L.forEach(function (o) { o.p = 0; o.k = ''; ['--hl-p', '--hl-s', '--hl-c', '--hl-g'].forEach(function (v) { o.el.style.removeProperty(v); }); });
    };
  }
  var settle = heading();

  /* pause: the button, off screen, a hidden tab */
  function hush(on) {
    ap.classList.toggle('ap-still', on);
    if (ticker) ticker.classList.toggle('is-held', on);
    if (on) { tx = 0; ty = 0; kickLean(); ap.classList.remove('is-warm'); if (settle) settle(); }
  }
  if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; sky(); }).observe(LIVE ? stage : ext);
  d.addEventListener('visibilitychange', sky);
  if (btn) {
    btn.hidden = false;
    btn.addEventListener('click', function () { run = !run; hush(!run); if (lab) lab.textContent = run ? 'Pause motion' : 'Play motion'; sky(); });
  }
  var onRM = function (e) { if (!e.matches) return; run = false; hush(true); if (ctx) ctx.clearRect(0, 0, bw, bh); dropVideo(); if (btn) btn.hidden = true; if (LIVE) teardown(); plate.removeAttribute('style'); };
  if (RMQ.addEventListener) RMQ.addEventListener('change', onRM); else if (RMQ.addListener) RMQ.addListener(onRM);

  /* start: birds and plane once the photo is in; the mask and the video only after the page has loaded and gone quiet,
     so the photo stays the first and largest thing painted */
  var started = false;
  function later(fn) {
    var idle = function () { (W.requestIdleCallback || function (f) { return setTimeout(f, 300); })(fn, { timeout: 2500 }); };
    if (d.readyState === 'complete') setTimeout(idle, 400); else W.addEventListener('load', function () { setTimeout(idle, 400); });
  }
  function refresh() {
    var was = map && map.crop; size();
    if (!started) return;
    if (was !== (map && map.crop) || (masked && maskCrop !== (map && map.crop))) { unmask(); dropVideo(); loadMask(); }
  }
  function start() {
    if (!started) { size(); started = true; later(loadMask); sky(); return; }
    refresh(); sky();
  }
  img.addEventListener('load', start);
  if (img.complete && img.naturalWidth) start();
  var rt; W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (started) refresh(); }, 120); });

  /* for tests: start a plane now; read the state */
  W.__hero = {
    plane: function (y, climb) { if (!map) return false; if (plane && plane.on) return true; plane = null; return launch(y, climb); },
    state: function () { return { live: LIVE, p: +P.toFixed(4), tall: tall, run: run, sky: running(), masked: masked, crop: !!(map && map.crop), video: vid ? vid.currentSrc || vid.src : '', videoOn: vidOn, plane: !!(plane && plane.on) }; },
  };
})();
