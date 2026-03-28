import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { resetPasswordApi } from "../api/auth";

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const [message, setMessage] = useState("");
  const { register, handleSubmit } = useForm();

  const onSubmit = async (values) => {
    if (!token) {
      setMessage("Reset token is missing");
      return;
    }

    try {
      const response = await resetPasswordApi(token, values);
      setMessage(response.data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || "Reset failed");
    }
  };

  return (
    <div className="container card">
      <h1>Reset password</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <label>New password</label>
        <input
          type="password"
          {...register("password", { required: true, minLength: 6 })}
        />
        <button type="submit">Update password</button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}
