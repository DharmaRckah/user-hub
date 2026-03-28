import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { meApi, updateMeApi } from "../api/users";
import { useAuth } from "../context/AuthContext";
import ImagePreviewInput from "../components/ImagePreviewInput";
import { resolveMediaUrl } from "../utils/media";

export default function ProfilePage() {
  const { setUser } = useAuth();
  const [current, setCurrent] = useState(null);
  const [message, setMessage] = useState("");
  const {
    register,
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm();

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await meApi();
        setCurrent(response.data.user);
        reset({
          name: response.data.user.name,
          email: response.data.user.email,
        });
        setMessage("");
      } catch (error) {
        setMessage(error.response?.data?.message || "Unable to load profile");
      }
    };

    loadProfile();
  }, [reset]);

  const onSubmit = async (values) => {
    try {
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("email", values.email);
      if (values.profileImage?.[0]) {
        formData.append("profileImage", values.profileImage[0]);
      }

      const response = await updateMeApi(formData);
      setCurrent(response.data.user);
      setUser(response.data.user);
      setMessage(response.data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update profile");
    }
  };

  if (!current && !message) {
    return <div className="container card">Loading profile...</div>;
  }

  return (
    <div className="container card">
      <h1>My profile</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <label>Name</label>
        <input {...register("name", { required: true })} />
        <label>Email</label>
        <input {...register("email", { required: true })} />
        <ImagePreviewInput
          register={register}
          name="profileImage"
          initialUrl={
            current?.profileImage ? resolveMediaUrl(current.profileImage) : ""
          }
        />
        <button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Saving..." : "Save changes"}
        </button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}
