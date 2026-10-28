import { Module } from '@nestjs/common'
import { AuthController } from './auth.controller.js'
import { UsersModule } from '../users/users.module.js'
import { RolesModule } from '../roles/roles.module.js'
import { WalletModule } from '../wallet/wallet.module.js'

@Module({
  imports: [UsersModule, RolesModule, WalletModule],
  controllers: [AuthController],
})
export class AuthModule {}
