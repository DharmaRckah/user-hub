import {
  getMyProfile,
  getUserProfileById,
  listAllUsers,
  removeUser,
  updateMyProfile,
} from "../services/userService.js";
import { successResponse } from "../utils/successResponse.js";

export async function me(req, res, next) {
  try {
    const data = await getMyProfile(req.user.id);

    return successResponse(res, {
      message: "Profile fetched",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const data = await updateMyProfile({
      userId: req.user.id,
      name: req.body.name,
      email: req.body.email,
      uploadedFileName: req.file?.filename,
    });

    return successResponse(res, {
      message: "Profile updated",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getUserById(req, res, next) {
  try {
    const data = await getUserProfileById(req.params.id);

    return successResponse(res, {
      message: "User profile fetched",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function listUsers(req, res, next) {
  try {
    const data = await listAllUsers({
      page: Number(req.query.page || 1),
      limit: Number(req.query.limit || 10),
      search: req.query.search || "",
    });

    return successResponse(res, {
      message: "Users fetched",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const data = await removeUser({
      targetUserId: req.params.id,
      actorUserId: req.user.id,
    });

    return successResponse(res, {
      message: "User deleted",
      data,
    });
  } catch (error) {
    return next(error);
  }
}
