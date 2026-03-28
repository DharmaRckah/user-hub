import { HTTP_STATUS } from "../constants/httpStatusCode.js";
import {
  getGoogleAuthUrl,
  loginUser,
  loginWithGoogleAuthCode,
  loginWithGoogle,
  logoutUser,
  refreshAccessToken,
  registerUser,
  resetUserPassword,
  sendForgotPasswordLink,
  verifyUserEmail,
} from "../services/authService.js";
import { env } from "../config/env.js";
import { successResponse } from "../utils/successResponse.js";

export async function register(req, res, next) {
  try {
    const data = await registerUser({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      profileImage: req.file ? `/uploads/${req.file.filename}` : null,
    });

    return successResponse(res, {
      statusCode: HTTP_STATUS.CREATED,
      message: "Registration successful",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const data = await verifyUserEmail(req.query.token);

    return successResponse(res, {
      message: "Email verification successful",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const data = await loginUser(req.body);

    return successResponse(res, {
      message: "Login successful",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function refresh(req, res, next) {
  try {
    const data = await refreshAccessToken(req.body.refreshToken);

    return successResponse(res, {
      message: "Access token refreshed",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function logout(req, res, next) {
  try {
    const data = await logoutUser(req.body.refreshToken);

    return successResponse(res, {
      message: "Logout successful",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const data = await sendForgotPasswordLink(req.body.email);

    return successResponse(res, {
      message: "Password reset flow initiated",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const data = await resetUserPassword(req.query.token, req.body.password);

    return successResponse(res, {
      message: "Password reset successful",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function googleLogin(req, res, next) {
  try {
    const data = await loginWithGoogle(req.body.idToken);

    return successResponse(res, {
      message: "Google login successful",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function googleAuthRedirect(req, res, next) {
  try {
    return res.redirect(getGoogleAuthUrl());
  } catch (error) {
    return next(error);
  }
}

export async function googleAuthCallback(req, res, next) {
  try {
    if (req.query.error) {
      const params = new URLSearchParams({
        error: req.query.error,
      });
      return res.redirect(`${env.clientUrl}/auth/google/callback?${params}`);
    }

    const data = await loginWithGoogleAuthCode(req.query.code);
    const params = new URLSearchParams({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });

    return res.redirect(`${env.clientUrl}/auth/google/callback?${params}`);
  } catch (error) {
    return next(error);
  }
}
