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
