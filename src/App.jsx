import { useMemo, useState } from 'react';

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function calculateEMI(principal, annualRate, months) {
  const monthlyRate = annualRate / 12 / 100;

  // At 0% interest, the principal is divided equally across all months.
  if (monthlyRate === 0) return principal / months;

  const factor = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * factor) / (factor - 1);
}

export default function App() {
  const [amount, setAmount] = useState('500000');
  const [rate, setRate] = useState('10');
  const [tenure, setTenure] = useState('5');
  const result = useMemo(() => {
    const principal = Number(amount);
    const annualRate = Number(rate);
    const years = Number(tenure);
    const nextErrors = {};

    if (amount.trim() === '' || !Number.isFinite(principal) || principal <= 0) {
      nextErrors.amount = 'Enter a loan amount greater than 0.';
    } else if (principal > 1000000000) {
      nextErrors.amount = 'Loan amount must not exceed ₹100 crore.';
    }

    if (rate.trim() === '' || !Number.isFinite(annualRate) || annualRate < 0) {
      nextErrors.rate = 'Enter a valid interest rate (0 or more).';
    } else if (annualRate > 100) {
      nextErrors.rate = 'Interest rate must not exceed 100%.';
    }

    if (tenure.trim() === '' || !Number.isInteger(years) || years <= 0) {
      nextErrors.tenure = 'Enter tenure as a whole number of years.';
    } else if (years > 40) {
      nextErrors.tenure = 'Tenure must not exceed 40 years.';
    }

    if (Object.keys(nextErrors).length > 0) return { errors: nextErrors };

    const months = years * 12;
    const emi = calculateEMI(principal, annualRate, months);
    const totalPayment = emi * months;
    return {
      emi,
      totalInterest: totalPayment - principal,
      totalPayment,
      months,
      errors: {},
    };
  }, [amount, rate, tenure]);

  const errors = result?.errors ?? {};
  const update = (setter) => (event) => setter(event.target.value);

  return (
    <main className="page">
      <section className="calculator" aria-labelledby="page-title">
        <div className="intro">
          <span className="eyebrow">SMART FINANCE TOOL</span>
          <h1 id="page-title">Loan EMI Calculator</h1>
          <p>Estimate your monthly payment, total interest and total repayment.</p>
        </div>

        <div className="content">
          <form className="form" onSubmit={(event) => event.preventDefault()} noValidate>
            <div className="field">
              <label htmlFor="amount">Loan amount (₹)</label>
              <input id="amount" type="number" min="1" max="1000000000"
                step="1000" value={amount} onChange={update(setAmount)}
                aria-invalid={Boolean(errors.amount)} aria-describedby="amount-error" />
              {errors.amount && <small className="error" id="amount-error">{errors.amount}</small>}
            </div>

            <div className="field">
              <label htmlFor="rate">Annual interest rate (%)</label>
              <input id="rate" type="number" min="0" max="100" step="0.1"
                value={rate} onChange={update(setRate)}
                aria-invalid={Boolean(errors.rate)} aria-describedby="rate-error" />
              {errors.rate && <small className="error" id="rate-error">{errors.rate}</small>}
            </div>

            <div className="field">
              <label htmlFor="tenure">Loan tenure (years)</label>
              <input id="tenure" type="number" min="1" max="40" step="1"
                value={tenure} onChange={update(setTenure)}
                aria-invalid={Boolean(errors.tenure)} aria-describedby="tenure-error" />
              {errors.tenure && <small className="error" id="tenure-error">{errors.tenure}</small>}
            </div>

            <p className="hint">Enter tenure in whole years. A 0% interest rate is supported.</p>
          </form>

          <section className="results" aria-live="polite" aria-label="EMI calculation results">
            <span className="result-label">YOUR MONTHLY EMI</span>
            {result && !Object.keys(errors).length ? (
              <>
                <strong className="emi">{currency.format(result.emi)}</strong>
                <div className="result-row">
                  <span>Total interest</span><strong>{currency.format(result.totalInterest)}</strong>
                </div>
                <div className="result-row">
                  <span>Total repayment</span><strong>{currency.format(result.totalPayment)}</strong>
                </div>
                <div className="result-row">
                  <span>Number of payments</span><strong>{result.months} months</strong>
                </div>
                <div className="bar" role="img"
                  aria-label={`Principal ${Math.round(Number(amount) / result.totalPayment * 100)} percent, interest ${Math.round(result.totalInterest / result.totalPayment * 100)} percent`}>
                  <span className="principal-part" style={{ width: `${Number(amount) / result.totalPayment * 100}%` }} />
                  <span className="interest-part" />
                </div>
                <div className="legend">
                  <span><i className="dot principal-dot" /> Principal</span>
                  <span><i className="dot interest-dot" /> Interest</span>
                </div>
              </>
            ) : (
              <div className="invalid">Please correct the inputs to see your EMI estimate.</div>
            )}
          </section>
        </div>
        <footer>Estimate only. Actual EMI may vary based on lender terms, fees and payment dates.</footer>
      </section>
    </main>
  );
}
