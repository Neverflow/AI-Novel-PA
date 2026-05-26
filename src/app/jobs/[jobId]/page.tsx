import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { JobDetailView } from "@/components/job-detail-view";
import { getCurrentUser } from "@/lib/auth/mock-session";
import { prisma } from "@/lib/db";
import { OpeningPackageSchema } from "@/lib/opening-package/schema";

export const dynamic = "force-dynamic";

export default async function JobPage({ params }: { params: Promise<{ jobId: string }> }) {
  const user = await getCurrentUser();
  const { jobId } = await params;
  const job = await prisma.job.findFirst({
    where: { id: jobId, userId: user.id },
    include: {
      events: { orderBy: { createdAt: "asc" } },
      artifact: true,
    },
  });

  if (!job) {
    notFound();
  }

  const artifact = job.artifact ? OpeningPackageSchema.parse(job.artifact.content) : null;

  return (
    <AppShell>
      <JobDetailView
        job={{ id: job.id, status: job.status, selectedModel: job.selectedModel }}
        events={job.events.map((event) => ({
          id: event.id,
          type: event.type,
          stage: event.stage,
          message: event.message,
        }))}
        artifact={artifact}
      />
    </AppShell>
  );
}
