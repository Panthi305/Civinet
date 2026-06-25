import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import AdminNavbar from "./AdminNavbar";
import "./AdminIssues.css";
import { FaSyncAlt, FaExclamationTriangle, FaCheckCircle, FaTimesCircle, FaMapMarkerAlt, FaCalendarAlt, FaUserTie } from 'react-icons/fa';
import { IoIosPin } from "react-icons/io";
import Footer from "../Footer/Footer";

const API_BASE_URL = "http://localhost:5000/api";

const AdminIssues = () => {
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [officers, setOfficers] = useState([]);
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

    const fetchData = async () => {
      try {
        const [issuesRes, usersRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/admin/issues`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`${API_BASE_URL}/admin/users`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        const issuesWithImages = await Promise.all(
          issuesRes.data.issues.map(async (issue) => {
            if (issue.image_id) {
              try {
                const imageRes = await axios.get(`${API_BASE_URL}/citizen/issues/image/${issue.image_id}`, {
                  headers: { Authorization: `Bearer ${token}` }
                });
                return { ...issue, image_data: imageRes.data.image_data };
              } catch (err) {
                console.error(`Error fetching image for issue ${issue._id}:`, err);
                return { ...issue, image_data: null };
              }
            }
            return { ...issue, image_data: null };
          })
        );

        setIssues(issuesWithImages || []);
        setOfficers(usersRes.data.users.filter(user => user.role === "Government Officer") || []);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.error || "Error fetching issues");
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleAcceptIssue = async (issueId, assignedOfficer = null) => {
    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `${API_BASE_URL}/admin/issues/${issueId}`,
        { status: "In Progress", assigned_officer: assignedOfficer },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setActionMessage(`Issue ${issueId} accepted and set to In Progress`);
      setIssues(issues.map(issue =>
        issue._id === issueId ? { ...issue, status: "In Progress", assigned_officer: assignedOfficer, rejection_reason: null } : issue
      ));
    } catch (err) {
      setError(err.response?.data?.error || "Error accepting issue");
    }
  };

  const handleRejectIssue = async (issueId) => {
    const reason = prompt("Please provide a reason for rejecting this issue:");
    if (!reason) {
      setError("Rejection reason is required");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `${API_BASE_URL}/admin/issues/${issueId}`,
        { status: "Rejected", rejection_reason: reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setActionMessage(`Issue ${issueId} rejected for: ${reason}`);
      setIssues(issues.map(issue =>
        issue._id === issueId ? { ...issue, status: "Rejected", assigned_officer: null, rejection_reason: reason } : issue
      ));
    } catch (err) {
      setError(err.response?.data?.error || "Error rejecting issue");
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading issues...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h3><FaExclamationTriangle /> Error</h3>
        <p>{error}</p>
        <button onClick={() => window.location.reload()} className="retry-button">
          <FaSyncAlt /> Retry
        </button>
      </div>
    );
  }

  const getStatusClass = (status) => {
    switch (status) {
      case 'Pending':
        return 'status-pending';
      case 'In Progress':
        return 'status-in-progress';
      case 'Resolved':
        return 'status-resolved';
      case 'Rejected':
        return 'status-rejected';
      default:
        return '';
    }
  };

  return (
    <>
      <AdminNavbar />
      <div className="admin-issues-container">
        <header className="issues-header">
          <h1>Issue Management</h1>
          <p className="subtitle">Review, accept, or reject reported issues.</p>
        </header>
        {actionMessage && <div className="success-message">{actionMessage}</div>}
        <section className="issues-grid">
          {issues.length === 0 ? (
            <p className="empty-state">No issues found.</p>
          ) : (
            issues.map((issue) => (
              <div key={issue._id} className="issue-card">
                <div className="issue-image-wrapper">
                  {issue.image_data ? (
                    <img src={issue.image_data} alt={issue.title} />
                  ) : (
                    <div className="no-image">No Image Available</div>
                  )}
                </div>
                <div className="issue-content">
                  <h3 className="issue-title">{issue.title || "N/A"}</h3>
                  <p className="issue-description">{issue.description || "N/A"}</p>
                  <div className="issue-meta">
                    <p><FaMapMarkerAlt className="meta-icon" /> <strong>City:</strong> {issue.city || "N/A"}</p>
                    <p><IoIosPin className="meta-icon" /> <strong>Location:</strong> {`Lat: ${issue.location?.coordinates[1] || "N/A"}, Lng: ${issue.location?.coordinates[0] || "N/A"}`}</p>
                    <p><FaUserTie className="meta-icon" /> <strong>Assigned Officer:</strong> {issue.assigned_officer ? officers.find(o => o._id === issue.assigned_officer)?.name || "Unknown" : "None"}</p>
                    <p><FaCalendarAlt className="meta-icon" /> <strong>Reported:</strong> {new Date(issue.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="issue-status">
                    <strong>Status:</strong> <span className={`status-badge ${getStatusClass(issue.status)}`}>{issue.status || "N/A"}</span>
                  </div>
                  {issue.rejection_reason && (
                    <div className="rejection-reason">
                      <strong>Rejection Reason:</strong> {issue.rejection_reason}
                    </div>
                  )}
                </div>
                {issue.status === "Pending" && (
                  <div className="issue-actions">
                    <button
                      onClick={() => handleAcceptIssue(issue._id)}
                      className="accept-button"
                    >
                      <FaCheckCircle /> Accept
                    </button>
                    <button
                      onClick={() => handleRejectIssue(issue._id)}
                      className="reject-button"
                    >
                      <FaTimesCircle /> Reject
                    </button>
                    <select
                      onChange={(e) => handleAcceptIssue(issue._id, e.target.value)}
                      defaultValue=""
                      className="officer-select"
                    >
                      <option value="">Assign Officer (Optional)</option>
                      {officers.map(officer => (
                        <option key={officer._id} value={officer._id}>{officer.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            ))
          )}
        </section>
      </div>
      <Footer />
    </>
  );
};

export default AdminIssues;