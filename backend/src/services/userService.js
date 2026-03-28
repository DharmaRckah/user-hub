import fs from "fs";
import path from "path";
import { Op } from "sequelize";
import { HTTP_STATUS } from "../constants/httpStatusCode.js";
import { RefreshToken, User } from "../models/index.js";
import { AppError } from "../utils/AppError.js";
import { clearByPattern, getCache, setCache } from "./cacheService.js";

const USER_LIST_CACHE_TTL_SECONDS = 30;

const USER_PUBLIC_ATTRIBUTES = [
  "id",
  "name",
  "email",
  "role",
  "profileImage",
  "isEmailVerified",
  "createdAt",
];

const getPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  profileImage: user.profileImage,
  isEmailVerified: user.isEmailVerified,
  createdAt: user.createdAt,
});

const getDiskImagePath = (profileImagePath) => {
  if (!profileImagePath) {
    return null;
  }

  const normalizedPath = String(profileImagePath).replace(/\\/g, "/").trim();
  const isManagedUploadPath =
    normalizedPath.startsWith("/uploads/") ||
    normalizedPath.startsWith("uploads/");

  if (!isManagedUploadPath) {
    return null;
  }

  const fileName = path.basename(normalizedPath);
  return path.join(process.cwd(), "uploads", fileName);
};

async function clearUsersListCache() {
  await clearByPattern("users:list:*");
}

export async function getMyProfile(userId) {
  const user = await User.findByPk(userId, {
    attributes: USER_PUBLIC_ATTRIBUTES,
  });

  if (!user) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }

  return { user: getPublicUser(user) };
}

export async function updateMyProfile({
  userId,
  name,
  email,
  uploadedFileName,
}) {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }

  if (email && email !== user.email) {
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new AppError("Email already in use", HTTP_STATUS.CONFLICT);
    }

    user.email = email;
    user.isEmailVerified = false;
  }

  if (name) {
    user.name = name;
  }

  if (uploadedFileName) {
    const oldImagePath = getDiskImagePath(user.profileImage);
    if (oldImagePath && fs.existsSync(oldImagePath)) {
      fs.unlinkSync(oldImagePath);
    }

    user.profileImage = `/uploads/${uploadedFileName}`;
  }

  await user.save();
  await clearUsersListCache();

  return {
    message: "Profile updated",
    user: getPublicUser(user),
  };
}

export async function getUserProfileById(userId) {
  const user = await User.findByPk(userId, {
    attributes: USER_PUBLIC_ATTRIBUTES,
  });

  if (!user) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }

  return { user };
}

export async function listAllUsers({ page = 1, limit = 10, search = "" }) {
  const offset = (page - 1) * limit;
  const normalizedSearch = search.trim();
  const cacheKey = `users:list:${page}:${limit}:${normalizedSearch}`;

  const cached = await getCache(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const where = normalizedSearch
    ? {
        [Op.or]: [
          { name: { [Op.like]: `%${normalizedSearch}%` } },
          { email: { [Op.like]: `%${normalizedSearch}%` } },
        ],
      }
    : undefined;

  const { rows, count } = await User.findAndCountAll({
    where,
    offset,
    limit,
    order: [["createdAt", "DESC"]],
    attributes: USER_PUBLIC_ATTRIBUTES,
  });

  const payload = {
    users: rows,
    pagination: {
      page,
      limit,
      totalItems: count,
      totalPages: Math.ceil(count / limit),
    },
  };

  await setCache(
    cacheKey,
    JSON.stringify(payload),
    USER_LIST_CACHE_TTL_SECONDS,
  );
  return payload;
}

export async function removeUser({ targetUserId, actorUserId }) {
  if (targetUserId === actorUserId) {
    throw new AppError(
      "Admin cannot delete own account",
      HTTP_STATUS.BAD_REQUEST,
    );
  }

  const user = await User.findByPk(targetUserId);
  if (!user) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }

  const oldImagePath = getDiskImagePath(user.profileImage);
  if (oldImagePath && fs.existsSync(oldImagePath)) {
    fs.unlinkSync(oldImagePath);
  }

  await RefreshToken.destroy({ where: { userId: user.id } });
  await user.destroy();
  await clearUsersListCache();

  return { message: "User deleted" };
}
