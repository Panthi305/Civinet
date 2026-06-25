import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import './OfficerAnalytics.css';

const COLORS = ['#2563eb', '#1e40af', '#3b82f6', '#60a5fa', '#93c5fd'];

const OfficerAnalytics = ({ resolutionTrends, categoryDistribution, handleExport }) => {
  return (
    <section className="analytics-section">
      <div className="analytics-container">
        <h2 className="ocsection-title">Reports & Analytics</h2>
        <p className="ocsection-subtitle">A quick overview of issue resolution and category distribution trends.</p>
        
        <div className="charts-grid">
          <div className="chart-card">
            <h3 className="chart-title">Resolution Trends</h3>
            <p className="chart-subtitle">Resolved issues over time.</p>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={resolutionTrends} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="resolved" stroke="#2563eb" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          
          <div className="chart-card">
            <h3 className="chart-title">Category Distribution</h3>
            <p className="chart-subtitle">Breakdown of issues by category.</p>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  label
                >
                  {categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OfficerAnalytics;