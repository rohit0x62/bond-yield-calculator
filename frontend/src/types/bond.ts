export enum CouponFrequency {
  ANNUAL = 1,
  SEMI_ANNUAL = 2,
}

export const SUPPORTED_CURRENCIES = ['USD', 'AED', 'INR'] as const;

export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export interface BondInput {
  faceValue: number;
  annualCouponRate: number;
  marketPrice: number;
  yearsToMaturity: number;
  couponFrequency: CouponFrequency;
  currency: SupportedCurrency;
}

export interface CashFlowRow {
  period: number;
  date: string;
  couponPayment: number;
  cumulativeInterest: number;
  remainingPrincipal: number;
}

export type PremiumDiscount = 'premium' | 'par' | 'discount';

export interface BondResult {
  currentYield: number;
  yieldToMaturity: number;
  totalInterestEarned: number;
  premiumOrDiscount: PremiumDiscount;
  cashFlowSchedule: CashFlowRow[];
  currency: SupportedCurrency;
}
