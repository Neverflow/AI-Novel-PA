"use client";

import {
  DashboardOutlined,
  EditOutlined,
  FileTextOutlined,
  PlusOutlined,
  ReadOutlined,
} from "@ant-design/icons";
import { Button, Card, Statistic, Typography } from "antd";
import Link from "next/link";

export function HomeDashboard({ email }: { email: string }) {
  return (
    <>
      <section className="hero-panel">
        <div className="hero-content">
          <div className="eyebrow">当前用户：{email}</div>
          <Typography.Title level={1} className="page-title">
            中文网文 AI 开书包生成平台
          </Typography.Title>
          <p className="page-copy">
            输入一个创意，选择适合的模型，系统会生成题材定位、人物设定、故事大纲和试读章节，帮你快速判断一本书是否值得继续写。
          </p>
          <div>
            <Button href="/jobs/new" type="primary" size="large" icon={<PlusOutlined />}>
              新建开书包
            </Button>
            <Button href="/admin" size="large" style={{ marginLeft: 8 }}>
              查看管理后台
            </Button>
          </div>
        </div>
      </section>

      <section className="section-head">
        <div>
          <Typography.Title level={2}>创作工作台</Typography.Title>
          <Typography.Text type="secondary">从开书包到结果导出，围绕中文网文开篇验证组织流程。</Typography.Text>
        </div>
      </section>

      <div className="dashboard-grid">
        <Card
          title="开书包流水线"
          extra={
            <Link href="/jobs/new">
              <PlusOutlined /> 创建
            </Link>
          }
        >
          <div className="metric-grid">
            <Statistic title="阶段" value={7} prefix={<DashboardOutlined />} suffix="步" />
            <Statistic title="默认毛利率" value={80} suffix="%" />
            <Statistic title="输出类型" value="开书包" />
          </div>
        </Card>
        <Card title="开书包内容">
          <Typography.Paragraph>每次生成会围绕一个可继续创作的长篇项目输出结构化材料。</Typography.Paragraph>
          <Typography.Paragraph type="secondary">
            包含书名候选、故事卖点、世界观、人设、主线大纲、章节大纲和试读章节。
          </Typography.Paragraph>
        </Card>
      </div>

      <section className="section-head">
        <div>
          <Typography.Title level={2}>开始创作</Typography.Title>
          <Typography.Text type="secondary">用最少信息启动一次开书包，生成后再决定是否深入扩写。</Typography.Text>
        </div>
      </section>

      <Card>
        <div className="metric-grid">
          <Typography.Text>
            <EditOutlined /> 写下核心创意、目标平台和题材方向。
          </Typography.Text>
          <Typography.Text>
            <DashboardOutlined /> 选择模型后创建生成任务。
          </Typography.Text>
          <Typography.Text>
            <ReadOutlined /> 在结果页查看开书包并导出 Markdown。
          </Typography.Text>
        </div>
      </Card>
    </>
  );
}
