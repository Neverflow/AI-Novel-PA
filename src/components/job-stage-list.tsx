import { JOB_STAGE_LABELS } from "@/lib/jobs/stages";

type EventLike = {
  id: string;
  type: string;
  stage: string | null;
  message: string;
};

export function JobStageList({ events }: { events: EventLike[] }) {
  return (
    <ol style={{ display: "grid", gap: 10, paddingLeft: 20 }}>
      {Object.entries(JOB_STAGE_LABELS).map(([stage, label]) => {
        const event = [...events].reverse().find((item) => item.stage === stage);
        return (
          <li key={stage}>
            <strong>{label}</strong>
            <div className="muted">{event && event.message ? event.message : "等待中"}</div>
          </li>
        );
      })}
    </ol>
  );
}
