/* === RetireCalc — Retirement Savings Calculator Engine === */
// 2026 IRS Limits & SSA Formulas

const IRS_LIMITS_2026 = {
    _401k_under50: 24500,
    _401k_over50: 32500,
    _401k_catchup: 8000,
    ira_under50: 7000,
    ira_over50: 8000,
    ira_catchup: 1000,
    socialSecurityWageBase: 176100,
    fica_rate: 0.062
};

// SSA Bend Points (2026 estimates based on AWI projections)
const SSA_BEND_POINTS_2026 = {
    first: 1174,
    second: 7078
};

// SSA PIA formula: 90% of first bend, 32% of second, 15% above
function calculatePIA(aime) {
    let pia = 0;
    if (aime <= SSA_BEND_POINTS_2026.first) {
        pia = aime * 0.90;
    } else if (aime <= SSA_BEND_POINTS_2026.second) {
        pia = (SSA_BEND_POINTS_2026.first * 0.90) + ((aime - SSA_BEND_POINTS_2026.first) * 0.32);
    } else {
        pia = (SSA_BEND_POINTS_2026.first * 0.90) + 
              ((SSA_BEND_POINTS_2026.second - SSA_BEND_POINTS_2026.first) * 0.32) +
              ((aime - SSA_BEND_POINTS_2026.second) * 0.15);
    }
    return pia;
}

// Adjust PIA for retirement age (62-70)
function adjustPIAForAge(pia, retirementAge) {
    const fra = 67; // Full Retirement Age for 1960+
    if (retirementAge < fra) {
        // Early: reduce 5/9 of 1% per month for first 36 months, 5/12 of 1% per month after
        const monthsEarly = (fra - retirementAge) * 12;
        let reduction = 0;
        if (monthsEarly <= 36) {
            reduction = monthsEarly * (5/9) * 0.01;
        } else {
            reduction = (36 * (5/9) * 0.01) + ((monthsEarly - 36) * (5/12) * 0.01);
        }
        return pia * (1 - reduction);
    } else if (retirementAge > fra) {
        // Delayed: increase 8% per year
        const yearsDelayed = retirementAge - fra;
        return pia * (1 + (yearsDelayed * 0.08));
    }
    return pia;
}

// Estimate AIME (Average Indexed Monthly Earnings) from salary
// Simplified: assumes current salary is representative of career average
// In reality, SSA uses highest 35 years, adjusted for wage inflation
function estimateAIME(currentSalary, yearsToRetirement, salaryGrowth) {
    // Back-calculate approximate career earnings
    // Assume salary grew at same rate to current level
    const currentAge = parseInt(document.getElementById('currentAge').value) || 35;
    const workingYears = Math.max(1, currentAge - 22); // Started working at 22

    let totalIndexedEarnings = 0;
    let salary = currentSalary;

    // Work backwards from current salary
    for (let i = 0; i < workingYears; i++) {
        totalIndexedEarnings += salary;
        salary = salary / (1 + salaryGrowth);
    }

    // Take highest 35 years (or all working years if less)
    const yearsToCount = Math.min(35, workingYears);
    const aime = (totalIndexedEarnings / yearsToCount) / 12;

    return Math.min(aime, IRS_LIMITS_2026.socialSecurityWageBase / 12);
}

// Main calculation function
function calculateRetirement() {
    const inputs = {
        currentAge: parseInt(document.getElementById('currentAge').value) || 35,
        retirementAge: parseInt(document.getElementById('retirementAge').value) || 67,
        currentSalary: parseFloat(document.getElementById('currentSalary').value) || 75000,
        salaryGrowth: (parseFloat(document.getElementById('salaryGrowth').value) || 3) / 100,
        current401k: parseFloat(document.getElementById('current401k').value) || 50000,
        currentIRA: parseFloat(document.getElementById('currentIRA').value) || 25000,
        currentOther: parseFloat(document.getElementById('currentOther').value) || 10000,
        contribution401k: parseFloat(document.getElementById('contribution401k').value) || 19500,
        contributionIRA: parseFloat(document.getElementById('contributionIRA').value) || 7000,
        employerMatch: (parseFloat(document.getElementById('employerMatch').value) || 4) / 100,
        returnRate: (parseFloat(document.getElementById('returnRate').value) || 7) / 100,
        inflation: (parseFloat(document.getElementById('inflation').value) || 2.5) / 100,
        withdrawalRate: (parseFloat(document.getElementById('withdrawalRate').value) || 4) / 100,
        lifeExpectancy: parseInt(document.getElementById('lifeExpectancy').value) || 90
    };

    const yearsToRetirement = inputs.retirementAge - inputs.currentAge;
    const retirementYears = inputs.lifeExpectancy - inputs.retirementAge;

    if (yearsToRetirement <= 0) {
        alert('Retirement age must be greater than current age.');
        return;
    }

    // Apply IRS limits
    const isOver50 = inputs.currentAge >= 50;
    const max401k = isOver50 ? IRS_LIMITS_2026._401k_over50 : IRS_LIMITS_2026._401k_under50;
    const maxIRA = isOver50 ? IRS_LIMITS_2026.irа_over50 : IRS_LIMITS_2026.irа_under50;

    const effective401kContrib = Math.min(inputs.contribution401k, max401k);
    const effectiveIRAContrib = Math.min(inputs.contributionIRA, maxIRA);

    // Calculate employer match (typically up to a % of salary, capped)
    const employerMatchAmount = Math.min(
        inputs.currentSalary * inputs.employerMatch,
        effective401kContrib // employer match can't exceed your contribution in most plans
    );

    // Year-by-year projection
    let balance401k = inputs.current401k;
    let balanceIRA = inputs.currentIRA;
    let balanceOther = inputs.currentOther;
    let totalContributions = 0;
    let salary = inputs.currentSalary;

    const yearlyData = [];
    const chartData = [];

    for (let year = 0; year <= yearsToRetirement; year++) {
        const age = inputs.currentAge + year;

        // Adjust contributions for IRS limits as age increases
        const yearMax401k = age >= 50 ? IRS_LIMITS_2026._401k_over50 : IRS_LIMITS_2026._401k_under50;
        const yearMaxIRA = age >= 50 ? IRS_LIMITS_2026.irа_over50 : IRS_LIMITS_2026.irа_under50;

        const year401kContrib = Math.min(effective401kContrib, yearMax401k);
        const yearIRAContrib = Math.min(effectiveIRAContrib, yearMaxIRA);
        const yearEmployerMatch = Math.min(salary * inputs.employerMatch, year401kContrib);

        // Apply returns
        balance401k = balance401k * (1 + inputs.returnRate) + year401kContrib + yearEmployerMatch;
        balanceIRA = balanceIRA * (1 + inputs.returnRate) + yearIRAContrib;
        balanceOther = balanceOther * (1 + inputs.returnRate);

        totalContributions += year401kContrib + yearIRAContrib + yearEmployerMatch;

        const totalBalance = balance401k + balanceIRA + balanceOther;

        // Estimate AIME and SS for this year
        const aime = estimateAIME(salary, yearsToRetirement - year, inputs.salaryGrowth);
        const pia = calculatePIA(aime);
        const ssAtFRA = pia; // At full retirement age

        yearlyData.push({
            age: age,
            salary: salary,
            contrib401k: year401kContrib,
            employerMatch: yearEmployerMatch,
            contribIRA: yearIRAContrib,
            totalBalance: totalBalance,
            ssEstimate: ssAtFRA
        });

        chartData.push({
            age: age,
            balance: totalBalance,
            contributions: totalContributions
        });

        salary = salary * (1 + inputs.salaryGrowth);
    }

    const finalData = yearlyData[yearlyData.length - 1];
    const totalAtRetirement = finalData.totalBalance;

    // Social Security at retirement age
    const finalAIME = estimateAIME(salary / (1 + inputs.salaryGrowth), 0, inputs.salaryGrowth);
    const pia = calculatePIA(finalAIME);
    const ssMonthly = adjustPIAForAge(pia, inputs.retirementAge);
    const ssAnnual = ssMonthly * 12;

    // Annual retirement income
    const portfolioIncome = totalAtRetirement * inputs.withdrawalRate;
    const annualIncome = portfolioIncome + ssAnnual;
    const monthlyIncome = annualIncome / 12;

    // Update UI
    document.getElementById('totalAtRetirement').textContent = formatCurrency(totalAtRetirement);
    document.getElementById('ssMonthly').textContent = formatCurrency(ssMonthly);
    document.getElementById('annualIncome').textContent = formatCurrency(annualIncome);
    document.getElementById('monthlyIncome').textContent = formatCurrency(monthlyIncome);
    document.getElementById('retirementYears').textContent = retirementYears;
    document.getElementById('totalContributions').textContent = formatCurrency(totalContributions);

    // Build table
    const tbody = document.getElementById('breakdownBody');
    tbody.innerHTML = '';

    // Show every 5 years + final year
    const displayYears = yearlyData.filter((d, i) => i === 0 || i === yearlyData.length - 1 || d.age % 5 === 0);

    displayYears.forEach(d => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${d.age}</td>
            <td>${formatCurrency(d.salary)}</td>
            <td>${formatCurrency(d.contrib401k)}</td>
            <td>${formatCurrency(d.employerMatch)}</td>
            <td>${formatCurrency(d.contribIRA)}</td>
            <td><strong>${formatCurrency(d.totalBalance)}</strong></td>
            <td>${formatCurrency(d.ssEstimate * 12)}/yr</td>
        `;
        tbody.appendChild(row);
    });

    // Add final summary row
    const summaryRow = document.createElement('tr');
    summaryRow.innerHTML = `
        <td colspan="5" style="text-align:right"><strong>At Retirement (${inputs.retirementAge}):</strong></td>
        <td><strong>${formatCurrency(totalAtRetirement)}</strong></td>
        <td><strong>${formatCurrency(ssAnnual)}/yr</strong></td>
    `;
    tbody.appendChild(summaryRow);

    // Draw chart
    drawChart(chartData, inputs.currentAge, inputs.retirementAge);

    // Strategy text
    generateStrategy(inputs, totalAtRetirement, annualIncome, portfolioIncome, ssAnnual, retirementYears);

    // Scroll to results
    document.getElementById('resultsPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function formatCurrency(num) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
    }).format(num);
}

function drawChart(data, startAge, endAge) {
    const canvas = document.getElementById('growthChart');
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    // Set canvas size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 20, right: 20, bottom: 40, left: 70 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Find max values
    const maxBalance = Math.max(...data.map(d => d.balance));
    const maxContrib = Math.max(...data.map(d => d.contributions));
    const maxVal = Math.max(maxBalance, maxContrib * 3); // Scale contributions differently

    // Helper functions
    const xScale = (age) => padding.left + ((age - startAge) / (endAge - startAge)) * chartWidth;
    const yScale = (val) => padding.top + chartHeight - (val / maxVal) * chartHeight;

    // Grid lines
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
        const y = padding.top + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();

        // Y-axis labels
        const val = maxVal * (1 - i / 5);
        ctx.fillStyle = '#9ca3af';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(formatShortCurrency(val), padding.left - 8, y + 4);
    }

    // X-axis labels
    const step = Math.ceil((endAge - startAge) / 8);
    for (let age = startAge; age <= endAge; age += step) {
        const x = xScale(age);
        ctx.fillStyle = '#9ca3af';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(age, x, height - 12);
    }

    // Draw balance line (area fill)
    ctx.beginPath();
    ctx.moveTo(xScale(startAge), yScale(0));
    data.forEach(d => {
        ctx.lineTo(xScale(d.age), yScale(d.balance));
    });
    ctx.lineTo(xScale(endAge), yScale(0));
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    gradient.addColorStop(0, 'rgba(37, 99, 235, 0.2)');
    gradient.addColorStop(1, 'rgba(37, 99, 235, 0.02)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw balance line
    ctx.beginPath();
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2.5;
    data.forEach((d, i) => {
        if (i === 0) ctx.moveTo(xScale(d.age), yScale(d.balance));
        else ctx.lineTo(xScale(d.age), yScale(d.balance));
    });
    ctx.stroke();

    // Draw contributions line
    ctx.beginPath();
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 3]);
    data.forEach((d, i) => {
        if (i === 0) ctx.moveTo(xScale(d.age), yScale(d.contributions * 3));
        else ctx.lineTo(xScale(d.age), yScale(d.contributions * 3));
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Legend
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(width - 180, 10, 12, 12);
    ctx.fillStyle = '#1f2937';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Total Balance', width - 162, 20);

    ctx.fillStyle = '#059669';
    ctx.fillRect(width - 180, 28, 12, 12);
    ctx.fillStyle = '#1f2937';
    ctx.fillText('Total Contributions (×3)', width - 162, 38);

    // Axis labels
    ctx.save();
    ctx.translate(15, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Portfolio Value ($)', 0, 0);
    ctx.restore();

    ctx.fillStyle = '#6b7280';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Age', width / 2, height - 2);
}

function formatShortCurrency(num) {
    if (num >= 1e6) return '$' + (num / 1e6).toFixed(1) + 'M';
    if (num >= 1e3) return '$' + (num / 1e3).toFixed(0) + 'K';
    return '$' + num.toFixed(0);
}

function generateStrategy(inputs, totalAtRetirement, annualIncome, portfolioIncome, ssAnnual, retirementYears) {
    const strategyEl = document.getElementById('strategyText');
    const actionEl = document.getElementById('actionItems');

    let strategy = '';
    let actions = [];

    // 4% rule analysis
    const safeWithdrawal = totalAtRetirement * 0.04;
    const conservativeWithdrawal = totalAtRetirement * 0.035;
    const aggressiveWithdrawal = totalAtRetirement * 0.045;

    if (inputs.withdrawalRate === 0.04) {
        strategy = `You are using the classic <strong>4% withdrawal rule</strong>. With a nest egg of <strong>${formatCurrency(totalAtRetirement)}</strong>, you can safely withdraw <strong>${formatCurrency(safeWithdrawal)}</strong> annually. `;
    } else if (inputs.withdrawalRate < 0.04) {
        strategy = `You are using a <strong>conservative ${(inputs.withdrawalRate * 100).toFixed(1)}% withdrawal rate</strong>, which provides extra safety margin. Your annual portfolio income will be <strong>${formatCurrency(portfolioIncome)}</strong>. `;
    } else {
        strategy = `You are using an <strong>aggressive ${(inputs.withdrawalRate * 100).toFixed(1)}% withdrawal rate</strong>. This may deplete your portfolio faster—consider the 4% rule for longer retirements. Your annual portfolio income will be <strong>${formatCurrency(portfolioIncome)}</strong>. `;
    }

    strategy += `Combined with estimated Social Security of <strong>${formatCurrency(ssAnnual)}</strong>/year, your total retirement income is projected at <strong>${formatCurrency(annualIncome)}</strong>/year (<strong>${formatCurrency(annualIncome / 12)}</strong>/month). `;

    // Retirement duration assessment
    if (retirementYears > 30) {
        strategy += `With <strong>${retirementYears} years</strong> of retirement ahead, consider a more conservative 3.5% withdrawal rate or delaying Social Security to age 70 for a 24% boost.`;
        actions.push('Consider reducing withdrawal rate to 3.5% for a longer retirement horizon');
        actions.push('Explore delaying Social Security to age 70 for maximum monthly benefit');
    } else if (retirementYears > 20) {
        strategy += `With <strong>${retirementYears} years</strong> of retirement, the 4% rule historically provides adequate income. Monitor portfolio performance and adjust as needed.`;
        actions.push('Review portfolio allocation annually—maintain 60/40 stocks/bonds in early retirement');
        actions.push('Build a 2-year cash buffer to avoid selling during market downturns');
    } else {
        strategy += `With <strong>${retirementYears} years</strong> of retirement, you have more flexibility. A 4-5% withdrawal rate may be sustainable.`;
        actions.push('Consider a Roth conversion ladder if you have significant pre-tax savings');
    }

    // Savings rate assessment
    const totalAnnualContrib = inputs.contribution401k + inputs.contributionIRA;
    const savingsRate = (totalAnnualContrib / inputs.currentSalary) * 100;

    if (savingsRate < 10) {
        actions.push(`Your current savings rate is ${savingsRate.toFixed(1)}%—aim for at least 15% to stay on track`);
    } else if (savingsRate >= 15 && savingsRate < 20) {
        actions.push(`Great job saving ${savingsRate.toFixed(1)}%—maintain this rate to reach your goals`);
    } else {
        actions.push(`Excellent savings rate of ${savingsRate.toFixed(1)}%—you are well ahead of most Americans`);
    }

    // Catch-up contributions
    if (inputs.currentAge >= 50) {
        const catchup401k = IRS_LIMITS_2026._401k_catchup;
        const catchupIRA = IRS_LIMITS_2026.irа_catchup;
        if (inputs.contribution401k < IRS_LIMITS_2026._401k_over50) {
            actions.push(`You are eligible for $${catchup401k.toLocaleString()} in 401(k) catch-up contributions—maximize this opportunity`);
        }
    }

    // Tax diversification
    actions.push('Read our <a href="articles/withdrawal-strategies.html">withdrawal strategies guide</a> to optimize tax sequencing');
    actions.push('Review our <a href="articles/retirement-checklist.html">50-point retirement checklist</a>');

    strategyEl.innerHTML = strategy;
    actionEl.innerHTML = actions.map(a => `<li>${a}</li>`).join('');
}

function resetCalculator() {
    document.getElementById('currentAge').value = 35;
    document.getElementById('retirementAge').value = 67;
    document.getElementById('currentSalary').value = 75000;
    document.getElementById('salaryGrowth').value = 3;
    document.getElementById('current401k').value = 50000;
    document.getElementById('currentIRA').value = 25000;
    document.getElementById('currentOther').value = 10000;
    document.getElementById('contribution401k').value = 19500;
    document.getElementById('contributionIRA').value = 7000;
    document.getElementById('employerMatch').value = 4;
    document.getElementById('returnRate').value = 7;
    document.getElementById('inflation').value = 2.5;
    document.getElementById('withdrawalRate').value = 4;
    document.getElementById('lifeExpectancy').value = 90;

    document.getElementById('totalAtRetirement').textContent = '$0';
    document.getElementById('ssMonthly').textContent = '$0';
    document.getElementById('annualIncome').textContent = '$0';
    document.getElementById('monthlyIncome').textContent = '$0';
    document.getElementById('retirementYears').textContent = '0';
    document.getElementById('totalContributions').textContent = '$0';
    document.getElementById('breakdownBody').innerHTML = '';

    const canvas = document.getElementById('growthChart');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    document.getElementById('strategyText').textContent = 'Enter your details and click Calculate to see your personalized withdrawal strategy.';
    document.getElementById('actionItems').innerHTML = `
        <li>Adjust your inputs to explore different scenarios</li>
        <li>Read our <a href="articles/2026-401k-limits.html">2026 401(k) contribution limits guide</a></li>
        <li>Learn about <a href="articles/withdrawal-strategies.html">withdrawal strategies</a> to maximize income</li>
    `;
}

// Event listeners
document.getElementById('calculateBtn').addEventListener('click', calculateRetirement);
document.getElementById('resetBtn').addEventListener('click', resetCalculator);

// Auto-calculate on load with default values
window.addEventListener('load', () => {
    setTimeout(calculateRetirement, 300);
});

// Handle chart resize
window.addEventListener('resize', () => {
    const canvas = document.getElementById('growthChart');
    if (canvas && canvas.getContext('2d')) {
        // Re-trigger calculation to redraw chart
        const currentAge = parseInt(document.getElementById('currentAge').value) || 35;
        const retirementAge = parseInt(document.getElementById('retirementAge').value) || 67;
        // Check if we have data to redraw
        if (document.getElementById('totalAtRetirement').textContent !== '$0') {
            calculateRetirement();
        }
    }
});
