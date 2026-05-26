import Link from "next/link";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header style={{ borderBottom: "1px solid var(--line)", background: "var(--surface)" }}>
        <nav
          className="page"
          style={{ display: "flex", alignItems: "center", gap: 18, paddingTop: 14, paddingBottom: 14 }}
        >
          <Link href="/" style={{ fontWeight: 700 }}>
            AI Novel PA
          </Link>
          <Link href="/jobs/new">新建开书包</Link>
          <Link href="/admin">管理后台</Link>
        </nav>
      </header>
      <main className="page">{children}</main>
    </>
  );
}
