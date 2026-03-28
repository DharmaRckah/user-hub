import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { APP_MESSAGES } from "../constants/appMessages.js";
import { HTTP_STATUS } from "../constants/httpStatusCode.js";
import { User } from "../models/index.js";

export async function auth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res
      .status(HTTP_STATUS.UNAUTHORIZED)
      .json({ message: APP_MESSAGES.UNAUTHORIZED });
  }

  const token = header.split(" ")[1];

  try {
    const payload = jwt.verify(token, env.jwt.accessSecret);

    const user = await User.findByPk(payload.sub, {
      attributes: [
        "id",
        "name",
        "email",
        "role",
        "profileImage",
        "isEmailVerified",
      ],
    });

    if (!user) {
      return res
        .status(HTTP_STATUS.UNAUTHORIZED)
        .json({ message: APP_MESSAGES.USER_NOT_FOUND });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res
      .status(HTTP_STATUS.UNAUTHORIZED)
      .json({ message: "Invalid or expired token" });
  }
}

export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res
        .status(HTTP_STATUS.FORBIDDEN)
        .json({ message: APP_MESSAGES.FORBIDDEN });
    }

    return next();
  };
}
