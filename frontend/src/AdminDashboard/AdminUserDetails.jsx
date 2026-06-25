import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import AdminNavbar from "./AdminNavbar";
import "./AdminUserDetails.css";
import { FaUserCircle, FaEnvelope, FaIdBadge, FaCity, FaCalendarAlt, FaBriefcase, FaBuilding, FaMapMarkerAlt, FaBan } from 'react-icons/fa';

const API_BASE_URL = "http://localhost:5000/api";

const AdminUserDetails = () => {
  const navigate = useNavigate();
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token || role !== "System Administrator") {
      navigate("/login");
      return;
    }

    const fetchUser = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/admin/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUser(res.data.user || null);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.error || "Error fetching user details");
        setLoading(false);
      }
    };

    fetchUser();
  }, [navigate, userId]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading user details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h3>User Not Found</h3>
        <p>{error}</p>
        <button onClick={() => navigate("/admin-users")} className="back-to-users-button">
          Back to Users
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="error-container">
        <h3>User Not Found</h3>
        <p>No user found with the provided ID.</p>
        <button onClick={() => navigate("/admin-users")} className="back-to-users-button">
          Back to Users
        </button>
      </div>
    );
  }

  return (
    <>
      <AdminNavbar />
      <div className="admin-user-details-container">
        <header className="user-details-header">
          <h1>User Details</h1>
          <p className="subtitle">Comprehensive information about the user.</p>
        </header>
        <section className="user-details-content">
          <div className="user-details-card">
            <div className="user-info-section">
              <div className="user-info-avatar">
                <FaUserCircle size={80} />
                <h2>{user.name || "N/A"}</h2>
                <span className={`status-badge ${user.is_banned ? 'status-banned' : 'status-active'}`}>
                  {user.is_banned ? 'Banned' : 'Active'}
                </span>
              </div>
              <div className="user-info-grid">
                <p><FaEnvelope className="info-icon" /> <strong>Email:</strong> {user.email || "N/A"}</p>
                <p><FaIdBadge className="info-icon" /> <strong>Role:</strong> {user.role || "N/A"}</p>
                <p><FaCity className="info-icon" /> <strong>City:</strong> {user.city || "N/A"}</p>
                <p><FaCalendarAlt className="info-icon" /> <strong>Created At:</strong> {user.created_at ? new Date(user.created_at).toLocaleDateString() : "N/A"}</p>
              </div>
            </div>
            {user.role === "Government Officer" && (
              <div className="officer-details-section">
                <h3>Officer Details</h3>
                <p><FaBriefcase className="info-icon" /> <strong>Designation:</strong> {user.designation || "N/A"}</p>
                <p><FaBuilding className="info-icon" /> <strong>Department:</strong> {user.department || "N/A"}</p>
                <p><FaMapMarkerAlt className="info-icon" /> <strong>Ward:</strong> {user.ward || "N/A"}</p>
              </div>
            )}
            {user.is_banned && (
              <div className="ban-details-section">
                <h3><FaBan className="ban-icon" /> Ban Details</h3>
                <p><strong>Reason:</strong> {user.ban_reason || "N/A"}</p>
              </div>
            )}
            <button onClick={() => navigate("/admin-users")} className="back-to-users-button">
              Back to Users
            </button>
          </div>
        </section>
      </div>
    </>
  );
};

export default AdminUserDetails;