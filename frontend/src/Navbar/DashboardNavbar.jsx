import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";
import "./DashboardNavbar.css";

const DashboardNavbar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <nav className="dashnav">
      {/* Brand / Logo */}
      <div
        className="dashnav__brand"
        onClick={() => navigate("/citizen-dashboard")}
      >
        <h1>CIVINET</h1>
      </div>

      {/* Hamburger Icon */}
      <div className="dashnav__toggle" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <FaTimes /> : <FaBars />}
      </div>

      {/* Menu Links */}
      <ul className={`dashnav__links ${menuOpen ? "open" : ""}`}>
        <li><a href="/">Home</a></li>
        <li><a href="/citizen-dashboard">Dashboard</a></li>
        <li><a href="/profile">Profile</a></li>
        <li className="dashnav__mobile-logout">
          <button onClick={handleLogout} className="dashnav__logout-btn mobile-only">
            Logout
          </button>
        </li>
      </ul>

      {/* Desktop Logout Button */}
      <div className="dashnav__actions">
        <button onClick={handleLogout} className="dashnav__logout-btn desktop-only">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default DashboardNavbar;
