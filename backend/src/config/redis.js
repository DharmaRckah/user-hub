import Redis from "ioredis";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";

let redisClient;

export function getRedisClient() {
  if (!redisClient) {
    redisClient = new Redis(env.redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 2,
    });

    redisClient.on("error", (error) => {
      logger.error(`Redis error: ${error.message}`);
    });
  }

  return redisClient;
}

export async function connectRedis() {
  const client = getRedisClient();

  if (client.status !== "ready") {
    logger.info("Connecting to Redis...");
    try {
      await client.connect();
      logger.info("Redis connection successful.");
    } catch (error) {
      logger.warn(
        "Redis connect failed, continuing without cache:",
        error.message,
      );
    }
  } else {
    logger.info("Redis already connected.");
  }

  return client;
}
