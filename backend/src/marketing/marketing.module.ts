import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { MarketingController } from './marketing.controller.js'
import { MarketingService } from './marketing.service.js'
import {
  MarketingConfigEntity,
  CategoryTagEntity,
  DriverEntity,
  BannerEntity,
} from './entities/marketing.entity.js'

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MarketingConfigEntity,
      CategoryTagEntity,
      DriverEntity,
      BannerEntity,
    ]),
  ],
  controllers: [MarketingController],
  providers: [MarketingService],
  exports: [MarketingService],
})
export class MarketingModule {}
