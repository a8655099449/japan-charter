import { useState, useMemo } from 'react'
import {
  Shield,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  Users,
  MoreHorizontal,
  Search as SearchIcon,
  Globe,
  Building,
  User,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { mockRoles } from './data/mock-roles'
import { RoleItem, DataScope } from './types'
import { RoleFormDialog } from './components/role-form-dialog'
import { PermissionTreeDialog } from './components/permission-tree-dialog'

export function RolesManagement() {
  const [roles, setRoles] = useState<RoleItem[]>(mockRoles)
  const [searchQuery, setSearchQuery] = useState('')

  // Dialogs
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [editingRole, setEditingRole] = useState<RoleItem | null>(null)
  const [permDialogOpen, setPermDialogOpen] = useState(false)
  const [authRole, setAuthRole] = useState<RoleItem | null>(null)

  const filteredRoles = useMemo(() => {
    return roles.filter((r) => {
      return (
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    })
  }, [roles, searchQuery])

  // Save role form
  const handleSaveRole = (values: any) => {
    if (editingRole) {
      setRoles((prev) =>
        prev.map((r) => (r.id === editingRole.id ? { ...r, ...values } : r))
      )
      toast.success(`已更新角色「${values.name}」信息`)
    } else {
      const newRole: RoleItem = {
        id: `ROLE-00${roles.length + 1}`,
        ...values,
        userCount: 0,
        permissions: ['dashboard:view'],
        createdAt: new Date().toISOString().split('T')[0],
      }
      setRoles((prev) => [...prev, newRole])
      toast.success(`已成功创建角色「${newRole.name}」`)
    }
  }

  // Save permissions
  const handleSavePermissions = (roleId: string, permissions: string[]) => {
    setRoles((prev) =>
      prev.map((r) => (r.id === roleId ? { ...r, permissions } : r))
    )
    toast.success(`已为角色成功分配 ${permissions.length} 项系统权限`)
  }

  // Toggle status
  const handleToggleStatus = (role: RoleItem) => {
    if (role.code === 'super_admin') {
      toast.error('超级管理员角色禁止停用')
      return
    }
    const nextStatus = role.status === 'active' ? 'inactive' : 'active'
    setRoles((prev) =>
      prev.map((r) => (r.id === role.id ? { ...r, status: nextStatus } : r))
    )
    toast.success(`已${nextStatus === 'active' ? '启用' : '停用'}角色「${role.name}」`)
  }

  // Delete role
  const handleDeleteRole = (role: RoleItem) => {
    if (role.code === 'super_admin') {
      toast.error('内置超级管理员角色不可删除')
      return
    }
    if (role.userCount > 0) {
      toast.error(`当前角色下仍有关联的 ${role.userCount} 位在职用户，请先解除关联`)
      return
    }
    setRoles((prev) => prev.filter((r) => r.id !== role.id))
    toast.success(`已删除角色「${role.name}」`)
  }

  const getDataScopeBadge = (scope: DataScope) => {
    switch (scope) {
      case 'all':
        return (
          <Badge variant='outline' className='bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 gap-1'>
            <Globe className='size-3' /> 全局跨车队
          </Badge>
        )
      case 'branch':
        return (
          <Badge variant='outline' className='bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 gap-1'>
            <Building className='size-3' /> 本车队分支
          </Badge>
        )
      case 'personal':
        return (
          <Badge variant='outline' className='bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 gap-1'>
            <User className='size-3' /> 仅本人经办
          </Badge>
        )
    }
  }

  return (
    <>
      <Header fixed>
        <Search className='me-auto' />
        <ThemeSwitch />
        <ProfileDropdown />
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {/* Top Header */}
        <div className='flex flex-wrap items-center justify-between gap-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>权限管理</h1>
            <p className='text-sm text-muted-foreground'>
              定义系统 RBAC 岗位角色、设定数据隔离范围及配置细粒度菜单与操作授权。
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingRole(null)
              setFormDialogOpen(true)
            }}
            className='gap-1.5'
          >
            <Plus className='size-4' />
            新建角色
          </Button>
        </div>

        {/* Search Bar */}
        <Card className='border shadow-sm'>
          <CardContent className='flex items-center justify-between gap-3 p-4'>
            <div className='relative w-full max-w-sm'>
              <SearchIcon className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
              <Input
                placeholder='搜索角色名称、标识 Code 或职责说明...'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className='pl-9'
              />
            </div>
            <div className='text-xs text-muted-foreground'>
              系统共注册 <span className='font-semibold text-foreground'>{roles.length}</span> 个岗位角色
            </div>
          </CardContent>
        </Card>

        {/* Roles Table */}
        <div className='rounded-md border bg-card shadow-sm overflow-hidden'>
          <Table>
            <TableHeader className='bg-muted/50'>
              <TableRow>
                <TableHead className='w-[220px]'>角色名称 / 标识</TableHead>
                <TableHead>职责说明</TableHead>
                <TableHead className='w-[140px]'>数据权限范围</TableHead>
                <TableHead className='w-[110px] text-center'>授权节点数</TableHead>
                <TableHead className='w-[100px] text-center'>在职用户数</TableHead>
                <TableHead className='w-[90px] text-center'>状态</TableHead>
                <TableHead className='w-[140px] text-right'>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRoles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className='h-32 text-center text-muted-foreground'>
                    未找到匹配的角色记录
                  </TableCell>
                </TableRow>
              ) : (
                filteredRoles.map((role) => (
                  <TableRow key={role.id} className='hover:bg-muted/40 transition-colors'>
                    {/* Name & Code */}
                    <TableCell>
                      <div className='font-medium text-foreground flex items-center gap-1.5'>
                        <Shield className='size-4 text-primary shrink-0' />
                        {role.name}
                      </div>
                      <div className='text-xs font-mono text-muted-foreground'>
                        {role.code}
                      </div>
                    </TableCell>

                    {/* Description */}
                    <TableCell>
                      <div className='text-xs text-muted-foreground max-w-[340px] line-clamp-2'>
                        {role.description}
                      </div>
                    </TableCell>

                    {/* Data Scope */}
                    <TableCell>{getDataScopeBadge(role.dataScope)}</TableCell>

                    {/* Permission Count */}
                    <TableCell className='text-center'>
                      <Badge variant='secondary' className='font-mono text-xs'>
                        {role.permissions.length} 项
                      </Badge>
                    </TableCell>

                    {/* User Count */}
                    <TableCell className='text-center'>
                      <div className='inline-flex items-center gap-1 text-xs text-muted-foreground'>
                        <Users className='size-3.5' />
                        <span className='font-semibold text-foreground'>{role.userCount}</span>
                      </div>
                    </TableCell>

                    {/* Status */}
                    <TableCell className='text-center'>
                      <Switch
                        checked={role.status === 'active'}
                        disabled={role.code === 'super_admin'}
                        onCheckedChange={() => handleToggleStatus(role)}
                      />
                    </TableCell>

                    {/* Actions */}
                    <TableCell className='text-right'>
                      <div className='flex items-center justify-end gap-1'>
                        <Button
                          variant='outline'
                          size='sm'
                          className='h-7 text-xs gap-1 border-purple-200 text-purple-700 hover:bg-purple-50 dark:border-purple-800 dark:text-purple-300'
                          onClick={() => {
                            setAuthRole(role)
                            setPermDialogOpen(true)
                          }}
                        >
                          <ShieldCheck className='size-3.5' />
                          权限
                        </Button>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant='ghost' size='icon' className='size-7'>
                              <MoreHorizontal className='size-4' />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align='end' className='w-36'>
                            <DropdownMenuItem
                              onClick={() => {
                                setEditingRole(role)
                                setFormDialogOpen(true)
                              }}
                              className='gap-2 cursor-pointer'
                            >
                              <Pencil className='size-3.5 text-blue-500' />
                              编辑角色
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              disabled={role.code === 'super_admin'}
                              onClick={() => handleDeleteRole(role)}
                              className='gap-2 text-destructive focus:text-destructive cursor-pointer'
                            >
                              <Trash2 className='size-3.5' />
                              删除角色
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Main>

      {/* Dialogs */}
      <RoleFormDialog
        open={formDialogOpen}
        onOpenChange={setFormDialogOpen}
        role={editingRole}
        onSubmit={handleSaveRole}
      />

      <PermissionTreeDialog
        open={permDialogOpen}
        onOpenChange={setPermDialogOpen}
        role={authRole}
        onSave={handleSavePermissions}
      />
    </>
  )
}
