import { ApiProperty } from '@nestjs/swagger';
import { SUPPORTED_CURRENCIES, type SupportedCurrency } from '../constants/bond.config';

export class CashFlowRowDto {
  @ApiProperty({ example: 1 })
  period!: number;

  @ApiProperty({ example: '2026-09-01' })
  date!: string;

  @ApiProperty({ example: 25 })
  couponPayment!: number;

  @ApiProperty({ example: 25 })
  cumulativeInterest!: number;

  @ApiProperty({ example: 1000 })
  remainingPrincipal!: number;
}

export type PremiumDiscount = 'premium' | 'par' | 'discount';

export class BondResultDto {
  @ApiProperty({ example: 0.0526, description: 'Annual coupon / market price' })
  currentYield!: number;

  @ApiProperty({ example: 0.0618, description: 'Yield to maturity (annualised)' })
  yieldToMaturity!: number;

  @ApiProperty({ example: 250, description: 'Sum of all coupon payments over the life of the bond' })
  totalInterestEarned!: number;

  @ApiProperty({ enum: ['premium', 'par', 'discount'], example: 'discount' })
  premiumOrDiscount!: PremiumDiscount;

  @ApiProperty({ type: [CashFlowRowDto], description: 'Per-period cash flow schedule' })
  cashFlowSchedule!: CashFlowRowDto[];

  @ApiProperty({ enum: SUPPORTED_CURRENCIES, example: 'USD' })
  currency!: SupportedCurrency;
}
