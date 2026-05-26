# AGENTS.md

本文件为参与本仓库开发的 AI Agent 和开发者提供项目约定。开始任何实现前，请先阅读本文件和设计规格。

## 项目源头

当前设计源文件：

- `docs/superpowers/specs/2026-05-26-ai-novel-platform-design.md`

如果 README、本文件和设计规格存在冲突，以设计规格为准；如果用户在对话中给出更新要求，以用户最新要求为准，并同步更新相关文档。

## 当前项目阶段

项目处于 MVP 实施阶段。当前仓库已经包含 Next.js、Prisma、Postgres、Redis、BullMQ、Mock Agent、Worker、计费账本、用户开书包流程和基础管理后台。继续开发时应优先沿用现有目录结构、schema 和测试方式。

## 实施计划

当前 MVP 实施计划位于：

- `docs/superpowers/plans/2026-05-26-ai-novel-platform-mvp.md`

执行该计划时，按任务顺序推进。每个任务完成后运行该任务列出的验证命令，并创建对应提交。

## 本地依赖

本项目本地开发使用 Colima + Docker CLI / Docker Compose 启动 Postgres 和 Redis，不使用 Docker Desktop。

常用命令：

```bash
colima start
pnpm db:up
pnpm db:down
pnpm db:logs
```

Postgres 默认连接：

```text
postgresql://postgres:postgres@127.0.0.1:5432/ai_novel_pa
```

Redis 默认连接：

```text
redis://127.0.0.1:6379
```

## 类型和 Prisma Client

Prisma Client 是生成产物，不直接提交到仓库。项目已配置 `postinstall` 自动执行 `prisma generate`，但在以下场景仍应手动运行：

```bash
pnpm db:generate
```

需要手动运行的典型场景：

- 修改了 `prisma/schema.prisma`。
- 刚切换分支或刚拉取依赖。
- 编辑器提示 `@prisma/client` 没有导出 `PrismaClient`。
- 命令行通过但 VS Code 仍有类型红线。

VS Code 已配置使用项目内 TypeScript SDK。如果编辑器误报类型问题，先执行 `TypeScript: Restart TS Server`，再运行 `pnpm typecheck` 确认真实类型状态。

## 产品原则

- 面向中文网文开书包，不做通用小说工具优先。
- 第一版生成“长篇开书包”，不追求自动写完整本长篇小说。
- 普通用户不需要理解 Agent、Skill、prompt、仓库结构或 CLI 细节。
- 管理员可以配置和替换 Agent 工程。
- 平台控制输入、输出、任务状态、模型用量、计费和账本。
- Agent 工程控制创作策略和内容质量。

## 架构约定

当前技术栈：

- Next.js 全栈应用。
- Postgres。
- Redis + BullMQ。
- 独立 Worker。
- CLI Agent Adapter。
- 模型价格配置和后续 Model Gateway。

实现时优先保持边界清晰：

- UI 和 API 不直接调用具体 Agent 工程。
- Worker 通过统一 CLI 协议调用 Agent。
- Agent 不应拿到长期有效的模型供应商 API Key。
- 模型调用应通过 Model Gateway 或平台控制的短期引用完成。
- 平台不能依赖某个 Agent 仓库的内部目录结构。

## CLI Agent 协议

第一版 Agent 输入通过 `stdin` 传入标准 JSON，输出通过 `stdout` 产生 newline-delimited JSON 事件。

必需事件类型：

- `stage_started`
- `stage_progress`
- `stage_completed`
- `usage_reported`
- `warning`
- `error`
- `final_artifact`

最终成果类型为 `novel_opening_package`，必须包含：

- `titles`
- `logline`
- `synopsis`
- `market_positioning`
- `world_bible`
- `characters`
- `plot_outline`
- `chapter_outlines`
- `sample_chapters`
- `continuity_notes`
- `next_steps`
- `quality_report`

任何真实 Agent 接入前，先实现 Mock Agent，并用它跑通任务状态、事件解析、成果校验和账本流程。

接入新的 Agent 工程时，只能依赖平台约定的输入输出协议，不要让平台代码读取该 Agent 仓库的内部文件结构。推荐做法是新增或替换 `AgentConfig` 的 `workingDir` 和 `command`，保持平台只负责调度 CLI、校验事件、保存成果和结算用量。

## 计费约定

用户直接选择模型。模型价格从配置文件读取，默认毛利率为 80%。

```text
用户价格 = 供应商成本 / (1 - 毛利率)
```

80% 毛利率时：

```text
用户价格 = 供应商成本 * 5
```

计费相关实现必须覆盖：

- 预估价格。
- 额度冻结。
- token 用量记录。
- 最终结算。
- 失败释放额度。
- 幂等防重复扣费。

涉及金额、token、余额和账本的逻辑必须优先写测试。

## 测试要求

测试优先覆盖以下边界：

- 价格公式和四舍五入。
- 额度冻结、结算、释放和失败回滚。
- 模型价格配置读取。
- Agent CLI 输入 schema 生成。
- Agent 事件解析和校验。
- 最终成果 schema 校验。
- 异步任务状态流转。
- Worker 幂等性。
- Mock Agent happy path。

不要让测试依赖真实模型供应商或真实小说 Agent。需要模型输出时使用 Mock、fixture 或本地假实现。

## 代码和文档约定

- 用户界面和项目文档默认使用中文。
- 代码中的标识符和文件名可以使用英文。
- 新增复杂边界时同步更新 README、AGENTS 或设计规格。
- 修改数据库 schema 后，同步运行 `pnpm db:generate`、必要时创建 Prisma migration，并补充相关测试。
- 修改金额、额度、token 用量或任务状态流转时，必须运行 `pnpm typecheck`、`pnpm test` 和相关集成/E2E 测试。
- 不要提交本地临时文件、可视化 brainstorming 输出或模型密钥。
- `.superpowers/` 已被忽略，不要手动把它加入版本控制。
- 任何需要真实 API Key、支付渠道或外部服务的能力，必须先做配置和 Mock 路径。

## 当前未定事项

以下内容已明确延后，不应在 MVP 初期直接实现：

- 真实充值和支付渠道。
- 公开插件市场。
- 用户上传 Agent 工程。
- 完整长篇续写工作流。
- 不可信 Agent 代码的多租户沙箱。
- 每个生成阶段之间的细粒度人工干预。
