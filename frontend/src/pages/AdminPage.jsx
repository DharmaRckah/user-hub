import { useEffect, useState } from "react";
import { deleteUserApi, listUsersApi } from "../api/users";

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");

  const load = async () => {
    try {
      const response = await listUsersApi({ page: 1, limit: 50 });
      setUsers(response.data.users || []);
      setMessage("");
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to load admin users");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onDelete = async (userId) => {
    try {
      await deleteUserApi(userId);
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to delete user");
    }
  };

  return (
    <div className="container card">
      <h1>Admin actions</h1>
      {message && <p>{message}</p>}
      <div className="table">
        {users.map((user) => (
          <div key={user.id} className="row">
            <span>{user.name}</span>
            <span>{user.email}</span>
            <span>{user.role}</span>
            <button className="danger" onClick={() => onDelete(user.id)}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
