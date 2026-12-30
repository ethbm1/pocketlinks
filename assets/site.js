/* Pocket Links website. The page works without this file. */
(function () {
  'use strict';
  var root = document.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  root.classList.add('js');

  /* Sections fade in once, as they arrive. */
  var arriving = document.querySelectorAll('.in');
  document.querySelectorAll('.row ul, .courses, .modes').forEach(function (group) {
    var across = group.matches('.courses') ? 3 : group.matches('.modes') ? 2 : 4;
    Array.prototype.forEach.call(group.children, function (el, i) { el.style.setProperty('--d', (i % across) * 0.09 + 's'); });
  });
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('on'); seen.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    arriving.forEach(function (el) { seen.observe(el); });
  } else arriving.forEach(function (el) { el.classList.add('on'); });

  /* Each film takes over from its first picture and plays silently while it's on screen.
     It waits for a tap if motion or data is being saved. */
  var narrow = matchMedia('(max-width:759px)');
  document.querySelectorAll('.film, .clip').forEach(function (box) {
    var film = box.querySelector('video'), button = box.querySelector('.pause');
    var wanted = !calm.matches && !(navigator.connection || {}).saveData;
    var inView = !('IntersectionObserver' in window);
    var pick = function () {
      var src = film.dataset[narrow.matches ? 'tall' : 'wide'];
      if (src && film.getAttribute('src') !== src) { film.classList.remove('on'); film.src = src; }
    };
    var run = function () {
      if (wanted && inView) { pick(); var p = film.play(); if (p) p.catch(function () {}); } else film.pause();
      button.classList.toggle('off', !wanted);
      button.setAttribute('aria-label', wanted ? 'Pause film' : 'Play film');
    };
    film.addEventListener('playing', function () { film.classList.add('on'); });
    button.hidden = false;
    button.addEventListener('click', function () { wanted = !wanted; run(); });
    narrow.addEventListener('change', run);
    if (!inView) new IntersectionObserver(function (e) { inView = e[e.length - 1].isIntersecting; run(); }, { threshold: 0.2 }).observe(box);
    run();
  });

  /* The row scrolls natively. Buttons and arrow keys move it one picture at a time. */
  var row = document.querySelector('.row');
  if (row) {
    var arrows = document.querySelector('.arrows');
    var back = arrows.children[0], next = arrows.children[1];
    var items = row.querySelectorAll('li');
    var step = function (dir) {
      var by = items[1].offsetLeft - items[0].offsetLeft;
      row.scrollBy({ left: dir * by, behavior: calm.matches ? 'auto' : 'smooth' });
    };
    var mark = function () {
      back.setAttribute('aria-disabled', String(row.scrollLeft < 4));
      next.setAttribute('aria-disabled', String(row.scrollLeft > row.scrollWidth - row.clientWidth - 4));
    };
    arrows.hidden = false;
    back.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    row.addEventListener('keydown', function (e) {
      if (e.target !== row || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { step(e.key === 'ArrowRight' ? 1 : -1); e.preventDefault(); }
    });
    row.addEventListener('scroll', mark, { passive: true });
    addEventListener('resize', mark);
    mark();
  }
})();
