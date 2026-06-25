import React, { useState, useEffect } from "react";
import "./CitizenDashboard.css";
import { FaPlusCircle, FaListUl, FaBan, FaChartPie, FaRegEnvelope, FaRegCheckCircle } from "react-icons/fa";
import Navbar from "../Navbar/DashboardNavbar";
import Footer from "../Footer/Footer";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import IssueDetailsModal from "./IssueDetailsModal";

const API_BASE_URL = "http://localhost:5000/api";

const CitizenDashboard = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [userCity, setUserCity] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token || role !== "Citizen") {
      navigate("/login");
      return;
    }

    const checkProfile = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/citizen/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.data.profile_completed) {
          navigate("/citizen-profile");
        } else {
          setUserCity(res.data.city || "");
          await fetchIssues();
        }
      } catch (err) {
        console.error("Error checking profile:", err);
        navigate("/login");
      }
    };

    const fetchIssues = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/citizen/issues`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const issuesWithImages = await Promise.all(
          res.data.map(async (issue) => {
            if (issue.image_id) {
              try {
                const imageRes = await axios.get(`${API_BASE_URL}/citizen/issues/image/${issue.image_id}`, {
                  headers: { Authorization: `Bearer ${token}` },
                });
                issue.image_url = imageRes.data.image_data;
              } catch (e) {
                issue.image_url = null;
              }
            }
            return issue;
          })
        );
        setReports(issuesWithImages);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.error || "Error fetching issues");
        setLoading(false);
      }
    };

    checkProfile();
  }, [navigate]);


  if (loading) {
    return <div className="loading-container">
      <div className="spinner"></div>
      <p className="loading-text">Loading dashboard...</p>
    </div>;
  }

  if (error) {
    return <div className="error-container">
      <p className="error-text">🚨 {error}</p>
    </div>;
  }

  return (
    <>
      <Navbar />
      <div className="citizen-dashboard">
        <header className="dashboard-header">
          <h1 className="dashboard-title">Citizen Dashboard</h1>
          <p className="dashboard-subtitle">Welcome to CIVINET — your city, your voice.</p>
        </header>

        <section className="dashboard-kpis">
          <div className="kpi-card">
            <FaRegEnvelope className="kpi-icon" />
            <span className="kpi-value">{reports.length}</span>
            <span className="kpi-label">Issues Reported</span>
          </div>
          <div className="kpi-card">
            <FaRegCheckCircle className="kpi-icon" />
            <span className="kpi-value">{reports.filter((r) => r.status === "Resolved").length}</span>
            <span className="kpi-label">Issues Resolved</span>
          </div>
          <div className="kpi-card">
            <FaBan className="kpi-icon" />
            <span className="kpi-value">{reports.filter((r) => r.status === "Rejected").length}</span>
            <span className="kpi-label">Issues Rejected</span>
          </div>
        </section>

        <section className="dashboard-section quick-actions">
          <h2 className="section-title">Quick Actions</h2>
          <div className="actions-grid">
            <button className="action-btn" onClick={() => navigate("/report-issue")}>
              <FaPlusCircle className="action-icon" />
              <span>Report New Issue</span>
            </button>
            <button className="action-btn" onClick={() => navigate("/track-issues")}>
              <FaListUl className="action-icon" />
              <span>Track My Issues</span>
            </button>
            <button className="action-btn" onClick={() => navigate(userCity ? `/city-insights/${encodeURIComponent(userCity)}` : "/city-insights")}>
              <FaChartPie className="action-icon" />
              <span>Explore City Insights</span>
            </button>
          </div>
        </section>

        <section className="dashboard-section my-reports">
          <h2 className="section-title">My Reports</h2>
          {reports.length === 0 ? (
            <p className="empty-state-message">No issues reported yet. What's on your mind? 🤔</p>
          ) : (
            <ul className="reports-list">
              {reports.map((report) => (
                <li
                  key={report._id}
                  className={`report-item ${report.status.toLowerCase().replace(/\s/g, "-")}`}
                  onClick={() => setSelectedIssue(report)}
                >
                  <div className="report-info">
                    <span className="report-title">{report.title}</span>
                  </div>
                  <span className="report-status">{report.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {selectedIssue && (
          <IssueDetailsModal
            issue={selectedIssue}
            onClose={() => setSelectedIssue(null)}
          />
        )}
      </div>
      <Footer />
    </>
  );
};

export default CitizenDashboard;