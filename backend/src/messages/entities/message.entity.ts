import { Entity, PrimaryColumn, Column, Index } from 'typeorm'

export type MessageType = 'register' | 'recharge' | 'refund' | 'order'

export interface MessageItem {
  id: string
  userId: string
  type: MessageType
  title: string
  content: string
  amount?: number
  orderNo?: string
  isRead: boolean
  createdAt: string
}

@Entity('app_messages')
@Index(['userId', 'createdAt'])
export class MessageEntity {
  @PrimaryColumn({ length: 64 })
  id: string

  @Column({ length: 64 })
  userId: string

  @Column({ length: 32 })
  type: MessageType

  @Column({ length: 128 })
  title: string

  @Column({ type: 'text' })
  content: string

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  amount?: number

  @Column({ length: 64, nullable: true })
  orderNo?: string

  @Column({ default: false })
  isRead: boolean

  @Column({ length: 32 })
  createdAt: string
}
