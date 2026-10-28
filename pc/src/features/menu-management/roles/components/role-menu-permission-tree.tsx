import React, { useState, useEffect, useMemo, useCallback } from 'react'
import {
  ChevronRight,
  ChevronDown,
  Search,
  Folder,
  FileCode,
  MousePointerClick,
  ChevronsUpDown,
  Check,
  Minus,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { PermissionNode } from '../types'
import { rolesApi, menusApi } from '@/lib/api-client'

interface RoleMenuPermissionTreeProps {
  value?: string[]
  onChange?: (val: string[]) => void
  disabled?: boolean
}

// 轻量、高性能无状态机的树形 Checkbox，避免 React 19 下大量组件动画挂载导致的 Maximum Update Depth 错误
function TreeCheckbox({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean | 'indeterminate'
  onChange: () => void
  disabled?: boolean
}) {
  return (
    <button
      type='button'
      role='checkbox'
      aria-checked={checked === 'indeterminate' ? 'mixed' : checked}
      disabled={disabled}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onChange()
      }}
      className={cn(
        'size-4 shrink-0 rounded border transition-colors flex items-center justify-center outline-none select-none',
        checked === true
          ? 'border-primary bg-primary text-primary-foreground'
          : checked === 'indeterminate'
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-input bg-background hover:border-primary/50',
        disabled && 'cursor-not-allowed opacity-50'
      )}
    >
      {checked === true && <Check className='size-3 stroke-[3]' />}
      {checked === 'indeterminate' && <Minus className='size-3 stroke-[3]' />}
    </button>
  )
}

export function RoleMenuPermissionTree({
  value = [],
  onChange,
  disabled = false,
}: RoleMenuPermissionTreeProps) {
  const [treeData, setTreeData] = useState<PermissionNode[]>([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  // 当前勾选的代码集合
  const selectedCodes = useMemo(() => new Set(value || []), [value])

  // 从后端获取权限树，若失败则通过 menusApi.getTree() 动态组装
  useEffect(() => {
    let isMounted = true
    setLoading(true)
    rolesApi
      .getPermissionTree()
      .then((tree) => {
        if (!isMounted) return
        if (Array.isArray(tree) && tree.length > 0) {
          setTreeData(tree)
          setExpandedIds(new Set(tree.map((t) => t.id)))
        } else {
          return menusApi.getTree().then((menus) => {
            if (!isMounted) return
            const convertMenuToPermNode = (item: any): PermissionNode => ({
              id: item.id,
              label: item.title,
              code: item.permission || item.path || item.id,
              children: item.children ? item.children.map(convertMenuToPermNode) : undefined,
            })
            const dynamicTree = menus.map(convertMenuToPermNode)
            setTreeData(dynamicTree)
            setExpandedIds(new Set(dynamicTree.map((t) => t.id)))
          })
        }
      })
      .catch((err) => {
        console.warn('获取系统菜单权限树失败:', err)
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  // 获取所有可勾选的 code
  const allCodes = useMemo(() => {
    const list: string[] = []
    const traverse = (nodes: PermissionNode[]) => {
      for (const node of nodes) {
        list.push(node.code)
        if (node.children) traverse(node.children)
      }
    }
    traverse(treeData)
    return list
  }, [treeData])

  // 收集节点树的所有 node codes
  const getSubTreeCodes = useCallback((node: PermissionNode): string[] => {
    const res: string[] = [node.code]
    if (node.children) {
      node.children.forEach((c) => res.push(...getSubTreeCodes(c)))
    }
    return res
  }, [])

  // 展开/收起切换
  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  // 全部展开 / 全部折叠
  const handleExpandAll = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const all = new Set<string>()
    const collect = (nodes: PermissionNode[]) => {
      nodes.forEach((n) => {
        all.add(n.id)
        if (n.children) collect(n.children)
      })
    }
    collect(treeData)
    setExpandedIds(all)
  }

  const handleCollapseAll = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setExpandedIds(new Set())
  }

  // 勾选/取消节点及其子孙节点
  const handleToggleNode = useCallback(
    (node: PermissionNode) => {
      if (disabled) return
      const subCodes = getSubTreeCodes(node)
      const allChecked = subCodes.every((c) => selectedCodes.has(c))

      const nextSet = new Set(selectedCodes)
      if (allChecked) {
        // 全部取消
        subCodes.forEach((c) => nextSet.delete(c))
      } else {
        // 全部勾选
        subCodes.forEach((c) => nextSet.add(c))
      }

      onChange?.(Array.from(nextSet))
    },
    [disabled, getSubTreeCodes, selectedCodes, onChange]
  )

  // 全选：一次性传入所有代码
  const handleSelectAll = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (disabled || allCodes.length === 0) return
    onChange?.([...allCodes])
  }

  // 清空
  const handleClearAll = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (disabled) return
    onChange?.([])
  }

  // 判定节点展示图标
  const getNodeIcon = (node: PermissionNode, depth: number) => {
    if (node.type === 'directory' || depth === 0) {
      return <Folder className='size-3.5 text-sky-600 shrink-0' />
    }
    if (node.type === 'button') {
      return <MousePointerClick className='size-3.5 text-amber-600 shrink-0' />
    }
    return <FileCode className='size-3.5 text-emerald-600 shrink-0' />
  }

  // 递归渲染树节点
  const renderNode = (node: PermissionNode, depth = 0) => {
    const hasChildren = Boolean(node.children && node.children.length > 0)
    const subCodes = getSubTreeCodes(node)
    const isChecked = subCodes.every((c) => selectedCodes.has(c))
    const isSomeChecked = !isChecked && subCodes.some((c) => selectedCodes.has(c))
    const isExpanded = expandedIds.has(node.id) || Boolean(searchQuery)

    const matchesSearch =
      !searchQuery ||
      node.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      node.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      subCodes.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()))

    if (!matchesSearch) return null

    return (
      <div key={node.id} className='select-none'>
        <div
          className={`flex items-center justify-between rounded px-2 py-1.5 hover:bg-muted/60 transition-colors text-xs ${
            depth === 0 ? 'bg-muted/40 font-medium' : ''
          }`}
          style={{ paddingLeft: `${depth * 18 + 8}px` }}
        >
          <div className='flex items-center gap-1.5 flex-1 min-w-0'>
            {hasChildren ? (
              <button
                type='button'
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  toggleExpand(node.id)
                }}
                className='p-0.5 rounded text-muted-foreground hover:text-foreground'
              >
                {isExpanded ? (
                  <ChevronDown className='size-3.5' />
                ) : (
                  <ChevronRight className='size-3.5' />
                )}
              </button>
            ) : (
              <span className='w-4' />
            )}

            <div
              className={`flex items-center gap-2 cursor-pointer truncate ${
                disabled ? 'cursor-not-allowed opacity-70' : ''
              }`}
              onClick={() => handleToggleNode(node)}
            >
              <TreeCheckbox
                checked={isChecked ? true : isSomeChecked ? 'indeterminate' : false}
                onChange={() => handleToggleNode(node)}
                disabled={disabled}
              />
              <div className='flex items-center gap-1.5 truncate'>
                {getNodeIcon(node, depth)}
                <span className='truncate text-foreground text-xs'>{node.label}</span>
                {node.type === 'directory' && (
                  <Badge variant='outline' className='text-[10px] px-1 py-0 bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950 dark:text-sky-300'>
                    目录
                  </Badge>
                )}
                {node.type === 'menu' && (
                  <Badge variant='outline' className='text-[10px] px-1 py-0 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300'>
                    页面
                  </Badge>
                )}
                {node.type === 'button' && (
                  <Badge variant='outline' className='text-[10px] px-1 py-0 bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300'>
                    按钮
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <Badge
            variant='outline'
            className='font-mono text-[10px] text-muted-foreground font-normal shrink-0 ml-2'
          >
            {node.code}
          </Badge>
        </div>

        {hasChildren && isExpanded && (
          <div className='space-y-0.5'>
            {node.children!.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className='flex flex-col rounded-lg border border-border bg-card p-3 space-y-2.5'>
      {/* 头部控制工具条 */}
      <div className='flex flex-wrap items-center justify-between gap-2 border-b pb-2.5'>
        <div className='relative flex-1 min-w-[180px] max-w-[260px]'>
          <Search className='absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground' />
          <Input
            placeholder='搜索菜单名称或权限标识...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className='h-8 pl-8 text-xs'
          />
        </div>

        <div className='flex items-center gap-1.5'>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={handleSelectAll}
            disabled={disabled}
            className='h-7 px-2 text-xs'
          >
            全选
          </Button>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={handleClearAll}
            disabled={disabled}
            className='h-7 px-2 text-xs'
          >
            清空
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={handleExpandAll}
            className='h-7 px-2 text-xs gap-1 text-muted-foreground'
          >
            <ChevronsUpDown className='size-3' />
            <span>展开</span>
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={handleCollapseAll}
            className='h-7 px-2 text-xs text-muted-foreground'
          >
            折叠
          </Button>
        </div>
      </div>

      {/* 菜单树滚动区 */}
      <ScrollArea className='h-[260px] pr-2'>
        {loading ? (
          <div className='flex h-36 items-center justify-center text-xs text-muted-foreground'>
            正在拉取系统菜单权限树...
          </div>
        ) : treeData.length === 0 ? (
          <div className='flex h-36 items-center justify-center text-xs text-muted-foreground'>
            暂无可用权限节点
          </div>
        ) : (
          <div className='space-y-0.5 py-0.5'>
            {treeData.map((rootNode) => renderNode(rootNode, 0))}
          </div>
        )}
      </ScrollArea>

      {/* 底部勾选统计 */}
      <div className='flex items-center justify-between pt-1 text-[11px] text-muted-foreground border-t'>
        <span>勾选目录可同时授权其下全部页面与操作按钮</span>
        <span>
          已选择 <strong className='text-primary font-semibold'>{selectedCodes.size}</strong> 项权限
        </span>
      </div>
    </div>
  )
}
