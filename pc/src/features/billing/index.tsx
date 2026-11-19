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
import { UnifiedTable, type UnifiedColumn } from '@/components/common'
import {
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
  Car,
  Calendar,
  MapPin,
  Eye,
} from 'lucide-react'

export function BillingManagement() {
  const [loading, setLoading] = useState(false)
  const [viewMode, setViewMode] = useState<'orders' | 'transactions'>('orders')
  const [charterOrders, setCharterOrders] = useState<any[]>([])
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

  // 行程订单筛选与搜索
  const [orderSearchKeyword, setOrderSearchKeyword] = useState('')
  const [orderStatusFilter, setOrderStatusFilter] = useState('all')
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<any>(null)

  // 财务账单筛选与搜索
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
      const [orderList, txList, statsRes] = await Promise.all([
        walletApi.getCharterOrders('all').catch(() => []),
        walletApi.getTransactions('all').catch(() => []),
        walletApi.getStats().catch(() => null),
      ])
      if (Array.isArray(orderList)) {
        setCharterOrders(orderList)
      }
      if (Array.isArray(txList)) {
        setTransactions(txList)
      }
      if (statsRes) {
        setStats(statsRes)
      }
    } catch (e: any) {
      console.error('加载调度与财务账单数据失败:', e)
      setMessage({ type: 'error', text: '加载数据失败，请重试' })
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

  // 行程订单过滤
  const filteredOrders = useMemo(() => {
    return charterOrders.filter((ord) => {
      if (orderSearchKeyword.trim()) {
        const kw = orderSearchKeyword.toLowerCase()
        const matchNo = ord.orderNo?.toLowerCase().includes(kw)
        const matchName = ord.userName?.toLowerCase().includes(kw)
        const matchPhone = ord.userPhone?.toLowerCase().includes(kw)
        const matchTitle = ord.title?.toLowerCase().includes(kw)
        const matchPickup = ord.pickupLocation?.toLowerCase().includes(kw)
        if (!matchNo && !matchName && !matchPhone && !matchTitle && !matchPickup) {
          return false
        }
      }

      if (orderStatusFilter !== 'all' && ord.status !== orderStatusFilter) {
        return false
      }

      return true
    })
  }, [charterOrders, orderSearchKeyword, orderStatusFilter])

  // 行程订单分页
  const [orderPage, setOrderPage] = useState(1)
  const [orderPageSize, setOrderPageSize] = useState(10)

  useEffect(() => {
    setOrderPage(1)
  }, [orderSearchKeyword, orderStatusFilter])

  const paginatedOrders = useMemo(() => {
    const start = (orderPage - 1) * orderPageSize
    return filteredOrders.slice(start, start + orderPageSize)
  }, [filteredOrders, orderPage, orderPageSize])

  // 行程订单统计
  const orderStats = useMemo(() => {
    const total = charterOrders.length
    const pending = charterOrders.filter((o) => o.status === 'pending').length
    const inProgress = charterOrders.filter((o) => o.status === 'in_progress').length
    const completed = charterOrders.filter((o) => o.status === 'completed').length
    return { total, pending, inProgress, completed }
  }, [charterOrders])

  // 行程表格列配置 (严格遵循 UnifiedTable 规范)
  const orderColumns = useMemo<UnifiedColumn<any>[]>(
    () => [
      {
        key: 'orderNo',
        title: '预约单号',
        width: 170,
        render: (_val, ord) => (
          <div className="font-mono text-xs">
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-foreground">{ord.orderNo}</span>
              <Button
                variant="ghost"
                size="sm"
                className="h-5 w-5 p-0 text-muted-foreground hover:text-foreground"
                onClick={() => handleCopy(ord.orderNo)}
                title="复制单号"
              >
                {copiedOrderNo === ord.orderNo ? (
                  <Check className="h-3 w-3 text-emerald-500" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </Button>
            </div>
            <span className="text-[11px] text-muted-foreground">{ord.createdAt?.split(' ')[0] || ord.createdAt?.split('T')[0]}</span>
          </div>
        ),
      },
      {
        key: 'user',
        title: '贵宾会员',
        width: 160,
        render: (_val, ord) => (
          <div className="text-xs">
            <div className="font-medium text-foreground">{ord.userName}</div>
            <div className="font-mono text-[11px] text-muted-foreground">{ord.userPhone}</div>
          </div>
        ),
      },
      {
        key: 'title',
        title: '预约包车路线 / 车型',
        render: (_val, ord) => (
          <div className="text-xs">
            <div className="font-medium text-foreground">{ord.title}</div>
            <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-muted-foreground">
              <Badge variant="outline" className="px-1 py-0 text-[10px] bg-muted/30">
                {ord.city || '日本本岛'}
              </Badge>
              <span>{ord.vehicleModel || '丰田埃尔法 VIP 7座'}</span>
            </div>
          </div>
        ),
      },
      {
        key: 'date',
        title: '出行日期',
        width: 140,
        render: (_val, ord) => {
          const isCompleted = ord.status === 'completed'
          const isInProgress = ord.status === 'in_progress'
          return (
            <div className="text-xs">
              <div className={`font-mono font-medium ${isCompleted ? 'text-muted-foreground line-through' : isInProgress ? 'text-emerald-600 font-bold dark:text-emerald-400' : 'text-foreground'}`}>
                {ord.date}
              </div>
              <span className="text-[10px] text-muted-foreground">
                {isCompleted ? '行程已结束' : isInProgress ? '今日出行中' : '全天10小时包车'}
              </span>
            </div>
          )
        },
      },
      {
        key: 'passengers',
        title: '乘车 / 行李',
        width: 130,
        render: (_val, ord) => (
          <div className="text-xs text-muted-foreground">
            <div>{ord.passengers || 2} 位贵宾</div>
            <div className="text-[11px]">{ord.luggages || 2} 件 28寸行李</div>
          </div>
        ),
      },
      {
        key: 'pickupLocation',
        title: '上门接驾地点',
        render: (_val, ord) => (
          <div className="text-xs text-muted-foreground truncate max-w-[200px]" title={ord.pickupLocation}>
            <MapPin className="h-3 w-3 inline mr-1 text-muted-foreground" />
            {ord.pickupLocation || '请在出发前告知管家具体地址'}
          </div>
        ),
      },
      {
        key: 'amount',
        title: '实付金额 (CNY)',
        align: 'right',
        width: 130,
        render: (_val, ord) => (
          <div className="font-mono text-xs font-semibold text-foreground tabular-nums text-right">
            ¥{Number(ord.amount || 0).toLocaleString()}
          </div>
        ),
      },
      {
        key: 'status',
        title: '履约状态',
        align: 'center',
        width: 130,
        render: (_val, ord) => {
          if (ord.status === 'completed') {
            return (
              <Badge variant="outline" className="border-border bg-muted/40 text-[11px] text-muted-foreground">
                行程已完成
              </Badge>
            )
          }
          if (ord.status === 'in_progress') {
            return (
              <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-[11px] text-emerald-600 font-medium dark:text-emerald-400">
                专车服务中
              </Badge>
            )
          }
          return (
            <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-[11px] text-amber-600 dark:text-amber-400">
              待出行 · 调度中
            </Badge>
          )
        },
      },
      {
        key: 'actions',
        title: '操作',
        align: 'right',
        width: 90,
        render: (_val, ord) => (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => {
              setSelectedOrder(ord)
              setIsDetailModalOpen(true)
            }}
          >
            <Eye className="h-3.5 w-3.5 mr-1" />
            详情
          </Button>
        ),
      },
    ],
    [copiedOrderNo]
  )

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

  // 分页状态
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  useEffect(() => {
    setCurrentPage(1)
  }, [searchKeyword, typeFilter, statusFilter])

  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredTransactions.slice(start, start + pageSize)
  }, [filteredTransactions, currentPage, pageSize])

  const columns = useMemo<UnifiedColumn<any>[]>(
    () => [
      {
        key: 'orderNo',
        title: '订单单号 / 退款号',
        width: 180,
        render: (_val, tx) => (
          <div className="font-mono text-xs">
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
          </div>
        ),
      },
      {
        key: 'customer',
        title: '会员客户',
        render: (_val, tx) => (
          <div className="text-xs">
            <div className="font-medium text-foreground">{tx.userName || 'VIP会员'}</div>
            <div className="text-[11px] text-muted-foreground">{tx.username || tx.userId}</div>
          </div>
        ),
      },
      {
        key: 'type',
        title: '业务类型',
        render: (_val, tx) => {
          if (tx.type === 'recharge') {
            return (
              <Badge variant="outline" className="border-emerald-500/30 bg-emerald-50 text-[11px] font-normal text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                充值入账
              </Badge>
            )
          }
          if (tx.type === 'refund') {
            return (
              <Badge variant="outline" className="border-amber-500/30 bg-amber-50 text-[11px] font-normal text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                原路退款
              </Badge>
            )
          }
          return (
            <Badge variant="outline" className="border-blue-500/30 bg-blue-50 text-[11px] font-normal text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
              预约消费
            </Badge>
          )
        },
      },
      {
        key: 'paymentMethod',
        title: '支付渠道',
        render: (_val, tx) => (
          <div className="text-xs">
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
          </div>
        ),
      },
      {
        key: 'amount',
        title: '变动金额',
        align: 'right',
        render: (_val, tx) => (
          <div className="font-mono text-xs font-semibold">
            {tx.type === 'recharge' ? (
              <span className="text-emerald-600 dark:text-emerald-400">
                +¥{Number(tx.amount || 0).toLocaleString()}
              </span>
            ) : (
              <span className="text-amber-600 dark:text-amber-400">
                -¥{Math.abs(Number(tx.amount || 0)).toLocaleString()}
              </span>
            )}
          </div>
        ),
      },
      {
        key: 'bonusAmount',
        title: '赠送礼遇金',
        align: 'right',
        render: (_val, tx) => (
          <div className="font-mono text-xs">
            {tx.bonusAmount ? (
              <span className="text-amber-600 dark:text-amber-400">
                +¥{Number(tx.bonusAmount).toLocaleString()}
              </span>
            ) : (
              <span className="text-muted-foreground">-</span>
            )}
          </div>
        ),
      },
      {
        key: 'balanceAfter',
        title: '变动后可用',
        align: 'right',
        render: (_val, tx) => (
          <div className="font-mono text-xs text-foreground">
            ¥{Number(tx.balanceAfter || 0).toLocaleString()}
          </div>
        ),
      },
      {
        key: 'status',
        title: '交易状态',
        align: 'center',
        render: (_val, tx) => {
          const isRefunded = tx.refundStatus === 'refunded'
          if (isRefunded) {
            return (
              <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-[11px] text-amber-600 dark:text-amber-400">
                已全额退款
              </Badge>
            )
          }
          if (tx.status === 'success') {
            return (
              <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-[11px] text-emerald-600 dark:text-emerald-400">
                支付成功
              </Badge>
            )
          }
          if (tx.status === 'pending') {
            return (
              <Badge variant="outline" className="border-muted text-[11px] text-muted-foreground">
                待支付
              </Badge>
            )
          }
          return (
            <Badge variant="outline" className="border-destructive/30 text-[11px] text-destructive">
              失败/已取消
            </Badge>
          )
        },
      },
      {
        key: 'createdAt',
        title: '记账时间',
        render: (_val, tx) => (
          <span className="text-xs text-muted-foreground">
            {tx.completedAt || tx.createdAt}
          </span>
        ),
      },
      {
        key: 'actions',
        title: '操作',
        align: 'center',
        width: 120,
        render: (_val, tx) => {
          const isRecharge = tx.type === 'recharge'
          const isRefunded = tx.refundStatus === 'refunded'
          const canRefund = isRecharge && tx.status === 'success' && !isRefunded
          if (canRefund) {
            return (
              <Button
                variant="outline"
                size="sm"
                className="h-7 border-amber-500/30 px-2.5 text-xs text-amber-600 hover:bg-amber-500/10 hover:text-amber-700 dark:text-amber-400 dark:hover:bg-amber-950/40"
                onClick={() => handleOpenRefundModal(tx)}
              >
                申请退款
              </Button>
            )
          }
          if (isRefunded) {
            return <span className="text-[11px] text-muted-foreground">退款已办结</span>
          }
          return <span className="text-muted-foreground">-</span>
        },
      },
    ],
    [copiedOrderNo]
  )

  return (
    <>
      <Header fixed>
        <div className="flex items-center gap-2 px-4">
          <Receipt className="h-5 w-5 text-muted-foreground" />
          <h1 className="text-lg font-semibold tracking-tight">行程调度监控与财务中心</h1>
          <Badge variant="outline" className="ml-2 font-mono text-xs">
            DISPATCH & AUDIT
          </Badge>
        </div>
        <div className="ml-auto flex items-center space-x-4">
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main fixed>
        <div className="flex flex-col gap-5 p-6">
          {/* 顶栏视图模式切换 (包车行程调度看板 vs 财务账单资金池) */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'orders' ? 'default' : 'outline'}
                size="sm"
                className="h-9 gap-2 text-xs font-medium"
                onClick={() => setViewMode('orders')}
              >
                <Car className="h-4 w-4" />
                包车行程订单监控
                <Badge variant={viewMode === 'orders' ? 'secondary' : 'outline'} className="ml-1 px-1.5 py-0 text-[10px]">
                  {charterOrders.length}
                </Badge>
              </Button>
              <Button
                variant={viewMode === 'transactions' ? 'default' : 'outline'}
                size="sm"
                className="h-9 gap-2 text-xs font-medium"
                onClick={() => setViewMode('transactions')}
              >
                <Receipt className="h-4 w-4" />
                全站资金账单明细
                <Badge variant={viewMode === 'transactions' ? 'secondary' : 'outline'} className="ml-1 px-1.5 py-0 text-[10px]">
                  {transactions.length}
                </Badge>
              </Button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={loadData}
              disabled={loading}
              className="gap-1.5 text-xs h-9 ml-auto"
            >
              <RefreshCcw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              刷新数据
            </Button>
          </div>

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

          {/* 视图 A: 包车行程订单与调度监控 */}
          {viewMode === 'orders' && (
            <>
              {/* 行程履约 4 维指标 */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card className="border-border/60 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      全部包车预约单
                    </CardTitle>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Car className="h-4 w-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold tracking-tight text-foreground">
                      {orderStats.total}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      全平台累计预约包车行程总量
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-border/60 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      待出行 · 调度锁定中
                    </CardTitle>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                      <Calendar className="h-4 w-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
                      {orderStats.pending}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      出行日期在未来的有效履约单
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-border/60 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      今日服务中专车
                    </CardTitle>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      <Car className="h-4 w-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                      {orderStats.inProgress}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      今日在日专车正规绿牌随行中
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-border/60 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      行程已圆满交付
                    </CardTitle>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold tracking-tight text-muted-foreground">
                      {orderStats.completed}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      自然日已过或已归档交付行程
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* 行程订单 UnifiedTable */}
              <UnifiedTable
                title="包车出行与调度实时监控"
                badge={
                  <Badge variant="secondary" className="font-mono text-xs">
                    {filteredOrders.length} 个行程
                  </Badge>
                }
                search={{
                  value: orderSearchKeyword,
                  onChange: setOrderSearchKeyword,
                  placeholder: '搜索订单号 / 会员姓名 / 手机号 / 路线 / 接驾地址...',
                }}
                filters={[
                  {
                    id: 'status',
                    placeholder: '履约状态',
                    value: orderStatusFilter,
                    options: [
                      { label: '全部状态', value: 'all' },
                      { label: '待出行 · 调度中', value: 'pending' },
                      { label: '专车服务中', value: 'in_progress' },
                      { label: '行程已完成', value: 'completed' },
                    ],
                    onChange: setOrderStatusFilter,
                    widthClass: 'w-[150px]',
                  },
                ]}
                columns={orderColumns}
                data={paginatedOrders}
                loading={loading}
                emptyText="暂无匹配的包车行程预约单"
                pagination={{
                  current: orderPage,
                  pageSize: orderPageSize,
                  total: filteredOrders.length,
                  onChange: (p, sz) => {
                    setOrderPage(p)
                    setOrderPageSize(sz)
                  },
                  pageSizeOptions: [10, 20, 50],
                }}
              />
            </>
          )}

          {/* 视图 B: 全站财务账单流水与退款审计 */}
          {viewMode === 'transactions' && (
            <>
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

              {/* 2. 交易明细与退款审计表格 (使用 UnifiedTable 统一规范组件) */}
              <UnifiedTable
                title="全量账单与充值退款审计明细"
                badge={
                  <Badge variant="secondary" className="font-mono text-xs">
                    {filteredTransactions.length} 笔流水
                  </Badge>
                }
                search={{
                  value: searchKeyword,
                  onChange: setSearchKeyword,
                  placeholder: '搜索订单号 / 会员 / 微信单号...',
                }}
                filters={[
                  {
                    id: 'type',
                    placeholder: '业务类型',
                    value: typeFilter,
                    options: [
                      { label: '全部类型', value: 'all' },
                      { label: '充值入账', value: 'recharge' },
                      { label: '消费扣款', value: 'consume' },
                      { label: '原路退款', value: 'refund' },
                    ],
                    onChange: setTypeFilter,
                    widthClass: 'w-[130px]',
                  },
                  {
                    id: 'status',
                    placeholder: '交易状态',
                    value: statusFilter,
                    options: [
                      { label: '全部状态', value: 'all' },
                      { label: '交易成功', value: 'success' },
                      { label: '已全额退款', value: 'refunded' },
                      { label: '待支付', value: 'pending' },
                    ],
                    onChange: setStatusFilter,
                    widthClass: 'w-[130px]',
                  },
                ]}
                columns={columns}
                data={paginatedTransactions}
                loading={loading}
                emptyText="暂无匹配的账单交易记录"
                pagination={{
                  current: currentPage,
                  pageSize,
                  total: filteredTransactions.length,
                  onChange: (p, sz) => {
                    setCurrentPage(p)
                    setPageSize(sz)
                  },
                  pageSizeOptions: [10, 20, 50],
                }}
              />
            </>
          )}
        </div>
      </Main>

      {/* 3. 查看包车行程订单详情弹窗 */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
              <Car className="h-4 w-4 text-primary" />
              包车预约与调度档案
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              查看贵宾出行安排、上门接驾详细地址及履约状态
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4 py-2 text-xs">
              {/* 订单核心概览 */}
              <div className="rounded-lg border border-border/60 bg-muted/30 p-3.5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">预约单号:</span>
                  <span className="font-mono font-medium text-foreground">{selectedOrder.orderNo}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">贵宾会员:</span>
                  <span className="font-medium text-foreground">{selectedOrder.userName} ({selectedOrder.userPhone})</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">包车路线:</span>
                  <span className="font-medium text-foreground">{selectedOrder.title}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">出行日期:</span>
                  <span className="font-mono font-semibold text-foreground">{selectedOrder.date}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">指定车型:</span>
                  <span className="text-foreground">{selectedOrder.vehicleModel}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">贵宾人数/行李:</span>
                  <span className="text-foreground">{selectedOrder.passengers} 位贵宾 · {selectedOrder.luggages} 件 28寸行李</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">实付金额:</span>
                  <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    ¥{Number(selectedOrder.amount || 0).toLocaleString()} 元
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">履约状态:</span>
                  <Badge variant="outline" className={
                    selectedOrder.status === 'completed'
                      ? 'border-border bg-muted/40 text-muted-foreground'
                      : selectedOrder.status === 'in_progress'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600'
                      : 'border-amber-500/40 bg-amber-500/10 text-amber-600'
                  }>
                    {selectedOrder.statusText}
                  </Badge>
                </div>
              </div>

              {/* 上门接驾详细信息 */}
              <div className="rounded-lg border border-border/60 p-3.5 space-y-1.5">
                <div className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  上门接驾详细地址
                </div>
                <div className="text-muted-foreground leading-relaxed pl-5">
                  {selectedOrder.pickupLocation || '请在出发前告知管家具体酒店大堂或地址'}
                </div>
              </div>

              {/* 调度安全保障 */}
              <div className="rounded-lg border border-border/60 bg-muted/20 p-3 space-y-1 text-muted-foreground text-[11px]">
                <div className="font-medium text-foreground">日本国交省正规营运绿牌车队背书：</div>
                <div>✓ 100% 正规商业客运绿牌车队，杜绝非法白牌扣车风险</div>
                <div>✓ 专职金牌双语司导，持有警视厅普通二种免许</div>
                <div>✓ 全车法定高额商业乘客意外险全额覆盖</div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDetailModalOpen(false)}
            >
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
