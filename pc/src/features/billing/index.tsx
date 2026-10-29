import { useState, useEffect, useMemo } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { ThemeSwitch } from '@/components/theme-switch'
import { walletApi } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Search,
  ArrowDownLeft,
  RefreshCcw,
  Receipt,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  CreditCard,
  Lock,
} from 'lucide-react'

export function BillingManagement() {
  const [loading, setLoading] = useState(false)
  const [transactions, setTransactions] = useState<any[]>([])
  const [stats, setStats] = useState<any>({
    totalRecharged: 0,
    totalRefunded: 0,
    netRecharged: 0,
    totalConsumed: 0,
    totalUserBalance: 0,
    rechargeCount: 0,
    refundCount: 0,
  })

  // 筛选与搜索
  const [searchKeyword, setSearchKeyword] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [copiedOrderNo, setCopiedOrderNo] = useState('')

  // 消息提示
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // 退款弹窗状态
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false)
  const [refundTargetTx, setRefundTargetTx] = useState<any>(null)
  const [refundAmount, setRefundAmount] = useState<number>(0)
  const [refundReason, setRefundReason] = useState('客户行程变更协商退款')
  const [securityPassword, setSecurityPassword] = useState('')
  const [isRefunding, setIsRefunding] = useState(false)

  // 加载数据
  const loadData = async () => {
    setLoading(true)
    try {
      const [txList, statsRes] = await Promise.all([
        walletApi.getTransactions('all'),
        walletApi.getStats(),
      ])
      if (Array.isArray(txList)) {
        setTransactions(txList)
      }
      if (statsRes) {
        setStats(statsRes)
      }
    } catch (e: any) {
      console.error('加载财务账单数据失败:', e)
      setMessage({ type: 'error', text: '加载账单数据失败，请重试' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // 复制单号
  const handleCopy = (text: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(text)
      setCopiedOrderNo(text)
      setTimeout(() => setCopiedOrderNo(''), 2000)
    }
  }

  // 打开退款弹窗
  const handleOpenRefundModal = (tx: any) => {
    setRefundTargetTx(tx)
    const alreadyRefunded = Number(tx.refundAmount || 0)
    const maxRefundable = tx.amount - alreadyRefunded
    setRefundAmount(maxRefundable)
    setRefundReason('客户行程变更协商退款')
    setSecurityPassword('')
    setIsRefundModalOpen(true)
  }

  // 提交退款申请
  const handleConfirmRefund = async () => {
    if (!refundTargetTx) return
    if (!refundAmount || refundAmount <= 0) {
      setMessage({ type: 'error', text: '请输入有效的退款金额' })
      return
    }
    if (!securityPassword) {
      setMessage({ type: 'error', text: '请输入商户安全操作密码 (如 305730)' })
      return
    }

    setIsRefunding(true)
    setMessage(null)

    try {
      const res = await walletApi.refund({
        orderNo: refundTargetTx.orderNo,
        refundAmount: Number(refundAmount),
        reason: refundReason,
        securityPassword: securityPassword.trim(),
      })

      setIsRefundModalOpen(false)
      setMessage({
        type: 'success',
        text: res?.message || `已成功为订单 ${refundTargetTx.orderNo} 办理原路退款 ¥${Number(refundAmount).toLocaleString()} 元！`,
      })
      await loadData()
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || err?.message || '退款处理失败'
      setMessage({ type: 'error', text: Array.isArray(errorMsg) ? errorMsg[0] : errorMsg })
    } finally {
      setIsRefunding(false)
    }
  }

  // 过滤后的交易流水
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      // 关键词搜索
      if (searchKeyword.trim()) {
        const kw = searchKeyword.toLowerCase()
        const matchOrder = tx.orderNo?.toLowerCase().includes(kw)
        const matchName = tx.userName?.toLowerCase().includes(kw)
        const matchUser = tx.username?.toLowerCase().includes(kw)
        const matchNote = tx.note?.toLowerCase().includes(kw)
        const matchRefund = tx.outRefundNo?.toLowerCase().includes(kw)
        if (!matchOrder && !matchName && !matchUser && !matchNote && !matchRefund) {
          return false
        }
      }

      // 类型过滤
      if (typeFilter !== 'all' && tx.type !== typeFilter) {
        return false
      }

      // 状态过滤
      if (statusFilter !== 'all') {
        if (statusFilter === 'refunded') {
          if (tx.refundStatus !== 'refunded') return false
        } else if (tx.status !== statusFilter) {
          return false
        }
      }

      return true
    })
  }, [transactions, searchKeyword, typeFilter, statusFilter])

  return (
    <>
      <Header fixed>
        <div className="flex items-center gap-2 px-4">
          <Receipt className="h-5 w-5 text-muted-foreground" />
          <h1 className="text-lg font-semibold tracking-tight">财务账单与退款中心</h1>
          <Badge variant="outline" className="ml-2 font-mono text-xs">
            BILLING & AUDIT
          </Badge>
        </div>
        <div className="ml-auto flex items-center space-x-4">
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main fixed>
        <div className="flex flex-col gap-5 p-6">
          {/* 全局消息提示 */}
          {message && (
            <div
              className={`flex items-center justify-between rounded-lg border px-4 py-3 text-sm transition-all ${
                message.type === 'success'
                  ? 'border-emerald-500/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-destructive/30 bg-destructive/10 text-destructive dark:bg-destructive/20'
              }`}
            >
              <div className="flex items-center gap-2">
                {message.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                <span>{message.text}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 hover:bg-transparent"
                onClick={() => setMessage(null)}
              >
                ✕
              </Button>
            </div>
          )}

          {/* 1. 顶部 4 维核心财务 KPI 大盘卡片 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-border/60 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  累计实收充值 (CNY)
                </CardTitle>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <ArrowDownLeft className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold tracking-tight text-foreground">
                  ¥{Number(stats.totalRecharged || 0).toLocaleString()}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  已到账共 <span className="font-semibold text-foreground">{stats.rechargeCount || 0}</span> 笔充值
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  累计原路退款 (CNY)
                </CardTitle>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <RotateCcw className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
                  ¥{Number(stats.totalRefunded || 0).toLocaleString()}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  已成功办理 <span className="font-semibold text-foreground">{stats.refundCount || 0}</span> 笔退款
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  净充值入账额 (CNY)
                </CardTitle>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <Receipt className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold tracking-tight text-foreground">
                  ¥{Number(stats.netRecharged || 0).toLocaleString()}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  实收减去已退款净归集资金
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  会员可用留存总额 (CNY)
                </CardTitle>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
                  <CreditCard className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold tracking-tight text-foreground">
                  ¥{Number(stats.totalUserBalance || 0).toLocaleString()}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  全平台会员储值本金与礼遇金资金池
                </p>
              </CardContent>
            </Card>
          </div>

          {/* 2. 筛选过滤工具条 */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-card p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-72">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="搜索订单号 / 会员 / 微信单号..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="pl-9 text-sm"
                />
              </div>

              {/* 交易类型筛选 */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">类型:</span>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="all">全部类型</option>
                  <option value="recharge">充值入账</option>
                  <option value="consume">消费扣款</option>
                  <option value="refund">原路退款</option>
                </select>
              </div>

              {/* 状态筛选 */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">状态:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="all">全部状态</option>
                  <option value="success">交易成功</option>
                  <option value="refunded">已全额退款</option>
                  <option value="pending">待支付</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={loadData}
                disabled={loading}
                className="gap-1.5 text-xs"
              >
                <RefreshCcw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                刷新账单
              </Button>
            </div>
          </div>

          {/* 3. 交易明细与退款审计表格 */}
          <div className="rounded-xl border border-border/60 bg-card shadow-sm">
            <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold tracking-tight">全量账单与充值退款审计明细</h2>
                <Badge variant="secondary" className="font-mono text-xs">
                  {filteredTransactions.length} 笔流水
                </Badge>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead className="w-[180px] text-xs font-semibold">订单单号 / 退款号</TableHead>
                    <TableHead className="text-xs font-semibold">会员客户</TableHead>
                    <TableHead className="text-xs font-semibold">业务类型</TableHead>
                    <TableHead className="text-xs font-semibold">支付渠道</TableHead>
                    <TableHead className="text-right text-xs font-semibold">变动金额</TableHead>
                    <TableHead className="text-right text-xs font-semibold">赠送礼遇金</TableHead>
                    <TableHead className="text-right text-xs font-semibold">变动后可用</TableHead>
                    <TableHead className="text-center text-xs font-semibold">交易状态</TableHead>
                    <TableHead className="text-xs font-semibold">记账时间</TableHead>
                    <TableHead className="w-[120px] text-center text-xs font-semibold">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="py-12 text-center text-sm text-muted-foreground">
                        {loading ? '正在加载财务流水...' : '暂无匹配的账单交易记录'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTransactions.map((tx) => {
                      const isRecharge = tx.type === 'recharge'
                      const isRefund = tx.type === 'refund'
                      const isRefunded = tx.refundStatus === 'refunded'
                      const canRefund = isRecharge && tx.status === 'success' && !isRefunded

                      return (
                        <TableRow key={tx.id || tx.orderNo} className="hover:bg-muted/30">
                          {/* 订单单号 */}
                          <TableCell className="font-mono text-xs">
                            <div className="flex items-center gap-1.5">
                              <span className="font-medium text-foreground">{tx.orderNo}</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-5 w-5 p-0 text-muted-foreground hover:text-foreground"
                                onClick={() => handleCopy(tx.orderNo)}
                                title="复制单号"
                              >
                                {copiedOrderNo === tx.orderNo ? (
                                  <Check className="h-3 w-3 text-emerald-500" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </Button>
                            </div>
                            {tx.outRefundNo && (
                              <div className="mt-0.5 text-[11px] text-amber-600 dark:text-amber-400">
                                退: {tx.outRefundNo}
                              </div>
                            )}
                          </TableCell>

                          {/* 会员信息 */}
                          <TableCell className="text-xs">
                            <div className="font-medium text-foreground">{tx.userName || 'VIP会员'}</div>
                            <div className="text-[11px] text-muted-foreground">{tx.username || tx.userId}</div>
                          </TableCell>

                          {/* 业务类型 */}
                          <TableCell>
                            {isRecharge && (
                              <Badge variant="outline" className="border-emerald-500/30 bg-emerald-50 text-[11px] font-normal text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                                充值入账
                              </Badge>
                            )}
                            {isRefund && (
                              <Badge variant="outline" className="border-amber-500/30 bg-amber-50 text-[11px] font-normal text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                                原路退款
                              </Badge>
                            )}
                            {tx.type === 'consume' && (
                              <Badge variant="outline" className="border-blue-500/30 bg-blue-50 text-[11px] font-normal text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                                预约消费
                              </Badge>
                            )}
                          </TableCell>

                          {/* 支付渠道 */}
                          <TableCell className="text-xs">
                            {tx.paymentMethod === 'wechat_pay' ? (
                              <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                                <span className="font-medium">微信官方支付</span>
                              </div>
                            ) : tx.paymentMethod === 'balance' ? (
                              <span className="text-muted-foreground">储值余额抵扣</span>
                            ) : (
                              <span className="text-muted-foreground">中后台对公</span>
                            )}
                          </TableCell>

                          {/* 变动金额 */}
                          <TableCell className="text-right font-mono text-xs font-semibold">
                            {isRecharge ? (
                              <span className="text-emerald-600 dark:text-emerald-400">
                                +¥{Number(tx.amount || 0).toLocaleString()}
                              </span>
                            ) : (
                              <span className="text-amber-600 dark:text-amber-400">
                                -¥{Math.abs(Number(tx.amount || 0)).toLocaleString()}
                              </span>
                            )}
                          </TableCell>

                          {/* 赠送礼遇金 */}
                          <TableCell className="text-right font-mono text-xs">
                            {tx.bonusAmount ? (
                              <span className="text-amber-600 dark:text-amber-400">
                                +¥{Number(tx.bonusAmount).toLocaleString()}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>

                          {/* 变动后余额 */}
                          <TableCell className="text-right font-mono text-xs text-foreground">
                            ¥{Number(tx.balanceAfter || 0).toLocaleString()}
                          </TableCell>

                          {/* 交易状态 */}
                          <TableCell className="text-center">
                            {isRefunded ? (
                              <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-[11px] text-amber-600 dark:text-amber-400">
                                已全额退款
                              </Badge>
                            ) : tx.status === 'success' ? (
                              <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-[11px] text-emerald-600 dark:text-emerald-400">
                                支付成功
                              </Badge>
                            ) : tx.status === 'pending' ? (
                              <Badge variant="outline" className="border-muted text-[11px] text-muted-foreground">
                                待支付
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="border-destructive/30 text-[11px] text-destructive">
                                失败/已取消
                              </Badge>
                            )}
                          </TableCell>

                          {/* 记账时间 */}
                          <TableCell className="text-xs text-muted-foreground">
                            {tx.completedAt || tx.createdAt}
                          </TableCell>

                          {/* 操作栏 */}
                          <TableCell className="text-center">
                            {canRefund ? (
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 border-amber-500/30 px-2.5 text-xs text-amber-600 hover:bg-amber-500/10 hover:text-amber-700 dark:text-amber-400 dark:hover:bg-amber-950/40"
                                onClick={() => handleOpenRefundModal(tx)}
                              >
                                申请退款
                              </Button>
                            ) : isRefunded ? (
                              <span className="text-[11px] text-muted-foreground">退款已办结</span>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </Main>

      {/* 4. 微信原路退款确认弹窗 */}
      <Dialog open={isRefundModalOpen} onOpenChange={setIsRefundModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
              <RotateCcw className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              充值订单原路退款
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              款项将通过微信支付官方接口原路退回用户支付零钱或银行卡，并自动从用户会员储值余额中扣除对应额度。
            </DialogDescription>
          </DialogHeader>

          {refundTargetTx && (
            <div className="space-y-4 py-2">
              {/* 订单明细回显卡片 */}
              <div className="rounded-lg border border-border/60 bg-muted/30 p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">充值订单号:</span>
                  <span className="font-mono font-medium text-foreground">{refundTargetTx.orderNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">会员姓名:</span>
                  <span className="font-medium text-foreground">{refundTargetTx.userName} ({refundTargetTx.username})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">原实付金额:</span>
                  <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    ¥{Number(refundTargetTx.amount).toLocaleString()} 元
                  </span>
                </div>
                {refundTargetTx.bonusAmount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">获赠礼遇金:</span>
                    <span className="font-mono text-amber-600 dark:text-amber-400">
                      +¥{Number(refundTargetTx.bonusAmount).toLocaleString()} 元 (将按退款比例扣回)
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">支付渠道:</span>
                  <span className="text-foreground">
                    {refundTargetTx.paymentMethod === 'wechat_pay' ? '微信支付官方渠道' : '线下/测试渠道'}
                  </span>
                </div>
              </div>

              {/* 退款金额输入 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-foreground">
                    退款金额 (CNY) <span className="text-destructive">*</span>
                  </label>
                  <span className="text-[11px] text-muted-foreground">
                    最多可退 ¥{(refundTargetTx.amount - (refundTargetTx.refundAmount || 0)).toLocaleString()} 元
                  </span>
                </div>
                <Input
                  type="number"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(Number(e.target.value))}
                  max={refundTargetTx.amount - (refundTargetTx.refundAmount || 0)}
                  min={0.01}
                  step={0.01}
                  className="font-mono text-sm font-semibold"
                />
              </div>

              {/* 退款原因 */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  退款原因说明 <span className="text-destructive">*</span>
                </label>
                <select
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="客户行程变更协商退款">客户行程变更协商退款</option>
                  <option value="客户误充值操作退回">客户误充值操作退回</option>
                  <option value="储值余额结算销户退还">储值余额结算销户退还</option>
                  <option value="系统调账退款">系统调账退款</option>
                </select>
              </div>

              {/* 商户安全操作密码 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-foreground flex items-center gap-1">
                    <Lock className="h-3 w-3 text-amber-600" />
                    商户安全操作密码 <span className="text-destructive">*</span>
                  </label>
                  <span className="text-[10px] text-muted-foreground">资金保护安全核验</span>
                </div>
                <Input
                  type="password"
                  placeholder="请输入商户安全密码 (如 305730)"
                  value={securityPassword}
                  onChange={(e) => setSecurityPassword(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsRefundModalOpen(false)}
              disabled={isRefunding}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleConfirmRefund}
              disabled={isRefunding}
              className="gap-1.5 bg-amber-600 hover:bg-amber-700 text-white"
            >
              <RotateCcw className={`h-3.5 w-3.5 ${isRefunding ? 'animate-spin' : ''}`} />
              {isRefunding ? '正在发起退款...' : '确认发起原路退款'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
