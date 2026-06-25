import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";
import AdminNavbar from "./AdminNavbar";
import "./AdminDashboard.css";
import { FaUsers, FaClipboardList, FaCheckCircle, FaChartBar, FaChartLine, FaBell, FaUser, FaClipboard, FaMapMarkerAlt, FaFileAlt, FaSyncAlt } from 'react-icons/fa';
import Footer from "../Footer/Footer";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

const API_BASE_URL = "http://localhost:5000/api";
const SOCKET_URL = "http://localhost:5000";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_users: 0,
    total_issues: 0,
    resolved_percentage: 0
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentIssues, setRecentIssues] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [analytics, setAnalytics] = useState({
    issues_by_category: {},
    user_growth: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token || role !== "System Administrator") {
      console.log("Redirecting to login: Invalid token or role");
      navigate("/login");
      return;
    }

    const fetchData = async () => {
      try {
        const [overviewRes, analyticsRes, alertsRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/admin/overview`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`${API_BASE_URL}/admin/analytics`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`${API_BASE_URL}/admin/alerts`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);
        setStats(overviewRes.data.stats || {});
        setRecentUsers(overviewRes.data.recent_users || []);
        setRecentIssues(overviewRes.data.recent_issues || []);
        setAnalytics(analyticsRes.data || { issues_by_category: {}, user_growth: [] });
        setAlerts(alertsRes.data.alerts || []);
        setLoading(false);
      } catch (err) {
        console.error("Fetch error:", {
          message: err.message,
          status: err.response?.status,
          data: err.response?.data
        });
        setError(err.response?.data?.error || "Failed to load dashboard data. Please try again later.");
        setLoading(false);
      }
    };

    fetchData();

    const socket = io(SOCKET_URL, {
      auth: { token: `Bearer ${token}` },
      path: "/socket.io"
    });

    socket.on("connect", () => console.log("SocketIO connected"));
    socket.on("connect_error", (err) => console.error("SocketIO error:", err.message));
    socket.on("admin:new_alert", (alert) => {
      console.log("New alert received:", alert);
      setAlerts((prev) => [
        { ...alert, ts: new Date().toISOString() },
        ...prev.slice(0, 9)
      ]);
    });

    return () => socket.disconnect();
  }, [navigate]);

  const handleAcceptIssue = async (issueId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `${API_BASE_URL}/admin/issues/${issueId}`,
        { status: "In Progress" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAlerts((prev) =>
        prev.map((alert) =>
          alert.type === "new_issue" && alert.issue_id === issueId
            ? { ...alert, message: `Issue ${issueId} accepted`, type: "issue_updated", issue_status: "In Progress" }
            : alert
        )
      );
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
      setAlerts((prev) =>
        prev.map((alert) =>
          alert.type === "new_issue" && alert.issue_id === issueId
            ? { ...alert, message: `Issue ${issueId} rejected for: ${reason}`, type: "issue_updated", issue_status: "Rejected" }
            : alert
        )
      );
    } catch (err) {
      setError(err.response?.data?.error || "Error rejecting issue");
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h3>Error</h3>
        <p>{error}</p>
        <button onClick={() => window.location.reload()} className="retry-button">
          <FaSyncAlt /> Retry
        </button>
      </div>
    );
  }

  const issuesChartData = {
    labels: Object.keys(analytics.issues_by_category),
    datasets: [
      {
        label: "Issues by Category",
        data: Object.values(analytics.issues_by_category),
        backgroundColor: "rgba(37, 99, 235, 0.8)",
        borderColor: "rgba(37, 99, 235, 1)",
        borderWidth: 1,
      }
    ]
  };

  const userGrowthChartData = {
    labels: analytics.user_growth.map((item) => item.month),
    datasets: [
      {
        label: "User Growth",
        data: analytics.user_growth.map((item) => item.count),
        fill: false,
        borderColor: "rgba(239, 68, 68, 1)",
        tension: 0.3,
        pointBackgroundColor: "rgba(239, 68, 68, 1)",
        pointBorderColor: "#fff",
      }
    ]
  };

  return (
    <>
      <AdminNavbar />
      <div className="admin-dashboard-container">
        <header className="dashboard-header">
          <h1>CIVINET Admin Dashboard</h1>
          <p className="subtitle">Oversee and manage platform operations with ease.</p>
        </header>

        <section className="overview-stats-section">
          <div className="stat-card" onClick={() => navigate("/admin-users")}>
            <div className="stat-icon-wrapper blue">
              <FaUsers size={24} />
            </div>
            <div className="stat-content">
              <h2>{stats.total_users || 0}</h2>
              <p>Total Users</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper green">
              <FaClipboardList size={24} />
            </div>
            <div className="stat-content">
              <h2>{stats.total_issues || 0}</h2>
              <p>Total Issues</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper purple">
              <FaCheckCircle size={24} />
            </div>
            <div className="stat-content">
              <h2>{stats.resolved_percentage || 0}%</h2>
              <p>Resolved Issues</p>
            </div>
          </div>
        </section>

        <section className="recent-activity-section">
          <div className="adsection-header">
            <h2 className="adsection-title">Recent Activity</h2>
          </div>
          <div className="activity-tables-container">
            <div className="activity-table-card">
              <h3 className="card-title"><FaUser size={16} /> Recent Users</h3>
              {recentUsers.length === 0 ? (
                <p className="empty-state">No recent users registered.</p>
              ) : (
                <div className="table-responsive">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentUsers.map((user) => (
                        <tr key={user._id} onClick={() => navigate(`/admin-users/${user._id}`)}>
                          <td>{user.name || "N/A"}</td>
                          <td>{user.email || "N/A"}</td>
                          <td>{user.role || "N/A"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="activity-table-card">
              <h3 className="card-title"><FaClipboard size={16} /> Recent Issues</h3>
              {recentIssues.length === 0 ? (
                <p className="empty-state">No recent issues reported.</p>
              ) : (
                <div className="table-responsive">
                  <table>
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>City</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentIssues.map((issue) => (
                        <tr key={issue._id}>
                          <td>{issue.title || "N/A"}</td>
                          <td>{issue.category || "N/A"}</td>
                          <td>{issue.city || "N/A"}</td>
                          <td>{issue.status || "N/A"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="analytics-charts-section">
          <div className="adsection-header">
            <h2 className="adsection-title">Platform Analytics</h2>
          </div>
          <div className="charts-container">
            <div className="chart-card">
              <h3 className="card-title"><FaChartBar size={16} /> Issues by Category</h3>
              {Object.keys(analytics.issues_by_category).length === 0 ? (
                <p className="empty-state">No issue data available.</p>
              ) : (
                <div className="chart-wrapper">
                  <Bar data={issuesChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              )}
            </div>
            <div className="chart-card">
              <h3 className="card-title"><FaChartLine size={16} /> User Growth Over Time</h3>
              {analytics.user_growth.length === 0 ? (
                <p className="empty-state">No user growth data available.</p>
              ) : (
                <div className="chart-wrapper">
                  <Line data={userGrowthChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="system-alerts-section">
          <div className="adsection-header">
            <h2 className="adsection-title"><FaBell size={20} /> System Alerts</h2>
          </div>
          <div className="alerts-card">
            {alerts.length === 0 ? (
              <p className="empty-state">No recent alerts.</p>
            ) : (
              <ul className="alerts-list">
                {alerts.map((alert, index) => (
                  <li key={index} className={`alert-item alert-${alert.type}`}>
                    <div className="alert-content">
                      <span className="alert-message">{alert.message}</span>
                      <span className="alert-time">{new Date(alert.ts).toLocaleString()}</span>
                    </div>
                    {alert.type === "new_issue" && alert.issue_id && alert.issue_status === "Pending" && (
                      <div className="alert-actions">
                        <button
                          onClick={() => handleAcceptIssue(alert.issue_id)}
                          className="accept-button"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => handleRejectIssue(alert.issue_id)}
                          className="reject-button"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
};

export default AdminDashboard;