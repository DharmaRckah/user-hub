import { Router } from "express";
import { HTTP_STATUS } from "../constants/httpStatusCode.js";
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";

const AUTH_ROUTE = "/auth";
const USERS_ROUTE = "/users";

const router = Router();

router.use(AUTH_ROUTE, authRoutes);
router.use(USERS_ROUTE, userRoutes);

router.use("*", (req, res) => {
  return res.status(HTTP_STATUS.NOT_FOUND).json({
    message: "API route not found",
  });
});

export default router;
