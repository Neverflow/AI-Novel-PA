import { Queue } from "bullmq";
import IORedis from "ioredis";

export type OpeningPackageJobData = {
  jobId: string;
};

const redisUrl = process.env.REDIS_URL ? process.env.REDIS_URL : "redis://127.0.0.1:6379";

let queueConnection: IORedis | null = null;
let openingPackageQueue: Queue<OpeningPackageJobData> | null = null;

export function getQueueConnection() {
  if (!queueConnection) {
    queueConnection = new IORedis(redisUrl, {
      maxRetriesPerRequest: null,
    });
  }
  return queueConnection;
}

export function getOpeningPackageQueue() {
  if (!openingPackageQueue) {
    openingPackageQueue = new Queue<OpeningPackageJobData>("opening-package", {
      connection: getQueueConnection(),
    });
  }
  return openingPackageQueue;
}
