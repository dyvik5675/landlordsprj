import { Building2, LayoutDashboard, LogOut, Menu, UserCircle, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <header className="nav-wrap">
      <nav className="navbar">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">
            <Building2 size={22} />
          </span>
          <span>LuxSpace</span>
        </Link>

        <button className="icon-button mobile-menu" type="button" onClick={() => setOpen((value) => !value)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div className={`nav-links ${open ? "nav-links-open" : ""}`}>
          <NavLink to="/" onClick={() => setOpen(false)}>
            Listings
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" onClick={() => setOpen(false)}>
              <LayoutDashboard size={17} />
              Dashboard
            </NavLink>
          )}
          {user ? (
            <button className="nav-user" type="button" onClick={handleLogout}>
              <UserCircle size={18} />
              {user.name}
              <LogOut size={16} />
            </button>
          ) : (
            <NavLink className="nav-cta" to="/auth" onClick={() => setOpen(false)}>
              Client Login
            </NavLink>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
