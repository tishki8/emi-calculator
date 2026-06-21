import React, { useState, useMemo } from 'react';
import { calculateEMI, generateAmortization, formatCurrency, formatCompact } from './emiUtils.js';
import DonutChart from './DonutChart.jsx';

/* ─── Icons (inline SVGs) ─── */
const IconRupee = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="6" y1="4" x2="18" y2="4" /><line x1="6" y1="8" x2="18" y2="8" />
    <path d="M6 12h6a4 4 0 0 0 0-8H8" /><path d="M6 20l6-8" />
  </svg>
);

const IconPercent = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="5" x2="5" y2="19" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" />
  </svg>
);

const IconCalendar = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const IconArrowRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
  </svg>
);

const IconHeart = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);


/* ─── Validation ─── */
function validate(loanAmount, rate, tenure) {
  const errors = {};
  if (loanAmount === '' || loanAmount === undefined) {
    errors.loanAmount = 'Enter a loan amount';
  } else if (Number(loanAmount) <= 0) {
    errors.loanAmount = 'Must be greater than zero';
  } else if (Number(loanAmount) > 1_000_000_000) {
    errors.loanAmount = 'Amount seems too large';
  }

  if (rate === '' || rate === undefined) {
    errors.rate = 'Enter an interest rate';
  } else if (Number(rate) <= 0) {
    errors.rate = 'Must be greater than zero';
  } else if (Number(rate) > 50) {
    errors.rate = 'Rate cannot exceed 50%';
  }

  if (tenure === '' || tenure === undefined) {
    errors.tenure = 'Enter loan tenure';
  } else if (Number(tenure) <= 0) {
    errors.tenure = 'Must be greater than zero';
  } else if (Number(tenure) > 600) {
    errors.tenure = 'Tenure seems too long';
  }

  return errors;
}


/* ─── Main App ─── */
export default function App() {
  // ── State ──
  const [loanAmount, setLoanAmount] = useState('1000000');
  const [rate, setRate] = useState('8.5');
  const [tenure, setTenure] = useState('20');
  const [tenureUnit, setTenureUnit] = useState('years'); // 'years' | 'months'
  const [showSchedule, setShowSchedule] = useState(false);

  // ── Derived ──
  const tenureMonths = tenureUnit === 'years'
    ? Math.round(Number(tenure) * 12)
    : Math.round(Number(tenure));

  const errors = validate(loanAmount, rate, tenure);
  const hasErrors = Object.keys(errors).length > 0;

  const emiResult = useMemo(() => {
    if (hasErrors) return null;
    return calculateEMI(Number(loanAmount), Number(rate), tenureMonths);
  }, [loanAmount, rate, tenureMonths, hasErrors]);

  const schedule = useMemo(() => {
    if (!emiResult || !showSchedule) return [];
    return generateAmortization(Number(loanAmount), Number(rate), tenureMonths);
  }, [loanAmount, rate, tenureMonths, emiResult, showSchedule]);

  // ── Handlers ──
  const handleNumericInput = (setter) => (e) => {
    const val = e.target.value;
    // Allow empty, digits, and single decimal point
    if (val === '' || /^\d*\.?\d*$/.test(val)) {
      setter(val);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Background glow */}
      <div className="header-glow" />

      {/* ── Header ── */}
      <header className="relative z-10 pt-10 pb-6 px-4 text-center">
        <div className="animate-in">
          <p className="text-sm font-medium tracking-widest uppercase mb-2" style={{ color: 'oklch(0.65 0.17 250)' }}>
            Financial Tool
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-[oklch(0.75_0.15_250)] via-[oklch(0.85_0.10_270)] to-[oklch(0.80_0.12_290)] bg-clip-text text-transparent">
            EMI Calculator
          </h1>
          <p className="mt-3 text-[oklch(0.55_0.01_260)] max-w-md mx-auto text-sm leading-relaxed">
            Plan your loan repayment — see your monthly EMI, total interest, and a full amortization breakdown.
          </p>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* ─ Input Panel ─ */}
          <section className="lg:col-span-2 glass-card p-6 sm:p-8 animate-in" style={{ animationDelay: '0.1s' }}>
            <h2 className="text-lg font-semibold mb-6 text-[oklch(0.85_0.01_260)]">
              Loan Details
            </h2>

            {/* Loan Amount */}
            <div className="mb-5">
              <label className="flex items-center gap-2 text-sm font-medium text-[oklch(0.65_0.01_260)] mb-2" htmlFor="loanAmount">
                <IconRupee /> Loan Amount (₹)
              </label>
              <input
                id="loanAmount"
                type="text"
                inputMode="decimal"
                className={`input-field ${errors.loanAmount ? 'error' : ''}`}
                placeholder="e.g. 10,00,000"
                value={loanAmount}
                onChange={handleNumericInput(setLoanAmount)}
              />
              {errors.loanAmount && <p className="error-text">{errors.loanAmount}</p>}
            </div>

            {/* Interest Rate */}
            <div className="mb-5">
              <label className="flex items-center gap-2 text-sm font-medium text-[oklch(0.65_0.01_260)] mb-2" htmlFor="rate">
                <IconPercent /> Annual Interest Rate (%)
              </label>
              <input
                id="rate"
                type="text"
                inputMode="decimal"
                className={`input-field ${errors.rate ? 'error' : ''}`}
                placeholder="e.g. 8.5"
                value={rate}
                onChange={handleNumericInput(setRate)}
              />
              {errors.rate && <p className="error-text">{errors.rate}</p>}
            </div>

            {/* Loan Tenure */}
            <div className="mb-6">
              <label className="flex items-center gap-2 text-sm font-medium text-[oklch(0.65_0.01_260)] mb-2" htmlFor="tenure">
                <IconCalendar /> Loan Tenure
              </label>
              <div className="flex gap-3 items-start">
                <div className="flex-1">
                  <input
                    id="tenure"
                    type="text"
                    inputMode="decimal"
                    className={`input-field ${errors.tenure ? 'error' : ''}`}
                    placeholder={tenureUnit === 'years' ? 'e.g. 20' : 'e.g. 240'}
                    value={tenure}
                    onChange={handleNumericInput(setTenure)}
                  />
                  {errors.tenure && <p className="error-text">{errors.tenure}</p>}
                </div>
                <div className="toggle-group mt-0.5">
                  <button
                    className={`toggle-btn ${tenureUnit === 'years' ? 'active' : ''}`}
                    onClick={() => setTenureUnit('years')}
                    type="button"
                  >
                    Years
                  </button>
                  <button
                    className={`toggle-btn ${tenureUnit === 'months' ? 'active' : ''}`}
                    onClick={() => setTenureUnit('months')}
                    type="button"
                  >
                    Months
                  </button>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <a
              href="https://digitalheroesco.com"
              target="_blank"
              rel="noopener noreferrer"
              className="cta-btn w-full justify-center mt-2"
            >
              Built for Digital Heroes <IconArrowRight />
            </a>
          </section>

          {/* ─ Results Panel ─ */}
          <section className="lg:col-span-3 flex flex-col gap-6 animate-in" style={{ animationDelay: '0.2s' }}>

            {/* Stat Cards */}
            {emiResult ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Monthly EMI */}
                  <div className="stat-card p-5 text-center">
                    <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'oklch(0.60 0.17 250)' }}>
                      Monthly EMI
                    </p>
                    <p className="text-2xl font-bold text-white">
                      {formatCurrency(emiResult.emi)}
                    </p>
                  </div>

                  {/* Total Interest */}
                  <div className="stat-card p-5 text-center">
                    <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'oklch(0.70 0.20 25)' }}>
                      Total Interest
                    </p>
                    <p className="text-2xl font-bold text-white">
                      {formatCurrency(emiResult.totalInterest)}
                    </p>
                  </div>

                  {/* Total Payment */}
                  <div className="stat-card p-5 text-center">
                    <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'oklch(0.75 0.15 160)' }}>
                      Total Payment
                    </p>
                    <p className="text-2xl font-bold text-white">
                      {formatCurrency(emiResult.totalAmount)}
                    </p>
                  </div>
                </div>

                {/* Donut Chart */}
                <div className="glass-card p-6 flex flex-col items-center">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-[oklch(0.6_0.01_260)] mb-4">
                    Principal vs Interest Breakdown
                  </h3>
                  <DonutChart principal={emiResult.principal} interest={emiResult.totalInterest} />
                  <div className="mt-4 flex gap-8 text-sm">
                    <div className="text-center">
                      <p className="text-[oklch(0.55_0.01_260)] text-xs mb-0.5">Principal</p>
                      <p className="font-semibold text-white">{formatCurrency(emiResult.principal)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[oklch(0.55_0.01_260)] text-xs mb-0.5">Interest</p>
                      <p className="font-semibold text-white">{formatCurrency(emiResult.totalInterest)}</p>
                    </div>
                  </div>
                </div>

                {/* Amortization Toggle */}
                <div className="glass-card p-6">
                  <button
                    className="w-full flex items-center justify-between text-left"
                    onClick={() => setShowSchedule(!showSchedule)}
                    type="button"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit' }}
                  >
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-[oklch(0.6_0.01_260)]">
                      Amortization Schedule
                    </h3>
                    <svg
                      width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="oklch(0.55 0.01 260)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                      style={{ transition: 'transform 0.3s ease', transform: showSchedule ? 'rotate(180deg)' : 'rotate(0)' }}
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>

                  {showSchedule && schedule.length > 0 && (
                    <div className="amort-table-wrap mt-4">
                      <table className="amort-table">
                        <thead>
                          <tr>
                            <th>Month</th>
                            <th>EMI</th>
                            <th>Principal</th>
                            <th>Interest</th>
                            <th>Balance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {schedule.map((row) => (
                            <tr key={row.month}>
                              <td>{row.month}</td>
                              <td>{formatCompact(row.emi)}</td>
                              <td>{formatCompact(row.principal)}</td>
                              <td>{formatCompact(row.interest)}</td>
                              <td>{formatCompact(row.balance)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Empty state */
              <div className="glass-card p-10 flex flex-col items-center justify-center text-center flex-1">
                <div className="w-16 h-16 rounded-2xl mb-4 flex items-center justify-center" style={{ background: 'oklch(0.22 0.03 260)' }}>
                  <IconRupee />
                </div>
                <p className="text-[oklch(0.55_0.01_260)] text-sm max-w-xs">
                  Enter valid loan details on the left to see your EMI breakdown, charts, and full amortization schedule.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="relative z-10 py-6 px-4 text-center border-t border-[oklch(1_0_0_/_0.05)]">
        <p className="text-sm text-[oklch(0.45_0.01_260)] flex items-center justify-center gap-1.5 flex-wrap">
          Built with <span className="text-[oklch(0.65_0.20_15)]"><IconHeart /></span> by
          <span className="font-semibold text-[oklch(0.65_0.01_260)]">Tishya Kirtane</span>
          —
          <a href="mailto:tishyakirtane8@gmail.com" className="underline underline-offset-2 hover:text-[oklch(0.70_0.15_250)] transition-colors">
            tishyakirtane8@gmail.com
          </a>
        </p>
      </footer>
    </div>
  );
}
