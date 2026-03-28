import { getRedisClient } from "../config/redis.js";

export async function getCache(key) {
  const redis = getRedisClient();
  if (redis.status !== "ready") {
    return null;
  }

  return redis.get(key);
}

export async function setCache(key, value, ttlSeconds) {
  const redis = getRedisClient();
  if (redis.status !== "ready") {
    return;
  }

  await redis.set(key, value, "EX", ttlSeconds);
}

export async function clearByPattern(pattern) {
  const redis = getRedisClient();
  if (redis.status !== "ready") {
    return;
  }

  const keys = await redis.keys(pattern);
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}
