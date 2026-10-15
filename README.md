# 雅行日本 · 高端包车与定制游数字化管理系统 (Miyabi Japan VIP Charter)

## 工程整体目录架构

本项目采用全栈一体化三端工程结构，统一收拢于项目根目录下：

```text
japan-charter/
├── mobile/                   # 【1. 移动端】H5 / 微信小程序 (面向客户、会员及司导移动端)
├── pc/                       # 【2. PC 端】React 19 + shadcn/ui 运营中台 (已完成基础底座与菜单管理)
│   ├── src/
│   │   ├── features/
│   │   │   └── menu-management/  # 菜单管理目录 (用户管理 / 菜单管理 / 权限管理 / 字段管理)
│   │   └── routes/_authenticated/
│   │       └── menu-management/
│   └── AGENTS.md             # PC 端专属规范
├── backend/                  # 【3. 后端】核心业务服务、API 网关、多币种支付及调度引擎
├── AGENTS.md                 # 全局 AI 协同开发规范与业务架构字典
└── README.md                 # 项目工程总览
```

---

## 各端定位与状态

| 子目录 | 端标识 | 当前状态 | 核心技术选型建议 |
| :--- | :--- | :--- | :--- |
| **`pc/`** | PC 中台 | **已就绪** (构建无错) | React 19 + Vite + Tailwind CSS v4 + shadcn/ui + TanStack Router/Table |
| **`mobile/`** | 移动端 | **待初始化** | Uni-app (Vue3 + TS) 一套代码同时输出微信小程序与 H5，或 Taro (React) / React H5 |
| **`backend/`** | 服务端 | **待初始化** | Node.js (NestJS / TypeScript) 或 Java (Spring Boot) + MySQL / Redis |
