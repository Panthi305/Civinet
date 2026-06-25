import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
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
import "./AdminAnalytics.css";
import { FaChartBar, FaChartLine } from 'react-icons/fa';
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

const AdminAnalytics = () => {
    const navigate = useNavigate();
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
            navigate("/login");
            return;
        }

        const fetchAnalytics = async () => {
            try {
                const res = await axios.get(`${API_BASE_URL}/admin/analytics`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setAnalytics(res.data || { issues_by_category: {}, user_growth: [] });
                setLoading(false);
            } catch (err) {
                setError(err.response?.data?.error || "Error fetching analytics");
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, [navigate]);

    if (loading) {
        return (
            <div className="admin-analytics-loading">
                <div className="spinner"></div>
                <p>Loading analytics data...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-analytics-container">
                <div className="error-message">
                    <h3>Error Loading Data</h3>
                    <p>{error}</p>
                </div>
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
            <div className="admin-analytics-container">
                <header className="analytics-header">
                    <h1>Platform Analytics</h1>
                    <p className="subtitle">Detailed insights into issue and user trends.</p>
                </header>
                <section className="analytics-charts-grid">
                    <div className="chart-card">
                        <div className="chart-header">
                            <FaChartBar size={20} className="chart-icon" />
                            <h3>Issues by Category</h3>
                        </div>
                        {Object.keys(analytics.issues_by_category).length === 0 ? (
                            <p className="no-data">No issue data available</p>
                        ) : (
                            <Bar data={issuesChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                        )}
                    </div>
                    <div className="chart-card">
                        <div className="chart-header">
                            <FaChartLine size={20} className="chart-icon" />
                            <h3>User Growth</h3>
                        </div>
                        {analytics.user_growth.length === 0 ? (
                            <p className="no-data">No user growth data available</p>
                        ) : (
                            <Line data={userGrowthChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                        )}
                    </div>
                </section>
            </div>
            <Footer />
        </>
    );
};

export default AdminAnalytics;