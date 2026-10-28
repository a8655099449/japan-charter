import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger'
import { RolesService } from './roles.service.js'
import type { RoleItem, PermissionNode } from './roles.service.js'
import { CreateRoleDto, UpdateRoleDto } from './dto/create-role.dto.js'

@ApiTags('系统权限与角色管理')
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @ApiOperation({ summary: '获取角色列表' })
  @ApiQuery({ name: 'query', required: false })
  findAll(@Query('query') query?: string): RoleItem[] {
    return this.rolesService.findAll(query)
  }

  @Get('permissions')
  @ApiOperation({ summary: '获取系统完整权限树' })
  getPermissionTree(): PermissionNode[] {
    return this.rolesService.getPermissionTree()
  }

  @Get(':id')
  @ApiOperation({ summary: '获取角色详情' })
  findOne(@Param('id') id: string): RoleItem {
    return this.rolesService.findOne(id)
  }

  @Post()
  @ApiOperation({ summary: '新建角色' })
  create(@Body() dto: CreateRoleDto): RoleItem {
    return this.rolesService.create(dto)
  }

  @Put(':id')
  @ApiOperation({ summary: '更新角色信息' })
  update(@Param('id') id: string, @Body() dto: UpdateRoleDto): RoleItem {
    return this.rolesService.update(id, dto)
  }

  @Put(':id/permissions')
  @ApiOperation({ summary: '分配角色权限树' })
  updatePermissions(
    @Param('id') id: string,
    @Body('permissions') permissions: string[],
  ): RoleItem {
    return this.rolesService.updatePermissions(id, permissions)
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除角色' })
  delete(@Param('id') id: string): { success: boolean } {
    this.rolesService.delete(id)
    return { success: true }
  }

  @Patch(':id/status')
  @ApiOperation({ summary: '切换角色状态' })
  toggleStatus(@Param('id') id: string): RoleItem {
    return this.rolesService.toggleStatus(id)
  }
}
