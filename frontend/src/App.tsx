import { useState } from 'react';
import type { BondInput, BondResult } from './types/bond';
import { calculateBond } from './api/bondApi';
import BondForm from './components/BondForm';
import ResultsCard from './components/ResultsCard';
import CashflowTable from './components/CashflowTable';
import './App.css';

export default function App() {
  const [result, setResult] = useState<BondResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (input: BondInput) => {
    setLoading(true);
    setError(null);
    try {
      const data = await calculateBond(input);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header>
        <h1>Bond Yield Calculator</h1>
      </header>

      <main>
        <BondForm onSubmit={handleSubmit} loading={loading} />

        {error && (
          <div className="error-banner">
            <span>{error}</span>
            <button className="error-dismiss" onClick={() => setError(null)} aria-label="Dismiss">
              &times;
            </button>
          </div>
        )}

        {result && (
          <>
            <ResultsCard result={result} />
            <CashflowTable rows={result.cashFlowSchedule} currency={result.currency} />
          </>
        )}
      </main>
    </div>
  );
}
