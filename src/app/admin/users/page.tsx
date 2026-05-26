import { AdminUsersView } from "@/components/admin-users-view";
import { AppShell } from "@/components/app-shell";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    include: { creditAccount: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <AppShell>
      <AdminUsersView
        users={users.map((user) => ({
          id: user.id,
          email: user.email,
          balanceMicros: user.creditAccount ? user.creditAccount.balanceMicros.toString() : "0",
          frozenBalanceMicros: user.creditAccount ? user.creditAccount.frozenBalanceMicros.toString() : "0",
        }))}
      />
    </AppShell>
  );
}
