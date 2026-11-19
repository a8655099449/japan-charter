# 雅行日本 · 高端包车管理系统 (Miyabi Japan VIP Charter Admin)
## AI 协同开发规范与架构设计指南 (AI Guidelines & Engineering Standards)

> **版本**：v1.0.0  
> **适用对象**：所有协同开发本项目的 AI 智能体（Agents）及研发工程师  
> **核心原则**：高内聚低耦合、严格类型安全、设计系统语义化、业务与路由解耦、交付即编译无错。

---

## 1. 业务全景与核心领域模型 (Domain Model & Context)

本项目为**雅行日本 (Miyabi Japan)** 高端定制商务出行与包车接待服务的后台管理中台，对接 C 端微信小程序/H5 以及司导移动端。

### 1.1 核心业务领域
1. **司机与车队 (Drivers & Fleets)**：
   - 认证资质：日本绿牌（商业运营运营资质）、白牌合规核验、中日双语司导认证。
   - 车型分类：丰田埃尔法 (Alphard VIP 7座)、丰田海狮 (HiAce 10-14座豪华改装)、雷克萨斯 LM、丰田世纪 (Century)、丰田考斯特 (Coaster 豪华小巴)。
2. **订单与定制行程 (Orders & Itineraries)**：
   - 业务类型：东京/大阪成田/羽田/关西机场专属接送机、单日包车游、多日深度定制游、商务会展接待、米其林与名门高尔夫订制专线。
   - 行程费用核算：基础包车费 + 超时超公里费 + 高速费（ETC 自动对账）+ 停车费 + 跨区域空驶费。
3. **资金与多币种清算 (Finance & Multi-Currency)**：
   - 双币种支持：人民币 (CNY) 与日元 (JPY) 实时汇率折算与固化归档。
   - 支付链路：国内微信/支付宝扫码付、日本本地扫码 (PayPay)、企业对公电汇、线下预授权押金转结。
   - 会员账户与充值审核：大客户与高端 VIP 充值对账单审核、额度授信、退款审批。
4. **系统与基础权限 (System & RBAC)**：
   - 包含：用户管理、菜单管理、权限管理、字段/字典管理。

---

## 2. 技术栈与工程架构规范 (Tech Stack & Architecture)

### 2.1 技术选型
| 分类 | 核心技术选型 | 备注 |
| :--- | :--- | :--- |
| **基础框架** | React 19 + TypeScript + Vite | 极速构建与最新 React 特性 |
| **样式体系** | Tailwind CSS v4 (`@tailwindcss/vite`) | CSS 变量化设计 Tokens |
| **UI 组件库** | shadcn/ui (Radix UI Primitives) | 无样式底层 + 高可定制交互 |
| **路由系统** | `@tanstack/react-router` | 文件路由驱动 (`src/routes/`)，自动生成类型安全树 |
| **表格组件** | `@tanstack/react-table` | 虚拟化、多列排序、复杂筛选与批量操作 |
| **表单与验证** | `react-hook-form` + `zod` + `@hookform/resolvers` | 高性能无受控冗余表单与类型同步校验 |
| **图标库** | `lucide-react` | 风格一致的线性工程图标 |
| **状态管理** | `zustand` | 轻量化、非侵入式全局与模块状态 |

### 2.2 目录组织规范
项目严格遵循 **Feature-Driven Architecture（特性驱动架构）**：

```text
japan-charter-admin/
├── src/
│   ├── assets/               # 静态资源 (Logo, SVG, 插图)
│   ├── components/           # 全局与通用组件
│   │   ├── layout/           # 框架布局 (Header, Sidebar, Main, Navigation)
│   │   │   └── data/         # 菜单配置项 (sidebar-data.ts)
│   │   ├── ui/               # shadcn 原生原子组件 (Button, Dialog, Table, Form...)
│   │   ├── config-drawer/    # 全局主题配置抽屉
│   │   └── search/           # 全局快速检索
│   ├── features/             # 核心业务模块 (高内聚)
│   │   ├── menu-management/  # 菜单与基础管理 (用户/菜单/权限/字段)
│   │   │   ├── users/        # 用户管理组件、数据、Hooks
│   │   │   ├── menus/        # 菜单管理组件、树形数据、操作弹窗
│   │   │   ├── roles/        # 权限/角色管理、权限树、授权弹窗
│   │   │   └── fields/       # 字段与数据字典管理
│   │   ├── orders/           # (后续) 包车订单与调度
│   │   ├── drivers/          # (后续) 司机与车辆管理
│   │   └── finance/          # (后续) 资金与充值审核
│   ├── routes/               # TanStack Router 路由胶水层
│   │   ├── _authenticated/   # 登录保护路由群
│   │   │   ├── menu-management/ # /menu-management 路由族
│   │   │   │   ├── users.tsx
│   │   │   │   ├── menus.tsx
│   │   │   │   ├── roles.tsx
│   │   │   │   └── fields.tsx
│   │   └── __root.tsx        # 根路由
│   ├── routeTree.gen.ts      # 自动生成的路由映射树 (严禁手动修改)
│   └── styles/               # 全局样式与 Tailwind 主题定义
├── AGENTS.md                 # AI 协同开发规范与架构指南
└── package.json
```

---

## 3. 代码编写与组件规范 (Component & Coding Standards)

### 3.1 路由与业务解耦规范
- **禁止在 `src/routes/` 中书写长篇业务逻辑**。
- `src/routes/` 下的页面文件只充当“胶水层”：
  1. 定义 `createFileRoute`；
  2. 使用 `zod` 校验 URL 查询参数（`validateSearch`）；
  3. 挂载 `src/features/<module>` 导出的主组件并透传路由状态。

### 3.2 样式与主题 Tokens 规范
- **绝对禁止硬编码色值**（如 `#ffffff`、`#1f2937`、`rgb(...)` 等）。
- 必须使用 Tailwind CSS 语义化颜色变量，确保浅色/深色主题无缝切换：
  - 背景色：`bg-background`、`bg-card`、`bg-muted`、`bg-accent`
  - 文字色：`text-foreground`、`text-muted-foreground`、`text-primary`
  - 边框色：`border-border`、`border-input`
  - 状态色：`bg-destructive/10 text-destructive`、`bg-emerald-500/10 text-emerald-600 dark:text-emerald-400`
- 图标尺寸统一规范：操作栏按钮小图标用 `size-4`，常规状态图标用 `size-5`，卡片大状态用 `size-8`。

### 3.3 表格与列表交互规范
- 所有数据表格必须具备：
  1. **复合搜索过滤栏**：关键字快速过滤、状态下拉筛选（支持清晰重置）；
  2. **批量操作工具栏**：选中行时浮出批量删除、批量导出或状态变更；
  3. **行操作区**：使用 `DropdownMenu` 提供编辑、查看详情、分配权限、删除等动作；
  4. **分页控制**：支持每页条数切换（10/20/50/100）与跳转。

### 3.4 弹窗与表单验证规范
- 所有增删改操作使用受控的 `Dialog` / `Sheet` / `AlertDialog`。
- 表单必须使用 `zod` 声明 Schema，并通过 `useForm({ resolver: zodResolver(schema) })` 驱动。
- 提交按钮必须带 `isSubmitting` 加载状态，避免重复提交；保存成功后必须通过 `toast.success(...)` 反馈。

---

## 4. 基础功能模块设计规格 (Core Base Modules)

按规划统筹于“**菜单管理**”主目录下，包含四大子模块：

### 4.1 用户管理 (`/menu-management/users`)
- **定位**：后台运营、调度员、客服、财务及车队管理员账号管理。
- **核心要素**：
  - 用户名、真实姓名、联系电话、所属部门/车队分支（如“东京运营中心”）。
  - **关联角色（严格单选）**：单选绑入一个系统角色（如超级管理员、调度主管等）。
  - **登录密码**：高复杂度强密码（大小写+数字+特殊字符，长度>=8）。
  - 状态切换（正常启用 / 停用冻结）。
  - **初始账号规范**：系统仅预置唯一初始超级管理员账号 `root`，拥有全量豁免权限；其余账号全量由用户自建。
  - 交互功能：新建用户弹窗、编辑资料、重置密码、锁定状态一键切换。

### 4.2 菜单管理 (`/menu-management/menus`)
- **定位**：后台动态菜单树、路由与页面配置。
- **菜单与按钮双类型强制限制规范**：
  - **菜单类型 (`type: 'menu'`)**：
    - 必须具备合法的前端路由路径（`path`，如 `/menu-management/users`）；
    - 在左侧侧边栏中正常渲染导航，点击可跳转对应页面；
    - 可配置图标、排序序号与显示/隐藏状态。
  - **按钮类型 (`type: 'button'`)**：
    - **严禁配置路由路径（`path` 字段必须为空或不传）**，接口与前端校验均作防呆拦截；
    - **严禁在侧边栏中渲染**，动态侧边栏加载时自动剔除所有按钮类型；
    - **必须具备细粒度权限标识（`permission`，如 `users:create`、`users:delete`）**；
    - 必须指定归属的父级菜单页面（`parentId`），映射为页面中的具体操作按钮。
- **动态侧边栏机制**：
  - 侧边栏默认通过后端接口（`/api/menus` / `/api/menus/sidebar`）拉取并动态递归生成，禁止使用前端本地写死数据；
  - `root` 用户免权限过滤，加载全量菜单。

### 4.3 权限管理 (`/menu-management/roles`)
- **定位**：RBAC 角色定义与细粒度权限树分配。
- **核心要素**：
  - 角色标识（如 `super_admin`、`dispatcher`、`finance_auditor`、`driver_manager`）。
  - 角色名称、描述、数据范围权限（全部数据、本分支车队数据、仅本人数据）。
  - **权限树关联**：每个角色关联勾选的具体菜单节点与按钮级权限标识列表。
  - 交互功能：角色新增/编辑、分配菜单与操作权限（交互式 Tree Checkbox 勾选树，支持半选联动）、关联用户数统计。

### 4.4 字段管理 (`/menu-management/fields`)
- **定位**：动态数据字典与业务扩展字段管理（如车型分类、服务标签、付款方式、取消违约规则等）。
- **核心要素**：
  - 字段编码（Key，如 `vehicle_class`、`payment_channel`、`cancellation_policy`）。
  - 字段名称、所属分类模块、数据类型（文本、数字、布尔、枚举字典、JSON 键值对）。
  - 字段选项明细（Label、Value、Tag 颜色、排序）。
  - 交互功能：新增字段元数据、维护字典选项明细表、内置/自定义锁定保护。默认不留冗余假数据，由管理员按需自建。

---

## 6. PC 端统一数据表格开发规范 (Unified Table Standard)

### 6.1 核心铁律 (Red Lines)
1. **强制使用统一表格组件**：
   - 严禁在业务页面（`src/features/**`、`src/routes/**`）中直接手写原生 HTML `<table>` 或 shadcn `<Table>`、`<TableHeader>`、`<TableBody>`、`<TableRow>`、`<TableCell>` 等低层级标签。
   - 所有数据展示、管理后台列表、弹窗内子表格**必须且只能使用 `@/components/common/unified-table` (或 `@/components/common` 中的 `UnifiedTable`)**。
2. **统一视觉与交互体验**：
   - **工具栏复合搜索**：通过 `searchKey` / `searchPlaceholder` 统一提供客户端/服务端关键字过滤；
   - **多维筛选器**：通过 `filters` 声明式配置下拉选项；
   - **斑马纹与悬浮响应**：组件内置 `hover:bg-muted/30` 与雅行日本极简灰阶主题；
   - **空状态防呆**：无数据或搜索无匹配时自动渲染标准优雅空状态；
   - **分页器全受控**：统一内置当前页、总页数、跳转按钮及 `[10, 20, 50]` 条数切换器，禁止各页面各写各的简陋分页；
   - **卡片容器可选**：页面主表默认带卡片投影阴影（`cardWrapper={true}`），弹窗内嵌表格可设 `cardWrapper={false}` 紧凑嵌入。

### 6.2 列定义与对齐排版强制规范
| 列属性类型 | 对齐方式 (`align`) | 样式类推荐 (`className`) | 业务示例 |
| :--- | :--- | :--- | :--- |
| **基础文本/名称/标题** | 左对齐 (`left`，默认) | `font-medium text-foreground` | 线路标题、司机姓名、角色名称 |
| **状态/徽章/类型标签** | 居中 (`center`) | `flex justify-center` | 启用/禁用 Badge、交易类型、审核状态 |
| **金额/价格/数字资产** | **右对齐 (`right`)** | `font-mono text-right tabular-nums font-semibold` | ¥1,999、¥10,000、充值金额、余额 |
| **时间/日期/单号/编码** | 居中或等宽左对齐 | `font-mono text-xs text-muted-foreground` | `2026-11-10 12:00:00`、`ORD-202611...` |
| **行操作按钮列** | **固定右侧 (`right`)** | `text-right` | 查看详情、编辑、删除、更多下拉 |

### 6.3 标准使用范式
```tsx
import { UnifiedTable, type UnifiedColumn } from '@/components/common'

interface MemberItem {
  id: string
  name: string
  balance: number
  status: 'active' | 'frozen'
}

const columns: UnifiedColumn<MemberItem>[] = [
  { header: '姓名', accessorKey: 'name' },
  {
    header: '账户余额',
    align: 'right',
    cell: (row) => <span className="font-mono font-semibold">¥{row.balance.toLocaleString()}</span>,
  },
  {
    header: '状态',
    align: 'center',
    cell: (row) => <Badge variant={row.status === 'active' ? 'default' : 'secondary'}>{row.status}</Badge>,
  },
  {
    header: '操作',
    align: 'right',
    cell: (row) => <Button size="sm" variant="ghost" onClick={() => handleEdit(row)}>编辑</Button>,
  },
]

<UnifiedTable
  title="会员资产列表"
  description="全量尊享会员资产、余额及消费流水管控"
  data={memberList}
  columns={columns}
  searchKey="name"
  searchPlaceholder="搜索会员姓名 / 手机号..."
  filters={[
    {
      key: 'status',
      title: '账户状态',
      options: [
        { label: '正常', value: 'active' },
        { label: '已冻结', value: 'frozen' },
      ],
    },
  ]}
  pagination={{
    currentPage: page,
    totalPages: Math.ceil(total / pageSize),
    totalCount: total,
    pageSize,
    onPageChange: setPage,
    onPageSizeChange: setPageSize,
    pageSizeOptions: [10, 20, 50],
  }}
/>
```

---

## 7. 质量保证与交付门禁 (Quality Gate & Commit Protocol)

1. **类型安全与编译无错**：
   - 任何改动完成后，必须在终端执行 `pnpm build` (`tsc -b && vite build`)。
   - 严禁产生任何 TypeScript 语法错误、未捕获类型警告或路由未同步问题。
2. **Git 提交信息规范 (Conventional Commits)**：
   - 提交前先运行 `git status` 确认工作区变更。
   - 提交信息必须使用中文，格式遵循：
     - `feat: 新增菜单管理四大基础功能模块（用户/菜单/权限/字段）`
     - `fix: 修复多语言货币切换时的精度截断问题`
     - `refactor: 优化菜单树递归展开与半选状态计算逻辑`
     - `style: 适配移动端窄屏下的表格自适应滚动`
3. **环境与运行维护**：
   - 本地开发启动：`pnpm dev`（默认端口 `http://localhost:5173`）。
   - 规范与格式化：`pnpm format`。
