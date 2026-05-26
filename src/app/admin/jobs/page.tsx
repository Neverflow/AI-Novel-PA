import { AdminJobsView } from "@/components/admin-jobs-view";
import { AppShell } from "@/components/app-shell";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminJobsPage() {
  const jobs = await prisma.job.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { user: true },
  });

  return (
    <AppShell>
      <AdminJobsView
        jobs={jobs.map((job) => ({
          id: job.id,
          userEmail: job.user.email,
          status: job.status,
          selectedModel: job.selectedModel,
          estimatedUserPriceMicros: job.estimatedUserPriceMicros.toString(),
          actualUserPriceMicros: job.actualUserPriceMicros.toString(),
          errorMessage: job.errorMessage,
        }))}
      />
    </AppShell>
  );
}
