"use client";

import { BookOutlined, BulbOutlined, FileTextOutlined, ReadOutlined } from "@ant-design/icons";
import { Card, Descriptions, Divider, List, Space, Tag, Typography } from "antd";
import type { OpeningPackage } from "@/lib/opening-package/schema";

export function OpeningPackageView({ artifact }: { artifact: OpeningPackage }) {
  return (
    <article className="artifact-grid">
      <div className="stack">
        <Card title="书名候选" extra={<Tag>已生成</Tag>}>
          <Space wrap>
            {artifact.titles.map((title) => (
              <Tag key={title} icon={<BookOutlined />}>
                {title}
              </Tag>
            ))}
          </Space>
          <Divider />
          <Typography.Title level={4}>{artifact.logline}</Typography.Title>
          <Typography.Paragraph>{artifact.synopsis}</Typography.Paragraph>
        </Card>

        <Card title="黄金三章" extra={<ReadOutlined />}>
          <List
            itemLayout="vertical"
            dataSource={artifact.sample_chapters}
            renderItem={(chapter) => (
              <List.Item key={chapter.chapter}>
                <Typography.Title level={5}>{chapter.title}</Typography.Title>
                <Typography.Paragraph>{chapter.content}</Typography.Paragraph>
              </List.Item>
            )}
          />
        </Card>
      </div>

      <div className="stack">
        <Card title="市场定位" extra={<BulbOutlined />}>
          <Descriptions column={1} size="small">
            <Descriptions.Item label="题材">{artifact.market_positioning.genre}</Descriptions.Item>
            <Descriptions.Item label="目标读者">{artifact.market_positioning.target_readers}</Descriptions.Item>
            <Descriptions.Item label="平台适配">{artifact.market_positioning.platform_fit}</Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="质量报告" extra={<FileTextOutlined />}>
          <List
            size="small"
            dataSource={artifact.quality_report.strengths}
            renderItem={(item) => <List.Item>{item}</List.Item>}
          />
        </Card>
      </div>
    </article>
  );
}
