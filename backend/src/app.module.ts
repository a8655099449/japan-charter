import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AppController } from './app.controller.js'
import { AppService } from './app.service.js'
import { UsersModule } from './users/users.module.js'
import { MenusModule } from './menus/menus.module.js'
import { RolesModule } from './roles/roles.module.js'
import { FieldsModule } from './fields/fields.module.js'
import { AuthModule } from './auth/auth.module.js'
import { WalletModule } from './wallet/wallet.module.js'
import { MarketingModule } from './marketing/marketing.module.js'
import { ProductsModule } from './products/products.module.js'
import { UploadModule } from './upload/upload.module.js'
import { MailModule } from './mail/mail.module.js'
import { MessagesModule } from './messages/messages.module.js'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    MailModule,
    MessagesModule,
    AuthModule,
    UsersModule,
    MenusModule,
    RolesModule,
    FieldsModule,
    WalletModule,
    MarketingModule,
    ProductsModule,
    UploadModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
