import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import {
  CreateFieldDto,
  UpdateFieldDto,
  CreateOptionDto,
  UpdateOptionDto,
} from './dto/create-field.dto.js'
import { FieldEntity, FieldOptionEntity } from './entities/field.entity.js'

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

const CATEGORY_NAMES: Record<string, string> = {
  charter: '包车与运力',
  driver: '司导人才',
  finance: '跨境资金',
  system: '系统通用',
}

@Injectable()
export class FieldsService {
  constructor(
    @InjectRepository(FieldEntity)
    private readonly fieldRepo: Repository<FieldEntity>,
    @InjectRepository(FieldOptionEntity)
    private readonly optionRepo: Repository<FieldOptionEntity>
  ) {}

  private toOptionItem(opt: FieldOptionEntity): FieldOptionItem {
    return {
      id: opt.id,
      label: opt.label,
      value: opt.value,
      badgeColor: opt.badgeColor,
      sort: opt.sort,
      isDefault: opt.isDefault,
      enabled: opt.enabled,
      remark: opt.remark || '',
    }
  }

  private toFieldDef(entity: FieldEntity, options: FieldOptionEntity[]): FieldDefinition {
    return {
      id: entity.id,
      name: entity.name,
      code: entity.code,
      category: entity.category,
      categoryName: entity.categoryName,
      type: entity.type,
      description: entity.description,
      isSystem: entity.isSystem,
      options: options.sort((a, b) => a.sort - b.sort).map((o) => this.toOptionItem(o)),
      updatedAt:
        entity.updatedAt instanceof Date
          ? entity.updatedAt.toISOString().replace('T', ' ').slice(0, 19)
          : String(entity.updatedAt || ''),
    }
  }

  async findAll(query?: string, category?: string): Promise<FieldDefinition[]> {
    const [fields, options] = await Promise.all([
      this.fieldRepo.find({ order: { createdAt: 'ASC' } }),
      this.optionRepo.find({ order: { sort: 'ASC' } }),
    ])

    const optMap = new Map<string, FieldOptionEntity[]>()
    for (const o of options) {
      const list = optMap.get(o.fieldId) || []
      list.push(o)
      optMap.set(o.fieldId, list)
    }

    return fields
      .map((f) => this.toFieldDef(f, optMap.get(f.id) || []))
      .filter((f) => {
        const matchQ =
          !query ||
          f.name.toLowerCase().includes(query.toLowerCase()) ||
          f.code.toLowerCase().includes(query.toLowerCase()) ||
          f.description.toLowerCase().includes(query.toLowerCase())
        const matchCat = !category || category === 'all' || f.category === category
        return matchQ && matchCat
      })
  }

  async findOne(id: string): Promise<FieldDefinition> {
    const field = await this.fieldRepo.findOne({ where: { id } })
    if (!field) throw new NotFoundException(`Field with ID ${id} not found`)
    const options = await this.optionRepo.find({ where: { fieldId: id }, order: { sort: 'ASC' } })
    return this.toFieldDef(field, options)
  }

  async create(dto: CreateFieldDto): Promise<FieldDefinition> {
    const existing = await this.fieldRepo.findOne({ where: { code: dto.code } })
    if (existing) {
      throw new BadRequestException(`字典编码「${dto.code}」已存在，请更换`)
    }
    const count = await this.fieldRepo.count()
    const entity = this.fieldRepo.create({
      id: `FIELD-${String(count + 1).padStart(3, '0')}-${Date.now().toString().slice(-3)}`,
      name: dto.name,
      code: dto.code,
      category: dto.category,
      categoryName: CATEGORY_NAMES[dto.category] || dto.category,
      type: dto.type,
      description: dto.description,
      isSystem: dto.isSystem !== undefined ? dto.isSystem : false,
    })
    const saved = await this.fieldRepo.save(entity)
    return this.toFieldDef(saved, [])
  }

  async update(id: string, dto: UpdateFieldDto): Promise<FieldDefinition> {
    const field = await this.fieldRepo.findOne({ where: { id } })
    if (!field) throw new NotFoundException(`Field with ID ${id} not found`)

    Object.assign(field, {
      ...dto,
      categoryName: CATEGORY_NAMES[dto.category] || dto.category,
    })
    const saved = await this.fieldRepo.save(field)
    const options = await this.optionRepo.find({ where: { fieldId: id }, order: { sort: 'ASC' } })
    return this.toFieldDef(saved, options)
  }

  async delete(id: string): Promise<boolean> {
    const field = await this.fieldRepo.findOne({ where: { id } })
    if (!field) throw new NotFoundException(`Field with ID ${id} not found`)
    if (field.isSystem) {
      throw new BadRequestException('系统内置核心字典禁止删除')
    }
    await this.optionRepo.delete({ fieldId: id })
    await this.fieldRepo.delete({ id })
    return true
  }

  async addOption(fieldId: string, dto: CreateOptionDto): Promise<FieldOptionItem> {
    const field = await this.fieldRepo.findOne({ where: { id: fieldId } })
    if (!field) throw new NotFoundException(`Field with ID ${fieldId} not found`)

    const currentOpts = await this.optionRepo.find({ where: { fieldId } })
    if (dto.isDefault) {
      await this.optionRepo.update({ fieldId }, { isDefault: false })
    }

    const option = this.optionRepo.create({
      id: `OPT-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 100)}`,
      fieldId,
      label: dto.label,
      value: dto.value,
      badgeColor: dto.badgeColor || 'blue',
      sort: dto.sort || currentOpts.length + 1,
      isDefault: dto.isDefault || false,
      enabled: dto.enabled !== undefined ? dto.enabled : true,
      remark: dto.remark || '',
    })
    const saved = await this.optionRepo.save(option)
    return this.toOptionItem(saved)
  }

  async updateOption(fieldId: string, optionId: string, dto: UpdateOptionDto): Promise<FieldOptionItem> {
    const option = await this.optionRepo.findOne({ where: { id: optionId, fieldId } })
    if (!option) {
      throw new NotFoundException(`Option with ID ${optionId} not found in field`)
    }
    if (dto.isDefault) {
      await this.optionRepo.update({ fieldId }, { isDefault: false })
    }
    Object.keys(dto).forEach((key) => {
      if ((dto as any)[key] !== undefined) {
        (option as any)[key] = (dto as any)[key]
      }
    })
    const saved = await this.optionRepo.save(option)
    return this.toOptionItem(saved)
  }

  async deleteOption(fieldId: string, optionId: string): Promise<boolean> {
    await this.optionRepo.delete({ id: optionId, fieldId })
    return true
  }

  async toggleOptionStatus(fieldId: string, optionId: string): Promise<FieldOptionItem> {
    const option = await this.optionRepo.findOne({ where: { id: optionId, fieldId } })
    if (!option) throw new NotFoundException('Option not found')
    option.enabled = !option.enabled
    const saved = await this.optionRepo.save(option)
    return this.toOptionItem(saved)
  }
}
