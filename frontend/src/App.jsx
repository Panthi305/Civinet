import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Homepage from "./Homepage/Homepage";
import About from "./About/About";
import Contact from "./Contact/Contact";
import CityInsights from "./CityInsights/CityInsights";
import Login from "./Login/Login";
import BackToTop from "./BackToTop";
import Chatbox from "./Chatbox/Chatbox";
import CitizenDashboard from "./CitizenDashboard/CitizenDashboard";
import OfficerDashboard from "./OfficerDashboard/OfficerDashboard";
import CitizenProfileForm from "./CitizenDashboard/CitizenProfileForm";
import ReportIssueForm from "./CitizenDashboard/ReportIssueForm";
import OfficerProfileForm from "./OfficerDashboard/OfficerProfileForm";
import UpdateIssueForm from "./CitizenDashboard/UpdateIssueForm";
import AdminDashboard from "./AdminDashboard/AdminDashboard";
import AdminUsers from "./AdminDashboard/AdminUsers";
import AdminIssues from "./AdminDashboard/AdminIssues";
import AdminAnalytics from "./AdminDashboard/AdminAnalytics";
import AdminUserDetails from "./AdminDashboard/AdminUserDetails";
import FeedbackForm from "./Homepage/FeedbackForm";
import CitizenProfile from "./CitizenDashboard/CitizenProfile";

const App = () => {
  return (
    <Router>
      <Routes>
        {/* Public/Common Pages */}
        <Route path="/" element={<Homepage />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/city-insights" element={<CityInsights />} />
        <Route path="/city-insights/:cityName" element={<CityInsights />} />
        <Route path="/login" element={<Login />} />
        <Route path="/feedback" element={<FeedbackForm />} />
        <Route path="/citizen-dashboard" element={<CitizenDashboard />} />
        <Route path="/officer-dashboard" element={<OfficerDashboard />} />
        <Route path="/citizen-profile" element={<CitizenProfileForm />} />
        <Route path="/profile" element={<CitizenProfile />} />
        <Route path="/report-issue" element={<ReportIssueForm />} />
        <Route path="/track-issues" element={<UpdateIssueForm />} />
        <Route path="/officer-profile" element={<OfficerProfileForm />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/admin-users" element={<AdminUsers />} />
        <Route path="/admin-users/:userId" element={<AdminUserDetails />} />
        <Route path="/admin-issues" element={<AdminIssues />} />
        <Route path="/admin-analytics" element={<AdminAnalytics />} />
      </Routes>
      <BackToTop />
      <Chatbox />
    </Router>
  );
};

export default App;