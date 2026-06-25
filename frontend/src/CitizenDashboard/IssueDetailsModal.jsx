import React from "react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "./IssueDetailsModal.css";
import { FaTimes, FaMapMarkerAlt, FaCalendarAlt, FaTag, FaInfoCircle, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

// Fix Leaflet marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const IssueDetailsModal = ({ issue, onClose }) => {
  if (!issue) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="modal-close-btn" onClick={onClose}>
          <FaTimes />
        </button>
        <h2 className="modal-title">{issue.title}</h2>
        <div className="modal-details">
          <div className="detail-item">
            <FaTag className="detail-icon" />
            <p><strong>Category:</strong> {issue.category}</p>
          </div>
          <div className="detail-item status-item">
            <FaInfoCircle className="detail-icon" />
            <p><strong>Status:</strong> <span className={`status-badge ${issue.status.toLowerCase().replace(/\s/g, '-')}`}>{issue.status}</span></p>
          </div>
          {issue.status === "Rejected" && issue.rejection_reason && (
            <div className="detail-item">
              <FaExclamationCircle className="detail-icon" />
              <p><strong>Rejection Reason:</strong> {issue.rejection_reason}</p>
            </div>
          )}
          <div className="detail-item">
            <p><strong>Description:</strong> {issue.description}</p>
          </div>
          <div className="detail-item">
            <FaMapMarkerAlt className="detail-icon" />
            <p><strong>City:</strong> {issue.city}</p>
          </div>
          <div className="detail-item">
            <FaCalendarAlt className="detail-icon" />
            <p><strong>Created:</strong> {new Date(issue.created_at).toLocaleString()}</p>
          </div>
          <div className="detail-item">
            <FaCheckCircle className="detail-icon" />
            <p><strong>Updated:</strong> {new Date(issue.updated_at).toLocaleString()}</p>
          </div>
          <div className="detail-item">
            <p><strong>Location:</strong> Lat: {issue.latitude}, Lng: {issue.longitude}</p>
          </div>
          {issue.image_url && (
            <div className="modal-image-container">
              <img src={issue.image_url} alt={issue.title} className="modal-image" />
            </div>
          )}
          <div className="modal-map">
            <MapContainer
              center={[issue.latitude, issue.longitude]}
              zoom={13}
              style={{ height: "300px", width: "100%", borderRadius: "10px" }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              <Marker position={[issue.latitude, issue.longitude]} />
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueDetailsModal;