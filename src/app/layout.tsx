import type { Metadata } from "next";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { DesignProvider } from "@/components/design-provider";
import "antd/dist/reset.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Novel PA",
  description: "中文网文 AI 开书包生成平台",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <AntdRegistry>
          <DesignProvider>{children}</DesignProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
