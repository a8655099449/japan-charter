import { useState, useEffect } from 'react'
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
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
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
  Crown,
  Wallet,
  Plus,
  Search,
  ArrowUpRight,
  ArrowDownLeft,
  FileText,
  Edit,
  CheckCircle2,
  AlertCircle,
  Coins,
  CreditCard,
  Users,
  Key,
  Ban,
  Trash2,
} from 'lucide-react'

export function MembersManagement() {
  const [activeTab, setActiveTab] = useState('members')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // 数据列表
  const [members, setMembers] = useState<any[]>([])
  const [transactions, setTransactions] = useState<any[]>([])
  const [tiers, setTiers] = useState<any[]>([])

  // 筛选与搜索
  const [searchKeyword, setSearchKeyword] = useState('')
  const [txTypeFilter, setTxTypeFilter] = useState('all')

  // 弹窗状态
  const [isRechargeModalOpen, setIsRechargeModalOpen] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isTxModalOpen, setIsTxModalOpen] = useState(false)

  const [activeMember, setActiveMember] = useState<any>(null)
  const [memberTxList, setMemberTxList] = useState<any[]>([])

  // 表单状态
  const [rechargeForm, setRechargeForm] = useState({
    amount: 500000,
    bonusAmount: 30000,
    note: '中后台线下转账对公充值入账',
  })

  const [createForm, setCreateForm] = useState({
    username: '',
    userName: '',
    tierName: '普通会员',
    discountRate: 1.0,
    initialBalance: 0,
    initialBonus: 0,
  })

  const [editForm, setEditForm] = useState({
    userName: '',
    tierName: '',
    discountRate: 0.88,
    vipCardNo: '',
  })

  const notify = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 3500)
  }

  // 加载全部数据
  const loadData = async () => {
    setLoading(true)
    try {
      const [membersRes, txRes, tiersRes] = await Promise.all([
        walletApi.getAllWallets(),
        walletApi.getTransactions(),
        walletApi.getTiers(),
      ])
      if (Array.isArray(membersRes)) setMembers(membersRes)
      if (Array.isArray(txRes)) setTransactions(txRes)
      if (Array.isArray(tiersRes)) setTiers(tiersRes)
    } catch (err: any) {
      notify('获取会员数据失败: ' + err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // 统计指标
  const totalBalance = members.reduce((sum, m) => sum + Number(m.balance || 0), 0)
  const totalRecharged = members.reduce((sum, m) => sum + Number(m.totalRecharged || 0), 0)
  const totalConsumed = members.reduce((sum, m) => sum + Number(m.totalConsumed || 0), 0)

  // 过滤后的会员列表
  const filteredMembers = members.filter((m) => {
    if (!searchKeyword.trim()) return true
    const kw = searchKeyword.toLowerCase()
    return (
      (m.userName && m.userName.toLowerCase().includes(kw)) ||
      (m.username && m.username.toLowerCase().includes(kw)) ||
      (m.vipCardNo && m.vipCardNo.toLowerCase().includes(kw)) ||
      (m.tierName && m.tierName.toLowerCase().includes(kw))
    )
  })

  // 过滤后的全局交易流水
  const filteredTransactions = transactions.filter((t) => {
    if (txTypeFilter !== 'all' && t.type !== txTypeFilter) return false
    if (!searchKeyword.trim()) return true
    const kw = searchKeyword.toLowerCase()
    return (
      (t.orderNo && t.orderNo.toLowerCase().includes(kw)) ||
      (t.userName && t.userName.toLowerCase().includes(kw)) ||
      (t.title && t.title.toLowerCase().includes(kw))
    )
  })


  // 切换会员账号禁用/启用状态
  const handleToggleStatus = async (member: any) => {
    const nextStatus = member.status === 'disabled' ? 'active' : 'disabled'
    const actionText = nextStatus === 'disabled' ? '禁用' : '启用'
    try {
      setLoading(true)
      await walletApi.toggleMemberStatus(member.userId, nextStatus)
      notify(`已成功${actionText}用户「${member.userName}」的账号状态`)
      await loadData()
    } catch (err: any) {
      notify(err?.message || `${actionText}操作失败`, 'error')
    } finally {
      setLoading(false)
    }
  }

  // 彻底注销/删除会员账号
  const handleDeleteMember = async (member: any) => {
    if (
      window.confirm(
        `确定要彻底注销并删除会员「${member.userName}」(${member.vipCardNo}) 的账号吗？\n删除后该用户的全部数据、钱包资产与流水将彻底清除，无法恢复！`
      )
    ) {
      try {
        setLoading(true)
        await walletApi.deleteMember(member.userId)
        notify(`已成功注销并彻底删除会员「${member.userName}」的账号数据`)
        await loadData()
      } catch (err: any) {
        notify(err?.message || '删除账号失败', 'error')
      } finally {
        setLoading(false)
      }
    }
  }

  // 1. 打开充值/调额弹窗
  const handleOpenRecharge = (member: any) => {
    setActiveMember(member)
    setRechargeForm({
      amount: 10000,
      bonusAmount: 800,
      note: '线下对公人民币转账确认到账，系统注资',
    })
    setIsRechargeModalOpen(true)
  }

  const handleConfirmRecharge = async () => {
    if (!activeMember) return
    if (Number(rechargeForm.amount) <= 0 && Number(rechargeForm.bonusAmount) <= 0) {
      notify('请输入有效的充值金额或礼遇金', 'error')
      return
    }

    setLoading(true)
    try {
      await walletApi.manualRecharge({
        userId: activeMember.userId,
        amount: Number(rechargeForm.amount),
        bonusAmount: Number(rechargeForm.bonusAmount || 0),
        note: rechargeForm.note,
      })
      notify(`已成功为会员【${activeMember.userName}】充值入账！`)
      setIsRechargeModalOpen(false)
      await loadData()
    } catch (err: any) {
      notify('充值失败: ' + err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  // 2. 打开查看会员个人流水弹窗
  const handleOpenMemberTx = async (member: any) => {
    setActiveMember(member)
    setIsTxModalOpen(true)
    try {
      const list = await walletApi.getTransactions(member.userId)
      if (Array.isArray(list)) setMemberTxList(list)
    } catch (e) {
      setMemberTxList([])
    }
  }

  // 3. 打开编辑会员弹窗
  const handleOpenEdit = (member: any) => {
    setActiveMember(member)
    setEditForm({
      userName: member.userName || '',
      tierName: member.tierName || '黑金理事会员 · VIP BLACK',
      discountRate: member.discountRate !== undefined ? member.discountRate : 0.88,
      vipCardNo: member.vipCardNo || '',
    })
    setIsEditModalOpen(true)
  }

  const handleConfirmEdit = async () => {
    if (!activeMember) return
    setLoading(true)
    try {
      await walletApi.updateMember(activeMember.userId, {
        userName: editForm.userName,
        tierName: editForm.tierName,
        discountRate: Number(editForm.discountRate),
        vipCardNo: editForm.vipCardNo,
      })
      notify('会员信息修改成功！')
      setIsEditModalOpen(false)
      await loadData()
    } catch (err: any) {
      notify('修改失败: ' + err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  // 4. 新建会员
  const handleOpenCreate = () => {
    setCreateForm({
      username: `user_${Date.now().toString().slice(-4)}`,
      userName: '',
      tierName: '普通会员',
      discountRate: 1.0,
      initialBalance: 0,
      initialBonus: 0,
    })
    setIsCreateModalOpen(true)
  }

  const handleConfirmCreate = async () => {
    if (!createForm.userName.trim()) {
      notify('请输入会员姓名或称呼', 'error')
      return
    }
    if (!createForm.username.trim()) {
      notify('请输入会员系统账号', 'error')
      return
    }

    setLoading(true)
    try {
      await walletApi.createMember({
        username: createForm.username,
        userName: createForm.userName,
        tierName: createForm.tierName,
        discountRate: Number(createForm.discountRate),
        initialBalance: Number(createForm.initialBalance || 0),
        initialBonus: Number(createForm.initialBonus || 0),
      })
      notify('新会员创建成功！')
      setIsCreateModalOpen(false)
      await loadData()
    } catch (err: any) {
      notify('创建新会员失败: ' + err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  // 5. 重置会员密码
  const handleResetPassword = async (member: any) => {
    if (!window.confirm(`确定要为会员「${member.userName}」重置登录密码吗？`)) return
    setLoading(true)
    try {
      const res = await walletApi.resetMemberPassword(member.userId)
      notify(`已成功为 ${member.userName} 重置密码！临时密码为：${res.tempPassword || 'Vip123456'}`)
    } catch (err: any) {
      notify('重置密码失败: ' + err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Header fixed>
        <div className="flex items-center space-x-2">
          <Crown className="h-5 w-5 text-amber-500" />
          <h1 className="text-lg font-bold">会员中心与储值管理</h1>
          <Badge variant="outline" className="ml-2 font-mono text-xs">
            VIP MEMBERS CMS
          </Badge>
        </div>
        <div className="ml-auto flex items-center space-x-3">
          <Button onClick={handleOpenCreate} className="gap-2 shrink-0">
            <Plus className="h-4 w-4" />
            新建会员
          </Button>
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className="overflow-y-auto pb-16">
        {message && (
          <div
            className={`mb-4 flex items-center gap-2 rounded-lg p-3 text-sm ${
              message.type === 'success'
                ? 'bg-green-500/15 text-green-700 dark:text-green-300 border border-green-500/30'
                : 'bg-destructive/15 text-destructive border border-destructive/30'
            }`}
          >
            {message.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            {message.text}
          </div>
        )}

        {/* 顶部核心指标看板 */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">VIP 会员总数</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{members.length} <span className="text-xs font-normal text-muted-foreground">位</span></div>
              <p className="mt-1 text-xs text-muted-foreground">尊荣黑金与尊贵会员</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">储值资金池可用总额</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">¥{totalBalance.toLocaleString()} <span className="text-xs font-normal text-muted-foreground">元</span></div>
              <p className="mt-1 text-xs text-muted-foreground">会员可用资金池总额</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">累计充值到账金额</CardTitle>
              <ArrowUpRight className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">¥{totalRecharged.toLocaleString()} <span className="text-xs font-normal text-muted-foreground">元</span></div>
              <p className="mt-1 text-xs text-muted-foreground">本金注资与微信线上储值</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">累计包车扣减消费</CardTitle>
              <ArrowDownLeft className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">¥{totalConsumed.toLocaleString()} <span className="text-xs font-normal text-muted-foreground">元</span></div>
              <p className="mt-1 text-xs text-muted-foreground">包车与机场接送机消费抵扣</p>
            </CardContent>
          </Card>
        </div>

        {/* 核心功能 Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <TabsList className="grid w-full grid-cols-3 sm:w-[450px]">
              <TabsTrigger value="members" className="flex items-center gap-2">
                <Crown className="h-4 w-4" />
                会员账户列表
              </TabsTrigger>
              <TabsTrigger value="transactions" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                交易明细流水
              </TabsTrigger>
              <TabsTrigger value="tiers" className="flex items-center gap-2">
                <Coins className="h-4 w-4" />
                充值档位礼遇
              </TabsTrigger>
            </TabsList>

            {activeTab === 'members' && (
              <div className="flex items-center gap-2">
                <div className="relative w-64">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder="搜索会员姓名/账号/卡号..."
                    className="pl-8 h-9 text-xs"
                  />
                </div>
              </div>
            )}

            {activeTab === 'transactions' && (
              <div className="flex items-center gap-2">
                <select
                  value={txTypeFilter}
                  onChange={(e) => setTxTypeFilter(e.target.value)}
                  className="h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm"
                >
                  <option value="all">全部变动类型</option>
                  <option value="recharge">储值充值</option>
                  <option value="consume">包车扣减消费</option>
                </select>
                <div className="relative w-60">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder="按流水单号/会员搜索..."
                    className="pl-8 h-9 text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          {/* ================= Tab 1: 会员账户列表 ================= */}
          <TabsContent value="members">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">VIP 会员资产与会籍总览</CardTitle>
                <CardDescription>
                  管理注册会员的储值账户、可用余额、会员尊享折扣、充值注资与消费明细。
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>会员卡号</TableHead>
                        <TableHead>会员姓名</TableHead>
                        <TableHead>系统账号</TableHead>
                        <TableHead>会籍级别</TableHead>
                        <TableHead className="text-center">账号状态</TableHead>
                        <TableHead className="text-right">储值总可用余额</TableHead>
                        <TableHead className="text-right">本金 / 赠送金</TableHead>
                        <TableHead className="text-center">专属折扣</TableHead>
                        <TableHead className="text-right">累计消费</TableHead>
                        <TableHead className="text-right">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredMembers.length > 0 ? (
                        filteredMembers.map((m) => (
                          <TableRow key={m.userId}>
                            <TableCell className="font-mono text-xs font-semibold">
                              {m.vipCardNo || 'NO. ----'}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={m.avatar || 'https://charter.kkjss.top/storage/drivers/tanaka.jpg'}
                                  alt={m.userName}
                                  className="h-8 w-8 rounded-full object-cover border border-border shrink-0"
                                />
                                <div className="flex flex-col">
                                  <span className="font-semibold text-sm leading-tight">{m.userName}</span>
                                  <span className="text-[11px] text-muted-foreground font-mono leading-tight mt-0.5">
                                    {m.email || m.username}
                                  </span>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground font-mono">
                              {m.email || m.username}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="secondary"
                                className={
                                  m.tierName?.includes('黑金') || m.tierName?.includes('VIP')
                                    ? 'font-medium text-xs bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                                    : 'font-medium text-xs bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                                }
                              >
                                {m.tierName || '普通会员'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <span className="font-bold text-sm">¥{Number(m.balance).toLocaleString()}</span>
                            </TableCell>
                            <TableCell className="text-right text-xs">
                              <div>本: ¥{Number(m.baseBalance || 0).toLocaleString()}</div>
                              <div className="text-green-600 dark:text-green-400">赠: ¥{Number(m.bonusBalance || 0).toLocaleString()}</div>
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge variant="outline" className="font-semibold text-xs border-primary/40">
                                {m.discountRate ? `${(m.discountRate * 10).toFixed(1)} 折` : '8.8 折'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-medium text-xs">
                              ¥{Number(m.totalConsumed || 0).toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 gap-1 text-xs"
                                  onClick={() => handleOpenRecharge(m)}
                                >
                                  <CreditCard className="h-3.5 w-3.5" />
                                  充值/调额
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 gap-1 text-xs"
                                  onClick={() => handleOpenMemberTx(m)}
                                >
                                  <FileText className="h-3.5 w-3.5" />
                                  流水
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 gap-1 text-xs text-amber-600 hover:text-amber-700"
                                  onClick={() => handleResetPassword(m)}
                                  title="重置密码"
                                >
                                  <Key className="h-3.5 w-3.5" />
                                  重置密码
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className={`h-8 gap-1 text-xs ${
                                    m.status === 'disabled'
                                      ? 'text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950'
                                      : 'text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950'
                                  }`}
                                  onClick={() => handleToggleStatus(m)}
                                  title={m.status === 'disabled' ? '恢复启用该账号' : '禁用该账号'}
                                >
                                  <Ban className="h-3.5 w-3.5" />
                                  {m.status === 'disabled' ? '启用' : '禁用'}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 gap-1 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950"
                                  onClick={() => handleDeleteMember(m)}
                                  title="彻底删除注销账号"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  删除
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => handleOpenEdit(m)}
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={9} className="h-32 text-center text-muted-foreground">
                            未匹配到任何会员账户数据
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ================= Tab 2: 交易流水记录 ================= */}
          <TabsContent value="transactions">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">全平台储值与包车扣款流水</CardTitle>
                <CardDescription>
                  记录会员充值到账、赠金发放、行程预约消费扣除及退款全量明细。
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>流水单号</TableHead>
                        <TableHead>会员姓名</TableHead>
                        <TableHead>交易类型</TableHead>
                        <TableHead>交易说明 / 备注</TableHead>
                        <TableHead className="text-right">发生金额</TableHead>
                        <TableHead className="text-right">变动后余额</TableHead>
                        <TableHead className="text-right">交易时间</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTransactions.length > 0 ? (
                        filteredTransactions.map((tx) => (
                          <TableRow key={tx.id}>
                            <TableCell className="font-mono text-xs font-semibold">
                              {tx.orderNo || tx.id}
                            </TableCell>
                            <TableCell className="font-medium text-xs">
                              {tx.userName} ({tx.username})
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={tx.type === 'consume' ? 'outline' : 'secondary'}
                                className={`text-xs ${
                                  tx.type === 'consume'
                                    ? 'bg-blue-500/10 text-blue-600 border-blue-500/30'
                                    : 'bg-green-500/10 text-green-600 border-green-500/30'
                                }`}
                              >
                                {tx.type === 'consume' ? '包车消费扣减' : '储值充值入账'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-xs max-w-xs truncate" title={tx.note || tx.title}>
                              <span className="font-medium text-foreground">{tx.title}</span>
                              {tx.note && <div className="text-[11px] text-muted-foreground truncate">{tx.note}</div>}
                            </TableCell>
                            <TableCell className="text-right">
                              <span
                                className={`font-bold text-sm ${
                                  tx.type === 'consume' ? 'text-foreground' : 'text-green-600 dark:text-green-400'
                                }`}
                              >
                                {tx.type === 'consume' ? '-' : '+'}¥{Number(Math.abs(tx.amount)).toLocaleString()}
                              </span>
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs">
                              ¥{Number(tx.balanceAfter || 0).toLocaleString()}
                            </TableCell>
                            <TableCell className="text-right text-xs text-muted-foreground">
                              {tx.createdAt}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                            暂无符合筛选条件的流水记录
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ================= Tab 3: 充值礼遇档位 ================= */}
          <TabsContent value="tiers">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {tiers.map((t) => (
                <Card key={t.id} className="relative overflow-hidden border">
                  {t.tag && (
                    <Badge className="absolute right-3 top-3 bg-amber-500 text-white font-semibold text-[10px]">
                      {t.tag}
                    </Badge>
                  )}
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-bold">{t.name}</CardTitle>
                    <CardDescription className="text-xs">{t.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold">¥{Number(t.amount).toLocaleString()}</span>
                      <span className="text-xs font-semibold">元</span>
                    </div>

                    <div className="rounded-md bg-muted p-2 text-xs">
                      <div className="flex justify-between font-medium">
                        <span>尊享赠送金额:</span>
                        <span className="text-green-600 font-bold">+¥{Number(t.bonus).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground mt-1">
                        <span>到账总可用额:</span>
                        <span className="font-semibold text-foreground">¥{Number(t.amount + t.bonus).toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="space-y-1 pt-1">
                      <div className="text-xs font-semibold text-muted-foreground">包含尊享礼遇:</div>
                      {(t.benefits || []).map((b: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <span className="text-amber-500 text-[10px]">✔</span>
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </Main>

      {/* ================= 充值/调额弹窗 ================= */}
      <Dialog open={isRechargeModalOpen} onOpenChange={setIsRechargeModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>为会员充值注资 / 调整额度</DialogTitle>
            <DialogDescription>
              目标会员：<span className="font-semibold text-foreground">{activeMember?.userName}</span> ({activeMember?.vipCardNo})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="rounded-lg bg-muted p-3 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">当前账户可用总额:</span>
                <span className="font-bold">¥{Number(activeMember?.balance || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">其中本金 / 赠送金:</span>
                <span>¥{Number(activeMember?.baseBalance || 0).toLocaleString()} / ¥{Number(activeMember?.bonusBalance || 0).toLocaleString()}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold">充值本金金额 (¥ CNY)</label>
              <Input
                type="number"
                value={rechargeForm.amount}
                onChange={(e) => setRechargeForm({ ...rechargeForm, amount: Number(e.target.value) })}
                placeholder="例如: 10000"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold">尊享赠送金额 (¥ CNY)</label>
              <Input
                type="number"
                value={rechargeForm.bonusAmount}
                onChange={(e) => setRechargeForm({ ...rechargeForm, bonusAmount: Number(e.target.value) })}
                placeholder="例如: 800"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold">充值事由 / 备注说明</label>
              <Input
                value={rechargeForm.note}
                onChange={(e) => setRechargeForm({ ...rechargeForm, note: e.target.value })}
                placeholder="例如：客户线下对公人民币转账确认到账"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRechargeModalOpen(false)}>取消</Button>
            <Button onClick={handleConfirmRecharge} disabled={loading}>确认注资入账</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================= 新建会员弹窗 ================= */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新建 VIP 尊享会员账户</DialogTitle>
            <DialogDescription>
              创建新的私享包车会员账户，可预设初始储值余额与专属会员折扣。
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-semibold">会员姓名 / 称呼</label>
                <Input
                  value={createForm.userName}
                  onChange={(e) => setCreateForm({ ...createForm, userName: e.target.value })}
                  placeholder="例如: 王总 / Mr. Zhang"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold">系统账号 / 手机号</label>
                <Input
                  value={createForm.username}
                  onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                  placeholder="例如: user_vip01"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-semibold">会员级别头衔</label>
                <Input
                  value={createForm.tierName}
                  onChange={(e) => setCreateForm({ ...createForm, tierName: e.target.value })}
                  placeholder="黑金理事会员 · VIP"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold">会员专属折扣率 (如 0.88)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={createForm.discountRate}
                  onChange={(e) => setCreateForm({ ...createForm, discountRate: Number(e.target.value) })}
                  placeholder="0.88"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-semibold">初始储值本金 (元)</label>
                <Input
                  type="number"
                  value={createForm.initialBalance}
                  onChange={(e) => setCreateForm({ ...createForm, initialBalance: Number(e.target.value) })}
                  placeholder="10000"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold">初始赠送金额 (元)</label>
                <Input
                  type="number"
                  value={createForm.initialBonus}
                  onChange={(e) => setCreateForm({ ...createForm, initialBonus: Number(e.target.value) })}
                  placeholder="800"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>取消</Button>
            <Button onClick={handleConfirmCreate} disabled={loading}>立即开卡</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================= 编辑会员信息弹窗 ================= */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>编辑会员级别与折扣</DialogTitle>
            <DialogDescription>
              修改会员编号、展示姓名及包车结算折扣率。
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <label className="text-xs font-semibold">会员姓名</label>
              <Input
                value={editForm.userName}
                onChange={(e) => setEditForm({ ...editForm, userName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold">会员编号 (卡号)</label>
              <Input
                value={editForm.vipCardNo}
                onChange={(e) => setEditForm({ ...editForm, vipCardNo: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-semibold">会籍级别名称</label>
                <Input
                  value={editForm.tierName}
                  onChange={(e) => setEditForm({ ...editForm, tierName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold">专属折扣率 (如 0.88)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={editForm.discountRate}
                  onChange={(e) => setEditForm({ ...editForm, discountRate: Number(e.target.value) })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>取消</Button>
            <Button onClick={handleConfirmEdit} disabled={loading}>保存修改</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================= 会员个人流水明细弹窗 ================= */}
      <Dialog open={isTxModalOpen} onOpenChange={setIsTxModalOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>【{activeMember?.userName}】专属交易明细</DialogTitle>
            <DialogDescription>
              卡号：{activeMember?.vipCardNo} · 当前可用余额：¥{Number(activeMember?.balance || 0).toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto pr-1">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>单号</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>说明</TableHead>
                  <TableHead className="text-right">变动额</TableHead>
                  <TableHead className="text-right">时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {memberTxList.length > 0 ? (
                  memberTxList.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell className="font-mono text-xs">{tx.orderNo || tx.id}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px]">
                          {tx.type === 'consume' ? '消费抵扣' : '储值充值'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs max-w-xs truncate" title={tx.note || tx.title}>
                        <div>{tx.title}</div>
                        {tx.note && <div className="text-[10px] text-muted-foreground">{tx.note}</div>}
                      </TableCell>
                      <TableCell className="text-right font-bold text-xs">
                        <span className={tx.type === 'consume' ? '' : 'text-green-600'}>
                          {tx.type === 'consume' ? '-' : '+'}¥{Number(Math.abs(tx.amount)).toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">{tx.createdAt}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      该会员暂无交易记录
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <DialogFooter>
            <Button onClick={() => setIsTxModalOpen(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
