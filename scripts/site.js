/* site.js: everything shared by every page. Content never depends on it: without this file nothing is hidden. */
(function () {
  'use strict';
  var d = document, W = window, H = d.documentElement, B = d.body;
  H.classList.add('site-ready');
  // failsafe: if anything below stops this script before the reveals are wired, every reveal element and band shows at 3 s
  var rvWired = false;
  W.setTimeout(function () { if (!rvWired) Array.prototype.forEach.call(d.querySelectorAll('[data-rv], .eband'), function (el) { el.classList.add('is-in', 'rv-now'); }); }, 3000);
  var RM = W.matchMedia('(prefers-reduced-motion: reduce)');
  var FINE = W.matchMedia('(hover: hover) and (pointer: fine)');
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var store = { get: function (k, s) { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } }, set: function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} } };

  /* ---------- open now: 8 AM to 11 PM, every day, New York time */
  function nyHour() { try { var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()); var h = 0, m = 0; p.forEach(function (x) { if (x.type === 'hour') h = +x.value; if (x.type === 'minute') m = +x.value; }); return h + m / 60; } catch (e) { return -1; } }
  function status() {
    var h = nyHour(); if (h < 0) return; var open = h >= 8 && h < 23;
    $$('[data-status]').forEach(function (el) { el.classList.toggle('is-open', open); el.classList.toggle('is-closed', !open); });
    $$('[data-status-text]').forEach(function (el) { el.textContent = open ? 'Open now · Closes 11 PM' : 'Closed · Opens 8 AM'; });
    $$('[data-status-mini]').forEach(function (el) { el.textContent = open ? 'Open now' : 'Closed'; });
  }
  status(); setInterval(status, 60000);

  /* ---------- header */
  var hdr = $('[data-hdr]');
  function onScrollHdr() { if (hdr) hdr.classList.toggle('is-scrolled', W.scrollY > 8); }
  onScrollHdr(); W.addEventListener('scroll', onScrollHdr, { passive: true });

  /* mega menus: hover opens them (CSS); the chevron opens them for touch and keyboard */
  var items = $$('[data-mega]');
  function closeMegas(except) { items.forEach(function (it) { if (it === except) return; it.classList.remove('is-open'); var b = $('.nav__more', it); if (b) b.setAttribute('aria-expanded', 'false'); }); }
  items.forEach(function (it) {
    var b = $('.nav__more', it); if (!b) return;
    b.addEventListener('click', function (e) { e.stopPropagation(); var on = !it.classList.contains('is-open'); closeMegas(it); it.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on ? 'true' : 'false'); });
    it.addEventListener('keydown', function (e) { if (e.key === 'Escape' && it.classList.contains('is-open')) { closeMegas(); b.focus(); } });
    it.addEventListener('focusout', function (e) { if (!it.contains(e.relatedTarget)) { it.classList.remove('is-open'); b.setAttribute('aria-expanded', 'false'); } });
  });
  d.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('[data-mega]')) closeMegas(); });

  /* ---------- modal helpers (drawer and gate): the rest of the page goes inert, Tab stays inside */
  var others = function (keep) { return $$('body > *').filter(function (el) { return el !== keep && el.tagName !== 'SCRIPT'; }); };
  function setInert(keep, on) { others(keep).forEach(function (el) { if (on) { if (!el.inert) { el.inert = true; el.setAttribute('data-was-inert', ''); } } else if (el.hasAttribute('data-was-inert')) { el.inert = false; el.removeAttribute('data-was-inert'); } }); }
  function trap(box, e) { if (e.key !== 'Tab') return; var f = $$('a[href],button:not([disabled]),input,textarea,select,[tabindex]:not([tabindex="-1"])', box).filter(function (x) { return x.offsetParent !== null; }); if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && d.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && d.activeElement === z) { e.preventDefault(); a.focus(); } }

  /* ---------- drawer */
  var drawer = $('[data-drawer]'), burger = $('[data-drawer-open]');
  function openDrawer() { if (!drawer) return; drawer.hidden = false; H.classList.add('drawer-open'); setInert(drawer, true); burger.setAttribute('aria-expanded', 'true'); requestAnimationFrame(function () { drawer.classList.add('is-open'); }); var x = $('[data-drawer-close]', drawer); if (x) x.focus(); }
  function closeDrawer() { if (!drawer || drawer.hidden) return; drawer.classList.remove('is-open'); H.classList.remove('drawer-open'); setInert(drawer, false); burger.setAttribute('aria-expanded', 'false'); setTimeout(function () { drawer.hidden = true; }, 220); burger.focus(); }
  if (burger) burger.addEventListener('click', openDrawer);
  if (drawer) { $('[data-drawer-close]', drawer).addEventListener('click', closeDrawer); drawer.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); trap(drawer, e); }); $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { if (a.hash && a.pathname === location.pathname) closeDrawer(); }); }); }
  W.addEventListener('resize', function () { if (W.innerWidth >= 1180 && drawer && !drawer.hidden) closeDrawer(); });

  /* ---------- 21+ gate: the gold medallion on the lattice; remembered for 30 days */
  var gate = $('[data-gate]');
  function step(name) { $$('[data-gate-step]', gate).forEach(function (s) { s.hidden = s.getAttribute('data-gate-step') !== name; }); var h = $('[data-gate-step="' + name + '"] .gate__h', gate); if (h && name !== 'ask') h.focus(); }
  function openGate() { gate.classList.add('is-open'); H.classList.add('gate-open'); setInert(gate, true); step('ask'); var y = $('[data-gate-yes]', gate); if (y) setTimeout(function () { y.focus(); }, 30); }
  function closeGate() { gate.classList.remove('is-open'); H.classList.remove('gate-open', 'gate-pending'); setInert(gate, false); var m = $('#main'); if (m) m.focus({ preventScroll: true }); updateBar(); }
  if (gate) {
    $('[data-gate-yes]', gate).addEventListener('click', function () { store.set('ce.age21', String(Date.now())); if (gate.hasAttribute('data-gate-shop')) closeGate(); else step('route'); });
    $('[data-gate-no]', gate).addEventListener('click', function () { step('no'); });
    $$('[data-gate-close]', gate).forEach(function (b) { b.addEventListener('click', closeGate); });
    $$('[data-gate-go]', gate).forEach(function (a) { a.addEventListener('click', function () { H.classList.remove('gate-pending'); }); });
    gate.addEventListener('keydown', function (e) { trap(gate, e); if (e.key === 'Escape' && !$('[data-gate-step="route"]', gate).hidden) closeGate(); });
    if (H.classList.contains('gate-pending')) openGate();
  }

  /* ---------- sticky bar: after the hero, never over the footer, a form, the drawer, the gate or the cart */
  var bar = $('[data-bar]'), hero = $('[data-hero]'), heroCta = hero && $('[data-hero-cta] .btn', hero), ftr = $('.ftr'), atFoot = false, typing = false;
  if (bar && store.get('ce.bar', true) === 'off') bar.classList.add('is-off');
  function updateBar() {
    if (!bar) return;
    // On the home page the bar stands in for the hero's gold button whenever that button is not fully on screen: below
    // the fold on a short phone at load, or scrolled away. While it is fully visible the bar stays down (no double CTA).
    var cta = heroCta && heroCta.offsetParent !== null ? heroCta.getBoundingClientRect() : null;
    var past = cta ? !(cta.top >= 0 && cta.bottom <= W.innerHeight) : hero ? hero.getBoundingClientRect().bottom < W.innerHeight * 0.45 : W.scrollY > Math.min(420, W.innerHeight * 0.5);
    var on = past && !atFoot && !typing;
    bar.classList.toggle('is-on', on);
    H.style.setProperty('--bottom-stack', on && !bar.classList.contains('is-off') ? bar.offsetHeight + 'px' : '0px');
  }
  if (bar) {
    W.addEventListener('scroll', updateBar, { passive: true }); W.addEventListener('resize', updateBar);
    if (ftr && 'IntersectionObserver' in W) new IntersectionObserver(function (es) { atFoot = es[0].isIntersecting; updateBar(); }, { rootMargin: '0px 0px -40px 0px' }).observe(ftr);
    // the hero's entrance and late font swaps move the button after the first check: re-check whenever it moves
    if (heroCta && 'IntersectionObserver' in W) new IntersectionObserver(function () { updateBar(); }, { threshold: [0, 0.25, 0.5, 0.75, 0.99, 1] }).observe(heroCta);
    d.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches('input,textarea,select')) { typing = true; updateBar(); } });
    d.addEventListener('focusout', function (e) { if (e.target.matches && e.target.matches('input,textarea,select')) { typing = false; setTimeout(updateBar, 60); } });
    $('[data-bar-close]', bar).addEventListener('click', function () { bar.classList.add('is-off'); store.set('ce.bar', 'off', true); updateBar(); });
    updateBar();
  }

  /* ---------- headings that cinch in from both ends; the hero's calm letters */
  function split(el, mode) {
    var text = el.textContent.replace(/\s+/g, ' ').trim(); if (!text) return;
    var letters = text.replace(/ /g, '').length, n = 0, half = (letters - 1) / 2, maxK = Math.max(1, Math.floor(half));
    var html = '<span class="sr-only">' + text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span><span aria-hidden="true">';
    text.split(' ').forEach(function (w, wi) {
      if (wi) html += ' ';
      html += '<span class="cw">';
      Array.prototype.forEach.call(w, function (ch) {
        var k = Math.min(n, letters - 1 - n), safe = ch.replace(/&/g, '&amp;').replace(/</g, '&lt;');
        html += mode === 'calm' ? '<span class="cl" style="--i:' + n + '">' + safe + '</span>' : '<span class="cl" style="--d:' + Math.round(k / maxK * 180) + 'ms;--dx:' + (n < half ? '-.35em' : n > half ? '.35em' : '0') + '">' + safe + '</span>';
        n++;
      });
      html += '</span>';
    });
    el.innerHTML = html + '</span>';
  }
  if (!RM.matches) { $$('[data-calm]').forEach(function (el) { split(el, 'calm'); }); }

  /* ---------- reveal on scroll: a calm rise-and-fade that ends within 400 ms (300 ms, plus at most 100 ms of stagger).
     Section blocks and cards below the fold are tagged here, so every page gets it without markup. Anything on screen at
     load is left alone (no flash), anything inside [data-rv-skip] keeps its own motion, and with reduced motion or no
     IntersectionObserver nothing is hidden. Band rules draw in and counters count on the same observer. */
  var SKIP = '[data-rv-skip]', vh0 = W.innerHeight, IO = 'IntersectionObserver' in W;
  var notSkipped = function (el) { return !el.closest(SKIP); };
  // things that move on their own (or are not content) are never tagged; cards are tagged one by one, with a stagger
  var OWN = '[data-rv],[data-cinch],[data-count],[data-calm],[data-depth],[data-tilt],[data-reel],[data-dc],[data-ps],[data-il],[data-menu],[data-map],[data-glare],[data-marquee],' + SKIP;
  var NOPE = 'script,style,template,noscript,[hidden],[aria-hidden="true"],.sr-only,.skyline,.lattice,.lamp,.eband';
  var CARDS = '.lcards>li,.acards>li,.ncards>li,.fsteps>li,.tips>li,.basics>li,.tl-mini>li,.tiles>li,.faq-group,.faq>.faq__item,.near__list>li';
  function walk(el, out, depth) {
    if (el.matches(OWN) || el.matches(NOPE)) return;
    if (el.matches(CARDS) || !el.querySelector(OWN + ',' + CARDS)) { out.push(el); return; }
    if (depth < 4) for (var c = el.firstElementChild; c; c = c.nextElementSibling) walk(c, out, depth + 1);
  }
  if (!RM.matches && IO) {
    var cand = [];
    $$('main > section.sec').forEach(function (s) {
      if (s.matches(OWN) || s.closest(SKIP)) return;
      $$('.wrap', s).forEach(function (w) { if (w.parentElement.closest('.wrap,' + OWN)) return; for (var c = w.firstElementChild; c; c = c.nextElementSibling) walk(c, cand, 0); });
    });
    // every position is read first, then the tags are written, so the page lays out once
    var below = cand.map(function (el) { var r = el.getBoundingClientRect(); return r.height > 0 && r.top >= vh0 && getComputedStyle(el).translate === 'none'; });
    cand.forEach(function (el, i) { if (below[i]) el.setAttribute('data-rv', 'auto'); });
  }
  var rv = $$('[data-rv], .eband').filter(notSkipped), ci = RM.matches ? [] : $$('[data-cinch]').filter(notSkipped), counters = RM.matches ? [] : $$('[data-count]');
  // under reduced motion nothing waits for a reveal: every element (and every band) is shown from the start, no observer
  var shown = RM.matches ? rv : rv.filter(function (el) { return el.getAttribute('data-rv') !== 'auto' && el.hasAttribute('data-rv') && el.getBoundingClientRect().top < vh0; });
  var waiting = ci.filter(function (el) { return el.getBoundingClientRect().top > vh0; });
  shown.forEach(function (el) { el.classList.add('is-in', 'rv-now'); });
  waiting.forEach(function (el) { split(el, 'cinch'); el.classList.add('is-wait'); });
  function count(el) {
    var to = parseFloat(el.getAttribute('data-count')), dec = +(el.getAttribute('data-dec') || 0), suf = el.getAttribute('data-suffix') || '', t0 = null, dur = 1100;
    function f(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = (to * e).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(f); else el.textContent = to.toFixed(dec) + suf; }
    requestAnimationFrame(f);
  }
  function show(el, i) { if (i) el.style.setProperty('--rv-d', i * 50 + 'ms'); el.classList.add('is-in'); el.classList.remove('is-wait'); }
  if (IO) {
    // entries that arrive together come in document order: the first shows at once, the next 50 ms later, the rest at 100 ms
    var io = new IntersectionObserver(function (es) { var n = 0; es.forEach(function (e) { if (!e.isIntersecting) return; var el = e.target; io.unobserve(el); if (el.hasAttribute('data-count')) count(el); else show(el, el.hasAttribute('data-rv') ? Math.min(n++, 2) : 0); }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    rv.filter(function (el) { return !el.classList.contains('is-in'); }).concat(waiting, counters).forEach(function (el) { io.observe(el); });
    setTimeout(function () { rv.concat(ci).forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < W.innerHeight && r.bottom > 0) { el.classList.add('is-in'); el.classList.remove('is-wait'); } }); }, 2500);
  } else rv.concat(ci).forEach(function (el) { el.classList.add('is-in'); el.classList.remove('is-wait'); });
  rvWired = true;

  /* ---------- parallax: a few planes move at their own depth */
  var planes = RM.matches ? [] : $$('[data-depth]'), ticking = false;
  function para() { ticking = false; var vh = W.innerHeight; planes.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return; var off = (r.top + r.height / 2 - vh / 2) * -parseFloat(el.getAttribute('data-depth')); el.style.translate = '0 ' + off.toFixed(1) + 'px'; }); }
  if (planes.length) { W.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(para); } }, { passive: true }); para(); }

  /* ---------- tilt + a pendant-lamp spotlight that follows the cursor (fine pointers only, 6 degrees at most) */
  if (FINE.matches && !RM.matches) $$('[data-tilt]').forEach(function (el) {
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; el.style.setProperty('--ry', ((x - 0.5) * 12).toFixed(2) + 'deg'); el.style.setProperty('--rx', ((0.5 - y) * 9).toFixed(2) + 'deg'); el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%'); });
    el.addEventListener('pointerleave', function () { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });

  /* ---------- marquee stops on touch too */
  $$('[data-marquee]').forEach(function (m) { var t; m.addEventListener('touchstart', function () { clearTimeout(t); m.classList.add('is-paused'); }, { passive: true }); m.addEventListener('touchend', function () { t = setTimeout(function () { m.classList.remove('is-paused'); }, 1600); }); });

  /* ---------- contact: opens the visitor's own email app; nothing is sent from the page */
  $$('form[data-mailto]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var n = f.name.value.trim(), m = f.email.value.trim(), t = f.message.value.trim(), err = $('[data-form-err]', f);
      if (!n || !t || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) { err.hidden = false; return; } err.hidden = true;
      location.href = 'mailto:' + f.getAttribute('data-mailto') + '?subject=' + encodeURIComponent('Message from ' + n) + '&body=' + encodeURIComponent(t + '\n\n' + n + '\n' + m);
    });
  });
})();

;
/* 00-v6.js: V6 foundation behaviour (lead-owned). Runs right after site.js in the bundle.
   - header: hides on the way down, returns on the way up (never while its menu, focus or the drawer is in use)
   - buttons: a soft light follows the pointer; gold and [data-magnetic] buttons lean toward it (6 px at most)
   - [data-glow] sections: a faint warm light follows the pointer
   - [data-unveil] media: open from a soft inset when they come into view (400 ms); on screen at load = shown at once
   Fine pointers only for the pointer effects; under reduced motion nothing moves and nothing is hidden. */
(function () {
  var W = window, d = document, H = d.documentElement;
  var RM = W.matchMedia('(prefers-reduced-motion: reduce)'), FINE = W.matchMedia('(hover: hover) and (pointer: fine)');

  /* ---------- header: hide on the way down */
  var hdr = d.querySelector('[data-hdr]');
  if (hdr && !RM.matches) {
    var lastY = W.scrollY, acc = 0, tick = false;
    var busy = function () { return hdr.querySelector('.nav__item.is-open') || hdr.contains(d.activeElement) || H.classList.contains('drawer-open') || H.classList.contains('gate-open'); };
    var onScroll = function () {
      tick = false;
      var y = W.scrollY, dy = y - lastY; lastY = y;
      if (y < 160 || busy()) { hdr.classList.remove('is-hidden'); acc = 0; return; }
      acc = (dy > 0) === (acc > 0) ? acc + dy : dy;
      if (acc > 28) hdr.classList.add('is-hidden');
      else if (acc < -10) hdr.classList.remove('is-hidden');
    };
    W.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
    hdr.addEventListener('focusin', function () { hdr.classList.remove('is-hidden'); });
    hdr.addEventListener('pointerenter', function () { hdr.classList.remove('is-hidden'); });
  }

  /* ---------- buttons: light under the pointer, gold ones lean in */
  if (FINE.matches && !RM.matches) {
    var cur = null, px = 0, py = 0, raf = 0;
    var paint = function () {
      raf = 0; if (!cur) return;
      var r = cur.getBoundingClientRect(), x = px - r.left, y = py - r.top;
      cur.style.setProperty('--bx', x.toFixed(0) + 'px'); cur.style.setProperty('--by', y.toFixed(0) + 'px');
      if (cur.hasAttribute('data-magnetic') || cur.classList.contains('btn--gold')) {
        var mx = Math.max(-6, Math.min(6, (x - r.width / 2) * 0.1)), my = Math.max(-4, Math.min(4, (y - r.height / 2) * 0.18));
        cur.style.setProperty('--mgx', mx.toFixed(1) + 'px'); cur.style.setProperty('--mgy', my.toFixed(1) + 'px');
      }
    };
    var rest = function (b) { b.style.setProperty('--mgx', '0px'); b.style.setProperty('--mgy', '0px'); };
    d.addEventListener('pointermove', function (e) {
      var b = e.target.closest ? e.target.closest('.btn') : null;
      if (cur && cur !== b) { rest(cur); }
      cur = b; if (!b) return;
      px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    d.addEventListener('pointerleave', function () { if (cur) rest(cur); cur = null; });
    W.addEventListener('blur', function () { if (cur) rest(cur); cur = null; });
  }

  /* ---------- [data-glow]: a warm light follows the pointer across a section */
  if (FINE.matches && !RM.matches) Array.prototype.forEach.call(d.querySelectorAll('[data-glow]'), function (s) {
    var gx = 0, gy = 0, f = 0;
    s.addEventListener('pointermove', function (e) {
      gx = e.clientX; gy = e.clientY;
      if (!f) f = requestAnimationFrame(function () { f = 0; var r = s.getBoundingClientRect(); s.style.setProperty('--gx', (gx - r.left).toFixed(0) + 'px'); s.style.setProperty('--gy', (gy - r.top).toFixed(0) + 'px'); s.classList.add('is-glow'); });
    }, { passive: true });
    s.addEventListener('pointerleave', function () { s.classList.remove('is-glow'); });
  });

  /* ---------- [data-unveil]: media open from a soft inset */
  var uv = Array.prototype.slice.call(d.querySelectorAll('[data-unveil]'));
  if (uv.length) {
    var vh = W.innerHeight;
    var now = function (el) { el.classList.add('is-in'); };
    if (RM.matches || !('IntersectionObserver' in W)) uv.forEach(now);
    else {
      uv.forEach(function (el) { if (el.getBoundingClientRect().top < vh) now(el); });
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { now(e.target); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px' });
      uv.forEach(function (el) { if (!el.classList.contains('is-in')) io.observe(el); });
      setTimeout(function () { uv.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < W.innerHeight && r.bottom > 0) now(el); }); }, 2500);
    }
  }
})();

;
/* cat-reel.js: the home page's "Shop by category" stage and reel (markup: components/cat-reel.mjs, styles:
   components/cat-reel.css). V6: the front card's category is shown large on the stage, crossfading from one still to the
   next (only the shown still and the next one are loaded). A drum of category cards turns up and down. Drag or flick it with a mouse or pen, swipe sideways on a touch screen
   (up and down still scrolls the page), use the arrow keys or the step buttons, or pick a category chip: it glides and
   settles on the nearest card. On its own it steps every 3.5 s while on screen, and holds while hovered, focused,
   handled, paused with its button, or out of sight. Every card stays a real link: the front card opens its menu page,
   a card behind it turns the reel to it. Without this file, or if anything here fails, the cards stay the tile grid.
   Reduced motion: no autoplay, no blur, no animated turns. */
(function () {
  'use strict';
  var d = document, W = window;
  var root = d.querySelector('[data-reel]');
  if (!root || !W.requestAnimationFrame) return;
  var q = function (s) { return root.querySelector(s); };
  var stage = q('[data-reel-stage]'), list = q('[data-reel-list]');
  var items = Array.prototype.slice.call(root.querySelectorAll('[data-reel-item]'));
  var n = items.length;
  if (!stage || !list || n < 3) return;

  var RM = W.matchMedia('(prefers-reduced-motion: reduce)');
  // curve: share of a 60-degree turn between neighbours; distance: camera distance in card widths;
  // dim: how dark a neighbour gets; friction: how soon a flick stops; every: autoplay step in ms.
  var CFG = { curve: 0.6, distance: 3, gap: 22, dim: 0.45, friction: 0.5, every: 3500 };
  var STEP = CFG.curve * Math.PI / 3, DEG = 180 / Math.PI, OMEGA = 11;
  var links = items.map(function (li) { return li.querySelector('a'); });
  var chips = Array.prototype.slice.call(root.querySelectorAll('[data-reel-chip]'));
  var ui = {
    prev: q('[data-reel-prev]'), next: q('[data-reel-next]'), play: q('[data-reel-play]'), playT: q('[data-reel-play-t]'),
    num: q('[data-reel-num]'), name: q('[data-reel-name]'), lead: q('[data-reel-lead]'), go: q('[data-reel-go]'),
    goT: q('[data-reel-go-t]'), live: q('[data-reel-live]'), prog: q('.ht-reel__prog i'), t1: q('[data-reel-thumb]'), t2: q('[data-reel-thumb2]')
  };

  var pics = Array.prototype.slice.call(root.querySelectorAll('[data-reel-pic]')), shown = 0, outT = 0;
  var pos = 0, vel = 0, target = 0, mode = 'rest', raf = 0, last = 0;
  var front = -1, lit = -1, said = 0, R = 500, L = 330, cardW = 500;
  var drag = null, block = false;
  var timer = 0, coolT = 0, cool = 0, paused = false, hover = false, focusIn = false, seen = false;
  var mod = function (x) { return ((x % n) + n) % n; };
  var idx = function (x) { return mod(Math.round(x)); };
  var pad = function (i) { return (i < 10 ? '0' : '') + i; };

  /* ---------- drawing: each card sits on a drum whose axis runs left to right */
  function render() {
    var b = RM.matches ? 0 : Math.min(2.6, Math.max(0, Math.abs(vel) - 0.9) * 0.6);
    var f = b > 0.25 ? 'blur(' + b.toFixed(2) + 'px)' : '';
    for (var i = 0; i < n; i++) {
      var li = items[i], s = li.style, dd = (i - pos) % n;
      if (dd < -n / 2) dd += n; else if (dd >= n / 2) dd -= n;
      var a = Math.abs(dd);
      if (a > 2.35) { if (li._on !== 0) { s.visibility = 'hidden'; li._on = 0; } continue; }
      if (li._on !== 1) { s.visibility = ''; li._on = 1; }
      var th = dd * STEP, y = R * Math.sin(th), z = R * (Math.cos(th) - 1);
      s.transform = 'translate3d(0,' + y.toFixed(2) + 'px,' + z.toFixed(2) + 'px) rotateX(' + (-th * DEG).toFixed(3) + 'deg)';
      s.zIndex = String(50 - Math.round(a * 10));
      s.opacity = a < 1.3 ? '' : Math.max(0, (2.35 - a) / 1.05).toFixed(3);
      s.setProperty('--shade', (CFG.dim * Math.min(1, a)).toFixed(3));
      if (s.filter !== f) s.filter = f;
    }
    var m = mod(pos);
    if (ui.t1) ui.t1.style.transform = 'translateX(' + (m * 100).toFixed(1) + '%)';
    if (ui.t2) ui.t2.style.transform = 'translateX(' + ((m - n) * 100).toFixed(1) + '%)';
  }

  function measure() {
    var w = items[0].offsetWidth, h = items[0].offsetHeight;
    if (!w || !h) return;
    cardW = w; L = h + CFG.gap; R = L / STEP;
    list.style.perspective = Math.round(CFG.distance * w) + 'px';
    fitLead();
    render();
  }
  // the caption keeps the height of its longest line, so the button and chips never jump as the reel turns
  function fitLead() {
    if (!ui.lead) return;
    var keep = ui.lead.textContent, h = 0;
    ui.lead.style.minHeight = '0px';
    items.forEach(function (li) { ui.lead.textContent = li.getAttribute('data-lead'); h = Math.max(h, ui.lead.offsetHeight); });
    ui.lead.textContent = keep;
    ui.lead.style.minHeight = h ? h + 'px' : '';
  }

  /* ---------- motion: a critically damped spring toward the target card, solved exactly each frame */
  function kick() { if (!raf) { last = 0; raf = W.requestAnimationFrame(tick); } }
  function tick(t) {
    raf = 0;
    var dt = last ? Math.min(0.064, (t - last) / 1000) : 1 / 60;
    last = t;
    if (mode === 'spring') {
      var x0 = pos - target, c = vel + OMEGA * x0, e = Math.exp(-OMEGA * dt);
      pos = target + (x0 + c * dt) * e;
      vel = (vel - OMEGA * c * dt) * e;
      if (Math.abs(pos - target) < 0.0006 && Math.abs(vel) < 0.03) { pos = target; vel = 0; mode = 'rest'; }
    } else if (mode === 'drag') {
      vel = dragVel(t);
      setFront(idx(pos));
    }
    render();
    if (mode === 'rest') settle(); else raf = W.requestAnimationFrame(tick);
  }

  function settle() {
    var i = idx(target);
    pos = target = i; vel = 0;
    render();
    setFront(i);
    if (lit !== i) { if (lit > -1) items[lit].classList.remove('is-lit'); items[i].classList.add('is-lit'); lit = i; }
    if (i !== said && ui.live) { said = i; ui.live.textContent = items[i].getAttribute('data-name') + ', ' + (i + 1) + ' of ' + n; }
    schedule();
  }
  function unlight() { if (lit > -1) { items[lit].classList.remove('is-lit'); lit = -1; } }

  function move(t) {
    target = Math.round(t);
    setFront(idx(target));
    unlight();
    if (RM.matches) { mode = 'rest'; settle(); return; }
    mode = 'spring';
    kick();
  }
  function step(k) { move(Math.round(target) + k); }
  function goTo(i) {
    var delta = mod(i - idx(target));
    if (delta > n / 2) delta -= n;
    if (delta) move(target + delta);
  }

  /* ---------- which card is in front: only it is in the tab order and the accessibility tree */
  function setFront(i) {
    if (i === front) return;
    var had = front > -1 && d.activeElement === links[front];
    for (var k = 0; k < n; k++) {
      var on = k === i;
      items[k].classList.toggle('is-front', on);
      links[k].tabIndex = on ? 0 : -1;
      if (on) items[k].removeAttribute('aria-hidden'); else items[k].setAttribute('aria-hidden', 'true');
    }
    var first = front < 0;
    front = i;
    if (had) links[i].focus({ preventScroll: true });
    caption(i, !first);
  }

  /* ---------- the stage: the new still fades in over the old one (the old stays put underneath, so the light never
     dips), with a slow push-in. Only the shown still and the next one are laid out (the next one invisibly), so only
     they load; only the shown one is in the accessibility tree. */
  function near(i) { var k = mod(i + 1); if (pics[k] && k !== shown) pics[k].classList.add('is-near'); }
  function showPic(i) {
    if (!pics.length || i === shown || !pics[i]) return;
    var next = pics[i], prev = pics[shown];
    shown = i;
    W.clearTimeout(outT);
    pics.forEach(function (p) { if (p !== next && p !== prev) p.classList.remove('is-on', 'is-near', 'is-shown', 'is-out'); });
    next.classList.remove('is-near', 'is-out'); next.classList.add('is-on'); next.removeAttribute('aria-hidden');
    void next.offsetWidth; /* lay it out at opacity 0 first, so the fade runs */
    var reveal = function () {
      if (pics[shown] !== next) return;
      prev.classList.remove('is-shown'); prev.classList.add('is-out'); prev.setAttribute('aria-hidden', 'true');
      next.classList.add('is-shown');
      outT = W.setTimeout(function () { if (pics[shown] !== prev) prev.classList.remove('is-on', 'is-out'); }, RM.matches ? 0 : 950);
      near(i);
    };
    var img = next.querySelector('img');
    if (img && !img.complete && img.decode) img.decode().then(reveal, reveal); else W.requestAnimationFrame(reveal);
  }

  function caption(i, animate) {
    var li = items[i], name = li.getAttribute('data-name');
    showPic(i);
    if (ui.num) ui.num.textContent = pad(i + 1);
    if (ui.name) ui.name.textContent = name;
    if (ui.lead) ui.lead.textContent = li.getAttribute('data-lead');
    if (ui.go) ui.go.setAttribute('href', links[i].getAttribute('href'));
    if (ui.goT) ui.goT.textContent = 'Shop ' + name.toLowerCase();
    chips.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
    if (animate && !RM.matches && ui.name && ui.name.animate) {
      var kf = [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }];
      ui.name.animate(kf, { duration: 340, easing: 'cubic-bezier(.16,1,.3,1)' });
      if (ui.lead) ui.lead.animate(kf, { duration: 340, delay: 40, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    }
  }

  /* ---------- autoplay: a step every 3.5 s, only while it can be watched and nobody is using it */
  function playing() {
    return !RM.matches && !paused && !hover && !focusIn && seen && !d.hidden && Date.now() >= cool && mode !== 'drag';
  }
  function schedule() {
    W.clearTimeout(timer); timer = 0;
    root.classList.remove('is-timing');
    var on = playing();
    if (ui.live) ui.live.setAttribute('aria-live', on ? 'off' : 'polite');
    if (!on || mode !== 'rest') return;
    if (ui.prog) void ui.prog.offsetWidth;
    root.classList.add('is-timing');
    timer = W.setTimeout(function () { timer = 0; root.classList.remove('is-timing'); if (playing()) step(1); }, CFG.every);
  }
  function handled() {
    cool = Date.now() + 7000;
    W.clearTimeout(coolT);
    coolT = W.setTimeout(schedule, 7050);
    schedule();
  }
  function setPaused(p) {
    paused = p;
    root.classList.toggle('is-paused', p);
    if (ui.playT) ui.playT.textContent = (p ? 'Play' : 'Pause') + ' the category reel';
    if (ui.play) ui.play.title = p ? 'Play' : 'Pause';
    if (!p) { focusIn = false; cool = 0; }
    schedule();
  }

  /* ---------- drag (mouse, pen) and sideways swipe (touch) */
  function dragVel(now) {
    var s = drag ? drag.s : [], k = s.length - 1, j = k;
    if (k < 1 || now - s[k][0] > 70) return 0;
    while (j > 0 && s[k][0] - s[j - 1][0] < 110) j--;
    var dt = (s[k][0] - s[j][0]) / 1000;
    if (j === k || dt <= 0) return 0;
    return drag.touch ? -(s[k][1] - s[j][1]) / dt / (cardW * 0.8) : -(s[k][2] - s[j][2]) / dt / (L * 0.94);
  }
  function lamp(e) {
    if (e.pointerType !== 'mouse' || front < 0 || mode !== 'rest') return;
    var a = links[front], r = a.getBoundingClientRect();
    a.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    a.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  }
  function down(e) {
    block = false;
    if (!e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, touch: e.pointerType === 'touch', x0: e.clientX, y0: e.clientY, p0: pos, live: false, s: [[e.timeStamp, e.clientX, e.clientY]] };
  }
  function moveP(e) {
    if (!drag || e.pointerId !== drag.id) { lamp(e); return; }
    var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.live) {
      var go = drag.touch ? Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2 : Math.abs(dy) > 6 || Math.abs(dx) > 10;
      if (!go) return;
      drag.live = true; drag.x0 = e.clientX; drag.y0 = e.clientY; drag.p0 = pos;
      try { stage.setPointerCapture(drag.id); } catch (er) { /* capture is a nicety */ }
      mode = 'drag'; vel = 0; unlight();
      root.classList.add('is-dragging');
      handled();
      dx = dy = 0;
    }
    pos = drag.p0 - (drag.touch ? dx / (cardW * 0.8) : dy / (L * 0.94));
    drag.s.push([e.timeStamp, e.clientX, e.clientY]);
    if (drag.s.length > 10) drag.s.shift();
    kick();
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var g = drag;
    if (!g.live) { drag = null; return; }
    var v = e.type === 'pointercancel' ? 0 : dragVel(e.timeStamp);
    drag = null;
    root.classList.remove('is-dragging');
    try { stage.releasePointerCapture(g.id); } catch (er) { /* already released */ }
    block = true;
    W.setTimeout(function () { block = false; }, 0);
    var glide = 0.2 + (1 - CFG.friction) * 0.4, t = Math.round(pos + v * glide), lim = n - 1;
    if (t - pos > lim) t = Math.floor(pos + lim);
    if (pos - t > lim) t = Math.ceil(pos - lim);
    if (g.touch && t === Math.round(g.p0) && Math.abs(pos - g.p0) > 0.12) t = Math.round(g.p0) + (pos > g.p0 ? 1 : -1);
    vel = RM.matches ? 0 : v;
    target = t;
    setFront(idx(t));
    if (RM.matches) { mode = 'rest'; settle(); } else { mode = 'spring'; kick(); }
    handled();
  }
  function click(e) {
    if (block) { e.preventDefault(); e.stopPropagation(); block = false; return; }
    var a = e.target.closest ? e.target.closest('a') : null, i = links.indexOf(a);
    if (i < 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (i !== idx(target)) { e.preventDefault(); goTo(i); handled(); }
  }
  function key(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target, onCard = links.indexOf(t) > -1, onRail = t === ui.prev || t === ui.next || t === ui.play;
    if (!onCard && !onRail) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); step(e.key === 'ArrowDown' ? 1 : -1); handled(); }
    else if ((e.key === ' ' || e.key === 'Spacebar') && onCard && !RM.matches) { e.preventDefault(); setPaused(!paused); }
  }

  function wire() {
    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', moveP);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('click', click, true);
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
    root.addEventListener('keydown', key);
    if (ui.prev) ui.prev.addEventListener('click', function () { step(-1); handled(); });
    if (ui.next) ui.next.addEventListener('click', function () { step(1); handled(); });
    if (ui.play) ui.play.addEventListener('click', function () { setPaused(!paused); });
    chips.forEach(function (c) {
      var i = +c.getAttribute('data-reel-chip'), t = 0;
      c.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (idx(target) !== i) { e.preventDefault(); goTo(i); handled(); }
      });
      c.addEventListener('focus', function () {
        var kb = true; try { kb = c.matches(':focus-visible'); } catch (er) { /* older engines: treat as keyboard */ }
        if (kb && idx(target) !== i) { goTo(i); handled(); } /* a tap focuses too: that one is left to the click */
      });
      c.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'mouse') return;
        W.clearTimeout(t);
        t = W.setTimeout(function () { if (idx(target) !== i) { goTo(i); handled(); } }, 140);
      });
      c.addEventListener('pointerleave', function () { W.clearTimeout(t); });
    });
    root.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; schedule(); } });
    root.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') handled(); }); /* a touch stops autoplay for a while */
    root.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hover = false; schedule(); } });
    root.addEventListener('focusin', function (e) {
      var kb = true;
      try { kb = e.target.matches(':focus-visible'); } catch (er) { /* older engines: treat as keyboard */ }
      if (kb) { focusIn = true; schedule(); }
    });
    root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) { focusIn = false; schedule(); } });
    d.addEventListener('visibilitychange', schedule);
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; schedule(); }, { threshold: 0.35 }).observe(stage);
    else seen = true;
    if ('ResizeObserver' in W) new ResizeObserver(measure).observe(stage); else W.addEventListener('resize', measure);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(fitLead);
    var rm = function () {
      if (ui.play) ui.play.hidden = RM.matches;
      if (RM.matches && mode !== 'rest' && mode !== 'drag') { mode = 'rest'; settle(); } else schedule();
    };
    if (RM.addEventListener) RM.addEventListener('change', rm); else if (RM.addListener) RM.addListener(rm);
  }

  function quiet(on) {
    items.forEach(function (li) {
      var im = li.querySelector('img'); if (!im) return;
      if (on) { if (!im.hasAttribute('data-alt')) im.setAttribute('data-alt', im.alt); im.alt = ''; }
      else if (im.hasAttribute('data-alt')) { im.alt = im.getAttribute('data-alt'); im.removeAttribute('data-alt'); }
    });
  }
  function undo() {
    quiet(false);
    root.classList.remove('is-ready', 'is-timing', 'is-paused', 'is-dragging');
    ['role', 'aria-roledescription', 'aria-label'].forEach(function (a) { root.removeAttribute(a); });
    list.style.perspective = '';
    items.forEach(function (li, k) {
      ['transform', 'visibility', 'opacity', 'filter', 'z-index', '--shade'].forEach(function (p) { li.style.removeProperty(p); });
      li.removeAttribute('aria-hidden');
      li.classList.remove('is-front', 'is-lit');
      links[k].removeAttribute('tabindex');
    });
  }

  try {
    root.setAttribute('role', 'group');
    root.setAttribute('aria-roledescription', 'carousel');
    root.setAttribute('aria-label', 'Shop by category');
    root.classList.add('is-ready');
    quiet(true);
    near(0);
    if (ui.play) ui.play.hidden = RM.matches;
    measure();
    setFront(0);
    items[0].classList.add('is-lit'); lit = 0;
    wire();
    schedule();
    root.ceReel = {
      next: function () { step(1); }, previous: function () { step(-1); },
      goTo: function (i) { goTo(mod(Math.round(i))); }, spin: function (k) { move(Math.round(target) + Math.round(k)); },
      get index() { return idx(target); }, get moving() { return mode !== 'rest'; }
    };
  } catch (err) {
    undo();
    if (W.console) W.console.warn('cat-reel: fell back to the grid', err);
  }
})();

;
/* home-middle.js: the Room's slow camera (V6, owner HOME-2). As the section passes, the shop's photo settles from a
   little closer (1.16x) to its resting size (1.08x) and drifts 30 px against the scroll. Nothing else moves; the labels on
   the photo keep their size (home-middle.css divides by the same scale). Off under reduced motion; without this file
   the photo simply sits at 1.08x. */
(function () {
  'use strict';
  var d = document, W = window;
  if (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  Array.prototype.forEach.call(d.querySelectorAll('[data-hm-room]'), function (root) {
    var cam = root.querySelector('.hm-room__cam');
    if (!cam) return;
    var IO = 'IntersectionObserver' in W, on = !IO, raf = 0;
    function upd() {
      raf = 0;
      var r = root.getBoundingClientRect(), vh = W.innerHeight || 1;
      var p = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
      cam.style.setProperty('--hm-s', (1.16 - 0.08 * p).toFixed(4));
      cam.style.setProperty('--hm-y', ((p - 0.5) * 60).toFixed(1) + 'px');
    }
    function req() { if (on && !raf) raf = requestAnimationFrame(upd); }
    if (IO) new IntersectionObserver(function (es) { on = es[es.length - 1].isIntersecting; req(); }, { rootMargin: '120px 0px' }).observe(root);
    W.addEventListener('scroll', req, { passive: true });
    W.addEventListener('resize', req);
    root.classList.add('is-live');
    req();
  });
})();

;
// insider-letter.js: the Insider Program band as a sealed letter (components/insider-letter.mjs).
// The page is written open. When this script runs, and the visitor has not asked for reduced motion, a band that is
// still out of view is folded away: the letter is tucked inside the envelope and the flap is shut. When about 45% of
// the band is in view the seal is pressed, the flap lifts, the letter rises out, travels to its place while the
// envelope settles to the left (above it on phones), and unfolds; the tulip emblem rises from the letterhead and a light
// crosses the paper. The envelope is a button that folds the letter away again and opens it again (the same timeline, played
// backwards). Focus entering the band before it has opened opens it at once. If anything is missing, the band stays open.
(function () {
  'use strict';
  var bands = document.querySelectorAll('[data-il]');
  if (!bands.length) return;
  var mq = function (q) { return window.matchMedia ? window.matchMedia(q) : { matches: false }; };
  var RM = mq('(prefers-reduced-motion: reduce)');
  var FINE = mq('(hover: hover) and (pointer: fine)');
  var CAN = typeof Element.prototype.animate === 'function' && 'IntersectionObserver' in window;
  var T = 2340; // the opening, in ms
  var BACK = 1.3; // the fold plays the opening backwards, this much faster
  var EASE = 'cubic-bezier(.16,1,.3,1)';

  for (var i = 0; i < bands.length; i++) {
    try { setup(bands[i]); } catch (e) { reopen(bands[i]); }
  }

  // something failed: leave the band as the page wrote it, open and readable
  function reopen(root) {
    root.classList.remove('il--closed', 'il--js');
    var l = root.querySelector('.il-letter');
    if (l) { l.inert = false; l.removeAttribute('aria-hidden'); }
  }

  function setup(root) {
    var q = function (s) { return root.querySelector(s); };
    var stage = q('.il-stage'), env = q('.il-env'), box = q('.il-env__box'), letter = q('.il-letter');
    var card = q('.il-card'), top = q('.il-panel--top'), bot = q('.il-panel--bot'), flap = q('.il-env__flap');
    var btn = q('.il-toggle'), label = q('.il-toggle__t') || q('.il-toggle__label'), seal = q('.il-seal'), ring = q('.il-seal__ring');
    var sheen = q('.il-sheen i'), glowL = q('.il-glow--letter');
    if (!stage || !env || !box || !letter || !card || !top || !bot || !flap || !btn) return;
    var glide = [q('.il-env__back'), q('.il-env__front'), flap, seal, btn, q('.il-glow--env')];
    var pop = { glow: q('.il-pop__glow'), mark: q('.il-pop__mark'), rule: q('.il-pop__rule') };

    var state = 'open'; // open | closed | opening | closing
    var anims = [];
    var token = 0;
    var opened = false; // the letter has been opened once (by the scroll, the button or focus)
    var pressing = false; // a pointer is pressing the button: its focus is not a keyboard visit

    root.classList.add('il--js');

    // the button says at once what it will do next; the letter is hidden from keyboards and screen readers only
    // while it is really tucked away in the envelope
    function aria(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (label) label.textContent = open ? 'Fold the letter' : 'Open the letter';
    }
    function tucked(yes) {
      letter.inert = yes;
      if (yes) letter.setAttribute('aria-hidden', 'true'); else letter.removeAttribute('aria-hidden');
    }

    // layout offsets inside the stage (transforms do not change them)
    function offs(el) {
      var x = 0, y = 0;
      while (el && el !== stage) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
      return el === stage ? { x: x, y: y } : null;
    }

    // where the folded letter sits in the envelope, how far it rises to clear the pocket, and where the closed
    // envelope waits (centred in the band on a wide screen; in its own place, above the letter, on a phone)
    function measure() {
      var lw = letter.offsetWidth, ht = top.offsetHeight, bw = box.offsetWidth, bh = box.offsetHeight;
      var lp = offs(letter), bp = offs(box), ep = offs(env);
      if (!lw || !ht || !bw || !bh || !lp || !bp || !ep) return null;
      var stacked = lp.y >= ep.y + env.offsetHeight - 2;
      var s = Math.min(0.78 * bw / lw, 0.6 * bh / ht);
      var tuck = 0.05 * bh;
      var rise = tuck + ht * s - 0.56 * bh * (1 - lw * s / bw) + 6;
      var ex = stacked ? 0 : stage.clientWidth / 2 - (bp.x + bw / 2);
      var ey = stacked ? 0 : stage.clientHeight / 2 - (bp.y + bh / 2);
      var high = bp.y + ey + tuck - rise; // the top of the risen letter
      if (high < -24) ey += -24 - high;
      return { s: s, rise: rise, ex: ex, ey: ey, dx: bp.x + bw / 2 + ex - (lp.x + lw / 2), dy: bp.y + ey + tuck - lp.y };
    }

    function setVars(g) {
      var st = root.style;
      st.setProperty('--il-s', g.s.toFixed(4));
      st.setProperty('--il-dx', g.dx.toFixed(1) + 'px');
      st.setProperty('--il-dy', g.dy.toFixed(1) + 'px');
      st.setProperty('--il-ex', g.ex.toFixed(1) + 'px');
      st.setProperty('--il-ey', g.ey.toFixed(1) + 'px');
    }

    // the whole opening as one timeline; every animation ends at T, so the set can also be played backwards
    function build(g) {
      var list = [];
      var add = function (el, kf, delay, dur, easing) {
        if (!el) return;
        list.push(el.animate(kf, { delay: delay, duration: dur, endDelay: T - delay - dur, fill: 'both', easing: easing || 'linear' }));
      };
      var px = function (n) { return n.toFixed(1) + 'px'; };
      var low = 'translateY(' + px(g.dy) + ') scale(' + g.s.toFixed(4) + ') rotate(0deg)';
      var up = 'translateY(' + px(g.dy - g.rise) + ') scale(' + g.s.toFixed(4) + ') rotate(-2.5deg)';
      var r = 360 / 980;
      // the seal is pressed and lifts as it lets go
      add(seal, [{ scale: '1' }, { scale: '.93', offset: 0.3 }, { scale: '1.07', offset: 0.65 }, { scale: '1' }], 0, 480, 'ease-in-out');
      add(ring, [{ opacity: 0 }, { opacity: 0.95, offset: 0.35 }, { opacity: 0 }], 40, 640, 'ease-out');
      // the flap lifts, and once it passes upright it falls behind the letter
      add(flap, [
        { transform: 'perspective(1100px) rotateX(0deg)', zIndex: 4, easing: 'cubic-bezier(.5,0,.85,.55)' },
        { transform: 'perspective(1100px) rotateX(90deg)', zIndex: 4, offset: 0.5 },
        { transform: 'perspective(1100px) rotateX(90deg)', zIndex: 0, offset: 0.5, easing: 'cubic-bezier(.15,.5,.35,1)' },
        { transform: 'perspective(1100px) rotateX(180deg)', zIndex: 0 }
      ], 200, 600);
      // the letter rises out of the pocket (behind its face), then travels to its place in front of everything
      add(letter, [
        { transform: low, zIndex: 2, easing: 'cubic-bezier(.3,0,.2,1)' },
        { transform: up, zIndex: 2, offset: r },
        { transform: up, zIndex: 7, offset: r, easing: 'cubic-bezier(.25,.6,.25,1)' },
        { transform: 'translateY(0px) scale(1) rotate(0deg)', zIndex: 7 }
      ], 700, 980);
      add(letter, [
        { translate: px(g.dx) + ' 0px' },
        { translate: px(g.dx) + ' 0px', offset: r, easing: 'cubic-bezier(.55,0,.2,1)' },
        { translate: '0px 0px' }
      ], 700, 980);
      // the envelope settles into its own place as the letter flies
      glide.forEach(function (el) {
        add(el, [{ translate: px(g.ex) + ' ' + px(g.ey) }, { translate: '0px 0px' }], 1060, 660, 'cubic-bezier(.55,0,.25,1)');
      });
      add(glowL, [{ opacity: 0.12 }, { opacity: 1 }], 1060, 900, 'ease-out');
      // the lower half unfolds towards the reader
      add(bot, [{ transform: 'translateZ(1px) rotateX(180deg)' }, { transform: 'translateZ(0px) rotateX(0deg)' }], 1520, 580, 'cubic-bezier(.45,0,.2,1)');
      // the letterhead comes up: the rule draws out, the light warms, then the emblem rises (uniform scale only:
      // the client's mark is never squashed or stretched)
      add(pop.rule, [{ opacity: 0, scale: '0 1' }, { opacity: 1, scale: '1 1' }], 1760, 380, EASE);
      add(pop.glow, [{ opacity: 0, scale: '.6' }, { opacity: 1, scale: '1' }], 1800, 380, EASE);
      add(pop.mark, [{ opacity: 0, translate: '0px 26%', scale: '.82' }, { opacity: 1, translate: '0px 0%', scale: '1' }], 1850, 420, 'cubic-bezier(.3,1.3,.5,1)');
      // one light crosses the paper as it settles
      add(sheen, [
        { opacity: 0, transform: 'translateX(0%) skewX(-16deg)' },
        { opacity: 1, offset: 0.3 },
        { opacity: 1, offset: 0.7 },
        { opacity: 0, transform: 'translateX(380%) skewX(-16deg)' }
      ], 1820, 520, 'cubic-bezier(.45,0,.3,1)');
      return list;
    }

    function stop() { anims.forEach(function (a) { a.cancel(); }); anims = []; }

    function settleOpen() {
      token++;
      root.classList.remove('il--closed');
      stop();
      state = 'open';
      aria(true);
      tucked(false);
    }

    function settleClosed() {
      token++;
      var g = measure();
      if (!g) { settleOpen(); return; }
      setVars(g);
      root.classList.add('il--closed');
      stop();
      state = 'closed';
      aria(false);
      tucked(true);
    }

    function watch(forward) {
      var t = ++token;
      Promise.all(anims.map(function (a) { return a.finished; })).then(function () {
        if (t !== token) return;
        if (forward) settleOpen(); else settleClosed();
      }, function () {});
    }

    function turn(forward) {
      anims.forEach(function (a) {
        a.playbackRate = forward ? 1 : -BACK;
        if (a.playState !== 'running') a.play();
      });
      state = forward ? 'opening' : 'closing';
      aria(forward);
      if (forward) tucked(false);
      watch(forward);
    }

    function open(now) {
      if (state === 'open') return;
      opened = true;
      if (now || RM.matches || !CAN) { settleOpen(); return; }
      if (state === 'closing') { turn(true); return; }
      if (state === 'opening') return;
      var g = measure();
      if (!g) { settleOpen(); return; }
      setVars(g);
      stop();
      anims = build(g);
      root.classList.remove('il--closed');
      state = 'opening';
      aria(true);
      tucked(false);
      watch(true);
    }

    function close() {
      if (state === 'closed') return;
      untilt();
      if (RM.matches || !CAN) { settleClosed(); return; }
      if (state === 'opening') { turn(false); return; }
      if (state === 'closing') return;
      var g = measure();
      if (!g) return;
      setVars(g);
      stop();
      anims = build(g);
      anims.forEach(function (a) { a.playbackRate = -BACK; a.currentTime = T; });
      state = 'closing';
      aria(false);
      watch(false);
    }

    btn.addEventListener('pointerdown', function () {
      pressing = true;
      setTimeout(function () { pressing = false; }, 800);
    });
    btn.addEventListener('click', function () {
      pressing = false;
      if (state === 'open' || state === 'opening') close(); else open(false);
    });

    // a keyboard (or assistive technology) visit before the letter has opened opens it at once
    root.addEventListener('focusin', function (e) {
      if (state === 'open' || pressing) return;
      if (state === 'closing' && letter.contains(e.target)) { open(true); return; } // caught on its way back in
      if (opened && state !== 'opening') return; // folded away on purpose: the button opens it
      if (e.target === btn) {
        var kb = true;
        try { kb = btn.matches(':focus-visible'); } catch (err) { kb = true; }
        if (!kb) return;
      }
      open(true);
    });

    // the card leans a little towards a mouse pointer; the pop-up layers sit at different depths
    var rx = 0, ry = 0, raf = 0;
    var tilt = function () {
      raf = 0;
      card.style.setProperty('--il-rx', rx.toFixed(2) + 'deg');
      card.style.setProperty('--il-ry', ry.toFixed(2) + 'deg');
    };
    function untilt() {
      rx = ry = 0;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      card.style.removeProperty('--il-rx');
      card.style.removeProperty('--il-ry');
    }
    if (FINE.matches) {
      root.addEventListener('pointermove', function (e) {
        if (state !== 'open' || e.pointerType !== 'mouse' || RM.matches) return;
        var r = letter.getBoundingClientRect();
        var x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2 + 240);
        var y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2 + 240);
        ry = Math.max(-1, Math.min(1, x)) * 5;
        rx = Math.max(-1, Math.min(1, y)) * -4;
        if (!raf) raf = requestAnimationFrame(tilt);
      });
      root.addEventListener('pointerleave', function () {
        rx = ry = 0;
        if (!raf) raf = requestAnimationFrame(tilt);
      });
    }

    // reduced motion, or no animation support: the band stays open and the button opens and folds it at once
    if (RM.matches || !CAN) return;

    // fold the letter away only while the band is out of view, so nobody sees it jump
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var rc = root.getBoundingClientRect();
    if (Math.min(rc.bottom, vh) - Math.max(rc.top, 0) > 60) return;
    var g0 = measure();
    if (!g0) return;
    setVars(g0);
    root.classList.add('il--closed');
    state = 'closed';
    aria(false);
    tucked(true);

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var h = window.innerHeight || document.documentElement.clientHeight;
        if (en.intersectionRatio < 0.45 && en.intersectionRect.height < h * 0.5) return;
        io.disconnect();
        if (!opened && state === 'closed') open(false);
      });
    }, { threshold: [0, 0.1, 0.2, 0.3, 0.45, 0.5, 0.6] });
    io.observe(root);

    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        if (state !== 'closed') return;
        var g = measure();
        if (g) setVars(g);
      }, 150);
    });

    if (RM.addEventListener) {
      RM.addEventListener('change', function () {
        if (!RM.matches) return;
        if (state === 'opening' || (state === 'closed' && !opened)) open(true);
        else if (state === 'closing') settleClosed();
      });
    }
  }
})();

;
/* our-story.js: the Our Story page as a scroll-through story. Markup: pages/our-story.mjs; styles: styles/components/our-story.css.
   Without this script, or under reduced motion, the chapters stay a calm stacked story. With it: the year marker and the
   progress rail follow the chapter on screen, the 1910 chapter swaps its drawing for its second beat, and browsers without
   scroll-driven animations get the beats through IntersectionObserver classes. One rAF-throttled scroll handler, idle while
   the story is off screen. Native scrolling throughout: nothing here captures the wheel or moves the page. */
(function () {
  'use strict';
  var d = document, W = window;
  var root = d.querySelector('[data-os]');
  if (!root || !('IntersectionObserver' in W) || !W.requestAnimationFrame) return;
  var RM = W.matchMedia ? W.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (RM && RM.matches) return;
  /* phones: the calm stacked story, like reduced motion (pinned scenes left the text readable only in short spells) */
  if (W.matchMedia && W.matchMedia('(max-width: 43.6875em)').matches) return;

  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  var chs = Array.prototype.slice.call(root.querySelectorAll('[data-os-ch]'));
  if (!chs.length) return;
  var SD = !!(W.CSS && W.CSS.supports && W.CSS.supports('animation-timeline: view()'));
  var yr = root.querySelector('[data-os-yr]');
  var ticks = Array.prototype.slice.call(root.querySelectorAll('[data-os-tick]'));
  var swaps = Array.prototype.slice.call(root.querySelectorAll('[data-os-swap]'));
  var tops = [], sw = [], swapTops = [], rootTop = 0, span = 1, vh = 1, cur = -1, ticking = false, near = true, rollT = 0;
  var hudBox = root.querySelector('.os-hud'), hudTag = root.querySelector('.os-hud__tag');
  /* V6: the chapter counter under the year marker, "01 / 06" (the opening is chapter 0 and carries no number). */
  var num = root.querySelector('[data-os-n]'), pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var PHONE = W.matchMedia ? W.matchMedia('(max-width: 43.6875em)') : null;

  var scrollY = function () { return W.pageYOffset || d.documentElement.scrollTop || 0; };

  /* A chapter takes over the year marker when its picture reaches the marker, so the marker never sits in the colours
     of the chapter going away. That moment follows each chapter's change (the keyframes in our-story.css): a wipe rises
     from the bottom, the sweep comes in from the right, the iris opens from its centre and a crossfade turns halfway.
     Without scroll-driven animations every chapter simply slides up, like a wipe. */
  function coverAt(k) {
    var c = chs[k], top = tops[k], vw = W.innerWidth || d.documentElement.clientWidth || 1, p;
    if (!hudBox || !hudTag) return top - vh * 0.5;
    var hb = hudBox.getBoundingClientRect(), tb = hudTag.getBoundingClientRect();
    var hx = tb.left + tb.width / 2, hy = tb.top - hb.top + tb.height / 2;
    if (!SD || c.classList.contains('os-ch--wipe')) return top - hy;
    if (c.classList.contains('os-ch--sweep')) p = 1 - hx / vw;
    else if (c.classList.contains('os-ch--iris')) {
      var ph = !!(PHONE && PHONE.matches), cx = vw * (ph ? 0.5 : 0.67), cy = vh * (ph ? 0.36 : 0.5);
      p = Math.sqrt((hx - cx) * (hx - cx) + (hy - cy) * (hy - cy)) / (Math.max(vw, vh) * (ph ? 0.72 : 0.78));
    } else p = 0.5;
    return top - vh + vh * Math.max(0, Math.min(1, p));
  }

  function measure() {
    var y = scrollY(), r = root.getBoundingClientRect();
    vh = W.innerHeight || d.documentElement.clientHeight || 1;
    rootTop = r.top + y;
    span = Math.max(1, r.height - vh);
    tops = chs.map(function (c) { return c.getBoundingClientRect().top + y; });
    sw = chs.map(function (c, k) { return k ? coverAt(k) : -Infinity; });
    /* On phones the drawings, the medallion and the numeral take the room left above the text, so each chapter
       carries the height of its tallest text block; a chapter with too little room left keeps only its text. */
    var hdr = d.querySelector('.hdr'), hh = hdr ? hdr.offsetHeight : 64;
    chs.forEach(function (c) {
      var h = 0;
      each(c.querySelectorAll('.os-beat__in'), function (b) { h = Math.max(h, b.offsetHeight); });
      c.style.setProperty('--os-txt', h + 'px');
      c.classList.toggle('is-tight', vh - hh - 164 - h < 100);
    });
    swapTops = swaps.map(function (s) { return s.getBoundingClientRect().top + y; });
    ticks.forEach(function (t) {
      var k = +t.getAttribute('data-os-tick');
      var at = sw[k] == null ? 0 : (sw[k] - rootTop) / span;
      t.style.top = (Math.max(0, Math.min(1, at)) * 100).toFixed(2) + '%';
    });
  }

  /* The year rolls: the old value lifts away, the new one rises in. */
  function setYear(v) {
    if (!yr || !v || yr.getAttribute('data-v') === v) return;
    yr.setAttribute('data-v', v);
    W.clearTimeout(rollT);
    if (!yr.textContent) { yr.textContent = v; return; }
    yr.classList.add('is-out');
    rollT = W.setTimeout(function () {
      yr.textContent = v;
      yr.classList.remove('is-out');
      yr.classList.add('is-pre');
      void yr.offsetWidth;
      yr.classList.remove('is-pre');
    }, 170);
  }

  function setChapter(k) {
    cur = k;
    var c = chs[k];
    root.setAttribute('data-k', String(k));
    root.setAttribute('data-tone', c.getAttribute('data-tone') || 'dark');
    setYear(c.getAttribute('data-yr') || '');
    if (num) num.textContent = k ? pad2(k) + ' / ' + pad2(chs.length - 1) : '';
    chs.forEach(function (x, i) { x.classList.toggle('is-on', i === k); });
    ticks.forEach(function (t) { t.classList.toggle('is-on', +t.getAttribute('data-os-tick') <= k); });
  }

  function update() {
    ticking = false;
    var y = scrollY(), k = 0, i;
    for (i = 0; i < sw.length; i++) if (sw[i] <= y) k = i;
    if (k !== cur) setChapter(k);
    for (i = 0; i < swaps.length; i++) {
      var ch = swaps[i].closest('[data-os-ch]');
      if (ch) ch.classList.toggle('is-b', swapTops[i] - vh * 0.6 <= y);
    }
    if (!SD) root.style.setProperty('--os-pr', Math.max(0, Math.min(1, (y - rootTop) / span)).toFixed(4));
  }
  function onScroll() { if (near && !ticking) { ticking = true; W.requestAnimationFrame(update); } }
  function onResize() { measure(); ticking = false; onScroll(); }

  /* Only while the story is on screen. */
  new IntersectionObserver(function (es) { near = es[0].isIntersecting; if (near) onScroll(); }, { rootMargin: '200px 0px' }).observe(root);

  /* Browsers without scroll-driven animations: a beat is shown while it holds a line three quarters down the screen,
     from just before its text arrives until it has risen a quarter of a screen past its resting place. The observed box
     is the beat itself, which never moves on its own, so showing and hiding cannot feed back into the observer.
     The closing beats stay once shown. */
  if (!SD) {
    root.classList.add('os--io');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var b = e.target;
        if (e.isIntersecting) b.classList.add('is-in');
        else if (!b.classList.contains('os-beat--stay')) b.classList.remove('is-in');
      });
    }, { rootMargin: '-75% 0px -25% 0px' });
    each(root.querySelectorAll('.os-beat'), function (el) { io.observe(el); });
  }

  root.classList.add('is-live');
  measure();
  update();
  W.addEventListener('scroll', onScroll, { passive: true });
  W.addEventListener('resize', onResize);
  W.addEventListener('load', onResize);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(onResize).catch(function () {});
  if ('ResizeObserver' in W) new ResizeObserver(function () { onResize(); }).observe(root);
})();

;
/* pages-shop.js: the category bar above the live menu (components/menu.mjs). Owner: SHOP.
   - the picker (below 1100 px) closes on a tap outside it, on Escape (focus back on its button), and when the
     window grows wide enough for the one-row bar
   - the bar is marked .is-stuck while it floats over the menu, for a slightly stronger glass and shadow
   Nothing here hides content; with scripts off the picker still opens and closes on its own (<details>). */
(function () {
  var d = document, W = window;
  var bar = d.querySelector('[data-sp-chips]'); if (!bar) return;
  var pick = bar.querySelector('[data-sp-pick]');
  if (pick) {
    d.addEventListener('click', function (e) { if (pick.open && !pick.contains(e.target)) pick.open = false; });
    d.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !pick.open) return;
      pick.open = false; var s = pick.querySelector('summary'); if (s) s.focus();
    });
    var wide = W.matchMedia('(min-width: 68.75em)');
    var shut = function () { if (wide.matches) pick.open = false; };
    if (wide.addEventListener) wide.addEventListener('change', shut); else if (wide.addListener) wide.addListener(shut);
  }
  var sec = bar.parentElement, tick = false;
  function stuck() {
    tick = false;
    var pad = parseFloat(getComputedStyle(sec).paddingTop) || 0;
    bar.classList.toggle('is-stuck', bar.getBoundingClientRect().top - sec.getBoundingClientRect().top > pad + 2);
  }
  W.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(stuck); } }, { passive: true });
  W.addEventListener('resize', stuck);
  stuck();
})();

;
/* pages-visit-learn.js: Visit, Contact, Consumer Ed, First Visit, FAQ and 404 (markup: src/pages/visit.mjs; classes vl-*).
   1. FAQ: an answer opens and closes with a short height animation. Without this file, and under reduced motion,
      the browser's own details/summary opens it at once; every answer is reachable either way.
   2. First Visit: hover, focus, a click or the arrow keys light a step, and the rail fills to it. When the steps are
      first seen they light 1 to 5 once (done in under 4 s) and stop; any hover, focus, touch or click ends that at once.
      No play-through under reduced motion.
   3. Consumer Ed and the FAQ: the "On this page" list and the group index mark the part being read.
   4. A soft light follows the pointer across the cards (fine pointers only, not under reduced motion).
   Nothing here hides content: without it every card, step and answer is on the page. */
(function () {
  'use strict';
  var d = document, W = window;
  var mm = function (q) { return W.matchMedia ? W.matchMedia(q) : { matches: false }; };
  var RM = mm('(prefers-reduced-motion: reduce)'), FINE = mm('(hover: hover) and (pointer: fine)');
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var IO = 'IntersectionObserver' in W;
  var EASE = 'cubic-bezier(.16,1,.3,1)';

  /* ---------- 1. FAQ accordion */
  $$('.vl-faq details.faq__item').forEach(function (dt) {
    var sum = dt.querySelector('summary'), panel = dt.querySelector('.faq__a'), anim = null;
    if (!sum || !panel || typeof panel.animate !== 'function') return;
    sum.addEventListener('click', function (e) {
      if (RM.matches) return;
      e.preventDefault();
      var from = dt.open ? panel.getBoundingClientRect().height : 0;
      var closing = dt.open && !dt.classList.contains('is-closing');
      if (anim) { anim.cancel(); anim = null; }
      if (closing) {
        dt.classList.add('is-closing');
        anim = panel.animate([{ height: from + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 260, easing: EASE });
        anim.onfinish = function () { anim = null; dt.open = false; dt.classList.remove('is-closing'); };
      } else {
        dt.classList.remove('is-closing');
        dt.open = true;
        var to = panel.getBoundingClientRect().height;
        anim = panel.animate([{ height: from + 'px', opacity: from ? 1 : 0 }, { height: to + 'px', opacity: 1 }], { duration: 320, easing: EASE });
        anim.onfinish = function () { anim = null; };
      }
    });
  });

  /* ---------- 2. First Visit steps */
  $$('[data-vl-steps]').forEach(function (list) {
    var items = $$('.vl-step', list), cur = -1, timer = 0, done = false;
    if (!items.length) return;
    function light(i) {
      if (i === cur) return;
      cur = i;
      list.classList.add('has-on');
      items.forEach(function (li, j) {
        li.classList.toggle('is-on', j === i);
        li.classList.toggle('is-past', j < i);
        var b = li.querySelector('.vl-step__btn');
        if (b) { if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }
      });
      list.style.setProperty('--vl-p', ((i + 1) / items.length * 100).toFixed(2) + '%');
    }
    function stop() { done = true; if (timer) { clearTimeout(timer); timer = 0; } }
    function play(i) { light(i); timer = i < items.length - 1 ? setTimeout(function () { play(i + 1); }, 760) : 0; }
    items.forEach(function (li, i) {
      var h = li.querySelector('h3');
      if (h && !h.querySelector('.vl-step__btn')) {
        var b = d.createElement('button');
        b.type = 'button';
        b.className = 'vl-step__btn';
        while (h.firstChild) b.appendChild(h.firstChild);
        h.appendChild(b);
        b.addEventListener('focus', function () { stop(); light(i); });
        b.addEventListener('click', function () { stop(); light(i); });
        b.addEventListener('keydown', function (e) {
          var k = e.key, n = (k === 'ArrowRight' || k === 'ArrowDown') ? 1 : (k === 'ArrowLeft' || k === 'ArrowUp') ? -1 : 0;
          if (!n) return;
          e.preventDefault();
          var t = items[(i + n + items.length) % items.length].querySelector('.vl-step__btn');
          if (t) t.focus();
        });
      }
      li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'touch') return; stop(); light(i); });
    });
    // a touch (or any press) anywhere on the steps ends the play-through too
    list.addEventListener('pointerdown', stop, { passive: true });
    list.classList.add('is-live');
    if (RM.matches || !IO) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; io.disconnect(); if (!done) { done = true; play(0); } });
    }, { threshold: 0.4 });
    io.observe(list);
  });

  /* ---------- 3. mark the part being read: Consumer Ed's "On this page", the FAQ's group index */
  /* the marked part is the last one whose top has passed 35% of the screen; above the first, none is marked */
  function spy(nav) {
    if (!nav) return;
    var items = [], cur = null, raf = 0;
    $$('a[href^="#"]', nav).forEach(function (a) { var id = a.getAttribute('href').slice(1), t = id && d.getElementById(id); if (t) items.push({ a: a, t: t }); });
    if (!items.length) return;
    function mark(it) {
      if (it === cur) return;
      cur = it;
      items.forEach(function (x) { var on = x === it; x.a.classList.toggle('is-on', on); if (on) x.a.setAttribute('aria-current', 'location'); else x.a.removeAttribute('aria-current'); });
    }
    function update() {
      raf = 0;
      var line = W.innerHeight * 0.35, hit = null;
      items.forEach(function (x) { if (x.t.getBoundingClientRect().top <= line) hit = x; });
      mark(hit);
    }
    function ask() { if (!raf) raf = W.requestAnimationFrame(update); }
    W.addEventListener('scroll', ask, { passive: true });
    W.addEventListener('resize', ask);
    update();
  }
  spy(d.querySelector('.vl-toc'));
  spy(d.querySelector('.vl-faq__index'));

  /* ---------- 4. the pointer light on cards */
  if (FINE.matches && !RM.matches) $$('.vl-glow').forEach(function (el) {
    var raf = 0, x = 0, y = 0;
    function apply() { raf = 0; el.style.setProperty('--vl-x', x + 'px'); el.style.setProperty('--vl-y', y + 'px'); }
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = el.getBoundingClientRect();
      x = Math.round(e.clientX - r.left); y = Math.round(e.clientY - r.top);
      if (!raf) raf = W.requestAnimationFrame(apply);
    });
  });
})();

;
/* pickup-steps.js: the order-ahead steps (V6, owner HOME-2).
   Home ([data-ps="steps"]): the steps scroll past a pinned photo of the counter. The step nearest the middle of the
   screen (lower on phones, under the pinned photo) is lit and the camera moves with it: wide, then the order screens,
   then in to the Pick-up here sign. A gold line fills as you go. A click, a tap or a key on a step brings it to the
   middle. Order Ahead: the line over the step cards draws in once, and the counter photo drifts a little with the scroll.
   Without this file every step and the photo are on the page; under reduced motion nothing pins and nothing moves. */
(function () {
  'use strict';
  var d = document, W = window;
  var none = { matches: false };
  var mm = function (q) { return W.matchMedia ? W.matchMedia(q) : none; };
  var RM = mm('(prefers-reduced-motion: reduce)'), NARROW = mm('(max-width: 899px)');
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var IO = 'IntersectionObserver' in W;
  var now = function () { return W.performance && performance.now ? performance.now() : Date.now(); };

  /* ---------- home: the scene */
  $$('[data-ps="steps"]').forEach(function (root) {
    var steps = $$('.hm-step', root), cam = root.querySelector('[data-ps-cam]'), stage = root.querySelector('.hm-steps__stage');
    if (steps.length < 2 || !cam || RM.matches) return;
    var chip = root.querySelector('.hm-cam__chip'), chipN = root.querySelector('[data-ps-chip-n]'), chipT = root.querySelector('[data-ps-chip-t]');
    var btns = steps.map(function (li) {
      var h = li.querySelector('.hm-step__h'), b = d.createElement('button');
      b.type = 'button'; b.className = 'hm-step__btn';
      if (h) { b.textContent = h.textContent; h.textContent = ''; h.appendChild(b); } else li.appendChild(b);
      return b;
    });
    var cur = -1, holdTo = 0, raf = 0, on = !IO;

    function select(i, quiet) {
      if (i === cur || i < 0 || i >= steps.length) return;
      cur = i;
      steps.forEach(function (li, k) { li.classList.toggle('is-active', k === i); li.classList.toggle('is-done', k < i); });
      btns.forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      cam.setAttribute('data-step', String(i + 1));
      if (chipN) chipN.textContent = (i < 9 ? '0' : '') + (i + 1);
      if (chipT) chipT.textContent = btns[i].textContent;
      if (chip && !quiet) { chip.classList.remove('is-swap'); void chip.offsetWidth; chip.classList.add('is-swap'); }
    }
    // the line the steps are measured against: the middle of the screen, or lower on phones (below the pinned photo)
    function line() { return W.innerHeight * (NARROW.matches ? 0.68 : 0.5); }
    var list = root.querySelector('.hm-steps__list'), nums = steps.map(function (li) { return li.querySelector('.hm-step__n') || li; }), ends = '';
    function measure() {
      raf = 0;
      // each dot sits level with its number: the gold line runs from the first dot to the last and fills up to the
      // measuring line; a step is lit once its number has reached that line (the first one until then)
      var y = line(), lr = list.getBoundingClientRect(), best = 0;
      var cs = nums.map(function (n) { var r = n.getBoundingClientRect(); return r.top + r.height / 2; });
      var a = cs[0], z = cs[cs.length - 1], e = (a - lr.top).toFixed(1) + '|' + (lr.bottom - z).toFixed(1);
      if (e !== ends) { ends = e; e = e.split('|'); list.style.setProperty('--t0', e[0] + 'px'); list.style.setProperty('--t1', e[1] + 'px'); }
      cs.forEach(function (c, k) { if (c <= y + 1) best = k; });
      root.style.setProperty('--hm-fill', Math.max(0, Math.min(1, (y - a) / Math.max(1, z - a))).toFixed(3));
      var rr = root.getBoundingClientRect(), vh = W.innerHeight || 1;
      root.style.setProperty('--hm-push', Math.max(0, Math.min(1, (vh - rr.top) / (rr.height + vh))).toFixed(3));
      if (stage) {
        if (NARROW.matches) { var st = stage.getBoundingClientRect(), top = parseFloat(W.getComputedStyle(stage).top) || 0; stage.classList.toggle('is-stuck', st.top <= top + 1 && rr.bottom > st.bottom + 2); }
        else stage.classList.remove('is-stuck');
      }
      if (now() < holdTo) return;
      select(best);
    }
    function req() { if (on && !raf) raf = requestAnimationFrame(measure); }
    // bring a step to the line; light it at once and let the scroll catch up
    function go(i) {
      select(i); holdTo = now() + 900;
      var r = steps[i].getBoundingClientRect(), dy = r.top + r.height / 2 - line();
      if (Math.abs(dy) > 4) W.scrollTo({ top: W.scrollY + dy, behavior: 'smooth' });
    }

    root.classList.add('is-live');
    select(0, true);
    steps.forEach(function (li, i) { li.addEventListener('click', function () { go(i); }); });
    btns.forEach(function (b, i) {
      b.addEventListener('focus', function () { var kb = false; try { kb = b.matches(':focus-visible'); } catch (e) { kb = true; } if (kb) go(i); });
    });
    list.addEventListener('keydown', function (e) {
      var k = e.key, i = btns.indexOf(d.activeElement), to = -1;
      if (i < 0) return;
      if (k === 'ArrowDown' || k === 'ArrowRight') to = Math.min(btns.length - 1, i + 1);
      else if (k === 'ArrowUp' || k === 'ArrowLeft') to = Math.max(0, i - 1);
      else if (k === 'Home') to = 0;
      else if (k === 'End') to = btns.length - 1;
      if (to < 0 || to === i) return;
      e.preventDefault(); btns[to].focus(); go(to);
    });

    if (IO) new IntersectionObserver(function (es) { on = es[es.length - 1].isIntersecting; req(); }, { rootMargin: '200px 0px' }).observe(root);
    W.addEventListener('scroll', req, { passive: true });
    W.addEventListener('resize', req);
    req();
  });

  /* ---------- Order Ahead: the line over the step cards draws in once */
  $$('[data-ps="cards"]').forEach(function (ol) {
    if (!IO || RM.matches) { ol.classList.add('is-on'); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { ol.classList.add('is-on'); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(ol);
  });

  /* ---------- Order Ahead: the counter photo drifts with the scroll (4% of its height at most) */
  $$('[data-ps="drift"]').forEach(function (fr) {
    if (RM.matches) return;
    var mv = fr.querySelector('.hm-cam__move'), on = !IO, raf = 0;
    if (!mv) return;
    function upd() {
      raf = 0; var r = fr.getBoundingClientRect(), vh = W.innerHeight || 1;
      var p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
      p = Math.max(-1, Math.min(1, p));
      mv.style.setProperty('--ps-dy', (-p * r.height * 0.04).toFixed(1) + 'px');
    }
    function req() { if (on && !raf) raf = requestAnimationFrame(upd); }
    if (IO) new IntersectionObserver(function (es) { on = es[0].isIntersecting; req(); }, { rootMargin: '120px 0px' }).observe(fr);
    W.addEventListener('scroll', req, { passive: true });
    W.addEventListener('resize', req);
    req();
  });
})();

;
/* reviews-carousel.js: the home "What reviewers mention" depth carousel (markup: components/reviews-carousel.mjs).
   Progressive: without this file the cards are a plain readable stack. It measures the cards, adds .is-ready and
   lays them on a 3D rail: the front card flat, the others receding to the right, darker and softer with distance.
   Drag or swipe, the arrows, the dots, ArrowLeft/ArrowRight, a click on a card behind, or a sideways trackpad swipe
   move it. Vertical page scrolling is never captured. No autoplay; under reduced motion every change is instant.
   The only animation loop runs during a move (about 650 ms) and stops when it lands. */
(function () {
  'use strict';
  var d = document, W = window;
  var roots = d.querySelectorAll('[data-dc]');
  if (!roots.length || typeof W.requestAnimationFrame !== 'function') return;
  var RM = W.matchMedia ? W.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var PERSPECTIVE = 1400; // keep in step with .dc.is-ready .dc__stage in reviews-carousel.css
  var DURATION = 650;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function mod(v, m) { return ((v % m) + m) % m; }

  /* the site's --ease, cubic-bezier(.16,1,.3,1), as a function of time */
  var ease = (function (x1, y1, x2, y2) {
    function f(t, p1, p2) { return (((1 - 3 * p2 + 3 * p1) * t + (3 * p2 - 6 * p1)) * t + 3 * p1) * t; }
    function df(t, p1, p2) { return 3 * (1 - 3 * p2 + 3 * p1) * t * t + 2 * (3 * p2 - 6 * p1) * t + 3 * p1; }
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      var t = x, i, e, s;
      for (i = 0; i < 8; i++) {
        e = f(t, x1, x2) - x; s = df(t, x1, x2);
        if (Math.abs(e) < 1e-6 || Math.abs(s) < 1e-6) break;
        t -= e / s;
      }
      if (!(t >= 0 && t <= 1) || Math.abs(f(t, x1, x2) - x) > 1e-4) {
        var lo = 0, hi = 1; t = x;
        for (i = 0; i < 40; i++) { e = f(t, x1, x2); if (Math.abs(e - x) < 1e-6) break; if (e < x) lo = t; else hi = t; t = (lo + hi) / 2; }
      }
      return f(t, y1, y2);
    };
  })(0.16, 1, 0.3, 1);

  Array.prototype.forEach.call(roots, function (root) {
    var stage = root.querySelector('[data-dc-stage]');
    var cards = Array.prototype.slice.call(root.querySelectorAll('[data-dc-card]'));
    var n = cards.length;
    if (!stage || n < 2) return;
    var dots = Array.prototype.slice.call(root.querySelectorAll('[data-dc-dot]'));
    var prevBtn = root.querySelector('[data-dc-prev]'), nextBtn = root.querySelector('[data-dc-next]');
    var live = root.querySelector('[data-dc-live]');
    var titles = cards.map(function (c) { var h = c.querySelector('h3'); return h ? h.textContent.replace(/\s+/g, ' ').trim() : ''; });
    var g = null;      // geometry for the current width
    var pos = 0;       // place on the rail: card i is at the front when pos is i (mod n)
    var active = 0;    // the card at, or on its way to, the front
    var raf = 0, tw = null, drag = null, wheel = null, wheelT = 0, noClick = false, started = false, lastW = -1;

    /* card width, where the front card sits, and a depth and spread that show the cards behind evenly */
    function geometry() {
      var w = stage.clientWidth;
      if (!w) return false;
      var narrow = w < 440, cw, peek, cx;
      if (!narrow) { var room = clamp(w * 0.13, 56, 118); cw = Math.min(430, w - 2 * room); peek = Math.min(118, (w - cw) / 2 - 6); cx = w / 2; }
      else { peek = clamp(w * 0.11, 24, 44); cw = w - peek - 6; cx = cw / 2 + 2; }
      cw = Math.round(cw);
      var left = Math.round(cx - cw / 2);
      cx = left + cw / 2;
      var T = clamp(peek / 6, 8, 20), r = T * Math.PI / 180, c = cw / 2, a = c * Math.cos(r), b = c * Math.sin(r);
      var p2 = Math.max(12, peek - 4);
      // the first card behind shows p2 / 2 past the front card's edge, the second p2
      var D = clamp(((PERSPECTIVE + b) * c - a * PERSPECTIVE) / p2, 40, 340);
      var S = (c + p2 / 2) * (PERSPECTIVE + D + b) / PERSPECTIVE - a;
      g = { w: w, cw: cw, T: T, D: D, S: S };
      root.classList.toggle('is-narrow', narrow);
      root.style.setProperty('--dc-cw', cw + 'px');
      root.style.setProperty('--dc-left', left + 'px');
      root.style.setProperty('--dc-cx', cx + 'px');
      return true;
    }
    /* every card takes the height of the tallest at this width */
    function fitHeight() {
      root.style.removeProperty('--dc-h');
      var h = 0;
      cards.forEach(function (el) { h = Math.max(h, el.offsetHeight); });
      if (h) root.style.setProperty('--dc-h', Math.ceil(h) + 'px');
    }
    function layout() {
      if (!g) return;
      var rm = RM.matches;
      for (var i = 0; i < n; i++) {
        var el = cards[i];
        var k = mod(i - pos, n);
        if (k >= n - 1) k -= n; // slots run from -1 (just left the front) to n - 1 (arriving at the back)
        var back = k > 0 ? k : 0;
        // the card leaving the front goes quickly, and out of focus, so two cards' copy never reads at once
        var op = clamp(k < 0 ? 1 + k * 2.2 : (k > n - 2 ? n - 1 - k : 1), 0, 1);
        if (op < 0.01) { // fully faded: parked, hidden, behind the front card, so it never pokes past the page edge
          el.style.transform = 'none'; el.style.opacity = '0'; el.style.filter = ''; el.style.zIndex = '0';
          el.style.visibility = 'hidden'; el.style.pointerEvents = 'none';
          continue;
        }
        var bright = 1 - Math.min(back, 3) * 0.08;
        var blur = rm ? 0 : (k < 0 ? Math.min(8, -k * 14) : Math.min(2.4, back * 1.1));
        var fx = back > 0.001 ? 'brightness(' + bright.toFixed(3) + ')' : '';
        if (blur > 0.05) fx += (fx ? ' ' : '') + 'blur(' + blur.toFixed(2) + 'px)';
        el.style.transform = Math.abs(k) < 1e-4 ? 'none' : 'translate3d(' + (g.S * k).toFixed(2) + 'px,0,' + (-g.D * k).toFixed(2) + 'px) rotateY(' + (g.T * clamp(k, 0, 1)).toFixed(3) + 'deg)';
        el.style.opacity = op < 0.999 ? op.toFixed(3) : '';
        el.style.filter = fx;
        el.style.zIndex = String(Math.round(100 - k * 10));
        el.style.visibility = '';
        el.style.pointerEvents = op < 0.3 ? 'none' : '';
        el.style.setProperty('--dc-t', clamp(back * 0.12, 0, 0.4).toFixed(3));
        el.style.setProperty('--dc-f', clamp(back, 0, 1).toFixed(3)); // copy fades behind; the counters stay, like index tabs
      }
    }
    function setActive(i, say) {
      var changed = i !== active;
      active = i;
      cards.forEach(function (el, j) {
        var on = j === i;
        el.classList.toggle('is-front', on);
        el.classList.toggle('is-back', !on);
        if (on) el.removeAttribute('aria-hidden'); else { el.setAttribute('aria-hidden', 'true'); el.classList.remove('is-new'); }
      });
      dots.forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      if (changed && say) {
        cards[i].classList.remove('is-new'); void cards[i].offsetWidth; cards[i].classList.add('is-new');
        if (live) live.textContent = (i + 1) + ' of ' + n + ': ' + titles[i];
      }
    }
    function stop() { if (raf) W.cancelAnimationFrame(raf); raf = 0; tw = null; }
    function settle() { pos = mod(Math.round(pos), n); layout(); root.classList.remove('is-moving'); }
    function step(now) {
      if (!tw) return;
      if (!tw.t0) tw.t0 = now;
      var t = clamp((now - tw.t0) / DURATION, 0, 1);
      pos = tw.from + (tw.to - tw.from) * ease(t);
      layout();
      if (t < 1) raf = W.requestAnimationFrame(step);
      else { raf = 0; tw = null; settle(); }
    }
    /* bring card `target` (any whole number, wrapped) to the front the short way round */
    function go(target) {
      if (!started) return;
      var i = mod(Math.round(target), n);
      var delta = mod(i - pos, n);
      if (delta > n / 2) delta -= n;
      setActive(i, true);
      stop();
      if (RM.matches || d.hidden || Math.abs(delta) < 1e-4) { pos += delta; settle(); return; }
      tw = { from: pos, to: pos + delta, t0: 0 };
      root.classList.add('is-moving');
      raf = W.requestAnimationFrame(step);
    }
    function refresh() {
      if (!geometry()) return;
      fitHeight();
      layout();
    }
    function start() {
      if (started || !stage.clientWidth) return;
      started = true;
      root.classList.add('is-ready');
      lastW = stage.clientWidth;
      refresh();
      setActive(0, false);
      if (!root.hasAttribute('tabindex')) root.tabIndex = 0;
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { go(active - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { go(active + 1); });
    dots.forEach(function (b, j) { b.addEventListener('click', function () { go(j); }); });

    root.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!by || !started) return;
      e.preventDefault();
      var onDot = dots.indexOf(d.activeElement) > -1;
      go(active + by);
      if (onDot && dots[active]) dots[active].focus();
    });

    /* a card behind comes forward when clicked (not at the end of a drag) */
    stage.addEventListener('click', function (e) {
      if (noClick) { noClick = false; return; }
      var el = e.target && e.target.closest ? e.target.closest('[data-dc-card]') : null;
      var i = cards.indexOf(el);
      if (i > -1 && i !== active) go(i);
    });

    /* drag or swipe sideways; a mostly vertical gesture is left to the page */
    function stepPx() { return Math.max(60, g.cw * 0.6); }
    stage.addEventListener('pointerdown', function (e) {
      if (!started || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, p: pos, lx: e.clientX, lt: e.timeStamp, v: 0, on: false };
    });
    stage.addEventListener('pointermove', function (e) {
      var dr = drag;
      if (!dr || e.pointerId !== dr.id) return;
      var dx = e.clientX - dr.x;
      if (!dr.on) {
        var dy = e.clientY - dr.y;
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
        dr.on = true; stop(); dr.p = pos; dr.x = e.clientX; dx = 0;
        root.classList.add('is-moving'); stage.classList.add('is-drag');
        try { stage.setPointerCapture(e.pointerId); } catch (err) { /* not capturable: the drag still works inside the stage */ }
      }
      var dt = e.timeStamp - dr.lt;
      if (dt > 0) dr.v = 0.75 * ((e.clientX - dr.lx) / dt) + 0.25 * dr.v;
      dr.lx = e.clientX; dr.lt = e.timeStamp;
      pos = dr.p - dx / stepPx();
      layout();
    });
    function endDrag(e) {
      var dr = drag;
      if (!dr || (e && e.pointerId !== dr.id)) return;
      drag = null;
      stage.classList.remove('is-drag');
      if (!dr.on) return;
      noClick = true; W.setTimeout(function () { noClick = false; }, 80);
      var v = e && e.timeStamp - dr.lt > 90 ? 0 : dr.v; // a pause before letting go is not a flick
      go(clamp(pos - v * 180 / stepPx(), pos - 1, pos + 1));
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    /* a sideways trackpad swipe moves one card; vertical wheel movement is never taken from the page */
    stage.addEventListener('wheel', function (e) {
      if (!started) return;
      var dx = e.deltaX, dy = e.deltaY;
      if (e.deltaMode === 1) { dx *= 16; dy *= 16; }
      if (!(Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 1)) return;
      e.preventDefault();
      if (!wheel) { stop(); wheel = { p: pos, base: Math.round(pos), acc: 0 }; root.classList.add('is-moving'); }
      wheel.acc += dx;
      pos = wheel.p + clamp(wheel.acc / (g.cw * 0.9), -1, 1);
      layout();
      W.clearTimeout(wheelT);
      wheelT = W.setTimeout(function () {
        var w = wheel; wheel = null;
        if (!w) return;
        var moved = pos - w.p;
        go(Math.abs(moved) > 0.18 ? w.base + (moved > 0 ? 1 : -1) : w.base);
      }, 140);
    }, { passive: false });

    /* re-measure when the width changes or the web fonts arrive; follow the reduced-motion setting live */
    function onResize() {
      var w = stage.clientWidth;
      if (!started) { start(); return; }
      if (w && w !== lastW) { lastW = w; refresh(); }
    }
    if ('ResizeObserver' in W) new W.ResizeObserver(onResize).observe(root);
    else W.addEventListener('resize', onResize);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { if (started) { fitHeight(); layout(); } });
    if (RM.addEventListener) RM.addEventListener('change', function () { if (started) layout(); });
    start();
  });
})();

;
/* seal-glare: starts the light sweep over the seal ([data-glare]) from the side the pointer came in.
   Mouse and trackpad only; nothing under reduced motion. The look lives in styles/components/seal-glare.css. */
(function () {
  'use strict';
  var els = document.querySelectorAll('[data-glare]');
  if (!els.length || !window.matchMedia) return;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  Array.prototype.forEach.call(els, function (el) {
    el.addEventListener('pointerenter', function (e) {
      if (!fine.matches || rm.matches || e.pointerType === 'touch') return;
      var r = el.getBoundingClientRect();
      var fromTopLeft = (e.clientX - r.left) / r.width + (e.clientY - r.top) / r.height < 1;
      el.style.setProperty('--glare-from', fromTopLeft ? '100% 100%' : '0% 0%');
      el.style.setProperty('--glare-to', fromTopLeft ? '0% 0%' : '100% 100%');
      el.classList.remove('is-glaring');
      void el.offsetWidth; // restart the sweep
      el.classList.add('is-glaring');
    });
    el.addEventListener('animationend', function (e) { if (e.animationName === 'seal-glare') el.classList.remove('is-glaring'); });
  });
})();
