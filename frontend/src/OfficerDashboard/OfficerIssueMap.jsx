import React, { useEffect, useState } from 'react';
import './OfficerIssueMap.css';
import { FaFilter } from 'react-icons/fa';

const OfficerIssueMap = ({ filters, setFilters }) => {
  const [mapHtml, setMapHtml] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.category) params.append('category', filters.category);
    if (filters.status) params.append('status', filters.status);
    if (filters.dateRange) params.append('dateRange', filters.dateRange);

    fetch(`http://localhost:5000/api/officer/issue_map_html?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          return res.json().then((err) => {
            throw new Error(err.error || `HTTP error! status: ${res.status}`);
          });
        }
        return res.text();
      })
      .then((html) => {
        setMapHtml(html);
        setError(null);
      })
      .catch((err) => {
        console.error('Error loading map:', err);
        setError(`Failed to load map: ${err.message}`);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <section className="map-section-container">
      <div className="issue-map-card">
        <div className="map-header">
          <h2>Issue Map & Tracker</h2>
          <p>Visualize reported issues on the map and apply filters to analyze trends.</p>
        </div>
        
        <div className="map-controls">
          <div className="filters-title">
            <FaFilter /> Filters
          </div>
          <div className="filters-container">
            <select name="category" value={filters.category} onChange={handleFilterChange} className="filter-select">
              <option value="">All Categories</option>
              <option value="Pothole">Pothole</option>
              <option value="Water Supply">Water Supply</option>
              <option value="Electricity">Electricity</option>
            </select>
            <select name="status" value={filters.status} onChange={handleFilterChange} className="filter-select">
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}
        {loading && <div className="loading-message">Loading map...</div>}

        {!loading && !error && (
          <div className="map-container" dangerouslySetInnerHTML={{ __html: mapHtml }} />
        )}
      </div>
    </section>
  );
};

export default OfficerIssueMap;