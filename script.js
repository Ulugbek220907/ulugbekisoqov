/* ulugbekisoqov.uz — small, dependency-free enhancements.
   Without JavaScript the page is complete; this adds the live Tashkent clock and dial,
   the header state, the mobile menu and the reveal and count-up motion. */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function easeOut(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }

  $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ------------------------------------------------------------ header and menu */

  var bar = $('.bar');
  var toggle = $('.bar-toggle');
  var nav = $('#menu');
  var main = $('#main');
  var foot = $('.foot');

  function onScroll() { bar.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    bar.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
    if (main) main.inert = open;
    if (foot) foot.inert = open;
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && bar.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    var wide = window.matchMedia('(min-width: 900px)');
    var closeIfWide = function () { if (wide.matches) setMenu(false); };
    if (wide.addEventListener) wide.addEventListener('change', closeIfWide);
  }

  /* ------------------------------------------------------------ Tashkent time and the dial */

  // Tashkent is UTC+5 all year, with no daylight saving time.
  function tashkent() {
    var d = new Date(Date.now() + 5 * 3600 * 1000);
    var h = d.getUTCHours(), m = d.getUTCMinutes(), s = d.getUTCSeconds();
    return { h: h, m: m, s: s, hours: h + m / 60 + s / 3600, text: pad(h) + ':' + pad(m) };
  }

  var clocks = $$('[data-clock]');
  var hand = $('.dial-hand');
  var dots = $$('.dial-ev');
  var items = $$('.day-list li[data-h]');
  var next = $('.day-next');
  var dialState = 'waiting'; // waiting → animating → live
  var lastAngle = 0;

  function drawDial(hours) {
    if (!hand) return;
    var angle = hours / 24 * 360;
    // keep turning forwards past midnight instead of spinning back
    while (angle < lastAngle - 180) angle += 360;
    lastAngle = angle;
    hand.style.transform = 'rotate(' + angle.toFixed(3) + 'deg)';
  }

  function paint() {
    var t = tashkent();

    clocks.forEach(function (el) {
      el.textContent = t.text;
      if (el.tagName === 'TIME') el.setAttribute('datetime', t.text);
    });

    if (dialState === 'live') drawDial(t.hours);

    // which jobs have run today, and which one is next
    var nextIndex = -1;
    items.forEach(function (li, i) {
      var h = Number(li.getAttribute('data-h'));
      var done = h <= t.hours;
      li.classList.toggle('is-done', done);
      if (!done && nextIndex < 0) nextIndex = i;
    });
    var tomorrow = nextIndex < 0;
    if (tomorrow) nextIndex = 0;
    items.forEach(function (li, i) { li.classList.toggle('is-next', i === nextIndex); });

    var nextHour = items.length ? Number(items[nextIndex].getAttribute('data-h')) : null;
    dots.forEach(function (dot) {
      var h = Number(dot.getAttribute('data-h'));
      dot.classList.toggle('is-done', h <= t.hours);
      dot.classList.toggle('is-next', h === nextHour);
    });

    if (next && nextHour !== null) {
      var mins = Math.round(((nextHour - t.hours + 24) % 24) * 60);
      if (mins === 0) mins = 1;
      var span = mins < 60 ? mins + ' min' : Math.floor(mins / 60) + ' h ' + pad(mins % 60) + ' min';
      $('[data-next-time]', next).textContent = pad(nextHour) + ':00';
      $('[data-next-what]', next).textContent = items[nextIndex].querySelector('span').textContent;
      $('[data-next-in]', next).textContent = 'in ' + span + (tomorrow ? ', tomorrow' : '');
      next.hidden = false;
    }
  }

  function startDial() {
    if (!hand || dialState !== 'waiting') return;
    if (reduce) { dialState = 'live'; paint(); return; }
    dialState = 'animating';
    var target = tashkent().hours;
    var t0 = performance.now();
    var dur = 1900;
    (function frame(now) {
      var p = Math.min(1, (now - t0) / dur);
      drawDial(target * easeOut(p));
      if (p < 1) requestAnimationFrame(frame);
      else { dialState = 'live'; paint(); }
    })(t0);
  }

  // hovering a job in the list lights up its dot on the dial
  items.forEach(function (li) {
    var h = li.getAttribute('data-h');
    var on = function (state) {
      dots.forEach(function (d) { if (d.getAttribute('data-h') === h) d.classList.toggle('is-hot', state); });
    };
    li.addEventListener('mouseenter', function () { on(true); });
    li.addEventListener('mouseleave', function () { on(false); });
  });

  paint();
  setInterval(paint, 20000);

  /* ------------------------------------------------------------ count-up figures */

  function countUp(el) {
    var target = Number(el.getAttribute('data-count'));
    if (!target || reduce) return;
    var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
    var t0 = performance.now();
    var dur = target > 1000 ? 2200 : 1500;
    el.textContent = '0';
    (function frame(now) {
      var p = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(target * easeOut(p));
      if (p < 1) requestAnimationFrame(frame);
    })(t0);
  }

  /* ------------------------------------------------------------ reveal on scroll */

  var reveals = $$('.reveal');

  function show(el, delay) {
    if (delay) el.style.setProperty('--d', delay + 'ms');
    el.classList.add('is-in');
    var n = el.querySelector('.fig-n[data-count]');
    if (n) countUp(n);
    if (el.classList.contains('dial')) startDial();
  }

  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { show(el, 0); });
    startDial();
  } else {
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; });
      batch.forEach(function (e, i) {
        show(e.target, Math.min(i, 6) * 80);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    reveals.forEach(function (el) { io.observe(el); });
  }
})();
