import { Entity, PrimaryColumn, Column, Index } from 'typeorm'

export type TransactionType = 'recharge' | 'consume' | 'refund'

export type TransactionStatus = 'pending' | 'success' | 'failed'

export type PaymentMethod = 'wechat_pay' | 'balance' | 'alipay' | 'card'



export interface WalletItem {

  userId: string

  username: string

  userName: string

  email?: string

  avatar?: string

  password?: string

  userType?: 'member' | 'staff'

  status?: 'active' | 'disabled' | 'inactive'

  isGuest?: boolean

  openid?: string

  phone?: string

  createdAt?: string

  balance: number // 当前储值可用总额 (单位: 元 CNY)

  baseBalance: number // 本金余额

  bonusBalance: number // 赠送金余额

  totalRecharged: number // 历史累计充值本金

  totalBonus: number // 历史累计获赠

  totalConsumed: number // 历史累计消费

  currency: string

  tierName: string

  vipCardNo: string

  discountRate: number // 会员折扣 (如 0.88 折)

  discountText?: string // 折扣文案 (如 '8.8折')

  hasDiscount?: boolean // 是否享受折扣

  currentDiscountTier?: any // 当前命中的折扣档位

  nextDiscountTier?: any // 距离下一档位信息

  inviteCode?: string // 专属唯一邀请码 (如 MYB-8820)

  inviterId?: string // 绑定的邀请人用户ID

  inviterName?: string // 绑定的邀请人姓名

  inviterCode?: string // 绑定的邀请人专属邀请码

  invitedAt?: string // 绑定成为会员的时间

  inviteCount?: number // 成功邀请的好友总数

  updatedAt: string

}



export interface RechargeTier {

  id: string

  name: string

  amount: number // 充值金额 (元)

  bonus: number // 赠送金额 (元)

  currency: string

  rmbEstimate?: string // 人民币预估折算

  tag?: string

  description?: string

  benefits: string[]

  sortOrder?: number

  isEnabled?: boolean

  createdAt?: string

}



export interface WalletTransaction {

  id: string

  orderNo: string

  userId: string

  username: string

  userName: string

  type: TransactionType

  title: string
  serviceTitle?: string

  amount: number // 实际发生金额 (充值为正, 消费为负)

  bonusAmount: number // 赠送金额

  balanceAfter: number // 变动后余额

  currency: string

  paymentMethod: PaymentMethod

  status: TransactionStatus

  note?: string

  createdAt: string

  completedAt?: string

  refundStatus?: 'none' | 'refunding' | 'refunded'

  refundAmount?: number

  refundTime?: string

  refundReason?: string

  outRefundNo?: string

  wxRefundId?: string

  isRealPay?: boolean

}



export interface DiscountTier {
  id: string
  name: string
  minRechargeAmount: number // 充值达到 xx 元
  discount: number // 折扣率 (如 0.88 对应 8.8折)
  badge?: string // 标签 (如 '8.8折')
  description?: string
  sortOrder?: number
  isEnabled?: boolean
  createdAt?: string
}

@Entity('app_wallets')
@Index(['username'])
@Index(['openid'])
@Index(['inviteCode'])
export class WalletEntity {
  @PrimaryColumn({ length: 64 })
  userId: string

  @Column({ length: 128 })
  username: string

  @Column({ name: 'display_name', length: 128, default: '' })
  userName: string

  @Column({ length: 128, nullable: true })
  email?: string

  @Column({ type: 'text', nullable: true })
  avatar?: string

  @Column({ length: 128, nullable: true })
  password?: string

  @Column({ length: 16, default: 'member' })
  userType?: 'member' | 'staff'

  @Column({ length: 16, default: 'active' })
  status?: 'active' | 'disabled' | 'inactive'

  @Column({ default: false })
  isGuest?: boolean

  @Column({ length: 128, nullable: true })
  openid?: string

  @Column({ length: 32, nullable: true })
  phone?: string

  @Column({ length: 32, nullable: true })
  createdAt?: string

  @Column({ type: 'decimal', precision: 14, scale: 2, default: 0 })
  balance: number

  @Column({ type: 'decimal', precision: 14, scale: 2, default: 0 })
  baseBalance: number

  @Column({ type: 'decimal', precision: 14, scale: 2, default: 0 })
  bonusBalance: number

  @Column({ type: 'decimal', precision: 14, scale: 2, default: 0 })
  totalRecharged: number

  @Column({ type: 'decimal', precision: 14, scale: 2, default: 0 })
  totalBonus: number

  @Column({ type: 'decimal', precision: 14, scale: 2, default: 0 })
  totalConsumed: number

  @Column({ length: 16, default: 'CNY' })
  currency: string

  @Column({ length: 64, default: '普通会员' })
  tierName: string

  @Column({ length: 64, default: '' })
  vipCardNo: string

  @Column({ type: 'decimal', precision: 6, scale: 4, default: 1 })
  discountRate: number

  @Column({ length: 32, nullable: true })
  discountText?: string

  @Column({ default: false })
  hasDiscount?: boolean

  @Column({ type: 'json', nullable: true })
  currentDiscountTier?: any

  @Column({ type: 'json', nullable: true })
  nextDiscountTier?: any

  @Column({ length: 32, nullable: true })
  inviteCode?: string

  @Column({ length: 64, nullable: true })
  inviterId?: string

  @Column({ length: 128, nullable: true })
  inviterName?: string

  @Column({ length: 32, nullable: true })
  inviterCode?: string

  @Column({ length: 32, nullable: true })
  invitedAt?: string

  @Column({ default: 0 })
  inviteCount?: number

  @Column({ length: 64, default: '' })
  updatedAt: string
}

@Entity('app_topup_tiers')
export class RechargeTierEntity {
  @PrimaryColumn({ length: 64 })
  id: string

  @Column({ length: 128 })
  name: string

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  bonus: number

  @Column({ length: 16, default: 'CNY' })
  currency: string

  @Column({ length: 64, nullable: true })
  rmbEstimate?: string

  @Column({ length: 64, nullable: true })
  tag?: string

  @Column({ type: 'text', nullable: true })
  description?: string

  @Column({ type: 'json' })
  benefits: string[]

  @Column({ default: 1 })
  sortOrder?: number

  @Column({ default: true })
  isEnabled?: boolean

  @Column({ length: 32, nullable: true })
  createdAt?: string
}

@Entity('app_wallet_transactions')
@Index(['userId', 'createdAt'])
export class WalletTransactionEntity {
  @PrimaryColumn({ length: 64 })
  id: string

  @Index({ unique: true })
  @Column({ length: 64 })
  orderNo: string

  @Column({ length: 64 })
  userId: string

  @Column({ length: 128, default: '' })
  username: string

  @Column({ name: 'display_name', length: 128, default: '' })
  userName: string

  @Column({ length: 16 })
  type: TransactionType

  @Column({ length: 255 })
  title: string

  @Column({ length: 255, nullable: true })
  serviceTitle?: string

  @Column({ type: 'decimal', precision: 14, scale: 2 })
  amount: number

  @Column({ type: 'decimal', precision: 14, scale: 2, default: 0 })
  bonusAmount: number

  @Column({ type: 'decimal', precision: 14, scale: 2, default: 0 })
  balanceAfter: number

  @Column({ length: 16, default: 'CNY' })
  currency: string

  @Column({ length: 32, default: 'wechat_pay' })
  paymentMethod: PaymentMethod

  @Column({ length: 16, default: 'pending' })
  status: TransactionStatus

  @Column({ type: 'text', nullable: true })
  note?: string

  @Column({ length: 32 })
  createdAt: string

  @Column({ length: 32, nullable: true })
  completedAt?: string

  @Column({ length: 16, nullable: true })
  refundStatus?: 'none' | 'refunding' | 'refunded'

  @Column({ type: 'decimal', precision: 14, scale: 2, nullable: true })
  refundAmount?: number

  @Column({ length: 32, nullable: true })
  refundTime?: string

  @Column({ type: 'text', nullable: true })
  refundReason?: string

  @Column({ length: 64, nullable: true })
  outRefundNo?: string

  @Column({ length: 64, nullable: true })
  wxRefundId?: string

  @Column({ nullable: true })
  isRealPay?: boolean

  @Column({ type: 'json', nullable: true })
  extraData?: Record<string, any>
}

@Entity('app_discount_tiers')
export class DiscountTierEntity {
  @PrimaryColumn({ length: 64 })
  id: string

  @Column({ length: 128 })
  name: string

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  minRechargeAmount: number

  @Column({ type: 'decimal', precision: 6, scale: 4 })
  discount: number

  @Column({ length: 32, nullable: true })
  badge?: string

  @Column({ type: 'text', nullable: true })
  description?: string

  @Column({ default: 1 })
  sortOrder?: number

  @Column({ default: true })
  isEnabled?: boolean

  @Column({ length: 32, nullable: true })
  createdAt?: string
}
