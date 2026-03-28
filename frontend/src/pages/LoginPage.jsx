import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const GOOGLE_SCRIPT_SRC = "https://accounts.google.com/gsi/client";

export default function LoginPage() {
  const [message, setMessage] = useState("");
  const googleButtonRef = useRef(null);
  const googleInitializedRef = useRef(false);
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    if (!googleClientId || !googleButtonRef.current) {
      return;
    }

    let isActive = true;

    const setupGoogleButton = () => {
      if (
        !isActive ||
        !window.google?.accounts?.id ||
        !googleButtonRef.current
      ) {
        return;
      }

      googleButtonRef.current.innerHTML = "";

      if (!googleInitializedRef.current) {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async ({ credential }) => {
            if (!credential) {
              return;
            }

            setMessage("");

            try {
              await loginWithGoogle(credential);
              navigate("/dashboard");
            } catch (error) {
              setMessage(
                error.response?.data?.message || "Google login failed",
              );
            }
          },
        });
        googleInitializedRef.current = true;
      }

      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text: "continue_with",
        width: Math.min(280, googleButtonRef.current.offsetWidth || 280),
      });
    };

    const existingScript = document.querySelector(
      `script[src="${GOOGLE_SCRIPT_SRC}"]`,
    );

    if (existingScript) {
      if (window.google?.accounts?.id) {
        setupGoogleButton();
      } else {
        existingScript.addEventListener("load", setupGoogleButton, {
          once: true,
        });
      }
    } else {
      const script = document.createElement("script");
      script.src = GOOGLE_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      script.onload = setupGoogleButton;
      document.head.appendChild(script);
    }

    window.addEventListener("resize", setupGoogleButton);

    return () => {
      isActive = false;
      window.removeEventListener("resize", setupGoogleButton);
    };
  }, [googleClientId, loginWithGoogle, navigate]);

  const onSubmit = async (values) => {
    setMessage("");

    try {
      await login(values);
      navigate("/dashboard");
    } catch (error) {
      setMessage(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="container card">
      <h1>Welcome back</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <label>Email</label>
        <input
          {...register("email", {
            required: "Email required",
          })}
        />
        {errors.email && <small>{errors.email.message}</small>}

        <label>Password</label>
        <input
          type="password"
          {...register("password", {
            required: "Password required",
          })}
        />
        {errors.password && <small>{errors.password.message}</small>}

        <button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Signing in..." : "Login"}
        </button>
      </form>

      <div className="oauth-wrap">
        <p className="separator">or</p>
        {googleClientId ? (
          <div ref={googleButtonRef} className="google-btn-slot" />
        ) : (
          <p className="helper-text">
            Set `VITE_GOOGLE_CLIENT_ID` in frontend `.env` to enable Google
            login.
          </p>
        )}
      </div>

      {message && <p>{message}</p>}
      <p>
        Forgot password? <Link to="/forgot-password">Reset</Link>
      </p>
    </div>
  );
}
