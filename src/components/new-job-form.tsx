"use client";

import { FileTextOutlined, RocketOutlined } from "@ant-design/icons";
import { Button, Card, Form, Input, Typography } from "antd";
import { useEffect, useState } from "react";
import { createOpeningPackageJobAction } from "@/app/actions/jobs";
import type { ModelPricing } from "@/config/model-pricing";
import { ModelPriceCard } from "@/components/model-price-card";

export function NewJobForm({ models }: { models: ModelPricing[] }) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  return (
    <>
      <section className="section-head">
        <div>
          <Typography.Title level={1}>新建开书包</Typography.Title>
          <Typography.Text type="secondary">提交创意后会创建生成任务，完成后可在结果页查看和导出。</Typography.Text>
        </div>
      </section>

      <form action={createOpeningPackageJobAction}>
        <Card
          title={
            <>
              <FileTextOutlined /> 创意输入
            </>
          }
          extra="novel_opening_package"
        >
          <Form layout="vertical" component={false} requiredMark="optional">
            <Form.Item label="创意" required htmlFor="userPrompt">
              <Input.TextArea
                id="userPrompt"
                name="userPrompt"
                rows={7}
                required
                disabled={!isReady}
                minLength={10}
                showCount
                placeholder="例如：废土修仙，主角靠修复旧神像升级。"
              />
            </Form.Item>
            <div className="metric-grid">
              <Form.Item label="目标平台" htmlFor="targetPlatform">
                <Input
                  id="targetPlatform"
                  name="targetPlatform"
                  disabled={!isReady}
                  allowClear
                  placeholder="番茄 / 起点 / 七猫"
                />
              </Form.Item>
              <Form.Item label="题材" htmlFor="genre">
                <Input id="genre" name="genre" disabled={!isReady} allowClear placeholder="都市异能 / 玄幻 / 悬疑" />
              </Form.Item>
              <Form.Item label="语气" htmlFor="tone">
                <Input id="tone" name="tone" disabled={!isReady} allowClear placeholder="爽文 / 克制 / 轻松" />
              </Form.Item>
            </div>
          </Form>
        </Card>

        <section className="section-head">
          <div>
            <Typography.Title level={2}>选择模型</Typography.Title>
            <Typography.Text type="secondary">售价会按照模型供应商成本和 80% 毛利率计算。</Typography.Text>
          </div>
        </section>

        <div className="model-grid">
          {models.map((model) => (
            <ModelPriceCard key={model.id} model={model} disabled={!isReady} />
          ))}
        </div>

        <Card style={{ marginTop: 14 }}>
          <Button type="primary" htmlType="submit" size="large" icon={<RocketOutlined />} disabled={!isReady}>
            创建任务
          </Button>
        </Card>
      </form>
    </>
  );
}
