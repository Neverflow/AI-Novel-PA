"use client";

import { Button, Card, Input, Space, Statistic, Typography } from "antd";
import { grantCreditsAction } from "@/app/actions/admin";

type AdminUserItem = {
  id: string;
  email: string;
  balanceMicros: string;
  frozenBalanceMicros: string;
};

export function AdminUsersView({ users }: { users: AdminUserItem[] }) {
  return (
    <>
      <section className="section-head">
        <div>
          <Typography.Title level={1}>用户额度</Typography.Title>
          <Typography.Text type="secondary">测试额度发放、余额和冻结金额。</Typography.Text>
        </div>
      </section>
      <div className="stack">
        {users.map((user) => (
          <Card key={user.id} title={user.email}>
            <div className="metric-grid">
              <Statistic title="可用" value={user.balanceMicros} suffix="microUSD" />
              <Statistic title="冻结" value={user.frozenBalanceMicros} suffix="microUSD" />
            </div>
            <form action={grantCreditsAction} className="inline-form">
              <input type="hidden" name="userId" value={user.id} />
              <Space.Compact>
                <Input name="amountMicros" type="number" min="1" defaultValue="1000000" aria-label="发放额度" />
                <Button type="primary" htmlType="submit">
                  发放测试额度
                </Button>
              </Space.Compact>
            </form>
          </Card>
        ))}
      </div>
    </>
  );
}
