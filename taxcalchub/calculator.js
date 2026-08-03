// ============================================================
// TaxCalcHub — Complete Tax Calculation Engine (2026)
// Pure JavaScript, no backend required
// ============================================================

// ==================== 2026 IRS TAX DATA ====================

const IRS_2026 = {
    standardDeduction: {
        single: 15750,
        married_joint: 31500,
        married_separate: 15750,
        head_household: 23625
    },
    additionalStandardDeduction: {
        single: 1950,
        married_joint: 1950,
        married_separate: 1950,
        head_household: 1950
    },
    brackets: {
        single: [
            { rate: 0.10, limit: 11925 },
            { rate: 0.12, limit: 48475 },
            { rate: 0.22, limit: 103350 },
            { rate: 0.24, limit: 197300 },
            { rate: 0.32, limit: 250525 },
            { rate: 0.35, limit: 626350 },
            { rate: 0.37, limit: Infinity }
        ],
        married_joint: [
            { rate: 0.10, limit: 23850 },
            { rate: 0.12, limit: 96950 },
            { rate: 0.22, limit: 206700 },
            { rate: 0.24, limit: 394600 },
            { rate: 0.32, limit: 501050 },
            { rate: 0.35, limit: 751600 },
            { rate: 0.37, limit: Infinity }
        ],
        married_separate: [
            { rate: 0.10, limit: 11925 },
            { rate: 0.12, limit: 48475 },
            { rate: 0.22, limit: 103350 },
            { rate: 0.24, limit: 197300 },
            { rate: 0.32, limit: 250525 },
            { rate: 0.35, limit: 375800 },
            { rate: 0.37, limit: Infinity }
        ],
        head_household: [
            { rate: 0.10, limit: 17000 },
            { rate: 0.12, limit: 64850 },
            { rate: 0.22, limit: 103350 },
            { rate: 0.24, limit: 197300 },
            { rate: 0.32, limit: 250500 },
            { rate: 0.35, limit: 626350 },
            { rate: 0.37, limit: Infinity }
        ]
    },
    ssWageBase: 184500,
    401kLimit: 24500,
    401kCatchUp: 32500,
    401kSuperCatchUp: 35750,
    iraLimit: 7000,
    iraCatchUp: 8750,
    hsaLimitIndividual: 4300,
    hsaLimitFamily: 8550,
    childTaxCredit: 2000,
    childTaxCreditPhaseOut: {
        single: 200000,
        married_joint: 400000,
        married_separate: 200000,
        head_household: 200000
    },
    eitc: {
        noChildren: { maxIncome: 18591, maxCredit: 649 },
        oneChild: { maxIncome: 49199, maxCredit: 4328 },
        twoChildren: { maxIncome: 55768, maxCredit: 7152 },
        threePlus: { maxIncome: 59899, maxCredit: 8046 }
    }
};

// ==================== STATE TAX DATA (2026) ====================

const STATE_TAX_2026 = {
    noTax: ['ak', 'fl', 'nv', 'sd', 'tn', 'tx', 'wa', 'wy'],
    flat: {
        az: { rate: 0.025 },
        co: { rate: 0.044 },
        ga: { rate: 0.0539 },
        id: { rate: 0.058 },
        il: { rate: 0.0495 },
        in: { rate: 0.0305 },
        ky: { rate: 0.04 },
        ma: { rate: 0.05 },
        mi: { rate: 0.0425 },
        ms: { rate: 0.047 },
        nc: { rate: 0.0425 },
        pa: { rate: 0.0307 },
        ut: { rate: 0.0465 },
        wv: { rate: 0.045 }
    },
    progressive: {
        ca: {
            brackets: [
                { limit: 10412, rate: 0.01 },
                { limit: 24684, rate: 0.02 },
                { limit: 38959, rate: 0.04 },
                { limit: 54081, rate: 0.06 },
                { limit: 68350, rate: 0.08 },
                { limit: 348137, rate: 0.093 },
                { limit: 417721, rate: 0.103 },
                { limit: 696202, rate: 0.113 },
                { limit: 1000000, rate: 0.123 },
                { limit: Infinity, rate: 0.133 }
            ]
        },
        ny: {
            brackets: [
                { limit: 8500, rate: 0.04 },
                { limit: 11700, rate: 0.045 },
                { limit: 13900, rate: 0.0525 },
                { limit: 80650, rate: 0.059 },
                { limit: 215400, rate: 0.0597 },
                { limit: 1077550, rate: 0.0633 },
                { limit: 5000000, rate: 0.0685 },
                { limit: 25000000, rate: 0.0965 },
                { limit: Infinity, rate: 0.109 }
            ]
        },
        nj: {
            brackets: [
                { limit: 20000, rate: 0.014 },
                { limit: 35000, rate: 0.0175 },
                { limit: 50000, rate: 0.035 },
                { limit: 75000, rate: 0.05525 },
                { limit: 500000, rate: 0.0637 },
                { limit: 1000000, rate: 0.0897 },
                { limit: Infinity, rate: 0.1075 }
            ]
        },
        or: {
            brackets: [
                { limit: 4300, rate: 0.0475 },
                { limit: 10750, rate: 0.0675 },
                { limit: 125000, rate: 0.0875 },
                { limit: Infinity, rate: 0.099 }
            ]
        },
        mn: {
            brackets: [
                { limit: 31690, rate: 0.0535 },
                { limit: 104090, rate: 0.068 },
                { limit: 193240, rate: 0.0785 },
                { limit: Infinity, rate: 0.0985 }
            ]
        },
        hi: {
            brackets: [
                { limit: 4800, rate: 0.014 },
                { limit: 9600, rate: 0.032 },
                { limit: 19200, rate: 0.055 },
                { limit: 28800, rate: 0.064 },
                { limit: 38400, rate: 0.068 },
                { limit: 48000, rate: 0.072 },
                { limit: 72000, rate: 0.076 },
                { limit: 96000, rate: 0.079 },
                { limit: 300000, rate: 0.0825 },
                { limit: 350000, rate: 0.09 },
                { limit: 400000, rate: 0.10 },
                { limit: Infinity, rate: 0.11 }
            ]
        },
        vt: {
            brackets: [
                { limit: 47999, rate: 0.0335 },
                { limit: 109999, rate: 0.066 },
                { limit: 183999, rate: 0.076 },
                { limit: 279999, rate: 0.0875 },
                { limit: Infinity, rate: 0.0875 }
            ]
        },
        ia: {
            brackets: [
                { limit: 8000, rate: 0.044 },
                { limit: 40000, rate: 0.0482 },
                { limit: 80000, rate: 0.057 },
                { limit: 150000, rate: 0.0648 },
                { limit: 250000, rate: 0.0675 },
                { limit: Infinity, rate: 0.075 }
            ]
        },
        mo: {
            brackets: [
                { limit: 1237, rate: 0.0 },
                { limit: 2474, rate: 0.02 },
                { limit: 3711, rate: 0.025 },
                { limit: 4948, rate: 0.03 },
                { limit: 6185, rate: 0.035 },
                { limit: 7422, rate: 0.04 },
                { limit: 8659, rate: 0.045 },
                { limit: 9896, rate: 0.05 },
                { limit: Infinity, rate: 0.054 }
            ]
        },
        ok: {
            brackets: [
                { limit: 5000, rate: 0.0025 },
                { limit: 7500, rate: 0.0075 },
                { limit: 10000, rate: 0.0175 },
                { limit: Infinity, rate: 0.0475 }
            ]
        },
        al: {
            brackets: [
                { limit: 500, rate: 0.02 },
                { limit: 3000, rate: 0.04 },
                { limit: Infinity, rate: 0.05 }
            ]
        },
        ar: {
            brackets: [
                { limit: 5875, rate: 0.02 },
                { limit: 11750, rate: 0.04 },
                { limit: Infinity, rate: 0.045 }
            ]
        },
        ct: {
            brackets: [
                { limit: 10000, rate: 0.02 },
                { limit: 50000, rate: 0.045 },
                { limit: 100000, rate: 0.055 },
                { limit: 200000, rate: 0.06 },
                { limit: 250000, rate: 0.065 },
                { limit: 500000, rate: 0.069 },
                { limit: Infinity, rate: 0.0699 }
            ]
        },
        de: {
            brackets: [
                { limit: 5000, rate: 0.0 },
                { limit: 10000, rate: 0.022 },
                { limit: 20000, rate: 0.039 },
                { limit: 25000, rate: 0.048 },
                { limit: 60000, rate: 0.052 },
                { limit: Infinity, rate: 0.0555 }
            ]
        },
        la: {
            brackets: [
                { limit: 12500, rate: 0.0185 },
                { limit: 50000, rate: 0.035 },
                { limit: Infinity, rate: 0.0425 }
            ]
        },
        me: {
            brackets: [
                { limit: 26000, rate: 0.058 },
                { limit: 60999, rate: 0.0675 },
                { limit: Infinity, rate: 0.0715 }
            ]
        },
        md: {
            brackets: [
                { limit: 1000, rate: 0.02 },
                { limit: 2000, rate: 0.03 },
                { limit: 3000, rate: 0.04 },
                { limit: 100000, rate: 0.0475 },
                { limit: 125000, rate: 0.05 },
                { limit: 150000, rate: 0.0525 },
                { limit: 250000, rate: 0.055 },
                { limit: Infinity, rate: 0.0575 }
            ]
        },
        ne: {
            brackets: [
                { limit: 3749, rate: 0.0246 },
                { limit: 22499, rate: 0.0351 },
                { limit: 29499, rate: 0.0501 },
                { limit: Infinity, rate: 0.0584 }
            ]
        },
        nm: {
            brackets: [
                { limit: 6000, rate: 0.017 },
                { limit: 16000, rate: 0.032 },
                { limit: 24000, rate: 0.047 },
                { limit: 315000, rate: 0.047 },
                { limit: Infinity, rate: 0.059 }
            ]
        },
        nd: {
            brackets: [
                { limit: 44725, rate: 0.0 },
                { limit: 89549, rate: 0.0195 },
                { limit: 179099, rate: 0.025 },
                { limit: 447699, rate: 0.0264 },
                { limit: Infinity, rate: 0.029 }
            ]
        },
        oh: {
            brackets: [
                { limit: 26050, rate: 0.0 },
                { limit: 92150, rate: 0.0275 },
                { limit: 115650, rate: 0.033 },
                { limit: 231300, rate: 0.035 },
                { limit: Infinity, rate: 0.0399 }
            ]
        },
        ri: {
            brackets: [
                { limit: 77450, rate: 0.0375 },
                { limit: 176050, rate: 0.0475 },
                { limit: Infinity, rate: 0.0599 }
            ]
        },
        sc: {
            brackets: [
                { limit: 3700, rate: 0.0 },
                { limit: 7400, rate: 0.03 },
                { limit: 11100, rate: 0.04 },
                { limit: 14800, rate: 0.05 },
                { limit: 18500, rate: 0.06 },
                { limit: Infinity, rate: 0.065 }
            ]
        },
        va: {
            brackets: [
                { limit: 3000, rate: 0.02 },
                { limit: 5000, rate: 0.03 },
                { limit: 17000, rate: 0.05 },
                { limit: Infinity, rate: 0.0575 }
            ]
        },
        wi: {
            brackets: [
                { limit: 14190, rate: 0.035 },
                { limit: 28360, rate: 0.044 },
                { limit: 425640, rate: 0.053 },
                { limit: 569130, rate: 0.065 },
                { limit: Infinity, rate: 0.0765 }
            ]
        },
        dc: {
            brackets: [
                { limit: 10000, rate: 0.04 },
                { limit: 40000, rate: 0.06 },
                { limit: 60000, rate: 0.065 },
                { limit: 250000, rate: 0.085 },
                { limit: 500000, rate: 0.0925 },
                { limit: 1000000, rate: 0.0975 },
                { limit: Infinity, rate: 0.1075 }
            ]
        },
        mt: {
            brackets: [
                { limit: 0, rate: 0.0 },
                { limit: 20000, rate: 0.049 },
                { limit: 50000, rate: 0.06 },
                { limit: 100000, rate: 0.065 },
                { limit: Infinity, rate: 0.069 }
            ]
        },
        ks: {
            brackets: [
                { limit: 15000, rate: 0.031 },
                { limit: 30000, rate: 0.0525 },
                { limit: 60000, rate: 0.057 },
                { limit: Infinity, rate: 0.059 }
            ]
        }
    }
};

// ==================== UTILITY FUNCTIONS ====================

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

function formatPercent(value) {
    return (value * 100).toFixed(1) + '%';
}

function formatNumber(num) {
    return new Intl.NumberFormat('en-US').format(num);
}

function formatFilingStatus(status) {
    const map = {
        single: 'Single',
        married_joint: 'Married Filing Jointly',
        married_separate: 'Married Filing Separately',
        head_household: 'Head of Household'
    };
    return map[status] || status;
}

function scrollToCalc(id) {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}

function showError(elementId, message) {
    document.getElementById(elementId).innerHTML = `
        <div class="error-message">
            <span class="error-icon">⚠️</span>
            <p>${message}</p>
        </div>
    `;
}

// ==================== FEDERAL TAX CALCULATOR ====================

function calculateFederalTax() {
    const filingStatus = document.getElementById('fed-filing-status').value;
    const income = parseFloat(document.getElementById('fed-income').value) || 0;
    const age = parseInt(document.getElementById('fed-age').value) || 0;
    const deductionType = document.getElementById('fed-deduction').value;
    const itemizedAmount = parseFloat(document.getElementById('fed-itemized').value) || 0;
    const k401 = parseFloat(document.getElementById('fed-401k').value) || 0;
    const ira = parseFloat(document.getElementById('fed-ira').value) || 0;
    const hsa = parseFloat(document.getElementById('fed-hsa').value) || 0;
    const dependents = parseInt(document.getElementById('fed-dependents').value) || 0;
    const childTaxChildren = parseInt(document.getElementById('fed-child-tax').value) || 0;

    if (income <= 0) {
        showError('fed-results', 'Please enter a valid income amount.');
        return;
    }

    let standardDeduction = IRS_2026.standardDeduction[filingStatus];
    if (age >= 65) {
        standardDeduction += IRS_2026.additionalStandardDeduction[filingStatus];
    }

    let totalDeduction = deductionType === 'standard' ? standardDeduction : Math.max(itemizedAmount, standardDeduction);
    let agi = income - Math.min(k401, IRS_2026.401kLimit) - Math.min(ira, IRS_2026.iraLimit) - hsa;
    let taxableIncome = Math.max(0, agi - totalDeduction);

    const brackets = IRS_2026.brackets[filingStatus];
    let tax = 0;
    let remainingIncome = taxableIncome;
    let previousLimit = 0;
    let bracketBreakdown = [];

    for (let i = 0; i < brackets.length; i++) {
        const bracket = brackets[i];
        const bracketSize = bracket.limit - previousLimit;
        const taxableInBracket = Math.min(remainingIncome, bracketSize);

        if (taxableInBracket > 0) {
            const bracketTax = taxableInBracket * bracket.rate;
            tax += bracketTax;
            bracketBreakdown.push({
                rate: bracket.rate,
                amount: taxableInBracket,
                tax: bracketTax,
                range: `$${formatNumber(previousLimit)} - $${bracket.limit === Infinity ? '+' : formatNumber(bracket.limit)}`
            });
            remainingIncome -= taxableInBracket;
        }

        previousLimit = bracket.limit;
        if (remainingIncome <= 0) break;
    }

    let childTaxCredit = 0;
    const phaseOutStart = IRS_2026.childTaxCreditPhaseOut[filingStatus];
    if (childTaxChildren > 0 && agi <= phaseOutStart + 200000) {
        childTaxCredit = Math.min(childTaxChildren * IRS_2026.childTaxCredit, tax);
        if (agi > phaseOutStart) {
            const excess = agi - phaseOutStart;
            const reduction = Math.floor(excess / 1000) * 50 * childTaxChildren;
            childTaxCredit = Math.max(0, childTaxCredit - reduction);
        }
    }

    let eitc = 0;
    if (filingStatus === 'single' || filingStatus === 'head_household') {
        if (dependents === 0 && income <= IRS_2026.eitc.noChildren.maxIncome) {
            eitc = Math.min(IRS_2026.eitc.noChildren.maxCredit, tax);
        } else if (dependents === 1 && income <= IRS_2026.eitc.oneChild.maxIncome) {
            eitc = Math.min(IRS_2026.eitc.oneChild.maxCredit, tax);
        } else if (dependents === 2 && income <= IRS_2026.eitc.twoChildren.maxIncome) {
            eitc = Math.min(IRS_2026.eitc.twoChildren.maxCredit, tax);
        } else if (dependents >= 3 && income <= IRS_2026.eitc.threePlus.maxIncome) {
            eitc = Math.min(IRS_2026.eitc.threePlus.maxCredit, tax);
        }
    }

    const totalCredits = childTaxCredit + eitc;
    const finalTax = Math.max(0, tax - totalCredits);
    const effectiveRate = income > 0 ? (finalTax / income) : 0;
    const marginalRate = bracketBreakdown.length > 0 ? bracketBreakdown[bracketBreakdown.length - 1].rate : 0;

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header">
                <h3>Your 2026 Federal Tax Estimate</h3>
                <span class="filing-badge">${formatFilingStatus(filingStatus)}</span>
            </div>
            <div class="results-summary">
                <div class="summary-item highlight">
                    <span class="label">Estimated Tax Liability</span>
                    <span class="value tax-owed">${formatCurrency(finalTax)}</span>
                </div>
                <div class="summary-item">
                    <span class="label">Effective Tax Rate</span>
                    <span class="value">${formatPercent(effectiveRate)}</span>
                </div>
                <div class="summary-item">
                    <span class="label">Marginal Tax Rate</span>
                    <span class="value">${formatPercent(marginalRate)}</span>
                </div>
            </div>
            <div class="results-detail">
                <h4>Calculation Breakdown</h4>
                <div class="detail-row"><span>Gross Income</span><span>${formatCurrency(income)}</span></div>
                <div class="detail-row deduction"><span>401(k) Contribution</span><span>-${formatCurrency(Math.min(k401, IRS_2026.401kLimit))}</span></div>
                <div class="detail-row deduction"><span>IRA Contribution</span><span>-${formatCurrency(Math.min(ira, IRS_2026.iraLimit))}</span></div>
                <div class="detail-row deduction"><span>HSA Contribution</span><span>-${formatCurrency(hsa)}</span></div>
                <div class="detail-row subtotal"><span>Adjusted Gross Income (AGI)</span><span>${formatCurrency(agi)}</span></div>
                <div class="detail-row deduction"><span>${deductionType === 'standard' ? 'Standard' : 'Itemized'} Deduction</span><span>-${formatCurrency(totalDeduction)}</span></div>
                <div class="detail-row subtotal"><span>Taxable Income</span><span>${formatCurrency(taxableIncome)}</span></div>
                <div class="detail-row"><span>Tax Before Credits</span><span>${formatCurrency(tax)}</span></div>
                ${childTaxCredit > 0 ? `<div class="detail-row credit"><span>Child Tax Credit</span><span>-${formatCurrency(childTaxCredit)}</span></div>` : ''}
                ${eitc > 0 ? `<div class="detail-row credit"><span>Earned Income Tax Credit</span><span>-${formatCurrency(eitc)}</span></div>` : ''}
                <div class="detail-row total"><span>Final Tax Liability</span><span>${formatCurrency(finalTax)}</span></div>
            </div>
            <div class="bracket-visualization">
                <h4>Tax Bracket Breakdown</h4>
                ${bracketBreakdown.map(b => `
                    <div class="bracket-bar">
                        <div class="bracket-info">
                            <span class="bracket-rate">${formatPercent(b.rate)}</span>
                            <span class="bracket-range">${b.range}</span>
                        </div>
                        <div class="bracket-progress"><div class="bracket-fill" style="width: ${Math.min(100, (b.amount / taxableIncome) * 100)}%"></div></div>
                        <span class="bracket-tax">${formatCurrency(b.tax)}</span>
                    </div>
                `).join('')}
            </div>
            <div class="disclaimer">
                <p><strong>Disclaimer:</strong> This is an estimate for educational purposes only. Actual tax liability depends on your complete tax situation. Consult a tax professional.</p>
            </div>
        </div>
    `;

    document.getElementById('fed-results').innerHTML = resultsHTML;
    if (typeof adsbygoogle !== 'undefined') { adsbygoogle.push({}); }
}

function resetFederal() {
    document.getElementById('fed-income').value = '';
    document.getElementById('fed-age').value = '';
    document.getElementById('fed-deduction').value = 'standard';
    document.getElementById('fed-itemized').value = '';
    document.getElementById('itemized-amount-group').style.display = 'none';
    document.getElementById('fed-401k').value = '';
    document.getElementById('fed-ira').value = '';
    document.getElementById('fed-hsa').value = '';
    document.getElementById('fed-dependents').value = '';
    document.getElementById('fed-child-tax').value = '';
    document.getElementById('fed-results').innerHTML = `
        <div class="results-placeholder"><div class="placeholder-icon">📊</div><p>Enter your details and click Calculate to see your tax estimate</p></div>
    `;
}

// ==================== SELF-EMPLOYMENT TAX CALCULATOR ====================

function calculateSETax() {
    const income = parseFloat(document.getElementById('se-income').value) || 0;
    const w2Income = parseFloat(document.getElementById('se-w2-income').value) || 0;
    const filingStatus = document.getElementById('se-filing-status').value;

    if (income <= 0) {
        showError('se-results', 'Please enter your net self-employment income.');
        return;
    }

    const seTaxableIncome = income * 0.9235;
    const combinedIncome = w2Income + seTaxableIncome;
    const ssTaxableAmount = Math.max(0, Math.min(seTaxableIncome, IRS_2026.ssWageBase - w2Income));
    const ssTax = ssTaxableAmount * 0.124;
    const medicareTax = seTaxableIncome * 0.029;
    const additionalMedicareThreshold = filingStatus === 'married_joint' ? 250000 : 200000;
    const additionalMedicareIncome = Math.max(0, combinedIncome - additionalMedicareThreshold);
    const additionalMedicareTax = additionalMedicareIncome * 0.009;
    const totalSETax = ssTax + medicareTax + additionalMedicareTax;
    const deductiblePortion = totalSETax * 0.5;

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>2026 Self-Employment Tax Estimate</h3></div>
            <div class="results-summary">
                <div class="summary-item highlight"><span class="label">Total SE Tax</span><span class="value tax-owed">${formatCurrency(totalSETax)}</span></div>
                <div class="summary-item"><span class="label">Deductible Portion (50%)</span><span class="value credit">${formatCurrency(deductiblePortion)}</span></div>
                <div class="summary-item"><span class="label">Effective SE Tax Rate</span><span class="value">${formatPercent(totalSETax / income)}</span></div>
            </div>
            <div class="results-detail">
                <h4>SE Tax Breakdown</h4>
                <div class="detail-row"><span>Net Self-Employment Income</span><span>${formatCurrency(income)}</span></div>
                <div class="detail-row deduction"><span>× 92.35% Multiplier</span><span>= ${formatCurrency(seTaxableIncome)}</span></div>
                <div class="detail-row subtotal"><span>SE Taxable Income</span><span>${formatCurrency(seTaxableIncome)}</span></div>
                <hr>
                <div class="detail-row"><span>Social Security Tax (12.4%)</span><span>${formatCurrency(ssTax)}</span></div>
                <div class="detail-row"><span>Medicare Tax (2.9%)</span><span>${formatCurrency(medicareTax)}</span></div>
                ${additionalMedicareTax > 0 ? `<div class="detail-row"><span>Additional Medicare (0.9%)</span><span>${formatCurrency(additionalMedicareTax)}</span></div>` : ''}
                <div class="detail-row total"><span>Total Self-Employment Tax</span><span>${formatCurrency(totalSETax)}</span></div>
            </div>
            <div class="info-box">
                <h4>S-Corp Election Analysis</h4>
                <div class="detail-row"><span>Current SE Tax</span><span>${formatCurrency(totalSETax)}</span></div>
                <div class="detail-row"><span>Estimated S-Corp Savings*</span><span class="credit">${formatCurrency(Math.max(0, totalSETax * 0.3))}</span></div>
                <small>*Rough estimate. S-Corp requires reasonable salary + payroll costs. Typically beneficial above $75,000-$80,000 net income.</small>
            </div>
            <div class="disclaimer">
                <p><strong>Disclaimer:</strong> This is an estimate. Actual SE tax depends on your complete situation. Consult a tax professional.</p>
            </div>
        </div>
    `;

    document.getElementById('se-results').innerHTML = resultsHTML;
}

function resetSE() {
    document.getElementById('se-income').value = '';
    document.getElementById('se-w2-income').value = '';
    document.getElementById('se-results').innerHTML = `
        <div class="results-placeholder"><div class="placeholder-icon">💼</div><p>Enter your self-employment income to calculate your SE tax</p></div>
    `;
}

// ==================== STATE TAX CALCULATOR ====================

function calculateStateTax() {
    const state = document.getElementById('state-select').value;
    const income = parseFloat(document.getElementById('state-income').value) || 0;
    const filingStatus = document.getElementById('state-filing').value;

    if (!state) { showError('state-results', 'Please select a state.'); return; }
    if (income <= 0) { showError('state-results', 'Please enter a valid income amount.'); return; }

    let stateTax = 0;
    let taxType = '';
    let bracketBreakdown = [];

    if (STATE_TAX_2026.noTax.includes(state)) {
        taxType = 'No State Income Tax';
        stateTax = 0;
    } else if (STATE_TAX_2026.flat[state]) {
        taxType = 'Flat Tax';
        stateTax = income * STATE_TAX_2026.flat[state].rate;
        bracketBreakdown = [{ rate: STATE_TAX_2026.flat[state].rate, amount: income, tax: stateTax }];
    } else if (STATE_TAX_2026.progressive[state]) {
        taxType = 'Progressive Tax';
        const brackets = STATE_TAX_2026.progressive[state].brackets;
        let remainingIncome = income;
        let previousLimit = 0;
        for (let i = 0; i < brackets.length; i++) {
            const bracket = brackets[i];
            const bracketSize = bracket.limit - previousLimit;
            const taxableInBracket = Math.min(remainingIncome, bracketSize);
            if (taxableInBracket > 0) {
                const bracketTax = taxableInBracket * bracket.rate;
                stateTax += bracketTax;
                bracketBreakdown.push({ rate: bracket.rate, amount: taxableInBracket, tax: bracketTax, range: `$${formatNumber(previousLimit)} - $${bracket.limit === Infinity ? '+' : formatNumber(bracket.limit)}` });
                remainingIncome -= taxableInBracket;
            }
            previousLimit = bracket.limit;
            if (remainingIncome <= 0) break;
        }
    }

    const effectiveRate = income > 0 ? stateTax / income : 0;
    const stateName = document.getElementById('state-select').options[document.getElementById('state-select').selectedIndex].text;

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header">
                <h3>${stateName} Income Tax Estimate</h3>
                <span class="filing-badge">${formatFilingStatus(filingStatus)}</span>
            </div>
            <div class="results-summary">
                <div class="summary-item highlight"><span class="label">Estimated State Tax</span><span class="value tax-owed">${formatCurrency(stateTax)}</span></div>
                <div class="summary-item"><span class="label">Effective State Tax Rate</span><span class="value">${formatPercent(effectiveRate)}</span></div>
                <div class="summary-item"><span class="label">Tax Type</span><span class="value">${taxType}</span></div>
            </div>
            ${bracketBreakdown.length > 0 ? `
            <div class="bracket-visualization">
                <h4>State Tax Breakdown</h4>
                ${bracketBreakdown.map(b => `
                    <div class="bracket-bar">
                        <div class="bracket-info"><span class="bracket-rate">${formatPercent(b.rate)}</span><span class="bracket-range">${b.range}</span></div>
                        <div class="bracket-progress"><div class="bracket-fill" style="width: ${Math.min(100, (b.amount / income) * 100)}%"></div></div>
                        <span class="bracket-tax">${formatCurrency(b.tax)}</span>
                    </div>
                `).join('')}
            </div>` : ''}
            ${taxType === 'No State Income Tax' ? `
            <div class="info-box success"><h4>No State Income Tax!</h4><p>${stateName} does not levy a state income tax. You only pay federal taxes on this income.</p></div>` : ''}
            <div class="disclaimer"><p><strong>Disclaimer:</strong> State tax calculations are simplified estimates. Some states have additional local taxes or credits not included here.</p></div>
        </div>
    `;

    document.getElementById('state-results').innerHTML = resultsHTML;
}

function resetState() {
    document.getElementById('state-select').value = '';
    document.getElementById('state-income').value = '';
    document.getElementById('state-results').innerHTML = `
        <div class="results-placeholder"><div class="placeholder-icon">🏛️</div><p>Select a state and enter your income to calculate state tax</p></div>
    `;
}

// ==================== TAX REFUND ESTIMATOR ====================

function calculateRefund() {
    const filingStatus = document.getElementById('refund-filing').value;
    const income = parseFloat(document.getElementById('refund-income').value) || 0;
    const withheld = parseFloat(document.getElementById('refund-withheld').value) || 0;
    const estimated = parseFloat(document.getElementById('refund-estimated').value) || 0;
    const credits = parseFloat(document.getElementById('refund-credits').value) || 0;
    const deductionType = document.getElementById('refund-deduction').value;
    const itemizedAmount = parseFloat(document.getElementById('refund-itemized-amount').value) || 0;

    if (income <= 0) { showError('refund-results', 'Please enter your total income.'); return; }

    const standardDeduction = IRS_2026.standardDeduction[filingStatus];
    const totalDeduction = deductionType === 'standard' ? standardDeduction : Math.max(itemizedAmount, standardDeduction);
    const taxableIncome = Math.max(0, income - totalDeduction);

    const brackets = IRS_2026.brackets[filingStatus];
    let taxLiability = 0;
    let remaining = taxableIncome;
    let prevLimit = 0;
    for (const bracket of brackets) {
        const size = bracket.limit - prevLimit;
        const taxable = Math.min(remaining, size);
        if (taxable > 0) { taxLiability += taxable * bracket.rate; remaining -= taxable; }
        prevLimit = bracket.limit;
        if (remaining <= 0) break;
    }

    const totalPayments = withheld + estimated;
    const finalLiability = Math.max(0, taxLiability - credits);
    const refundAmount = Math.max(0, totalPayments - finalLiability);
    const amountOwed = Math.max(0, finalLiability - totalPayments);

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>2026 Tax Refund Estimate</h3></div>
            <div class="results-summary">
                ${refundAmount > 0 ? `<div class="summary-item highlight success"><span class="label">Estimated Refund</span><span class="value refund">${formatCurrency(refundAmount)}</span></div>` : 
                  amountOwed > 0 ? `<div class="summary-item highlight warning"><span class="label">Estimated Amount Owed</span><span class="value owed">${formatCurrency(amountOwed)}</span></div>` : 
                  `<div class="summary-item highlight"><span class="label">Break Even</span><span class="value">$0.00</span></div>`}
            </div>
            <div class="results-detail">
                <h4>Refund Calculation</h4>
                <div class="detail-row"><span>Total Income</span><span>${formatCurrency(income)}</span></div>
                <div class="detail-row deduction"><span>${deductionType === 'standard' ? 'Standard' : 'Itemized'} Deduction</span><span>-${formatCurrency(totalDeduction)}</span></div>
                <div class="detail-row subtotal"><span>Taxable Income</span><span>${formatCurrency(taxableIncome)}</span></div>
                <div class="detail-row"><span>Tax Liability</span><span>${formatCurrency(taxLiability)}</span></div>
                ${credits > 0 ? `<div class="detail-row credit"><span>Tax Credits</span><span>-${formatCurrency(credits)}</span></div>` : ''}
                <div class="detail-row subtotal"><span>Final Tax Liability</span><span>${formatCurrency(finalLiability)}</span></div>
                <hr>
                <div class="detail-row"><span>Federal Tax Withheld</span><span>${formatCurrency(withheld)}</span></div>
                <div class="detail-row"><span>Estimated Tax Payments</span><span>${formatCurrency(estimated)}</span></div>
                <div class="detail-row subtotal"><span>Total Payments</span><span>${formatCurrency(totalPayments)}</span></div>
                <div class="detail-row total ${refundAmount > 0 ? 'refund' : amountOwed > 0 ? 'owed' : ''}"><span>${refundAmount > 0 ? 'Refund' : amountOwed > 0 ? 'Amount Owed' : 'Balance'}</span><span>${formatCurrency(refundAmount > 0 ? refundAmount : amountOwed)}</span></div>
            </div>
            ${amountOwed > 1000 ? `<div class="info-box warning"><h4>Underpayment Warning</h4><p>You may owe an underpayment penalty if you owe more than $1,000. Consider adjusting your W-4 withholding.</p></div>` : ''}
            <div class="disclaimer"><p><strong>Disclaimer:</strong> This is a simplified estimate. Actual refund depends on your complete tax return.</p></div>
        </div>
    `;

    document.getElementById('refund-results').innerHTML = resultsHTML;
}

function resetRefund() {
    document.getElementById('refund-income').value = '';
    document.getElementById('refund-withheld').value = '';
    document.getElementById('refund-estimated').value = '';
    document.getElementById('refund-credits').value = '';
    document.getElementById('refund-deduction').value = 'standard';
    document.getElementById('refund-itemized-amount').value = '';
    document.getElementById('refund-itemized-group').style.display = 'none';
    document.getElementById('refund-results').innerHTML = `
        <div class="results-placeholder"><div class="placeholder-icon">💰</div><p>Enter your income and withholding to estimate your refund</p></div>
    `;
}

// ==================== WITHHOLDING CALCULATOR ====================

function calculateWithholding() {
    const filingStatus = document.getElementById('wh-filing').value;
    const income = parseFloat(document.getElementById('wh-income').value) || 0;
    const frequency = document.getElementById('wh-pay-frequency').value;
    const allowances = parseFloat(document.getElementById('wh-allowances').value) || 0;
    const currentWH = parseFloat(document.getElementById('wh-current').value) || 0;

    if (income <= 0) { showError('wh-results', 'Please enter your annual salary.'); return; }

    const payPeriods = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 };
    const periods = payPeriods[frequency];

    const standardDeduction = IRS_2026.standardDeduction[filingStatus];
    const taxableIncome = Math.max(0, income - standardDeduction - (allowances * 4300));

    const brackets = IRS_2026.brackets[filingStatus];
    let annualTax = 0;
    let remaining = taxableIncome;
    let prevLimit = 0;
    for (const bracket of brackets) {
        const size = bracket.limit - prevLimit;
        const taxable = Math.min(remaining, size);
        if (taxable > 0) { annualTax += taxable * bracket.rate; remaining -= taxable; }
        prevLimit = bracket.limit;
        if (remaining <= 0) break;
    }

    const recommendedPerPaycheck = annualTax / periods;
    const currentAnnual = currentWH * periods;
    const difference = annualTax - currentAnnual;

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>Withholding Analysis</h3></div>
            <div class="results-summary">
                <div class="summary-item"><span class="label">Annual Salary</span><span class="value">${formatCurrency(income)}</span></div>
                <div class="summary-item"><span class="label">Pay Frequency</span><span class="value">${frequency} (${periods}/year)</span></div>
                <div class="summary-item"><span class="label">Estimated Annual Tax</span><span class="value">${formatCurrency(annualTax)}</span></div>
                <div class="summary-item highlight"><span class="label">Recommended Withholding per Paycheck</span><span class="value">${formatCurrency(recommendedPerPaycheck)}</span></div>
            </div>
            ${currentWH > 0 ? `
            <div class="results-detail">
                <h4>Current vs. Recommended</h4>
                <div class="detail-row"><span>Current Withholding per Paycheck</span><span>${formatCurrency(currentWH)}</span></div>
                <div class="detail-row"><span>Current Annual Withholding</span><span>${formatCurrency(currentAnnual)}</span></div>
                <div class="detail-row"><span>Estimated Annual Tax</span><span>${formatCurrency(annualTax)}</span></div>
                <div class="detail-row total ${difference > 0 ? 'owed' : difference < 0 ? 'refund' : ''}"><span>${difference > 0 ? 'Shortfall' : difference < 0 ? 'Over-withholding' : 'Accurate'}</span><span>${formatCurrency(Math.abs(difference))}</span></div>
                ${difference > 1000 ? `<div class="info-box warning"><h4>Under-Withholding Detected</h4><p>Update your W-4 to avoid owing taxes.</p></div>` : 
                  difference < -1000 ? `<div class="info-box"><h4>Over-Withholding</h4><p>Consider increasing allowances on your W-4.</p></div>` : 
                  `<div class="info-box success"><h4>Withholding Looks Good</h4><p>Your withholding is close to your estimated tax liability.</p></div>`}
            </div>` : ''}
            <div class="disclaimer"><p><strong>Disclaimer:</strong> Simplified estimate. Use the official IRS Tax Withholding Estimator for precise calculations.</p></div>
        </div>
    `;

    document.getElementById('wh-results').innerHTML = resultsHTML;
}

function resetWithholding() {
    document.getElementById('wh-income').value = '';
    document.getElementById('wh-allowances').value = '';
    document.getElementById('wh-current').value = '';
    document.getElementById('wh-results').innerHTML = `
        <div class="results-placeholder"><div class="placeholder-icon">📋</div><p>Enter your salary and current withholding to check if it's accurate</p></div>
    `;
}

// ==================== TAX BRACKET VISUALIZER ====================

function visualizeBrackets() {
    const filingStatus = document.getElementById('bracket-filing').value;
    const income = parseFloat(document.getElementById('bracket-income').value) || 0;

    if (income <= 0) { showError('bracket-results', 'Please enter your annual income.'); return; }

    const brackets = IRS_2026.brackets[filingStatus];
    const standardDeduction = IRS_2026.standardDeduction[filingStatus];
    const taxableIncome = Math.max(0, income - standardDeduction);

    let tax = 0;
    let remaining = taxableIncome;
    let prevLimit = 0;
    let bracketDetails = [];

    for (let i = 0; i < brackets.length; i++) {
        const bracket = brackets[i];
        const size = bracket.limit - prevLimit;
        const taxable = Math.min(remaining, size);
        const bracketTax = taxable > 0 ? taxable * bracket.rate : 0;
        tax += bracketTax;
        bracketDetails.push({ rate: bracket.rate, limit: bracket.limit, taxable: taxable, tax: bracketTax, isActive: taxable > 0, isFilled: remaining <= 0 && taxable <= 0, range: `$${formatNumber(prevLimit)} - $${bracket.limit === Infinity ? '+' : formatNumber(bracket.limit)}` });
        remaining -= taxable;
        prevLimit = bracket.limit;
    }

    const effectiveRate = income > 0 ? tax / income : 0;
    const marginalRate = bracketDetails.filter(b => b.isActive).pop()?.rate || 0;

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header">
                <h3>2026 Tax Bracket Visualization</h3>
                <span class="filing-badge">${formatFilingStatus(filingStatus)}</span>
            </div>
            <div class="results-summary">
                <div class="summary-item"><span class="label">Annual Income</span><span class="value">${formatCurrency(income)}</span></div>
                <div class="summary-item"><span class="label">Standard Deduction</span><span class="value">-${formatCurrency(standardDeduction)}</span></div>
                <div class="summary-item"><span class="label">Taxable Income</span><span class="value">${formatCurrency(taxableIncome)}</span></div>
                <div class="summary-item highlight"><span class="label">Estimated Tax</span><span class="value tax-owed">${formatCurrency(tax)}</span></div>
                <div class="summary-item"><span class="label">Effective Rate</span><span class="value">${formatPercent(effectiveRate)}</span></div>
                <div class="summary-item"><span class="label">Marginal Rate</span><span class="value">${formatPercent(marginalRate)}</span></div>
            </div>
            <div class="bracket-visualization full">
                <h4>Your Position in Each Bracket</h4>
                ${bracketDetails.map((b, i) => `
                    <div class="bracket-visual ${b.isActive ? 'active' : b.isFilled ? 'filled' : 'empty'}">
                        <div class="bracket-label"><span class="rate">${formatPercent(b.rate)}</span><span class="range">${b.range}</span></div>
                        <div class="bracket-bar-container">
                            <div class="bracket-bar-bg">
                                ${b.isActive ? `<div class="bracket-bar-fill" style="width: ${Math.min(100, (b.taxable / (b.limit === Infinity ? b.taxable : b.limit - (i > 0 ? brackets[i-1].limit : 0))) * 100)}%"></div>` : 
                                  b.isFilled ? `<div class="bracket-bar-fill complete"></div>` : ''}
                            </div>
                        </div>
                        <div class="bracket-tax-amount">${b.taxable > 0 ? formatCurrency(b.tax) : '-'}</div>
                    </div>
                `).join('')}
            </div>
            <div class="info-box">
                <h4>Understanding Marginal vs. Effective Rate</h4>
                <p><strong>Marginal Rate (${formatPercent(marginalRate)}):</strong> Tax rate on your last dollar of income.</p>
                <p><strong>Effective Rate (${formatPercent(effectiveRate)}):</strong> Your total tax divided by total income.</p>
            </div>
        </div>
    `;

    document.getElementById('bracket-results').innerHTML = resultsHTML;
}

function resetBrackets() {
    document.getElementById('bracket-income').value = '';
    document.getElementById('bracket-results').innerHTML = `
        <div class="results-placeholder"><div class="placeholder-icon">📈</div><p>Enter your income to see your tax bracket breakdown</p></div>
    `;
}

// ==================== EVENT LISTENERS ====================

document.addEventListener('DOMContentLoaded', function() {
    // Toggle itemized deduction inputs
    const fedDeduction = document.getElementById('fed-deduction');
    if (fedDeduction) {
        fedDeduction.addEventListener('change', function() {
            document.getElementById('itemized-amount-group').style.display = this.value === 'itemized' ? 'block' : 'none';
        });
    }

    const refundDeduction = document.getElementById('refund-deduction');
    if (refundDeduction) {
        refundDeduction.addEventListener('change', function() {
            document.getElementById('refund-itemized-group').style.display = this.value === 'itemized' ? 'block' : 'none';
        });
    }

    // Mobile menu
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    if (mobileBtn) {
        mobileBtn.addEventListener('click', function() {
            document.querySelector('.main-nav').classList.toggle('active');
            this.classList.toggle('active');
        });
    }

    // Smooth scroll for nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
                document.querySelector('.main-nav').classList.remove('active');
                if (mobileBtn) mobileBtn.classList.remove('active');
            }
        });
    });

    // AdSense lazy load
    const adObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const ad = entry.target.querySelector('ins.adsbygoogle');
                if (ad && !ad.getAttribute('data-ad-loaded')) {
                    ad.setAttribute('data-ad-loaded', 'true');
                    if (typeof adsbygoogle !== 'undefined') { adsbygoogle.push({}); }
                }
            }
        });
    }, { rootMargin: '100px' });

    document.querySelectorAll('.ad-unit').forEach(ad => { adObserver.observe(ad); });

    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
            const section = e.target.closest('.calculator-section');
            if (section) {
                const btn = section.querySelector('.btn-calculate');
                if (btn) btn.click();
            }
        }
    });

    console.log('TaxCalcHub loaded successfully. All calculators ready.');
});
