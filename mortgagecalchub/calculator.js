
    // Down payment percentage update
    const homePriceInput = document.getElementById('mp-home-price');
    const downPaymentInput = document.getElementById('mp-down-payment');
    const downPercentLabel = document.getElementById('mp-down-percent');

    function updateDownPercent() {
        const price = parseFloat(homePriceInput?.value) || 0;
        const down = parseFloat(downPaymentInput?.value) || 0;
        if (price > 0 && downPercentLabel) {
            const pct = ((down / price) * 100).toFixed(1);
            downPercentLabel.textContent = `${pct}% down payment${pct < 20 ? ' — PMI required' : ' — No PMI needed'}`;
            downPercentLabel.style.color = pct < 20 ? '#d97706' : '#059669';
        }
    }

    if (homePriceInput) homePriceInput.addEventListener('input', updateDownPercent);
    if (downPaymentInput) downPaymentInput.addEventListener('input', updateDownPercent);

    console.log('MortgageCalcHub loaded successfully. All calculators ready.');
});

// Analytics placeholder
function trackEvent(eventName, params) {
    if (typeof gtag !== 'undefined') {
        gtag('event', eventName, params);
    }
}

document.querySelectorAll('.btn-calculate').forEach(btn => {
    btn.addEventListener('click', function() {
        const calcType = this.closest('.calculator-section')?.id;
        if (calcType) trackEvent('calculator_used', { calculator_type: calcType });
    });
});
