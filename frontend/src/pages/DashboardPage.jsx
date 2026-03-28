import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listUsersApi } from "../api/users";
import { useAuth } from "../context/AuthContext";
import { resolveMediaUrl } from "../utils/media";

export default function DashboardPage() {
  const { user } = useAuth();
  const [recentUsers, setRecentUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const loadRecentUsers = async () => {
      try {
        const response = await listUsersApi({ page: 1, limit: 4, search: "" });
        setRecentUsers(response.data.users || []);
        setTotalUsers(response.data.pagination?.totalItems || 0);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || "Unable to load dashboard details",
        );
      }
    };

    loadRecentUsers();
  }, []);

  return (
    <div className="container dashboard">
      <section className="card dashboard-hero">
        <p className="hero-kicker">Protected Dashboard</p>
        <h1>Welcome, {user?.name || "User"}</h1>
        <p>
          You are logged in as <strong>{user?.role}</strong>. Use the quick
          actions below to manage profiles, search users, and continue your
          assignment flow.
        </p>
      </section>

      <section className="dashboard-grid">
        <article className="card metric-card">
          <p className="metric-label">Total users</p>
          <h2>{totalUsers}</h2>
          <p className="metric-note">From paginated directory data</p>
        </article>

        <article className="card metric-card">
          <p className="metric-label">Your role</p>
          <h2>{user?.role || "user"}</h2>
          <p className="metric-note">
            {user?.role === "admin"
              ? "Admin actions are enabled"
              : "Standard user access active"}
          </p>
        </article>

        <article className="card metric-card">
          <p className="metric-label">Email status</p>
          <h2>{user?.isEmailVerified ? "Verified" : "Pending"}</h2>
          <p className="metric-note">Verification required for manual login</p>
        </article>
      </section>

      <section className="dashboard-actions">
        <Link className="card action-card" to="/users">
          <h3>Browse Users</h3>
          <p>Search users, paginate records, and open public profile cards.</p>
        </Link>

        <Link className="card action-card" to="/profile">
          <h3>My Profile</h3>
          <p>Edit your name, email, and profile image with live preview.</p>
        </Link>

        {user?.role === "admin" && (
          <Link className="card action-card" to="/admin">
            <h3>Admin Controls</h3>
            <p>Manage user records and execute role-restricted actions.</p>
          </Link>
        )}
      </section>

      <section className="card recent-users">
        <div className="recent-header">
          <h2>Recent Users</h2>
          <Link to="/users">View all</Link>
        </div>

        {errorMessage && <p>{errorMessage}</p>}

        {!errorMessage && recentUsers.length === 0 && (
          <p>No users available yet.</p>
        )}

        {!errorMessage && recentUsers.length > 0 && (
          <div className="recent-list">
            {recentUsers.map((item) => {
              const imageUrl = item.profileImage
                ? resolveMediaUrl(item.profileImage)
                : "https://placehold.co/88x88";

              return (
                <Link
                  key={item.id}
                  to={`/users/${item.id}`}
                  className="recent-item"
                >
                  <img
                    className="avatar"
                    src={imageUrl}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    onError={(event) => {
                      event.currentTarget.src = "https://placehold.co/88x88";
                    }}
                  />
                  <div>
                    <strong>{item.name}</strong>
                    <p>{item.email}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
