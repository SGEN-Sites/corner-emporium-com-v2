/* shop.js: looks after the live menu on our own pages. Clears the loader when the menu is in, offers help if it is
   slow, and moves our header and sticky bar out of the way while the cart or a product panel fills the screen
   (body.cart-open, body.sheet-up, body.at-checkout; their styles are in styles/components/pages-shop.css and site.css). */
(function () {
  'use strict';
  var d = document, W = window, B = d.body, box = d.querySelector('[data-menu]'); if (!box) return;
  var load = d.querySelector('[data-menu-load]'), msg = d.querySelector('[data-menu-msg]'), done = false;
  function ready() { if (done) return; done = true; if (load) { load.classList.add('is-done'); setTimeout(function () { load.hidden = true; }, 500); } box.classList.add('is-in'); }
  function frame() { return d.getElementById('dutchie--embed__iframe') || box.querySelector('iframe'); }
  function watch(f) { if (!f.getAttribute('title')) f.setAttribute('title', 'Live menu and cart'); f.addEventListener('load', function () { setTimeout(ready, 350); }); setTimeout(ready, 7000); locks(); }
  var f = frame(); if (f) watch(f); else { var mo = new MutationObserver(function () { var x = frame(); if (x) { mo.disconnect(); watch(x); } }); mo.observe(d.documentElement, { childList: true, subtree: true }); }
  function late() { if (frame() || !load || done) return; load.classList.add('is-late'); if (msg) msg.innerHTML = 'The menu is taking longer than usual. <a href="' + location.pathname + '">Try again</a>, or call <a href="tel:+15083046627">(508) 304-6627</a> and we will help you by phone.'; }
  setTimeout(late, 14000); var sc = d.getElementById('dutchie--embed__script'); if (sc) sc.addEventListener('error', late); if (load && load.classList.contains('is-late')) late();

  /* the menu pins the page while its cart is open, so our own bars step aside */
  function locks() {
    var was = false;
    function q() {
      var s = getComputedStyle(B), fr = frame(), r = fr && fr.getBoundingClientRect(), fs = fr ? getComputedStyle(fr).position === 'fixed' || getComputedStyle(fr.parentNode).position === 'fixed' : false;
      var on = s.position === 'fixed' || (fs && r.height >= W.innerHeight - 2); if (on === was) return; was = on; B.classList.toggle('cart-open', on);
      if (!on) B.classList.remove('sheet-up'); else [0, 120, 400].forEach(function (ms) { setTimeout(function () { W.dispatchEvent(new Event('resize')); W.dispatchEvent(new Event('scroll')); }, ms); });
    }
    new MutationObserver(q).observe(B, { attributes: true, attributeFilter: ['style', 'class'] }); new MutationObserver(q).observe(d.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });
    var fr = frame(); if (fr) { new MutationObserver(q).observe(fr, { attributes: true }); if (fr.parentNode) new MutationObserver(q).observe(fr.parentNode, { attributes: true }); }
  }
  /* at checkout the page title and the category row fold away, so the form and the order button are in view */
  function atCheckout() { var on = /^(checkout|order)/.test(new URLSearchParams(location.search).get('dtche[path]') || ''); if (on === B.classList.contains('at-checkout')) return; B.classList.toggle('at-checkout', on); W.scrollTo({ top: 0, behavior: 'instant' }); }
  W.addEventListener('message', function (e) { if (e.origin === 'https://dutchie.com') [60, 500].forEach(function (ms) { setTimeout(atCheckout, ms); }); }); W.addEventListener('popstate', atCheckout); atCheckout();
  /* the menu's "Added to cart" panel can reach the bottom of the screen, so our bar drops away until you scroll on */
  var y0 = 0, ty = 0; function back() { if (Math.abs(W.scrollY - y0) < 40) return; B.classList.remove('sheet-up'); W.removeEventListener('scroll', back); }
  W.addEventListener('message', function (e) { if (e.origin !== 'https://dutchie.com' || typeof e.data !== 'string' || e.data.indexOf('"add_to_cart"') < 0) return; B.classList.add('sheet-up'); W.removeEventListener('scroll', back); clearTimeout(ty); ty = setTimeout(function () { y0 = W.scrollY; W.addEventListener('scroll', back, { passive: true }); }, 1500); });
})();
