
// ============================================
// ChemSafetyIQ — Site 15: Chemical Safety / SDS Directory
// Shared Platform: SiteForge v1.0
// ============================================

(function() {
  'use strict';

  // --- Theme Toggle (Zero FOUC handled by inline head script) ---
  function initTheme() {
    const toggle = document.getElementById('theme-toggle');
    if (!toggle) return;

    toggle.addEventListener('click', function() {
      const html = document.documentElement;
      const isDark = html.classList.contains('dark');
      if (isDark) {
        html.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      } else {
        html.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      }
    });
  }

  // --- Mobile Menu ---
  function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const nav = document.getElementById('mobile-nav');
    if (!btn || !nav) return;

    btn.addEventListener('click', function() {
      nav.classList.toggle('open');
      const isOpen = nav.classList.contains('open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Close on link click
    nav.querySelectorAll('a').forEach(function(link) {
      link.addEventListener('click', function() {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // --- Search ---
  let chemicalsData = [];

  async function initSearch() {
    const input = document.getElementById('chem-search');
    const results = document.getElementById('search-results');
    if (!input || !results) return;

    // Load chemical data
    try {
      const res = await fetch('data/chemicals.json');
      chemicalsData = await res.json();
    } catch (e) {
      console.warn('Could not load chemicals data for search');
      return;
    }

    input.addEventListener('input', function() {
      const q = this.value.trim().toLowerCase();
      if (q.length < 2) {
        results.classList.remove('open');
        return;
      }

      const matches = chemicalsData.filter(function(c) {
        return (c.name && c.name.toLowerCase().includes(q)) ||
               (c.formula && c.formula.toLowerCase().includes(q)) ||
               (c.synonyms && c.synonyms.some(function(s) { return s.toLowerCase().includes(q); }));
      }).slice(0, 8);

      if (matches.length === 0) {
        results.innerHTML = '<div class="search-result-item"><span class="name">No results found</span></div>';
        results.classList.add('open');
        return;
      }

      results.innerHTML = matches.map(function(c) {
        const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        return '<a href="chemical/' + slug + '.html" class="search-result-item" style="text-decoration:none">' +
          '<div class="name">' + escapeHtml(c.name) + '</div>' +
          '<div class="formula">' + escapeHtml(c.formula || '') + ' · CID ' + c.cid + '</div>' +
          '</a>';
      }).join('');
      results.classList.add('open');
    });

    // Close on outside click
    document.addEventListener('click', function(e) {
      if (!input.contains(e.target) && !results.contains(e.target)) {
        results.classList.remove('open');
      }
    });

    // Keyboard navigation
    input.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        results.classList.remove('open');
        input.blur();
      }
    });
  }

  function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // --- Table Sorting ---
  function initTableSort() {
    document.querySelectorAll('table[data-sortable]').forEach(function(table) {
      const headers = table.querySelectorAll('th');
      headers.forEach(function(th, colIndex) {
        if (th.dataset.sort === 'false') return;
        th.style.cursor = 'pointer';
        th.addEventListener('click', function() {
          const tbody = table.querySelector('tbody');
          const rows = Array.from(tbody.querySelectorAll('tr'));
          const isNumeric = th.dataset.type === 'number';
          const currentDir = th.dataset.dir === 'asc' ? 'desc' : 'asc';

          headers.forEach(function(h) { delete h.dataset.dir; });
          th.dataset.dir = currentDir;

          rows.sort(function(a, b) {
            const aText = a.children[colIndex].textContent.trim();
            const bText = b.children[colIndex].textContent.trim();
            if (isNumeric) {
              return currentDir === 'asc' ? parseFloat(aText) - parseFloat(bText) : parseFloat(bText) - parseFloat(aText);
            }
            return currentDir === 'asc' ? aText.localeCompare(bText) : bText.localeCompare(aText);
          });

          rows.forEach(function(row) { tbody.appendChild(row); });
        });
      });
    });
  }

  // --- Initialize ---
  document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initMobileMenu();
    initSearch();
    initTableSort();
  });
})();
