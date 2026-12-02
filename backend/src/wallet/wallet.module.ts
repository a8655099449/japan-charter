import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { WalletController } from './wallet.controller.js'
import { WalletService } from './wallet.service.js'
import { WechatPayService } from './wechat-pay.service.js'
import { UsersModule } from '../users/users.module.js'
import {
  WalletEntity,
  WalletTransactionEntity,
  RechargeTierEntity,
  DiscountTierEntity,
} from './entities/wallet.entity.js'

@Module({
  imports: [
    TypeOrmModule.forFeature([
      WalletEntity,
      WalletTransactionEntity,
      RechargeTierEntity,
      DiscountTierEntity,
    ]),
    UsersModule,
  ],
  controllers: [WalletController],
  providers: [WalletService, WechatPayService],
  exports: [WalletService, WechatPayService],
})
export class WalletModule {}
