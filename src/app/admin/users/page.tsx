import { grantCreditsAction } from "@/app/actions/admin";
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
      <h1>用户额度</h1>
      <div className="stack">
        {users.map((user) => (
          <section className="panel" key={user.id}>
            <h2>{user.email}</h2>
            <p>可用：{user.creditAccount ? user.creditAccount.balanceMicros.toString() : "0"} microUSD</p>
            <p>冻结：{user.creditAccount ? user.creditAccount.frozenBalanceMicros.toString() : "0"} microUSD</p>
            <form action={grantCreditsAction} className="inline-form">
              <input type="hidden" name="userId" value={user.id} />
              <input name="amountMicros" type="number" min="1" defaultValue="1000000" aria-label="发放额度" />
              <button type="submit">发放测试额度</button>
            </form>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
