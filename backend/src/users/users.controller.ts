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
import { UsersService } from './users.service.js'
import type { UserItem } from './users.service.js'
import { CreateUserDto, UpdateUserDto } from './dto/create-user.dto.js'

@ApiTags('系统用户管理')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: '获取系统用户列表' })
  @ApiQuery({ name: 'query', required: false })
  @ApiQuery({ name: 'role', required: false })
  @ApiQuery({ name: 'status', required: false })
  findAll(
    @Query('query') query?: string,
    @Query('role') role?: string,
    @Query('status') status?: string,
  ): Promise<UserItem[]> {
    return this.usersService.findAll(query, role, status)
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID查询用户详情' })
  findOne(@Param('id') id: string): Promise<UserItem> {
    return this.usersService.findOne(id)
  }

  @Post()
  @ApiOperation({ summary: '新建系统用户' })
  create(@Body() dto: CreateUserDto): Promise<UserItem> {
    return this.usersService.create(dto)
  }

  @Put(':id')
  @ApiOperation({ summary: '更新用户信息' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto): Promise<UserItem> {
    return this.usersService.update(id, dto)
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除用户' })
  async delete(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.usersService.delete(id)
    return { success: true }
  }

  @Patch(':id/status')
  @ApiOperation({ summary: '切换用户账号启用/禁用状态' })
  toggleStatus(@Param('id') id: string): Promise<UserItem> {
    return this.usersService.toggleStatus(id)
  }

  @Post(':id/reset-password')
  @ApiOperation({ summary: '重置用户初始密码' })
  resetPassword(
    @Param('id') id: string,
    @Body('newPassword') newPassword?: string,
  ) {
    return this.usersService.resetPassword(id, newPassword)
  }
}
