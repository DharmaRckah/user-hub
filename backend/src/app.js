import cors from "cors";
import express from "express";
import path from "path";
import { HTTP_STATUS } from "./constants/httpStatusCode.js";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middlewares/errorMiddleware.js";
import routes from "./routes/index.js";

const API_PREFIX = "/api";
const API_VERSION = "v1";
const API_BASE_PATH = `${API_PREFIX}/${API_VERSION}`;
const HEALTH_ENDPOINT = "/health";

const app = express();

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get(HEALTH_ENDPOINT, (req, res) => {
  res.status(HTTP_STATUS.OK).json({ status: "ok" });
});

app.use(API_BASE_PATH, routes);
app.use(API_PREFIX, (req, res) => {
  return res.status(HTTP_STATUS.NOT_FOUND).json({
    message: `Use ${API_BASE_PATH} endpoint`,
  });
});

app.use(notFound);
app.use(errorHandler);

export default app;
