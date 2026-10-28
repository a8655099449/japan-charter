# 雅行日本 · 高端包车与定制游数字化管理系统 (Miyabi Japan VIP Charter)

## 工程整体目录架构

本项目采用全栈一体化三端工程结构，统一收拢于项目根目录下：

```text
japan-charter/
├── mobile/                   # 【1. 移动端】Uni-app (Vue3 + TS) H5 (面向客户、会员及司导移动端)
├── pc/                       # 【2. PC 端】React 19 + shadcn/ui 运营中台 (已完成基础底座与菜单管理)
│   ├── src/
│   │   ├── features/
│   │   │   └── menu-management/  # 菜单管理目录 (用户管理 / 菜单管理 / 权限管理 / 字段管理)
│   │   └── routes/_authenticated/
│   │       └── menu-management/
│   └── AGENTS.md             # PC 端专属规范
├── backend/                  # 【3. 后端】NestJS 核心业务服务、API 网关、多币种支付及调度引擎
├── deploy.py                 # 【部署工具】生产环境极速自动化部署 CLI (支持单端/全量/免构建/健康巡检)
├── AGENTS.md                 # 全局 AI 协同开发规范与业务架构字典
└── README.md                 # 项目工程总览
```

---

## 各端定位与状态

| 子目录 | 端标识 | 当前状态 | 核心技术选型 | 线上访问地址 |
| :--- | :--- | :--- | :--- | :--- |
| **`pc/`** | PC 中台 | **已就绪 / 生产运行中** | React 19 + Vite + Tailwind CSS v4 + shadcn/ui + TanStack Router | `https://charter.kkjss.top` |
| **`mobile/`** | 移动端 | **已就绪 / 生产运行中** | Uni-app (Vue3 + TS) 输出 H5 / 小程序 | `https://charter.kkjss.top/m` |
| **`backend/`** | 服务端 | **已就绪 / 生产运行中** | Node.js (NestJS / TypeScript) + PM2 | `https://charter.kkjss.top/api` |

---

## 极速生产部署 (Deployment)

统一使用项目根目录部署脚本 `deploy.py`（彻底杜绝 Windows 管道假死，支持单端秒级部署与多端并发）：

```bash
# 1. 单端按需部署 (推荐日常使用，极速 8~15 秒)
python deploy.py pc          # 仅编译并部署 PC 管理端
python deploy.py mobile      # 仅编译并部署 移动端 H5
python deploy.py backend     # 仅编译并部署 后端 NestJS (平滑热重启 PM2)

# 2. 秒级热推 (跳过本地 build，3~7 秒快速生效)
python deploy.py pc --no-build

# 3. 全量多端并发同步 (~25 秒)
python deploy.py all

# 4. 线上服务与 HTTP 健康巡检
python deploy.py --status
```
