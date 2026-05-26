"use client";

import { CheckCircleOutlined, ClockCircleOutlined, LoadingOutlined } from "@ant-design/icons";
import { Steps } from "antd";
import { JOB_STAGE_LABELS } from "@/lib/jobs/stages";

type EventLike = {
  id: string;
  type: string;
  stage: string | null;
  message: string;
};

export function JobStageList({ events }: { events: EventLike[] }) {
  const stageEntries = Object.entries(JOB_STAGE_LABELS);
  const completedStages = new Set(
    events.filter((event) => event.type === "stage_completed" && event.stage).map((event) => event.stage),
  );
  const runningStage = [...events].reverse().find((event) => event.type === "stage_started" && event.stage)?.stage;
  const current = Math.max(
    0,
    stageEntries.findIndex(([stage]) => stage === runningStage || !completedStages.has(stage)),
  );

  return (
    <Steps
      orientation="vertical"
      current={current}
      items={stageEntries.map(([stage, label]) => {
        const event = [...events].reverse().find((item) => item.stage === stage);
        const done = completedStages.has(stage);
        const running = runningStage === stage && !done;
        return {
          title: label,
          content: event?.message || "等待中",
          status: done ? "finish" : running ? "process" : "wait",
          icon: done ? <CheckCircleOutlined /> : running ? <LoadingOutlined /> : <ClockCircleOutlined />,
        };
      })}
    />
  );
}
