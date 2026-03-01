import { CouponFrequency } from '../dto/bond-input.dto';
import { YTM_MAX_ITERATIONS, YTM_TOLERANCE } from '../constants/bond.config';

interface YtmParams {
  faceValue: number;
  annualCouponRate: number;
  marketPrice: number;
  yearsToMaturity: number;
  couponFrequency: CouponFrequency;
}

interface BisectionOptions {
  tolerance: number;
  maxIterations: number;
}

const DEFAULT_BISECTION_OPTIONS: BisectionOptions = {
  tolerance: YTM_TOLERANCE,
  maxIterations: YTM_MAX_ITERATIONS,
};

export function periodsPerYear(frequency: CouponFrequency): number {
  return frequency;
}

/**
 * Computes the theoretical bond price given a per-period yield.
 *
 *   P = Σ [C / (1 + r)^t]  +  FV / (1 + r)^n
 *       t=1..n
 */
function bondPrice(
  yieldPerPeriod: number,
  couponPerPeriod: number,
  faceValue: number,
  totalPeriods: number,
): number {
  let price = 0;
  const df = 1 + yieldPerPeriod;

  for (let t = 1; t <= totalPeriods; t++) {
    price += couponPerPeriod / Math.pow(df, t);
  }

  price += faceValue / Math.pow(df, totalPeriods);
  return price;
}

/**
 * Yield to Maturity via the Bisection Method.
 *
 * Finds the per-period rate r such that bondPrice(r) = marketPrice,
 * then converts to an annualised yield (per-period rate × periods per year).
 *
 * @returns annualised YTM as a decimal (e.g. 0.065 for 6.5 %)
 * @throws  if the method does not converge within maxIterations
 */
export function calculateYTM(
  params: YtmParams,
  options: Partial<BisectionOptions> = {},
): number {
  const merged = { ...DEFAULT_BISECTION_OPTIONS, ...options };

  const tolerance = Math.max(merged.tolerance, YTM_TOLERANCE);
  const maxIterations = Math.min(merged.maxIterations, YTM_MAX_ITERATIONS);

  const ppy = periodsPerYear(params.couponFrequency);
  const totalPeriods = params.yearsToMaturity * ppy;
  const couponPerPeriod = (params.faceValue * params.annualCouponRate) / ppy;

  const f = (r: number): number =>
    bondPrice(r, couponPerPeriod, params.faceValue, totalPeriods) -
    params.marketPrice;

  let lower = -0.5;
  let upper = 10.0;

  if (f(lower) < 0 || f(upper) > 0) {
    throw new Error(
      'YTM bisection failed: market price is outside the solvable range',
    );
  }

  for (let i = 0; i < maxIterations; i++) {
    const mid = (lower + upper) / 2;
    const fMid = f(mid);

    if (Math.abs(fMid) < tolerance) {
      return mid * ppy;
    }

    if (fMid > 0) {
      lower = mid;
    } else {
      upper = mid;
    }
  }

  throw new Error(
    `YTM bisection did not converge after ${maxIterations} iterations (tolerance: ${tolerance})`,
  );
}

/**
 * Current Yield = Annual Coupon Payment / Market Price
 *
 * @returns current yield as a decimal
 */
export function calculateCurrentYield(
  faceValue: number,
  annualCouponRate: number,
  marketPrice: number,
): number {
  const annualCoupon = faceValue * annualCouponRate;
  return annualCoupon / marketPrice;
}
