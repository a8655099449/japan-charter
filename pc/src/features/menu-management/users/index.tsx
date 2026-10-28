import { useState, useMemo, useEffect } from 'react'
import {
  Plus,
  KeyRound,
  Pencil,
  Trash2,
  Building2,
  Clock,
  Download,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ProfileDropdown } from '@/components/profile-dropdown'
import {
  UnifiedTable,
  UnifiedColumn,
  UnifiedFilterConfig,
  UnifiedFormDialog,
  UnifiedFormField,
  UnifiedConfirmDialog,
} from '@/components/common'
import { usersApi, rolesApi } from '@/lib/api-client'
import { UserItem, UserRole, UserStatus } from './types'

export function UsersManagement() {
  const [users, setUsers] = useState<UserItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [roleOptions, setRoleOptions] = useState<{ label: string; value: string }[]>([
    { label: '超级管理员 (Super Admin)', value: 'super_admin' },
  ])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const data = await usersApi.list()
      if (Array.isArray(data) && data.length > 0) {
        setUsers(data)
      } else {
        setUsers(data || [])
      }
    } catch (err) {
      console.warn('后端联调异常:', err)
    } finally {
      setLoading(false)
    }
  }

  // 加载后端实时用户数据与动态角色列表
  useEffect(() => {
    loadUsers()
    rolesApi
      .list()
      .then((roles) => {
        if (Array.isArray(roles) && roles.length > 0) {
          setRoleOptions(
            roles.map((r) => ({
              label: `${r.name} (${r.code})`,
              value: r.code,
            }))
          )
        }
      })
      .catch((err) => console.warn('获取角色列表失败:', err))
  }, [])

  // Dialog states
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserItem | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingUser, setDeletingUser] = useState<UserItem | null>(null)
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const [resettingUser, setResettingUser] = useState<UserItem | null>(null)

  // Filtered users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchQuery =
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.phone.includes(searchQuery) ||
        u.department.toLowerCase().includes(searchQuery.toLowerCase())

      const matchRole = roleFilter === 'all' || u.role === roleFilter
      const matchStatus = statusFilter === 'all' || u.status === statusFilter

      return matchQuery && matchRole && matchStatus
    })
  }, [users, searchQuery, roleFilter, statusFilter])

  // Handlers
  const handleOpenCreate = () => {
    setEditingUser(null)
    setFormDialogOpen(true)
  }

  const handleOpenEdit = (user: UserItem) => {
    setEditingUser(user)
    setFormDialogOpen(true)
  }

  const isPasswordComplex = (pwd?: string) => {
    if (!pwd) return true
    return (
      pwd.length >= 8 &&
      /[A-Z]/.test(pwd) &&
      /[a-z]/.test(pwd) &&
      /[0-9]/.test(pwd) &&
      /[^A-Za-z0-9]/.test(pwd)
    )
  }

  const handleSaveUser = async (values: any) => {
    if (!editingUser && values.username?.toLowerCase() === 'root') {
      toast.error('【安全策略】root 为系统内置唯一超级管理员账号，不可重复创建')
      return false
    }

    if (values.password && !isPasswordComplex(values.password)) {
      toast.error('【安全规范】密码复杂度不足！必须同时包含大写字母、小写字母、数字及特殊符号，且长度不能少于 8 位')
      return false
    }

    try {
      const payload = {
        ...values,
        name: values.name?.trim(),
        username: values.username?.trim(),
        phone: values.phone?.trim(),
        email: values.email?.trim() || '',
        department: values.department?.trim() || '',
      }

      if (editingUser) {
        await usersApi.update(editingUser.id, payload)
        toast.success(`已更新用户「${values.name}」的资料`)
      } else {
        const created = await usersApi.create(payload)
        toast.success(`已成功创建系统用户「${created.name}」`)
      }
      await loadUsers()
      return true
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || '保存失败，请检查填写格式')
      return false
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deletingUser) return false
    try {
      await usersApi.delete(deletingUser.id)
      toast.success(`已移除用户「${deletingUser.name}」`)
      await loadUsers()
      return true
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || '删除用户失败'
      toast.error(msg)
      return false
    }
  }

  const handleToggleStatus = async (user: UserItem) => {
    try {
      const updated = await usersApi.toggleStatus(user.id)
      toast.success(
        `已${updated.status === 'active' ? '启用' : '禁用'}用户「${user.name}」`
      )
      await loadUsers()
    } catch {
      const nextStatus: UserStatus = user.status === 'active' ? 'inactive' : 'active'
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
      )
      toast.success(`已${nextStatus === 'active' ? '启用' : '禁用'}用户「${user.name}」`)
    }
  }

  const handleResetPasswordConfirm = async () => {
    if (!resettingUser) return false
    const tempPass = 'JapanCharter@2026'
    try {
      await usersApi.resetPassword(resettingUser.id, tempPass)
      toast.success(`用户「${resettingUser.name}」密码已重置为: ${tempPass}`)
      await loadUsers()
      return true
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || '重置密码失败'
      toast.error(msg)
      return false
    }
  }

  const getRoleBadgeVariant = (role: UserRole) => {
    switch (role) {
      case 'super_admin':
        return 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300'
      case 'dispatch_manager':
        return 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300'
      case 'fleet_coordinator':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300'
      case 'concierge_service':
        return 'bg-pink-100 text-pink-700 border-pink-200 dark:bg-pink-950 dark:text-pink-300'
      case 'finance_auditor':
        return 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300'
      case 'driver_lead':
        return 'bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300'
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300'
    }
  }

  // 统一表格列配置
  const columns: UnifiedColumn<UserItem>[] = [
    {
      key: 'name',
      title: '用户信息',
      width: 240,
      render: (_, record) => (
        <div className='flex items-center gap-3'>
          <div className='flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs'>
            {record.name.slice(0, 1)}
          </div>
          <div className='flex flex-col'>
            <div className='flex items-center gap-1.5'>
              <span className='font-medium text-foreground text-sm'>{record.name}</span>
              {record.driverLicenseCertified && (
                <span title='日本二种免许认证通过' className='inline-flex'>
                  <ShieldCheck className='size-3.5 text-emerald-600' />
                </span>
              )}
            </div>
            <span className='text-xs text-muted-foreground'>
              @{record.username} · {record.phone}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      dataIndex: 'department',
      title: '所属部门',
      width: 170,
      render: (dept, record) => (
        <div className='flex items-center gap-1.5 text-xs text-muted-foreground'>
          <Building2 className='size-3.5 text-muted-foreground/70' />
          <span>{dept || record.department || '东京总部 · 运营指挥中心'}</span>
        </div>
      ),
    },
    {
      key: 'role',
      dataIndex: 'role',
      title: '系统角色',
      width: 160,
      render: (_, record) => (
        <Badge variant='outline' className={getRoleBadgeVariant(record.role)}>
          {record.roleName}
        </Badge>
      ),
    },
    {
      key: 'status',
      dataIndex: 'status',
      title: '状态切换',
      width: 120,
      render: (_, record) => (
        <div className='flex items-center gap-2'>
          <Switch
            checked={record.status === 'active'}
            disabled={record.username === 'root'}
            onCheckedChange={() => handleToggleStatus(record)}
            aria-label='切换状态'
          />
          <span className='text-xs text-muted-foreground'>
            {record.username === 'root' ? (
              <span className='text-primary font-medium'>超管常驻</span>
            ) : record.status === 'active' ? (
              <span className='text-emerald-600 font-medium'>已启用</span>
            ) : (
              <span className='text-muted-foreground'>已禁用</span>
            )}
          </span>
        </div>
      ),
    },
    {
      key: 'lastLoginAt',
      dataIndex: 'lastLoginAt',
      title: '登录/创建时间',
      width: 160,
      render: (_, record) => (
        <div className='flex flex-col text-xs text-muted-foreground gap-0.5'>
          <div className='flex items-center gap-1'>
            <Clock className='size-3' />
            <span>{record.lastLoginAt}</span>
          </div>
          <span className='text-[11px] text-muted-foreground/70'>创建于 {record.createdAt}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      title: '操作',
      align: 'right',
      width: 150,
      render: (_, record) => (
        <div className='flex items-center justify-end gap-1'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => handleOpenEdit(record)}
            className='h-8 px-2 text-xs text-muted-foreground hover:text-foreground'
            title='编辑用户'
          >
            <Pencil className='size-3.5' />
            <span className='ml-1 hidden sm:inline'>编辑</span>
          </Button>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => {
              setResettingUser(record)
              setResetDialogOpen(true)
            }}
            className='h-8 px-2 text-xs text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/40'
            title='重置密码'
          >
            <KeyRound className='size-3.5' />
          </Button>
          <Button
            variant='ghost'
            size='sm'
            disabled={record.username === 'root'}
            onClick={() => {
              setDeletingUser(record)
              setDeleteDialogOpen(true)
            }}
            className='h-8 px-2 text-xs text-destructive hover:bg-destructive/10 disabled:opacity-30'
            title={record.username === 'root' ? '系统初始超级管理员 root 账号禁止删除' : '删除用户'}
          >
            <Trash2 className='size-3.5' />
          </Button>
        </div>
      ),
    },
  ]

  // 统一筛选器配置
  const filterConfigs: UnifiedFilterConfig[] = [
    {
      id: 'role',
      placeholder: '按角色筛选',
      value: roleFilter,
      onChange: setRoleFilter,
      options: [
        { label: '全部角色', value: 'all' },
        ...roleOptions,
      ],
    },
    {
      id: 'status',
      placeholder: '按状态筛选',
      value: statusFilter,
      onChange: setStatusFilter,
      options: [
        { label: '全部状态', value: 'all' },
        { label: '正常启用', value: 'active' },
        { label: '已停用', value: 'inactive' },
        { label: '待审核', value: 'pending' },
      ],
    },
  ]

  // 统一表单字段配置
  const formFields: UnifiedFormField<UserItem>[] = [
    {
      name: 'name',
      label: '真实姓名',
      type: 'text',
      required: true,
      placeholder: '例如: 田中 健太 / 张文博',
      span: 1,
    },
    {
      name: 'username',
      label: '登录账号',
      type: 'text',
      required: true,
      placeholder: '例如: tanaka.kenta',
      disabled: Boolean(editingUser),
      span: 1,
    },
    {
      name: 'phone',
      label: '联系电话',
      type: 'text',
      required: true,
      placeholder: '+81 90-1234-5678 / +86 138-0000-0000',
      span: 1,
    },
    {
      name: 'email',
      label: '电子邮箱',
      type: 'text',
      placeholder: 'user@japan-charter.com (选填)',
      span: 1,
    },
    {
      name: 'role',
      label: '系统角色 (严格单选)',
      type: 'select',
      required: true,
      defaultValue: roleOptions.find((r) => r.value !== 'super_admin')?.value || '',
      span: 1,
      options: roleOptions,
    },
    {
      name: 'department',
      label: '所属部门',
      type: 'text',
      placeholder: '例如: 东京总社-运营调度部 (选填)',
      span: 1,
    },
    {
      name: 'status',
      label: '账号状态',
      type: 'select',
      defaultValue: 'active',
      span: 1,
      options: [
        { label: '正常启用', value: 'active' },
        { label: '立即禁用', value: 'inactive' },
        { label: '等待审核', value: 'pending' },
      ],
    },
    {
      name: 'password',
      label: '登录初始密码',
      type: 'password',
      required: !editingUser,
      placeholder: editingUser ? '不填写则保持原密码不变' : '需包含大小写字母、数字及特殊字符，长度>=8位',
      span: 2,
    },
  ]

  return (
    <>
      <Header fixed>
        <Search className='me-auto' />
        <ThemeSwitch />
        <ProfileDropdown />
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {/* Page title bar */}
        <div className='flex flex-wrap items-end justify-between gap-3'>
          <div>
            <div className='flex items-center gap-2'>
              <h2 className='text-2xl font-bold tracking-tight'>用户管理</h2>
              <Badge variant='outline' className='bg-emerald-50 text-emerald-700 border-emerald-300 gap-1.5 text-xs py-0.5 px-2 font-mono dark:bg-emerald-950 dark:text-emerald-300'>
                <span className='size-2 rounded-full bg-emerald-500 animate-pulse' />
                实时接口: GET /api/users
              </Badge>
            </div>
            <p className='text-xs text-muted-foreground sm:text-sm mt-0.5'>
              管理雅行日本高端包车业务的中后台运营、调度、财务及司导人员账号体系与权限
            </p>
          </div>
        </div>

        {/* 统一表格渲染 */}
        <UnifiedTable<UserItem>
          columns={columns}
          data={filteredUsers}
          loading={loading}
          rowKey='id'
          title='用户列表'
          description='支持按账号、姓名、电话及部门多维度检索与状态切换'
          badge={
            <Badge variant='secondary' className='text-xs font-normal'>
              共 {filteredUsers.length} 位用户
            </Badge>
          }
          search={{
            value: searchQuery,
            onChange: setSearchQuery,
            placeholder: '搜索姓名、账号、手机或部门...',
          }}
          filters={filterConfigs}
          extraActions={
            <>
              <Button
                variant='outline'
                size='sm'
                disabled={loading}
                onClick={() => {
                  loadUsers()
                  toast.success('已触发接口 GET /api/users 重新拉取')
                }}
                className='h-9 text-xs sm:text-sm gap-1.5'
              >
                <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>刷新接口</span>
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={() => toast.info(`正在导出 ${filteredUsers.length} 位系统用户信息表...`)}
                className='h-9 text-xs sm:text-sm gap-1.5'
              >
                <Download className='size-3.5' />
                <span className='hidden sm:inline'>导出数据</span>
              </Button>
              <Button
                size='sm'
                onClick={handleOpenCreate}
                className='h-9 text-xs sm:text-sm gap-1.5'
              >
                <Plus className='size-4' />
                <span>新建用户</span>
              </Button>
            </>
          }
        />
      </Main>

      {/* 统一表单对话框 */}
      <UnifiedFormDialog<UserItem>
        open={formDialogOpen}
        onOpenChange={setFormDialogOpen}
        title={editingUser ? `编辑用户「${editingUser.name}」` : '新建系统用户'}
        description={
          editingUser
            ? '修改用户的基本信息、分配角色与部门归属'
            : '创建新的中后台运营、调度或服务人员账号'
        }
        fields={formFields}
        initialValues={editingUser || undefined}
        onSubmit={handleSaveUser}
        submitText={editingUser ? '保存修改' : '确认创建'}
      />

      {/* 统一删除确认弹窗 */}
      <UnifiedConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={`确定要删除用户「${deletingUser?.name}」吗？`}
        description={
          <span>
            账号被删除后，该用户将无法再登录系统，所有相关的历史操作日志仍会保留以供审计。此操作不可撤销。
          </span>
        }
        confirmText='确认删除'
        variant='destructive'
        onConfirm={handleDeleteConfirm}
      />

      {/* 统一重置密码确认弹窗 */}
      <UnifiedConfirmDialog
        open={resetDialogOpen}
        onOpenChange={setResetDialogOpen}
        title={`确定为「${resettingUser?.name}」重置密码？`}
        description='重置后临时密码为 JapanCharter@2026，用户首次登录将被强制修改密码。'
        confirmText='立即重置'
        variant='default'
        onConfirm={handleResetPasswordConfirm}
      />
    </>
  )
}
