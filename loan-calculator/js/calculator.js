/* === LoanCalc — Personal Loan Payment Calculator Engine === */
// 2026 Average Rate Data & Amortization Engine

const RATE_DATA_2026 = {
    personal_excellent: { min: 10.5, max: 13.5, avg: 11.5 },
    personal_good: { min: 13.5, max: 17.5, avg: 15.5 },
    personal_fair: { min: 17.5, max: 24.5, avg: 21.5 },
    personal_poor: { min: 24.5, max: 36.0, avg: 28.5 },
    auto_new: { min: 5.5, max: 7.5, avg: 6.5 },
    auto_used: { min: 7.0, max: 10.5, avg: 8.5 },
    debt_consolidation: { min: 11.0, max: 22.0, avg: 16.5 },
    home_improvement: { min: 8.0, max: 15.0, avg: 11.5 },
    medical: { min: 9.0, max: 18.0, avg: 13.5 },
    student_refinance: { min: 4.5, max: 9.5, avg: 7.0 }
};

// Core amortization formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
function calculateMonthlyPayment(principal, annualRate, years) {
    const monthlyRate = annualRate / 100 / 12;
    const numPayments = years * 12;

    if (monthlyRate === 0) {
        return principal / numPayments;
    }

    const payment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
                    (Math.pow(1 + monthlyRate, numPayments) - 1);

    return payment;
}

// Generate full amortization schedule
function generateAmortizationSchedule(principal, annualRate, years, extraPayment, startDate) {
    const monthlyRate = annualRate / 100 / 12;
    const basePayment = calculateMonthlyPayment(principal, annualRate, years);
    const totalPayment = basePayment + extraPayment;

    let balance = principal;
    let cumulativeInterest = 0;
    const schedule = [];
    let paymentNumber = 1;
    let currentDate = new Date(startDate);

    while (balance > 0.01 && paymentNumber <= years * 12 * 2) { // Safety limit
        const interestPayment = balance * monthlyRate;
        let principalPayment = totalPayment - interestPayment;

        // Handle final payment
        if (principalPayment >= balance) {
            principalPayment = balance;
            balance = 0;
        } else {
            balance -= principalPayment;
        }

        cumulativeInterest += interestPayment;

        schedule.push({
            paymentNumber: paymentNumber,
            date: new Date(currentDate),
            payment: principalPayment + interestPayment,
            principal: principalPayment,
            interest: interestPayment,
            extra: extraPayment,
            balance: Math.max(0, balance),
            cumulativeInterest: cumulativeInterest
        });

        // Move to next month
        currentDate.setMonth(currentDate.getMonth() + 1);
        paymentNumber++;

        if (balance <= 0.01) break;
    }

    return { schedule, basePayment, totalPayment, cumulativeInterest };
}

// Main calculation function
function calculateLoan() {
    const inputs = {
        loanAmount: parseFloat(document.getElementById('loanAmount').value) || 20000,
        interestRate: parseFloat(document.getElementById('interestRate').value) || 12.5,
        loanTerm: parseInt(document.getElementById('loanTerm').value) || 5,
        loanType: document.getElementById('loanType').value || 'personal',
        extraPayment: parseFloat(document.getElementById('extraPayment').value) || 0,
        startDate: document.getElementById('startDate').value || '2026-08-01'
    };

    // Calculate base scenario (no extra payment)
    const baseMonthlyPayment = calculateMonthlyPayment(inputs.loanAmount, inputs.interestRate, inputs.loanTerm);
    const baseTotalPayments = baseMonthlyPayment * inputs.loanTerm * 12;
    const baseTotalInterest = baseTotalPayments - inputs.loanAmount;

    // Calculate with extra payment
    const result = generateAmortizationSchedule(
        inputs.loanAmount, 
        inputs.interestRate, 
        inputs.loanTerm, 
        inputs.extraPayment,
        inputs.startDate
    );

    const { schedule, basePayment, totalPayment, cumulativeInterest } = result;

    // Calculate savings from extra payments
    const extraSavings = baseTotalInterest - cumulativeInterest;
    const monthsSaved = (inputs.loanTerm * 12) - schedule.length;

    // Payoff date
    const payoffDate = schedule[schedule.length - 1].date;

    // Update summary cards
    document.getElementById('monthlyPayment').textContent = formatCurrency(totalPayment);
    document.getElementById('totalInterest').textContent = formatCurrency(cumulativeInterest);
    document.getElementById('totalCost').textContent = formatCurrency(inputs.loanAmount + cumulativeInterest);
    document.getElementById('interestRatio').textContent = ((cumulativeInterest / inputs.loanAmount) * 100).toFixed(1) + '%';
    document.getElementById('payoffDate').textContent = formatDate(payoffDate);
    document.getElementById('extraSavings').textContent = formatCurrency(extraSavings);

    // Draw pie chart
    drawPieChart(inputs.loanAmount, cumulativeInterest);

    // Draw balance chart
    drawBalanceChart(schedule);

    // Build comparison table
    buildComparisonTable(inputs.loanAmount, inputs.interestRate);

    // Build amortization schedule
    buildAmortizationTable(schedule);

    // Generate strategy tips
    generateStrategyTips(inputs, baseTotalInterest, cumulativeInterest, monthsSaved, schedule.length);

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

function formatDate(date) {
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
}

// Pie Chart: Principal vs Interest
function drawPieChart(principal, totalInterest) {
    const canvas = document.getElementById('pieChart');
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const rect = canvas.getBoundingClientRect();
    canvas.width = 280 * dpr;
    canvas.height = 280 * dpr;
    ctx.scale(dpr, dpr);

    const centerX = 140;
    const centerY = 140;
    const radius = 100;
    const total = principal + totalInterest;

    ctx.clearRect(0, 0, 280, 280);

    // Principal slice
    const principalAngle = (principal / total) * 2 * Math.PI;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, -Math.PI / 2, -Math.PI / 2 + principalAngle);
    ctx.closePath();
    ctx.fillStyle = '#2563eb';
    ctx.fill();

    // Interest slice
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, -Math.PI / 2 + principalAngle, -Math.PI / 2 + 2 * Math.PI);
    ctx.closePath();
    ctx.fillStyle = '#f59e0b';
    ctx.fill();

    // Inner circle (donut)
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.55, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
    ctx.fill();

    // Center text
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Total Cost', centerX, centerY - 8);
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(formatCurrency(total), centerX, centerY + 14);

    // Legend
    const legend = document.getElementById('pieLegend');
    const principalPct = ((principal / total) * 100).toFixed(1);
    const interestPct = ((totalInterest / total) * 100).toFixed(1);
    legend.innerHTML = `
        <span><span class="legend-dot" style="background:#2563eb"></span> Principal ${principalPct}% (${formatCurrency(principal)})</span>
        <span><span class="legend-dot" style="background:#f59e0b"></span> Interest ${interestPct}% (${formatCurrency(totalInterest)})</span>
    `;
}

// Balance Chart: Balance over time
function drawBalanceChart(schedule) {
    const canvas = document.getElementById('balanceChart');
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const rect = canvas.getBoundingClientRect();
    canvas.width = 500 * dpr;
    canvas.height = 280 * dpr;
    ctx.scale(dpr, dpr);

    const width = 500;
    const height = 280;
    const padding = { top: 20, right: 20, bottom: 40, left: 70 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, width, height);

    const maxBalance = schedule[0].balance + schedule[0].principal;
    const maxPayments = schedule.length;

    // Grid lines
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
        const y = padding.top + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();

        const val = maxBalance * (1 - i / 5);
        ctx.fillStyle = '#9ca3af';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(formatShortCurrency(val), padding.left - 8, y + 4);
    }

    // X-axis labels (every 12 months or every 6 if short)
    const step = maxPayments > 60 ? 12 : (maxPayments > 24 ? 6 : 3);
    for (let i = 0; i <= maxPayments; i += step) {
        if (i >= maxPayments) i = maxPayments - 1;
        const x = padding.left + (i / (maxPayments - 1)) * chartWidth;
        ctx.fillStyle = '#9ca3af';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Mo ' + (i + 1), x, height - 12);
    }

    // Draw balance line (area fill)
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top + chartHeight);
    schedule.forEach((d, i) => {
        const x = padding.left + (i / (maxPayments - 1)) * chartWidth;
        const y = padding.top + chartHeight - (d.balance / maxBalance) * chartHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    gradient.addColorStop(0, 'rgba(37, 99, 235, 0.15)');
    gradient.addColorStop(1, 'rgba(37, 99, 235, 0.02)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw balance line
    ctx.beginPath();
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2.5;
    schedule.forEach((d, i) => {
        const x = padding.left + (i / (maxPayments - 1)) * chartWidth;
        const y = padding.top + chartHeight - (d.balance / maxBalance) * chartHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Draw cumulative interest line
    const maxInterest = schedule[schedule.length - 1].cumulativeInterest;
    ctx.beginPath();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 3]);
    schedule.forEach((d, i) => {
        const x = padding.left + (i / (maxPayments - 1)) * chartWidth;
        const y = padding.top + chartHeight - (d.cumulativeInterest / maxBalance) * chartHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Legend
    const legend = document.getElementById('balanceLegend');
    legend.innerHTML = `
        <span><span class="legend-dot" style="background:#2563eb"></span> Remaining Balance</span>
        <span><span class="legend-dot" style="background:#f59e0b"></span> Cumulative Interest</span>
    `;

    // Axis labels
    ctx.save();
    ctx.translate(15, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Amount ($)', 0, 0);
    ctx.restore();

    ctx.fillStyle = '#6b7280';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Payment Number', width / 2, height - 2);
}

function formatShortCurrency(num) {
    if (num >= 1e6) return '$' + (num / 1e6).toFixed(1) + 'M';
    if (num >= 1e3) return '$' + (num / 1e3).toFixed(0) + 'K';
    return '$' + num.toFixed(0);
}

// Comparison table: different loan terms
function buildComparisonTable(principal, rate) {
    const terms = [2, 3, 4, 5, 7, 10];
    const tbody = document.getElementById('comparisonBody');
    tbody.innerHTML = '';

    const baseTerm = parseInt(document.getElementById('loanTerm').value) || 5;
    const basePayment = calculateMonthlyPayment(principal, rate, baseTerm);
    const baseTotal = basePayment * baseTerm * 12;
    const baseInterest = baseTotal - principal;

    terms.forEach(term => {
        const payment = calculateMonthlyPayment(principal, rate, term);
        const total = payment * term * 12;
        const interest = total - principal;
        const savings = baseInterest - interest;
        const isBase = term === baseTerm;

        const row = document.createElement('tr');
        if (isBase) row.className = 'highlight-row';
        row.innerHTML = `
            <td>${term} Year${term > 1 ? 's' : ''} ${isBase ? '(Current)' : ''}</td>
            <td>${formatCurrency(payment)}</td>
            <td>${formatCurrency(interest)}</td>
            <td>${formatCurrency(total)}</td>
            <td>${term < baseTerm ? '+' + formatCurrency(savings) + ' saved' : (term > baseTerm ? '+' + formatCurrency(-savings) + ' more' : '—')}</td>
        `;
        tbody.appendChild(row);
    });
}

// Amortization table
function buildAmortizationTable(schedule) {
    const tbody = document.getElementById('amortizationBody');
    tbody.innerHTML = '';

    const showAll = document.getElementById('scheduleWrapper').style.display !== 'none';
    const displayCount = showAll ? schedule.length : Math.min(12, schedule.length);

    for (let i = 0; i < displayCount; i++) {
        const d = schedule[i];
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${d.paymentNumber}</td>
            <td>${formatDate(d.date)}</td>
            <td>${formatCurrency(d.payment)}</td>
            <td>${formatCurrency(d.principal)}</td>
            <td>${formatCurrency(d.interest)}</td>
            <td>${d.extra > 0 ? formatCurrency(d.extra) : '—'}</td>
            <td>${formatCurrency(d.balance)}</td>
            <td>${formatCurrency(d.cumulativeInterest)}</td>
        `;
        tbody.appendChild(row);
    }

    document.getElementById('scheduleCount').textContent = 
        showAll ? `Showing all ${schedule.length} payments` : `Showing first ${displayCount} of ${schedule.length} payments`;
}

// Strategy tips
function generateStrategyTips(inputs, baseInterest, actualInterest, monthsSaved, totalMonths) {
    const list = document.getElementById('strategyList');
    const tips = [];

    const principal = inputs.loanAmount;
    const rate = inputs.interestRate;
    const term = inputs.loanTerm;
    const extra = inputs.extraPayment;

    // Interest analysis
    const interestRatio = (actualInterest / principal) * 100;
    if (interestRatio > 50) {
        tips.push(`<strong>High interest cost:</strong> You will pay ${interestRatio.toFixed(0)}% of your loan amount in interest. Consider a shorter term or shopping for a lower rate.`);
    } else if (interestRatio < 20) {
        tips.push(`<strong>Low interest cost:</strong> At ${interestRatio.toFixed(0)}% of principal, this is a relatively inexpensive loan.`);
    }

    // Extra payment impact
    if (extra > 0) {
        const savings = baseInterest - actualInterest;
        tips.push(`<strong>Extra payment power:</strong> Adding ${formatCurrency(extra)}/month saves ${formatCurrency(savings)} in interest and pays off your loan ${monthsSaved} months early.`);
    } else {
        // Show hypothetical
        const hypothetical50 = generateAmortizationSchedule(principal, rate, term, 50, inputs.startDate);
        const savings50 = baseInterest - hypothetical50.cumulativeInterest;
        const monthsSaved50 = (term * 12) - hypothetical50.schedule.length;
        tips.push(`<strong>Try extra payments:</strong> Adding just $50/month would save ${formatCurrency(savings50)} and cut ${monthsSaved50} months off your loan.`);
    }

    // Rate comparison
    if (rate > 15) {
        tips.push(`<strong>Shop for better rates:</strong> At ${rate}%, you are in the fair-to-poor credit tier. Improving your credit score by 50+ points could save 5-8% APR. Check credit union rates—they often beat banks by 2-3%.`);
    } else if (rate < 8) {
        tips.push(`<strong>Good rate:</strong> At ${rate}%, you have secured a competitive rate. Focus on paying off higher-interest debt first if you have any.`);
    }

    // Term advice
    if (term > 5) {
        tips.push(`<strong>Long term warning:</strong> A ${term}-year loan significantly increases total interest. If you can afford higher monthly payments, a 3-5 year term could save thousands.`);
    }

    // Debt-to-income
    const monthlyPayment = calculateMonthlyPayment(principal, rate, term) + extra;
    const estimatedIncome = 5000; // Assumption for DTI calculation
    const dti = (monthlyPayment / estimatedIncome) * 100;
    if (dti > 20) {
        tips.push(`<strong>Payment burden:</strong> Your monthly payment is ${formatCurrency(monthlyPayment)}. Lenders typically prefer debt-to-income under 20% for personal loans. Ensure this fits your budget comfortably.`);
    }

    // Consolidation tip
    tips.push(`<strong>Compare before borrowing:</strong> Read our <a href="articles/debt-consolidation.html">debt consolidation guide</a> to see if rolling multiple debts into one loan saves money.`);

    list.innerHTML = tips.map(t => `<li>${t}</li>`).join('');
}

// Toggle schedule visibility
function toggleSchedule() {
    const wrapper = document.getElementById('scheduleWrapper');
    const btn = document.getElementById('toggleSchedule');
    const isHidden = wrapper.style.display === 'none';

    wrapper.style.display = isHidden ? 'block' : 'none';
    btn.textContent = isHidden ? 'Hide Full Schedule' : 'Show Full Schedule';

    // Rebuild table with correct row count
    const principal = parseFloat(document.getElementById('loanAmount').value) || 20000;
    const rate = parseFloat(document.getElementById('interestRate').value) || 12.5;
    const term = parseInt(document.getElementById('loanTerm').value) || 5;
    const extra = parseFloat(document.getElementById('extraPayment').value) || 0;
    const startDate = document.getElementById('startDate').value || '2026-08-01';

    const result = generateAmortizationSchedule(principal, rate, term, extra, startDate);
    buildAmortizationTable(result.schedule);
}

// Preset buttons
function applyPreset(rate, type) {
    document.getElementById('interestRate').value = rate;
    document.getElementById('loanType').value = type;
    calculateLoan();
}

// Reset
function resetCalculator() {
    document.getElementById('loanAmount').value = 20000;
    document.getElementById('interestRate').value = 12.5;
    document.getElementById('loanTerm').value = 5;
    document.getElementById('loanType').value = 'personal';
    document.getElementById('extraPayment').value = 0;
    document.getElementById('startDate').value = '2026-08-01';

    document.getElementById('monthlyPayment').textContent = '$0';
    document.getElementById('totalInterest').textContent = '$0';
    document.getElementById('totalCost').textContent = '$0';
    document.getElementById('interestRatio').textContent = '0%';
    document.getElementById('payoffDate').textContent = '—';
    document.getElementById('extraSavings').textContent = '$0';

    document.getElementById('comparisonBody').innerHTML = '';
    document.getElementById('amortizationBody').innerHTML = '';
    document.getElementById('scheduleWrapper').style.display = 'none';
    document.getElementById('toggleSchedule').textContent = 'Show Full Schedule';

    const pieCanvas = document.getElementById('pieChart');
    const pieCtx = pieCanvas.getContext('2d');
    pieCtx.clearRect(0, 0, pieCanvas.width, pieCanvas.height);
    document.getElementById('pieLegend').innerHTML = '';

    const balanceCanvas = document.getElementById('balanceChart');
    const balanceCtx = balanceCanvas.getContext('2d');
    balanceCtx.clearRect(0, 0, balanceCanvas.width, balanceCanvas.height);
    document.getElementById('balanceLegend').innerHTML = '';

    document.getElementById('strategyList').innerHTML = `
        <li>Enter loan details and click Calculate to see personalized recommendations</li>
        <li>Compare different loan terms to find the best balance of monthly payment and total cost</li>
        <li>Use extra payments to dramatically reduce interest and shorten your loan</li>
    `;
}

// Event listeners
document.getElementById('calculateBtn').addEventListener('click', calculateLoan);
document.getElementById('resetBtn').addEventListener('click', resetCalculator);
document.getElementById('toggleSchedule').addEventListener('click', toggleSchedule);

// Preset buttons
document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const rate = parseFloat(btn.dataset.rate);
        const type = btn.dataset.type;
        applyPreset(rate, type);
    });
});

// Auto-calculate on load
window.addEventListener('load', () => {
    setTimeout(calculateLoan, 300);
});

// Handle chart resize
window.addEventListener('resize', () => {
    const principal = parseFloat(document.getElementById('loanAmount').value) || 20000;
    const rate = parseFloat(document.getElementById('interestRate').value) || 12.5;
    const term = parseInt(document.getElementById('loanTerm').value) || 5;
    const extra = parseFloat(document.getElementById('extraPayment').value) || 0;
    const startDate = document.getElementById('startDate').value || '2026-08-01';

    if (document.getElementById('totalInterest').textContent !== '$0') {
        const result = generateAmortizationSchedule(principal, rate, term, extra, startDate);
        drawPieChart(principal, result.cumulativeInterest);
        drawBalanceChart(result.schedule);
    }
});
