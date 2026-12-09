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

  if (!reduceMotion) {
    timer = setInterval(function () {
      if (!paused && !document.hidden) go(index + 1);
    }, 3500);
  }
  mark();
});
