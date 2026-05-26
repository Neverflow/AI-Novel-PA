import { AdminDashboardView } from "@/components/admin-dashboard-view";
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
      <AdminDashboardView
        users={users}
        jobs={jobs}
        agents={agents}
        providerCostMicros={providerCostMicros.toString()}
        userPriceMicros={userPriceMicros.toString()}
      />
    </AppShell>
  );
}
