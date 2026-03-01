export const COUPON_RATE_MIN = 0;
export const COUPON_RATE_MAX = 100;

export const FACE_VALUE_MIN = 1;
export const FACE_VALUE_MAX = 1_000_000_000;

export const MARKET_PRICE_MIN = 1;
export const MARKET_PRICE_MAX = 1_000_000_000;

export const YEARS_TO_MATURITY_MIN = 1;
export const YEARS_TO_MATURITY_MAX = 100;

export const MAX_TOTAL_PERIODS = 1000;

export const YTM_MAX_ITERATIONS = 1000;
export const YTM_TOLERANCE = 1e-6;

export const SUPPORTED_CURRENCIES = ['USD', 'AED', 'INR'] as const;

export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];
