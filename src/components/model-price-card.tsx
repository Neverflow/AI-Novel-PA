import type { ModelPricing } from "@/config/model-pricing";

export function ModelPriceCard({ model }: { model: ModelPricing }) {
  return (
    <label className="panel" style={{ display: "block", cursor: "pointer" }}>
      <input type="radio" name="selectedModel" value={model.id} defaultChecked={model.id === "deepseek-chat"} />
      <strong style={{ marginLeft: 8 }}>{model.displayName}</strong>
      <p className="muted">{model.recommendedUse}</p>
      <p className="muted">毛利率：{model.grossMarginBps / 100}%</p>
    </label>
  );
}
