export type ModelPricing = {
  id: string;
  provider: "openai" | "anthropic" | "deepseek" | "mock";
  providerModelId: string;
  displayName: string;
  inputTokenCostPerMillionMicros: number;
  outputTokenCostPerMillionMicros: number;
  currency: "USD";
  contextWindow: number;
  enabled: boolean;
  recommendedUse: string;
  grossMarginBps: number;
  rounding: "ceil_micro";
};

export const MODEL_PRICING: ModelPricing[] = [
  {
    id: "deepseek-chat",
    provider: "deepseek",
    providerModelId: "deepseek-chat",
    displayName: "DeepSeek Chat",
    inputTokenCostPerMillionMicros: 270_000,
    outputTokenCostPerMillionMicros: 1_100_000,
    currency: "USD",
    contextWindow: 64_000,
    enabled: true,
    recommendedUse: "经济型中文网文开书包",
    grossMarginBps: 8000,
    rounding: "ceil_micro",
  },
  {
    id: "mock-free",
    provider: "mock",
    providerModelId: "mock-free",
    displayName: "Mock Free Model",
    inputTokenCostPerMillionMicros: 0,
    outputTokenCostPerMillionMicros: 0,
    currency: "USD",
    contextWindow: 8_000,
    enabled: true,
    recommendedUse: "本地测试",
    grossMarginBps: 8000,
    rounding: "ceil_micro",
  },
];

export function getModelPricing(modelId: string): ModelPricing {
  const pricing = MODEL_PRICING.find((model) => model.id === modelId && model.enabled);
  if (!pricing) {
    throw new Error(`Enabled model not found: ${modelId}`);
  }
  return pricing;
}
