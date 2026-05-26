import { describe, expect, it } from "vitest";
import { buildAgentInput } from "@/lib/jobs/service";
import { runAgentCli } from "./runner";

describe("runAgentCli", () => {
  it("parses stage events and final artifact from the mock agent", async () => {
    const events = await runAgentCli({
      command: "node scripts/mock-agent.ts",
      workingDir: process.cwd(),
      timeoutMs: 30_000,
      input: buildAgentInput({
        jobId: "job_test",
        userId: "user_test",
        userPrompt: "旧城神明来信，少年靠改命升级",
        selectedModel: "mock-free",
        constraints: {},
      }),
    });

    expect(events.some((event) => event.type === "stage_started")).toBe(true);
    expect(events.some((event) => event.type === "usage_reported")).toBe(true);
    expect(events.at(-1)?.type).toBe("final_artifact");
  });
});
