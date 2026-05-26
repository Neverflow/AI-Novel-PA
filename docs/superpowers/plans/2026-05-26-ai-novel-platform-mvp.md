# AI Novel Platform MVP 实施计划

> **给 Agent 执行者：** 必须使用子技能：推荐使用 `superpowers:subagent-driven-development`，也可以使用 `superpowers:executing-plans`，按任务逐步执行本计划。步骤使用 checkbox（`- [ ]`）语法追踪状态。

**目标：** 构建一个可运行的 MVP：用户通过 mock session 登录，获得测试额度，选择模型，创建中文网文开书包任务，查看异步阶段进度，并阅读或导出 Mock CLI Agent 生成的开书包成果。

**架构：** 使用 Next.js App Router 单体应用承载用户界面、Server Actions、API Routes 和管理后台。通过 Prisma 将持久化状态写入 Postgres，通过 Redis 上的 BullMQ 执行异步生成任务，并用 CLI JSON 事件协议保持 Agent 工程可替换。第一版使用 Mock Agent，这样无需真实模型供应商也能测试平台闭环、计费和成果 schema。

**技术栈：** Next.js、TypeScript、Prisma、Postgres、Redis、BullMQ、Zod、Vitest、Playwright、pnpm、Colima、Docker Compose。

---

## 范围说明

本计划实现设计规格中的单条 MVP 闭环：

1. Mock 登录和管理员发放测试额度。
2. 模型选择和价格预估。
3. 异步开书包任务创建。
4. Worker 调用 CLI Agent。
5. CLI Agent 输出阶段事件和最终成果 JSON。
6. 平台校验事件、记录用量和账本、结算额度，并渲染结果。
7. 管理员可以查看模型、Agent、任务、用户、额度和经济数据。

真实支付、用户上传 Agent 工程、插件市场、完整长篇生成和不可信代码沙箱不在本计划范围内。

## 文件结构

创建或修改以下文件。保持文件职责聚焦，不把无关责任合并到同一个文件里。

### 项目和工具链

- `package.json`: 脚本和依赖。
- `pnpm-lock.yaml`: 由 `pnpm install` 生成。
- `next.config.ts`: Next.js 配置。
- `tsconfig.json`: TypeScript 配置。
- `vitest.config.ts`: 单元和集成测试配置。
- `playwright.config.ts`: E2E 配置。
- `.env.example`: 本地必需环境变量示例。
- `.gitignore`: 扩展 Next.js、环境变量、Prisma 和 coverage 忽略规则。
- `docker-compose.yml`: 使用 Colima + Docker Compose 启动 Postgres 和 Redis。

### 应用壳和用户界面

- `src/app/layout.tsx`: 根布局。
- `src/app/page.tsx`: 仪表盘入口或任务列表入口。
- `src/app/globals.css`: 全局样式。
- `src/app/jobs/new/page.tsx`: 新建开书包表单。
- `src/app/jobs/[jobId]/page.tsx`: 任务进度和结果页。
- `src/app/admin/page.tsx`: 管理后台概览。
- `src/app/admin/users/page.tsx`: 用户额度管理。
- `src/app/admin/models/page.tsx`: 只读模型价格视图。
- `src/app/admin/agents/page.tsx`: Agent 配置管理。
- `src/app/admin/jobs/page.tsx`: 任务检查。
- `src/components/app-shell.tsx`: 导航壳。
- `src/components/job-stage-list.tsx`: 阶段进度渲染组件。
- `src/components/opening-package-view.tsx`: 最终成果渲染和导出控件。
- `src/components/model-price-card.tsx`: 模型选择展示组件。

### Server Actions 和路由

- `src/app/actions/jobs.ts`: 创建任务 action。
- `src/app/actions/admin.ts`: 发放额度和 Agent 配置 actions。
- `src/app/api/jobs/[jobId]/route.ts`: 任务轮询 JSON 接口。
- `src/app/api/jobs/[jobId]/export/route.ts`: Markdown 和 JSON 导出接口。

### 领域逻辑和基础设施

- `src/config/model-pricing.ts`: 模型价格配置。
- `src/lib/pricing.ts`: 计费计算器。
- `src/lib/pricing.test.ts`: 计费测试。
- `src/lib/opening-package/schema.ts`: 最终成果 schema。
- `src/lib/opening-package/fixtures.ts`: 合法示例成果。
- `src/lib/opening-package/schema.test.ts`: 成果 schema 测试。
- `src/lib/agent/schema.ts`: CLI 输入和事件 schema。
- `src/lib/agent/schema.test.ts`: Agent 契约测试。
- `src/lib/agent/runner.ts`: 启动 CLI 进程并解析 NDJSON 事件。
- `src/lib/agent/runner.test.ts`: 使用 fixture 脚本测试 runner。
- `src/lib/auth/mock-session.ts`: mock 当前用户辅助函数。
- `src/lib/db.ts`: Prisma client 单例。
- `src/lib/jobs/stages.ts`: 阶段常量。
- `src/lib/jobs/service.ts`: 任务创建和读取模型。
- `src/lib/jobs/service.test.ts`: 任务服务测试。
- `src/lib/credits/ledger.ts`: 额度冻结、结算、释放辅助函数。
- `src/lib/credits/ledger.test.ts`: 账本测试。
- `src/lib/queue.ts`: BullMQ 队列配置。
- `src/worker/process-job.ts`: 处理单个任务。
- `src/worker/process-job.test.ts`: 使用 Mock Agent 测试 Worker。
- `src/worker/index.ts`: Worker 入口。

### 数据库和脚本

- `prisma/schema.prisma`: 数据库 schema。
- `prisma/seed.ts`: 种子数据：mock 用户、模型和 Mock Agent 配置。
- `scripts/mock-agent.ts`: 测试和本地开发使用的 CLI Agent。
- `tests/e2e/opening-package.spec.ts`: Playwright 主流程测试。

---

## 任务 1：初始化 Next.js、工具链和本地环境

**文件：**
- 创建： `package.json`
- 创建： `next.config.ts`
- 创建： `tsconfig.json`
- 创建： `vitest.config.ts`
- 创建： `playwright.config.ts`
- 创建： `.env.example`
- 创建： `docker-compose.yml`
- 修改： `.gitignore`

- [ ] **步骤 1：创建 `package.json`**

```json
{
  "name": "ai-novel-pa",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "db:generate": "prisma generate",
    "db:migrate": "prisma migrate dev",
    "db:seed": "tsx prisma/seed.ts",
    "worker": "tsx src/worker/index.ts",
    "mock-agent": "tsx scripts/mock-agent.ts"
  },
  "dependencies": {
    "@prisma/client": "^5.22.0",
    "bullmq": "^5.23.0",
    "ioredis": "^5.4.1",
    "next": "^15.0.3",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@playwright/test": "^1.49.0",
    "@types/node": "^22.10.1",
    "@types/react": "^19.0.1",
    "@types/react-dom": "^19.0.2",
    "eslint": "^9.16.0",
    "eslint-config-next": "^15.0.3",
    "prisma": "^5.22.0",
    "tsx": "^4.19.2",
    "typescript": "^5.7.2",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **步骤 2：创建框架配置文件**

`next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb"
    }
  }
};

export default nextConfig;
```

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "es2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

`vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
    passWithNoTests: true,
    coverage: {
      reporter: ["text", "html"]
    }
  },
  resolve: {
    alias: {
      "@": new URL("./src", import.meta.url).pathname
    }
  }
});
```

`playwright.config.ts`:

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "retain-on-failure"
  },
  webServer: {
    command: "pnpm dev",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: true,
    timeout: 120_000
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ]
});
```

- [ ] **步骤 3：创建 `.env.example`**

```dotenv
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/ai_novel_pa"
REDIS_URL="redis://127.0.0.1:6379"
MOCK_USER_EMAIL="demo@example.com"
```

- [ ] **步骤 4：创建 `docker-compose.yml`**

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: ai-novel-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: ai_novel_pa
    ports:
      - "5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d ai_novel_pa"]
      interval: 5s
      timeout: 5s
      retries: 10

  redis:
    image: redis:7-alpine
    container_name: ai-novel-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    command: ["redis-server", "--appendonly", "yes"]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 10

volumes:
  postgres-data:
  redis-data:
```

- [ ] **步骤 5：扩展 `.gitignore`**

Keep the existing `.superpowers/` line and add:

```gitignore
.next/
node_modules/
coverage/
playwright-report/
test-results/
.env
.env.local
.env.*.local
*.log
```

- [ ] **步骤 6：安装依赖**

运行：

```bash
pnpm install
```

预期：`pnpm-lock.yaml` is created and installation exits with code 0.

- [ ] **步骤 7：运行 baseline checks**

运行：

```bash
pnpm test
```

预期：Vitest 启动；若还没有测试则干净退出，后续有测试后正常运行。

- [ ] **步骤 8：提交**

```bash
git add package.json pnpm-lock.yaml next.config.ts tsconfig.json vitest.config.ts playwright.config.ts .env.example docker-compose.yml .gitignore
git commit -m "chore: scaffold next app tooling"
```

---

## 任务 2：定义模型、Agent 和开书包核心 Schema

**文件：**
- 创建： `src/lib/jobs/stages.ts`
- 创建： `src/lib/opening-package/schema.ts`
- 创建： `src/lib/opening-package/fixtures.ts`
- 创建： `src/lib/opening-package/schema.test.ts`
- 创建： `src/lib/agent/schema.ts`
- 创建： `src/lib/agent/schema.test.ts`

- [ ] **步骤 1：编写失败的成果 schema 测试**

创建 `src/lib/opening-package/schema.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { openingPackageFixture } from "./fixtures";
import { OpeningPackageSchema } from "./schema";

describe("OpeningPackageSchema", () => {
  it("accepts a valid Chinese web-novel opening package", () => {
    const parsed = OpeningPackageSchema.parse(openingPackageFixture);
    expect(parsed.titles).toHaveLength(3);
    expect(parsed.sample_chapters[0]?.title).toBe("第一章 旧城来信");
  });

  it("rejects artifacts without golden sample chapters", () => {
    const invalid = { ...openingPackageFixture, sample_chapters: [] };
    expect(() => OpeningPackageSchema.parse(invalid)).toThrow();
  });
});
```

- [ ] **步骤 2：运行成果 schema 测试并确认失败**

运行：

```bash
pnpm vitest run src/lib/opening-package/schema.test.ts
```

预期：FAIL，因为 `./fixtures` 和 `./schema` 尚不存在。

- [ ] **步骤 3：实现成果 fixture 和 schema**

创建 `src/lib/opening-package/fixtures.ts`:

```ts
import type { OpeningPackage } from "./schema";

export const openingPackageFixture: OpeningPackage = {
  titles: ["旧城天命", "我在旧城收神谕", "天命档案"],
  logline: "一个被退学的少年在废弃旧城收到神明来信，被迫用凡人的方式修补崩坏天命。",
  synopsis:
    "林照被学院退学后回到旧城，意外发现父亲留下的天命档案。每一封来信都指向一场即将发生的灾祸，也把他推向被神明遗弃的真相。",
  market_positioning: {
    genre: "都市异能",
    target_readers: "喜欢升级、悬疑和群像势力博弈的中文网文读者",
    platform_fit: "番茄、七猫、起点轻悬疑频道",
    selling_points: ["神明来信", "旧城秘档", "低位逆袭", "多势力博弈"]
  },
  world_bible: {
    premise: "现代城市表层正常运转，旧城区地下保存着被废弃的天命系统。",
    rules: ["天命只能提示灾祸，不能直接改变现实", "凡人改命会积累命债", "命债过高会被旧神标记"],
    factions: ["旧城档案馆", "新都监察局", "失格神明", "民间改命师"]
  },
  characters: [
    {
      name: "林照",
      role: "男主",
      desire: "查清父亲失踪真相",
      flaw: "习惯独自承担风险",
      arc: "从被动接信者成长为主动改命者"
    },
    {
      name: "许晚",
      role: "女主",
      desire: "证明旧城灾祸不是迷信",
      flaw: "过度相信证据，忽视人心",
      arc: "从旁观记录者成为共同承担命债的人"
    }
  ],
  plot_outline: {
    act_one: "林照回旧城，收到第一封神明来信，救下即将死亡的许晚。",
    act_two: "二人追查来信来源，发现父亲曾参与关闭天命系统。",
    act_three: "旧神复苏，林照必须决定是否重启天命，承担全城命债。"
  },
  chapter_outlines: [
    {
      chapter: 1,
      title: "旧城来信",
      hook: "退学当天，林照收到一封写着明日死亡名单的信。",
      beats: ["退学回城", "收到来信", "验证第一条死亡预告", "救下许晚"]
    },
    {
      chapter: 2,
      title: "死亡名单",
      hook: "名单上的第二个人，是林照已经失踪三年的父亲。",
      beats: ["许晚质疑", "追查信纸来源", "进入档案馆", "发现父亲姓名"]
    },
    {
      chapter: 3,
      title: "命债",
      hook: "林照第一次改命成功，却在手腕上看见倒计时。",
      beats: ["阻止事故", "命债显形", "监察局登场", "旧神低语"]
    }
  ],
  sample_chapters: [
    {
      chapter: 1,
      title: "第一章 旧城来信",
      content: "林照被退学的那天，旧城下了整整一夜的雨。信封躺在门缝里，像一片从坟里递出来的白纸。"
    },
    {
      chapter: 2,
      title: "第二章 死亡名单",
      content: "许晚把那张名单拍在桌上，声音压得很低：如果这是恶作剧，那写信的人怎么知道车祸会提前三分钟发生？"
    },
    {
      chapter: 3,
      title: "第三章 命债",
      content: "倒计时出现在林照手腕内侧，黑色数字一跳一跳，像有什么东西正在替他计算还能活多久。"
    }
  ],
  continuity_notes: ["林照父亲失踪与天命系统关闭有关", "命债只能转移不能消失"],
  next_steps: ["扩写前十章细纲", "设计第一个小高潮", "补充监察局反派人物卡"],
  quality_report: {
    strengths: ["开篇钩子清晰", "设定有连续悬念", "主线目标明确"],
    risks: ["天命规则需要持续保持一致", "命债成本不能随意降低"],
    revision_suggestions: ["增强第一章末尾反转", "让许晚更早展现主动能力"]
  }
};
```

创建 `src/lib/opening-package/schema.ts`:

```ts
import { z } from "zod";

export const OpeningPackageSchema = z.object({
  titles: z.array(z.string().min(1)).min(1),
  logline: z.string().min(1),
  synopsis: z.string().min(1),
  market_positioning: z.object({
    genre: z.string().min(1),
    target_readers: z.string().min(1),
    platform_fit: z.string().min(1),
    selling_points: z.array(z.string().min(1)).min(1)
  }),
  world_bible: z.object({
    premise: z.string().min(1),
    rules: z.array(z.string().min(1)).min(1),
    factions: z.array(z.string().min(1)).min(1)
  }),
  characters: z.array(
    z.object({
      name: z.string().min(1),
      role: z.string().min(1),
      desire: z.string().min(1),
      flaw: z.string().min(1),
      arc: z.string().min(1)
    })
  ).min(1),
  plot_outline: z.object({
    act_one: z.string().min(1),
    act_two: z.string().min(1),
    act_three: z.string().min(1)
  }),
  chapter_outlines: z.array(
    z.object({
      chapter: z.number().int().positive(),
      title: z.string().min(1),
      hook: z.string().min(1),
      beats: z.array(z.string().min(1)).min(1)
    })
  ).min(3),
  sample_chapters: z.array(
    z.object({
      chapter: z.number().int().positive(),
      title: z.string().min(1),
      content: z.string().min(1)
    })
  ).min(3),
  continuity_notes: z.array(z.string().min(1)).min(1),
  next_steps: z.array(z.string().min(1)).min(1),
  quality_report: z.object({
    strengths: z.array(z.string().min(1)).min(1),
    risks: z.array(z.string().min(1)).min(1),
    revision_suggestions: z.array(z.string().min(1)).min(1)
  })
});

export type OpeningPackage = z.infer<typeof OpeningPackageSchema>;
```

- [ ] **步骤 4：编写失败的 Agent schema 测试**

创建 `src/lib/agent/schema.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { AgentEventSchema, AgentInputSchema } from "./schema";

describe("AgentInputSchema", () => {
  it("accepts a valid opening-package job input", () => {
    const input = AgentInputSchema.parse({
      job_id: "job_123",
      artifact_type: "novel_opening_package",
      locale: "zh-CN",
      market: "chinese_web_novel",
      user_prompt: "废土修仙，主角靠修旧神像升级",
      constraints: { targetPlatform: "番茄", tone: "爽文" },
      selected_model: "deepseek-chat",
      model_gateway_ref: "local://model-gateway/job_123",
      stages: ["idea_parsing", "market_positioning"],
      output_schema_version: "opening-package.v1",
      metadata: { user_id: "user_123" }
    });

    expect(input.artifact_type).toBe("novel_opening_package");
  });
});

describe("AgentEventSchema", () => {
  it("accepts stage events and usage reports", () => {
    expect(AgentEventSchema.parse({
      type: "stage_started",
      job_id: "job_123",
      stage: "idea_parsing",
      message: "开始解析创意"
    }).type).toBe("stage_started");

    expect(AgentEventSchema.parse({
      type: "usage_reported",
      job_id: "job_123",
      model: "deepseek-chat",
      input_tokens: 1200,
      output_tokens: 2400
    }).type).toBe("usage_reported");
  });
});
```

- [ ] **步骤 5：实现任务阶段和 Agent schema**

创建 `src/lib/jobs/stages.ts`:

```ts
export const JOB_STAGES = [
  "idea_parsing",
  "market_positioning",
  "core_setting",
  "character_design",
  "book_outline",
  "golden_three_chapters",
  "quality_packaging"
] as const;

export type JobStage = (typeof JOB_STAGES)[number];

export const JOB_STAGE_LABELS: Record<JobStage, string> = {
  idea_parsing: "创意解析",
  market_positioning: "题材和市场定位",
  core_setting: "核心设定设计",
  character_design: "人物设计",
  book_outline: "全书大纲",
  golden_three_chapters: "黄金三章",
  quality_packaging: "质检和打包"
};
```

创建 `src/lib/agent/schema.ts`:

```ts
import { z } from "zod";
import { OpeningPackageSchema } from "@/lib/opening-package/schema";

export const AgentInputSchema = z.object({
  job_id: z.string().min(1),
  artifact_type: z.literal("novel_opening_package"),
  locale: z.literal("zh-CN"),
  market: z.literal("chinese_web_novel"),
  user_prompt: z.string().min(1),
  constraints: z.record(z.unknown()).default({}),
  selected_model: z.string().min(1),
  model_gateway_ref: z.string().min(1),
  stages: z.array(z.string().min(1)).min(1),
  output_schema_version: z.literal("opening-package.v1"),
  metadata: z.record(z.unknown()).default({})
});

const StageEventSchema = z.object({
  type: z.enum(["stage_started", "stage_progress", "stage_completed"]),
  job_id: z.string().min(1),
  stage: z.string().min(1),
  message: z.string().min(1),
  summary: z.string().min(1).optional()
});

const UsageEventSchema = z.object({
  type: z.literal("usage_reported"),
  job_id: z.string().min(1),
  model: z.string().min(1),
  input_tokens: z.number().int().nonnegative(),
  output_tokens: z.number().int().nonnegative()
});

const WarningEventSchema = z.object({
  type: z.literal("warning"),
  job_id: z.string().min(1),
  stage: z.string().min(1).optional(),
  message: z.string().min(1)
});

const ErrorEventSchema = z.object({
  type: z.literal("error"),
  job_id: z.string().min(1),
  stage: z.string().min(1).optional(),
  code: z.string().min(1),
  message: z.string().min(1)
});

const FinalArtifactEventSchema = z.object({
  type: z.literal("final_artifact"),
  job_id: z.string().min(1),
  artifact: OpeningPackageSchema
});

export const AgentEventSchema = z.discriminatedUnion("type", [
  StageEventSchema,
  UsageEventSchema,
  WarningEventSchema,
  ErrorEventSchema,
  FinalArtifactEventSchema
]);

export type AgentInput = z.infer<typeof AgentInputSchema>;
export type AgentEvent = z.infer<typeof AgentEventSchema>;
```

- [ ] **步骤 6：运行 schema 测试**

运行：

```bash
pnpm vitest run src/lib/opening-package/schema.test.ts src/lib/agent/schema.test.ts
```

预期：PASS。

- [ ] **步骤 7：提交**

```bash
git add src/lib/jobs/stages.ts src/lib/opening-package src/lib/agent/schema.ts src/lib/agent/schema.test.ts
git commit -m "feat: define agent and artifact schemas"
```

---

## 任务 3：实现模型价格配置和计费计算器

**文件：**
- 创建： `src/config/model-pricing.ts`
- 创建： `src/lib/pricing.ts`
- 创建： `src/lib/pricing.test.ts`

- [ ] **步骤 1：编写失败的计费测试**

创建 `src/lib/pricing.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { calculateProviderCostMicros, calculateUserPriceMicros, estimateJobPrice } from "./pricing";

describe("pricing", () => {
  it("calculates provider cost from per-million token rates", () => {
    const cost = calculateProviderCostMicros({
      inputTokens: 1_000_000,
      outputTokens: 500_000,
      inputTokenCostPerMillionMicros: 500_000,
      outputTokenCostPerMillionMicros: 1_000_000
    });

    expect(cost).toBe(1_000_000);
  });

  it("applies 80 percent gross margin as five times provider cost", () => {
    expect(calculateUserPriceMicros(1_000_000, 8000)).toBe(5_000_000);
  });

  it("estimates a job price with model metadata", () => {
    const estimate = estimateJobPrice("deepseek-chat", {
      inputTokens: 100_000,
      outputTokens: 200_000
    });

    expect(estimate.modelId).toBe("deepseek-chat");
    expect(estimate.userPriceMicros).toBeGreaterThan(estimate.providerCostMicros);
    expect(estimate.currency).toBe("USD");
  });
});
```

- [ ] **步骤 2：运行计费测试并确认失败**

运行：

```bash
pnpm vitest run src/lib/pricing.test.ts
```

预期：FAIL，因为 `src/lib/pricing.ts` does not exist.

- [ ] **步骤 3：实现计费配置**

创建 `src/config/model-pricing.ts`:

```ts
export type ModelPricing = {
  id: string;
  provider: "openai" | "anthropic" | "deepseek" | "mock";
  providerModelId: string;
  displayName: string;
  inputTokenCostPerMillionMicros: number;
  outputTokenCostPerMillionMicros: number;
  currency: "USD";
  contextWindow: number;
  enabled: boolean;
  recommendedUse: string;
  grossMarginBps: number;
  rounding: "ceil_micro";
};

export const MODEL_PRICING: ModelPricing[] = [
  {
    id: "deepseek-chat",
    provider: "deepseek",
    providerModelId: "deepseek-chat",
    displayName: "DeepSeek Chat",
    inputTokenCostPerMillionMicros: 270_000,
    outputTokenCostPerMillionMicros: 1_100_000,
    currency: "USD",
    contextWindow: 64_000,
    enabled: true,
    recommendedUse: "经济型中文网文开书包",
    grossMarginBps: 8000,
    rounding: "ceil_micro"
  },
  {
    id: "mock-free",
    provider: "mock",
    providerModelId: "mock-free",
    displayName: "Mock Free Model",
    inputTokenCostPerMillionMicros: 0,
    outputTokenCostPerMillionMicros: 0,
    currency: "USD",
    contextWindow: 8_000,
    enabled: true,
    recommendedUse: "本地测试",
    grossMarginBps: 8000,
    rounding: "ceil_micro"
  }
];

export function getModelPricing(modelId: string): ModelPricing {
  const pricing = MODEL_PRICING.find((model) => model.id === modelId && model.enabled);
  if (!pricing) {
    throw new Error(`Enabled model not found: ${modelId}`);
  }
  return pricing;
}
```

- [ ] **步骤 4：实现calculator**

创建 `src/lib/pricing.ts`:

```ts
import { getModelPricing } from "@/config/model-pricing";

export type TokenUsage = {
  inputTokens: number;
  outputTokens: number;
};

export type ProviderCostInput = TokenUsage & {
  inputTokenCostPerMillionMicros: number;
  outputTokenCostPerMillionMicros: number;
};

export function calculateProviderCostMicros(input: ProviderCostInput): number {
  const inputCost = Math.ceil((input.inputTokens * input.inputTokenCostPerMillionMicros) / 1_000_000);
  const outputCost = Math.ceil((input.outputTokens * input.outputTokenCostPerMillionMicros) / 1_000_000);
  return inputCost + outputCost;
}

export function calculateUserPriceMicros(providerCostMicros: number, grossMarginBps: number): number {
  if (grossMarginBps < 0 || grossMarginBps >= 10_000) {
    throw new Error(`Invalid gross margin bps: ${grossMarginBps}`);
  }
  return Math.ceil(providerCostMicros / (1 - grossMarginBps / 10_000));
}

export function estimateJobPrice(modelId: string, usage: TokenUsage) {
  const pricing = getModelPricing(modelId);
  const providerCostMicros = calculateProviderCostMicros({
    ...usage,
    inputTokenCostPerMillionMicros: pricing.inputTokenCostPerMillionMicros,
    outputTokenCostPerMillionMicros: pricing.outputTokenCostPerMillionMicros
  });

  return {
    modelId: pricing.id,
    displayName: pricing.displayName,
    currency: pricing.currency,
    providerCostMicros,
    userPriceMicros: calculateUserPriceMicros(providerCostMicros, pricing.grossMarginBps),
    grossMarginBps: pricing.grossMarginBps
  };
}
```

- [ ] **步骤 5：运行计费测试**

运行：

```bash
pnpm vitest run src/lib/pricing.test.ts
```

预期：PASS。

- [ ] **步骤 6：提交**

```bash
git add src/config/model-pricing.ts src/lib/pricing.ts src/lib/pricing.test.ts
git commit -m "feat: add model pricing calculator"
```

---

## 任务 4：添加 Prisma Schema 和种子数据

**文件：**
- 创建： `prisma/schema.prisma`
- 创建： `prisma/seed.ts`
- 创建： `src/lib/db.ts`

- [ ] **步骤 1：创建 Prisma schema**

创建 `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  USER
  ADMIN
}

enum JobStatus {
  PENDING
  RUNNING
  SUCCEEDED
  FAILED
  CANCELED
}

enum StageStatus {
  PENDING
  RUNNING
  SUCCEEDED
  FAILED
  SKIPPED
}

enum LedgerType {
  GRANT
  FREEZE
  RELEASE
  CHARGE
  REFUND
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  role      UserRole @default(USER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  creditAccount CreditAccount?
  jobs          Job[]
  ledgerEntries LedgerEntry[]
}

model CreditAccount {
  id                 String   @id @default(cuid())
  userId             String   @unique
  balanceMicros      BigInt   @default(0)
  frozenBalanceMicros BigInt  @default(0)
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model LedgerEntry {
  id          String     @id @default(cuid())
  userId      String
  jobId       String?
  type        LedgerType
  amountMicros BigInt
  reason      String
  metadata    Json       @default("{}")
  createdAt   DateTime   @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  job  Job? @relation(fields: [jobId], references: [id], onDelete: SetNull)

  @@index([userId, createdAt])
  @@index([jobId])
}

model AgentConfig {
  id            String   @id
  displayName   String
  version       String
  workingDir    String
  command       String
  enabled       Boolean  @default(true)
  timeoutMs     Int      @default(120000)
  supportedType String   @default("novel_opening_package")
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  jobs Job[]
}

model Job {
  id                    String    @id @default(cuid())
  userId                String
  agentConfigId          String
  status                JobStatus @default(PENDING)
  userPrompt             String
  constraints            Json      @default("{}")
  selectedModel          String
  estimateInputTokens    Int
  estimateOutputTokens   Int
  estimatedProviderCostMicros BigInt
  estimatedUserPriceMicros    BigInt
  actualProviderCostMicros    BigInt @default(0)
  actualUserPriceMicros       BigInt @default(0)
  frozenMicros                BigInt @default(0)
  errorCode              String?
  errorMessage           String?
  startedAt              DateTime?
  completedAt            DateTime?
  createdAt              DateTime  @default(now())
  updatedAt              DateTime  @updatedAt

  user        User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  agentConfig AgentConfig @relation(fields: [agentConfigId], references: [id])
  events      JobEvent[]
  artifact    Artifact?
  usages      ModelUsage[]
  ledgerEntries LedgerEntry[]

  @@index([userId, createdAt])
  @@index([status, createdAt])
}

model JobEvent {
  id        String      @id @default(cuid())
  jobId     String
  type      String
  stage     String?
  status    StageStatus?
  message   String
  payload   Json        @default("{}")
  createdAt DateTime    @default(now())

  job Job @relation(fields: [jobId], references: [id], onDelete: Cascade)

  @@index([jobId, createdAt])
}

model Artifact {
  id        String   @id @default(cuid())
  jobId     String   @unique
  type      String
  content   Json
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  job Job @relation(fields: [jobId], references: [id], onDelete: Cascade)
}

model ModelUsage {
  id                 String   @id @default(cuid())
  jobId              String
  model              String
  inputTokens        Int
  outputTokens       Int
  providerCostMicros BigInt
  userPriceMicros    BigInt
  createdAt          DateTime @default(now())

  job Job @relation(fields: [jobId], references: [id], onDelete: Cascade)

  @@index([jobId])
}
```

- [ ] **步骤 2：创建 Prisma client singleton**

创建 `src/lib/db.ts`:

```ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma
    ? globalForPrisma.prisma
    : new PrismaClient({
        log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"]
      });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

- [ ] **步骤 3：创建 seed script**

创建 `prisma/seed.ts`:

```ts
import { prisma } from "../src/lib/db";

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: { name: "Demo User", role: "ADMIN" },
    create: { email: "demo@example.com", name: "Demo User", role: "ADMIN" }
  });

  await prisma.creditAccount.upsert({
    where: { userId: user.id },
    update: { balanceMicros: BigInt(50_000_000), frozenBalanceMicros: BigInt(0) },
    create: { userId: user.id, balanceMicros: BigInt(50_000_000), frozenBalanceMicros: BigInt(0) }
  });

  await prisma.agentConfig.upsert({
    where: { id: "mock-opening-agent" },
    update: {
      displayName: "Mock Opening Agent",
      version: "0.1.0",
      workingDir: process.cwd(),
      command: "pnpm mock-agent",
      enabled: true,
      timeoutMs: 120000
    },
    create: {
      id: "mock-opening-agent",
      displayName: "Mock Opening Agent",
      version: "0.1.0",
      workingDir: process.cwd(),
      command: "pnpm mock-agent",
      enabled: true,
      timeoutMs: 120000
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
```

- [ ] **步骤 4：Generate Prisma client**

运行：

```bash
pnpm db:generate
```

预期：Prisma client is generated successfully.

- [ ] **步骤 5：使用 Colima + Docker Compose 启动数据库并运行 migration/seed**

运行：

```bash
colima start
pnpm db:up
pnpm db:migrate --name init
pnpm db:seed
```

预期：Postgres 和 Redis 容器启动成功，migration succeeds and seed exits with code 0.

- [ ] **步骤 6：提交**

```bash
git add prisma/schema.prisma prisma/seed.ts src/lib/db.ts package.json pnpm-lock.yaml
git commit -m "feat: add prisma schema and seed data"
```

---

## 任务 5：实现额度账本和任务创建服务

**文件：**
- 创建： `src/lib/credits/ledger.ts`
- 创建： `src/lib/credits/ledger.test.ts`
- 创建： `src/lib/jobs/service.ts`
- 创建： `src/lib/jobs/service.test.ts`

- [ ] **步骤 1：编写失败的账本单元测试**

创建 `src/lib/credits/ledger.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { applyCharge, applyFreeze, applyGrant, applyRelease } from "./ledger";

describe("credit ledger pure balance helpers", () => {
  it("grants credits to available balance", () => {
    expect(applyGrant({ balanceMicros: 0, frozenBalanceMicros: 0 }, 10_000)).toEqual({
      balanceMicros: 10_000,
      frozenBalanceMicros: 0
    });
  });

  it("freezes available balance for a job", () => {
    expect(applyFreeze({ balanceMicros: 10_000, frozenBalanceMicros: 0 }, 4_000)).toEqual({
      balanceMicros: 6_000,
      frozenBalanceMicros: 4_000
    });
  });

  it("rejects freeze when balance is insufficient", () => {
    expect(() => applyFreeze({ balanceMicros: 1_000, frozenBalanceMicros: 0 }, 4_000)).toThrow("Insufficient credit");
  });

  it("settles a lower final charge and releases remaining frozen credit", () => {
    expect(applyCharge({ balanceMicros: 6_000, frozenBalanceMicros: 4_000 }, 3_000)).toEqual({
      balanceMicros: 7_000,
      frozenBalanceMicros: 0
    });
  });

  it("releases frozen credit on failed jobs", () => {
    expect(applyRelease({ balanceMicros: 6_000, frozenBalanceMicros: 4_000 }, 4_000)).toEqual({
      balanceMicros: 10_000,
      frozenBalanceMicros: 0
    });
  });
});
```

- [ ] **步骤 2：运行账本测试并确认失败**

运行：

```bash
pnpm vitest run src/lib/credits/ledger.test.ts
```

预期：FAIL，因为 `ledger.ts` does not exist.

- [ ] **步骤 3：实现账本辅助函数**

创建 `src/lib/credits/ledger.ts`:

```ts
export type CreditBalance = {
  balanceMicros: number;
  frozenBalanceMicros: number;
};

function assertPositiveAmount(amountMicros: number) {
  if (!Number.isInteger(amountMicros) || amountMicros <= 0) {
    throw new Error(`Amount must be a positive integer: ${amountMicros}`);
  }
}

export function applyGrant(balance: CreditBalance, amountMicros: number): CreditBalance {
  assertPositiveAmount(amountMicros);
  return {
    balanceMicros: balance.balanceMicros + amountMicros,
    frozenBalanceMicros: balance.frozenBalanceMicros
  };
}

export function applyFreeze(balance: CreditBalance, amountMicros: number): CreditBalance {
  assertPositiveAmount(amountMicros);
  if (balance.balanceMicros < amountMicros) {
    throw new Error("Insufficient credit");
  }
  return {
    balanceMicros: balance.balanceMicros - amountMicros,
    frozenBalanceMicros: balance.frozenBalanceMicros + amountMicros
  };
}

export function applyCharge(balance: CreditBalance, finalChargeMicros: number): CreditBalance {
  assertPositiveAmount(finalChargeMicros);
  if (balance.frozenBalanceMicros < finalChargeMicros) {
    throw new Error("Final charge exceeds frozen credit");
  }
  return {
    balanceMicros: balance.balanceMicros + balance.frozenBalanceMicros - finalChargeMicros,
    frozenBalanceMicros: 0
  };
}

export function applyRelease(balance: CreditBalance, amountMicros: number): CreditBalance {
  assertPositiveAmount(amountMicros);
  if (balance.frozenBalanceMicros < amountMicros) {
    throw new Error("Release exceeds frozen credit");
  }
  return {
    balanceMicros: balance.balanceMicros + amountMicros,
    frozenBalanceMicros: balance.frozenBalanceMicros - amountMicros
  };
}
```

- [ ] **步骤 4：编写失败的任务服务测试**

创建 `src/lib/jobs/service.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { buildAgentInput, estimateOpeningPackageTokens } from "./service";

describe("job service helpers", () => {
  it("uses a deterministic token estimate for opening packages", () => {
    expect(estimateOpeningPackageTokens()).toEqual({
      inputTokens: 80_000,
      outputTokens: 120_000
    });
  });

  it("builds platform-owned Agent input", () => {
    const input = buildAgentInput({
      jobId: "job_123",
      userId: "user_123",
      userPrompt: "赛博修仙，主角靠修 bug 飞升",
      selectedModel: "deepseek-chat",
      constraints: { targetPlatform: "番茄" }
    });

    expect(input.artifact_type).toBe("novel_opening_package");
    expect(input.market).toBe("chinese_web_novel");
    expect(input.model_gateway_ref).toBe("local://model-gateway/job_123");
    expect(input.stages).toContain("golden_three_chapters");
  });
});
```

- [ ] **步骤 5：实现任务服务辅助函数**

创建 `src/lib/jobs/service.ts`:

```ts
import { prisma } from "@/lib/db";
import { AgentInput } from "@/lib/agent/schema";
import { JOB_STAGES } from "@/lib/jobs/stages";
import { estimateJobPrice } from "@/lib/pricing";

export function estimateOpeningPackageTokens() {
  return {
    inputTokens: 80_000,
    outputTokens: 120_000
  };
}

export function buildAgentInput(input: {
  jobId: string;
  userId: string;
  userPrompt: string;
  selectedModel: string;
  constraints: Record<string, unknown>;
}): AgentInput {
  return {
    job_id: input.jobId,
    artifact_type: "novel_opening_package",
    locale: "zh-CN",
    market: "chinese_web_novel",
    user_prompt: input.userPrompt,
    constraints: input.constraints,
    selected_model: input.selectedModel,
    model_gateway_ref: `local://model-gateway/${input.jobId}`,
    stages: [...JOB_STAGES],
    output_schema_version: "opening-package.v1",
    metadata: {
      user_id: input.userId
    }
  };
}

export async function createOpeningPackageJob(input: {
  userId: string;
  userPrompt: string;
  selectedModel: string;
  constraints: Record<string, unknown>;
}) {
  const agentConfig = await prisma.agentConfig.findFirstOrThrow({
    where: { enabled: true, supportedType: "novel_opening_package" },
    orderBy: { createdAt: "asc" }
  });
  const estimate = estimateOpeningPackageTokens();
  const price = estimateJobPrice(input.selectedModel, {
    inputTokens: estimate.inputTokens,
    outputTokens: estimate.outputTokens
  });

  return prisma.$transaction(async (tx) => {
    const account = await tx.creditAccount.findUniqueOrThrow({
      where: { userId: input.userId }
    });

    if (account.balanceMicros < BigInt(price.userPriceMicros)) {
      throw new Error("Insufficient credit");
    }

    const job = await tx.job.create({
      data: {
        userId: input.userId,
        agentConfigId: agentConfig.id,
        userPrompt: input.userPrompt,
        constraints: input.constraints,
        selectedModel: input.selectedModel,
        estimateInputTokens: estimate.inputTokens,
        estimateOutputTokens: estimate.outputTokens,
        estimatedProviderCostMicros: BigInt(price.providerCostMicros),
        estimatedUserPriceMicros: BigInt(price.userPriceMicros),
        frozenMicros: BigInt(price.userPriceMicros)
      }
    });

    await tx.creditAccount.update({
      where: { userId: input.userId },
      data: {
        balanceMicros: account.balanceMicros - BigInt(price.userPriceMicros),
        frozenBalanceMicros: account.frozenBalanceMicros + BigInt(price.userPriceMicros)
      }
    });

    await tx.ledgerEntry.create({
      data: {
        userId: input.userId,
        jobId: job.id,
        type: "FREEZE",
        amountMicros: BigInt(price.userPriceMicros),
        reason: "Opening package estimate freeze",
        metadata: price
      }
    });

    return job;
  });
}
```

- [ ] **步骤 6：运行服务和账本测试**

运行：

```bash
pnpm vitest run src/lib/credits/ledger.test.ts src/lib/jobs/service.test.ts
```

预期：PASS。

- [ ] **步骤 7：提交**

```bash
git add src/lib/credits src/lib/jobs/service.ts src/lib/jobs/service.test.ts
git commit -m "feat: add credit ledger and job service"
```

---

## 任务 6：添加 Mock Auth、队列配置和任务创建 Action

**文件：**
- 创建： `src/lib/auth/mock-session.ts`
- 创建： `src/lib/queue.ts`
- 创建： `src/app/actions/jobs.ts`
- 创建： `src/app/api/jobs/[jobId]/route.ts`

- [ ] **步骤 1：实现 mock session 辅助函数**

创建 `src/lib/auth/mock-session.ts`:

```ts
import { prisma } from "@/lib/db";

export async function getCurrentUser() {
  const email = process.env.MOCK_USER_EMAIL ? process.env.MOCK_USER_EMAIL : "demo@example.com";
  const user = await prisma.user.findUnique({
    where: { email },
    include: { creditAccount: true }
  });

  if (!user) {
    throw new Error(`Mock user not found: ${email}`);
  }

  return user;
}
```

- [ ] **步骤 2：实现queue setup**

创建 `src/lib/queue.ts`:

```ts
import { Queue } from "bullmq";
import IORedis from "ioredis";

export type OpeningPackageJobData = {
  jobId: string;
};

const redisUrl = process.env.REDIS_URL ? process.env.REDIS_URL : "redis://127.0.0.1:6379";

export const queueConnection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null
});

export const openingPackageQueue = new Queue<OpeningPackageJobData>("opening-package", {
  connection: queueConnection
});
```

- [ ] **步骤 3：实现job creation server action**

创建 `src/app/actions/jobs.ts`:

```ts
"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { openingPackageQueue } from "@/lib/queue";
import { getCurrentUser } from "@/lib/auth/mock-session";
import { createOpeningPackageJob } from "@/lib/jobs/service";

const CreateJobSchema = z.object({
  userPrompt: z.string().min(10, "创意至少需要 10 个字符"),
  selectedModel: z.string().min(1),
  targetPlatform: z.string().optional(),
  genre: z.string().optional(),
  tone: z.string().optional()
});

export async function createOpeningPackageJobAction(formData: FormData) {
  const parsed = CreateJobSchema.parse({
    userPrompt: formData.get("userPrompt"),
    selectedModel: formData.get("selectedModel"),
    targetPlatform: formData.get("targetPlatform") || undefined,
    genre: formData.get("genre") || undefined,
    tone: formData.get("tone") || undefined
  });

  const user = await getCurrentUser();
  const job = await createOpeningPackageJob({
    userId: user.id,
    userPrompt: parsed.userPrompt,
    selectedModel: parsed.selectedModel,
    constraints: {
      targetPlatform: parsed.targetPlatform,
      genre: parsed.genre,
      tone: parsed.tone
    }
  });

  await openingPackageQueue.add("generate", { jobId: job.id }, { jobId: job.id });
  redirect(`/jobs/${job.id}`);
}
```

- [ ] **步骤 4：实现任务轮询接口**

创建 `src/app/api/jobs/[jobId]/route.ts`:

```ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/mock-session";

export async function GET(_request: Request, context: { params: Promise<{ jobId: string }> }) {
  const user = await getCurrentUser();
  const { jobId } = await context.params;
  const job = await prisma.job.findFirst({
    where: { id: jobId, userId: user.id },
    include: {
      events: { orderBy: { createdAt: "asc" } },
      artifact: true,
      usages: true
    }
  });

  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  return NextResponse.json({
    id: job.id,
    status: job.status,
    selectedModel: job.selectedModel,
    estimatedUserPriceMicros: job.estimatedUserPriceMicros.toString(),
    actualUserPriceMicros: job.actualUserPriceMicros.toString(),
    errorCode: job.errorCode,
    errorMessage: job.errorMessage,
    events: job.events,
    artifact: job.artifact,
    usages: job.usages
  });
}
```

- [ ] **步骤 5：类型检查**

运行：

```bash
pnpm typecheck
```

预期：PASS。

- [ ] **步骤 6：提交**

```bash
git add src/lib/auth src/lib/queue.ts src/app/actions/jobs.ts src/app/api/jobs
git commit -m "feat: add job creation action and queue"
```

---

## 任务 7：实现 CLI Agent Runner 和 Mock Agent

**文件：**
- 创建： `scripts/mock-agent.ts`
- 创建： `src/lib/agent/runner.ts`
- 创建： `src/lib/agent/runner.test.ts`

- [ ] **步骤 1：编写失败的 runner test**

创建 `src/lib/agent/runner.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { runAgentCli } from "./runner";
import { buildAgentInput } from "@/lib/jobs/service";

describe("runAgentCli", () => {
  it("parses stage events and final artifact from the mock agent", async () => {
    const events = await runAgentCli({
      command: "pnpm mock-agent",
      workingDir: process.cwd(),
      timeoutMs: 30_000,
      input: buildAgentInput({
        jobId: "job_test",
        userId: "user_test",
        userPrompt: "旧城神明来信，少年靠改命升级",
        selectedModel: "mock-free",
        constraints: {}
      })
    });

    expect(events.some((event) => event.type === "stage_started")).toBe(true);
    expect(events.some((event) => event.type === "usage_reported")).toBe(true);
    expect(events.at(-1)?.type).toBe("final_artifact");
  });
});
```

- [ ] **步骤 2：运行 runner test and verify failure**

运行：

```bash
pnpm vitest run src/lib/agent/runner.test.ts
```

预期：FAIL，因为 `runner.ts` and `scripts/mock-agent.ts` do not exist.

- [ ] **步骤 3：实现Mock Agent**

创建 `scripts/mock-agent.ts`:

```ts
import { stdin, stdout } from "node:process";
import { AgentInputSchema } from "../src/lib/agent/schema";
import { openingPackageFixture } from "../src/lib/opening-package/fixtures";

async function readStdin() {
  const chunks: Buffer[] = [];
  for await (const chunk of stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

function emit(event: unknown) {
  stdout.write(`${JSON.stringify(event)}\n`);
}

const rawInput = await readStdin();
const input = AgentInputSchema.parse(JSON.parse(rawInput));

for (const stage of input.stages) {
  emit({
    type: "stage_started",
    job_id: input.job_id,
    stage,
    message: `开始：${stage}`
  });
  emit({
    type: "stage_completed",
    job_id: input.job_id,
    stage,
    message: `完成：${stage}`,
    summary: `Mock Agent 已完成 ${stage}`
  });
}

emit({
  type: "usage_reported",
  job_id: input.job_id,
  model: input.selected_model,
  input_tokens: 1200,
  output_tokens: 2400
});

emit({
  type: "final_artifact",
  job_id: input.job_id,
  artifact: openingPackageFixture
});
```

- [ ] **步骤 4：实现runner**

创建 `src/lib/agent/runner.ts`:

```ts
import { spawn } from "node:child_process";
import { AgentEvent, AgentEventSchema, AgentInput } from "@/lib/agent/schema";

export type RunAgentCliInput = {
  command: string;
  workingDir: string;
  timeoutMs: number;
  input: AgentInput;
};

export async function runAgentCli(config: RunAgentCliInput): Promise<AgentEvent[]> {
  const [binary, ...args] = config.command.split(" ");
  const child = spawn(binary, args, {
    cwd: config.workingDir,
    stdio: ["pipe", "pipe", "pipe"],
    env: process.env
  });

  const events: AgentEvent[] = [];
  let stdoutBuffer = "";
  let stderrBuffer = "";
  const timeout = setTimeout(() => {
    child.kill("SIGTERM");
  }, config.timeoutMs);

  child.stdout.on("data", (chunk: Buffer) => {
    stdoutBuffer += chunk.toString("utf8");
    const lines = stdoutBuffer.split("\n");
    const lastLine = lines.pop();
    stdoutBuffer = lastLine ? lastLine : "";
    for (const line of lines) {
      if (line.trim().length === 0) {
        continue;
      }
      events.push(AgentEventSchema.parse(JSON.parse(line)));
    }
  });

  child.stderr.on("data", (chunk: Buffer) => {
    stderrBuffer += chunk.toString("utf8");
  });

  child.stdin.write(JSON.stringify(config.input));
  child.stdin.end();

  const exitCode = await new Promise<number | null>((resolve) => {
    child.on("close", resolve);
  });
  clearTimeout(timeout);

  if (stdoutBuffer.trim().length > 0) {
    events.push(AgentEventSchema.parse(JSON.parse(stdoutBuffer)));
  }

  if (exitCode !== 0) {
    throw new Error(`Agent exited with ${exitCode}: ${stderrBuffer.slice(0, 1000)}`);
  }

  return events;
}
```

- [ ] **步骤 5：运行 runner test**

运行：

```bash
pnpm vitest run src/lib/agent/runner.test.ts
```

预期：PASS。

- [ ] **步骤 6：提交**

```bash
git add scripts/mock-agent.ts src/lib/agent/runner.ts src/lib/agent/runner.test.ts package.json
git commit -m "feat: add mock agent cli runner"
```

---

## 任务 8：实现 Worker 处理、事件持久化、用量记录和结算

**文件：**
- 创建： `src/worker/process-job.ts`
- 创建： `src/worker/process-job.test.ts`
- 创建： `src/worker/index.ts`

- [ ] **步骤 1：编写失败的 worker test**

创建 `src/worker/process-job.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";
import { handleAgentEvent } from "./process-job";
import { openingPackageFixture } from "@/lib/opening-package/fixtures";

const createTx = () => ({
  jobEvent: { create: vi.fn() },
  modelUsage: { create: vi.fn() },
  artifact: { upsert: vi.fn() }
});

describe("handleAgentEvent", () => {
  it("persists stage events", async () => {
    const tx = createTx();
    await handleAgentEvent(tx as never, {
      type: "stage_started",
      job_id: "job_123",
      stage: "idea_parsing",
      message: "开始解析"
    });

    expect(tx.jobEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        jobId: "job_123",
        type: "stage_started",
        stage: "idea_parsing",
        message: "开始解析"
      })
    });
  });

  it("persists final artifact", async () => {
    const tx = createTx();
    await handleAgentEvent(tx as never, {
      type: "final_artifact",
      job_id: "job_123",
      artifact: openingPackageFixture
    });

    expect(tx.artifact.upsert).toHaveBeenCalledWith({
      where: { jobId: "job_123" },
      update: { content: openingPackageFixture },
      create: {
        jobId: "job_123",
        type: "novel_opening_package",
        content: openingPackageFixture
      }
    });
  });
});
```

- [ ] **步骤 2：运行 worker test and verify failure**

运行：

```bash
pnpm vitest run src/worker/process-job.test.ts
```

预期：FAIL，因为 `process-job.ts` does not exist.

- [ ] **步骤 3：实现worker processor**

创建 `src/worker/process-job.ts`:

```ts
import type { Prisma } from "@prisma/client";
import { AgentEvent } from "@/lib/agent/schema";
import { runAgentCli } from "@/lib/agent/runner";
import { prisma } from "@/lib/db";
import { buildAgentInput } from "@/lib/jobs/service";
import { estimateJobPrice } from "@/lib/pricing";

type Tx = Prisma.TransactionClient;

export async function handleAgentEvent(tx: Tx, event: AgentEvent) {
  if (event.type === "stage_started" || event.type === "stage_progress" || event.type === "stage_completed") {
    await tx.jobEvent.create({
      data: {
        jobId: event.job_id,
        type: event.type,
        stage: event.stage,
        status: event.type === "stage_completed" ? "SUCCEEDED" : "RUNNING",
        message: event.message,
        payload: event
      }
    });
    return;
  }

  if (event.type === "warning") {
    await tx.jobEvent.create({
      data: {
        jobId: event.job_id,
        type: event.type,
        stage: event.stage,
        message: event.message,
        payload: event
      }
    });
    return;
  }

  if (event.type === "error") {
    await tx.jobEvent.create({
      data: {
        jobId: event.job_id,
        type: event.type,
        stage: event.stage,
        status: "FAILED",
        message: event.message,
        payload: event
      }
    });
    return;
  }

  if (event.type === "usage_reported") {
    const price = estimateJobPrice(event.model, {
      inputTokens: event.input_tokens,
      outputTokens: event.output_tokens
    });
    await tx.modelUsage.create({
      data: {
        jobId: event.job_id,
        model: event.model,
        inputTokens: event.input_tokens,
        outputTokens: event.output_tokens,
        providerCostMicros: BigInt(price.providerCostMicros),
        userPriceMicros: BigInt(price.userPriceMicros)
      }
    });
    return;
  }

  await tx.artifact.upsert({
    where: { jobId: event.job_id },
    update: { content: event.artifact },
    create: {
      jobId: event.job_id,
      type: "novel_opening_package",
      content: event.artifact
    }
  });
}

export async function processOpeningPackageJob(jobId: string) {
  const job = await prisma.job.findUniqueOrThrow({
    where: { id: jobId },
    include: {
      user: true,
      agentConfig: true
    }
  });

  if (job.status === "SUCCEEDED") {
    return;
  }

  await prisma.job.update({
    where: { id: jobId },
    data: { status: "RUNNING", startedAt: new Date() }
  });

  try {
    const input = buildAgentInput({
      jobId: job.id,
      userId: job.userId,
      userPrompt: job.userPrompt,
      selectedModel: job.selectedModel,
      constraints: job.constraints as Record<string, unknown>
    });
    const events = await runAgentCli({
      command: job.agentConfig.command,
      workingDir: job.agentConfig.workingDir,
      timeoutMs: job.agentConfig.timeoutMs,
      input
    });

    await prisma.$transaction(async (tx) => {
      for (const event of events) {
        await handleAgentEvent(tx, event);
      }

      const usages = await tx.modelUsage.findMany({ where: { jobId } });
      const actualProviderCostMicros = usages.reduce((sum, usage) => sum + usage.providerCostMicros, BigInt(0));
      const actualUserPriceMicros = usages.reduce((sum, usage) => sum + usage.userPriceMicros, BigInt(0));
      const finalCharge = actualUserPriceMicros > BigInt(0) ? actualUserPriceMicros : job.estimatedUserPriceMicros;
      const account = await tx.creditAccount.findUniqueOrThrow({ where: { userId: job.userId } });

      await tx.creditAccount.update({
        where: { userId: job.userId },
        data: {
          balanceMicros: account.balanceMicros + job.frozenMicros - finalCharge,
          frozenBalanceMicros: account.frozenBalanceMicros - job.frozenMicros
        }
      });

      await tx.ledgerEntry.create({
        data: {
          userId: job.userId,
          jobId,
          type: "CHARGE",
          amountMicros: finalCharge,
          reason: "Opening package final settlement",
          metadata: {
            actualProviderCostMicros: actualProviderCostMicros.toString(),
            actualUserPriceMicros: actualUserPriceMicros.toString()
          }
        }
      });

      await tx.job.update({
        where: { id: jobId },
        data: {
          status: "SUCCEEDED",
          actualProviderCostMicros,
          actualUserPriceMicros: finalCharge,
          completedAt: new Date()
        }
      });
    });
  } catch (error) {
    await prisma.$transaction(async (tx) => {
      const account = await tx.creditAccount.findUniqueOrThrow({ where: { userId: job.userId } });
      await tx.creditAccount.update({
        where: { userId: job.userId },
        data: {
          balanceMicros: account.balanceMicros + job.frozenMicros,
          frozenBalanceMicros: account.frozenBalanceMicros - job.frozenMicros
        }
      });
      await tx.ledgerEntry.create({
        data: {
          userId: job.userId,
          jobId,
          type: "RELEASE",
          amountMicros: job.frozenMicros,
          reason: "Opening package failed; frozen credit released",
          metadata: {}
        }
      });
      await tx.job.update({
        where: { id: jobId },
        data: {
          status: "FAILED",
          errorCode: "AGENT_FAILED",
          errorMessage: error instanceof Error ? error.message : "Unknown agent failure",
          completedAt: new Date()
        }
      });
    });
  }
}
```

- [ ] **步骤 4：实现 Worker 入口**

创建 `src/worker/index.ts`:

```ts
import { Worker } from "bullmq";
import { queueConnection } from "@/lib/queue";
import { processOpeningPackageJob } from "./process-job";

const worker = new Worker(
  "opening-package",
  async (job) => {
    await processOpeningPackageJob(job.data.jobId);
  },
  { connection: queueConnection }
);

worker.on("completed", (job) => {
  console.log(`Opening package job completed: ${job.id}`);
});

worker.on("failed", (job, error) => {
  console.error(`Opening package job failed: ${job?.id}`, error);
});
```

- [ ] **步骤 5：运行 Worker 测试**

运行：

```bash
pnpm vitest run src/worker/process-job.test.ts
```

预期：PASS。

- [ ] **步骤 6：提交**

```bash
git add src/worker
git commit -m "feat: process opening package jobs"
```

---

## 任务 9：构建用户应用壳、新建任务页、进度页和结果视图

**文件：**
- 创建： `src/app/layout.tsx`
- 创建： `src/app/globals.css`
- 创建： `src/app/page.tsx`
- 创建： `src/app/jobs/new/page.tsx`
- 创建： `src/app/jobs/[jobId]/page.tsx`
- 创建： `src/components/app-shell.tsx`
- 创建： `src/components/model-price-card.tsx`
- 创建： `src/components/job-stage-list.tsx`
- 创建： `src/components/opening-package-view.tsx`

- [ ] **步骤 1：创建根布局和全局样式**

创建 `src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Novel PA",
  description: "中文网文 AI 开书包生成平台"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
```

创建 `src/app/globals.css`:

```css
:root {
  color-scheme: light;
  --bg: #f7f7f4;
  --surface: #ffffff;
  --ink: #1f2933;
  --muted: #64748b;
  --line: #d8dee6;
  --accent: #0f766e;
  --accent-strong: #115e59;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: Arial, "PingFang SC", "Microsoft YaHei", sans-serif;
}

a {
  color: inherit;
  text-decoration: none;
}

button,
input,
select,
textarea {
  font: inherit;
}

.page {
  max-width: 1180px;
  margin: 0 auto;
  padding: 24px;
}

.panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 20px;
}

.muted {
  color: var(--muted);
}
```

- [ ] **步骤 2：创建 app shell**

创建 `src/components/app-shell.tsx`:

```tsx
import Link from "next/link";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header style={{ borderBottom: "1px solid var(--line)", background: "var(--surface)" }}>
        <nav className="page" style={{ display: "flex", alignItems: "center", gap: 18, paddingTop: 14, paddingBottom: 14 }}>
          <Link href="/" style={{ fontWeight: 700 }}>AI Novel PA</Link>
          <Link href="/jobs/new">新建开书包</Link>
          <Link href="/admin">管理后台</Link>
        </nav>
      </header>
      <main className="page">{children}</main>
    </>
  );
}
```

- [ ] **步骤 3：创建仪表盘页面**

创建 `src/app/page.tsx`:

```tsx
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { getCurrentUser } from "@/lib/auth/mock-session";

export default async function HomePage() {
  const user = await getCurrentUser();
  return (
    <AppShell>
      <section className="panel">
        <p className="muted">当前用户：{user.email}</p>
        <h1>中文网文 AI 开书包生成平台</h1>
        <p>提交创意、选择模型，系统会异步生成题材定位、人设、大纲和黄金三章。</p>
        <Link href="/jobs/new" style={{ display: "inline-block", marginTop: 16, color: "white", background: "var(--accent)", padding: "10px 14px", borderRadius: 6 }}>
          新建开书包
        </Link>
      </section>
    </AppShell>
  );
}
```

- [ ] **步骤 4：创建 model card and new job page**

创建 `src/components/model-price-card.tsx`:

```tsx
import { ModelPricing } from "@/config/model-pricing";

export function ModelPriceCard({ model }: { model: ModelPricing }) {
  return (
    <label className="panel" style={{ display: "block", cursor: "pointer" }}>
      <input type="radio" name="selectedModel" value={model.id} defaultChecked={model.id === "deepseek-chat"} />
      <strong style={{ marginLeft: 8 }}>{model.displayName}</strong>
      <p className="muted">{model.recommendedUse}</p>
      <p className="muted">毛利率：{model.grossMarginBps / 100}%</p>
    </label>
  );
}
```

创建 `src/app/jobs/new/page.tsx`:

```tsx
import { createOpeningPackageJobAction } from "@/app/actions/jobs";
import { MODEL_PRICING } from "@/config/model-pricing";
import { AppShell } from "@/components/app-shell";
import { ModelPriceCard } from "@/components/model-price-card";

export default function NewJobPage() {
  return (
    <AppShell>
      <h1>新建开书包</h1>
      <form action={createOpeningPackageJobAction} className="panel" style={{ display: "grid", gap: 16 }}>
        <label>
          <strong>创意</strong>
          <textarea name="userPrompt" rows={6} required minLength={10} style={{ width: "100%", marginTop: 8 }} placeholder="例如：废土修仙，主角靠修复旧神像升级。" />
        </label>
        <label>
          <strong>目标平台</strong>
          <input name="targetPlatform" style={{ width: "100%", marginTop: 8 }} placeholder="番茄 / 起点 / 七猫" />
        </label>
        <label>
          <strong>题材</strong>
          <input name="genre" style={{ width: "100%", marginTop: 8 }} placeholder="都市异能 / 玄幻 / 悬疑" />
        </label>
        <label>
          <strong>语气</strong>
          <input name="tone" style={{ width: "100%", marginTop: 8 }} placeholder="爽文 / 克制 / 轻松" />
        </label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
          {MODEL_PRICING.filter((model) => model.enabled).map((model) => (
            <ModelPriceCard key={model.id} model={model} />
          ))}
        </div>
        <button type="submit" style={{ color: "white", background: "var(--accent)", border: 0, padding: "12px 16px", borderRadius: 6 }}>
          创建任务
        </button>
      </form>
    </AppShell>
  );
}
```

- [ ] **步骤 5：创建 progress and artifact components**

创建 `src/components/job-stage-list.tsx`:

```tsx
import { JOB_STAGE_LABELS, JobStage } from "@/lib/jobs/stages";

type EventLike = {
  id: string;
  type: string;
  stage: string | null;
  message: string;
};

export function JobStageList({ events }: { events: EventLike[] }) {
  return (
    <ol style={{ display: "grid", gap: 10, paddingLeft: 20 }}>
      {Object.entries(JOB_STAGE_LABELS).map(([stage, label]) => {
        const event = events.findLast((item) => item.stage === stage);
        return (
          <li key={stage}>
            <strong>{label}</strong>
            <div className="muted">{event && event.message ? event.message : "等待中"}</div>
          </li>
        );
      })}
    </ol>
  );
}
```

创建 `src/components/opening-package-view.tsx`:

```tsx
import { OpeningPackage } from "@/lib/opening-package/schema";

export function OpeningPackageView({ artifact }: { artifact: OpeningPackage }) {
  return (
    <article style={{ display: "grid", gap: 18 }}>
      <section className="panel">
        <h2>书名候选</h2>
        <ul>{artifact.titles.map((title) => <li key={title}>{title}</li>)}</ul>
        <p><strong>一句话卖点：</strong>{artifact.logline}</p>
        <p>{artifact.synopsis}</p>
      </section>
      <section className="panel">
        <h2>市场定位</h2>
        <p>{artifact.market_positioning.genre}</p>
        <p>{artifact.market_positioning.target_readers}</p>
        <p>{artifact.market_positioning.platform_fit}</p>
      </section>
      <section className="panel">
        <h2>黄金三章</h2>
        {artifact.sample_chapters.map((chapter) => (
          <div key={chapter.chapter}>
            <h3>{chapter.title}</h3>
            <p>{chapter.content}</p>
          </div>
        ))}
      </section>
    </article>
  );
}
```

- [ ] **步骤 6：创建 job detail page**

创建 `src/app/jobs/[jobId]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { JobStageList } from "@/components/job-stage-list";
import { OpeningPackageView } from "@/components/opening-package-view";
import { getCurrentUser } from "@/lib/auth/mock-session";
import { prisma } from "@/lib/db";
import { OpeningPackageSchema } from "@/lib/opening-package/schema";

export default async function JobPage({ params }: { params: Promise<{ jobId: string }> }) {
  const user = await getCurrentUser();
  const { jobId } = await params;
  const job = await prisma.job.findFirst({
    where: { id: jobId, userId: user.id },
    include: {
      events: { orderBy: { createdAt: "asc" } },
      artifact: true
    }
  });

  if (!job) {
    notFound();
  }

  const artifact = job.artifact ? OpeningPackageSchema.parse(job.artifact.content) : null;

  return (
    <AppShell>
      <h1>开书包任务</h1>
      <section className="panel">
        <p>状态：{job.status}</p>
        <p className="muted">模型：{job.selectedModel}</p>
      </section>
      <section className="panel" style={{ marginTop: 16 }}>
        <h2>阶段进度</h2>
        <JobStageList events={job.events} />
      </section>
      {artifact ? (
        <section style={{ marginTop: 16 }}>
          <OpeningPackageView artifact={artifact} />
        </section>
      ) : (
        <p className="muted">任务完成后会显示开书包成果。刷新页面可查看最新状态。</p>
      )}
    </AppShell>
  );
}
```

- [ ] **步骤 7：运行 build**

运行：

```bash
pnpm build
```

预期：PASS。

- [ ] **步骤 8：提交**

```bash
git add src/app src/components
git commit -m "feat: add user job flow UI"
```

---

## 任务 10：添加导出接口和管理后台页面

**文件：**
- 创建： `src/app/api/jobs/[jobId]/export/route.ts`
- 创建： `src/app/admin/page.tsx`
- 创建： `src/app/admin/models/page.tsx`
- 创建： `src/app/admin/agents/page.tsx`
- 创建： `src/app/admin/jobs/page.tsx`
- 创建： `src/app/admin/users/page.tsx`
- 创建： `src/app/actions/admin.ts`

- [ ] **步骤 1：实现导出接口**

创建 `src/app/api/jobs/[jobId]/export/route.ts`:

```ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/mock-session";
import { OpeningPackageSchema } from "@/lib/opening-package/schema";

function toMarkdown(artifact: ReturnType<typeof OpeningPackageSchema.parse>) {
  return [
    `# ${artifact.titles[0]}`,
    "",
    `## 一句话卖点`,
    artifact.logline,
    "",
    `## 简介`,
    artifact.synopsis,
    "",
    `## 黄金三章`,
    ...artifact.sample_chapters.flatMap((chapter) => [
      `### ${chapter.title}`,
      chapter.content,
      ""
    ])
  ].join("\n");
}

export async function GET(request: Request, context: { params: Promise<{ jobId: string }> }) {
  const user = await getCurrentUser();
  const { jobId } = await context.params;
  const url = new URL(request.url);
  const format = url.searchParams.get("format") || "json";
  const job = await prisma.job.findFirst({
    where: { id: jobId, userId: user.id },
    include: { artifact: true }
  });

  if (!job?.artifact) {
    return NextResponse.json({ error: "Artifact not found" }, { status: 404 });
  }

  const artifact = OpeningPackageSchema.parse(job.artifact.content);
  if (format === "md") {
    return new Response(toMarkdown(artifact), {
      headers: {
        "content-type": "text/markdown; charset=utf-8"
      }
    });
  }

  return NextResponse.json(artifact);
}
```

- [ ] **步骤 2：实现管理后台 actions**

创建 `src/app/actions/admin.ts`:

```ts
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";

const GrantCreditSchema = z.object({
  userId: z.string().min(1),
  amountMicros: z.coerce.number().int().positive()
});

export async function grantCreditsAction(formData: FormData) {
  const input = GrantCreditSchema.parse({
    userId: formData.get("userId"),
    amountMicros: formData.get("amountMicros")
  });

  await prisma.$transaction(async (tx) => {
    const account = await tx.creditAccount.findUniqueOrThrow({ where: { userId: input.userId } });
    await tx.creditAccount.update({
      where: { userId: input.userId },
      data: { balanceMicros: account.balanceMicros + BigInt(input.amountMicros) }
    });
    await tx.ledgerEntry.create({
      data: {
        userId: input.userId,
        type: "GRANT",
        amountMicros: BigInt(input.amountMicros),
        reason: "Admin test credit grant",
        metadata: {}
      }
    });
  });

  revalidatePath("/admin/users");
}
```

- [ ] **步骤 3：实现管理后台概览**

创建 `src/app/admin/page.tsx`:

```tsx
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { prisma } from "@/lib/db";

export default async function AdminPage() {
  const [users, jobs, agents] = await Promise.all([
    prisma.user.count(),
    prisma.job.count(),
    prisma.agentConfig.count()
  ]);

  return (
    <AppShell>
      <h1>管理后台</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
        <section className="panel">用户：{users}</section>
        <section className="panel">任务：{jobs}</section>
        <section className="panel">Agent：{agents}</section>
      </div>
      <p style={{ marginTop: 16 }}>
        <Link href="/admin/users">用户额度</Link> · <Link href="/admin/models">模型价格</Link> · <Link href="/admin/agents">Agent 配置</Link> · <Link href="/admin/jobs">任务</Link>
      </p>
    </AppShell>
  );
}
```

- [ ] **步骤 4：实现管理后台列表页**

创建 `src/app/admin/models/page.tsx`:

```tsx
import { AppShell } from "@/components/app-shell";
import { MODEL_PRICING } from "@/config/model-pricing";

export default function AdminModelsPage() {
  return (
    <AppShell>
      <h1>模型价格</h1>
      <div style={{ display: "grid", gap: 12 }}>
        {MODEL_PRICING.map((model) => (
          <section className="panel" key={model.id}>
            <h2>{model.displayName}</h2>
            <p className="muted">{model.provider} / {model.providerModelId}</p>
            <p>输入：{model.inputTokenCostPerMillionMicros} microUSD / million tokens</p>
            <p>输出：{model.outputTokenCostPerMillionMicros} microUSD / million tokens</p>
            <p>毛利率：{model.grossMarginBps / 100}%</p>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
```

创建 `src/app/admin/agents/page.tsx`:

```tsx
import { AppShell } from "@/components/app-shell";
import { prisma } from "@/lib/db";

export default async function AdminAgentsPage() {
  const agents = await prisma.agentConfig.findMany({ orderBy: { createdAt: "asc" } });
  return (
    <AppShell>
      <h1>Agent 配置</h1>
      <div style={{ display: "grid", gap: 12 }}>
        {agents.map((agent) => (
          <section className="panel" key={agent.id}>
            <h2>{agent.displayName}</h2>
            <p className="muted">{agent.id} / {agent.version}</p>
            <p>命令：{agent.command}</p>
            <p>工作目录：{agent.workingDir}</p>
            <p>启用：{agent.enabled ? "是" : "否"}</p>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
```

创建 `src/app/admin/jobs/page.tsx`:

```tsx
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { prisma } from "@/lib/db";

export default async function AdminJobsPage() {
  const jobs = await prisma.job.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { user: true }
  });

  return (
    <AppShell>
      <h1>任务</h1>
      <div style={{ display: "grid", gap: 12 }}>
        {jobs.map((job) => (
          <section className="panel" key={job.id}>
            <Link href={`/jobs/${job.id}`}><strong>{job.id}</strong></Link>
            <p className="muted">{job.user.email} / {job.status} / {job.selectedModel}</p>
            <p>预估售价：{job.estimatedUserPriceMicros.toString()} microUSD</p>
            <p>实际售价：{job.actualUserPriceMicros.toString()} microUSD</p>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
```

创建 `src/app/admin/users/page.tsx`:

```tsx
import { grantCreditsAction } from "@/app/actions/admin";
import { AppShell } from "@/components/app-shell";
import { prisma } from "@/lib/db";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    include: { creditAccount: true },
    orderBy: { createdAt: "asc" }
  });

  return (
    <AppShell>
      <h1>用户额度</h1>
      <div style={{ display: "grid", gap: 12 }}>
        {users.map((user) => (
          <section className="panel" key={user.id}>
            <h2>{user.email}</h2>
            <p>可用：{user.creditAccount ? user.creditAccount.balanceMicros.toString() : "0"} microUSD</p>
            <p>冻结：{user.creditAccount ? user.creditAccount.frozenBalanceMicros.toString() : "0"} microUSD</p>
            <form action={grantCreditsAction} style={{ display: "flex", gap: 8 }}>
              <input type="hidden" name="userId" value={user.id} />
              <input name="amountMicros" type="number" min="1" defaultValue="1000000" />
              <button type="submit">发放测试额度</button>
            </form>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
```

- [ ] **步骤 5：运行 build**

运行：

```bash
pnpm build
```

预期：PASS。

- [ ] **步骤 6：提交**

```bash
git add src/app/api/jobs src/app/admin src/app/actions/admin.ts
git commit -m "feat: add exports and admin pages"
```

---

## 任务 11：添加 E2E Happy Path 和本地运行说明

**文件：**
- 创建： `tests/e2e/opening-package.spec.ts`
- 修改： `README.md`
- 修改： `AGENTS.md`

- [ ] **步骤 1：创建 Playwright 主流程测试**

创建 `tests/e2e/opening-package.spec.ts`:

```ts
import { test, expect } from "@playwright/test";

test("user creates an opening package job", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "中文网文 AI 开书包生成平台" })).toBeVisible();

  await page.getByRole("link", { name: "新建开书包" }).click();
  await page.getByLabel("创意").fill("旧城神明来信，少年靠改命升级，目标是番茄爽文读者。");
  await page.getByLabel("目标平台").fill("番茄");
  await page.getByLabel("题材").fill("都市异能");
  await page.getByLabel("语气").fill("爽文");
  await page.getByRole("button", { name: "创建任务" }).click();

  await expect(page.getByRole("heading", { name: "开书包任务" })).toBeVisible();
});
```

- [ ] **步骤 2：更新README local run instructions**

添加this section to `README.md` after "当前状态":

````md
## 本地开发

需要本地 Postgres 和 Redis。

```bash
cp .env.example .env
pnpm install
pnpm db:generate
pnpm db:migrate --name init
pnpm db:seed
pnpm dev
```

另开一个终端启动 Worker：

```bash
pnpm worker
```

运行测试：

```bash
pnpm test
pnpm test:e2e
```
````

- [ ] **步骤 3：更新AGENTS with execution note**

添加this section to `AGENTS.md` after "当前项目阶段":

```md
## 实施计划

当前 MVP 实施计划位于：

- `docs/superpowers/plans/2026-05-26-ai-novel-platform-mvp.md`

执行该计划时，按任务顺序推进。每个任务完成后运行该任务列出的验证命令，并创建对应提交。
```

- [ ] **步骤 4：运行 E2E prerequisites**

运行：

```bash
pnpm db:generate
pnpm db:migrate --name init
pnpm db:seed
```

预期：所有命令成功。

- [ ] **步骤 5：运行单元测试和 E2E 测试**

运行：

```bash
pnpm test
pnpm test:e2e
```

预期：PASS。

- [ ] **步骤 6：提交**

```bash
git add tests/e2e/opening-package.spec.ts README.md AGENTS.md
git commit -m "test: add opening package happy path"
```

---

## 任务 12：最终验证和 MVP 交付

**文件：**
- 修改 only files needed to fix failures found by the verification commands.

- [ ] **步骤 1：运行 full verification**

运行：

```bash
pnpm test
pnpm build
pnpm test:e2e
```

预期：所有命令通过。

- [ ] **步骤 2：检查 git 状态**

运行：

```bash
git status --short
```

预期：no unstaged or staged changes.

- [ ] **步骤 3：启动本地应用和 Worker 做手动冒烟测试**

Terminal 1:

```bash
pnpm dev
```

Terminal 2:

```bash
pnpm worker
```

Open `http://127.0.0.1:3000`, create a job with this prompt:

```text
旧城神明来信，少年靠改命升级，目标是番茄爽文读者。
```

预期：the job detail page shows stage progress and, after Worker completion, renders the opening package fixture.

- [ ] **步骤 4：提交 final fixes if verification changed files**

If verification required code changes, run:

```bash
git add .
git commit -m "fix: stabilize mvp verification"
```

预期：仅在确实有文件变化时创建提交。

---

## 自检

### 规格覆盖

- 中文网文开书包：由任务 2, 7, 9, 和 10 覆盖。
- 用户登录和测试额度：由任务 4, 5, 6, 和 10 覆盖。
- 用户直接选择模型：由任务 3 和 9 覆盖。
- 80% 毛利率配置化计费：由任务 3 和任务 8 的结算逻辑覆盖。
- 异步任务和阶段进度：由任务 6, 8, 和 9 覆盖。
- 管理员替换 Agent 工程：由任务 4, 7, 8, 和 10 覆盖。
- CLI Agent 标准输入输出协议：由任务 2 和 7 覆盖。
- 错误处理和幂等结算基础：由任务 5 和 8 覆盖。
- 可观测性数据：由任务 4 的 Prisma 模型和任务 8 的持久化逻辑覆盖。
- Mock Agent 主流程：由任务 7, 8, 和 11 覆盖。

### MVP 明确不做的内容

- 不实现真实支付。
- 不实现公开插件市场。
- 不实现用户上传 Agent 工程。
- 不实现完整长篇续写工作流。
- 不实现不可信 Agent 沙箱。
- 不实现逐阶段人工审批。
