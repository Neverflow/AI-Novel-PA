import { describe, expect, it } from "vitest";
import { calculateProviderCostMicros, calculateUserPriceMicros, estimateJobPrice } from "./pricing";

describe("pricing", () => {
  it("calculates provider cost from per-million token rates", () => {
    const cost = calculateProviderCostMicros({
      inputTokens: 1_000_000,
      outputTokens: 500_000,
      inputTokenCostPerMillionMicros: 500_000,
      outputTokenCostPerMillionMicros: 1_000_000,
    });

    expect(cost).toBe(1_000_000);
  });

  it("applies 80 percent gross margin as five times provider cost", () => {
    expect(calculateUserPriceMicros(1_000_000, 8000)).toBe(5_000_000);
  });

  it("estimates a job price with model metadata", () => {
    const estimate = estimateJobPrice("deepseek-chat", {
      inputTokens: 100_000,
      outputTokens: 200_000,
    });

    expect(estimate.modelId).toBe("deepseek-chat");
    expect(estimate.userPriceMicros).toBeGreaterThan(estimate.providerCostMicros);
    expect(estimate.currency).toBe("USD");
  });
});
