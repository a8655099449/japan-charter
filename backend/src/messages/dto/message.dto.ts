import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import type { MessageType } from '../entities/message.entity.js'

export class CreateMessageDto {
  @ApiProperty({ description: '归属会员用户ID' })
  userId: string

  @ApiProperty({ enum: ['register', 'recharge', 'refund', 'order'], description: '消息类型' })
  type: string

  @ApiProperty({ description: '消息标题' })
  title: string

  @ApiProperty({ description: '消息正文内容' })
  content: string

  @ApiPropertyOptional({ description: '涉及金额 (元)' })
  amount?: number

  @ApiPropertyOptional({ description: '关联订单号' })
  orderNo?: string
}

export class MarkReadDto {
  @ApiPropertyOptional({ description: '用户ID' })
  userId?: string
}
