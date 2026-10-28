import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm'

@Entity('sys_fields')
export class FieldEntity {
  @PrimaryColumn({ length: 32 })
  id: string

  @Column({ length: 64 })
  name: string

  @Column({ unique: true, length: 64 })
  code: string

  @Column({ length: 32, default: 'charter' })
  category: 'charter' | 'driver' | 'finance' | 'system'

  @Column({ length: 64, default: '包车与运力' })
  categoryName: string

  @Column({ length: 16, default: 'select' })
  type: 'select' | 'radio' | 'tag' | 'text' | 'number'

  @Column({ type: 'text' })
  description: string

  @Column({ default: false })
  isSystem: boolean

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}

@Entity('sys_field_options')
export class FieldOptionEntity {
  @PrimaryColumn({ length: 32 })
  id: string

  @Column({ length: 32 })
  fieldId: string

  @Column({ length: 128 })
  label: string

  @Column({ length: 128 })
  value: string

  @Column({ length: 32, default: 'blue' })
  badgeColor: string

  @Column({ default: 1 })
  sort: number

  @Column({ default: false })
  isDefault: boolean

  @Column({ default: true })
  enabled: boolean

  @Column({ length: 256, default: '' })
  remark: string
}
