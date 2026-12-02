import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { FieldsController } from './fields.controller.js'
import { FieldsService } from './fields.service.js'
import { FieldEntity, FieldOptionEntity } from './entities/field.entity.js'

@Module({
  imports: [TypeOrmModule.forFeature([FieldEntity, FieldOptionEntity])],
  controllers: [FieldsController],
  providers: [FieldsService],
  exports: [FieldsService],
})
export class FieldsModule {}
