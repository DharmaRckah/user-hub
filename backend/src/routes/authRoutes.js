import { Router } from "express";
import { validationResult } from "express-validator";
import {
  forgotPassword,
  googleAuthCallback,
  googleAuthRedirect,
  googleLogin,
  login,
  logout,
  refresh,
  register,
  resetPassword,
  verifyEmail,
} from "../controllers/authController.js";
import { upload } from "../config/multer.js";
import { APP_MESSAGES } from "../constants/appMessages.js";
import { HTTP_STATUS } from "../constants/httpStatusCode.js";
import {
  forgotPasswordValidator,
  googleValidator,
  loginValidator,
  refreshValidator,
  registerValidator,
  resetPasswordValidator,
} from "../validators/authValidators.js";

const router = Router();

function validate(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(HTTP_STATUS.UNPROCESSABLE_ENTITY).json({
      message: APP_MESSAGES.VALIDATION_FAILED,
      errors: errors.array(),
    });
  }

  return next();
}

router.post(
  "/register",
  upload.single("profileImage"),
  registerValidator,
  validate,
  register,
);
router.get("/verify-email", verifyEmail);
router.post("/login", loginValidator, validate, login);
router.post("/refresh", refreshValidator, validate, refresh);
router.post("/logout", logout);
router.post(
  "/forgot-password",
  forgotPasswordValidator,
  validate,
  forgotPassword,
);
router.post("/reset-password", resetPasswordValidator, validate, resetPassword);
router.get("/google", googleAuthRedirect);
router.get("/google/callback", googleAuthCallback);
router.post("/google", googleValidator, validate, googleLogin);

export default router;
