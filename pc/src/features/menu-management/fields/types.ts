export type FieldCategory = 'charter' | 'driver' | 'finance' | 'system'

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
  category: FieldCategory
  categoryName: string
  type: 'select' | 'radio' | 'tag' | 'text' | 'number'
  description: string
  isSystem: boolean
  options: FieldOptionItem[]
  updatedAt: string
}
