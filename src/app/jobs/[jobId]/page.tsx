import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { JobStageList } from "@/components/job-stage-list";
import { OpeningPackageView } from "@/components/opening-package-view";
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
