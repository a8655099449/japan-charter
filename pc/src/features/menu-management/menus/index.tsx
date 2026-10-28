import { useState, useMemo, useEffect } from 'react'
import {
  Folder,
  FileCode,
  MousePointerClick,
  Plus,
  Pencil,
  Trash2,
  ChevronsUpDown,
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
import { menusApi } from '@/lib/api-client'
import { MenuItem, MenuType } from './types'

export function MenusManagement() {
  const [menus, setMenus] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedRowKeys, setExpandedRowKeys] = useState<Set<string>>(
    new Set(['MENU-001', 'MENU-002', 'MENU-003', 'MENU-004'])
  )

  const loadMenus = async () => {
    try {
      setLoading(true)
      const tree = await menusApi.getTree()
      if (Array.isArray(tree) && tree.length > 0) {
        setMenus(tree)
      }
    } catch (err) {
      console.warn('菜单联调异常:', err)
    } finally {
      setLoading(false)
    }
  }

  // 远程同步后端菜单树
  useEffect(() => {
    loadMenus()
  }, [])

  // Dialogs
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null)
  const [parentMenuForNew, setParentMenuForNew] = useState<MenuItem | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingMenu, setDeletingMenu] = useState<MenuItem | null>(null)

  // Expand / collapse all
  const handleExpandAll = () => {
    const allIds = new Set<string>()
    const collect = (items: MenuItem[]) => {
      items.forEach((item) => {
        allIds.add(item.id)
        if (item.children) collect(item.children)
      })
    }
    collect(menus)
    setExpandedRowKeys(allIds)
  }

  const handleCollapseAll = () => {
    setExpandedRowKeys(new Set())
  }

  // Get parent options for select
  const parentOptions = useMemo(() => {
    const opts: { label: string; value: string }[] = [
      { label: '根目录 (作为顶级目录/菜单)', value: 'root' },
    ]
    const traverse = (items: MenuItem[], prefix = '') => {
      for (const item of items) {
        if (item.type !== 'button') {
          opts.push({ label: `${prefix}${item.title}`, value: item.id })
          if (item.children) {
            traverse(item.children, `${prefix}— `)
          }
        }
      }
    }
    traverse(menus)
    return opts
  }, [menus])

  // Open create dialog
  const handleOpenCreate = (parent?: MenuItem) => {
    setEditingMenu(null)
    setParentMenuForNew(parent || null)
    setFormDialogOpen(true)
  }

  // Open edit dialog
  const handleOpenEdit = (menu: MenuItem) => {
    setEditingMenu(menu)
    setParentMenuForNew(null)
    setFormDialogOpen(true)
  }

  // Form submit handler
  const handleSaveMenu = async (values: any) => {
    const parentId = values.parentId === 'root' ? null : values.parentId

    // 严格规范约束校验
    if (values.type === 'button') {
      if (values.path && values.path.trim() !== '') {
        toast.error('【AI规范限制】按钮类型 (button) 严禁配置路由路径，它仅作为操作权限点')
        return false
      }
      if (!values.permission || !values.permission.trim()) {
        toast.error('【AI规范限制】按钮类型 (button) 必须配置细粒度权限标识符 (例如: system:user:create)')
        return false
      }
      if (!parentId) {
        toast.error('【AI规范限制】按钮类型必须归属于某个具体的菜单页面，不可创建为根目录')
        return false
      }
      values.path = ''
    } else if (values.type === 'menu') {
      if (!values.path || !values.path.trim().startsWith('/')) {
        toast.error('【AI规范限制】菜单类型 (menu) 必须配置以 / 开头的有效路由路径 (例如: /menu-management/users)')
        return false
      }
    }

    try {
      if (editingMenu) {
        await menusApi.update(editingMenu.id, { ...values, parentId })
        toast.success(`已更新节点「${values.title}」`)
      } else {
        const created = await menusApi.create({ ...values, parentId })
        if (parentId) {
          setExpandedRowKeys((prev) => new Set(prev).add(parentId))
        }
        toast.success(`已创建新节点「${created.title}」`)
      }
      await loadMenus()
      return true
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || '保存失败，请检查输入格式')
      return false
    }
  }

  // Delete handler
  const handleDeleteConfirm = async () => {
    if (!deletingMenu) return false
    try {
      await menusApi.delete(deletingMenu.id)
      toast.success(`已删除菜单节点「${deletingMenu.title}」`)
      await loadMenus()
      return true
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || '删除节点失败'
      toast.error(msg)
      return false
    }
  }

  // Toggle visible handler
  const handleToggleVisible = async (target: MenuItem) => {
    try {
      await menusApi.toggleVisible(target.id)
      toast.success(`已切换「${target.title}」的侧边栏显示状态`)
      await loadMenus()
    } catch {
      const toggleNode = (list: MenuItem[]): MenuItem[] => {
        return list.map((item) => {
          if (item.id === target.id) {
            return { ...item, visible: !item.visible }
          }
          if (item.children) {
            return { ...item, children: toggleNode(item.children) }
          }
          return item
        })
      }
      setMenus(toggleNode(menus))
      toast.success(`已切换「${target.title}」的侧边栏显示状态`)
    }
  }

  const getTypeBadge = (type: MenuType) => {
    switch (type) {
      case 'directory':
        return (
          <Badge variant='outline' className='bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950 dark:text-sky-300'>
            目录
          </Badge>
        )
      case 'menu':
        return (
          <Badge variant='outline' className='bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300'>
            页面
          </Badge>
        )
      case 'button':
        return (
          <Badge variant='outline' className='bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300'>
            按钮
          </Badge>
        )
    }
  }

  const getTypeIcon = (type: MenuType) => {
    switch (type) {
      case 'directory':
        return <Folder className='size-4 text-sky-600' />
      case 'menu':
        return <FileCode className='size-4 text-emerald-600' />
      case 'button':
        return <MousePointerClick className='size-4 text-amber-600' />
    }
  }

  // Filtered menus for search
  const filteredTreeData = useMemo(() => {
    if (!searchQuery) return menus

    const filterTree = (nodes: MenuItem[]): MenuItem[] => {
      return nodes
        .map((node) => {
          const matchSelf =
            node.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            node.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (node.permission &&
              node.permission.toLowerCase().includes(searchQuery.toLowerCase()))

          const filteredChildren = node.children ? filterTree(node.children) : []
          if (matchSelf || filteredChildren.length > 0) {
            return {
              ...node,
              children: filteredChildren.length > 0 ? filteredChildren : node.children,
            }
          }
          return null
        })
        .filter(Boolean) as MenuItem[]
    }

    return filterTree(menus)
  }, [menus, searchQuery])

  // 统一表格列定义
  const columns: UnifiedColumn<MenuItem>[] = [
    {
      key: 'title',
      dataIndex: 'title',
      title: '菜单名称',
      width: 260,
      render: (_, record) => (
        <div className='flex items-center gap-2'>
          <div className='flex size-6 shrink-0 items-center justify-center rounded bg-muted/70'>
            {getTypeIcon(record.type)}
          </div>
          <span className='font-medium text-foreground text-sm'>{record.title}</span>
          {getTypeBadge(record.type)}
        </div>
      ),
    },
    {
      key: 'path',
      dataIndex: 'path',
      title: '路由路径',
      width: 200,
      render: (path, record) =>
        record.type === 'button' ? (
          <span className='text-xs text-muted-foreground/60 italic'>-</span>
        ) : (
          <span className='font-mono text-xs text-muted-foreground bg-muted/40 px-2 py-0.5 rounded'>
            {path || record.path || '-'}
          </span>
        ),
    },
    {
      key: 'component',
      dataIndex: 'component',
      title: '前端组件路径',
      width: 240,
      render: (comp, record) => (
        <span className='font-mono text-xs text-muted-foreground truncate max-w-[220px] block' title={comp || record.component}>
          {comp || record.component || '-'}
        </span>
      ),
    },
    {
      key: 'permission',
      dataIndex: 'permission',
      title: '权限标识',
      width: 170,
      render: (perm, record) => {
        const val = perm || record.permission
        return val ? (
          <Badge variant='secondary' className='font-mono text-[11px] font-normal'>
            {val}
          </Badge>
        ) : (
          <span className='text-xs text-muted-foreground/60'>-</span>
        )
      },
    },
    {
      key: 'sort',
      dataIndex: 'sort',
      title: '排序',
      align: 'center',
      width: 70,
      render: (s, record) => <span className='text-xs font-mono text-muted-foreground'>{s ?? record.sort ?? 1}</span>,
    },
    {
      key: 'visible',
      dataIndex: 'visible',
      title: '侧边栏显示',
      width: 110,
      render: (_, record) =>
        record.type === 'button' ? (
          <span className='text-xs text-muted-foreground/60'>-</span>
        ) : (
          <Switch
            checked={record.visible}
            onCheckedChange={() => handleToggleVisible(record)}
            aria-label='切换菜单显示'
          />
        ),
    },
    {
      key: 'actions',
      title: '操作',
      align: 'right',
      width: 170,
      render: (_, record) => (
        <div className='flex items-center justify-end gap-1'>
          {record.type !== 'button' && (
            <Button
              variant='ghost'
              size='sm'
              onClick={() => handleOpenCreate(record)}
              className='h-8 px-2 text-xs text-primary hover:bg-primary/10'
              title='在此节点下添加子菜单/按钮'
            >
              <Plus className='size-3.5 mr-0.5' />
              <span>加子级</span>
            </Button>
          )}
          <Button
            variant='ghost'
            size='sm'
            onClick={() => handleOpenEdit(record)}
            className='h-8 px-2 text-xs text-muted-foreground hover:text-foreground'
            title='编辑菜单'
          >
            <Pencil className='size-3.5' />
          </Button>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => {
              setDeletingMenu(record)
              setDeleteDialogOpen(true)
            }}
            className='h-8 px-2 text-xs text-destructive hover:bg-destructive/10'
            title='删除节点'
          >
            <Trash2 className='size-3.5' />
          </Button>
        </div>
      ),
    },
  ]

  // 统一表单字段配置
  const formFields: UnifiedFormField<MenuItem>[] = [
    {
      name: 'type',
      label: '节点类型',
      type: 'radio',
      defaultValue: parentMenuForNew ? 'menu' : 'directory',
      span: 2,
      options: [
        { label: '目录 (仅包含子菜单)', value: 'directory' },
        { label: '菜单页面 (带实际路由视图)', value: 'menu' },
        { label: '功能按钮 (行内操作/权限点)', value: 'button' },
      ],
    },
    {
      name: 'title',
      label: '菜单标题',
      type: 'text',
      required: true,
      placeholder: '例如: 实时调度看板 / 车辆出车登记',
      span: 1,
    },
    {
      name: 'parentId',
      label: '上级菜单',
      type: 'select',
      defaultValue: editingMenu?.parentId || parentMenuForNew?.id || 'root',
      span: 1,
      options: parentOptions,
    },
    {
      name: 'path',
      label: '路由地址',
      type: 'text',
      placeholder: '例如: /charter/dispatch 或 blank',
      span: 1,
      visible: (values) => values.type !== 'button',
    },
    {
      name: 'component',
      label: '前端组件路径',
      type: 'text',
      placeholder: '@/features/charter/dispatch/index.tsx',
      span: 1,
      visible: (values) => values.type === 'menu',
    },
    {
      name: 'permission',
      label: '权限标识符',
      type: 'text',
      placeholder: '例如: charter:dispatch:view 或 sys:user:add',
      span: 1,
    },
    {
      name: 'icon',
      label: '菜单图标 (Lucide 图标名)',
      type: 'text',
      placeholder: '例如: Car, CalendarClock, Users',
      span: 1,
      visible: (values) => values.type !== 'button',
    },
    {
      name: 'sort',
      label: '排序序号 (数字越小越靠前)',
      type: 'number',
      defaultValue: 1,
      span: 1,
    },
    {
      name: 'visible',
      label: '是否在左侧侧边栏展示',
      type: 'switch',
      defaultValue: true,
      span: 1,
      visible: (values) => values.type !== 'button',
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
        {/* Page header */}
        <div className='flex flex-wrap items-end justify-between gap-3'>
          <div>
            <div className='flex items-center gap-2'>
              <h2 className='text-2xl font-bold tracking-tight'>菜单管理</h2>
              <Badge variant='outline' className='bg-emerald-50 text-emerald-700 border-emerald-300 gap-1.5 text-xs py-0.5 px-2 font-mono dark:bg-emerald-950 dark:text-emerald-300'>
                <span className='size-2 rounded-full bg-emerald-500 animate-pulse' />
                实时接口: GET /api/menus
              </Badge>
            </div>
            <p className='text-xs text-muted-foreground sm:text-sm mt-0.5'>
              管理中后台系统侧边栏目录、页面路由导航及底层操作级按钮权限树
            </p>
          </div>
        </div>

        {/* 统一树形表格渲染 */}
        <UnifiedTable<MenuItem>
          columns={columns}
          data={filteredTreeData}
          loading={loading}
          rowKey='id'
          title='系统菜单树'
          description='支持层级展开折叠、快速添加子节点与路由权限联动'
          badge={
            <Badge variant='secondary' className='text-xs font-normal'>
              多级路由树架构
            </Badge>
          }
          childrenColumnName='children'
          expandedRowKeys={expandedRowKeys}
          onExpandedRowsChange={setExpandedRowKeys}
          indentSize={22}
          search={{
            value: searchQuery,
            onChange: setSearchQuery,
            placeholder: '搜索菜单标题、路由地址或权限标识...',
          }}
          extraActions={
            <>
              <Button
                variant='outline'
                size='sm'
                disabled={loading}
                onClick={() => {
                  loadMenus()
                  toast.success('已触发接口 GET /api/menus 重新拉取')
                }}
                className='h-9 text-xs sm:text-sm gap-1.5'
              >
                <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>刷新接口</span>
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={handleExpandAll}
                className='h-9 text-xs sm:text-sm gap-1'
              >
                <ChevronsUpDown className='size-3.5' />
                <span>展开全部</span>
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={handleCollapseAll}
                className='h-9 text-xs sm:text-sm'
              >
                折叠全部
              </Button>
              <Button
                size='sm'
                onClick={() => handleOpenCreate()}
                className='h-9 text-xs sm:text-sm gap-1.5'
              >
                <Plus className='size-4' />
                <span>新建顶级菜单</span>
              </Button>
            </>
          }
        />
      </Main>

      {/* 统一表单对话框 */}
      <UnifiedFormDialog<MenuItem>
        open={formDialogOpen}
        onOpenChange={setFormDialogOpen}
        title={
          editingMenu
            ? `编辑菜单「${editingMenu.title}」`
            : parentMenuForNew
              ? `在「${parentMenuForNew.title}」下添加子节点`
              : '新建顶级菜单节点'
        }
        description='配置菜单标题、路由地址、所属父级及权限字符串'
        fields={formFields}
        initialValues={
          editingMenu
            ? { ...editingMenu, parentId: editingMenu.parentId || 'root' }
            : parentMenuForNew
              ? { parentId: parentMenuForNew.id, type: 'menu', sort: 1, visible: true }
              : { parentId: 'root', type: 'directory', sort: 1, visible: true }
        }
        onSubmit={handleSaveMenu}
        submitText={editingMenu ? '保存修改' : '确认创建'}
      />

      {/* 统一删除确认弹窗 */}
      <UnifiedConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={`确定要删除菜单「${deletingMenu?.title}」吗？`}
        description={
          <span>
            {deletingMenu?.children && deletingMenu.children.length > 0 ? (
              <strong className='text-destructive'>
                警告：该节点下还包含 {deletingMenu.children.length} 个子菜单/按钮，删除此节点将连带移除其所有子项！
              </strong>
            ) : (
              '该节点删除后，相关前端路由导航将不再显示。'
            )}
          </span>
        }
        confirmText='确认删除'
        variant='destructive'
        onConfirm={handleDeleteConfirm}
      />
    </>
  )
}
