import { BadRequestException, Injectable } from '@nestjs/common';
import { BondInputDto } from './dto/bond-input.dto';
import { BondResultDto, PremiumDiscount } from './dto/bond-result.dto';
import { calculateCurrentYield, calculateYTM } from './engine/bond-math';
import { generateCashFlowSchedule } from './engine/cashflow';
import { MAX_TOTAL_PERIODS } from './constants/bond.config';

@Injectable()
export class BondService {
  calculate(input: BondInputDto): BondResultDto {
    const totalPeriods = input.yearsToMaturity * input.couponFrequency;

    if (totalPeriods > MAX_TOTAL_PERIODS) {
      throw new BadRequestException(
        `Total periods (${totalPeriods}) exceeds maximum of ${MAX_TOTAL_PERIODS}`,
      );
    }

    const couponRateDecimal = input.annualCouponRate / 100;

    let currentYield: number;
    let yieldToMaturity: number;

    try {
      currentYield = calculateCurrentYield(
        input.faceValue,
        couponRateDecimal,
        input.marketPrice,
      );

      yieldToMaturity = calculateYTM({
        faceValue: input.faceValue,
        annualCouponRate: couponRateDecimal,
        marketPrice: input.marketPrice,
        yearsToMaturity: input.yearsToMaturity,
        couponFrequency: input.couponFrequency,
      });
    } catch (err) {
      throw new BadRequestException(
        err instanceof Error ? err.message : 'Calculation failed',
      );
    }

    const cashFlowSchedule = generateCashFlowSchedule({
      faceValue: input.faceValue,
      annualCouponRate: couponRateDecimal,
      yearsToMaturity: input.yearsToMaturity,
      couponFrequency: input.couponFrequency,
    });

    const totalInterestEarned =
      cashFlowSchedule.length > 0
        ? cashFlowSchedule[cashFlowSchedule.length - 1].cumulativeInterest
        : 0;

    const premiumOrDiscount: PremiumDiscount =
      input.marketPrice > input.faceValue
        ? 'premium'
        : input.marketPrice < input.faceValue
          ? 'discount'
          : 'par';

    return {
      currentYield,
      yieldToMaturity,
      totalInterestEarned,
      premiumOrDiscount,
      cashFlowSchedule,
      currency: input.currency,
    };
  }
}
