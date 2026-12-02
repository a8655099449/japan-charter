import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm'

@Entity('sys_users')
export class UserEntity {
  @PrimaryColumn({ length: 32 })
  id: string

  @Column({ unique: true, length: 64 })
  username: string

  @Column({ length: 64 })
  name: string

  @Column({ length: 32 })
  phone: string

  @Column({ length: 128 })
  email: string

  @Column({ length: 32, default: 'dispatch_manager' })
  role: string

  @Column({ length: 64, default: '调度主管' })
  roleName: string

  @Column({ length: 128, default: '东京总部 · 运营指挥中心' })
  department: string

  @Column({ length: 16, default: 'active' })
  status: 'active' | 'inactive' | 'pending'

  @Column({ length: 128, nullable: true })
  password?: string

  @Column({ default: false })
  driverLicenseCertified: boolean

  @Column({ nullable: true })
  lastLoginAt: string

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
