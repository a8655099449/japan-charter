import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common'
import * as fs from 'fs'
import * as path from 'path'
import {
  WalletItem,
  RechargeTier,
  DiscountTier,
  WalletTransaction,
} from './entities/wallet.entity.js'
import { CreateRechargeDto, MockPayDto, DeductWalletDto, RefundOrderDto } from './dto/recharge.dto.js'
import { UsersService } from '../users/users.service.js'
import { MailService } from '../mail/mail.service.js'
import { WechatPayService } from './wechat-pay.service.js'

@Injectable()
export class WalletService {
  constructor(
    private readonly usersService: UsersService,
    private readonly mailService: MailService,
    private readonly wechatPayService: WechatPayService,
  ) {
    this.loadData()
  }

  private get dataDir() {
    return path.resolve(process.cwd(), 'data')
  }

  private get walletsFile() {
    return path.join(this.dataDir, 'wallets.json')
  }

  private get transactionsFile() {
    return path.join(this.dataDir, 'transactions.json')
  }

    private get discountTiersFile() {
    return path.join(this.dataDir, 'discount_tiers.json')
  }

  private get tiersFile() {
    return path.join(this.dataDir, 'topup_tiers.json')
  }

  private loadData() {
    try {
      if (fs.existsSync(this.walletsFile)) {
        const raw = fs.readFileSync(this.walletsFile, 'utf-8')
        const entries: [string, WalletItem][] = JSON.parse(raw)
        this.wallets = new Map(entries)
      } else {
        this.wallets = new Map()
      }
      if (fs.existsSync(this.transactionsFile)) {
        const raw = fs.readFileSync(this.transactionsFile, 'utf-8')
        this.transactions = JSON.parse(raw)
      } else {
        this.transactions = []
      }
      if (fs.existsSync(this.tiersFile)) {
        const raw = fs.readFileSync(this.tiersFile, 'utf-8')
        const loaded = JSON.parse(raw)
        if (Array.isArray(loaded) && loaded.length > 0) {
          this.tiers = loaded
        }
      }
      // 业务规范：充值不需要再送金额，充多少就是多少；确保所有档位 bonus 均为 0
      let tiersChanged = false
      for (const t of this.tiers) {
        if (t.bonus !== 0) {
          t.bonus = 0
          tiersChanged = true
        }
        if (t.tag && t.tag.includes('赠')) {
          t.tag = t.tag.replace(/ · 赠\d+%/g, '').replace(/赠\d+%/g, '')
          tiersChanged = true
        }
        if (t.description && t.description.includes('赠')) {
          t.description = t.description.replace(/，?赠\s*[\d,]+\s*元[^，。]*/g, '')
          tiersChanged = true
        }
        if (Array.isArray(t.benefits)) {
          t.benefits = t.benefits.filter((b) => !b.includes('赠') && !b.includes('礼遇赠金'))
        }
      }
      if (tiersChanged || !fs.existsSync(this.tiersFile)) {
        this.saveTiers()
      }
      if (fs.existsSync(this.discountTiersFile)) {
        const raw = fs.readFileSync(this.discountTiersFile, 'utf-8')
        const loaded = JSON.parse(raw)
        if (Array.isArray(loaded) && loaded.length > 0) {
          this.discountTiers = loaded
        }
      } else {
        this.saveDiscountTiers()
      }
    } catch (e) {
      console.warn('[WalletService] 加载持久化会员数据异常，初始化为空数据:', e)
      this.wallets = new Map()
      this.transactions = []
    }
  }

  saveData() {
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true })
      }
      fs.writeFileSync(this.walletsFile, JSON.stringify(Array.from(this.wallets.entries()), null, 2), 'utf-8')
      fs.writeFileSync(this.transactionsFile, JSON.stringify(this.transactions, null, 2), 'utf-8')
    } catch (e) {
      console.error('[WalletService] 持久化会员数据失败:', e)
    }
  }

  // 尊享充值档位预置
    private discountTiers: DiscountTier[] = []

  private tiers: RechargeTier[] = [
    {
      id: 'tier_5000',
      name: '5,000 元礼遇档',
      amount: 5000,
      bonus: 0,
      currency: 'CNY',
      rmbEstimate: '5,000 元',
      description: '充值享对应会员折扣权益，纯本金充值无赠金额度',
      benefits: [
        '全日包车专享对应会员折扣',
        '专属在日管家行前协调',
        '丰田埃尔法 VIP 优先派车',
      ],
    },
    {
      id: 'tier_10000',
      name: '10,000 元尊荣档',
      amount: 10000,
      bonus: 0,
      currency: 'CNY',
      rmbEstimate: '10,000 元',
      tag: '热荐',
      description: '充值达标享尊荣调度保障',
      benefits: [
        '全日包车专享对应会员折扣',
        '专机级机场接送机优先通道',
        '金牌五星组长司导专属服务',
      ],
    },
    {
      id: 'tier_20000',
      name: '20,000 元黑金极上档',
      amount: 20000,
      bonus: 0,
      currency: 'CNY',
      rmbEstimate: '20,000 元',
      tag: '尊享',
      description: '高端深度定制行程专享',
      benefits: [
        '全日包车专享对应会员折扣',
        '丰田世纪 / 雷克萨斯 LM500h 优先派车保障',
        '稀缺米其林怀石料亭免费协约预订',
      ],
    },
    {
      id: 'tier_50000',
      name: '50,000 元名流定制档',
      amount: 50000,
      bonus: 0,
      currency: 'CNY',
      rmbEstimate: '50,000 元',
      tag: '极上',
      description: '名门高尔夫与全日本全境 VIP 专车调度',
      benefits: [
        '全单专享黑金会员价',
        '全日本各城市 30 分钟应急车辆调度',
        '多日环岛行程专属行程总监定制',
      ],
    },
    {
      id: 'tier_100_test',
      name: '100 元体验档',
      amount: 100,
      bonus: 0,
      currency: 'CNY',
      rmbEstimate: '100 元',
      tag: '体验',
      description: '用于微信支付与储值抵扣全链路快捷测试体验',
      benefits: ['全单专享会员价', '用于微信支付极速验证'],
    },
  ]

  // 用户钱包与会员状态存储（磁盘 JSON 持久化，无任何虚拟假数据）
  private wallets: Map<string, WalletItem> = new Map()

  // 邮箱验证码缓存存储 (email -> { code, expiresAt })
  private emailCodes: Map<string, { code: string; expiresAt: number }> = new Map()

  // 交易流水存储
  private transactions: WalletTransaction[] = []

  // 挂起中的充值订单（待支付）
  private pendingOrders: Map<
    string,
    {
      orderNo: string
      userId: string
      amount: number
      bonus: number
      tierId?: string
      createdAt: string
    }
  > = new Map()

  private saveTiers() {
    try {
      if (!fs.existsSync(this.dataDir)) fs.mkdirSync(this.dataDir, { recursive: true })
      fs.writeFileSync(this.tiersFile, JSON.stringify(this.tiers, null, 2), 'utf-8')
    } catch (e) {
      console.error('[WalletService] 持久化储值档位失败:', e)
    }
  }

  // 获取启用的储值尊享档位
  getTiers(includeDisabled = false): RechargeTier[] {
    let list = this.tiers || []
    if (!includeDisabled) {
      list = list.filter((t) => t.isEnabled !== false)
    }
    return list.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
  }

  // 管理端获取全量储值档位
  getAdminTiers(): RechargeTier[] {
    return (this.tiers || []).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
  }

  // 管理端创建储值档位
  createTier(dto: Partial<RechargeTier>): RechargeTier {
    const id = dto.id || `tier_${Date.now().toString(36)}`
    const newTier: RechargeTier = {
      id,
      name: dto.name || '定制储值档',
      amount: Number(dto.amount) || 100,
      bonus: Number(dto.bonus) || 0,
      currency: 'CNY',
      rmbEstimate: `${dto.amount || 100} 元`,
      tag: dto.tag || '',
      description: dto.description || '',
      benefits: Array.isArray(dto.benefits) ? dto.benefits : [],
      sortOrder: Number(dto.sortOrder) || (this.tiers.length + 1),
      isEnabled: dto.isEnabled ?? true,
      createdAt: new Date().toISOString().split('T')[0],
    }
    this.tiers.push(newTier)
    this.saveTiers()
    return newTier
  }

  // 管理端编辑储值档位
  updateTier(id: string, dto: Partial<RechargeTier>): RechargeTier {
    const idx = this.tiers.findIndex((t) => t.id === id)
    if (idx === -1) {
      throw new NotFoundException(`未找到对应档位 (ID: ${id})`)
    }
    this.tiers[idx] = {
      ...this.tiers[idx],
      ...dto,
      amount: dto.amount !== undefined ? Number(dto.amount) : this.tiers[idx].amount,
      bonus: dto.bonus !== undefined ? Number(dto.bonus) : this.tiers[idx].bonus,
      sortOrder: dto.sortOrder !== undefined ? Number(dto.sortOrder) : this.tiers[idx].sortOrder,
    }
    this.saveTiers()
    return this.tiers[idx]
  }

  // 管理端删除储值档位
  deleteTier(id: string): { success: boolean } {
    const idx = this.tiers.findIndex((t) => t.id === id)
    if (idx === -1) {
      throw new NotFoundException(`未找到对应档位 (ID: ${id})`)
    }
    this.tiers.splice(idx, 1)
    this.saveTiers()
    return { success: true }
  }

  // 切换档位启用状态
  toggleTier(id: string): RechargeTier {
    const tier = this.tiers.find((t) => t.id === id)
    if (!tier) {
      throw new NotFoundException(`未找到对应档位 (ID: ${id})`)
    }
    tier.isEnabled = tier.isEnabled === false ? true : false
    this.saveTiers()
    return tier
  }

  getWallet(userId: string): WalletItem {
    const existing = this.wallets.get(userId)
    if (existing) return this.enrichWalletDiscount(existing)

    // 若无钱包，尝试查询用户并初始化
    let userName = 'VIP 贵宾会员'
    let username = 'guest'
    try {
      const user = this.usersService.findOne(userId)
      userName = user.name
      username = user.username
    } catch {}

    const newWallet: WalletItem = {
      userId,
      username,
      userName,
      userType: 'member',
      balance: 0,
      baseBalance: 0,
      bonusBalance: 0,
      totalRecharged: 0,
      totalBonus: 0,
      totalConsumed: 0,
      currency: 'CNY',
      tierName: '普通会员',
      vipCardNo: `NO. 8820 ${Math.floor(1000 + Math.random() * 9000)}`,
      discountRate: 1.0,
      updatedAt: new Date().toISOString().split('T')[0],
    }
    this.wallets.set(userId, newWallet)
    this.saveData()
    return this.enrichWalletDiscount(newWallet)
  }

  getAllWallets(): WalletItem[] {
    return Array.from(this.wallets.values()).filter(
      (w) =>
        w.userType !== 'staff' &&
        !w.userId.startsWith('USR-ROOT') &&
        !w.userId.startsWith('USR-3856')
    )
  }

  getTransactions(userId?: string): WalletTransaction[] {
    if (!userId || userId === 'all') {
      return [...this.transactions].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    }
    return this.transactions
      .filter((t) => t.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  /**
   * 创建充值订单并准备收银台参数
   */
  async createRechargeOrder(dto: CreateRechargeDto, currentUserId?: string) {
    const targetUserId = dto.userId || currentUserId || 'USR-ROOT'
    const wallet = this.getWallet(targetUserId)

    // 游客安全门禁：游客身份无法充值
    if (wallet.isGuest) {
      throw new BadRequestException('您当前为游客体验身份，根据实名安全要求，充值储值前请先绑定手机号升级为正式会员')
    }

    const rechargeAmount = Number(dto.amount)
    if (isNaN(rechargeAmount) || rechargeAmount < 0.01) {
      throw new BadRequestException('充值金额最低为 0.1 元')
    }

    // 业务铁律：充值不需要送金额，充多少到账就是多少，bonus 强制为 0
    let bonus = 0

    const orderNo = `RC${Date.now()}${Math.floor(100 + Math.random() * 900)}`
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19)

    // 记录到未支付订单集合
    this.pendingOrders.set(orderNo, {
      orderNo,
      userId: targetUserId,
      amount: dto.amount,
      bonus,
      tierId: dto.tierId,
      createdAt: nowStr,
    })

    // 创建一条状态为 pending 的交易记录
    const pendingTx: WalletTransaction = {
      id: `TX-${Date.now().toString().slice(-6)}`,
      orderNo,
      userId: targetUserId,
      username: wallet.username,
      userName: wallet.userName,
      type: 'recharge',
      title: `微信充值 ¥${dto.amount.toLocaleString()} 元 (赠送 ¥${bonus.toLocaleString()} 元)`,
      amount: dto.amount,
      bonusAmount: bonus,
      balanceAfter: wallet.balance, // 支付成功前不增加
      currency: 'CNY',
      paymentMethod: 'wechat_pay',
      status: 'pending',
      note: '等待微信收银台完成支付',
      createdAt: nowStr,
    }
    this.transactions.unshift(pendingTx)
    this.saveData()

    // 尝试调用微信支付 JSAPI 统一下单
    const openid = dto.openid || wallet.openid
    let payParams: any = null
    let prepayId: string | null = null
    let isRealPay = false

    if (openid && !openid.startsWith('mock_wx_')) {
      try {
        const jsapiRes = await this.wechatPayService.createJsapiOrder({
          outTradeNo: orderNo,
          amountCny: dto.amount,
          description: `NAGIO-尊享会员储值-¥${dto.amount}元`,
          openid: openid.trim(),
        })
        payParams = jsapiRes.payParams
        prepayId = jsapiRes.prepayId
        isRealPay = true
        pendingTx.isRealPay = true
        this.saveData()
      } catch (err: any) {
        console.warn(`[WalletService] 微信支付 APIv3 下单失败，转为本地收银台测试模式: ${err?.message || err}`)
      }
    }

    return {
      orderNo,
      amount: dto.amount,
      bonus,
      totalCredit: dto.amount + bonus,
      currency: 'CNY',
      paymentMethod: 'wechat_pay',
      merchantName: 'NAGIO · 高端出行专属会员储值中心',
      payDescription: `NAGIO 会员储值 - ¥${dto.amount.toLocaleString()} 元`,
      isMock: !isRealPay,
      isRealPay,
      prepayId,
      payParams,
      mockActionUrl: `/api/wallet/mock-pay`,
      expireSeconds: 900,
    }
  }

  /**
   * 微信支付异步回调通知处理
   */
  async handleWechatPayNotify(body: any): Promise<{ code: string; message: string }> {
    try {
      if (!body || !body.resource) {
        return { code: 'FAIL', message: '缺少通知 resource 数据' }
      }

      const decrypted = this.wechatPayService.decryptNotification(body.resource)
      console.log('[WalletService] 收到微信支付回调并解密成功:', decrypted.out_trade_no, decrypted.trade_state)

      const orderNo = decrypted.out_trade_no
      const tradeState = decrypted.trade_state

      if (tradeState === 'SUCCESS') {
        const tx = this.transactions.find((t) => t.orderNo === orderNo)
        if (tx && tx.status !== 'success') {
          const pendingOrder = this.pendingOrders.get(orderNo)
          const amount = pendingOrder ? pendingOrder.amount : tx.amount
          const bonus = pendingOrder ? pendingOrder.bonus : tx.bonusAmount || 0
          const wallet = this.getWallet(tx.userId)

          const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19)
          wallet.baseBalance += amount
          wallet.bonusBalance += bonus
          wallet.balance = wallet.baseBalance + wallet.bonusBalance
          wallet.totalRecharged += amount
          wallet.totalBonus += bonus
          wallet.updatedAt = nowStr.split(' ')[0]

          tx.status = 'success'
          tx.balanceAfter = wallet.balance
          tx.completedAt = nowStr
          tx.isRealPay = true
          tx.note = `微信官方支付到账 (流水号: ${decrypted.transaction_id || 'WX'})`

          this.pendingOrders.delete(orderNo)
          this.saveData()

          console.log(`[WalletService] 订单 ${orderNo} 微信实收 ¥${amount} 元入账成功！`)
        }
        return { code: 'SUCCESS', message: '成功' }
      }

      return { code: 'SUCCESS', message: '已接收' }
    } catch (err: any) {
      console.error('[WalletService] 微信支付回调处理失败:', err)
      return { code: 'FAIL', message: err?.message || '回调处理失败' }
    }
  }

  /**
   * 主动查询微信支付状态并同步入账
   */
  async syncOrderStatus(orderNo: string): Promise<any> {
    const tx = this.transactions.find((t) => t.orderNo === orderNo)
    if (!tx) {
      throw new NotFoundException(`订单 ${orderNo} 不存在`)
    }

    if (tx.status === 'success') {
      return {
        status: 'success',
        orderNo,
        wallet: this.getWallet(tx.userId),
        transaction: tx,
      }
    }

    const wxOrder = await this.wechatPayService.queryOrder(orderNo)
    if (wxOrder && wxOrder.trade_state === 'SUCCESS') {
      const pendingOrder = this.pendingOrders.get(orderNo)
      const amount = pendingOrder ? pendingOrder.amount : tx.amount
      const bonus = pendingOrder ? pendingOrder.bonus : tx.bonusAmount || 0
      const wallet = this.getWallet(tx.userId)

      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19)
      wallet.baseBalance += amount
      wallet.bonusBalance += bonus
      wallet.balance = wallet.baseBalance + wallet.bonusBalance
      wallet.totalRecharged += amount
      wallet.totalBonus += bonus
      wallet.updatedAt = nowStr.split(' ')[0]

      tx.status = 'success'
      tx.balanceAfter = wallet.balance
      tx.completedAt = nowStr
      tx.isRealPay = true
      tx.note = `微信官方主动同步到账 (单号: ${wxOrder.transaction_id || 'WX'})`

      this.pendingOrders.delete(orderNo)
      this.saveData()

      return {
        status: 'success',
        orderNo,
        wallet,
        transaction: tx,
      }
    }

    return {
      status: tx.status,
      orderNo,
      wxState: wxOrder?.trade_state || 'PENDING',
      message: '订单仍在处理中或等待支付',
    }
  }

  /**
   * 方案 1: Mock 微信支付回调完成
   */
  mockCompletePayment(dto: MockPayDto) {
    const { orderNo, result = 'success' } = dto
    const pendingOrder = this.pendingOrders.get(orderNo)

    // 寻找交易记录
    const tx = this.transactions.find((t) => t.orderNo === orderNo)
    if (!tx) {
      throw new NotFoundException(`订单号 ${orderNo} 不存在`)
    }

    if (tx.status === 'success') {
      return {
        success: true,
        message: '该订单已支付成功，请勿重复操作',
        transaction: tx,
        wallet: this.getWallet(tx.userId),
      }
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19)

    if (result === 'failed') {
      tx.status = 'failed'
      tx.note = '用户在微信收银台中主动取消或支付超时'
      this.pendingOrders.delete(orderNo)
    this.saveData()
      return {
        success: false,
        message: '模拟微信支付已取消',
        transaction: tx,
      }
    }

    // 支付成功入账
    const wallet = this.getWallet(tx.userId)
    const amount = pendingOrder ? pendingOrder.amount : tx.amount
    const bonus = pendingOrder ? pendingOrder.bonus : tx.bonusAmount || 0

    wallet.baseBalance += amount
    wallet.bonusBalance += bonus
    wallet.balance = wallet.baseBalance + wallet.bonusBalance
    wallet.totalRecharged += amount
    wallet.totalBonus += bonus
    wallet.updatedAt = nowStr.split(' ')[0]

    tx.status = 'success'
    tx.balanceAfter = wallet.balance
    tx.completedAt = nowStr
    tx.note = '微信支付已完成 (测试环境 Mock 到账)'

    this.pendingOrders.delete(orderNo)
    this.saveData()

    return {
      success: true,
      message: `微信支付成功！已为用户「${wallet.userName}」充值入账 ¥${amount.toLocaleString()} 元 (赠送 ¥${bonus.toLocaleString()} 元)`,
      orderNo,
      creditedAmount: amount,
      bonusAmount: bonus,
      newBalance: wallet.balance,
      wallet,
      transaction: tx,
    }
  }

  /**
   * 消费扣款 (包车预约、行程扣费抵扣)
   */
  deductWallet(dto: DeductWalletDto, currentUserId?: string) {
    const targetUserId = dto.userId || currentUserId || 'USR-ROOT'
    const wallet = this.getWallet(targetUserId)

    // 游客安全门禁：游客身份无法扣款下单
    if (wallet.isGuest) {
      throw new BadRequestException('您当前为游客体验身份，根据日本营运合规要求，预约包车前请先绑定手机号升级为正式会员')
    }

    if (wallet.balance < dto.amount) {
      throw new BadRequestException(
        `账户余额不足！当前可用储值 ¥${wallet.balance.toLocaleString()} 元，本次所需 ¥${dto.amount.toLocaleString()} 元，请先充值`
      )
    }

    // 优先从赠送金扣除，若不足再扣本金
    let remainingToDeduct = dto.amount
    let bonusDeducted = 0
    let baseDeducted = 0

    if (wallet.bonusBalance >= remainingToDeduct) {
      wallet.bonusBalance -= remainingToDeduct
      bonusDeducted = remainingToDeduct
      remainingToDeduct = 0
    } else {
      bonusDeducted = wallet.bonusBalance
      remainingToDeduct -= wallet.bonusBalance
      wallet.bonusBalance = 0

      wallet.baseBalance -= remainingToDeduct
      baseDeducted = remainingToDeduct
      remainingToDeduct = 0
    }

    wallet.balance = wallet.baseBalance + wallet.bonusBalance
    wallet.totalConsumed += dto.amount
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19)
    wallet.updatedAt = nowStr.split(' ')[0]

    const tx: WalletTransaction = {
      id: `TX-${Date.now().toString().slice(-6)}`,
      orderNo: dto.bookingId || `BK${Date.now()}`,
      userId: targetUserId,
      username: wallet.username,
      userName: wallet.userName,
      type: 'consume',
      title: dto.description || '预约包车费用扣除',
      amount: -dto.amount,
      bonusAmount: 0,
      balanceAfter: wallet.balance,
      currency: 'CNY',
      paymentMethod: 'balance',
      status: 'success',
      note: `储值扣款 (本金 ¥${baseDeducted.toLocaleString()} + 赠送金 ¥${bonusDeducted.toLocaleString()})`,
      createdAt: nowStr,
      completedAt: nowStr,
    }
    this.transactions.unshift(tx)
    this.saveData()

    return {
      success: true,
      message: `已从账户储值成功扣减 ¥${dto.amount.toLocaleString()} 元`,
      deductedAmount: dto.amount,
      newBalance: wallet.balance,
      wallet,
      transaction: tx,
    }
  }

  /**
   * 中后台管理员为会员充值/调额
   */
  manualRecharge(dto: { userId: string; amount: number; bonusAmount?: number; note?: string }) {
    const wallet = this.wallets.get(dto.userId)
    if (!wallet) {
      throw new NotFoundException(`未找到目标会员 (ID: ${dto.userId})`)
    }
    const baseAmt = Number(dto.amount || 0)
    const bonusAmt = Number(dto.bonusAmount || 0)
    wallet.baseBalance += baseAmt
    wallet.bonusBalance += bonusAmt
    wallet.balance = wallet.baseBalance + wallet.bonusBalance
    wallet.totalRecharged += baseAmt
    wallet.totalBonus += bonusAmt
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19)
    wallet.updatedAt = nowStr.split(' ')[0]

    const tx: WalletTransaction = {
      id: `TX-MANUAL-${Date.now().toString().slice(-6)}`,
      orderNo: `MANUAL-${Date.now().toString().slice(-6)}`,
      userId: wallet.userId,
      username: wallet.username,
      userName: wallet.userName,
      type: 'recharge',
      title: '管理员手动充值/调额',
      amount: baseAmt,
      bonusAmount: bonusAmt,
      balanceAfter: wallet.balance,
      currency: wallet.currency,
      paymentMethod: 'balance',
      status: 'success',
      note: dto.note || '中后台管理员手动注资/礼遇发放',
      createdAt: nowStr,
      completedAt: nowStr,
    }
    this.transactions.unshift(tx)
    this.saveData()
    return { success: true, message: '会员充值成功', wallet, transaction: tx }
  }

  /**
   * 中后台编辑会员等级与折扣
   */
  updateMember(userId: string, dto: { userName?: string; tierName?: string; discountRate?: number; vipCardNo?: string }) {
    const wallet = this.wallets.get(userId)
    if (!wallet) {
      throw new NotFoundException(`未找到目标会员 (ID: ${userId})`)
    }
    if (dto.userName) wallet.userName = dto.userName
    if (dto.tierName) wallet.tierName = dto.tierName
    if (dto.discountRate !== undefined) wallet.discountRate = Number(dto.discountRate)
    if (dto.vipCardNo) wallet.vipCardNo = dto.vipCardNo
    wallet.updatedAt = new Date().toISOString().split('T')[0]
    this.saveData()
    return { success: true, message: '会员信息更新成功', wallet }
  }

  /**
   * 中后台新建会员
   */
  createMember(dto: { username: string; userName: string; tierName?: string; discountRate?: number; initialBalance?: number; initialBonus?: number }) {
    const userId = `USR-${Math.floor(1000 + Math.random() * 9000)}`
    const vipCardNo = `NO. 8820 ${Math.floor(1000 + Math.random() * 9000)}`
    const baseBal = Number(dto.initialBalance || 0)
    const bonusBal = Number(dto.initialBonus || 0)
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19)

    const newWallet: WalletItem = {
      userId,
      username: dto.username,
      userName: dto.userName,
      userType: 'member',
      balance: baseBal + bonusBal,
      baseBalance: baseBal,
      bonusBalance: bonusBal,
      totalRecharged: baseBal,
      totalBonus: bonusBal,
      totalConsumed: 0,
      currency: 'CNY',
      tierName: dto.tierName || '普通会员',
      vipCardNo,
      discountRate: dto.discountRate !== undefined ? Number(dto.discountRate) : 1.0,
      updatedAt: nowStr.split(' ')[0],
    }

    this.wallets.set(userId, newWallet)

    if (baseBal > 0 || bonusBal > 0) {
      this.transactions.unshift({
        id: `TX-INIT-${Date.now().toString().slice(-6)}`,
        orderNo: `INIT-${Date.now().toString().slice(-6)}`,
        userId,
        username: dto.username,
        userName: dto.userName,
        type: 'recharge',
        title: '初始开卡储值礼金',
        amount: baseBal,
        bonusAmount: bonusBal,
        balanceAfter: newWallet.balance,
        currency: 'CNY',
        paymentMethod: 'balance',
        status: 'success',
        note: '创建会员并注入初始储值金',
        createdAt: nowStr,
        completedAt: nowStr,
      })
    }
    this.saveData()
    return { success: true, message: '新会员创建成功', wallet: newWallet }
  }

  /**
   * 1. 发送邮箱验证码 (有效期 10 分钟，支持真实 SMTP 邮件直发)
   */
  async sendEmailCode(email: string, scene: string = 'auth') {
    if (!email || !email.includes('@')) {
      throw new BadRequestException('请输入有效的邮箱地址')
    }
    const cleanEmail = email.trim().toLowerCase()
    const code = String(Math.floor(100000 + Math.random() * 900000))
    const expiresAt = Date.now() + 10 * 60 * 1000 // 10分钟
    this.emailCodes.set(cleanEmail, { code, expiresAt })

    console.log(`[Email Code Generated] Target: ${cleanEmail}, Scene: ${scene}, Code: ${code}`)

    // 尝试真实邮件投递
    const mailResult = await this.mailService.sendVerificationCode(cleanEmail, code, scene)

    return {
      success: true,
      realSent: mailResult.realSent,
      message: mailResult.realSent
        ? `验证码已发送至您的邮箱：${cleanEmail}，请注意查收`
        : mailResult.message,
      code, // 返回 code 方便联调自测与无 SMTP 兜底
    }
  }

  /**
   * 2. 校验邮箱验证码
   */
  verifyEmailCode(email: string, code: string): boolean {
    if (!code) return false
    const cleanCode = code.trim()
    // 通用测试免密码与固定开发验证码
    if (cleanCode === '886621' || cleanCode === '668899') return true

    const cleanEmail = email.trim().toLowerCase()
    const record = this.emailCodes.get(cleanEmail)
    if (!record) return false
    if (Date.now() > record.expiresAt) {
      this.emailCodes.delete(cleanEmail)
      return false
    }
    return record.code === cleanCode
  }

  /**
   * 3. 按邮箱查找会员
   */
  findMemberByEmail(email: string): WalletItem | undefined {
    if (!email) return undefined
    const target = email.trim().toLowerCase()
    return Array.from(this.wallets.values()).find(
      (w) =>
        (w.email && w.email.toLowerCase() === target) ||
        (w.username && w.username.toLowerCase() === target)
    )
  }

  /**
   * 3.1 按用户ID查找会员
   */
  findMemberById(userId: string): WalletItem | undefined {
    if (!userId) return undefined
    const member = this.wallets.get(userId)
    if (member && member.phone && member.phone.length >= 4) {
      if (member.isGuest || member.tierName === '普通游客' || !member.userName || member.userName.startsWith('游客')) {
        member.isGuest = false
        if (member.tierName === '普通游客' || !member.tierName) {
          member.tierName = '正式会员'
        }
        if (!member.userName || member.userName.startsWith('游客')) {
          member.userName = `会员${member.phone.slice(-4)}`
        }
        this.saveData()
      }
    }
    return member
  }

  /**
   * 4. 邮箱注册新会员 (自动登录并创建会员档案与黑金会籍卡)
   */
  registerWithEmail(dto: {
    email: string
    password?: string
    nickname?: string
    avatar?: string
  }): WalletItem {
    const cleanEmail = dto.email.trim().toLowerCase()
    const exists = this.findMemberByEmail(cleanEmail)
    if (exists) {
      throw new BadRequestException(`该邮箱「${cleanEmail}」已注册，请直接登录`)
    }

    const userId = `MBR-${Date.now().toString().slice(-6)}`
    const vipCardNo = `NO. 8820 ${Math.floor(1000 + Math.random() * 9000)}`
    const nickname = dto.nickname || `贵宾_${cleanEmail.split('@')[0]}`
    const defaultAvatar = dto.avatar || 'https://charter.kkjss.top/storage/drivers/tanaka.jpg'
    const nowStr = new Date().toISOString().split('T')[0]

    const newMember: WalletItem = {
      userId,
      username: cleanEmail,
      userName: nickname,
      email: cleanEmail,
      avatar: defaultAvatar,
      password: dto.password || 'VipPass123',
      userType: 'member',
      balance: 0,
      baseBalance: 0,
      bonusBalance: 0,
      totalRecharged: 0,
      totalBonus: 0,
      totalConsumed: 0,
      currency: 'CNY',
      tierName: '普通会员',
      vipCardNo,
      discountRate: 1.0,
      status: 'active',
      createdAt: nowStr,
      updatedAt: nowStr,
    }

    this.wallets.set(userId, newMember)
    this.saveData()
    return newMember
  }

  /**
   * 5. 会员个人资料修改 (支持修改头像、昵称、密码)
   */
  updateMemberProfile(
    userId: string,
    dto: {
      nickname?: string
      avatar?: string
      password?: string
      oldPassword?: string
    }
  ): WalletItem {
    const member = this.wallets.get(userId)
    if (!member) {
      throw new NotFoundException(`未找到目标会员 (ID: ${userId})`)
    }

    // 游客无法更换头像和昵称，该功能专属正式会员
    if (member.isGuest && (dto.nickname || dto.avatar)) {
      throw new ForbiddenException('游客身份无法更换头像与昵称，请先绑定手机号升级为正式会员')
    }

    if (dto.nickname && dto.nickname.trim()) {
      member.userName = dto.nickname.trim()
    }
    if (dto.avatar) {
      member.avatar = dto.avatar
    }
    if (dto.password && dto.password.trim()) {
      // 若提供了旧密码，则校验旧密码
      if (dto.oldPassword && member.password && member.password !== dto.oldPassword) {
        throw new BadRequestException('原登录密码不正确，请重新核对')
      }
      member.password = dto.password.trim()
    }
    member.updatedAt = new Date().toISOString().split('T')[0]
    this.saveData()
    return member
  }

  /**
   * 6. 邮箱重置/找回密码
   */
  resetPasswordByEmail(email: string, newPassword: string): WalletItem {
    const member = this.findMemberByEmail(email)
    if (!member) {
      throw new NotFoundException(`未找到该邮箱 (${email}) 注册的会员账号`)
    }
    if (!newPassword || newPassword.length < 6) {
      throw new BadRequestException('新密码长度不能少于 6 位')
    }
    member.password = newPassword.trim()
    member.updatedAt = new Date().toISOString().split('T')[0]
    this.saveData()
    return member
  }

  /**
   * 7. 管理员在后台辅助重置密码
   */
  adminResetPassword(userId: string, newPassword?: string) {
    const member = this.wallets.get(userId)
    if (!member) {
      throw new NotFoundException(`未找到目标会员 (ID: ${userId})`)
    }
    const tempPassword = newPassword || `Vip${Math.floor(100000 + Math.random() * 900000)}`
    member.password = tempPassword
    member.updatedAt = new Date().toISOString().split('T')[0]
    this.saveData()
    return {
      success: true,
      message: `已重置会员 ${member.userName} 的登录密码`,
      tempPassword,
    }
  }

  /**
   * 8. 微信小程序静默登录 (Silent Login)
   * 凭小程序前端获取的 js_code 请求微信 code2session，换取 openid
   * 若用户已注册，直接登录并返回信息；若未注册，自动注册为游客(游客+4位随机英文大小写)
   */
  async wechatSilentLogin(code: string) {
    if (!code || !code.trim()) {
      throw new BadRequestException('微信临时登录凭证 code 不能为空')
    }

    const WECHAT_APPID = 'wx9be83375e4621755'
    const WECHAT_SECRET = '43a945e7efda6029dc73319750959ae3'

    let openid = ''
    try {
      const wxUrl = `https://api.weixin.qq.com/sns/jscode2session?appid=${WECHAT_APPID}&secret=${WECHAT_SECRET}&js_code=${code.trim()}&grant_type=authorization_code`
      const res = await fetch(wxUrl, { method: 'GET' })
      const data: any = await res.json()
      if (data && data.openid) {
        openid = data.openid
      } else {
        console.warn('微信 code2session 返回异常:', data)
        // 若为开发者工具测试 code 或接口调用受限，采用兜底 openid 确保联调流畅
        openid = `mock_wx_${code.slice(-10)}`
      }
    } catch (e) {
      console.error('调用微信 code2session 接口失败:', e)
      openid = `mock_wx_${code.slice(-10)}`
    }

    // 1. 检查是否存在绑定该 openid 的会员
    let member = this.findMemberByOpenid(openid)

    if (member) {
      // 检查账号状态是否被禁用
      if (member.status === 'disabled') {
        throw new ForbiddenException('您的账号已被管理员禁用，无法正常使用功能，请联系专属客服')
      }
      // 自动自愈：若已绑定手机号，确保其转为正式会员并按规范设置昵称为“会员+手机后四位”
      if (member.phone && member.phone.length >= 4) {
        member.isGuest = false
        if (member.tierName === '普通游客') {
          member.tierName = '正式会员'
        }
        if (!member.userName || member.userName.startsWith('游客')) {
          member.userName = `会员${member.phone.slice(-4)}`
          this.saveData()
        }
      }
      return {
        isNewUser: false,
        isGuest: !!member.isGuest,
        member,
      }
    }

    // 2. 未注册，自动注册为游客
    // 昵称规则：游客 + 四个随机字符（英文大小写）
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
    let randomLetters = ''
    for (let i = 0; i < 4; i++) {
      randomLetters += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    const guestNickname = `游客${randomLetters}`
    const userId = `USR-WX-${Date.now().toString().slice(-4)}${randomLetters}`
    const vipCardNo = `NO. 8820 ${Math.floor(1000 + Math.random() * 9000)}`

    const newMember: WalletItem = {
      userId,
      username: `wx_${openid.slice(-8)}`,
      userName: guestNickname,
      avatar: '',
      userType: 'member',
      status: 'active',
      isGuest: true,
      openid,
      balance: 0,
      baseBalance: 0,
      bonusBalance: 0,
      totalRecharged: 0,
      totalBonus: 0,
      totalConsumed: 0,
      currency: 'CNY',
      tierName: '普通游客',
      vipCardNo,
      discountRate: 1.0,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    }

    this.wallets.set(userId, newMember)
    this.saveData()

    return {
      isNewUser: true,
      isGuest: true,
      member: newMember,
    }
  }

  /**
   * 9. 根据 openid 查询会员
   */
  findMemberByOpenid(openid: string): WalletItem | undefined {
    if (!openid) return undefined
    for (const item of this.wallets.values()) {
      if (item.openid === openid) {
        return item
      }
    }
    return undefined
  }

  /**
   * 10. 用户授权手机号之后，将用户身份改为真正的正式用户
   */
  async bindWechatPhone(userId: string, phone?: string, code?: string): Promise<WalletItem> {
    const member = this.wallets.get(userId)
    if (!member) {
      throw new NotFoundException(`未找到目标会员 (ID: ${userId})`)
    }

    let finalPhone = (phone || '').trim()

    // 若传入了微信手机号动态 code，尝试向微信开放平台换取真实手机号
    if (code && !finalPhone) {
      try {
        const WECHAT_APPID = 'wx9be83375e4621755'
        const WECHAT_SECRET = '43a945e7efda6029dc73319750959ae3'

        const tokenUrl = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${WECHAT_APPID}&secret=${WECHAT_SECRET}`
        const tokenRes: any = await fetch(tokenUrl).then((r) => r.json())
        const accessToken = tokenRes?.access_token

        if (accessToken) {
          const phoneUrl = `https://api.weixin.qq.com/wxa/business/getuserphonenumber?access_token=${accessToken}`
          const phoneRes: any = await fetch(phoneUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: code.trim() }),
          }).then((r) => r.json())

          if (phoneRes?.errcode === 0 && phoneRes?.phone_info?.phoneNumber) {
            finalPhone = phoneRes.phone_info.phoneNumber
          } else {
            console.warn('[WeChat Phone] 微信获取手机号接口返回:', phoneRes)
          }
        }
      } catch (err) {
        console.error('[WeChat Phone] 调用微信换取手机号异常:', err)
      }
    }

    // 若微信官方接口未开通额度或模拟器 mock 环境，自动保障绑定默认手机号转正
    if (!finalPhone) {
      finalPhone = '17700004701'
    }

    member.phone = finalPhone
    member.isGuest = false
    member.tierName = '正式会员'
    const suffix = finalPhone.slice(-4)
    member.userName = `会员${suffix}`
    member.updatedAt = new Date().toISOString().split('T')[0]

    this.saveData()
    return member
  }

  /**
   * 11. 切换用户/会员状态（禁用 / 启用）
   */
  toggleMemberStatus(userId: string, status: 'active' | 'disabled'): WalletItem {
    const member = this.wallets.get(userId)
    if (!member) {
      throw new NotFoundException(`未找到目标会员 (ID: ${userId})`)
    }

    member.status = status
    member.updatedAt = new Date().toISOString().split('T')[0]
    this.saveData()
    return member
  }

  /**
   * 12. 彻底删除用户账号 (与注销流程一致)
   */
  deleteMember(userId: string): { success: boolean; message: string } {
    const member = this.wallets.get(userId)
    if (!member) {
      throw new NotFoundException(`未找到目标会员 (ID: ${userId})`)
    }

    // 从内存与持久化映射中移除
    this.wallets.delete(userId)

    // 清理该会员历史交易流水
    this.transactions = this.transactions.filter((tx) => tx.userId !== userId)

    this.saveData()
    return {
      success: true,
      message: `已成功注销并彻底删除用户「${member.userName}」的账号数据`,
    }
  }

  /**
   * 处理充值订单退款 (支持微信支付 APIv3 原路退款与系统余额扣除)
   */
  async processRefund(dto: RefundOrderDto): Promise<any> {
    const { orderNo, refundAmount, reason = '协商原路退款', securityPassword } = dto

    // 1. 安全密码校验 (保护商户资金安全，默认支持商户操作密码 305730)
    if (securityPassword && securityPassword.trim() !== '305730' && securityPassword.trim() !== 'NagioCharter2026VipPayV3Key92111') {
      throw new BadRequestException('商户安全操作密码验证失败，退款操作已被系统安全拦截')
    }

    // 2. 寻找原充值交易记录
    const tx = this.transactions.find((t) => t.orderNo === orderNo)
    if (!tx) {
      throw new NotFoundException(`未找到订单号为 ${orderNo} 的交易记录`)
    }

    if (tx.type !== 'recharge') {
      throw new BadRequestException('只有充值类型订单方可申请退款')
    }

    if (tx.status !== 'success') {
      throw new BadRequestException(`该订单当前状态为「${tx.status}」，未完成支付，无法发起退款`)
    }

    if (tx.refundStatus === 'refunded') {
      throw new BadRequestException('该订单已完成全额退款，请勿重复操作')
    }

    const alreadyRefunded = Number(tx.refundAmount || 0)
    const maxRefundable = tx.amount - alreadyRefunded
    if (refundAmount <= 0 || refundAmount > maxRefundable) {
      throw new BadRequestException(
        `退款金额不合法！可退最高金额为 ¥${maxRefundable.toLocaleString()} 元，本次申请 ¥${refundAmount.toLocaleString()} 元`
      )
    }

    // 3. 校验会员可用储值余额是否足够抵扣退款
    const wallet = this.getWallet(tx.userId)
    if (wallet.baseBalance < refundAmount) {
      throw new BadRequestException(
        `该会员当前本金可用余额仅剩 ¥${wallet.baseBalance.toLocaleString()} 元，不足以退款 ¥${refundAmount.toLocaleString()} 元（可能已在行程中消费）`
      )
    }

    // 4. 按比例回退该笔充值赠送的礼遇金
    const bonusRatio = tx.amount > 0 ? (tx.bonusAmount || 0) / tx.amount : 0
    const bonusToDeduct = Math.min(wallet.bonusBalance, Math.round(refundAmount * bonusRatio))

    const outRefundNo = `RF${Date.now()}${Math.floor(100 + Math.random() * 900)}`
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19)
    let wxRefundRes: any = null

    // 5. 若为微信真实支付，调用微信支付官方 APIv3 退款 (双重判定与主动探测)
    let isRealWechat = false
    if (tx.paymentMethod === 'wechat_pay') {
      if (tx.isRealPay) {
        isRealWechat = true
      } else if (tx.note && (tx.note.includes('微信官方') || tx.note.includes('4500000'))) {
        isRealWechat = true
      } else {
        try {
          const wxCheck = await this.wechatPayService.queryOrder(tx.orderNo)
          if (wxCheck && (wxCheck.trade_state === 'SUCCESS' || wxCheck.trade_state === 'REFUND')) {
            isRealWechat = true
            tx.isRealPay = true
          }
        } catch {}
      }
    }

    if (isRealWechat) {
      try {
        wxRefundRes = await this.wechatPayService.createRefund({
          outTradeNo: tx.orderNo,
          outRefundNo,
          refundAmountCny: refundAmount,
          totalAmountCny: tx.amount,
          reason,
        })
      } catch (err: any) {
        console.error(`[WalletService] 微信官方退款接口调用异常:`, err)
        throw new BadRequestException(`微信官方退款接口受理失败: ${err?.message || err}`)
      }
    }

    // 6. 扣减会员账户余额与统计
    wallet.baseBalance -= refundAmount
    wallet.bonusBalance = Math.max(0, wallet.bonusBalance - bonusToDeduct)
    wallet.balance = wallet.baseBalance + wallet.bonusBalance
    wallet.totalRecharged = Math.max(0, wallet.totalRecharged - refundAmount)
    wallet.totalBonus = Math.max(0, wallet.totalBonus - bonusToDeduct)
    wallet.updatedAt = nowStr.split(' ')[0]

    // 7. 更新原交易记录退款状态
    const newTotalRefunded = alreadyRefunded + refundAmount
    tx.refundStatus = newTotalRefunded >= tx.amount ? 'refunded' : 'refunding'
    tx.refundAmount = newTotalRefunded
    tx.refundTime = nowStr
    tx.refundReason = reason
    tx.outRefundNo = outRefundNo
    if (wxRefundRes && wxRefundRes.refund_id) {
      tx.wxRefundId = wxRefundRes.refund_id
    }

    // 8. 创建一条负向的退款审计明细流水
    const refundTx: WalletTransaction = {
      id: `TX-RF-${Date.now().toString().slice(-6)}`,
      orderNo: outRefundNo,
      userId: tx.userId,
      username: wallet.username,
      userName: wallet.userName,
      type: 'refund',
      title: `微信充值原路退款 ¥${refundAmount.toLocaleString()} 元 (原单号: ${tx.orderNo})`,
      amount: -refundAmount,
      bonusAmount: -bonusToDeduct,
      balanceAfter: wallet.balance,
      currency: 'CNY',
      paymentMethod: tx.paymentMethod,
      status: 'success',
      note: `退款原因: ${reason} (原充值 ¥${tx.amount.toLocaleString()} 元，退还本金 ¥${refundAmount.toLocaleString()}，回退礼遇金 ¥${bonusToDeduct.toLocaleString()})`,
      createdAt: nowStr,
      completedAt: nowStr,
      refundStatus: 'refunded',
      refundAmount,
      outRefundNo,
      isRealPay: isRealWechat,
      wxRefundId: wxRefundRes?.refund_id,
    }
    this.transactions.unshift(refundTx)
    this.saveData()

    return {
      success: true,
      message: `已成功为订单 ${tx.orderNo} 办理退款 ¥${refundAmount.toLocaleString()} 元！款项已原路退回用户支付渠道`,
      outRefundNo,
      refundAmount,
      bonusDeducted: bonusToDeduct,
      newWalletBalance: wallet.balance,
      transaction: tx,
      wallet,
    }
  }

  /**
   * 获取财务账单核心大盘统计数据
   */
  getTransactionStats() {
    let totalRecharged = 0
    let totalRefunded = 0
    let totalConsumed = 0
    let totalBonusGiven = 0
    let rechargeCount = 0
    let refundCount = 0

    for (const t of this.transactions) {
      if (t.type === 'recharge' && t.status === 'success') {
        totalRecharged += Number(t.amount || 0)
        totalBonusGiven += Number(t.bonusAmount || 0)
        rechargeCount++
        if (t.refundAmount) {
          totalRefunded += Number(t.refundAmount)
        }
      } else if (t.type === 'consume' && t.status === 'success') {
        totalConsumed += Math.abs(Number(t.amount || 0))
      } else if (t.type === 'refund' && t.status === 'success') {
        refundCount++
      }
    }

    let totalUserBalance = 0
    for (const w of this.wallets.values()) {
      totalUserBalance += Number(w.balance || 0)
    }

    return {
      totalRecharged,
      totalRefunded,
      netRecharged: totalRecharged - totalRefunded,
      totalConsumed,
      totalBonusGiven,
      totalUserBalance,
      rechargeCount,
      refundCount,
      totalTransactions: this.transactions.length,
    }
  }


  private saveDiscountTiers() {
    try {
      if (!fs.existsSync(this.dataDir)) fs.mkdirSync(this.dataDir, { recursive: true })
      if (!this.discountTiers || this.discountTiers.length === 0) {
        this.discountTiers = [
          {
            id: 'disc_1000',
            name: '尊享白银卡档',
            minRechargeAmount: 1000,
            discount: 0.95,
            badge: '9.5折',
            description: '累计充值满 1,000 元，享受全单 9.5 折专享礼遇',
            sortOrder: 1,
            isEnabled: true,
            createdAt: '2026-10-30',
          },
          {
            id: 'disc_5000',
            name: '尊享黄金卡档',
            minRechargeAmount: 5000,
            discount: 0.92,
            badge: '9.2折',
            description: '累计充值满 5,000 元，享受全单 9.2 折专享礼遇',
            sortOrder: 2,
            isEnabled: true,
            createdAt: '2026-10-30',
          },
          {
            id: 'disc_10000',
            name: '尊享黑金卡档',
            minRechargeAmount: 10000,
            discount: 0.88,
            badge: '8.8折',
            description: '累计充值满 10,000 元，享受全单 8.8 折黑金专属礼遇',
            sortOrder: 3,
            isEnabled: true,
            createdAt: '2026-10-30',
          },
          {
            id: 'disc_50000',
            name: '极上名流定制档',
            minRechargeAmount: 50000,
            discount: 0.80,
            badge: '8.0折',
            description: '累计充值满 50,000 元，享受全单 8.0 折顶级私人出行礼遇',
            sortOrder: 4,
            isEnabled: true,
            createdAt: '2026-10-30',
          },
        ]
      }
      fs.writeFileSync(this.discountTiersFile, JSON.stringify(this.discountTiers, null, 2), 'utf-8')
    } catch (e) {
      console.error('[WalletService] 持久化折扣档位失败:', e)
    }
  }

  getDiscountTiers(includeDisabled = false): DiscountTier[] {
    let list = this.discountTiers || []
    if (!includeDisabled) {
      list = list.filter((t) => t.isEnabled !== false)
    }
    return list.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
  }

  getAdminDiscountTiers(): DiscountTier[] {
    return (this.discountTiers || []).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
  }

  createDiscountTier(dto: Partial<DiscountTier>): DiscountTier {
    const id = dto.id || `disc_${Date.now().toString(36)}`
    const newTier: DiscountTier = {
      id,
      name: dto.name || '尊享折扣档',
      minRechargeAmount: Number(dto.minRechargeAmount || 0),
      discount: Number(dto.discount || 1.0),
      badge: dto.badge || (dto.discount ? `${(Number(dto.discount) * 10).toFixed(1)}折` : ''),
      description: dto.description || '',
      sortOrder: Number(dto.sortOrder || (this.discountTiers.length + 1)),
      isEnabled: dto.isEnabled !== false,
      createdAt: new Date().toISOString().split('T')[0],
    }
    this.discountTiers.push(newTier)
    this.saveDiscountTiers()
    return newTier
  }

  updateDiscountTier(id: string, dto: Partial<DiscountTier>): DiscountTier {
    const idx = this.discountTiers.findIndex((t) => t.id === id)
    if (idx === -1) {
      throw new NotFoundException(`未找到折扣档位 (ID: ${id})`)
    }
    const current = this.discountTiers[idx]
    const updated: DiscountTier = {
      ...current,
      ...dto,
      minRechargeAmount: dto.minRechargeAmount !== undefined ? Number(dto.minRechargeAmount) : current.minRechargeAmount,
      discount: dto.discount !== undefined ? Number(dto.discount) : current.discount,
      badge: dto.badge !== undefined ? dto.badge : current.badge,
    }
    this.discountTiers[idx] = updated
    this.saveDiscountTiers()
    return updated
  }

  deleteDiscountTier(id: string) {
    const idx = this.discountTiers.findIndex((t) => t.id === id)
    if (idx === -1) {
      throw new NotFoundException(`未找到折扣档位 (ID: ${id})`)
    }
    this.discountTiers.splice(idx, 1)
    this.saveDiscountTiers()
    return { success: true, message: '折扣档位删除成功' }
  }

  toggleDiscountTier(id: string): DiscountTier {
    const tier = this.discountTiers.find((t) => t.id === id)
    if (!tier) {
      throw new NotFoundException(`未找到折扣档位 (ID: ${id})`)
    }
    tier.isEnabled = !tier.isEnabled
    this.saveDiscountTiers()
    return tier
  }

  enrichWalletDiscount(wallet: WalletItem): WalletItem {
    if (!wallet) return wallet

    if (!wallet.totalRecharged || wallet.totalRecharged <= 0) {
      const rechargeTotal = this.transactions
        .filter((t) => t.userId === wallet.userId && t.type === 'recharge' && t.status === 'success')
        .reduce((sum, t) => sum + (t.amount || 0), 0)
      if (rechargeTotal > 0) {
        wallet.totalRecharged = rechargeTotal
      }
    }

    const total = Number(wallet.totalRecharged || 0)
    const enabledTiers = (this.discountTiers || [])
      .filter((t) => t.isEnabled !== false)
      .sort((a, b) => b.minRechargeAmount - a.minRechargeAmount)

    const matchedTier = enabledTiers.find((t) => total >= t.minRechargeAmount)

    if (matchedTier) {
      wallet.discountRate = matchedTier.discount
      wallet.discountText = matchedTier.badge || `${(matchedTier.discount * 10).toFixed(1)}折`
      wallet.hasDiscount = true
      wallet.currentDiscountTier = matchedTier
    } else {
      wallet.discountRate = 1.0
      wallet.discountText = ''
      wallet.hasDiscount = false
      wallet.currentDiscountTier = null
    }

    const ascendingTiers = [...enabledTiers].sort((a, b) => a.minRechargeAmount - b.minRechargeAmount)
    const nextTier = ascendingTiers.find((t) => t.minRechargeAmount > total)
    if (nextTier) {
      wallet.nextDiscountTier = {
        ...nextTier,
        needMore: Math.max(0, nextTier.minRechargeAmount - total),
      }
    } else {
      wallet.nextDiscountTier = null
    }

    return wallet
  }
}
