import { Entity, PrimaryColumn, Column, CreateDateColumn } from 'typeorm'

@Entity('sys_menus')
export class MenuEntity {
  @PrimaryColumn({ length: 32 })
  id: string

  @Column({ length: 64 })
  title: string

  @Column({ length: 128, default: '' })
  path: string

  @Column({ length: 256, default: '' })
  component: string

  @Column({ length: 64, default: 'FileText' })
  icon: string

  @Column({ default: 1 })
  sort: number

  @Column({ length: 16, default: 'menu' })
  type: 'directory' | 'menu' | 'button'

  @Column({ length: 128, default: '' })
  permission: string

  @Column({ default: true })
  visible: boolean

  @Column({ default: false })
  keepAlive: boolean

  @Column({ nullable: true })
  parentId: string

  @CreateDateColumn()
  createdAt: Date
}
