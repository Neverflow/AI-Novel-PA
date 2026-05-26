"use client";

import { CheckCircleOutlined, DollarOutlined } from "@ant-design/icons";
import { Card, Space, Tag, Typography } from "antd";
import type { ModelPricing } from "@/config/model-pricing";

export function ModelPriceCard({ model, disabled = false }: { model: ModelPricing; disabled?: boolean }) {
  return (
    <label className="model-card">
      <Card
        hoverable
        title={
          <Space>
            <input
              type="radio"
              name="selectedModel"
              value={model.id}
              defaultChecked={model.id === "deepseek-chat"}
              disabled={disabled}
            />
            {model.displayName}
          </Space>
        }
        extra={model.enabled ? <Tag>启用</Tag> : <Tag>停用</Tag>}
      >
        <Space vertical size={8}>
          <Typography.Text type="secondary">{model.recommendedUse}</Typography.Text>
          <Space wrap>
            <Tag icon={<DollarOutlined />}>
              毛利率 {model.grossMarginBps / 100}%
            </Tag>
            <Tag icon={<CheckCircleOutlined />}>{model.contextWindow.toLocaleString()} tokens</Tag>
          </Space>
        </Space>
      </Card>
    </label>
  );
}
