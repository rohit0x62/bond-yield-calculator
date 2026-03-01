import type { BondResult, PremiumDiscount, SupportedCurrency } from '../types/bond';

interface ResultsCardProps {
  result: BondResult;
}

const pct = (v: number): string => (v * 100).toFixed(2) + '%';

const CURRENCY_LOCALE: Record<SupportedCurrency, string> = {
  USD: 'en-US',
  AED: 'ar-AE',
  INR: 'en-IN',
};

const formatCurrency = (value: number, currency: SupportedCurrency): string =>
  value.toLocaleString(CURRENCY_LOCALE[currency], {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const STATUS_LABEL: Record<PremiumDiscount, string> = {
  premium: 'Premium (above par)',
  par: 'Par',
  discount: 'Discount (below par)',
};

export default function ResultsCard({ result }: ResultsCardProps) {
  const fmt = (v: number) => formatCurrency(v, result.currency);

  return (
    <div className="results-card">
      <h2>Results</h2>

      <div className="results-grid">
        <div className="result-item">
          <span className="result-label">Current Yield</span>
          <span className="result-value">{pct(result.currentYield)}</span>
        </div>

        <div className="result-item">
          <span className="result-label">Yield to Maturity</span>
          <span className="result-value">{pct(result.yieldToMaturity)}</span>
        </div>

        <div className="result-item">
          <span className="result-label">Total Interest Earned</span>
          <span className="result-value">{fmt(result.totalInterestEarned)}</span>
        </div>

        <div className="result-item">
          <span className="result-label">Premium / Discount</span>
          <span className={`result-value tag-${result.premiumOrDiscount}`}>
            {STATUS_LABEL[result.premiumOrDiscount]}
          </span>
        </div>
      </div>
    </div>
  );
}
