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
