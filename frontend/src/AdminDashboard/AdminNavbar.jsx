import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUserShield, FaSignOutAlt, FaBars, FaTimes } from "react-icons/fa";
import "./AdminNavbar.css";

const AdminNavbar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");
    navigate("/login");
  };

  return (
    <nav className="adminnav">
      {/* Logo */}
      <div className="adminnav__brand">
        <Link to="/admin-dashboard">
          <FaUserShield size={24} className="adminnav__logo-icon" />
          <span>CIVINET Admin</span>
        </Link>
      </div>

      {/* Hamburger */}
      <div className="adminnav__toggle" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <FaTimes /> : <FaBars />}
      </div>

      {/* Links */}
      <ul className={`adminnav__links ${menuOpen ? "open" : ""}`}>
        <li><Link to="/">Home</Link></li>
        <li><Link to="/admin-dashboard">Dashboard</Link></li>
        <li><Link to="/admin-users">Users</Link></li>
        <li><Link to="/admin-issues">Issues</Link></li>
        <li><Link to="/admin-analytics">Analytics</Link></li>
        <li className="adminnav__mobile-logout">
          <button onClick={handleLogout} className="adminnav__logout-btn mobile-only">
            <FaSignOutAlt /> Logout
          </button>
        </li>
      </ul>

      {/* Desktop Logout */}
      <div className="adminnav__actions">
        <button onClick={handleLogout} className="adminnav__logout-btn desktop-only">
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </nav>
  );
};

export default AdminNavbar;
