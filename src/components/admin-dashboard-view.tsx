"use client";

import { ApartmentOutlined, DollarOutlined, RobotOutlined, TeamOutlined } from "@ant-design/icons";
import { Card, Statistic, Tag, Typography } from "antd";
import Link from "next/link";

export function AdminDashboardView({
  users,
  jobs,
  agents,
  providerCostMicros,
  userPriceMicros,
}: {
  users: number;
  jobs: number;
  agents: number;
  providerCostMicros: string;
  userPriceMicros: string;
}) {
  return (
    <>
      <section className="section-head">
        <div>
          <Typography.Title level={1}>管理后台</Typography.Title>
          <Typography.Text type="secondary">查看用户、任务、Agent 配置和平台经济数据。</Typography.Text>
        </div>
        <Tag>ops console</Tag>
      </section>
      <div className="metric-grid">
        <Card>
          <Statistic title="用户" value={users} prefix={<TeamOutlined />} />
        </Card>
        <Card>
          <Statistic title="任务" value={jobs} prefix={<ApartmentOutlined />} />
        </Card>
        <Card>
          <Statistic title="Agent" value={agents} prefix={<RobotOutlined />} />
        </Card>
        <Card>
          <Statistic
            title="收入 / 成本"
            value={`${userPriceMicros} / ${providerCostMicros}`}
            prefix={<DollarOutlined />}
            suffix="microUSD"
          />
        </Card>
      </div>
      <Card style={{ marginTop: 14 }}>
        <div className="nav-links" aria-label="管理后台导航">
          <Link href="/admin/users" className="nav-link">
            用户额度
          </Link>
          <Link href="/admin/models" className="nav-link">
            模型价格
          </Link>
          <Link href="/admin/agents" className="nav-link">
            Agent 配置
          </Link>
          <Link href="/admin/jobs" className="nav-link">
            任务
          </Link>
        </div>
      </Card>
    </>
  );
}
