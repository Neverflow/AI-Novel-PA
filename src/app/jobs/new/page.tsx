import { AppShell } from "@/components/app-shell";
import { NewJobForm } from "@/components/new-job-form";
import { MODEL_PRICING } from "@/config/model-pricing";

export const dynamic = "force-dynamic";

export default function NewJobPage() {
  return (
    <AppShell>
      <NewJobForm models={MODEL_PRICING.filter((model) => model.enabled)} />
    </AppShell>
  );
}
