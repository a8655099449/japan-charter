import { Module } from '@nestjs/common'
import { RolesController } from './roles.controller.js'
import { RolesService } from './roles.service.js'
import { MenusModule } from '../menus/menus.module.js'
import { UsersModule } from '../users/users.module.js'

@Module({
  imports: [MenusModule, UsersModule],
  controllers: [RolesController],
  providers: [RolesService],
  exports: [RolesService],
})
export class RolesModule {}
