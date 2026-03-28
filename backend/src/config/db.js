import { Sequelize } from "sequelize";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";

export const sequelize = new Sequelize(
  env.db.name,
  env.db.user,
  env.db.password,
  {
    host: env.db.host,
    port: env.db.port,
    dialect: "mysql",
    logging: false,
  },
);

export async function connectDb() {
  logger.info(
    `Connecting to MySQL at ${env.db.host}:${env.db.port}/${env.db.name}...`,
  );
  await sequelize.authenticate();
  logger.info("MySQL authentication successful.");
  await sequelize.sync({ alter: true });
  logger.info("MySQL models synced.");
}
