import app from "./app.js";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";
import { connectRedis } from "./config/redis.js";
import { logger } from "./utils/logger.js";

async function bootstrap() {
  try {
    logger.info("Starting backend bootstrap...");
    await connectDb();
    await connectRedis();

    app.listen(env.port, () => {
      logger.info(`Server running on port ${env.port}`);
    });
  } catch (error) {
    logger.error("Bootstrap failed:", error);
    process.exit(1);
  }
}

bootstrap();
