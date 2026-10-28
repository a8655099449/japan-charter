import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import {
  CreateFieldDto,
  UpdateFieldDto,
  CreateOptionDto,
  UpdateOptionDto,
} from './dto/create-field.dto.js'

export interface FieldOptionItem {
  id: string
  label: string
  value: string
  badgeColor?: string
  sort: number
  isDefault?: boolean
  enabled: boolean
  remark?: string
}

export interface FieldDefinition {
  id: string
  name: string
  code: string
  category: 'charter' | 'driver' | 'finance' | 'system'
  categoryName: string
  type: 'select' | 'radio' | 'tag' | 'text' | 'number'
  description: string
  isSystem: boolean
  options: FieldOptionItem[]
  updatedAt: string
}

@Injectable()
export class FieldsService {
  // 遵从无初始业务数据规范，留空供管理员自主创建
  private fields: FieldDefinition[] = []

  findAll(query?: string, category?: string): FieldDefinition[] {
    return this.fields.filter((f) => {
      const matchQ =
        !query ||
        f.name.toLowerCase().includes(query.toLowerCase()) ||
        f.code.toLowerCase().includes(query.toLowerCase()) ||
        f.description.toLowerCase().includes(query.toLowerCase())
      const matchCat = !category || category === 'all' || f.category === category
      return matchQ && matchCat
    })
  }

  findOne(id: string): FieldDefinition {
    const field = this.fields.find((f) => f.id === id)
    if (!field) throw new NotFoundException(`Field with ID ${id} not found`)
    return field
  }

  create(dto: CreateFieldDto): FieldDefinition {
    if (this.fields.some((f) => f.code.toLowerCase() === dto.code.toLowerCase())) {
      throw new BadRequestException(`字典编码「${dto.code}」已存在，请更换`)
    }
    const categoryNames: Record<string, string> = {
      charter: '包车与运力',
      driver: '司导人才',
      finance: '跨境资金',
      system: '系统通用',
    }

    const newField: FieldDefinition = {
      id: `FIELD-00${this.fields.length + 1}`,
      name: dto.name,
      code: dto.code,
      category: dto.category,
      categoryName: categoryNames[dto.category] || dto.category,
      type: dto.type,
      description: dto.description,
      isSystem: dto.isSystem !== undefined ? dto.isSystem : false,
      options: [],
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
    }

    this.fields.push(newField)
    return newField
  }

  update(id: string, dto: UpdateFieldDto): FieldDefinition {
    const field = this.findOne(id)
    const categoryNames: Record<string, string> = {
      charter: '包车与运力',
      driver: '司导人才',
      finance: '跨境资金',
      system: '系统通用',
    }

    Object.assign(field, {
      ...dto,
      categoryName: categoryNames[dto.category] || dto.category,
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
    })
    return field
  }

  delete(id: string): boolean {
    const field = this.findOne(id)
    if (field.isSystem) {
      throw new BadRequestException('系统内置核心字典禁止删除')
    }
    this.fields = this.fields.filter((f) => f.id !== id)
    return true
  }

  // Option Operations
  addOption(fieldId: string, dto: CreateOptionDto): FieldOptionItem {
    const field = this.findOne(fieldId)
    const newOption: FieldOptionItem = {
      id: `OPT-${Date.now().toString().slice(-4)}`,
      label: dto.label,
      value: dto.value,
      badgeColor: dto.badgeColor || 'blue',
      sort: dto.sort || field.options.length + 1,
      isDefault: dto.isDefault || false,
      enabled: dto.enabled !== undefined ? dto.enabled : true,
      remark: dto.remark || '',
    }

    if (newOption.isDefault) {
      field.options.forEach((opt) => (opt.isDefault = false))
    }

    field.options.push(newOption)
    field.updatedAt = new Date().toISOString().replace('T', ' ').slice(0, 19)
    return newOption
  }

  updateOption(
    fieldId: string,
    optionId: string,
    dto: UpdateOptionDto,
  ): FieldOptionItem {
    const field = this.findOne(fieldId)
    const option = field.options.find((opt) => opt.id === optionId)
    if (!option) {
      throw new NotFoundException(`Option with ID ${optionId} not found in field`)
    }

    Object.keys(dto).forEach((key) => {
      if ((dto as any)[key] !== undefined) {
        (option as any)[key] = (dto as any)[key]
      }
    })
    if (dto.isDefault) {
      field.options.forEach((opt) => {
        if (opt.id !== optionId) opt.isDefault = false
      })
    }

    field.updatedAt = new Date().toISOString().replace('T', ' ').slice(0, 19)
    return option
  }

  deleteOption(fieldId: string, optionId: string): boolean {
    const field = this.findOne(fieldId)
    field.options = field.options.filter((opt) => opt.id !== optionId)
    field.updatedAt = new Date().toISOString().replace('T', ' ').slice(0, 19)
    return true
  }

  toggleOptionStatus(fieldId: string, optionId: string): FieldOptionItem {
    const field = this.findOne(fieldId)
    const option = field.options.find((opt) => opt.id === optionId)
    if (!option) throw new NotFoundException('Option not found')
    option.enabled = !option.enabled
    field.updatedAt = new Date().toISOString().replace('T', ' ').slice(0, 19)
    return option
  }
}
