import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
} from '@nestjs/common'
import { ApiTags, ApiOperation } from '@nestjs/swagger'
import { MenusService } from './menus.service.js'
import type { MenuItem } from './menus.service.js'
import { CreateMenuDto, UpdateMenuDto } from './dto/create-menu.dto.js'

@ApiTags('系统菜单与权限树')
@Controller('menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get()
  @ApiOperation({ summary: '获取完整树形菜单' })
  getTree(): Promise<MenuItem[]> {
    return this.menusService.getTree()
  }

  @Get('sidebar')
  @ApiOperation({ summary: '获取侧边栏动态路由菜单（自动剔除按钮类型节点）' })
  getSidebar(): Promise<MenuItem[]> {
    return this.menusService.getSidebarMenus()
  }

  @Post()
  @ApiOperation({ summary: '新建菜单节点' })
  create(@Body() dto: CreateMenuDto): Promise<MenuItem> {
    return this.menusService.create(dto)
  }

  @Put(':id')
  @ApiOperation({ summary: '更新菜单节点信息' })
  update(@Param('id') id: string, @Body() dto: UpdateMenuDto): Promise<MenuItem> {
    return this.menusService.update(id, dto)
  }

  @Delete(':id')
  @ApiOperation({ summary: '级联删除菜单节点' })
  async delete(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.menusService.delete(id)
    return { success: true }
  }

  @Patch(':id/visible')
  @ApiOperation({ summary: '切换菜单侧边栏可见状态' })
  toggleVisible(@Param('id') id: string): Promise<MenuItem> {
    return this.menusService.toggleVisible(id)
  }
}
