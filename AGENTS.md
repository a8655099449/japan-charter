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
