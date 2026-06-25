import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./CitizenProfile.css";
import DashboardNavbar from "../Navbar/DashboardNavbar";
import Footer from "../Footer/Footer";

const API_BASE_URL = "http://localhost:5000/api";

const CitizenProfile = () => {
    const navigate = useNavigate();
    const [profile, setProfile] = useState({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        pincode: "",
        aadhaar: ""
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("token");
    if (!token) {
        navigate("/login");
    }

    // Fetch profile on mount
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axios.get(`${API_BASE_URL}/citizen/profile`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setProfile(res.data);
            } catch (err) {
                console.error(err);
                setError(err.response?.data?.error || "Failed to load profile");
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [token]);

    const handleChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            const payload = {
                fullName: profile.fullName,
                phone: profile.phone,
                address: profile.address,
                city: profile.city,
                pincode: profile.pincode,
                aadhaar: profile.aadhaar
            };

            await axios.post(
                `${API_BASE_URL}/citizen/profile`,
                payload,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setMessage("Profile updated successfully!");
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.error || "Failed to save profile");
        }
    };


    if (loading) return <p>Loading profile...</p>;

    return (
        <>
            <DashboardNavbar />
        <div className="profile-container">
            <h2>My Profile</h2>

            {error && <p className="error-msg">{error}</p>}
            {message && <p className="success-msg">{message}</p>}

            <form className="profile-form" onSubmit={handleSave}>
                <div className="form-group">
                    <label>Full Name:</label>
                    <input
                        type="text"
                        name="fullName"
                        value={profile.fullName}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Email:</label>
                    <input type="email" name="email" value={profile.email} disabled />
                </div>

                <div className="form-group">
                    <label>Phone:</label>
                    <input
                        type="text"
                        name="phone"
                        value={profile.phone}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Address:</label>
                    <textarea
                        name="address"
                        value={profile.address}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>City:</label>
                    <input
                        type="text"
                        name="city"
                        value={profile.city}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Pincode:</label>
                    <input
                        type="text"
                        name="pincode"
                        value={profile.pincode}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Aadhaar:</label>
                    <input
                        type="text"
                        name="aadhaar"
                        value={profile.aadhaar}
                        onChange={handleChange}
                        required
                    />
                </div>

                <button type="submit" className="save-btn">Save Changes</button>
            </form>
        </div>
        <Footer/></>
    );
};

export default CitizenProfile;
