// ============================================================
// SalaryCalcHub — Salary Calculation Engine (2026)
// Pure JavaScript, no backend required
// ============================================================

// ==================== 2026 IRS TAX DATA ====================
const IRS_2026 = {
    standardDeduction: { single: 15750, married_joint: 31500, married_separate: 15750, head_household: 23625 },
    brackets: {
        single: [
            { rate: 0.10, limit: 11925 }, { rate: 0.12, limit: 48475 }, { rate: 0.22, limit: 103350 },
            { rate: 0.24, limit: 197300 }, { rate: 0.32, limit: 250525 }, { rate: 0.35, limit: 626350 }, { rate: 0.37, limit: Infinity }
        ],
        married_joint: [
            { rate: 0.10, limit: 23850 }, { rate: 0.12, limit: 96950 }, { rate: 0.22, limit: 206700 },
            { rate: 0.24, limit: 394600 }, { rate: 0.32, limit: 501050 }, { rate: 0.35, limit: 751600 }, { rate: 0.37, limit: Infinity }
        ],
        married_separate: [
            { rate: 0.10, limit: 11925 }, { rate: 0.12, limit: 48475 }, { rate: 0.22, limit: 103350 },
            { rate: 0.24, limit: 197300 }, { rate: 0.32, limit: 250525 }, { rate: 0.35, limit: 375800 }, { rate: 0.37, limit: Infinity }
        ],
        head_household: [
            { rate: 0.10, limit: 17000 }, { rate: 0.12, limit: 64850 }, { rate: 0.22, limit: 103350 },
            { rate: 0.24, limit: 197300 }, { rate: 0.32, limit: 250500 }, { rate: 0.35, limit: 626350 }, { rate: 0.37, limit: Infinity }
        ]
    }
};

// State tax rates (simplified flat rates for take-home calc)
const STATE_TAX_RATES = {
    al: 0.05, ak: 0, az: 0.025, ar: 0.045, ca: 0.06, co: 0.044, ct: 0.055, de: 0.052,
    fl: 0, ga: 0.054, hi: 0.055, id: 0.058, il: 0.05, in: 0.031, ia: 0.057, ks: 0.052,
    ky: 0.04, la: 0.04, me: 0.071, md: 0.057, ma: 0.05, mi: 0.0425, mn: 0.068, ms: 0.047,
    mo: 0.054, mt: 0.065, ne: 0.058, nv: 0, nh: 0, nj: 0.057, nm: 0.047, ny: 0.059,
    nc: 0.0425, nd: 0.025, oh: 0.04, ok: 0.0475, or: 0.088, pa: 0.031, ri: 0.06, sc: 0.065,
    sd: 0, tn: 0, tx: 0, ut: 0.0465, vt: 0.076, va: 0.0575, wa: 0, wv: 0.045, wi: 0.053,
    wy: 0, dc: 0.065
};

// ==================== UTILITY FUNCTIONS ====================
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
}
function formatCurrency0(amount) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
}
function formatPercent(value) { return (value * 100).toFixed(1) + '%'; }
function scrollToCalc(id) { document.getElementById(id).scrollIntoView({ behavior: 'smooth' }); }
function showError(elementId, message) {
    document.getElementById(elementId).innerHTML = `<div class="error-message"><span class="error-icon">⚠️</span><p>${message}</p></div>`;
}

// ==================== FEDERAL TAX CALCULATION ====================
function calculateFederalTax(annualIncome, filingStatus) {
    const standardDeduction = IRS_2026.standardDeduction[filingStatus] || 15750;
    const taxableIncome = Math.max(0, annualIncome - standardDeduction);
    const brackets = IRS_2026.brackets[filingStatus] || IRS_2026.brackets.single;
    let tax = 0, remaining = taxableIncome, prevLimit = 0;
    for (const bracket of brackets) {
        const size = bracket.limit - prevLimit;
        const taxable = Math.min(remaining, size);
        if (taxable > 0) { tax += taxable * bracket.rate; remaining -= taxable; }
        prevLimit = bracket.limit;
        if (remaining <= 0) break;
    }
    return { tax, taxableIncome, effectiveRate: annualIncome > 0 ? tax / annualIncome : 0 };
}

// ==================== HOURLY ↔ SALARY ====================
let hourlyMode = 'hourly';
function setHourlyMode(mode) {
    hourlyMode = mode;
    document.getElementById('toggle-hourly').classList.toggle('active', mode === 'hourly');
    document.getElementById('toggle-salary').classList.toggle('active', mode === 'salary');
    document.getElementById('hourly-input-group').style.display = mode === 'hourly' ? 'block' : 'none';
    document.getElementById('salary-input-group').style.display = mode === 'salary' ? 'block' : 'none';
}

function calculateHourlySalary() {
    const hoursPerWeek = parseFloat(document.getElementById('hc-hours').value) || 40;
    const weeksPerYear = parseFloat(document.getElementById('hc-weeks').value) || 52;
    const overtimeHours = parseFloat(document.getElementById('hc-overtime').value) || 0;
    let hourlyRate, annualSalary;
    if (hourlyMode === 'hourly') {
        hourlyRate = parseFloat(document.getElementById('hc-hourly').value) || 0;
        if (hourlyRate <= 0) { showError('hc-results', 'Please enter a valid hourly wage.'); return; }
        const regularPay = hourlyRate * hoursPerWeek * weeksPerYear;
        const overtimePay = hourlyRate * 1.5 * overtimeHours * weeksPerYear;
        annualSalary = regularPay + overtimePay;
    } else {
        annualSalary = parseFloat(document.getElementById('hc-salary').value) || 0;
        if (annualSalary <= 0) { showError('hc-results', 'Please enter a valid annual salary.'); return; }
        hourlyRate = annualSalary / (hoursPerWeek * weeksPerYear);
    }
    const daily = annualSalary / (weeksPerYear * 5);
    const weekly = annualSalary / weeksPerYear;
    const biweekly = weekly * 2;
    const semimonthly = annualSalary / 24;
    const monthly = annualSalary / 12;
    const quarterly = annualSalary / 4;

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>${hourlyMode === 'hourly' ? 'Salary Conversion' : 'Hourly Rate Conversion'}</h3></div>
            <div class="results-summary">
                <div class="summary-item highlight"><span class="label">Annual Salary</span><span class="value primary">${formatCurrency0(annualSalary)}</span></div>
                <div class="summary-item"><span class="label">Hourly Rate</span><span class="value">${formatCurrency(hourlyRate)}</span></div>
                <div class="summary-item"><span class="label">Monthly</span><span class="value">${formatCurrency0(monthly)}</span></div>
                <div class="summary-item"><span class="label">Biweekly</span><span class="value">${formatCurrency0(biweekly)}</span></div>
            </div>
            <div class="results-detail">
                <h4>All Pay Periods</h4>
                <div class="detail-row"><span>Daily (5-day week)</span><span>${formatCurrency0(daily)}</span></div>
                <div class="detail-row"><span>Weekly (${hoursPerWeek} hrs)</span><span>${formatCurrency0(weekly)}</span></div>
                <div class="detail-row"><span>Biweekly</span><span>${formatCurrency0(biweekly)}</span></div>
                <div class="detail-row"><span>Semimonthly (24/yr)</span><span>${formatCurrency0(semimonthly)}</span></div>
                <div class="detail-row"><span>Monthly (12/yr)</span><span>${formatCurrency0(monthly)}</span></div>
                <div class="detail-row"><span>Quarterly</span><span>${formatCurrency0(quarterly)}</span></div>
                <div class="detail-row total"><span>Annual (${weeksPerYear} weeks)</span><span>${formatCurrency0(annualSalary)}</span></div>
            </div>
            ${overtimeHours > 0 ? `
            <div class="info-box">
                <h4>Overtime Impact</h4>
                <p>With ${overtimeHours} overtime hours/week at 1.5x rate:</p>
                <div class="detail-row"><span>Base Pay (${hoursPerWeek} hrs/week)</span><span>${formatCurrency0(hourlyRate * hoursPerWeek * weeksPerYear)}</span></div>
                <div class="detail-row"><span>Overtime Pay (${overtimeHours} hrs/week)</span><span>${formatCurrency0(hourlyRate * 1.5 * overtimeHours * weeksPerYear)}</span></div>
                <div class="detail-row total"><span>Total with Overtime</span><span>${formatCurrency0(annualSalary)}</span></div>
            </div>` : ''}
            <div class="info-box">
                <h4>Quick Reference</h4>
                <p><strong>$15/hour</strong> = ~$31,200/year (40 hrs, 52 wks)</p>
                <p><strong>$25/hour</strong> = ~$52,000/year</p>
                <p><strong>$50/hour</strong> = ~$104,000/year</p>
                <p><strong>$100/hour</strong> = ~$208,000/year</p>
            </div>
            <div class="disclaimer"><p><strong>Disclaimer:</strong> These are gross (pre-tax) amounts. Actual take-home pay will be lower after taxes and deductions.</p></div>
        </div>`;
    document.getElementById('hc-results').innerHTML = resultsHTML;
    if (typeof adsbygoogle !== 'undefined') { adsbygoogle.push({}); }
}

function resetHourlySalary() {
    document.getElementById('hc-hourly').value = '';
    document.getElementById('hc-salary').value = '';
    document.getElementById('hc-hours').value = '40';
    document.getElementById('hc-weeks').value = '52';
    document.getElementById('hc-overtime').value = '0';
    setHourlyMode('hourly');
    document.getElementById('hc-results').innerHTML = `<div class="results-placeholder"><div class="placeholder-icon">💵</div><p>Enter your hourly wage or salary to see all conversions</p></div>`;
}

// ==================== OVERTIME CALCULATOR ====================
function calculateOvertime() {
    const regularRate = parseFloat(document.getElementById('ot-regular-rate').value) || 0;
    const regularHours = parseFloat(document.getElementById('ot-regular-hours').value) || 0;
    const overtimeHours = parseFloat(document.getElementById('ot-overtime-hours').value) || 0;
    const doubleHours = parseFloat(document.getElementById('ot-double-hours').value) || 0;
    const state = document.getElementById('ot-state').value;
    if (regularRate <= 0) { showError('ot-results', 'Please enter your regular hourly rate.'); return; }
    const regularPay = regularRate * regularHours;
    const overtimePay = regularRate * 1.5 * overtimeHours;
    const doublePay = regularRate * 2 * doubleHours;
    const totalPay = regularPay + overtimePay + doublePay;
    const totalHours = regularHours + overtimeHours + doubleHours;
    const effectiveRate = totalHours > 0 ? totalPay / totalHours : 0;
    let stateNote = '';
    if (state === 'ca') stateNote = 'California: OT after 8 hrs/day, double time after 12 hrs/day';
    else if (state === 'nv') stateNote = 'Nevada: OT after 8 hrs/day if earning under $17.50/hr';
    else if (state === 'ak') stateNote = 'Alaska: OT after 8 hrs/day';
    else if (state === 'co') stateNote = 'Colorado: OT after 12 hrs/day or 40 hrs/week';
    else if (state === 'ky') stateNote = 'Kentucky: OT on 7th consecutive day';

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>Overtime Pay Breakdown</h3></div>
            <div class="results-summary">
                <div class="summary-item highlight"><span class="label">Total Weekly Pay</span><span class="value primary">${formatCurrency(totalPay)}</span></div>
                <div class="summary-item"><span class="label">Total Hours</span><span class="value">${totalHours.toFixed(1)}</span></div>
                <div class="summary-item"><span class="label">Effective Hourly Rate</span><span class="value">${formatCurrency(effectiveRate)}</span></div>
                <div class="summary-item"><span class="label">Annual (52 weeks)</span><span class="value">${formatCurrency0(totalPay * 52)}</span></div>
            </div>
            <div class="results-detail">
                <h4>Pay Breakdown</h4>
                <div class="detail-row"><span>Regular Pay (${regularHours} hrs x ${formatCurrency(regularRate)})</span><span>${formatCurrency(regularPay)}</span></div>
                <div class="detail-row"><span>Overtime Pay (${overtimeHours} hrs x ${formatCurrency(regularRate * 1.5)})</span><span>${formatCurrency(overtimePay)}</span></div>
                <div class="detail-row"><span>Double Time Pay (${doubleHours} hrs x ${formatCurrency(regularRate * 2)})</span><span>${formatCurrency(doublePay)}</span></div>
                <div class="detail-row total"><span>Total Weekly Pay</span><span>${formatCurrency(totalPay)}</span></div>
            </div>
            ${stateNote ? `<div class="info-box"><h4>State Rule</h4><p>${stateNote}</p></div>` : ''}
            <div class="info-box">
                <h4>Federal Overtime Rules</h4>
                <ul>
                    <li>Overtime (1.5x) applies after <strong>40 hours in a workweek</strong></li>
                    <li>Applies to non-exempt employees only</li>
                    <li>Exempt employees (salaried managers, professionals) typically do not qualify</li>
                    <li>Some states have stricter daily overtime rules (see above)</li>
                </ul>
            </div>
            <div class="disclaimer"><p><strong>Disclaimer:</strong> Verify your employment classification (exempt vs. non-exempt) and state-specific rules.</p></div>
        </div>`;
    document.getElementById('ot-results').innerHTML = resultsHTML;
    if (typeof adsbygoogle !== 'undefined') { adsbygoogle.push({}); }
}

function resetOvertime() {
    document.getElementById('ot-regular-rate').value = '';
    document.getElementById('ot-regular-hours').value = '40';
    document.getElementById('ot-overtime-hours').value = '0';
    document.getElementById('ot-double-hours').value = '0';
    document.getElementById('ot-state').value = '';
    document.getElementById('ot-results').innerHTML = `<div class="results-placeholder"><div class="placeholder-icon">⏰</div><p>Enter your hours and rate to calculate overtime pay</p></div>`;
}

// ==================== TAKE-HOME PAY ====================
function calculateTakeHome() {
    const gross = parseFloat(document.getElementById('th-gross').value) || 0;
    const frequency = document.getElementById('th-frequency').value;
    const filingStatus = document.getElementById('th-filing').value;
    const state = document.getElementById('th-state').value;
    const k401pct = parseFloat(document.getElementById('th-401k').value) || 0;
    const health = parseFloat(document.getElementById('th-health').value) || 0;
    const other = parseFloat(document.getElementById('th-other').value) || 0;
    if (gross <= 0) { showError('th-results', 'Please enter your gross pay.'); return; }

    const periodsPerYear = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12, annual: 1 };
    const periods = periodsPerYear[frequency] || 26;
    const annualGross = gross * periods;
    const k401annual = annualGross * (k401pct / 100);
    const healthAnnual = health * periods;
    const otherAnnual = other * periods;
    const totalPreTax = k401annual + healthAnnual + otherAnnual;
    const adjustedGross = annualGross - totalPreTax;

    const fedTax = calculateFederalTax(adjustedGross, filingStatus);
    const fedTaxPerPeriod = fedTax.tax / periods;
    const ssTax = Math.min(adjustedGross, 184500) * 0.062;
    const medicareTax = adjustedGross * 0.0145;
    const ficaPerPeriod = (ssTax + medicareTax) / periods;
    const stateRate = state ? (STATE_TAX_RATES[state] || 0) : 0;
    const stateTax = adjustedGross * stateRate;
    const stateTaxPerPeriod = stateTax / periods;

    const totalDeductionsPerPeriod = fedTaxPerPeriod + ficaPerPeriod + stateTaxPerPeriod + (k401annual / periods) + health + other;
    const netPay = gross - totalDeductionsPerPeriod;
    const annualNet = netPay * periods;
    const annualFed = fedTaxPerPeriod * periods;
    const annualFICA = ficaPerPeriod * periods;
    const annualState = stateTaxPerPeriod * periods;

    const stateName = state ? ({
        al: 'Alabama', ak: 'Alaska', az: 'Arizona', ar: 'Arkansas', ca: 'California', co: 'Colorado',
        ct: 'Connecticut', de: 'Delaware', fl: 'Florida', ga: 'Georgia', hi: 'Hawaii', id: 'Idaho',
        il: 'Illinois', in: 'Indiana', ia: 'Iowa', ks: 'Kansas', ky: 'Kentucky', la: 'Louisiana',
        me: 'Maine', md: 'Maryland', ma: 'Massachusetts', mi: 'Michigan', mn: 'Minnesota', ms: 'Mississippi',
        mo: 'Missouri', mt: 'Montana', ne: 'Nebraska', nv: 'Nevada', nh: 'New Hampshire', nj: 'New Jersey',
        nm: 'New Mexico', ny: 'New York', nc: 'North Carolina', nd: 'North Dakota', oh: 'Ohio', ok: 'Oklahoma',
        or: 'Oregon', pa: 'Pennsylvania', ri: 'Rhode Island', sc: 'South Carolina', sd: 'South Dakota',
        tn: 'Tennessee', tx: 'Texas', ut: 'Utah', vt: 'Vermont', va: 'Virginia', wa: 'Washington',
        wv: 'West Virginia', wi: 'Wisconsin', wy: 'Wyoming', dc: 'Washington DC'
    }[state] || state) : 'No State Tax';

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>Take-Home Pay Estimate</h3><span class="filing-badge">${frequency}</span></div>
            <div class="results-summary">
                <div class="summary-item highlight"><span class="label">Net Pay Per ${frequency}</span><span class="value primary">${formatCurrency(netPay)}</span></div>
                <div class="summary-item"><span class="label">Gross Pay</span><span class="value">${formatCurrency(gross)}</span></div>
                <div class="summary-item"><span class="label">Total Deductions</span><span class="value owed">-${formatCurrency(totalDeductionsPerPeriod)}</span></div>
                <div class="summary-item"><span class="label">Take-Home %</span><span class="value">${formatPercent(netPay / gross)}</span></div>
            </div>
            <div class="results-detail">
                <h4>Per Paycheck Breakdown</h4>
                <div class="detail-row"><span>Gross Pay</span><span>${formatCurrency(gross)}</span></div>
                <div class="detail-row deduction"><span>Federal Income Tax</span><span>-${formatCurrency(fedTaxPerPeriod)}</span></div>
                <div class="detail-row deduction"><span>Social Security (6.2%)</span><span>-${formatCurrency((Math.min(adjustedGross, 184500) * 0.062) / periods)}</span></div>
                <div class="detail-row deduction"><span>Medicare (1.45%)</span><span>-${formatCurrency((adjustedGross * 0.0145) / periods)}</span></div>
                ${state ? `<div class="detail-row deduction"><span>State Tax (${stateName})</span><span>-${formatCurrency(stateTaxPerPeriod)}</span></div>` : ''}
                ${k401pct > 0 ? `<div class="detail-row deduction"><span>401(k) Contribution (${k401pct}%)</span><span>-${formatCurrency((k401annual) / periods)}</span></div>` : ''}
                ${health > 0 ? `<div class="detail-row deduction"><span>Health Insurance</span><span>-${formatCurrency(health)}</span></div>` : ''}
                ${other > 0 ? `<div class="detail-row deduction"><span>Other Pre-Tax</span><span>-${formatCurrency(other)}</span></div>` : ''}
                <div class="detail-row total"><span>Net Take-Home Pay</span><span class="credit">${formatCurrency(netPay)}</span></div>
            </div>
            <div class="results-detail">
                <h4>Annual Summary</h4>
                <div class="detail-row"><span>Annual Gross</span><span>${formatCurrency0(annualGross)}</span></div>
                <div class="detail-row"><span>Annual Federal Tax</span><span>-${formatCurrency0(annualFed)}</span></div>
                <div class="detail-row"><span>Annual FICA</span><span>-${formatCurrency0(annualFICA)}</span></div>
                ${state ? `<div class="detail-row"><span>Annual State Tax</span><span>-${formatCurrency0(annualState)}</span></div>` : ''}
                <div class="detail-row total"><span>Annual Net Pay</span><span class="credit">${formatCurrency0(annualNet)}</span></div>
            </div>
            <div class="disclaimer"><p><strong>Disclaimer:</strong> This is a simplified estimate. Actual withholding depends on your W-4, employer-specific deductions, and other factors.</p></div>
        </div>`;
    document.getElementById('th-results').innerHTML = resultsHTML;
    if (typeof adsbygoogle !== 'undefined') { adsbygoogle.push({}); }
}

function resetTakeHome() {
    document.getElementById('th-gross').value = '';
    document.getElementById('th-frequency').value = 'biweekly';
    document.getElementById('th-filing').value = 'single';
    document.getElementById('th-state').value = '';
    document.getElementById('th-allowances').value = '0';
    document.getElementById('th-401k').value = '0';
    document.getElementById('th-health').value = '0';
    document.getElementById('th-other').value = '0';
    document.getElementById('th-results').innerHTML = `<div class="results-placeholder"><div class="placeholder-icon">🏦</div><p>Enter your gross pay and details to estimate take-home pay</p></div>`;
}

// ==================== RAISE CALCULATOR ====================
let raiseMode = 'pct';
function setRaiseMode(mode) {
    raiseMode = mode;
    document.getElementById('toggle-pct').classList.toggle('active', mode === 'pct');
    document.getElementById('toggle-dollar').classList.toggle('active', mode === 'dollar');
    document.getElementById('raise-pct-group').style.display = mode === 'pct' ? 'block' : 'none';
    document.getElementById('raise-dollar-group').style.display = mode === 'dollar' ? 'block' : 'none';
}

function calculateRaise() {
    const currentSalary = parseFloat(document.getElementById('raise-current').value) || 0;
    const hoursPerWeek = parseFloat(document.getElementById('raise-hours').value) || 40;
    if (currentSalary <= 0) { showError('raise-results', 'Please enter your current salary.'); return; }
    let raiseAmount, raisePercent, newSalary;
    if (raiseMode === 'pct') {
        raisePercent = parseFloat(document.getElementById('raise-percent').value) || 0;
        raiseAmount = currentSalary * (raisePercent / 100);
        newSalary = currentSalary + raiseAmount;
    } else {
        raiseAmount = parseFloat(document.getElementById('raise-amount').value) || 0;
        raisePercent = (raiseAmount / currentSalary) * 100;
        newSalary = currentSalary + raiseAmount;
    }
    const currentHourly = currentSalary / (hoursPerWeek * 52);
    const newHourly = newSalary / (hoursPerWeek * 52);
    const monthlyIncrease = raiseAmount / 12;
    const biweeklyIncrease = raiseAmount / 26;

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>Raise Impact</h3></div>
            <div class="results-summary">
                <div class="summary-item highlight success"><span class="label">New Annual Salary</span><span class="value credit">${formatCurrency0(newSalary)}</span></div>
                <div class="summary-item"><span class="label">Raise Amount</span><span class="value credit">+${formatCurrency0(raiseAmount)}</span></div>
                <div class="summary-item"><span class="label">Raise Percentage</span><span class="value credit">+${raisePercent.toFixed(1)}%</span></div>
                <div class="summary-item"><span class="label">Monthly Increase</span><span class="value credit">+${formatCurrency0(monthlyIncrease)}</span></div>
            </div>
            <div class="results-detail">
                <h4>Before vs. After</h4>
                <div class="detail-row"><span>Current Salary</span><span>${formatCurrency0(currentSalary)}</span></div>
                <div class="detail-row"><span>Current Hourly</span><span>${formatCurrency(currentHourly)}</span></div>
                <div class="detail-row"><span>New Salary</span><span class="credit">${formatCurrency0(newSalary)}</span></div>
                <div class="detail-row"><span>New Hourly</span><span class="credit">${formatCurrency(newHourly)}</span></div>
                <div class="detail-row total"><span>Annual Difference</span><span class="credit">+${formatCurrency0(raiseAmount)}</span></div>
            </div>
            <div class="results-detail">
                <h4>Pay Period Increases</h4>
                <div class="detail-row"><span>Weekly Increase</span><span class="credit">+${formatCurrency0(raiseAmount / 52)}</span></div>
                <div class="detail-row"><span>Biweekly Increase</span><span class="credit">+${formatCurrency0(biweeklyIncrease)}</span></div>
                <div class="detail-row"><span>Monthly Increase</span><span class="credit">+${formatCurrency0(monthlyIncrease)}</span></div>
                <div class="detail-row"><span>Quarterly Increase</span><span class="credit">+${formatCurrency0(raiseAmount / 4)}</span></div>
            </div>
            <div class="info-box ${raisePercent < 3 ? 'warning' : raisePercent >= 5 ? 'success' : ''}">
                <h4>${raisePercent < 3 ? 'Below Average' : raisePercent >= 5 ? 'Good Raise' : 'Average Raise'}</h4>
                <p>${raisePercent < 3 ? 
                    `A ${raisePercent.toFixed(1)}% raise is below the typical 3-5% annual increase. Consider negotiating.` :
                    raisePercent >= 5 ? 
                    `A ${raisePercent.toFixed(1)}% raise is above average! Solid increase.` :
                    `A ${raisePercent.toFixed(1)}% raise is within the typical 3-5% range.`
                }</p>
            </div>
            <div class="disclaimer"><p><strong>Disclaimer:</strong> These are gross amounts. Actual take-home increase will be lower after taxes.</p></div>
        </div>`;
    document.getElementById('raise-results').innerHTML = resultsHTML;
    if (typeof adsbygoogle !== 'undefined') { adsbygoogle.push({}); }
}

function resetRaise() {
    document.getElementById('raise-current').value = '';
    document.getElementById('raise-percent').value = '';
    document.getElementById('raise-amount').value = '';
    document.getElementById('raise-hours').value = '40';
    setRaiseMode('pct');
    document.getElementById('raise-results').innerHTML = `<div class="results-placeholder"><div class="placeholder-icon">📈</div><p>Enter your current salary and raise to see the impact</p></div>`;
}

// ==================== JOB COMPARISON ====================
function compareJobs() {
    const aSalary = parseFloat(document.getElementById('job-a-salary').value) || 0;
    const aBonus = parseFloat(document.getElementById('job-a-bonus').value) || 0;
    const aBenefits = parseFloat(document.getElementById('job-a-benefits').value) || 0;
    const aCommute = parseFloat(document.getElementById('job-a-commute').value) || 0;
    const aRemote = parseFloat(document.getElementById('job-a-remote').value) || 0;
    const bSalary = parseFloat(document.getElementById('job-b-salary').value) || 0;
    const bBonus = parseFloat(document.getElementById('job-b-bonus').value) || 0;
    const bBenefits = parseFloat(document.getElementById('job-b-benefits').value) || 0;
    const bCommute = parseFloat(document.getElementById('job-b-commute').value) || 0;
    const bRemote = parseFloat(document.getElementById('job-b-remote').value) || 0;
    if (aSalary <= 0 || bSalary <= 0) { showError('compare-results', 'Please enter salaries for both jobs.'); return; }

    const remoteValuePer10Pct = 5000;
    const aRemoteValue = (aRemote / 100) * remoteValuePer10Pct;
    const bRemoteValue = (bRemote / 100) * remoteValuePer10Pct;
    const aTotal = aSalary + aBonus + aBenefits + aRemoteValue - aCommute;
    const bTotal = bSalary + bBonus + bBenefits + bRemoteValue - bCommute;
    const diff = bTotal - aTotal;
    const winner = diff > 0 ? 'B' : diff < 0 ? 'A' : 'Tie';

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>Job Comparison Results</h3></div>
            ${winner !== 'Tie' ? `
            <div class="winner-banner winner-${winner.toLowerCase()}">
                <span class="winner-icon">🏆</span>
                <span class="winner-text">Job ${winner} Wins by ${formatCurrency0(Math.abs(diff))}/year</span>
            </div>` : `
            <div class="winner-banner">
                <span class="winner-icon">⚖️</span>
                <span class="winner-text">It is a Tie — Consider Non-Financial Factors</span>
            </div>`}
            <div class="compare-table full">
                <div class="compare-header"><span>Factor</span><span>Job A</span><span>Job B</span></div>
                <div class="compare-row"><span>Base Salary</span><span>${formatCurrency0(aSalary)}</span><span class="${bSalary > aSalary ? 'winner-cell' : ''}">${formatCurrency0(bSalary)}</span></div>
                <div class="compare-row"><span>Bonus</span><span>${formatCurrency0(aBonus)}</span><span class="${bBonus > aBonus ? 'winner-cell' : ''}">${formatCurrency0(bBonus)}</span></div>
                <div class="compare-row"><span>Benefits Value</span><span>${formatCurrency0(aBenefits)}</span><span class="${bBenefits > aBenefits ? 'winner-cell' : ''}">${formatCurrency0(bBenefits)}</span></div>
                <div class="compare-row"><span>Remote Work Value</span><span>${formatCurrency0(aRemoteValue)} (${aRemote}%)</span><span class="${bRemoteValue > aRemoteValue ? 'winner-cell' : ''}">${formatCurrency0(bRemoteValue)} (${bRemote}%)</span></div>
                <div class="compare-row deduction"><span>Commute Cost</span><span>-${formatCurrency0(aCommute)}</span><span class="${bCommute < aCommute ? 'winner-cell' : ''}">-${formatCurrency0(bCommute)}</span></div>
                <div class="compare-row total"><span>Total Compensation</span><span>${formatCurrency0(aTotal)}</span><span class="${bTotal > aTotal ? 'credit winner-cell' : ''}">${formatCurrency0(bTotal)}</span></div>
                <div class="compare-row total"><span>Difference</span><span></span><span class="${diff > 0 ? 'credit' : diff < 0 ? 'owed' : ''}">${diff > 0 ? '+' : ''}${formatCurrency0(diff)}</span></div>
            </div>
            <div class="info-box">
                <h4>Factors Not Included</h4>
                <ul>
                    <li><strong>Career growth:</strong> Which job offers better advancement?</li>
                    <li><strong>Work-life balance:</strong> Hours, flexibility, PTO policies</li>
                    <li><strong>Company stability:</strong> Startup risk vs. established company</li>
                    <li><strong>Culture fit:</strong> Team dynamics, management style</li>
                    <li><strong>Stock/equity:</strong> RSUs, options, ESPP</li>
                </ul>
            </div>
            <div class="disclaimer"><p><strong>Disclaimer:</strong> Remote work value is estimated at ~$5,000 per 10% remote. Actual savings vary by individual circumstances.</p></div>
        </div>`;
    document.getElementById('compare-results').innerHTML = resultsHTML;
    if (typeof adsbygoogle !== 'undefined') { adsbygoogle.push({}); }
}

function resetCompareJobs() {
    document.getElementById('job-a-salary').value = '';
    document.getElementById('job-a-bonus').value = '';
    document.getElementById('job-a-benefits').value = '';
    document.getElementById('job-a-commute').value = '';
    document.getElementById('job-a-remote').value = '0';
    document.getElementById('job-b-salary').value = '';
    document.getElementById('job-b-bonus').value = '';
    document.getElementById('job-b-benefits').value = '';
    document.getElementById('job-b-commute').value = '';
    document.getElementById('job-b-remote').value = '0';
    document.getElementById('compare-results').innerHTML = `<div class="results-placeholder"><div class="placeholder-icon">⚖️</div><p>Enter both job offers to compare total compensation</p></div>`;
}

// ==================== W-2 VS 1099 ====================
function compareContractor() {
    const w2Salary = parseFloat(document.getElementById('w2-salary').value) || 0;
    const w2Bonus = parseFloat(document.getElementById('w2-bonus').value) || 0;
    const w2Benefits = parseFloat(document.getElementById('w2-benefits').value) || 0;
    const w2State = document.getElementById('w2-state').value;
    const c1099Rate = parseFloat(document.getElementById('c1099-rate').value) || 0;
    const c1099Hours = parseFloat(document.getElementById('c1099-hours').value) || 40;
    const c1099Weeks = parseFloat(document.getElementById('c1099-weeks').value) || 48;
    const c1099Deductions = parseFloat(document.getElementById('c1099-deductions').value) || 0;
    const c1099Health = parseFloat(document.getElementById('c1099-health').value) || 0;
    if (w2Salary <= 0) { showError('contractor-results', 'Please enter W-2 salary.'); return; }
    if (c1099Rate <= 0) { showError('contractor-results', 'Please enter 1099 hourly rate.'); return; }

    const w2TotalComp = w2Salary + w2Bonus + w2Benefits;
    const w2Fica = w2Salary * 0.0765;
    const w2Fed = calculateFederalTax(w2Salary, 'single').tax;
    const w2StateRate = w2State ? (STATE_TAX_RATES[w2State] || 0) : 0;
    const w2StateTax = w2Salary * w2StateRate;
    const w2TotalTax = w2Fica + w2Fed + w2StateTax;
    const w2Net = w2Salary - w2TotalTax;

    const c1099Gross = c1099Rate * c1099Hours * c1099Weeks;
    const c1099SEIncome = c1099Gross * 0.9235;
    const c1099SETax = c1099SEIncome * 0.153;
    const c1099DeductibleSE = c1099SETax * 0.5;
    const c1099Taxable = c1099Gross - c1099Deductions - c1099DeductibleSE;
    const c1099Fed = calculateFederalTax(c1099Taxable, 'single').tax;
    const c1099StateTax = c1099Taxable * w2StateRate;
    const c1099TotalTax = c1099SETax + c1099Fed + c1099StateTax;
    const c1099Net = c1099Gross - c1099TotalTax - c1099Health - c1099Deductions;
    const w2HourlyEquivalent = w2TotalComp / (40 * 52);
    const c1099HourlyNeeded = (w2TotalComp + w2TotalTax * 0.3) / (40 * 48);
    const diff = c1099Net - w2Net;

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>W-2 vs. 1099 Comparison</h3></div>
            <div class="results-summary">
                <div class="summary-item"><span class="label">W-2 Total Compensation</span><span class="value">${formatCurrency0(w2TotalComp)}</span></div>
                <div class="summary-item"><span class="label">W-2 Net (After Tax)</span><span class="value">${formatCurrency0(w2Net)}</span></div>
                <div class="summary-item"><span class="label">1099 Gross</span><span class="value">${formatCurrency0(c1099Gross)}</span></div>
                <div class="summary-item highlight"><span class="label">1099 Net (After Tax & Costs)</span><span class="value ${c1099Net > w2Net ? 'credit' : 'owed'}">${formatCurrency0(c1099Net)}</span></div>
            </div>
            <div class="compare-table full">
                <div class="compare-header"><span>Factor</span><span>W-2 Employee</span><span>1099 Contractor</span></div>
                <div class="compare-row"><span>Gross Income</span><span>${formatCurrency0(w2Salary)}</span><span>${formatCurrency0(c1099Gross)}</span></div>
                <div class="compare-row"><span>FICA / SE Tax</span><span>-${formatCurrency0(w2Fica)} (7.65%)</span><span>-${formatCurrency0(c1099SETax)} (15.3%)</span></div>
                <div class="compare-row"><span>Federal Tax</span><span>-${formatCurrency0(w2Fed)}</span><span>-${formatCurrency0(c1099Fed)}</span></div>
                ${w2State ? `<div class="compare-row"><span>State Tax</span><span>-${formatCurrency0(w2StateTax)}</span><span>-${formatCurrency0(c1099StateTax)}</span></div>` : ''}
                <div class="compare-row"><span>Health Insurance</span><span>Employer Paid</span><span>-${formatCurrency0(c1099Health)}</span></div>
                <div class="compare-row"><span>Business Deductions</span><span>N/A</span><span>-${formatCurrency0(c1099Deductions)}</span></div>
                <div class="compare-row total"><span>Net Income</span><span>${formatCurrency0(w2Net)}</span><span class="${c1099Net > w2Net ? 'credit' : ''}">${formatCurrency0(c1099Net)}</span></div>
                <div class="compare-row total"><span>Difference</span><span></span><span class="${diff > 0 ? 'credit' : diff < 0 ? 'owed' : ''}">${diff > 0 ? '+' : ''}${formatCurrency0(diff)}</span></div>
            </div>
            <div class="info-box">
                <h4>Rule of Thumb</h4>
                <p>To break even with a W-2 employee making <strong>${formatCurrency0(w2TotalComp)}</strong>, a contractor should charge approximately <strong>${formatCurrency(c1099HourlyNeeded)}/hour</strong> or more.</p>
                <p>Your current 1099 rate of <strong>${formatCurrency(c1099Rate)}/hour</strong> ${c1099Net > w2Net ? 'exceeds' : 'is below'} this break-even point.</p>
            </div>
            <div class="info-box">
                <h4>Key Differences</h4>
                <ul>
                    <li><strong>W-2 Pros:</strong> Benefits, employer-paid payroll taxes, unemployment insurance, legal protections</li>
                    <li><strong>1099 Pros:</strong> Higher rates, business deductions, flexibility, potential QBI deduction (20%)</li>
                </ul>
            </div>
            <div class="disclaimer"><p><strong>Disclaimer:</strong> This is a simplified comparison. Consult a tax professional for personalized advice.</p></div>
        </div>`;
    document.getElementById('contractor-results').innerHTML = resultsHTML;
    if (typeof adsbygoogle !== 'undefined') { adsbygoogle.push({}); }
}

function resetContractor() {
    document.getElementById('w2-salary').value = '';
    document.getElementById('w2-bonus').value = '';
    document.getElementById('w2-benefits').value = '';
    document.getElementById('w2-state').value = '';
    document.getElementById('c1099-rate').value = '';
    document.getElementById('c1099-hours').value = '40';
    document.getElementById('c1099-weeks').value = '48';
    document.getElementById('c1099-deductions').value = '';
    document.getElementById('c1099-health').value = '';
    document.getElementById('contractor-results').innerHTML = `<div class="results-placeholder"><div class="placeholder-icon">📋</div><p>Enter W-2 and 1099 details to compare total compensation</p></div>`;
}

// ==================== EVENT LISTENERS ====================
document.addEventListener('DOMContentLoaded', function() {
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    if (mobileBtn) {
        mobileBtn.addEventListener('click', function() {
            document.querySelector('.main-nav').classList.toggle('active');
            this.classList.toggle('active');
        });
    }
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
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
            const section = e.target.closest('.calculator-section');
            if (section) { const btn = section.querySelector('.btn-calculate'); if (btn) btn.click(); }
        }
    });
    console.log('SalaryCalcHub loaded successfully. All calculators ready.');
});

function trackEvent(eventName, params) {
    if (typeof gtag !== 'undefined') { gtag('event', eventName, params); }
}
document.querySelectorAll('.btn-calculate').forEach(btn => {
    btn.addEventListener('click', function() {
        const calcType = this.closest('.calculator-section')?.id;
        if (calcType) trackEvent('calculator_used', { calculator_type: calcType });
    });
});
