"use client";

import { Card, Descriptions, Tag, Typography } from "antd";
import type { ModelPricing } from "@/config/model-pricing";

export function AdminModelsView({ models }: { models: ModelPricing[] }) {
  return (
    <>
      <section className="section-head">
        <div>
          <Typography.Title level={1}>模型价格</Typography.Title>
          <Typography.Text type="secondary">模型供应商成本、上下文窗口和平台毛利率。</Typography.Text>
        </div>
      </section>
      <div className="stack">
        {models.map((model) => (
          <Card
            key={model.id}
            title={model.displayName}
            extra={model.enabled ? <Tag>启用</Tag> : <Tag>停用</Tag>}
          >
            <Descriptions column={{ xs: 1, md: 2 }} size="small">
              <Descriptions.Item label="供应商">{model.provider}</Descriptions.Item>
              <Descriptions.Item label="模型 ID">{model.providerModelId}</Descriptions.Item>
              <Descriptions.Item label="输入成本">
                {model.inputTokenCostPerMillionMicros.toLocaleString()} microUSD / million tokens
              </Descriptions.Item>
              <Descriptions.Item label="输出成本">
                {model.outputTokenCostPerMillionMicros.toLocaleString()} microUSD / million tokens
              </Descriptions.Item>
              <Descriptions.Item label="毛利率">{model.grossMarginBps / 100}%</Descriptions.Item>
              <Descriptions.Item label="上下文">{model.contextWindow.toLocaleString()} tokens</Descriptions.Item>
            </Descriptions>
          </Card>
        ))}
      </div>
    </>
  );
}
