// ============================================================
// CarInsureCalc — Insurance Premium Calculation Engine (2026)
// Pure JavaScript, no backend required
// ============================================================

// ==================== STATE BASE RATES (Annual, Full Coverage, Age 30-39, Clean Record, Sedan) ====================
// Based on 2024-2025 industry averages, adjusted for 2026
const STATE_BASE_RATES = {
    al: 1750, ak: 1550, az: 1850, ar: 1900, ca: 2150, co: 1950, ct: 1850, de: 2100,
    fl: 2850, ga: 1950, hi: 1350, id: 1150, il: 1650, in: 1350, ia: 1200, ks: 1650,
    ky: 1950, la: 2650, me: 1050, md: 1850, ma: 1550, mi: 2350, mn: 1650, ms: 1750,
    mo: 1750, mt: 1650, ne: 1450, nv: 2150, nh: 1200, nj: 2150, nm: 1550, ny: 2450,
    nc: 1350, nd: 1350, oh: 1250, ok: 1850, or: 1450, pa: 1750, ri: 2050, sc: 1750,
    sd: 1450, tn: 1550, tx: 1950, ut: 1450, vt: 1150, va: 1350, wa: 1450, wv: 1650,
    wi: 1350, wy: 1450, dc: 1950
};

// Minimum liability rates (typically 40-60% of full coverage)
const MINIMUM_MULTIPLIER = 0.45;

// Age multipliers (relative to base rate for 30-39 age group)
const AGE_MULTIPLIERS = {
    '16-19': { male: 2.8, female: 2.4 },
    '20-24': { male: 2.2, female: 1.9 },
    '25-29': { male: 1.4, female: 1.3 },
    '30-39': { male: 1.0, female: 1.0 },
    '40-49': { male: 0.95, female: 0.95 },
    '50-59': { male: 0.9, female: 0.9 },
    '60-69': { male: 0.95, female: 0.95 },
    '70+': { male: 1.15, female: 1.1 }
};

// Exact age multipliers for young drivers (more granular)
const EXACT_AGE_MULTIPLIERS = {
    16: 3.2, 17: 3.0, 18: 2.8, 19: 2.5, 20: 2.3, 21: 2.0, 22: 1.8, 23: 1.6, 24: 1.5, 25: 1.3
};

// Vehicle type multipliers
const VEHICLE_MULTIPLIERS = {
    sedan: 1.0, suv: 1.05, truck: 1.1, minivan: 0.9, luxury: 1.4, sports: 1.8, electric: 1.15, hybrid: 0.95
};

// Vehicle age multipliers
const VEHICLE_AGE_MULTIPLIERS = {
    new: 1.2, recent: 1.1, mid: 1.0, old: 0.85, vintage: 0.7
};

// Coverage level multipliers (relative to state minimum)
const COVERAGE_MULTIPLIERS = {
    minimum: 1.0, basic: 1.6, standard: 2.2, premium: 2.8
};

// Driving record multipliers
const DRIVING_MULTIPLIERS = {
    clean: 1.0, minor: 1.15, major: 1.8, accident: 1.5, multiple: 2.2
};

// Credit score multipliers
const CREDIT_MULTIPLIERS = {
    excellent: 0.85, good: 1.0, fair: 1.25, poor: 1.6, very_poor: 2.0
};

// Mileage multipliers
const MILEAGE_MULTIPLIERS = {
    low: 0.9, average: 1.0, high: 1.1, very_high: 1.25
};

// Marital status multipliers
const MARITAL_MULTIPLIERS = {
    single: 1.0, married: 0.9, divorced: 1.05
};

// Discount values (percentage off)
const DISCOUNTS = {
    bundle: 0.15, safe: 0.15, defensive: 0.08, student: 0.12, away: 0.08,
    low_mile: 0.12, paid: 0.08, paperless: 0.04, anti_theft: 0.08, new_car: 0.08,
    affinity: 0.06, military: 0.12, senior: 0.08, married: 0.08, homeowner: 0.04
};

// Young driver discounts
const YOUNG_DISCOUNTS = {
    drivers_ed: 0.10, defensive: 0.08, on_parents: 0.25, away: 0.10, good_student: 0.12, low_mile: 0.10
};

// State minimum liability requirements (for reference display)
const STATE_MINIMUMS = {
    al: '25/50/25', ak: '50/100/25', az: '25/50/15', ar: '25/50/25', ca: '15/30/5', co: '25/50/15',
    ct: '25/50/25', de: '25/50/10', fl: '10/20/10', ga: '25/50/25', hi: '20/40/10', id: '25/50/15',
    il: '25/50/20', in: '25/50/25', ia: '20/40/15', ks: '25/50/25', ky: '25/50/25', la: '15/30/25',
    me: '50/100/25', md: '30/60/15', ma: '20/40/5', mi: '50/100/10', mn: '30/60/10', ms: '25/50/25',
    mo: '25/50/25', mt: '25/50/20', ne: '25/50/25', nv: '25/50/20', nh: '25/50/25', nj: '15/30/5',
    nm: '25/50/10', ny: '25/50/10', nc: '30/60/25', nd: '25/50/25', oh: '25/50/25', ok: '25/50/25',
    or: '25/50/20', pa: '15/30/5', ri: '25/50/25', sc: '25/50/25', sd: '25/50/25', tn: '25/50/15',
    tx: '30/60/25', ut: '25/65/15', vt: '25/50/10', va: '30/60/20', wa: '25/50/10', wv: '25/50/25',
    wi: '25/50/10', wy: '25/50/20', dc: '25/50/10'
};

// State names
const STATE_NAMES = {
    al: 'Alabama', ak: 'Alaska', az: 'Arizona', ar: 'Arkansas', ca: 'California', co: 'Colorado',
    ct: 'Connecticut', de: 'Delaware', fl: 'Florida', ga: 'Georgia', hi: 'Hawaii', id: 'Idaho',
    il: 'Illinois', in: 'Indiana', ia: 'Iowa', ks: 'Kansas', ky: 'Kentucky', la: 'Louisiana',
    me: 'Maine', md: 'Maryland', ma: 'Massachusetts', mi: 'Michigan', mn: 'Minnesota', ms: 'Mississippi',
    mo: 'Missouri', mt: 'Montana', ne: 'Nebraska', nv: 'Nevada', nh: 'New Hampshire', nj: 'New Jersey',
    nm: 'New Mexico', ny: 'New York', nc: 'North Carolina', nd: 'North Dakota', oh: 'Ohio', ok: 'Oklahoma',
    or: 'Oregon', pa: 'Pennsylvania', ri: 'Rhode Island', sc: 'South Carolina', sd: 'South Dakota',
    tn: 'Tennessee', tx: 'Texas', ut: 'Utah', vt: 'Vermont', va: 'Virginia', wa: 'Washington',
    wv: 'West Virginia', wi: 'Wisconsin', wy: 'Wyoming', dc: 'Washington DC'
};

// ==================== UTILITY FUNCTIONS ====================

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
}

function formatPercent(value) {
    return (value * 100).toFixed(0) + '%';
}

function scrollToCalc(id) {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}

function showError(elementId, message) {
    document.getElementById(elementId).innerHTML = `<div class="error-message"><span class="error-icon">⚠️</span><p>${message}</p></div>`;
}

// ==================== PREMIUM ESTIMATOR ====================

function calculatePremium() {
    const state = document.getElementById('prem-state').value;
    const age = document.getElementById('prem-age').value;
    const gender = document.getElementById('prem-gender').value;
    const marital = document.getElementById('prem-marital').value;
    const vehicle = document.getElementById('prem-vehicle').value;
    const vehicleAge = document.getElementById('prem-vehicle-age').value;
    const coverage = document.getElementById('prem-coverage').value;
    const driving = document.getElementById('prem-driving').value;
    const credit = document.getElementById('prem-credit').value;
    const mileage = document.getElementById('prem-mileage').value;

    if (!state) { showError('prem-results', 'Please select a state.'); return; }

    // Base calculation
    let baseRate = STATE_BASE_RATES[state] || 1750;

    // Apply multipliers
    const ageMult = AGE_MULTIPLIERS[age]?.[gender] || 1.0;
    const vehicleMult = VEHICLE_MULTIPLIERS[vehicle] || 1.0;
    const vehicleAgeMult = VEHICLE_AGE_MULTIPLIERS[vehicleAge] || 1.0;
    const coverageMult = COVERAGE_MULTIPLIERS[coverage] || 1.0;
    const drivingMult = DRIVING_MULTIPLIERS[driving] || 1.0;
    const creditMult = CREDIT_MULTIPLIERS[credit] || 1.0;
    const mileageMult = MILEAGE_MULTIPLIERS[mileage] || 1.0;
    const maritalMult = MARITAL_MULTIPLIERS[marital] || 1.0;

    let annualPremium = baseRate * ageMult * vehicleMult * vehicleAgeMult * coverageMult * drivingMult * creditMult * mileageMult * maritalMult;

    // Apply discounts
    let totalDiscount = 0;
    const discountDetails = [];

    const discountChecks = [
        { id: 'disc-bundle', key: 'bundle', name: 'Multi-Policy Bundle' },
        { id: 'disc-safe', key: 'safe', name: 'Safe Driver' },
        { id: 'disc-defensive', key: 'defensive', name: 'Defensive Driving' },
        { id: 'disc-student', key: 'student', name: 'Good Student' },
        { id: 'disc-low-mile', key: 'low_mile', name: 'Low Mileage' },
        { id: 'disc-paid', key: 'paid', name: 'Paid in Full' },
        { id: 'disc-paperless', key: 'paperless', name: 'Paperless Billing' },
        { id: 'disc-anti-theft', key: 'anti_theft', name: 'Anti-Theft Device' },
        { id: 'disc-new-car', key: 'new_car', name: 'New Car' },
        { id: 'disc-affinity', key: 'affinity', name: 'Affinity/Group' },
        { id: 'disc-military', key: 'military', name: 'Military/Veteran' },
        { id: 'disc-senior', key: 'senior', name: 'Senior Driver' },
        { id: 'disc-married', key: 'married', name: 'Married' },
        { id: 'disc-homeowner', key: 'homeowner', name: 'Homeowner' }
    ];

    for (const check of discountChecks) {
        const el = document.getElementById(check.id);
        if (el && el.checked) {
            const discount = DISCOUNTS[check.key] || 0;
            totalDiscount += discount;
            discountDetails.push({ name: check.name, value: discount });
        }
    }

    // Cap total discount at 40%
    totalDiscount = Math.min(totalDiscount, 0.40);

    const discountedPremium = annualPremium * (1 - totalDiscount);
    const monthlyPremium = discountedPremium / 12;
    const sixMonthPremium = discountedPremium / 2;

    // Calculate minimum liability for comparison
    const minPremium = baseRate * ageMult * vehicleMult * vehicleAgeMult * MINIMUM_MULTIPLIER * drivingMult * creditMult * mileageMult * maritalMult * (1 - totalDiscount);

    const stateName = STATE_NAMES[state] || state;
    const minReq = STATE_MINIMUMS[state] || 'Varies';

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>Your Estimated Premium</h3><span class="filing-badge">${stateName}</span></div>

            <div class="results-summary">
                <div class="summary-item highlight"><span class="label">Estimated Annual Premium</span><span class="value primary">${formatCurrency(discountedPremium)}</span></div>
                <div class="summary-item"><span class="label">Monthly Payment</span><span class="value">${formatCurrency(monthlyPremium)}</span></div>
                <div class="summary-item"><span class="label">6-Month Payment</span><span class="value">${formatCurrency(sixMonthPremium)}</span></div>
                <div class="summary-item"><span class="label">Minimum Liability (for comparison)</span><span class="value">${formatCurrency(minPremium)}</span></div>
            </div>

            <div class="results-detail">
                <h4>Premium Breakdown</h4>
                <div class="detail-row"><span>State Base Rate</span><span>${formatCurrency(baseRate)}</span></div>
                <div class="detail-row deduction"><span>Age Factor (${age}, ${gender})</span><span>× ${ageMult.toFixed(2)}</span></div>
                <div class="detail-row deduction"><span>Vehicle (${vehicle})</span><span>× ${vehicleMult.toFixed(2)}</span></div>
                <div class="detail-row deduction"><span>Vehicle Age (${vehicleAge})</span><span>× ${vehicleAgeMult.toFixed(2)}</span></div>
                <div class="detail-row deduction"><span>Coverage (${coverage})</span><span>× ${coverageMult.toFixed(2)}</span></div>
                <div class="detail-row deduction"><span>Driving Record (${driving})</span><span>× ${drivingMult.toFixed(2)}</span></div>
                <div class="detail-row deduction"><span>Credit (${credit})</span><span>× ${creditMult.toFixed(2)}</span></div>
                <div class="detail-row deduction"><span>Mileage (${mileage})</span><span>× ${mileageMult.toFixed(2)}</span></div>
                <div class="detail-row deduction"><span>Marital Status (${marital})</span><span>× ${maritalMult.toFixed(2)}</span></div>
                <div class="detail-row subtotal"><span>Subtotal Before Discounts</span><span>${formatCurrency(annualPremium)}</span></div>
                ${discountDetails.length > 0 ? `<div class="detail-row credit"><span>Total Discounts (${formatPercent(totalDiscount)})</span><span>-${formatCurrency(annualPremium * totalDiscount)}</span></div>` : ''}
                <div class="detail-row total"><span>Final Estimated Premium</span><span>${formatCurrency(discountedPremium)}</span></div>
            </div>

            ${discountDetails.length > 0 ? `
            <div class="discount-breakdown">
                <h4>Applied Discounts</h4>
                ${discountDetails.map(d => `
                    <div class="detail-row"><span>${d.name}</span><span class="credit">-${formatPercent(d.value)}</span></div>
                `).join('')}
            </div>
            ` : ''}

            <div class="info-box">
                <h4>📋 ${stateName} Minimum Requirements</h4>
                <p>Bodily Injury / Property Damage: <strong>${minReq}</strong> (in thousands of dollars)</p>
                <p>This means: $${minReq.split('/')[0]}k per person / $${minReq.split('/')[1]}k per accident / $${minReq.split('/')[2]}k property damage</p>
                <small>Many experts recommend carrying at least 100/300/100 for adequate protection.</small>
            </div>

            <div class="info-box ${discountedPremium > 3000 ? 'warning' : 'success'}">
                <h4>${discountedPremium > 3000 ? '⚠️ High Premium Alert' : '💡 Savings Tips'}</h4>
                <p>${discountedPremium > 3000 ? 
                    `Your estimated premium is high. Consider: raising your deductible, dropping comprehensive/collision on older vehicles, improving your credit score, or shopping with multiple insurers.` :
                    `Your estimated premium is reasonable. To save more: bundle with home/renters, maintain a clean driving record, ask about all available discounts, and compare quotes every 6-12 months.`
                }</p>
            </div>

            <div class="disclaimer"><p><strong>Disclaimer:</strong> This is an estimate based on industry average data. Actual premiums vary significantly by insurer, exact location, and individual factors. Always get quotes from multiple licensed insurers for accurate pricing.</p></div>
        </div>
    `;

    document.getElementById('prem-results').innerHTML = resultsHTML;
    if (typeof adsbygoogle !== 'undefined') { adsbygoogle.push({}); }
}

function resetPremium() {
    document.getElementById('prem-state').value = '';
    document.getElementById('prem-age').value = '25-29';
    document.getElementById('prem-gender').value = 'male';
    document.getElementById('prem-marital').value = 'single';
    document.getElementById('prem-vehicle').value = 'sedan';
    document.getElementById('prem-vehicle-age').value = 'mid';
    document.getElementById('prem-coverage').value = 'basic';
    document.getElementById('prem-driving').value = 'clean';
    document.getElementById('prem-credit').value = 'good';
    document.getElementById('prem-mileage').value = 'average';
    document.querySelectorAll('#prem-results input[type="checkbox"]').forEach(cb => cb.checked = false);
    document.getElementById('prem-results').innerHTML = `
        <div class="results-placeholder"><div class="placeholder-icon">🚗</div><p>Enter your details to estimate your car insurance premium</p></div>
    `;
}

// ==================== STATE COST CALCULATOR ====================

function calculateStateCost() {
    const state = document.getElementById('state-select').value;
    const age = document.getElementById('state-age').value;
    const coverage = document.getElementById('state-coverage').value;

    if (!state) { showError('state-results', 'Please select a state.'); return; }

    const baseRate = STATE_BASE_RATES[state] || 1750;
    const ageMult = AGE_MULTIPLIERS[age]?.male || 1.0; // Use male as baseline for state comparison

    let fullCoverage = baseRate * ageMult;
    let minCoverage = baseRate * ageMult * MINIMUM_MULTIPLIER;

    if (coverage === 'minimum') {
        fullCoverage = minCoverage;
        minCoverage = minCoverage;
    }

    const stateName = STATE_NAMES[state] || state;
    const minReq = STATE_MINIMUMS[state] || 'Varies';

    // Calculate national average for comparison
    const allRates = Object.values(STATE_BASE_RATES);
    const nationalAvg = allRates.reduce((a, b) => a + b, 0) / allRates.length;
    const nationalMin = nationalAvg * MINIMUM_MULTIPLIER;

    const fullDiff = fullCoverage - (nationalAvg * ageMult);
    const minDiff = minCoverage - (nationalMin * ageMult);

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>${stateName} Insurance Costs</h3></div>

            <div class="results-summary">
                <div class="summary-item highlight"><span class="label">${coverage === 'full' ? 'Full Coverage' : 'Minimum Liability'}</span><span class="value primary">${formatCurrency(coverage === 'full' ? fullCoverage : minCoverage)}</span></div>
                ${coverage === 'full' ? `
                <div class="summary-item"><span class="label">Minimum Liability</span><span class="value">${formatCurrency(minCoverage)}</span></div>
                <div class="summary-item"><span class="label">Full vs. Minimum Difference</span><span class="value ${fullCoverage > minCoverage ? 'owed' : 'credit'}">+${formatCurrency(fullCoverage - minCoverage)}</span></div>
                ` : ''}
                <div class="summary-item"><span class="label">Monthly Payment</span><span class="value">${formatCurrency((coverage === 'full' ? fullCoverage : minCoverage) / 12)}</span></div>
            </div>

            <div class="state-comparison">
                <h4>vs. National Average</h4>
                <div class="detail-row"><span>National Average (${coverage === 'full' ? 'Full Coverage' : 'Minimum'})</span><span>${formatCurrency(coverage === 'full' ? nationalAvg * ageMult : nationalMin * ageMult)}</span></div>
                <div class="detail-row total"><span>${stateName} Difference</span><span class="${fullDiff > 0 ? 'owed' : 'credit'}">${fullDiff > 0 ? '+' : ''}${formatCurrency(Math.abs(fullDiff))}</span></div>
                <div class="detail-row"><span>${stateName} Rank</span><span>${getStateRank(state, coverage === 'full')} of 51</span></div>
            </div>

            <div class="info-box">
                <h4>📋 ${stateName} Minimum Requirements</h4>
                <p><strong>${minReq}</strong> — Bodily Injury per Person / per Accident / Property Damage (in thousands)</p>
            </div>

            <div class="info-box">
                <h4>Why Rates Vary by State</h4>
                <ul>
                    <li><strong>State Laws:</strong> No-fault vs. tort systems, minimum requirements</li>
                    <li><strong>Litigation:</strong> Lawsuit frequency and jury award sizes</li>
                    <li><strong>Uninsured Drivers:</strong> Percentage of drivers without insurance</li>
                    <li><strong>Weather:</strong> Hail, floods, hurricanes, snow/ice damage</li>
                    <li><strong>Population Density:</strong> Urban areas have more accidents</li>
                    <li><strong>Medical Costs:</strong> Higher healthcare costs = higher injury claims</li>
                    <li><strong>Fraud:</strong> Staged accidents and fraudulent claims</li>
                </ul>
            </div>

            <div class="disclaimer"><p><strong>Disclaimer:</strong> State averages are estimates based on industry data. Your actual rate depends on your specific profile, exact location, and insurer.</p></div>
        </div>
    `;

    document.getElementById('state-results').innerHTML = resultsHTML;
    if (typeof adsbygoogle !== 'undefined') { adsbygoogle.push({}); }
}

function getStateRank(state, fullCoverage) {
    const rates = Object.entries(STATE_BASE_RATES).map(([s, r]) => ({ state: s, rate: r }));
    rates.sort((a, b) => fullCoverage ? b.rate - a.rate : a.rate - b.rate);
    return rates.findIndex(r => r.state === state) + 1;
}

function resetStateCost() {
    document.getElementById('state-select').value = '';
    document.getElementById('state-age').value = '25-29';
    document.getElementById('state-coverage').value = 'full';
    document.getElementById('state-results').innerHTML = `
        <div class="results-placeholder"><div class="placeholder-icon">🗺️</div><p>Select a state to see average insurance costs</p></div>
    `;
}

// ==================== COMPARE COVERAGE ====================

function compareCoverage() {
    const state = document.getElementById('comp-state').value;
    const age = document.getElementById('comp-age').value;
    const vehicle = document.getElementById('comp-vehicle').value;
    const driving = document.getElementById('comp-driving').value;

    if (!state) { showError('comp-results', 'Please select a state.'); return; }

    const baseRate = STATE_BASE_RATES[state] || 1750;
    const ageMult = AGE_MULTIPLIERS[age]?.male || 1.0;
    const vehicleMult = VEHICLE_MULTIPLIERS[vehicle] || 1.0;
    const drivingMult = DRIVING_MULTIPLIERS[driving] || 1.0;

    const base = baseRate * ageMult * vehicleMult * drivingMult;

    const minRate = base * COVERAGE_MULTIPLIERS.minimum;
    const basicRate = base * COVERAGE_MULTIPLIERS.basic;
    const standardRate = base * COVERAGE_MULTIPLIERS.standard;
    const premiumRate = base * COVERAGE_MULTIPLIERS.premium;

    const stateName = STATE_NAMES[state] || state;
    const minReq = STATE_MINIMUMS[state] || 'Varies';

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>Coverage Level Comparison</h3><span class="filing-badge">${stateName}</span></div>

            <div class="coverage-comparison">
                <div class="coverage-card ${minRate < basicRate ? 'cheapest' : ''}">
                    <h4>State Minimum</h4>
                    <div class="coverage-price">${formatCurrency(minRate)}<span>/year</span></div>
                    <div class="coverage-details">
                        <p><strong>${minReq}</strong> liability only</p>
                        <p>No collision/comprehensive</p>
                        <p>Cheapest option</p>
                        <p>May not cover all damages</p>
                    </div>
                    <div class="coverage-monthly">${formatCurrency(minRate / 12)}/mo</div>
                </div>

                <div class="coverage-card">
                    <h4>Basic Full Coverage</h4>
                    <div class="coverage-price">${formatCurrency(basicRate)}<span>/year</span></div>
                    <div class="coverage-details">
                        <p>50/100/50 liability</p>
                        <p>Collision + Comprehensive</p>
                        <p>$500 deductible</p>
                        <p>Good for most drivers</p>
                    </div>
                    <div class="coverage-monthly">${formatCurrency(basicRate / 12)}/mo</div>
                    <div class="coverage-diff">+${formatCurrency(basicRate - minRate)} vs. minimum</div>
                </div>

                <div class="coverage-card recommended">
                    <h4>Standard Full Coverage ⭐</h4>
                    <div class="coverage-price">${formatCurrency(standardRate)}<span>/year</span></div>
                    <div class="coverage-details">
                        <p>100/300/100 liability</p>
                        <p>Collision + Comprehensive</p>
                        <p>$500 deductible</p>
                        <p>Recommended by experts</p>
                    </div>
                    <div class="coverage-monthly">${formatCurrency(standardRate / 12)}/mo</div>
                    <div class="coverage-diff">+${formatCurrency(standardRate - minRate)} vs. minimum</div>
                </div>

                <div class="coverage-card">
                    <h4>Premium Coverage</h4>
                    <div class="coverage-price">${formatCurrency(premiumRate)}<span>/year</span></div>
                    <div class="coverage-details">
                        <p>250/500/250 liability</p>
                        <p>Collision + Comprehensive</p>
                        <p>$250 deductible</p>
                        <p>Maximum protection</p>
                    </div>
                    <div class="coverage-monthly">${formatCurrency(premiumRate / 12)}/mo</div>
                    <div class="coverage-diff">+${formatCurrency(premiumRate - minRate)} vs. minimum</div>
                </div>
            </div>

            <div class="info-box">
                <h4>Which Coverage Should You Choose?</h4>
                <p><strong>Minimum:</strong> Only if your car is worth less than $3,000 and you have minimal assets to protect. Risky if you cause a serious accident.</p>
                <p><strong>Basic:</strong> Good balance for most drivers with cars worth $5,000-$15,000. Adequate for most situations.</p>
                <p><strong>Standard (Recommended):</strong> Best for most drivers. Protects against serious accidents. Required if you have a car loan.</p>
                <p><strong>Premium:</strong> If you have significant assets to protect, a luxury vehicle, or want maximum peace of mind.</p>
            </div>

            <div class="disclaimer"><p><strong>Disclaimer:</strong> Coverage recommendations are general guidelines. Consider your specific assets, vehicle value, and risk tolerance when choosing coverage levels.</p></div>
        </div>
    `;

    document.getElementById('comp-results').innerHTML = resultsHTML;
    if (typeof adsbygoogle !== 'undefined') { adsbygoogle.push({}); }
}

function resetCompareCoverage() {
    document.getElementById('comp-state').value = '';
    document.getElementById('comp-age').value = '25-29';
    document.getElementById('comp-vehicle').value = 'sedan';
    document.getElementById('comp-driving').value = 'clean';
    document.getElementById('comp-results').innerHTML = `
        <div class="results-placeholder"><div class="placeholder-icon">⚖️</div><p>Enter your details to compare coverage levels</p></div>
    `;
}

// ==================== SAVINGS FINDER ====================

function calculateSavings() {
    const state = document.getElementById('save-state').value;
    const age = document.getElementById('save-age').value;
    const currentPremium = parseFloat(document.getElementById('save-current').value) || 0;

    if (!state) { showError('save-results', 'Please select a state.'); return; }

    const baseRate = STATE_BASE_RATES[state] || 1750;
    const ageMult = AGE_MULTIPLIERS[age]?.male || 1.0;
    const estimatedCurrent = currentPremium > 0 ? currentPremium : baseRate * ageMult;

    let totalDiscount = 0;
    let discountDetails = [];

    const discountChecks = [
        { id: 'save-bundle', key: 'bundle', name: 'Multi-Policy Bundle', max: 0.25 },
        { id: 'save-safe', key: 'safe', name: 'Safe Driver / Accident-Free', max: 0.20 },
        { id: 'save-defensive', key: 'defensive', name: 'Defensive Driving Course', max: 0.10 },
        { id: 'save-student', key: 'student', name: 'Good Student (GPA 3.0+)', max: 0.15 },
        { id: 'save-away', key: 'away', name: 'Student Away at School', max: 0.10 },
        { id: 'save-low-mile', key: 'low_mile', name: 'Low Mileage', max: 0.15 },
        { id: 'save-paid', key: 'paid', name: 'Paid in Full', max: 0.10 },
        { id: 'save-paperless', key: 'paperless', name: 'Paperless + Auto-Pay', max: 0.05 },
        { id: 'save-anti-theft', key: 'anti_theft', name: 'Anti-Theft Device', max: 0.10 },
        { id: 'save-new-car', key: 'new_car', name: 'New Car Discount', max: 0.10 },
        { id: 'save-affinity', key: 'affinity', name: 'Affinity / Group', max: 0.08 },
        { id: 'save-military', key: 'military', name: 'Military / Veteran', max: 0.15 },
        { id: 'save-senior', key: 'senior', name: 'Senior / Mature Driver', max: 0.10 },
        { id: 'save-married', key: 'married', name: 'Married', max: 0.10 },
        { id: 'save-homeowner', key: 'homeowner', name: 'Homeowner', max: 0.05 }
    ];

    for (const check of discountChecks) {
        const el = document.getElementById(check.id);
        if (el && el.checked) {
            const discount = DISCOUNTS[check.key] || 0;
            totalDiscount += discount;
            discountDetails.push({ name: check.name, value: discount, savings: estimatedCurrent * discount });
        }
    }

    totalDiscount = Math.min(totalDiscount, 0.40);
    const totalSavings = estimatedCurrent * totalDiscount;
    const newPremium = estimatedCurrent - totalSavings;

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>Your Potential Savings</h3></div>

            <div class="results-summary">
                <div class="summary-item highlight success">
                    <span class="label">Estimated Annual Savings</span>
                    <span class="value credit">${formatCurrency(totalSavings)}</span>
                </div>
                <div class="summary-item">
                    <span class="label">Current / Estimated Premium</span>
                    <span class="value">${formatCurrency(estimatedCurrent)}</span>
                </div>
                <div class="summary-item">
                    <span class="label">New Estimated Premium</span>
                    <span class="value primary">${formatCurrency(newPremium)}</span>
                </div>
                <div class="summary-item">
                    <span class="label">Total Discount Applied</span>
                    <span class="value credit">${formatPercent(totalDiscount)}</span>
                </div>
            </div>

            ${discountDetails.length > 0 ? `
            <div class="savings-breakdown">
                <h4>Savings Breakdown</h4>
                ${discountDetails.map(d => `
                    <div class="savings-row">
                        <div class="savings-info">
                            <span class="savings-name">${d.name}</span>
                            <span class="savings-pct">${formatPercent(d.value)} off</span>
                        </div>
                        <span class="savings-amount credit">-${formatCurrency(d.savings)}</span>
                    </div>
                `).join('')}
                <div class="savings-row total">
                    <span>Total Savings</span>
                    <span class="credit">-${formatCurrency(totalSavings)}</span>
                </div>
            </div>
            ` : `
            <div class="info-box warning">
                <h4>⚠️ No Discounts Selected</h4>
                <p>Select the discounts that apply to you above to see your potential savings. Most drivers qualify for at least 3-5 discounts!</p>
            </div>
            `}

            <div class="info-box success">
                <h4>💡 Top Money-Saving Tips</h4>
                <ul>
                    <li><strong>Shop around every 6-12 months</strong> — Rates change constantly, and loyalty rarely pays</li>
                    <li><strong>Bundle home + auto</strong> — Often the biggest discount (up to 25%)</li>
                    <li><strong>Raise your deductible</strong> — Going from $500 to $1,000 can save 10-15%</li>
                    <li><strong>Improve your credit score</strong> — Can reduce premiums by 50%+ in most states</li>
                    <li><strong>Ask about ALL discounts</strong> — Many insurers don't advertise every discount</li>
                    <li><strong>Consider usage-based insurance</strong> — Safe drivers can save 20-40%</li>
                    <li><strong>Drop comprehensive/collision on old cars</strong> — If premium > 10% of car value</li>
                </ul>
            </div>

            <div class="disclaimer"><p><strong>Disclaimer:</strong> Savings estimates are based on typical industry discount percentages. Actual discounts vary by insurer. Some discounts may not stack, and maximum total discounts are typically capped at 30-40%.</p></div>
        </div>
    `;

    document.getElementById('save-results').innerHTML = resultsHTML;
    if (typeof adsbygoogle !== 'undefined') { adsbygoogle.push({}); }
}

function resetSavings() {
    document.getElementById('save-state').value = '';
    document.getElementById('save-age').value = '25-29';
    document.getElementById('save-current').value = '';
    document.querySelectorAll('#savings-calc input[type="checkbox"]').forEach(cb => cb.checked = false);
    document.getElementById('save-results').innerHTML = `
        <div class="results-placeholder"><div class="placeholder-icon">💰</div><p>Select your discounts to see potential savings</p></div>
    `;
}

// ==================== YOUNG DRIVER CALCULATOR ====================

function calculateYoungDriver() {
    const state = document.getElementById('young-state').value;
    const exactAge = parseInt(document.getElementById('young-exact-age').value) || 18;
    const gender = document.getElementById('young-gender').value;
    const student = document.getElementById('young-student').value;
    const gpa = document.getElementById('young-gpa').value;
    const vehicle = document.getElementById('young-vehicle').value;
    const coverage = document.getElementById('young-coverage').value;

    if (!state) { showError('young-results', 'Please select a state.'); return; }

    const baseRate = STATE_BASE_RATES[state] || 1750;

    // Use exact age multiplier for more precision
    let ageMult = EXACT_AGE_MULTIPLIERS[exactAge] || 1.3;
    if (gender === 'female') ageMult *= 0.9; // Female teens pay ~10% less

    const vehicleMult = VEHICLE_MULTIPLIERS[vehicle] || 1.0;
    const coverageMult = COVERAGE_MULTIPLIERS[coverage] || 1.0;

    let basePremium = baseRate * ageMult * vehicleMult * coverageMult;

    // Apply young driver discounts
    let totalDiscount = 0;
    let discountDetails = [];

    const ydChecks = [
        { id: 'young-drivers-ed', key: 'drivers_ed', name: "Driver's Education" },
        { id: 'young-defensive', key: 'defensive', name: 'Defensive Driving Course' },
        { id: 'young-on-parents', key: 'on_parents', name: "On Parents' Policy" },
        { id: 'young-away', key: 'away', name: 'Student Away at School' },
        { id: 'young-good-student', key: 'good_student', name: 'Good Student' },
        { id: 'young-low-mile', key: 'low_mile', name: 'Low Mileage' }
    ];

    for (const check of ydChecks) {
        const el = document.getElementById(check.id);
        if (el && el.checked) {
            const discount = YOUNG_DISCOUNTS[check.key] || 0;
            totalDiscount += discount;
            discountDetails.push({ name: check.name, value: discount });
        }
    }

    // Good student requires GPA 3.0+
    if (gpa === 'below' || gpa === 'none') {
        const gsIndex = discountDetails.findIndex(d => d.name === 'Good Student');
        if (gsIndex >= 0) {
            discountDetails.splice(gsIndex, 1);
            totalDiscount -= YOUNG_DISCOUNTS.good_student;
        }
    }

    totalDiscount = Math.min(totalDiscount, 0.40);
    const discountedPremium = basePremium * (1 - totalDiscount);
    const monthlyPremium = discountedPremium / 12;

    // Compare to adult rate (age 30)
    const adultRate = baseRate * 1.0 * vehicleMult * coverageMult;
    const teenSurcharge = discountedPremium - adultRate;

    const stateName = STATE_NAMES[state] || state;

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>Young Driver Premium Estimate</h3><span class="filing-badge">Age ${exactAge}, ${stateName}</span></div>

            <div class="results-summary">
                <div class="summary-item highlight ${discountedPremium > 4000 ? 'warning' : ''}">
                    <span class="label">Estimated Annual Premium</span>
                    <span class="value ${discountedPremium > 4000 ? 'owed' : 'primary'}">${formatCurrency(discountedPremium)}</span>
                </div>
                <div class="summary-item"><span class="label">Monthly Payment</span><span class="value">${formatCurrency(monthlyPremium)}</span></div>
                <div class="summary-item"><span class="label">Adult Rate (Age 30) for Comparison</span><span class="value">${formatCurrency(adultRate)}</span></div>
                <div class="summary-item ${teenSurcharge > 0 ? 'highlight warning' : ''}">
                    <span class="label">Young Driver Surcharge</span>
                    <span class="value ${teenSurcharge > 0 ? 'owed' : 'credit'}">+${formatCurrency(teenSurcharge)}</span>
                </div>
            </div>

            <div class="results-detail">
                <h4>Premium Calculation</h4>
                <div class="detail-row"><span>State Base Rate</span><span>${formatCurrency(baseRate)}</span></div>
                <div class="detail-row deduction"><span>Age ${exactAge} ${gender} Multiplier</span><span>× ${ageMult.toFixed(2)}</span></div>
                <div class="detail-row deduction"><span>Vehicle (${vehicle})</span><span>× ${vehicleMult.toFixed(2)}</span></div>
                <div class="detail-row deduction"><span>Coverage (${coverage})</span><span>× ${coverageMult.toFixed(2)}</span></div>
                <div class="detail-row subtotal"><span>Subtotal Before Discounts</span><span>${formatCurrency(basePremium)}</span></div>
                ${discountDetails.length > 0 ? `<div class="detail-row credit"><span>Total Discounts (${formatPercent(totalDiscount)})</span><span>-${formatCurrency(basePremium * totalDiscount)}</span></div>` : ''}
                <div class="detail-row total"><span>Final Estimated Premium</span><span>${formatCurrency(discountedPremium)}</span></div>
            </div>

            ${discountDetails.length > 0 ? `
            <div class="discount-breakdown">
                <h4>Applied Discounts</h4>
                ${discountDetails.map(d => `<div class="detail-row"><span>${d.name}</span><span class="credit">-${formatPercent(d.value)}</span></div>`).join('')}
            </div>
            ` : ''}

            <div class="info-box ${discountedPremium > 5000 ? 'warning' : 'success'}">
                <h4>${discountedPremium > 5000 ? '⚠️ Very High Premium' : '💡 Tips for Young Drivers'}</h4>
                <p>${discountedPremium > 5000 ? 
                    `At age ${exactAge}, premiums are very high. Consider: staying on parents' policy (biggest savings), choosing a safe sedan or minivan, completing driver's ed and defensive driving courses, maintaining good grades for the good student discount, and driving a low-mileage vehicle.` :
                    `Your estimated premium is manageable. To reduce further: stay on parents' policy if possible, maintain a B average or better, complete defensive driving, choose a safe vehicle, and consider a usage-based (telematics) program.`
                }</p>
            </div>

            <div class="age-milestone-chart">
                <h4>Premium by Age (Same Profile, ${stateName})</h4>
                ${[16, 18, 20, 22, 24, 25, 30, 35, 40].map(a => {
                    const aMult = EXACT_AGE_MULTIPLIERS[a] || (a >= 25 && a < 30 ? 1.3 : a >= 30 && a < 40 ? 1.0 : 0.95);
                    const aRate = baseRate * aMult * vehicleMult * coverageMult * (1 - totalDiscount * 0.7); // Assume fewer discounts at younger ages
                    const isCurrent = a === exactAge;
                    return `
                        <div class="age-bar ${isCurrent ? 'current' : ''}">
                            <span class="age-label">Age ${a}</span>
                            <div class="age-progress">
                                <div class="age-fill" style="width: ${Math.min(100, (aRate / (baseRate * 3.2)) * 100)}%"></div>
                            </div>
                            <span class="age-price">${formatCurrency(aRate)}</span>
                        </div>
                    `;
                }).join('')}
            </div>

            <div class="disclaimer"><p><strong>Disclaimer:</strong> Young driver premiums are highly variable. Actual rates depend heavily on the insurer, exact location, and driving history. Some insurers specialize in young drivers and offer significantly better rates.</p></div>
        </div>
    `;

    document.getElementById('young-results').innerHTML = resultsHTML;
    if (typeof adsbygoogle !== 'undefined') { adsbygoogle.push({}); }
}

function resetYoungDriver() {
    document.getElementById('young-state').value = '';
    document.getElementById('young-exact-age').value = '18';
    document.getElementById('young-gender').value = 'male';
    document.getElementById('young-student').value = 'none';
    document.getElementById('young-gpa').value = 'none';
    document.getElementById('young-vehicle').value = 'sedan';
    document.getElementById('young-coverage').value = 'basic';
    document.querySelectorAll('#young-calc input[type="checkbox"]').forEach(cb => cb.checked = false);
    document.getElementById('young-results').innerHTML = `
        <div class="results-placeholder"><div class="placeholder-icon">👤</div><p>Enter young driver details to estimate premiums</p></div>
    `;
}

// ==================== VEHICLE TYPE CALCULATOR ====================

function calculateVehicleTypes() {
    const state = document.getElementById('veh-state').value;
    const age = document.getElementById('veh-age').value;
    const coverage = document.getElementById('veh-coverage').value;

    if (!state) { showError('veh-results', 'Please select a state.'); return; }

    const baseRate = STATE_BASE_RATES[state] || 1750;
    const ageMult = AGE_MULTIPLIERS[age]?.male || 1.0;
    const coverageMult = COVERAGE_MULTIPLIERS[coverage] || 1.0;

    const base = baseRate * ageMult * coverageMult;

    const vehicleTypes = [
        { key: 'sedan', name: 'Sedan (Honda Accord, Toyota Camry)', desc: 'Safe, reliable, lowest rates' },
        { key: 'suv', name: 'SUV (Honda CR-V, Toyota RAV4)', desc: 'Popular family choice' },
        { key: 'truck', name: 'Pickup Truck (Ford F-150)', desc: 'Higher repair costs' },
        { key: 'minivan', name: 'Minivan (Honda Odyssey)', desc: 'Family vehicle, often lowest rates' },
        { key: 'luxury', name: 'Luxury Sedan (BMW 3-Series)', desc: 'Expensive repairs and parts' },
        { key: 'sports', name: 'Sports Car (Ford Mustang)', desc: 'High performance = high risk' },
        { key: 'electric', name: 'Electric Vehicle (Tesla Model 3)', desc: 'Higher repair costs, but some discounts' },
        { key: 'hybrid', name: 'Hybrid (Toyota Prius)', desc: 'Eco-friendly, often discounted' }
    ];

    const stateName = STATE_NAMES[state] || state;

    const resultsHTML = `
        <div class="results-card">
            <div class="results-header"><h3>Vehicle Type Comparison</h3><span class="filing-badge">${stateName}, ${age}, ${coverage === 'full' ? 'Full Coverage' : 'Minimum'}</span></div>

            <div class="vehicle-comparison">
                ${vehicleTypes.map(v => {
                    const mult = VEHICLE_MULTIPLIERS[v.key] || 1.0;
                    const premium = base * mult;
                    const diff = premium - base;
                    return `
                        <div class="vehicle-row ${v.key === 'sedan' || v.key === 'minivan' ? 'best-value' : v.key === 'sports' || v.key === 'luxury' ? 'expensive' : ''}">
                            <div class="vehicle-info">
                                <span class="vehicle-name">${v.name}</span>
                                <span class="vehicle-desc">${v.desc}</span>
                            </div>
                            <div class="vehicle-bar-container">
                                <div class="vehicle-bar-bg">
                                    <div class="vehicle-bar-fill" style="width: ${Math.min(100, (mult / 1.8) * 100)}%"></div>
                                </div>
                            </div>
                            <div class="vehicle-price">
                                <span class="price-annual">${formatCurrency(premium)}</span>
                                <span class="price-monthly">${formatCurrency(premium / 12)}/mo</span>
                                ${diff !== 0 ? `<span class="price-diff ${diff > 0 ? 'owed' : 'credit'}">${diff > 0 ? '+' : ''}${formatCurrency(Math.abs(diff))}</span>` : ''}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>

            <div class="info-box">
                <h4>Why Vehicle Type Matters</h4>
                <ul>
                    <li><strong>Repair Costs:</strong> Luxury and sports cars have expensive parts and specialized labor</li>
                    <li><strong>Theft Rates:</strong> Some vehicles are stolen more frequently, increasing comprehensive premiums</li>
                    <li><strong>Safety Ratings:</strong> Vehicles with top safety ratings may qualify for discounts</li>
                    <li><strong>Performance:</strong> High horsepower correlates with higher accident rates and speeding tickets</li>
                    <li><strong>Vehicle Value:</strong> More expensive vehicles cost more to replace in a total loss</li>
                    <li><strong>Size/Weight:</strong> Larger vehicles can cause more damage to others, increasing liability costs</li>
                </ul>
            </div>

            <div class="disclaimer"><p><strong>Disclaimer:</strong> Vehicle type is just one rating factor. Exact premiums also depend on the specific make/model/year, safety features, and theft rates for that exact vehicle.</p></div>
        </div>
    `;

    document.getElementById('veh-results').innerHTML = resultsHTML;
    if (typeof adsbygoogle !== 'undefined') { adsbygoogle.push({}); }
}

function resetVehicleTypes() {
    document.getElementById('veh-state').value = '';
    document.getElementById('veh-age').value = '25-29';
    document.getElementById('veh-coverage').value = 'full';
    document.getElementById('veh-results').innerHTML = `
        <div class="results-placeholder"><div class="placeholder-icon">🔧</div><p>Select state and age to compare vehicle insurance costs</p></div>
    `;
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
            if (section) {
                const btn = section.querySelector('.btn-calculate');
                if (btn) btn.click();
            }
        }
    });

    console.log('CarInsureCalc loaded successfully. All calculators ready.');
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
