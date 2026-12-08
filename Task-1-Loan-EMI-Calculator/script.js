
"use strict";

// 1. Get HTML elements
const emiForm = document.getElementById("emi-form");
const principalInput = document.getElementById("principal");
const interestInput = document.getElementById("interest");
const tenureInput = document.getElementById("tenure");

const resultSection = document.getElementById("result-section");
const errorMessage = document.getElementById("error-message");

const monthlyEmiElement = document.getElementById("monthly-emi");
const principalResult = document.getElementById("principal-result");
const interestResult = document.getElementById("interest-result");
const totalPaymentElement = document.getElementById("total-payment");
const chartTotalElement = document.getElementById("chart-total");
// 2. Currency formatting
const currencyFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

// 3. EMI calculation function
function calculateEMI(principal, annualRate, months) {

    // Convert annual interest rate into monthly decimal rate
    const monthlyRate = annualRate / (12 * 100);

    // Handle zero interest rate separately
    if (monthlyRate === 0) {
        return principal / months;
    }

    // Apply the standard EMI formula
    const power = Math.pow(1 + monthlyRate, months);

    const emi =
        (principal * monthlyRate * power) / (power - 1);

    return emi;
}

// 4. Handle form submission
emiForm.addEventListener("submit", function (event) {

    // Prevent page refresh
    event.preventDefault();

    // Read user inputs
    const principal = Number(principalInput.value);
    const annualRate = Number(interestInput.value);
    const years = Number(tenureInput.value);

    // Clear previous error
    errorMessage.textContent = "";
    resultSection.hidden = true;

    // Validate input values
    if (
        principalInput.value.trim() === "" ||
        interestInput.value.trim() === "" ||
        tenureInput.value.trim() === ""
    ) {
        errorMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (!Number.isFinite(principal) || principal <= 0) {
        errorMessage.textContent =
            "Please enter a valid loan amount greater than zero.";
        return;
    }

    if (!Number.isFinite(annualRate) || annualRate < 0) {
        errorMessage.textContent =
            "Interest rate cannot be negative.";
        return;
    }

    if (!Number.isFinite(years) || years <= 0) {
        errorMessage.textContent =
            "Loan tenure must be greater than zero.";
        return;
    }

    // Convert years into months
    const months = years * 12;

    if (!Number.isSafeInteger(months)) {
        errorMessage.textContent =
            "Please enter a tenure that converts into a whole number of months (e.g. 1, 1.5 or 2 years).";
        return;
    }

    // Calculate EMI
    const emi = calculateEMI(principal, annualRate, months);

    // Check calculation result
    if (!Number.isFinite(emi) || emi <= 0) {
        errorMessage.textContent =
            "Unable to calculate EMI. Please check your inputs.";
        return;
    }

    // Calculate total repayment and interest
    const totalPayment = emi * months;
    const totalInterest = totalPayment - principal;

    // Display formatted results
    monthlyEmiElement.textContent =
        currencyFormatter.format(emi);

    principalResult.textContent =
        currencyFormatter.format(principal);

    interestResult.textContent =
        currencyFormatter.format(totalInterest);

    totalPaymentElement.textContent =
        currencyFormatter.format(totalPayment);
chartTotalElement.textContent =
    currencyFormatter.format(totalPayment);

    // Show result section
    resultSection.hidden = false;
});
