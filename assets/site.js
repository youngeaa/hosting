/* Shared script for youngsaccessibility.com */
(function () {
  // Count phone and email clicks in Google Analytics, so you can see which pages bring calls.
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href^="tel:"], a[href^="mailto:"]');
    if (!link || typeof window.gtag !== 'function') return;
    window.gtag('event', link.href.indexOf('tel:') === 0 ? 'phone_click' : 'email_click', { page_path: location.pathname });
  });

  // Underline the section being read in the services menu and the FAQ sidebar.
  function follow(selector, bar) {
    var links = [].slice.call(document.querySelectorAll(selector)), picked = -1, queued = false;
    var parts = links.map(function (l) { return document.getElementById(l.getAttribute('href').slice(1)); });
    if (!links.length || parts.indexOf(null) > -1) return;
    function top(i) { return parts[i].getBoundingClientRect().top; }
    function mark() {
      queued = false;
      var edge = document.getElementById('nav').getBoundingClientRect().bottom, last = parts.length - 1, now = -1;
      if (bar && getComputedStyle(bar).position === 'sticky') edge += bar.offsetHeight;
      var line = edge + Math.min((window.innerHeight - edge) * 0.35, 260);
      parts.forEach(function (p, i) { if (top(i) <= line) now = i; });
      if (now < 0 && top(0) < window.innerHeight * 0.7) now = 0;
      if (now === last && parts[last].getBoundingClientRect().bottom < edge) now = -1;
      if (picked > -1) now = picked;
      links.forEach(function (l, i) {
        l.classList.toggle('active', i === now);
        if (i === now) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
      });
    }
    function later() { if (!queued) { queued = true; requestAnimationFrame(mark); } }
    // A clicked link stays marked until the visitor scrolls on their own.
    links.forEach(function (l, i) { l.addEventListener('click', function () { picked = i; mark(); }); });
    ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (e) {
      window.addEventListener(e, function (ev) { if (!(ev.target.closest && ev.target.closest(selector))) { picked = -1; later(); } }, { passive: true });
    });
    window.addEventListener('scroll', later, { passive: true });
    window.addEventListener('resize', later);
    mark();
  }
  follow('.svc-nav-link', document.querySelector('.svc-nav'));
  follow('.faq-cat-link');

  // Tell screen readers whether menus and FAQ answers are open or closed.
  function sync(button, target) {
    if (!button || !target) return;
    var update = function () { button.setAttribute('aria-expanded', target.classList.contains('open') ? 'true' : 'false'); };
    update();
    new MutationObserver(update).observe(target, { attributes: true, attributeFilter: ['class'] });
  }
  sync(document.getElementById('hamburger'), document.getElementById('mobile-menu'));
  document.addEventListener('keydown', function (e) {
    var menu = document.getElementById('mobile-menu'), burger = document.getElementById('hamburger');
    if (e.key === 'Escape' && menu && burger && menu.classList.contains('open')) { burger.click(); burger.focus(); }
  });
  sync(document.getElementById('mob-svc-toggle'), document.getElementById('mob-svc-sub'));
  document.querySelectorAll('.faq-item').forEach(function (item) { sync(item.querySelector('.faq-question'), item); });
})();
