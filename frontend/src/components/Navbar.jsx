import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, user?.role]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="nav">
      <div className="nav-inner container">
        <Link className="brand" to="/dashboard" onClick={closeMenu}>
          UserHub
        </Link>

        <button
          className={`nav-toggle ${menuOpen ? "open" : ""}`}
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
          {user ? (
            <>
              <Link to="/dashboard" onClick={closeMenu}>
                Dashboard
              </Link>
              <Link to="/users" onClick={closeMenu}>
                Users
              </Link>
              <Link to="/profile" onClick={closeMenu}>
                My Profile
              </Link>
              {user.role === "admin" && (
                <Link to="/admin" onClick={closeMenu}>
                  Admin
                </Link>
              )}
              <button
                className="ghost"
                type="button"
                onClick={async () => {
                  closeMenu();
                  await handleLogout();
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu}>
                Login
              </Link>
              <Link to="/register" onClick={closeMenu}>
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
