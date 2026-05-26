import { z } from "zod";
import { OpeningPackageSchema } from "@/lib/opening-package/schema";

export const AgentInputSchema = z.object({
  job_id: z.string().min(1),
  artifact_type: z.literal("novel_opening_package"),
  locale: z.literal("zh-CN"),
  market: z.literal("chinese_web_novel"),
  user_prompt: z.string().min(1),
  constraints: z.record(z.unknown()).default({}),
  selected_model: z.string().min(1),
  model_gateway_ref: z.string().min(1),
  stages: z.array(z.string().min(1)).min(1),
  output_schema_version: z.literal("opening-package.v1"),
  metadata: z.record(z.unknown()).default({}),
});

const StageEventSchema = z.object({
  type: z.enum(["stage_started", "stage_progress", "stage_completed"]),
  job_id: z.string().min(1),
  stage: z.string().min(1),
  message: z.string().min(1),
  summary: z.string().min(1).optional(),
});

const UsageEventSchema = z.object({
  type: z.literal("usage_reported"),
  job_id: z.string().min(1),
  model: z.string().min(1),
  input_tokens: z.number().int().nonnegative(),
  output_tokens: z.number().int().nonnegative(),
});

const WarningEventSchema = z.object({
  type: z.literal("warning"),
  job_id: z.string().min(1),
  stage: z.string().min(1).optional(),
  message: z.string().min(1),
});

const ErrorEventSchema = z.object({
  type: z.literal("error"),
  job_id: z.string().min(1),
  stage: z.string().min(1).optional(),
  code: z.string().min(1),
  message: z.string().min(1),
});

const FinalArtifactEventSchema = z.object({
  type: z.literal("final_artifact"),
  job_id: z.string().min(1),
  artifact: OpeningPackageSchema,
});

export const AgentEventSchema = z.discriminatedUnion("type", [
  StageEventSchema,
  UsageEventSchema,
  WarningEventSchema,
  ErrorEventSchema,
  FinalArtifactEventSchema,
]);

export type AgentInput = z.infer<typeof AgentInputSchema>;
export type AgentEvent = z.infer<typeof AgentEventSchema>;
