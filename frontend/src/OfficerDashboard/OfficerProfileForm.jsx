import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './OfficerProfileForm.css';

const API_BASE_URL = 'http://localhost:5000/api';

const OfficerProfileForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    designation: '',
    department: '',
    ward: ''
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, designation, department, ward } = formData;
    if (!name || !designation || !department || !ward) {
      setError('Please fill all fields.');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${API_BASE_URL}/auth/profile`,
        { ...formData, profile_completed: true },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage('Profile updated successfully!');
      setError('');
      setTimeout(() => navigate('/officer-dashboard'), 1000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile.');
      setMessage('');
    }
  };

  const designations = [
    'Junior Officer',
    'Senior Officer',
    'Chief Officer',
    'Inspector',
    'Manager'
  ];

  const wards = [
    'Ward 1',
    'Ward 2',
    'Ward 3',
    'Ward 4',
    'Ward 5',
    'Ward 6'
  ];

  return (
    <div className="officer-profile-form">
      <h1>Complete Your Officer Profile</h1>
      <p>Please provide your details to access the dashboard.</p>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your name"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="designation">Designation</label>
          <select
            name="designation"
            value={formData.designation}
            onChange={handleChange}
            required
          >
            <option value="">Select Designation</option>
            {designations.map((d, index) => (
              <option key={index} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="department">Department</label>
          <select
            name="department"
            value={formData.department}
            onChange={handleChange}
            required
          >
            <option value="">Select Department</option>
            <option value="Public Works">Public Works</option>
            <option value="Sanitation">Sanitation</option>
            <option value="Safety">Safety</option>
            <option value="Transport">Transport</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="ward">Ward</label>
          <select
            name="ward"
            value={formData.ward}
            onChange={handleChange}
            required
          >
            <option value="">Select Ward</option>
            {wards.map((w, index) => (
              <option key={index} value={w}>{w}</option>
            ))}
          </select>
        </div>
        <button type="submit">Submit</button>
        {error && <div className="error">{error}</div>}
        {message && <div className="success">{message}</div>}
      </form>
    </div>
  );
};

export default OfficerProfileForm;
