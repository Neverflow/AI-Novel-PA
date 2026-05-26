import { getModelPricing } from "@/config/model-pricing";

export type TokenUsage = {
  inputTokens: number;
  outputTokens: number;
};

export type ProviderCostInput = TokenUsage & {
  inputTokenCostPerMillionMicros: number;
  outputTokenCostPerMillionMicros: number;
};

export function calculateProviderCostMicros(input: ProviderCostInput): number {
  const inputCost = Math.ceil((input.inputTokens * input.inputTokenCostPerMillionMicros) / 1_000_000);
  const outputCost = Math.ceil((input.outputTokens * input.outputTokenCostPerMillionMicros) / 1_000_000);
  return inputCost + outputCost;
}

export function calculateUserPriceMicros(providerCostMicros: number, grossMarginBps: number): number {
  if (grossMarginBps < 0 || grossMarginBps >= 10_000) {
    throw new Error(`Invalid gross margin bps: ${grossMarginBps}`);
  }
  return Math.ceil((providerCostMicros * 10_000) / (10_000 - grossMarginBps));
}

export function estimateJobPrice(modelId: string, usage: TokenUsage) {
  const pricing = getModelPricing(modelId);
  const providerCostMicros = calculateProviderCostMicros({
    ...usage,
    inputTokenCostPerMillionMicros: pricing.inputTokenCostPerMillionMicros,
    outputTokenCostPerMillionMicros: pricing.outputTokenCostPerMillionMicros,
  });

  return {
    modelId: pricing.id,
    displayName: pricing.displayName,
    currency: pricing.currency,
    providerCostMicros,
    userPriceMicros: calculateUserPriceMicros(providerCostMicros, pricing.grossMarginBps),
    grossMarginBps: pricing.grossMarginBps,
  };
}
