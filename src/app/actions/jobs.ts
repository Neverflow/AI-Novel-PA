"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/mock-session";
import { createOpeningPackageJob } from "@/lib/jobs/service";
import { getOpeningPackageQueue } from "@/lib/queue";

const CreateJobSchema = z.object({
  userPrompt: z.string().min(10, "创意至少需要 10 个字符"),
  selectedModel: z.string().min(1),
  targetPlatform: z.string().optional(),
  genre: z.string().optional(),
  tone: z.string().optional(),
});

export async function createOpeningPackageJobAction(formData: FormData) {
  const parsed = CreateJobSchema.parse({
    userPrompt: formData.get("userPrompt"),
    selectedModel: formData.get("selectedModel"),
    targetPlatform: formData.get("targetPlatform") || undefined,
    genre: formData.get("genre") || undefined,
    tone: formData.get("tone") || undefined,
  });

  const user = await getCurrentUser();
  const job = await createOpeningPackageJob({
    userId: user.id,
    userPrompt: parsed.userPrompt,
    selectedModel: parsed.selectedModel,
    constraints: {
      targetPlatform: parsed.targetPlatform,
      genre: parsed.genre,
      tone: parsed.tone,
    },
  });

  await getOpeningPackageQueue().add("generate", { jobId: job.id }, { jobId: job.id });
  redirect(`/jobs/${job.id}`);
}
