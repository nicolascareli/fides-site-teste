(function () {
  'use strict';
  var toggle = document.querySelector('.menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  var backTop = document.querySelector('.back-to-top');
  var logos = document.querySelectorAll('.brand-img');

  function closeMenu() {
    if (!toggle || !mobileMenu) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
    mobileMenu.hidden = true;
  }
  if (toggle && mobileMenu) {
    toggle.addEventListener('click', function () {
      var isOpen = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Abrir menu' : 'Fechar menu');
      mobileMenu.hidden = isOpen;
    });
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 992) closeMenu();
    });
  }

  function updateBackToTop() {
    if (backTop) backTop.classList.toggle('is-visible', window.scrollY > 600);
  }
  if (backTop) {
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    updateBackToTop();
  }

  function useFallbackForLogo(img) {
    if (!img || img.naturalWidth > 0) return;
    img.style.display = 'none';
    var fallback = img.nextElementSibling;
    if (fallback && fallback.classList.contains('brand-fallback')) fallback.style.display = 'flex';
  }
  logos.forEach(function (img) {
    img.addEventListener('error', function () { useFallbackForLogo(img); });
    if (img.complete && !img.naturalWidth) useFallbackForLogo(img);
  });

  var copyright = document.getElementById('copyright-year');
  if (copyright) copyright.textContent = String(new Date().getFullYear());
})();
