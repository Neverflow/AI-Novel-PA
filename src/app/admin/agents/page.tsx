import { AdminAgentsView } from "@/components/admin-agents-view";
import { AppShell } from "@/components/app-shell";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminAgentsPage() {
  const agents = await prisma.agentConfig.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <AppShell>
      <AdminAgentsView
        agents={agents.map((agent) => ({
          id: agent.id,
          displayName: agent.displayName,
          version: agent.version,
          command: agent.command,
          workingDir: agent.workingDir,
          supportedType: agent.supportedType,
          timeoutMs: agent.timeoutMs,
          enabled: agent.enabled,
        }))}
      />
    </AppShell>
  );
}
