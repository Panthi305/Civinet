import React, { useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "./ReportIssueForm.css";
import { FaArrowLeft } from "react-icons/fa";

// Fix Leaflet marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const API_BASE_URL = "http://localhost:5000/api";

const ReportIssueForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    latitude: "",
    longitude: "",
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [categories] = useState([
    "Potholes",
    "Streetlights",
    "Garbage",
    "Water Supply",
    "Public Transport",
    "Other",
  ]);
  const [markerPosition, setMarkerPosition] = useState([23.0225, 72.5714]); // Default: Ahmedabad, Gujarat

  const fileInputRef = useRef(null);

  const LocationMarker = () => {
    useMapEvents({
      click(e) {
        setMarkerPosition([e.latlng.lat, e.latlng.lng]);
        setFormData((prevFormData) => ({
          ...prevFormData,
          latitude: e.latlng.lat.toFixed(6),
          longitude: e.latlng.lng.toFixed(6),
        }));
      },
    });
    return markerPosition ? <Marker position={markerPosition} /> : null;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setError("");
      if (!file.type.match("image/(png|jpeg|jpg)")) {
        setError("Please upload a PNG, JPG, or JPEG image.");
        setImage(null);
        setImagePreview(null);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size must be less than 5MB.");
        setImage(null);
        setImagePreview(null);
        return;
      }
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!formData.title || !formData.description || !formData.category || !formData.latitude || !formData.longitude) {
      setError("Please fill in all required fields and select a location on the map.");
      setLoading(false);
      return;
    }

    const data = new FormData();
    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("category", formData.category);
    data.append("latitude", formData.latitude);
    data.append("longitude", formData.longitude);
    if (image) {
      data.append("image", image);
    }

    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API_BASE_URL}/citizen/issues`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      alert("Issue reported successfully!");
      navigate("/citizen-dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong. Please check your network and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-form-container">
      <div className="report-issue-form">
        <button className="back-button" onClick={() => navigate(-1)}>
          <FaArrowLeft />
        </button>
        <div className="form-header">
          <h2>Report a New Issue</h2>
          <p>Provide details about the issue to help us address it promptly.</p>
        </div>
        <hr className="divider" />
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Issue Title</label>
            <input
              id="title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="e.g., Pothole on Main Street"
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="" disabled>
                Select a category
              </option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Location (Click on the map to select)</label>
            <div className="map-container">
              <MapContainer
                center={markerPosition}
                zoom={13}
                scrollWheelZoom={false}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <LocationMarker />
              </MapContainer>
              <div className="coordinates">
                <span>Latitude: {formData.latitude || "Not selected"}</span>
                <span>Longitude: {formData.longitude || "Not selected"}</span>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="Describe the issue in detail..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="image">Image (Optional, PNG/JPG/JPEG, max 5MB)</label>
            <input
              id="image"
              type="file"
              name="image"
              accept="image/png,image/jpeg,image/jpg"
              onChange={handleImageChange}
              ref={fileInputRef}
            />
            {imagePreview && (
              <div className="image-preview">
                <img src={imagePreview} alt="Preview" />
              </div>
            )}
          </div>

          <button type="submit" disabled={loading || !formData.latitude}>
            {loading ? "Submitting..." : "Submit Issue"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReportIssueForm;