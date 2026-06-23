import { Link, useNavigate } from "react-router-dom";
import useAuthStore from "../services/store/authStore";

const Navbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-icon">✦</span> CollabEdit
      </Link>
      {user && (
        <div className="navbar-right">
          <span className="navbar-user">{user.name}</span>
          <button className="btn-ghost" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;