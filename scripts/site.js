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
  /* the Shop menu's category thumbnails load the first time that menu opens (hover, focus or the chevron), not with the page */
  items.forEach(function (it) {
    if (!$('img[data-src]', it)) return;
    var go = function () {
      it.removeEventListener('pointerenter', go); it.removeEventListener('focusin', go);
      $$('img[data-src]', it).forEach(function (im) { im.addEventListener('load', function () { im.classList.add('is-in'); }, { once: true }); im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); });
    };
    it.addEventListener('pointerenter', go); it.addEventListener('focusin', go);
  });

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

  /* ---------- 21+ gate, the splash: the tulip switches on like the sign; remembered for 30 days */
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
    // --bottom-stack: the strip the bar takes at the foot of the screen (the gap under it plus its height), so whatever
    // must stay clear of it (the walk-in's skip, captions and tools) can stand above it
    H.style.setProperty('--bottom-stack', on && !bar.classList.contains('is-off') ? Math.round((parseFloat(getComputedStyle(bar).bottom) || 0) + bar.offsetHeight) + 'px' : '0px');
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
  var OWN = '[data-rv],[data-cinch],[data-count],[data-calm],[data-depth],[data-tilt],[data-reel],[data-menu],[data-map],[data-glare],[data-marquee],' + SKIP;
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
    var to = parseFloat(el.getAttribute('data-count')), dec = +(el.getAttribute('data-dec') || 0), suf = el.getAttribute('data-suffix') || '', t0 = null, dur = 400; /* owner rule: reveals finish within 400ms; the numbers are facts */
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
/* 00-fx.js: V2 "Golden Hour" effects kit (CHROME). Runs right after site.js in the bundle. docs/v2-direction.md.
   - header: hides on the way down, returns on the way up (never while its menu, focus or the drawer is in use)
   - buttons: a soft light follows the pointer; gold buttons and any [data-magnetic] element lean toward it (6 px at most)
   - [data-lamp]: the pendant-lamp spotlight, a warm pool that follows the pointer with easing and fades out when it
     leaves; on touch, and under reduced motion, it rests at 50% 30% (CSS default)
   - [data-par="-0.12"]: scroll parallax, translateY = distance from the viewport centre x factor (-0.25 to 0.25),
     only while in view (IntersectionObserver + one rAF scroll loop)
   - [data-glow] (older sections): a faint warm light follows the pointer
   - [data-unveil] media: open from a soft inset when they come into view (400 ms); on screen at load = shown at once
   Fine pointers only for the pointer effects; under reduced motion nothing moves and nothing is hidden. */
(function () {
  var W = window, d = document, H = d.documentElement;
  var RM = W.matchMedia('(prefers-reduced-motion: reduce)'), FINE = W.matchMedia('(hover: hover) and (pointer: fine)');
  var each = function (s, f) { Array.prototype.forEach.call(d.querySelectorAll(s), f); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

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

  /* ---------- buttons and [data-magnetic]: light under the pointer, gold ones and magnetic ones lean in */
  if (FINE.matches && !RM.matches) {
    var cur = null, px = 0, py = 0, raf = 0;
    var paint = function () {
      raf = 0; if (!cur) return;
      var r = cur.getBoundingClientRect(), x = px - r.left, y = py - r.top;
      cur.style.setProperty('--bx', x.toFixed(0) + 'px'); cur.style.setProperty('--by', y.toFixed(0) + 'px');
      if (cur.hasAttribute('data-magnetic') || cur.classList.contains('btn--gold')) {
        var mx = clamp((x - r.width / 2) * 0.1, -6, 6), my = clamp((y - r.height / 2) * 0.18, -4, 4);
        cur.style.setProperty('--mgx', mx.toFixed(1) + 'px'); cur.style.setProperty('--mgy', my.toFixed(1) + 'px');
      }
    };
    var rest = function (b) { b.style.setProperty('--mgx', '0px'); b.style.setProperty('--mgy', '0px'); };
    d.addEventListener('pointermove', function (e) {
      var b = e.target.closest ? e.target.closest('.btn,[data-magnetic]') : null;
      if (cur && cur !== b) { rest(cur); }
      cur = b; if (!b) return;
      px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    d.addEventListener('pointerleave', function () { if (cur) rest(cur); cur = null; });
    W.addEventListener('blur', function () { if (cur) rest(cur); cur = null; });
  }

  /* ---------- [data-lamp]: the pendant-lamp spotlight */
  var lamps = Array.prototype.slice.call(d.querySelectorAll('[data-lamp]'));
  if (lamps.length) {
    if (!FINE.matches || RM.matches) lamps.forEach(function (s) { s.classList.add('is-lamp'); });
    else {
      var on = null, tx = 0, ty = 0, cx = 0, cy = 0, lr = 0;
      var loop = function () {
        lr = 0; if (!on) return;
        cx += (tx - cx) * 0.14; cy += (ty - cy) * 0.14;
        on.style.setProperty('--lx', cx.toFixed(1) + 'px'); on.style.setProperty('--ly', cy.toFixed(1) + 'px');
        if (Math.abs(tx - cx) > 0.4 || Math.abs(ty - cy) > 0.4) lr = requestAnimationFrame(loop);
      };
      lamps.forEach(function (s) {
        s.addEventListener('pointerenter', function (e) {
          var r = s.getBoundingClientRect(); on = s;
          tx = cx = e.clientX - r.left; ty = cy = e.clientY - r.top;
          s.style.setProperty('--lx', cx.toFixed(1) + 'px'); s.style.setProperty('--ly', cy.toFixed(1) + 'px');
          s.classList.add('is-lamp');
        });
        s.addEventListener('pointermove', function (e) {
          var r = s.getBoundingClientRect(); on = s; tx = e.clientX - r.left; ty = e.clientY - r.top;
          if (!lr) lr = requestAnimationFrame(loop);
        }, { passive: true });
        s.addEventListener('pointerleave', function () { s.classList.remove('is-lamp'); if (on === s) on = null; });
      });
    }
  }

  /* ---------- [data-par]: scroll parallax, only while in view */
  var pars = RM.matches ? [] : Array.prototype.slice.call(d.querySelectorAll('[data-par]'));
  if (pars.length && 'IntersectionObserver' in W) {
    var live = [], pt = false;
    var step = function () {
      pt = false; var vh = W.innerHeight;
      live.forEach(function (el) {
        var f = clamp(parseFloat(el.getAttribute('data-par')) || 0, -0.25, 0.25), r = el.getBoundingClientRect();
        // the element's own translate is part of r: take it back out so the motion does not feed on itself
        var cur0 = parseFloat(el.getAttribute('data-par-y') || '0');
        // translateY = distance of the element's centre from the viewport centre x factor (negative factors lag behind
        // the scroll like a far plane, positive ones run ahead like a near one)
        var mid = r.top - cur0 + r.height / 2 - vh / 2, y = mid * f;
        el.setAttribute('data-par-y', y.toFixed(1));
        el.style.translate = '0 ' + y.toFixed(1) + 'px';
      });
    };
    var pio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var i = live.indexOf(e.target); if (e.isIntersecting && i < 0) live.push(e.target); else if (!e.isIntersecting && i >= 0) live.splice(i, 1); });
      if (!pt) { pt = true; requestAnimationFrame(step); }
    }, { rootMargin: '20% 0px 20% 0px' });
    pars.forEach(function (el) { pio.observe(el); });
    W.addEventListener('scroll', function () { if (!pt && live.length) { pt = true; requestAnimationFrame(step); } }, { passive: true });
    W.addEventListener('resize', function () { if (!pt && live.length) { pt = true; requestAnimationFrame(step); } });
  }

  /* ---------- [data-glow]: a warm light follows the pointer across a section (older markup) */
  if (FINE.matches && !RM.matches) each('[data-glow]', function (s) {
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
/* 01-alive.js: the site-wide "alive" layer (V2 Golden Hour, docs/v2-direction.md). Runs after 00-fx.js in the bundle;
   its styles are in styles/components/alive.css (every class here starts with al-).
   - reading progress: a gold hairline fills left to right along the header's bottom edge, and along the top of the
     screen while the header is hidden (00-fx.js hides it on the way down)
   - back to top: a round navy plate with a gold ring that fills with the page. It waits until the first screen (on the
     home page, the walk-in) is behind, stands beside the quick-actions bar while the bar is up (above it where the
     centred bar leaves no room on the right), steps aside while the footer's legal text passes under it, and hands
     focus to the skip target once the page is back at the top
   - [data-marquee]: runs faster while the page scrolls down and backwards while it scrolls up, then eases back to its own
     pace (Web Animations playbackRate on the existing CSS animation; left alone while .is-paused or .is-held)
   - [data-lit]: the words of a statement light up in reading order as it passes through the middle of the screen
   - the footer: "Worth finding." switches on letter by letter like the sign, and the gold tulip above it gets a halo
   - a gold glint runs once along the top edge of each dark band as it arrives
   One requestAnimationFrame loop drives all of it, woken by passive scroll listeners. Every position is measured on load,
   resize, font load and size changes, never while scrolling; IntersectionObserver keeps off-screen work out; nothing runs
   in a hidden tab. Only transforms and opacity change (through CSS variables). Without this script, and under reduced
   motion, every word and letter is lit and nothing moves. */
(function () {
  'use strict';
  var W = window, d = document, H = d.documentElement, B = d.body;
  if (!B || !W.requestAnimationFrame || !W.matchMedia) return;
  var RM = W.matchMedia('(prefers-reduced-motion: reduce)');
  var IO = 'IntersectionObserver' in W;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  // frame-rate independent easing toward a target (tau in ms)
  var ease = function (cur, to, dt, tau) { return cur + (to - cur) * (1 - Math.exp(-dt / tau)); };
  var still = RM.matches; // decided once: under reduced motion nothing is split and nothing moves

  var hdr = $('[data-hdr]'), bar = $('[data-bar]'), ftr = $('.ftr'), hero = $('[data-hero]');
  var sy = W.scrollY, lastSy = sy, vh = W.innerHeight, vw = H.clientWidth, maxS = 0, raf = 0, lastT = 0, need = true;

  /* ---------- 1. reading progress: decorative, placed right after the header so CSS can follow its hidden state */
  var prog = d.createElement('div');
  prog.className = 'al-prog' + (hdr ? '' : ' al-prog--top');
  prog.setAttribute('aria-hidden', 'true');
  prog.innerHTML = '<span class="al-prog__fill"></span><span class="al-prog__run"><span class="al-prog__head"></span></span>';
  if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(prog, hdr.nextSibling); else B.insertBefore(prog, B.firstChild);

  /* ---------- 2. back to top: after the footer in the tab order, before the quick-actions bar */
  var btt = d.createElement('button');
  btt.type = 'button';
  btt.className = 'al-top';
  btt.setAttribute('aria-label', 'Back to top');
  btt.innerHTML = '<span class="al-top__ring" aria-hidden="true"><span class="al-top__h al-top__h--r"><span></span></span><span class="al-top__h al-top__h--l"><span></span></span></span>' +
    '<svg class="al-top__ic" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5.6M6 11.4l6-6 6 6"/></svg>';
  if (ftr && ftr.parentNode) ftr.parentNode.insertBefore(btt, ftr.nextSibling); else B.appendChild(btt);
  var bttOn = false, bttLift = -1, bttB = 16, bttR = 16, bttS = 44, barRest = 0, barMid = 0, barRight = 0, legal = null, showAt = 0, going = 0;
  var barUp = function () { return !!bar && bar.classList.contains('is-on') && !bar.classList.contains('is-off'); };
  // the page is back at the top: focus goes where the skip link points (#main), without another scroll
  function arrive() {
    going = 0;
    var s = $('.skip'), id = s && s.hash ? decodeURIComponent(s.hash.slice(1)) : 'main', t = d.getElementById(id) || $('main');
    if (!t) return;
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); }
  }
  btt.addEventListener('click', function () {
    var smooth = !RM.matches;
    try { W.scrollTo({ top: 0, left: 0, behavior: smooth ? 'smooth' : 'auto' }); } catch (e) { W.scrollTo(0, 0); }
    if (!smooth || W.scrollY <= 1) arrive(); else { going = Date.now(); wake(); }
  });
  if (bar && 'MutationObserver' in W) new MutationObserver(wake).observe(bar, { attributes: true, attributeFilter: ['class'] });

  /* ---------- 3. marquees that answer the scroll */
  var mqs = still ? [] : $$('[data-marquee]').map(function (el) { return { el: el, an: null, vis: !IO, rate: 1 }; });
  var vel = 0, rate = 1;
  // the looping CSS animations inside (the track), found once and again if the browser replaced them
  function anims(m) {
    if (!m.an) {
      m.an = [];
      try {
        (m.el.getAnimations ? m.el.getAnimations({ subtree: true }) : []).forEach(function (a) {
          var t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
          if (t && t.iterations === Infinity && t.duration > 0) m.an.push(a);
        });
      } catch (e) { m.an = []; }
    }
    return m.an;
  }
  var held = function (m) { return m.el.classList.contains('is-paused') || m.el.classList.contains('is-held'); };
  function setRate(m, r) {
    var lost = false;
    anims(m).forEach(function (a) {
      if (a.playState === 'idle') { lost = true; return; }
      if (r < 0) {
        // running backwards: keep a few whole loops of room before the start so it never runs out (whole loops, so the
        // band does not jump)
        var tm = a.effect.getComputedTiming().duration, ct = a.currentTime, del = a.effect.getTiming().delay || 0;
        if (typeof ct === 'number' && ct >= del && ct < del + tm * 4) a.currentTime = ct + tm * 8;
      }
      if (Math.abs(a.playbackRate - r) > 0.001) a.playbackRate = r;
    });
    if (lost) m.an = null;
  }
  function calmAll() { vel = 0; rate = 1; mqs.forEach(function (m) { if (m.rate !== 1) { m.rate = 1; setRate(m, 1); } }); }

  /* ---------- 4. [data-lit]: words in their own spans, at runtime only. No aria-hidden and no copy: the paragraph
     still reads as one ordinary text. */
  function words(el) {
    var tw = d.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n = 0, t;
    while ((t = tw.nextNode())) nodes.push(t);
    nodes.forEach(function (tn) {
      var p = tn.parentNode;
      if (!p || (p.closest && p.closest('.sr-only,[aria-hidden="true"],script,style'))) return;
      var frag = d.createDocumentFragment(), any = false;
      tn.nodeValue.split(/(\s+)/).forEach(function (s) {
        if (!s) return;
        if (/^\s+$/.test(s)) { frag.appendChild(d.createTextNode(s)); return; }
        var w = d.createElement('span'); w.className = 'al-w'; w.style.setProperty('--i', n++); w.textContent = s;
        frag.appendChild(w); any = true;
      });
      if (any) p.replaceChild(frag, tn);
    });
    return n;
  }
  var lits = still ? [] : $$('[data-lit]').map(function (el) {
    var n = words(el);
    el.style.setProperty('--n', n);
    el.classList.add('al-lit');
    return { el: el, vis: !IO, s0: 0, s1: 1, cur: -1, set: -1, v: '--lp' };
  }).filter(function (o) { return +o.el.style.getPropertyValue('--n') > 0; });

  /* ---------- 5. the footer's line switches on like the sign: the letters are aria-hidden, one sr-only copy reads */
  var line = ftr && $('.ftr__line', ftr), mark = line && line.parentNode, foot = null;
  if (line && mark && !still && /\S/.test(line.textContent)) {
    var said = line.textContent.replace(/\s+/g, ' ').trim(), sign = d.createElement('span'), k = 0, tw2, tn2, list = [];
    sign.className = 'al-sign';
    sign.setAttribute('aria-hidden', 'true');
    while (line.firstChild) sign.appendChild(line.firstChild);
    tw2 = d.createTreeWalker(sign, NodeFilter.SHOW_TEXT, null);
    while ((tn2 = tw2.nextNode())) list.push(tn2);
    list.forEach(function (tn) {
      var frag = d.createDocumentFragment();
      tn.nodeValue.split(/(\s+)/).forEach(function (s) {
        if (!s) return;
        if (/^\s+$/.test(s)) { frag.appendChild(d.createTextNode(s)); return; }
        var wd = d.createElement('span'); wd.className = 'al-wd';
        Array.from(s).forEach(function (ch) {
          var l = d.createElement('span'); l.className = 'al-l'; l.setAttribute('data-c', ch); l.style.setProperty('--i', k++); l.textContent = ch;
          wd.appendChild(l);
        });
        frag.appendChild(wd);
      });
      tn.parentNode.replaceChild(frag, tn);
    });
    var sr = d.createElement('span'); sr.className = 'sr-only'; sr.textContent = said;
    line.appendChild(sr); line.appendChild(sign);
    line.style.setProperty('--n', k);
    line.classList.add('al-on');
    foot = { el: mark, vis: !IO, s0: 0, s1: 1, cur: -1, set: -1, v: '--al-f' };
  }
  var scrubs = foot ? lits.concat([foot]) : lits;

  /* ---------- 6. a glint along the top edge of each dark band, once, as it arrives (skipped when on screen at load) */
  function darkBand(el) {
    var cs = getComputedStyle(el);
    if (cs.position === 'static' || cs.display === 'none') return false;
    var cols = (cs.backgroundColor + ' ' + cs.backgroundImage).match(/rgba?\([^)]*\)/g) || [], dark = 0, light = 0;
    cols.forEach(function (c) {
      var v = c.replace(/[^\d.,]/g, '').split(',').map(Number);
      if (v.length > 3 && v[3] < 0.9) return; // see-through layers do not decide the ground
      if ((0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255 < 0.22) dark++; else light++;
    });
    return dark > 0 && light === 0;
  }
  if (!still && IO) {
    var main = $('main'), bands = [];
    if (main) Array.prototype.forEach.call(main.children, function (c) {
      // top-level grounds only; a plain wrapper (no ground of its own) hands over to its children
      if (darkBand(c)) { bands.push(c); return; }
      var cs = getComputedStyle(c);
      if (cs.backgroundImage === 'none' && /^(transparent|rgba\(0, 0, 0, 0\))$/.test(cs.backgroundColor)) Array.prototype.forEach.call(c.children, function (g) { if (darkBand(g)) bands.push(g); });
    });
    if (ftr && darkBand(ftr)) bands.push(ftr);
    bands = bands.filter(function (b) { return b !== hero && !b.matches('.phead,[data-hero]') && b.offsetWidth >= vw - 2; });
    if (bands.length) {
      var seen = [];
      var sio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var b = e.target, first = seen.indexOf(b) < 0;
          if (first) seen.push(b);
          if (!e.isIntersecting) return;
          sio.unobserve(b);
          if (first || e.boundingClientRect.top < 0) return; // on screen at load, or met from below: nothing arrives
          var g = d.createElement('span'); g.className = 'al-sweep'; g.setAttribute('aria-hidden', 'true');
          g.addEventListener('animationend', function () { if (g.parentNode) g.parentNode.removeChild(g); });
          b.insertBefore(g, b.firstChild);
          W.requestAnimationFrame(function () { g.classList.add('is-on'); });
        });
      }, { rootMargin: '0px 0px -14% 0px' });
      bands.forEach(function (b) { sio.observe(b); });
    }
  }

  /* ---------- in view: only what is on (or near) the screen does any work */
  if (IO) {
    var tracked = mqs.concat(scrubs);
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        tracked.forEach(function (o) {
          if (o.el !== e.target) return;
          o.vis = e.isIntersecting;
          if (!o.vis && o.rate !== undefined && o.rate !== 1) { o.rate = 1; setRate(o, 1); }
        });
      });
      wake();
    }, { rootMargin: '25% 0px 25% 0px' });
    tracked.forEach(function (o) { vio.observe(o.el); });
  }

  /* ---------- measure: the only place that reads layout */
  function measure() {
    need = false;
    sy = W.scrollY; vh = W.innerHeight; vw = H.clientWidth;
    maxS = Math.max(0, H.scrollHeight - vh);
    var heroEnd = hero ? hero.getBoundingClientRect().bottom + sy : 0;
    // after the first screen; on the home page, once the walk-in has mostly scrolled away (its own controls sit there)
    showAt = Math.max(vh * 0.9, heroEnd - vh * 0.6);
    var bs = getComputedStyle(btt);
    bttB = parseFloat(bs.bottom) || 16; bttR = parseFloat(bs.right) || 16; bttS = btt.offsetHeight || 44;
    if (bar) {
      var bb = parseFloat(getComputedStyle(bar).bottom) || 0;
      barRest = bb + bar.offsetHeight; barMid = bb + bar.offsetHeight / 2; barRight = bar.getBoundingClientRect().right;
    }
    var lg = ftr && $('.ftr__legal', ftr), r;
    if (lg) { r = lg.getBoundingClientRect(); legal = { t: r.top + sy, b: r.bottom + sy, l: r.left, r: r.right }; } else legal = null;
    lits.forEach(function (o) {
      r = o.el.getBoundingClientRect();
      var top = r.top + sy;
      // dim while the statement is below three quarters of the screen, lit once its last line has passed 40%
      o.s0 = top - vh * 0.75; o.s1 = top + r.height - vh * 0.4;
    });
    if (foot) {
      r = line.getBoundingClientRect();
      // the sign switches on as the line rises from the foot of the screen to its middle
      foot.s0 = r.top + sy - vh * 0.98; foot.s1 = r.top + sy - vh * 0.5;
    }
    scrubs.forEach(function (o) {
      if (o.s1 > maxS) o.s1 = maxS; // the page ends first: lit by the bottom of the page
      if (o.s0 > o.s1 - 80) o.s0 = o.s1 - 80;
    });
  }

  /* ---------- the one loop */
  var pCur = 0, pSet = -1;
  function step(t, now) {
    raf = 0;
    if (d.hidden && !now) return;
    if (need) measure();
    var dt = now || !lastT ? 16.7 : clamp(t - lastT, 1, 64), more = false, i, o, v;
    lastT = now ? 0 : t;

    // 1 + 2: the line and the ring share one number
    var p = maxS > 1 ? clamp(sy / maxS, 0, 1) : 0;
    pCur = now || RM.matches ? p : ease(pCur, p, dt, 60);
    if (Math.abs(pCur - p) < 0.0005) pCur = p; else more = true;
    if (now || Math.abs(pCur - pSet) > 0.0002) { pSet = pCur; v = pCur.toFixed(4); prog.style.setProperty('--al-p', v); btt.style.setProperty('--al-p', v); }

    // 2: beside the bar while it is up and leaves room on the right (level with its middle), above it otherwise; never
    // over the legal text, never before the first screen is behind
    var lift = !barUp() ? 0 : barRight < vw - bttR - bttS - 12 ? Math.max(0, Math.round(barMid - bttB - bttS / 2))
      : Math.max(0, Math.round(barRest + 12 - bttB));
    if (lift !== bttLift) { bttLift = lift; btt.style.setProperty('--al-lift', lift + 'px'); }
    var bTop = vh - bttB - bttS - lift, bBot = vh - bttB - lift, bL = vw - bttR - bttS, bR = vw - bttR;
    var overLegal = !!legal && bL < legal.r + 8 && bR > legal.l - 8 && bTop < legal.b - sy + 8 && bBot > legal.t - sy - 8;
    var foc = d.activeElement === btt; // a focused control never vanishes under the keyboard
    var on = (sy > showAt || foc) && !(overLegal && !foc);
    if (on !== bttOn) { bttOn = on; btt.classList.toggle('is-on', on); }
    if (going) {
      if (sy <= 1) arrive();
      else if (Date.now() - going > 2500) { if (sy < 40) arrive(); else going = 0; } // a scroll took over: leave focus be
      else more = true;
    }

    // 3: marquees. Scroll speed in px/ms, smoothed; down runs faster, up runs backwards (twice the gain, so an ordinary
    // scroll up mirrors the same scroll down); 1 at rest on both sides, so it eases back with no jump
    if (mqs.length) {
      var dy = sy - lastSy;
      lastSy = sy;
      // a jump (a link, a restored position after a reload) is not a scroll: it gives the band no push
      if (now || Math.abs(dy) > Math.max(360, vh * 0.6)) dy = 0;
      vel = ease(vel, dy / dt, dt, 90);
      var target = RM.matches ? 1 : clamp(1 + vel * (vel < 0 ? 9 : 4.5), -5, 6);
      rate = ease(rate, target, dt, 160);
      if (Math.abs(rate - 1) < 0.004 && Math.abs(vel) < 0.0004) { rate = 1; vel = 0; } else more = true;
      for (i = 0; i < mqs.length; i++) {
        o = mqs[i];
        if (!o.vis) continue;
        v = held(o) ? 1 : Math.round(rate * 100) / 100;
        if (v !== o.rate) { o.rate = v; setRate(o, v); }
      }
    }

    // 4 + 5: statements and the footer sign follow the scroll (a short ease keeps stepped wheels smooth)
    for (i = 0; i < scrubs.length; i++) {
      o = scrubs[i];
      if (!o.vis && !now) continue;
      var lp = clamp((sy - o.s0) / Math.max(1, o.s1 - o.s0), 0, 1);
      o.cur = now || o.cur < 0 || RM.matches ? lp : ease(o.cur, lp, dt, 90);
      if (Math.abs(o.cur - lp) < 0.001) o.cur = lp; else more = true;
      if (now || Math.abs(o.cur - o.set) > 0.001) { o.set = o.cur; o.el.style.setProperty(o.v, o.cur.toFixed(3)); }
    }

    if (more) raf = W.requestAnimationFrame(step);
  }
  function wake() { if (!raf && !d.hidden) raf = W.requestAnimationFrame(step); }
  function remeasure() { need = true; wake(); }

  W.addEventListener('scroll', function () { sy = W.scrollY; wake(); }, { passive: true });
  W.addEventListener('resize', remeasure, { passive: true });
  W.addEventListener('load', remeasure);
  d.addEventListener('DOMContentLoaded', remeasure);
  W.addEventListener('pageshow', function (e) { if (e.persisted) { lastT = 0; sy = lastSy = W.scrollY; remeasure(); } });
  if (d.fonts) {
    if (d.fonts.ready) d.fonts.ready.then(remeasure);
    if (d.fonts.addEventListener) d.fonts.addEventListener('loadingdone', remeasure);
  }
  // pinned sections, late images and the live menu change the page's height: measure again whenever it does
  if ('ResizeObserver' in W) new ResizeObserver(remeasure).observe(B);
  d.addEventListener('visibilitychange', function () {
    if (d.hidden) { if (raf) { W.cancelAnimationFrame(raf); raf = 0; } calmAll(); }
    else { lastT = 0; sy = lastSy = W.scrollY; wake(); }
  });
  if (RM.addEventListener) RM.addEventListener('change', function () { if (RM.matches) calmAll(); wake(); });
  d.addEventListener('focusin', function (e) { if (e.target === btt) wake(); });
  d.addEventListener('focusout', function (e) { if (e.target === btt) wake(); });

  // first state at once, before the first paint where possible, so nothing flashes lit and then dims
  step(0, true);
})();

;
/* 02-home-fx.js: the home page's motion set-pieces (V2 Golden Hour; docs/v2-direction.md). Runs after site.js and 00-fx.js
   in the bundle and does nothing on a page without these hooks.
   - [data-hk]        the kinetic band (components/home-kinetic.mjs, home-fx.css): the two rows of type slide opposite ways
                      with the scroll, by position plus a little velocity (eased; a fast scroll also leans them a few
                      degrees), and each floating product and tulip moves at its own depth; the CSS bob runs only while the
                      band is on screen (.is-on) and holds if the walk-in's Pause motion button was pressed (.ap-still)
   - [data-pk-seq]    the three pickup steps (pickup-steps.mjs/.css) light up in turn as the list passes through the screen:
                      the gold line fills from badge to badge and each badge switches on (glow, a small pop); scroll-linked,
                      so it runs back on the way up. Across on wide screens; on phones the line runs down and each badge
                      lights as it crosses a line two thirds down the screen
   - [data-vs-route]  the home map's dotted walking lines draw themselves along their path when the map comes into view
                      (each line is masked by a copy of its own path, drawn with stroke-dashoffset), and the stack pin pings
                      once; once the map has left the screen it draws again the next time it comes back
   - [data-rv-stars]  the five review stars fill one by one, a gold sweep, as the 5.0 counts up (the count is site.js's
                      [data-count], 400 ms; this file only holds the figure's width while it counts, so nothing shifts)
   One requestAnimationFrame loop, running only while something on screen needs it; passive scroll listeners; geometry read
   on load, resize, font load, page-height change and when a piece comes into view, never in the scroll path; transforms
   and opacity only (plus the route mask's stroke-dashoffset). Pauses off screen and in a hidden tab. Under reduced motion
   it does nothing: the markup is every piece's final state (rows composed, steps lit, route drawn, stars full), and the
   stylesheets hold those states if the setting changes while the page is open. */
(function () {
  'use strict';
  var W = window, d = document;
  var RM = W.matchMedia('(prefers-reduced-motion: reduce)');
  if (RM.matches || !('IntersectionObserver' in W) || !W.requestAnimationFrame) return;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var num = function (el, a, def) { var v = parseFloat(el.getAttribute(a)); return isNaN(v) ? def : v; };
  // the page position of an element, ignoring transforms (the steps scale and the reveal lifts; neither should count)
  var pageTop = function (el) { var y = 0; for (var n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
  var NS = 'http://www.w3.org/2000/svg';
  var vh = W.innerHeight, pieces = [], raf = 0, lastT = 0, needMeasure = true;

  /* ---------- the one loop: reads first (only when geometry is stale), then writes; stops when nothing needs it */
  function frame(t) {
    raf = 0;
    if (RM.matches) return;
    var dt = lastT ? Math.min(64, t - lastT) : 16.7, y = W.scrollY, more = false, i;
    lastT = t;
    if (needMeasure) { needMeasure = false; vh = W.innerHeight; for (i = 0; i < pieces.length; i++) pieces[i].measure(); }
    for (i = 0; i < pieces.length; i++) if (pieces[i].on && pieces[i].frame(y, t, dt)) more = true;
    if (more) kick(); else lastT = 0;
  }
  function kick() { if (!raf && !d.hidden) raf = requestAnimationFrame(frame); }
  function anyOn() { for (var i = 0; i < pieces.length; i++) if (pieces[i].on) return true; return false; }
  function remeasure() { needMeasure = true; if (anyOn()) kick(); }

  /* ---------- the kinetic band */
  function band(el) {
    var P = { on: false }, top = 0, h = 1, ps = null, lastY = null, v = 0;
    var rows = $$('[data-hk-row]', el).map(function (r) {
      return { track: r.querySelector('.hk__track'), seq: r.querySelector('.hk__seq'), dir: num(r, 'data-hk-row', -1), x0: num(r, 'data-hk-x', 0), sp: num(r, 'data-hk-sp', 0.5), w: 1, fs: 100 };
    }).filter(function (o) { return o.track && o.seq; });
    var objs = $$('[data-hk-d]', el).map(function (o) {
      return { el: o, d: num(o, 'data-hk-d', 0.5), r: num(o, 'data-hk-r', 0), sx: num(o, 'data-hk-sx', 0), shown: true };
    });
    P.measure = function () {
      var b = el.getBoundingClientRect();
      top = b.top + W.scrollY; h = b.height || 1;
      rows.forEach(function (o) { o.w = o.seq.offsetWidth || 1; o.fs = parseFloat(getComputedStyle(o.track).fontSize) || 100; });
      objs.forEach(function (o) { o.shown = o.el.offsetParent !== null; });   // the ones a phone does not show are skipped
    };
    P.wake = function () { lastY = null; };
    /* the bob is ambient motion: it runs while you scroll and for five seconds after, then rests (WCAG 2.2.2) */
    var restT = 0;
    P.stir = function () {
      el.classList.remove('is-rest');
      clearTimeout(restT); restT = setTimeout(function () { el.classList.add('is-rest'); }, 5000);
    };
    P.frame = function (y, t, dt) {
      var k = dt / 16.667, i, o;
      // where the band is: 0 as its top meets the bottom of the screen, 1 as its bottom leaves the top, .5 centred
      var p = (y + vh - top) / (vh + h);
      if (ps === null) ps = p; else ps += (p - ps) * (1 - Math.pow(0.84, k));
      // how fast the page moves (px per frame, eased): a little of it pushes the rows on and leans them
      var dy = lastY === null ? 0 : (y - lastY) / k; lastY = y;
      v += (clamp(dy, -80, 80) - v) * (1 - Math.pow(0.82, k));
      var travel = (ps - 0.5) * (vh + h), push = clamp(v * 1.5, -100, 100), lean = clamp(v * 0.08, -4, 4);
      for (i = 0; i < rows.length; i++) {
        o = rows[i];
        // the same share of the type's size on a phone as on a laptop
        var sc = clamp(o.fs / 150, 0.55, 1.1), x = o.x0 * o.fs + o.dir * (travel * o.sp + push) * sc;
        x = ((x % o.w) + o.w) % o.w - o.w;   // two copies in the track: wrap by one copy, no seam
        o.track.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0) skewX(' + (-o.dir * lean).toFixed(2) + 'deg)';
      }
      // depth: under .5 lags behind the type (further), over .5 runs ahead of it (nearer); centred = the composed state
      var c = ps - 0.5;
      for (i = 0; i < objs.length; i++) {
        o = objs[i]; if (!o.shown) continue;
        var f = o.d - 0.5;
        o.el.style.transform = 'translate3d(' + (c * o.sx * 2).toFixed(1) + 'px,' + (-c * h * f * 0.5).toFixed(1) + 'px,0) rotate(' + (o.r + c * 8 * f).toFixed(2) + 'deg)';
      }
      return Math.abs(p - ps) > 0.0004 || Math.abs(v) > 0.04 || dy !== 0;
    };
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        P.on = e.isIntersecting;
        el.classList.toggle('is-on', P.on);
        if (P.on) {
          ps = null; lastY = null; v = 0; needMeasure = true;
          el.classList.toggle('is-held', !!d.querySelector('.ap-still'));
          P.stir();
          kick();
        }
      });
    }, { rootMargin: '10% 0px 10% 0px' }).observe(el);
    el.classList.add('hk--live');
    return P;
  }

  /* ---------- the pickup steps light up in turn */
  function steps(list) {
    var P = { on: false }, items = $$('.pk-step', list), V = W.matchMedia('(max-width: 56.1875em)');
    var badges = items.map(function (li) { return li.querySelector('.pk-step__badge') || li; });
    var rails = items.map(function (li) { return li.querySelector('.pk-step__rail'); });
    var fills = items.map(function (li) { return li.querySelector('.pk-step__fill'); });
    var n = items.length, vert = null, top = 0, h = 1, mk = [], rt = [], rl = [], lit = [], fv = [], armed = false;
    function setLit(i, on) { if (lit[i] !== on) { lit[i] = on; items[i].classList.toggle('is-lit', on); } }
    function setFill(i, s) {
      if (!fills[i]) return;
      s = clamp(s, 0, 1);
      if (fv[i] !== undefined && Math.abs(fv[i] - s) < 0.002 && (s > 0 && s < 1 || fv[i] === s)) return;
      fv[i] = s; fills[i].style.transform = (vert ? 'scaleY(' : 'scaleX(') + s.toFixed(3) + ')';
    }
    P.measure = function () {
      var vt = V.matches; if (vt !== vert) fv = [];   // the line turned (resize across the breakpoint): rewrite every fill
      vert = vt; top = pageTop(list); h = list.offsetHeight || 1;
      mk = badges.map(function (b) { return pageTop(b) + b.offsetHeight / 2; });
      rt = rails.map(function (r) { return r ? pageTop(r) : 0; });
      rl = rails.map(function (r) { return r ? (vert ? r.offsetHeight : r.offsetWidth) || 1 : 1; });
    };
    P.frame = function (y) {
      var i;
      if (vert) {
        // phones: each badge lights as it crosses a line two thirds down the screen; the line below it fills as it passes
        var line = y + vh * 0.64;
        for (i = 0; i < n; i++) { setLit(i, line >= mk[i]); setFill(i, (line - rt[i]) / rl[i]); }
      } else {
        // a row: one progress for the list, from its top at 86% of the screen to its bottom at 50%
        var q = (y + vh * 0.86 - top) / (h + vh * 0.36), seg = 0.9 / Math.max(1, n - 1);
        for (i = 0; i < n; i++) { setLit(i, q >= i * seg + 0.02); setFill(i, (q - (i * seg + 0.06)) / (seg - 0.08)); }
      }
      if (!armed) { armed = true; list.classList.add('is-seq'); }   // same frame as the first states: no flash
      return false;
    };
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { P.on = e.isIntersecting; if (P.on) { needMeasure = true; kick(); } });
    }, { rootMargin: '25% 0px 25% 0px' }).observe(list);
    return P;
  }

  /* ---------- the map's route draws itself */
  var easeIO = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var easeOut = function (x) { return 1 - Math.pow(1 - x, 3); };
  function route(box) {
    var P = { on: false }, legs = [], t0 = 0, drawn = true, k = 0;
    var view = box.querySelector('.vl-mp__frame') || box;
    $$('svg.vl-mp__svg', box).forEach(function (svg, si) {
      var defs = svg.querySelector('defs') || svg.insertBefore(d.createElementNS(NS, 'defs'), svg.firstChild);
      var vb = svg.viewBox && svg.viewBox.baseVal;
      $$('.vl-mp__walk', svg).forEach(function (wk) {
        var id = 'vs-route-' + si + '-' + (k++), m = d.createElementNS(NS, 'mask'), pen = d.createElementNS(NS, 'polyline');
        m.setAttribute('id', id); m.setAttribute('maskUnits', 'userSpaceOnUse');
        if (vb && vb.width) { m.setAttribute('x', vb.x - 60); m.setAttribute('y', vb.y - 60); m.setAttribute('width', vb.width + 120); m.setAttribute('height', vb.height + 120); }
        pen.setAttribute('class', 'vs-pen'); pen.setAttribute('points', wk.getAttribute('points') || '');
        pen.setAttribute('pathLength', '1'); pen.setAttribute('fill', 'none'); pen.setAttribute('stroke', '#fff');
        pen.setAttribute('stroke-width', '26'); pen.setAttribute('stroke-linecap', 'round'); pen.setAttribute('stroke-linejoin', 'round');
        pen.style.strokeDasharray = '1 2';   // one dash as long as the path, then a gap longer than it
        m.appendChild(pen); defs.appendChild(m); wk.setAttribute('mask', 'url(#' + id + ')');
        legs.push({ pen: pen, canal: wk.classList.contains('vl-mp__walk--canal') });
      });
      var g = svg.querySelector('.vl-mp__stack');
      if (g) for (var j = 0; j < 2; j++) { var c = d.createElementNS(NS, 'circle'); c.setAttribute('class', 'vs-ping'); c.setAttribute('cx', '0'); c.setAttribute('cy', '0'); c.setAttribute('r', '24'); g.insertBefore(c, g.firstChild); }
    });
    if (!legs.length) return null;
    // e1: the walk to Polar Park, e2: on toward the Canal District (it starts where the first ends)
    function set(e1, e2) { legs.forEach(function (L) { var e = L.canal ? e2 : e1; L.pen.style.strokeDashoffset = (1 - e).toFixed(4); L.pen.style.visibility = e > 0.001 ? '' : 'hidden'; }); }
    function hide() { set(0, 0); drawn = false; box.classList.remove('is-ping'); }
    P.measure = function () {};
    P.frame = function (y, t) {
      if (!t0) t0 = t;
      var s = (t - t0) / 1000;
      set(easeIO(clamp((s - 0.15) / 1.5, 0, 1)), easeOut(clamp((s - 1.3) / 1, 0, 1)));
      if (s < 2.3) return true;
      P.on = false; drawn = true; return false;
    };
    // armed only if the map is still below the screen; on screen at load it stays drawn
    if (view.getBoundingClientRect().top > vh) hide();
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) { if (P.on || drawn) { P.on = false; hide(); } return; }
        if (e.intersectionRatio >= 0.3 && !drawn && !P.on) { t0 = 0; P.on = true; box.classList.add('is-ping'); kick(); }
      });
    }, { threshold: [0, 0.3] }).observe(view);
    return P;
  }

  /* ---------- the review stars sweep in as the 5.0 counts */
  function stars(el) {
    var fig = (el.closest('h2') || d).querySelector('[data-count]') || el;
    if (el.getBoundingClientRect().top > vh) el.classList.add('rv-stars--arm');   // on screen at load: already full
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.disconnect();
        // site.js starts the count on this same signal (same margin) and changes the text from its next frame: hold the
        // figure at the width of its final value until the count is done
        if (fig !== el) {
          var w = fig.getBoundingClientRect().width;
          if (w) { fig.style.setProperty('--rv-w', w.toFixed(1) + 'px'); setTimeout(function () { fig.style.removeProperty('--rv-w'); }, 520); }
        }
        el.classList.add('is-in');
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    io.observe(fig);
  }

  var hk = d.querySelector('[data-hk]'), pk = d.querySelector('[data-pk-seq]'), vr = d.querySelector('[data-vs-route]'), st = d.querySelector('[data-rv-stars]');
  if (hk) pieces.push(band(hk));
  if (pk) pieces.push(steps(pk));
  if (vr) { var r = route(vr); if (r) pieces.push(r); }
  if (st) stars(st);
  if (!pieces.length) return;

  W.addEventListener('scroll', function () {
    if (!anyOn()) return;
    for (var i = 0; i < pieces.length; i++) if (pieces[i].on && pieces[i].stir) pieces[i].stir();
    kick();
  }, { passive: true });
  W.addEventListener('resize', remeasure, { passive: true });
  W.addEventListener('load', remeasure);
  if (d.fonts) { if (d.fonts.ready) d.fonts.ready.then(remeasure); if (d.fonts.addEventListener) d.fonts.addEventListener('loadingdone', remeasure); }
  if ('ResizeObserver' in W) new ResizeObserver(remeasure).observe(d.body);
  d.addEventListener('visibilitychange', function () {
    if (d.hidden) { if (raf) { cancelAnimationFrame(raf); raf = 0; } return; }
    lastT = 0; pieces.forEach(function (p) { if (p.wake) p.wake(); }); kick();
  });
})();

;
/* 03-rest.js: the site's endless ambient loops rest five seconds after the last scroll (WCAG 2.2.2 Pause, Stop, Hide).
   It puts the class fx-rest on <html> five seconds after the page starts and five seconds after each scroll; the next
   scroll takes it off at once, so every loop picks up where it stopped. The pause rules live in
   styles/components/motion-rest.css, one selector per loop. The walk-in's lamp glows and dust (ap-rest, hero.js) and the
   home band's bob (is-rest, 02-home-fx.js) keep their own rests, and the walk-in's sky video keeps its own Pause motion
   button. Loading indicators keep moving. Without this script nothing rests, and nothing is ever hidden: a paused loop
   stays on screen exactly as it was. */
(function () {
  'use strict';
  var root = document.documentElement, timer = 0, resting = false;
  function rest() {
    if (resting) return;
    resting = true;
    root.classList.add('fx-rest');
  }
  function wake() {
    if (resting) { resting = false; root.classList.remove('fx-rest'); }
    clearTimeout(timer);
    timer = setTimeout(rest, 5000);
  }
  wake();
  window.addEventListener('scroll', wake, { passive: true });
})();

;
/* home-middle.js (V2 Golden Hour, owner HOME-B): the "Seven years" rail and its ink drawings.
   Seven years ([data-sy]): on screens 900 px and wider, with motion allowed, the rail pins (CSS, .is-live) for as much
   scroll as it is wider than the screen and slides sideways with the scroll; the year nearest its reading point is lit
   and a bar shows how far along you are. A year's reading point is its place along the rail as a share of the scroll
   (the years differ in width, each as wide as its drawing). Narrow screens and reduced motion keep the plain list.
   Inking in (.is-ink, motion allowed only): each drawing waits as a faint under-drawing and inks in. On the rail the
   wipe follows the scroll (--sy-ink 0 to 1 as the year comes up to its reading point, done soon after it is lit); in the
   list it plays once (.is-inked, a 380 ms CSS transition) when the drawing comes into view. Without the script or
   under reduced motion every drawing is simply there.
   The "What's inside" room section was removed from the home page (owner, 2026-12-11). */
(function () {
  'use strict';
  var d = document, W = window;
  var mq = function (q) { return W.matchMedia ? W.matchMedia(q) : { matches: false, addEventListener: null }; };
  var RM = mq('(prefers-reduced-motion: reduce)'), WIDE = mq('(min-width: 56.25em)');
  var each = function (sel, fn) { Array.prototype.forEach.call(d.querySelectorAll(sel), fn); };
  var listen = function (m, fn) { if (m.addEventListener) m.addEventListener('change', fn); else if (m.addListener) m.addListener(fn); };
  var HAS_IO = 'IntersectionObserver' in W;

  // ---------------------------------------------------------------- Seven years
  each('[data-sy]', function (root) {
    var scrub = root.querySelector('[data-sy-scrub]'), rail = root.querySelector('[data-sy-rail]');
    var pin = root.querySelector('.sy__pin');
    var track = root.querySelector('[data-sy-track]'), bar = root.querySelector('[data-sy-bar]');
    var yrs = Array.prototype.slice.call(root.querySelectorAll('[data-sy-yr]'));
    if (!scrub || !pin || !rail || !track || !yrs.length) return;
    var live = false, ink = false, dist = 0, raf = 0, cur = -1, inView = true, at = [], inks = [];
    function setOn(i) {
      if (i === cur) return;
      cur = i;
      yrs.forEach(function (y, k) { y.classList.toggle('is-on', k === i); });
    }
    function setInk(k, v) {
      if (inks[k] === v) return;
      inks[k] = v;
      yrs[k].style.setProperty('--sy-ink', v);
    }
    function upd() {
      raf = 0;
      if (!live) return;
      // the pinned block slides down inside the scrub by exactly `dist` while it sticks: that offset is the progress
      var off = pin.getBoundingClientRect().top - scrub.getBoundingClientRect().top;
      var p = dist > 0 ? Math.max(0, Math.min(1, off / dist)) : 0;
      track.style.transform = 'translate3d(' + (-p * dist).toFixed(1) + 'px,0,0)';
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      // the lit year: the one whose reading point is nearest (the first at the start, the last at the end)
      var best = 0;
      for (var k = 1; k < at.length; k++) if (Math.abs(p - at[k]) < Math.abs(p - at[best])) best = k;
      setOn(best);
      if (!ink) return;
      // a year inks in from a tenth to six tenths of the way from the previous year's reading point to its own (it is
      // lit from half way), eased; the first is inked from the start
      for (var j = 0; j < yrs.length; j++) {
        var a0 = j ? at[j - 1] : 0, gap = at[j] - a0;
        var t = gap > 0 ? Math.max(0, Math.min(1, (p - a0 - gap * 0.1) / (gap * 0.5))) : 1;
        setInk(j, (t * t * (3 - 2 * t)).toFixed(3));
      }
    }
    function req() { if (live && inView && !raf) raf = requestAnimationFrame(upd); }

    // the list: each drawing inks in once, when most of it is on screen
    var io = HAS_IO ? new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var y = e.target.closest('[data-sy-yr]');
        if (y) y.classList.add('is-inked');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.35 }) : null;
    function watchList() {
      if (!io) return;
      io.disconnect();
      yrs.forEach(function (y) { if (!y.classList.contains('is-inked')) io.observe(y.querySelector('.sy__fig') || y); });
    }

    function measure() {
      var want = WIDE.matches && !RM.matches;
      var wantInk = !RM.matches && (want || !!io);
      if (want !== live) {
        live = want;
        root.classList.toggle('is-live', live);
        if (live) { if (io) io.disconnect(); }
        else {
          track.style.transform = ''; if (bar) bar.style.transform = '';
          scrub.style.removeProperty('--sy-dist'); scrub.style.removeProperty('--sy-ch'); setOn(-1);
          // drawings already inked on the rail stay inked in the list
          yrs.forEach(function (y, k) { if (inks[k] === '1.000') y.classList.add('is-inked'); y.style.removeProperty('--sy-ink'); });
          inks = [];
        }
      }
      if (wantInk !== ink) {
        ink = wantInk;
        if (!ink) { if (io) io.disconnect(); yrs.forEach(function (y) { y.style.removeProperty('--sy-ink'); }); inks = []; }
        root.classList.toggle('is-ink', ink);
      }
      if (!live) { if (ink) watchList(); return; }
      dist = Math.max(0, Math.ceil(track.scrollWidth - rail.clientWidth));
      scrub.style.setProperty('--sy-dist', dist + 'px');
      scrub.style.setProperty('--sy-ch', Math.ceil(pin.offsetHeight) + 'px');
      // reading points: each year's left edge along the track, as a share of the first-to-last distance
      var o0 = yrs[0].offsetLeft, span = yrs[yrs.length - 1].offsetLeft - o0;
      at = yrs.map(function (y, k) { return span > 0 ? (y.offsetLeft - o0) / span : k / Math.max(1, yrs.length - 1); });
      req();
    }
    if (HAS_IO) new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; req(); }, { rootMargin: '200px 0px' }).observe(scrub);
    W.addEventListener('scroll', req, { passive: true });
    W.addEventListener('resize', measure);
    listen(RM, measure); listen(WIDE, measure);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(measure);
    W.addEventListener('load', measure);
    measure();
  });
})();

;
/* insider-letter.js (V2 Golden Hour, owner HOME-B; the file keeps its old name): the Insider card ([data-in]).
   On a mouse, the card tilts toward the pointer (eased, in requestAnimationFrame) and a soft glare follows it; when the
   pointer leaves, it eases back to its resting angle. Touch, pens and reduced motion leave it at rest (CSS). */
(function () {
  'use strict';
  var d = document, W = window;
  var RM = W.matchMedia ? W.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var FINE = W.matchMedia ? W.matchMedia('(hover: hover) and (pointer: fine)') : { matches: false };
  Array.prototype.forEach.call(d.querySelectorAll('[data-in]'), function (root) {
    var stage = root.querySelector('[data-in-stage]'), card = root.querySelector('[data-in-card]');
    if (!stage || !card) return;
    var raf = 0, tx = 0, ty = 0, x = 0, y = 0;
    function frame() {
      raf = 0;
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      card.style.setProperty('--rx', (7 - y * 10).toFixed(2) + 'deg');
      card.style.setProperty('--ry', (-16 + x * 20).toFixed(2) + 'deg');
      card.style.setProperty('--gx', (50 + x * 45).toFixed(1) + '%');
      card.style.setProperty('--gy', (50 + y * 45).toFixed(1) + '%');
      if (Math.abs(tx - x) > 0.002 || Math.abs(ty - y) > 0.002) raf = requestAnimationFrame(frame);
      else if (!tx && !ty) card.classList.remove('is-tilt');
    }
    function go() { if (!raf) raf = requestAnimationFrame(frame); }
    root.addEventListener('pointermove', function (e) {
      if (RM.matches || !FINE.matches || e.pointerType !== 'mouse') return;
      var r = stage.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
      ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
      card.classList.add('is-tilt');
      go();
    });
    root.addEventListener('pointerleave', function () { tx = 0; ty = 0; go(); });
  });
})();

;
/* our-story.js: the years on /our-story/, V2 "Golden Hour" (owner: STORY). Markup: pages/our-story.mjs; styles:
   styles/components/our-story.css.
   On wide screens with motion allowed, the years run sideways along the lamp-lit wall while the page scrolls down: the run
   is given the height of its sideways travel, its screen sticks, and one transform per frame moves the panels (the wall
   at a slower pace behind them, each painted year slower still, for depth). Native scrolling throughout: nothing here
   captures the wheel. Without this script, under reduced motion, on phones (under 700 px) and on screens too short for a
   panel, the years stay stacked. Links to a year (#y1910, #y2018, #y2021, #y2026, #y0420, #today) land on its panel. */
(function () {
  'use strict';
  var d = document, W = window;
  var run = d.querySelector('[data-os-run]');
  if (!run || !W.requestAnimationFrame || !('IntersectionObserver' in W)) return;
  var mq = function (q) { return W.matchMedia ? W.matchMedia(q) : null; };
  var RM = mq('(prefers-reduced-motion: reduce)'), WIDE = mq('(min-width: 43.75em)'), FINE = mq('(hover: hover) and (pointer: fine)');
  var pin = run.querySelector('.os-run__pin'), track = run.querySelector('[data-os-track]');
  if (!pin || !track) return;
  var wall = run.querySelector('.os-run__wall'), glow = run.querySelector('.os-run__glow');
  var panels = Array.prototype.slice.call(track.querySelectorAll('.os-pn'));
  var nums = panels.map(function (p) { return p.querySelector('.os-pn__num'); });
  var marks = Array.prototype.slice.call(run.querySelectorAll('[data-os-mark]'));
  var fill = run.querySelector('.os-rail__fill'), now = run.querySelector('[data-os-now]');
  var WALL = 0.42, NUM = 0.14;
  var live = false, top = 0, max = 0, vw = 1, ticking = false, near = false, cur = -1, centers = [], stops = [];

  var sy = function () { return W.pageYOffset || d.documentElement.scrollTop || 0; };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var wants = function () { return !!(WIDE && WIDE.matches) && !(RM && RM.matches); };

  function off() {
    live = false; cur = -1;
    run.classList.remove('is-live');
    run.style.height = '';
    track.style.transform = '';
    if (wall) { wall.style.transform = ''; wall.style.width = ''; }
    nums.forEach(function (n) { if (n) n.style.transform = ''; });
    panels.forEach(function (p) { p.classList.remove('is-on'); });
  }

  /* Every panel must fit the sticky screen with room for the header and the rail; if one does not (a short screen, a
     long translation), the story stays stacked rather than cut. */
  function fits() {
    var cs = W.getComputedStyle(track);
    var room = pin.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
    for (var i = 0; i < panels.length; i++) if (panels[i].offsetHeight > room + 1) return false;
    return room > 200;
  }

  function measure() {
    vw = d.documentElement.clientWidth || W.innerWidth || 1;
    var vh = pin.clientHeight || W.innerHeight || 1;
    max = Math.max(0, track.scrollWidth - vw);
    run.style.height = Math.round(max + vh) + 'px';
    top = run.getBoundingClientRect().top + sy();
    centers = panels.map(function (p) { return p.offsetLeft + p.offsetWidth / 2; });
    stops = centers.map(function (c) { return clamp(c - vw / 2, 0, max); });
    if (wall) wall.style.width = Math.ceil(vw + max * WALL + 4) + 'px';
    marks.forEach(function (m) {
      var k = +m.getAttribute('data-os-mark');
      m.style.left = (max ? stops[k] / max * 100 : 0).toFixed(3) + '%';
    });
  }

  function setPanel(k) {
    cur = k;
    panels.forEach(function (p, i) { p.classList.toggle('is-on', i === k); });
    var label = -1;
    marks.forEach(function (m) {
      var i = +m.getAttribute('data-os-mark');
      m.classList.toggle('is-on', i <= k);
      if (i <= k && m.classList.contains('os-rail__mark--y')) label = i;
    });
    marks.forEach(function (m) { m.classList.toggle('is-cur', +m.getAttribute('data-os-mark') === label); });
    if (now) now.textContent = panels[k].getAttribute('data-yr') || '';
  }

  function update() {
    ticking = false;
    if (!live) return;
    var x = clamp(sy() - top, 0, max), p = max ? x / max : 0;
    track.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0)';
    if (wall) wall.style.transform = 'translate3d(' + (-x * WALL).toFixed(1) + 'px,0,0)';
    if (fill) fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    var k = 0, best = Infinity;
    for (var i = 0; i < centers.length; i++) {
      var dx = centers[i] - x - vw / 2, ad = dx < 0 ? -dx : dx;
      if (ad < best) { best = ad; k = i; }
      if (nums[i] && ad < vw * 1.6) nums[i].style.transform = 'translate3d(' + (dx * NUM).toFixed(1) + 'px,0,0)';
    }
    if (k !== cur) setPanel(k);
  }
  function onScroll() { if (live && near && !ticking) { ticking = true; W.requestAnimationFrame(update); } }

  /* a screen found too short stays stacked until the window itself changes size (switching back and forth would
     otherwise feed the ResizeObserver below) */
  var failed = '';
  function decide() {
    if (!wants()) { if (live) off(); return; }
    var size = W.innerWidth + 'x' + W.innerHeight;
    if (!live && failed === size) return;
    if (!live) { run.classList.add('is-live'); live = true; }
    if (!fits()) { failed = size; off(); return; }
    failed = '';
    measure();
    ticking = false;
    update();
  }
  var rz = 0;
  function onResize() { W.cancelAnimationFrame(rz); rz = W.requestAnimationFrame(decide); }

  /* links to a year: scroll to the point where its panel is centred */
  function go(id, smooth) {
    var el = id ? d.getElementById(id) : null;
    var pnl = el && el.closest ? el.closest('.os-pn') : null;
    var i = panels.indexOf(pnl);
    if (!live || i < 0) return false;
    pin.scrollTop = 0; pin.scrollLeft = 0;
    W.scrollTo({ top: Math.round(top + stops[i]), behavior: smooth && !(RM && RM.matches) ? 'smooth' : 'auto' });
    return true;
  }
  /* the screen is clipped, never scrolled: an anchor jump or a focus move inside it must not shift it (overflow:clip does
     this where supported; this puts it back where it is not) */
  pin.addEventListener('scroll', function () { if (pin.scrollTop || pin.scrollLeft) { pin.scrollTop = 0; pin.scrollLeft = 0; } }, { passive: true });
  W.addEventListener('click', function (e) {
    if (!live || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href*="#"]') : null;
    if (!a) return;
    var u; try { u = new URL(a.href, W.location.href); } catch (x) { return; }
    if (u.pathname !== W.location.pathname || u.search !== W.location.search || !u.hash) return;
    if (go(decodeURIComponent(u.hash.slice(1)), true)) {
      e.preventDefault(); e.stopPropagation();
      if (W.history && W.history.replaceState) W.history.replaceState(null, '', u.hash);
    }
  }, true);
  W.addEventListener('hashchange', function () { go(decodeURIComponent(W.location.hash.slice(1)), false); });

  /* the pointer's warm light, on screens with a fine pointer */
  if (glow && FINE && FINE.matches) {
    var gx = 0, gy = 0, gq = false;
    var paint = function () { gq = false; glow.style.transform = 'translate3d(' + gx + 'px,' + gy + 'px,0)'; };
    pin.addEventListener('pointermove', function (e) {
      if (!live) return;
      var r = pin.getBoundingClientRect(); gx = Math.round(e.clientX - r.left); gy = Math.round(e.clientY - r.top);
      pin.classList.add('is-lit');
      if (!gq) { gq = true; W.requestAnimationFrame(paint); }
    }, { passive: true });
    pin.addEventListener('pointerleave', function () { pin.classList.remove('is-lit'); });
  }

  /* panels sideways are off screen to the right, where lazy pictures would wait: fetch them once the run is close */
  new IntersectionObserver(function (es, o) {
    if (!es[0].isIntersecting) return;
    Array.prototype.forEach.call(track.querySelectorAll('img[loading="lazy"]'), function (im) { im.loading = 'eager'; });
    o.disconnect();
  }, { rootMargin: '800px 0px' }).observe(run);
  new IntersectionObserver(function (es) { near = es[0].isIntersecting; if (near) onScroll(); }, { rootMargin: '200px 0px' }).observe(run);

  decide();
  W.addEventListener('scroll', onScroll, { passive: true });
  W.addEventListener('resize', onResize);
  W.addEventListener('load', function () { decide(); if (W.location.hash) go(decodeURIComponent(W.location.hash.slice(1)), false); });
  [RM, WIDE].forEach(function (m) { if (m && m.addEventListener) m.addEventListener('change', decide); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(decide).catch(function () {});
  if ('ResizeObserver' in W) new ResizeObserver(onResize).observe(track);
})();

;
/* pages-shop.js: the category rail above the live menu (components/menu.mjs). Owner: SHOP (V2 Golden Hour).
   - the picker (below 1280 px) closes on a tap outside it, on Escape (focus back on its button), and when the
     window grows wide enough for the one-row rail
   - the rail is marked .is-stuck while it floats over the menu (a sentinel just before it has scrolled under the
     header), for a stronger gold edge and shadow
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
    var wide = W.matchMedia('(min-width: 80em)');
    var shut = function () { if (wide.matches) pick.open = false; };
    if (wide.addEventListener) wide.addEventListener('change', shut); else if (wide.addListener) wide.addListener(shut);
  }
  var mark = d.querySelector('[data-sp-sentinel]'), tick = false;
  function stuck() {
    tick = false;
    if (!mark) return;
    var top = parseFloat(getComputedStyle(bar).top) || 0;
    bar.classList.toggle('is-stuck', mark.getBoundingClientRect().top < top - 1 && bar.getBoundingClientRect().bottom > 0);
  }
  W.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(stuck); } }, { passive: true });
  W.addEventListener('resize', stuck);
  stuck();
})();

;
/* pages-visit-learn.js: Visit, Contact, Consumer Ed, First Visit, FAQ and 404 (markup: src/pages/visit.mjs; classes vl-*).
   V2 "Golden Hour" (owner VISIT).
   1. FAQ: an answer opens and closes with a short height animation. Without this file, and under reduced motion,
      the browser's own details/summary opens it at once; every answer is reachable either way.
   2. First Visit: hover, focus, a click or the arrow keys light a step, and the route fills to it. When the steps are
      first seen they light 1 to 5 once (done in under 4 s) and stop; any hover, focus, touch or click ends that at once.
      No play-through under reduced motion.
   3. Consumer Ed and the FAQ: the "On this page" list and the group index mark the part being read.
   4. Visit, the field guide: a tap or focus on a line of the list lights its mark on the photo (hover does it in CSS).
   5. Contact: if no other script has taken the form's submit, open the email app with the message (a fallback only).
   Nothing here hides content: without it every card, step, answer and link is on the page. */
(function () {
  'use strict';
  var d = document, W = window;
  var mm = function (q) { return W.matchMedia ? W.matchMedia(q) : { matches: false }; };
  var RM = mm('(prefers-reduced-motion: reduce)');
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var IO = 'IntersectionObserver' in W;
  var EASE = 'cubic-bezier(.16,1,.3,1)';

  /* ---------- 1. FAQ accordion */
  $$('.vl-faq details').forEach(function (dt) {
    var sum = dt.querySelector('summary'), panel = sum && sum.nextElementSibling, anim = null;
    if (!sum || !panel || typeof panel.animate !== 'function') return;
    sum.addEventListener('click', function (e) {
      // if the shared accordion script already animates it, leave it to that
      if (RM.matches || e.defaultPrevented) return;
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

  /* ---------- 2. First Visit steps: the route fills from the first node to the lit one */
  $$('[data-vl-steps]').forEach(function (wrap) {
    var items = $$('.vl-step', wrap), cur = -1, timer = 0, done = false, n = items.length;
    if (!n) return;
    function light(i) {
      if (i === cur) return;
      cur = i;
      wrap.classList.add('has-on');
      items.forEach(function (li, j) {
        li.classList.toggle('is-on', j === i);
        li.classList.toggle('is-past', j < i);
        var b = li.querySelector('.vl-step__btn');
        if (b) { if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }
      });
      wrap.style.setProperty('--vl-p', (n > 1 ? i / (n - 1) * 100 : 100).toFixed(2) + '%');
    }
    function stop() { done = true; if (timer) { clearTimeout(timer); timer = 0; } }
    function play(i) { light(i); timer = i < n - 1 ? setTimeout(function () { play(i + 1); }, 760) : 0; }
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
          var k = e.key, step = (k === 'ArrowRight' || k === 'ArrowDown') ? 1 : (k === 'ArrowLeft' || k === 'ArrowUp') ? -1 : 0;
          if (!step) return;
          e.preventDefault();
          var t = items[(i + step + n) % n].querySelector('.vl-step__btn');
          if (t) t.focus();
        });
      }
      li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'touch') return; stop(); light(i); });
    });
    // a touch (or any press) anywhere on the steps ends the play-through too
    wrap.addEventListener('pointerdown', stop, { passive: true });
    wrap.classList.add('is-live');
    if (RM.matches || !IO) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; io.disconnect(); if (!done) { done = true; play(0); } });
    }, { threshold: 0.4 });
    io.observe(wrap);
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
    W.addEventListener('resize', ask, { passive: true });
    update();
  }
  spy(d.querySelector('.vl-toc'));
  spy(d.querySelector('.vl-faq__index'));

  /* ---------- 4. the field guide: a tap on a line lights its mark (touch has no hover) */
  $$('.vl-guide__grid').forEach(function (g) {
    var lines = $$('.vl-gi', g), marks = $$('.vl-mark', g);
    function on(k) {
      lines.forEach(function (l) { l.classList.toggle('is-on', l.getAttribute('data-k') === k); });
      marks.forEach(function (m) { m.classList.toggle('is-on', m.getAttribute('data-k') === k); });
    }
    lines.forEach(function (l) {
      l.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch' || e.pointerType === 'pen') on(l.getAttribute('data-k')); }, { passive: true });
    });
  });

  /* ---------- 5. the contact form: only if the shared script did not handle the submit */
  $$('form[data-mailto]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      if (e.defaultPrevented) return;
      e.preventDefault();
      var name = f.elements.name, mail = f.elements.email, msg = f.elements.message, err = f.querySelector('[data-form-err]');
      var nv = name ? name.value.trim() : '', mv = mail ? mail.value.trim() : '', tv = msg ? msg.value.trim() : '';
      var ok = nv && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mv) && tv;
      if (!ok) { if (err) err.hidden = false; var first = !nv ? name : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mv) ? mail : msg; if (first) first.focus(); return; }
      if (err) err.hidden = true;
      W.location.href = 'mailto:' + f.getAttribute('data-mailto') + '?subject=' + encodeURIComponent('Message from ' + nv) + '&body=' + encodeURIComponent(tv + '\n\n' + nv + ' <' + mv + '>');
    });
  });
})();

;
/* reviews-carousel.js (V2 Golden Hour, owner HOME-B): the drifting cards of what reviewers mention ([data-rv-marq]).
   With motion allowed it copies the cards once (the copies are hidden from assistive tech and cannot take focus), so
   one row can drift left in a seamless CSS loop at about 40 px a second. The row stops under the pointer and while
   anything in it has focus (CSS), holds while a finger is on it and for a moment after, stops while off screen, and the
   Pause button (shown only while it moves) stops it for good. Under reduced motion the copies go and the grid stays. */
(function () {
  'use strict';
  var d = document, W = window;
  var RM = W.matchMedia ? W.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  Array.prototype.forEach.call(d.querySelectorAll('[data-rv-marq]'), function (root) {
    var track = root.querySelector('[data-rv-track]'), btn = root.querySelector('[data-rv-pause]');
    if (!track) return;
    var clones = [], t = 0;
    function build() {
      if (RM.matches) {
        clones.forEach(function (c) { c.remove(); });
        clones = [];
        root.classList.remove('is-live');
        if (btn) btn.hidden = true;
        return;
      }
      if (!clones.length) {
        Array.prototype.slice.call(track.children).forEach(function (li) {
          var c = li.cloneNode(true);
          c.setAttribute('aria-hidden', 'true');
          c.setAttribute('inert', '');
          c.classList.add('rv-card--copy');
          clones.push(c);
        });
        clones.forEach(function (c) { track.appendChild(c); });
      }
      root.classList.add('is-live');
      var half = track.scrollWidth / 2;
      track.style.setProperty('--rv-dur', Math.max(28, Math.round(half / 40)) + 's');
      if (btn) btn.hidden = false;
    }
    if (btn) btn.addEventListener('click', function () {
      var p = !root.classList.contains('is-paused');
      root.classList.toggle('is-paused', p);
      btn.setAttribute('aria-pressed', p ? 'true' : 'false');
    });
    root.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      clearTimeout(t);
      root.classList.add('is-held');
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      root.addEventListener(ev, function (e) {
        if (e.pointerType === 'mouse') return;
        clearTimeout(t);
        t = setTimeout(function () { root.classList.remove('is-held'); }, 2500);
      });
    });
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { root.classList.toggle('is-off', !es[es.length - 1].isIntersecting); }).observe(root);
    if (RM.addEventListener) RM.addEventListener('change', build); else if (RM.addListener) RM.addListener(build);
    build();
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
