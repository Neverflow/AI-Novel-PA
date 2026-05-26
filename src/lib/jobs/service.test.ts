import { describe, expect, it } from "vitest";
import { buildAgentInput, estimateOpeningPackageTokens } from "./service";

describe("job service helpers", () => {
  it("uses a deterministic token estimate for opening packages", () => {
    expect(estimateOpeningPackageTokens()).toEqual({
      inputTokens: 80_000,
      outputTokens: 120_000,
    });
  });

  it("builds platform-owned Agent input", () => {
    const input = buildAgentInput({
      jobId: "job_123",
      userId: "user_123",
      userPrompt: "赛博修仙，主角靠修 bug 飞升",
      selectedModel: "deepseek-chat",
      constraints: { targetPlatform: "番茄" },
    });

    expect(input.artifact_type).toBe("novel_opening_package");
    expect(input.market).toBe("chinese_web_novel");
    expect(input.model_gateway_ref).toBe("local://model-gateway/job_123");
    expect(input.stages).toContain("golden_three_chapters");
  });
});
