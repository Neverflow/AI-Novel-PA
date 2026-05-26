import { Worker } from "bullmq";
import { getQueueConnection } from "@/lib/queue";
import { processOpeningPackageJob } from "./process-job";

const worker = new Worker(
  "opening-package",
  async (job) => {
    await processOpeningPackageJob(job.data.jobId);
  },
  { connection: getQueueConnection() },
);

worker.on("completed", (job) => {
  console.log(`Opening package job completed: ${job.id}`);
});

worker.on("failed", (job, error) => {
  console.error(`Opening package job failed: ${job?.id}`, error);
});
