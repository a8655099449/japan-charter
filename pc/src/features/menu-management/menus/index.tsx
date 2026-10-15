import { useState, useMemo } from 'react'
import {
  Folder,
  FileCode,
  MousePointerClick,
  ChevronRight,
  ChevronDown,
  Plus,
  Pencil,
  Trash2,
  Search as SearchIcon,
  ChevronsUpDown,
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
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { mockMenus } from './data/mock-menus'
import { MenuItem, MenuType } from './types'
import { MenuFormDialog } from './components/menu-form-dialog'
import { MenuDeleteDialog } from './components/menu-delete-dialog'

export function MenusManagement() {
  const [menus, setMenus] = useState<MenuItem[]>(mockMenus)
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    new Set(['MENU-001', 'MENU-002', 'MENU-003', 'MENU-004'])
  )

  // Dialogs
  const [formDialogOpen, setFormDialogOpen] = useState(false)
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null)
  const [parentMenuForNew, setParentMenuForNew] = useState<MenuItem | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingMenu, setDeletingMenu] = useState<MenuItem | null>(null)

  // Toggle expanded
  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const handleExpandAll = () => {
    const allIds = new Set<string>()
    const collect = (items: MenuItem[]) => {
      items.forEach((item) => {
        allIds.add(item.id)
        if (item.children) collect(item.children)
      })
    }
    collect(menus)
    setExpandedIds(allIds)
  }

  const handleCollapseAll = () => {
    setExpandedIds(new Set())
  }

  // Flatten tree for table rendering with indentation level
  interface FlatRow {
    item: MenuItem
    level: number
    hasChildren: boolean
    isExpanded: boolean
  }

  const flatRows = useMemo(() => {
    const rows: FlatRow[] = []

    const traverse = (items: MenuItem[], level: number) => {
      for (const item of items) {
        const matchesSearch =
          !searchQuery ||
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (item.permission &&
            item.permission.toLowerCase().includes(searchQuery.toLowerCase()))

        const hasChildren = Boolean(item.children && item.children.length > 0)
        const isExpanded = expandedIds.has(item.id) || Boolean(searchQuery)

        // If search query is present, we show matched items or their ancestors
        if (matchesSearch || searchQuery) {
          rows.push({
            item,
            level,
            hasChildren,
            isExpanded,
          })
        }

        if (hasChildren && (isExpanded || searchQuery)) {
          traverse(item.children!, level + 1)
        }
      }
    }

    traverse(menus, 0)
    return rows
  }, [menus, expandedIds, searchQuery])

  // Get all potential parent options (directories and menus)
  const parentOptions = useMemo(() => {
    const opts: { id: string; title: string }[] = []
    const traverse = (items: MenuItem[], prefix = '') => {
      for (const item of items) {
        if (item.type !== 'button') {
          opts.push({ id: item.id, title: `${prefix}${item.title}` })
          if (item.children) {
            traverse(item.children, `${prefix}— `)
          }
        }
      }
    }
    traverse(menus)
    return opts
  }, [menus])

  // Form submit handler
  const handleSaveMenu = (values: any) => {
    if (editingMenu) {
      // Recursive update
      const updateNode = (list: MenuItem[]): MenuItem[] => {
        return list.map((item) => {
          if (item.id === editingMenu.id) {
            return {
              ...item,
              ...values,
            }
          }
          if (item.children) {
            return {
              ...item,
              children: updateNode(item.children),
            }
          }
          return item
        })
      }
      setMenus(updateNode(menus))
      toast.success(`已更新菜单节点「${values.title}」`)
    } else {
      const newNode: MenuItem = {
        id: `MENU-${Date.now().toString().slice(-4)}`,
        ...values,
      }

      if (values.parentId) {
        const insertChild = (list: MenuItem[]): MenuItem[] => {
          return list.map((item) => {
            if (item.id === values.parentId) {
              return {
                ...item,
                children: [...(item.children || []), newNode],
              }
            }
            if (item.children) {
              return {
                ...item,
                children: insertChild(item.children),
              }
            }
            return item
          })
        }
        setMenus(insertChild(menus))
        setExpandedIds((prev) => new Set(prev).add(values.parentId))
      } else {
        setMenus((prev) => [...prev, newNode])
      }
      toast.success(`已创建新菜单节点「${newNode.title}」`)
    }
  }

  // Delete handler
  const handleDeleteConfirm = (target: MenuItem) => {
    const deleteNode = (list: MenuItem[]): MenuItem[] => {
      return list
        .filter((item) => item.id !== target.id)
        .map((item) => ({
          ...item,
          children: item.children ? deleteNode(item.children) : undefined,
        }))
    }
    setMenus(deleteNode(menus))
    toast.success(`已删除菜单节点「${target.title}」`)
  }

  // Visibility toggle
  const handleToggleVisible = (target: MenuItem) => {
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
            <h1 className='text-2xl font-bold tracking-tight'>菜单管理</h1>
            <p className='text-sm text-muted-foreground'>
              维护中台动态路由树、导航目录、页面组件挂载与细粒度按钮级鉴权节点。
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <Button
              variant='outline'
              onClick={() => {
                if (expandedIds.size > 0) {
                  handleCollapseAll()
                } else {
                  handleExpandAll()
                }
              }}
              className='gap-1.5'
            >
              <ChevronsUpDown className='size-4' />
              {expandedIds.size > 0 ? '全部折叠' : '全部展开'}
            </Button>
            <Button
              onClick={() => {
                setEditingMenu(null)
                setParentMenuForNew(null)
                setFormDialogOpen(true)
              }}
              className='gap-1.5'
            >
              <Plus className='size-4' />
              新建顶级菜单
            </Button>
          </div>
        </div>

        {/* Filter bar */}
        <Card className='border shadow-sm'>
          <CardContent className='flex items-center justify-between gap-3 p-4'>
            <div className='relative w-full max-w-sm'>
              <SearchIcon className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
              <Input
                placeholder='按菜单名称、路由路径或权限标识快速检索...'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className='pl-9'
              />
            </div>
            <div className='text-xs text-muted-foreground'>
              共解析到 <span className='font-semibold text-foreground'>{flatRows.length}</span> 个激活菜单/权限节点
            </div>
          </CardContent>
        </Card>

        {/* Tree Table */}
        <div className='rounded-md border bg-card shadow-sm overflow-hidden'>
          <Table>
            <TableHeader className='bg-muted/50'>
              <TableRow>
                <TableHead className='w-[320px]'>菜单 / 节点名称</TableHead>
                <TableHead className='w-[80px]'>类型</TableHead>
                <TableHead className='w-[70px] text-center'>排序</TableHead>
                <TableHead>路由 Path / 组件挂载</TableHead>
                <TableHead className='w-[190px]'>权限标识 (Permission)</TableHead>
                <TableHead className='w-[90px] text-center'>显示状态</TableHead>
                <TableHead className='w-[120px] text-right'>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {flatRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className='h-32 text-center text-muted-foreground'>
                    未找到匹配的菜单节点
                  </TableCell>
                </TableRow>
              ) : (
                flatRows.map(({ item, level, hasChildren, isExpanded }) => (
                  <TableRow
                    key={item.id}
                    className={`hover:bg-muted/40 transition-colors ${
                      level === 0 ? 'font-medium bg-muted/15' : ''
                    }`}
                  >
                    {/* Title with indent & icon */}
                    <TableCell>
                      <div
                        className='flex items-center gap-1.5'
                        style={{ paddingLeft: `${level * 22}px` }}
                      >
                        {hasChildren ? (
                          <button
                            type='button'
                            onClick={() => toggleExpand(item.id)}
                            className='p-0.5 hover:bg-muted rounded text-muted-foreground hover:text-foreground'
                          >
                            {isExpanded ? (
                              <ChevronDown className='size-4' />
                            ) : (
                              <ChevronRight className='size-4' />
                            )}
                          </button>
                        ) : (
                          <span className='w-5' />
                        )}

                        {item.type === 'directory' && (
                          <Folder className='size-4 text-sky-500 shrink-0' />
                        )}
                        {item.type === 'menu' && (
                          <FileCode className='size-4 text-emerald-500 shrink-0' />
                        )}
                        {item.type === 'button' && (
                          <MousePointerClick className='size-3.5 text-amber-500 shrink-0' />
                        )}

                        <span className='text-sm text-foreground truncate'>
                          {item.title}
                        </span>
                      </div>
                    </TableCell>

                    {/* Type Badge */}
                    <TableCell>{getTypeBadge(item.type)}</TableCell>

                    {/* Sort */}
                    <TableCell className='text-center text-xs font-mono text-muted-foreground'>
                      {item.sort}
                    </TableCell>

                    {/* Path & Component */}
                    <TableCell>
                      {item.path && (
                        <div className='font-mono text-xs text-foreground'>
                          {item.path}
                        </div>
                      )}
                      {item.component && (
                        <div className='text-[11px] text-muted-foreground truncate max-w-[280px]'>
                          {item.component}
                        </div>
                      )}
                      {!item.path && !item.component && (
                        <span className='text-xs text-muted-foreground'>—</span>
                      )}
                    </TableCell>

                    {/* Permission Code */}
                    <TableCell>
                      {item.permission ? (
                        <Badge variant='secondary' className='font-mono text-[11px]'>
                          {item.permission}
                        </Badge>
                      ) : (
                        <span className='text-xs text-muted-foreground'>—</span>
                      )}
                    </TableCell>

                    {/* Visible Toggle */}
                    <TableCell className='text-center'>
                      <Switch
                        checked={item.visible}
                        onCheckedChange={() => handleToggleVisible(item)}
                      />
                    </TableCell>

                    {/* Actions */}
                    <TableCell className='text-right'>
                      <div className='flex items-center justify-end gap-1'>
                        {item.type !== 'button' && (
                          <Button
                            variant='ghost'
                            size='icon'
                            title='添加子项'
                            className='size-7 text-muted-foreground hover:text-foreground'
                            onClick={() => {
                              setParentMenuForNew(item)
                              setEditingMenu(null)
                              setFormDialogOpen(true)
                            }}
                          >
                            <Plus className='size-3.5' />
                          </Button>
                        )}
                        <Button
                          variant='ghost'
                          size='icon'
                          title='编辑节点'
                          className='size-7 text-muted-foreground hover:text-foreground'
                          onClick={() => {
                            setEditingMenu(item)
                            setParentMenuForNew(null)
                            setFormDialogOpen(true)
                          }}
                        >
                          <Pencil className='size-3.5 text-blue-500' />
                        </Button>
                        <Button
                          variant='ghost'
                          size='icon'
                          title='删除节点'
                          className='size-7 text-muted-foreground hover:text-destructive'
                          onClick={() => {
                            setDeletingMenu(item)
                            setDeleteDialogOpen(true)
                          }}
                        >
                          <Trash2 className='size-3.5' />
                        </Button>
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
      <MenuFormDialog
        open={formDialogOpen}
        onOpenChange={setFormDialogOpen}
        menu={editingMenu}
        parentMenu={parentMenuForNew}
        parentOptions={parentOptions}
        onSubmit={handleSaveMenu}
      />

      <MenuDeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        menu={deletingMenu}
        onConfirm={handleDeleteConfirm}
      />
    </>
  )
}
