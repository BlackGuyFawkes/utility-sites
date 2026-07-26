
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

  function initCalculator() {
    const form = document.getElementById('reloc-calc');
    if (!form) return;
    const output = document.getElementById('calc-output');
    const salaryInput = document.getElementById('calc-salary');
    const fromSelect = document.getElementById('calc-from');
    const toSelect = document.getElementById('calc-to');

    function calculate() {
      const salary = parseFloat(salaryInput.value) || 75000;
      const fromIdx = parseInt(fromSelect.value);
      const toIdx = parseInt(toSelect.value);
      if (isNaN(fromIdx) || isNaN(toIdx)) return;

      const metros = window.METROS_DATA || [];
      const from = metros[fromIdx];
      const to = metros[toIdx];
      if (!from || !to) return;

      const equivSalary = salary * (to.col_index / from.col_index);
      const housingEquiv = salary * (to.housing_index / from.housing_index);
      const salaryDiff = equivSalary - salary;
      const pctDiff = ((to.col_index / from.col_index) - 1) * 100;

      let badge = pctDiff > 0 ? 'badge-red' : 'badge-green';
      let diffText = pctDiff > 0 ? '+' + pctDiff.toFixed(1) + '% more expensive' : pctDiff.toFixed(1) + '% less expensive';

      output.innerHTML =
        '<div class="calc-result">' +
        '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:1rem">' +
        '<div><div style="font-size:0.75rem;color:var(--text-muted)">Equivalent Salary in ' + to.name + '</div><div class="big">$' + Math.round(equivSalary).toLocaleString() + '</div></div>' +
        '<div><div style="font-size:0.75rem;color:var(--text-muted)">Housing-Adjusted Salary</div><div class="big">$' + Math.round(housingEquiv).toLocaleString() + '</div></div>' +
        '<div><div style="font-size:0.75rem;color:var(--text-muted)">COL Difference</div><div class="big"><span class="badge ' + badge + '">' + diffText + '</span></div></div>' +
        '<div><div style="font-size:0.75rem;color:var(--text-muted)">Annual Impact</div><div class="big" style="color:' + (salaryDiff > 0 ? 'var(--danger)' : 'var(--success)') + '">' + (salaryDiff > 0 ? '+$' : '-$') + Math.abs(Math.round(salaryDiff)).toLocaleString() + '</div></div>' +
        '</div>' +
        '<p style="font-size:0.875rem;color:var(--text-muted);margin-top:0.75rem;margin-bottom:0">Based on composite cost-of-living index. Housing-adjusted figure uses housing-only index. Actual costs vary by neighborhood and lifestyle.</p>' +
        '</div>';
    }

    if (salaryInput) salaryInput.addEventListener('input', calculate);
    if (fromSelect) fromSelect.addEventListener('change', calculate);
    if (toSelect) toSelect.addEventListener('change', calculate);
    calculate();
  }

  document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initMobileMenu();
    initCalculator();
  });
})();
