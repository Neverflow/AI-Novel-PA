"use client";

import { Card, Descriptions, Tag, Typography } from "antd";

export type AdminAgentItem = {
  id: string;
  displayName: string;
  version: string;
  command: string;
  workingDir: string;
  supportedType: string;
  timeoutMs: number;
  enabled: boolean;
};

export function AdminAgentsView({ agents }: { agents: AdminAgentItem[] }) {
  return (
    <>
      <section className="section-head">
        <div>
          <Typography.Title level={1}>Agent 配置</Typography.Title>
          <Typography.Text type="secondary">通过 workingDir 和 command 切换可替换的小说 Agent 工程。</Typography.Text>
        </div>
      </section>
      <div className="stack">
        {agents.map((agent) => (
          <Card key={agent.id} title={agent.displayName} extra={agent.enabled ? <Tag>启用</Tag> : <Tag>停用</Tag>}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="版本">{agent.version}</Descriptions.Item>
              <Descriptions.Item label="命令">
                <span className="code-line">{agent.command}</span>
              </Descriptions.Item>
              <Descriptions.Item label="工作目录">
                <span className="code-line">{agent.workingDir}</span>
              </Descriptions.Item>
              <Descriptions.Item label="支持类型">{agent.supportedType}</Descriptions.Item>
              <Descriptions.Item label="超时">{agent.timeoutMs} ms</Descriptions.Item>
            </Descriptions>
          </Card>
        ))}
      </div>
    </>
  );
}
