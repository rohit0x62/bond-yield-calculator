import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BondInputDto } from './dto/bond-input.dto';
import { BondResultDto } from './dto/bond-result.dto';
import { BondService } from './bond.service';

@ApiTags('Bond')
@Controller('bond')
export class BondController {
  constructor(private readonly bondService: BondService) {}

  @Post('calculate')
  @ApiOperation({ summary: 'Calculate bond yields and cash flow schedule' })
  @ApiBody({ type: BondInputDto })
  @ApiResponse({ status: 200, description: 'Bond calculation result', type: BondResultDto })
  @ApiResponse({ status: 400, description: 'Validation error' })
  calculate(@Body() input: BondInputDto): BondResultDto {
    return this.bondService.calculate(input);
  }
}
