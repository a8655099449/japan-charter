import { IsNumber, IsString, IsNotEmpty, IsOptional, Min } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class CreateRechargeDto {
  @ApiProperty({ description: '充值本金金额 (元/CNY)', example: 500000 })
  @IsNumber()
  @Min(1)
  amount: number

  @ApiProperty({ description: '赠送金金额 (元/CNY)', example: 30000, required: false })
  @IsNumber()
  @IsOptional()
  bonus?: number

  @ApiProperty({ description: '充值档位ID', example: 'tier_50w', required: false })
  @IsString()
  @IsOptional()
  tierId?: string

  @ApiProperty({ description: '支付方式', example: 'wechat_pay', default: 'wechat_pay', required: false })
  @IsString()
  @IsOptional()
  paymentMethod?: 'wechat_pay' | 'balance' | 'alipay' | 'card'

  @ApiProperty({ description: '目标用户ID (不传则默认当前操作账号)', required: false })
  @IsString()
  @IsOptional()
  userId?: string
}

export class MockPayDto {
  @ApiProperty({ description: '充值订单号', example: 'RC202610190001' })
  @IsString()
  @IsNotEmpty()
  orderNo: string

  @ApiProperty({ description: '模拟结果: success | failed', default: 'success' })
  @IsString()
  @IsOptional()
  result?: 'success' | 'failed'
}

export class DeductWalletDto {
  @ApiProperty({ description: '扣减金额 (元/CNY)', example: 85000 })
  @IsNumber()
  @Min(1)
  amount: number

  @ApiProperty({ description: '消费用途描述', example: '东京全日包车预订 (丰田埃尔法 10小时)' })
  @IsString()
  @IsNotEmpty()
  description: string

  @ApiProperty({ description: '业务订单号', required: false })
  @IsString()
  @IsOptional()
  bookingId?: string

  @ApiProperty({ description: '扣款目标用户ID', required: false })
  @IsString()
  @IsOptional()
  userId?: string
}
