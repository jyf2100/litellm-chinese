# LiteLLM Dashboard 中文汉化设计

- 日期: 2026-06-26
- 状态: 已通过 brainstorming，待出实现计划
- 范围: `ui/litellm-dashboard/`（LiteLLM 管理 UI）

## 背景与目标

LiteLLM 的管理 UI（Next.js 16 + React 18 + antd 5.29 + Tailwind，静态导出）目前完全没有 i18n 基础设施，所有用户可见文案都硬编码在 JSX 里（约 871 个 TSX 文件、约 40 个页面、估计 2000–4000+ 条字符串）。

目标是给 dashboard 做一份中文汉化，供自己/团队作为内部 fork 使用，并能在上游 LiteLLM 更新时低痛苦地合并（rebase）。

## 范围

**纳入范围**
- 全部约 40 个 UI 页面的可见文案翻译为简体中文（zh-CN）
- antd 组件库自带组件的汉化（日期选择器、分页、"暂无数据"等）
- 一份核心领域术语表，保证翻译一致性

**排除范围（暂不做）**
- Python 后端 `detail="..."` 错误消息的翻译。这些串会原样显示在前端 toast 里，本期不做；留待未来在前端加一层"常见后端错误模式 -> 中文"映射时再处理（Phase 4）
- 繁体中文（zh-TW）。只做简体
- 文档站点的翻译

## 已确认的关键决策

| 决策点 | 选择 | 理由 |
|---|---|---|
| 使用场景 | 内部/自用 fork | 灵活可控，定期合并上游 |
| 覆盖范围 | 全部 UI 页面，后端错误暂缓 | 体验一致，工作量适中 |
| 术语处理 | 先定术语表再批量翻译 | 保证一致性，避免返工 |
| i18n 方案 | react-i18next | 业界标准，纯客户端，适配静态导出+混合路由；翻译住独立 JSON，rebase 干净 |

## 技术架构与文件结构

在 `ui/litellm-dashboard/src/i18n/` 下新建：

```
src/i18n/
  config.ts            # i18next 初始化：静态打包的资源、默认语言、fallback
  I18nProvider.tsx     # 'use client' 包裹组件，读 localStorage 语言，套在 app 根部
  glossary.md          # 核心术语对照表（人工维护的唯一基准）
  zh-CN/               # 中文翻译（默认语言）
    common.json        # 共享：Save/Cancel/Delete 等按钮、通用词、通用错误
    leftnav.json       # 左侧导航约 40 个标签
    virtualKeys.json   # 按页面/功能拆分的 namespace
    models.json
    logs.json
    ...                # 每个页面一个 namespace
  en/                  # 镜像同结构，源串与 fallback（也支撑中英切换）
```

**设计要点**

- **翻译静态打包**。项目是 `output: "export"` 静态导出、无服务端，翻译 JSON 通过 `import` 直接打进 bundle，不在运行时 fetch。`config.ts` 静态 import 所有 namespace 注册为 resources。
- **默认中文 + 可切换**。默认 `lng: 'zh-CN'`、`fallbackLng: 'en'`。保留 `en/` 目录并在 navbar 加语言切换下拉，写入 localStorage 并调 `i18n.changeLanguage()`。保留英文目录的好处：① 技术词想看英文时一键切回；② 漏译处显示英文 fallback 而非裸 key。
- **按页面拆 namespace**。rebase 时改页面 X 只动 `zh-CN/<x>.json`，组件文件只剩 `t('key')`，与上游 diff 几乎一致、冲突极少。共享文案（按钮、通用错误）进 `common.json`。
- **antd 白送汉化**。现有 3 处 `ConfigProvider`（`src/app/page.tsx:353`、`src/app/(dashboard)/components/Sidebar2.tsx:429`、`src/components/leftnav.tsx:667`）目前只用于主题，改成 `locale={lang === 'zh-CN' ? zhCN : enUS}`（取自 `antd/locale`），所有 antd 组件即刻汉化，几乎零成本。
- **提取工具 `i18next-parser`**。配 `npm run i18n:scan`，扫描代码里的 `t()` 调用、对比 `en/` 目录，标出新增/删除的 key。每次合并上游后跑一遍，快速发现新英文串。
- **provider 接线**。在根 layout 引入 `I18nProvider`（`'use client'`），其内 `import './i18n/config'` 触发 i18next 初始化，并用 `I18nextProvider` 包裹 children。`useTranslation` 即可在任意 client 组件使用。

## 分阶段策略

工作量太大，按"先打通一条窄纵向切片、再横向铺开"拆分。每个阶段是独立的实现计划（plan）。本 spec 管总体架构 + 阶段划分 + Phase 0 细节。

**Phase 0 - 地基 + 纵向切片（第一个 plan，排雷）**
- 搭好 react-i18next、`I18nProvider`、antd locale、语言切换、`i18next-parser`
- 出术语表草稿（约 30–50 词）给用户确认、锁定，写入 `glossary.md`
- 选 Virtual Keys 页面端到端翻译完作为样板（它已是 App Router 页面，含表格/弹窗/toast/表单，最能验证整条链路）
- 验证提取、namespace、切换、antd 汉化、术语应用全部跑通

**Phase 1 - 全局外壳（每页可见，曝光最高）**
- `leftnav.tsx` 约 40 个导航标签、navbar、用户菜单、`common.json`（共享按钮/通用错误）、登录/引导页

**Phase 2 - 核心页面批次**
- Models + Endpoints、Logs、Usage、Teams、Internal Users、Budgets（Virtual Keys 在 P0 已完成，复用）

**Phase 3 - 剩余页面批次**
- Guardrails、MCP Servers、Agentic（Agents/Workflow Runs/Memory）、Policies、Tools（Search Tools/Vector Stores/Tool Policies）、Observability 余下、Access Control 余下、Developer Tools、Settings 等

**Phase 4（暂缓）- 后端错误映射**
- 前端对常见后端错误模式做映射到中文。本期不做。

## 术语表流程

Phase 0 先出一份草稿，覆盖约 30–50 个核心领域词。候选清单（来自左侧导航 `src/components/leftnav.tsx` 的 `menuGroups`）：

- AI Gateway: Virtual Keys, Playground, Models + Endpoints, Agents, Workflow Runs, Memory, MCP Servers, Skills, Guardrails, Policies, Search Tools, Vector Stores, Tool Policies
- Observability: Usage, Logs, Guardrails Monitor
- Access Control: Teams, Projects, Internal Users, Organizations, Access Groups, Budgets
- Developer Tools: API Reference, AI Hub, Learning Resources, Caching, Prompts, API Playground, Tag Management
- Settings: Router Settings, Logging & Alerts, Admin Settings, Cost Tracking, UI Theme
- 通用: Spend, Budget, Key, Token, Model, Endpoint, Provider

每条给出建议中文译法，棘手的附备选与理由。用户审核、调整、锁定后，所有 namespace 翻译以 `glossary.md` 为唯一基准。

## 翻译生产与 rebase 维护

- 中文翻译由 Claude 按 namespace 起草、用户抽查；`en/` 目录从代码维护、作为源串与 fallback
- 动态值走插值：`t('createdTeam', { name })` -> `"已创建团队 {{name}}"`，不拼字符串
- 合并上游后跑 `npm run i18n:scan`，parser 标出 `en/` 新增/删除的 key，新增 key 补中文即可。组件文件只剩 `t('key')`，上游改动很少与翻译冲突

## 测试（只加真能抓住问题的）

- **目录一致性检查**（单测）。断言 `zh-CN/` 每个 key 都在 `en/` 中存在、且无孤儿 key。漏译或删除时直接红，抓住真实漂移。
- **Playwright 冒烟**（项目已配）。每个阶段加一条轻量断言：以 zh-CN 加载 app，断言某已知翻译串渲染出来。一条/阶段即可，足以抓住"翻译没加载"类回归。
- **不做的测试**。不写"自动抓硬编码英文"的测试，误报太多、不靠谱。现实兜底是 parser 扫描 + 人工抽查。
- **Phase 0 验证方式**。按项目偏好：本地跑 proxy（`localhost:4000`），实际打开 Virtual Keys 页面看中文渲染、点语言切换看效果，而非 mock 脚本。

## 假设

- 只做简体中文（zh-CN）。若将来需要繁体，namespace 结构可直接扩展。
- 默认语言为 zh-CN，但保留英文 fallback 与手动切换。
- 后端错误消息本期保持英文，接受 toast 偶现英文。

## 第一个实现计划覆盖范围（Phase 0）

1. 加依赖 `i18next`、`react-i18next`、`i18next-parser`
2. 建 `src/i18n/config.ts`、`I18nProvider.tsx`、`zh-CN/` + `en/` 目录骨架（`common.json`、`leftnav.json`、`virtualKeys.json`）
3. 在根 layout 接入 provider
4. 改 3 处 `ConfigProvider` 的 `locale`
5. 加 navbar 语言切换下拉 + localStorage 持久化
6. 出 `glossary.md` 草稿，用户确认锁定
7. 把 Virtual Keys 页面所有可见串抽成 key、填中英文、替换为 `t()`
8. 加 `npm run i18n:scan` 脚本与 parser 配置
9. 加目录一致性单测 + 一条 Playwright 冒烟断言
10. 本地 proxy 实测 Virtual Keys 页面中文渲染 + 切换

Phase 1–4 各自后续出独立 plan。
