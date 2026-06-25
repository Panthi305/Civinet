import React from 'react';
import './OfficerNotifications.css';
import { FaBell } from 'react-icons/fa';

const OfficerNotifications = ({ notifications }) => {
  return (
    <section className="notifications-section">
      <div className="notifications-container">
        <h2 className="section-title">
          <FaBell className="bell-icon" /> Notifications
        </h2>
        {notifications.length > 0 ? (
          <ul className="notifications-list">
            {notifications.map((notif, i) => (
              <li key={i} className="notification-item">
                <p className="notification-message">{notif.message}</p>
                <span className="notification-time">{new Date(notif.ts).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="no-notifications-message">
            <p>You have no new notifications.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default OfficerNotifications;