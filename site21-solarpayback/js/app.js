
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
    const form = document.getElementById('solar-calc');
    if (!form) return;

    const psr = parseFloat(form.dataset.peakSun) || 5.0;
    const rate = parseFloat(form.dataset.rate) || 0.14;
    const stateItc = parseFloat(form.dataset.stateItc) || 0;
    const federalItc = 0.30;

    const sysSize = document.getElementById('calc-size');
    const costPerW = document.getElementById('calc-cost');
    const output = document.getElementById('calc-output');

    function calculate() {
      const sizeKw = parseFloat(sysSize.value) || 6;
      const costW = parseFloat(costPerW.value) || 3.00;
      const derate = 0.80;
      const degradation = 0.005;
      const escalation = 0.025;
      const discount = 0.04;
      const years = 25;

      const annualKwh = sizeKw * psr * 365 * derate;
      const grossCost = sizeKw * costW * 1000;
      const totalItc = federalItc + stateItc;
      const netCost = grossCost * (1 - Math.min(totalItc, 0.55));

      let totalSavings = 0;
      for (let y = 1; y <= years; y++) {
        const prod = annualKwh * Math.pow(1 - degradation, y - 1);
        const yrRate = rate * Math.pow(1 + escalation, y - 1);
        totalSavings += prod * yrRate / Math.pow(1 + discount, y - 1);
      }

      const payback = netCost / (annualKwh * rate);
      const npv = totalSavings - netCost;
      const roi = (totalSavings / netCost - 1) * 100;

      output.innerHTML =
        '<div class="calc-result">' +
        '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:1rem">' +
        '<div><div style="font-size:0.75rem;color:var(--text-muted)">Net System Cost</div><div class="big">$' + Math.round(netCost).toLocaleString() + '</div></div>' +
        '<div><div style="font-size:0.75rem;color:var(--text-muted)">25-Year NPV</div><div class="big" style="color:var(--success)">$' + Math.round(npv).toLocaleString() + '</div></div>' +
        '<div><div style="font-size:0.75rem;color:var(--text-muted)">Simple Payback</div><div class="big">' + payback.toFixed(1) + ' yrs</div></div>' +
        '<div><div style="font-size:0.75rem;color:var(--text-muted)">25-Year ROI</div><div class="big">' + roi.toFixed(0) + '%</div></div>' +
        '</div>' +
        '<p style="font-size:0.875rem;color:var(--text-muted);margin-top:0.75rem;margin-bottom:0">Annual production: ~' + Math.round(annualKwh).toLocaleString() + ' kWh. Assumes ' + (derate*100).toFixed(0) + '% system derating, ' + (degradation*100).toFixed(1) + '% annual degradation, ' + (escalation*100).toFixed(1) + '% utility escalation, ' + (discount*100).toFixed(0) + '% discount rate.</p>' +
        '</div>';
    }

    sysSize.addEventListener('input', calculate);
    costPerW.addEventListener('input', calculate);
    calculate();
  }

  document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initMobileMenu();
    initCalculator();
  });
})();
