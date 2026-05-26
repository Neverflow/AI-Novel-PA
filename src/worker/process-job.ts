import type { Prisma } from "@prisma/client";
import type { AgentEvent } from "@/lib/agent/schema";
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
        payload: event,
      },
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
        payload: event,
      },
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
        payload: event,
      },
    });
    return;
  }

  if (event.type === "usage_reported") {
    const price = estimateJobPrice(event.model, {
      inputTokens: event.input_tokens,
      outputTokens: event.output_tokens,
    });
    await tx.modelUsage.create({
      data: {
        jobId: event.job_id,
        model: event.model,
        inputTokens: event.input_tokens,
        outputTokens: event.output_tokens,
        providerCostMicros: BigInt(price.providerCostMicros),
        userPriceMicros: BigInt(price.userPriceMicros),
      },
    });
    return;
  }

  if (event.type === "final_artifact") {
    await tx.artifact.upsert({
      where: { jobId: event.job_id },
      update: { content: event.artifact },
      create: {
        jobId: event.job_id,
        type: "novel_opening_package",
        content: event.artifact,
      },
    });
  }
}

export async function processOpeningPackageJob(jobId: string) {
  const job = await prisma.job.findUniqueOrThrow({
    where: { id: jobId },
    include: {
      user: true,
      agentConfig: true,
    },
  });

  if (job.status === "SUCCEEDED") {
    return;
  }

  await prisma.job.update({
    where: { id: jobId },
    data: { status: "RUNNING", startedAt: new Date() },
  });

  try {
    const input = buildAgentInput({
      jobId: job.id,
      userId: job.userId,
      userPrompt: job.userPrompt,
      selectedModel: job.selectedModel,
      constraints: job.constraints as Record<string, unknown>,
    });
    const events = await runAgentCli({
      command: job.agentConfig.command,
      workingDir: job.agentConfig.workingDir,
      timeoutMs: job.agentConfig.timeoutMs,
      input,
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
          frozenBalanceMicros: account.frozenBalanceMicros - job.frozenMicros,
        },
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
            actualUserPriceMicros: actualUserPriceMicros.toString(),
          },
        },
      });

      await tx.job.update({
        where: { id: jobId },
        data: {
          status: "SUCCEEDED",
          actualProviderCostMicros,
          actualUserPriceMicros: finalCharge,
          completedAt: new Date(),
        },
      });
    });
  } catch (error) {
    await prisma.$transaction(async (tx) => {
      const account = await tx.creditAccount.findUniqueOrThrow({ where: { userId: job.userId } });
      await tx.creditAccount.update({
        where: { userId: job.userId },
        data: {
          balanceMicros: account.balanceMicros + job.frozenMicros,
          frozenBalanceMicros: account.frozenBalanceMicros - job.frozenMicros,
        },
      });
      await tx.ledgerEntry.create({
        data: {
          userId: job.userId,
          jobId,
          type: "RELEASE",
          amountMicros: job.frozenMicros,
          reason: "Opening package failed; frozen credit released",
          metadata: {},
        },
      });
      await tx.job.update({
        where: { id: jobId },
        data: {
          status: "FAILED",
          errorCode: "AGENT_FAILED",
          errorMessage: error instanceof Error ? error.message : "Unknown agent failure",
          completedAt: new Date(),
        },
      });
    });
  }
}
