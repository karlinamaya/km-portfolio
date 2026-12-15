// Shared behavior for every page.

// Light/dark toggle (the saved theme is applied by a small inline script in each <head>)
(function () {
  var b = document.getElementById('tog'), r = document.documentElement;
  if (!b) return;
  b.addEventListener('click', function () {
    var n = r.dataset.theme === 'dark' ? 'light' : 'dark';
    r.dataset.theme = n;
    try { localStorage.setItem('theme-v6', n); } catch (e) {}
  });
})();

// Email links: the address is split across data-u and data-d in the HTML so
// spam bots that scrape page text don't find it; browsers put it back together.
document.querySelectorAll('[data-u][data-d]').forEach(function (a) {
  var m = a.dataset.u + '@' + a.dataset.d;
  a.href = 'mailto:' + m;
  if (!a.hasAttribute('data-show')) return;
  // Visible text lives in .mail-t when present, so the copy icon next to it survives
  var label = a.querySelector('.mail-t') || a;
  var status = document.getElementById('mail-status');
  label.textContent = m;

  // The visible address copies itself on click, shows a checkmark and briefly says so.
  // Screen readers hear the confirmation through the #mail-status live region.
  // If copying isn't allowed, the click opens an email as usual.
  if (!navigator.clipboard) return;
  a.title = 'Click to copy';
  a.setAttribute('aria-label', m + ', copy email address');
  var t;
  a.addEventListener('click', function (e) {
    e.preventDefault();
    navigator.clipboard.writeText(m).then(function () {
      label.textContent = 'Copied to clipboard';
      a.classList.add('copied');
      if (status) status.textContent = 'Email address copied to clipboard';
      clearTimeout(t);
      t = setTimeout(function () {
        label.textContent = m;
        a.classList.remove('copied');
        if (status) status.textContent = '';
      }, 1600);
    }, function () { location.href = 'mailto:' + m; });
  });
});

var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Fade project cards in as they scroll into view (home page)
(function () {
  var items = document.querySelectorAll('.project');
  if (!items.length) return;
  if (!('IntersectionObserver' in window) || reduceMotion) {
    items.forEach(function (p) { p.classList.add('in'); });
    return;
  }
  var o = new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); }
    });
  }, { threshold: .15 });
  items.forEach(function (p) { o.observe(p); });
})();

// Reading progress bar (case studies)
(function () {
  var bar = document.getElementById('progress');
  if (!bar) return;
  function p() {
    var h = document.documentElement, m = h.scrollHeight - h.clientHeight;
    bar.style.transform = 'scaleX(' + (m > 0 ? h.scrollTop / m : 0) + ')';
  }
  addEventListener('scroll', p, { passive: true });
  p();
})();

// Carousels: swipe/scroll, prev/next, dots, arrow keys, and gentle autoplay
// that pauses on hover or focus and is off for people who prefer reduced motion.
document.querySelectorAll('.carousel').forEach(function (c) {
  var track = c.querySelector('.track');
  var slides = track.children;
  var dots = c.querySelector('.dots');
  var label = c.getAttribute('aria-label') || 'Slide';
  var index = 0, timer = null, paused = false;

  for (var i = 0; i < slides.length; i++) {
    var d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', label + ' ' + (i + 1) + ' of ' + slides.length);
    d.addEventListener('click', go.bind(null, i));
    dots.appendChild(d);
  }

  function mark() {
    [].forEach.call(dots.children, function (d, i) { d.setAttribute('aria-current', i === index); });
  }
  function go(i) {
    index = (i + slides.length) % slides.length;
    track.scrollTo({ left: slides[index].offsetLeft - track.offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
    mark();
  }

  c.querySelector('.prev').addEventListener('click', function () { go(index - 1); });
  c.querySelector('.next-slide').addEventListener('click', function () { go(index + 1); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
  });

  // Keep the dots in sync when someone swipes or scrolls the track
  var t;
  track.addEventListener('scroll', function () {
    clearTimeout(t);
    t = setTimeout(function () {
      var i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== index) { index = i; mark(); }
    }, 80);
  }, { passive: true });

  ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) { c.addEventListener(ev, function () { paused = true; }, { passive: true }); });
  ['mouseleave', 'focusout'].forEach(function (ev) { c.addEventListener(ev, function () { paused = false; }); });

  if (!reduceMotion && !c.hasAttribute('data-manual')) {
    timer = setInterval(function () {
      if (!paused && !document.hidden) go(index + 1);
    }, 3500);
  }
  mark();
});

// Tabs (case study component sets). Without JavaScript every panel shows.
document.querySelectorAll('.tabs').forEach(function (t) {
  var tabs = t.querySelectorAll('[role=tab]'), panels = t.querySelectorAll('[role=tabpanel]');
  function show(i) {
    tabs.forEach(function (b, j) { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
    panels.forEach(function (p, j) { p.hidden = i !== j; });
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { show(i); });
    b.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (k) { var n = (i + k + tabs.length) % tabs.length; show(n); tabs[n].focus(); }
    });
  });
  t.classList.add('tabbed');
  show(0);
});
