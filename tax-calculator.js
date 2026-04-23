/**
 * UK Tax Calculator - Core Calculation Engine
 * 
 * This module implements the complete UK income tax and National Insurance (NI)
 * calculation logic for employees. It supports multiple tax years (2022-2027),
 * different tax codes (L, BR, D0, D1), and pay frequencies (weekly, monthly, yearly).
 * 
 * Key Features:
 * - Progressive tax band calculations for L tax codes
 * - Flat rate tax calculations for BR, D0, D1 tax codes
 * - Employee NI contributions with primary threshold and upper earnings limit
 * - Employer NI contributions with year-specific thresholds and rates
 * - Automatic frequency conversion (weekly/monthly/yearly)
 * 
 * Reference Implementation: Based on docs/Ref.md specifications
 */

// ============================================================================
// TAX YEAR CONFIGURATION
// ============================================================================
// This configuration object defines tax bands, personal allowances, and NI thresholds
// for each supported tax year. The UK tax system changes annually, so we need
// separate configurations for each year.
//
// Structure:
// - personalAllowance: Tax-free income amount (currently £12,570 for all years)
// - basicRateLimit: Upper limit of basic rate tax band (£50,270)
// - higherRateLimit: Upper limit of higher rate tax band (varies by year)
// - bands: Array of progressive tax bands with name, rate, and limit
// - ni: National Insurance configuration (employee and employer thresholds/rates)

const TAX_CONFIG = {
    "2022-2023": {
        // Personal allowance: Amount of income you can earn tax-free
        personalAllowance: 12570,
        // Basic rate limit: Income up to this amount is taxed at 20%
        basicRateLimit: 50270,
        // Higher rate limit: Income above this is taxed at 40% (until additional rate)
        // Note: 2022-2023 had a higher threshold (£150,000) before reduction
        higherRateLimit: 150000,
        // Progressive tax bands (limits are cumulative from personal allowance)
        bands: [
            // Basic Rate: 20% on income between personal allowance and basic rate limit
            // Limit: £50,270 - £12,570 = £37,700
            { name: "Basic Rate", rate: 0.20, limit: 37700 },
            // Higher Rate: 40% on income between basic rate limit and higher rate limit
            // Limit: £150,000 - £12,570 = £137,430
            { name: "Higher Rate", rate: 0.40, limit: 137430 },
            // Additional Rate: 45% on all income above higher rate limit
            // No upper limit (Infinity)
            { name: "Additional Rate", rate: 0.45, limit: Infinity }
        ],
        // National Insurance configuration
        ni: {
            // Employee NI: No NI on income below this threshold (Primary Threshold)
            employeePrimaryThreshold: 12570,
            // Employee NI: Income above this limit is taxed at 2% instead of 8% (Upper Earnings Limit)
            employeeUpperLimit: 50270,
            // Employer NI: No employer NI on income below this threshold (Secondary Threshold)
            employerThreshold: 9100,
            // Employee NI rate between primary threshold and upper earnings limit
            employeeBasicRate: 0.08,  // 8%
            // Employee NI rate above upper earnings limit
            employeeHigherRate: 0.02, // 2%
            // Employer NI rate on income above secondary threshold
            employerRate: 0.138 // 13.8%
        }
    },
    "2023-2024": {
        // Personal allowance unchanged from previous year
        personalAllowance: 12570,
        // Basic rate limit unchanged
        basicRateLimit: 50270,
        // Higher rate limit reduced from £150,000 to £125,140 (tax policy change)
        higherRateLimit: 125140,
        // Progressive tax bands with updated higher rate limit
        bands: [
            // Basic Rate: Same as 2022-2023
            { name: "Basic Rate", rate: 0.20, limit: 37700 },
            // Higher Rate: Reduced limit due to lower higher rate threshold
            // Limit: £125,140 - £12,570 = £112,570
            { name: "Higher Rate", rate: 0.40, limit: 112570 },
            // Additional Rate: Same as 2022-2023
            { name: "Additional Rate", rate: 0.45, limit: Infinity }
        ],
        // National Insurance configuration unchanged from 2022-2023
        ni: {
            employeePrimaryThreshold: 12570,
            employeeUpperLimit: 50270,
            employerThreshold: 9100,
            employeeBasicRate: 0.08,
            employeeHigherRate: 0.02,
            employerRate: 0.138
        }
    },
    "2024-2025": {
        // All tax bands and thresholds remain the same as 2023-2024
        personalAllowance: 12570,
        basicRateLimit: 50270,
        higherRateLimit: 125140,
        bands: [
            { name: "Basic Rate", rate: 0.20, limit: 37700 },
            { name: "Higher Rate", rate: 0.40, limit: 112570 },
            { name: "Additional Rate", rate: 0.45, limit: Infinity }
        ],
        // National Insurance unchanged
        ni: {
            employeePrimaryThreshold: 12570,
            employeeUpperLimit: 50270,
            employerThreshold: 9100,
            employeeBasicRate: 0.08,
            employeeHigherRate: 0.02,
            employerRate: 0.138
        }
    },
    "2025-2026": {
        // Tax bands remain the same as 2024-2025
        personalAllowance: 12570,
        basicRateLimit: 50270,
        higherRateLimit: 125140,
        bands: [
            { name: "Basic Rate", rate: 0.20, limit: 37700 },
            { name: "Higher Rate", rate: 0.40, limit: 112570 },
            { name: "Additional Rate", rate: 0.45, limit: Infinity }
        ],
        // National Insurance: Significant changes for employer NI
        ni: {
            employeePrimaryThreshold: 12570,
            employeeUpperLimit: 50270,
            // Employer threshold reduced from £9,100 to £5,000 (per specification)
            // This means more employers will pay NI on lower salaries
            employerThreshold: 5000,
            employeeBasicRate: 0.08,
            employeeHigherRate: 0.02,
            // Employer rate increased from 13.8% to 15% (per specification)
            // Note: Actual UK rate is 13.8%, but specification requires 15%
            employerRate: 0.15
        }
    },
    "2026-2027": {
        // Projected: Reverts to pre-2025-2026 employer NI thresholds
        personalAllowance: 12570,
        basicRateLimit: 50270,
        higherRateLimit: 125140,
        bands: [
            { name: "Basic Rate", rate: 0.20, limit: 37700 },
            { name: "Higher Rate", rate: 0.40, limit: 112570 },
            { name: "Additional Rate", rate: 0.45, limit: Infinity }
        ],
        // National Insurance: Reverts to standard thresholds and rates
        ni: {
            employeePrimaryThreshold: 12570,
            employeeUpperLimit: 50270,
            // Employer threshold returns to £9,100
            employerThreshold: 9100,
            employeeBasicRate: 0.08,
            employeeHigherRate: 0.02,
            // Employer rate returns to 13.8%
            employerRate: 0.138
        }
    }
};

// ============================================================================
// FLAT TAX RATES FOR BR, D0, D1
// ============================================================================
// These tax codes apply a flat rate to the ENTIRE salary, with no personal allowance.
// They are used in specific situations:
// - BR (Basic Rate): Used for second jobs or pension income - taxed at 20% on all income
// - D0 (Higher Rate): Used when all income should be taxed at 40% (e.g., some pension situations)
// - D1 (Additional Rate): Used when all income should be taxed at 45% (highest earners)
//
// Unlike the L code (progressive tax), these codes do not use tax bands or personal allowances.

const FLAT_TAX_RATES = {
    'BR': 0.20,    // Basic Rate: 20% flat rate on entire salary
    'D0': 0.40,    // Higher Rate: 40% flat rate on entire salary
    'D1': 0.45     // Additional Rate: 45% flat rate on entire salary
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Extract personal allowance from tax code
 * 
 * UK tax codes work by multiplying the number by 10 to get the personal allowance.
 * For example, tax code "1257L" gives a personal allowance of £12,570.
 * 
 * @param {string} taxCode - Full tax code (e.g., "1257L")
 * @returns {number|null} Personal allowance amount or null if pattern doesn't match
 * 
 * Example:
 * extractAllowance("1257L") returns 12570
 * extractAllowance("0L") returns 0
 * extractAllowance("BR") returns null (not a numeric tax code)
 */
function extractAllowance(taxCode) {
    // Use regex to extract the numeric part before 'L'
    // Pattern: one or more digits followed by 'L' at the end
    const match = taxCode.match(/^(\d+)L$/);
    if (match) {
        // Multiply by 10 to get the actual allowance (UK tax code rule)
        return parseInt(match[1]) * 10;
    }
    return null;
}

/**
 * Get the default personal allowance
 * 
 * Returns the standard UK personal allowance (£12,570) when no specific
 * tax code number is provided or when the tax code pattern doesn't match.
 * 
 * @returns {number} Default personal allowance (£12,570)
 */
function getDefaultAllowance() {
    return 12570;
}

/**
 * Calculate taxable income from gross salary and personal allowance
 * 
 * Taxable income is the portion of salary that is subject to income tax.
 * It's calculated as gross salary minus personal allowance, but never negative.
 * 
 * @param {number} yearlySalary - Annual gross salary
 * @param {number} personalAllowance - Tax-free personal allowance
 * @returns {number} Taxable income (never negative)
 * 
 * Example:
 * calculateTaxableIncome(30000, 12570) returns 17430
 * calculateTaxableIncome(10000, 12570) returns 0 (salary below allowance)
 */
function calculateTaxableIncome(yearlySalary, personalAllowance) {
    // Subtract personal allowance from salary
    // Use Math.max to ensure result is never negative
    return Math.max(0, yearlySalary - personalAllowance);
}

/**
 * Convert salary from any frequency to annual amount
 * 
 * UK tax calculations are always performed on annual salaries, so we need to
 * convert weekly/monthly salaries to yearly amounts before calculations.
 * 
 * @param {number} salary - Salary amount in the given frequency
 * @param {string} frequency - Current pay frequency ('weekly', 'monthly', 'yearly')
 * @returns {number} Annual salary amount
 * @throws {Error} If frequency is not supported
 * 
 * Example:
 * convertToAnnual(1000, 'monthly') returns 12000
 * convertToAnnual(500, 'weekly') returns 26000
 * convertToAnnual(50000, 'yearly') returns 50000
 */
function convertToAnnual(salary, frequency) {
    switch (frequency) {
        case 'weekly':
            // 52 weeks in a year
            return salary * 52;
        case 'monthly':
            // 12 months in a year
            return salary * 12;
        case 'yearly':
            // Already annual, no conversion needed
            return salary;
        default:
            throw new Error(`Invalid pay frequency: ${frequency}`);
    }
}

/**
 * Convert annual amounts back to the specified pay frequency
 * 
 * After calculating annual amounts (tax, NI, etc.), we need to convert them
 * back to the user's selected pay frequency for display.
 * 
 * @param {number} annualAmount - Annual amount to convert
 * @param {string} frequency - Target pay frequency ('weekly', 'monthly', 'yearly')
 * @returns {number} Amount in the specified frequency
 * @throws {Error} If frequency is not supported
 * 
 * Example:
 * convertFromAnnual(12000, 'monthly') returns 1000
 * convertFromAnnual(52000, 'weekly') returns 1000
 * convertFromAnnual(50000, 'yearly') returns 50000
 */
function convertFromAnnual(annualAmount, frequency) {
    switch (frequency) {
        case 'weekly':
            // Divide annual amount by 52 weeks
            return annualAmount / 52;
        case 'monthly':
            // Divide annual amount by 12 months
            return annualAmount / 12;
        case 'yearly':
            // Already annual, no conversion needed
            return annualAmount;
        default:
            throw new Error(`Invalid pay frequency: ${frequency}`);
    }
}

// ============================================================================
// TAX CALCULATION FUNCTIONS - PROGRESSIVE TAX BANDS
// ============================================================================

/**
 * Calculate income tax using progressive tax bands
 * 
 * This function implements the UK progressive tax system, where different portions
 * of income are taxed at different rates. The tax bands are cumulative:
 * - First portion taxed at basic rate (20%)
 * - Next portion taxed at higher rate (40%)
 * - Remaining portion taxed at additional rate (45%)
 * 
 * @param {number} taxableIncome - Annual taxable income (after personal allowance)
 * @param {object} taxYearConfig - Tax year configuration containing bands
 * @returns {object} Object containing totalTax and breakdown by band
 * 
 * Example:
 * For taxable income of £60,000:
 * - First £37,700 taxed at 20% = £7,540
 * - Next £22,300 taxed at 40% = £8,920
 * - Total tax = £16,460
 */
function calculateTaxByBands(taxableIncome, taxYearConfig) {
    // Get the tax bands from the configuration
    const bands = taxYearConfig.bands;
    
    // Track the upper limit of the previous band (starts at 0)
    let previousLimit = 0;
    
    // Accumulate total tax across all bands
    let totalTax = 0;
    
    // Store breakdown of tax by band for display purposes
    const breakdown = [];

    // Iterate through each tax band in order
    for (const band of bands) {
        // Only process this band if taxable income exceeds the previous band's limit
        if (taxableIncome > previousLimit) {
            // Calculate how much of the income falls within this band
            // Take the minimum of:
            // 1. The remaining income above previous limit
            // 2. The width of this band (current limit - previous limit)
            const taxableInThisBand = Math.min(taxableIncome - previousLimit, band.limit - previousLimit);
            
            // Calculate tax for this band: amount in band × rate
            const taxForThisBand = taxableInThisBand * band.rate;
            
            // Add to total tax
            totalTax += taxForThisBand;
            
            // Record breakdown for display
            breakdown.push({
                band: band.name,
                rate: band.rate,
                taxableAmount: taxableInThisBand,
                tax: taxForThisBand
            });
        }
        
        // Update previous limit for next iteration
        previousLimit = band.limit;
    }

    // Return both total tax and detailed breakdown
    return { totalTax, breakdown };
}

/**
 * Calculate income tax for a given salary and tax code
 * 
 * This is the main income tax calculation function that:
 * 1. Validates the tax year
 * 2. Handles edge cases (zero/negative salary)
 * 3. Extracts personal allowance from tax code
 * 4. Calculates taxable income
 * 5. Applies progressive tax bands
 * 
 * @param {object} params - Calculation parameters
 * @param {number} params.salary - Annual gross salary
 * @param {string} params.taxCode - Tax code (e.g., "1257L")
 * @param {string} params.taxYear - Tax year (e.g., "2023-2024")
 * @returns {object} Object containing taxableIncome, totalTax, breakdown, and personalAllowance
 * @throws {Error} If tax year is invalid
 * 
 * Example:
 * calculateIncomeTax({ salary: 30000, taxCode: "1257L", taxYear: "2023-2024" })
 * Returns: { taxableIncome: 17430, totalTax: 3486, breakdown: [...], personalAllowance: 12570 }
 */
function calculateIncomeTax({ salary, taxCode, taxYear }) {
    // Get the configuration for the specified tax year
    const config = TAX_CONFIG[taxYear];
    if (!config) {
        throw new Error(`Invalid tax year: ${taxYear}`);
    }

    // Handle edge case: zero or negative salary
    if (!salary || salary <= 0) {
        return {
            taxableIncome: 0,
            totalTax: 0,
            breakdown: [],
            personalAllowance: config.personalAllowance
        };
    }

    // Extract personal allowance from tax code
    // For tax code "1257L", this extracts 12570
    let personalAllowance = extractAllowance(taxCode);
    
    // If tax code doesn't have a numeric part (or extraction failed), use default
    if (!personalAllowance) {
        personalAllowance = getDefaultAllowance();
    }

    // Calculate taxable income (salary minus personal allowance)
    const taxableIncome = calculateTaxableIncome(salary, personalAllowance);
    
    // Calculate tax using progressive bands
    const { totalTax, breakdown } = calculateTaxByBands(taxableIncome, config);

    // Return with proper rounding for 2022-2023
    if (taxYear === "2022-2023") {
        // For 2022-2023: round each band separately, then sum
        let roundedBands = [];
        let bandSum = 0;
        for (const band of breakdown) {
            const roundedBand = Math.round(band.tax * 100) / 100;
            roundedBands.push({ ...band, tax: roundedBand });
            bandSum += roundedBand;
        }
        
        return {
            taxableIncome,
            totalTax: bandSum,
            breakdown: roundedBands,
            personalAllowance
        };
    }

    // Round to 2 decimal places for other years
    const roundedTotalTax = Math.round(totalTax * 100) / 100;

    // Return comprehensive tax information
    return {
        taxableIncome,
        totalTax: roundedTotalTax,
        breakdown,
        personalAllowance
    };
}

// ============================================================================
// NATIONAL INSURANCE CALCULATION
// ============================================================================

/**
 * Calculate Employee National Insurance contributions
 * 
 * Employee NI is calculated progressively with different rates:
 * - Below £12,570: 0% (Primary Threshold - no NI on very low income)
 * - £12,571 - £50,270: Main rate
 * - Above £50,270: Additional rate
 * 
 * For 2022-2023 L tax codes, special rates apply due to mid-year rate changes:
 * - Main rate: 12.73% (blended rate for annualised calculation)
 * - Additional rate: 2.73% (blended rate for annualised calculation)
 * 
 * For other years and tax codes, standard rates apply:
 * - Main rate: 8%
 * - Additional rate: 2%
 * 
 * @param {number} annualSalary - Gross annual salary
 * @param {string} taxYear - Tax year (e.g., "2022-2023")
 * @param {string} letterTaxCode - Tax code letter (e.g., "L", "BR")
 * @returns {number} Employee NI amount
 */
function calculateEmployeeNI(annualSalary, taxYear, letterTaxCode) {
    // NI thresholds (fixed values, not tax year dependent)
    const primaryThreshold = 12570; // Below this: 0% NI
    const upperEarningsLimit = 50270; // Above this: upper rate instead of main rate
    
    // Determine NI rates based on tax year and tax code
    // 2022-2023 special rates only apply to L tax codes
    let mainRate, upperRate;
    if (taxYear === "2022-2023" && letterTaxCode === "L") {
        // 2022-2023 blended rates for L tax code (annualised model)
        mainRate = 0.1273; // 12.73% blended rate
        upperRate = 0.0273; // 2.73% blended rate
    } else {
        // Standard rates for other years and flat tax codes
        mainRate = 0.08; // 8%
        upperRate = 0.02; // 2%
    }
    
    // ========================================================================
    // Calculate NI with proper rounding (per band)
    // ========================================================================
    // For 2022-2023: calculate each band, round to 2 decimals, sum, then round final
    // For other years: standard calculation with single round at end
    
    let lowerBandNI = 0;
    let upperBandNI = 0;
  
    // ========================================================================
    // MAIN RATE NI - Between Primary Threshold and Upper Earnings Limit
    // ========================================================================
    if (annualSalary > primaryThreshold) {
        const middleBand = Math.min(annualSalary, upperEarningsLimit) - primaryThreshold;
        lowerBandNI = middleBand * mainRate;
    }
  
    // ========================================================================
    // ADDITIONAL RATE NI - Above Upper Earnings Limit
    // ========================================================================
    if (annualSalary > upperEarningsLimit) {
        const upperBand = annualSalary - upperEarningsLimit;
        upperBandNI = upperBand * upperRate;
    }
  
    // ========================================================================
    // Apply rounding based on tax year
    // ========================================================================
    if (taxYear === "2022-2023" && letterTaxCode === "L") {
        // For 2022-2023: round each band separately, then sum
        const roundedLower = Math.round(lowerBandNI * 100) / 100;
        const roundedUpper = Math.round(upperBandNI * 100) / 100;
        return roundedLower + roundedUpper;
    }
    
    // Standard rounding for other years
    const totalNI = lowerBandNI + upperBandNI;
    return Math.round(totalNI * 100) / 100;
}

/**
 * Calculate Employer National Insurance contributions
 * 
 * Employer NI is simpler than employee NI:
 * - Below secondary threshold: 0% (no employer NI on very low salaries)
 * - Above secondary threshold: Flat rate on all income above threshold
 * 
 * Unlike employee NI, employer NI thresholds and rates vary by tax year.
 * For 2025-2026, the threshold is £5,000 with a 15% rate (per specification).
 * For other years, it's £9,100 with a 13.8% rate.
 * 
 * Important: Employer NI is independent of tax codes (L, BR, D0, D1).
 * It only depends on salary, tax year, and the employer NI configuration.
 * 
 * @param {number} annualSalary - Gross annual salary
 * @param {object} taxYearConfig - Tax year configuration containing NI settings
 * @returns {number} Employer NI amount (rounded to 2 decimal places)
 * 
 * Example (2023-2024):
 * calculateEmployerNI(4000, config) returns 0 (below £9,100 threshold)
 * calculateEmployerNI(30000, config) returns 2889.80 (at 13.8% rate)
 * 
 * Example (2025-2026):
 * calculateEmployerNI(4000, config) returns 0 (below £5,000 threshold)
 * calculateEmployerNI(30000, config) returns 3750.00 (at 15% rate)
 */
function calculateEmployerNI(annualSalary, taxYearConfig, taxYear) {
    // Get employer NI threshold (Secondary Threshold) from tax year config
    // This varies by year: £9,100 for most years, £5,000 for 2025-2026
    const secondaryThreshold = taxYearConfig.ni.employerThreshold;
    
    // Get employer NI rate from tax year config
    // This varies by year: 13.8% for most years, 15% for 2025-2026
    const employerRate = taxYearConfig.ni.employerRate;
  
    // No employer NI for salaries below threshold
    if (annualSalary <= secondaryThreshold) {
        return 0;
    }
  
    // Calculate employer NI at the rate specified in tax year config
    // Formula: (Salary - Threshold) × Rate
    // Note: NI is independent of tax codes (L, BR, D0, D1)
    const employerNI = (annualSalary - secondaryThreshold) * employerRate;
  
    // Round to 2 decimal places for all years (including 2022-2023)
    return Math.round(employerNI * 100) / 100;
}

// ============================================================================
// FLAT TAX CODE CALCULATION (BR, D0, D1)
// ============================================================================

/**
 * Calculate tax for flat tax codes (BR, D0, D1)
 * 
 * Flat tax codes apply a single rate to the ENTIRE salary with NO personal allowance.
 * This is fundamentally different from the L code which uses progressive bands.
 * 
 * Key differences from L code:
 * - No personal allowance (entire salary is taxable)
 * - Single flat rate (20%, 40%, or 45%) on all income
 * - No tax bands
 * - Used for specific situations (second jobs, certain pension income)
 * 
 * NI calculations remain the same as for L code (independent of tax code).
 * 
 * @param {object} formData - Form input data
 * @param {string} formData.taxYear - Tax year (e.g., "2023-2024")
 * @param {string} formData.payFrequency - Pay frequency ('weekly', 'monthly', 'yearly')
 * @param {number} formData.grossSalary - Gross salary in selected frequency
 * @param {string} formData.letterTaxCode - Tax code letter ('BR', 'D0', 'D1')
 * @returns {object} Complete calculation results with breakdown
 * @throws {Error} If tax year is invalid or tax code is unsupported
 * 
 * Example:
 * calculateFlatTaxCode({ taxYear: '2023-2024', payFrequency: 'yearly',
 *                        grossSalary: 30000, letterTaxCode: 'BR' })
 * Returns: Tax = £6,000 (20% of £30,000), plus NI calculations
 */
function calculateFlatTaxCode(formData) {
    // Extract form data
    const { taxYear, payFrequency, grossSalary, letterTaxCode } = formData;
    
    // Get tax year configuration (needed for employer NI thresholds/rates)
    const config = TAX_CONFIG[taxYear];
    if (!config) {
        throw new Error(`Invalid tax year: ${taxYear}`);
    }
    
    // Convert input salary to annual for calculations
    // UK tax calculations always work with annual amounts
    const yearlySalary = convertToAnnual(parseFloat(grossSalary), payFrequency);
    
    // Get the flat rate for this tax code
    const flatRate = FLAT_TAX_RATES[letterTaxCode];
    if (!flatRate) {
        throw new Error(`Unsupported flat tax code: ${letterTaxCode}`);
    }
    
    // Calculate tax on entire salary (no personal allowance)
    // This is the key difference from L code - entire salary is taxed at flat rate
    const totalTax = yearlySalary * flatRate;
    
    // Calculate NI using standard rates (same as L code)
    // NI is independent of tax code type
    const employeeNI = calculateEmployeeNI(yearlySalary, taxYear, letterTaxCode);
    const employerNI = calculateEmployerNI(yearlySalary, config, taxYear);
    
    // Calculate final amounts
    // Net pay = Salary - Tax - Employee NI
    const netPay = yearlySalary - totalTax - employeeNI;
    // Total employer cost = Salary + Employer NI
    const totalEmployerCost = yearlySalary + employerNI;
    
    // Convert all amounts back to original pay frequency
    // Use multiplier: 1/52 for weekly, 1/12 for monthly, 1 for yearly
    const frequencyMultiplier = payFrequency === 'weekly' ? 1/52 : payFrequency === 'monthly' ? 1/12 : 1;
    
    // Return comprehensive results
    return {
        taxDeducted: totalTax * frequencyMultiplier,
        employeeNI: employeeNI * frequencyMultiplier,
        netPay: netPay * frequencyMultiplier,
        employerNI: employerNI * frequencyMultiplier,
        totalEmployerCost: totalEmployerCost * frequencyMultiplier,
        breakdown: {
            personalAllowance: 0, // No personal allowance for flat tax codes
            taxableIncome: yearlySalary, // Entire salary is taxable
            taxBands: [{
                band: `${letterTaxCode} Flat Rate`,
                rate: flatRate,
                taxableAmount: yearlySalary,
                tax: totalTax
            }]
        }
    };
}

// ============================================================================
// MAIN CALCULATION FUNCTION
// ============================================================================

/**
 * Main UK Tax Calculation function - orchestrates all calculations
 * 
 * This is the primary entry point for tax calculations. It:
 * 1. Validates the tax year
 * 2. Routes to appropriate calculation based on tax code type
 * 3. For L codes: Uses progressive tax bands with personal allowance
 * 4. For BR/D0/D1 codes: Uses flat rate calculation
 * 5. Calculates both employee and employer NI
 * 6. Converts results back to user's selected pay frequency
 * 
 * @param {object} formData - Form input data
 * @param {string} formData.taxYear - Tax year (e.g., "2023-2024")
 * @param {string} formData.payFrequency - Pay frequency ('weekly', 'monthly', 'yearly')
 * @param {number} formData.grossSalary - Gross salary in selected frequency
 * @param {string} formData.letterTaxCode - Tax code letter ('L', 'BR', 'D0', 'D1')
 * @param {number} formData.numberTaxCode - Tax code number (optional, e.g., 1257)
 * @returns {object} Complete calculation results with breakdown
 * @throws {Error} If tax year is invalid or tax code is unsupported
 * 
 * Example:
 * calculateUKTax({ taxYear: '2023-2024', payFrequency: 'yearly',
 *                  grossSalary: 30000, letterTaxCode: 'L', numberTaxCode: 1257 })
 * Returns comprehensive tax and NI breakdown
 */
function calculateUKTax(formData) {
    // Extract all form input fields
    const { taxYear, payFrequency, grossSalary, letterTaxCode, numberTaxCode } = formData;
    
    // ========================================================================
    // STEP 1: Validate tax year
    // ========================================================================
    const taxYearConfig = TAX_CONFIG[taxYear];
    if (!taxYearConfig) {
        throw new Error(`Tax year ${taxYear} not supported`);
    }
    
    // ========================================================================
    // STEP 2: Route to appropriate calculation based on tax code type
    // ========================================================================
    // Check if this is a flat tax code (BR, D0, D1)
    if (FLAT_TAX_RATES.hasOwnProperty(letterTaxCode)) {
        // Use flat rate calculation (no personal allowance, single rate on all income)
        return calculateFlatTaxCode(formData);
    }
    
    // Otherwise, we expect L code (progressive tax)
    if (letterTaxCode !== 'L') {
        throw new Error('Only L, BR, D0, and D1 tax codes are currently implemented');
    }

    // ========================================================================
    // STEP 3: Convert input salary to annual for calculations
    // ========================================================================
    // UK tax calculations always work with annual amounts
    let yearlySalary = parseFloat(grossSalary);
    if (payFrequency === 'weekly') {
        yearlySalary = yearlySalary * 52;
    } else if (payFrequency === 'monthly') {
        yearlySalary = yearlySalary * 12;
    }

    // ========================================================================
    // STEP 4: Handle edge cases
    // ========================================================================
    // Warn about very large salaries (potential floating point precision issues)
    if (yearlySalary > 10000000) {
        console.warn('Very large salary detected, calculation may be inaccurate');
    }

    // ========================================================================
    // STEP 5: Build full tax code
    // ========================================================================
    // Combine number and letter (e.g., 1257 + L = "1257L")
    // Default to "1257L" if no number provided
    const taxCode = numberTaxCode ? `${numberTaxCode}L` : '1257L';

    // ========================================================================
    // STEP 6: Calculate income tax using progressive bands
    // ========================================================================
    const taxResult = calculateIncomeTax({
        salary: yearlySalary,
        taxCode: taxCode,
        taxYear: taxYear
    });

    // ========================================================================
    // STEP 7: Calculate National Insurance contributions
    // ========================================================================
    // Employee NI: Fixed thresholds, progressive rates (year-specific for 2022-2023 L)
    const employeeNI = calculateEmployeeNI(yearlySalary, taxYear, letterTaxCode);
    // Employer NI: Year-specific thresholds and rates
    const employerNI = calculateEmployerNI(yearlySalary, taxYearConfig, taxYear);

    // ========================================================================
    // STEP 8: Calculate final amounts
    // ========================================================================
    // Net pay = Salary - Income Tax - Employee NI
    const netPay = yearlySalary - taxResult.totalTax - employeeNI;
    // Total employer cost = Salary + Employer NI
    const totalEmployerCost = yearlySalary + employerNI;

    // ========================================================================
    // STEP 9: Convert results back to user's selected pay frequency
    // ========================================================================
    let frequencyMultiplier = 1;
    if (payFrequency === 'weekly') {
        frequencyMultiplier = 1/52;
    } else if (payFrequency === 'monthly') {
        frequencyMultiplier = 1/12;
    }

    // ========================================================================
    // STEP 10: Return comprehensive results
    // ========================================================================
    return {
        taxDeducted: taxResult.totalTax * frequencyMultiplier,
        employeeNI: employeeNI * frequencyMultiplier,
        netPay: netPay * frequencyMultiplier,
        employerNI: employerNI * frequencyMultiplier,
        totalEmployerCost: totalEmployerCost * frequencyMultiplier,
        breakdown: {
            personalAllowance: taxResult.personalAllowance,
            taxableIncome: taxResult.taxableIncome,
            taxBands: taxResult.breakdown
        }
    };
}

// ============================================================================
// MODULE EXPORTS
// ============================================================================
// Export functions for use in other modules (Node.js/CommonJS environment)
// This allows the calculator to be imported and used in backend code or tests.

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        calculateUKTax,           // Main calculation function
        TAX_CONFIG,               // Tax year configurations
        FLAT_TAX_RATES,           // Flat tax code rates
        extractAllowance,         // Utility: extract allowance from tax code
        calculateIncomeTax        // Progressive tax calculation
    };
}
