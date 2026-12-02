import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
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
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST', '127.0.0.1'),
        port: Number(config.get<string>('DB_PORT', '3306')),
        username: config.get<string>('DB_USERNAME', 'root'),
        password: config.get<string>('DB_PASSWORD', ''),
        database: config.get<string>('DB_DATABASE', 'japan_charter'),
        autoLoadEntities: true,
        synchronize: config.get<string>('DB_SYNCHRONIZE', 'false') === 'true',
        charset: 'utf8mb4',
        timezone: '+08:00',
        extra: {
          connectionLimit: 20,
        },
      }),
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
