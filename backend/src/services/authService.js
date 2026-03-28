import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import { OAuth2Client } from "google-auth-library";
import { Op } from "sequelize";
import { env } from "../config/env.js";
import { HTTP_STATUS } from "../constants/httpStatusCode.js";
import { RefreshToken, User } from "../models/index.js";
import { AppError } from "../utils/AppError.js";
import { generateAccessToken, generateRefreshToken } from "../utils/tokens.js";
import { sendMail } from "./mailService.js";

const GOOGLE_ID_TOKEN_CLIENT = env.googleClientId
  ? new OAuth2Client(env.googleClientId)
  : null;
const GOOGLE_OAUTH_CLIENT =
  env.googleClientId && env.googleClientSecret && env.googleRedirectUri
    ? new OAuth2Client(
        env.googleClientId,
        env.googleClientSecret,
        env.googleRedirectUri,
      )
    : null;
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

const getPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  profileImage: user.profileImage,
  isEmailVerified: user.isEmailVerified,
});

const getRefreshExpiryDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date;
};

async function saveRefreshToken(userId, token) {
  await RefreshToken.create({
    userId,
    token,
    expiresAt: getRefreshExpiryDate(),
  });
}

async function buildGoogleSession(payload) {
  if (!payload || !payload.email) {
    throw new AppError("Google token is invalid", HTTP_STATUS.BAD_REQUEST);
  }

  let user = await User.findOne({
    where: {
      [Op.or]: [{ email: payload.email }, { googleId: payload.sub }],
    },
  });

  if (!user) {
    user = await User.create({
      name: payload.name || payload.email.split("@")[0],
      email: payload.email,
      googleId: payload.sub,
      isEmailVerified: true,
      profileImage: payload.picture || null,
    });
  } else {
    let shouldSave = false;

    if (!user.googleId) {
      user.googleId = payload.sub;
      shouldSave = true;
    }

    if (!user.isEmailVerified) {
      user.isEmailVerified = true;
      shouldSave = true;
    }

    // Keep existing local upload image if present, otherwise use Google picture.
    const hasLocalUploadImage =
      typeof user.profileImage === "string" &&
      user.profileImage.startsWith("/uploads/");
    if (!hasLocalUploadImage && payload.picture && !user.profileImage) {
      user.profileImage = payload.picture;
      shouldSave = true;
    }

    if (shouldSave) {
      await user.save();
    }
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  await saveRefreshToken(user.id, refreshToken);

  return {
    user: getPublicUser(user),
    accessToken,
    refreshToken,
  };
}

export async function registerUser({ name, email, password, profileImage }) {
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new AppError("Email is already registered", HTTP_STATUS.CONFLICT);
  }

  const verificationToken = randomUUID();

  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 10),
    profileImage,
    verificationToken,
    isEmailVerified: false,
  });

  const verificationUrl = `${env.clientUrl}/verify-email?token=${verificationToken}`;

  await sendMail({
    to: user.email,
    subject: "Verify your email",
    html: `<p>Hi ${user.name}, click <a href="${verificationUrl}">here</a> to verify your email.</p>`,
  });

  return {
    message: "Registered successfully. Please verify your email.",
    verificationUrlFallback: verificationUrl,
  };
}

export async function verifyUserEmail(token) {
  const user = await User.findOne({ where: { verificationToken: token } });

  if (!user) {
    throw new AppError("Invalid verification token", HTTP_STATUS.BAD_REQUEST);
  }

  user.isEmailVerified = true;
  user.verificationToken = null;
  await user.save();

  return { message: "Email verified successfully" };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ where: { email } });

  if (!user || !user.password) {
    throw new AppError("Invalid credentials", HTTP_STATUS.UNAUTHORIZED);
  }

  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    throw new AppError("Invalid credentials", HTTP_STATUS.UNAUTHORIZED);
  }

  if (!user.isEmailVerified) {
    throw new AppError("Please verify your email first", HTTP_STATUS.FORBIDDEN);
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  await saveRefreshToken(user.id, refreshToken);

  return {
    user: getPublicUser(user),
    accessToken,
    refreshToken,
  };
}

export async function refreshAccessToken(refreshToken) {
  const record = await RefreshToken.findOne({ where: { token: refreshToken } });

  if (!record || new Date(record.expiresAt).getTime() < Date.now()) {
    throw new AppError("Invalid refresh token", HTTP_STATUS.UNAUTHORIZED);
  }

  let payload;
  try {
    payload = jwt.verify(refreshToken, env.jwt.refreshSecret);
  } catch {
    throw new AppError("Invalid refresh token", HTTP_STATUS.UNAUTHORIZED);
  }

  const user = await User.findByPk(payload.sub);
  if (!user) {
    throw new AppError("User not found", HTTP_STATUS.UNAUTHORIZED);
  }

  return { accessToken: generateAccessToken(user) };
}

export async function logoutUser(refreshToken) {
  if (refreshToken) {
    await RefreshToken.destroy({ where: { token: refreshToken } });
  }

  return { message: "Logged out" };
}

export async function sendForgotPasswordLink(email) {
  const user = await User.findOne({ where: { email } });
  const genericMessage =
    "If this email is registered, a reset link has been sent.";

  if (!user) {
    return { message: genericMessage };
  }

  user.resetToken = randomUUID();
  user.resetTokenExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
  await user.save();

  const resetUrl = `${env.clientUrl}/reset-password?token=${user.resetToken}`;

  await sendMail({
    to: user.email,
    subject: "Password reset",
    html: `<p>Reset your password <a href="${resetUrl}">here</a>.</p>`,
  });

  return {
    message: genericMessage,
    resetUrlFallback: resetUrl,
  };
}

export async function resetUserPassword(token, password) {
  const user = await User.findOne({
    where: {
      resetToken: token,
      resetTokenExpiresAt: {
        [Op.gt]: new Date(),
      },
    },
  });

  if (!user) {
    throw new AppError(
      "Invalid or expired reset token",
      HTTP_STATUS.BAD_REQUEST,
    );
  }

  user.password = await bcrypt.hash(password, 10);
  user.resetToken = null;
  user.resetTokenExpiresAt = null;
  await user.save();

  await RefreshToken.destroy({ where: { userId: user.id } });

  return { message: "Password reset successfully" };
}

export async function loginWithGoogle(idToken) {
  if (!GOOGLE_ID_TOKEN_CLIENT) {
    throw new AppError(
      "Google login is not configured",
      HTTP_STATUS.BAD_REQUEST,
    );
  }

  const ticket = await GOOGLE_ID_TOKEN_CLIENT.verifyIdToken({
    idToken,
    audience: env.googleClientId,
  });

  const payload = ticket.getPayload();
  return buildGoogleSession(payload);
}

export function getGoogleAuthUrl() {
  if (!GOOGLE_OAUTH_CLIENT) {
    throw new AppError("Google token is invalid", HTTP_STATUS.BAD_REQUEST);
  }

  return GOOGLE_OAUTH_CLIENT.generateAuthUrl({
    access_type: "offline",
    include_granted_scopes: true,
    prompt: "consent",
    scope: ["openid", "email", "profile"],
  });
}

export async function loginWithGoogleAuthCode(code) {
  if (!GOOGLE_OAUTH_CLIENT) {
    throw new AppError(
      "Google login is not configured",
      HTTP_STATUS.BAD_REQUEST,
    );
  }

  const { tokens } = await GOOGLE_OAUTH_CLIENT.getToken(code);
  if (!tokens.id_token) {
    throw new AppError("Google token is invalid", HTTP_STATUS.BAD_REQUEST);
  }

  const ticket = await GOOGLE_OAUTH_CLIENT.verifyIdToken({
    idToken: tokens.id_token,
    audience: env.googleClientId,
  });

  return buildGoogleSession(ticket.getPayload());
}
