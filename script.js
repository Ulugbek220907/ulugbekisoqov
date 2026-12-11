/* ulugbekisoqov.uz: smooth scrolling and section paging, the header state, the mobile menu,
   and the reveal and count-up motion. Without JavaScript the page is complete and scrolls normally.

   Smooth scrolling is Lenis 1.3.4 (MIT licence, darkroom.engineering), self-hosted in js/vendor/.
   With a mouse wheel, trackpad or keyboard on a large screen, one gesture moves one panel. Touch screens
   keep the phone's own scrolling, and nothing moves on its own for people who ask for reduced motion. */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  function media(q) {
    return window.matchMedia ? window.matchMedia(q) : { matches: false };
  }
  var reduce = media('(prefers-reduced-motion: reduce)').matches;
  // Section paging runs wherever there is a mouse or trackpad, at any window size.
  // Panels taller than the window are shown in steps. Touch screens snap with CSS instead.
  var panelMode = media('(hover: hover) and (pointer: fine), (min-width: 1024px) and (any-pointer: fine)');

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function easeInOutCubic(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  var bar = $('.bar');
  var toggle = $('.bar-toggle');
  var nav = $('#menu');
  var main = $('#main');
  var foot = $('.foot');
  var paper = $('.paper');
  var heroIn = $('.hero-in');
  var panels = $$('.panel');
  var menuOpen = false;

  /* ------------------------------------------------------------ smooth scrolling and paging */

  var lenis = null;
  var turning = false;     // a page turn is running
  var turnTimer = 0;
  var wheelAt = 0;         // time of the last wheel event
  var wheelSize = 0;       // size of the last wheel step
  var gestureUsed = false; // this wheel gesture has already turned a page
  var QUIET = 220;         // ms without wheel events that ends a gesture (trackpads keep firing after a swipe)
  var SLACK = 40;          // px: smaller differences than this are not worth a step of their own

  function paging() { return !!lenis && panelMode.matches && !menuOpen; }

  function nested(node) {
    return !!(node && node.closest && node.closest('textarea, select, [data-lenis-prevent], [data-lenis-prevent-wheel]'));
  }

  // The places a page turn can stop: the top of every panel, extra steps inside a panel taller
  // than the window, and the very bottom of the page.
  function stops() {
    var vh = window.innerHeight;
    var y0 = window.scrollY;
    var limit = lenis.limit;
    var raw = [];
    panels.forEach(function (p) {
      var top = p.getBoundingClientRect().top + y0;
      var extra = p.offsetHeight - vh;
      raw.push(top);
      if (extra > SLACK) {
        var steps = Math.ceil(extra / (vh * .85));
        for (var i = 1; i <= steps; i++) raw.push(top + Math.min(i * vh * .85, extra));
      }
    });
    raw = raw.map(function (y) { return Math.max(0, Math.min(limit, Math.round(y))); })
      .sort(function (a, b) { return a - b; });
    var out = [];
    raw.forEach(function (y) {
      if (!out.length || y - out[out.length - 1] > SLACK) out.push(y);
    });
    var last = out[out.length - 1];
    if (limit - last > 1) {
      if (limit - last <= SLACK) out[out.length - 1] = limit; else out.push(limit);
    }
    return out;
  }

  function glide(y, duration) {
    turning = true;
    clearTimeout(turnTimer);
    var done = function () { turning = false; clearTimeout(turnTimer); };
    // a safety net in case the animation is interrupted and never reports back
    turnTimer = setTimeout(done, duration * 1000 + 200);
    lenis.scrollTo(y, { duration: duration, easing: easeInOutCubic, onComplete: done });
  }

  function turn(dir) {
    var y = window.scrollY;
    var vh = window.innerHeight;
    var near = Math.max(8, Math.min(vh * .12, SLACK));
    var list = stops();
    var target = null;
    var i;
    if (dir > 0) {
      for (i = 0; i < list.length; i++) if (list[i] > y + near) { target = list[i]; break; }
      if (target === null) target = list[list.length - 1];
    } else {
      for (i = list.length - 1; i >= 0; i--) if (list[i] < y - near) { target = list[i]; break; }
      if (target === null) target = list[0];
    }
    if (Math.abs(target - y) < 1) return false;
    glide(target, 1.15);
    return true;
  }

  // Lenis passes every wheel event through here first. Returning false keeps Lenis out of it.
  function onVirtualScroll(data) {
    var e = data.event;
    if (!e || e.type !== 'wheel' || !paging() || e.ctrlKey || nested(e.target)) return true;
    if (Math.abs(data.deltaX) > Math.abs(data.deltaY)) return true; // sideways: back and forward swipes

    e.preventDefault();
    var now = performance.now();
    var size = Math.abs(data.deltaY);
    // A new gesture starts after a pause, or when the wheel suddenly speeds up again.
    // While a page is turning, everything counts as the same gesture.
    if (!turning && (now - wheelAt > QUIET || size > wheelSize * 1.8 + 4)) gestureUsed = false;
    wheelAt = now;
    wheelSize = size;
    if (turning || gestureUsed || size < 2) return false;
    if (turn(data.deltaY > 0 ? 1 : -1)) gestureUsed = true;
    return false;
  }

  if (typeof window.Lenis === 'function' && !reduce) {
    lenis = new window.Lenis({
      lerp: 0.1,          // smoothness: lower is floatier, higher is tighter
      autoRaf: true,      // Lenis runs its own animation loop
      smoothWheel: true,
      // keep normal scrolling inside text boxes and anything marked data-lenis-prevent
      prevent: function (node) { return Boolean(node.closest('textarea, [data-lenis-prevent]')); },
      virtualScroll: onVirtualScroll
    });
    window.siteScroll = lenis; // e.g. siteScroll.scrollTo('#cv')
  }

  // Page Up and Down, the arrows, Space, Home and End turn one panel too.
  document.addEventListener('keydown', function (e) {
    if (!paging() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    var dir = 0;
    switch (e.key) {
      case 'PageDown': case 'ArrowDown': dir = 1; break;
      case 'PageUp': case 'ArrowUp': dir = -1; break;
      case ' ': case 'Spacebar':
        if (t && t.closest && t.closest('button, summary, [role="button"]')) return; // Space presses buttons
        dir = e.shiftKey ? -1 : 1; break;
      case 'Home': dir = -2; break;
      case 'End': dir = 2; break;
      default: return;
    }
    e.preventDefault();
    if (turning) return;
    if (dir === 2) glide(lenis.limit, 1.6);
    else if (dir === -2) glide(0, 1.6);
    else turn(dir);
  });

  // In-page links glide to their panel and move the keyboard focus there.
  document.addEventListener('click', function (e) {
    if (!lenis || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    if (menuOpen) setMenu(false);
    var toTop = id === 'top' || id === 'main';
    var y = toTop ? 0 : Math.min(lenis.limit, el.getBoundingClientRect().top + window.scrollY);
    var far = Math.abs(y - window.scrollY) / window.innerHeight;
    glide(y, Math.min(1.9, 0.95 + far * 0.15));
    var focusTarget = toTop ? main : el;
    if (focusTarget) {
      if (!focusTarget.hasAttribute('tabindex')) focusTarget.setAttribute('tabindex', '-1');
      focusTarget.focus({ preventScroll: true });
    }
  });

  // Tabbing to a link in another panel lines that panel up instead of leaving the page half-way.
  function keyboardFocus(el) {
    try { return el.matches(':focus-visible'); } catch (err) { return true; }
  }
  document.addEventListener('focusin', function (e) {
    var el = e.target;
    if (!paging() || turning || !el || el === main || !el.closest || !el.closest('.panel') || !keyboardFocus(el)) return;
    requestAnimationFrame(function () {
      if (turning || document.activeElement !== el) return;
      var y0 = window.scrollY;
      var vh = window.innerHeight;
      var r = el.getBoundingClientRect();
      var top = r.top + y0 - bar.offsetHeight; // a stop must be at or above this to show the element below the bar
      var bottom = r.bottom + y0;
      var best = null;
      var fallback = null;
      stops().forEach(function (s) {
        if (s > top) return;
        fallback = s;
        if (bottom <= s + vh && (best === null || Math.abs(s - y0) < Math.abs(best - y0))) best = s;
      });
      if (best === null) best = fallback;
      if (best !== null && Math.abs(best - y0) > 2) glide(best, 0.9);
    });
  });

  /* ------------------------------------------------------------ header state */

  var links = {};
  $$('.bar-nav a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var current = null;

  function onScroll() {
    var y = window.scrollY;
    var vh = window.innerHeight;
    bar.classList.toggle('is-scrolled', y > 8);

    // dark text while the paper panels are under the bar
    if (paper) {
      var r = paper.getBoundingClientRect();
      var mid = bar.offsetHeight / 2;
      bar.classList.toggle('on-paper', r.top <= mid && r.bottom >= mid);
    }

    // the panel that fills most of the window is the current one
    var id = null;
    panels.forEach(function (p) { if (p.getBoundingClientRect().top <= vh * .45) id = p.id; });
    if (id !== current) {
      if (current && links[current]) links[current].removeAttribute('aria-current');
      if (id && links[id]) links[id].setAttribute('aria-current', 'true');
      current = id;
    }

    // the hero drifts up more slowly and fades as the next panel arrives
    if (lenis && heroIn) {
      var p = Math.min(1, y / vh);
      heroIn.style.transform = p > 0 ? 'translate3d(0,' + (y * .32).toFixed(1) + 'px,0)' : '';
      heroIn.style.opacity = p > 0 ? String(1 - p * .75) : '';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ------------------------------------------------------------ mobile menu */

  function setMenu(open) {
    menuOpen = open;
    bar.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
    if (main) main.inert = open;
    if (foot) foot.inert = open;
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(!menuOpen); });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && !lenis) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuOpen) { setMenu(false); toggle.focus(); }
    });
    var wide = media('(min-width: 900px)');
    if (wide.addEventListener) wide.addEventListener('change', function () { if (wide.matches && menuOpen) setMenu(false); });
  }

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
      el.textContent = fmt(target * easeOutExpo(p));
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
  }

  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { show(el, 0); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; });
      batch.forEach(function (e, i) {
        show(e.target, Math.min(i, 7) * 70);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    reveals.forEach(function (el) { io.observe(el); });
  }
})();
