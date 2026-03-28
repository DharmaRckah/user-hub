import { useState } from "react";
import { useForm } from "react-hook-form";
import { forgotPasswordApi } from "../api/auth";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState("");
  const { register, handleSubmit } = useForm();

  const onSubmit = async (values) => {
    try {
      const response = await forgotPasswordApi(values);
      setMessage(response.data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to send reset link");
    }
  };

  return (
    <div className="container card">
      <h1>Forgot password</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <label>Email</label>
        <input {...register("email", { required: true })} />
        <button type="submit">Send reset link</button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}
