import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { googleLoginApi, loginApi, logoutApi, refreshApi } from "../api/auth";
import { meApi } from "../api/users";

const AuthContext = createContext(null);

const unwrapPayload = (response) => {
  if (!response?.data) {
    return {};
  }

  // Backend success payload shape: { success, message, data: {...} }
  // Keep fallback to support legacy direct payloads.
  return response.data.data || response.data;
};

const setSession = ({ accessToken, refreshToken, user }, setUser) => {
  if (!accessToken || !refreshToken || !user) {
    throw new Error("Invalid authentication response");
  }

  localStorage.setItem("accessToken", accessToken);
  localStorage.setItem("refreshToken", refreshToken);
  setUser(user);
};

const clearSession = (setUser) => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  setUser(null);
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const boot = async () => {
      const refreshToken = localStorage.getItem("refreshToken");
      const accessToken = localStorage.getItem("accessToken");

      if (!refreshToken && !accessToken) {
        setLoading(false);
        return;
      }

      try {
        if (!accessToken && refreshToken) {
          const response = await refreshApi({ refreshToken });
          const payload = unwrapPayload(response);

          if (!payload.accessToken) {
            throw new Error("Missing access token");
          }

          localStorage.setItem("accessToken", payload.accessToken);
        }

        const meResponse = await meApi();
        const mePayload = unwrapPayload(meResponse);
        setUser(mePayload.user || null);
      } catch {
        clearSession(setUser);
      } finally {
        setLoading(false);
      }
    };

    boot();
  }, []);

  const login = async (payload) => {
    const response = await loginApi(payload);
    const authPayload = unwrapPayload(response);
    setSession(authPayload, setUser);
    return authPayload;
  };

  const loginWithGoogle = async (idToken) => {
    const response = await googleLoginApi({ idToken });
    const authPayload = unwrapPayload(response);
    setSession(authPayload, setUser);
    return authPayload;
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem("refreshToken");

    if (refreshToken) {
      try {
        await logoutApi({ refreshToken });
      } catch {
        // best-effort revoke; local cleanup still happens
      }
    }

    clearSession(setUser);
  };

  const value = useMemo(
    () => ({ user, setUser, loading, login, loginWithGoogle, logout }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
