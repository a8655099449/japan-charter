import { useState, useMemo } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  Search as SearchIcon,
  Star,
  Layers,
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { mockFields } from './data/mock-fields'
import { FieldDefinition, FieldOptionItem, FieldCategory } from './types'
import { FieldFormDialog } from './components/field-form-dialog'
import { FieldItemDialog } from './components/field-item-dialog'

export function FieldsManagement() {
  const [fields, setFields] = useState<FieldDefinition[]>(mockFields)
  const [selectedFieldId, setSelectedFieldId] = useState<string>(mockFields[0].id)
  const [searchDictQuery, setSearchDictQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')

  // Dialogs
  const [fieldDialogOpen, setFieldDialogOpen] = useState(false)
  const [editingField, setEditingField] = useState<FieldDefinition | null>(null)
  const [optionDialogOpen, setOptionDialogOpen] = useState(false)
  const [editingOption, setEditingOption] = useState<FieldOptionItem | null>(null)

  // Currently active field
  const currentField = useMemo(() => {
    return fields.find((f) => f.id === selectedFieldId) || fields[0]
  }, [fields, selectedFieldId])

  // Filtered field dictionaries (left column)
  const filteredFields = useMemo(() => {
    return fields.filter((f) => {
      const matchQuery =
        f.name.toLowerCase().includes(searchDictQuery.toLowerCase()) ||
        f.code.toLowerCase().includes(searchDictQuery.toLowerCase()) ||
        f.description.toLowerCase().includes(searchDictQuery.toLowerCase())
      const matchCat = categoryFilter === 'all' || f.category === categoryFilter
      return matchQuery && matchCat
    })
  }, [fields, searchDictQuery, categoryFilter])

  // Save dictionary definition
  const handleSaveField = (values: any) => {
    if (editingField) {
      setFields((prev) =>
        prev.map((f) => (f.id === editingField.id ? { ...f, ...values } : f))
      )
      toast.success(`已更新字段字典「${values.name}」`)
    } else {
      const newField: FieldDefinition = {
        id: `FIELD-00${fields.length + 1}`,
        ...values,
        categoryName: getCategoryName(values.category),
        isSystem: false,
        options: [],
        updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
      }
      setFields((prev) => [...prev, newField])
      setSelectedFieldId(newField.id)
      toast.success(`已创建字段字典「${newField.name}」`)
    }
  }

  // Delete dictionary
  const handleDeleteField = (field: FieldDefinition) => {
    if (field.isSystem) {
      toast.error('系统内置字段字典禁止删除')
      return
    }
    setFields((prev) => prev.filter((f) => f.id !== field.id))
    if (selectedFieldId === field.id) {
      const remaining = fields.filter((f) => f.id !== field.id)
      if (remaining.length > 0) setSelectedFieldId(remaining[0].id)
    }
    toast.success(`已删除字段字典「${field.name}」`)
  }

  // Save option item
  const handleSaveOption = (values: any) => {
    if (!currentField) return

    let updatedOptions: FieldOptionItem[] = []
    if (editingOption) {
      updatedOptions = currentField.options.map((opt) =>
        opt.id === editingOption.id ? { ...opt, ...values } : opt
      )
      toast.success(`已更新选项「${values.label}」`)
    } else {
      const newOption: FieldOptionItem = {
        id: `OPT-${Date.now().toString().slice(-4)}`,
        ...values,
      }
      updatedOptions = [...currentField.options, newOption]
      toast.success(`已添加选项「${newOption.label}」`)
    }

    // If marked default, un-default others
    if (values.isDefault) {
      const targetId = editingOption ? editingOption.id : updatedOptions[updatedOptions.length - 1].id
      updatedOptions = updatedOptions.map((opt) => ({
        ...opt,
        isDefault: opt.id === targetId,
      }))
    }

    setFields((prev) =>
      prev.map((f) =>
        f.id === currentField.id ? { ...f, options: updatedOptions } : f
      )
    )
  }

  // Toggle option status
  const handleToggleOption = (option: FieldOptionItem) => {
    if (!currentField) return
    const updated = currentField.options.map((opt) =>
      opt.id === option.id ? { ...opt, enabled: !opt.enabled } : opt
    )
    setFields((prev) =>
      prev.map((f) => (f.id === currentField.id ? { ...f, options: updated } : f))
    )
    toast.success(`已${!option.enabled ? '启用' : '禁用'}选项「${option.label}」`)
  }

  // Delete option
  const handleDeleteOption = (option: FieldOptionItem) => {
    if (!currentField) return
    const updated = currentField.options.filter((opt) => opt.id !== option.id)
    setFields((prev) =>
      prev.map((f) => (f.id === currentField.id ? { ...f, options: updated } : f))
    )
    toast.success(`已删除选项「${option.label}」`)
  }

  const getCategoryName = (cat: FieldCategory) => {
    const map: Record<FieldCategory, string> = {
      charter: '包车与运力',
      driver: '司导人才',
      finance: '跨境资金',
      system: '系统通用',
    }
    return map[cat] || cat
  }

  const getOptionBadgeClass = (color?: string) => {
    switch (color) {
      case 'emerald':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300'
      case 'purple':
        return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300'
      case 'blue':
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300'
      case 'amber':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300'
      case 'rose':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300'
      case 'sky':
        return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950 dark:text-sky-300'
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-300'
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
            <h1 className='text-2xl font-bold tracking-tight'>字段管理</h1>
            <p className='text-sm text-muted-foreground'>
              维护高端包车车队、服务场景、司导资质、支付渠道及业务枚举数据字典。
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingField(null)
              setFieldDialogOpen(true)
            }}
            className='gap-1.5'
          >
            <Plus className='size-4' />
            新建字段定义
          </Button>
        </div>

        {/* Master-Detail Layout */}
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'>
          {/* Left Column: Dictionary List (4 cols) */}
          <Card className='lg:col-span-4 border shadow-sm'>
            <CardHeader className='p-4 pb-3 border-b space-y-3'>
              <div className='flex items-center justify-between'>
                <CardTitle className='text-base font-semibold flex items-center gap-2'>
                  <Layers className='size-4 text-primary' />
                  业务字典目录
                </CardTitle>
                <Badge variant='secondary' className='text-xs'>
                  {filteredFields.length} 个
                </Badge>
              </div>

              {/* Search in dicts */}
              <div className='relative w-full'>
                <SearchIcon className='absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground' />
                <Input
                  placeholder='快速筛选字典...'
                  value={searchDictQuery}
                  onChange={(e) => setSearchDictQuery(e.target.value)}
                  className='h-8 pl-8 text-xs'
                />
              </div>

              {/* Category pills */}
              <div className='flex flex-wrap gap-1'>
                {['all', 'charter', 'driver', 'finance'].map((cat) => (
                  <button
                    key={cat}
                    type='button'
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                      categoryFilter === cat
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {cat === 'all'
                      ? '全部'
                      : cat === 'charter'
                      ? '包车运力'
                      : cat === 'driver'
                      ? '司导资质'
                      : '跨境资金'}
                  </button>
                ))}
              </div>
            </CardHeader>

            <CardContent className='p-2 space-y-1 max-h-[600px] overflow-y-auto'>
              {filteredFields.map((field) => {
                const isSelected = field.id === currentField?.id
                return (
                  <div
                    key={field.id}
                    onClick={() => setSelectedFieldId(field.id)}
                    className={`group flex flex-col gap-1 p-3 rounded-lg border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-accent/40 border-primary/40 shadow-xs'
                        : 'hover:bg-muted/50 border-transparent'
                    }`}
                  >
                    <div className='flex items-center justify-between'>
                      <span className='font-medium text-sm text-foreground flex items-center gap-1.5'>
                        {field.name}
                        {field.isSystem && (
                          <Badge variant='outline' className='text-[10px] px-1 py-0 border-sky-300 text-sky-600 bg-sky-50 dark:bg-sky-950'>
                            系统内置
                          </Badge>
                        )}
                      </span>
                      <Badge variant='secondary' className='text-[10px]'>
                        {field.options.length} 项
                      </Badge>
                    </div>

                    <div className='text-xs font-mono text-muted-foreground'>
                      {field.code}
                    </div>

                    <div className='flex items-center justify-between mt-1 text-[11px] text-muted-foreground'>
                      <span>{field.categoryName}</span>
                      <span className='text-[10px]'>{field.type.toUpperCase()}</span>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          {/* Right Column: Active Dictionary Options (8 cols) */}
          <div className='lg:col-span-8 space-y-4'>
            {currentField ? (
              <Card className='border shadow-sm'>
                {/* Dictionary Details Header */}
                <CardHeader className='p-5 border-b bg-muted/20'>
                  <div className='flex flex-wrap items-start justify-between gap-4'>
                    <div className='space-y-1'>
                      <div className='flex items-center gap-2'>
                        <CardTitle className='text-xl font-bold'>
                          {currentField.name}
                        </CardTitle>
                        <Badge variant='outline' className='font-mono text-xs'>
                          {currentField.code}
                        </Badge>
                      </div>
                      <CardDescription className='text-xs'>
                        {currentField.description}
                      </CardDescription>
                    </div>

                    <div className='flex items-center gap-2'>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => {
                          setEditingField(currentField)
                          setFieldDialogOpen(true)
                        }}
                        className='gap-1.5 text-xs h-8'
                      >
                        <Pencil className='size-3.5 text-blue-500' />
                        编辑字典
                      </Button>
                      {!currentField.isSystem && (
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() => handleDeleteField(currentField)}
                          className='gap-1.5 text-xs h-8 text-destructive hover:bg-destructive/10 hover:text-destructive'
                        >
                          <Trash2 className='size-3.5' />
                          删除字典
                        </Button>
                      )}
                      <Button
                        size='sm'
                        onClick={() => {
                          setEditingOption(null)
                          setOptionDialogOpen(true)
                        }}
                        className='gap-1.5 text-xs h-8'
                      >
                        <Plus className='size-3.5' />
                        添加选项
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                {/* Options Table */}
                <CardContent className='p-0 overflow-hidden'>
                  <Table>
                    <TableHeader className='bg-muted/40'>
                      <TableRow>
                        <TableHead className='w-[60px] text-center'>序号</TableHead>
                        <TableHead className='w-[190px]'>选项文本 (Label)</TableHead>
                        <TableHead className='w-[170px]'>存储值 (Value)</TableHead>
                        <TableHead>说明备注</TableHead>
                        <TableHead className='w-[80px] text-center'>默认</TableHead>
                        <TableHead className='w-[90px] text-center'>状态</TableHead>
                        <TableHead className='w-[100px] text-right'>操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {currentField.options.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className='h-32 text-center text-muted-foreground'>
                            该字典尚未配置任何选项，点击右上角「添加选项」进行配置。
                          </TableCell>
                        </TableRow>
                      ) : (
                        currentField.options.map((opt) => (
                          <TableRow key={opt.id} className='hover:bg-muted/30 transition-colors'>
                            {/* Sort */}
                            <TableCell className='text-center text-xs font-mono text-muted-foreground'>
                              {opt.sort}
                            </TableCell>

                            {/* Label & Color Badge */}
                            <TableCell>
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getOptionBadgeClass(
                                  opt.badgeColor
                                )}`}
                              >
                                {opt.label}
                              </span>
                            </TableCell>

                            {/* Value */}
                            <TableCell className='font-mono text-xs text-foreground'>
                              {opt.value}
                            </TableCell>

                            {/* Remark */}
                            <TableCell className='text-xs text-muted-foreground max-w-[200px] truncate'>
                              {opt.remark || '—'}
                            </TableCell>

                            {/* Is Default */}
                            <TableCell className='text-center'>
                              {opt.isDefault ? (
                                <Star className='size-4 text-amber-500 fill-amber-500 mx-auto' />
                              ) : (
                                <span className='text-muted-foreground text-xs'>—</span>
                              )}
                            </TableCell>

                            {/* Enabled Switch */}
                            <TableCell className='text-center'>
                              <Switch
                                checked={opt.enabled}
                                onCheckedChange={() => handleToggleOption(opt)}
                              />
                            </TableCell>

                            {/* Actions */}
                            <TableCell className='text-right'>
                              <div className='flex items-center justify-end gap-1'>
                                <Button
                                  variant='ghost'
                                  size='icon'
                                  className='size-7 text-muted-foreground hover:text-foreground'
                                  onClick={() => {
                                    setEditingOption(opt)
                                    setOptionDialogOpen(true)
                                  }}
                                >
                                  <Pencil className='size-3.5 text-blue-500' />
                                </Button>
                                <Button
                                  variant='ghost'
                                  size='icon'
                                  className='size-7 text-muted-foreground hover:text-destructive'
                                  onClick={() => handleDeleteOption(opt)}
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
                </CardContent>
              </Card>
            ) : null}
          </div>
        </div>
      </Main>

      {/* Dialogs */}
      <FieldFormDialog
        open={fieldDialogOpen}
        onOpenChange={setFieldDialogOpen}
        field={editingField}
        onSubmit={handleSaveField}
      />

      <FieldItemDialog
        open={optionDialogOpen}
        onOpenChange={setOptionDialogOpen}
        fieldName={currentField?.name || ''}
        option={editingOption}
        currentCount={currentField?.options.length || 0}
        onSubmit={handleSaveOption}
      />
    </>
  )
}
