"use client";

import { Card, Descriptions, Tag, Typography } from "antd";
import Link from "next/link";

type AdminJobItem = {
  id: string;
  userEmail: string;
  status: string;
  selectedModel: string;
  estimatedUserPriceMicros: string;
  actualUserPriceMicros: string;
  errorMessage: string | null;
};

export function AdminJobsView({ jobs }: { jobs: AdminJobItem[] }) {
  return (
    <>
      <section className="section-head">
        <div>
          <Typography.Title level={1}>任务</Typography.Title>
          <Typography.Text type="secondary">最近 50 条开书包任务和结算情况。</Typography.Text>
        </div>
      </section>
      <div className="stack">
        {jobs.map((job) => (
          <Card
            key={job.id}
            title={<Link href={`/jobs/${job.id}`}>{job.id}</Link>}
            extra={<Tag>{job.status}</Tag>}
          >
            <Descriptions column={{ xs: 1, md: 2 }} size="small">
              <Descriptions.Item label="用户">{job.userEmail}</Descriptions.Item>
              <Descriptions.Item label="模型">{job.selectedModel}</Descriptions.Item>
              <Descriptions.Item label="预估售价">{job.estimatedUserPriceMicros} microUSD</Descriptions.Item>
              <Descriptions.Item label="实际售价">{job.actualUserPriceMicros} microUSD</Descriptions.Item>
              {job.errorMessage ? <Descriptions.Item label="错误">{job.errorMessage}</Descriptions.Item> : null}
            </Descriptions>
          </Card>
        ))}
      </div>
    </>
  );
}
