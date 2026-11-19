import React, { useState, useMemo } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Search as SearchIcon, ChevronRight, ChevronDown, Inbox, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface UnifiedColumn<T> {
  key: string
  title: React.ReactNode
  dataIndex?: keyof T | string
  render?: (value: any, record: T, index: number) => React.ReactNode
  width?: string | number
  align?: 'left' | 'center' | 'right'
  className?: string
  headerClassName?: string
}

export interface UnifiedFilterOption {
  label: string
  value: string
}

export interface UnifiedFilterConfig {
  id: string
  label?: string
  placeholder: string
  value: string
  options: UnifiedFilterOption[]
  onChange: (value: string) => void
  widthClass?: string
}

export interface UnifiedPaginationConfig {
  current: number
  pageSize: number
  total: number
  onChange: (page: number, pageSize: number) => void
  pageSizeOptions?: number[]
}

export interface UnifiedTableProps<T> {
  columns: UnifiedColumn<T>[]
  data: T[]
  rowKey?: keyof T | ((record: T) => string)
  loading?: boolean
  emptyText?: string
  emptyDescription?: string

  // Header / Toolbar
  title?: React.ReactNode
  description?: React.ReactNode
  badge?: React.ReactNode
  search?: {
    value: string
    onChange: (value: string) => void
    placeholder?: string
  }
  filters?: UnifiedFilterConfig[]
  toolbarCustom?: React.ReactNode
  extraActions?: React.ReactNode

  // Row interaction
  onRowClick?: (record: T, index: number) => void
  rowClassName?: string | ((record: T, index: number) => string)

  // Tree / Hierarchical support
  childrenColumnName?: string
  expandedRowKeys?: Set<string>
  onExpandedRowsChange?: (expandedKeys: Set<string>) => void
  indentSize?: number

  // Pagination
  pagination?: UnifiedPaginationConfig | false

  // Visual container
  cardWrapper?: boolean
  className?: string
}

export function UnifiedTable<T extends Record<string, any>>({
  columns,
  data,
  rowKey = 'id',
  loading = false,
  emptyText = '暂无数据',
  emptyDescription = '未查询到匹配的记录',
  title,
  description,
  badge,
  search,
  filters,
  toolbarCustom,
  extraActions,
  onRowClick,
  rowClassName,
  childrenColumnName = 'children',
  expandedRowKeys: externalExpandedRowKeys,
  onExpandedRowsChange,
  indentSize = 20,
  pagination,
  cardWrapper = true,
  className,
}: UnifiedTableProps<T>) {
  // Internal expanded state if not controlled externally
  const [internalExpandedKeys, setInternalExpandedKeys] = useState<Set<string>>(new Set())
  const expandedKeys = externalExpandedRowKeys !== undefined ? externalExpandedRowKeys : internalExpandedKeys

  const getRecordKey = (record: T, index: number): string => {
    if (typeof rowKey === 'function') {
      return rowKey(record)
    }
    return record[rowKey] !== undefined ? String(record[rowKey]) : String(index)
  }

  const toggleExpand = (key: string) => {
    const next = new Set(expandedKeys)
    if (next.has(key)) {
      next.delete(key)
    } else {
      next.add(key)
    }
    if (onExpandedRowsChange) {
      onExpandedRowsChange(next)
    } else {
      setInternalExpandedKeys(next)
    }
  }

  // Flatten rows if tree structure exists
  interface FlatRowItem {
    record: T
    key: string
    level: number
    hasChildren: boolean
    isExpanded: boolean
  }

  const flattenedRows = useMemo(() => {
    const rows: FlatRowItem[] = []

    const traverse = (list: T[], level: number) => {
      list.forEach((item, index) => {
        const key = getRecordKey(item, index)
        const children = item[childrenColumnName] as T[] | undefined
        const hasChildren = Boolean(children && children.length > 0)
        const isExpanded = expandedKeys.has(key)

        rows.push({
          record: item,
          key,
          level,
          hasChildren,
          isExpanded,
        })

        if (hasChildren && isExpanded) {
          traverse(children!, level + 1)
        }
      })
    }

    traverse(data, 0)
    return rows
  }, [data, expandedKeys, childrenColumnName, rowKey])

  // Content render
  const renderTableBody = () => {
    if (loading) {
      return (
        <TableRow>
          <TableCell colSpan={columns.length} className='h-48 text-center'>
            <div className='flex flex-col items-center justify-center gap-2 text-muted-foreground'>
              <Loader2 className='size-6 animate-spin text-primary' />
              <span className='text-sm font-medium'>数据加载中...</span>
            </div>
          </TableCell>
        </TableRow>
      )
    }

    if (flattenedRows.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={columns.length} className='h-48 text-center'>
            <div className='flex flex-col items-center justify-center gap-1.5 py-6 text-muted-foreground'>
              <div className='rounded-full bg-muted/60 p-3'>
                <Inbox className='size-6 opacity-60' />
              </div>
              <p className='text-sm font-medium text-foreground'>{emptyText}</p>
              {emptyDescription && (
                <p className='text-xs text-muted-foreground'>{emptyDescription}</p>
              )}
            </div>
          </TableCell>
        </TableRow>
      )
    }

    return flattenedRows.map(({ record, key, level, hasChildren, isExpanded }, rowIndex) => {
      const rowCustomClass = typeof rowClassName === 'function' ? rowClassName(record, rowIndex) : rowClassName
      return (
        <TableRow
          key={key}
          onClick={onRowClick ? () => onRowClick(record, rowIndex) : undefined}
          className={cn(
            'hover:bg-muted/40 transition-colors',
            onRowClick && 'cursor-pointer',
            rowCustomClass
          )}
        >
          {columns.map((col, colIndex) => {
            const dataKey = (col.dataIndex || col.key) as keyof T
            const val = dataKey ? record[dataKey] : undefined
            const isFirstCol = colIndex === 0
            const alignClass =
              col.align === 'center'
                ? 'text-center'
                : col.align === 'right'
                  ? 'text-right'
                  : 'text-left'

            return (
              <TableCell
                key={col.key || String(col.dataIndex)}
                className={cn('py-3 text-sm', alignClass, col.className)}
                style={col.width ? { width: col.width } : undefined}
              >
                {isFirstCol && level > 0 ? (
                  <div
                    className='flex items-center gap-1.5'
                    style={{ paddingLeft: `${level * indentSize}px` }}
                  >
                    {hasChildren ? (
                      <button
                        type='button'
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleExpand(key)
                        }}
                        className='p-0.5 rounded hover:bg-muted text-muted-foreground transition-colors'
                      >
                        {isExpanded ? (
                          <ChevronDown className='size-4' />
                        ) : (
                          <ChevronRight className='size-4' />
                        )}
                      </button>
                    ) : (
                      <span className='w-4 inline-block' />
                    )}
                    {col.render ? col.render(val, record, rowIndex) : (val as React.ReactNode)}
                  </div>
                ) : isFirstCol && hasChildren ? (
                  <div className='flex items-center gap-1.5'>
                    <button
                      type='button'
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleExpand(key)
                      }}
                      className='p-0.5 rounded hover:bg-muted text-muted-foreground transition-colors'
                    >
                      {isExpanded ? (
                        <ChevronDown className='size-4' />
                      ) : (
                        <ChevronRight className='size-4' />
                      )}
                    </button>
                    {col.render ? col.render(val, record, rowIndex) : (val as React.ReactNode)}
                  </div>
                ) : col.render ? (
                  col.render(val, record, rowIndex)
                ) : (
                  (val as React.ReactNode)
                )}
              </TableCell>
            )
          })}
        </TableRow>
      )
    })
  }

  // Header / Toolbar block
  const hasToolbar = Boolean(
    title ||
    description ||
    badge ||
    search ||
    (filters && filters.length > 0) ||
    toolbarCustom ||
    extraActions
  )

  const toolbarNode = hasToolbar && (
    <div className='flex flex-col gap-4 border-b border-border/60 p-4 sm:p-5'>
      {(title || description || badge) && (
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <div className='flex items-center gap-2.5'>
            {typeof title === 'string' ? (
              <h3 className='text-base font-semibold tracking-tight text-foreground sm:text-lg'>
                {title}
              </h3>
            ) : (
              title
            )}
            {badge}
          </div>
          {typeof description === 'string' ? (
            <p className='text-xs text-muted-foreground sm:text-sm'>{description}</p>
          ) : (
            description
          )}
        </div>
      )}

      {(search || (filters && filters.length > 0) || toolbarCustom || extraActions) && (
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          {/* Left search & filters */}
          <div className='flex flex-1 flex-wrap items-center gap-2.5'>
            {search && (
              <div className='relative flex-1 min-w-[140px] max-w-xs'>
                <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
                <Input
                  value={search.value}
                  onChange={(e) => search.onChange(e.target.value)}
                  placeholder={search.placeholder || '输入关键词搜索...'}
                  className='h-9 pl-9 text-sm'
                />
              </div>
            )}

            {filters?.map((f) => (
              <Select
                key={f.id}
                value={f.value}
                onValueChange={f.onChange}
              >
                <SelectTrigger className={cn('h-9 text-sm', f.widthClass || 'w-[140px]')}>
                  <SelectValue placeholder={f.placeholder} />
                </SelectTrigger>
                <SelectContent>
                  {f.options.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value} className='text-sm'>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ))}

            {toolbarCustom}
          </div>

          {/* Right actions */}
          {extraActions && (
            <div className='flex items-center gap-2 self-end sm:self-auto'>
              {extraActions}
            </div>
          )}
        </div>
      )}
    </div>
  )

  // Pagination bar
  const paginationNode = pagination && pagination.total > 0 && (
    <div className='flex flex-wrap items-center justify-between gap-3 border-t border-border/60 px-4 py-3 sm:px-5'>
      <div className='flex flex-wrap items-center gap-3 text-xs text-muted-foreground sm:text-sm'>
        <div>
          共 <span className='font-medium text-foreground'>{pagination.total}</span> 条数据，当前第{' '}
          <span className='font-medium text-foreground'>{pagination.current}</span> /{' '}
          <span className='font-medium text-foreground'>
            {Math.ceil(pagination.total / pagination.pageSize) || 1}
          </span>{' '}
          页
        </div>
        {pagination.pageSizeOptions && pagination.pageSizeOptions.length > 0 && (
          <div className='flex items-center gap-1.5'>
            <span className='text-xs text-muted-foreground'>每页</span>
            <Select
              value={String(pagination.pageSize)}
              onValueChange={(val) => pagination.onChange(1, Number(val))}
            >
              <SelectTrigger className='h-8 w-[76px] text-xs'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pagination.pageSizeOptions.map((sz) => (
                  <SelectItem key={sz} value={String(sz)} className='text-xs'>
                    {sz} 条
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
      <div className='flex items-center gap-2'>
        <Button
          variant='outline'
          size='sm'
          disabled={pagination.current <= 1}
          onClick={() => pagination.onChange(pagination.current - 1, pagination.pageSize)}
          className='h-8 px-2.5 text-xs'
        >
          上一页
        </Button>
        <Button
          variant='outline'
          size='sm'
          disabled={
            pagination.current >= Math.ceil(pagination.total / pagination.pageSize)
          }
          onClick={() => pagination.onChange(pagination.current + 1, pagination.pageSize)}
          className='h-8 px-2.5 text-xs'
        >
          下一页
        </Button>
      </div>
    </div>
  )

  const tableNode = (
    <div className='overflow-x-auto'>
      <Table>
        <TableHeader>
          <TableRow className='bg-muted/40 hover:bg-muted/40'>
            {columns.map((col) => {
              const alignClass =
                col.align === 'center'
                  ? 'text-center'
                  : col.align === 'right'
                    ? 'text-right'
                    : 'text-left'
              return (
                <TableHead
                  key={col.key || String(col.dataIndex)}
                  className={cn('h-10 text-xs font-semibold text-muted-foreground', alignClass, col.headerClassName)}
                  style={col.width ? { width: col.width } : undefined}
                >
                  {col.title}
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>
        <TableBody>{renderTableBody()}</TableBody>
      </Table>
    </div>
  )

  if (cardWrapper) {
    return (
      <Card className={cn('overflow-hidden shadow-xs border-border/70', className)}>
        {toolbarNode}
        {tableNode}
        {paginationNode}
      </Card>
    )
  }

  return (
    <div className={cn('overflow-hidden rounded-lg border border-border/70 bg-card', className)}>
      {toolbarNode}
      {tableNode}
      {paginationNode}
    </div>
  )
}
