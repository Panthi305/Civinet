import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "./UpdateIssueForm.css";
import { FaArrowLeft } from "react-icons/fa";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const API_BASE_URL = "http://localhost:5000/api";

const UpdateIssueForm = () => {
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [selectedIssueId, setSelectedIssueId] = useState("");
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
  const [categories, setCategories] = useState([
    "Potholes",
    "Streetlights",
    "Garbage",
    "Water Supply",
    "Public Transport",
    "Other",
  ]);
  const [markerPosition, setMarkerPosition] = useState([23.0225, 72.5714]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const fetchIssues = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/citizen/issues`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setIssues(res.data);
      } catch (err) {
        setError(err.response?.data?.error || "Error fetching issues");
      }
    };
    fetchIssues();
  }, []);

  useEffect(() => {
    if (selectedIssueId) {
      const issue = issues.find((i) => i._id === selectedIssueId);
      if (issue) {
        setFormData({
          title: issue.title,
          description: issue.description,
          category: issue.category,
          latitude: issue.latitude,
          longitude: issue.longitude,
        });
        setMarkerPosition([issue.latitude, issue.longitude]);
        setImage(null);

        // Fetch image if image_id exists
        if (issue.image_id) {
          axios
            .get(`${API_BASE_URL}/citizen/issues/image/${issue.image_id}`)
            .then((res) => {
              setImagePreview(res.data.image_data); // this is base64
            })
            .catch(() => {
              setImagePreview(null);
            });
        } else {
          setImagePreview(null);
        }
      }
    }
  }, [selectedIssueId, issues]);


  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.match("image/(png|jpeg|jpg)")) {
        setError("Please upload a PNG, JPG, or JPEG image.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size must be less than 5MB.");
        return;
      }
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const MapClickHandler = () => {
    useMapEvents({
      click(e) {
        setMarkerPosition([e.latlng.lat, e.latlng.lng]);
        setFormData({
          ...formData,
          latitude: e.latlng.lat.toFixed(6),
          longitude: e.latlng.lng.toFixed(6),
        });
      },
    });
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedIssueId) {
      setError("Please select an issue to update.");
      return;
    }
    setLoading(true);
    setError("");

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
      await axios.put(`${API_BASE_URL}/citizen/issues/${selectedIssueId}`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      alert("Issue updated successfully!");
      navigate("/citizen-dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedIssueId) {
      setError("Please select an issue to delete.");
      return;
    }
    if (!window.confirm("Are you sure you want to delete this issue?")) {
      return;
    }
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/citizen/issues/${selectedIssueId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Issue deleted successfully!");
      navigate("/citizen-dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const selectedIssue = issues.find((i) => i._id === selectedIssueId);

  return (
    <div className="update-form-container">
      <div className="update-issue-form">
        <button className="back-button" onClick={() => navigate(-1)}>
          <FaArrowLeft />
        </button>
        <div className="form-header">
          <h2>Update or Delete an Issue</h2>
          <p>Select an issue from the dropdown to view and modify its details.</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="issue-select">Select Issue</label>
            <select
              id="issue-select"
              value={selectedIssueId}
              onChange={(e) => setSelectedIssueId(e.target.value)}
              required
            >
              <option value="" disabled>
                Select an issue
              </option>
              {issues.map((issue) => (
                <option key={issue._id} value={issue._id}>
                  {issue.title} ({issue.status})
                </option>
              ))}
            </select>
          </div>

          {selectedIssueId && (
            <div className="selected-issue-details">
              {selectedIssue?.status !== "Pending" ? (
                <div className="warning-message">
                  <p>
                    This issue is **{selectedIssue.status}**. It cannot be updated or deleted.
                  </p>
                </div>
              ) : (
                <>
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
                        style={{ height: "100%", width: "100%" }}
                      >
                        <TileLayer
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        <Marker position={markerPosition} />
                        <MapClickHandler />
                      </MapContainer>
                    </div>
                    <div className="coordinates">
                      <span>Latitude: {formData.latitude || "Not selected"}</span>
                      <span>Longitude: {formData.longitude || "Not selected"}</span>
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
                    <label htmlFor="image">Image (Optional)</label>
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

                  <div className="form-actions">
                    <button type="submit" disabled={loading || !formData.latitude}>
                      {loading ? "Updating..." : "Update Issue"}
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={loading}
                      className="delete-btn"
                    >
                      {loading ? "Deleting..." : "Delete Issue"}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default UpdateIssueForm;