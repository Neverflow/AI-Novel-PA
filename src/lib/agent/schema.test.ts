import { describe, expect, it } from "vitest";
import { AgentEventSchema, AgentInputSchema } from "./schema";

describe("AgentInputSchema", () => {
  it("accepts a valid opening-package job input", () => {
    const input = AgentInputSchema.parse({
      job_id: "job_123",
      artifact_type: "novel_opening_package",
      locale: "zh-CN",
      market: "chinese_web_novel",
      user_prompt: "废土修仙，主角靠修旧神像升级",
      constraints: { targetPlatform: "番茄", tone: "爽文" },
      selected_model: "deepseek-chat",
      model_gateway_ref: "local://model-gateway/job_123",
      stages: ["idea_parsing", "market_positioning"],
      output_schema_version: "opening-package.v1",
      metadata: { user_id: "user_123" },
    });

    expect(input.artifact_type).toBe("novel_opening_package");
  });
});

describe("AgentEventSchema", () => {
  it("accepts stage events and usage reports", () => {
    expect(
      AgentEventSchema.parse({
        type: "stage_started",
        job_id: "job_123",
        stage: "idea_parsing",
        message: "开始解析创意",
      }).type,
    ).toBe("stage_started");

    expect(
      AgentEventSchema.parse({
        type: "usage_reported",
        job_id: "job_123",
        model: "deepseek-chat",
        input_tokens: 1200,
        output_tokens: 2400,
      }).type,
    ).toBe("usage_reported");
  });
});
