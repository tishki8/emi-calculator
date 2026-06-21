/**
 * EMI Calculation Utilities
 *
 * EMI = [P × R × (1+R)^N] / [(1+R)^N − 1]
 *   P = principal loan amount
 *   R = monthly interest rate  (annual rate / 12 / 100)
 *   N = number of monthly installments
 */

/**
 * Calculate EMI and related values.
 * Returns null if inputs are invalid.
 */
export function calculateEMI(principal, annualRate, tenureMonths) {
  if (!principal || !annualRate || !tenureMonths) return null;
  if (principal <= 0 || annualRate <= 0 || tenureMonths <= 0) return null;

  const R = annualRate / 12 / 100; // monthly interest rate
  const N = tenureMonths;
  const P = principal;

  const compoundFactor = Math.pow(1 + R, N);
  const emi = (P * R * compoundFactor) / (compoundFactor - 1);

  const totalAmount = emi * N;
  const totalInterest = totalAmount - P;

  return {
    emi: Math.round(emi * 100) / 100,
    totalAmount: Math.round(totalAmount * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
    principal: P,
  };
}

/**
 * Generate month-by-month amortization schedule.
 */
export function generateAmortization(principal, annualRate, tenureMonths) {
  const result = calculateEMI(principal, annualRate, tenureMonths);
  if (!result) return [];

  const R = annualRate / 12 / 100;
  const emi = result.emi;
  let balance = principal;
  const schedule = [];

  for (let month = 1; month <= tenureMonths; month++) {
    const interestPart = balance * R;
    const principalPart = emi - interestPart;
    balance = balance - principalPart;

    schedule.push({
      month,
      emi: Math.round(emi * 100) / 100,
      principal: Math.round(principalPart * 100) / 100,
      interest: Math.round(interestPart * 100) / 100,
      balance: Math.max(0, Math.round(balance * 100) / 100),
    });
  }

  return schedule;
}

/**
 * Format a number as Indian Rupee currency.
 */
export function formatCurrency(num) {
  if (num === null || num === undefined || isNaN(num)) return '₹0';
  return '₹' + Number(num).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

/**
 * Shorter format for large numbers (used in table cells).
 */
export function formatCompact(num) {
  if (num === null || num === undefined || isNaN(num)) return '₹0';
  return '₹' + Number(num).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
