import { Router } from "express";
import { validationResult } from "express-validator";
import {
  deleteUser,
  getUserById,
  listUsers,
  me,
  updateProfile,
} from "../controllers/userController.js";
import { upload } from "../config/multer.js";
import { APP_MESSAGES } from "../constants/appMessages.js";
import { HTTP_STATUS } from "../constants/httpStatusCode.js";
import { allowRoles, auth } from "../middlewares/authMiddleware.js";
import {
  listUsersValidator,
  updateProfileValidator,
} from "../validators/userValidators.js";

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

router.get("/me", auth, me);
router.put(
  "/me",
  auth,
  upload.single("profileImage"),
  updateProfileValidator,
  validate,
  updateProfile,
);
router.get("/", auth, listUsersValidator, validate, listUsers);
router.get("/:id", auth, getUserById);
router.delete("/:id", auth, allowRoles("admin"), deleteUser);

export default router;
