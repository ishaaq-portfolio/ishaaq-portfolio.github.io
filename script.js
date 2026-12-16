(function () {
  'use strict';

  var nav = document.getElementById('nav');
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  var toast = document.getElementById('toast');
  var timer;

  // Footer year
  document.getElementById('yr').textContent = new Date().getFullYear();

  // Header shadow on scroll
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Highlight the current section in the navigation
  var links = {};
  menu.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id === 'professional' ? 'technical' : en.target.id;
        Object.keys(links).forEach(function (k) { links[k].classList.toggle('active', k === id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { io.observe(s); });
  }

  // Small message for links that are still placeholders
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('show'); }, 2800);
  }
  document.querySelectorAll('[data-soon]').forEach(function (a) {
    a.setAttribute('aria-disabled', 'true');
    a.addEventListener('click', function (e) { e.preventDefault(); say(a.getAttribute('data-soon')); });
  });

  // CV button: downloads the file if it exists, otherwise explains
  var cv = document.getElementById('cv');
  cv.addEventListener('click', function (e) {
    e.preventDefault();
    fetch(cv.getAttribute('href'), { method: 'HEAD' }).then(function (r) {
      if (r.ok) { window.location.href = cv.getAttribute('href'); }
      else { say('CV coming soon. It will be available here shortly.'); }
    }).catch(function () { say('CV coming soon. It will be available here shortly.'); });
  });
})();
