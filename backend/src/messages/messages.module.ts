import { Module, Global } from '@nestjs/common'
import { MessagesService } from './messages.service.js'
import { MessagesController } from './messages.controller.js'

@Global()
@Module({
  controllers: [MessagesController],
  providers: [MessagesService],
  exports: [MessagesService],
})
export class MessagesModule {}
