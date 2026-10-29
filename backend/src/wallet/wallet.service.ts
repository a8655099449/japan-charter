import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common'
import * as fs from 'fs'
import * as path from 'path'
import {
  WalletItem,
  RechargeTier,
  WalletTransaction,
} from './entities/wallet.entity.js'
import { CreateRechargeDto, MockPayDto, DeductWalletDto } from './dto/recharge.dto.js'
import { UsersService } from '../users/users.service.js'
import { MailService } from '../mail/mail.service.js'

@Injectable()
export class WalletService {
  constructor(
    private readonly usersService: UsersService,
    private readonly mailService: MailService,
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
    } catch (e) {
      console.warn('[WalletService] 加载持久化会员数据异常，初始化为空数据:', e)
      this.wallets = new Map()
      this.transactions = []
    }
  }

  private saveData() {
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
  private tiers: RechargeTier[] = [
    {
      id: 'tier_5000',
      name: '5,000 元礼遇档',
      amount: 5000,
      bonus: 300,
      currency: 'CNY',
      rmbEstimate: '5,000 元',
      description: '全日包车专享 8.8 折，赠 300 元专属抵扣礼遇金',
      benefits: [
        '全日包车专享 8.8 折',
        '赠 300 元礼遇赠金',
        '专属在日管家行前协调',
        '丰田埃尔法 VIP 优先派车',
      ],
    },
    {
      id: 'tier_10000',
      name: '10,000 元尊荣档',
      amount: 10000,
      bonus: 800,
      currency: 'CNY',
      rmbEstimate: '10,000 元',
      tag: '热荐 · 赠8%',
      description: '赠 800 元礼遇金 + 尊享优先调度保障',
      benefits: [
        '全日包车专享 8.8 折',
        '赠 800 元礼遇赠金',
        '专机级机场接送机优先通道',
        '金牌五星组长司导专属服务',
      ],
    },
    {
      id: 'tier_20000',
      name: '20,000 元黑金极上档',
      amount: 20000,
      bonus: 2000,
      currency: 'CNY',
      rmbEstimate: '20,000 元',
      tag: '尊享',
      description: '高端深度定制行程专享 + 赠 2,000 元礼遇金',
      benefits: [
        '全日包车专享 8.8 折',
        '赠 2,000 元礼遇赠金',
        '丰田世纪 / 雷克萨斯 LM500h 优先派车保障',
        '稀缺米其林怀石料亭免费协约预订',
      ],
    },
    {
      id: 'tier_50000',
      name: '50,000 元名流定制档',
      amount: 50000,
      bonus: 6000,
      currency: 'CNY',
      rmbEstimate: '50,000 元',
      tag: '极上',
      description: '名门高尔夫与全日本全境 VIP 专车调度 + 赠 6,000 元',
      benefits: [
        '全单 8.8 折专享黑金会员价',
        '赠 6,000 元礼遇赠金',
        '全日本各城市 30 分钟应急车辆调度',
        '多日环岛行程专属行程总监定制',
      ],
    },
    {
      id: 'tier_100_test',
      name: '100 元体验档',
      amount: 100,
      bonus: 10,
      currency: 'CNY',
      rmbEstimate: '100 元',
      tag: '体验',
      description: '用于微信支付与储值抵扣全链路快捷测试体验',
      benefits: ['全单 8.8 折专享会员价', '用于微信支付极速验证'],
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

  getTiers(): RechargeTier[] {
    return this.tiers
  }

  getWallet(userId: string): WalletItem {
    const existing = this.wallets.get(userId)
    if (existing) return existing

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
    return newWallet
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
  createRechargeOrder(dto: CreateRechargeDto, currentUserId?: string) {
    const targetUserId = dto.userId || currentUserId || 'USR-ROOT'
    const wallet = this.getWallet(targetUserId)

    let bonus = dto.bonus || 0
    if (dto.tierId) {
      const tier = this.tiers.find((t) => t.id === dto.tierId)
      if (tier) {
        bonus = tier.bonus
      }
    }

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

    return {
      orderNo,
      amount: dto.amount,
      bonus,
      totalCredit: dto.amount + bonus,
      currency: 'CNY',
      paymentMethod: 'wechat_pay',
      merchantName: '雅行日本 · 高端出行专属会员储值中心',
      payDescription: `雅行日本会员储值 - ${dto.amount.toLocaleString()} 元`,
      // 方案 1 Mock 收银台配置
      isMock: true,
      mockActionUrl: `/api/wallet/mock-pay`,
      expireSeconds: 900,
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
    return this.wallets.get(userId)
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
      avatar: 'https://charter.kkjss.top/storage/concierge/concierge_avatar.jpg',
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
  bindWechatPhone(userId: string, phone: string): WalletItem {
    const member = this.wallets.get(userId)
    if (!member) {
      throw new NotFoundException(`未找到目标会员 (ID: ${userId})`)
    }

    member.phone = phone.trim()
    member.isGuest = false
    member.tierName = '正式会员'
    member.discountRate = 0.88 // 尊享 8.8 折专享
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

}
