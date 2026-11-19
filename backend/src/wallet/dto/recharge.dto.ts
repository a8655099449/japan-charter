import { Type } from 'class-transformer'
import { IsNumber, IsString, IsNotEmpty, IsOptional, Min } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class CreateRechargeDto {
  @ApiProperty({ description: '充值本金金额 (元/CNY)', example: 5000 })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  amount: number

  @ApiProperty({ description: '赠送金金额 (元/CNY)', example: 300, required: false })
  @IsNumber()
  @IsOptional()
  bonus?: number

  @ApiProperty({ description: '充值档位ID', example: 'tier_5000', required: false })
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

  @ApiProperty({ description: '微信用户 OpenID (用于调起真实 JSAPI 支付)', required: false })
  @IsString()
  @IsOptional()
  openid?: string

  @ApiProperty({ description: '是否使用真实微信支付', required: false })
  @IsOptional()
  useRealPay?: boolean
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
  @ApiProperty({ description: '扣减金额 (元/CNY)', example: 8500 })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  amount: number

  @ApiProperty({ description: '消费用途描述', example: '东京全日包车预订 (丰田埃尔法 10小时)', required: false })
  @IsString()
  @IsOptional()
  description?: string

  @ApiProperty({ description: '服务标题 (如 包车预约 · 富士山一日游)', required: false })
  @IsString()
  @IsOptional()
  serviceTitle?: string

  @ApiProperty({ description: '业务订单号', required: false })
  @IsString()
  @IsOptional()
  bookingId?: string

  @ApiProperty({ description: '业务订单号 (别名)', required: false })
  @IsString()
  @IsOptional()
  orderNo?: string

  @ApiProperty({ description: '订单行程备注说明', required: false })
  @IsString()
  @IsOptional()
  note?: string

  @ApiProperty({ description: '扣款目标用户ID', required: false })
  @IsString()
  @IsOptional()
  userId?: string
}


export class RefundOrderDto {
  @ApiProperty({ description: '原充值订单号', example: 'RC1793277142615535' })
  @IsString()
  @IsNotEmpty()
  orderNo: string

  @ApiProperty({ description: '退款金额 (元/CNY)', example: 100 })
  @IsNumber()
  @Min(0.01)
  refundAmount: number

  @ApiProperty({ description: '退款原因描述', example: '用户行程变更协商退款', required: false })
  @IsString()
  @IsOptional()
  reason?: string

  @ApiProperty({ description: '管理员商户安全操作密码 (如 305730)', example: '305730', required: false })
  @IsString()
  @IsOptional()
  securityPassword?: string
}
