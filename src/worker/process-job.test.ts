import { describe, expect, it, vi } from "vitest";
import { openingPackageFixture } from "@/lib/opening-package/fixtures";
import { handleAgentEvent } from "./process-job";

const createTx = () => ({
  jobEvent: { create: vi.fn() },
  modelUsage: { create: vi.fn() },
  artifact: { upsert: vi.fn() },
});

describe("handleAgentEvent", () => {
  it("persists stage events", async () => {
    const tx = createTx();
    await handleAgentEvent(tx as never, {
      type: "stage_started",
      job_id: "job_123",
      stage: "idea_parsing",
      message: "开始解析",
    });

    expect(tx.jobEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        jobId: "job_123",
        type: "stage_started",
        stage: "idea_parsing",
        message: "开始解析",
      }),
    });
  });

  it("persists final artifact", async () => {
    const tx = createTx();
    await handleAgentEvent(tx as never, {
      type: "final_artifact",
      job_id: "job_123",
      artifact: openingPackageFixture,
    });

    expect(tx.artifact.upsert).toHaveBeenCalledWith({
      where: { jobId: "job_123" },
      update: { content: openingPackageFixture },
      create: {
        jobId: "job_123",
        type: "novel_opening_package",
        content: openingPackageFixture,
      },
    });
  });
});
