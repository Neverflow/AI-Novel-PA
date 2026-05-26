import { AppShell } from "@/components/app-shell";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminAgentsPage() {
  const agents = await prisma.agentConfig.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <AppShell>
      <h1>Agent 配置</h1>
      <div className="stack">
        {agents.map((agent) => (
          <section className="panel" key={agent.id}>
            <h2>{agent.displayName}</h2>
            <p className="muted">
              {agent.id} / {agent.version}
            </p>
            <p>命令：{agent.command}</p>
            <p>工作目录：{agent.workingDir}</p>
            <p>支持类型：{agent.supportedType}</p>
            <p>超时：{agent.timeoutMs} ms</p>
            <p>启用：{agent.enabled ? "是" : "否"}</p>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
