import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { registerApi } from "../api/auth";
import ImagePreviewInput from "../components/ImagePreviewInput";
export default function RegisterPage() {
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();
  const onSubmit = async (v) => {
    setMessage("");
    const fd = new FormData();
    fd.append("name", v.name);
    fd.append("email", v.email);
    fd.append("password", v.password);
    if (v.profileImage?.[0]) fd.append("profileImage", v.profileImage[0]);
    try {
      const r = await registerApi(fd);
      setMessage(r.data.message);
    } catch (e) {
      setMessage(e.response?.data?.message || "Registration failed");
    }
  };
  return (
    <div className="container card">
      <h1>Create account</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <label>Name</label>
        <input {...register("name", { required: "Name is required" })} />
        {errors.name && <small>{errors.name.message}</small>}
        <label>Email</label>
        <input
          {...register("email", {
            required: "Email is required",
            pattern: { value: /\S+@\S+\.\S+/, message: "Invalid email" },
          })}
        />
        {errors.email && <small>{errors.email.message}</small>}
        <label>Password</label>
        <input
          type="password"
          {...register("password", {
            required: "Password is required",
            minLength: { value: 6, message: "At least 6 chars" },
          })}
        />
        {errors.password && <small>{errors.password.message}</small>}
        <ImagePreviewInput register={register} name="profileImage" />
        <button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Creating..." : "Register"}
        </button>
      </form>
      {message && <p>{message}</p>}
      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}
