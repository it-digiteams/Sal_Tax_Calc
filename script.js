/**
 * UK Tax Calculator - Frontend JavaScript Controller
 * 
 * This script handles all frontend interactions for the UK Tax Calculator:
 * - Form validation and user input handling
 * - Tax calculation orchestration (calls tax-calculator.js)
 * - Result display and formatting
 * - Error handling and user feedback
 * - Loading states and UI updates
 * 
 * The calculator uses the TaxCalculator class to encapsulate all functionality
 * and maintain clean separation of concerns.
 */

// ============================================================================
// TAX CALCULATOR CLASS
// ============================================================================

class TaxCalculator {
    /**
     * Initialize the TaxCalculator instance
     * 
     * Constructor sets up references to DOM elements and initializes
     * event listeners for form interactions.
     */
    constructor() {
        // Get reference to the main form element
        this.form = document.getElementById('taxCalculatorForm');
        
        // Get reference to the results section (hidden by default)
        this.resultsSection = document.getElementById('resultsSection');
        
        // Get reference to the calculate button
        this.calculateBtn = document.querySelector('.calculate-btn');
        
        // Initialize all event listeners for form interactions
        this.initializeEventListeners();
    }

    /**
     * Initialize all event listeners for form interactions
     * 
     * Sets up event handlers for:
     * - Form submission (triggers calculation)
     * - Field validation (on blur and input)
     * - Currency formatting (for salary input)
     */
    initializeEventListeners() {
        // ====================================================================
        // Form submission handler
        // ====================================================================
        // When user submits the form, prevent default form submission
        // and trigger the tax calculation instead
        this.form.addEventListener('submit', (e) => {
            e.preventDefault(); // Prevent page reload
            this.handleCalculate(); // Trigger calculation
        });

        // ====================================================================
        // Real-time validation for required fields
        // ====================================================================
        // Get all required input and select fields
        const inputs = this.form.querySelectorAll('input[required], select[required]');
        
        // Add validation on field blur (when user leaves the field)
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
        });
        
        // Clear error when user starts typing
        inputs.forEach(input => {
            input.addEventListener('input', () => this.clearFieldError(input));
        });

        // ====================================================================
        // Currency formatting for salary input
        // ====================================================================
        // Format the gross salary input as user types to ensure
        // proper decimal handling and prevent invalid characters
        const grossSalaryInput = document.getElementById('grossSalary');
        grossSalaryInput.addEventListener('input', (e) => {
            this.formatCurrencyInput(e.target);
        });
    }

    /**
     * Validate a single form field
     * 
     * Performs validation on a field to ensure:
     * - Required fields are not empty
     * - Numeric fields contain valid positive numbers
     * 
     * @param {HTMLElement} field - The form field to validate
     * @returns {boolean} True if field is valid, false otherwise
     */
    validateField(field) {
        // Get the field value and trim whitespace
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Remove any previous error state from this field
        this.clearFieldError(field);

        // ====================================================================
        // Check if required field is empty
        // ====================================================================
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = 'This field is required';
        } 
        // ====================================================================
        // Check if numeric field contains valid positive number
        // ====================================================================
        else if (field.type === 'number' && value) {
            const numValue = parseFloat(value);
            // Check if value is a valid number and is not negative
            if (isNaN(numValue) || numValue < 0) {
                isValid = false;
                errorMessage = 'Please enter a valid positive number';
            }
        }

        // If validation failed, show error message
        if (!isValid) {
            this.showFieldError(field, errorMessage);
        }

        return isValid;
    }

    /**
     * Display error message for a field
     * 
     * Adds visual error styling to the field and creates/updates
     * an error message element below the field.
     * 
     * @param {HTMLElement} field - The field with the error
     * @param {string} message - The error message to display
     */
    showFieldError(field, message) {
        // Add 'error' class to field (triggers red border styling in CSS)
        field.classList.add('error');
        
        // ====================================================================
        // Create or update error message element
        // ====================================================================
        // Check if error message already exists
        let errorElement = field.parentNode.querySelector('.error-message');
        if (!errorElement) {
            // Create new error message element
            errorElement = document.createElement('small');
            errorElement.className = 'error-message';
            errorElement.style.color = '#e53e3e';
            errorElement.style.fontSize = '0.85rem';
            errorElement.style.marginTop = '5px';
            // Insert error message after the field
            field.parentNode.appendChild(errorElement);
        }
        // Set the error message text
        errorElement.textContent = message;
    }

    /**
     * Clear error state from a field
     * 
     * Removes the error class from the field and removes
     * any associated error message element.
     * 
     * @param {HTMLElement} field - The field to clear errors from
     */
    clearFieldError(field) {
        // Remove 'error' class from field
        field.classList.remove('error');
        
        // Remove error message element if it exists
        const errorElement = field.parentNode.querySelector('.error-message');
        if (errorElement) {
            errorElement.remove();
        }
    }

    /**
     * Format currency input as user types
     * 
     * Ensures the salary input only contains valid numeric characters:
     * - Removes non-numeric characters (except decimal point)
     * - Ensures only one decimal point
     * - Limits to 2 decimal places (pence)
     * 
     * @param {HTMLInputElement} input - The salary input field
     */
    formatCurrencyInput(input) {
        // Remove any non-numeric characters except decimal point
        // This prevents users from entering letters or symbols
        let value = input.value.replace(/[^\d.]/g, '');
        
        // ====================================================================
        // Ensure only one decimal point
        // ====================================================================
        const parts = value.split('.');
        if (parts.length > 2) {
            // If multiple decimal points, keep only the first one
            value = parts[0] + '.' + parts.slice(1).join('');
        }
        
        // ====================================================================
        // Limit to 2 decimal places (pence)
        // ====================================================================
        if (parts.length === 2 && parts[1].length > 2) {
            // Truncate to 2 decimal places
            value = parts[0] + '.' + parts[1].substring(0, 2);
        }
        
        // Update the input value with the formatted version
        input.value = value;
    }

    /**
     * Handle the calculate button click / form submission
     * 
     * This is the main calculation workflow:
     * 1. Validate all form fields
     * 2. Show loading state
     * 3. Get form data
     * 4. Call tax calculation function
     * 5. Display results
     * 6. Handle errors
     * 7. Hide loading state
     */
    async handleCalculate() {
        // ====================================================================
        // STEP 1: Validate all required fields
        // ====================================================================
        const requiredFields = this.form.querySelectorAll('input[required], select[required]');
        let isFormValid = true;

        // Validate each required field
        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isFormValid = false;
            }
        });

        // If form is invalid, show error and stop
        if (!isFormValid) {
            this.showError('Please fill in all required fields correctly.');
            return;
        }

        // ====================================================================
        // STEP 2: Show loading state
        // ====================================================================
        // Disable button and show loading indicator
        this.setLoadingState(true);

        try {
            // ====================================================================
            // STEP 3: Get form data
            // ====================================================================
            // Extract all form field values into an object
            const formData = this.getFormData();
            
            // ====================================================================
            // STEP 4: Calculate tax
            // ====================================================================
            // Call the tax calculation function (from tax-calculator.js)
            const results = await this.calculateTax(formData);
            
            // ====================================================================
            // STEP 5: Display results
            // ====================================================================
            // Update the UI with calculated values
            this.displayResults(results);
            
        } catch (error) {
            // ====================================================================
            // STEP 6: Handle errors
            // ====================================================================
            // Show user-friendly error message
            this.showError('An error occurred during calculation. Please try again.');
            // Log technical error for debugging
            console.error('Calculation error:', error);
        } finally {
            // ====================================================================
            // STEP 7: Hide loading state
            // ====================================================================
            // Always hide loading state, even if error occurred
            this.setLoadingState(false);
        }
    }

    /**
     * Extract form data into an object
     * 
     * Retrieves all form field values and formats them for
     * the tax calculation function.
     * 
     * @returns {object} Form data object with all calculation parameters
     */
    getFormData() {
        return {
            // Tax year (e.g., "2023-2024")
            taxYear: document.getElementById('taxYear').value,
            // Pay frequency (weekly, monthly, yearly)
            payFrequency: document.getElementById('payFrequency').value,
            // Gross salary (parsed as float, defaults to 0 if empty)
            grossSalary: parseFloat(document.getElementById('grossSalary').value) || 0,
            // Tax code letter (L, BR, D0, D1)
            letterTaxCode: document.getElementById('letterTaxCode').value,
            // Tax code number (optional, parsed as float, null if empty)
            numberTaxCode: document.getElementById('numberTaxCode').value ? 
                          parseFloat(document.getElementById('numberTaxCode').value) : null
        };
    }

    /**
     * Calculate tax using the tax calculation engine
     * 
     * Calls the calculateUKTax function from tax-calculator.js.
     * If that file is not loaded, falls back to a basic calculation.
     * 
     * @param {object} formData - Form data object with calculation parameters
     * @returns {Promise<object>} Calculation results
     * @throws {Error} If calculation fails
     */
    async calculateTax(formData) {
        try {
            // ====================================================================
            // Try to use the full tax calculation engine
            // ====================================================================
            // Check if tax-calculator.js is loaded and calculateUKTax is available
            if (typeof calculateUKTax === 'undefined') {
                // ====================================================================
                // Fallback: Use basic calculation if tax-calculator.js not loaded
                // ====================================================================
                // This provides basic functionality even if the main
                // calculation engine fails to load
                return this.calculateBasicTax(formData);
            }
            
            // ====================================================================
            // Use full tax calculation engine
            // ====================================================================
            // Call the main calculation function from tax-calculator.js
            const results = calculateUKTax(formData);
            return results;
        } catch (error) {
            // Log error for debugging
            console.error('Tax calculation error:', error);
            // Re-throw error with user-friendly message
            throw new Error(error.message || 'Failed to calculate tax');
        }
    }

    /**
     * Fallback basic tax calculation
     * 
     * This is a simplified tax calculation used when tax-calculator.js
     * is not loaded. It provides basic functionality but lacks the
     * full features of the main calculation engine.
     * 
     * Note: This uses fixed 2023/24 rates and does not support
     * all tax years or tax codes.
     * 
     * @param {object} formData - Form data object with calculation parameters
     * @returns {object} Basic calculation results
     */
    calculateBasicTax(formData) {
        // Extract form data
        const { taxYear, payFrequency, grossSalary, letterTaxCode, numberTaxCode } = formData;
        
        // ====================================================================
        // Convert to yearly salary
        // ====================================================================
        let yearlySalary = parseFloat(grossSalary);
        if (payFrequency === 'weekly') {
            yearlySalary = yearlySalary * 52;
        } else if (payFrequency === 'monthly') {
            yearlySalary = yearlySalary * 12;
        }

        // ====================================================================
        // Basic L tax code calculation
        // ====================================================================
        // Default personal allowance (1257L = £12,570)
        let personalAllowance = 12570;
        // Use custom allowance if provided
        if (numberTaxCode && !isNaN(numberTaxCode)) {
            personalAllowance = parseFloat(numberTaxCode) * 10;
        }

        // Calculate taxable income (salary minus allowance, never negative)
        const taxableIncome = Math.max(0, yearlySalary - personalAllowance);
        
        // ====================================================================
        // Basic tax bands (2023/24 rates)
        // ====================================================================
        let taxDeducted = 0;
        if (taxableIncome <= 50270) {
            // Basic rate: 20% on income up to £50,270
            taxDeducted = taxableIncome * 0.20;
        } else if (taxableIncome <= 125140) {
            // Higher rate: 40% on income between £50,270 and £125,140
            taxDeducted = 50270 * 0.20 + (taxableIncome - 50270) * 0.40;
        } else {
            // Additional rate: 45% on income above £125,140
            taxDeducted = 50270 * 0.20 + (125140 - 50270) * 0.40 + (taxableIncome - 125140) * 0.45;
        }

        // ====================================================================
        // Basic NI calculation (simplified)
        // ====================================================================
        let employeeNI = 0;
        let employerNI = 0;
        // Employee NI: 12% between £12,480 and £50,270, 2% above
        if (yearlySalary > 12480) {
            const basicNI = Math.min(yearlySalary - 12480, 50270 - 12480) * 0.12;
            const higherNI = Math.max(0, yearlySalary - 50270) * 0.02;
            employeeNI = basicNI + higherNI;
        }
        // Employer NI: 13.8% on income above £6,396
        if (yearlySalary > 6396) {
            employerNI = (yearlySalary - 6396) * 0.138;
        }

        // ====================================================================
        // Calculate final amounts
        // ====================================================================
        const netPay = yearlySalary - taxDeducted - employeeNI;
        const totalEmployerCost = yearlySalary + employerNI;

        // ====================================================================
        // Convert back to original frequency
        // ====================================================================
        let frequencyMultiplier = 1;
        if (payFrequency === 'weekly') {
            frequencyMultiplier = 1/52;
        } else if (payFrequency === 'monthly') {
            frequencyMultiplier = 1/12;
        }

        return {
            taxDeducted: taxDeducted * frequencyMultiplier,
            employeeNI: employeeNI * frequencyMultiplier,
            netPay: netPay * frequencyMultiplier,
            employerNI: employerNI * frequencyMultiplier,
            totalEmployerCost: totalEmployerCost * frequencyMultiplier,
            breakdown: {
                personalAllowance: personalAllowance,
                taxableIncome: taxableIncome,
                taxBands: [] // No detailed breakdown in fallback
            }
        };
    }

    /**
     * Display calculation results in the UI
     * 
     * Updates all result fields with formatted currency values
     * and scrolls to the results section for visibility.
     * 
     * @param {object} results - Calculation results from tax calculation engine
     */
    displayResults(results) {
        // ====================================================================
        // Format and display main results
        // ====================================================================
        // Update each result field with formatted currency value
        document.getElementById('taxDeducted').value = this.formatCurrency(results.taxDeducted);
        document.getElementById('employeeNI').value = this.formatCurrency(results.employeeNI);
        document.getElementById('netPay').value = this.formatCurrency(results.netPay);
        document.getElementById('employerNI').value = this.formatCurrency(results.employerNI);
        document.getElementById('totalEmployerCost').value = this.formatCurrency(results.totalEmployerCost);
        
        // ====================================================================
        // Hide tax breakdown section (not currently used)
        // ====================================================================
        const breakdownSection = document.getElementById('taxBreakdown');
        if (breakdownSection) {
            breakdownSection.style.display = 'none';
        }
        
        // ====================================================================
        // Scroll to results for better visibility
        // ====================================================================
        // Smooth scroll to the results section
        this.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    /**
     * Display detailed tax breakdown
     * 
     * Shows the detailed breakdown of tax calculations including:
     * - Personal allowance
     * - Taxable income
     * - Tax bands with rates and amounts
     * 
     * Note: This function is currently not used in the main flow
     * but is available for future enhancement.
     * 
     * @param {object} breakdown - Tax breakdown data from calculation engine
     */
    displayTaxBreakdown(breakdown) {
        // Get DOM elements for breakdown display
        const breakdownSection = document.getElementById('taxBreakdown');
        const personalAllowanceEl = document.getElementById('personalAllowance');
        const taxableIncomeEl = document.getElementById('taxableIncome');
        const taxBandsBreakdownEl = document.getElementById('taxBandsBreakdown');
        
        // ====================================================================
        // Update personal allowance and taxable income
        // ====================================================================
        personalAllowanceEl.textContent = `£${this.formatCurrency(breakdown.personalAllowance)}`;
        taxableIncomeEl.textContent = `£${this.formatCurrency(breakdown.taxableIncome)}`;
        
        // ====================================================================
        // Clear existing tax bands
        // ====================================================================
        taxBandsBreakdownEl.innerHTML = '';
        
        // ====================================================================
        // Display tax bands breakdown
        // ====================================================================
        breakdown.taxBands.forEach(band => {
            // Only show bands that have tax > 0
            if (band.tax > 0) {
                const bandEl = document.createElement('div');
                bandEl.className = 'tax-band-item';
                bandEl.innerHTML = `
                    <div class="tax-band-name">${band.band}</div>
                    <div class="tax-band-details">
                        <span class="tax-band-rate">${(band.rate * 100).toFixed(0)}% on £${this.formatCurrency(band.taxableAmount)}</span>
                        <span class="tax-band-amount">£${this.formatCurrency(band.tax)}</span>
                    </div>
                `;
                taxBandsBreakdownEl.appendChild(bandEl);
            }
        });
        
        // ====================================================================
        // Show breakdown section
        // ====================================================================
        breakdownSection.style.display = 'block';
    }

    /**
     * Format a number as UK currency
     * 
     * Uses the Intl.NumberFormat API for proper UK currency formatting
     * with thousand separators and 2 decimal places.
     * 
     * @param {number} amount - The number to format
     * @returns {string} Formatted currency string (without £ symbol)
     * 
     * Example:
     * formatCurrency(1234.56) returns "1,234.56"
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-GB', {
            style: 'currency',
            currency: 'GBP',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount).replace('£', ''); // Remove £ since it's already in the HTML prefix
    }

    /**
     * Set the loading state of the calculate button
     * 
     * When loading, the button is disabled and shows a loading indicator.
     * When not loading, the button is re-enabled.
     * 
     * @param {boolean} isLoading - Whether the calculator is in loading state
     */
    setLoadingState(isLoading) {
        if (isLoading) {
            // Add 'loading' class for visual indicator
            this.calculateBtn.classList.add('loading');
            // Disable button to prevent multiple submissions
            this.calculateBtn.disabled = true;
        } else {
            // Remove loading class
            this.calculateBtn.classList.remove('loading');
            // Re-enable button
            this.calculateBtn.disabled = false;
        }
    }

    /**
     * Display an error message to the user
     * 
     * Creates a temporary error message at the top of the form
     * that automatically disappears after 5 seconds.
     * 
     * @param {string} message - The error message to display
     */
    showError(message) {
        // ====================================================================
        // Remove existing error messages
        // ====================================================================
        const existingError = this.form.querySelector('.form-error');
        if (existingError) {
            existingError.remove();
        }

        // ====================================================================
        // Create and show error message
        // ====================================================================
        const errorDiv = document.createElement('div');
        errorDiv.className = 'form-error';
        // Apply inline styles for error message appearance
        errorDiv.style.cssText = `
            background: #fed7d7;
            border: 1px solid #e53e3e;
            color: #c53030;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
            text-align: center;
        `;
        errorDiv.textContent = message;
        
        // Insert error message at the top of the form
        this.form.insertBefore(errorDiv, this.form.firstChild);
        
        // ====================================================================
        // Auto-remove after 5 seconds
        // ====================================================================
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.remove();
            }
        }, 5000);
    }
}

// ============================================================================
// INITIALIZATION
// ============================================================================

/**
 * Initialize the TaxCalculator when the DOM is fully loaded
 * 
 * This ensures that all DOM elements are available before
 * attempting to initialize the calculator.
 */
document.addEventListener('DOMContentLoaded', () => {
    new TaxCalculator();
});

// ============================================================================
// ADDITIONAL CSS STYLES
// ============================================================================

/**
 * Additional CSS styles for error states and animations
 * 
 * These styles are injected via JavaScript to keep the main CSS file
 * clean and focused on the primary UI styling.
 */

const additionalStyles = `
    /* Field error message styling */
    .error-message {
        color: #e53e3e !important;
        font-size: 0.85rem !important;
        margin-top: 5px !important;
        display: block !important;
    }
    
    /* Form-level error message styling */
    .form-error {
        background: #fed7d7 !important;
        border: 1px solid #e53e3e !important;
        color: #c53030 !important;
        padding: 15px !important;
        border-radius: 8px !important;
        margin-bottom: 20px !important;
        text-align: center !important;
        animation: slideDown 0.3s ease-out !important;
    }
    
    /* Slide down animation for error messages */
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;

/**
 * Inject additional styles into the document head
 * 
 * Creates a style element and appends it to the document head
 * to apply the additional CSS styles defined above.
 */
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);
