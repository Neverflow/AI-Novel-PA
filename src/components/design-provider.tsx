"use client";

import { ConfigProvider, theme } from "antd";
import type { ReactNode } from "react";

export function DesignProvider({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: "#1f2328",
          colorInfo: "#24292f",
          colorSuccess: "#24292f",
          colorWarning: "#57606a",
          colorError: "#57606a",
          colorTextBase: "#24292f",
          colorBgBase: "#f6f8fa",
          colorLink: "#24292f",
          borderRadius: 6,
          borderRadiusLG: 8,
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
        },
        components: {
          Button: {
            controlHeight: 34,
            borderRadius: 6,
            primaryShadow: "none",
          },
          Card: {
            borderRadiusLG: 8,
            paddingLG: 18,
          },
          Form: {
            labelFontSize: 13,
            itemMarginBottom: 16,
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
}
