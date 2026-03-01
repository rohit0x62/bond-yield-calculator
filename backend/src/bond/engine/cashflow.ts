import { CouponFrequency } from '../dto/bond-input.dto';
import { CashFlowRowDto } from '../dto/bond-result.dto';
import { periodsPerYear } from './bond-math';
import { MAX_TOTAL_PERIODS } from '../constants/bond.config';

interface CashFlowParams {
  faceValue: number;
  annualCouponRate: number;
  yearsToMaturity: number;
  couponFrequency: CouponFrequency;
  settlementDate?: Date;
}

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function generateCashFlowSchedule(params: CashFlowParams): CashFlowRowDto[] {
  const {
    faceValue,
    annualCouponRate,
    yearsToMaturity,
    couponFrequency,
    settlementDate = new Date(),
  } = params;

  const ppy = periodsPerYear(couponFrequency);
  const totalPeriods = yearsToMaturity * ppy;

  if (totalPeriods > MAX_TOTAL_PERIODS) {
    throw new Error(
      `Cash flow schedule rejected: ${totalPeriods} periods exceeds limit of ${MAX_TOTAL_PERIODS}`,
    );
  }

  const monthsPerPeriod = 12 / ppy;
  const couponPerPeriod = (faceValue * annualCouponRate) / ppy;

  const schedule: CashFlowRowDto[] = [];
  let cumulativeInterest = 0;

  for (let t = 1; t <= totalPeriods; t++) {
    cumulativeInterest += couponPerPeriod;
    const isLastPeriod = t === totalPeriods;

    schedule.push({
      period: t,
      date: formatDate(addMonths(settlementDate, t * monthsPerPeriod)),
      couponPayment: couponPerPeriod,
      cumulativeInterest,
      remainingPrincipal: isLastPeriod ? 0 : faceValue,
    });
  }

  return schedule;
}
