import IORedis from "ioredis";

const redisUrl = process.env.REDIS_URL;
console.log("Redis URL:", redisUrl);
if (!redisUrl) throw new Error("Missing REDIS_URL");

export const redis = new IORedis(redisUrl, {
  maxRetriesPerRequest: null, // BullMQ recommends this
  enableReadyCheck: false,
});
