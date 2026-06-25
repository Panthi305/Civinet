// OfficerDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import OfficerHeader from './OfficerHeader';
import OfficerKPIs from './OfficerKPIs';
import OfficerIssueMap from './OfficerIssueMap';
import OfficerWorkboard from './OfficerWorkboard';
import OfficerNotifications from './OfficerNotifications';
import OfficerAnalytics from './OfficerAnalytics';
import './OfficerDashboard.css';
import Footer from '../Footer/Footer';

const API_BASE_URL = 'http://localhost:5000/api';

const OfficerDashboard = () => {
  const [user, setUser] = useState(null);
  const [kpiData, setKpiData] = useState({
    activeIssues: 0,
    pendingIssues: 0,
    slaBreaches: 0,
    topCategories: [],
  });
  const [allIssues, setAllIssues] = useState([]);
  const [issues, setIssues] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [filters, setFilters] = useState({ category: '', status: '', dateRange: '' });
  const [resolutionTrends, setResolutionTrends] = useState([]);
  const [slaCompliance, setSlaCompliance] = useState([]);
  const [categoryDistribution, setCategoryDistribution] = useState([]);
  const [cityCounts, setCityCounts] = useState({});
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (!token || role !== 'Government Officer') {
      navigate('/login');
      return;
    }
    const decoded = jwtDecode(token);
    setUser({ id: decoded.user_id, name: decoded.name, designation: 'Officer', department: decoded.department || 'Public Works' });

    fetchDashboardData(token);
  }, [navigate]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchIssuesAndCounts(token);
    }
  }, [filters]);

  const fetchDashboardData = async (token) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [kpiRes, allIssuesRes, notificationsRes, analyticsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/officer/kpis`, { headers }),
        axios.get(`${API_BASE_URL}/officer/issues`, { headers }),
        axios.get(`${API_BASE_URL}/officer/notifications`, { headers }),
        axios.get(`${API_BASE_URL}/officer/analytics`, { headers }),
      ]);

      setKpiData(kpiRes.data);
      setAllIssues(allIssuesRes.data);

      // ✅ Ensure notifications is always an array
      const notifArray = Array.isArray(notificationsRes.data)
        ? notificationsRes.data
        : notificationsRes.data?.notifications || [];
      setNotifications(notifArray);

      setResolutionTrends(analyticsRes.data.resolutionTrends || []);
      setSlaCompliance(analyticsRes.data.slaCompliance || []);
      setCategoryDistribution(analyticsRes.data.categoryDistribution || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
      }
    }
  };

  const fetchIssuesAndCounts = async (token) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.status) params.append('status', filters.status);
      if (filters.dateRange) params.append('since', filters.dateRange);
      const query = params.toString() ? `?${params.toString()}` : '';
      const [issuesRes, cityCountsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/officer/issues${query}`, { headers }),
        axios.get(`${API_BASE_URL}/officer/city-issue-counts${query}`, { headers }),
      ]);
      setIssues(issuesRes.data);
      setCityCounts(cityCountsRes.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching issues and counts:', err);
      setError('Failed to load issues or city counts.');
    }
  };

  const handleUpdateStatus = async (issueId, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${API_BASE_URL}/officer/issues/${issueId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchDashboardData(token);
      fetchIssuesAndCounts(token);
    } catch (err) {
      console.error('Error updating status:', err);
      setError('Failed to update issue status.');
    }
  };

  const handleExport = (format) => {
    alert(`Exporting data as ${format}`);
  };

  return (
    <div className="officer-dashboard">
      {error && <div className="error-message">{error}</div>}
      <OfficerHeader user={user} notifications={notifications} navigate={navigate} />
      <OfficerKPIs kpiData={kpiData} />
      <OfficerIssueMap
        issues={issues}
        filters={filters}
        setFilters={setFilters}
      />
      <OfficerWorkboard allIssues={allIssues} handleUpdateStatus={handleUpdateStatus} />
      <OfficerNotifications notifications={notifications} />
      <OfficerAnalytics
        resolutionTrends={resolutionTrends}
        categoryDistribution={categoryDistribution}
        handleExport={handleExport}
      />
      <Footer />
    </div>
  );
};

export default OfficerDashboard;