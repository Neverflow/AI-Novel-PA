import { AdminModelsView } from "@/components/admin-models-view";
import { AppShell } from "@/components/app-shell";
import { MODEL_PRICING } from "@/config/model-pricing";

export default function AdminModelsPage() {
  return (
    <AppShell>
      <AdminModelsView models={MODEL_PRICING} />
    </AppShell>
  );
}
