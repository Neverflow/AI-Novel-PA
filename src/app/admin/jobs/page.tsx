import Link from "next/link";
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
      <h1>任务</h1>
      <div className="stack">
        {jobs.map((job) => (
          <section className="panel" key={job.id}>
            <Link href={`/jobs/${job.id}`}>
              <strong>{job.id}</strong>
            </Link>
            <p className="muted">
              {job.user.email} / {job.status} / {job.selectedModel}
            </p>
            <p>预估售价：{job.estimatedUserPriceMicros.toString()} microUSD</p>
            <p>实际售价：{job.actualUserPriceMicros.toString()} microUSD</p>
            {job.errorMessage ? <p>错误：{job.errorMessage}</p> : null}
          </section>
        ))}
      </div>
    </AppShell>
  );
}
