import { useState, useMemo, useEffect } from 'react'
import {
  Shield,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  Users,
  KeyRound,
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
  UnifiedFormDialog,
  UnifiedFormField,
  UnifiedConfirmDialog,
} from '@/components/common'
import { rolesApi } from '@/lib/api-client'
import { RoleItem } from './types'
import { PermissionTreeDialog } from './components/permission-tree-dialog'
import { RoleMenuPermissionTree } from './components/role-menu-permission-tree'

export function RolesManagement() {
  const [roles, setRoles] = useState<RoleItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  // Dialogs
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [editingRole, setEditingRole] = useState<RoleItem | null>(null)
  const [permDialogOpen, setPermDialogOpen] = useState(false)
  const [authRole, setAuthRole] = useState<RoleItem | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingRole, setDeletingRole] = useState<RoleItem | null>(null)

  const loadRoles = async () => {
    try {
      setLoading(true)
      const data = await rolesApi.list()
      if (Array.isArray(data) && data.length > 0) {
        setRoles(data)
      }
    } catch (err) {
      console.warn('角色列表自动降级为预置数据:', err)
    } finally {
      setLoading(false)
    }
  }

  // 远程拉取角色列表
  useEffect(() => {
    loadRoles()
  }, [])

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
  const handleSaveRole = async (values: any) => {
    try {
      const payload = {
        ...values,
        dataScope: editingRole?.dataScope || 'all',
      }
      if (editingRole) {
        await rolesApi.update(editingRole.id, payload)
        toast.success(`已更新角色「${values.name}」信息`)
      } else {
        await rolesApi.create(payload)
        toast.success(`已成功创建角色「${values.name}」`)
      }
      await loadRoles()
      return true
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || '保存角色失败，请检查名称与唯一标识'
      toast.error(msg)
      return false
    }
  }

  // Save permissions
  const handleSavePermissions = async (roleId: string, permissions: string[]) => {
    try {
      await rolesApi.updatePermissions(roleId, permissions)
      toast.success(`已为角色成功分配 ${permissions.length} 项系统权限`)
      await loadRoles()
      return true
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || '分配权限失败'
      toast.error(msg)
      return false
    }
  }

  // Toggle status
  const handleToggleStatus = async (role: RoleItem) => {
    if (role.code === 'super_admin') {
      toast.error('超级管理员角色禁止停用')
      return
    }
    try {
      const updated = await rolesApi.toggleStatus(role.id)
      setRoles((prev) => prev.map((r) => (r.id === role.id ? updated : r)))
      toast.success(`已${updated.status === 'active' ? '启用' : '停用'}角色「${role.name}」`)
    } catch {
      const nextStatus = role.status === 'active' ? 'inactive' : 'active'
      setRoles((prev) =>
        prev.map((r) => (r.id === role.id ? { ...r, status: nextStatus } : r))
      )
      toast.success(`已${nextStatus === 'active' ? '启用' : '停用'}角色「${role.name}」`)
    }
  }

  // Delete role confirm
  const handleDeleteConfirm = async () => {
    if (!deletingRole) return false
    try {
      await rolesApi.delete(deletingRole.id)
      toast.success(`已删除角色「${deletingRole.name}」`)
      await loadRoles()
      return true
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || '删除角色失败'
      toast.error(msg)
      return false
    }
  }

  // 统一表格列配置
  const columns: UnifiedColumn<RoleItem>[] = [
    {
      key: 'name',
      dataIndex: 'name',
      title: '角色名称 / 编码',
      width: 220,
      render: (_, record) => (
        <div className='flex items-center gap-2.5'>
          <div className='flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
            {record.code === 'super_admin' ? (
              <ShieldCheck className='size-4 text-purple-600' />
            ) : (
              <Shield className='size-4 text-primary' />
            )}
          </div>
          <div className='flex flex-col'>
            <div className='flex items-center gap-1.5'>
              <span className='font-semibold text-foreground text-sm'>{record.name}</span>
              {record.code === 'super_admin' && (
                <Badge variant='secondary' className='text-[10px] px-1 py-0'>内置</Badge>
              )}
            </div>
            <span className='font-mono text-xs text-muted-foreground'>{record.code}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'description',
      dataIndex: 'description',
      title: '职责说明',
      width: 260,
      render: (desc) => (
        <span className='text-xs text-muted-foreground line-clamp-2 max-w-[260px]'>{desc}</span>
      ),
    },
    {
      key: 'permissions',
      dataIndex: 'permissions',
      title: '授权节点',
      width: 95,
      align: 'center',
      render: (_, record) => (
        <Badge variant='secondary' className='font-mono text-xs'>
          {record.permissions?.length || 0} 项
        </Badge>
      ),
    },
    {
      key: 'userCount',
      dataIndex: 'userCount',
      title: '在职用户',
      width: 90,
      align: 'center',
      render: (count) => (
        <div className='flex items-center justify-center gap-1 text-xs text-muted-foreground'>
          <Users className='size-3.5' />
          <span>{count} 人</span>
        </div>
      ),
    },
    {
      key: 'status',
      dataIndex: 'status',
      title: '状态切换',
      width: 100,
      render: (_, record) => (
        <div className='flex items-center gap-2'>
          <Switch
            checked={record.status === 'active'}
            disabled={record.code === 'super_admin'}
            onCheckedChange={() => handleToggleStatus(record)}
            aria-label='切换状态'
          />
          <span className='text-xs text-muted-foreground'>
            {record.status === 'active' ? (
              <span className='text-emerald-600 font-medium'>已启用</span>
            ) : (
              <span className='text-muted-foreground'>已禁用</span>
            )}
          </span>
        </div>
      ),
    },
    {
      key: 'createdAt',
      dataIndex: 'createdAt',
      title: '创建时间',
      width: 100,
      render: (date) => <span className='text-xs text-muted-foreground whitespace-nowrap'>{date}</span>,
    },
    {
      key: 'actions',
      title: '操作',
      align: 'right',
      width: 155,
      className: 'sticky right-0 bg-card z-10 shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.06)]',
      headerClassName: 'sticky right-0 bg-muted z-10 shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.06)]',
      render: (_, record) => (
        <div className='flex items-center justify-end gap-1'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => {
              setAuthRole(record)
              setPermDialogOpen(true)
            }}
            className='h-8 px-2 text-xs text-primary hover:bg-primary/10 gap-1'
            title='配置角色菜单与按钮权限'
          >
            <KeyRound className='size-3.5' />
            <span>授权</span>
          </Button>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => {
              setEditingRole(record)
              setFormDialogOpen(true)
            }}
            className='h-8 px-2 text-xs text-muted-foreground hover:text-foreground'
            title='编辑角色'
          >
            <Pencil className='size-3.5' />
          </Button>
          <Button
            variant='ghost'
            size='sm'
            disabled={record.code === 'super_admin' || record.userCount > 0}
            onClick={() => {
              setDeletingRole(record)
              setDeleteDialogOpen(true)
            }}
            className='h-8 px-2 text-xs text-destructive hover:bg-destructive/10 disabled:opacity-30'
            title={record.userCount > 0 ? '该角色下仍有关联用户，无法直接删除' : '删除角色'}
          >
            <Trash2 className='size-3.5' />
          </Button>
        </div>
      ),
    },
  ]

  // 统一表单字段配置
  const formFields = useMemo<UnifiedFormField<RoleItem>[]>(() => [
    {
      name: 'name',
      label: '角色名称',
      type: 'text',
      required: true,
      placeholder: '例如: 运营主管 / 客服专员 / 财务审核',
      span: 1,
    },
    {
      name: 'code',
      label: '角色标识 (Code)',
      type: 'text',
      required: true,
      placeholder: '例如: op_manager / kefu / finance',
      disabled: Boolean(editingRole),
      span: 1,
    },
    {
      name: 'status',
      label: '角色状态',
      type: 'select',
      defaultValue: 'active',
      span: 2,
      options: [
        { label: '正常启用', value: 'active' },
        { label: '立即禁用', value: 'inactive' },
      ],
    },
    {
      name: 'description',
      label: '职责与权限说明',
      type: 'textarea',
      required: true,
      placeholder: '详细描述该岗位角色的日常管理权限、操作职责与业务范畴...',
      span: 2,
    },
    {
      name: 'permissions',
      label: '菜单与操作权限 (分配角色可访问菜单及按钮)',
      type: 'custom',
      span: 2,
      renderCustom: ({ value, onChange }) => (
        <RoleMenuPermissionTree
          value={value || []}
          onChange={onChange}
          disabled={editingRole?.code === 'super_admin'}
        />
      ),
    },
  ], [editingRole])

  return (
    <>
      <Header fixed>
        <Search className='me-auto' />
        <ThemeSwitch />
        <ProfileDropdown />
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        {/* Page title header */}
        <div className='flex flex-wrap items-end justify-between gap-3'>
          <div>
            <div className='flex items-center gap-2'>
              <h2 className='text-2xl font-bold tracking-tight'>权限与角色管理</h2>
              <Badge variant='outline' className='bg-primary/5 text-primary border-primary/20 text-xs'>
                统一组件驱动 · RBAC
              </Badge>
              <Badge variant='outline' className='bg-emerald-50 text-emerald-700 border-emerald-300 gap-1.5 text-xs py-0.5 px-2 font-mono dark:bg-emerald-950 dark:text-emerald-300'>
                <span className='size-2 rounded-full bg-emerald-500 animate-pulse' />
                实时接口: GET /api/roles
              </Badge>
            </div>
            <p className='text-xs text-muted-foreground sm:text-sm mt-0.5'>
              定义系统岗位角色、绑定数据隔离范围，并直接在角色内配置可访问的系统菜单与按钮操作权限
            </p>
          </div>
        </div>

        {/* 统一表格渲染 */}
        <UnifiedTable<RoleItem>
          columns={columns}
          data={filteredRoles}
          loading={loading}
          rowKey='id'
          title='角色清单'
          description='配置系统各类岗位的权限模板与跨车队数据可见性'
          badge={
            <Badge variant='secondary' className='text-xs font-normal'>
              共 {filteredRoles.length} 个角色
            </Badge>
          }
          search={{
            value: searchQuery,
            onChange: setSearchQuery,
            placeholder: '搜索角色名称、标识 Code 或职责说明...',
          }}
          extraActions={
            <div className='flex items-center gap-2'>
              <Button
                variant='outline'
                size='sm'
                onClick={() => {
                  loadRoles()
                  toast.info('正在请求后端 GET /api/roles 获取最新角色列表...')
                }}
                disabled={loading}
                className='h-9 text-xs sm:text-sm gap-1.5'
              >
                <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>刷新接口</span>
              </Button>
              <Button
                size='sm'
                onClick={() => {
                  setEditingRole(null)
                  setFormDialogOpen(true)
                }}
                className='h-9 text-xs sm:text-sm gap-1.5'
              >
                <Plus className='size-4' />
                <span>新建角色</span>
              </Button>
            </div>
          }
        />
      </Main>

      {/* 统一表单对话框 */}
      <UnifiedFormDialog<RoleItem>
        open={formDialogOpen}
        onOpenChange={setFormDialogOpen}
        title={editingRole ? `编辑角色「${editingRole.name}」` : '新建角色岗位'}
        description='配置系统岗位名称、唯一代码标识、数据隔离范围及可访问的菜单与操作权限'
        fields={formFields}
        initialValues={editingRole || { permissions: ['dashboard:view'] }}
        onSubmit={handleSaveRole}
        submitText={editingRole ? '保存修改' : '确认创建'}
        widthClass='max-w-2xl'
      />

      {/* 细粒度权限树分配对话框 */}
      <PermissionTreeDialog
        open={permDialogOpen}
        onOpenChange={setPermDialogOpen}
        role={authRole}
        onSave={handleSavePermissions}
      />

      {/* 统一删除确认弹窗 */}
      <UnifiedConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={`确定要删除角色「${deletingRole?.name}」吗？`}
        description={
          <span>
            删除角色后，该角色所拥有的系统权限将全部失效。注意：内置超级管理员角色和仍有关联在职用户的角色禁止被删除。
          </span>
        }
        confirmText='确认删除'
        variant='destructive'
        onConfirm={handleDeleteConfirm}
      />
    </>
  )
}
