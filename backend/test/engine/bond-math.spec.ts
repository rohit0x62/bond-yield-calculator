import { CouponFrequency } from '../../src/bond/dto/bond-input.dto';
import {
  calculateCurrentYield,
  calculateYTM,
  periodsPerYear,
} from '../../src/bond/engine/bond-math';

/**
 * Recomputes the theoretical bond price from a per-period yield.
 * Used to verify YTM results via round-trip: price(ytm) ≈ marketPrice.
 */
function verifyPrice(
  faceValue: number,
  annualCouponRate: number,
  yearsToMaturity: number,
  couponFrequency: CouponFrequency,
  annualYtm: number,
): number {
  const ppy = periodsPerYear(couponFrequency);
  const n = yearsToMaturity * ppy;
  const coupon = (faceValue * annualCouponRate) / ppy;
  const r = annualYtm / ppy;
  const df = 1 + r;

  let price = 0;
  for (let t = 1; t <= n; t++) {
    price += coupon / Math.pow(df, t);
  }
  price += faceValue / Math.pow(df, n);
  return price;
}

// ── periodsPerYear ──────────────────────────────────────────

describe('periodsPerYear', () => {
  it('returns 1 for annual', () => {
    expect(periodsPerYear(CouponFrequency.ANNUAL)).toBe(1);
  });

  it('returns 2 for semi-annual', () => {
    expect(periodsPerYear(CouponFrequency.SEMI_ANNUAL)).toBe(2);
  });
});

// ── calculateCurrentYield ───────────────────────────────────

describe('calculateCurrentYield', () => {
  it('computes annual coupon / market price', () => {
    // $1000 face, 5% coupon, $950 price → 50 / 950
    const cy = calculateCurrentYield(1000, 0.05, 950);
    expect(cy).toBeCloseTo(50 / 950, 10);
  });

  it('equals coupon rate when priced at par', () => {
    const cy = calculateCurrentYield(1000, 0.06, 1000);
    expect(cy).toBeCloseTo(0.06, 10);
  });
});

// ── calculateYTM ────────────────────────────────────────────

describe('calculateYTM', () => {
  describe('par bond — YTM equals coupon rate', () => {
    it('annual coupon', () => {
      // When marketPrice = faceValue, YTM = coupon rate (mathematical identity)
      const ytm = calculateYTM({
        faceValue: 1000,
        annualCouponRate: 0.05,
        marketPrice: 1000,
        yearsToMaturity: 10,
        couponFrequency: CouponFrequency.ANNUAL,
      });
      expect(ytm).toBeCloseTo(0.05, 6);
    });

    it('semi-annual coupon', () => {
      const ytm = calculateYTM({
        faceValue: 1000,
        annualCouponRate: 0.08,
        marketPrice: 1000,
        yearsToMaturity: 20,
        couponFrequency: CouponFrequency.SEMI_ANNUAL,
      });
      expect(ytm).toBeCloseTo(0.08, 6);
    });
  });

  describe('discount bond — YTM > coupon rate', () => {
    it('annual, $1000 face, 6% coupon, $900 price, 10 years', () => {
      const params = {
        faceValue: 1000,
        annualCouponRate: 0.06,
        marketPrice: 900,
        yearsToMaturity: 10,
        couponFrequency: CouponFrequency.ANNUAL,
      };
      const ytm = calculateYTM(params);

      expect(ytm).toBeGreaterThan(0.06);

      const impliedPrice = verifyPrice(
        params.faceValue,
        params.annualCouponRate,
        params.yearsToMaturity,
        params.couponFrequency,
        ytm,
      );
      expect(impliedPrice).toBeCloseTo(params.marketPrice, 4);
    });

    it('semi-annual, $1000 face, 5% coupon, $950 price, 5 years', () => {
      const params = {
        faceValue: 1000,
        annualCouponRate: 0.05,
        marketPrice: 950,
        yearsToMaturity: 5,
        couponFrequency: CouponFrequency.SEMI_ANNUAL,
      };
      const ytm = calculateYTM(params);

      expect(ytm).toBeGreaterThan(0.05);

      const impliedPrice = verifyPrice(
        params.faceValue,
        params.annualCouponRate,
        params.yearsToMaturity,
        params.couponFrequency,
        ytm,
      );
      expect(impliedPrice).toBeCloseTo(params.marketPrice, 4);
    });
  });

  describe('premium bond — YTM < coupon rate', () => {
    it('annual, $1000 face, 8% coupon, $1100 price, 10 years', () => {
      const params = {
        faceValue: 1000,
        annualCouponRate: 0.08,
        marketPrice: 1100,
        yearsToMaturity: 10,
        couponFrequency: CouponFrequency.ANNUAL,
      };
      const ytm = calculateYTM(params);

      expect(ytm).toBeLessThan(0.08);
      expect(ytm).toBeGreaterThan(0);

      const impliedPrice = verifyPrice(
        params.faceValue,
        params.annualCouponRate,
        params.yearsToMaturity,
        params.couponFrequency,
        ytm,
      );
      expect(impliedPrice).toBeCloseTo(params.marketPrice, 4);
    });

    it('semi-annual, $5000 face, 7% coupon, $5200 price, 15 years', () => {
      const params = {
        faceValue: 5000,
        annualCouponRate: 0.07,
        marketPrice: 5200,
        yearsToMaturity: 15,
        couponFrequency: CouponFrequency.SEMI_ANNUAL,
      };
      const ytm = calculateYTM(params);

      expect(ytm).toBeLessThan(0.07);
      expect(ytm).toBeGreaterThan(0);

      const impliedPrice = verifyPrice(
        params.faceValue,
        params.annualCouponRate,
        params.yearsToMaturity,
        params.couponFrequency,
        ytm,
      );
      expect(impliedPrice).toBeCloseTo(params.marketPrice, 4);
    });
  });

  describe('zero-coupon bond — closed-form: (FV/P)^(1/n) − 1', () => {
    it('annual, $1000 face, $800 price, 5 years', () => {
      // Exact: YTM = (1000/800)^(1/5) − 1 ≈ 4.564%
      const expected = Math.pow(1000 / 800, 1 / 5) - 1;
      const ytm = calculateYTM({
        faceValue: 1000,
        annualCouponRate: 0,
        marketPrice: 800,
        yearsToMaturity: 5,
        couponFrequency: CouponFrequency.ANNUAL,
      });
      expect(ytm).toBeCloseTo(expected, 6);
    });

    it('annual, $1000 face, $600 price, 10 years (deep discount)', () => {
      // Exact: YTM = (1000/600)^(1/10) − 1 ≈ 5.241%
      const expected = Math.pow(1000 / 600, 1 / 10) - 1;
      const ytm = calculateYTM({
        faceValue: 1000,
        annualCouponRate: 0,
        marketPrice: 600,
        yearsToMaturity: 10,
        couponFrequency: CouponFrequency.ANNUAL,
      });
      expect(ytm).toBeCloseTo(expected, 6);
    });
  });

  describe('edge cases', () => {
    it('throws for market price outside solvable range', () => {
      expect(() =>
        calculateYTM({
          faceValue: 1000,
          annualCouponRate: 0.05,
          marketPrice: 1e9,
          yearsToMaturity: 5,
          couponFrequency: CouponFrequency.ANNUAL,
        }),
      ).toThrow('outside the solvable range');
    });

    it('converges within custom max iterations', () => {
      const ytm = calculateYTM(
        {
          faceValue: 1000,
          annualCouponRate: 0.05,
          marketPrice: 1000,
          yearsToMaturity: 5,
          couponFrequency: CouponFrequency.ANNUAL,
        },
        { maxIterations: 200 },
      );
      expect(ytm).toBeCloseTo(0.05, 6);
    });

    it('throws when maxIterations is too low to converge', () => {
      expect(() =>
        calculateYTM(
          {
            faceValue: 1000,
            annualCouponRate: 0.05,
            marketPrice: 950,
            yearsToMaturity: 5,
            couponFrequency: CouponFrequency.ANNUAL,
          },
          { maxIterations: 2, tolerance: 1e-15 },
        ),
      ).toThrow('did not converge');
    });
  });
});
