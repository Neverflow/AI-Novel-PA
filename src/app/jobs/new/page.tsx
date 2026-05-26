import { createOpeningPackageJobAction } from "@/app/actions/jobs";
import { MODEL_PRICING } from "@/config/model-pricing";
import { AppShell } from "@/components/app-shell";
import { ModelPriceCard } from "@/components/model-price-card";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <AppShell>
      <h1>新建开书包</h1>
      <form action={createOpeningPackageJobAction} className="panel" style={{ display: "grid", gap: 16 }}>
        <label>
          <strong>创意</strong>
          <textarea
            name="userPrompt"
            rows={6}
            required
            minLength={10}
            style={{ width: "100%", marginTop: 8 }}
            placeholder="例如：废土修仙，主角靠修复旧神像升级。"
          />
        </label>
        <label>
          <strong>目标平台</strong>
          <input name="targetPlatform" style={{ width: "100%", marginTop: 8 }} placeholder="番茄 / 起点 / 七猫" />
        </label>
        <label>
          <strong>题材</strong>
          <input name="genre" style={{ width: "100%", marginTop: 8 }} placeholder="都市异能 / 玄幻 / 悬疑" />
        </label>
        <label>
          <strong>语气</strong>
          <input name="tone" style={{ width: "100%", marginTop: 8 }} placeholder="爽文 / 克制 / 轻松" />
        </label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
          {MODEL_PRICING.filter((model) => model.enabled).map((model) => (
            <ModelPriceCard key={model.id} model={model} />
          ))}
        </div>
        <button
          type="submit"
          style={{ color: "white", background: "var(--accent)", border: 0, padding: "12px 16px", borderRadius: 6 }}
        >
          创建任务
        </button>
      </form>
    </AppShell>
  );
}
