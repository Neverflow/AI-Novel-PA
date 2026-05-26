import { AppShell } from "@/components/app-shell";
import { MODEL_PRICING } from "@/config/model-pricing";

export default function AdminModelsPage() {
  return (
    <AppShell>
      <h1>模型价格</h1>
      <div className="stack">
        {MODEL_PRICING.map((model) => (
          <section className="panel" key={model.id}>
            <h2>{model.displayName}</h2>
            <p className="muted">
              {model.provider} / {model.providerModelId}
            </p>
            <p>输入：{model.inputTokenCostPerMillionMicros.toLocaleString()} microUSD / million tokens</p>
            <p>输出：{model.outputTokenCostPerMillionMicros.toLocaleString()} microUSD / million tokens</p>
            <p>毛利率：{model.grossMarginBps / 100}%</p>
            <p>上下文：{model.contextWindow.toLocaleString()} tokens</p>
            <p>状态：{model.enabled ? "启用" : "停用"}</p>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
