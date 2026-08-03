/* === BMICalc — BMI, Body Fat, BMR & TDEE Calculator Engine === */
// CDC/WHO BMI formulas, Navy body fat method, Mifflin-St Jeor BMR, ACE classifications

// Unit state
let isMetric = false;

// BMI Category thresholds (CDC/WHO adult standards)
const BMI_CATEGORIES = [
    { max: 18.5, label: 'Underweight', class: 'underweight', color: '#3b82f6' },
    { max: 24.9, label: 'Normal Weight', class: 'normal', color: '#22c55e' },
    { max: 29.9, label: 'Overweight', class: 'overweight', color: '#f59e0b' },
    { max: 34.9, label: 'Obese Class I', class: 'obese1', color: '#ef4444' },
    { max: 39.9, label: 'Obese Class II', class: 'obese2', color: '#dc2626' },
    { max: Infinity, label: 'Obese Class III', class: 'obese3', color: '#991b1b' }
];

// Body fat categories (ACE guidelines)
const BODY_FAT_CATEGORIES = {
    male: [
        { max: 5, label: 'Essential Fat', class: 'essential' },
        { max: 13, label: 'Athletes', class: 'athlete' },
        { max: 17, label: 'Fitness', class: 'fitness' },
        { max: 24, label: 'Average', class: 'average' },
        { max: Infinity, label: 'Obese', class: 'obese' }
    ],
    female: [
        { max: 13, label: 'Essential Fat', class: 'essential' },
        { max: 20, label: 'Athletes', class: 'athlete' },
        { max: 24, label: 'Fitness', class: 'fitness' },
        { max: 31, label: 'Average', class: 'average' },
        { max: Infinity, label: 'Obese', class: 'obese' }
    ]
};

// Toggle between imperial and metric units
function setUnit(metric) {
    isMetric = metric;
    document.getElementById('unitImperial').classList.toggle('active', !metric);
    document.getElementById('unitMetric').classList.toggle('active', metric);

    document.getElementById('imperialWeight').style.display = metric ? 'none' : 'grid';
    document.getElementById('metricWeight').style.display = metric ? 'grid' : 'none';
    document.getElementById('imperialHeight').style.display = metric ? 'none' : 'grid';
    document.getElementById('metricHeight').style.display = metric ? 'grid' : 'none';

    // Sync values when switching
    if (metric) {
        const lbs = parseFloat(document.getElementById('weightLbs').value) || 180;
        document.getElementById('weightKg').value = (lbs * 0.453592).toFixed(1);
        const ft = parseFloat(document.getElementById('heightFt').value) || 5;
        const inches = parseFloat(document.getElementById('heightIn').value) || 10;
        document.getElementById('heightCm').value = Math.round((ft * 30.48) + (inches * 2.54));
    } else {
        const kg = parseFloat(document.getElementById('weightKg').value) || 82;
        document.getElementById('weightLbs').value = Math.round(kg / 0.453592);
        const cm = parseFloat(document.getElementById('heightCm').value) || 178;
        const totalInches = cm / 2.54;
        document.getElementById('heightFt').value = Math.floor(totalInches / 12);
        document.getElementById('heightIn').value = Math.round(totalInches % 12);
    }
}

// Get current values in metric units
function getMetricValues() {
    let weightKg, heightCm;

    if (isMetric) {
        weightKg = parseFloat(document.getElementById('weightKg').value) || 82;
        heightCm = parseFloat(document.getElementById('heightCm').value) || 178;
    } else {
        const lbs = parseFloat(document.getElementById('weightLbs').value) || 180;
        weightKg = lbs * 0.453592;
        const ft = parseFloat(document.getElementById('heightFt').value) || 5;
        const inches = parseFloat(document.getElementById('heightIn').value) || 10;
        heightCm = (ft * 30.48) + (inches * 2.54);
    }

    const age = parseInt(document.getElementById('age').value) || 30;
    const gender = document.getElementById('gender').value;
    const waist = parseFloat(document.getElementById('waist').value) || 0;
    const neck = parseFloat(document.getElementById('neck').value) || 0;
    const hip = parseFloat(document.getElementById('hip').value) || 0;
    const activity = parseFloat(document.getElementById('activity').value) || 1.375;

    return { weightKg, heightCm, age, gender, waist, neck, hip, activity };
}

// Calculate BMI
function calculateBMI(weightKg, heightCm) {
    const heightM = heightCm / 100;
    return weightKg / (heightM * heightM);
}

// Get BMI category
function getBMICategory(bmi) {
    return BMI_CATEGORIES.find(c => bmi <= c.max) || BMI_CATEGORIES[BMI_CATEGORIES.length - 1];
}

// Calculate body fat % using US Navy method
function calculateBodyFat(gender, waist, neck, hip, heightCm) {
    if (!waist || !neck || !heightCm) return null;

    const heightIn = heightCm / 2.54;

    let bodyFat;
    if (gender === 'male') {
        if (!waist || !neck) return null;
        bodyFat = 86.010 * Math.log10(waist - neck) - 70.041 * Math.log10(heightIn) + 36.76;
    } else {
        if (!waist || !neck || !hip) return null;
        bodyFat = 163.205 * Math.log10(waist + hip - neck) - 97.684 * Math.log10(heightIn) - 78.387;
    }

    return Math.max(2, Math.min(60, bodyFat)); // Clamp to realistic range
}

// Get body fat category
function getBodyFatCategory(gender, bodyFat) {
    if (bodyFat === null) return null;
    const categories = BODY_FAT_CATEGORIES[gender];
    return categories.find(c => bodyFat <= c.max) || categories[categories.length - 1];
}

// Calculate BMR using Mifflin-St Jeor equation (most accurate for general population)
function calculateBMR(weightKg, heightCm, age, gender) {
    let bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * age);
    if (gender === 'male') {
        bmr += 5;
    } else {
        bmr -= 161;
    }
    return bmr;
}

// Calculate TDEE
function calculateTDEE(bmr, activityMultiplier) {
    return bmr * activityMultiplier;
}

// Calculate ideal weight range (BMI 18.5-24.9)
function calculateIdealWeightRange(heightCm, isMetric) {
    const heightM = heightCm / 100;
    const minWeightKg = 18.5 * heightM * heightM;
    const maxWeightKg = 24.9 * heightM * heightM;

    if (isMetric) {
        return {
            min: Math.round(minWeightKg),
            max: Math.round(maxWeightKg),
            unit: 'kg'
        };
    } else {
        return {
            min: Math.round(minWeightKg / 0.453592),
            max: Math.round(maxWeightKg / 0.453592),
            unit: 'lbs'
        };
    }
}

// Calculate healthy weight using multiple formulas
function calculateHealthyWeight(heightCm, gender, isMetric) {
    const heightIn = heightCm / 2.54;

    // Robinson formula (1983)
    let robinson;
    if (gender === 'male') robinson = 52 + 1.9 * (heightIn - 60);
    else robinson = 49 + 1.7 * (heightIn - 60);

    // Miller formula (1983)
    let miller;
    if (gender === 'male') miller = 56.2 + 1.41 * (heightIn - 60);
    else miller = 53.1 + 1.36 * (heightIn - 60);

    // Devine formula (1974)
    let devine;
    if (gender === 'male') devine = 50 + 2.3 * (heightIn - 60);
    else devine = 45.5 + 2.3 * (heightIn - 60);

    // Hamwi formula (1964)
    let hamwi;
    if (gender === 'male') hamwi = 48 + 2.7 * (heightIn - 60);
    else hamwi = 45.5 + 2.2 * (heightIn - 60);

    const avgKg = (robinson + miller + devine + hamwi) / 4;

    if (isMetric) {
        return Math.round(avgKg);
    } else {
        return Math.round(avgKg / 0.453592);
    }
}

// Main calculation function
function calculateHealth() {
    const values = getMetricValues();
    const { weightKg, heightCm, age, gender, waist, neck, hip, activity } = values;

    // BMI
    const bmi = calculateBMI(weightKg, heightCm);
    const bmiCategory = getBMICategory(bmi);

    // Body Fat
    const bodyFat = calculateBodyFat(gender, waist, neck, hip, heightCm);
    const bodyFatCategory = bodyFat !== null ? getBodyFatCategory(gender, bodyFat) : null;

    // BMR & TDEE
    const bmr = calculateBMR(weightKg, heightCm, age, gender);
    const tdee = calculateTDEE(bmr, activity);

    // Weight ranges
    const idealRange = calculateIdealWeightRange(heightCm, isMetric);
    const healthyWeight = calculateHealthyWeight(heightCm, gender, isMetric);

    // Update BMI gauge
    const gaugePosition = Math.min(100, Math.max(0, ((bmi - 15) / 30) * 100));
    document.getElementById('bmiMarker').style.left = gaugePosition + '%';
    document.getElementById('bmiMarkerValue').textContent = bmi.toFixed(1);

    // Update summary cards
    document.getElementById('bmiValue').textContent = bmi.toFixed(1);
    document.getElementById('bmiCategory').textContent = bmiCategory.label;
    document.getElementById('bmiCategory').style.color = bmiCategory.color;

    if (bodyFat !== null) {
        document.getElementById('bodyFatValue').textContent = bodyFat.toFixed(1) + '%';
        document.getElementById('bodyFatCategory').textContent = bodyFatCategory.label;
    } else {
        document.getElementById('bodyFatValue').textContent = 'N/A';
        document.getElementById('bodyFatCategory').textContent = 'Enter waist & neck';
    }

    document.getElementById('bmrValue').textContent = Math.round(bmr).toLocaleString();
    document.getElementById('tdeeValue').textContent = Math.round(tdee).toLocaleString();
    document.getElementById('idealWeightValue').textContent = idealRange.min + '-' + idealRange.max;
    document.getElementById('healthyWeightValue').textContent = idealRange.min + '-' + idealRange.max;

    // Update calorie targets
    const lossCal = tdee - 500;
    const gainCal = tdee + 500;
    document.getElementById('lossCalories').textContent = Math.round(lossCal).toLocaleString();
    document.getElementById('maintainCalories').textContent = Math.round(tdee).toLocaleString();
    document.getElementById('gainCalories').textContent = Math.round(gainCal).toLocaleString();

    // Update BMI classification table
    document.querySelectorAll('.classification-table tbody tr').forEach(row => {
        row.classList.remove('highlight-row');
    });
    document.querySelectorAll('.classification-table tbody td:last-child').forEach(cell => {
        cell.textContent = '—';
    });

    let highlightRow;
    if (bmi < 18.5) highlightRow = 'rowUnderweight';
    else if (bmi < 25) highlightRow = 'rowNormal';
    else if (bmi < 30) highlightRow = 'rowOverweight';
    else if (bmi < 35) highlightRow = 'rowObese1';
    else if (bmi < 40) highlightRow = 'rowObese2';
    else highlightRow = 'rowObese3';

    const row = document.getElementById(highlightRow);
    if (row) {
        row.classList.add('highlight-row');
        row.querySelector('td:last-child').textContent = '✓ Current';
    }

    // Update body fat classification table
    if (bodyFatCategory) {
        document.querySelectorAll('.body-fat-classification .classification-table tbody tr').forEach(row => {
            row.classList.remove('highlight-row');
        });
        document.querySelectorAll('.body-fat-classification .classification-table tbody td:last-child').forEach(cell => {
            cell.textContent = '—';
        });

        let bfHighlight;
        if (bodyFatCategory.class === 'essential') bfHighlight = 'bfRowEssential';
        else if (bodyFatCategory.class === 'athlete') bfHighlight = 'bfRowAthlete';
        else if (bodyFatCategory.class === 'fitness') bfHighlight = 'bfRowFitness';
        else if (bodyFatCategory.class === 'average') bfHighlight = 'bfRowAverage';
        else bfHighlight = 'bfRowObese';

        const bfRow = document.getElementById(bfHighlight);
        if (bfRow) {
            bfRow.classList.add('highlight-row');
            bfRow.querySelector('td:last-child').textContent = '✓ Current';
        }
    }

    // Generate recommendations
    generateRecommendations(bmi, bmiCategory, bodyFat, bodyFatCategory, weightKg, idealRange, healthyWeight, isMetric);

    // Scroll to results
    document.getElementById('resultsPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function generateRecommendations(bmi, bmiCategory, bodyFat, bodyFatCategory, weightKg, idealRange, healthyWeight, isMetric) {
    const list = document.getElementById('recommendationList');
    const recs = [];
    const unit = isMetric ? 'kg' : 'lbs';
    const currentWeight = isMetric ? Math.round(weightKg) : Math.round(weightKg / 0.453592);

    // BMI-based recommendations
    if (bmi < 18.5) {
        recs.push(`<strong>Underweight:</strong> Your BMI of ${bmi.toFixed(1)} is below the healthy range. Consider increasing calorie intake by 300-500/day and focusing on nutrient-dense foods. Strength training can help build healthy muscle mass. Consult a healthcare provider to rule out underlying conditions.`);
    } else if (bmi >= 18.5 && bmi < 25) {
        recs.push(`<strong>Healthy Weight:</strong> Your BMI of ${bmi.toFixed(1)} is in the normal range. Focus on maintaining your current weight through balanced nutrition and regular physical activity. Your ideal weight range is ${idealRange.min}-${idealRange.max} ${unit}.`);
    } else if (bmi >= 25 && bmi < 30) {
        const lossNeeded = currentWeight - idealRange.max;
        recs.push(`<strong>Overweight:</strong> Your BMI of ${bmi.toFixed(1)} is above the healthy range. A modest weight loss of ${lossNeeded > 0 ? lossNeeded : 10} ${unit} would bring you into the healthy range (BMI 18.5-24.9). Aim for a 300-500 calorie deficit per day, which typically results in 0.5-1 ${unit} of weight loss per week.`);
    } else {
        const lossNeeded = currentWeight - idealRange.max;
        recs.push(`<strong>Obese:</strong> Your BMI of ${bmi.toFixed(1)} indicates obesity. Even a 5-10% weight reduction (${Math.round(currentWeight * 0.05)}-${Math.round(currentWeight * 0.1)} ${unit}) can significantly improve health markers. Consider consulting a healthcare provider for a personalized plan. A 500-750 calorie deficit is typically recommended for obesity.`);
    }

    // Body fat recommendations
    if (bodyFat !== null && bodyFatCategory) {
        if (bodyFatCategory.class === 'obese') {
            recs.push(`<strong>Body Fat:</strong> At ${bodyFat.toFixed(1)}%, your body fat is in the obese category. This increases risk for cardiovascular disease, type 2 diabetes, and metabolic syndrome. Combining resistance training with moderate cardio (150 min/week) and a calorie-controlled diet is recommended.`);
        } else if (bodyFatCategory.class === 'average') {
            recs.push(`<strong>Body Fat:</strong> At ${bodyFat.toFixed(1)}%, your body fat is in the average range. For health optimization, consider reducing to the fitness range through consistent exercise and nutrition adjustments.`);
        } else if (bodyFatCategory.class === 'fitness' || bodyFatCategory.class === 'athlete') {
            recs.push(`<strong>Body Fat:</strong> At ${bodyFat.toFixed(1)}%, your body fat is in the ${bodyFatCategory.label.toLowerCase()} range. This is excellent for health and performance. Maintain your current regimen.`);
        }
    } else {
        recs.push(`<strong>Body Fat:</strong> Enter your waist and neck circumference (and hip for women) to estimate body fat percentage using the US Navy method. This provides a more complete picture than BMI alone.`);
    }

    // BMR/TDEE recommendations
    recs.push(`<strong>Calorie Strategy:</strong> Your BMR is ${Math.round(calculateBMR(weightKg, getMetricValues().heightCm, getMetricValues().age, getMetricValues().gender)).toLocaleString()} calories/day at rest. With your activity level, your TDEE is ${Math.round(calculateTDEE(calculateBMR(weightKg, getMetricValues().heightCm, getMetricValues().age, getMetricValues().gender), getMetricValues().activity)).toLocaleString()} calories/day. To lose weight, target ${Math.round(calculateTDEE(calculateBMR(weightKg, getMetricValues().heightCm, getMetricValues().age, getMetricValues().gender), getMetricValues().activity) - 500).toLocaleString()} cal/day. To gain muscle, target ${Math.round(calculateTDEE(calculateBMR(weightKg, getMetricValues().heightCm, getMetricValues().age, getMetricValues().gender), getMetricValues().activity) + 500).toLocaleString()} cal/day with adequate protein (0.7-1g per ${unit === 'kg' ? 'kg' : 'lb'} of body weight).`);

    // General recommendations
    recs.push(`<strong>Waist Circumference:</strong> For men, a waist over 40 inches (102 cm) increases health risk. For women, over 35 inches (88 cm). Measure at the navel level. Waist-to-height ratio should be under 0.5 for optimal health.`);
    recs.push(`<strong>Read our guides:</strong> <a href="articles/bmi-explained.html">BMI limitations</a>, <a href="articles/body-fat-guide.html">body fat measurement methods</a>, and <a href="articles/bmr-tdee-guide.html">calorie planning strategies</a> for more detailed guidance.`);

    list.innerHTML = recs.map(r => `<li>${r}</li>`).join('');
}

// Reset
function resetCalculator() {
    document.getElementById('gender').value = 'male';
    document.getElementById('age').value = 30;
    document.getElementById('weightLbs').value = 180;
    document.getElementById('weightKg').value = 82;
    document.getElementById('heightFt').value = 5;
    document.getElementById('heightIn').value = 10;
    document.getElementById('heightCm').value = 178;
    document.getElementById('waist').value = 34;
    document.getElementById('neck').value = 16;
    document.getElementById('hip').value = 40;
    document.getElementById('activity').value = '1.375';

    document.getElementById('bmiValue').textContent = '24.5';
    document.getElementById('bmiCategory').textContent = 'Normal Weight';
    document.getElementById('bmiCategory').style.color = '#22c55e';
    document.getElementById('bodyFatValue').textContent = '18.5%';
    document.getElementById('bodyFatCategory').textContent = 'Fitness';
    document.getElementById('bmrValue').textContent = '1,750';
    document.getElementById('tdeeValue').textContent = '2,406';
    document.getElementById('idealWeightValue').textContent = '128-173';
    document.getElementById('healthyWeightValue').textContent = '128-173';
    document.getElementById('lossCalories').textContent = '1,906';
    document.getElementById('maintainCalories').textContent = '2,406';
    document.getElementById('gainCalories').textContent = '2,906';
    document.getElementById('bmiMarker').style.left = '50%';
    document.getElementById('bmiMarkerValue').textContent = '24.5';

    // Reset table highlights
    document.querySelectorAll('.classification-table tbody tr').forEach(row => {
        row.classList.remove('highlight-row');
    });
    document.querySelectorAll('.classification-table tbody td:last-child').forEach(cell => {
        cell.textContent = '—';
    });
    document.getElementById('rowNormal').classList.add('highlight-row');
    document.getElementById('statusNormal').textContent = '✓ Current';
    document.getElementById('bfRowFitness').classList.add('highlight-row');
    document.getElementById('bfStatusFitness').textContent = '✓ Current';

    document.getElementById('recommendationList').innerHTML = `
        <li>Enter your details and click Calculate to see personalized health recommendations</li>
        <li>Your BMI, body fat, BMR, and TDEE will be calculated using CDC/WHO formulas</li>
        <li>Calorie targets will be provided for weight loss, maintenance, and muscle gain</li>
    `;
}

// Show/hide hip input based on gender
document.getElementById('gender').addEventListener('change', function() {
    const hipGroup = document.getElementById('hipGroup');
    if (this.value === 'female') {
        hipGroup.style.display = 'block';
    } else {
        hipGroup.style.display = 'none';
    }
});

// Event listeners
document.getElementById('unitImperial').addEventListener('click', () => setUnit(false));
document.getElementById('unitMetric').addEventListener('click', () => setUnit(true));
document.getElementById('calculateBtn').addEventListener('click', calculateHealth);
document.getElementById('resetBtn').addEventListener('click', resetCalculator);

// Auto-calculate on load
window.addEventListener('load', () => {
    setTimeout(calculateHealth, 300);
});
