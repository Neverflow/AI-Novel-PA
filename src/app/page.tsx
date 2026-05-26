import { AppShell } from "@/components/app-shell";
import { HomeDashboard } from "@/components/home-dashboard";
import { getCurrentUser } from "@/lib/auth/mock-session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  return (
    <AppShell>
      <HomeDashboard email={user.email} />
    </AppShell>
  );
}
