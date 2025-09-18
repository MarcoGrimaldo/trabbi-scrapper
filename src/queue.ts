import { Queue, Worker, QueueEvents, JobsOptions } from "bullmq";
import { redis } from "./lib/redis.js";
import pino from "pino";

export const logger = pino({ level: process.env.LOG_LEVEL || "info" });
const prefix = process.env.BULLMQ_PREFIX || "trabbi";

export const scrapeQueueName = `${prefix}:scrape`;

export const scrapeQueue = new Queue(scrapeQueueName, {
  connection: redis,
});

export const queueEvents = new QueueEvents(scrapeQueueName, {
  connection: redis,
});

export const defaultJobOpts: JobsOptions = {
  attempts: 3,
  backoff: { type: "exponential", delay: 3000 },
  removeOnComplete: { age: 3600, count: 1000 },
  removeOnFail: { age: 86400, count: 1000 },
};

queueEvents.on("failed", (e) => {
  logger.error({ e }, "job failed");
});
queueEvents.on("completed", (e) => {
  logger.info({ e }, "job completed");
});

export function onShutdown() {
  queueEvents.close().catch(() => {});
  scrapeQueue.close().catch(() => {});
  redis.quit().catch(() => {});
}
