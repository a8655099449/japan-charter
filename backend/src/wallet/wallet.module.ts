import { Module } from '@nestjs/common'
import { WalletController } from './wallet.controller.js'
import { WalletService } from './wallet.service.js'
import { WechatPayService } from './wechat-pay.service.js'
import { UsersModule } from '../users/users.module.js'

@Module({
  imports: [UsersModule],
  controllers: [WalletController],
  providers: [WalletService, WechatPayService],
  exports: [WalletService, WechatPayService],
})
export class WalletModule {}
