import { Module, Global } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { MessagesService } from './messages.service.js'
import { MessagesController } from './messages.controller.js'
import { MessageEntity } from './entities/message.entity.js'

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([MessageEntity])],
  controllers: [MessagesController],
  providers: [MessagesService],
  exports: [MessagesService],
})
export class MessagesModule {}
