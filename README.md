# AI Novel PA

AI Novel PA 是一个面向中文网文的 AI 开书包生成平台。用户只需要提交创意、选择模型、查看阶段进度，就能获得结构化的长篇网文开书包；平台内部负责调用可替换的小说 Agent 工程，并统一控制输入、输出、模型用量、计费和账本。

## 项目定位

第一版目标不是“自动写完整本小说”，而是把一个创意转成可评估、可开写、可继续生产的中文网文开书包。

MVP 聚焦：

- 中文网文市场定位。
- 长篇开书包生成。
- 用户登录和测试额度。
- 用户直接选择模型。
- 按模型成本和 80% 毛利率计算售价。
- 异步生成任务和阶段进度。
- 管理员通过 CLI 适配器切换小说 Agent 工程。

## 核心理念

平台只控制标准输入和标准输出，不绑定某个 Agent 工程的内部实现。

Agent 工程可以是：

- Skill 包。
- 多 Agent 工作流。
- Python/Node 脚本。
- 包装后的开源小说生成项目。
- 后续自研创作引擎。

只要它能通过 CLI 接收标准 JSON 输入，并输出标准阶段事件和最终开书包 JSON，就可以被平台调度。

## MVP 架构

当前技术栈：

- Next.js 全栈应用。
- Postgres 存储用户、任务、成果、用量和账本。
- Redis + BullMQ 执行异步生成任务。
- Worker 调用 CLI Agent Adapter。
- 模型价格配置统一维护 token 成本、用户售价和毛利率。

平台负责：

- 用户身份和测试额度。
- 模型目录和价格配置。
- 任务状态和阶段进度。
- Token 用量和计费账本。
- Agent 配置和版本记录。
- 开书包成果展示和导出。

Agent 工程负责：

- 小说创作策略和生成质量。
- 内部 prompt、Skill、子 Agent 或脚本。
- 按协议输出阶段事件和最终成果。

## 计费规则

第一版用户直接选择模型。模型价格由配置文件维护，默认毛利率为 80%。

```text
用户价格 = 供应商成本 / (1 - 毛利率)
```

当毛利率为 80%：

```text
用户价格 = 供应商成本 * 5
```

第一版不接真实支付，只做管理员发放测试额度、额度冻结、任务结算和账本记录。

## 开书包成果

最终成果包含：

- 书名候选。
- 一句话卖点。
- 简介。
- 目标读者和市场定位。
- 题材和平台方向。
- 世界观或核心设定。
- 主角和配角人物卡。
- 主要矛盾和情绪承诺。
- 分卷大纲。
- 章节细纲。
- 黄金三章试读正文。
- 连续性笔记。
- 下一步续写建议。
- 质量报告。

## 当前状态

项目目前处于 MVP 实施阶段，已包含 Next.js 应用壳、Prisma 数据模型、BullMQ 队列、Mock Agent、Worker、计费账本、用户开书包流程和基础管理后台。详细规格见：

- [AI 小说平台 MVP 设计](docs/superpowers/specs/2026-05-26-ai-novel-platform-design.md)
- [AI Novel Platform MVP 实施计划](docs/superpowers/plans/2026-05-26-ai-novel-platform-mvp.md)

## 本地开发

本项目本地依赖使用 **Colima + Docker CLI / Docker Compose**，不使用 Docker Desktop。

首次安装本机工具：

```bash
brew install colima docker docker-compose
colima start
```

如果 `docker compose version` 无法识别 Compose 插件，先确认 Homebrew 的 Docker Compose plugin 已被 Docker CLI 发现。

启动 Postgres 和 Redis：

```bash
pnpm db:up
```

初始化数据库：

```bash
cp .env.example .env
pnpm install
pnpm db:generate
pnpm db:migrate --name init
pnpm db:seed
```

`pnpm install` 会通过 `postinstall` 自动执行 `prisma generate`。如果编辑器里出现 `@prisma/client` 或 `PrismaClient` 类型报红，可以手动运行：

```bash
pnpm db:generate
```

VS Code 已配置使用项目内 TypeScript SDK。若类型红线仍残留，执行 `TypeScript: Restart TS Server` 或重开窗口。

启动应用和 Worker：

```bash
pnpm dev
pnpm worker
```

运行测试：

```bash
pnpm test
pnpm build
pnpm test:e2e
```

查看数据库：

```bash
pnpm exec prisma studio
```

也可以使用 TablePlus、DBeaver、DataGrip 或 pgAdmin，连接信息：

```text
Host: 127.0.0.1
Port: 5432
User: postgres
Password: postgres
Database: ai_novel_pa
```

查看 Redis：

```bash
docker exec -it ai-novel-redis redis-cli
```

也可以使用 Redis Insight，连接信息：

```text
Host: 127.0.0.1
Port: 6379
Password: 空
```

## 后续计划

下一阶段建议优先做：

1. 接入第一个真实小说 Agent wrapper。
2. 抽象模型网关，替换当前 mock 模型引用。
3. 增加任务详情页自动轮询和更完整的错误展示。
4. 强化管理后台的 Agent 配置编辑能力。
5. 补充真实模型价格配置和 API Key 管理策略。
