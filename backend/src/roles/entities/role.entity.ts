import { Entity, PrimaryColumn, Column, CreateDateColumn } from 'typeorm'

@Entity('sys_roles')
export class RoleEntity {
  @PrimaryColumn({ length: 32 })
  id: string

  @Column({ length: 64 })
  name: string

  @Column({ unique: true, length: 64 })
  code: string

  @Column({ type: 'text' })
  description: string

  @Column({ length: 16, default: 'branch' })
  dataScope: 'all' | 'branch' | 'personal'

  @Column({ default: 0 })
  userCount: number

  @Column({ type: 'simple-array' })
  permissions: string[]

  @Column({ length: 16, default: 'active' })
  status: 'active' | 'inactive'

  @CreateDateColumn()
  createdAt: Date
}
