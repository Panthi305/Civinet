import React, { useState } from 'react';
import './OfficerHeader.css';
import { FaBell, FaSignOutAlt, FaTasks, FaBars, FaTimes } from "react-icons/fa";
import { MdDashboard, MdHome } from "react-icons/md";

const OfficerHeader = ({ user, notifications, navigate }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <header className="officer-header">
      <div className="officer-header__container">
        {/* Brand Info */}
        <div className="officer-header__brand">
          <h1>CitizenConnect</h1>
          <p>{user?.designation || 'Officer'} | {user?.department || 'Department'}</p>
        </div>

        {/* Hamburger Toggle */}
        <div className="officer-header__toggle" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <FaTimes /> : <FaBars />}
        </div>

        {/* Navigation */}
        <nav className={`officer-header__nav ${menuOpen ? "open" : ""}`}>
          <a href="/" className="nav-item">
            <MdHome className="nav-icon" />
            <span className="nav-text">Home</span>
          </a>
          <a href="#dashboard" className="nav-item">
            <MdDashboard className="nav-icon" />
            <span className="nav-text">Dashboard</span>
          </a>
          <a href="#workboard" className="nav-item">
            <FaTasks className="nav-icon" />
            <span className="nav-text">Workboard</span>
          </a>
          {/* <div className="nav-item notifications">
            <FaBell className="nav-icon" />
            {notifications.length > 0 && (
              <span className="badge">{notifications.length}</span>
            )}
          </div> */}
          <button onClick={handleLogout} className="logout-btn nav-item">
            <FaSignOutAlt className="nav-icon" />
            <span className="nav-text">Logout</span>
          </button>
        </nav>
      </div>
    </header>
  );
};

export default OfficerHeader;
