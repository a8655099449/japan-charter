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
import { FieldsService } from './fields.service.js'
import type { FieldDefinition, FieldOptionItem } from './fields.service.js'
import {
  CreateFieldDto,
  UpdateFieldDto,
  CreateOptionDto,
  UpdateOptionDto,
} from './dto/create-field.dto.js'

@ApiTags('系统字段与数据字典')
@Controller('fields')
export class FieldsController {
  constructor(private readonly fieldsService: FieldsService) {}

  @Get()
  @ApiOperation({ summary: '获取全部字段字典列表' })
  @ApiQuery({ name: 'query', required: false })
  @ApiQuery({ name: 'category', required: false })
  findAll(
    @Query('query') query?: string,
    @Query('category') category?: string,
  ): Promise<FieldDefinition[]> {
    return this.fieldsService.findAll(query, category)
  }

  @Get(':id')
  @ApiOperation({ summary: '获取字段字典详情及选项' })
  findOne(@Param('id') id: string): Promise<FieldDefinition> {
    return this.fieldsService.findOne(id)
  }

  @Post()
  @ApiOperation({ summary: '新建字段字典定义' })
  create(@Body() dto: CreateFieldDto): Promise<FieldDefinition> {
    return this.fieldsService.create(dto)
  }

  @Put(':id')
  @ApiOperation({ summary: '更新字段字典定义' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateFieldDto,
  ): Promise<FieldDefinition> {
    return this.fieldsService.update(id, dto)
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除字段字典' })
  async delete(@Param('id') id: string): Promise<{ success: boolean }> {
    await this.fieldsService.delete(id)
    return { success: true }
  }

  @Post(':id/options')
  @ApiOperation({ summary: '向字段字典添加选项' })
  addOption(
    @Param('id') fieldId: string,
    @Body() dto: CreateOptionDto,
  ): Promise<FieldOptionItem> {
    return this.fieldsService.addOption(fieldId, dto)
  }

  @Put(':id/options/:optId')
  @ApiOperation({ summary: '更新字典选项内容' })
  updateOption(
    @Param('id') fieldId: string,
    @Param('optId') optId: string,
    @Body() dto: UpdateOptionDto,
  ): Promise<FieldOptionItem> {
    return this.fieldsService.updateOption(fieldId, optId, dto)
  }

  @Delete(':id/options/:optId')
  @ApiOperation({ summary: '删除字典选项' })
  async deleteOption(
    @Param('id') fieldId: string,
    @Param('optId') optId: string,
  ): Promise<{ success: boolean }> {
    await this.fieldsService.deleteOption(fieldId, optId)
    return { success: true }
  }

  @Patch(':id/options/:optId/toggle')
  @ApiOperation({ summary: '切换字典选项启用状态' })
  toggleOptionStatus(
    @Param('id') fieldId: string,
    @Param('optId') optId: string,
  ): Promise<FieldOptionItem> {
    return this.fieldsService.toggleOptionStatus(fieldId, optId)
  }
}
