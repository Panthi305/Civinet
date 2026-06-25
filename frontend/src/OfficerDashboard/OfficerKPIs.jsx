import React from 'react';
import './OfficerKPIs.css';
import { FaExclamationCircle, FaClipboardList, FaGavel, FaListAlt } from 'react-icons/fa';

const OfficerKPIs = ({ kpiData }) => {
  const kpis = [
    {
      title: 'Active Issues',
      value: kpiData.activeIssues,
      icon: <FaExclamationCircle />,
      color: '#3498db' // Blue
    },
    {
      title: 'Pending Issues',
      value: kpiData.pendingIssues,
      icon: <FaClipboardList />,
      color: '#f39c12' // Orange
    },
    {
      title: 'Top Categories',
      value: kpiData.topCategories.join(', '),
      icon: <FaListAlt />,
      color: '#2ecc71' // Green
    },
  ];

  return (
    <section className="kpi-overview">
      <h2 className="kpsection-title">Key Performance Indicators</h2>
      <p className="kpsection-subtitle">A snapshot of your team's performance at a glance.</p>
      <div className="kpi-grid">
        {kpis.map((kpi, index) => (
          <div className="kpi-card" key={index}>
            <div className="kpi-card-icon" style={{ backgroundColor: kpi.color }}>
              {kpi.icon}
            </div>
            <div className="kpi-card-content">
              <h3>{kpi.title}</h3>
              {kpi.title === 'Top Categories' ? (
                <ul className="top-categories-list">
                  {kpiData.topCategories.map((cat, i) => (
                    <li key={i}>{cat}</li>
                  ))}
                </ul>
              ) : (
                <p className="kpi-value">{kpi.value}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default OfficerKPIs;