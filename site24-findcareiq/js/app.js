
(function() {
  'use strict';
  function initTheme() {
    const toggle = document.getElementById('theme-toggle');
    if (!toggle) return;
    toggle.addEventListener('click', function() {
      const html = document.documentElement;
      const isDark = html.classList.contains('dark');
      if (isDark) { html.classList.remove('dark'); localStorage.setItem('theme', 'light'); }
      else { html.classList.add('dark'); localStorage.setItem('theme', 'dark'); }
    });
  }
  function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const nav = document.getElementById('mobile-nav');
    if (!btn || !nav) return;
    btn.addEventListener('click', function() {
      nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', nav.classList.contains('open') ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function(link) {
      link.addEventListener('click', function() { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); });
    });
  }
  document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initMobileMenu();
  });
})();
