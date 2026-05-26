"use client";

import { ClockCircleOutlined, ExportOutlined } from "@ant-design/icons";
import { Alert, Button, Card, Space, Tag, Typography } from "antd";
import { JobStageList } from "@/components/job-stage-list";
import { OpeningPackageView } from "@/components/opening-package-view";
import type { OpeningPackage } from "@/lib/opening-package/schema";

type EventLike = {
  id: string;
  type: string;
  stage: string | null;
  message: string;
};

export function JobDetailView({
  job,
  events,
  artifact,
}: {
  job: { id: string; status: string; selectedModel: string };
  events: EventLike[];
  artifact: OpeningPackage | null;
}) {
  return (
    <>
      <section className="section-head">
        <div>
          <Typography.Title level={1}>开书包任务</Typography.Title>
          <Typography.Text type="secondary" copyable>
            {job.id}
          </Typography.Text>
        </div>
        <Space wrap>
          <Tag>状态：{job.status}</Tag>
          <Tag>模型：{job.selectedModel}</Tag>
          {artifact ? (
            <Button href={`/api/jobs/${job.id}/export?format=md`} icon={<ExportOutlined />}>
              导出 Markdown
            </Button>
          ) : null}
        </Space>
      </section>

      <Card
        title={
          <>
            <ClockCircleOutlined /> 阶段进度
          </>
        }
      >
        <JobStageList events={events} />
      </Card>
      {artifact ? (
        <section style={{ marginTop: 16 }}>
          <OpeningPackageView artifact={artifact} />
        </section>
      ) : (
        <Alert style={{ marginTop: 16 }} type="info" title="任务完成后会显示开书包成果。刷新页面可查看最新状态。" />
      )}
    </>
  );
}
