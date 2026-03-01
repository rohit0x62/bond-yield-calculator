import { IsEnum, IsIn, IsInt, IsNumber, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import {
  COUPON_RATE_MIN,
  COUPON_RATE_MAX,
  FACE_VALUE_MIN,
  FACE_VALUE_MAX,
  MARKET_PRICE_MIN,
  MARKET_PRICE_MAX,
  YEARS_TO_MATURITY_MIN,
  YEARS_TO_MATURITY_MAX,
  SUPPORTED_CURRENCIES,
  type SupportedCurrency,
} from '../constants/bond.config';

export enum CouponFrequency {
  ANNUAL = 1,
  SEMI_ANNUAL = 2,
}

export class BondInputDto {
  @ApiProperty({ example: 1000, description: `Par / face value (${FACE_VALUE_MIN}–${FACE_VALUE_MAX})` })
  @IsNumber({}, { message: 'faceValue must be a number' })
  @Min(FACE_VALUE_MIN, { message: `faceValue must be >= ${FACE_VALUE_MIN}` })
  @Max(FACE_VALUE_MAX, { message: `faceValue must be <= ${FACE_VALUE_MAX}` })
  @Type(() => Number)
  faceValue!: number;

  @ApiProperty({
    example: 5,
    description: `Annual coupon rate as a percentage (${COUPON_RATE_MIN}–${COUPON_RATE_MAX})`,
  })
  @IsNumber({}, { message: 'annualCouponRate must be a number' })
  @Min(COUPON_RATE_MIN, { message: `annualCouponRate must be >= ${COUPON_RATE_MIN}` })
  @Max(COUPON_RATE_MAX, { message: `annualCouponRate must be <= ${COUPON_RATE_MAX}` })
  @Type(() => Number)
  annualCouponRate!: number;

  @ApiProperty({ example: 950, description: `Current market price (${MARKET_PRICE_MIN}–${MARKET_PRICE_MAX})` })
  @IsNumber({}, { message: 'marketPrice must be a number' })
  @Min(MARKET_PRICE_MIN, { message: `marketPrice must be >= ${MARKET_PRICE_MIN}` })
  @Max(MARKET_PRICE_MAX, { message: `marketPrice must be <= ${MARKET_PRICE_MAX}` })
  @Type(() => Number)
  marketPrice!: number;

  @ApiProperty({ example: 5, description: `Whole years until maturity (${YEARS_TO_MATURITY_MIN}–${YEARS_TO_MATURITY_MAX})` })
  @IsInt({ message: 'yearsToMaturity must be a whole number' })
  @Min(YEARS_TO_MATURITY_MIN, { message: `yearsToMaturity must be >= ${YEARS_TO_MATURITY_MIN}` })
  @Max(YEARS_TO_MATURITY_MAX, { message: `yearsToMaturity must be <= ${YEARS_TO_MATURITY_MAX}` })
  @Type(() => Number)
  yearsToMaturity!: number;

  @ApiProperty({
    enum: CouponFrequency,
    example: CouponFrequency.SEMI_ANNUAL,
    description: '1 = annual, 2 = semi-annual',
  })
  @IsEnum(CouponFrequency, { message: 'couponFrequency must be 1 (annual) or 2 (semi-annual)' })
  @Type(() => Number)
  couponFrequency!: CouponFrequency;

  @ApiProperty({
    enum: SUPPORTED_CURRENCIES,
    example: 'USD',
    description: `Display currency: ${SUPPORTED_CURRENCIES.join(', ')}`,
  })
  @IsIn([...SUPPORTED_CURRENCIES], {
    message: `currency must be one of: ${SUPPORTED_CURRENCIES.join(', ')}`,
  })
  currency!: SupportedCurrency;
}
