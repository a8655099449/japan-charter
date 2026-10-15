import { useState, useMemo } from 'react'
import {
  Search as SearchIcon,
  Plus,
  MoreHorizontal,
  KeyRound,
  Pencil,
  Trash2,
  Building2,
  Clock,
  Download,
  FilterX,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent } from '@/components/ui/card'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { mockUsers } from './data/mock-users'
import { UserItem, UserRole, UserStatus } from './types'
import { UserFormDialog } from './components/user-form-dialog'
import { UserDeleteDialog } from './components/user-delete-dialog'
import { ResetPasswordDialog } from './components/reset-password-dialog'

export function UsersManagement() {
  const [users, setUsers] = useState<UserItem[]>(mockUsers)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')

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
  const handleCreateOrUpdate = (values: any) => {
    if (editingUser) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingUser.id
            ? {
                ...u,
                ...values,
                roleName: getRoleLabel(values.role),
              }
            : u
        )
      )
      toast.success(`已更新用户 "${values.name}" 的资料`)
    } else {
      const newUser: UserItem = {
        id: `USR-00${users.length + 1}`,
        username: values.username,
        name: values.name,
        phone: values.phone,
        email: values.email,
        role: values.role as UserRole,
        roleName: getRoleLabel(values.role),
        department: values.department,
        status: values.status as UserStatus,
        lastLoginAt: '从未登录',
        createdAt: new Date().toISOString().split('T')[0],
      }
      setUsers((prev) => [newUser, ...prev])
      toast.success(`已成功创建系统用户 "${newUser.name}"`)
    }
  }

  const handleDelete = (user: UserItem) => {
    setUsers((prev) => prev.filter((u) => u.id !== user.id))
    toast.success(`已移除用户 "${user.name}"`)
  }

  const handleToggleStatus = (user: UserItem) => {
    const nextStatus: UserStatus = user.status === 'active' ? 'inactive' : 'active'
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
    )
    toast.success(
      `已${nextStatus === 'active' ? '启用' : '禁用'}用户 "${user.name}"`
    )
  }

  const handleResetPassword = (user: UserItem, newPass: string) => {
    toast.success(`用户 "${user.name}" 密码已重置为: ${newPass}`)
  }

  const handleExport = () => {
    toast.info(`正在导出 ${filteredUsers.length} 位系统用户信息表 (CSV/Excel)...`)
  }

  const getRoleBadgeVariant = (role: UserRole) => {
    switch (role) {
      case 'super_admin':
        return 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-200'
      case 'dispatch_manager':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-200'
      case 'fleet_coordinator':
        return 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200'
      case 'concierge_service':
        return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200'
      case 'finance_auditor':
        return 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-200'
      default:
        return 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-200'
    }
  }

  const getRoleLabel = (role: string) => {
    const map: Record<string, string> = {
      super_admin: '超级管理员',
      dispatch_manager: '调度主管',
      fleet_coordinator: '车队调度员',
      concierge_service: 'VIP 客服专员',
      finance_auditor: '财务出纳与对账',
      driver_lead: '金牌司导组长',
    }
    return map[role] || role
  }

  return (
    <>
      <Header fixed>
        <Search className='me-auto' />
        <ThemeSwitch />
        <ProfileDropdown />
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {/* Header Title & Actions */}
        <div className='flex flex-wrap items-center justify-between gap-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>用户管理</h1>
            <p className='text-sm text-muted-foreground'>
              统一管理东京总部、关西车队及北海道服务部的运营、调度、司导与财务账号。
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <Button variant='outline' onClick={handleExport} className='gap-1.5'>
              <Download className='size-4' />
              导出人员名单
            </Button>
            <Button
              onClick={() => {
                setEditingUser(null)
                setFormDialogOpen(true)
              }}
              className='gap-1.5'
            >
              <Plus className='size-4' />
              新建用户
            </Button>
          </div>
        </div>

        {/* Filters Bar */}
        <Card className='border shadow-sm'>
          <CardContent className='flex flex-wrap items-center justify-between gap-3 p-4'>
            <div className='flex flex-1 flex-wrap items-center gap-3'>
              <div className='relative min-w-[240px] max-w-sm flex-1'>
                <SearchIcon className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
                <Input
                  placeholder='搜索账号、中日姓名、手机号、部门...'
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className='pl-9'
                />
              </div>

              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className='w-[160px]'>
                  <SelectValue placeholder='角色权限' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>全部角色</SelectItem>
                  <SelectItem value='super_admin'>超级管理员</SelectItem>
                  <SelectItem value='dispatch_manager'>调度主管</SelectItem>
                  <SelectItem value='fleet_coordinator'>车队调度员</SelectItem>
                  <SelectItem value='concierge_service'>VIP 客服专员</SelectItem>
                  <SelectItem value='finance_auditor'>财务出纳</SelectItem>
                  <SelectItem value='driver_lead'>金牌司导组长</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className='w-[140px]'>
                  <SelectValue placeholder='账号状态' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>全部状态</SelectItem>
                  <SelectItem value='active'>正常启用</SelectItem>
                  <SelectItem value='inactive'>停用冻结</SelectItem>
                  <SelectItem value='pending'>待初始化激活</SelectItem>
                </SelectContent>
              </Select>

              {(searchQuery || roleFilter !== 'all' || statusFilter !== 'all') && (
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => {
                    setSearchQuery('')
                    setRoleFilter('all')
                    setStatusFilter('all')
                  }}
                  className='h-9 px-2 text-muted-foreground hover:text-foreground'
                >
                  <FilterX className='mr-1 size-4' />
                  重置筛选
                </Button>
              )}
            </div>

            <div className='text-xs text-muted-foreground'>
              共查询到 <span className='font-semibold text-foreground'>{filteredUsers.length}</span> 位用户
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <div className='rounded-md border bg-card shadow-sm overflow-hidden'>
          <Table>
            <TableHeader className='bg-muted/50'>
              <TableRow>
                <TableHead className='w-[180px]'>用户姓名 / 账号</TableHead>
                <TableHead className='w-[130px]'>角色权限</TableHead>
                <TableHead>所属机构 / 车队分支</TableHead>
                <TableHead className='w-[160px]'>联系电话 / 邮箱</TableHead>
                <TableHead className='w-[110px]'>状态切换</TableHead>
                <TableHead className='w-[150px]'>最近登录</TableHead>
                <TableHead className='w-[80px] text-right'>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className='h-32 text-center text-muted-foreground'>
                    未找到匹配的用户记录
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id} className='hover:bg-muted/40 transition-colors'>
                    {/* User Info */}
                    <TableCell>
                      <div className='font-medium text-foreground flex items-center gap-1.5'>
                        {user.name}
                        {user.driverLicenseCertified && (
                          <Badge variant='outline' className='text-[10px] px-1 py-0 border-emerald-300 text-emerald-600 bg-emerald-50 dark:bg-emerald-950'>
                            绿牌认证
                          </Badge>
                        )}
                      </div>
                      <div className='text-xs text-muted-foreground'>
                        @{user.username}
                      </div>
                    </TableCell>

                    {/* Role */}
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getRoleBadgeVariant(
                          user.role
                        )}`}
                      >
                        {user.roleName}
                      </span>
                    </TableCell>

                    {/* Department */}
                    <TableCell>
                      <div className='flex items-center gap-1.5 text-xs text-muted-foreground'>
                        <Building2 className='size-3.5 shrink-0 text-slate-400' />
                        <span className='truncate max-w-[220px]'>{user.department}</span>
                      </div>
                    </TableCell>

                    {/* Contact */}
                    <TableCell>
                      <div className='text-xs text-foreground font-mono'>{user.phone}</div>
                      <div className='text-xs text-muted-foreground truncate max-w-[150px]'>
                        {user.email}
                      </div>
                    </TableCell>

                    {/* Status Toggle */}
                    <TableCell>
                      <div className='flex items-center gap-2'>
                        <Switch
                          checked={user.status === 'active'}
                          onCheckedChange={() => handleToggleStatus(user)}
                        />
                        <span className='text-xs'>
                          {user.status === 'active' && (
                            <span className='text-emerald-600 dark:text-emerald-400 font-medium'>
                              启用
                            </span>
                          )}
                          {user.status === 'inactive' && (
                            <span className='text-rose-500 font-medium'>停用</span>
                          )}
                          {user.status === 'pending' && (
                            <span className='text-amber-500 font-medium'>待激活</span>
                          )}
                        </span>
                      </div>
                    </TableCell>

                    {/* Last Login */}
                    <TableCell>
                      <div className='flex items-center gap-1 text-xs text-muted-foreground'>
                        <Clock className='size-3' />
                        <span>{user.lastLoginAt}</span>
                      </div>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className='text-right'>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant='ghost' size='icon' className='size-8'>
                            <MoreHorizontal className='size-4' />
                            <span className='sr-only'>打开菜单</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end' className='w-40'>
                          <DropdownMenuLabel>操作菜单</DropdownMenuLabel>
                          <DropdownMenuItem
                            onClick={() => {
                              setEditingUser(user)
                              setFormDialogOpen(true)
                            }}
                            className='gap-2 cursor-pointer'
                          >
                            <Pencil className='size-4 text-blue-500' />
                            编辑资料
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setResettingUser(user)
                              setResetDialogOpen(true)
                            }}
                            className='gap-2 cursor-pointer'
                          >
                            <KeyRound className='size-4 text-amber-500' />
                            重置密码
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => {
                              setDeletingUser(user)
                              setDeleteDialogOpen(true)
                            }}
                            className='gap-2 text-destructive focus:text-destructive cursor-pointer'
                          >
                            <Trash2 className='size-4' />
                            删除用户
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Main>

      {/* Dialogs */}
      <UserFormDialog
        open={formDialogOpen}
        onOpenChange={setFormDialogOpen}
        user={editingUser}
        onSubmit={handleCreateOrUpdate}
      />

      <UserDeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        user={deletingUser}
        onConfirm={handleDelete}
      />

      <ResetPasswordDialog
        open={resetDialogOpen}
        onOpenChange={setResetDialogOpen}
        user={resettingUser}
        onReset={handleResetPassword}
      />
    </>
  )
}
