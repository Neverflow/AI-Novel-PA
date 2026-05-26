import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/mock-session";
import { prisma } from "@/lib/db";

export async function GET(_request: Request, context: { params: Promise<{ jobId: string }> }) {
  const user = await getCurrentUser();
  const { jobId } = await context.params;
  const job = await prisma.job.findFirst({
    where: { id: jobId, userId: user.id },
    include: {
      events: { orderBy: { createdAt: "asc" } },
      artifact: true,
      usages: true,
    },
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
    usages: job.usages,
  });
}
