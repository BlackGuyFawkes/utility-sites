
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
    const form = document.getElementById('hp-calc');
    if (!form) return;
    const output = document.getElementById('calc-output');
    const sqft = document.getElementById('calc-sqft');
    const hdd = parseFloat(form.dataset.hdd) || 3000;
    const cdd = parseFloat(form.dataset.cdd) || 2000;
    const elecRate = parseFloat(form.dataset.elecRate) || 0.14;
    const gasRate = parseFloat(form.dataset.gasRate) || 1.20;

    function calculate() {
      const size = parseFloat(sqft.value) || 2000;
      const tons = Math.max(1.5, Math.ceil(size / 600));

      // Heat pump: ~$2,500/ton installed, COP 3.0
      const hpInstall = tons * 3200;
      const hpAnnualElec = (hdd * 0.8 * size / 1000 / 3.0) * elecRate / 100;
      const hpAnnualCool = (cdd * 0.6 * size / 1000 / 3.5) * elecRate / 100;
      const hpAnnual = hpAnnualElec + hpAnnualCool;

      // Furnace + AC: ~$2,000/ton furnace, ~$2,500/ton AC
      const furnaceInstall = tons * 2500;
      const acInstall = tons * 2800;
      const gasAnnual = (hdd * 0.8 * size / 1000 / 80) * gasRate * 100;
      const acAnnualElec = (cdd * 0.6 * size / 1000 / 3.0) * elecRate / 100;
      const gasAcAnnual = gasAnnual + acAnnualElec;

      const savings = gasAcAnnual - hpAnnual;
      const payback = savings > 0 ? (hpInstall - furnaceInstall - acInstall) / savings : 0;

      output.innerHTML =
        '<div class="calc-result">' +
        '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:1rem">' +
        '<div><div style="font-size:0.75rem;color:var(--text-muted)">Heat Pump Install</div><div class="big">$' + Math.round(hpInstall).toLocaleString() + '</div></div>' +
        '<div><div style="font-size:0.75rem;color:var(--text-muted)">Furnace+AC Install</div><div class="big">$' + Math.round(furnaceInstall + acInstall).toLocaleString() + '</div></div>' +
        '<div><div style="font-size:0.75rem;color:var(--text-muted)">Heat Pump Annual</div><div class="big">$' + Math.round(hpAnnual).toLocaleString() + '</div></div>' +
        '<div><div style="font-size:0.75rem;color:var(--text-muted)">Furnace+AC Annual</div><div class="big">$' + Math.round(gasAcAnnual).toLocaleString() + '</div></div>' +
        '</div>' +
        '<p style="font-size:0.875rem;color:var(--text-muted);margin-top:0.75rem;margin-bottom:0">Estimated for ' + size + ' sq ft, ' + tons + '-ton system. Assumes heat pump COP 3.0, furnace 80% AFUE, AC SEER 16. Actual costs vary by equipment, contractor, and home efficiency.</p>' +
        '</div>';
    }
    if (sqft) sqft.addEventListener('input', calculate);
    calculate();
  }
  document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initMobileMenu();
    initCalculator();
  });
})();
