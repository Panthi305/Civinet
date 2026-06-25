import React from "react";
import "./QuickAccess.css";
import { FaExclamationCircle, FaLightbulb, FaChartBar, FaClipboardList } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const quickLinks = [
  {
    icon: <FaExclamationCircle />,
    title: "Report an Issue",
    description: "Submit problems with location and photo for quick resolution.",
    link: "/report-issue",
    requiresLogin: true
  },
  {
    icon: <FaLightbulb />,
    title: "Provide Feedback",
    description: "Share your suggestions to improve city infrastructure.",
    link: "/feedback",
    requiresLogin: false
  },
  {
    icon: <FaChartBar />,
    title: "City Insights",
    description: "Explore real-time data on environment, safety, and services.",
    link: "/city-insights",
    requiresLogin: false
  },
  {
    icon: <FaClipboardList />,
    title: "Know More",
    description: "Discover detailed insights about our platform",
    link: "/about",
    requiresLogin: false
  }
];

const QuickAccess = () => {
  const navigate = useNavigate();

  const handleNavigation = (item) => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (item.requiresLogin) {
      if (!token || role !== "Citizen") {
        // Redirect to login with role preselected
        navigate("/login", { state: { preselectedRole: "Citizen", redirectTo: item.link } });
        return;
      }
    }
    if (item.link === "/feedback") {
      if (!token) {
        navigate("/login", { state: { preselectedRole: "Citizen", redirectTo: item.link } });
        return;
      }
      navigate("/feedback"); // Redirect to FeedbackForm
      return;
    }
    navigate(item.link);

  };


  return (
    <section className="quick-access">
      <div className="quick-access-container">
        <h2 className="qsection-title">Quick Access Services</h2>
        <p className="qsection-subtitle">
          Your most important civic services — beautifully designed for instant access.
        </p>

        <div className="quick-access-grid">
          {quickLinks.map((item, index) => (
            <div
              key={index}
              className="glass-card"
              style={{ textDecoration: "none", cursor: "pointer" }}
              onClick={() => handleNavigation(item)}
            >
              <div className="icon-container">{item.icon}</div>
              <div className="card-content">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default QuickAccess;
