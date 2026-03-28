import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { userByIdApi } from "../api/users";
import { resolveMediaUrl } from "../utils/media";

export default function UserDetailsPage() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await userByIdApi(id);
        setUser(response.data.user);
        setMessage("");
      } catch (error) {
        setMessage(error.response?.data?.message || "Unable to load profile");
      }
    };

    loadUser();
  }, [id]);

  if (message) {
    return <div className="container card">{message}</div>;
  }

  if (!user) {
    return <div className="container card">Loading profile...</div>;
  }

  return (
    <div className="container card user-detail">
      <img
        className="avatar"
        src={
          user.profileImage
            ? resolveMediaUrl(user.profileImage)
            : "https://placehold.co/120x120"
        }
        alt={user.name}
      />
      <h1>{user.name}</h1>
      <p>{user.email}</p>
      <p>Role: {user.role}</p>
      <p>Verified: {user.isEmailVerified ? "Yes" : "No"}</p>
    </div>
  );
}
