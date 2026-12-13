(function () {
  var $$ = function (s) { return Array.from(document.querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Progress bar and current section in the menu
  var bar = document.getElementById('progress');
  function onScroll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
    var current = '';
    $$('main section[id]').forEach(function (s) {
      if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id;
    });
    $$('nav a').forEach(function (a) {
      var here = a.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '');
      a.classList.toggle('active', here || (current !== '' && a.hash === '#' + current));
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Fade in while scrolling
  if (!calm && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    });
    $$('main h2, main article, .gallery a').forEach(function (el) {
      el.classList.add('reveal'); io.observe(el);
    });
  }

  // Project filters
  $$('.filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.filter;
      $$('.filters button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      $$('#projects article').forEach(function (a) {
        a.hidden = f !== 'all' && !a.dataset.cat.split(' ').includes(f);
      });
    });
  });

  // Click a gallery photo to enlarge; click again to close
  var box = document.createElement('dialog');
  var big = document.createElement('img');
  box.appendChild(big); document.body.appendChild(box);
  box.addEventListener('click', function () { box.close(); });
  $$('.gallery a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); big.src = a.href; big.alt = a.querySelector('img').alt; box.showModal();
    });
  });

  // Drifting "cells" behind the introduction
  var cv = document.getElementById('cells');
  if (!cv || calm) return;
  var ctx = cv.getContext('2d'), cells = [];
  function size() {
    cv.width = cv.clientWidth; cv.height = cv.clientHeight;
    cells = Array.from({ length: 28 }, function () {
      return { x: Math.random() * cv.width, y: Math.random() * cv.height,
               r: 6 + Math.random() * 14, vx: Math.random() * .3 - .15, vy: Math.random() * .3 - .15 };
    });
  }
  function draw() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    cells.forEach(function (c) {
      c.x = (c.x + c.vx + cv.width) % cv.width;
      c.y = (c.y + c.vy + cv.height) % cv.height;
      ctx.strokeStyle = 'rgba(100,130,200,.25)';
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(214,166,46,.35)';
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r / 3.5, 0, 7); ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  addEventListener('resize', size);
  size(); draw();
})();
