"use client";

import { BookOutlined, ControlOutlined, GithubOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Tag } from "antd";
import Link from "next/link";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="app-header">
        <nav className="page app-nav" aria-label="主导航">
          <Link href="/" className="brand-lockup">
            <span className="brand-mark">PA</span>
            <span>AI Novel PA</span>
            <Tag>MVP</Tag>
          </Link>
          <div className="nav-links">
            <Link href="/" className="nav-link">
              <BookOutlined />
              工作台
            </Link>
            <Link href="/admin" className="nav-link">
              <ControlOutlined />
              管理后台
            </Link>
            <Button href="/jobs/new" type="primary" icon={<PlusOutlined />}>
              新建开书包
            </Button>
            <Button href="https://github.com" target="_blank" icon={<GithubOutlined />} aria-label="GitHub">
              GitHub
            </Button>
          </div>
        </nav>
      </header>
      <main className="page app-main">{children}</main>
    </>
  );
}
