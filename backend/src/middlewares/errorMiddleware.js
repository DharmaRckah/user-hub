import { APP_MESSAGES } from "../constants/appMessages.js";
import { HTTP_STATUS } from "../constants/httpStatusCode.js";

export function notFound(req, res) {
  return res
    .status(HTTP_STATUS.NOT_FOUND)
    .json({ message: APP_MESSAGES.ROUTE_NOT_FOUND });
}

export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;

  if (statusCode === HTTP_STATUS.INTERNAL_SERVER_ERROR) {
    console.error(err);
  }

  return res.status(statusCode).json({
    message: err.message || APP_MESSAGES.INTERNAL_SERVER_ERROR,
  });
}
