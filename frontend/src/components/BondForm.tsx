import { useState, type FormEvent } from 'react';
import {
  CouponFrequency,
  SUPPORTED_CURRENCIES,
  type BondInput,
} from '../types/bond';

interface BondFormProps {
  onSubmit: (input: BondInput) => void;
  loading: boolean;
}

const INITIAL: BondInput = {
  faceValue: 1000,
  annualCouponRate: 5,
  marketPrice: 950,
  yearsToMaturity: 5,
  couponFrequency: CouponFrequency.SEMI_ANNUAL,
  currency: 'USD',
};

export default function BondForm({ onSubmit, loading }: BondFormProps) {
  const [form, setForm] = useState<BondInput>(INITIAL);

  const set = <K extends keyof BondInput>(key: K, raw: string) => {
    const value =
      key === 'couponFrequency'
        ? Number(raw)
        : key === 'currency'
          ? raw
          : parseFloat(raw);
    setForm((prev) => ({ ...prev, [key]: value as BondInput[K] }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form className="bond-form" onSubmit={handleSubmit}>
      <h2>Bond Parameters</h2>

      <fieldset disabled={loading} className="form-grid">
        <label>
          <span>Face Value</span>
          <input
            type="number"
            value={form.faceValue}
            onChange={(e) => set('faceValue', e.target.value)}
            min={0.01}
            step="any"
            required
          />
        </label>

        <label>
          <span>Coupon Rate (%)</span>
          <input
            type="number"
            value={form.annualCouponRate}
            onChange={(e) => set('annualCouponRate', e.target.value)}
            min={0}
            max={100}
            step={0.01}
            required
          />
        </label>

        <label>
          <span>Market Price</span>
          <input
            type="number"
            value={form.marketPrice}
            onChange={(e) => set('marketPrice', e.target.value)}
            min={0.01}
            step="any"
            required
          />
        </label>

        <label>
          <span>Years to Maturity</span>
          <input
            type="number"
            value={form.yearsToMaturity}
            onChange={(e) => set('yearsToMaturity', e.target.value)}
            min={1}
            
            step={1}
            required
          />
        </label>

        <label>
          <span>Coupon Frequency</span>
          <select
            value={form.couponFrequency}
            onChange={(e) => set('couponFrequency', e.target.value)}
          >
            <option value={CouponFrequency.ANNUAL}>Annual</option>
            <option value={CouponFrequency.SEMI_ANNUAL}>Semi-Annual</option>
          </select>
        </label>

        <label>
          <span>Currency</span>
          <select
            value={form.currency}
            onChange={(e) => set('currency', e.target.value)}
          >
            {SUPPORTED_CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </fieldset>

      <button type="submit" disabled={loading}>
        {loading ? (
          <>
            <span className="spinner" aria-hidden="true" />
            Calculating…
          </>
        ) : (
          'Calculate'
        )}
      </button>
    </form>
  );
}
