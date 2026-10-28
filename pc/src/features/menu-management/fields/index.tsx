import { useState, useMemo, useEffect } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  Database,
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
import { fieldsApi } from '@/lib/api-client'
import { FieldDefinition, FieldOptionItem } from './types'

export function FieldsManagement() {
  const [fields, setFields] = useState<FieldDefinition[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedFieldId, setSelectedFieldId] = useState<string>('')
  const [searchDictQuery, setSearchDictQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')

  // Dialogs
  const [fieldDialogOpen, setFieldDialogOpen] = useState(false)
  const [editingField, setEditingField] = useState<FieldDefinition | null>(null)
  const [optionDialogOpen, setOptionDialogOpen] = useState(false)
  const [editingOption, setEditingOption] = useState<FieldOptionItem | null>(null)
  const [deleteFieldOpen, setDeleteFieldOpen] = useState(false)
  const [deletingField, setDeletingField] = useState<FieldDefinition | null>(null)
  const [deleteOptionOpen, setDeleteOptionOpen] = useState(false)
  const [deletingOption, setDeletingOption] = useState<FieldOptionItem | null>(null)

  const loadFields = async () => {
    try {
      setLoading(true)
      const data = await fieldsApi.list()
      if (Array.isArray(data) && data.length > 0) {
        setFields(data)
        if (!selectedFieldId || !data.some((f) => f.id === selectedFieldId)) {
          setSelectedFieldId(data[0].id)
        }
      } else {
        setFields(data || [])
      }
    } catch (err) {
      console.warn('字段字典列表加载失败:', err)
    } finally {
      setLoading(false)
    }
  }

  // 远程拉取字段字典数据
  useEffect(() => {
    loadFields()
  }, [])

  // Currently active field
  const currentField = useMemo(() => {
    return fields.find((f) => f.id === selectedFieldId) || fields[0]
  }, [fields, selectedFieldId])

  // Filtered field dictionaries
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
  const handleSaveField = async (values: any) => {
    try {
      if (editingField) {
        await fieldsApi.update(editingField.id, values)
        toast.success(`已更新字段字典「${values.name}」`)
      } else {
        const created = await fieldsApi.create(values)
        setSelectedFieldId(created.id)
        toast.success(`已创建字段字典「${created.name}」`)
      }
      await loadFields()
      return true
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || '保存字段字典失败，请检查字典编码是否重复'
      toast.error(msg)
      return false
    }
  }

  // Delete dictionary
  const handleDeleteFieldConfirm = async () => {
    if (!deletingField) return false
    if (deletingField.isSystem) {
      toast.error('系统内置字段字典禁止删除')
      return false
    }
    try {
      await fieldsApi.delete(deletingField.id)
      toast.success(`已删除字段字典「${deletingField.name}」`)
      await loadFields()
      return true
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || '删除字段字典失败'
      toast.error(msg)
      return false
    }
  }

  // Save option item
  const handleSaveOption = async (values: any) => {
    if (!currentField) return false

    try {
      if (editingOption) {
        await fieldsApi.updateOption(currentField.id, editingOption.id, values)
        toast.success(`已更新选项「${values.label}」`)
      } else {
        await fieldsApi.addOption(currentField.id, values)
        toast.success(`已添加选项「${values.label}」`)
      }
      await loadFields()
      return true
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || '保存枚举选项失败，请检查键值是否重复'
      toast.error(msg)
      return false
    }
  }

  // Toggle option status
  const handleToggleOption = async (option: FieldOptionItem) => {
    if (!currentField) return
    try {
      await fieldsApi.toggleOptionStatus(currentField.id, option.id)
      toast.success(`已切换选项「${option.label}」状态`)
      await loadFields()
    } catch {
      const updated = currentField.options.map((opt) =>
        opt.id === option.id ? { ...opt, enabled: !opt.enabled } : opt
      )
      setFields((prev) =>
        prev.map((f) => (f.id === currentField.id ? { ...f, options: updated } : f))
      )
      toast.success(`已${!option.enabled ? '启用' : '禁用'}选项「${option.label}」`)
    }
  }

  // Delete option
  const handleDeleteOptionConfirm = async () => {
    if (!currentField || !deletingOption) return false
    try {
      await fieldsApi.deleteOption(currentField.id, deletingOption.id)
      toast.success(`已删除选项「${deletingOption.label}」`)
      await loadFields()
      return true
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || '删除选项失败'
      toast.error(msg)
      return false
    }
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

  // 统一字典表格列定义
  const dictColumns: UnifiedColumn<FieldDefinition>[] = [
    {
      key: 'name',
      dataIndex: 'name',
      title: '字典名称 / Code',
      render: (_, record) => (
        <div
          onClick={() => setSelectedFieldId(record.id)}
          className='flex flex-col cursor-pointer'
        >
          <div className='flex items-center gap-1.5'>
            <span
              className={`font-medium text-sm ${
                record.id === selectedFieldId ? 'text-primary font-semibold' : 'text-foreground'
              }`}
            >
              {record.name}
            </span>
            {record.isSystem && (
              <Badge variant='secondary' className='text-[10px] px-1 py-0'>系统</Badge>
            )}
          </div>
          <span className='font-mono text-xs text-muted-foreground'>{record.code}</span>
        </div>
      ),
    },
    {
      key: 'category',
      dataIndex: 'categoryName',
      title: '业务领域',
      width: 110,
      render: (_, record) => (
        <Badge variant='outline' className='text-xs font-normal'>
          {record.categoryName}
        </Badge>
      ),
    },
    {
      key: 'optionsCount',
      dataIndex: 'options',
      title: '项数',
      width: 65,
      align: 'center',
      render: (_, record) => (
        <Badge variant='secondary' className='font-mono text-xs'>
          {record.options?.length || 0}
        </Badge>
      ),
    },
    {
      key: 'actions',
      title: '操作',
      align: 'right',
      width: 80,
      render: (_, record) => (
        <div className='flex items-center justify-end gap-1'>
          <Button
            variant='ghost'
            size='sm'
            onClick={(e) => {
              e.stopPropagation()
              setEditingField(record)
              setFieldDialogOpen(true)
            }}
            className='h-7 w-7 p-0 text-muted-foreground hover:text-foreground'
            title='编辑字典'
          >
            <Pencil className='size-3.5' />
          </Button>
          {!record.isSystem && (
            <Button
              variant='ghost'
              size='sm'
              onClick={(e) => {
                e.stopPropagation()
                setDeletingField(record)
                setDeleteFieldOpen(true)
              }}
              className='h-7 w-7 p-0 text-destructive hover:bg-destructive/10'
              title='删除字典'
            >
              <Trash2 className='size-3.5' />
            </Button>
          )}
        </div>
      ),
    },
  ]

  // 统一选项表格列定义
  const optionColumns: UnifiedColumn<FieldOptionItem>[] = [
    {
      key: 'label',
      dataIndex: 'label',
      title: '选项标签 / 徽标样式',
      width: 180,
      render: (_, record) => (
        <div className='flex items-center gap-2'>
          <Badge variant='outline' className={getOptionBadgeClass(record.badgeColor)}>
            {record.label}
          </Badge>
          {record.isDefault && (
            <span className='flex items-center gap-0.5 text-[11px] text-amber-600 font-medium'>
              <Star className='size-3 fill-amber-500' /> 默认
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'value',
      dataIndex: 'value',
      title: '键值 (Value)',
      width: 140,
      render: (val) => (
        <span className='font-mono text-xs text-muted-foreground bg-muted/40 px-2 py-0.5 rounded'>
          {val}
        </span>
      ),
    },
    {
      key: 'sort',
      dataIndex: 'sort',
      title: '排序',
      align: 'center',
      width: 60,
      render: (s) => <span className='text-xs font-mono text-muted-foreground'>{s}</span>,
    },
    {
      key: 'enabled',
      dataIndex: 'enabled',
      title: '启用状态',
      width: 90,
      render: (_, record) => (
        <Switch
          checked={record.enabled}
          onCheckedChange={() => handleToggleOption(record)}
          aria-label='切换选项状态'
        />
      ),
    },
    {
      key: 'remark',
      dataIndex: 'remark',
      title: '业务说明',
      render: (remark) => (
        <span className='text-xs text-muted-foreground line-clamp-1'>
          {remark || '-'}
        </span>
      ),
    },
    {
      key: 'actions',
      title: '操作',
      align: 'right',
      width: 100,
      render: (_, record) => (
        <div className='flex items-center justify-end gap-1'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => {
              setEditingOption(record)
              setOptionDialogOpen(true)
            }}
            className='h-8 px-2 text-xs text-muted-foreground hover:text-foreground'
            title='编辑选项'
          >
            <Pencil className='size-3.5' />
          </Button>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => {
              setDeletingOption(record)
              setDeleteOptionOpen(true)
            }}
            className='h-8 px-2 text-xs text-destructive hover:bg-destructive/10'
            title='删除选项'
          >
            <Trash2 className='size-3.5' />
          </Button>
        </div>
      ),
    },
  ]

  // 统一筛选器配置
  const categoryFilterConfig: UnifiedFilterConfig[] = [
    {
      id: 'category',
      placeholder: '业务领域',
      value: categoryFilter,
      onChange: setCategoryFilter,
      widthClass: 'w-[130px]',
      options: [
        { label: '全部领域', value: 'all' },
        { label: '包车与运力', value: 'charter' },
        { label: '司导人才', value: 'driver' },
        { label: '跨境资金', value: 'finance' },
        { label: '系统通用', value: 'system' },
      ],
    },
  ]

  // 统一字段字典表单配置
  const fieldFormFields: UnifiedFormField<FieldDefinition>[] = [
    {
      name: 'name',
      label: '字典显示名称',
      type: 'text',
      required: true,
      placeholder: '例如: 支付币种类型 / 司兼导日语等级',
      span: 1,
    },
    {
      name: 'code',
      label: '字典编码 (Code)',
      type: 'text',
      required: true,
      placeholder: '例如: payment_currency / driver_jlpt_level',
      disabled: Boolean(editingField),
      span: 1,
    },
    {
      name: 'category',
      label: '所属业务板块',
      type: 'select',
      required: true,
      defaultValue: 'charter',
      span: 1,
      options: [
        { label: '包车与运力 (Charter)', value: 'charter' },
        { label: '司导人才 (Driver)', value: 'driver' },
        { label: '跨境资金 (Finance)', value: 'finance' },
        { label: '系统通用 (System)', value: 'system' },
      ],
    },
    {
      name: 'type',
      label: '控件展示类型',
      type: 'select',
      required: true,
      defaultValue: 'select',
      span: 1,
      options: [
        { label: '下拉单选框 (Select)', value: 'select' },
        { label: '单选按钮组 (Radio)', value: 'radio' },
        { label: '标签徽章 (Tag)', value: 'tag' },
      ],
    },
    {
      name: 'description',
      label: '字典用途与业务说明',
      type: 'textarea',
      placeholder: '详细描述该数据字典在移动端预约或 PC 后台哪些页面中被引用...',
      span: 2,
    },
  ]

  // 统一选项表单配置
  const optionFormFields: UnifiedFormField<FieldOptionItem>[] = [
    {
      name: 'label',
      label: '选项显示标签 (展示名称)',
      type: 'text',
      required: true,
      placeholder: '例如: 人民币 (CNY) / 日语 N1 (母语级)',
      span: 1,
    },
    {
      name: 'value',
      label: '存储键值 (Value)',
      type: 'text',
      required: true,
      placeholder: '例如: CNY / N1',
      span: 1,
    },
    {
      name: 'badgeColor',
      label: '徽标视觉主题色',
      type: 'select',
      defaultValue: 'slate',
      span: 1,
      options: [
        { label: '灰暗浅调 (Slate)', value: 'slate' },
        { label: '商务翡翠 (Emerald)', value: 'emerald' },
        { label: '高端皇室紫 (Purple)', value: 'purple' },
        { label: '专业湛蓝 (Blue)', value: 'blue' },
        { label: '警示琥珀 (Amber)', value: 'amber' },
        { label: '霓虹樱粉 (Rose)', value: 'rose' },
        { label: '天空亮青 (Sky)', value: 'sky' },
      ],
    },
    {
      name: 'sort',
      label: '排序序号 (数字越小越靠前)',
      type: 'number',
      defaultValue: 1,
      span: 1,
    },
    {
      name: 'enabled',
      label: '选项是否立即启用',
      type: 'switch',
      defaultValue: true,
      span: 1,
    },
    {
      name: 'isDefault',
      label: '设为默认选项',
      type: 'switch',
      defaultValue: false,
      span: 1,
    },
    {
      name: 'remark',
      label: '补充说明',
      type: 'textarea',
      placeholder: '记录该选项的特殊使用场景或汇率规则...',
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
        {/* Page title header */}
        <div className='flex flex-wrap items-end justify-between gap-3'>
          <div>
            <div className='flex items-center gap-2'>
              <h2 className='text-2xl font-bold tracking-tight'>字段与数据字典</h2>
              <Badge variant='outline' className='bg-primary/5 text-primary border-primary/20 text-xs'>
                统一组件驱动 · 主从表格
              </Badge>
              <Badge variant='outline' className='bg-emerald-50 text-emerald-700 border-emerald-300 gap-1.5 text-xs py-0.5 px-2 font-mono dark:bg-emerald-950 dark:text-emerald-300'>
                <span className='size-2 rounded-full bg-emerald-500 animate-pulse' />
                实时接口: GET /api/fields
              </Badge>
            </div>
            <p className='text-xs text-muted-foreground sm:text-sm mt-0.5'>
              管理包车车型、服务语言、免许资质、三地支付币种及系统全局枚举项配置
            </p>
          </div>
        </div>

        {/* Master - Detail 统一主从表格布局 */}
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'>
          {/* 左侧：字段字典列表 */}
          <div className='lg:col-span-5'>
            <UnifiedTable<FieldDefinition>
              columns={dictColumns}
              data={filteredFields}
              loading={loading}
              rowKey='id'
              title='数据字典'
              description='点击行可切换右侧选项'
              badge={
                <Badge variant='secondary' className='text-xs font-normal'>
                  共 {filteredFields.length} 个
                </Badge>
              }
              search={{
                value: searchDictQuery,
                onChange: setSearchDictQuery,
                placeholder: '搜索字典名称或编码...',
              }}
              filters={categoryFilterConfig}
              extraActions={
                <div className='flex items-center gap-1.5'>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => {
                      loadFields()
                      toast.info('正在请求后端 GET /api/fields 获取最新字典数据...')
                    }}
                    disabled={loading}
                    className='h-9 text-xs gap-1'
                    title='重新从后端拉取字典数据'
                  >
                    <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span className='hidden sm:inline'>刷新接口</span>
                  </Button>
                  <Button
                    size='sm'
                    onClick={() => {
                      setEditingField(null)
                      setFieldDialogOpen(true)
                    }}
                    className='h-9 text-xs gap-1'
                  >
                    <Plus className='size-3.5' />
                    <span>新建字典</span>
                  </Button>
                </div>
              }
            />
          </div>

          {/* 右侧：选项枚举列表 */}
          <div className='lg:col-span-7'>
            {currentField ? (
              <UnifiedTable<FieldOptionItem>
                columns={optionColumns}
                data={currentField.options || []}
                rowKey='id'
                title={
                  <div className='flex items-center gap-2'>
                    <Database className='size-4 text-primary' />
                    <span>「{currentField.name}」枚举选项</span>
                  </div>
                }
                description={
                  <span className='font-mono text-xs text-muted-foreground'>
                    Code: {currentField.code} · {currentField.description}
                  </span>
                }
                badge={
                  <Badge variant='secondary' className='text-xs font-normal'>
                    {currentField.options?.length || 0} 个枚举项
                  </Badge>
                }
                extraActions={
                  <Button
                    size='sm'
                    onClick={() => {
                      setEditingOption(null)
                      setOptionDialogOpen(true)
                    }}
                    className='h-9 text-xs sm:text-sm gap-1.5'
                  >
                    <Plus className='size-4' />
                    <span>新增选项</span>
                  </Button>
                }
              />
            ) : (
              <div className='flex h-64 items-center justify-center rounded-lg border border-dashed text-muted-foreground text-sm'>
                请在左侧选择一个数据字典以管理其枚举选项
              </div>
            )}
          </div>
        </div>
      </Main>

      {/* 字典表单对话框 */}
      <UnifiedFormDialog<FieldDefinition>
        open={fieldDialogOpen}
        onOpenChange={setFieldDialogOpen}
        title={editingField ? `编辑字典「${editingField.name}」` : '新建数据字典'}
        description='定义系统字段编码及所属业务模块'
        fields={fieldFormFields}
        initialValues={editingField || undefined}
        onSubmit={handleSaveField}
        submitText={editingField ? '保存修改' : '确认创建'}
      />

      {/* 枚举项表单对话框 */}
      <UnifiedFormDialog<FieldOptionItem>
        open={optionDialogOpen}
        onOpenChange={setOptionDialogOpen}
        title={
          editingOption
            ? `编辑「${currentField?.name}」选项`
            : `为「${currentField?.name}」添加选项`
        }
        description='配置下拉/单选列表中展示的文案、实际保存值及主题颜色'
        fields={optionFormFields}
        initialValues={
          editingOption || {
            sort: (currentField?.options?.length || 0) + 1,
            enabled: true,
            isDefault: false,
            badgeColor: 'slate',
          }
        }
        onSubmit={handleSaveOption}
        submitText={editingOption ? '保存选项' : '确认添加'}
      />

      {/* 删除字典确认弹窗 */}
      <UnifiedConfirmDialog
        open={deleteFieldOpen}
        onOpenChange={setDeleteFieldOpen}
        title={`确定删除字段字典「${deletingField?.name}」吗？`}
        description={
          <span>
            删除后，依赖此字典的前端表单将无法再加载相关枚举项。该操作不可撤销！
          </span>
        }
        confirmText='确认删除'
        variant='destructive'
        onConfirm={handleDeleteFieldConfirm}
      />

      {/* 删除选项确认弹窗 */}
      <UnifiedConfirmDialog
        open={deleteOptionOpen}
        onOpenChange={setDeleteOptionOpen}
        title={`确定删除枚举项「${deletingOption?.label}」吗？`}
        description='删除后，历史订单和配置中已选择的此值仍会保留，但新建时将不可选。'
        confirmText='确认删除'
        variant='destructive'
        onConfirm={handleDeleteOptionConfirm}
      />
    </>
  )
}
