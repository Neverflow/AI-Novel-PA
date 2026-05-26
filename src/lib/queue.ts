import { Queue } from "bullmq";
import IORedis from "ioredis";

export type OpeningPackageJobData = {
  jobId: string;
};

const redisUrl = process.env.REDIS_URL ? process.env.REDIS_URL : "redis://127.0.0.1:6379";

export const queueConnection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null,
});

export const openingPackageQueue = new Queue<OpeningPackageJobData>("opening-package", {
  connection: queueConnection,
});
