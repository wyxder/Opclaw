<div align="center">

# 🚀 企智搭 · 数字伙伴平台（QiZhiDa PartnerPlatform）

**企业级「数字伙伴」编排与治理控制台 —— 把大模型、企业知识、技能/工具与工作流，装配为可上岗、可托付、可审计的岗位数字伙伴。**

</div>

---

## 📋 项目简介

**企智搭（QIZHIDA）· 数字伙伴平台** 是一个面向企业组织的 **AI Agent 编排与治理控制面（Control Plane）**。它以「谁在岗、能否托付、如何协同」为中心，将 **大模型 / 企业知识（RAG）/ 技能 / MCP 工具 / 工作流** 装配成 **岗位级数字伙伴（Digital Partner）**，在零信任边界内完成客服、SRE、运维、合规、研发等重复性工作，并把每一次协同留痕为可审计证据。

> 🎯 与「模型广场 / Prompt 玩具 / 裸跑 Agent 控制台」不同：平台以 **岗位（而非个人）** 为单位定义职责、边界、版本与证据；能力统一由 **五中心** 治理，伙伴 **只引用已发布版本**。

**技术栈徽章（一行速览）**

![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.3-646CFF?logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-FF4154?logo=reactquery&logoColor=white)
![Go](https://img.shields.io/badge/Go-1.25-00ADD8?logo=go&logoColor=white)
![Connect RPC](https://img.shields.io/badge/Connect--RPC-1.17-7C3AED?logo=protobuf&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)
![Temporal](https://img.shields.io/badge/Temporal-1.32-000000?logo=temporal&logoColor=white)
![Python](https://img.shields.io/badge/Python-FastAPI-3776AB?logo=fastapi&logoColor=white)
![pgvector](https://img.shields.io/badge/pgvector-0.7-336791?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-AGPL--3.0-blue?logo=opensourceinitiative&logoColor=white)

---

## 🛠️ 技术栈

平台遵循 **「双栈分工」** 原则：**Go 控制面** 管身份、策略、审计、编排与资源调度；**Python 执行面** 管 Agent 推理、RAG 检索与技能沙箱；**网关统一入口**，浏览器只认 `:8089`。

### 🎨 前端（控制台）

| 分类 | 技术 / 版本 | 职责 |
|------|------------|------|
| 框架 | **React 18.3** + **TypeScript 5.5** | 组件化控制台，强类型契约 |
| 构建 | **Vite 5.3** + pnpm 11 Workspace | 极速 HMR、多包工作区 |
| 状态 / 数据 | **TanStack Query 5** · **Zustand 4.5** | 服务端缓存与全局状态 |
| 路由 | **React Router 6.24** | 模块化路由与角色导航 |
| 可视化 | **React Flow 11** · **Recharts 2.12** | 工作流画布、KPI/成本图表 |
| UI / 样式 | **Tailwind CSS 3.4** · lucide-react · shadcn/ui 风格 | 统一设计语言与图标 |
| 内容渲染 | **markdown-it 15**（脚注 / 任务列表插件） | 协作答复全量 Markdown |
| 网络 | **Axios 1.7** | 同源 `/api` 代理到网关 |
| 质量 | **Vitest 2.1** · Testing Library · jsdom | 单元与组件测试 |
| 子包 | `@qzda/web-{api,types,ui,utils,hooks}` | 类型 / API / 组件复用 |

### ⚙️ 后端（控制面 · Go 单进程 monolith）

| 分类 | 技术 / 版本 | 职责 |
|------|------------|------|
| 语言 | **Go 1.25** | 高性能控制面单进程 |
| RPC / IDL | **Connect-RPC 1.17** + **Protobuf 1.35** | 契约化 API 与代码生成 |
| 数据库 | **PostgreSQL 16** + **pgx/v5 5.7** | 平台 / 策略 / 审计持久化 |
| 缓存 | **Redis 7**（go-redis v9.7） | 会话、限流、幂等 |
| 事件 | **Kafka**（segmentio/kafka-go 0.4） | 审计 / 协作事件流（可选） |
| 工作流 | **Temporal SDK 1.32** | 确定性流程编排（可选内嵌 worker） |
| 嵌入式存储 | modernc.org/sqlite | 轻量本地存储 / 测试 |
| 部署单元 | `qzda-app`（:8100，sys + collab + cap + workflow 合一） | 控制面唯一入口 |

### 🤖 AI 服务（执行面 · Python）

| 服务 | 技术栈 | 端口 | 职责 |
|------|--------|------|------|
| **qzda-agent-runtime** | Python **FastAPI** + uvicorn | `8091` | Agent 运行时 sidecar；`/v1/invoke`、`/v1/run`（SSE LoopEvent） |
| **qzda-rag** | Python **FastAPI** + **pgvector** / vector-memory | `8092` | 仅发布态检索；`/v1/retrieve`、`/v1/sync`、`/v1/ingest` |
| **qzda-sandbox** | Python **FastAPI** + **gVisor(runsc)** + seccomp/cgroup | `8093` | 技能 / MCP 执行沙箱；`/v1/execute`、`/v1/artifacts/{name}`（必须独立部署） |
| **qzda-gateway** | Python stdlib `ThreadingHTTPServer` | `8089` | 统一入口反向代理 + SSE 流式桥接（无 Envoy / mTLS 中间件） |
| 模型接入 | OpenAI-compatible Provider | — | `qzda-local-llm`（:8180）本地兜底推理 |
| 基础设施 | **PostgreSQL 16（pgvector）** · **Redis 7** | `5432` / `6379` | 数据与缓存 |
| 可观测 | Prometheus `/metrics`（含 `service` label） | — | 各服务默认暴露 |

---

## 📁 目录结构

```text
QiZhiDaPartnerPlatform/
├── README.md / README1.md          # 项目说明主文档
├── CHANGELOG.md                    # 破坏性变更与品牌迁移记录
├── Makefile                        # 一键起栈 / 测试 / 构建
├── .github/workflows/              # backend-contract CI（test + 契约）
│
├── frontend/                       # 🎨 pnpm Workspace 控制台
│   ├── package.json                # workspace 根（pnpm 11 / Node ≥20）
│   ├── pnpm-workspace.yaml
│   ├── packages/                   # 共享子包
│   │   ├── api/                    # HTTP / SSE 客户端
│   │   ├── types/                  # 跨端类型契约
│   │   ├── ui/                     # 基础 UI 组件
│   │   ├── utils/                  # 工具函数
│   │   └── hooks/                  # 通用 hooks
│   └── web/                        # React 18 + Vite 应用（:8010）
│       ├── index.html
│       └── src/
│           ├── auth/               # 登录 / 鉴权 / 路由守卫
│           ├── components/         # brand · shared 通用组件
│           ├── features/           # 业务模块（按 M01–M16 划分）
│           │   ├── channels/       # M11 消息渠道
│           │   ├── copilot/        # M02/M16 专家协作 · 深度编排
│           │   ├── dashboard/      # M01 运营总览
│           │   ├── knowledge/      # M08 知识中心
│           │   ├── memory/         # M10 记忆中心
│           │   ├── models/         # M07 模型服务
│           │   ├── onboarding/     # 冷启动引导
│           │   ├── partners/       # M05 数字伙伴
│           │   ├── role-nav/       # 角色可见性导航
│           │   ├── settings/       # M12 平台设置
│           │   ├── skills/         # M09 技能中心
│           │   ├── tasks/          # M03 任务中心
│           │   └── workflows/      # M06 工作流程
│           ├── pages/              # 独立页面（审计 / 治理 / 工作区 / 零信任）
│           ├── hooks/              # useChat 等业务 hooks
│           ├── stores/             # Zustand 全局状态
│           ├── i18n/  layouts/  lib/  services/  styles/  types/
│
├── backend/                        # ⚙️ Go 控制面 + Python 执行面
│   ├── go.mod                      # module github.com/qizhida-partner-platform/backend
│   ├── Makefile                    # run / build / test / smoke / compose
│   ├── README.md                   # 后端命令与架构说明
│   ├── cmd/
│   │   ├── qzda-app/               # monolith 主入口（sys + collab + cap + workflow）
│   │   ├── qzda-local-llm/         # 本地 OpenAI-compatible 推理兜底
│   │   ├── qzda-account/           # 账号管理（PBKDF2-SHA256）
│   │   ├── sign-skill/  sign-skill-pack/  verify-skill/   # 技能签名与门禁
│   ├── builtin/                    # 🎁 冷启动「办公开箱」出厂资产
│   │   ├── knowledge/office/       # 10 包知识：kp.{hr,admin,sales,market}.*
│   │   ├── scenarios/office/       # 知识·技能·流程三联场景
│   │   └── workflows/              # wf.office.* + 部门 Certified（21 个流程）
│   ├── internal/                   # 领域实现
│   │   ├── apprun/  server/        # 启动装配 · 路由与 handler（六边形迁包中）
│   │   ├── auth/  policy/  audit/  # 身份 · 零信任策略 · 审计
│   │   ├── partners/  tasks/       # 数字伙伴 · 任务中心
│   │   ├── copilot/                # M02/M16 协作与深度编排（ReAct / 工具 / SSE / 轨迹）
│   │   ├── modelprov/  knowledge/  skills/  memory/  channel/
│   │   │                           # 五中心：模型 · 知识 · 技能 · 记忆 · 渠道
│   │   ├── workflows/  qzdaworkflow/  # 确定性流程 · Temporal
│   │   ├── feishu/  wecom/  dingtalk/  weixin/   # 渠道适配
│   │   ├── store/  vault/  secretbox/  metrics/  runtimeenv/
│   │   └── selfimproving/  heartbeat/  operations/  pmsop/  agentos/
│   ├── services/                   # 部署单元（Python sidecar）
│   │   ├── qzda-gateway/           # :8089 入口代理
│   │   ├── qzda-agent-runtime/     # :8091 Agent 运行时
│   │   ├── qzda-rag/               # :8092 RAG（pgvector）
│   │   └── qzda-sandbox/           # :8093 技能沙箱（gVisor）
│   ├── api/                        # routes.md · models-contract.md · proto/
│   ├── deploy/                     # compose.yml · migrations/ · topology-split.md
│   ├── infra/                      # postgres · redis
│   ├── pkg/                        # contract · errors · response
│   └── gen/qzda/                   # Protobuf 生成代码
│
├── docs/                           # 📚 文档中心
│   ├── README.md                   # 模块文档索引
│   ├── M01-运营总览.md … M16-深度智能体编排.md
│   ├── 附录A-跨模块底座.md
│   ├── 附录B-运行模式与本地起停.md
│   └── images/{brand,icons,product}/   # 品牌与产品截图资产
│
└── scripts/
    └── dev-stack/                  # ensure-docker-postgres · run-stack · restart-stack · pgvector-bootstrap
```

---

## ⚡ 核心功能模块与工作流程

### 🧭 导航信息架构（按用户工作顺序）

```text
运营总览                                              ← 度量入口
协作：专家协作 → 任务中心                              ← 人机处置
编排：数字伙伴 → 工作流程                              ← 岗位与确定性路径
能力：模型 → 知识 → 技能 → 记忆 → 渠道                 ← 已发布资产供给
账号：工作区 · 平台设置
        └─ 访问控制 · 持续验证 · 审计中心              ← 信任治理
```

### 🧩 十六个一级模块（M01–M16）

| ID | 模块 | 路由 | 分组 | 一句话 |
|----|------|------|------|--------|
| **M01** | 运营总览 | `/home` | 运营 | live-aggregate KPI、需关注、团队动态、成本卡片 |
| **M02** | 专家协作 | `/copilot` | 协作 | 与在岗伙伴流式会话；研判 / 执行 / 审核 / 交接 |
| **M03** | 任务中心 | `/tasks` | 协作 | 任务生命周期、复核、SLA 与计划任务 |
| **M04** | 工作区 | `/workspaces` | 账号 | 业务域硬隔离、环境与配额 |
| **M05** | 数字伙伴 | `/partners` | 编排 | 岗位装配与上岗（含出厂 `de-office`） |
| **M06** | 工作流程 | `/workflows` | 编排 | 办公开箱 / 部门 / 个人模板；画布编排与发布 |
| **M07** | 模型服务 | `/models` | 能力 | 供应商接入、路由发布 / 回滚、治理演练 |
| **M08** | 知识中心 | `/knowledge` | 能力 | 资产加工、检索 / 图谱、知识包（10 包办公开箱） |
| **M09** | 技能中心 | `/skills` | 能力 | 启用清单、技能商店、MCP、岗位包、流程技能 |
| **M10** | 记忆中心 | `/memory` | 能力 | 短时 / 工作 / 长期三层记忆、晋升候选 |
| **M11** | 消息渠道 | `/channels` | 能力 | 飞书 / 钉钉 / 企微 / 个人微信接入与投递 |
| **M12** | 平台设置 | `/settings` | 账号 | 组织壳与运营设置 |
| **M13** | 访问控制 | settings / 独立 | 治理 | RBAC、发布审批、SoD 职责分离 |
| **M14** | 持续验证 | settings / 独立 | 治理 | 零信任策略、临时授权、运行时决策 |
| **M15** | 审计中心 | settings / 独立 | 治理 | 只读追溯、脱敏导出、证据回写 |
| **M16** | 深度智能体编排 | 复用 `/copilot` | 编排 | 结构化工具调用、上下文工程、挂起续跑、轨迹评估 |

### 🔁 核心业务闭环

```text
能力接入（五中心 + 办公开箱预置）
      ↓ 发布版本
装配上岗（数字伙伴绑定已发布版本，审核后上架）
      ↓
受控协同（专家协作 / 任务 / 流程；高风险走人工审核）
      ↓
复盘治理（运营总览度量 ROI，审计中心留证，记忆回流）
```

### 🏗️ 模块交互（能力供给 → 编排 → 协作 → 治理）

```mermaid
flowchart TB
  subgraph Supply["五中心 · 能力供给"]
    M07[模型服务] & M08[知识中心] & M09[技能中心] & M10[记忆中心] & M11[消息渠道]
  end
  subgraph Orch["编排"]
    M05[数字伙伴<br/>含 de-office] & M06[工作流程<br/>办公开箱 / 个人模板]
  end
  subgraph Collab["协作"]
    M02[专家协作] & M03[任务中心]
  end
  subgraph Gov["治理与度量"]
    M13[访问控制] & M14[持续验证] & M15[审计中心] & M01[运营总览] & M04[工作区] & M12[平台设置]
  end

  Supply -->|"已发布版本引用"| M05
  M06 -->|"发布为流程技能"| M09
  M05 -->|"上岗后选用"| M02
  M05 --> M06
  M02 -->|"任务化 / SLA"| M03
  Collab & M06 -->|"高风险门禁"| M13 & M14
  Collab & M06 -->|"证据回写"| M15
  Collab & M05 -->|"live-aggregate"| M01
  M04 -.->|"x-workspace-id 作用域"| M05 & M02 & M08
  M12 --> M13 & M14 & M15
```

### 🧠 M16 深度智能体编排（能力亮点）

| 能力 | 解决什么问题 |
|------|-------------|
| **能力契约** | 工具参数执行前校验，配置期拦截拼写错误；详情页可见 |
| **原生 `tool_use`** | 模型直接返回结构化调用，不再正则抠文本；provider 不支持时透明降级 |
| **轮内并行** | 一轮多工具并发执行（治理闸不变，只提吞吐） |
| **上下文工程** | 会话压缩、大结果卸载到 `agent_artifacts`、提示缓存 `cache_control` |
| **待办状态机** | `todo_write` 回注下一轮 prompt，按 id 迁移状态 |
| **子伙伴派生** | 白名单 + 深度封顶 1 的上下文隔离子伙伴 |
| **人机共岗续跑** | 审批通过后同一 run 继续执行，前端「继续执行」接通 |
| **轨迹评估** | 基于真实运行轨迹打分与回归断言，不写死分数 |

### 🎁 办公开箱（冷启动即用）

| 资产 | 内容 |
|------|------|
| **知识** | 10 包：`kp.hr.{handbook,attendance,compensation}` / `kp.admin.{meeting,travel,office_doc,it_selfservice}` / `kp.sales.{pipeline,quotation}` / `kp.market.content` |
| **技能** | 岗位包 `office` 对各工作区 `autoInstall`；通用包 `general` 含 docx/pdf/pptx 等 |
| **流程** | 11 个 `wf.office.*` + 9 个部门 Certified + 1 个高级库；`factoryDefaults` 默认内置 |
| **场景** | `sc.office.*` 知识 × 技能 × 流程三联（制度问答、会议纪要、周报、文档审阅…） |
| **伙伴** | 出厂办公助手 `de-office` |

---

## ⚙️ 部署指南

### 📦 环境要求

| 依赖 | 版本 / 说明 |
|------|------------|
| **Docker / Colima** | **唯一**提供 PG / Redis；禁止 Homebrew Postgres 抢占 `5432` |
| **Go** | 1.25+（可用 `backend/.tools`） |
| **Node** | 20+ |
| **pnpm** | 11+ |
| **Python** | 3.11+（执行面 sidecar 按需） |
| **macOS（可选）** | LaunchAgent 常驻起停 |

### 🔌 端口规划

| 服务 | 端口 | 说明 |
|------|------|------|
| **qzda-gateway** | **8089** | 统一 API 入口，`/healthz` 健康检查 |
| **qzda-app** | **8100** | monolith 控制面 |
| **qzda-sandbox** | **8093** | 技能沙箱（必须独立） |
| **qzda-agent-runtime** | 8091 | Agent 运行时（按需） |
| **qzda-rag** | 8092 | RAG 检索（按需） |
| Vite | 8010 | 前端开发态 |
| PostgreSQL | 5432 | 数据（Docker only） |
| Redis | 6379 | 缓存 |

### 🚀 方式一：Compose（首次推荐）

```bash
# 1) 确保 Docker Postgres 16（勿用 Homebrew 占 5432）
bash scripts/dev-stack/ensure-docker-postgres.sh

# 2) 起 Docker PG + Redis
cd backend && make compose-up

# 3) 起宿主机控制面 :8100（或仓库根 make run-app 一键起全栈）
make run-app

# 4) 健康检查（经网关）
curl -sS http://127.0.0.1:8089/healthz
```

### 🖥️ 方式二：LaunchAgent（日常改代码）

```bash
# 仓库根一键起全栈（gateway :8089 + app :8100 + sandbox + Vite :8010）
make run-app

# 改 Go 代码后必须重编并重启
cd backend && make build
launchctl kickstart -k "gui/$(id -u)/com.qizhida.dev-stack"
```

> 栈读 `backend/bin/qzda-*`；默认 `QZDA_STACK=monolith`、`QZDA_MODE=dev`。脚本见 `scripts/dev-stack/run-stack.sh`。

### 🎨 前端启动与登录

```bash
cd frontend && pnpm install
pnpm --filter web dev          # http://127.0.0.1:8010
```

```env
# frontend/web/.env.local
VITE_API_MODE=api      # api | demo（demo 动态加载 mock）
VITE_API_BASE=         # 空则走 Vite 同源代理 → :8089
```

| 邮箱前缀 | 角色 | 权限 |
|---------|------|------|
| `admin@` | admin | 全量写；上架 / 上岗可自批 |
| `audit@` | auditor | 治理 / 审计只读 |
| 其他 | user | 协作与任务；写操作须管理员审批 |

> `dev` 允许 `mock-*-token` 与 `x-mock-*` 身份头；`pro` 禁止，登录签发真实 JWT。业务按 `x-workspace-id` 硬隔离。

### ✅ 验收与测试

```bash
# 验收清单：de-office 可见 / 流程模板默认办公通用 / 知识包 published / 办公助手可对话
cd frontend && pnpm --filter web typecheck && pnpm --filter web test
cd backend && make test && make smoke
```

| 常见现象 | 处理 |
|---------|------|
| 前端像 Mock | 设 `VITE_API_MODE=api`，代理指向 `:8089` |
| Go 改了不生效 | 未 `make build` 写入 `bin/` 或未重启栈 |
| 办公模板 / 知识包缺失 | `make build` 并重启，确认 `EnsureBuiltin*` |
| `E_IDENTITY_MOCK_FORBIDDEN` | 使用真实登录；mock 身份仅 dev 可用 |
| `healthz` 失败 | 先起 PG / Redis 与 gateway |

---

## 📦 API 接口

**统一约定**：响应信封 `{ ok: true, data }` / `{ ok: false, error: { code, message } }`；认证 `Authorization: Bearer <token>`；工作区 `x-workspace-id`；所有流量经网关 `:8089` 转发至 `qzda-app:8100`。

### 🔐 认证与地基

| 方法 | 路径 | 说明 |
|------|------|------|
| `POST` | `/api/auth/login` | 登录，签发 JWT（pro 校验真实账号） |
| `GET/POST` | `/api/workspaces` | 工作区列表 / 创建（硬隔离作用域） |
| `GET` | `/api/workspaces/:id/{members,quota,…}` | 成员与配额 |

### 🧩 编排与协作

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET/POST` | `/api/partners` | 数字伙伴列表 / 创建 |
| `GET` | `/api/partners/overview` | 伙伴总览 |
| `POST` | `/api/partners/:id/{lifecycle,release,evaluate,configuration}` | 生命周期、发布、评测、装配 |
| `GET/POST` | `/api/tasks` · `/:id/transition` · `/:id/comments` | 任务中心与流转 |
| `GET/POST` | `/api/scheduled-tasks` · `/:id/{pause,resume,run,runs}` | 计划任务 |
| `GET/POST` | `/api/sessions` · `/api/conversations` · `/:id/stream` | 会话与流式回合 |
| `POST` | `/api/copilot/conversations` · `/:id/messages` · `/:id/stream` | Copilot SSE（`stage/route/plan/tool/delta/done`） |
| `GET/POST` | `/api/copilot/conversations/:id/messages/:mid/variants` · `/branch-active` | 多分支变体枚举与切换 |
| `POST` | `/api/sessions/bulk-archive` · `bulk-export` · `DELETE /api/sessions/bulk` | 批量归档 / 导出 / 硬删 |
| `POST` | `/api/actions/:id/{approve,execute}` | 双签审批与受控执行 |

### 🧠 五中心能力

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET/POST` | `/api/model-providers` | 模型供应商接入 |
| `POST` | `/api/model-providers/{discover-models,test-connection}` · `/:id/{test,disable}` | 拉取模型、探活、启停 |
| `GET/POST` | `/api/model-routing/policies` · `/:id/{validate,publish,rollback}` · `/versions` | 路由策略发布 / 回滚 |
| `POST` | `/api/model-routing/failover-tests` | 故障切换演练 |
| `GET` | `/api/model-governance/overview` · `/api/model-audit` | 模型治理与审计 |
| `GET` | `/api/knowledge/{docs,packages,sources,governance,…}` | 知识资产与知识包 |
| `GET` | `/api/skills` · `/api/skills/catalog` · `/api/skills/packs` · `/governance/overview` | 技能清单 / 商店 / 岗位包 |
| `POST` | `/api/skills/apply-pack/:id` | 安装岗位包（heavy-optin 须审批） |
| `GET/POST` | `/api/workflows` · `/:id/{draft,publish,run,versions}` | 工作流画布、发布、运行 |
| `GET/POST` | `/api/memory/*`（overview / records / candidates / refinement / policy / audit） | 三层记忆治理 |
| `GET/POST` | `/api/evolve/candidates` · `/:id/{approve,reject}` · `/api/evolve/dream/run` | 自进化候选与压缩 |

### 📡 消息渠道

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET/POST` | `/api/channel-control/deployments` · `policies` | 渠道部署与策略 |
| `GET` | `/api/channel-control/{overview,dead-letters,audit,inbound}` | 投递总览 / 死信 / 审计 / 入站 |
| `POST` | `/api/channel/feishu/events/:deploymentId` | 飞书事件（challenge / 验签） |
| `GET/POST` | `/api/channel/wecom/events/:deploymentId` | 企微 URL 验证 / 加解密入站 |
| `POST` | `/api/channel/dingtalk/events/:deploymentId` | 钉钉机器人回调验签 |

### 🛡️ 治理与运营

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/access/governance` | 访问控制治理视图 |
| `GET/PATCH` | `/api/zero-trust/*` | 零信任策略与运行时决策 |
| `POST` | `/api/zero-trust/evaluate` | 决策评估（allow / mask / approval / deny） |
| `GET` | `/api/audit-center` | 审计只读追溯 |
| `GET` | `/api/operations/overview` · `/api/home/kpis` | live-aggregate 运营聚合 |
| `GET` | `/metrics` | Prometheus 指标 |

### 🔌 执行面内部接口

| 服务 | 方法 | 路径 | 说明 |
|------|------|------|------|
| qzda-rag | `POST` | `/v1/retrieve` · `/v1/sync` · `/v1/ingest` | 语义检索 / 重建索引 / 增量入库 |
| qzda-agent-runtime | `POST` | `/v1/invoke` · `/v1/run` | 单次补全 / SSE LoopEvent |
| qzda-sandbox | `POST` | `/v1/execute` | RunToken 鉴权后执行技能 / 生成制品 |
| qzda-sandbox | `GET` | `/v1/artifacts/{name}` | 拉取 Office / PDF 制品 |

> 完整路由契约见 `backend/api/routes.md`；模型字段级契约见 `backend/api/models-contract.md`。

---

## 💡 总结与展望

企智搭将「AI 能力」从 **一次性对话** 升级为 **可托付的岗位化生产力**：通过 **五中心能力供给 + 数字伙伴编排 + 受控协作 + 零信任治理 + 审计留痕**，把大模型真正嵌入企业日常流程，并以「办公开箱」显著降低冷启动成本。

**当前已成立 ✅**

| 领域 | 现状 |
|------|------|
| 拓扑 | monolith 默认（`qzda-app` + sandbox + gateway），全 Docker 亦可 |
| 控制台 | 真实网关 + 工作区硬隔离 + live-aggregate 运营聚合 |
| 智能体 | M16 能力契约 / 原生工具调用 / 上下文工程 / 挂起续跑 / 轨迹评估 |
| 办公开箱 | 知识 × 技能 × 流程三联 + 出厂 `de-office` |
| 治理 | RBAC + 双签 + SoD + 零信任决策 + 审计只读导出 |

**仍在路上 🚧**

| 方向 | 计划 |
|------|------|
| 运行时 | Temporal / Milvus 生产化，真 gVisor 全量隔离 |
| 架构 | 组织 / 个人作用域统一；Handler 六边形迁包、LangGraph 全图 |
| 工程 | OpenTelemetry 全链路、跨工作区联邦与配额精细治理 |

**一句话价值主张**：让企业不仅能「用上大模型」，更能 **「把活放心交给数字伙伴」** —— 有岗位、有边界、有版本、有证据。

---

<div align="center">

**📚 相关文档**：[`README.md`](./README.md) · [`docs/README.md`](./docs/README.md) · [`backend/README.md`](./backend/README.md) · [`CHANGELOG.md`](./CHANGELOG.md)

**许可证**：AGPL-3.0 · **维护**：企智搭团队

</div>