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
/* home-middle.js (V2 Golden Hour, owner HOME-B): the "Seven years" rail and the "What's inside" hotspots.
   Seven years ([data-sy]): on screens 900 px and wider, with motion allowed, the rail pins (CSS, .is-live) for as much
   scroll as it is wider than the screen and slides sideways with the scroll; the year whose dot is nearest the reading
   line is lit and a bar shows how far along you are. Narrow screens and reduced motion keep the plain list or grid.
   What's inside ([data-wi]): hover, focus or tap a light to show its label (CSS shows it on hover and focus even
   without this file); a tap pins it, Escape or a tap elsewhere lets it go, and a label near the screen edge is moved in.
   Hovering a fact in the list lights its spot. */
(function () {
  'use strict';
  var d = document, W = window;
  var mq = function (q) { return W.matchMedia ? W.matchMedia(q) : { matches: false, addEventListener: null }; };
  var RM = mq('(prefers-reduced-motion: reduce)'), WIDE = mq('(min-width: 56.25em)');
  var each = function (sel, fn) { Array.prototype.forEach.call(d.querySelectorAll(sel), fn); };
  var listen = function (m, fn) { if (m.addEventListener) m.addEventListener('change', fn); else if (m.addListener) m.addListener(fn); };

  // ---------------------------------------------------------------- Seven years
  each('[data-sy]', function (root) {
    var scrub = root.querySelector('[data-sy-scrub]'), rail = root.querySelector('[data-sy-rail]');
    var pin = root.querySelector('.sy__pin');
    var track = root.querySelector('[data-sy-track]'), bar = root.querySelector('[data-sy-bar]');
    var yrs = Array.prototype.slice.call(root.querySelectorAll('[data-sy-yr]'));
    if (!scrub || !pin || !rail || !track || !yrs.length) return;
    var live = false, dist = 0, raf = 0, cur = -1, inView = true;
    function setOn(i) {
      if (i === cur) return;
      cur = i;
      yrs.forEach(function (y, k) { y.classList.toggle('is-on', k === i); });
    }
    function upd() {
      raf = 0;
      if (!live) return;
      // the pinned block slides down inside the scrub by exactly `dist` while it sticks: that offset is the progress
      var off = pin.getBoundingClientRect().top - scrub.getBoundingClientRect().top;
      var p = dist > 0 ? Math.max(0, Math.min(1, off / dist)) : 0;
      track.style.transform = 'translate3d(' + (-p * dist).toFixed(1) + 'px,0,0)';
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      // the lit year follows the progress: the first at the start, the last at the end
      setOn(Math.round(p * (yrs.length - 1)));
    }
    function req() { if (live && inView && !raf) raf = requestAnimationFrame(upd); }
    function measure() {
      var want = WIDE.matches && !RM.matches;
      if (want !== live) {
        live = want;
        root.classList.toggle('is-live', live);
        if (!live) { track.style.transform = ''; if (bar) bar.style.transform = ''; scrub.style.removeProperty('--sy-dist'); scrub.style.removeProperty('--sy-ch'); setOn(-1); return; }
      }
      if (!live) return;
      dist = Math.max(0, Math.ceil(track.scrollWidth - rail.clientWidth));
      scrub.style.setProperty('--sy-dist', dist + 'px');
      scrub.style.setProperty('--sy-ch', Math.ceil(pin.offsetHeight) + 'px');
      req();
    }
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; req(); }, { rootMargin: '200px 0px' }).observe(scrub);
    W.addEventListener('scroll', req, { passive: true });
    W.addEventListener('resize', measure);
    listen(RM, measure); listen(WIDE, measure);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(measure);
    W.addEventListener('load', measure);
    measure();
  });

  // ---------------------------------------------------------------- What's inside
  each('[data-wi]', function (root) {
    var spots = Array.prototype.slice.call(root.querySelectorAll('[data-wi-spot]'));
    var facts = Array.prototype.slice.call(root.querySelectorAll('[data-wi-fact]'));
    if (!spots.length) return;
    var pinned = -1;
    function fit(spot) {
      var tip = spot.querySelector('.wi__tip');
      if (!tip) return;
      tip.style.removeProperty('--wi-dx');
      var r = tip.getBoundingClientRect(), vw = d.documentElement.clientWidth || W.innerWidth, m = 12, dx = 0;
      if (r.left < m) dx = m - r.left; else if (r.right > vw - m) dx = vw - m - r.right;
      if (dx) tip.style.setProperty('--wi-dx', Math.round(dx) + 'px');
    }
    function light(i) {
      spots.forEach(function (s, k) {
        var on = k === i;
        s.classList.toggle('is-on', on);
        var b = s.querySelector('.wi__dot');
        if (b) b.setAttribute('aria-expanded', on && pinned === k ? 'true' : 'false');
        if (on) fit(s);
      });
      facts.forEach(function (f) { f.classList.toggle('is-on', +f.getAttribute('data-wi-fact') === i); });
    }
    spots.forEach(function (s, k) {
      var b = s.querySelector('.wi__dot');
      if (!b) return;
      s.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && pinned < 0) light(k); fit(s); });
      s.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && pinned < 0) light(-1); });
      b.addEventListener('focus', function () { fit(s); facts.forEach(function (f) { f.classList.toggle('is-on', +f.getAttribute('data-wi-fact') === k); }); });
      b.addEventListener('blur', function () { if (pinned < 0) light(-1); });
      b.addEventListener('click', function () { pinned = pinned === k ? -1 : k; light(pinned); });
      b.addEventListener('keydown', function (e) { if (e.key === 'Escape') { pinned = -1; light(-1); } });
    });
    facts.forEach(function (f) {
      var i = +f.getAttribute('data-wi-fact');
      f.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && pinned < 0) light(i); });
      f.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && pinned < 0) light(-1); });
    });
    d.addEventListener('pointerdown', function (e) { if (pinned >= 0 && !root.contains(e.target)) { pinned = -1; light(-1); } });
    W.addEventListener('resize', function () { spots.forEach(function (s) { if (s.classList.contains('is-on')) fit(s); }); });
    root.classList.add('is-live');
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
/* pickup-steps.js (V2 Golden Hour, owner HOME-B): the home "Order ahead" scene ([data-pk]).
   The step plate crossing the middle band of the screen is lit, and the counter photo ([data-pk-cam]) gets that step's
   number: CSS moves the pool of lamp light (and, with motion allowed, the camera) to what the step is about, and the
   chip on the photo names it. A mouse over a plate lights it too. Without this file every plate looks the same and the
   whole photo shows. */
(function () {
  'use strict';
  var d = document, W = window;
  if (!('IntersectionObserver' in W)) return;
  Array.prototype.forEach.call(d.querySelectorAll('[data-pk]'), function (root) {
    var cam = root.querySelector('[data-pk-cam]');
    var steps = Array.prototype.slice.call(root.querySelectorAll('[data-pk-step]'));
    var chipN = root.querySelector('[data-pk-chip-n]'), chipT = root.querySelector('[data-pk-chip-t]');
    if (!cam || !steps.length) return;
    var cur = -1;
    function set(i) {
      if (i < 0 || i === cur) return;
      cur = i;
      steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
      cam.setAttribute('data-step', String(i));
      if (chipN) chipN.textContent = ('0' + (i + 1)).slice(-2);
      if (chipT) { var h = steps[i].querySelector('.pk-step__h'); if (h) chipT.textContent = h.textContent; }
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) set(steps.indexOf(e.target)); });
    }, { rootMargin: '-44% 0px -44% 0px' });
    steps.forEach(function (s, k) {
      io.observe(s);
      s.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') set(k); });
    });
    root.classList.add('is-live');
    set(0);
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
