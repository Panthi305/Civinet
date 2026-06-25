// Footer.jsx
import React from "react";
import "./Footer.css";
import { 
  FaFacebookF, 
  FaTwitter, 
  FaLinkedinIn, 
  FaInstagram,
  FaEnvelope,
  FaPhoneAlt,
  FaMapMarkerAlt
} from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="cv-footer">
      <div className="cv-footer-container">
        {/* Brand & About */}
        <div className="cv-footer-col">
          <h2 className="cv-footer-logo">CIVINET</h2>
          <p className="cv-footer-about">
            Empowering citizens and government through technology for transparent,
            efficient, and participatory urban governance.
          </p>
        </div>

        {/* Quick Links */}
        <div className="cv-footer-col">
          <h3>Quick Links</h3>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/about">About</a></li>
            <li><a href="/city-insights">City Insights</a></li>
            <li><a href="/contact">Contact</a></li>
            <li><a href="/login">Login</a></li>
          </ul>
        </div>

        {/* Government Links */}
        <div className="cv-footer-col">
          <h3>Government</h3>
          <ul>
            <li><a href="#policies">Policies</a></li>
            <li><a href="#departments">Departments</a></li>
            <li><a href="#tenders">Tenders</a></li>
            <li><a href="#reports">Annual Reports</a></li>
            <li><a href="#rti">RTI Portal</a></li>
          </ul>
        </div>

        {/* Contact */}
        <div className="cv-footer-col">
          <h3>Contact Us</h3>
          <ul className="cv-footer-contact">
            <li>
              <FaEnvelope />
              <span>support@CIVINET.gov.in</span>
            </li>
            <li>
              <FaPhoneAlt />
              <span>+91 1800 123 4567 (Toll Free)</span>
            </li>
            <li>
              <FaMapMarkerAlt />
              <span>Ministry of Urban Development, New Delhi - 110001</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      {/* <div className="cv-footer-bottom">
        <p>© {new Date().getFullYear()} CIVINET. All Rights Reserved.</p>
        <div className="cv-footer-legal">
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Service</a>
          <a href="#accessibility">Accessibility</a>
          <a href="#sitemap">Sitemap</a>
        </div>
      </div> */}
    </footer>
  );
};

export default Footer;