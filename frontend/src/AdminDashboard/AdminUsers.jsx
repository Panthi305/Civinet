import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "./AdminNavbar";
import "./AdminUsers.css";
import { FaUser, FaEnvelope, FaIdBadge, FaCity, FaBan, FaUndoAlt, FaSearch } from 'react-icons/fa';

const API_BASE_URL = "http://localhost:5000/api";

const AdminUsers = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token || role !== "System Administrator") {
      navigate("/login");
      return;
    }

    const fetchUsers = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/admin/users`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUsers(res.data.users || []);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.error || "Error fetching users");
        setLoading(false);
      }
    };

    fetchUsers();
  }, [navigate]);

  const handleBan = async (userId, reason = "Policy violation") => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${API_BASE_URL}/admin/ban-user`,
        { user_id: userId, reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setActionMessage(`User ${userId} banned successfully`);
      setUsers(users.map(user =>
        user._id === userId ? { ...user, is_banned: true, ban_reason: reason } : user
      ));
    } catch (err) {
      setError(err.response?.data?.error || "Error banning user");
    }
  };

  const handleUnban = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${API_BASE_URL}/admin/unban-user`,
        { user_id: userId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setActionMessage(`User ${userId} unbanned successfully`);
      setUsers(users.map(user =>
        user._id === userId ? { ...user, is_banned: false, ban_reason: null } : user
      ));
    } catch (err) {
      setError(err.response?.data?.error || "Error unbanning user");
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading users...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h3>Error</h3>
        <p>{error}</p>
        <button onClick={() => window.location.reload()} className="retry-button">
          Retry
        </button>
      </div>
    );
  }

  return (
    <>
      <AdminNavbar />
      <div className="admin-users-container">
        <header className="users-header">
          <h1>User Management</h1>
          <p className="subtitle">Manage user accounts and bans.</p>
        </header>
        {actionMessage && <div className="success-message">{actionMessage}</div>}
        <div className="users-table-container">
          {users.length === 0 ? (
            <div className="empty-state">
              <FaSearch size={50} />
              <p>No users found.</p>
            </div>
          ) : (
            <>
              <table className="users-table">
                <thead>
                  <tr>
                    <th><FaUser className="table-header-icon" /> Name</th>
                    <th><FaEnvelope className="table-header-icon" /> Email</th>
                    <th><FaIdBadge className="table-header-icon" /> Role</th>
                    <th><FaCity className="table-header-icon" /> City</th>
                    <th><FaBan className="table-header-icon" /> Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id} onClick={() => navigate(`/admin-users/${user._id}`)} className="user-row">
                      <td>{user.name || "N/A"}</td>
                      <td>{user.email || "N/A"}</td>
                      <td>{user.role || "N/A"}</td>
                      <td>{user.city || "N/A"}</td>
                      <td>
                        <span className={`status-badge ${user.is_banned ? 'status-banned' : 'status-active'}`}>
                          {user.is_banned ? `Banned` : "Active"}
                        </span>
                      </td>
                      <td className="actions-cell">
                        {user.is_banned ? (
                          <button onClick={(e) => { e.stopPropagation(); handleUnban(user._id); }} className="unban-button">
                            <FaUndoAlt /> Unban
                          </button>
                        ) : (
                          <button onClick={(e) => { e.stopPropagation(); handleBan(user._id); }} className="ban-button">
                            <FaBan /> Ban
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="users-cards-mobile">
                  {users.map((user) => (
                      <div key={user._id} className="user-card" onClick={() => navigate(`/admin-users/${user._id}`)}>
                          <div className="card-header">
                              <FaUser size={24} />
                              <h3>{user.name || "N/A"}</h3>
                          </div>
                          <div className="card-content">
                              <p><FaEnvelope className="card-icon" /><strong>Email:</strong> {user.email || "N/A"}</p>
                              <p><FaIdBadge className="card-icon" /><strong>Role:</strong> {user.role || "N/A"}</p>
                              <p><FaCity className="card-icon" /><strong>City:</strong> {user.city || "N/A"}</p>
                              <p>
                                  <span className={`status-badge ${user.is_banned ? 'status-banned' : 'status-active'}`}>
                                      {user.is_banned ? `Banned` : "Active"}
                                  </span>
                              </p>
                          </div>
                          <div className="card-actions">
                              {user.is_banned ? (
                                  <button onClick={(e) => { e.stopPropagation(); handleUnban(user._id); }} className="unban-button">
                                      <FaUndoAlt /> Unban
                                  </button>
                              ) : (
                                  <button onClick={(e) => { e.stopPropagation(); handleBan(user._id); }} className="ban-button">
                                      <FaBan /> Ban
                                  </button>
                              )}
                          </div>
                      </div>
                  ))}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminUsers;