import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { RolesController } from './roles.controller.js'
import { RolesService } from './roles.service.js'
import { MenusModule } from '../menus/menus.module.js'
import { UsersModule } from '../users/users.module.js'
import { RoleEntity } from './entities/role.entity.js'

@Module({
  imports: [TypeOrmModule.forFeature([RoleEntity]), MenusModule, UsersModule],
  controllers: [RolesController],
  providers: [RolesService],
  exports: [RolesService],
})
export class RolesModule {}
