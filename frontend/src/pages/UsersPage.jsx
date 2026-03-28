import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listUsersApi } from "../api/users";
import Pagination from "../components/Pagination";
import { resolveMediaUrl } from "../utils/media";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1 });
  const [message, setMessage] = useState("");

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const response = await listUsersApi({ page, limit: 8, search });
        setUsers(response.data.users || []);
        setPagination(response.data.pagination || { totalPages: 1 });
        setMessage("");
      } catch (error) {
        setUsers([]);
        setPagination({ totalPages: 1 });
        setMessage(error.response?.data?.message || "Unable to load users");
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [page, search]);

  return (
    <div className="container">
      <div className="toolbar card">
        <input
          placeholder="Search users by name or email"
          value={search}
          onChange={(event) => {
            setPage(1);
            setSearch(event.target.value);
          }}
        />
      </div>

      {message && <p className="container">{message}</p>}

      <div className="grid">
        {users.map((user) => (
          <article key={user.id} className="card user-card">
            <img
              className="avatar"
              src={
                user.profileImage
                  ? resolveMediaUrl(user.profileImage)
                  : "https://placehold.co/100x100"
              }
              alt={user.name}
            />
            <h3>{user.name}</h3>
            <p>{user.email}</p>
            <p className="badge">{user.role}</p>
            <Link to={`/users/${user.id}`}>View profile</Link>
          </article>
        ))}
      </div>

      <Pagination
        page={page}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}
