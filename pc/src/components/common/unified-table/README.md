# PC 端统一数据表格开发规范与组件文档 (UnifiedTable Standard)

> **版本**：v1.2.0  
> **核心组件位置**：`@/components/common` 或 `@/components/common/unified-table`  
> **适用范围**：雅行日本 VIP 包车管理中台全站所有数据列表、明细审计、弹窗内嵌表格等业务场景。

---

## 1. 核心设计原则 (Core Principles)

为保障中台界面视觉风格一致、交互体验流畅、降低团队维护成本，系统全面废除在业务页面中直接手写 `<Table>`、`<TableHeader>`、`<TableRow>` 的双轨开发方式。
**所有新建和现有业务页面的表格，必须 100% 统一基于 `UnifiedTable` 进行开发。**

- **极简工程封装**：将卡片容器、标题区、实时搜索、多维度下拉过滤、右侧操作按钮区、斑马纹/悬浮高亮、空状态以及标准化分页器完全内聚。
- **类型安全保障**：基于 TypeScript 泛型 `<T>`，每一列的 `dataIndex` 与 `render` 均享有完整类型推断。
- **响应式与无缝嵌入**：内置 `cardWrapper` 开关。既能作为页面主表格独立呈现，也能在弹窗（Dialog）或抽屉（Sheet）中以紧凑无外边框模式渲染。

---

## 2. 接口定义与类型说明 (API & TypeScript Interfaces)

```typescript
import {
  UnifiedTable,
  type UnifiedColumn,
  type UnifiedFilterConfig,
  type UnifiedPaginationConfig,
  type UnifiedTableProps,
} from '@/components/common'
```

### 2.1 列配置项 `UnifiedColumn<T>`

| 字段名 | 类型 | 必填 | 说明 |
| :--- | :--- | :---: | :--- |
| `key` | `string` | 是 | 列唯一标识键 |
| `title` | `React.ReactNode` | 是 | 表头显示的名称文本或节点 |
| `dataIndex` | `keyof T \| string` | 否 | 对应数据对象的数据字段名（缺省则自动取 key） |
| `render` | `(value: any, record: T, index: number) => React.ReactNode` | 否 | 自定义单元格渲染函数 |
| `width` | `string \| number` | 否 | 强制列宽（如 `80`, `'180px'`, `'15%'`） |
| `align` | `'left' \| 'center' \| 'right'` | 否 | 对齐方式：文本默认 `left`；状态/开关推荐 `center`；金额/数字/操作推荐 `right` |
| `className` | `string` | 否 | 单元格自定义样式类 |
| `headerClassName`| `string` | 否 | 表头单元格自定义样式类 |

### 2.2 工具栏下拉过滤 `UnifiedFilterConfig`

| 字段名 | 类型 | 必填 | 说明 |
| :--- | :--- | :---: | :--- |
| `id` | `string` | 是 | 过滤器唯一 ID |
| `placeholder` | `string` | 是 | 缺省提示占位文本 |
| `value` | `string` | 是 | 当前选中的值（受控） |
| `options` | `UnifiedFilterOption[]` | 是 | 选项列表 `{ label: string, value: string }` |
| `onChange` | `(value: string) => void` | 是 | 变更回调函数 |
| `widthClass` | `string` | 否 | 自定义宽度类（默认 `w-[140px]`） |

### 2.3 分页配置项 `UnifiedPaginationConfig`

| 字段名 | 类型 | 必填 | 说明 |
| :--- | :--- | :---: | :--- |
| `current` | `number` | 是 | 当前页码（从 1 开始） |
| `pageSize` | `number` | 是 | 每页条数（推荐 10 / 20 / 50） |
| `total` | `number` | 是 | 总记录数 |
| `onChange` | `(page: number, pageSize: number) => void` | 是 | 页码或每页条数变更回调 |
| `pageSizeOptions` | `number[]` | 否 | 允许切换的每页条数列表，如 `[10, 20, 50]` |

### 2.4 主组件属性 `UnifiedTableProps<T>`

| 字段名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :---: | :--- |
| `columns` | `UnifiedColumn<T>[]` | **必填** | 表格列配置数组 |
| `data` | `T[]` | **必填** | 传入的表格数据列表 |
| `rowKey` | `keyof T \| ((record: T) => string)` | `'id'` | 行唯一主键标识 |
| `loading` | `boolean` | `false` | 数据加载状态（内置 Loader2 动画骨架） |
| `title` | `React.ReactNode` | 否 | 表格标题（如：“会员资产总览”） |
| `description` | `React.ReactNode` | 否 | 副标题说明文本 |
| `badge` | `React.ReactNode` | 否 | 标题右侧角标徽章（如：“共 24 条线路”） |
| `search` | `{ value: string, onChange, placeholder? }` | 否 | 实时搜索框配置（内置放大镜图标） |
| `filters` | `UnifiedFilterConfig[]` | 否 | 下拉过滤器列表（基于 shadcn/ui Select） |
| `toolbarCustom` | `React.ReactNode` | 否 | 过滤器区域右侧自定义交互扩展节点 |
| `extraActions` | `React.ReactNode` | 否 | 工具栏右侧主操作区（如“新增线路”、“刷新账单”） |
| `pagination` | `UnifiedPaginationConfig \| false` | `false` | 分页器配置（传 `false` 则不显示分页） |
| `cardWrapper` | `boolean` | `true` | 是否包裹外层 Card 阴影卡片；弹窗内嵌时设为 `false` |
| `onRowClick` | `(record: T, index: number) => void` | 否 | 单击整行触发行事件（自动附带小手鼠标光标） |
| `emptyText` | `string` | `'暂无数据'` | 空数据主文案 |
| `emptyDescription`| `string` | 详细描述 | 空数据辅助指引说明 |

---

## 3. 标准开发模板范例 (Standard Implementation Paradigms)

### 3.1 场景一：标准 CRUD 独立页面表格 (带标题、搜索、多级筛选、分页、新增按钮)

```tsx
import { useState, useMemo } from 'react'
import { UnifiedTable, type UnifiedColumn } from '@/components/common'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Plus, Edit, Trash2 } from 'lucide-react'

interface RouteItem {
  id: string
  title: string
  price: number
  status: 'active' | 'draft'
  city: string
}

export function RoutesManagementPage() {
  const [data, setData] = useState<RouteItem[]>([])
  const [loading, setLoading] = useState(false)
  const [searchKw, setSearchKw] = useState('')
  const [cityFilter, setCityFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // 分页状态
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // 1. 列配置 (建议使用 useMemo 固化)
  const columns = useMemo<UnifiedColumn<RouteItem>[]>(() => [
    {
      key: 'title',
      title: '路线名称',
      render: (_val, record) => <span className="font-semibold text-sm">{record.title}</span>,
    },
    {
      key: 'city',
      title: '所属城市',
      width: 120,
    },
    {
      key: 'price',
      title: '包车资费',
      align: 'right',
      render: (val) => <span className="font-mono font-bold text-primary">¥{Number(val).toLocaleString()}</span>,
    },
    {
      key: 'status',
      title: '状态',
      align: 'center',
      width: 100,
      render: (val) => (
        <Badge variant={val === 'active' ? 'default' : 'secondary'}>
          {val === 'active' ? '已上架' : '已下架'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      title: '操作',
      align: 'right',
      width: 120,
      render: (_val, record) => (
        <div className="flex items-center justify-end space-x-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(record)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(record.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ], [])

  // 2. 本地/远程过滤切片
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      if (searchKw && !item.title.toLowerCase().includes(searchKw.toLowerCase())) return false
      if (cityFilter !== 'all' && item.city !== cityFilter) return false
      if (statusFilter !== 'all' && item.status !== statusFilter) return false
      return true
    })
  }, [data, searchKw, cityFilter, statusFilter])

  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredData.slice(start, start + pageSize)
  }, [filteredData, page, pageSize])

  return (
    <UnifiedTable
      title="包车线路商品货架"
      description="管理小程序前台展示的所有自营精品路线与日租价格"
      badge={<Badge variant="secondary">共 {filteredData.length} 条记录</Badge>}
      search={{
        value: searchKw,
        onChange: (v) => { setSearchKw(v); setPage(1); },
        placeholder: "输入路线名称或城市检索...",
      }}
      filters={[
        {
          id: 'city',
          placeholder: '全部城市',
          value: cityFilter,
          options: [
            { label: '全部城市', value: 'all' },
            { label: '东京', value: 'tokyo' },
            { label: '京都', value: 'kyoto' },
          ],
          onChange: (v) => { setCityFilter(v); setPage(1); },
        },
        {
          id: 'status',
          placeholder: '全部状态',
          value: statusFilter,
          options: [
            { label: '全部状态', value: 'all' },
            { label: '已上架', value: 'active' },
            { label: '已下架', value: 'draft' },
          ],
          onChange: (v) => { setStatusFilter(v); setPage(1); },
        },
      ]}
      extraActions={
        <Button onClick={handleCreate} className="gap-1.5 h-9">
          <Plus className="h-4 w-4" />
          新增包车路线
        </Button>
      }
      columns={columns}
      data={paginatedData}
      loading={loading}
      emptyText="暂无符合条件的路线数据"
      pagination={{
        current: page,
        pageSize,
        total: filteredData.length,
        onChange: (p, sz) => { setPage(p); setPageSize(sz); },
        pageSizeOptions: [10, 20, 50],
      }}
    />
  )
}
```

---

### 3.2 场景二：弹窗/抽屉内嵌紧凑表格 (`cardWrapper={false}`)

在 Dialog、Sheet 或 Tab 内部呈现历史流水或明细时，禁止重复嵌套卡片边框：

```tsx
<Dialog open={isOpen} onOpenChange={setIsOpen}>
  <DialogContent className="max-w-2xl">
    <DialogHeader>
      <DialogTitle>会员专属交易明细</DialogTitle>
    </DialogHeader>
    <div className="flex-1 overflow-y-auto pr-1">
      <UnifiedTable
        cardWrapper={false}
        columns={modalColumns}
        data={txList}
        pagination={false}
        emptyText="该会员暂无交易记录"
      />
    </div>
  </DialogContent>
</Dialog>
```

---

## 4. 字段对齐与排版铁律 (Formatting Red Lines)

1. **金额与数字右对齐**：所有货币金额（如 `¥500,000`）、数量、发生额必须设置 `align: 'right'`，并使用等宽字体样式 `className="font-mono text-right"`，确保千分位小数点垂直居正。
2. **状态与布尔开关居中**：账号状态（正常/禁用）、上架状态、Switch 开关、徽标必须设置 `align: 'center'`。
3. **文本与摘要左对齐**：单号、会员姓名、长文本说明必须设置 `align: 'left'`；长文本必须搭配 `max-w-xs truncate` 并添加 `title` 原生 Tooltip 防止溢出破版。
4. **统一操作列在最右侧**：操作列必须位于最后一列，固定 `align: 'right'`，按钮尺寸采用 `size="sm"` 或 `size="icon"`。
5. **严禁在页面内手写 Table 标签**：严禁 `import { Table, TableBody, ... } from '@/components/ui/table'` 进行裸拼，必须通过 `UnifiedTable` 配置化渲染。
