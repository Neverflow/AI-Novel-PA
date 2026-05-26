import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [users, jobs, agents, usages] = await Promise.all([
    prisma.user.count(),
    prisma.job.count(),
    prisma.agentConfig.count(),
    prisma.modelUsage.findMany(),
  ]);

  const providerCostMicros = usages.reduce((sum, usage) => sum + usage.providerCostMicros, 0n);
  const userPriceMicros = usages.reduce((sum, usage) => sum + usage.userPriceMicros, 0n);

  return (
    <AppShell>
      <h1>管理后台</h1>
      <div className="metric-grid">
        <section className="panel">用户：{users}</section>
        <section className="panel">任务：{jobs}</section>
        <section className="panel">Agent：{agents}</section>
        <section className="panel">
          收入 / 成本：{userPriceMicros.toString()} / {providerCostMicros.toString()} microUSD
        </section>
      </div>
      <nav className="link-row" aria-label="管理后台导航">
        <Link href="/admin/users">用户额度</Link>
        <Link href="/admin/models">模型价格</Link>
        <Link href="/admin/agents">Agent 配置</Link>
        <Link href="/admin/jobs">任务</Link>
      </nav>
    </AppShell>
  );
}
