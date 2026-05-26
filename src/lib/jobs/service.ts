import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { AgentInput } from "@/lib/agent/schema";
import { JOB_STAGES } from "@/lib/jobs/stages";
import { estimateJobPrice } from "@/lib/pricing";

export function estimateOpeningPackageTokens() {
  return {
    inputTokens: 80_000,
    outputTokens: 120_000,
  };
}

export function buildAgentInput(input: {
  jobId: string;
  userId: string;
  userPrompt: string;
  selectedModel: string;
  constraints: Record<string, unknown>;
}): AgentInput {
  return {
    job_id: input.jobId,
    artifact_type: "novel_opening_package",
    locale: "zh-CN",
    market: "chinese_web_novel",
    user_prompt: input.userPrompt,
    constraints: input.constraints,
    selected_model: input.selectedModel,
    model_gateway_ref: `local://model-gateway/${input.jobId}`,
    stages: [...JOB_STAGES],
    output_schema_version: "opening-package.v1",
    metadata: {
      user_id: input.userId,
    },
  };
}

export async function createOpeningPackageJob(input: {
  userId: string;
  userPrompt: string;
  selectedModel: string;
  constraints: Record<string, unknown>;
}) {
  const agentConfig = await prisma.agentConfig.findFirstOrThrow({
    where: { enabled: true, supportedType: "novel_opening_package" },
    orderBy: { createdAt: "asc" },
  });
  const estimate = estimateOpeningPackageTokens();
  const price = estimateJobPrice(input.selectedModel, {
    inputTokens: estimate.inputTokens,
    outputTokens: estimate.outputTokens,
  });

  return prisma.$transaction(async (tx) => {
    const account = await tx.creditAccount.findUniqueOrThrow({
      where: { userId: input.userId },
    });

    if (account.balanceMicros < BigInt(price.userPriceMicros)) {
      throw new Error("Insufficient credit");
    }

    const job = await tx.job.create({
      data: {
        userId: input.userId,
        agentConfigId: agentConfig.id,
        userPrompt: input.userPrompt,
        constraints: input.constraints as Prisma.InputJsonObject,
        selectedModel: input.selectedModel,
        estimateInputTokens: estimate.inputTokens,
        estimateOutputTokens: estimate.outputTokens,
        estimatedProviderCostMicros: BigInt(price.providerCostMicros),
        estimatedUserPriceMicros: BigInt(price.userPriceMicros),
        frozenMicros: BigInt(price.userPriceMicros),
      },
    });

    await tx.creditAccount.update({
      where: { userId: input.userId },
      data: {
        balanceMicros: account.balanceMicros - BigInt(price.userPriceMicros),
        frozenBalanceMicros: account.frozenBalanceMicros + BigInt(price.userPriceMicros),
      },
    });

    await tx.ledgerEntry.create({
      data: {
        userId: input.userId,
        jobId: job.id,
        type: "FREEZE",
        amountMicros: BigInt(price.userPriceMicros),
        reason: "Opening package estimate freeze",
        metadata: price,
      },
    });

    return job;
  });
}
