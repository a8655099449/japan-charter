import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger'
import { MessagesService } from './messages.service.js'
import { CreateMessageDto } from './dto/message.dto.js'

@ApiTags('系统与会员消息通知')
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  @ApiOperation({ summary: '获取当前会员的消息列表' })
  @ApiQuery({ name: 'userId', required: false, description: '目标会员用户ID，缺省为当前用户' })
  getMessages(@Query('userId') userId?: string) {
    return this.messagesService.getMessages(userId || 'USR-ROOT')
  }

  @Post()
  @ApiOperation({ summary: '创建/发送一条消息' })
  createMessage(@Body() dto: CreateMessageDto) {
    return this.messagesService.createMessage(dto)
  }

  @Patch(':id/read')
  @ApiOperation({ summary: '将指定消息标记为已读' })
  async markAsRead(@Param('id') id: string) {
    return {
      success: await this.messagesService.markAsRead(id),
    }
  }

  @Post('mark-all-read')
  @ApiOperation({ summary: '将当前用户的所有消息标记为已读' })
  @ApiQuery({ name: 'userId', required: false, description: '目标会员用户ID' })
  async markAllAsRead(@Query('userId') userId?: string, @Body() body?: { userId?: string }) {
    const targetUid = userId || body?.userId || 'USR-ROOT'
    const count = await this.messagesService.markAllAsRead(targetUid)
    return {
      success: true,
      updatedCount: count,
    }
  }
}
