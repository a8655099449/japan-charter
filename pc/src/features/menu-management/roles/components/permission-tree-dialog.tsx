import { useState, useEffect, useMemo } from 'react'
import {
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  Search,
  Loader2,
  Check,
  Minus,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { RoleItem, PermissionNode } from '../types'
import { rolesApi } from '@/lib/api-client'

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

interface PermissionTreeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: RoleItem | null
  onSave: (roleId: string, permissions: string[]) => Promise<boolean | void> | boolean | void
}

export function PermissionTreeDialog({
  open,
  onOpenChange,
  role,
  onSave,
}: PermissionTreeDialogProps) {
  const [treeData, setTreeData] = useState<PermissionNode[]>([])
  const [selectedCodes, setSelectedCodes] = useState<Set<string>>(new Set())
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (role) {
      setSelectedCodes(new Set(role.permissions || []))
    }
    if (open) {
      rolesApi
        .getPermissionTree()
        .then((tree) => {
          if (Array.isArray(tree) && tree.length > 0) {
            setTreeData(tree)
            setExpandedIds(new Set(tree.map((t) => t.id)))
          }
        })
        .catch((err) => {
          console.warn('获取系统权限树失败:', err)
        })
    }
  }, [role, open])

  // Collect all permission codes in tree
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

  // Toggle node expansion
  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  // Get all descendant codes of a node
  const getSubTreeCodes = (node: PermissionNode): string[] => {
    const res: string[] = [node.code]
    if (node.children) {
      node.children.forEach((c) => res.push(...getSubTreeCodes(c)))
    }
    return res
  }

  // Toggle selection for a node and all its descendants
  const handleToggleNode = (node: PermissionNode) => {
    const targets = getSubTreeCodes(node)
    const isCurrentlyChecked = targets.every((c) => selectedCodes.has(c))

    setSelectedCodes((prev) => {
      const next = new Set(prev)
      if (isCurrentlyChecked) {
        targets.forEach((c) => next.delete(c))
      } else {
        targets.forEach((c) => next.add(c))
      }
      return next
    })
  }

  const handleSelectAll = () => {
    setSelectedCodes(new Set(allCodes))
  }

  const handleClearAll = () => {
    setSelectedCodes(new Set())
  }

  const handleConfirm = async () => {
    if (!role) return
    try {
      setSaving(true)
      const res = await onSave(role.id, Array.from(selectedCodes))
      if (res === false) {
        return
      }
      onOpenChange(false)
    } catch (err) {
      console.error('保存权限配置失败:', err)
    } finally {
      setSaving(false)
    }
  }

  // Render tree node recursively
  const renderNode = (node: PermissionNode, depth = 0) => {
    const hasChildren = Boolean(node.children && node.children.length > 0)
    const subCodes = getSubTreeCodes(node)
    const isChecked = subCodes.every((c) => selectedCodes.has(c))
    const isSomeChecked =
      !isChecked && subCodes.some((c) => selectedCodes.has(c))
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
          className={`flex items-center justify-between rounded px-2 py-1.5 hover:bg-muted/60 transition-colors ${
            depth === 0 ? 'bg-muted/30 font-medium' : ''
          }`}
          style={{ paddingLeft: `${depth * 20 + 8}px` }}
        >
          <div className='flex items-center gap-2 flex-1'>
            {hasChildren ? (
              <button
                type='button'
                onClick={() => toggleExpand(node.id)}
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
              className='flex items-center gap-2 cursor-pointer'
              onClick={() => handleToggleNode(node)}
            >
              <TreeCheckbox
                checked={isChecked ? true : isSomeChecked ? 'indeterminate' : false}
                onChange={() => handleToggleNode(node)}
              />
              <span className='text-sm text-foreground'>{node.label}</span>
            </div>
          </div>

          <Badge variant='outline' className='font-mono text-[10px] text-muted-foreground'>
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

  if (!role) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[620px]'>
        <DialogHeader>
          <div className='flex items-center gap-2'>
            <ShieldCheck className='size-5 text-purple-600' />
            <DialogTitle>分配权限：{role.name}</DialogTitle>
          </div>
          <DialogDescription>
            为角色勾选菜单访问与按钮操作权限，变更保存后将即时同步至关联用户。
          </DialogDescription>
        </DialogHeader>

        {/* Toolbar */}
        <div className='flex flex-wrap items-center justify-between gap-2 border-b pb-3 pt-1'>
          <div className='relative w-full max-w-[240px]'>
            <Search className='absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground' />
            <Input
              placeholder='检索权限名称或Code...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='h-8 pl-8 text-xs'
            />
          </div>

          <div className='flex items-center gap-2'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={handleSelectAll}
              className='h-8 text-xs'
            >
              全选所有
            </Button>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={handleClearAll}
              className='h-8 text-xs'
            >
              清空所选
            </Button>
            <div className='text-xs text-muted-foreground ml-1'>
              已选 <span className='font-semibold text-foreground'>{selectedCodes.size}</span> 项
            </div>
          </div>
        </div>

        {/* Permission Tree Scroll Area */}
        <ScrollArea className='h-[360px] pr-3'>
          <div className='space-y-1 py-1'>
            {treeData.map((rootNode) => renderNode(rootNode, 0))}
          </div>
        </ScrollArea>

        <DialogFooter className='border-t pt-3'>
          <Button variant='outline' disabled={saving} onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button disabled={saving} onClick={handleConfirm} className='gap-1.5'>
            {saving && <Loader2 className='size-3.5 animate-spin' />}
            保存权限配置
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
