# 雅行日本 · 高端包车系统 (Miyabi Japan VIP Charter)
## 全栈一体化协同规范 (Global AI Guidelines & Three-Tier Architecture)

> **版本**：v1.1.0  
> **根目录**：`d:\projects\japan-charter\`  
> **三端架构**：移动端 (`mobile/`) + PC 管理中台 (`pc/`) + 后端服务 (`backend/`)

---

## 1. 整体工程架构 (Three-Tier Monorepo Structure)

```text
japan-charter/
├── mobile/                   # 1. 移动端 (面向 C 端会员与司导端的 H5 / 小程序)
├── pc/                       # 2. PC 端 (面向总部、车队调度与财务的 React + shadcn/ui 后台)
│   ├── src/
│   │   ├── features/
│   │   │   └── menu-management/  # 菜单管理目录 (用户管理 / 菜单管理 / 权限管理 / 字段管理)
│   │   └── routes/_authenticated/
│   │       └── menu-management/
│   └── AGENTS.md             # PC 端研发细则
├── backend/                  # 3. 后端 (微服务/单体 API 网关、数据库与支付调度中台)
├── AGENTS.md                 # 全局协作规范与业务字典
└── README.md
```

---

## 2. 核心业务全景与数据字典 (Domain Context)

1. **司导与车队 (Drivers & Fleets)**：
   - 绿牌商业资质、普通二种免许、JATA通译导游。
   - 车型：丰田埃尔法 (Alphard VIP)、雷克萨斯 LM500h、丰田世纪 (Century)、海狮 (HiAce)、考斯特 (Coaster)。
2. **行程与订单 (Orders & Itineraries)**：
   - 成田/羽田/关西机场专属接送机、富士山箱根单日定制、京都名胜古都巡游、名门高尔夫专车。
3. **资金与多币种 (Multi-Currency Finance)**：
   - 双币种结算：人民币 (CNY) 与日元 (JPY)。
   - 支付通道：微信跨境支付、支付宝、日本本地 PayPay、企业银行电汇。
4. **基础底座权限 (RBAC & Dictionaries)**：
   - 收拢在 `pc/src/features/menu-management/`（用户管理、菜单管理、权限管理、字段管理）。

---

## 3. 开发协作与提交规范

1. **各端内聚**：
   - 移动端代码统一存放至 `mobile/`。
   - PC 管理端代码统一存放至 `pc/`。
   - 后端服务代码统一存放至 `backend/`。
2. **提交格式**：
   - 必须使用中文 Conventional Commits，如 `feat(pc): ...`, `feat(mobile): ...`, `feat(backend): ...`。
3. **编译门禁**：
   - 每次提交或修改前，对应端必须通过本地类型校验与打包构建（如 PC 端执行 `pnpm build`）。

---

## 4. 权限中枢与系统菜单规范 (RBAC & Menu System Rules)

### 4.1 菜单类型与按钮类型强制约束 (双端限制)
系统菜单数据模型中严格区分 **「菜单类型 (Menu)」** 与 **「按钮类型 (Button)」**，并在**前端表单交互**与**后端接口校验**两端执行双重强约束：

| 约束维度 | 菜单类型 (`type: 'menu'`) | 按钮类型 (`type: 'button'`) |
| :--- | :--- | :--- |
| **路由地址 (`path`)** | **必须配置**，以 `/` 开头（如 `/menu-management/users`） | **绝对禁止配置**，接口若接收到 `path` 必须拒绝拦截报错 |
| **侧边栏导航** | **正常渲染展示**，点击切换对应页面组件 | **绝对禁止在侧边栏显示**，侧边栏渲染时必须过滤剔除 |
| **权限标识 (`permission`)** | 可选（通常代表页面级别的整体访问权） | **必填**（如 `users:create`、`users:delete`），作为细粒度控制键 |
| **父子归属关系** | 可作为顶级目录或次级页面 | **必须指定有效父级菜单 (`parentId`)**，不可为顶级孤儿节点 |
| **UI 交互表现** | 呈现页面、路由高亮、面包屑导航 | 映射为页面内的具体按钮/操作项，用于显隐和禁用鉴权 |

### 4.2 用户与角色单选绑定规范
1. **角色管理 (RBAC)**：
   - 角色作为权限载体，直接关联菜单权限树（包含勾选的菜单节点与按钮级权限标识）。
2. **用户关联角色 (单选强制)**：
   - 每个用户账号**只能单选且仅归属于一个系统角色**（禁止多角色交叉重叠，确保职责清晰、数据隔离权限明确）。
   - 核心字段必含：账号 (`username`)、姓名 (`name`)、密码 (`password`，高复杂度强密码)、单选角色 (`role`)、启用/禁用状态 (`status`)。
3. **初始超级管理员账号 (`root`) 规范**：
   - 系统仅允许且只预置唯一初始超管账号：`root`（配合高复杂度强密码）。
   - **root 免鉴权直通机制**：`root` 账号无须显式分配角色权限，在前端与接口层默认拥有所有菜单、页面及按钮级全部最高操作权限。
   - 除 `root` 外，所有后续账号均由管理员在系统中自建，无默认测试数据。

### 4.3 动态侧边栏机制 (Dynamic Server-Driven Sidebar)
- PC 端的左侧侧边栏导航**禁止使用前端本地静态死数据**，必须在进入系统后**默认从服务端接口动态加载**。
- 加载服务端菜单树时：
  - 自动递归剔除所有 `type === 'button'` 的操作节点；
  - 根据当前登录用户的角色权限动态展示可访问的菜单项（若为 `root` 用户则加载全量系统菜单）。

---

## 5. 极速工程化部署规范与 CI/CD 标准 (Production Deployment Guidelines)

### 5.1 部署核心铁律 (Red Lines)
1. **禁止随意编写非标准临时部署脚本**：
   - 严禁任何开发者或 AI Agent 在本地 scratch 或临时目录随意编写裸调用 `ssh`/`scp` 的命令；
   - Windows 环境下 OpenSSH (`ssh.exe`) 在管道重定向时极易因缺少 `-n` 与 `stdin=DEVNULL` 导致永久死锁假死；所有部署动作必须统一调用根目录标准工具 `deploy.py`。
2. **坚持按需独立部署原则 (On-Demand Deployment)**：
   - 严禁在仅修改单端时盲目执行全量三端重新构建；
   - 仅改动 PC 端业务时，必须且只执行 `python deploy.py pc`；
   - 仅改动移动端业务时，必须且只执行 `python deploy.py mobile`；
   - 仅改动后端接口时，必须且只执行 `python deploy.py backend`。
3. **静态资源无重载原则 (Zero-Reload for Static Assets)**：
   - PC 端与移动端编译产物为静态 HTML/JS/CSS，解压覆盖后 Nginx 会自动读取最新文件；
   - 严禁在无 Nginx 配置变更的前提下无脑执行 `sudo nginx -t && systemctl reload nginx`；仅后端 NestJS 代码更新时触发 `pm2 reload`。

### 5.2 官方标准部署指令清单

统一入口位于项目根目录：`d:\projects\japan-charter\deploy.py`。

| 场景需求 | 推荐执行命令 | 耗时预估 | 内部动作流 |
| :--- | :--- | :--- | :--- |
| **PC 管理中台发布** | `python deploy.py pc` | **~10-15s** | 本地 `pnpm build` ➔ 打包 tar.gz ➔ SCP 上传 ➔ 远端解压到 `/var/www/japan-charter` ➔ HTTP 探针 |
| **移动端 H5 发布** | `python deploy.py mobile` | **~15s** | 本地 `pnpm build:h5` ➔ 打包 tar.gz ➔ SCP 上传 ➔ 远端解压到 `/var/www/japan-charter/m` ➔ HTTP 探针 |
| **后端 API 服务发布** | `python deploy.py backend` | **~8s** | 本地 `pnpm build` ➔ 打包 tar.gz ➔ SCP 上传 ➔ 远端解压 ➔ `pm2 reload japan-charter-api --update-env` ➔ HTTP 探针 |
| **全量三端同步发布** | `python deploy.py all` | **~25-30s** | 启动 3 线程并发：并行打包构建 ➔ 并行传输 ➔ 远端并行解压与服务热重启 |
| **产物秒级热推 (免构建)** | `python deploy.py <target> --no-build` | **~3-7s** | 跳过本地 build 编译阶段，直接将当前各端现有 `dist` 产物推送覆盖并生效 |
| **线上环境健康巡检** | `python deploy.py --status` (或 `-s`) | **~2s** | 自动查询服务器负载、PM2 进程树状态，并对 PC、H5、API 三端线上域名发起 HTTP 探测 |

### 5.3 线上拓扑与静态路径映射规范

| 端标识 | 代码本地路径 | 服务器远端绝对路径 | 线上访问域名/路径 | 进程/服务管理 |
| :--- | :--- | :--- | :--- | :--- |
| **PC 管理端** | `pc/dist` | `/var/www/japan-charter` | `https://charter.kkjss.top` | Nginx 静态托管 |
| **移动端 H5** | `mobile/dist/build/h5` | `/var/www/japan-charter/m` | `https://charter.kkjss.top/m` | Nginx 静态托管 |
| **后端 API** | `backend/dist` | `/var/www/japan-charter-api/dist` | `https://charter.kkjss.top/api` | PM2 托管 (`japan-charter-api`) |

- **服务器连接信息**：`ubuntu@124.222.72.106`
- **认证密钥**：`~/.ssh/daily_worklog_server`

---

## 6. 全站 UI 视觉与图标设计规范 (UI & Linear Icon Rules)

### 6.1 强制全站线性图标标准 (Zero Emoji Policy)
1. **严禁在 UI 界面中滥用系统 Emoji**：
   - 移动端（H5 / 小程序）与 PC 管理后台中，**严禁使用操作系统彩色/3D Emoji 字符**（例如 💬、📞、🚗、⭐、🔒 等）充当页面功能按钮、信息卡片或导航菜单的图标。
   - Emoji 在 iOS、Android、Windows 各平台的字形与渲染色彩极不统一（容易出现高饱和度、卡通立体大泡泡感），破坏雅行日本高端奢华极简的设计调性。
2. **统一使用标准单色线性矢量图标 (Linear / Outline Icons)**：
   - 所有功能图标统一采用标准线性矢量 SVG（推荐规范：`stroke="currentColor"`、`fill="none"`、`stroke-width="1.8"`、`stroke-linecap="round"`、`stroke-linejoin="round"`）。
   - 图标尺寸层级：
     - 金刚区/快捷操作卡片：`20px` ~ `24px`，外层包裹浅灰低饱和底色圆角容器；
     - 导航栏/工具条：`16px` ~ `18px`；
     - 行内微标/提示标：`14px` ~ `16px`。
   - 颜色严格遵循黑白灰及低饱和黑金配色体系，随容器文字颜色自动继承。

---

## 7. PC 端统一数据表格开发规范 (Unified Table Standard)

1. **唯一官方表格组件**：
   - PC 管理端（`pc/`）全站严禁散落手写底层 HTML `<table>` 或 shadcn `<Table>`、`<TableHeader>`、`<TableRow>`。
   - 所有中台业务页面（商品列表、财务账单、营销配置、会员管理等）及弹窗内列表，**一律强制统一使用 `@/components/common` 中的 `UnifiedTable`**。
2. **三合一标准化能力**：
   - 自动包含：**复合搜索栏 (`searchKey`) + 多维下拉过滤 (`filters`) + 批量与自定义操作栏 (`toolbarActions`/`toolbarCustom`) + 标准空状态 (`EmptyState`) + 全受控带多档位切换分页器 (`pagination` with `pageSizeOptions: [10, 20, 50]`)**。
3. **排版对齐红线 (Alignment Rules)**：
   - 基础文本/主标题：**左对齐**；
   - 状态/审核/标签/徽章：**居中对齐**；
   - 金额/资产/价格/百分比：**强制右对齐 (`align: 'right'`) + 等宽数字 (`font-mono text-right tabular-nums`)**；
   - 行操作列：**固定在最右列 (`align: 'right'`)**。
4. **开发范式参考**：
   - 详见 `pc/src/components/common/unified-table/README.md` 与 `pc/AGENTS.md` 第 6 节。




