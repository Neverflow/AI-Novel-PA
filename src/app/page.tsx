import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { getCurrentUser } from "@/lib/auth/mock-session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  return (
    <AppShell>
      <section className="panel">
        <p className="muted">当前用户：{user.email}</p>
        <h1>中文网文 AI 开书包生成平台</h1>
        <p>提交创意、选择模型，系统会异步生成题材定位、人设、大纲和黄金三章。</p>
        <Link
          href="/jobs/new"
          style={{
            display: "inline-block",
            marginTop: 16,
            color: "white",
            background: "var(--accent)",
            padding: "10px 14px",
            borderRadius: 6,
          }}
        >
          新建开书包
        </Link>
      </section>
    </AppShell>
  );
}
