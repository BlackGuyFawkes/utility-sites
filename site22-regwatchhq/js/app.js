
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

  function initSearch() {
    const input = document.getElementById('reg-search');
    const results = document.getElementById('search-results');
    if (!input || !results) return;

    let agencies = [];
    fetch('data/active-agencies.json').then(function(r) { return r.json(); }).then(function(data) {
      agencies = data;
    }).catch(function() {});

    input.addEventListener('input', function() {
      const q = this.value.trim().toLowerCase();
      if (q.length < 2) { results.style.display = 'none'; return; }
      const matches = agencies.filter(function(a) {
        return (a.name && a.name.toLowerCase().includes(q)) || (a.short_name && a.short_name.toLowerCase().includes(q));
      }).slice(0, 8);
      if (matches.length === 0) { results.innerHTML = '<div style="padding:0.75rem 1rem;color:var(--text-muted)">No agencies found</div>'; results.style.display = 'block'; return; }
      results.innerHTML = matches.map(function(a) {
        return '<a href="agency/' + a.slug + '.html" style="display:block;padding:0.75rem 1rem;border-bottom:1px solid var(--border);text-decoration:none">' +
          '<div style="font-weight:600;color:var(--text)">' + a.name + '</div>' +
          '<div style="font-size:0.75rem;color:var(--text-muted)">' + a.doc_count + ' recent documents</div>' +
          '</a>';
      }).join('');
      results.style.display = 'block';
    });

    document.addEventListener('click', function(e) {
      if (!input.contains(e.target) && !results.contains(e.target)) results.style.display = 'none';
    });
  }

  document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initMobileMenu();
    initSearch();
  });
})();
