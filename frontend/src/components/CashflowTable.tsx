import type { CashFlowRow, SupportedCurrency } from '../types/bond';

interface CashflowTableProps {
  rows: CashFlowRow[];
  currency: SupportedCurrency;
}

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

export default function CashflowTable({ rows, currency }: CashflowTableProps) {
  if (rows.length === 0) return null;

  const fmt = (v: number) => formatCurrency(v, currency);

  return (
    <div className="cashflow-table-wrapper">
      <h2>Cash Flow Schedule</h2>

      <table className="cashflow-table">
        <thead>
          <tr>
            <th>Period</th>
            <th>Payment Date</th>
            <th>Coupon Payment</th>
            <th>Cumulative Interest</th>
            <th>Remaining Principal</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.period}>
              <td>{row.period}</td>
              <td>{row.date}</td>
              <td>{fmt(row.couponPayment)}</td>
              <td>{fmt(row.cumulativeInterest)}</td>
              <td>{fmt(row.remainingPrincipal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
